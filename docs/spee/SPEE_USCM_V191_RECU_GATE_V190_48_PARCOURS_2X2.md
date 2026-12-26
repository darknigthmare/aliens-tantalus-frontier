# V191 — Reçu de validation V190 : 10 Silhouettes Haute Fidélité + PBR 256×256, 6 Rigs glTF 2.0, Escouade 3D, Boucle Détresse 4 Phases, MU/TH/UR & Seegson Rewire, Planches 2×2 & QA 48 Parcours — USCM : THE PERPETUAL CONQUEST

Statut : reçu factuel de vérifications réellement exécutées le **2026-12-26** sur `docs/spee-uscm-foundation`. N'accorde aucune certification globale `VERIFIED_1TO1` (`0/30` actif certifié) et ne contourne aucune frontière d'accès au dépôt privé `darknigthmare/alien_base`.

---

## 1. Nouvelles capacités livrées & vérifiées (`V190`)
1. **`10` silhouettes iconiques multi-pièces (`120–192` tris, `0 m` d'erreur métrique) + PBR *Cassette Futurism* `256×256`** : [`glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) (`ICONIC_HIGH_DETAIL_IDS_V190`) + [`cassette-textures.mjs`](../../src/spee/rendering/cassette-textures.mjs) + [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs).
2. **`6` squelettes articulés multi-joints glTF 2.0 (`rigged: true`) & animation par joint** : [`ARTICULATED_SKELETON_SPECS_V190`](../../src/spee/core/glb-builder.mjs) (`p5000-power-loader`, `queen-xx121`, `uscm-airlock-door`, `sevastopol-airlock`, `ua571c-sentry-gun`, `working-joe-frame`) décodés en groupes Three.js imbriqués (`inst.joints`).
3. **Coopération Escouade 3D USCM temps réel (`4` Marines + `ALDEN-3`)** : [`squad-3d-runtime.mjs`](../../src/spee/core/squad-3d-runtime.mjs) câblé dans [`createTacticalEcologyView`](../../src/spee/rendering/special-views.mjs) et `tactical-ecology` (`5` ordres tactiques, formations 3D, panique, ralliement *Lindholm*, `ALDEN-3` stress `0`).
4. **Boucle dynamique continue `4` phases (`Signal -> UD-4L -> Complexe -> Extraction -> Debrief`)** : [`distress-loop.mjs`](../../src/spee/core/distress-loop.mjs) + [`createDistressLoopView`](../../src/spee/rendering/special-views.mjs) + route `?mission=distress-loop&seed=2179` (`resume=1`) avec report continu LED *M41A*, blessures `V122` et Traqueur adaptatif.
5. **Terminal CRT diégétique *MU/TH/UR 6000*, Puzzle *Seegson Rewire* `4` circuits & Déduction `3` indices** : [`diegetic-terminal.mjs`](../../src/spee/core/diegetic-terminal.mjs) câblé dans `archive-nostromo` et `homage-sevastopol`.
6. **Compositeur planches contact `2×2` PNG (`1280×798`) & Registre humain `VERIFIED_1TO1` anti-autocertification** : [`review-ledger.mjs`](../../src/spee/core/review-ledger.mjs) + [`compose-spee-2x2-review-sheets-v190.mjs`](../../scripts/compose-spee-2x2-review-sheets-v190.mjs) (`verified1To1Count = 0`).

---

## 2. Reçu QA Playwright Chromium headless — `48/48` parcours PASS (`0` erreur) + `10` planches contact `2×2` PNG (`40` vues propres)
- **Build Vite `tools/spee-preview`** : `vite v7.2.2`, `65` modules transformés en `3.37 s` (`deck-CxzpMUD7.js` `321.41 kB` / `gzip 101.73 kB`, `diegetic-ui-ARDTn65I.js` `8.29 kB`, `launcher-8nXhlcIf.js` `5.26 kB`, `orbit-BfHytTTp.js` `5.08 kB`, `three.module-BV2SXTGg.js` `703.54 kB`).
- **Exécution Chromium headless SwiftShader WebGL (`1280×720`)** : **`48/48` parcours PASS**, `0` erreur console, `0` erreur page, `0` requête échouée.
  - `review-studio` (`?mode=review-studio`) : **`120/120` rendus WebGL** (`30` actifs GLB × `4` angles `front`/`side`/`top`/`iso34`, PBR `256×256`), **`6/6` squelettes articulés glTF 2.0** observés (`riggedAssetsSeen: 6`), **`40` captures PNG propres** (`<aside>` masqué via `clean=true`) pour les `10` silhouettes iconiques (`>= 120` tris), statut `VERIFIED_1TO1=0/30` préservé.
  - `distress-loop` + `resume=1` (`?mission=distress-loop&seed=2179`) : chaîne continue `signal_received -> orbital_drop -> complex_exploration -> pressure_extraction -> debrief_complete`, report exact `[M41A LED:83]`, `Bras G : 72%`, débrief `TERMINÉ` & reprise `resume=1` exacte.
  - `tactical-ecology` + `resume=1` : Escouade 3D (`5` membres, ordre `cover_rear`, pression + ralliement *Sgt. Lindholm*, `ALDEN-3 stress=0`), Traqueur conduits plafond (`Surface Traqueur=vent`), arsenal 1:1 LED (`95 -> 91 -> 95`), tempête EMP & reprise exacte (`Escouade 5 (cover_rear)`).
  - `archive-nostromo` + `homage-sevastopol` + `resume=1` : terminal CRT *MU/TH/UR 6000* (`QUERY SPECIAL ORDER 937`, `DUMP BIO TELEMETRY`, `OVERRIDE QUARANTINE` déverrouillé après `3/3` indices physiques -> `CRT Indices 3/3` / `CRT Override=OUVERT`), puzzle *Seegson Rewire* `V190` (`lights` OFF -> `air_purification` ON dans le budget `2/4`) & reprises exactes.
  - Autres `41` routes existantes (lanceur 6 onglets CRT, orbite, entraînement, Hub `VESTA-6`, campagne Ophir `12/12`, expéditions `E01`–`E21`, guerre frontière, Silent Colony 6s, véhicules Baie D->*UD-4L*->*M577*->*P-5000*, 0-G Alcor, City Builder + population RTS/FPS, autres `7` hommages physiques, `2` Archives, `avp-skirmish` OFF défaut + toutes reprises `resume=1`) : **100 % PASS**.
- **Composition `2×2` PNG (`compose-spee-2x2-review-sheets-v190.mjs`)** : **`ok: true`**, `composedCount: 10` planches `1280×798` (`98 656` à `216 279` octets, contrôle visuel direct `ud4l-cheyenne-hull-2x2.png`, `queen-xx121-2x2.png`, `p5000-power-loader-2x2.png` hors dépôt) + `human-1to1-approval-ledger.json` (`verified1To1Count: 0`, empreintes SHA-256 `64` hex).
- **Sentinelle isolation 2D** : `localStorage.getItem('atf_sentinel_v1') === "untouched"` ; nettoyage post-QA confirmé (`tools/spee-preview/{node_modules,dist,package-lock.json}` supprimés, `PREVIEW_CLEAN_OK`).

---

## 3. Suites Node (`verify-spee-*`), Planche Métrique 1:1, Passerelle `main`, Build & Gate release
- **Suite SPEE (`node --test scripts/verify-spee-*.mjs`)** : **`220/220` PASS**, `0` fail, `0` skipped (`3 536.1 ms`, `69` suites couvrant `64` modules ESM `src/spee/`).
- **Planche métrique 1:1 (`generate-spee-1to1-review-sheet-v186.mjs`)** : **`ok: true`**, `totalAssets: 30`, `animatedAssetCount: 6`, `maxMetricErrorM: 0`, `verified1To1Count: 0`.
- **Diagnostic intégration `main` (`audit-spee-main-readiness-v188.mjs`)** : **`ok: true`**, `diffBaseUsed: "main"`, `totalChangedFiles: 365`, `speeIsolatedCount: 362`, `legacyReleasePlumbing: 3` (`scripts/build-asset-filter.mjs`, `scripts/public-release-admissions-v123.mjs`, `scripts/verify-public-release-v86.mjs`), **`unexpectedLegacyRuntime: []`** (`0` fichier runtime 2D modifié), `historicalHashPinTestCount: 9`, `h01Summary: { frozenRegistryTotal: 720, totalAVerifierMarkers: 138, alienBaseMounted: false, verified1To1Count: 0 }`.
- **Audit documentaire `docs/spee/`** : `227` fichiers, `0` lien relatif cassé, `0` diff sur registres gelés (`V99`/`V115`/`V135` depuis `27269913`).
- **Build public 2D (`npm run build`) + `npm run check:built` + `npm run check`** : `npm run build` OK (`143.0.0+dc3f5f1ea4ca`, `4 111` fichiers fingerprinted, `3 990` entrées catalogue, schema `52`) ; `npm run check:built` OK (`files: 4111`, `shell: 1416`, `ZERO_SPEE_LEAK_IN_BUILT_DIST`, `dist/` nettoyé) ; `npm run check` OK (`files: 14330`, `assets: 2607`, `privateDocuments: 0`).
