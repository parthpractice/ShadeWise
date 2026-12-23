# Codex evidence log

This independent edition is **ShadeWise Atlas Pro**. The preceding Atlas World, Atlas 3D and Atlas editions have separate histories. The earlier ShadeWise 2 release is preserved. The first entries describe the earlier illustrated planner. The geographic revision and its validation follow the original lifecycle record. Older screenshots and instructions remain available in the earlier commits.

## 19 December 2026

Environment identified the assistant as Codex based on GPT-6. Exact selectable model ID, reasoning level, service speed, cost, token counts and session duration are **not available**. No model switch is claimed. This applies to every entry below unless stated otherwise. No extra agents were used.

### Understand and plan

- Request summary: create an individual challenge entry for exploring shade in school and community spaces, with documented calculations, validation, evidence and a runnable release.
- Capabilities used: scoped directory and tool inspection, PowerShell, Git, requirements analysis and Markdown authoring.
- Findings: empty project, no Git repository, Node 26.13.1, npm 11.20.0, Git 2.53.0. No authenticated publishing route established. No application tests yet.
- Decision: commit small milestones, use a static app and restrict project artifacts and caches to this folder. The entrant later corrected the submission date on 21 December. Exact competition window and final eligibility must be confirmed by the entrant.

### Build and test · calculation modules

- Capabilities: TypeScript authoring, official npm dependency resolution, Node test runner, failure diagnosis, Git milestones. Project model and settings disclosure above applies.
- First `node --test tests/*.test.ts` run had 11 passes and 3 failures. Corrected sampling, demo-zone layout and the equal-score fixture. `npm test` then passed 14/14. `npm run typecheck` and `npm run lint` passed for this milestone. `npm audit --audit-level=high` reported zero known vulnerabilities. These are local results.
- Decision: use UTC-based annual solar terms, a convex projection clipper, sampled unions and equal weighting of the two activity areas. Candidate counts and limits must be visible to visitors.

### Build and review · interface

- Capabilities: React, SVG and CSS implementation, local production builds, browser automation and screenshot inspection. No external design files or real site plans.
- First full `npm run check` passed. Vite warned about the client-only directives in Lucide. This app runs entirely in the browser. An early preview attempt reached the server before the build existed and returned 404. After the build, the local Chromium preview loaded at four sizes. Found a triangular fill artifact and small map labels. Adjusted the SVG and mobile styles.
- Browser interactions, offline packaging and publication tracked separately below.

### Test and ship · local release

- Capabilities: Node packaging, browser automation, offline testing, visual inspection of the corrected build. Commands `npm run build` and `npm run test:browser` succeeded. First browser suite passed 12/12. No remote requests were observed in the monitored demo and the offline test ran without a server for the HTML file.
- Created a restrictive production meta policy, script and style hashes for the portable file, security header configuration for compatible static hosts and bundled notices. `npm audit --audit-level=moderate` returned zero known vulnerabilities. This is a package advisory check, not an independent security assessment.
- No GitHub repository or hosted app was created in this step.

### Review, document and automate

- Capabilities: accessibility testing with axe and Playwright, visual review, documentation, dependency inspection and workflow authoring.
- The initial scan found two accessible-name mismatches. The corrected `playwright test tests/accessibility.spec.ts` passed on the planner and settings views. This automated scan covers selected WCAG A and AA rules. Human assistive-technology testing, physical-device checks and a formal audit are not available.
- One screenshot utility lint error was corrected. Updated lint, type checks and npm advisory checks passed. The lockfile inspection found no resolved package outside the official npm registry. The installed Prettier YAML parser accepted the workflow. GitHub-hosted execution remains unverified.
- Local browser evidence generated with `node scripts/screenshots.mjs` using only the shipped synthetic data. See the original captures at commit 40986cb. The images directory now shows the current release.
- The [submission checklist](SUBMISSION.md) includes a short description, demo script, source and release checks. The [workflow](../.github/workflows/checks.yml) gates a manual Pages deployment on the same checks. Account sign-in, public URLs, portal fields and submission confirmation are not available.

### First release local verification · 19 December 2026

The following results were observed with application and workflow commit `40986cb`. The final documentation-only update records the results. The clean checkout was local and never pushed.

