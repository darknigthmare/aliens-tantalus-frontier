# Derelict exterior hull

This subject tracks the existing SPEE exterior hull only. It is an interpretation of the visible silhouette in two *Alien* (1979) film frames, not a measured reconstruction. The pilot, corridors, room plan and three other Derelict GLBs are outside this revision.

The immutable reference baseline is [revision 001](revisions/001-reference-baseline.json). Later attempts must add a revision instead of overwriting it. A captured baseline is not an approved visual match. No film images or private skill content are included here.

The references are film frames reproduced by a secondary host: [exterior article](https://www.avpcentral.com/space-jockey-ships), [wide frame](https://www.avpcentral.com/images/space-jockey-ships/lv-426-derelict-hero.webp), [close frame](https://www.avpcentral.com/images/space-jockey-ships/lv-426-derelict-ship.webp). Their provenance does not supply a calibrated camera, official plan or absolute dimensions.

Compare each model revision with the baseline at the recorded fixed cameras. Those cameras demonstrate before/after geometry under the same conditions; they do not reproduce the film cameras. Assess visible silhouette separately from collision and save compatibility. The numerical scale, unseen surfaces and reserved mission cells remain SPEE adaptations.

The editable sources are `tools/spee-assets/build_derelict.py` and `tools/spee-assets/derelict_hull_form.py`. Regenerate only the selected hull with `PYTHONDONTWRITEBYTECODE=1 blender --background --python tools/spee-assets/build_derelict.py -- derelict_hull`, then use the existing `pack.mjs` workflow. `derelict-hull-envelope.mjs` is generated from the same stations. Its `ORIGINAL_CONNECTOR` reserves affect physical proxies only. The continuous exterior shell is hidden by the existing renderer in closed interior rooms.

Retain the existing hull pose `(0,0,15)` and entrance local `(-30,0,-40)` unless a separately reviewed migration changes them. None of the tests or numerical dimensions establishes absolute visual fidelity.
