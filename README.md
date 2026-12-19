# ShadeWise

See how a schoolyard changes from morning to afternoon. Compare shade over a play court and a picnic lawn, then test where one extra canopy might help. ShadeWise runs locally, without an account or API key.

![The synthetic Bengaluru schoolyard with the proposed canopy and shade summary](docs/images/planner.png)

## Try it in a minute

1. Open **ShadeWise.html** from the offline release in a modern browser. If you have only the source, build it using the steps below. No web server is needed for the single file.
2. At 3:30 PM in the synthetic Bengaluru schoolyard, switch from **Baseline** to **Proposed**. Estimated shade changes from 26.7% to 29.4%, about 40 m² more.
3. Drag the timeline, select a time, or press play. Watch where the tree shadows fall. At night, shade statistics are unavailable because there is no direct sunlight.
4. Choose **Suggest placement**. Review the outlined canopy and average activity-zone gain before selecting **Apply** or **Cancel**. A suggestion is specific to the selected time.
5. Select an object to edit or remove it. Drag it, or focus it and use arrow keys to move by 0.5 m. **Objects** opens a keyboard-accessible list and lets you save the current proposal as a new baseline.
6. Use the location menu or **Site settings** to change coordinates, date, UTC offset and dimensions. **Guided demo** starts a fresh three-step walkthrough. **Reset** restores the selected example.

**Edits live in this tab.** Reloading or closing the page clears them. Reset and demo changes ask before replacing the plans.

## Run from source

Use Node.js 24 or later, npm and a modern browser. The repository includes the lockfile. The first install requires internet access. Windows PowerShell commands follow.

1. In the project root, install the pinned dependencies and start development.

   ```powershell
   npm.cmd ci --ignore-scripts
   npm.cmd run dev
   ```

2. Open the loopback address printed by Vite. Press Ctrl+C in the terminal to stop it.
3. Build and check the release.

   ```powershell
   npm.cmd run check
   ```

   This runs Prettier, ESLint, TypeScript, the Node tests and a production build. Open `release/ShadeWise.html` directly, or use `npm.cmd run preview` to serve the hosted version in `dist/`. Opening `dist/index.html` directly may fail because browsers restrict file-based modules.

4. To run the browser tests, use the same PowerShell window for all three commands. The browser installation is required once per Playwright version.

   ```powershell
   $env:PLAYWRIGHT_BROWSERS_PATH = "$PWD\.local\browsers"
   npx.cmd --no-install playwright install chromium --only-shell
   npm.cmd run test:browser
   ```

On Linux or macOS use `npm` and `npx` without `.cmd`. Set `export PLAYWRIGHT_BROWSERS_PATH="$PWD/.local/browsers"`. For Linux system dependencies use the installation command in the workflow. Test port 4173 must be free.

| Task                                                                  | Command                                                     |
| --------------------------------------------------------------------- | ----------------------------------------------------------- |
| Reformat sources                                                      | `npm run format`                                            |
| Check formatting, lint or types separately                            | `npm run format:check`, `npm run lint`, `npm run typecheck` |
| Run the model tests                                                   | `npm test`                                                  |
| Produce both static distributions                                     | `npm run build`                                             |
| Exercise production UI, accessibility and offline HTML after building | `npm run test:browser`                                      |
| Regenerate synthetic evidence screenshots after building              | `node scripts/screenshots.mjs`                              |
| Check known dependency advisories                                     | `npm audit --audit-level=moderate`                          |

## Architecture and assumptions

The React interface uses a hand-drawn SVG plan. Vite compiles TypeScript into static assets. The build also embeds JS, CSS, local fonts and licence notices into the offline HTML. The model modules have no UI or network dependencies.

