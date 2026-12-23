# ShadeWise Enterprise

**Should a school spend ₹2 lakh on a shade plan that misses its target?**

A fictional Bengaluru school asks for 25,000 additional shaded person-hours over 200 days. The original estimate looked promising. Rechecking the calculation at shorter intervals and excluding the court and paths changes the recommendation. The strongest affordable design tested adds about **15,601** hours. The smaller option saves **₹29,000** while retaining more than 99% of that benefit. Both fall short. The printed proposal explains why the school should revisit its brief before approving a purchase.

![ShadeWise Enterprise opening view with campus shade, budget and two public examples](docs/images/decision.png)

**The biggest dependency is the roof.** Without cantilevers the best tested gain drops 86.1% to 2,166 hours. The smaller design also needs structural approval. Its total saving over ten years is ₹54,000 at constant prices.

## Start here

1. Extract **ShadeWise-Enterprise-Demo.zip** and open **ShadeWise-Enterprise.html**, or use the hosted project root. The synthetic campus, Delhi monument and Boston aerial comparison operate offline. For a fresh clone, follow **Run from source** below.
2. Select **Start 90-second demo**. Pause, jump to any of six chapters or press Escape. On the overview try **Preview lower-cost layout**, restore the budget, then open **Dependencies** to compare five changes.
3. Open **Portfolio** to allocate ₹10 lakh among five fictional schools. Compare total additional hours with improving the lowest coverage. Change the budget to ₹5 lakh for a sharper trade-off. Select any row to inspect its map, replace a site with your saved study or export the allocation.
4. Compare **Existing** and **Proposed**, turn on **Clearances** and play the clock. Roof edges and planting space matter. Toggle the cantilever assumption under **Plan settings** and add no-build rectangles for a pedestrian route, court or utility.
5. Open **Risk & resilience**. Change the target to 15,604 to see a decision that flips between five-minute and one-minute sampling. Restore 25,000. **Inspect this cost** compares a less expensive design.
6. Open **Investment proposal** and print or save the three-page sample with its numbered plan, quantities, care costs, stress cases and remaining checks. The estimate is for planning. Confirm support and foundation feasibility, prices and local clearances with qualified professionals.
7. Select the **ShadeWise logo** from any workspace to return to your overview without discarding the study. Try **Explore Delhi in 3D** or **Compare Boston in 3D**. Return to the previous Atlas project with Undo.
8. Open **Field checks** and follow the [field guide](docs/FIELD-GUIDE.md). The sample contains no measured observations. Anonymous summaries are optional. Keep the original CSV and site details private.

## What the school comparison reveals

| Year-five fixed design              | Installation | Annual care | Additional person-hours |
| ----------------------------------- | -----------: | ----------: | ----------------------: |
| Three trees and one cantilever      |    ₹1,55,500 |      ₹7,350 |                  15,601 |
| One tree and one cantilever         |    ₹1,26,500 |      ₹4,850 |                  15,472 |
| Study-day choice over the same year |    ₹1,41,000 |      ₹6,100 |                  15,350 |

The first design gains 15,605 hours when checked at one-minute intervals on the same monthly dates. **Annual strategy → Check every date** produces 15,672 at five-minute intervals over all 365 dates, weighted to 200 use days. These differences measure numerical sensitivity. Real conditions may differ substantially. All locations, attendance, site dimensions and prices in the school case are illustrative.

The search compares 41 layouts in the supplied case, of which 33 fall within budget. It cannot guarantee a global optimum. No tested option reaches 25,000. At the original budget, none of the eleven stress cases for the selected layout meets both thresholds. Counts are not probabilities.

![Risk comparison, time-step verification and lower-cost alternative](docs/images/resilience.png)

Read the [numerical review](docs/VERIFICATION.md). Explore the [decision guide](docs/DECISION.md), [annual planning](docs/INTELLIGENCE.md), [study-day workflow](docs/IMPACT.md), [operations](docs/OPERATIONS.md) and [submission checklist](docs/SUBMISSION.md). Run `node scripts/check-annual.mjs` after the production build and browser setup to reproduce the five-city synthetic comparison and Atlas transfer. The offline entry points **ShadeWise-Intelligence.html** and **ShadeWise-Impact.html** open the annual and study-day workspaces directly.

## One school or a whole district

![Re-planning without cantilever supports](docs/images/dependencies.png)

![Fictional five-school network and funding choices](docs/images/portfolio.png)

The [funding guide](docs/DECISION.md) explains the financial threshold, alternative searches and coverage calculation. The [dependency model](src/model/investment.ts) changes one assumption per case. The [portfolio solver](src/model/portfolio.ts) compares combinations under an installation or ten-year limit. The [model tests](tests/enterprise.test.ts) compare both strategies against exhaustive small examples. The [browser suite](tests/enterprise.spec.ts) covers local imports, exports, mobile screens and tour controls.

The exact synthetic opening study and district options are packaged for fast offline playback. Edited studies run the search locally. Run `node scripts/school.mjs` and `node scripts/district.mjs` to verify both datasets against fresh calculations. Only after intentional model changes, rebuild them with the same commands plus `--write`, review the differences and update expected figures. CI runs both verification commands.

## What Enterprise checks

