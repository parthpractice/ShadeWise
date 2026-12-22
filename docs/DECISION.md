# ShadeWise Decision Intelligence

## A ₹2 lakh decision

A fictional school in Bengaluru wants 25,000 extra shaded person-hours per year. A planner can recommend five trees and one canopy for ₹1,84,500 or add a sixth tree and spend ₹1,99,000. The lower price meets the original target by only 58 hours in the monthly estimate. Reducing 200 assumed days to 199 takes it below the target. The sixth tree gives a larger margin. Neither option covers a 15% installation increase within the original budget.

### Try the case in two minutes

1. Open **ShadeWise-Decision-Intelligence.html**. The included campus runs offline. Gold outlines mark new assets. Switch **Existing** and **Proposed**, play the clock and inspect the afternoon. The map time has no effect on the annual totals.
2. Select **Analyse a campus**. Compare **Most hours** and **Shade equity**. Review the zone that gains least. The clock, objective and spending preview follow you to the annual screens. **Check every date** compares the selected design and the study-day design over all active dates.
3. Under **Risk & resilience**, enter **25000**. Examine the base outcome, timetable change and tree loss. Compare the cheaper option using **Inspect this cost**. The selected spending limit controls which layout is shown. The configured study budget is used for all risk checks.
4. Restore the study budget and try **Preview with reserve**. This selects the most hours at a limit of floor(budget × 100 / 115). That leaves room for a one-time 15% allowance rounded up to the next rupee. The reserve can reduce coverage. Review the shortfall before adopting a plan.
5. Open **Investment proposal**. Match the numbered trees and canopy to the asset schedule, check care and funding and print or save a PDF. Export **Quantities CSV** for installation dimensions and unit prices. **Risk CSV** contains hours and expense margins. These CSVs omit location names and coordinates on Earth. Asset centres use local metre offsets.
6. **Optimise my campus** opens the editable study assumptions. Change attendance, budget, growth, activity periods and use days, then recalculate. **Explore a location** opens Atlas search. Enter a public place only if you want to contact the optional map providers. After editing the site, select **Impact studio → Study library → Use current Atlas site → Overview**.

### What the eleven cases mean

All results below are estimates for the synthetic school at age five, apart from the planting case. Each design keeps the same positions. A person-hour is one person in modelled shade for one hour. The risk engine samples the 15th of each active month in the chosen study year, using local daylight half-hours. It averages the monthly estimates and multiplies by the number of use days. The optional daily replay is a separate check of sampling.

| Case                               | Six trees and one canopy | Five trees and one canopy |
| ---------------------------------- | -----------------------: | ------------------------: |
| Expected conditions                |                   25,477 |                    25,058 |
| Growth 20% slower                  |                   23,629 |                    23,364 |
| Installation prices 15% higher     |                ₹2,28,850 |                 ₹2,12,175 |
| All activities 30 minutes later    |                   23,359 |                    22,935 |
| One fewer use day                  |                   25,350 |                    24,933 |
| 190 use days                       |                   24,203 |                    23,805 |
| Worst single tree loss             |                   23,512 |                    23,093 |
| Lower buildings                    |                   25,652 |                    25,233 |
| Taller buildings                   |                   25,375 |                    24,962 |
| Planting size                      |                   18,494 |                    18,494 |
| Combined pressure                  |                   20,584 |                    20,331 |
| **Cases meeting hours and budget** |              **4 of 11** |               **2 of 11** |

Hours are additional annual person-hours, rounded for display. The price-only row keeps the original shade. The combined row also includes that increase. Each case must meet the hours target and stay within the installation budget, using unrounded calculations. The count includes expected conditions. The cases are hand-selected and correlated, with no assigned incidence, so the count is not a probability, reliability certification or forecast. Compare the denominators when asset types differ.

