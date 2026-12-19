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