| Command or check                                            | Observed outcome                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci --ignore-scripts`                                   | Clean install succeeded from the lockfile.                                                                                                                                                                                                                             |
| `npm run check`                                             | Prettier, ESLint with zero warnings allowed, TypeScript, 14 model tests and the production build passed. Vite reported two non-blocking Lucide client directive warnings.                                                                                              |
| `npx --no-install playwright install chromium --only-shell` | The project-local browser was available.                                                                                                                                                                                                                               |
| `npm run test:browser`                                      | 13/13 passed in Chromium, including offline HTML, guided flow, accessibility checks and layouts at 320, 390, 768, 1024 and 1440 pixels.                                                                                                                                |
| `npm audit --audit-level=moderate`                          | Zero known vulnerabilities reported by npm at review time.                                                                                                                                                                                                             |
| Developer server and build comparison                       | Chromium rendered 29.4% at startup. SHA-256 file comparison matched the independently rebuilt 365,895-byte offline HTML.                                                                                                                                               |
| Git and source review                                       | Checked diffs, 37 tracked files, history and 24 local Markdown references. No broken local references, unexpected files, flagged credential patterns, private absolute paths or unsafe app APIs found. These targeted checks cannot prove that all defects are absent. |

### First release lifecycle index

| Stage      | Evidence                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Understand | `a587ae1` · planner needs, synthetic data boundary and acceptance requirements                            |
| Plan       | `a587ae1` · scope, eight stages and repository standards                                                  |
| Build      | `c8690cf` and `d734086` · model, interactive map and comparison                                           |
| Test       | `c8690cf`, `96490d7` and `40986cb` · model, browser and accessibility cases                               |
| Review     | Visual fixes, keyboard checks, bounded inputs, local-only data path and advisory review                   |
| Document   | `40986cb` · running instructions, assumptions, release steps and screenshots                              |
| Ship       | `96490d7` · standalone packaging, verified again on the final application build. Public URLs unavailable. |
| Automate   | `40986cb` · GitHub verification workflow and manually triggered Pages job. Hosted run unavailable.        |

The project-only commit identity is a placeholder. Confirm account requirements before submission. No competition receipt, external security certification, public repository or deployment is claimed.

### Understand and plan · geographic revision · 19 December 2026

The initial synthetic illustration did not meet the owner's expectations for professional use. Reviewed the existing local code, privacy boundary and imagery licences. Preserve the first release and carry forward tested solar and geometry functions. Evaluate public mapping and independently usable offline workflows. Settings and usage details remain as disclosed above.

### Build · geodata and rendering

Verified the source terms for MassGIS, GeoNames and OpenFreeMap. The former NYC map URL returned a service notice, so the local example uses the 2025 MassGIS layer. Compiled an 8 × 8 aerial tile mosaic and 34,298 entries across 244 country and territory codes. Checked a public vector tile in Bengaluru. Chose Three.js, PbfReader and the Mapbox vector tile parser after checking official npm metadata. WebGL 2 was available in the test browser. The first model run after expanding the range failed an old boundary assertion. The corrected 300 m site and 250 m object limits passed the 14 tests. TypeScript and lint passed at this stage.

### Build, test and review · studio workflow

- Capabilities used: interactive Three.js and SVG overlays, local geospatial transforms, browser storage, reporting, test authoring, npm advisory checks, Playwright, axe and local screenshot review.
- Verified real vector requests after selecting Load map for Bengaluru, London and Sydney. All three city-centre studies returned map context and rendered in Chromium. The Bengaluru study was opened from the standalone file. Only public test-city tile indices were requested. These checks do not establish uniform worldwide completeness or uptime.
- Verified that the selected-instant and 09–17 placement scores agree with independent coverage differences. The Boston preset tested 29 positions and improved mean zone shade by about 1.8 percentage points at 16:30. The all-day metric takes the mean over 16 daylight samples for this example.
- Following the initial 15/17 browser result, aligned the visible 2D control with its accessible name, returned to the analysis panel on baseline selection and removed an overlapping mobile control. The repeat 17/17 suite passed. The app's first-party source and project file parsing were inspected separately from third-party data and package licensing.
- Vite reports the intentional large single bundle and two Lucide client directive warnings. The bundle includes local aerial imagery, the city index and the 3D engine. Builds completed despite the warnings.

### Test, review, document, ship and automate · 19 December 2026

The geographic revision is recorded in `2ed6b6a` (map and solar context), `dca26b1` (planning, reporting and tests) and `08adc39` (data rights, operations and documentation). Model identifier, reasoning effort, speed, duration, tokens and cost are **not available** for these steps.

| Local verification                                                      | Observed result                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run check`                                                     | Prettier, ESLint, TypeScript, 22/22 tests, Vite and packaging passed. Bundle warnings are described above.                                                                                                                                                                                                                                     |
| `npm.cmd run test:browser`                                              | 19/19 Chromium tests passed. Includes responsive widths from 320 to 1440 pixels, keyboard checks, project files, downloads, pointer dragging and WebGL fallback.                                                                                                                                                                               |
| `npm.cmd audit --audit-level=moderate`                                  | Zero known dependency vulnerabilities reported at the time of review. This does not certify the application.                                                                                                                                                                                                                                   |
| `npm.cmd ci --ignore-scripts --offline` followed by `npm.cmd run build` | A fresh local checkout using the populated npm cache produced the same SHA-256 for ShadeWise.html. A first installation without a cache requires network access.                                                                                                                                                                               |
| Standalone smoke test                                                   | Zero network requests on start. A two-page print report rendered in Chromium. The explicit Bengaluru map action made two tile requests.                                                                                                                                                                                                        |
| Source and release review                                               | Reviewed tracked files, Git history, local documentation links, browser APIs, content policy and generated HTML. A credential pattern inside the encoded photograph matched the verified public MassGIS image byte for byte. No other credential patterns were flagged. Both first-party map requests target OpenFreeMap and omit credentials. |

Release captures from `node scripts/screenshots.mjs` show the [3D workspace](images/planner.png), [shade hours](images/hours.png), [placement preview](images/suggestion.png) and [phone layout](images/mobile.png). The captures use the same public Boston study. Mobile checks used Chromium viewports, without physical-device testing.

The local release and source archive are separate. The repository includes an automated check and manual Pages deployment workflow. Hosted runs, public URLs and the submission receipt are **not available**. See the [pilot guide](OPERATIONS.md) for validation and handover limits.

## 19 December 2026 · Atlas edition

Understand and plan. The owner requested a separate copy with worldwide address search, satellite imagery without personal photo uploads, mapped buildings and moving shadows. Preserved the previous version and verified a Git bundle and source and app hashes. Began reviewing service terms and integration options. Exact model, speed, reasoning, usage, cost and duration are not available. No additional agents used.

### Build and review · Atlas

Checked service terms and live endpoints. Used TypeScript, React, Three.js, Canvas, local Git, Playwright, provider metadata and source review. Tested the built file on Bengaluru, Mumbai and New Delhi locations, including a phone-sized viewport. Observed image variations, loaded footprints, correct UTC+05:30 and changing calculated coverage. Reworked shadow sweeps for concave outlines after checking the rendering. Added a street precision notice after a public Safdarjung Road test produced only a street match. No private addresses were used. The public-service test is opt-in and outside routine CI.

## 20 December 2026 · Atlas validation and shipping

Capabilities used include TypeScript verification, offline unit tests, Playwright with both controlled service fixtures and live public endpoints, browser rendering review, Git archiving and local backup verification. Exact model identifier, service speed, effort setting, elapsed session time, token totals and cost are **not available**.

