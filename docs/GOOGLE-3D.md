# Google Maps Photorealistic 3D Tiles in Atlas Pro

Atlas Pro has two separate workspaces. **Google 3D** opens a live, textured Google Maps scene when your Google project and coverage allow it. **Decision brief** and all numeric tools use the independent planning model. A planning building never stands in for a missing Google tile. A 3D tile is not a surveyed height for an individual home.

## Check your neighbourhood before spending money

Open [Google's official 3D coverage map](https://developers.google.com/maps/documentation/javascript/3d/coverage). Search your street or nearby district. Look for **blue surface coverage** at the intended site. The presence of a satellite photograph or terrain alone does not establish detailed building coverage.

On 21 December 2026 we visually checked the public map with hardware rendering. These are observations at the time of review. The coverage map is indicative and can change.

| Viewer starting point     | Map area inspected                   | Blue surface coverage seen |
| ------------------------- | ------------------------------------ | -------------------------- |
| Koramangala, Bengaluru    | Koramangala and nearby streets       | No                         |
| Kailash Colony, New Delhi | Greater Kailash and surrounding area | No                         |
| KPHB Colony, Hyderabad    | Kukatpally                           | No                         |
| Lokhandwala, Mumbai       | Lokhandwala and surrounding area     | No                         |
| San Francisco, USA        | Downtown comparison area             | Yes                        |

This was a coverage check. No billing-enabled credential was available for a live Google tile session. The automated browser test renders an explicitly artificial local 3D tile at the Bengaluru camera position using the production gateway with an injected test transport. It exercises attribution, camera and lighting controls without Google traffic. No Google map screenshot or 3D content is included in the release.

## Run the local edition

1. Extract **ShadeWise-Atlas-Pro.zip**. Install [Node.js 24 LTS](https://nodejs.org/) if needed. For a source checkout, run `npm ci --ignore-scripts` and `npm run build` first. A release ZIP already contains the build.
2. Double-click **Start Atlas Pro.cmd** on Windows. On macOS or Linux run `node scripts/start-pro.mjs` in the extracted folder. Press Enter with the prompt empty for the free planner. Select **Google 3D** to check the setup and search without buying a session.
3. If coverage is suitable, follow [Google's setup guide](https://developers.google.com/maps/documentation/tile/3d-tiles). Enable billing and **Map Tiles API** in your Google Cloud project. Create a separate server key restricted to Map Tiles API. Where practical restrict it to your outgoing public IP. This local server contacts Google, so a browser referrer restriction is unsuitable. Review [billing and quotas](https://developers.google.com/maps/documentation/tile/usage-and-billing) first. Set a conservative quota and billing alerts. An alert alone does not cap charges.
4. Close the first terminal and reopen the launcher. Enter the key **only at the hidden terminal prompt**. Keep it out of chat, code, command history, files, screenshots and web forms. The viewer opens at `http://127.0.0.1:4196/#google`. Open this address manually if needed.
5. Choose the current project, one of the areas above, or **Find another address**. Enter a street, city and country, or a coordinate pair such as `12.929, 77.6259`. Text is sent to Photon only on submission. Coordinates are parsed locally. Check the selected point. The nearest offline city's time zone can be wrong near borders. For a specific offset use the main site settings and choose the current site.
6. Select **Start Google 3D session** only if you accept a potential charge. A new root request can be billable each time. Check the Google Maps logo, imagery credits and actual detail. Drag to orbit, right-drag to pan, scroll to zoom or use the labelled controls. **Recenter** returns to the selected point. Arrow keys, plus, minus and Home work when the canvas has focus.
7. Select **Simulate sunlight**. Choose a date and move the local clock or press **Play sunlight**. The renderer adds directional light and simulated shadows over a limited area around the focus. Photographs retain the shadows present on their capture date. Mesh resolution, occlusion, terrain, time zone approximation and the range of the shadow map limit accuracy. Do not use this display to measure heights, light access, solar yield or compliance.
8. Close the viewer and the terminal when finished. To try another location, reopen the viewer and start another session explicitly. No automatic paid restart occurs.

## Data and security boundaries

- The single-user gateway binds only to 127.0.0.1. The launcher reads a key into process memory. For an operator-managed shell, `npm run serve:pro` instead reads a process-only `SHADEWISE_MAP_TILES_KEY` supplied by the operator. The frontend never needs the key. No credential belongs in a Vite variable or static deployment.
- The browser requests same-origin opaque tile identifiers. The server fetches the official root, accepts only approved Google 3D child paths from that tileset, maintains the Google session server-side, blocks redirects, and limits response sizes and request counts. It uses no tile disk cache. Session routes expire after three hours. New roots have a 15-second cooldown. These local limits are not financial safeguards. A local process can access loopback. Use a trusted machine and never share or tunnel this port.
- The Google Maps logo and credits from visible tile metadata stay on the scene. See [renderer requirements](https://developers.google.com/maps/documentation/tile/create-renderer), [Map Tiles policies](https://developers.google.com/maps/documentation/tile/policies), [Google Maps terms](https://www.google.com/help/terms_maps/) and [Google privacy](https://policies.google.com/privacy). Google receives normal tile requests associated with your key, network and area of interest. No site drawing is sent. See [other data providers](DATA.md) for search and planning.
- Google content is for live visualisation only. Do not download, trace, measure, archive, export or use Google tiles to derive building data. No planner metric, CSV, project, report or screenshot in this repository uses the Google 3D mesh. The standalone HTML and public static site cannot use the local gateway.
- If you see only terrain, recheck coverage. If access fails, check API restrictions, billing, connectivity and quota. If the scene cannot start, enable WebGL 2 and hardware acceleration. No detailed Google geometry is generated locally to fill a gap.

## Release verification

1. Run `npm run check` and `npm run test:browser` on the source checkout. All routine checks are keyless.
2. Optionally run `node scripts/check-viewer-india.mjs` for four live public address searches and coverage-warning checks. This tests Photon and the interface. It requests no Google tiles.
3. A live acceptance check needs a restricted billing-enabled key and the account owner's consent to charges. Test a confirmed blue area first. Verify textured detail and all visible credits at two zoom levels. Change the date and local time and verify the lighting visually. Repeat in your intended district only after checking current coverage. Record the date, approximate district, coverage and outcome without keeping Google content or keys.
