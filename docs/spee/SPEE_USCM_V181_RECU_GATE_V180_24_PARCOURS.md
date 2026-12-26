# V181 — Reçu de validation complet : 15 GLB 2.0 rendus 3D, Marche d'Ophir Ch. 01–03, 6 Hommages Physiques, Bio XX121, Pont 2D/3D & QA 26 parcours — USCM : THE PERPETUAL CONQUEST

Statut : reçu factuel de vérifications réellement exécutées le **2026-12-25 / 2026-12-26** sur `docs/spee-uscm-foundation`. N'accorde aucune certification globale `VERIFIED_1TO1` (`0` actif certifié) et ne contourne aucune frontière d'accès au dépôt privé `darknigthmare/alien_base`.

---

## 1. Nouvelles capacités livrées & vérifiées (`V180`)
1. **Rendu GLB 2.0 binaire réel en Three.js + `15` actifs canoniques 1:1** : [`glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) (`CANONICAL_ASSET_SPECS_V180`, incluant calibration exacte `1.55 m` du *P-5000 Power Loader*) + [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs) instanciés directement dans [`deck-view.mjs`](../../src/spee/rendering/deck-view.mjs) (`6` GLB sur `VESTA-6`, `8` GLB sur *Silent Colony 6s*) et [`special-views.mjs`](../../src/spee/rendering/special-views.mjs) (`4` GLB sur `vehicle-ops`, props GLB sur les `6` sites hommage, `zero-g-alcor` et `campaign-ophir`).
2. **Fil rouge *Marche d'Ophir* Chapitres 01–03 (`?mission=campaign-ophir`)** : [`campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs) + [`createCampaignOphirView`](../../src/spee/rendering/special-views.mjs) — progression continue `OR-11` -> `OR-12` -> `OR-14` (`homageSite: false`), choix tactique `rescue_survivors` vs `secure_wy_data`, réquisitions USCM et persistance inter-scènes (`checkpoint v1`).
3. **Les `6` sites hommage physiques 1:1 jouables en 3D à leur vraie place galactique** : ajout de *Fiorina « Fury » 161* (`?mission=homage-fiorina`, `firearmsRestricted: true`, piège plomb/gicleurs), *LV-223* (`?mission=homage-lv223`, silice + ampoules `A0-3959X.91-15`), *Planet 4* (`?mission=homage-planet4`, casque vs spores + relais ionique) et *USM Auriga* (`?mission=homage-auriga`, verrou `2381`, cuisine noyée O₂ + *Betty*) dans [`homage-sites.mjs`](../../src/spee/core/homage-sites.mjs), tous avec `physicalLocation: true`, `homageSite: true`, `mainCampaignAllowed: false`.
4. **Cycle biologique `XX121` & isolation stricte `A0-3959X.91-15`** : [`bio-lifecycle.mjs`](../../src/spee/core/bio-lifecycle.mjs) reliant `hive.mjs` et `xeno-ai.mjs` (`egg`->`facehugger`->`chestburster`->`drone`/`warrior`/`runner`/`praetorian`/`queen`, sensibilité au feu par caste, `assertDistinctLineages()`).
5. **Pont transactionnel double-jeu 2D/3D** : [`bridge-2d-3d.mjs`](../../src/spee/core/bridge-2d-3d.mjs) — inspection lecture seule de `schema 52` / `atf_sentinel_v1`, écriture cantonnée à `uscm.spee.*`, rollback atomique sur erreur de quota, testé en direct depuis le Hub `VESTA-6`.
6. **Harnais automatisé d'audit `H01`** : [`audit-spee-h01-alien-base-v180.mjs`](../../scripts/audit-spee-h01-alien-base-v180.mjs) validant les `720` IDs gelés et les `8` lots `H01-VER-01..08` (statut honnête `PARTIAL_LOCAL_SNAPSHOTS_ONLY` sans montage `alien_base`, bascule `READY_FOR_HUMAN_DIFF_REVIEW` testée sur fixture temporaire).

---

## 2. Reçu QA Playwright Chromium headless — `26/26` parcours PASS (`0` erreur console/page)
Exécuté sur le build Vite `tools/spee-preview/dist/` (`vite 7.2.2`, `47` modules transformés, `2.96 s`, `deck.js` `167.88 kB`, nettoyé avec `node_modules` et `package-lock.json` après QA) sur `127.0.0.1` (`1280×720`, WebGL SwiftShader) :

