# Codex evidence log

## 19 December 2026

Environment identified the assistant as Codex based on GPT-6. Exact selectable model ID, reasoning level, service speed, cost, token counts and session duration are **not available**. No model switch is claimed. This applies to every entry below unless stated otherwise. No extra agents were used.

### Understand and plan

- Request summary: create an individual challenge entry for exploring shade in school and community spaces, with documented calculations, validation, evidence and a runnable release.
- Capabilities used: scoped directory and tool inspection, PowerShell, Git, requirements analysis and Markdown authoring.
- Findings: empty project, no Git repository, Node 26.13.1, npm 11.20.0, Git 2.53.0. No authenticated publishing route established. No application tests yet.
- Decision: commit small milestones, use a static app and restrict project artifacts and caches to this folder. The submission cutoff supplied by the entrant is 22 December 2026. Exact competition window and final eligibility must be confirmed by the entrant.

### Build and test · calculation modules

- Capabilities: TypeScript authoring, official npm dependency resolution, Node test runner, failure diagnosis, Git milestones. Project model and settings disclosure above applies.
- First `node --test tests/*.test.ts` run had 11 passes and 3 failures. Corrected sampling, demo-zone layout and the equal-score fixture. `npm test` then passed 14/14. `npm run typecheck` and `npm run lint` passed for this milestone. `npm audit --audit-level=high` reported zero known vulnerabilities. These are local results.
- Decision: use UTC-based annual solar terms, a convex projection clipper, sampled unions and equal weighting of the two activity areas. Candidate counts and limits must be visible to visitors.

### Build and review · interface

- Capabilities: React, SVG and CSS implementation, local production builds, browser automation and screenshot inspection. No external design files or real site plans.
- First full `npm run check` passed. Vite warned about the client-only directives in Lucide. This app runs entirely in the browser. An early preview attempt reached the server before the build existed and returned 404. After the build, the local Chromium preview loaded at four sizes. Found a triangular fill artifact and small map labels. Adjusted the SVG and mobile styles.
- Browser interactions, offline packaging and publication tracked separately below.

### Test and ship · local release

- Capabilities: Node packaging, browser automation, offline testing, visual inspection of the corrected build. Commands `npm run build` and `npm run test:browser` succeeded. First browser suite passed 12/12. No remote requests were observed in the monitored demo and the offline test ran without a server for the HTML file.
- Created a restrictive production meta policy, script and style hashes for the portable file, security header configuration for compatible static hosts and bundled notices. `npm audit --audit-level=moderate` returned zero known vulnerabilities. This is a package advisory check, not an independent security assessment.
- No GitHub repository or hosted app was created in this step.

### Review, document and automate

- Capabilities: accessibility testing with axe and Playwright, visual review, documentation, dependency inspection and workflow authoring.
- The initial scan found two accessible-name mismatches. The corrected `playwright test tests/accessibility.spec.ts` passed on the planner and settings views. This automated scan covers selected WCAG A and AA rules. Human assistive-technology testing, physical-device checks and a formal audit are not available.
- One screenshot utility lint error was corrected. Updated lint, type checks and npm advisory checks passed. The lockfile inspection found no resolved package outside the official npm registry. The installed Prettier YAML parser accepted the workflow. GitHub-hosted execution remains unverified.
- Local browser evidence generated with `node scripts/screenshots.mjs` using only the shipped synthetic data. See the [desktop planner](images/planner.png), [mobile planner](images/mobile.png) and [candidate preview](images/suggestion.png).
- The [submission checklist](SUBMISSION.md) includes a short description, demo script, source and release checks. The [workflow](../.github/workflows/checks.yml) gates a manual Pages deployment on the same checks. Account sign-in, public URLs, portal fields and submission confirmation are not available.
