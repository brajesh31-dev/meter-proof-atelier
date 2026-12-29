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

## Verified deployment — 30 December 2026 IST

- [Live workbench](https://brajesh31-dev.github.io/meter-proof-atelier/bench.html); exact original source checkpoint [c6537e9](https://github.com/brajesh31-dev/meter-proof-atelier/commit/c6537e9e44a8565a8d0ac4e6bcf9120a2baacbc3), 36 complete files.
- [Hosted Pages](https://github.com/brajesh31-dev/meter-proof-atelier/actions/runs/52599007346) verify/deploy succeeded. The verification logs confirm two Node tests and successful Chromium command; the exact fixture executes four widths and two motion preferences without relaxing assertions.
- Independent verification of published model checked all 55,044 legal integer-bounded meter states against a separate explicit regional preference table, plus all 32 four-task mask/unknown combinations against an independent bit count.
- Actual deployed browser: default attributes 0/10/3/7/5/5 with Middle/Optimum/50.0%; value 8 with Sketch and Caption completed yielded High/Suboptimal/80.0%, progress 2/4 and 50%. Unknown removed the actual progress value attribute with local checklist preserved; Undo restored the value and determinate receipt. Invalid draft low 9 above high 7 disabled Apply. Reset restored original meter and progress 0/4; Dense preset yielded attributes 0/10/3/7/9/2 and Low/Least favorable/20.0%.
- [CodeQL](https://github.com/brajesh31-dev/meter-proof-atelier/actions/runs/52599007327) passed both language jobs, extracted all four JavaScript runtime/test files and both workflow files, reported 4/4 JavaScript and 2/2 Actions and uploaded results. CodeQL, Dependabot, Malware and Secret scanning showed zero open alerts at inspection; main only, zero open PRs/issues, 16 topics and Discussions enabled. This is a point-in-time observation, not security certification or a real quality assessment.
- No packages, license, release, or registry distribution is asserted; the workbench uses a fictional bounded scalar and checklist only.
