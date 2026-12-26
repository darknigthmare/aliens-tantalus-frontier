# V186 — 7/7 Loyautés & 5 Factions, 12 Incidents Dynamiques, Survie Médicale V122, LOD/Anim GLB & WebAudio 3D, Population RTS/FPS, Journal CRT/Gamepad & Harnais 1:1 — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Complète [V85](SPEE_USCM_V85_CERTIFICATION_AAA.md), [V104](SPEE_USCM_V104_POPULATION.md), [V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md), [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md), [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md), [V156](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md), [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md), [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md) et [V184](SPEE_USCM_V184_OPHIR_CH12_EXP21_GLB30_ECOLOGIE_ARCHIVES_ECON.md).

Légende : `[ATTESTÉ]` (films/jeux *Alien*) · `[UE/RPG]` (*CMTM* / *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. `7/7` Loyautés équipage, `5` Arcs Factions & `12` Événements dynamiques hors-journal `[ORIGINAL/SPEE]`
- [`src/spee/core/campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs) : ajoute `CREW_LOYALTY_ARCS_ALL_7` (`Lindholm`, `Zielinski`, `ALDEN-3`, `Marceau` + **`Lt. Priya Deshmukh`**, **`Tech. Kwame Mensah`**, **`Admin. Esteban Morales`**) et `FACTION_ARCS_5` (`USCM/UA`, `Weyland-Yutani`, `Seegson`, `UPP/3WE`, `Colons/CMB`) dans `createOphirCompleteCampaignSession` (compatibilité totale checkpoint `v3`).
- [`src/spee/core/dynamic-incidents.mjs`](../../src/spee/core/dynamic-incidents.mjs) : implémente les **`12` archétypes `DynamicIncident`** de [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md) §2.4 hors journal classique (capsule *EEV*, panne relais, tempête silice *M577*, embuscade convoi, *Working Joe* en boucle, dépressurisation, prospecteur, cargo WY, faux positif *M314*, mémorial, panne Pont D, pétition ouvrière) avec non-répétition, expiration et choix immédiat `intervene | bypass | report`.

---

## 2. Moteur de survie médicale, cryogénie `6` zones & quarantaine (`V122`) `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/medical-survival.mjs`](../../src/spee/core/medical-survival.mjs) : `6` zones anatomiques (`head`, `torso`, `left_arm`, `right_arm`, `left_leg`, `right_leg`), `4` types de trauma (`blunt`, `laceration`, `acid_burn`, `fracture`), mal d'hypersommeil post-cryo, triage chirurgical *MedPod 720i*, cycle sas bio-quarantaine en 2 étapes (`exposed` -> `quarantined` -> `cleared` conditionnant l'accès aux ponts propres de *VESTA-6*) et vitaux EVA (`O₂`, `CO₂`, `BPM`).

---

## 3. Animations glTF 2.0, `3` paliers LOD métriques & WebAudio 3D `PannerNode` `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) + [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs) : paliers `LOD0` / `LOD1` / `LOD2` monotones (`tris(LOD0) >= tris(LOD1) >= tris(LOD2)`) sur les `30` actifs canoniques, animations glTF 2.0 réelles (`marine_walk`, `xeno_climb`, `airlock_hydraulic`, `turret_sweep`), bascule distance `createLodGlbGroup` (`0 m` / `18 m` / `45 m`) et pilote procédural `stepGlbProceduralAnimation`.
- [`src/spee/rendering/audio-synth.mjs`](../../src/spee/rendering/audio-synth.mjs) : spatialisation 3D WebAudio `PannerNode` (`HRTF` + `inverse`), bips *M314* directionnels (`playSpatialMotionPing`), grincements de conduits plafond (`playSpatialVentCreak`) et étouffement vide EVA (`setEvaVacuumMuffle`, `260 Hz`).

---

## 4. Population coloniale persistante RTS <-> FPS (`V104`/`V156`) `[ORIGINAL/SPEE]`
- [`src/spee/core/colony-population.mjs`](../../src/spee/core/colony-population.mjs) + [`colony-builder-view.mjs`](../../src/spee/rendering/colony-builder-view.mjs) : résidents nommés partagés RTS/FPS, familles protégées (`isChild: true, nonCombatant: true`), synthétiques de maintenance (`nonHost: true`), routines quotidiennes (`work_shift`, `mess_hall`, `infirmary`, `quarters_rest`) ancrées aux bâtiments `5 m` posés, et grèves/griefs reliés aux juridictions `frontier-war.mjs`.

---

## 5. Journal CRT unifié (`6` onglets), Manette (`Gamepad API`) & Accessibilité (`V123`/`V168`) `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/diegetic-ui.mjs`](../../src/spee/core/diegetic-ui.mjs) + [`launcher.html`](../../tools/spee-preview/launcher.html) + [`deck.html`](../../tools/spee-preview/deck.html) : `6` onglets CRT unifiés (`Fil rouge`, `Loyautés & Factions`, `21 Expéditions`, `8 Hommages`, `3 Archives`, `AVP Opt-In`), mapping déterministe `Gamepad API` avec deadzone (`mapGamepadSnapshot`), profils `AZERTY`/`QWERTY`/`Manette`, mode contraste élevé et barre de sous-titres audio diégétiques `aria-live="polite"`.

---

## 6. Harnais planches de comparaison 1:1 (`VERIFIED_1TO1`) & Non-régression globale `[ORIGINAL/SPEE]`
- [`scripts/generate-spee-1to1-review-sheet-v186.mjs`](../../scripts/generate-spee-1to1-review-sheet-v186.mjs) : génère un manifeste métrique `4` angles (`front`, `side`, `top`, `iso34`) pour les `30` actifs GLB 2.0 (`LOD0`–`LOD2`, erreurs métriques `<= 0,01 m`, statut explicite `PENDING_HUMAN_REVIEW`, `verified1To1Count: 0`).

---

## 7. Prompts addenda (`PRO186-01` à `PRO186-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) de 720 IDs) rattachables à `CER85`, `POP104`, `MED122`, `UI123`, `VFX124`, `QST168` et `FIN184`.

| ID | Objet | Preuve attendue |
|---|---|---|
| PRO186-01 | `7/7` arcs de loyauté compagnons (`Deshmukh`, `Mensah`, `Morales` inclus) | Tests `verify-spee-loyalty-factions-incidents-v186.mjs` (`7/7`) |
| PRO186-02 | `5/5` arcs de factions (*USCM/UA*, *WY*, *Seegson*, *UPP/3WE*, *Colons/CMB*) | Tests `verify-spee-loyalty-factions-incidents-v186.mjs` (`5/5`) |
| PRO186-03 | `12/12` événements dynamiques hors-journal (`DynamicIncident`, non-répétition, expiration) | Tests `12/12` + checkpoint `v1` |
| PRO186-04 | Survie médicale `V122` : `6` zones anatomiques, cryo-nausée, *MedPod 720i* & quarantaine | Tests `verify-spee-medical-survival-v186.mjs` + QA Hub `VESTA-6` |
| PRO186-05 | `3` paliers LOD métriques monotones (`LOD0`/`LOD1`/`LOD2`) sur `30` actifs GLB | Tests `verify-spee-lod-anim-audio3d-v186.mjs` (`30/30`) |
| PRO186-06 | Animations glTF 2.0 réelles (`marine_walk`, `xeno_climb`, `airlock_hydraulic`, `turret_sweep`) | Tests `hasAnimation === true` + `stepGlbProceduralAnimation` |
| PRO186-07 | Audio spatialisé WebAudio 3D `PannerNode` (*M314* directionnel, conduits, vide EVA) | Tests `spatialized === true` + `260 Hz` EVA |
| PRO186-08 | Population coloniale persistante RTS <-> FPS (enfants non-combattants, routines, grèves) | Tests `verify-spee-colony-population-v186.mjs` + QA City Builder |
| PRO186-09 | Journal CRT unifié `6` onglets, profils `AZERTY`/`QWERTY`/`Manette` & `Gamepad API` | Tests `verify-spee-diegetic-ui-v186.mjs` + QA Lanceur/Deck |
| PRO186-10 | Accessibilité : contraste élevé & sous-titres audio diégétiques `aria-live` | Tests + QA Chromium `#diegetic-subtitles` / `high-contrast` |
| PRO186-11 | Planches métriques 4 angles des `30` GLB (`PENDING_HUMAN_REVIEW`, `0` `VERIFIED_1TO1`) | Exécution `generate-spee-1to1-review-sheet-v186.mjs` (`maxMetricErrorM <= 0.01`) |
| PRO186-12 | Gate global `npm run test:all`, `43` parcours Chromium, `build`, `check:built`, `check` & push | Reçu `V187`, `ZERO_SPEE_LEAK_IN_BUILT_DIST`, `privateDocuments: 0` |

## 8. Limites
- Les planches 4 angles préparent la revue humaine 1:1 mais ne la remplacent pas (`verified1To1Count: 0`).
- `darknigthmare/alien_base` reste `HTTP 403` hors périmètre du jeton VM (non contourné).
