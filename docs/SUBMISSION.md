# ShadeWise submission checklist

The entrant confirmed **23 December 2026** as the submission deadline. Verify the exact cutoff time and time zone, individual challenge window, form fields and attachment limits in the invitation or submission portal. Aim to submit on **22 December** and keep the receipt.

## Paste-ready description

ShadeWise Intelligence helps schools decide where trees and canopies can provide the most useful shade for a limited budget. A synthetic Bengaluru school case compares fixed layouts across twelve months, then checks the chosen plan against every calendar date. Planners can set a spending limit, find the lowest tested cost for a shade target and see how the least-served activity zone fares. Interactive shadows, tree growth, a transparent Shade Equity Index and a printable investment brief make the trade-offs visible. The planning workflow runs offline without an account or API key.

## Recommended opening demonstration

1. Open **ShadeWise-Intelligence.html**. Give the fictional Bengaluru school a ₹2 lakh installation budget. Show the April layout and the annual layout at the same cost.
2. Select **Shade equity** and explain why a planner might accept a lower total to improve the least-served zone and the weakest month. Return to **Most hours**.
3. Click **Check every date**. Report the modelled totals for 200 use days. Explain the gap between twelve samples and 365 daily calculations.
4. Enter 25,000 in **Budget intelligence**, preview the lowest tested cost and inspect the placement map. Show the difference between ₹1,84,500 installation and ₹9,850 annual care.
5. Open **Annual brief**. Keep the keyless recording ready and the [annual method](INTELLIGENCE.md) available for questions. The [study-day guide](IMPACT.md) covers the growth, field-check and comparison tools. Show Google imagery only with verified access and local coverage.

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
- [ ] Verify the Pages URL including the intelligence.html entry in a signed-out window at desktop and phone widths. If using the release route, attach the generated ShadeWise-Intelligence.html or the demonstration ZIP to a public GitHub Release or use the submission form's supported file upload. Check that a signed-out visitor can download it. A local path or a private workflow artifact is not a public URL.
- [ ] Attach the evidence archive if the form allows files, or link to [the evidence log](EVIDENCE.md) in the public repository. Add verified publication details to the submission. Do not include credentials, private account screens or invented usage totals.
- [ ] Paste the project name and description, fill in actual public URLs, declare Codex use truthfully and check the portal's remaining required fields. Submit before the cutoff and keep the receipt.

## Evidence archive

From the project root after building and committing, create an archive from tracked files only.

```powershell
git archive --format=zip --output=release/ShadeWise-evidence.zip HEAD
```

The archive contains a source snapshot, documentation, screenshots, tests and the workflow. Use the public Git repository to inspect commit history. The runnable offline applications, walkthrough recording and local Atlas Pro ZIP are separate files. Keep all credentials out of public materials.
