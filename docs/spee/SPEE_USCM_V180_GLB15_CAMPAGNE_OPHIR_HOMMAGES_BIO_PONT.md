# V180 — Rendu GLB 2.0 réel (15 actifs 1:1), Fil rouge Marche d'Ophir Ch. 01–03, 6 Sites Hommage Physiques, Écologie XX121/Pathogène, Pont 2D/3D & Harnais H01 — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Approfondit [V139](SPEE_USCM_V139_CONTRATS_LANCEUR.md), [V140](SPEE_USCM_V140_CONTRATS_SAUVEGARDES.md), [V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md), [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md), [V166](SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md), [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md), [V173](SPEE_USCM_V173_CLOTURE_PARTIELLE_H01_ALIEN_BASE.md) et [V178](SPEE_USCM_V178_PIPELINE_GLB_VEHICULES_ZEROG_HOMMAGES.md) par six livrables exécutables et testés.

Légende : `[ATTESTÉ]` (films *Alien* / *Aliens* / *Alien³* / *Alien: Resurrection* / *Prometheus* / *Alien: Covenant* / *Alien: Isolation* / *Alien: Romulus*) · `[UE/RPG]` (*CMTM* / *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord technique au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Catalogue 15 actifs binaires GLB 2.0 & décodeur Three.js synchrone `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) étend les `5` actifs `V178` à **`15` actifs canoniques métriques (`CANONICAL_ASSET_SPECS_V180`)**, tous conformes glTF 2.0 binaire sous budget `V06` (`<= 2 500` triangles) :
  - `V178` (`5`) : `hh-bulkhead-5m`, `uscm-airlock-door`, `vesta6-crt-console`, `m314-motion-tracker`, `uscm-cargo-crate`.
  - `V180` (`+10`) : `m41a-pulse-rifle` (`0.695×0.24×0.08 m`), `ua571c-sentry-gun` (`0.85×1.35×0.90 m`), `m240-incinerator` (`0.76×0.28×0.14 m`), `uscm-cryotube` (`2.30×1.15×0.95 m`), `medpod-720i` (`2.45×1.45×1.25 m`), `ovomorph-egg` (`0.55×0.92×0.55 m`), `ud4l-cheyenne-hull` (`12.59×6.05×25.18 m`), `m577-apc-hull` (`3.80×2.86×8.58 m`), `p5000-power-loader` (`1.60×2.85×1.55 m`), `seegson-rewire-panel` (`0.68×0.84×0.22 m`).
- [`src/spee/rendering/glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs) décode directement les chunks binaires `JSON` + `BIN\0` en `T.BufferGeometry` + `T.MeshStandardMaterial` PBR, instanciés réellement dans [`deck-view.mjs`](../../src/spee/rendering/deck-view.mjs) (`6` GLB dans Hub `VESTA-6`, `8` GLB dans *Silent Colony 6s*) et [`special-views.mjs`](../../src/spee/rendering/special-views.mjs) (`4` GLB dans `vehicle-ops`, props GLB dans les `6` sites hommage, sas 0-G et navette *Ophir*).

---

