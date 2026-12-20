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
