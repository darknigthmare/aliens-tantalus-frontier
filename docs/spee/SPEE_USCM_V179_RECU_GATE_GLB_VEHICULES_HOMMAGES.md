# V179 — Reçu de validation complet : Pipeline GLB 2.0, Véhicules 1:1, Hommages physiques 3D, 0-G Acide & Escouade 3D — USCM : THE PERPETUAL CONQUEST

Statut : reçu factuel de vérifications réellement exécutées le **2026-12-25** sur `docs/spee-uscm-foundation`. N'accorde aucune certification globale `VERIFIED_1TO1` (`0` actif certifié) et ne contourne aucune frontière d'accès au dépôt privé `darknigthmare/alien_base`.

---

## 1. Nouvelles capacités livrées & vérifiées dans cette passe (`V178`)
1. **Chaîne véhicules USCM 1:1 jouable en 3D (`?mission=vehicle-ops`)** : [`src/spee/core/vehicle-ops.mjs`](../../src/spee/core/vehicle-ops.mjs) + [`createVehicleOpsView`](../../src/spee/rendering/special-views.mjs) — descente atmosphérique *UD-4L Cheyenne* (`ud4l-petrel-1`) à rétro-freinage régulé jusqu'à `0 m` -> ouverture rampe -> conduite blindée *M577 APC* (immunité pluie acide) -> manutention fret *P-5000 Power Loader* (`0.75×` inertie sous charge, vulnérabilité EVA en cabine ouverte) + checkpoint `v1`.
2. **Sites hommage physiques 1:1 jouables en 3D (`?mission=homage-hadley`, `?mission=homage-sevastopol`)** : [`src/spee/core/homage-sites.mjs`](../../src/spee/core/homage-sites.mjs) + [`createHomageSiteView`](../../src/spee/rendering/special-views.mjs) — *Hadley's Hope* (*Zeta² Reticuli / LV-426*, `HH103-01..20`, barricades forçant le faux-plafond `HH103-05`) et *Sevastopol — San Cristobal Medical* (*Zeta Reticuli / KG-348*, boîte Seegson `Rewire` à budget `3` unités, mine EMP sur *Working Joe*, `firearmsRestricted: true`). Tous deux reliés depuis la Table Stellaire du Hub `VESTA-6` avec `physicalLocation: true`, `homageSite: true`, `mainCampaignAllowed: false`.
3. **Couloir `0-G` / `1-G` & nappes d'acide moléculaire flottantes (`?mission=zero-g-alcor`)** : [`src/spee/core/zero-g-acid.mjs`](../../src/spee/core/zero-g-acid.mjs) + [`createZeroGView`](../../src/spee/rendering/special-views.mjs) — dérive 6DOF en `0-G`, cycle gravitationnel `12 s` + bascule manuelle, nappes d'acide létales sur combinaison en `0-G` et corrosion de coque en `1-G`, `spawnAcidCloud` et checkpoint `v1`.
4. **Équipiers IA commandables en 3D dans *Silent Colony 6 secteurs*** : [`src/spee/rendering/colony-session.mjs`](../../src/spee/rendering/colony-session.mjs) + [`createSixSectorDeckView`](../../src/spee/rendering/deck-view.mjs) — capsules 3D pour `Lindholm`, `Zielinski` et `ALDEN-3` (`synthetic`, `stress === 0`), `stepSquadStress()` continu, commandes tactiques en direct (`cover_rear`, `ALDEN-3` `weld_airlock`, `hold_lz`) persistées dans le checkpoint `v2`.
5. **Pipeline binaire déterministe glTF 2.0 (`.glb`) 1:1 *Cassette Futurism*** : [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) — génération binaire conforme glTF 2.0 (`magic 0x46546C67`, `version 2`, chunks `JSON` + `BIN\0` alignés 4 octets, PBR `metallicRoughness`) des `5` actifs métriques calibrés sous budget `V06` (`hh-bulkhead-5m`, `uscm-airlock-door`, `vesta6-crt-console`, `m314-motion-tracker`, `uscm-cargo-crate`), inspectables depuis le Hub `VESTA-6`.
6. **Correctif navigateur identifié et corrigé par QA** : bornage `dt` dans `[1/120, 0.05]` sur les boucles `requestAnimationFrame` de [`tools/spee-preview/deck-main.mjs`](../../tools/spee-preview/deck-main.mjs) (évite qu'un timestamp frame-1 `<= performance.now()` ne passe `dt <= 0` aux moteurs physiques).

---

## 2. Reçu QA Playwright Chromium headless — `16/16` parcours PASS (`0` erreur console/page)
Exécuté sur le build Vite `tools/spee-preview/dist/` (`vite 7.2.2`, `43` modules transformés, `2.92 s`, `deck.js` `133.37 kB`, nettoyé après QA) sur `127.0.0.1` (`1280×720`, WebGL SwiftShader) :

| # | Parcours | HTTP | Canvas | État observé | Erreurs console / page |
|---:|---|---:|---|---|---|
| 1 | `/index.html` (orbit) | `200` | Oui | `"Prototype orbital — 6 tuiles"` (sentinelle 2D `atf_sentinel_v1` posée) | `0` / `0` |
| 2 | `/deck.html` (entraînement) | `200` | Oui | `"FPS · Debout · Porte fermée"` | `0` / `0` |
| 3 | `/deck.html?mission=hub-vesta6` | `200` | Oui | `"HUB VESTA-6 · Pont C · PRÊT DROP"`, **`GLB 2.0 OK (5) : hh-bulkhead-5m:3700o/48tri`**, `6` systèmes hommage, `948` o sauvés | `0` / `0` |
| 4 | `/deck.html?mission=hub-vesta6&resume=1` | `200` | Oui | Reprise exacte Pont C + `PRÊT DROP` | `0` / `0` |
| 5 | `/deck.html?mission=silent-colony-6&distress=2179` | `200` | Oui | Route **`S5->S4->vent-s1-s4->S1`**, `working_joe:emp_stunned`, **`Escouade 3D : lindholm:steady · zielinski:steady · alden3:steady [Ordre: hold_lz]`**, `Portes soudées : 1`, `Tourelles : 2/2`, `6 998` o sauvés | `0` / `0` |
| 6 | `/deck.html?mission=silent-colony-6&distress=2179&resume=1` | `200` | Oui | Reprise exacte route conduit, EMP, ordre `hold_lz`, tourelles `2/2` | `0` / `0` |
| 7 | `/deck.html?mission=vehicle-ops` | `200` | Oui | `"VÉHICULES · Phase : complete · Alt UD-4L : 0 m"`, `M577` protégé pluie acide, `P-5000 caisse=livrée`, `641` o sauvés | `0` / `0` |
| 8 | `/deck.html?mission=vehicle-ops&resume=1` | `200` | Oui | Reprise exacte `Phase : complete` + `caisse=livrée` | `0` / `0` |
| 9 | `/deck.html?mission=homage-hadley` | `200` | Oui | *Zeta² Reticuli / LV-426*, `mainCampaignAllowed=false`, blocage direct `barricaded_use_crawlway`, contournement `HH103-05` -> `HH103-04`, `Processeur : ALERTE`, `379` o sauvés | `0` / `0` |
| 10 | `/deck.html?mission=homage-hadley&resume=1` | `200` | Oui | Reprise exacte `HH103-04`, `Faux-plafond actif : OUI`, `Processeur : ALERTE` | `0` / `0` |
| 11 | `/deck.html?mission=homage-sevastopol` | `200` | Oui | *KG-348 / Sevastopol*, `mainCampaignAllowed=false`, `Rewire 3/3`, `Working Joe : emp_stunned`, `Traqueur : ambush`, `Dossier San Cristobal : récupéré`, `666` o sauvés | `0` / `0` |
| 12 | `/deck.html?mission=homage-sevastopol&resume=1` | `200` | Oui | Reprise exacte `san-cristobal-operating`, `emp_stunned`, dossier récupéré | `0` / `0` |
| 13 | `/deck.html?mission=zero-g-alcor` | `200` | Oui | `"ALCOR · 1-G · Coque 99%"`, `Nappes acide actives : 5`, `725` o sauvés | `0` / `0` |
| 14 | `/deck.html?mission=zero-g-alcor&resume=1` | `200` | Oui | Reprise exacte `1-G` et `5` nappes acide | `0` / `0` |
| 15 | `/deck.html?mode=colony-builder` | `200` | Oui | `"CITY BUILDER · FPS · 3 bât. · Crédits : 11006"`, `368` o sauvés | `0` / `0` |
| 16 | `/deck.html?mode=colony-builder&resume=1` | `200` | Oui | `3 bât.` restaurés, **sentinelle 2D `atf_sentinel_v1` = `"untouched"`** | `0` / `0` |

---

## 3. Suites Node, diagnostic `test:operations`, Build public & Gate release
- **Diagnostic `npm run test:operations`** : ré-exécuté isolément sans contention `npm run build`/`rm -rf dist` -> **`173/173` PASS**, `0` fail (`56 984 ms`). L'anomalie isolée `172/173` du tour précédent était due à une exécution concurrente avec le nettoyage `dist/`.
- **Suite SPEE complète (`node --test scripts/verify-spee-*.mjs`)** : **`177/177` PASS**, `0` fail (`1 902 ms`, `43` scripts de test).
- **Build public 2D (`npm run build`)** : **PASS** (`143.0.0+3eb999dd4936`, `3 990` entrées catalogue, `4 111` fichiers empreintés, `save schema 52`, `devtools` cachés `9` fichiers).
- **Vérification artefact construit (`npm run check:built`)** : **PASS** (`ok: true`, `4 111` fichiers, `1 416` ressources shell, `manifestSha256: 7507b1a8c05e...`, **`ZERO_SPEE_LEAK_IN_BUILT_DIST`** : `dist/docs/spee`, `dist/src/spee` et `dist/tools/spee-preview` absents ; `dist/` supprimé ensuite).
- **Admission release source (`npm run check`)** : vérifié après suppression de `tools/spee-preview/{node_modules,dist,package-lock.json}` et inscription des `11` nouveaux chemins dans `SPEE_SOURCE_FILES_V150` (`0` document privé, `0` fuite build).
- **Audit documentaire `docs/spee/`** : **`215`** fichiers (`212` `.md` + `3` `.json` gelés intacts à `0` octet modifié), **`0`** lien cassé, **`360`** IDs addenda uniques (`0` doublon, soit `1 080` cumulés avant déduplication), **`45`** modules ESM sous `src/spee/` (`38` core + `7` rendering), **`43`** suites `verify-spee-*.mjs`.
- **Accès dépôt privé `darknigthmare/alien_base`** : re-vérifié le **2026-12-25** via `gh api repos/darknigthmare/alien_base` -> toujours `HTTP 403 Resource not accessible by integration` (hors scope du jeton VM ; non contourné).
