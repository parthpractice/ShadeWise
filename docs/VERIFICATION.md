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

## Enterprise comparison checks · 23 December 2026

The earlier Precision checks remain relevant. Enterprise adds a recommendation and alternative layout searches using those same units. In the fictional Bengaluru study the 25,000-hour threshold is unchanged.

| Assumption                         | Additional person-hours at year five | Decision effect                                              |
| ---------------------------------- | -----------------------------------: | ------------------------------------------------------------ |
| Original search                    |                               15,601 | Three trees and a cantilever cost ₹1,55,500                  |
| Lower installation option          |                               15,472 | ₹29,000 lower installation and ₹2,500 lower annual care      |
| No cantilevers                     |                                2,166 | Three trees cost ₹43,500. Check structural feasibility first |
| Canopy price 50% higher            |                               15,560 | Two trees and one canopy cost ₹1,97,000                      |
| Attendance at 80%, rounded by zone |                               12,463 | Compare attendance against actual counts                     |
| Tree growth at 75% of profile      |                               15,247 | Verify growth assumptions with local staff                   |
| Annual care 50% higher             |                               15,601 | Same shade. Ten-year cost increases to ₹2,65,750             |

The no-cantilever result is a new search. It is not a percentage of annual gain attributed to an individual asset. The 95% value rule operates on the unrounded estimates, and a cheaper design must retain a target already achieved. In this case the lower-cost option saves ₹54,000 over ten years but shares the original roof dependency. Neither meets the target.

**Reproduce the comparisons**

1. Run `node scripts/school.mjs` and `node scripts/district.mjs`. The first verifies the packed example and all four re-planned alternatives. Care uses the fixed plan. The second verifies 33, 91, 72, 41 and 108 eligible layouts for the fictional campuses.
2. Run `node --test tests/enterprise.test.ts`. Tests check the unrounded boundary and compare the district solver with all combinations of smaller option sets, reverse their order and verify zero or invalid budgets. The ₹10 lakh sample spends ₹9,87,000 with ₹28,000 annual care under the maximum-hours policy. The ₹12,67,000 ten-year total exceeds ₹10 lakh. Select the ten-year limit to constrain that figure instead.
3. Run `npm run check`, install the test browser as described in the README, then run `npm run test:browser -- tests/enterprise.spec.ts`. Use the full browser command for the other workspaces. Run `node scripts/sample-decision.mjs` to regenerate the sample images and PDFs.

No annual estimate is a measured outcome. The district varies site inputs as well as geography. The earlier five-city solar check varies coordinates alone, so its results differ from the district totals. The 0.09 percentage point change in minimum coverage is small relative to the unknown accuracy of site assumptions. Users should consider materiality as well as the model ranking.

## Enterprise final verification · 23 December 2026

| Command                                                                    | Result                                                                                                                                                                           |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run check`                                                        | Formatting, zero-warning lint, strict type check, 95 passing Node tests, zero skipped, production build and static packaging passed                                              |
| `npm.cmd run test:browser -- --timeout=120000`                             | All 55 Chromium tests passed in 6.3 minutes, including the forced first-request interruption, 90-second tour, keyboard return, contrast, narrow layouts, import and print checks |
| `node scripts/school.mjs` and `node scripts/district.mjs`                  | Recalculated all sample alternatives and matched the shipped records                                                                                                             |
| `node scripts/check-annual.mjs`                                            | Atlas handoff and 60 monthly comparisons passed                                                                                                                                  |
| `npm.cmd audit --audit-level=moderate`                                     | Zero known vulnerabilities reported                                                                                                                                              |
| `node scripts/sample-decision.mjs`                                         | Three A4 proposal pages and one blank field page verified                                                                                                                        |
| `node scripts/record-decision.mjs` and `node scripts/package-decision.mjs` | Eight-file kit verified. Extracted planner and 119.12-second video played offline                                                                                                |

The portability and automated review covered all five hosted entries, all 158 tracked files, 147 local references, Git history, source ZIP contents and 11 release checksums. No credential pattern or broken local reference was flagged. The production build warned about bundle size and two module directives. Earlier in this copy, the three live India scripts passed on 12 public locations, with one optional height request failing and a fallback available. Live checks preceded the final dashboard changes. The final 3D test used a local artificial mesh. No commercial tile session, physical measurement, independent security certification, remote workflow run or public deployment was verified.

Public submission still requires the owner to publish the reviewed Git history, make a working release or site publicly accessible, confirm eligibility and complete the form. See the [checklist](SUBMISSION.md).
