# ShadeWise Impact

## A decision for an Indian school

Nila Public School is a fictional Bengaluru campus. The latitude and longitude are a city reference for the sun calculation. The 84 × 54 m grounds, occupancy, building heights, prices and planting assumptions are illustrative. The design is not associated with an actual school or any individual.

1. Open **release/ShadeWise-Impact.html** in a current browser. Alternatively open **impact.html** on the hosted build, visit **/#impact** in development, or choose **Impact studio** in the Atlas header.
2. Begin with the ₹2,00,000 installation cap. On 15 April 2026 the assembly court holds 240 people at 08:00–09:30, the lunch courtyard holds 144 at 12:00–13:30 and the pickup queue holds 72 at 15:00–16:30. The example gives assembly an additional priority factor of three.
3. Compare **People first** and **Equal zones**. Select a zone to move the shadow clock to the beginning of its use. Use **Swipe** or **Side by side**. Change the priority to Lunch courtyard in **Plan settings** and recalculate. Watch which area gains shade and which area loses it.
4. Set the tree growth control to 0, 5, 10 and 15 years. This changes tree geometry and reruns the estimates while keeping the same locations. Change the design horizon in settings to search for a new layout. The shadow clock uses the original study date across every tree age so the effects of tree growth remain comparable.
5. Review **Costs & growth**, **Confidence** and **Field checks**. Try **Present** for a full-screen walkthrough. If the browser denies full screen, an in-page presentation remains available.
6. Open **Executive brief** and print or save a PDF. Export samples for the selected age. The **Placement CSV** in Costs & growth gives asset centres east and south of the north-west corner, in metres. CSV files use numerical data and known identifiers. The zone numbers match the display.
7. Use **Study library** to save named studies locally or download an Impact JSON file. The library keeps the study, settings, selected plan, age and clock. Browser storage is specific to the profile and origin. Export before changing machines. Field observations are session-only and have a separate CSV.
8. Choose **Open in 3D editor** and confirm the transfer. Atlas uses the existing site proposal as the reference and adds the chosen investments at their displayed age. Change an object, measure a distance or inspect seasonal shade. Use **Undo** to restore the previous Atlas project. Return through **Impact studio → Study library → Use current Atlas site** to run a fresh optimisation on the edited site. Imported Atlas imagery stays out of the Impact diagram. Every imported site's custom or local photo can be present in a saved study, so keep private files off public repositories.

## Reproducible example

These numbers are model outputs at design age five using the defaults. They refer to additional shaded person-hours on the chosen study day.

| Alternative                        | New assets           | Installation | Added person-hours |
| ---------------------------------- | -------------------- | -----------: | -----------------: |
| People first, priority on assembly | 6 trees and 1 canopy |    ₹1,99,000 |              129.6 |
| Equal zones                        | 5 trees and 1 canopy |    ₹1,84,500 |              130.0 |
| Canopies only                      | 1 canopy             |    ₹1,12,000 |               72.9 |
| Trees only                         | 6 trees              |      ₹87,000 |               62.5 |

The equal-zone plan produces a slightly higher total at a lower price. People first gives assembly a larger share. Moving from equal zones to the assembly-priority plan raises mean assembly shade from about 19.0% to 28.3% and lowers lunch shade from 29.4% to 13.8%. Neither area reaches the 40% target in the priority example. The pickup queue reaches it at all three samples. A planner should ask which group has fewer safe alternatives before deciding. The difference in total person-hours is too small to treat as a precise ranking of real outcomes.

## Occupancy and search

