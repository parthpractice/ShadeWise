# ShadeWise development log

## 19 December 2026 · Understand and plan

The specified project directory was empty, without a repository or project instructions. Checked the local date against the original deadline estimate, later corrected on 21 December. Git, Node and npm were available. GitHub CLI and the checked deployment CLIs were absent. No GitHub or hosting token was detected by the presence checks. No public URL was supplied.

Prioritised a local, static, no-account site planner, a reproducible comparison and a runnable release. Keep examples fictional and run all calculations locally. Begin a new repository with a project-only placeholder Git identity because no author was configured.

## 19 December 2026 · Modelling and tests

Implemented solar direction, clipped projections, union coverage, editable-site validation and canopy search in strict TypeScript. Chose a fixed UTC offset at the selected date so the computer clock cannot silently move a site. Initial tests found intersecting demo zones, coarse area sampling and an incorrect tie fixture. Separated the zones, used 384 × 240 site samples and verified a true tie independently. Updated the deprecated initial ESLint major. All 14 model tests, lint and type checks passed.

## 19 December 2026 · Interactive planner

Built the map in SVG, with local fonts and icons, seeded geometry, editable objects, timeline playback, fixed-offset settings, reference comparison, guided steps and an inspectable canopy suggestion. Reviewed Chromium screenshots at 1440, 1280, 390 and 320 pixels. Corrected a filled landscaping path and increased small-screen label sizes. Added a direction and length guide.

## 19 December 2026 · Browser testing and packaging

Built a self-contained release with embedded styles, scripts, font files and third-party notices. The build emits a restrictive content security policy for hosted and offline use. Chromium passed 12 tests including moving an object, polar night, guide reset, baseline replacement, layout at five widths and opening the HTML with networking disabled.

## 19 December 2026 · Review, documentation and automation

Added automated accessibility checks with axe in Chromium. Its initial report identified two mismatches between control text and accessible names. Aligned the labels and gave the last shortcut its exact time of 11:59 PM. The repeat scan passed. Fixed a linter error in the screenshot helper. Recorded the synthetic planner, mobile and candidate views. Documented setup, testing, data flow, limits and publication. Configured verification on pushes and pull requests, with manual Pages publication from a checked main branch.

## 19 December 2026 · Clean release verification

Checked out the tracked project into an isolated local copy. A lockfile install with lifecycle scripts disabled, formatting, lint, strict type checks, 14 model tests, production packaging and 13 Chromium tests succeeded. The clean copy produced a byte-identical portable file. Reviewed the tracked file list, history, local links, dependency origins and browser data flow. The developer server also displayed the expected 29.4% initial result. No external publication was attempted without an authenticated destination. The owner still needs to publish, verify the public URLs and submit.

## 19 December 2026 · Geospatial revision

The owner requested a professional planning workspace with real geographic context and worldwide use. Preserve the tested first release. Prioritise a georeferenced scene, actual map and city data, inspectable 3D geometry, repeatable project files and decision reports. Distinguish mapped context from measured heights and planned assets.

## 19 December 2026 · Geographic model and renderer

Integrated a Boston aerial study from open MassGIS imagery, a compact local GeoNames catalogue and an opt-in OpenFreeMap vector loader. Added a shared orthographic camera for base photography, extruded context, tree models, shade structures and direct manipulation. Introduced a daylight series, configurable zones, project schema and export functions. Changed the test boundaries for larger sites and taller objects.

## 19 December 2026 · Studio and decision workflow

Replaced the original illustration with the new workspace. Added a 3D camera and overhead mode, physical ruler, numeric and direct object controls, zone editing, map and image import, a daily profile and cumulative shade layer. Added undo and redo, user-initiated browser revisions, portable JSON, comparison report, CSV and GeoJSON. Extended the candidate search to compare selected-time and workday gains.

The first full studio browser suite passed 15 of 17 checks. Improved the accessible label on the overhead switch and returned to Analysis automatically when switching to Baseline. Removed a sticky mobile control that obscured the metric. The repeat suite passed 17/17. The subsequent review added context-state persistence and tests for WebGL fallback and actual pointer picking.