The [integration model](src/model/impact.ts) counts each occupied five-minute interval at its midpoint, applies duration and merges shade overlaps. The [clearance model](src/model/clearance.ts) excludes marked surfaces and checks support pads. Its named routes persist with the study. The [regressions](tests/precision.test.ts) include the earlier seven-asset design. The [browser tests](tests/precision.spec.ts) verify Home, exclusions and sensitive targets. Modelled canopy supports are conceptual. A cantilever may require different pricing and foundations from a four-post roof. The calculator assumes the entered price for either option.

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
- [Project calculations](src/model/project.ts) sample a union of shadow polygons once per cell. Instantaneous coverage uses a 384 × 240 grid, with 96 × 64 per zone. At least half means mostly shaded. The chart uses 144 × 96 and the heatmap 180 × 128. Night samples are blank in the CSV and excluded from the 09–17 average. The profile marker uses the midpoint of each half hour. Ground under buildings counts towards coverage.
- [Placement](src/model/placement.ts) checks a 9 × 7 lattice plus zone centres and edges. It excludes overlapping object and mapped building bounds, calculates new shade after overlaps and scores the mean percentage-point increase equally across zones and selected daylight times. First tie wins. Roads, underground utilities, pedestrian safety and structural constraints are outside the model.
- [Project library](src/Files.tsx) stores explicit local snapshots and validates imported v2 files. [Analysis and reporting](src/Analysis.tsx) export CSV and GeoJSON. Tree exports represent bounding rectangles. Local metric conversion is approximate. GeoJSON generation declines polar and date-line-crossing sites to avoid misleading geometry.

Limits include 64 objects per plan, eight zones, site width 16–300 m, depth 12–300 m, design object heights 0.5–250 m, mapped height overrides 1–900 m above ground and above the building base, dates in 2000–2099 and offsets −12 to +14 in quarter hours. Very small features and low solar angles are less reliable. No surveying, heat prediction, weather, terrain, atmospheric refraction or leaf-transmission analysis is provided. Verify heights, dimensions and field conditions before committing funds.

## Security and privacy

A portfolio holds up to five sites in memory. Its CSV uses site numbers. Neither new comparison export includes place names, coordinates or uploaded strings. Numeric assumptions and results may still be sensitive. Files used for comparison do not leave the browser.

The decision planner adds no dependencies or remote storage. Proposals include the study title, place and layout. The full field CSV includes coordinates. The anonymous summary omits these but still contains observation times. Only opted-in aggregate field errors enter a proposal. Keep private studies, observations and feedback out of the repository.

Annual analysis runs locally. No new runtime dependencies or network services are required. The three annual CSV files use dates, numbers and fixed headings. The JSON study may contain private geometry, place names and photos. Keep it on a trusted device. No remote service receives the study through annual analysis. The separately opted-in Atlas address and map services have their own data flows.

The [local Google gateway](scripts/atlas-server.mjs) is optional. It accepts only local requests for the current tileset, never exposes the service key to the viewer and does not persist Google's imagery. Use it only on a trusted machine. Starting a Google session shares requests with Google and may cost money. Do not publish or forward the gateway. The [security and deployment guide](docs/GOOGLE-3D.md) describes the limits.

Startup is local. No automatic geolocation, analytics, cookies, paid APIs, secrets or project upload are required. Static hosting still receives ordinary page and asset requests. The production connection policy allows the Google Research Open Buildings Temporal bucket for regional estimates, the Overture Maps public buildings archive on AWS for nearby height data, Photon for submitted search text, OpenFreeMap for nearby vector tiles, and Esri for imagery tiles and credit metadata. The providers receive your network address. No search is sent while typing. Avoid sensitive addresses. Coordinates, site photos, saved designs and downloads may be sensitive. Keep them off public repositories. Users can delete saved revisions. A shared browser profile provides no account isolation.

Imported projects are bounded by file size, schema, counts, geometry, image data URI formats and numeric ranges. Input text renders through React. The hosted build uses a restrictive meta content security policy. The standalone file authorises its own scripts and styles by hash. The build generates licence notices and dist/_headers for compatible hosts. GitHub Pages cannot apply custom response headers from that file. Use a configurable host to enforce response-only policies such as frame restrictions.

## Publish a reviewed version

The build creates **release/ShadeWise-Enterprise-Web.zip** for a static host. Its root contains index.html, four other entries, local assets, notices and a headers file for compatible hosts. The build checks every entry against the files in dist. For GitHub Pages the supplied workflow publishes dist directly. The demo ZIP contains the recording and reports and is separate from the website.

Publishing exposes all tracked files and history, including source, tests, public geographic samples, screenshots and evidence. Review these before pushing. The original local commits use a project-only placeholder author. Check whether your competition account must be linked.

1. Create an empty public GitHub repository named **ShadeWise**. Do not initialise it with additional files.
2. Replace YOUR-USERNAME below and run these commands in the project folder. Complete browser authentication if prompted. Never put credentials in the remote URL.

   ```powershell
   git remote add origin https://github.com/YOUR-USERNAME/ShadeWise.git
   git push -u origin main
   ```

3. Set **Settings → Pages → Source** to **GitHub Actions**.
4. Open **Actions → Check and publish ShadeWise → Run workflow** on main. Pushes and pull requests check the build. A manual main run publishes after checks. The deployment job checks the root decision page and the annual entry. Download **ShadeWise-offline** from a successful main run for the portable build.
5. Verify the public repository and deployment in a signed-out browser. Test the project root, map, annual case, risk tab and proposal. Copy the actual public URLs into the submission. For a publicly downloadable offline release, attach ShadeWise-Enterprise.html and ShadeWise-Enterprise-Demo.zip to a GitHub Release. Never upload credentials. GitHub Pages can host the keyless planning workspace only.

## Challenge evidence

[Requirements](docs/PRODUCT.md) · [Eight-stage plan](docs/PLAN.md) · [Development history](docs/DEVELOPMENT.md) · [Codex evidence](docs/EVIDENCE.md) · [Submission checklist and description](docs/SUBMISSION.md) · [Contributor rules](AGENTS.md)