- `npm.cmd run check` completed Prettier, ESLint, TypeScript, 30 unit tests, Vite and standalone HTML packaging. The single-file size and two Lucide directive warnings remain. `npm.cmd audit --audit-level=moderate` reported zero known vulnerabilities.
- `npm.cmd run test:browser` passed 23/23 Chromium cases, including network consent, match precision, missing imagery, local-only revisions, offline startup and phone layout. No external map service is required for that suite.
- `npm.cmd run test:india` opened the built HTML and queried three public Indian places. Each test checked a result near the stated city centre, a nonuniform decoded image, a positive footprint count, the 3D control, UTC+05:30, two distinct time readings, playback and zero calculated coverage with the building context disabled. The tested date in the planner was 21 June 2026. The site measured 176 × 132 m with no proposed objects.

| Search                         | 08:00 IST | 16:00 IST | Loaded footprint rings |
| ------------------------------ | --------: | --------: | ---------------------: |
| Mahatma Gandhi Road, Bengaluru |     53.4% |     48.4% |                    260 |
| Gateway of India, Mumbai       |      8.4% |     13.3% |                    260 |
| Connaught Place, New Delhi     |     22.0% |     18.6% |                    260 |

These are estimates for the selected search points, including building footprints. The importer stops at 260 rings. A ring is not necessarily one distinct building. The appearance and numbers can change as providers update data. Street-only results were also observed for a Safdarjung Road number query. The app warns when precision is uncertain. No door-level, surveyed-height or universal coverage guarantee is made.

A concurrent repeat incurred browser startup timeouts. Sequential reruns succeeded. The source review covered all 56 tracked files, Git history, 36 local Markdown links, application fetch origins and generated policies. No flagged secrets or broken local links remained. The desktop and phone images in this archive show the redistributable Boston study. The local release has no verified public URL or hosted CI run.

## 20 December 2026 · Atlas 3D scope

Understand and plan. The owner wants more lifelike 3D buildings, real height information and improved moving shadows in a separate copy. Inspected the existing orthographic WebGL scene, vector tile pipeline and calculation model. Preserved the Atlas source history and binaries. Exact model, speed, reasoning settings, duration, tokens and cost are not available. No extra agents used.

### Atlas 3D build and review

Reviewed public district, tourism and archaeology references for the four landmarks, Overture building tiles, OpenMapTiles rendering defaults, the PMTiles licence and the NOAA solar method. Used browser rendering, synthetic geometry tests, TypeScript, Git, npm audit and JPL Horizons. The first live pass completed three landmark cases. A startup click timed out on Mumbai before map requests, prompting a sequential rerun. The [validation document](HEIGHTS.md) records source URLs, geometry assumptions, public reference coordinates and test tolerances.

### 20 December 2026 · Opt-in live checks

Used the standalone HTML in Chromium, satellite imagery, public footprint and height tiles, local downloads, the clock and timeline, and visual inspection. The four-case landmark run succeeded on a sequential retry. After correcting the Mumbai geometry, `node scripts/landmarks.mjs --inspect --mumbai` passed again. The 16:00 readings below use IST on 21 June 2026. The projection is the ideal horizontal displacement of the top point. The percentages cover each whole study including neighbouring buildings. They are simulated values.

| Landmark                 | Published height | Top projection at 16:00 | 08:00 shade | 16:00 shade |
| ------------------------ | ---------------: | ----------------------: | ----------: | ----------: |
| Gateway of India, Mumbai |             26 m |                  27.4 m |        7.8% |       12.2% |
| India Gate, New Delhi    |             42 m |                  47.7 m |        9.6% |        6.6% |
| Qutb Minar, New Delhi    |           72.5 m |                  82.3 m |       17.5% |       17.6% |
| Charminar, Hyderabad     |             56 m |                  71.9 m |       23.0% |       20.5% |

Each test exercised satellite preview, opening the study, 3D mode, changing the time, playback, inspecting and halving the height, restoring it and exporting JSON. Charminar ran at 390 pixels wide. The Qutb area returned no additional OSM height tags. The published tower height remained available. [Sources and numerical validation](HEIGHTS.md) distinguish reference angles from field accuracy.

`npm.cmd run test:india` passed three address searches. Mahatma Gandhi Road in Bengaluru returned 260 footprint rings, Gateway of India in Mumbai 251, and Connaught Place in New Delhi 260. The check confirmed local time, decoded imagery, changing shade, playback and zero coverage with building context disabled. Live coverage can change. The test uses a tolerance around the expected city location and does not certify rooftop address precision.

### 20 December 2026 · Final local verification

- `npm.cmd run check` passed Prettier, ESLint, TypeScript, 41 unit tests and the production build. The solar tests include 12 comparisons with JPL Horizons. These validate the calculation at sampled points. No physical site was surveyed.
- `npm.cmd run test:browser` passed all 24 Chromium tests after the height marker change. These include offline use, keyboard navigation, automated accessibility rules, five viewport sizes, project exchange, edits, restoration and the height label. The live tests above were separate from this local suite.
- `npm.cmd audit --audit-level=moderate` returned zero reported vulnerabilities. This automated dependency check is limited to known advisories. Vite emitted non-blocking size and Lucide module-directive warnings. The offline file includes map data, a local aerial image, fonts and the renderer.
- `node scripts/screenshots.mjs` refreshed the evidence including the [local landmark view](images/tower.png). Reviewed the visual result. Checked 67 tracked files, Git history, generated security policies, permitted fetch destinations and local Markdown references. No flagged secret patterns, private paths or missing local references remained. `git diff --check 2044cb2 HEAD` passed.
- The local deliverables are `release/ShadeWise.html` and the tracked-file archive created with `git archive --format=zip --output=release/ShadeWise-evidence.zip HEAD`. No GitHub push, hosted deployment or public URL was verified. Exact model identifier, speed, reasoning setting, time spent, tokens and cost are not available.

## 20 December 2026 · Atlas World

