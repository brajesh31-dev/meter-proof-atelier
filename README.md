# Meter Proof Atelier

Original responsive fictional print-study portfolio with a real native HTML meter and progress workbench. A bounded scalar is not a task completion percentage.

![Original cover proof](site/art/cover.svg)

## Contents
- [Portfolio and workbench](#portfolio-and-workbench)
- [Run and test](#run-and-test)
- [Model](#model)
- [Controls](#controls)
- [Architecture](#architecture)
- [Provenance and scope](#provenance-and-scope)

## Portfolio and workbench

Six canonical pages and a custom 404 organize a fictional editorial atelier. Four independently authored vector specimens explore where a preferred value can lie. The workbench exposes actual browser DOM elements rather than decorative simulated bars.

| Specimen | min/max | low/high | optimum | value |
|---|---|---|---|---|
| Balance | 0/10 | 3/7 | 5 | 5 |
| Dense | 0/10 | 3/7 | 9 | 2 |
| Pale | 0/10 | 3/7 | 1 | 8 |
| Narrow | 2/8 | 4/6 | 5 | 6 |

## Run and test

Runtime has no external dependency. Serve `site/` via HTTP or use the fixture server, which uses the project subpath. The test-only pinned browser library uses an existing Chrome/Chromium binary:

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Pages publishes only after the model and browser journeys pass. CodeQL independently covers JavaScript and Actions.

## Model

All six meter properties are integer values from 0 to 10. Require min < max, min ≤ low ≤ high ≤ max, and min ≤ optimum,value ≤ max. Define region low for value < low, middle for low ≤ value ≤ high, high for value > high. Classify the value relative to the region containing optimum: same region Optimum, adjacent Suboptimal, opposite Least favorable. Normalize as (value − min)/(max − min). These categorical receipts illustrate the HTML meter gauge regions and are not safety or quality recommendations.

The task checklist has exactly four independent fictional tasks. A four-bit mask represents their completion. Progress is the popcount divided by four. If the total is currently unknown, the native progress element has its value attribute removed and its DOM position becomes -1; the local marked task count remains visible independently. No timer, network activity or fabricated progress.

## Controls

The specimen select loads six draft properties. Native number inputs allow edits; invalid or empty bounds disable Apply and display a clear status. Checkbox inputs mark tasks or explicitly select indeterminate state. Apply commits the entire valid draft and updates actual meter DOM properties and progress max/value. Undo restores the exact previous applied state, including the checklist and indeterminate state. Reset returns to Balance, zero tasks and determinate. Archive links set an initial specimen. History is in memory only.

Default: Balance, Middle / Optimum / 50.0%, 0/4 tasks. Edit value to 8 and mark Sketch and Caption: before Apply no applied change; after Apply High / Suboptimal / 80.0%, 2/4 tasks and 50%. Select unknown and Apply: native position -1, count remains 2/4. Undo restores determinate 50%.

## Architecture

```mermaid
flowchart LR
  D[Native draft inputs] --> V[Validate bounded values]
  V --> A[Apply and history]
  A --> M[Native meter DOM]
  A --> P[Native progress DOM]
  A --> R[Text receipts]
```

- `site/model.mjs`: fixed specimens, integer validation, categorical regions and task bitmask.
- `site/app.mjs`: actual DOM property assignment, draft validation, history and text.
- `tests/model.test.mjs`: independent explicit region membership and category table for every legal bounded state; all 32 task states.
- `tests/browser.cjs`: eight actual Chromium journeys, 320/390/768/1280 widths and both reduced-motion preferences, keyboard and mobile touch, native properties, position, missing route, artwork and overflow.
- `docs/`: detailed model, design, accessibility and testing.
- `.github/workflows/`: pinned actions, Node 24, exact Playwright test-only version, Pages deployment and CodeQL full-source extraction.

## Provenance and scope

Original artwork, code and fictional text. Conceptual reference: WHATWG HTML form elements standard; no source code copied. Public Framer Plinth Studio listing inspired only broad editorial typography, imagery and hierarchy, not source, layout or content. No real print calibration, safety, quality, production, financial, medical or health use. No client records, sign-in, analytics, payment or storage. Host request logs may exist. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).