## 19 December 2026 · ShadeWise 2 release verification

- Completed the geographic revision in commits `2ed6b6a` and `dca26b1`. Documented public data rights, local project handling and pilot limits in `08adc39`. Updated the operator guide to cover both placement scoring windows.
- Ran `npm.cmd run format` and `npm.cmd run check`. Formatting, lint, strict types, all 22 model and data tests, the production build and standalone packaging passed. The final `npm.cmd run test:browser` passed all 19 Chromium tests, including drag interaction and the editable fallback for a missing WebGL context. The dependency advisory check reported zero known vulnerabilities.
- Rebuilt from a separate local checkout using the cached packages. The generated standalone file matched the original by SHA-256. Opened the standalone study without network requests, printed a two-page report in Chromium and explicitly loaded a Bengaluru map. Captured fresh desktop and mobile screenshots with `node scripts/screenshots.mjs`.
- Preserved the first version separately. The current release consists of the standalone HTML and a separate Git source and evidence archive. GitHub publishing and hosted workflow verification remain pending account access. No field measurements or independent security certification were obtained.

## 19 December 2026 · Address and satellite edition

Preserved the original planner and verified the backup HTML, source archive and Git history. Created an independent working copy at the same commit (8867b66). Scope for this edition is intentional online address lookup, co-registered satellite imagery and available mapped building geometry, moving solar shadows and live India checks. Keep the original offline workflows.

### Atlas implementation and first review

Integrated Photon query submission, OpenFreeMap vector context and Esri World Imagery at matching metre scale. Reused the 3D engine with roof texture coordinates relative to the new centre and a wider animated shadow overlay. Protected projects and reports from persisting online imagery. The first end-to-end tests loaded three Indian studies. A visual review of the Delhi result exposed overfilled recesses in concave buildings. Replaced the convex envelope for irregular outlines with projected wall faces and an even-odd coverage test. An additional public street-number query returned only the street, so the selector now flags that ambiguity.

## 20 December 2026 · Atlas release checks

The independent Atlas history starts from the original 8867b66 release, with scope in 0ea1373 and working code in dd7e2b4. The earlier application's tracked source and generated release remain separate. A local Git exclusion protects the nested copy from accidental staging in the original repository. The original HTML and evidence ZIP have matching backup hashes and the earlier Git bundle was verified.

Ran the public India checks from the standalone file after fixing the wall projections. During a repeat check with three concurrent Chromium activities, the first launch on the Bengaluru case, development-server smoke check and screenshot capture timed out. A standalone diagnostic showed the expected workspace and GPU readback warnings. Repeated those jobs sequentially. All three live cases, development-server verification and bundled sample captures completed. This incident does not establish a root cause. The live checks use public addresses, without storing online imagery in the source archive.

The release includes a local application, source and evidence, with deployment and public account work still pending. No field survey, provider service commitment or commercial imagery entitlement was established.

## 20 December 2026 · Atlas 3D

Preserved Atlas at 2044cb2. Verified the app and evidence hashes and a Git history bundle, then created this independent copy. Next steps are building-height provenance, realistic surfaces and direct-light shadows, followed by Indian location checks against published heights and solar references.

### Implementation and review

Inspected public building layers and their usage terms. Chose Overture building records over another layer that generates default heights. Used the published 16 December Overture archive to keep the data vintage fixed. The official PMTiles package uses fflate. Reviewed npm metadata and included licence notices. Added height source labels, raised sections, editable heights, four architectural profiles, facade materials, solar shadow maps and a more precise Julian-century calculation.

The first draft had a type error in an arch helper and an invalid pointer reference. Both were fixed. A test expected overhead sunlight through an arch with a closed roof. Corrected the assertion and added a low-angle ray through the actual opening. Initial browser review prompted a smoother soffit curve, masonry finishes around the Qutb complex and clearer provenance in reports. The new solar calculation changes the Boston reference result from 16.9% and 28.5% to 16.8% and 28.4%.

