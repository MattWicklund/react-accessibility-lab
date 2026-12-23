package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestScannerAPI(t *testing.T) {
	list, err := targets("")
	if err != nil {
		t.Fatal(err)
	}
	calls := 0
	h := newHandler(list, func(_ context.Context, target Target) (Report, error) {
		calls++
		if target.ID != "broken" {
			t.Fatalf("unexpected target: %s", target.ID)
		}
		return Report{Engine: "test engine", Violations: []Finding{}, Incomplete: []Finding{}}, nil
	})
	tests := []struct {
		name, body, origin string
		want               int
	}{
		{"approved", `{"targetId":"broken"}`, "", 200},
		{"arbitrary URL", `{"targetId":"https://example.com"}`, "", 400},
		{"unknown field", `{"targetId":"broken","url":"https://example.com"}`, "", 400},
		{"trailing data", `{"targetId":"broken"}{}`, "", 400},
		{"cross origin", `{"targetId":"broken"}`, "https://example.com", 403},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "http://localhost:5173/api/scan", strings.NewReader(tc.body))
			req.Header.Set("Content-Type", "application/json")
			if tc.origin != "" {
				req.Header.Set("Origin", tc.origin)
			}
			w := httptest.NewRecorder()
			h.ServeHTTP(w, req)
			if w.Code != tc.want {
				t.Fatalf("got %d, want %d: %s", w.Code, tc.want, w.Body)
			}
		})
	}
	if calls != 1 {
		t.Fatalf("browser called %d times, wanted 1", calls)
	}
}
