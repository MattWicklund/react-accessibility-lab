package main

import (
	"context"
	"os"
	"testing"
	"time"
)

func TestRealBrowserFixtures(t *testing.T) {
	if os.Getenv("AUDIT_BROWSER_TEST") != "1" {
		t.Skip("set AUDIT_BROWSER_TEST=1 to run Chrome integration tests")
	}
	source, err := os.ReadFile("node_modules/axe-core/axe.min.js")
	if err != nil {
		t.Fatal(err)
	}
	list, err := targets("")
	if err != nil {
		t.Fatal(err)
	}
	scan := browserScanner(string(source))
	for _, target := range list {
		t.Run(target.ID, func(t *testing.T) {
			ctx, cancel := context.WithTimeout(context.Background(), 45*time.Second)
			defer cancel()
			report, err := scan(ctx, target)
			if err != nil {
				t.Fatal(err)
			}
			if report.Engine == "" || report.Passes == 0 {
				t.Fatalf("missing audit evidence: %+v", report)
			}
			if target.ID == "fixed" {
				if len(report.Violations) != 0 {
					t.Fatalf("remediated fixture unexpectedly has violations: %+v", report.Violations)
				}
				return
			}
			found := map[string]bool{}
			for _, finding := range report.Violations {
				found[finding.ID] = true
			}
			for _, id := range []string{"button-name", "color-contrast", "document-title", "heading-order", "html-has-lang", "label"} {
				if !found[id] {
					t.Errorf("missing expected violation %s", id)
				}
			}
		})
	}
}
