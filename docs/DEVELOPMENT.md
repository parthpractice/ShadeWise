# ShadeWise development log

## 19 December 2026 · Understand and plan

The specified project directory was empty, without a repository or project instructions. Checked the local date against the 22 December deadline. Git, Node and npm were available. GitHub CLI and the checked deployment CLIs were absent. No GitHub or hosting token was detected by the presence checks. No public URL was supplied.

Prioritised a local, static, no-account site planner, a reproducible comparison and a runnable release. Keep examples fictional and run all calculations locally. Begin a new repository with a project-only placeholder Git identity because no author was configured.

## 19 December 2026 · Modelling and tests

Implemented solar direction, clipped projections, union coverage, editable-site validation and canopy search in strict TypeScript. Chose a fixed UTC offset at the selected date so the computer clock cannot silently move a site. Initial tests found intersecting demo zones, coarse area sampling and an incorrect tie fixture. Separated the zones, used 384 × 240 site samples and verified a true tie independently. Updated the deprecated initial ESLint major. All 14 model tests, lint and type checks passed.

## 19 December 2026 · Interactive planner

Built the map in SVG, with local fonts and icons, seeded geometry, editable objects, timeline playback, fixed-offset settings, reference comparison, guided steps and an inspectable canopy suggestion. Reviewed Chromium screenshots at 1440, 1280, 390 and 320 pixels. Corrected a filled landscaping path and increased small-screen label sizes. Added a direction and length guide.

## 19 December 2026 · Browser testing and packaging

Built a self-contained release with embedded styles, scripts, font files and third-party notices. The build emits a restrictive content security policy for hosted and offline use. Chromium passed 12 tests including moving an object, polar night, guide reset, baseline replacement, layout at five widths and opening the HTML with networking disabled.
