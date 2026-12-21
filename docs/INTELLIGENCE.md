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

The 2026 study uses the 15th of each month, local time in Asia/Kolkata, a 40% shade goal and year-five trees. Inputs are 240 people at assembly, 144 at lunch and 72 at pickup for 90 minutes each. A person-hour means one person in modelled shade for one hour, or two for half an hour. Gains compare each design with the existing site. Attendance is assumed uniform across usable zone area.

| Fixed layout       | Installation | Extra person-hours per 200 days | Lowest monthly gain per day | Shade Equity Index |
| ------------------ | -----------: | ------------------------------: | --------------------------: | -----------------: |
| Existing site      |           ₹0 |                               0 |                           0 |               25.3 |
| April People first |    ₹1,99,000 |                          23,733 |                       100.3 |               51.6 |
| Most hours         |    ₹1,99,000 |                          25,477 |                       113.8 |               66.5 |
| Shade equity       |    ₹1,99,000 |                          24,696 |                       118.8 |               66.9 |
| Priority hours     |    ₹1,99,000 |                          24,302 |                       109.6 |               51.6 |

The annual hours choice improves the monthly estimate by about **1,744 person-hours** at the same installation cost. There is a trade-off. Assembly shade falls from about 31% in the study-day layout to about 22.5%, while lunch increases from about 13% to about 30%. The lowest tested spend reaching 25,000 hours is ₹1,84,500 for five trees and one canopy. It yields about 25,058 hours and requires ₹9,850 per year for care at these rates. The original capital limit has ₹15,500 remaining.

The independent 365-date replay estimates 25,465 extra person-hours for the annual hours choice and 23,833 for the April choice. The difference between those estimates is about 1,632 hours. The quick estimate for the annual choice is about 12 hours higher than the replay. Agreement checks sampling for this example only. It provides no evidence about actual shade on an unsurveyed site.

## How the search works

- A fixed 9 × 6 lattice plus five positions per zone generates candidates. Reserve mature crown clearance and check bounds, existing objects, mapped building boxes and previously selected assets. The search respects the 64-object limit and adds up to eight objects. Keep-out settings protect the centre of each zone from new trunks.
- The model samples each active half-hour at its start and counts daylight on usable ground with a 40 × 28 mask per zone. It merges overlapping shadows. It uses the site’s time zone and checks a fresh offset on each date, or uses a fixed UTC offset if the site has no named zone. One offset applies to each date, including clock-change days.
- The fast search pools all active monthly dates. Greedy passes compare attendance, priority, zone attainment, equal-zone gains and single asset types. Some passes also rank gain per rupee. Single-month alternatives, lower-cost prefixes, the existing site and the original study-day option enter the same pool. Identical positions are counted once. The example tests 240 distinct layouts, including those above the study budget. Ranking only considers affordable options.
- **Most hours** uses unweighted person-hours. **Weakest month** maximises the lowest active monthly gain. **Priority hours** applies the configured weights and triples the focus zone. **Shade equity** uses the index below. For tied scores the planner prefers more actual hours, then lower cost, then a stable coordinate key. No global optimum is claimed.
- Active months receive equal shares of the annual use days. A month with no occupied daylight contributes zero hours. Closed months are excluded and can still be inspected. The date replay also weights months equally and averages all their dates, including weekends, before applying annual use days. It checks the chosen plan and the study-day comparison without reranking the pool. It accounts for leap years. It cannot recreate daily attendance, exact holidays or weather.
- Solar angles come from the chosen study year. Only proposed trees age. The design age sets one fixed size for the entire simulation. The earlier **Costs & growth** tab models a separate study-day plan and repeats that day as trees grow. Use the **Annual brief** for the annual layout.

## Shade Equity Index

For each zone with usable occupied daylight, average shade across all its active half-hours. Divide by the chosen shade goal and cap at 100%. Give half the index to the average of these zone scores and half to the lowest. A zone exceeding the goal cannot compensate indefinitely for a poorly served one.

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
