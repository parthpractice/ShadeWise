# Residential coverage and height confidence

## Try an ordinary block

1. Open **Search address** and choose **Koramangala**, **Kailash Colony**, **KPHB Colony** or **Lokhandwala**. To test the same pipeline with another address, type a street, locality, city and country, press Search and pick a result. Exact coordinates work too. No photographs or sign-in are required.
2. Check the preview. A search may return a road, neighbourhood or point of interest. Confirm the roof visually and click to recenter if needed. Check the location, UTC offset and the number of footprints and height estimates.
3. Choose **Open site**. Shift-drag to change the viewing angle or focus the map and use Shift with the arrow keys. **Fit site** shows the whole study. Click a roof or **Inspect heights** and choose a building. **Focus on building** centres and scales it. On a phone, tap **Edit height** to reopen a compact inspector.
4. Set the date, scrub the local time or play the day. The height panel shows the top point's ground projection and bearing. Try changing the selected height and restoring it. The baseline, proposal, chart, shadows and local project all use the same height. A saved project keeps its original assumptions when you reload imagery at the same centre with the copy option enabled. Start a fresh study to request a new height sample.

The four shortcuts are coordinates and display names only. They carry no house outlines or heights. Changing the study date changes the Sun, never the vintage of the imagery or the height data.

## Where the shapes and heights come from

OpenFreeMap supplies the primary outlines. Nearby [Overture buildings](https://docs.overturemaps.org/guides/buildings/) can fill gaps using Google Open Buildings and Microsoft ML building outlines. The merge checks the centre and bounding-box overlap with already accepted polygons. It is conservative, so some adjoining properties may be missing. Up to 260 nearby footprint rings are retained. A ring can represent a building part. Counts are not household counts.

| Inspector label                 | Meaning                                                                                                                |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Entered height                  | A local change to the ground-to-top height. Restore returns to the original source.                                    |
| Published height                | One of four [documented monuments](HEIGHTS.md). The intermediate dimensions are modelled.                              |
| OSM height tag                  | An OpenStreetMap value matched by feature identifier and centre via Overture. Its accuracy depends on the contributor. |
| Dataset estimate                | A height in a matched building record without the OSM height marker.                                                   |
| Satellite estimate · 2023       | The median of screened Open Buildings Temporal samples inside the footprint. This value is inferred.                   |
| Storey, map or default estimate | A floor-count calculation, a map rendering value or the 8 m fallback.                                                  |

An explicit height override, published profile, tagged height or dataset height has priority over the satellite estimate. Outside raster coverage, or on an unsuitable signal, the previous map or floor estimate stays in use. The application does not certify that a given home has a measured height. If the site matters to a real decision, compare against a recent survey and observed shadows.

## Reading the satellite data

Source credit goes to Google Research, [Open Buildings 2.5D Temporal V1](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1), Sirko and colleagues. The data use Copernicus Sentinel-2 imagery. This project uses the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) option. Adaptations include a list of the available 2023 manifest identifiers, reprojection, footprint filtering, median aggregation and rounding. Preserve these credits and the [data notices](DATA.md) when sharing results. The 2023 layer covers parts of Africa, South and Southeast Asia, Latin America and the Caribbean. It has approximately 4 m effective spatial resolution. New buildings, annexes, narrow homes, tall towers, trees and adjoining roofs are significant sources of error.

- [Region selection](../src/model/geodesy.ts) computes the level 2 S2 cell and WGS84 UTM zone. A bundled set of 151 public 2023 manifest names avoids calls in unsupported zones. A local linear transform takes the plan's east and south offsets into the UTM tile coordinates. Only a single region and zone are considered, so data can be incomplete at seams.
- [The loader](../src/temporal.ts) fetches one public manifest from a fixed Google Cloud Storage bucket on explicit map load. It accepts a restricted tile filename format and loads at most six nearby 1,024 m raster blocks using byte ranges. It requests only the height and presence bands at 2 m sampling, which does not increase the underlying accuracy. It rejects an unexpected full response to a range request. Requests have bounded sizes and timeouts. Unavailable or unsupported patches leave the rest of the map usable.
- [The raster reader](../src/model/raster.ts) handles the tiled, little-endian, separate-band deflate layout and reverses TIFF floating-point prediction. [The sampler](../src/model/residential.ts) accepts finite 2–100 m samples inside a footprint with building presence at least 0.55. The presence score is a ranking, not a calibrated probability. At least three accepted samples and 35% of sampled pixels are needed. Small, raised or weakly supported footprints and conflicting floor counts keep their previous values. Display precision of 0.1 m does not imply equivalent accuracy.
- [The renderer](../src/architecture.ts) uses mapped footprints, on-screen aerial roof imagery when available, directional light, glazing, entrance canopies, trim and projecting balconies. Facades and decorative details are illustrative. They are not surveyed meshes or street photographs. Ground shade uses the building envelope. A photograph's baked-in shadows remain fixed. Calculations assume flat ground, include the footprint and exclude fine trim, surrounding foliage and omitted structures. Ground area is clipped to the study and sampled once per cell.
- This application does not use Google Earth meshes. [Google Maps tile policies](https://developers.google.com/maps/documentation/tile/policies) restrict analytical extraction from photorealistic tiles. The separately licensed Google Research dataset is used here for analysis.

## Verification

Run `npm.cmd run check` and `npm.cmd run test:browser` locally. To exercise public services after building, run `npm.cmd run test:residential`. It uses the four area buttons and one typed HSR Layout search, never a private residence. Check the [evidence log](EVIDENCE.md) for observed results. The optional `--search-only` and `--districts` arguments split the live test. Live requests are kept out of automation. Do not publish provider screenshots or private drawings.
