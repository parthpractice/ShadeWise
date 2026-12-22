# Pilot and handover guide

## Scope

ShadeWise Atlas Pro supports a local, single-planner workflow. A facilities team can pass around saved files and reports. It has no shared accounts, sign-in, access controls, simultaneous editing, tenant isolation, managed backup or organisation-wide audit trail. Use an approved device and authorised storage for any private project.

## Preparing a defensible study

1. Record the owner, intended use, site width, depth, local study date and target hours in the project brief. Confirm the site centre and UTC offset for that date.
2. Confirm imagery rights. Use a north-up image and compare two known distances with the ground ruler. Disable building context when substituting manually measured buildings so that the same obstruction is not counted twice.
3. Define the activity zones and verify heights and offsets. Review overlap with routes and building footprints. Save the existing layout as baseline and download a JSON checkpoint.
4. Test the proposed layout at critical times. Review shade hours and the half-hourly comparison, including mornings and afternoons. Compare candidate rankings for the selected time and the 09–17 daylight average. Check the gain for each zone before accepting a placement.
5. Save each revision separately and export a report and CSV. Have a second person check the measured dimensions and compare predicted shadow directions and lengths with observations. Retain the dated files in the approved project store.

## Before offering a commercial service

- Validate field accuracy across representative sites and seasons. Define acceptable uncertainty and escalation to a licensed professional. Test the intended devices, browsers and assistive technology.
- Confirm ownership of the code, third-party data rights, image permissions, procurement conditions, privacy obligations, attribution and distribution terms. See [DATA.md](DATA.md).
- For shared use, commission a security and privacy review covering identities, roles, tenant separation, encrypted transport, backups, deletion, incident response and audit retention. Avoid advertising capabilities that the current local release does not implement.
- Establish browser support, support contacts, update and rollback procedures and a service agreement with any necessary data provider. Exercise restoration from a JSON backup and a prior static release before client handover.

## Recovery

A missing network layer does not prevent opening a saved project or using a local image. If browser storage is unavailable or cleared, open a previously downloaded JSON in Project library. Undo can recover recent changes only while the same page remains loaded. Keep separately versioned backups. Never send potentially sensitive study files to a public issue tracker.

## Review meeting and commercial readiness

1. Set the period visitors actually use the site. Compare the same outdoor area under both plans. Use the seasonal table to spot weeks where a single-date plan may fail. Samples are estimates at half-hour intervals, not a full annual calculation.
2. Check the weakest zone in person. Record local building dimensions, time zone, season, weather and actual shade observations. Attach the project file, exported CSV and printed brief to the review. Keep sensitive files in approved storage.
3. If Google 3D is appropriate, review [licensing, costs, coverage and local operation](GOOGLE-3D.md) first. The loopback gateway is for one trusted local user only. Do not expose it on a network.
4. Before selling a hosted service, prioritise a licensed survey or city model with verified vertical accuracy, independently measured prediction errors at representative sites, and an authenticated team workspace with project permissions, deletion controls, backups and a cost ceiling. The current release does not provide those services.

## Impact pilot

Use the [Impact guide](IMPACT.md) to run the public demonstration. For a real engagement, record attendance in aggregate, check the opening hours and available area, confirm quotes for care as well as installation, and compare both the mean plan and priority-zone plan. Obtain site consent before collecting measurements. Retain the comparison export, the assumptions and any permitted field readings separately. Never upload a client study, a precise field location or a credential to the public example.

## Precision field pilot

Use the [investment guide](DECISION.md). Agree on attendance, shaded activities and acceptable trade-offs. Read the [field test guide](FIELD-GUIDE.md). Print the observation sheet and obtain permission for site work. Report measurements separately from model scenarios. Ask a planner which option they would choose and which uncertainty matters most. Keep feedback and private data out of the public repository. Use the fictional demonstration for competition materials.
