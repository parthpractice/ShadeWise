# Working on ShadeWise

- Keep all work and temporary caches in this repository. Preserve existing user changes. Never add secrets, personal information, real site drawings or unrelated files.
- Use strict TypeScript. Keep solar math, geometry, validation and scoring pure and separate from React. Coordinates are metres east and south of the north-west corner. Document conventions and bounds at the calculation.
- Keep planning objects illustrative. Attribute public basemaps. No tracking, accounts, API keys, remote fonts or automatic location requests. Send search text only on submission. Contact imagery and building providers only on explicit selection, loading or recentering. Keep online imagery out of saved files, reports and commits. Run live geography checks sparingly, outside CI. Use the shared landmark solids for geometry and rendering. Preserve the distinction between published heights, map tags, local entries and estimates. Keep saved user files local. Keep numerical limitations and night states visible.
- Use native controls, visible keyboard focus, a keyboard equivalent for dragging, and reduced motion. Check desktop and small screens.
- Use the official npm registry, lock dependencies and review changes. Run `npm run check` and `npm run test:browser` before release. Record actual outcomes including any gaps.
- Update docs/DEVELOPMENT.md and docs/EVIDENCE.md for substantive changes. Never guess settings or results. Commit coherent milestones. Publish only reviewed content with the owner's approval.