Understand and plan. The new edition must work beyond named landmarks, including residential areas. Inspected the existing repository, verified the backup and cloned the release into an independent Git history. Used PowerShell, Git, npm and public documentation. Exact model, reasoning setting, speed, token counts and cost are not available. No additional agents used.

### Residential implementation

Used official data documentation, public manifests, HTTP byte ranges, the browser renderer, Playwright, Git, TypeScript and npm. Compared tagged footprint coverage to publicly available 2023 satellite-derived height data. Selected the independently licensed Google Research data. Did not extract geometry or heights from Google Maps or Google Earth. [Residential methodology](RESIDENTIAL.md) records assumptions and references. Live imagery checks were local and excluded from the tracked evidence. Model selection, speed, reasoning controls, tokens, duration and cost are not available.

### 20 December 2026 · Live residential checks

Used the standalone HTML in Chromium. Reproduced the opt-in `npm.cmd run test:residential` checks in two groups with `node scripts/residential.mjs --districts --inspect` and `node scripts/residential.mjs --search-only --inspect`. The inspection option writes local diagnostic images to the ignored working folder. The HSR Layout search was run after the median correction and before the phone inspector collapse and source link update. The four district cases were repeated after those interface changes. All five passed. The tests use neighbourhood names and public map centres. The HSR Layout match was the BDA Complex area, not a verification of any private door number.

| Area                         | Mapped rings | Supplementary outlines included | Satellite estimates | Shade at 08:00 | Shade at 16:00 |
| ---------------------------- | -----------: | ------------------------------: | ------------------: | -------------: | -------------: |
| Koramangala, Bengaluru       |          260 |                              29 |                 181 |          76.1% |          61.3% |
| Kailash Colony, New Delhi    |          260 |                               9 |                 224 |          67.8% |          65.2% |
| KPHB Colony, Hyderabad       |          260 |                              45 |                 216 |          81.6% |          72.3% |
| Lokhandwala, Mumbai          |          260 |                              47 |                 199 |          90.4% |          67.1% |
| HSR Layout search, Bengaluru |          260 |                              30 |                 220 |          52.0% |          47.8% |

At these five centres 1,040 of the 1,300 retained footprint rings used 2023 satellite estimates. The sample reached the display limit of 260 per view. None had a matched explicit OSM height tag or published landmark. The rest used other estimates. The tests verified that the app retrieved data, displayed satellite imagery and a 3D view, used IST, animated time, recalculated shade, focused a building, changed and restored the height, and exported a readable project without the satellite mosaic. The Hyderabad run used 390 × 844. The phone view, desktop views and selected building were inspected visually. The estimates are not measurements and the tests did not compare against a survey.

Percentages refer to the whole modelled study area including building footprints, on 21 June 2026 in local time. Weather, terrain, omitted trees, roof structures and construction since the data capture can change observed shadows. Identical queries can resolve differently as services update.

## 21 December 2026 · Atlas World release verification

- Collected the completed Chromium run and checked the browser result file. `npm.cmd run test:browser` passed 26 of 26 tests, including the height inspector and restore flow at 390 and 1366 pixels. Other tests cover responsive widths from 320 to 1440 pixels, keyboard input, automated accessibility rules, network loss, project exchange and standalone use.
- `npm.cmd run check` passed formatting, ESLint, TypeScript, all 50 Node tests and the production build after formatting the new browser test. The nine new unit tests cover region lookup, UTM conversion, footprint conflicts, sampling, provenance, missing and noisy data, projections, range validation and decompression. The earlier solar reference cases remain in the suite.
- The generated standalone file is 4,819,430 bytes. Vite reported large-bundle and Lucide module-directive warnings. These did not prevent the production build or standalone checks. `npm.cmd audit --audit-level=moderate` reported zero known vulnerabilities. This was an automated check, not a third-party security audit.
- Reviewed 75 tracked files, 63 local Markdown references, fetch origins, generated policies and project history. The checks flagged no secret patterns, private paths, unsafe application APIs or missing local references. `git diff --check b3cb3f2 HEAD` passed. Verified the prior Atlas 3D history bundle and matching hashes of both release files.
- Local build and packaging only. No Git remote is configured in this copy. Public GitHub, hosted CI, a live URL and competition submission are unverified. Tools used for this step were the terminal, Git, Node and Playwright results. Exact model, speed, reasoning setting, token counts, elapsed work time and cost are not available.

## 21 December 2026 · Atlas Pro

Inspected Git history, tooling, project instructions and published Map Tiles guidance. Used Git and PowerShell to back up and clone Atlas World. The first automatic approval review timed out. The scoped backup retry succeeded. No project credential was present. Model identifier, speed, reasoning level, time spent, tokens and cost are not available.

### Build, test and review methods

- Tools used included Codex editing, Git, PowerShell, official developer documentation, npm, Node.js, TypeScript, Vite and Playwright Chromium. The environment identified Codex based on GPT-6. A selectable model ID, reasoning level, speed setting, token total, elapsed effort and cost are not available. No extra agents were used.
- Reviewed the [Google renderer and usage documentation](GOOGLE-3D.md). Added NASA AMMOS 3D Tiles Renderer from the official npm registry and pinned the previously transitive fflate dependency for packaging. Reused Three.js and its Draco distribution. Chose a separate loopback service to keep the key out of browser code. Reviewed the published attribution assets. Shipping a public multi-user proxy is outside this edition.
- Checked the official interactive coverage map with browser automation. A first Hyderabad lookup did not resolve. A repeat search for Kukatpally succeeded. Hardware rendering showed blue surface coverage at the San Francisco comparison site. None was visible around the four India areas inspected. See [districts and method](GOOGLE-3D.md). A coverage map is indicative. A restricted billing-enabled key was unavailable, so no actual Google tile stream, billable root request or real photogrammetric shadow was tested.
- Ran `node scripts/check-viewer-india.mjs`. Live Photon responses matched Koramangala, Kailash Colony, Kukatpally and Lokhandwala within the test radius. The viewer displayed its warning for each and contacted no other external host. This checks neighbourhood selection, not rooftop precision.
- Tested the actual 3D renderer and gateway offline using an artificial GLB and a generated test credential. Exercised loading, credit display, time playback, orbit and recenter. Tested same-origin restrictions, opaque child paths, key isolation, error sanitisation, session propagation, oversize responses and cooldown. Added mobile search, input validation, offline startup, CSV and PDF-generation checks.
- Fixed initial typing and selector issues, improved dark-view control contrast and restored the workspace shortcut at small widths. A combined Windows write exceeded command length. Splitting it into project-local edits succeeded.

