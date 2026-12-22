# ShadeWise Decision Intelligence

**Where should a school invest ₹2 lakh in shade, and what happens if its assumptions are wrong?**

Compare fixed designs through the seasons. Find underserved activity zones, test the cost of delays or tree loss, then print a proposal for a facilities team.

![Interactive campus shadows and investment decision](docs/images/decision.png)

## Start here

1. **Open the planner.** Use the hosted project root or open **release/ShadeWise-Decision-Intelligence.html** in a built release. For a fresh clone, follow **Run from source** below. The synthetic Bengaluru example works without an account, network, key or upload.
2. **Watch the shadows.** Switch between **Existing** and **Proposed** and play the clock. Select **Optimise my campus** to change attendance, schedule, prices and growth.
3. **Stress-test the investment.** Open **Risk & resilience**. Compare the cheaper layout under a shorter calendar. Check what fits with a 15% price reserve.
4. **Review the plan.** Open **Investment proposal** for numbered locations, quantities, risks and costs. Print a blank observation sheet from **Field checks**.

[Decision guide](docs/DECISION.md) · [Codex evidence](docs/EVIDENCE.md) · [Competition submission](docs/SUBMISSION.md) · [Requirements](docs/PRODUCT.md) · [Engineering plan](docs/PLAN.md)

## What the example demonstrates

| Fixed design            | Installation | Added shaded person-hours per 200 days | At 199 days | Cases meeting both limits |
| ----------------------- | -----------: | -------------------------------------: | ----------: | ------------------------: |
| Five trees + one canopy |    ₹1,84,500 |                                 25,058 |      24,933 |                   2 of 11 |
| Six trees + one canopy  |    ₹1,99,000 |                                 25,477 |      25,350 |                   4 of 11 |

One fewer day takes the lower-cost option below 25,000 hours. A 15% price increase takes the six-tree option ₹28,850 over budget. These are estimates for a fictional site at year five. Scenario counts have no assigned probability. Confirm clearances, measured geometry and quotations before a purchase.

![Budget safeguards and stress analysis](docs/images/resilience.png)

The root and **decision.html** open the decision workspace. **intelligence.html** opens the annual view, **impact.html** opens the study-day comparison, and **atlas.html** opens the editor. The loopback Atlas launcher still opens its map workspace. Select **Impact studio → Overview** there.

## Annual planning companion

**How much shade can ₹2 lakh buy across a school year?** The offline planner evaluates fixed layouts using attendance, the path of the sun, installation costs and a Shade Equity Index. It shows what each choice means for the least-served activity zone.

## Try the annual planner

1. Open **release/ShadeWise-Intelligence.html** from the runnable release. No account or network is required for the synthetic Bengaluru example. For a source checkout, follow **Run from source** below. Use **/#intelligence** during development or **intelligence.html** on the hosted build.
2. Switch between **Most hours**, **Shade equity**, **Weakest month** and **Priority hours**. Select a month and choose **Inspect map** to inspect the area, clock and proposed assets. **Check every date** replays both fixed layouts for the active calendar.
3. Set a target of **25,000** extra person-hours in **Budget intelligence**. Preview the lowest tested spend, compare annual care, then open **Annual brief** to print the selected layout. The separate study-day workspace remains available in **Site comparison**.
4. Change months, attendance, costs and growth in **Plan settings**. Use **Study library** to save locally or exchange a study file. Avoid sharing private plans.

[Method, example results and recording instructions](docs/INTELLIGENCE.md) · [Checklist and paste-ready description](docs/SUBMISSION.md) · [Codex evidence](docs/EVIDENCE.md)

![Annual alternatives and zone coverage for the illustrative school](docs/images/intelligence.png)

The quick search estimates 25,477 additional person-hours over 200 use days at ₹1,99,000, compared with 23,733 for the April plan at the same price. Checking all 365 dates gives 25,465 and 23,833 respectively. These are modelled estimates for the synthetic case. A bounded search can miss better designs. The equity score describes zone coverage against a chosen goal and has no independent demographic or safety validation.

## Impact study-day workspace