### 20 December 2026 · India verification

Tested the standalone file using public landmark locations and regular address searches in India. A visual check in Mumbai showed two map components intersecting the reconstructed Gateway of India. Replaced the overlapping parts with modelled side chambers, checked the orientation, added a regression test and reran Mumbai. The arch opening is visible. The revised 176 × 132 m landmark study reported 7.8% coverage at 08:00 and 12.2% at 16:00 IST on 21 June 2026. A street search can use a slightly different centre.

The Qutb Minar inspector exposed a floating rectangular outline above the taper. Replaced it with a projected vertical ruler for landmarks. Added checks for the original and edited height and for undo. The README and evidence use only the local survey grid and the redistributable Boston example. Live satellite images are excluded.

### 20 December 2026 · Release

The final local build passed formatting, lint, type checking, 41 unit tests and 24 browser tests. Rebuilt the standalone application and refreshed the evidence images. Inspected the final Qutb Minar height marker and checked the app and evidence against the preserved Atlas version. Verified that the previous Atlas history bundle is complete and both previous release files match their backups. This copy has no Git remote. The public repository, hosted workflow and deployment remain unverified.

## 20 December 2026 · Atlas World

Preserved Atlas 3D at b3cb3f2 with matching app and evidence copies and a verified full-history bundle. Cloned a separate working repository and installed the pinned packages from the project cache. Investigating general residential coverage, height sources, rendering, shadow agreement and opt-in Indian checks.

### Residential build and review

The Overture sample showed sparse explicit heights. Chose Google Research Open Buildings Temporal where available because the public 2023 records include regional estimates usable without credentials. Kept the same address pipeline and added Overture outlines where the primary map is sparse. Wrote a bounded, narrow GeoTIFF reader and verified the coordinate conversion, decoding and sample filtering. Added facade relief and building focus. No new package was installed beyond the existing lockfile.

During format exploration, a diagnostic chose a smaller overview than intended. Stopped the request and added explicit range and decompression bounds and a test for invalid sizes. The first Koramangala view was centred on an open field. Moved the shortcut to a block of housing and inspected the result. Adjusted the height marker, mobile inspector and scale position. Corrected even-sample medians to average the middle pair and reran the district tests. A new test needed another formatting pass before the check succeeded.

## 21 December 2026 · Atlas World local release

Reviewed the final browser results and evidence. All 50 unit tests, 26 browser tests and five live residential cases passed. The new height lookup reached 1,040 of 1,300 footprint rings across the five studies. These are estimates from the regional raster. No sampled house had a matched explicit OSM height tag and no physical heights were measured. Documented the difference between tests of behaviour and validation against a survey. Rechecked the previous release and full history backup. Package this edition as the independent standalone HTML and tracked-source evidence archive. No external publication was performed.

## 21 December 2026 · Atlas Pro

Verified the clean Atlas World release at 2d4a1d0 and backed up both files and the full history. Created a separate working repository. Plan to add an optional Google Photorealistic 3D Tiles viewer with safe provider boundaries, Indian coverage checks, and a decision brief for planning teams.

### Viewer and planning workflow

- Added the optional Google Maps Photorealistic 3D Tiles viewer with a one-user local gateway, credential prompt, mobile search, coordinate entry and explicit session start. Added orbit, recenter, zoom, overhead, tilt, date and local time controls. Sunlight is a visual effect and never feeds measurements. Preserved the separate keyless planning experience.
- Added a decision brief for occupied hours, seasonal comparisons, half-hour target checks, net shaded square metre-hours, weak periods by activity zone, outdoor-only comparisons, CSV and print. Adapted the mobile header and retained an accessible workspace shortcut.
- Prepared a portable Node-based ZIP with a Windows launcher. Added the archive to the CI artifact and documented the service boundary. The keyless single-file release remains available. No hosted credential or live deployment was created.

### Local verification and release