### Local release checks · 21 December 2026

- `npm.cmd run format` applied Prettier. `npm.cmd run check` passed formatting, ESLint with zero warnings allowed, strict TypeScript, 57 Node tests and the production build. Vite warned about the size of the main bundle and ignored Lucide client directives in the browser build. The ZIP builder verified all 18 entries against the packaged files.
- After the small-screen workspace change, a full run had 28 passes and two failures. The previous desktop check expected the old accessible name. The new phone check matched two buttons. Updated the exact desktop name and scoped the mobile check to the open dialog. Both passed with `npm.cmd run test:browser -- --last-failed`. Lint and TypeScript passed again. The final `npm.cmd run test:browser` passed all 30 Chromium tests. Coverage includes responsive layouts from 320 to 1440 CSS pixels, keyboard interaction, the baseline accessibility scan, a no-network artificial GLB at an Indian camera position, the local gateway, the decision brief, and startup from the extracted release without an npm install. The browser baseline scan covers the planner and site settings. No independent accessibility certification has been performed.
- `node scripts/residential.mjs --search-only` passed a live, non-preset HSR Layout, Bengaluru test in the separate planning workspace. It mapped 260 footprints including 30 Overture additions. 220 had satellite height estimates spanning 3.5–18.8 m. None had a published height or explicit OSM height tag. Modelled coverage was 52.0% at 08:00 and 47.8% at 16:00. The script also checked time playback, export without imagery, focus and height override/restore. These estimates have no dependence on Photorealistic 3D Tiles and were not compared with a field survey.
- `npm.cmd audit --audit-level=moderate` reported zero known vulnerabilities. This is an automated dependency check only. `git diff --cached --check` and the local review of 95 tracked files and 78 internal Markdown references passed. The review covered provider origins, key-like patterns, private paths, risky browser APIs, history and distribution policy markup. No matching secrets, broken internal links or unrelated files were found.
- Verified the Atlas World Git bundle and compared the SHA-256 hashes of the preserved HTML and evidence ZIP against the original. The history is complete and both pairs match. Produced the Pro ZIP, keyless standalone HTML and tracked-source archive locally. No public remote is configured. A public GitHub URL, hosted Actions run, live deployment, submission form and competition receipt remain unverified.
- Capabilities used for this verification were the local shell, Git, npm, Node.js, Chromium and Playwright. Model ID, speed, reasoning setting, elapsed work time, token counts and cost are not available.

## 21 December 2026 · Impact planning

Inspected the project instructions, review materials, source tree and runtime. Used Git and PowerShell to preserve the reviewed project at ffebfd5. Chose a separate local edition and deterministic calculations. Model identifier, reasoning level, speed, token usage, elapsed effort and cost are not available.

### Impact implementation and first checks

- Used TypeScript, React, local Git, PowerShell, npm, Playwright Chromium and the existing Vite release pipeline. Reviewed a public World Agroforestry profile for qualitative care context. Crown sizes, prices and rates are explicitly hypothetical. No external runtime dependency was added. No additional agents were used.
- Cloned 95 tracked files at ffebfd5 and compared hashes of 14 build files and nine release files. Git verified the source-history bundle. Used the project-local dependency cache with `npm.cmd ci --offline --ignore-scripts --no-audit --no-fund`. The original reviewed installation was left intact.
- Built the school and imported-project workflows, tested alternative budgets and compared recommendations with the same geometry. The default people-first plan favours assembly, while the equal-zone plan has a slightly higher raw person-hour total. Added an explicit priority label, equal-zone deltas and an explanation of how the scoring differs from the reported person-hours.
- Fixed an unused import, a mismatch between the visible study library label and accessible name and the browser-global lint declarations in the recording script. A long Windows write exceeded command length and was split into smaller writes. An initial five of six Impact browser tests passed before fixing the accessibility label. The first ten Impact unit tests passed. No physical pole measurement was available. Automated test inputs are synthetic, not evidence of field accuracy.
- Model identifier, reasoning level, selection controls, service speed, token usage, elapsed work time and cost are not available.

### Impact release checks · 21 December 2026

- The final `npm.cmd run check` passed formatting, ESLint, TypeScript, all 67 Node tests and production packaging. Vite warned about the bundle size and the Lucide client directives. The new hosted and standalone entry points built successfully. The optional local ZIP contained 19 verified files. Node v26.13.1 and npm 11.20.0 were available.
- The initial full `npm.cmd run test:browser` completed 35 of 36 cases successfully. The older landmark test reached the 60 second limit during its download. `npm.cmd run test:browser -- --last-failed` then passed that case in 10.1 seconds without a code change. The final `npm.cmd run test:browser -- --timeout=120000` passed all 36 cases with two workers. The six Impact cases include local storage and import, negative and empty scenarios, time and growth, financial controls, offline startup, CSV, PDF generation, comparison, field error checks with synthetic numbers, responsive widths from 320 to 1440 px, presentation controls, automated accessibility checks on the dashboard and settings, and 3D handoff with undo. Automated checks do not establish full accessibility compliance.
- `npm.cmd audit --audit-level=moderate` returned zero known vulnerabilities. Git source and release checks reviewed 111 tracked files and 94 internal Markdown references, known credential patterns, private paths, risky browser APIs, provider origins and production CSP. No matching issues were found. This is an automated and manual engineering review, not an external audit. Checked the source Git bundle and confirmed all 23 preserved distribution files still matched their original hashes.
- `node scripts/record-impact.mjs` captured the working offline app with captions and no external requests or reported browser errors. The initial 77.4-second recording contained a blank lead-in. Used the project-local Playwright FFmpeg executable to trim to the first usable keyframe. Checked the opening, several intermediate frames and final report in Chromium. Final WebM playback measured 72.28 seconds at 1440 × 1050. `node scripts/package-impact.mjs` verified all five archive entries by byte comparison. The generated school report preview was one A4 page. Timings here reflect tool output, not session duration.
- No publication credentials or Git remote were configured for the new copy. Public repository, hosted CI, live deployment and competition submission are unverified. The separate Google 3D feature received keyless regression coverage only. No live Google stream, school audit, arborist forecast, supplier quote, pole survey or user endorsement is claimed. Model identifier, reasoning configuration, service speed, token usage, total work time and cost are not available.

