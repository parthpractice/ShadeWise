# Precision review · 22 December 2026

## Why the original result changed

First hold the positions fixed. Then re-run the search with physical constraints. Separating those steps avoids attributing the entire difference to the time step.

| Synthetic Bengaluru case           | Calculation                                       | Extra person-hours per 200 use days |
| ---------------------------------- | ------------------------------------------------- | ----------------------------------: |
| Previous six trees and roof        | Starting instant of each half hour, monthly dates |                              25,477 |
| Same previous positions            | Five-minute midpoints, monthly dates              |                              24,443 |
| Same previous positions            | One-minute midpoints, monthly dates               |                              24,462 |
| Revised three trees and cantilever | Five-minute midpoints, monthly dates              |                              15,601 |
| Same revised positions             | One-minute midpoints, monthly dates               |                              15,605 |
| Same revised positions             | Five-minute midpoints, all 365 calendar dates     |                              15,672 |

The first row comes from the previous local release at `ab50f20`. The other rows use the revised code. Earlier exploratory minute-start checks used whole-minute offsets. The current midpoint method includes 30 seconds for a one-minute interval. Calculations keep full precision until display.

Six of seven assets in the previous design conflict with at least one newly enforced rule. The roof crosses the playing surface and central walk. Four tree centres are in activity zones. Another tree’s setback reaches the gate walk. The revised checks include pit and post pads as well as the entire roof on protected ground. Existing features still require an on-site review.

The best estimated benefit inside the original budget falls short by 9,399 person-hours. The planner should investigate schedule changes, additional buildable space and other structural options before promising a target. A larger budget by itself is insufficient in this search. The 41 tested layouts cover a bounded candidate set. They do not prove that no other layout could succeed.

## Reproduce the checks

1. Follow [setup](../README.md) with Node 24 or later. Run `npm run check`, then `npm run test:browser -- --timeout=120000`.
2. Inspect [the legacy fixture, safety assertions and sampling checks](../tests/precision.test.ts). The [calendar tests](../tests/annual.test.ts) compare the 15th with independent date replays. The [JPL reference tests](../tests/height.test.ts) check sun angles and projected tip distances against stored airless reference values. They are separate from real-world measurements.
3. Run `node scripts/check-annual.mjs`. This checks an Atlas handoff and recomputes 12 monthly gains independently for each city. The same fictional geometry is used in all five rows. Only the coordinates change.

| Coordinates | Layouts evaluated | Extra person-hours | Shade Equity Index |
| ----------- | ----------------: | -----------------: | -----------------: |
| Bengaluru   |                41 |           15,600.7 |               45.6 |
| Mumbai      |                54 |           17,952.9 |               52.2 |
| Delhi       |                74 |           17,750.7 |               55.9 |
| Chennai     |                56 |           14,891.7 |               44.1 |
| Hyderabad   |                52 |           15,899.7 |               47.7 |

## Live and offline evidence

The three opt-in network checks passed on 22 December. They use public test locations and can fluctuate with provider coverage and availability.

- `npm run test:india` checked Bengaluru, Mumbai and Delhi, including time and changing shadows.
- `npm run test:residential` checked Koramangala, Kailash Colony, KPHB Colony, Lokhandwala and HSR Layout. The results include inferred heights. They do not establish survey accuracy.
- `npm run test:landmarks` checked Gateway of India, India Gate, Qutb Minar and Charminar. The landmark heights are tied to sources listed in [height evidence](HEIGHTS.md).

The root and the four named HTML entry points rendered under a local project subdirectory at 390 px with no horizontal overflow or remote requests. The sample printout had three A4 pages and the blank field worksheet had one. The extracted demonstration ran without a network. The build checked all 18 web archive entries. A local automated review checked tracked files, history and outputs for credential and private-path patterns, unexpected browser APIs and broken local documentation references. The dependency advisory lookup reported zero known vulnerabilities. These checks are limited to the tested software and environment.

## What remains unverified

No real measurements, administrator endorsement, structural design, public deployment, GitHub Actions execution or billable Google Photorealistic 3D Tiles session was witnessed in this edition. Use the [field test guide](FIELD-GUIDE.md) for measurements. [Submission steps](SUBMISSION.md) explain how the owner can supply public links and verify them before sending.
