# Geographic sources and licences

## Boston aerial and building context

The study opens over City Hall Plaza in Boston, USA, at 42.360431° N, 71.059190° W. The background is an orthophoto. It is not a real-time feed.

- **Source credit** · Bureau of Geographic Information (MassGIS), Commonwealth of Massachusetts, Executive Office of Technology and Security Services. [2025 aerial imagery](https://www.mass.gov/info-details/massgis-data-2025-aerial-imagery) and [MassGIS data use policy](https://www.mass.gov/info-details/learn-about-massgis-data). The policy permits redistribution and integration into commercial products.
- **Preparation** · A square 8 by 8 window of level 19 natural-colour Web Mercator tiles from the MassGIS Massachusetts_Aerial_Imagery_2025 service was mosaicked for offline display. The northwest tile is x 158653, y 193912. The approximate ground span is 451.85 m. The source grid centre and tile references are stored in [boston.json](../src/data/boston.json).
- **Interpretation** · Surrounding massing was simplified from the image. Heights, glazing, vegetation, design structures and zones are assumptions, without surveyed or official status. Existing shadows in a photo do not change with the timeline and are never treated as measurements.

## Offline city search

The [GeoNames geographical database](https://www.geonames.org/export/) is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 19 December 2026 project acquisition of the [cities15000 extract](https://download.geonames.org/export/dump/cities15000.zip) was reduced to name, alternative ASCII name, country code, rounded latitude, longitude and IANA time zone. Entries are ordered by population. The local index contains 34,298 records across 244 country and territory codes. GeoNames does not guarantee completeness. A city result is a starting point and may fall on a building or road.

## Atlas address search and satellite imagery

- The public [Photon geocoder](https://github.com/komoot/photon) uses OpenStreetMap. Typing queries the local catalogue only. Submitting sends the query, result limit and language preference to photon.komoot.io. Up to six matches are displayed. Search results can represent a city, road centre, landmark or building. A house number may be missing or different. Check the marked location. The public server is for very occasional searches. Arrange a hosted or self-managed geocoder before scaling.
- Selecting an online match explicitly requests the map. Esri [World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) supplies a satellite and aerial mosaic for interactive viewing. The app requests nearby tiles from server.arcgisonline.com and area-specific credits from static.arcgis.com. The public service credit is used if the area list is unavailable. Attribution stays on the map. Providers see the IP address. Map requests use tile indices, without the query or user drawings.
- Each load requests a centre-aligned 410 m square, up to 16 tiles per zoom level. If coverage is incomplete, two lower levels are attempted before showing an explicit streets fallback. The image is retained in session memory for viewing. Project JSON, persistent revisions and printable output exclude it. No live feed, exact capture date, uniform pixel resolution, elevation mesh or photorealistic building scan is offered.
- Observe the [Esri website and service terms](https://www.esri.com/en-us/legal/terms/web-site-service) and [ArcGIS Online item conditions](https://doc.arcgis.com/en/arcgis-online/reference/access-use-constraints.htm). This release is for local evaluation. The public endpoints confer no commercial licence or service guarantee. Confirm competition and public-use rights, appropriate accounts, attribution and production licensing before selling or deploying this edition. No imagery tiles from the live checks are shipped.

## Buildings in Atlas 3D

Published overall heights and architectural model assumptions are in [Height sources and validation](HEIGHTS.md). Overture Maps Foundation [building records](https://docs.overturemaps.org/guides/buildings/) and upstream sources including OpenStreetMap are distributed under ODbL. See [attribution and licensing](https://docs.overturemaps.org/attribution/). During map loading, byte ranges from the public AWS archive may identify the geographic area and reveal the network address. PMTiles and fflate decode these data in memory. Matched records, height sources and user overrides can appear in saved project files.

## Optional global map

[OpenFreeMap](https://openfreemap.org/) · © [OpenMapTiles](https://openmaptiles.org/) · Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database Licence](https://opendatacommons.org/licenses/odbl/1-0/).

- The app contacts the provider only on a selected address match, explicit map load or recenter action. It reads the current planet index and up to four nearby level 14 vector tiles. Map processing, extrusion, analysis and project storage happen in the browser. The provider receives the network address and requested geographic tile area. It receives no project files or precise form fields.
- The base map draws available land use, water, transport and footprint features. The renderer keeps up to 260 nearby footprint rings with at most 160 vertices per ring. When more specific evidence is absent, heights use the provider's render height or an 8 m default. Some render heights are provider estimates. Internal courtyards, partially mapped buildings, tall objects beyond the window and missing features can affect results materially.
- Study centres up to 85° north or south are supported by the online view. The solar model and offline grid work through ±90°. The available mapped area shrinks at high latitudes. The surrounding grid marks the end of mapped coverage.
- The public service offers no uptime guarantee. Assess hosting and support needs before commercial deployment. Retain attribution on shared outputs. The OpenStreetMap-derived data contained in a saved world project remain subject to ODbL. If publicly distributing an adapted database, observe its attribution, access and share-alike requirements. Obtain a licence review for your specific product and distribution.

## User imagery

Use a north-up, orthorectified image that you are permitted to copy and share. Set its true centre and full ground width. Height is calculated from pixel aspect ratio, assuming square pixels and a level site. Images are re-encoded locally and scaled to at most 2,800 pixels on the longer edge. This tool does not read GeoTIFF, ground control points, orientation metadata as survey information or elevation models. Importing a perspective photograph will give incorrect scale.

The single-file release includes licence notices for its bundled runtime libraries. The app's own source and the included third-party data have separate rights. No open-source licence for the owner's original code has been selected on their behalf.

## Atlas World residential layers

See [Residential coverage and source credits](RESIDENTIAL.md) for the 2023 Google Research Open Buildings Temporal layer, CC BY 4.0 notices, the 151 regional manifest identifiers, presence screening and limitations. Explicit online map loads request regional metadata and small portions of GeoTIFF objects from the public open-buildings-temporal-data bucket at storage.googleapis.com. The provider receives a network address and can infer a geographic area from the object and ranges requested. No drawing or search text goes to this bucket. The project retains derived numbers and their source category. The renderer never infers heights from the on-screen Esri mosaic.

Overture Maps Foundation data include OpenStreetMap contributors, Microsoft ML Buildings and Google Open Buildings. Supplementary outlines are retained in saved plans. Observe [Overture attribution](https://docs.overturemaps.org/attribution/) and ODbL requirements before redistribution. Public providers and imagery rights need separate review for a commercial service. No Google Earth tiles, private imagery, address lists or customer surveys are bundled.

## Optional Google 3D workspace

See [Google viewer setup and data boundaries](GOOGLE-3D.md). The renderer uses the Google Maps Platform Map Tiles API for visualisation only. The Google Maps attribution logo is from the [official attribution assets](https://developers.google.com/static/maps/documentation/images/Google_Maps_Attribution_Assets.zip). Google and third-party credits are separate from the [independent regional height estimates](RESIDENTIAL.md). NASA AMMOS 3D Tiles Renderer and the Draco decoder use the Apache 2.0 licence. The package contains decoder code and the attribution mark. It contains no Google map tiles or API key.

## Impact case study

The campus is manually specified fictional geometry using Bengaluru as the solar reference. No school records, attendance histories, photographs or identifiable student information are included. Rates, tree growth parameters and schedules are editable example inputs. See the [calculation and data limits](IMPACT.md). The diagram and investment scoring are independent of online imagery. The field CSV includes the observation location and is intended for private use.