### 21 December 2026 · Submission planning

The entrant confirmed the submission date of 23 December 2026. Used the project documents, Git and PowerShell to update the schedule and checklist. The date comes from the entrant. Portal cutoff time and time zone are not available. Model identifier, reasoning setting, service speed, elapsed time, token counts and cost are not available.

## 21 December 2026 · Intelligence planning

Codex used local repository inspection, PowerShell, Git cloning and SHA-256 verification. Scope includes annual optimisation, budget analysis and a transparent Shade Equity Index. Source revision b45b422. Exact model identifier, speed, reasoning setting, token counts, run duration and cost are not available. No external publication.

### Intelligence model checks · 21 December 2026

Codex edited TypeScript and used the Node test runner and a local benchmark. The first cheapest-plan test expected ₹199,000. It found a ₹184,500 subset instead. Fresh daily evaluations of the five-tree, one-canopy alternative confirmed 25,058 modelled hours over 200 use days. Corrected the assertion and added an independent monthly replay. All 18 tests in node --test tests/annual.test.ts tests/impact.test.ts passed. No location service, provider account or imagery was used.

### Intelligence implementation · 21 December 2026

Codex used TypeScript, React, Playwright, automated axe checks, Chromium print emulation, PowerShell and Git. The first focused Chromium run passed four of five flows and reported an accessible-name mismatch. After the fix the annual dashboard and report passed the axe checks. Node checked 365 dates, a 29-day February, cancelled runs and both sampled and full-calendar estimates. The 12-sample estimate exceeded the full-date check by about 12 person-hours on the synthetic case. Chromium rendered the school brief on one A4 page in the tested configuration. This is model consistency evidence only. No field measurements were collected. Exact model identifier, speed, reasoning setting, token counts, total duration and cost are not available.

### Release verification · 21 December 2026

- npm.cmd ci --offline --ignore-scripts --no-audit --no-fund restored 143 locked packages. No package or lockfile changes.
- npm.cmd run check passed Prettier, ESLint with zero warnings allowed, strict TypeScript, 77 Node tests and the production build. Vite reported a large bundle and React directive warnings. The single-file launch intentionally bundles the site data and renderer.
- npm.cmd run test:browser -- --timeout=120000 passed all 42 Chromium tests. This included six new annual cases, the prior school and Atlas flows, and a launch of the extracted Atlas ZIP with the new annual entry. Simulated provider responses and artificial 3D assets are used for automated checks. No paid Google session was started.
- npm.cmd audit --audit-level=moderate reported zero known vulnerabilities. Pattern checks covered 122 tracked files, Git history, distribution HTML and 112 local Markdown links. No flagged credentials, private paths or broken local references were found. These checks are limited in scope and cannot guarantee security.
- node scripts/record-intelligence.mjs recorded the real local UI with no external requests or page errors. node scripts/package-intelligence.mjs verified all five demonstration ZIP entries. A separate offline Chromium launch opened the extracted app and sampled playback of the 79.36-second, 1440 × 1050 WebM. A desktop screenshot is in [the README](../README.md). No private study or provider imagery was used in this recording.

### Geographic checks · 21 December 2026

The repeatable offline command `node scripts/check-annual.mjs` checked transfer from the Atlas sample and replayed the twelve monthly gains independently at each coordinate pair. All 60 comparisons passed with an absolute tolerance of 0.0000001 person-hours. For the same synthetic school, installation budget and 200 assumed days, the annual search produced these estimates.

| Solar coordinates | Layouts tested | Annual additional person-hours | Shade Equity Index |
| ----------------- | -------------: | -----------------------------: | -----------------: |
| Bengaluru         |            240 |                       25,477.0 |               66.5 |
| Mumbai            |            217 |                       26,194.1 |               72.5 |
| Delhi             |            229 |                       24,857.5 |               73.5 |
| Chennai           |            222 |                       24,836.3 |               64.9 |
| Hyderabad         |            232 |                       25,295.9 |               66.9 |

These are sensitivity checks. They say nothing about real school performance or citywide coverage. Separately, `npm.cmd run test:india` passed live public-place searches, map imagery, footprints, morning and afternoon shade, IST and playback checks for Bengaluru, Mumbai and Delhi.

The live `npm.cmd run test:residential` checks passed in Koramangala, Kailash Colony, KPHB Colony, Lokhandwala and HSR Layout. They exercised the residential height sources, user-entered changes, camera focus and restore flow. The test used inferred building heights where authoritative measurements were unavailable. No Google Photorealistic 3D Tiles session, personal addresses, uploaded drawings or private credentials were used.

The live `npm.cmd run test:landmarks` checks passed for Gateway of India, India Gate, Qutb Minar and Charminar. They exercised the selected landmark heights, map context, shadow changes, restoration and saved results. The three opt-in geography commands together passed 12 scenarios. Public provider availability and data can change. The final local review covered 123 tracked files and 113 local Markdown references. GitHub publication, CI on the remote, public hosting and the contest submission remain unverified.