**Where should a school spend ₹2 lakh on shade?** Compare options using attendance, time of day and maintenance costs. A plan that improves morning assembly can leave the lunch courtyard with less shade.

## Open the offline school case

1. Open **release/ShadeWise-Impact.html** in a modern browser. No sign-in, key, installation or network is needed. For a source checkout, use the build steps below. Open **impact.html** on a hosted release or **/#impact** in development.
2. Compare **People first** with **Equal zones**. A fictional school in Bengaluru has three different activity schedules. Select the lunch area or change **Plan settings** to reflect your own assumptions.
3. Use **Swipe** or **Side by side**, play the sun, and move the tree-age control from 0 to 15 years. Review costs, height sensitivity and the **Executive brief**. Use **Study library** to save, import or switch projects.
4. Open the **3D editor** for detailed editing. In Atlas, choose **Impact studio → Study library → Use current Atlas site** to run a new investment comparison on another site. The original Atlas entry point is **release/ShadeWise.html**.

[School walkthrough, financial assumptions and field method](docs/IMPACT.md) · [Competition checklist](docs/SUBMISSION.md) · [Test evidence](docs/EVIDENCE.md)

![Bengaluru school with occupancy-weighted alternatives and editable budget](docs/images/impact.png)

The school grounds, schedules, growth and costs are illustrative. The reference latitude is in Bengaluru. The simulation estimates additional shaded person-hours during occupied daylight. It cannot establish heat safety or structural feasibility.

## Make a decision with Atlas Pro

1. Build the source below or extract **release/ShadeWise-Atlas-Pro.zip**. With Node.js 24 installed, double-click **Start Atlas Pro.cmd** in the extracted folder. Press Enter to skip the optional Google key. The ZIP needs no npm installation. For the simplest offline start, open **release/ShadeWise.html**.
2. Choose an activity zone and try an alternative shade structure. Open **Decision brief**. Choose the hours people use the site, your shade target and whether to exclude building footprints. Compare the selected day and four seasonal dates, skipping duplicates. Inspect the weakest period directly on the plan.
3. Use **Review CSV** for the half-hour evidence or **Print brief / PDF** for a client meeting. Include the source and height assumptions. Ten extra square metres of shade sustained for two hours adds 20 square metre-hours.

![Decision brief comparing seasonal shade and activity zones](docs/images/brief.png)

## View actual Google 3D imagery where available

The optional **Google 3D** workspace streams Google Maps Photorealistic 3D Tiles through a local Node service. Search by address, enter coordinates, or choose the active site. Start a session explicitly to orbit the scene and preview changing sunlight. Captured shadows remain in the imagery. The separate planning model provides all measurements and exports.

**Check coverage before enabling billing.** The public coverage map showed no blue surface coverage in the Bengaluru, Delhi, Hyderabad and Mumbai residential districts inspected on 21 December 2026. The viewer may show only terrain there. A Google key cannot add missing coverage. A live Google stream has not been verified in this release. Read the [local setup, billing, privacy and India checks](docs/GOOGLE-3D.md) before using the viewer. The public static site and standalone HTML host the keyless planner only.

## Explore a residential area

1. Double-click **release/ShadeWise.html** in a modern WebGL 2 browser or build the file below. Select **Search address**. The initial Boston study stays offline.
2. Choose a residential area such as **Koramangala**, or type a street, locality, city and country and choose a search result. Check the preview and press **Open site**. No photo upload, account or API key is required.
3. Click a roof or **Inspect heights**. Choose **Focus on building**, check the height source and move the time slider. Use **Fit site** for the full study. When you have a surveyed height, enter it in metres and press **Apply**. **Restore** returns to the original value.

Worldwide search depends on provider availability. Homes use the same building pipeline as other addresses. [Residential data and confidence](docs/RESIDENTIAL.md) explains matched records, inferred heights, incomplete coverage and fixed shadows in imagery. The additional satellite height layer is regional and dated 2023. Facades, glazing, parapets and balconies are reconstructions. Confirm a height against field data before using it for a design decision.

![Qutb Minar with its published height, ground shadow and height inspector on the offline survey grid](docs/images/tower.png)

## Start with a published height

