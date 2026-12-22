# ShadeWise Impact

## A decision for an Indian school

Nila Public School is a fictional Bengaluru campus. The latitude and longitude are a city reference for the sun calculation. The 84 × 54 m grounds, occupancy, building heights, prices and planting assumptions are illustrative. The design is not associated with an actual school or any individual.

1. Open **release/ShadeWise-Impact.html** in a current browser. Alternatively open **impact.html** on the hosted build, visit **/#impact** in development, or choose **Impact studio** in the Atlas header.
2. Begin with the ₹2,00,000 installation cap. On 15 April 2026 the assembly court holds 240 people at 08:00–09:30, the lunch courtyard holds 144 at 12:00–13:30 and the pickup queue holds 72 at 15:00–16:30. The example gives assembly an additional priority factor of three.
3. Compare **People first** and **Equal zones**. Select a zone to move the shadow clock to the beginning of its use. Use **Swipe** or **Side by side**. Change the priority to Lunch courtyard in **Plan settings** and recalculate. Some settings give the same answer. Try the January case below.
4. Set the tree growth control to 0, 5, 10 and 15 years. This changes tree geometry and reruns the estimates while keeping the same locations. Change the design horizon in settings to search for a new layout. The shadow clock uses the original study date across every tree age so the effects of tree growth remain comparable.
5. Review **Costs & growth**, **Confidence** and **Field checks**. Try **Present** for a full-screen walkthrough. If the browser denies full screen, an in-page presentation remains available.
6. Open **Executive brief** and print or save a PDF. Export samples for the selected age. The **Placement CSV** in Costs & growth gives asset centres east and south of the north-west corner, in metres. CSV files use numerical data and known identifiers. The zone numbers match the display.
7. Use **Study library** to save named studies locally or download an Impact JSON file. The library keeps the study, settings, selected plan, age and clock. Browser storage is specific to the profile and origin. Export before changing machines. Field observations are session-only and have a separate CSV.
8. Choose **Open in 3D editor** and confirm the transfer. Atlas uses the existing site proposal as the reference and adds the chosen investments at their displayed age. Change an object, measure a distance or inspect seasonal shade. Use **Undo** to restore the previous Atlas project. Return through **Impact studio → Study library → Use current Atlas site** to run a fresh optimisation on the edited site. Imported Atlas imagery stays out of the Impact diagram. Every imported site's custom or local photo can be present in a saved study, so keep private files off public repositories.

## Reproducible example

At design age five on 15 April, People first and Equal zones both select two trees and one cantilever for ₹1,41,000. The model estimates 70.0 extra shaded person-hours that day. The roof-only comparison is 67.9 hours at ₹1,12,000. Three trees alone add 9.4 hours at ₹43,500. Try 15 January and ₹14,500 for a one-tree priority trade-off.

## Occupancy and search

The planner samples the midpoint of each occupied five-minute daylight interval on a 40 × 28 grid per zone. Each observation contributes attendance multiplied by additional shaded fraction and 5/60 hours. Weights affect selection only. Avoid duplicating a group in two simultaneous zones. The search considers a grid and perimeter positions, rejects building and mature crown conflicts, enforces setbacks and keeps support pads outside activities. The school has additional protected paths, a playing surface and a road. Check eligibility, access, real dimensions and prices locally. See the [decision guide](DECISION.md).

## Prices and growth

The default illustrative costs are ₹1,12,000 per installed roof and ₹14,500 per planted tree. Annual care is ₹3,600 per roof and ₹1,250 per tree. The installation cap does not cover upkeep. With assembly priority, upkeep is ₹6,100 annually and the undiscounted five- and ten-year totals are ₹1,71,500 and ₹2,02,000. Obtain written local quotations for labour, taxes, materials, irrigation, structural review and replacement.

Each new tree starts at a 2 m crown and 2.5 m height. The illustrative Neem profile reaches 8.4 m crown and 11 m height at 14 years. Pongamia reaches 7 m and 9 m at 12 years. Compact ornamental reaches 5 m and 6 m at 9 years. Dimensions interpolate linearly and stop at the cap. The user can adjust the rate to 50–150%. These example parameters are assumptions for testing a decision. They are not site-specific biological measurements or planting advice. Confirm species, shade density, survival, pruning and irrigation with a local arborist. For background see the [World Agroforestry Pongamia profile](https://apps.worldagroforestry.org/treedb/AFTPDFS/Pongamia_pinnata.PDF).

For a five-year projection, sum each year's study-day estimate at tree ages 0–4 and multiply by the chosen days per year. Ten years uses ages 0–9. Divide installation plus years of care by accumulated extra person-hours or accumulated extra zone square metre-hours. A zero denominator shows a dash. The calculation holds the calendar day and occupancy fixed and includes no seasonal weather, discounting, inflation, mortality, heat-health benefit or financial payback.

## Field verification

1. Choose an accessible level site, enter its coordinates and check the UTC offset in Atlas. Bring the site into Impact. Do not use the fictional campus coordinates for a measurement elsewhere.
2. Measure a vertical pole, then record its shadow from the base to the tip at two or three daylight times. Note local date, time, length and bearing clockwise from true north. A magnetic compass may require correction. Keep photos and identifying details out of submissions.
3. Enter each observation in **Field checks**. The predicted length is pole height divided by the tangent of solar elevation. The shadow bearing is the sun azimuth plus 180° wrapped at 360°. Angular error is the shorter arc. Near-horizon predictions are very sensitive to small errors.
4. Export the observations before changing study or settings. Record the measuring method and uncertainty alongside the CSV. A pole test checks one component of the model. It cannot establish the accuracy of building heights, foliage, actual attendance or heat safety. No genuine field measurements were supplied for this release.

## Verification and delivery

Use the [source instructions](../README.md) and run `npm run check` followed by `npm run test:browser`. The [Impact model tests](../tests/impact.test.ts) cover the simulation, costs, validation and ties. The [browser tests](../tests/impact.spec.ts) exercise the offline case, accessibility, file handling, print generation, comparisons and Atlas handoff. To record the keyless example with a locally installed Playwright Chromium and FFmpeg, run `node scripts/record-impact.mjs` after building. The recording contains the illustrative study only. No Google 3D session is needed. See [Google setup and limits](GOOGLE-3D.md) for the separate optional Atlas viewer.
