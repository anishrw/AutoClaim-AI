# Driver workflow review

This review covers the original planner release. The [subsequent photo assessment](photo-assessment.md) adds optional on-device detection.

## What changed and why

The scanner waited four seconds and showed preset dents and scratches. The photo count changed the displayed price, and a fixed message advised filing even when a deductible exceeded the estimate. The separate API also generated sample results. Neither path could establish what happened to a driver’s car.

The planner now accepts a written quote. It works without photos, a quote, an account or a known deductible. Missing amounts stay unknown. Integer cents avoid floating-point rounding in the comparison. The calculator never decides whether to file. The home page explains the calculation with a labeled example.

Photos use local previews with cleanup on removal. Users can organize originals, download a filename checklist, or print a copy with images. A call checklist replaces fabricated agent contacts and scripted advice. Community search includes damage types. The app labels sample cases and removes unsupported success statistics.

The [Texas Department of Insurance guide](https://tdi.texas.gov/blog/file-an-insurance-claim.html) informed the prompts about recording details, retaining pictures and discussing deductibles. Policy-specific questions belong with the insurer.

## Data flow

```mermaid
flowchart LR
  A[Driver inputs] --> B[Temporary tab state]
  B --> C[Quote comparison in cents]
  B --> D[Call notes and photo previews]
  C --> E[Text summary]
  D --> E
  E --> F[Local download]
  E --> G[Browser print dialog]
  D --> G
```

## Verification

- Installed the frozen dependency tree in a separate build directory and ran TypeScript and an optimized Next.js build. Fixed the missing generated type import and the incorrect default-vehicle parameter type. The bundled development Node runtime resolved a native compiler loading problem with the desktop app runtime.
- Five Node tests passed. Node reported 100% line, function and branch coverage for the two modules in lib/claims. That measurement covers only those modules.
- Five integration and browser checks passed against the production build. These covered the retired API, the full guest workflow at 375 and 1280 pixels, a seeded saved vehicle with partial PDF output and example search. The guest tests checked duplicate, unsupported and corrupt images, invalid numbers, reset cancellation, downloaded text and observed requests. Inspected screen and print captures and rendered the partial PDF.
- Moving Firebase off the initial guest path reduced the scanner route’s reported first-load JavaScript from 276 kB to 120 kB in local production builds. This measures bundle size, not network latency.

## Before any public deployment

- Revoke exposed credentials and review usage. Removing tracked files does not erase history. The secret was never tested. The live planner does not require it.
- Upgrade the locked Next.js 14 stack to a [supported release](https://nextjs.org/support-policy) and rerun the suite. No framework migration was attempted here. Browserslist warned about outdated data. Lint was skipped by the existing configuration.
- Validate Firebase sign-up, sign-in, sign-out, saved profile changes, access rules and retention in an isolated project. No live account writes or insurer calls were tested. The browser fixture only verified that saved vehicle options display.
- Review remaining legacy account and community pages and experimental scripts before launch. The community API is a mock. The planner does not post to it. A refresh or navigation can lose an unsaved plan. Files saved from the browser may contain sensitive information.
- Check physical mobile devices, additional browsers, keyboard and screen reader behavior, and printer output. Desktop Chrome with a mobile viewport was tested. No live deployment or physical-device test was performed.