## 21 December 2026 · Decision Intelligence

Codex used project inspection, PowerShell, Git and SHA-256 checks to preserve the previous edition. Planned a guided decision, stress tests, procurement report, observation workflow and offline delivery. Exact model identifier, reasoning setting, speed, usage, cost and total duration are not available. No publication credentials or field readings were supplied.

### Model verification · 21 December 2026

Codex wrote the stress and bill-of-quantities calculations in TypeScript. Ran node --test tests/risk.test.ts. Seven focused tests passed, including independent monthly timing and tree-loss replays, exclusion handling, cancellation, expense reconciliation and synthetic field-summary tests. For 25,000 person-hours and a ₹2 lakh study budget the ₹1,99,000 layout had 4 of 11 cases within both limits. The ₹1,84,500 alternative had 2. A 15% installation increase produces a ₹28,850 gap for the first option. No real field measurement is implied.

## 22 December 2026 · Decision release review

Codex used local inspection, TypeScript, React, Vite, Playwright Chromium, print emulation, axe, PowerShell and Git. Model identifier, reasoning setting, service speed, token counts, total elapsed time and cost are not available. The previous local build remains independent. Five focused decision browser checks and seven risk model checks passed. The first complete run passed 84 Node tests and 47 Chromium tests. The opt-in live scripts passed three public Indian address checks, five residential districts and four landmarks. No paid Google Photorealistic 3D Tiles session ran. Earlier Atlas browser fixtures now use atlas.html explicitly while the new tests exercise the root. A second build checks the improved opening during calculation. Only synthetic fixture values were used to exercise feedback and measurements.

### Demonstration and delivery · 22 December 2026

- `npm.cmd run check` passed formatting, lint, strict type checks, 84 model and integration tests and production packaging. Build warnings concerned the large bundled application and two lucide-react module directives. The verified Atlas Pro archive contains 22 files.
- `npm.cmd audit --audit-level=moderate` reported zero known vulnerabilities in the checked dependency tree. No package or lockfile changed. A local pattern review of the app and tracked files checked for credential patterns, private paths, risky browser APIs and broken local documentation references. It cannot prove the absence of security issues.
- `node scripts/check-annual.mjs` verified the existing Atlas transfer and 60 monthly comparisons using the synthetic school at five Indian coordinate pairs. The live India, residential and landmark commands were run before the opening progress display changed. Their public-source results are independent of the offline school case.
- `node scripts/sample-decision.mjs` captured the synthetic application and exported the three-page school proposal and blank one-page field sheet. `node scripts/record-decision.mjs` recorded the UI with no external traffic or page errors. `node scripts/package-decision.mjs` round-tripped seven ZIP entries. An independent Chromium session loaded the extracted app offline and verified video playback (69.56 seconds, 1440 × 1050). The opening and risk frames were reviewed visually. No screenshots or recordings of private sites or provider maps were included.
- A local static-server check opened the root, decision.html, intelligence.html, impact.html and atlas.html under a /ShadeWise/ project path at 390 px with reduced motion. All five rendered without horizontal page overflow or third-party requests. This local check does not establish a public deployment.

### Final regression · 22 December 2026

Codex checked the final opening and delivery build with `npm.cmd run check` (84 tests passed, zero failed, format, lint, types and build passed) and `npm.cmd run test:browser -- --timeout=120000` (47 Chromium tests passed in 3.2 minutes). The local distribution is ready for independent review. GitHub Actions execution, a public URL, submission receipt and original field data are not available. Model identifier, reasoning setting, service speed, token counts and cost are not available.

## Precision · 22 December 2026

Codex used PowerShell, Git and source inspection. Preserved the previous edition, created an independent local clone and identified static branding. Earlier sensitivity checks on fixed school layouts found that using all minute starts changed the target decision. This edition will cross-check before making claims. Exact model identifier, service speed, reasoning setting, usage, elapsed time and cost are not available.

### Numerical review and site constraints · 22 December 2026

Codex used TypeScript, Node, local comparisons against the preserved example, deterministic fixtures and independent calendar replay. The original proposal now fails both a time-resolution check and physical exclusions. Added tests for that example, every layout, a target crossing, missing daylight, new map restrictions, serialisation and public demo provenance. The first unit run failed four Atlas assertions after the time and clearance changes. Corrected the profile timestamps, added perimeter candidates and changed the tied-score fixture to two symmetric, buildable areas. The focused model/geography rerun passed 22 tests. The new precision suite passed six tests. No measurements or endorsements were supplied. Model ID, reasoning setting, speed, usage and cost are not available.

### Interaction, review and release · 22 December 2026

Codex used local code edits, PowerShell, Git, strict TypeScript, Node, Vite, Playwright Chromium, axe, print emulation, a captioned screen recording, offline playback and opt-in public map requests. The exact model ID, speed, reasoning setting, usage totals, session duration and cost are not available. No model switch or paid map session is claimed.