| Groupe de parcours | Routes testées (`HTTP 200`, canvas WebGL OK) | Résultats clés vérifiés | Erreurs |
|---|---|---|---:|
| Orbite & Entraînement | `/index.html`, `/deck.html` (`2`) | Sentinelle 2D `atf_sentinel_v1` posée, FPS actif | `0` / `0` |
| Hub `VESTA-6` + reprise | `?mission=hub-vesta6` + `resume=1` (`2`) | **`GLB 2.0 OK (15)` (`+6` rendus 3D)**, **`Pont 2D/3D OK : committed=true · 2D lus=1 (readOnly)`**, `948` o | `0` / `0` |
| Fil rouge *Ophir* Ch. 01–03 + reprise | `?mission=campaign-ophir` + `resume=1` (`2`) | **`ARC CLOS`**, `Terminés : [1,2,3]`, boîte noire *Alcor*, `Pathogène isolé=true`, `homageSite=false`, `1 674` o | `0` / `0` |
| *Silent Colony 6s* + reprise | `?mission=silent-colony-6&distress=2179` + `resume=1` (`2`) | **`GLB : 8`**, route conduit `S5->S4->vent-s1-s4->S1`, EMP, `[Ordre: hold_lz]`, `7 000` o | `0` / `0` |
| Véhicules 1:1 + reprise | `?mission=vehicle-ops` + `resume=1` (`2`) | **`Actifs GLB 2.0 : 4`** (*UD-4L*/*M577*/*P-5000*/caisse), `Phase : complete`, `641` o | `0` / `0` |
| `6` Sites hommage physiques + reprises | `homage-hadley`, `homage-sevastopol`, `homage-fiorina`, `homage-lv223`, `homage-planet4`, `homage-auriga` + `6` `resume=1` (`12`) | Tous `mainCampaignAllowed=false` : *LV-426* faux-plafond `HH103-05`, *Sevastopol* `Rewire`/EMP, *Fiorina* piège plomb sans arme (`Runner neutralisé : OUI`), *LV-223* `A0-3959X.91-15`, *Planet 4* spores `45%` + relais ionique, *Auriga* `2381` + baie *Betty* | `0` / `0` |
| Couloir `0-G` + reprise | `?mission=zero-g-alcor` + `resume=1` (`2`) | Bascule `1-G`, `5` nappes acide, sas GLB, `784` o | `0` / `0` |
| City Builder 5 m + reprise | `?mode=colony-builder` + `resume=1` (`2`) | `3 bât.`, RTS -> FPS, **`atf_sentinel_v1` = `"untouched"`**, codex `uscm.spee.bridge.codex.v1` vérifié | `0` / `0` |

---

## 3. Suites Node, Audit `H01`, Build public & Gate release
- **Suite SPEE complète (`node --test scripts/verify-spee-*.mjs`)** : **`188/188` PASS**, `0` fail (`1 852 ms`, `48` scripts de test).
- **Harnais `H01` (`node scripts/audit-spee-h01-alien-base-v180.mjs`)** : `ok: true`, `720` IDs gelés (`461 + 163 + 96`), `8/8` lots présents (`PARTIAL_LOCAL_SNAPSHOTS_ONLY`), `verified1To1Count: 0`.
- **Build public 2D (`npm run build`)** : **PASS** (`143.0.0+b8d6243f9d44`, `3 990` entrées catalogue, `4 111` fichiers empreintés, `save schema 52`, `devtools` cachés `9` fichiers).
- **Vérification artefact construit (`npm run check:built`)** : **PASS** (`ok: true`, `4 111` fichiers, `1 416` ressources shell, `manifestSha256: 4b28751ae987...`, **`ZERO_SPEE_LEAK_IN_BUILT_DIST`** : `dist/docs/spee`, `dist/src/spee` et `dist/tools/spee-preview` absents ; `dist/` supprimé ensuite).
- **Admission release source (`npm run check`)** : **PASS** (`ok: true`, `14 278` fichiers, `2 607` assets, `privateDocuments: 0`, `+12` chemins ajoutés dans `SPEE_SOURCE_FILES_V150`).
- **Audit documentaire `docs/spee/`** : **`217`** fichiers (`214` `.md` + `3` `.json` gelés intacts à `0` octet modifié), **`0`** lien cassé, **`372`** IDs addenda uniques (`0` doublon, soit `1 092` cumulés avant déduplication), **`49`** modules ESM sous `src/spee/` (`41` core + `8` rendering), **`48`** suites `verify-spee-*.mjs`.
- **Accès dépôt privé `darknigthmare/alien_base`** : re-vérifié -> toujours `HTTP 403 Resource not accessible by integration` (non contourné).
