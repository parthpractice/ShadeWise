# ShadeWise submission checklist

The entrant confirmed **23 December 2026** as the submission deadline. Verify the exact cutoff time and time zone, individual challenge window, form fields and attachment limits in the invitation or submission portal. Aim to submit on **22 December** and keep the receipt.

## Paste-ready description

ShadeWise Decision Intelligence helps schools decide where to invest a limited shade budget. A fictional Bengaluru school compares 240 layouts across the year, tests selected designs against changing timetables, cost increases and tree loss, and identifies underserved activity zones. One fewer school day takes the cheaper design below its target. Interactive shadows, a transparent Shade Equity Index and an itemised proposal make the trade-offs visible. The planner runs offline. Codex supported the development lifecycle from requirements and calculations through testing, packaging and automation.

## Recommended opening demonstration

1. Open the project root or **ShadeWise-Decision-Intelligence.html**. Ask where the fictional school should invest ₹2 lakh. Switch Existing and Proposed and play the clock.
2. Open **Annual strategy**. Compare Most hours and Shade equity. Explain the monthly search and optional daily replay. Return to Most hours.
3. Open **Risk & resilience**. The six-tree option meets both thresholds in four of eleven cases. Select **Inspect this cost**. The cheaper plan clears the target by 58 hours and falls short at 199 days. These counts are not probabilities.
4. Restore the study budget. Try **Preview with reserve**, then exit the preview. Open **Investment proposal** for quantities, annual care, clearance checks and limitations.
5. Show the blank observation sheet. Describe any genuine measurements separately. Never imply adoption by a real school. Keep the keyless ZIP ready as a fallback. Review the [decision guide](DECISION.md).

## Residential demonstration

Choose **Search address** and **Koramangala**. Check the available sources and select **Open site**. Focus on a home, change the study time and explain the difference between recorded and inferred heights. Enter a different height, then restore it. Search for a different neighbourhood to show the same workflow without a preset. Use the offline Boston and landmark examples if providers are unavailable.

## Landmark demonstration

Choose **Explore India in 3D**, then Qutb Minar and **Open site**. Inspect the published 72.5 m height, move the slider between morning and afternoon and compare the projected length. Halve the height, show how the estimate changes and restore the original. Explain that the sun angles have been compared with JPL Horizons and the reconstructed geometry still needs field validation. Keep the photo source credits visible.

## Short demo

1. Open Boston City Hall Plaza. Explain that MassGIS supplied the aerial, while heights and design objects are estimates. At 4:30 PM, compare 16.8% baseline with 28.4% proposed shade.
2. Shift-drag to orbit, scrub to morning, then turn on Shade hours. Compare the daytime pattern against the current instant. Return to 4:30 PM.
3. Choose **Suggest placement**. In the default proposal, 29 clear positions are evaluated. The best tested addition improves mean zone shade by about 1.8 percentage points. Switch the scoring window to 09–17.
4. Apply the result and open Export report. Download a CSV or GeoJSON and show the report. Finish with Search address. Try Gateway of India, Mumbai, select the landmark, verify the satellite preview, open the site and press Play day. Explain that only the projected shadows move.

## Before submitting

- [ ] Confirm map and search provider terms for the intended use and traffic. Keep online imagery out of the evidence archive.
- [ ] Confirm individual eligibility, originality, allowed challenge dates and any required account linkage. The local Git author is a project-only placeholder.
- [ ] Review the public contents for confidential information, private paths and unintended personal information.
- [ ] Follow the [publishing instructions](../README.md). Verify that a signed-out visitor can open the repository, history, AGENTS.md, tests, README and evidence.
- [ ] Verify the latest GitHub Actions run for the submitted commit. Copy the actual repository URL and the latest commit ID from GitHub.
- [ ] Verify the Pages URL including the decision home and intelligence.html entry in a signed-out window at desktop and phone widths. If using the release route, attach the generated ShadeWise-Decision-Intelligence.html or the demonstration ZIP to a public GitHub Release or use the submission form's supported file upload. Check that a signed-out visitor can download it. A local path or a private workflow artifact is not a public URL.
- [ ] Attach the evidence archive if the form allows files, or link to [the evidence log](EVIDENCE.md) in the public repository. Add verified publication details to the submission. Do not include credentials, private account screens or invented usage totals.
- [ ] Paste the project name and description, fill in actual public URLs, declare Codex use truthfully and check the portal's remaining required fields. Submit before the cutoff and keep the receipt.

## Evidence archive

From the project root after building and committing, create an archive from tracked files only.

```powershell
git archive --format=zip --output=release/ShadeWise-evidence.zip HEAD
```

The archive contains a source snapshot, documentation, screenshots, tests and the workflow. Use the public Git repository to inspect commit history. The runnable offline applications, walkthrough recording and local Atlas Pro ZIP are separate files. Keep all credentials out of public materials.