Verified four live Indian address searches and their coverage messages. A fifth, non-preset residential test in HSR Layout, Bengaluru, mapped 260 building footprints and passed the independent planner's time, export and height-edit checks. No billing-enabled credential was available to validate a real Google stream. Measured building heights were unavailable for this sample.

The production checks passed 57 Node tests. The final 30 browser checks passed after correcting two selectors associated with the new accessible workspace name and mobile dialog. Inspected the code and data flow, reviewed the dependency audit, checked local references, verified that the ZIP launches without npm and confirmed the old Atlas World backup. See the evidence log for commands, warnings and limits. The deliverables are local. A public repository, hosted build and competition form still require the owner's account.

## 21 December 2026 · ShadeWise Impact

Cloned the reviewed release into an independent repository. Archived the original release files and Git bundle locally. Plan to combine an illustrative Indian school, occupancy-weighted placement, editable rupee costs, growth projections, sensitivity checks, validation and comparative reports. Preserve the original planner and its offline release path.

### Build and evaluate the school case

Implemented the offline Nila Public School workspace with occupancy windows, an editable installation budget, four placement strategies, per-zone comparisons, tree-age controls, projected costs and sensitivity checks. Added a field observation tool, local study library, executive print report, placement schedule, sample exports, a configurable comparison map and a reversible Atlas 3D handoff. Kept the original planner accessible through its existing entry point. New assets are planning alternatives. The school, costs, attendance and species curves are illustrative.

The initial school search allowed trunks on the centre of the assembly court. Added an editable central clearance rule and reserve space for mature crowns. Used the assembly priority case to demonstrate the difference between serving one group and maximising unweighted exposure. Documented the trade-off and added a repeatable offline walkthrough.

### Verification and local release

The reviewed school example compares equal weighting against a ₹1,99,000 assembly-priority installation of six Neem trees and a canopy. At age five the model estimates 129.6 extra shaded person-hours on the study day. The illustrative five-year cost is ₹2,54,500 and ten-year cost is ₹3,10,000. Reported the lower lunch shade alongside the assembly benefit. Verified the executive brief on one A4 page, the new offline entry, project save and import, charts, headers, teaching example and preserved Atlas workflow.

Recorded a captioned browser walkthrough using only the school application, removed blank startup frames and verified playback and the five-file review kit. A cold browser run exceeded the previous one-minute timeout in the existing landmark export check. That case passed on its own and the complete suite passed on rerun with additional timeout headroom. No real school, organisation, third-party field observation or deployment was represented as verified.

### 21 December 2026 · Submission deadline correction

The entrant confirmed 23 December 2026 as the deadline, superseding the previous date. Updated the delivery plan and submission checklist to target 22 December for submission. The exact portal cutoff time and time zone remain unverified. No application code changed.

## 21 December 2026 · ShadeWise Intelligence

Preserved Impact in its own directory, checked its release hashes and cloned the clean commit into an independent working copy. Kept a verified local archive of its history and builds. Plan to evaluate a fixed layout across the school year, compare spending limits, and measure shade equity against the planner’s goal. Verify model invariants, Bengaluru results, browser interactions, accessibility and release files before handing over. Submission deadline supplied by the owner is 23 December 2026.

### Annual calculation engine

Combined the occupied half-hour grids for the 15th of each month. Compared fixed, collision-checked plans under eight capital limits in the Bengaluru case. Added a zone-target fairness search and actual incremental installation costs. The 240-layout pool includes the original study-day plan and lower-cost subsets. Cached masks preserve the existing daily union logic.

### Interactive planning and daily verification · 21 December 2026

Built the annual dashboard, four ranking objectives, spending scenarios, target preview, calendar controls, equity bars, three CSV outputs and an annual print view. Added local study restoration and transfer into the existing editable 3D scene. An optional replay uses all dates in active months, including leap day when applicable. It leaves the search rankings unchanged. The 2026 school replay yielded about 25,465 hours for the annual design and 23,833 for the April layout over 200 assumed use days.

