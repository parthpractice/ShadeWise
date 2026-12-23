# ShadeWise submission checklist

The entrant confirmed **23 December 2026** as the submission deadline. Verify the exact cutoff time and time zone, individual challenge window, form fields and attachment limits in the invitation or submission portal. Submit before the portal closes and save the receipt.

## Paste-ready description

ShadeWise Enterprise helps a school decide where to invest in shade and when to hold a purchase. On a fictional Bengaluru campus, the best tested design falls short of 25,000 extra shaded person-hours. Re-planning without cantilever supports cuts the estimated gain by 86%. A smaller design retains 99.17% of the gain and saves ₹54,000 over ten years. A district planner can compare funding five schools by total hours or by coverage at the least-served school. The offline app includes moving shadows, transparent calculations, an interactive 90-second tour and a printable proposal. Codex supported all eight development stages.

## Judge walkthrough

Select **Start 90-second demo**. Then open **Portfolio**, switch the budget to ₹5 lakh and compare both strategies. The steps below give a longer demonstration.

1. Start with the ₹2 lakh decision. Show proposed shade at lunch and toggle **Clearances**. State that the campus and prices are illustrative.
2. Show the 9,399-hour shortfall. Open **Risk & resilience** and the one-minute check. Explain why the result is a reason to revise the brief. The test count is not a probability.
3. Use **Inspect this cost** to compare the lower-cost design. Restore the study budget. Print the proposal with its support requirements, maintenance and reserve.
4. Click the logo. Open **Explore Delhi in 3D** and change the time. The tower is a simplified model based on published height. Click the logo again and try the Boston aerial. Keep the offline HTML ready.
5. Show the blank worksheet. Describe actual readings only when you have taken them. Use the [field guide](FIELD-GUIDE.md) and [method](DECISION.md).

## Before submitting

- [ ] Confirm map and search provider terms for the intended use and traffic. Keep online imagery out of the evidence archive.
- [ ] Confirm individual eligibility, originality, allowed challenge dates and any required account linkage. The local Git author is a project-only placeholder.
- [ ] Review the public contents for confidential information, private paths and unintended personal information.
- [ ] Follow the [publishing instructions](../README.md). Verify that a signed-out visitor can open the repository, history, AGENTS.md, tests, README and evidence.
- [ ] Verify the latest GitHub Actions run for the submitted commit. Copy the actual repository URL and the latest commit ID from GitHub.
- [ ] Verify the Pages URL including the decision home and intelligence.html entry in a signed-out window at desktop and phone widths. If using the release route, attach the generated ShadeWise-Enterprise.html or the demonstration ZIP to a public GitHub Release or use the submission form's supported file upload. Check that a signed-out visitor can download it. A local path or a private workflow artifact is not a public URL.
- [ ] Attach the evidence archive if the form allows files, or link to [the evidence log](EVIDENCE.md) in the public repository. Add verified publication details to the submission. Do not include credentials, private account screens or invented usage totals.
- [ ] Paste the project name and description, fill in actual public URLs, declare Codex use truthfully and check the portal's remaining required fields. Submit before the cutoff and keep the receipt.

## Evidence archive

From the project root after building and committing, create an archive from tracked files only.

```powershell
git archive --format=zip --output=release/ShadeWise-evidence.zip HEAD
```

The archive contains a source snapshot, documentation, screenshots, tests and the workflow. Use the public Git repository to inspect commit history. The runnable offline applications, walkthrough recording and local Atlas Pro ZIP are separate files. Keep all credentials out of public materials.
