# React Accessibility Lab

Interactive demonstrations of common frontend accessibility barriers and engineering remediation, built by Matthew Wicklund with React, TypeScript, Vite and Material UI.

## Case studies

- **Dialog accessibility:** experience an intentionally broken overlay, audit observed focus and keyboard behavior, review the remediation, and verify a MUI Dialog. Results are collected from actual DOM state and keyboard interactions; untested checks remain untested.
- **Heading hierarchy:** compare identical visual styling with different underlying semantic heading elements, then inspect the DOM outline.
- **Color contrast:** compare low-contrast, large-text-only and remediated presets, edit opaque sRGB colors, and inspect live WCAG AA/AAA text contrast results derived from computed styles.

These focused demonstrations are not a full accessibility audit or a claim of WCAG conformance.

## Development

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

Manual checks before releasing: test Tab and Shift + Tab through multiple dialog cycles, Escape and both dismissal buttons, focus restoration, VoiceOver or another screen reader, mobile layout, and keyboard navigation throughout the page. For contrast, try all presets, both color inputs, invalid hex entries, and inspect the computed colors; verify screen-reader announcements and the 320px-wide layout.

## Contact

[Matthew Wicklund — software engineering and accessibility consulting](https://matthewwicklund.com)

## Local accessibility scanner (Go)

The scanner is shown only in Vite development mode. Existing production
deployments remain educational demonstrations. The backend runs a real axe-core
audit in a fresh headless Chrome session; it does not return simulated findings.

Prerequisites: Go 1.25 or newer, Node/npm, Google Chrome or Chromium.

From the repository root, start the Go service in a separate terminal:

```sh
cd backend
npm ci
go test ./...
go run .
```

Optional live browser test: run `AUDIT_BROWSER_TEST=1 go test -v ./...` from
`backend` after installing the dependencies.

The service listens on 127.0.0.1:8080. Open the frontend with `npm run dev` from
the repository root and use http://127.0.0.1:5173. Vite proxies /api to the Go
service. Choose the broken or remediated fixture and compare their results.

To audit a real page you own or explicitly trust and are authorized to test,
stop the Go service and restart it with one server-configured target:

```sh
cd backend
AUDIT_TARGET_URL=https://your-own-site.example go run .
```

The approved website appears in the scanner dropdown. There is deliberately no
arbitrary URL endpoint. A configured target can make browser network requests
and redirect, including to internal addresses: never configure an untrusted
site or expose the service or Vite proxy to others. Keep Chrome updated. Public
deployment requires network isolation and egress policy covering subresources,
redirects and DNS rebinding, hardened browser execution, authentication,
quotas and abuse controls. Loopback and Host/Origin checks alone are not adequate.

The API exposes GET /api/health, GET /api/targets, and POST /api/scan with
`{"targetId":"broken"}`. One browser session can run at a time; it has a 45-second
deadline. The results show rule counts, affected elements and axe guidance,
including inconclusive rules. Only the first 20 elements per rule are displayed
(full affected-element count retained). Scans reflect the initial page state,
not all interaction states, routes, or WCAG requirements.

To update backend dependencies deliberately, use npm install or go mod tidy
and commit the resulting lockfile changes.