- The engine uses 30-minute local samples, includes the start time, excludes the end and skips periods with no direct sunlight. People counts are average simultaneous attendance for that zone. A person in extra shade for half an hour contributes 0.5 person-hours. This is expected exposure under uniform use, not a count of distinct pupils. Enter disjoint groups when times overlap.
- For each occupied zone and time, rasterise the union of shadows on a 40 × 28 grid. Ground-level buildings are excluded from the eligible outdoor cells. Count only cells shaded by the investment that were previously in sun. The displayed benefit is the sum of the new shaded fraction multiplied by attendance and half an hour. Additional zone square metre-hours sum new shaded ground during occupied periods. Overlapping activity zones may represent the same physical space more than once. The general Atlas site measure uses different sampling and includes a building's footprint. Do not equate that percentage to these outdoor zone measures.
- Test a 9 × 6 site grid, zone centres and four offsets per zone. Reject candidates that collide with existing objects or conservative mapped bounds, exceed the installation budget, or fall outside the site. Mature tree space is reserved. By default new trunks avoid a central rectangle spanning 70% of each zone's width and depth. A concept roof is 12 × 8 m, 4 m high. Engineering feasibility, utilities, egress, foundations, setback requirements, exact trunk positions and school safety need on-site review.
- Try greedy selection by marginal benefit and by marginal benefit per rupee. Keep the stronger result for the stated objective, using cost to break tied totals. Deterministic candidate order resolves equal step scores. Stop at eight additions or the 64-object editor limit. This search does not guarantee a global optimum.
- People first multiplies the newly shaded fraction by attendance, the selected weight (1, 1.5, 2 or 3) and an optional additional 3× priority. The portion closing the sample's shortfall to target receives double weight. Canopies only and Trees only apply that score to a restricted asset type. Equal zones sums each active zone's mean fraction gained. Priority multipliers never inflate the reported person-hours.
- The confidence view scales editable buildings and uncertain map heights down and up, with ±20% as the default. It keeps published, explicitly entered and OSM-tagged map heights fixed. It compares the same assets in all three scenarios and repeats the placement search. The resulting range is a sensitivity test. It has no statistical confidence level.

## Prices and growth

The default illustrative costs are ₹1,12,000 per installed roof and ₹14,500 per planted tree. Annual care is ₹3,600 per roof and ₹1,250 per tree. The installation cap does not cover upkeep. With assembly priority, upkeep is ₹11,100 annually and the undiscounted five- and ten-year totals are ₹2,54,500 and ₹3,10,000. Obtain written local quotations for labour, taxes, materials, irrigation, structural review and replacement.

Each new tree starts at a 2 m crown and 2.5 m height. The illustrative Neem profile reaches 8.4 m crown and 11 m height at 14 years. Pongamia reaches 7 m and 9 m at 12 years. Compact ornamental reaches 5 m and 6 m at 9 years. Dimensions interpolate linearly and stop at the cap. The user can adjust the rate to 50–150%. These example parameters are assumptions for testing a decision. They are not site-specific biological measurements or planting advice. Confirm species, shade density, survival, pruning and irrigation with a local arborist. For background see the [World Agroforestry Pongamia profile](https://apps.worldagroforestry.org/treedb/AFTPDFS/Pongamia_pinnata.PDF).

For a five-year projection, sum each year's study-day estimate at tree ages 0–4 and multiply by the chosen days per year. Ten years uses ages 0–9. Divide installation plus years of care by accumulated extra person-hours or accumulated extra zone square metre-hours. A zero denominator shows a dash. The calculation holds the calendar day and occupancy fixed and includes no seasonal weather, discounting, inflation, mortality, heat-health benefit or financial payback.

## Field verification

1. Choose an accessible level site, enter its coordinates and check the UTC offset in Atlas. Bring the site into Impact. Do not use the fictional campus coordinates for a measurement elsewhere.
2. Measure a vertical pole, then record its shadow from the base to the tip at two or three daylight times. Note local date, time, length and bearing clockwise from true north. A magnetic compass may require correction. Keep photos and identifying details out of submissions.
3. Enter each observation in **Field checks**. The predicted length is pole height divided by the tangent of solar elevation. The shadow bearing is the sun azimuth plus 180° wrapped at 360°. Angular error is the shorter arc. Near-horizon predictions are very sensitive to small errors.
4. Export the observations before changing study or settings. Record the measuring method and uncertainty alongside the CSV. A pole test checks one component of the model. It cannot establish the accuracy of building heights, foliage, actual attendance or heat safety. No genuine field measurements were supplied for this release.

## Verification and delivery

Use the [source instructions](../README.md) and run `npm run check` followed by `npm run test:browser`. The [Impact model tests](../tests/impact.test.ts) cover the simulation, costs, validation and ties. The [browser tests](../tests/impact.spec.ts) exercise the offline case, accessibility, file handling, print generation, comparisons and Atlas handoff. To record the keyless example with a locally installed Playwright Chromium and FFmpeg, run `node scripts/record-impact.mjs` after building. The recording contains the illustrative study only. No Google 3D session is needed. See [Google setup and limits](GOOGLE-3D.md) for the separate optional Atlas viewer.
