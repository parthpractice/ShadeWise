# Pilot and handover guide

## Scope

ShadeWise 2 supports a local, single-planner workflow. A facilities team can pass around saved files and reports. It has no shared accounts, sign-in, access controls, simultaneous editing, tenant isolation, managed backup or organisation-wide audit trail. Use an approved device and authorised storage for any private project.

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
