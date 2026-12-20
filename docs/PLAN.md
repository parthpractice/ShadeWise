# Delivery plan · 19–22 December 2026

| Stage      | Work and acceptance                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| Understand | Define the planning decision, real map context, illustrative design assumptions and data boundary.           |
| Plan       | Separate deterministic modelling from the interactive map. Keep a runnable static build as the release path. |
| Build      | Open a working courtyard, change the sun and site, edit proposals and compare against a saved baseline.      |
| Test       | Check math, boundaries, scoring and UI flows. Exercise mobile and keyboard operation.                        |
| Review     | Inspect the final diff, dependencies, privacy, rendering, accessibility and accuracy claims.                 |
| Document   | Explain assumptions, setup, tests, release, competition description and evidence in the repository.          |
| Ship       | Build a portable release, verify it locally and provide Pages publishing and URL checks.                     |
| Automate   | Run checks for pushes and pull requests. Permit Pages deployment only from the main branch after checks.     |

The second iteration adds a georeferenced 3D workspace, local revisions, an image importer and GIS export. Hosted accounts, collaboration and weather modelling remain outside this local edition. Record progress in DEVELOPMENT.md and evidence in EVIDENCE.md.

## Atlas extension

Understand and plan around the missing address workflow. Build an explicit geocoder, imagery and mapped geometry overlay. Test Indian locations and precision, date-line, polar and outage cases. Review provider terms and prevent image retention. Document the mapping limits and ship a second, independent build. Keep automated fixtures deterministic and run public-service checks only on request.

## Atlas 3D · 20 December

Retain the earlier version. Match height records with independent geometry checks, add editable provenance, reconstruct four Indian landmarks from documented heights, refine the solar model and test against independent observer positions. Check height restoration and local projects in Chromium. Ship the independent build with evidence, licence notices, the existing CI workflow and separate opt-in live tests.

## Atlas World · 20 December

1. **Understand** the lack of height tags for ordinary homes.
2. **Plan** a shared address pipeline, explicit provenance and an independent release.
3. **Build** supplementary footprints, georeferenced regional samples, residential facades and camera focus.
4. **Test** missing data, overlaps, source priority, raster decoding, height changes and public Indian districts.
5. **Review** bounds, attribution, browser storage, generated policy and fallback paths.
6. **Document** regional coverage, survey limitations and reproducible tests.
7. **Ship** the portable file and evidence archive while preserving the prior history.
8. **Automate** offline fixtures on pushes and pull requests. Keep provider checks opt-in.
