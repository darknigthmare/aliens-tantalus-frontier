# v102 — Hybrid View & Dedicated Codex

## Added

- Dedicated `CODEX_HYBRIDE_ALIENS_1986_V102.md`.
- 64 room profiles mapped to the 64 v94 set-pieces.
- 13 SIDE / 26 DEPTH / 17 HYBRID / 8 SETPIECE rooms.
- 48 internal room transitions, including 34 real view-family changes.
- Parallel `classic` and `hybrid` view profiles.
- Operations-panel selector plus F6 runtime toggle.
- A/D horizontal + W/S depth movement with ladder priority.
- Local-coop depth controls.
- Depth-aware squad/Newt following and vehicle steering.
- Depth-aware Xeno lane approach and projectile suppression.
- Depth-filtered outgoing/incoming combat.
- Back-to-front actor render order with depth scale/Y offset.
- Front-prop redraw pass for cover/resin/egg/wreck readability.
- Dedicated camera metadata and transition input locks.
- Resume schema 102 with player/coop/squad/enemy/vehicle depth.

## Preserved

- v100 Gold 2D campaign remains selectable and unchanged.
- 162 gameplay targets remain unchanged.
- v89-v101 progression, Newt, sentry, Queen, P-5000, airlock, local destruction, optional audio and VFX remain active.
- Final airlock kill bypasses depth filtering by design.

## QA fixes during development

- Corrected ladder-contact depth handling syntax before release.
- Verified transition input locks before accepting W/S depth input.
- Ensured vehicle passengers are not redrawn a second time in the manual depth pass.
- Made Operations selector listener injection compatible with both compact fixtures and production renderer spacing.
- Verified rollback after writing v102 files and after DLC QA success.