1. Open **release/ShadeWise.html** and choose **Explore India in 3D**.
2. Select Gateway of India, India Gate, Qutb Minar or Charminar and choose **Open site**. Select **Survey grid** for an offline model when imagery is unavailable.
3. Shift-drag to orbit. Move the timeline to see how the shadow passes through openings. Click the height badge or a building to inspect its source and projected distance. In 3D, a vertical ruler beside a selected landmark shows its overall height. Apply an independently known height to test the difference and use **Restore** to revert.
4. Open **Site** to check data coverage. [Height sources and validation](docs/HEIGHTS.md) explain how the four landmarks, OSM records and estimates differ and give the independent JPL checks. Only the landmark heights have the published references listed here. Maps elsewhere use available building records and estimates. Facades and intermediate dimensions are modelled.

## Search an address and watch the shadows move

1. Open **release/ShadeWise.html** in a WebGL 2 browser. The bundled Boston site works offline. Connect to the internet for a new address.
2. Choose **Search address** in the header (magnifying glass on a phone). Type a street, postcode, locality and country, or choose an Indian example. Press **Search**. Offline city matches appear while typing.
3. Choose an online result. Check the preview and the time zone. A street match might be far from your building. Click the preview to move its centre, or enter exact coordinates, select **Use nearest city** and then **Load satellite + 3D**.
4. Choose **Open site**. Drag to pan and Shift-drag to orbit. Use the slider or **Play day**. Under **Map layers**, switch off **Satellite imagery** to see streets or switch off **Building context** to isolate your design. The activity zones are editable examples.
5. A project saves local street data, footprints and proposed objects. Online imagery is excluded from JSON, browser revisions and exported reports. To restore it, open **Search address** on the saved site, keep the copy checkbox selected, then choose **Load satellite + 3D** and **Open site**.

The image is a satellite or aerial mosaic. Photographed shadows stay fixed. The moving shadows come from estimated 3D geometry. Building shapes follow mapped outlines. Heights may be estimates and facades are schematic. No photo upload, API key or sign-in is needed. Worldwide search does not guarantee rooftop matches or coverage at every address. Online maps cover centres between 85° S and 85° N. Review [provider terms and privacy](docs/DATA.md) before sharing, public launch or commercial use.

## Start with the Boston study

![Three-dimensional Boston plaza study and side-by-side shade figures](docs/images/planner.png)

1. Double-click **ShadeWise.html** from the offline release in a modern browser with WebGL 2 enabled. If you downloaded the source repository, build it using the instructions below. No sign-in or API key is needed.
2. The example opens at **City Hall Plaza, Boston**, on 21 June 2026 at 4:30 PM. The MassGIS aerial is real. The modelled trees, canopies, activity areas and heights are illustrative design assumptions.
3. Switch between **Baseline** and **Proposed**. Shaded ground rises from **16.8% to 28.4%**, a difference of roughly **726 m²** across the 92 × 68 m study area. This is a model comparison, not a field measurement.
4. Drag the ground to pan, Shift-drag to orbit, or use the toolbar to rotate, zoom, measure and switch to 2D. On a keyboard, focus the viewport, use arrows to pan, Shift with arrows to orbit and plus or minus to zoom. Escape restores the home view.
5. Scrub the timeline or press play. The gold path shows solar movement. The blue overlay indicates projected shade. The **Shade hours** layer maps accumulated shade from 09:00 through 16:30 at 30-minute intervals. The right panel retains the selected-time figures.
6. Choose **Suggest placement**. Inspect the extra 6 × 4 m canopy and the expected mean zone gain. Switch between the selected time and the 09–17 daylight average, then **Apply** or **Cancel**. The search ranks a finite set of candidates. It cannot establish a global optimum.
7. Choose **Export report** to print or save a PDF, download 48 half-hour readings as CSV or export site, zone and object bounds as GeoJSON. The report contains the proposed model and the comparison table.

The **Guided study** control restores this example. The project name opens workspace commands, including undo, redo and reset.

## Start a real site

