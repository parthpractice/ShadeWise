# ShadeWise Enterprise · Product requirements

A facilities manager or landscape planner needs to prioritise where a canopy or planting could improve a courtyard, school or civic space. The planner must be able to explain the trade-off to another stakeholder and keep a version of the assumptions behind the numbers.

## Accepted workflow

1. Open an offline aerial study of a real place. Keep actual photography visually and verbally distinct from estimated building geometry and proposed landscaping.
2. Start another study using an online address, city index, exact coordinates, optional satellite imagery, mapped streets or local aerial imagery. A selected address should load imagery and mapped geometry without requiring photos. Surface approximate matches and missing data. Show the source, bounds, local-date offset and privacy implications.
3. Orbit a three-dimensional model, switch overhead, measure clearance, place and edit up to 64 planning objects, and define one to eight named evaluation zones. Allow manual dimensions and keyboard-accessible editing. Undo and redo preserve alternative layouts.
4. Move through the day. Compare a shared baseline and proposal with total and zone-specific shade, a half-hourly profile and a cumulative daytime heatmap. Treat nighttime as unavailable.
5. Preview a repeatable canopy search, showing candidates tested and the expected improvement in percentage points at the chosen time. Keep the user in control of acceptance.
6. Save a browser revision, transfer a validated project file and export a report, CSV and footprint bounds for GIS. The default case and core calculations must work without network access.

7. Inspect the source of mapped heights. Support published landmark profiles with shared visible and numerical geometry, editable height overrides, automatic recalculation and an offline study route. Distinguish reference angle checks from field validation.

8. Apply the same residential geometry and height lookup to ordinary addresses as to district shortcuts. Surface the provenance of each building, include a fallback when regional data is missing and keep the roof focus view usable on a phone. Distinguish satellite estimates from surveyed heights. See [residential coverage](RESIDENTIAL.md).

## Operating limits

- One local planner at a time. The workspace has no identity service, shared database, organisational roles or background synchronization. A saved revision is a convenience on the same browser and origin.
- Meshes and map heights are planning estimates. The study assumes horizontal ground. It does not model heat stress, safety, structural load, utility locations, moving shadows in photographic pixels or regulatory compliance.
- Do not approve construction from this output alone. Check the [data sources](DATA.md), obtain surveyed dimensions and compare against real field observations. The commercial pilot checklist is in [OPERATIONS.md](OPERATIONS.md).

## Atlas Pro acceptance criteria

- Search by address or coordinates without loading satellite imagery or planning buildings. Require a separate explicit action before the first potentially billable Google request. Show coverage guidance, provider attribution, the selected point and estimated time zone. Show an error on failure and keep the planning project intact.
- Provide an independent decision brief. Compare the study date and four seasonal reference dates, skipping duplicates. Use half-hour daylight samples in selected occupied hours. Report the gain or loss in shaded square metre-hours, coverage against a chosen target and weak periods for activity zones.
- Outdoor mode removes the union of both plans' ground-level building bases from each sampled area. This prevents a proposed building floor from being credited as a shaded playground. Document the sampling limits and preserve height sources. Let teams inspect the weakest period and export the evidence to CSV or print.
- The [Google viewer](GOOGLE-3D.md) requires licensed service access, internet, hardware support and regional coverage. It adds no verified height or compliance guarantee.

## People and investment decisions

The [Impact workspace](IMPACT.md) helps a planner compare a capped capital budget with annual upkeep. It must keep weighted priority separate from physical exposure, show all zones including losses, exclude inaccessible ground, compare restricted asset types and retain editable assumptions. The fictional Bengaluru case must run offline with no uploaded data. The planner can export a layout, review estimates at ages 0–15, save multiple local studies, inspect sensitivity to uncertain heights, and enter field observations without supplying a photo or personal data. No model output qualifies as a thermal safety, procurement or field certification.

## Annual planning requirements

The same assets must remain fixed across the full annual comparison. Planners can exclude closed months, compare an annual strategy with the original study day, check all active dates, and see the difference between weighted priorities and unweighted hours. Show the cost of reaching a requested annual target or a clear shortfall. Separate capital, care and marginal spending. Give each eligible zone a voice and disclose the weakest zone, coverage target and missing samples. Carry the selected design to an editable site and a printable brief. Use local data and controls. The [annual guide](INTELLIGENCE.md) defines the assumptions and trade-offs.

## Investment decisions

Open into a working synthetic example with moving shadows, costs and activity coverage. Compare the same assets under explicit stress cases against a capital budget and person-hour target. Keep reserve previews reversible. Explain the limits of scenario counts. Provide numbered locations, itemised prices, upkeep, seasonal benefits, risks, phasing and optional user-entered field evidence. No approval, survey or temperature claims.

## Precision requirements

The school keeps the 25,000-hour ambition even if every tested option falls short. An interval comparison must flag changed threshold decisions. The site protects circulation, sports and road space and permits additional named no-build rectangles. Show support locations and identify designs requiring cantilever engineering. The logo restores the study overview from every workspace. Real-location examples identify their source and geometry assumptions. The field workflow starts blank and explains how to collect and report readings safely.

## Enterprise acceptance checks

- Show financial trade-offs using full-precision thresholds. Identify any dependency on the cantilever and re-run the layout search after material changes.
- Let a planner select one of two objectives and one of two cost periods across one to five sites. Support a zero allocation, local study replacement and a numeric export. Keep the single study intact.
- Make the original fictional case an optional, self-paced or timed 90-second walkthrough. Keep access by keyboard, reduced motion and a clear way to exit.
- Keep physical feasibility, field validation and publication status explicit. No claim of professional certification or measured impact.
