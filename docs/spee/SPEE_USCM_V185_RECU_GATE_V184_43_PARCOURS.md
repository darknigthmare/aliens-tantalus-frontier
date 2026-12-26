# V185 — Reçu de validation complet : Ophir Ch. 01–12 & 21 Expéditions, 30 GLB Normal/Dégâts, Écologie 3D, Archives 3D, AVP 3D, Économie V105–V109 & QA 43 parcours — USCM : THE PERPETUAL CONQUEST

Statut : reçu factuel de vérifications réellement exécutées le **2026-12-26** sur `docs/spee-uscm-foundation`. N'accorde aucune certification globale `VERIFIED_1TO1` (`0` actif certifié) et ne contourne aucune frontière d'accès au dépôt privé `darknigthmare/alien_base`.

---

## 1. Nouvelles capacités livrées & vérifiées (`V184`)
1. **Fil rouge *Marche d'Ophir* Ch. 09–12 (`12/12`) & `21` Expéditions USCM** : [`campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs) (`OPHIR_CHAPTERS_01_12`, `OPHIR_EPILOGUES`, `createOphirCompleteCampaignSession`, checkpoint `v3`, `perpetualCareerUnlocked`) + [`expeditions.mjs`](../../src/spee/core/expeditions.mjs) (`21` expéditions `E01`–`E21`, `4` rôles narratifs × `6` mécaniques, zéro FOMO, `OR-*`).
2. **Infiltration 3D, *M314*, Torches/Soudeuses & IA Traqueur *Isolation*** : [`deck-view.mjs`](../../src/spee/rendering/deck-view.mjs) (`SpotLight` directionnel, blips 3D *M314* mouvement-seul, trappes conduits plafond actives sur contournement Traqueur, `working-joe-frame` GLB 2.0).
3. **Écologie & Combat 3D (`?mission=tactical-ecology`)** : [`tactical-ecology.mjs`](../../src/spee/core/tactical-ecology.mjs) + [`createTacticalEcologyView`](../../src/spee/rendering/special-views.mjs) (`XX121` != `A0-3959X.91-15`, *Working Joe* fluide blanc/non-hôte, mercenaires WY/Seegson, pluie acide & tempête EMP).
4. **Normal maps PBR tangentes, dégradations dynamiques & `30` actifs GLB 2.0** : [`cassette-textures.mjs`](../../src/spee/rendering/cassette-textures.mjs) (`normalMap` + `acid_etch`/`soot_scorch`/`cryo_frost`) + [`glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) (`CANONICAL_ASSET_SPECS_V184`, `30/30` avec `TEXCOORD_0`) + [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs) (`3` textures GPU créées et libérées).
5. **Archives Historiques 3D (`2122`/`2179`/`2198`) & Escarmouche 3D *AVP* Opt-In** : [`historical-archives.mjs`](../../src/spee/core/historical-archives.mjs) (`archive-nostromo`, `archive-sulaco`, `archive-otago`, verrous `CanonLockRule`) + [`createAvpSkirmishView`](../../src/spee/rendering/special-views.mjs) (`OFF` défaut, vision thermique, rupture cloak, code d'honneur *Yautja*).
6. **Économie multi-colonies `V105`–`V109` & Import 2D lecture seule** : [`frontier-war.mjs`](../../src/spee/core/frontier-war.mjs) (industrie, terraformage, fret, juridictions) + [`bridge-2d-3d.mjs`](../../src/spee/core/bridge-2d-3d.mjs) (`parseTantalus2dSaveReadOnly`, `importTantalus2dProfileToCodex`) + [`launcher.html`](../../tools/spee-preview/launcher.html).

---

## 2. Reçu QA Playwright Chromium headless — `43/43` parcours PASS (`0` erreur console/page)
Exécuté sur le build Vite `tools/spee-preview/dist/` (`vite 7.2.2`, `56` modules transformés, `3.01 s`, `launcher.html` `4.18 kB`, `deck.js` `238.12 kB`, nettoyé avec `node_modules` et `package-lock.json` après QA -> `PREVIEW_CLEAN_OK`) sur `127.0.0.1` (`1280×720`, WebGL SwiftShader) :

| Groupe de parcours | Routes validées (`HTTP 200`, `0` erreur) | Vérifications clés |
|---|---|---|
| Lanceur double-jeu & import 2D | `/launcher.html` (`1`) | Sentinelle 2D posée, `DOUBLE-JEU PRÊT`, import 2D `schemaVersion: 52` lecture seule (`tantalus-2d-schema52`, `mutated2d=false`), blocage AVP + opt-in `spare_unarmed` |
| Orbite & Entraînement | `/index.html`, `/deck.html` (`2`) | Canvas WebGL actif, `Prototype orbital`, `FPS` |
| Hub `VESTA-6` + reprise | `?mission=hub-vesta6` + `resume=1` (`2`) | **`GLB 2.0 OK (30, UV=30/30, NORMAL+WEATHERING)`**, `7` systèmes réels, pont 2D/3D read-only, reprise `PRÊT DROP` |
| Fil rouge *Ophir* Ch. 01–12 & 21 Exp. + reprise | `?mission=campaign-ophir` + `resume=1` (`2`) | **`12/12` chapitres**, **`4/4` loyautés**, **`Fin : frontier_free`**, **`Expéditions USCM (3/21)`**, **`Carrière perpétuelle : OUVERTE`**, reprise checkpoint `v3` exacte |
| Guerre & Économie `V105`–`V109` + reprise | `?mission=frontier-war` + `resume=1` (`2`) | Crise Ruche résolue, convoi `O₂` `1/1`, **cycle industriel `OR-17`**, **terraformage `TF 76%`**, **fret `1/1`**, **juridiction `independent_free`**, reprise exacte |
| Écologie & Combat 3D + reprise | `?mission=tactical-ecology` + `resume=1` (`2`) | Pluie acide, tourelle + soudure (`Conduit=true`), M240, M41A sur *Working Joe* (`white_synthetic`), Facehugger rejeté (`rejected_synthetic_non_host`), Pathogène `A0-3959X.91-15`, tempête EMP (`BROUILLÉ EMP`), reprise exacte |
| *Silent Colony 6s* (`M314`/torche/conduits), Véhicules 1:1, `0-G` & City Builder + reprises | `silent-colony-6`, `vehicle-ops`, `zero-g-alcor`, `colony-builder` + `4` `resume=1` (`8`) | Torche `SpotLight`, blips *M314* 3D, conduits plafond Traqueur, `working-joe-frame` GLB, véhicules 1:1 `complete`, `0-G` acide, City Builder `3 bât.` |
| **`8` Sites hommage physiques** + `8` reprises | `homage-hadley`, `homage-sevastopol`, `homage-fiorina`, `homage-lv223`, `homage-planet4`, `homage-auriga`, `homage-renaissance`, `homage-lethe` + `8` `resume=1` (`16`) | Tous `mainCampaignAllowed=false`, PBR normal/dégâts actifs, toutes reprises exactes |
| **`3` Archives Historiques 3D** + `3` reprises | `archive-nostromo` (`2122`), `archive-sulaco` (`2179`), `archive-otago` (`2198`) + `3` `resume=1` (`6`) | Verrous `CanonLockRule` vérifiés (`m41a_pulse_rifle`, `yautja_tech`, `auton_2381` refusés), `mainCampaignAllowed=false`, `avpAllowed=false`, `Terminé=OUI` + reprises exactes |
| Escarmouche 3D *AVP* Opt-In + reprise | `?mission=avp-skirmish` + `resume=1` (`2`) | **`OFF (DÉFAUT)`**, blocage `pure_alien_campaign_protected`, consentement opt-in, vision thermique `ON`, rupture camouflage `ROMPU`, honneur *Yautja*, reprise exacte + **`atf_sentinel_v1` = `"untouched"`** |

---

## 3. Suites Node, Audit H01, Build public & Gate release
- **Suite SPEE complète (`node --test scripts/verify-spee-*.mjs`)** : **`199/199` PASS**, `0` fail (`2 195 ms`, `54` scripts de test).
- **Audit H01 (`node scripts/audit-spee-h01-alien-base-v180.mjs`)** : `ok: true`, `frozenRegistryTotal: 720`, `totalAVerifierMarkers: 134` (`32` docs), `alienBaseMounted: false` (`gh api repos/darknigthmare/alien_base` -> `HTTP 403 Resource not accessible by integration`, non contourné), `verified1To1Count: 0`.
- **Build public 2D (`npm run build`) + `npm run check:built` + `npm run check`** :
  - `npm run build` : **PASS** (`ALIENS: TANTALUS FRONTIER 143.0.0`, `3 990` entrées catalogue, `buildId`: `143.0.0+dc0bf56d7c1a`, `4 111` fichiers empreintés, `save schema 52`, `dist/` nettoyé après contrôle).
  - `npm run check:built` : **PASS** (`ok: true`, `files: 4111`, `shell: 1416`, `manifestSha256: c60622f29d2c2975e9eb7330b8c8ef4d1618a065914886dba9ed6bcd71264e44`, **`ZERO_SPEE_LEAK_IN_BUILT_DIST`** : aucun dossier `dist/docs/spee`, `dist/src/spee` ni `dist/tools/spee-preview`).
  - `npm run check` : **PASS** (`ok: true`, `version: 143.0.0`, `files: 14296`, `assets: 2607`, **`privateDocuments: 0`**).
- **Audit documentaire `docs/spee/`** : **`221` fichiers** (`218` `.md` + `3` `.json` gelés intacts `0` diff), **`0` lien cassé**, **`396/396` IDs addenda uniques** sur `33` annexes (`0` doublon), **`55` modules ESM** sous `src/spee/`, **`54` suites** `scripts/verify-spee-*.mjs`.