The browser check caught a mismatch between the month buttons’ visible text and accessible names. The controls now expose the visible label and a more precise tooltip. Removed an unused type import flagged by TypeScript and ESLint. Added validation for calendars with too few days, malformed saved choices and cancellations. No dependencies changed.

### Local handoff

Completed the offline Intelligence entry, annual planning guide and demo recording. Generated the Atlas ZIP and verified a separate demonstration ZIP. The case, monthly results, selected budget and report are visible in a 79-second recorded walkthrough. Kept prior Impact browser entry points and existing site tools. The owner still needs to publish a reviewed public repository, verify account-specific requirements and submit before the confirmed deadline.

### Geographic regression checks · 21 December 2026

The annual planner accepted the existing Atlas City Hall Plaza study. Repeated the school experiment with five coordinate pairs. These runs deliberately hold the school geometry and schedule fixed to isolate solar differences. Saved the offline check as scripts/check-annual.mjs.

All 12 live geography scenarios passed across named public places, residential districts and landmarks. The checks used the public data paths of the existing Atlas edition. They did not verify Google Photorealistic 3D Tiles coverage or surveyed heights. Rebuilt the tracked-source evidence archive after adding the repeatable annual coordinate check.

## 21 December 2026 · ShadeWise Decision Intelligence

Started an independent edition from verified commit 50b70e3. Retained the original installation, repository history and a checked local archive. Plan to lead with a guided school investment decision, stress-test fixed designs, prepare a printable procurement proposal, support genuine field evidence and verify the release. Keep the existing entry points usable. The owner supplied 23 December as the deadline.

### Fixed-layout stress tests

Added single-factor and combined cases to the school study. Keep the same positions in every month, account for the worst individual tree loss without an installation refund, isolate care and contingency, and omit inapplicable cases. The two base designs meet both thresholds in four and two of eleven cases respectively. These are deterministic scenarios, not probabilities.

## 22 December 2026 · Decision workflow and print review

Built a map-led opening, moving hourly shadows, routes to Atlas and annual analysis, the risk table and an adjustable investment proposal. The review separates the study budget from a preview limit and identifies the extra funding needed at higher prices. Added numbered locations, clearance warnings, a blank field sheet, coordinate-free results and an optional consent-based feedback download. While reviewing a recording under load, the first screen held only a progress message. Changed it to show the existing site, clock, costs and assumptions as the annual search runs. Retained direct entry to Atlas for the local Pro launcher and atlas.html for hosted users.

### Decision Intelligence release · 22 December 2026

Created the decision guide, updated submission text, and packaged the working application, itemised sample proposal, blank field sheet and captioned walkthrough. Print emulation verified three A4 pages for the sample and one for the blank worksheet. Visually reviewed desktop, phone, print and video frames. Reviewed the archive with networking disabled. Verified five static entry points under a local project subdirectory at phone width. A GitHub remote, published site, partner endorsement, measured field observations and contest receipt are not available.

### Final regression · 22 December 2026

After the opening change, `npm.cmd run check` passed formatting, lint, strict type checking, all 84 unit tests and the production build. The final `npm.cmd run test:browser -- --timeout=120000` run passed all 47 Chromium tests in 3.2 minutes. The 131 total tests count each test once. The build retains warnings about bundle size and Lucide module directives. There is no configured Git remote. The owner still needs to publish, check public access and submit.

## 22 December 2026 · Precision

Preserved Decision Intelligence at ab50f20, including an independent Git bundle and its compiled outputs. Plan: fix time sampling and compare finer intervals, strengthen physical exclusions, make both logos return home, make a public site easy to explore, improve validation and proposal evidence, then audit, test and package the reviewed copy. No live site or field readings assumed.

### Accuracy and clearance · 22 December 2026

