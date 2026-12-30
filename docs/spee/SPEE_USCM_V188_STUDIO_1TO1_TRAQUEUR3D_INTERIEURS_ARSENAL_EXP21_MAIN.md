# V188 — Studio Revue 1:1 (4 Angles), Traqueur 3D Conduits/Bruit/Feu, Intérieurs Baie D/UD-4L/M577, Arsenal 1:1 LED, 21 Expéditions 3D & Passerelle H01/`main` — USCM : THE PERPETUAL CONQUEST

Statut : **Addendum canonique + implémentation runtime exécutable** (`PRO188-01..12`, `12` entrées `UNASSESSED` rattachées aux parents gelés `V99`/`V115`/`V135` sans altérer le snapshot `720` IDs). Conserve strictement `verified1To1Count = 0` (`PENDING_HUMAN_REVIEW`) jusqu'à inspection humaine des planches contact et ne contourne jamais le `HTTP 403` du dépôt privé `darknigthmare/alien_base`.

---

## 1. Douze spécifications opérationnelles (`PRO188-01..12`)

| ID | Parent | Domaine | Contrat vérifié & fidélité *Alien* |
| --- | --- | --- | --- |
| `PRO188-01` | `V85` | Studio Revue 1:1 (`30` GLB × `4` angles) | [`createGlbReviewStudioView`](../../src/spee/rendering/special-views.mjs) + [`export-spee-1to1-contact-sheets-v188.mjs`](../../scripts/export-spee-1to1-contact-sheets-v188.mjs) : framing sphérique exact `front`/`side`/`top`/`iso34` (`120` vues), grille métrique adaptative, export SVG/JSON & hook Chromium `window.__SPEE_REVIEW_STUDIO__`, `verified1To1Count = 0`. |
| `PRO188-02` | `V85` | Planches contact PNG headless | Capture WebGL 4 angles headless dans le répertoire temporaire de QA (hors dépôt public) pour revue visuelle humaine contre *Alien* (1979), *Aliens* (1986), *Isolation* et *Romulus*. |
| `PRO188-03` | `V175` | Traqueur adaptatif 3D en conduits | [`tactical-ecology.mjs`](../../src/spee/core/tactical-ecology.mjs) + [`createTacticalEcologyView`](../../src/spee/rendering/special-views.mjs) : le Traqueur possède coordonnées 3D `stalkerPos`, surface `floor|vent` et grimpe physiquement dans le conduit plafond (`y = 3,2 m`) pour contourner *UA 571-C* et soudures. |
| `PRO188-04` | `V170` | Couplage bruit *M314* / soudeuse / *M240* | [`emitPlayerNoise`](../../src/spee/core/tactical-ecology.mjs) réagit aux bips *M314* (`0.45`), arcs de soudeuse (`0.85`), tirs (`0.95`), déclenche la spatialisation 3D `PannerNode` et incrémente `sectorLearning` (tourelles, feu *M240*, soudures) avec recul thermique en conduit. |
| `PRO188-05` | `V160` | Intérieurs multi-salles véhicules | [`VEHICLE_INTERIOR_ZONES`](../../src/spee/core/vehicle-ops.mjs) : `vesta6_bay_d` -> `eva_airlock` -> `ud4l_hold` -> `m577_interior` -> `planetary_surface`, sans coupure logique ni saut hors séquence. |
| `PRO188-06` | `V160` | Interlock sas Baie D & réarrimage | Dépressurisation obligatoire `101 -> 0 kPa` avant largage *UD-4L* (refus `bay_airlock_pressurized`), *M577* verrouillé en soute jusqu'au touchdown, puis réarrimage en Baie D `101 kPa` après livraison fret *P-5000*. |
| `PRO188-07` | `V161` | Arsenal 1:1 & compteur LED *M41A* | [`USCM_ARSENAL_1TO1`](../../src/spee/core/arsenal-1to1.mjs) : `5` armes canoniques (*M41A* `95/99` coups 1:1 anti-enrayage + LED `95..00` + lance-grenades `30 mm` U1, *M56 Smartgun* `500` coups `17,8 kg`, *M37A2* `12-gauge` `'--'`, *M240*, *M4A3*). |
| `PRO188-08` | `V170` | Encombrement, batteries & Armurerie Pont C | Plafond combat `34,0 kg` (`light`/`combat`/`overloaded`), fusées magnésium (`0 %` batterie), piles *M314*/torche, cartouches soudeuse auto-permutables et ravitaillement transactionnel Pont C / colonie. |
| `PRO188-09` | `V168` | Coureur 3D `E01`–`E21` (`18` exp. `E04`–`E21`) | [`EXPEDITION_3D_PROFILES_21`](../../src/spee/core/expeditions.mjs) + [`createExpeditionRunnerView`](../../src/spee/rendering/special-views.mjs) + route `?mission=expedition-runner` : chacune des `21` expéditions dispose d'une scène 3D GLB, d'une palette biome et de son checkpoint `resume=1`. |
| `PRO188-10` | `V175` | `6` Aléas planétaires & contre-mesures | [`EXPEDITION_HAZARDS`](../../src/spee/core/expeditions.mjs) : `clear`, `acid_rain`, `emp_storm`, `cryo_squall`, `zero_g_vacuum`, `abyssal_pressure` drainent l'EVA jusqu'à activation de la contre-mesure dédiée (`mitigateActiveHazard`). |
| `PRO188-11` | `V173` | Pipeline offline `H01` `Alien_Base` | [`auditAlienBaseSnapshotBundle`](../../scripts/audit-spee-h01-alien-base-v180.mjs) : ingestion prête d'un export autorisé `darknigthmare/alien_base` classé sur `H01-VER-01..08`, avec `autoApprovedCount = 0` et maintien strict du statut `HTTP 403` tant que le dépôt reste hors scope. |
| `PRO188-12` | `V187` | Diagnostic d'intégration `main` | [`audit-spee-main-readiness-v188.mjs`](../../scripts/audit-spee-main-readiness-v188.mjs) : prouve `unexpectedLegacyRuntime = []`, calcule les SHA-256 courants de `verify-public-release-v86.mjs` et `build-asset-filter.mjs`, et recense les `9` scripts historiques de gel SHA-256 à réconcilier lors d'une PR vers `main`. |

---

## 2. Séparation canonique & limites vérifiées
- **Original vs Hommage vs Archive vs AVP** : toutes les expéditions `E01`–`E21` ciblent uniquement les mondes originaux `OR-11..OR-41` (`homageSite: false`, `mainCampaignAllowed: true`) ; les `8` hommages physiques et `3` Archives d'époque restent isolés ; AVP reste `OFF` par défaut.
- **Aucune fuite dans le jeu 2D** : `src/spee/core/arsenal-1to1.mjs` et les nouveaux scripts `V188` restent source-only dans `SPEE_SOURCE_FILES_V150` et absents de `dist/`.
- **Points restant ouverts** : `[À VÉRIFIER]` synchronisation réelle contre le dépôt privé `darknigthmare/alien_base` (toujours `HTTP 403`) et validation visuelle humaine des planches contact `30` GLB (`VERIFIED_1TO1 = 0`).
