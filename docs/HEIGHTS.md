# Atlas 3D · Building data and validation

## Choosing a study

Choose **Explore India in 3D**. Selecting a landmark opens its neighbourhood with the same explicit online map requests as selecting an address. Click **Open site** and use the time slider or **Play day**. Shift-drag to orbit. **Fit site** shows the full boundary. Escape returns to the landmark angle. **Map layers** switches activity zones and the sun path back on. A satellite photo can contain fixed shadows from the original acquisition.

Click a rendered building or use **Inspect heights** and the building selector. The readout shows the distance and clockwise compass bearing from a point at the top to its ground projection. It does not subtract building width or clip that distance to the study boundary. Enter an independently known ground-to-top height in metres to update the shared geometry, shadow, baseline, proposal, chart and exports. Restore the source value or use Undo. A changed landmark is scaled vertically. It becomes an entered value. Save revisions before changing sites.

Without imagery, enter a landmark's coordinates in **Search address**, press Enter, select **Survey grid** and **Open site**. A bundled model appears without external map requests. This view has no surrounding city data.

## Source register

| Model                    | Anchor in degrees, latitude then longitude | Overall height | Source                                                                                                                                                                                                         |
| ------------------------ | ------------------------------------------ | -------------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gateway of India, Mumbai | 18.921970, 72.834570                       |           26 m | [Mumbai City District](https://mumbaicity.gov.in/en/tourist-place/gateway-of-india/)                                                                                                                           |
| India Gate, New Delhi    | 28.612930, 77.229490                       |           42 m | [New Delhi District](https://dmnewdelhi.delhi.gov.in/tourist-place/india-gate/)                                                                                                                                |
| Qutb Minar, New Delhi    | 28.524416, 77.185450                       |         72.5 m | [Archaeological Survey of India](https://asi.gov.in/pages/WorldHeritageQutbMinar)                                                                                                                              |
| Charminar, Hyderabad     | 17.361604, 78.474640                       |           56 m | [Incredible India](https://www.incredibleindia.gov.in/en/telangana/hyderabad/a-journey-of-divine-discovery-in-hyderabad) and [Hyderabad District](https://hyderabad.telangana.gov.in/tourist-place/charminar/) |

The Qutb Minar end diameters use ASI's 14.32 m and 2.75 m. Charminar uses the district's 20 m square as the central body. Positions, orientations, intermediate heights, openings, cornices, stonework and finishes are approximations. A local landmark replaces nearby component outlines in its envelope to avoid double casting. Some neighbouring geometry can be omitted. The models are original, hand-authored architectural reconstructions. They are not Google Earth meshes, photographs of facades, laser scans or surveys.

## How height data work elsewhere

- At an explicit map load, [the map loader](../src/world.ts) obtains OpenFreeMap vector tiles. It observes excluded shells and minimum heights. Its render height can be derived from storeys. A missing value falls back to 8 m. Both are labelled estimates.
- [The height reader](../src/heightData.ts) makes bounded HTTP byte-range requests to the public 2026-12-16.0 Overture Maps buildings archive on AWS, using [PMTiles](https://docs.overturemaps.org/examples/overture-tiles/). No address text or drawings are passed to this service. A provider can infer the area from requested ranges. The browser requests up to four level 14 building tiles and archive directory data. The fixed release can expire. On an unavailable archive, malformed response, timeout or missing match, the base map remains usable.
- A match requires a matching OpenStreetMap identifier and bounding-box centres within 3 m. A height attributed to OpenStreetMap in Overture is labelled **OSM height tag**. A tag can itself be inaccurate. Other provider heights are estimates. Storeys may determine the spacing of windows. Where a storey estimate is needed, it uses 3.2 m per floor. Some areas have no tagged heights at all. Counts are for rings, up to 260, and can include separate building parts. Imported project files can be edited externally. They carry no proof of authenticity.
- [Architectural batches](../src/architecture.ts) use procedural glazing, masonry, floor bands, captured overhead roof colours where available and a directional shadow map. Original building textures and openings usually cannot be inferred from a footprint. Only four landmark profiles are bundled. This release uses neither Google credentials nor Google 3D tiles.
- Credit Overture Maps Foundation and its upstream contributors. Consult the [Overture attribution guidance](https://docs.overturemaps.org/attribution/), the [OpenStreetMap licence](https://www.openstreetmap.org/copyright), [PMTiles licence](PMTiles-LICENSE.txt) and [other data terms](DATA.md). Review distribution and hosted-service permissions before public or commercial use.

## What was checked

[The solar module](../src/model/solar.ts) implements the Meeus-based [NOAA calculator method](https://gml.noaa.gov/grad/solcalc/calcdetails.html) with Julian centuries, apparent solar longitude, obliquity, equation of time and the local hour angle. Shadow rays use geometric elevation. Atmospheric refraction, terrain and sun-disc penumbra are excluded. Near sunrise and sunset even a small height or angular error can change the end point considerably.

[Reference tests](../tests/height.test.ts) compare against [JPL Horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html). Request target 10 (Sun), observer coord@399, geodetic longitude and latitude, altitude zero, quantity 4, AIRLESS, EXTRA_PREC and CSV on 21 June 2026 from 02:30 through 10:31 UTC in 240-minute increments. The public reference points used for validation were 18.92197, 72.83457 and 28.61291, 77.22951 and 28.52443, 77.18546 and 17.36156, 78.47466. These nearby test coordinates differ by a few metres from some model anchors. The tests evaluate the solver at the exact reference coordinates.

All twelve comparisons at 08:00, 12:00 and 16:00 IST were within 0.011° azimuth and 0.004° elevation. The calculated tip of an ideal vertical segment of the listed height was within 0.025 m of a projection derived from the reference angles. This checks the math at those points. It **does not imply centimetre accuracy on real sites**.

The numerical model sweeps exterior walls from base to top. For each landmark, convex projected sections model the arch, roof, tower or dome. Decorative relief is ignored by the area calculation. Shadows on walls and roofs are visual. Reports sample the union of ground shadows with a finite grid. Measured field shadows, terrain, detailed roof form, interior courtyards, foliage and adjacent buildings outside the available window can all change the result. Confirm geometry with a survey and compare against on-site observations before a planning decision.

Run `npm.cmd run test:landmarks` after building for an opt-in live check of all four landmarks, height changes, restoration, time playback, rendered imagery and exported JSON. It uses public services. Routine CI runs offline fixtures instead.