## 2. Fil rouge *Marche d'Ophir* — Chapitres 01–03 jouables (`OR-11` -> `OR-14`) `[ORIGINAL/SPEE]`
Implémenté dans [`src/spee/core/campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs), rendu par [`createCampaignOphirView`](../../src/spee/rendering/special-views.mjs) (`?mission=campaign-ophir`) et validé par [`scripts/verify-spee-campaign-ophir-v180.mjs`](../../scripts/verify-spee-campaign-ophir-v180.mjs) :
- **Mondes originaux uniquement** (`OR-11`, `OR-12`, `OR-14`, `homageSite: false`), pilotés par le registre `QuestRecord` de [`quests.mjs`](../../src/spee/core/quests.mjs) :
  1. **Ch. 01 (`OR-11` / Hub `VESTA-6`)** : briefing **Maj. Nadia Koury** -> armurerie Pont C -> saut FTL / hypersommeil.
  2. **Ch. 02 (`OR-12` / *Silent Colony*)** : journal `S2` -> reconnaissance `S5` -> choix tactique (`rescue_survivors` vs `secure_wy_data`, répercussion directe sur réputations USCM / colons / Weyland-Yutani) -> extraction.
  3. **Ch. 03 (`OR-14` / Épave *USCSS Alcor*)** : abordage `0-G` -> énigme d'alimentation sas (`diegetic_puzzle`) -> boîte noire -> retour `VESTA-6` (`uscm.spee.campaign-ophir.checkpoint.v1`).

---

## 3. Couverture complète des `6` sites hommage physiques 3D à leur vraie place galactique `[ATTESTÉ]`
Extension de [`src/spee/core/homage-sites.mjs`](../../src/spee/core/homage-sites.mjs) et [`createHomageSiteView`](../../src/spee/rendering/special-views.mjs) (règle propriétaire : `physicalLocation: true`, `homageSite: true`, `mainCampaignAllowed: false` partout) :
- Déjà jouables (`V178`) : *Hadley's Hope* (*Zeta² Reticuli / LV-426*) & *Sevastopol — San Cristobal* (*KG-348*).
- Ajoutés (`V180`) :
  - ***Fiorina « Fury » 161*** (*Secteur Neroid* `[52, -4, 8]`, `2179_ALIEN3`, `firearmsRestricted: true`) : piège fonderie sans arme à feu (appât *Runner* -> fermeture sas -> coulée plomb en fusion -> gicleurs choc thermique).
  - ***LV-223*** (*Zeta² Reticuli* `[39, 0, -1]`, `2093_PROMETHEUS`, lignée `A0-3959X.91-15`) : tempête de silice / blackout radio, perturbation salle des ampoules, planétarium Ingénieur.
  - ***Planet 4*** (*Secteur Origae* `[112, -9, 14]`, `2104_COVENANT`, lignée `A0-3959X.91-15`) : étanchéité casque contre spores néomorphes, réparation relais sous tempête ionique.
  - ***USM Auriga*** (*Orbite Sol* `[0, 0, 120]`, `2381_RESURRECTION`, `archiveOnlyOutsideEra: true`) : brèche cuves `1–8`, nage cuisine noyée sous jauge O₂, baie d'évacuation du *Betty*.

---

## 4. Cycle biologique `XX121` & isolation stricte du Pathogène `A0-3959X.91-15` `[ATTESTÉ]` / `[UE/RPG]`
Implémenté dans [`src/spee/core/bio-lifecycle.mjs`](../../src/spee/core/bio-lifecycle.mjs) (pont [`hive.mjs`](../../src/spee/core/hive.mjs) <-> [`xeno-ai.mjs`](../../src/spee/core/xeno-ai.mjs)) et testé dans [`scripts/verify-spee-bio-lifecycle-v180.mjs`](../../scripts/verify-spee-bio-lifecycle-v180.mjs) :
- Taxonomie `XX121` (`8` stades/castes : `egg`, `facehugger`, `chestburster`, `drone`, `warrior`, `runner`, `praetorian`, `queen`) avec sensibilité au feu et rayon d'acide différenciés par caste, couplée à la propagation de résine et aux hôtes (`human` -> `drone`/`warrior`/`praetorian`/`queen`, `quadruped` -> `runner`, `synthetic` rejeté).
- Invariant `assertDistinctLineages()` interdisant toute fusion avec la lignée `A0-3959X.91-15` (`neomorph_spore`, `trilobite`, `deacon`).

---

## 5. Pont transactionnel double-jeu *Tantalus Frontier* 2D <-> *USCM* 3D `[ORIGINAL/SPEE]`
Implémenté dans [`src/spee/core/bridge-2d-3d.mjs`](../../src/spee/core/bridge-2d-3d.mjs) et validé par [`scripts/verify-spee-bridge-2d-3d-v180.mjs`](../../scripts/verify-spee-bridge-2d-3d-v180.mjs) :
- Descripteur double jeu (`tantalus-2d` par défaut en `schema 52` vs `uscm-3d` sous préfixe strict `uscm.spee.*`).
- Inspection strictement en **lecture seule** (`inspectTantalus2dSnapshotReadOnly`) des sauvegardes 2D, garde `assertSpeeKeyNamespace()` bloquant toute écriture hors `uscm.spee.*`, et rollback atomique en cas d'erreur de quota (`commitCodexExchange`).

---

## 6. Harnais automatisé d'audit `H01` (`Alien_Base` / `Yautja_Base`) `[ORIGINAL/SPEE]`
[`scripts/audit-spee-h01-alien-base-v180.mjs`](../../scripts/audit-spee-h01-alien-base-v180.mjs) vérifie les `720` IDs gelés (`V99`/`V115`/`V135`), décompte les marqueurs `[À VÉRIFIER]` par document et évalue les `8` lots `H01-VER-01..08`. En l'absence du dépôt privé `darknigthmare/alien_base` (`HTTP 403` non contourné), il rend honnêtement `PARTIAL_LOCAL_SNAPSHOTS_ONLY` ; dès montage autorisé via `--alien-base-dir <chemin>`, il bascule automatiquement le rapport vers `READY_FOR_HUMAN_DIFF_REVIEW` pour la revue `VERIFIED_1TO1`.

---

## 7. Prompts addenda (`OPH180-01` à `OPH180-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) de 720 IDs) rattachables à `V06`, `3D83`, `SAV140`, `BST162`, `HOM166`, `QST168`, `VER173` et `GLB178`.