- **Growth and loss.** Multiply the growth rate by 0.8. The planting case uses age zero. Test each tree separately as absent for the whole year and report the greatest annual loss. The installation cost is retained. The asset number corresponds to the printed schedule. Existing trees are held fixed.
- **Calendar and timing.** Test one fewer day and 95% of the assumed days rounded down, minimum one. Skip duplicates. A half-hour delay moves the complete occupied window of every active group without changing its duration. Omit the timing case if it would cross midnight.
- **Height.** Change locally drawn building heights and inferred context by the configured variation in each direction. Retain entered, published and tagged context heights. Each test recalculates existing shade at the same changed heights before measuring extra benefit.
- **Combined pressure.** Apply the shorter calendar, slower growth, later activities and higher prices together where applicable. Tree failure, planting size and height changes are separate. Omit unavailable cases and explain the exclusions.
- **Money.** The reserve is 15% of capital once. Ongoing care is separate. One-, five- and ten-year estimates use constant prices with no discounting, escalation, mortality replacement or contingency on care. Obtain site-specific quotes.

### Why a planner might change the recommendation

The sixth tree increases the base estimate by roughly 419 person-hours a year. It requires another ₹14,500 initially and ₹1,250 a year in care. A planner who expects 190 use days can see that the lowest tested design meeting 25,000 hours under that calendar costs ₹2,24,000. A school unable to increase capital should choose which activities to prioritise and examine available temporary shade. The current optimiser can miss better layouts. The application cannot approve construction.

The Shade Equity Index averages a zone attainment mean and its minimum, giving each half of the score. Each zone's mean occupied daylight coverage is divided by the target and capped at 100%. Empty or unobservable zones are excluded. With no usable observations the index is unavailable. It measures spatial service in the selected zones. It has no independent demographic or health validation.

### Field evidence and pilot feedback

1. Obtain permission to use the site. Confirm its coordinates, clock and local date. Use **Field checks → Print field sheet** or the included blank sheet. Do not treat the school demo coordinates as your own location.
2. Measure a known vertical pole on level ground in clear sunlight. Record height, length from base to shadow tip, true-north bearing, date and time. Repeat at three distinct times. Note uncertainty and obstructions. Avoid collecting identifiable photos, names or private addresses.
3. Enter genuine readings in **Field checks**. Review absolute differences in metres and degrees. The bearing calculation follows the shorter angular arc. The sheet reports a mean, maximum length error and number of distinct times. A pole checks solar projection only. It does not establish real neighbourhood building heights, school attendance or thermal safety.
4. Export before changing the study or closing the page. The original field CSV contains exact coordinates. **Anonymous summary** omits coordinates and names but retains times. The proposal includes aggregate errors only if selected. Measurements remain in this session and are excluded from saved studies.
5. Let a facilities planner try the decision without coaching. Ask which assumption could reverse their decision. **Get feedback from a planner** supports a local text export after explicit consent. Clear identifying details before sharing anything. Feedback is excluded from proposals and is lost when leaving the tab. No observations or endorsements were supplied with this release.

## Verification and delivery

From a source checkout follow [setup and publication](../README.md). The [model tests](../tests/risk.test.ts) independently reproduce tree loss and timing changes. [Browser tests](../tests/decision.spec.ts) cover offline navigation, change of objective, eligibility, privacy choices, print page counts and accessibility. Read the [annual methodology](INTELLIGENCE.md), [field and growth guide](IMPACT.md) and [Google viewer restrictions](GOOGLE-3D.md) for companion tools.

After building with Chromium and Playwright FFmpeg installed, run these commands to reproduce the sample proposal, observation sheet, offline recording and verified demonstration archive.

```powershell
node scripts/sample-decision.mjs
node scripts/record-decision.mjs
node scripts/package-decision.mjs
```

The first command updates the two synthetic screenshots in docs/images. Browser or font changes can affect page breaks. The school sample is checked at three A4 pages and the blank sheet at one. Long names or custom layouts can require additional pages.
