# V178 — Pipeline GLB 2.0 1:1 Cassette Futurism, Chaîne Véhicules USCM, Sites Hommage Physiques 3D, 0-G Acide & Escouade 3D — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Complète [V06](SPEE_USCM_V06_ENGINE_FLEET.md), [V83](SPEE_USCM_V83_PROMPTS_3D.md), [V129](SPEE_USCM_V129_PIPELINE_3D.md), [V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md), [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md), [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md), [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md), [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md) et [V176](SPEE_USCM_V176_COOPERATION_ESCOUADE_ORDRES_TACTIQUES.md) par cinq livrables exécutables en modules ES purs + vues WebGL 3D.

Légende : `[ATTESTÉ]` (films *Alien* / *Aliens* / *Alien: Isolation* / *Alien: Romulus*) · `[UE/RPG]` (*Colonial Marines Technical Manual* / *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord technique au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Pipeline binaire glTF 2.0 (`.glb`) 1:1 *Cassette Futurism* `[ORIGINAL/SPEE]`
Implémenté sans dépendance externe dans [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) et vérifié par [`scripts/verify-spee-glb-builder-v178.mjs`](../../scripts/verify-spee-glb-builder-v178.mjs). Chaque actif généré respecte la spécification glTF 2.0 binaire (`magic = 0x46546C67`, `version = 2`, alignement 4 octets `JSON` `0x20` + `BIN\0`), matériaux PBR `metallicRoughness`, cotes métriques `1:1` et budget triangles `<= V06_MAX_TRIS_PROP` (`2 500` triangles par prop).

| ID actif (`CANONICAL_ASSET_SPECS_V178`) | Désignation | Cotes SI (`L × H × P` m) | Statut fidélité | Référence lore |
|---|---|---|---|---|
| `hh-bulkhead-5m` | Cloison modulaire *Hadley's Hope* 5 m | `5.0 × 3.2 × 0.3` | `1TO1_DERIVED` | [V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md) `[ATTESTÉ]` |
| `uscm-airlock-door` | Porte sas hydraulique USCM | `2.0 × 3.0 × 0.25` | `1TO1_DERIVED` | [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) `[ATTESTÉ]` |
| `vesta6-crt-console` | Console CRT `VESTA-6` / *MU/TH/UR* | `1.1 × 1.35 × 0.75` | `1TO1_GRAMMAR` | [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md) `[ATTESTÉ]` |
| `m314-motion-tracker` | Détecteur de mouvements *M314* | `0.28 × 0.22 × 0.14` | `1TO1_DERIVED` | [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md) `[ATTESTÉ]` |
| `uscm-cargo-crate` | Caisse de fret USCM (*P-5000*) | `1.2 × 0.9 × 1.0` | `NEAR_1TO1` | [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) `[ORIGINAL/SPEE]` |

> **Gouvernance fidélité** : ces buffers `.glb` générés constituent un socle géométrique déterministe calibré au mètre (`blockout PBR valide`). Aucun actif ne porte le statut `VERIFIED_1TO1` tant que les références primaires et la revue visuelle humaine [V85](SPEE_USCM_V85_CERTIFICATION_AAA.md) ne sont pas complétées.

---

## 2. Chaîne véhicules USCM 1:1 jouable en 3D (`?mission=vehicle-ops`) `[ATTESTÉ]` / `[UE/RPG]`
Implémentée dans [`src/spee/core/vehicle-ops.mjs`](../../src/spee/core/vehicle-ops.mjs), rendue via [`createVehicleOpsView`](../../src/spee/rendering/special-views.mjs) et validée par [`scripts/verify-spee-vehicle-ops-v178.mjs`](../../scripts/verify-spee-vehicle-ops-v178.mjs) :
1. **`ud4l_drop` — *UD-4L Cheyenne* (`ud4l-petrel-1`)** : descente atmosphérique avec rétro-freinage contrôlé (`stepDrop`) jusqu'au poser `altitudeM === 0`, ouverture de rampe (`rampOpen = true`) et transition continue vers le véhicule blindé.
2. **`m577_drive` — *M577 APC* (`m577-apc-1`)** : conduite blindée au sol (`12` places, `60` u fret) avec protection intégrale de l'équipage sous pluie acide (`acidRainActive` n'érode pas `marineSuitIntegrity` à l'intérieur du blindé).
3. **`p5000_load` -> `complete` — *Caterpillar P-5000 Power Loader* (`p5000-loader-1`)** : saisie physique d'une caisse de fret (`uscm-reactor-cell`, `40` u), inertie alourdie sous charge (`0.75×`), vulnérabilité EVA en cabine ouverte sous pluie acide et livraison en baie.
4. **Persistance atomique (`checkpoint v1`)** : clé isolée `uscm.spee.vehicle-ops.checkpoint.v1`.

---

## 3. Sites hommage physiques 1:1 jouables en 3D (`?mission=homage-hadley`, `?mission=homage-sevastopol`) `[ATTESTÉ]`
Implémentés dans [`src/spee/core/homage-sites.mjs`](../../src/spee/core/homage-sites.mjs), rendus via [`createHomageSiteView`](../../src/spee/rendering/special-views.mjs) et validés par [`scripts/verify-spee-homage-sites-v178.mjs`](../../scripts/verify-spee-homage-sites-v178.mjs). Rappel de la **règle territoriale propriétaire** : chaque site porte **`physicalLocation: true`**, **`homageSite: true`** et **`mainCampaignAllowed: false`** (jamais planète principale du fil rouge *Marche d'Ophir* `OR-11..41`), accessible directement depuis la Table Stellaire du Hub `VESTA-6` :
- ***Hadley's Hope* (*Zeta² Reticuli* / *Calpamos* / *LV-426*, cellule `[39, 0, -1]`, ère `2179_ALIENS`)** : zones canoniques `HH103-01` (*Operations*), `HH103-02` (*Concourse*), `HH103-04` (*Medlab*), `HH103-05` (*Ceiling Crawlway*) et `HH103-20` (*Atmospheric Processor Link*). Souder la barricade `medlabDoor` bloque l'accès direct à `HH103-04` (obligeant le passage par le faux-plafond `HH103-05`) et déclenche des contacts Xénomorphes au-dessus du plafond (`overheadContactsActive = true`).
- ***Sevastopol Station — San Cristobal Medical* (*Zeta Reticuli / KG-348*, cellule `[39, 1, -1]`, ère `2137_ISOLATION`, `firearmsRestricted: true`)** : boîte **Seegson `Rewire`** à budget strict (`3` unités d'énergie réparties entre `lights`, `air_purification`, `cameras`, `doors`, `speakers`), distraction sonore du Traqueur via `speakers`, porte du bloc opératoire conditionnée à `doors = true` et neutralisation temporaire du *Working Joe* par mine EMP (`emp_stunned`).

---

## 4. Couloir `0-G` / `1-G` & nappes d'acide moléculaire flottantes (`?mission=zero-g-alcor`) `[ATTESTÉ]`
Inspiré de la séquence *0-G* d'*Alien: Romulus* ([V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md)) et transposé au chapitre 04 du fil rouge (*USCSS Alcor* `OR-14`, [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md)) dans [`src/spee/core/zero-g-acid.mjs`](../../src/spee/core/zero-g-acid.mjs), [`createZeroGView`](../../src/spee/rendering/special-views.mjs) et [`scripts/verify-spee-zero-g-acid-v178.mjs`](../../scripts/verify-spee-zero-g-acid-v178.mjs) :
- **Cycles gravitationnels automatiques (`12 s`) et manuels** : en `0-G`, déplacement 6DOF avec inertie et nappes de sang acide rebondissant en 3D (dégâts sur la combinaison EVA `suitIntegrity` au contact) ; en `1-G`, marche au sol et chute verticale des nappes d'acide qui corrodent la coque (`hullIntegrity`).
- **Tirs risqués (`spawnAcidCloud`)** : blesser un organisme en `0-G` génère des nappes flottantes persistantes qui barrent le couloir jusqu'au sas (`reachedAirlock`).

---

## 5. Équipiers IA commandables en 3D dans *Silent Colony 6 secteurs* `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
Intégration complète de la doctrine [V176](SPEE_USCM_V176_COOPERATION_ESCOUADE_ORDRES_TACTIQUES.md) dans [`src/spee/rendering/colony-session.mjs`](../../src/spee/rendering/colony-session.mjs) et [`src/spee/rendering/deck-view.mjs`](../../src/spee/rendering/deck-view.mjs) :
- Capsules 3D distinctes pour **Sgt. Henrik Lindholm** (`leader`), **Cpl. Tomasz Zielinski** (`recon`) et le synthétique **`ALDEN-3`** (`technician`/`synthetic`, `stress === 0`).
- Simulation continue du stress (`stepSquadStress`) à chaque tick selon tension, obscurité, brouillage EMP et zone sûre (`S1`/`S6`).
- Commandes tactiques en direct : **`cover_rear`** (`Zielinski` couvre l'arrière), **`weld_airlock`** (`ALDEN-3` se positionne au sas le plus proche, soude la porte et force le recalcul de route du Traqueur), **`deploy_turret`** et **`hold_lz`** (périmètre *S6* + callout radio d'extraction), sauvegardées dans le checkpoint `v2`.

---

## 6. Prompts addenda (`GLB178-01` à `GLB178-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) de 720 IDs) rattachables à `V06`, `3D83`, `PIP129`, `HAD159`, `SHP160`, `HOM165` et `SQD176`.

| ID | Objet | Preuve attendue |
|---|---|---|
| GLB178-01 | Constructeur déterministe binaire glTF 2.0 (`.glb`) aligné 4 octets (`JSON` + `BIN\0`) | Tests header, chunks et PBR dans `verify-spee-glb-builder-v178.mjs` |
| GLB178-02 | Calibration métrique 1:1 des 5 actifs *Cassette Futurism* sous budget `V06` (`<= 2 500` tris) | Tests bornes `min/max` et comptage triangles |
| GLB178-03 | Inspection et export des 5 actifs `.glb` depuis le Hub `VESTA-6` | QA Chromium bouton GLB 2.0 (`0` erreur) |
| GLB178-04 | Descente atmosphérique *UD-4L Cheyenne* (`stepDrop`) avec rétro-freinage contrôlé | Tests descente jusqu'à `altitudeM === 0` et `rampOpen` |
| GLB178-05 | Transition continue *UD-4L* -> *M577 APC* blindé (immunité pluie acide) | Tests conduite + protection EVA sous `acidRainActive` |
| GLB178-06 | Embarquement et manutention fret *P-5000 Power Loader* + checkpoint v1 | Tests chargement, inertie `0.75×`, livraison et reprise |
| GLB178-07 | Site hommage physique *Hadley's Hope* (*Zeta² Reticuli / LV-426*) : barricades & faux-plafond `HH103-05` | Tests métadonnées `mainCampaignAllowed: false` + passage conduit |
| GLB178-08 | Site hommage physique *Sevastopol San Cristobal* (*KG-348*) : `Rewire` 3 unités & mine EMP | Tests budget énergie, distraction `speakers` et `emp_stunned` |
| GLB178-09 | Couloir `0-G` / `1-G` *USCSS Alcor* (`OR-14`) : inertie 6DOF et bascule périodique | Tests dérive 6DOF, cycle `12 s` et checkpoint v1 |
| GLB178-10 | Nappes d'acide moléculaire flottantes (`0-G` dégâts EVA / `1-G` corrosion coque) | Tests `spawnAcidCloud`, impact combinaison et corrosion coque |
| GLB178-11 | Équipiers 3D (`Lindholm`, `Zielinski`, `ALDEN-3`) et ordres tactiques dans *Silent Colony 6s* | Tests `issueSquadOrder`, stress et checkpoint v2 |
| GLB178-12 | QA navigateur complète (`13+` parcours) et non-régression build public `dist/` | Reçu factuel `V179`, `0` fuite SPEE, `npm run check` PASS |

## 7. Limites
- Les 5 buffers `.glb` sont des géométries procédurales calibrées au mètre (socle PBR valide) : les textures détaillées, décalcomanies USCM/Weyland-Yutani et la certification visuelle `VERIFIED_1TO1` restent à produire après inspection des références primaires.
- Les sites hommage 3D utilisent une mise en scène architecturale dédiée de validation fonctionnelle et ne remplacent pas encore les décors complets de production haute géométrie.
