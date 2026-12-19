# ShadeWise submission checklist

The entrant supplied **22 December 2026** as the deadline. Confirm the official cutoff time, individual challenge window, current form labels and any file limits before submitting. Do not wait until the last hour.

## Paste-ready description

ShadeWise helps schools and community planners see where shade falls during the day. Move trees, buildings and canopies on a synthetic site, compare a proposal with a baseline, and measure shade over a play court and picnic lawn. A transparent search tests possible canopy locations and explains the improvement at the selected time. The app runs entirely in the browser, including offline, without sign-in or API keys.

## Short demo

1. Open the Bengaluru schoolyard. At 3:30 PM compare 26.7% baseline shade with 29.4% proposed shade.
2. Press play or scrub to morning. Watch the direction change. Return to 3:30 PM.
3. Choose **Suggest placement**. In the default proposal, 23 clear positions are evaluated and the best tested addition increases average zone shade by about 6.3 percentage points.
4. Apply the result, drag the canopy, then reset. Explain that these are synthetic estimates.

## Before submitting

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
git archive --format=zip --output=release/ShadeWise-evidence.zip HEAD README.md AGENTS.md docs tests .github/workflows/checks.yml
```

The source repository contains the runnable code. The archive contains the documentation, screenshots, automated tests and CI configuration.