- [Solar calculations](src/model/solar.ts) use the NOAA fractional-year equation of time and declination approximation. UTC is derived from the entered civil date, minute and offset, including year rollover. The local hour angle combines longitude, equation of time and offset. The resulting east, north and up vector gives elevation and clockwise azimuth from north. The timeline estimates daylight in ten-minute bands. The selected instant uses the entered minute. Polar day and night are supported.
- [Site rules and examples](src/model/site.ts) use metres east and south from the north-west corner. Limits are 16–120 m wide, 12–100 m deep, 18 objects, object heights of 0.5–40 m, dates in 2000–2099 and UTC offsets of −12 to +14 in quarter hours. Enter the offset including daylight saving on that date. The model cannot represent a clock change within one day. Sample locations share an intentionally fictional drawing so the solar effect can be compared.
- [Shadow geometry](src/model/geometry.ts) projects a height by `height / tan(elevation)` away from the sun. Buildings include their ground footprint and swept walls. Canopies are horizontal roofs. Tree crowns are 32-sided discs at 75% of the tree height. Convex shadows are clipped to the lot. A scanline union counts shaded cell centres once, using 384 × 240 samples for the site and 96 × 64 for each zone. At least half the samples means mostly shaded.
- [Placement](src/model/placement.ts) tests a 6 × 4 m, 3 m high canopy at a 9 × 7 grid and two zone centres. It skips overlaps with object bounding boxes, maximises the mean increase in the two coverage fractions among tested locations and keeps the first tied improvement. A nonpositive result yields no recommendation. The average zone gain in percentage points differs from whole-site gain in square metres.
- [Planner](src/main.tsx), [map](src/Map.tsx), [timeline](src/Timeline.tsx) and [dialogs](src/Dialogs.tsx) keep the proposal separate from a saved reference. Shared site changes affect both plans. Shrinking fits objects to the bounds. Manual edits may overlap, so review clearances yourself.

### Accuracy limits

These are illustrative geometric estimates on level ground. The lot denominator includes building footprints. Small or narrow shadows may be missed by sampling. Low solar angles amplify approximation errors. There is no atmospheric refraction, terrain, leaf density, cloud, neighbouring obstruction or detailed 3D model. Paths, shrubs, furniture and roof decorations are visual cues only. The recommendation is a finite search. It cannot guarantee the best position, safety, cooling, UV protection or construction feasibility.

## Security and privacy

Coordinates and drawings stay in browser memory. There are no geolocation requests, analytics, sign-in, cookies, backend, saved drawings, remote fonts or runtime API calls. A static host still receives ordinary page and asset requests. The app does not put planner inputs in URLs. Inputs are parsed and bounded before use. React renders text without injecting user-created markup.

The hosted build includes a restrictive meta content security policy and no-referrer policy. The portable build authorises its embedded script and stylesheet by hash. Preview responses include framing, MIME and permissions protections. The build emits `dist/_headers` for hosts supporting that convention. GitHub Pages does not apply that file as HTTP headers, so response-only controls such as frame restrictions need a configurable host or proxy. Security checks reduce risk without guaranteeing absence of issues.

The lockfile pins versions from the official npm registry. Runtime packages are React, its DOM renderer, Lucide icons and local DM Sans. Development tools build, format, type-check and test the app. Third-party licence text is in `dist/THIRD-PARTY.txt` and the offline document. Do not place secrets in frontend code or deployment files.

## Publish to GitHub Pages

Publishing makes the tracked code, screenshots, documentation, tests, workflow and commit history public. Review them first. The example author identity is a local placeholder and does not link commits to a GitHub profile. No personal account details are needed inside the repository.

1. Sign in to GitHub and create an empty **public** repository named **ShadeWise**. Leave README, licence and gitignore options unselected.
2. In this project folder, replace `YOUR-USERNAME` with your GitHub username and run the commands below. Complete Git's browser sign-in if prompted. Never put a token in the URL.

   ```powershell
   git remote add origin https://github.com/YOUR-USERNAME/ShadeWise.git
   git push -u origin main
   ```

3. In the repository open **Settings → Pages**. Select **GitHub Actions** as the source.
4. Open **Actions → Check and publish ShadeWise → Run workflow**, choose **main** and run it. Pushes and pull requests run verification. Only a manual run on main publishes after checks. Download **ShadeWise-offline** from the successful main run for the portable build.
5. Follow the deployment link in the successful run. In a signed-out browser, verify the public repository, the site, the time slider and placement preview. Copy the actual URLs from the browser. Repeat step 4 for future deployments.

The [workflow](.github/workflows/checks.yml) gives the test job read access and scopes Pages write and identity-token permissions to the deploy job. It checks the public page title after deployment. For another static host, serve the contents of `dist/` over HTTPS. No server-side application is needed.

## Challenge material

- [Requirements and assumptions](docs/PRODUCT.md) and [eight-stage plan](docs/PLAN.md)
- [Development log](docs/DEVELOPMENT.md) and [Codex evidence](docs/EVIDENCE.md)
- [Submission checklist and paste-ready description](docs/SUBMISSION.md)
- [Contributor instructions](AGENTS.md) and [tests](tests)
