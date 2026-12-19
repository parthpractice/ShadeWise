# Geographic sources and licences

## Boston aerial and building context

The study opens over City Hall Plaza in Boston, USA, at 42.360431° N, 71.059190° W. The background is an orthophoto. It is not a real-time feed.

- **Source credit** · Bureau of Geographic Information (MassGIS), Commonwealth of Massachusetts, Executive Office of Technology and Security Services. [2025 aerial imagery](https://www.mass.gov/info-details/massgis-data-2025-aerial-imagery) and [MassGIS data use policy](https://www.mass.gov/info-details/learn-about-massgis-data). The policy permits redistribution and integration into commercial products.
- **Preparation** · A square 8 by 8 window of level 19 natural-colour Web Mercator tiles from the MassGIS Massachusetts_Aerial_Imagery_2025 service was mosaicked for offline display. The northwest tile is x 158653, y 193912. The approximate ground span is 451.85 m. The source grid centre and tile references are stored in [boston.json](../src/data/boston.json).
- **Interpretation** · Surrounding massing was simplified from the image. Heights, glazing, vegetation, design structures and zones are assumptions, without surveyed or official status. Existing shadows in a photo do not change with the timeline and are never treated as measurements.

## Offline city search

The [GeoNames geographical database](https://www.geonames.org/export/) is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 19 December 2026 project acquisition of the [cities15000 extract](https://download.geonames.org/export/dump/cities15000.zip) was reduced to name, alternative ASCII name, country code, rounded latitude, longitude and IANA time zone. Entries are ordered by population. The local index contains 34,298 records across 244 country and territory codes. GeoNames does not guarantee completeness. A city result is a starting point and may fall on a building or road.

## Optional global map

[OpenFreeMap](https://openfreemap.org/) · © [OpenMapTiles](https://openmaptiles.org/) · Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database Licence](https://opendatacommons.org/licenses/odbl/1-0/).

- The app contacts the provider only on an explicit map load or recenter action. It reads the current planet index and up to four nearby level 14 vector tiles. Map processing, extrusion, analysis and project storage happen in the browser. The provider receives the network address and requested geographic tile area. It receives no project files or precise form fields.
- The base map draws available land use, water, transport and footprint features. The renderer keeps up to 260 nearby footprint rings with at most 160 vertices per ring. Heights use the provider's render height or an 8 m default. Some render heights are provider estimates. Internal courtyards, partially mapped buildings, tall objects beyond the window and missing features can affect results materially.
- Study centres up to 85° north or south are supported by the online view. The solar model and offline grid work through ±90°. The available mapped area shrinks at high latitudes. The surrounding grid marks the end of mapped coverage.
- The public service offers no uptime guarantee. Assess hosting and support needs before commercial deployment. Retain attribution on shared outputs. The OpenStreetMap-derived data contained in a saved world project remain subject to ODbL. If publicly distributing an adapted database, observe its attribution, access and share-alike requirements. Obtain a licence review for your specific product and distribution.

## User imagery

Use a north-up, orthorectified image that you are permitted to copy and share. Set its true centre and full ground width. Height is calculated from pixel aspect ratio, assuming square pixels and a level site. Images are re-encoded locally and scaled to at most 2,800 pixels on the longer edge. This tool does not read GeoTIFF, ground control points, orientation metadata as survey information or elevation models. Importing a perspective photograph will give incorrect scale.

The single-file release includes licence notices for its bundled runtime libraries. The app's own source and the included third-party data have separate rights. No open-source licence for the owner's original code has been selected on their behalf.
