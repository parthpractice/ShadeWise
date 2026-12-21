# ShadeWise submission checklist

The entrant supplied **22 December 2026** as the deadline. Confirm the official cutoff time, individual challenge window, current form labels and any file limits before submitting. Do not wait until the last hour.

## Paste-ready description

ShadeWise Atlas Pro helps schools and communities decide where shade will matter most. Search for a site, compare tree, canopy and building plans, and test shade targets during occupied hours. A decision brief compares up to five dates, highlights weak periods and exports a printable summary and half-hour CSV. Every building height carries a source or estimate. The keyless planner runs offline with local examples. An optional Google Maps Photorealistic 3D Tiles viewer supports visual review in covered areas. Measurements come from the independent planning model.

## Recommended opening demonstration

1. Open the offline Boston study, select a busy activity zone and try a suggested canopy.
2. Open **Decision brief**. Set the hours and target. Compare the change across dates. Show the outdoor-only option and jump to the weakest sample.
3. Export the brief. For an India example, explain the available source and confidence as you inspect a neighbourhood.
4. Only demonstrate the live Google viewer if you have verified coverage and billing access. Do not claim Google building coverage at the four residential sites. The [viewer guide](GOOGLE-3D.md) records the exact scope of testing.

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
- [ ] Verify the Pages URL in a signed-out window at desktop and phone widths. If using the release route, attach the generated ShadeWise.html to a public GitHub Release or use the submission form's supported file upload. Check that a signed-out visitor can download it. A local path or a private workflow artifact is not a public URL.
- [ ] Attach the evidence archive if the form allows files, or link to [the evidence log](EVIDENCE.md) in the public repository. Add verified publication details to the submission. Do not include credentials, private account screens or invented usage totals.
- [ ] Paste the project name and description, fill in actual public URLs, declare Codex use truthfully and check the portal's remaining required fields. Submit before the cutoff and keep the receipt.

## Evidence archive

From the project root after building and committing, create an archive from tracked files only.

```powershell
git archive --format=zip --output=release/ShadeWise-evidence.zip HEAD
```

The archive contains a source snapshot, documentation, screenshots, tests and the workflow. Use the public Git repository to inspect commit history. The runnable offline HTML and local Atlas Pro ZIP are separate files. Keep all credentials out of public materials.