1. Select the location at the upper left of the map. Search the local GeoNames catalogue or paste a latitude and longitude. City results are approximate centres. For a specific school or parcel use the actual centre coordinates.
2. Check the time zone and UTC offset. Named cities use an IANA zone. For manual coordinates choose **Use nearest city** and verify its zone, or enter the correct offset. Click the date or open **Site → Edit site settings** to change the study date and dimensions.
3. Choose a base layer.

| Layer          | What you get                                                                                                       | Data boundary                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Satellite      | A 410 m imagery window with a 176 × 132 m default study and available mapped buildings.                            | Esri imagery and OpenFreeMap footprints on explicit load.                     |
| Streets        | Nearby real streets, land use and available 3D building context from OpenStreetMap. Click the preview to recenter. | Load map or recenter contacts OpenFreeMap with tile indices. Coverage varies. |
| Local aerial   | A permitted, north-up JPEG, PNG or WebP centred on your coordinates. Enter the image's full ground width.          | Processed on the device. Images are included in saved projects.               |
| Survey grid    | Offline geometry and solar analysis at any legal latitude and longitude, including the poles.                      | No imagery requests.                                                          |
| Boston example | A bundled 2025 MassGIS aerial, simplified context and an illustrative intervention.                                | Available offline at startup.                                                 |

4. **Open site** starts a new plan. Check the copy option to transfer the current zones and objects. Otherwise the two starter zones are placeholders for you to edit. Select a zone to rename it, change dimensions or reposition it. The plus control adds a zone.
5. Place a tree, building or canopy using the left toolbar. Drag proposed objects or edit their numeric coordinates from **Objects**. Use **Save proposal as baseline** before testing alternatives. The context layer is shared by both plans. Turning it off in Map layers also removes its contribution to analysis.
6. Choose **Save project** to store a local revision or download JSON. Save before closing or reloading. Revisions belong to that browser and origin. Use JSON for durable handover. There is no cloud account, server backup or concurrent editing.

See [data provenance and licences](docs/DATA.md) and the [pilot guide](docs/OPERATIONS.md) before using project data from a client.

## Run from source