The reviewed seven-asset layout failed the refined target test. Replaced half-hour start samples in the impact and annual calculation with five-minute midpoints, weighted observations by duration and added a one-minute check for each base design in risk analysis. Atlas profiles use 30-minute midpoints and retain instantaneous clock controls. A first strict search excluded roof supports within the lunch area. Added an explicit opt-in cantilever assumption with named support edges, engineering warnings and visible pads. Protected all seven school surfaces, mature crowns, new planting pits and footings. No field measurements were available.

Rechecked all 41 generated layouts. Of these, 33 fit the installation cap. The best affordable result changed to 15,601 additional person-hours. The same layout gives 15,605 at one-minute resolution and 15,672 with a full calendar replay. The 25,000 target remains unmet. A smaller design at ₹1,26,500 delivers 15,472 estimated hours.

### Navigation, field evidence and handoff · 22 December 2026

Both original marks were static. The new Home buttons restore the overview from Atlas, annual, proposal, risk and study-day screens while retaining the current study. The school now shows an unmet target. A control overlays protected surfaces and pads. Added a real Boston aerial comparison and a simplified Delhi tower based on a published height. No field readings were supplied. Added a numbered field procedure, a blank sheet and steps for reporting error privately.

Updated the field protocol, investment report, video, competition text, deployment instructions and verification note. Generated three proposal pages and one blank worksheet. Reviewed the desktop and mobile opening, risk comparison, print layouts and representative frames. The local site archive has 18 entries, the Pro package has 22 and the separate demonstration has eight. A public repository, live deployment, external survey and submission receipt remain unverified.

After addressing the browser regressions, the final local run passed 90 Node tests and all 50 Chromium checks. No working tree changes were made to the previous edition.

## 22 December 2026 · Enterprise branch of the product

Preserved Precision at 372fc0f and created an independent local clone with its history, plus a private source bundle and build archive. Plan for Enterprise: verify the financial comparison, re-run the annual search under changed constraints, allocate a shared budget across fictional schools, provide a 90-second walkthrough and retest packaging. Keep the original annual target. No field observations have been supplied.

## 23 December 2026 · Decisions and allocation

Added the target-aware value comparison, new scenario searches, the care-cost calculation and a multiple-choice budget solver. Generated options locally for five explicitly fictional campuses. The Enterprise UI is being integrated and verified separately.

### Enterprise screens · 23 December

Connected the overview, lower-cost preview, dependency explorer, report, five-site planner, restricted layout comparison and reversible walkthrough. Fixed a clipped mobile header and an old edition label. Packaged the exact example calculations for immediate use and kept edited studies on the live solver. Added script checks for both sample files, import and privacy checks and an accelerated tour test.

### Enterprise packaging and QA · 23 December

Updated the public walkthrough, sample reports and submission guidance. All 95 Node tests passed. Recalculation matched all five school scenarios and the five district option sets. Corrected the mobile portfolio header. A separate 320 px browser check confirmed that the portfolio, overview and dialog now fit. Verified all five static entries in a local subdirectory. Generated and visually inspected the three proposal pages and blank worksheet. The printed plan shows that the installation misses the original target.

### Accessibility follow-up · 23 December

Full browser review found a contrast regression on light panels and a missing keyboard focus return when closing the walkthrough. Isolated the gold colour to the dark card action and restored focus to the original trigger when the dialog unmounts. The timed test exercised all six chapters and replay before finding the focus issue.

### Local viewer · 23 December

Made the optional viewer resilient to one transient loopback status failure. Setup still requires the local gateway. The application does not retry billable sessions. Added fault injection to the local artificial-mesh test.

### Release candidate · 23 December

Regenerated the demo materials after the accessibility corrections. Rechecked the four printed pages and all five hosted entry points on loopback. The guided 90-second interaction and the longer captioned recording are separate ways to review the example. The demo ZIP includes both.

### Final local result · 23 December

All 55 Chromium tests passed in 6.3 minutes after the corrections. With 95 passing Node tests the local suite totals 150. Git integrity, release hashes, the extraction checks and the archived Precision comparison succeeded. No public remote, live website or submission receipt was available. The owner steps and paste-ready description are in the submission checklist.