| ID | Objet | Preuve attendue |
|---|---|---|
| OPH180-01 | Catalogue `15` actifs canoniques GLB 2.0 1:1 (`CANONICAL_ASSET_SPECS_V180`) sous budget `V06` | Tests cotes SI & validité binaire dans `verify-spee-glb-loader-v180.mjs` |
| OPH180-02 | Décodeur binaire GLB 2.0 synchrone (`glb-loader.mjs`) + instanciation Three.js sans fuite GPU | Tests géométrie/matériaux PBR & `disposeGlbInstance` |
| OPH180-03 | Fil rouge *Marche d'Ophir* Ch. 01 (`OR-11` / `VESTA-6`) : briefing Koury & saut FTL | Tests déverrouillage séquentiel dans `verify-spee-campaign-ophir-v180.mjs` |
| OPH180-04 | Fil rouge Ch. 02 (`OR-12` / *Silent Colony*) : choix tactique `rescue_survivors` vs `secure_wy_data` | Tests delta factions & persistance checkpoint v1 |
| OPH180-05 | Fil rouge Ch. 03 (`OR-14` / *USCSS Alcor* 0-G) : énigme sas & boîte noire | Tests complétion arc Ch. 01–03 & réquisitions USCM |
| OPH180-06 | Site hommage physique 3D *Fiorina 161* (*Neroid*, zéro arme à feu, piège plomb/gicleurs) | Tests séquence fonderie + QA Chromium `homage-fiorina` |
| OPH180-07 | Site hommage physique 3D *LV-223* (*Zeta² Reticuli*, tempête silice & ampoules `A0-3959X.91-15`) | Tests blackout + isolation Pathogène + QA Chromium |
| OPH180-08 | Site hommage physique 3D *Planet 4* (*Origae*, casque vs spores & relais ionique) | Tests exposition spores & relais + QA Chromium |
| OPH180-09 | Site hommage physique 3D *USM Auriga* (verrou `2381`, cuves `1–8`, cuisine noyée & *Betty*) | Tests O₂ nage + archive verrouillée + QA Chromium |
| OPH180-10 | Cycle biologique complet `XX121` (`egg`->`queen`) isolé de `A0-3959X.91-15` (`bio-lifecycle.mjs`) | Tests `assertDistinctLineages`, résine & feu dans `verify-spee-bio-lifecycle-v180.mjs` |
| OPH180-11 | Pont transactionnel double-jeu 2D/3D (`bridge-2d-3d.mjs`) à protection lecture seule `schema 52` | Tests refus écriture 2D & rollback atomique |
| OPH180-12 | Harnais automatisé d'audit `H01` (`audit-spee-h01-alien-base-v180.mjs`) + QA `26` parcours | Reçu `V181`, `0` fuite `dist/`, `npm run check` PASS |

## 8. Limites
- Les `15` actifs GLB 2.0 restent des socles PBR métriques procéduraux (`0` `VERIFIED_1TO1`) sans UV/textures finales haute résolution ni revue visuelle humaine [V85](SPEE_USCM_V85_CERTIFICATION_AAA.md).
- Le dépôt privé `darknigthmare/alien_base` reste `HTTP 403` dans cette VM ; le harnais `H01` attend son montage autorisé pour fermer les `130+` marqueurs `[À VÉRIFIER]`.