Use Node.js 24 or later and npm. The first install needs internet access. From the repository root in Windows PowerShell run the following.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run dev
```

Open the loopback URL printed by Vite. Press Ctrl+C to stop. To verify and package the release run these commands in the same folder.

```powershell
npm.cmd run check
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD\.local\browsers"
npx.cmd --no-install playwright install chromium --only-shell
npm.cmd run test:browser
```

On macOS or Linux use `npm` and `npx` without `.cmd`, and `export PLAYWRIGHT_BROWSERS_PATH="$PWD/.local/browsers"`. The Linux browser dependencies are listed in the [workflow](.github/workflows/checks.yml). Browser tests require port 4173 and WebGL 2. A software browser renderer is sufficient. If hardware acceleration is unavailable the app provides a simplified overhead fallback without orbit or the heatmap.

| Command                               | Result                                                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `npm run pro`                         | Start the local edition after building. Press Enter at the hidden prompt to use the keyless planner.                  |
| `node scripts/check-viewer-india.mjs` | Manually check live residential search and viewer warnings in India. No Google tile requests.                         |
| `npm run format`                      | Apply Prettier to code and documentation                                                                              |
| `npm run check`                       | Check formatting, lint with zero warnings allowed, run strict TypeScript, unit tests and build                        |
| `npm test`                            | Run pure model, project and geographic tests                                                                          |
| `npm run build`                       | Create dist, four standalone HTML files and release/ShadeWise-Atlas-Pro.zip                                           |
| `npm run test:residential`            | Live neighbourhood checks on four Indian districts and a typed search, including a phone-sized viewport.              |
| `npm run test:landmarks`              | Test four live Indian 3D landmark studies, shadows, height controls and project downloads in the standalone release.  |
| `npm run test:india`                  | Opt-in, low-volume live checks on three public Indian locations using the built HTML. Requires Chromium and internet. |
| `npm run test:browser`                | Exercise the production planner, offline file, data exchange, print view, assistive rules and responsive sizes        |
| `npm run preview`                     | Serve dist locally on loopback                                                                                        |
| `node scripts/screenshots.mjs`        | Reproduce the bundled demo screenshots after building                                                                 |
| `npm audit --audit-level=moderate`    | Query known npm advisories                                                                                            |

The offline file intentionally bundles the photo, city catalogue, Three.js and fonts. Expect a larger build than a network-only web viewer. Use the standalone HTML when opening from disk. Serve dist over HTTP or HTTPS.

## Model and architecture

- [Decision workspace](src/Decision.tsx) uses the annual pool and selected objective. [Risk calculations](src/model/risk.ts) rebuild the timing and height alternatives, check individual losses and retain the worst annual tree loss. Capital reserve and recurring care are separate.
- [Field evidence](src/Validation.tsx) exports a coordinate-free summary and printable worksheet. Planner feedback requires consent to export and is excluded from study files and proposals.

- [Annual strategy](src/Annual.tsx) presents a [fixed-layout search, equity calculation and spending curve](src/model/annual.ts). The [daily cross-check](src/model/calendar.ts) replays each active date with independently rebuilt daylight masks. Tests cover the [calculation](tests/annual.test.ts) and [end-to-end interactions](tests/annual.spec.ts).

- [Impact scoring](src/model/impact.ts) uses zone-specific masks, weighted deficits and an installation budget. [Growth inputs](src/model/impactConfig.ts), [financial projections](src/model/finance.ts) and [field checks](src/model/field.ts) are separate from the UI. The Impact library uses IndexedDB on this device. Study files can contain coordinates, private geometry and any local photos. Field observations are in memory only and can be exported separately. No user geometry is uploaded by Impact.

- The [Google viewer](src/PhotoView.tsx) and [renderer](src/googleScene.ts) use a local east/up/south frame, 3D Tiles, Three.js, a local Draco decoder and a visual sun-direction simulation. The [decision brief](src/model/brief.ts) separately samples planning shade at half-hour intervals. Outdoor mode excludes the combined ground-level building footprints from both plans so the area being compared stays fixed.

- [Atlas services](src/atlas.ts) and [map calculations](src/model/atlas.ts) validate geocoding responses, wrap tile columns at the date line and crop a map window in Web Mercator. A fixed list of providers is used. The imagery layer can be toggled without a network request.

- [Solar position](src/model/solar.ts) uses the Meeus-based NOAA solar calculator with Julian centuries, UTC year rollover, longitude, declination and the equation of time. Elevation and clockwise azimuth are calculated at the selected minute. Ten-minute bands approximate the timeline. Polar day and night are supported. Named city offsets are evaluated at 12:00 UTC for the chosen date. A single study day uses one offset and cannot represent a clock transition within the day.
- [Geometry](src/model/geometry.ts) and [site rules](src/model/site.ts) use metres east and south from the northwest corner. Projection length is height divided by the tangent of elevation. A solid building includes its footprint and walls. For concave footprints the model combines the ground outline with projected wall faces. Interior courtyard holes are omitted. Trees use an opaque crown disc at 75% of their height. The canopy calculation uses a thin horizontal roof.
- [Geographic context](src/world.ts) decodes up to four provider tiles on demand. [Three.js rendering](src/scene.ts) and [map interactions](src/Map.tsx) share an orthographic camera. The detailed appearance of walls, leaves and fabric is illustrative. Source photos can contain captured shadows that do not move. Only computed geometry contributes to the figures.
- [Project calculations](src/model/project.ts) sample a union of shadow polygons once per cell. Instantaneous coverage uses a 384 × 240 grid, with 96 × 64 per zone. At least half means mostly shaded. The chart uses 144 × 96 and the heatmap 180 × 128. Night samples are blank in the CSV and excluded from the 09–17 average. The profile marker follows the nearest half hour. Ground under buildings counts towards coverage.
- [Placement](src/model/placement.ts) checks a 9 × 7 lattice plus zone centres. It excludes overlapping object and mapped building bounds, calculates new shade after overlaps and scores the mean percentage-point increase equally across zones and selected daylight times. First tie wins. Roads, underground utilities, pedestrian safety and structural constraints are outside the model.
- [Project library](src/Files.tsx) stores explicit local snapshots and validates imported v2 files. [Analysis and reporting](src/Analysis.tsx) export CSV and GeoJSON. Tree exports represent bounding rectangles. Local metric conversion is approximate. GeoJSON generation declines polar and date-line-crossing sites to avoid misleading geometry.

Limits include 64 objects per plan, eight zones, site width 16–300 m, depth 12–300 m, design object heights 0.5–250 m, mapped height overrides 1–900 m above ground and above the building base, dates in 2000–2099 and offsets −12 to +14 in quarter hours. Very small features and low solar angles are less reliable. No surveying, heat prediction, weather, terrain, atmospheric refraction or leaf-transmission analysis is provided. Verify heights, dimensions and field conditions before committing funds.

## Security and privacy

The decision planner adds no dependencies or remote storage. Proposals include the study title, place and layout. The full field CSV includes coordinates. The anonymous summary omits these but still contains observation times. Only opted-in aggregate field errors enter a proposal. Keep private studies, observations and feedback out of the repository.

Annual analysis runs locally. No new runtime dependencies or network services are required. The three annual CSV files use dates, numbers and fixed headings. The JSON study may contain private geometry, place names and photos. Keep it on a trusted device. No remote service receives the study through annual analysis. The separately opted-in Atlas address and map services have their own data flows.

The [local Google gateway](scripts/atlas-server.mjs) is optional. It accepts only local requests for the current tileset, never exposes the service key to the viewer and does not persist Google's imagery. Use it only on a trusted machine. Starting a Google session shares requests with Google and may cost money. Do not publish or forward the gateway. The [security and deployment guide](docs/GOOGLE-3D.md) describes the limits.

Startup is local. No automatic geolocation, analytics, cookies, paid APIs, secrets or project upload are required. Static hosting still receives ordinary page and asset requests. The production connection policy allows the Google Research Open Buildings Temporal bucket for regional estimates, the Overture Maps public buildings archive on AWS for nearby height data, Photon for submitted search text, OpenFreeMap for nearby vector tiles, and Esri for imagery tiles and credit metadata. The providers receive your network address. No search is sent while typing. Avoid sensitive addresses. Coordinates, site photos, saved designs and downloads may be sensitive. Keep them off public repositories. Users can delete saved revisions. A shared browser profile provides no account isolation.

Imported projects are bounded by file size, schema, counts, geometry, image data URI formats and numeric ranges. Input text renders through React. The hosted build uses a restrictive meta content security policy. The standalone file authorises its own scripts and styles by hash. The build generates licence notices and dist/_headers for compatible hosts. GitHub Pages cannot apply custom response headers from that file. Use a configurable host to enforce response-only policies such as frame restrictions.

## Publish a reviewed version

Publishing exposes all tracked files and history, including source, tests, public geographic samples, screenshots and evidence. Review these before pushing. The original local commits use a project-only placeholder author. Check whether your competition account must be linked.

1. Create an empty public GitHub repository named **ShadeWise**. Do not initialise it with additional files.
2. Replace YOUR-USERNAME below and run these commands in the project folder. Complete browser authentication if prompted. Never put credentials in the remote URL.

   ```powershell
   git remote add origin https://github.com/YOUR-USERNAME/ShadeWise.git
   git push -u origin main
   ```

3. Set **Settings → Pages → Source** to **GitHub Actions**.
4. Open **Actions → Check and publish ShadeWise → Run workflow** on main. Pushes and pull requests check the build. A manual main run publishes after checks. The deployment job checks the root decision page and the annual entry. Download **ShadeWise-offline** from a successful main run for the portable build.
5. Verify the public repository and deployment in a signed-out browser. Test the project root, map, annual case, risk tab and proposal. Copy the actual public URLs into the submission. For a publicly downloadable offline release, attach ShadeWise-Decision-Intelligence.html and ShadeWise-Decision-Intelligence-Demo.zip to a GitHub Release. Never upload credentials. GitHub Pages can host the keyless planning workspace only.

## Challenge evidence

[Requirements](docs/PRODUCT.md) · [Eight-stage plan](docs/PLAN.md) · [Development history](docs/DEVELOPMENT.md) · [Codex evidence](docs/EVIDENCE.md) · [Submission checklist and description](docs/SUBMISSION.md) · [Contributor rules](AGENTS.md)