- `npm.cmd ci --offline --ignore-scripts --no-audit --no-fund` installed the 143 locked packages from the project cache. No dependency or lockfile change was needed. `npm.cmd audit --audit-level=moderate` reported zero known vulnerabilities.
- First browser run, 40 passed and seven failed. The tests caught mismatched accessible logo names, assumptions about a qualifying budget, insufficient feasible Atlas candidates and a drag that ended on the event plaza. Updated the accessible names, added boundary positions, tested the no-match state, and verified rejection of a blocked drag before retrying a legal move. The next run passed 48 of 50. The Atlas midpoint test still expected a half-hour start and the drag test was being revised. The updated tests check the actual midpoint against the CSV and require both rejection and successful movement.
- `npm.cmd run check` passed formatting, zero-warning lint, type checking, 90 Node tests with zero skipped and the production build. The build warned about bundle size and two library directives. These did not prevent packaging.
- `npm.cmd run test:india`, `npm.cmd run test:residential` and `npm.cmd run test:landmarks` passed three public locations, five residential neighbourhoods and four landmarks. `node scripts/check-annual.mjs` passed the Atlas handoff and 60 monthly checks. See the [verification note](VERIFICATION.md). No provider photos or private locations were added to the evidence.
- `node scripts/sample-decision.mjs` produced a three-page A4 proposal and a one-page blank field sheet. Print emulation found no horizontal overflow on the proposal pages. The first capture attempt timed out waiting five seconds for recalculation. Increased the capture wait and repeated `node scripts/record-decision.mjs` and `node scripts/package-decision.mjs`. The extracted offline app and video played without page errors or external requests. The recording is 112.2 seconds at 1440 × 1050.
- Verified all five static entry points locally under a /ShadeWise/ path at 390 px. Checked the demo and web files against the rebuilt output. Reviewed tracked contents, history and documentation paths for credential patterns, unsafe browser APIs and broken local references. These checks cannot certify the application. No GitHub remote or signed-in deployment tool was available. External Actions execution, publication and submission are not available.
- Final command `npm.cmd run test:browser -- --timeout=120000` passed all 50 Chromium tests in 5.1 minutes, including the CSS, keyboard, field, sampling, obstruction, site handoff, printing and archive tests. With 90 unit tests, 140 automated checks passed. The 12 live location checks and the 60 monthly comparisons are reported separately.

### Enterprise · 22 December 2026

Codex inspected repository instructions, checked Git status and available commands, cloned the clean Precision history without hard links, removed the local clone remote and archived the source and releases within the project. Exact model ID, reasoning setting, speed, token totals, elapsed session time and cost are not available. No GitHub remote, GitHub CLI or deployment CLI was available. No publishing or external validation is claimed.

### 22–23 December 2026 · Enterprise calculations

Restored 143 locked packages offline. No dependencies changed. npm audit reported zero known vulnerabilities. Node ran five new model tests successfully, including comparison against complete enumeration of small portfolios. The first geography scripts started before the standalone build existed and failed. After building the Enterprise copy, all three public sites, five residential areas and four landmarks passed. An optional height network request failed on the landmark run. The mapped fallback remained available. These tests do not establish the accuracy of inferred heights. A first interface write was blocked by the automatic approval service usage limit and did not reach disk. Model and usage settings are not available.

### Enterprise interface and initial browser review · 23 December

After the service became available, the approved file operation succeeded. Used React, TypeScript, Node, Playwright, axe, Git, screenshots, responsive measurements and print emulation. A first offline inspection timed out while a build was in progress. The first targeted browser run passed seven of nine tests. Opening timed out in one test and a portfolio action overflowed by three pixels at 320 px. Corrected the header, removed stale mobile branding and added exact-match fictional sample reuse. Settings and geometry changes bypass the sample. The updated recording includes the dependency and shared funding decisions. No new provider was added.

### Enterprise package verification · 23 December

`npm.cmd run check` passed Prettier, ESLint, strict TypeScript, all 95 Node tests without skips, and the Vite build. Vite reported a bundle-size warning and two library directive warnings. The build verified 22 Atlas Pro entries and 18 static entries. `node scripts/school.mjs` and `node scripts/district.mjs` matched the saved calculations. `node scripts/sample-decision.mjs` verified three A4 proposal pages and one blank worksheet. Inspected the print-emulated pages and checked the content widths at 795 px. The three report widths were all 795 px. Desktop and 320 px mobile captures confirmed the Enterprise branding. The five static entry points loaded at 390 px under a local subdirectory without remote requests. No personal readings, private site data or third-party map imagery were collected for these checks.

### Accessibility correction · 23 December

The first full Enterprise run flagged light text on white and mint cards through axe. A separate Playwright clock and focus test detected that closing the dialog left the start button unfocused. The narrower mobile header check passed. Corrected the colour selector and explicit focus restoration. Independently, the five-city annual script passed the Atlas handoff and all 60 monthly checks. The first video recorded the earlier styling, so the release needs a fresh capture.

### Local viewer reliability · 23 December

The first complete Chromium run passed 51 of 55 tests. In addition to the two contrast checks and the timed tour focus check, the offline 3D gateway fixture timed out while showing setup instructions. The local availability check previously gave up after a single failed request. Added a bounded retry for transport errors on the loopback status route only, plus a test which deliberately interrupts the first request and checks that no provider action precedes consent. A separate focused Chromium run confirmed focus restoration after both Close and Escape and zero automated A/AA violations on Overview, Portfolio and Dependencies.

### Release candidate · 23 December

Rebuilt with `npm.cmd run check` after the mobile, contrast, focus and gateway changes. All 95 Node tests passed with zero skipped. Repeated the two-file ESLint and Prettier checks for the gateway change. No advisory was reported by the official npm registry check. Fresh results matched the packed synthetic samples. `node scripts/sample-decision.mjs`, `node scripts/record-decision.mjs` and `node scripts/package-decision.mjs` produced the offline kit. Checked the eight entries against their inputs and tested the extracted HTML and WebM offline. Playback metadata was 119.12 seconds at 1440 × 1050. Inspected frames near the beginning, middle and end. This is separate from the in-app tour, whose 90-second stop, replay and focus return passed under a controlled browser clock. The updated screenshots use only fictional campus geometry and the bundled public reference image.

### Final local verification · 23 December 2026

Codex ran `npm.cmd run test:browser -- --timeout=120000` on the corrected build. All 55 tests passed in 6.3 minutes, including fault injection and the 90-second guided clock. Together with the 95 Node tests this is 150 passing automated checks. Live provider checks and monthly comparisons are separate. The review covered 158 tracked paths, 146 local references, the source archive, Git history, the release contents, eleven SHA-256 entries and comparison against the unchanged Precision source and build backup. No flagged credential pattern or unsafe application API was found. Review is limited to these checks. No public repository, live deployment, competition ranking or real-world approval is claimed. Model ID, speed, reasoning setting, token counts and cost are not available.
