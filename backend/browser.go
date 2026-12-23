package main

import (
	"context"
	"fmt"
	"strings"

	"github.com/chromedp/chromedp"
)

// Ask axe to analyze the current rendered document, not raw HTML. Keep manual
// review results distinct, and cap displayed examples without losing node totals.
const auditScript = `(async () => {
  const result = await axe.run(document);
  const summarize = (items) => items.map(rule => ({
    id: rule.id,
    impact: rule.impact || "",
    help: rule.help,
    description: rule.description,
    helpUrl: rule.helpUrl,
    tags: rule.tags,
    nodeCount: rule.nodes.length,
    nodes: rule.nodes.slice(0, 20).map(node => ({
      target: node.target,
      html: node.html.slice(0, 1000),
      failureSummary: (node.failureSummary || "").slice(0, 2000)
    }))
  }));
  return {
    pageUrl: location.href,
    engine: "axe-core " + axe.version,
    passes: result.passes.length,
    violations: summarize(result.violations),
    incomplete: summarize(result.incomplete)
  };
})()`

func browserScanner(axeSource string) ScanFunc {
	return func(ctx context.Context, target Target) (Report, error) {
		// Each scan starts a fresh browser session with no user's cookies.
		browser, closeBrowser := chromedp.NewContext(ctx)
		defer closeBrowser()

		if err := chromedp.Do(browser, chromedp.Navigate(target.URL)); err != nil {
			return Report{}, fmt.Errorf("navigate: %w", err)
		}
		if _, err := chromedp.Run(browser, chromedp.Evaluate[chromedp.Void](axeSource)); err != nil {
			return Report{}, fmt.Errorf("inject axe: %w", err)
		}
		report, err := chromedp.Run(browser, chromedp.Evaluate[Report](auditScript, chromedp.EvalAwaitPromise))
		if err != nil {
			return Report{}, fmt.Errorf("run axe: %w", err)
		}
		if strings.HasPrefix(report.PageURL, "data:") {
			report.PageURL = target.Label
		}
		if report.Violations == nil {
			report.Violations = []Finding{}
		}
		if report.Incomplete == nil {
			report.Incomplete = []Finding{}
		}
		return report, nil
	}
}
