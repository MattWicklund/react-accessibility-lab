package main

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"mime"
	"net"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

type Target struct {
	ID    string `json:"id"`
	Label string `json:"label"`
	URL   string `json:"-"`
}

type Node struct {
	Target         []any  `json:"target"`
	HTML           string `json:"html"`
	FailureSummary string `json:"failureSummary"`
}

type Finding struct {
	ID          string   `json:"id"`
	Impact      string   `json:"impact"`
	Help        string   `json:"help"`
	Description string   `json:"description"`
	HelpURL     string   `json:"helpUrl"`
	Tags        []string `json:"tags"`
	NodeCount   int      `json:"nodeCount"`
	Nodes       []Node   `json:"nodes"`
}

type Report struct {
	PageURL    string    `json:"pageUrl"`
	Engine     string    `json:"engine"`
	Passes     int       `json:"passes"`
	Violations []Finding `json:"violations"`
	Incomplete []Finding `json:"incomplete"`
	DurationMS int64     `json:"durationMs"`
}

type ScanFunc func(context.Context, Target) (Report, error)

func dataURL(html string) string {
	return "data:text/html;base64," + base64.StdEncoding.EncodeToString([]byte(html))
}

func targets(trustedURL string) ([]Target, error) {
	const broken = `<!doctype html><html><head><meta charset="utf-8"><title></title></head>
<body><main><h1>Network report</h1><h3>Results</h3>
<p style="color:#aaa;background:white">Download your report</p>
<button><span aria-hidden="true">×</span></button><input id="email"></main></body></html>`
	const fixed = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Network report</title></head>
<body><main><h1>Network report</h1><h2>Results</h2>
<p style="color:#333;background:white">Download your report</p>
<button type="button" aria-label="Close report">×</button>
<label for="email">Email address</label><input id="email" type="email"></main></body></html>`
	list := []Target{{"broken", "Intentionally inaccessible report", dataURL(broken)}, {"fixed", "Remediated report", dataURL(fixed)}}
	if trustedURL != "" {
		u, err := url.Parse(trustedURL)
		if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Hostname() == "" || u.User != nil {
			return nil, errors.New("AUDIT_TARGET_URL must be a trusted HTTP(S) URL without credentials")
		}
		list = append(list, Target{"trusted", "Approved website: " + u.Redacted(), u.String()})
	}
	return list, nil
}

func loopbackHost(host string) bool {
	if h, _, err := net.SplitHostPort(host); err == nil {
		host = h
	}
	host = strings.Trim(host, "[]")
	return host == "localhost" || host == "127.0.0.1" || host == "::1"
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Printf("response encoding: %v", err)
	}
}

func fail(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

// newHandler separates the HTTP layer from the browser engine, so it can be
// tested without launching Chrome. Only server-configured targets are accepted.
func newHandler(list []Target, scan ScanFunc) http.Handler {
	available := make(map[string]Target, len(list))
	for _, target := range list {
		available[target.ID] = target
	}
	slot := make(chan struct{}, 1)
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /api/targets", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, list)
	})
	mux.HandleFunc("POST /api/scan", func(w http.ResponseWriter, r *http.Request) {
		mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
		if err != nil || mediaType != "application/json" {
			fail(w, http.StatusUnsupportedMediaType, "Send application/json.")
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, 4096)
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()
		var input struct {
			TargetID string `json:"targetId"`
		}
		if err := decoder.Decode(&input); err != nil || decoder.Decode(new(any)) != io.EOF {
			fail(w, http.StatusBadRequest, "Invalid scan request.")
			return
		}
		target, ok := available[input.TargetID]
		if !ok {
			fail(w, http.StatusBadRequest, "Unknown audit target.")
			return
		}

		// Cap concurrent Chrome sessions. Avoid queuing unbounded requests.
		select {
		case slot <- struct{}{}:
			defer func() { <-slot }()
		default:
			fail(w, http.StatusTooManyRequests, "An audit is already running. Try again shortly.")
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 45*time.Second)
		defer cancel()
		start := time.Now()
		report, err := scan(ctx, target)
		if err != nil {
			log.Printf("scan %s: %v", target.ID, err)
			if ctx.Err() == context.DeadlineExceeded {
				fail(w, http.StatusGatewayTimeout, "The browser audit timed out.")
			} else {
				fail(w, http.StatusBadGateway, "The audit failed. Check the Go server logs and Chrome installation.")
			}
			return
		}
		report.DurationMS = time.Since(start).Milliseconds()
		writeJSON(w, http.StatusOK, report)
	})
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Loopback binding plus Host/Origin checks reduce DNS rebinding and
		// cross-site request risks. This is not a public scanner security boundary.
		if !loopbackHost(r.Host) || r.Header.Get("Sec-Fetch-Site") == "cross-site" {
			fail(w, http.StatusForbidden, "Local requests only.")
			return
		}
		if origin := r.Header.Get("Origin"); origin != "" {
    allowed := origin == "http://127.0.0.1:5173" ||
        origin == "http://localhost:5173"

    if !allowed {
        fail(w, http.StatusForbidden, "Cross-origin requests are not allowed.")
        return
    }
}
		mux.ServeHTTP(w, r)
	})
}

func main() {
	list, err := targets(os.Getenv("AUDIT_TARGET_URL"))
	if err != nil {
		log.Fatal(err)
	}
	axe, err := os.ReadFile("node_modules/axe-core/axe.min.js")
	if err != nil {
		log.Fatal("Run npm ci inside backend first: ", err)
	}
	server := &http.Server{
		Addr:              "127.0.0.1:8080",
		Handler:           newHandler(list, browserScanner(string(axe))),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       30 * time.Second,
	}
	fmt.Println("Accessibility audit API listening on http://" + server.Addr)
	log.Fatal(server.ListenAndServe())
}
