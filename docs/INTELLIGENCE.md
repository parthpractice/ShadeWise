# ShadeWise Intelligence · Investment guide

## The question

A fictional Bengaluru school has ₹2,00,000 for installation. It needs shade at assembly, lunch and pickup. Which layout makes the most difference over the school year? What could it save by accepting slightly fewer shaded hours?

Open **ShadeWise-Intelligence.html** in a current browser. Choose **Annual strategy** from the Impact workspace if you opened a different entry. The demo uses synthetic objects, illustrative prices, an assumed 200 use days and five years of growth. All computations happen on this device.

## Reproduce a decision

1. Select **Most hours** with the ₹2,00,000 limit. Compare the green monthly bars with the gold marks for keeping the study-day layout. Select June. Use **Inspect map**, pick an activity and move the local time slider. A preview changes the sun without moving the proposed assets.
2. Choose **Shade equity** and compare the monthly minimum, annual total and assembly coverage. Choose **Priority hours** if assembly should carry its configured extra weight. Look for zones that lose coverage.
3. Return to **Most hours** and select **Check every date**. The optional second calculation checks both fixed layouts on each active date of the study year. Export **Daily CSV** to inspect the daily results. The button is available again when you change the layout.
4. Under **Budget intelligence**, enter **25000** as the extra person-hour target. Select **Preview lowest cost**. The spending limit now shows a what-if scenario. **Restore budget** returns to the study limit. **Use this budget** makes that limit the new planning input and searches again, which can change the candidates.
5. Compare monthly performance in **Annual brief**. Print or save it locally. Download the monthly and budget tables separately. To edit the proposal, use **Open annual layout in 3D editor**, read the replacement notice and confirm. Undo in Atlas restores its previous scene.
6. For your own site, edit in Atlas, then choose **Impact studio → Study library → Use current Atlas site → Annual strategy**. Adjust **Plan settings** for prices, working months, days, tree profile, goals and attendance. Enter distinct groups only once. Use **Study library** to save or download a study. The file retains the annual objective, preview limit, selected month, time and a valid target. Daily cross-checks are recalculated on demand. Private drawings and locations can be in a study file. Keep them private.

## Bengaluru example

With the fictional campus and 200 occupied days in 2026, the year-five annual design has three trees and one cantilever, ₹1,55,500 upfront and ₹7,350 annual upkeep. The estimate is 15,601 additional person-hours. The study-day choice has two trees, one cantilever, ₹1,41,000 upfront and 15,350 extra annual hours. The 365-date replay estimates 15,672 and 15,424 respectively. At the same budget the equity objective estimates 15,561 hours. The goal of 25,000 remains out of reach for the tested options. Set a different goal of 15,000 to explore the ₹1,26,500 alternative. See the [school decision](DECISION.md) for stress cases, convergence and site limitations.

## How the search works

- A 9 × 6 lattice and zone-perimeter points provide candidate locations. Long schedules above 1,200 occupied zone-minutes use a reduced perimeter set to bound memory use. A mature tree crown must fit the site and avoid buildings and other assets. Pits and post pads stay off activities. The full roof stays off protected routes and courts. Manual checks are still needed for roots and utilities.
- The optimiser compares fixed positions on the 15th of each active month, with equal weight per month and the local UTC offset for each date. Sampling uses five-minute midpoints. Each occupied zone has a 40 × 28 grid with overlaps counted once. The full calendar replay rebuilds each date and gives each active month the same weight. It does not change the assumed number of days.
- Greedy passes compare aggregate hours, priorities, equity, equal-zone gains and individual asset types. Some rank gain per rupee. Monthly alternatives, their prefixes, the baseline and study-day selection enter a common deduplicated pool. No global optimum is claimed. Ties use extra hours, cost and a stable coordinate key.
- Risk checks compare the five-minute base estimate against a fresh one-minute calculation. Calendar replay and temporal refinement measure different sources of numerical variation. Neither verifies field performance.

## Shade Equity Index

For each zone with usable occupied daylight, average shade across all its active five-minute intervals. Divide by the chosen shade goal and cap at 100%. Give half the index to the average of these zone scores and half to the lowest. A zone exceeding the goal cannot compensate indefinitely for a poorly served one.

For example, with a 40% target, 40% and 20% shade give attainment scores of 100 and 50. The index is half of 75 plus half of 50, or 62.5. Zero shade yields zero. If no zone is eligible, the score is unavailable. Persistent darkness, zero attendance and fully blocked ground are excluded and shown as missing. One eligible zone measures attainment alone. This project-defined index measures service across marked zones. It has no independent demographic, medical or regulatory validation.

## Reading the budget table

The table maximises annual hours for each limit from zero to twice the configured budget, capped at ₹10 crore. With a zero study budget, it includes exploratory limits up to ₹4 lakh. Changing the selected objective above the table does not change its comparison rule. Scenarios can replace assets, so the rows are alternative designs, not a construction sequence.

The target finder checks every tested layout, including costs between the visible limits. A qualifying layout may exceed the current budget. Marginal cost divides the additional installation expense by extra annual person-hours over the preceding row. A dash means no useful marginal comparison. This metric excludes maintenance. Five- and ten-year totals add annual care at constant prices. Obtain local quotes and check structural, planting, water, safety and accessibility requirements before committing funds.

## Verification and delivery

See [model tests](../tests/annual.test.ts), [browser flows](../tests/annual.spec.ts) and [release instructions](../README.md). The [annual search](../src/model/annual.ts) shares the [daily grid](../src/model/impact.ts). The [calendar replay](../src/model/calendar.ts) rebuilds each date independently of the search masks. Exports use numeric zone IDs instead of personal or user-entered names. Google 3D data never enters the calculation.

After building, run `node scripts/check-annual.mjs` for an offline Atlas transfer and a five-city solar check. The script reuses the same fictional campus at Bengaluru, Mumbai, Delhi, Chennai and Hyderabad coordinates. It compares each monthly gain with a fresh daily calculation. Only the solar inputs change. No actual school or citywide survey is implied.

To regenerate the optional recording and demonstration ZIP, run the following after a successful build with Playwright Chromium and its FFmpeg installed. Run the Intelligence recording last if also reproducing earlier editions, since the recording path is shared.

```powershell
node scripts/record-intelligence.mjs
node scripts/package-intelligence.mjs
```
