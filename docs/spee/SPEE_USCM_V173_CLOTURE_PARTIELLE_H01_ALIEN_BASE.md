# V173 — Clôture partielle des 8 lots H01 (`H01-VER-01..08`) sur snapshots autorisés `Alien_Base` & `Yautja_Base` — USCM : THE PERPETUAL CONQUEST

Statut : reçu d'audit factuel (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Dresse le bilan exact de vérification des **`8` lots `H01-VER-01..08`** ([V164](SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md)) contre l'ensemble des sources autorisées accessibles dans l'environnement :
- [`src/alien-base-snapshot-v1.js`](../../src/alien-base-snapshot-v1.js) (projection statique autorisée d'`Alien_Base`, commit amont `284e9da402b5be0da3f561459ea96224e9d59b6c` : `46` dossiers `ab:*`, `200` armes, `84` entités maîtres, `45` propositions de liens en revue).
- [`docs/development/data/ALIEN_BASE_PR7_REGISTRY_V1.json`](../development/data/ALIEN_BASE_PR7_REGISTRY_V1.json) (`88` fiches, `22` sources).
- `darknigthmare/Yautja_Base` (`main` @ `ae297941f0e024cc35bf3a0bd21f1b2886815920`, `33` liens publics vers `Alien_Base`, `docs/ALIEN_BASE_FEDERATION_POLICY.md`).

**Frontière respectée :** le dépôt privé `darknigthmare/alien_base` reste hors scope du jeton GitHub de la VM (`Resource not accessible by integration`) ; aucun contournement n'est effectué et aucune certification globale `VERIFIED_1TO1` n'est accordée.

---

## 1. Bilan détaillé des 8 lots `H01-VER-01..08`

| Lot H01 | Périmètre | Confirmé sur projections autorisées (`284e9da4` / `ae297941`) | Reste `[À VÉRIFIER]` (dépôt privé `Alien_Base` / références primaires requis) |
|---|---|---|---|
| **H01-VER-01** | **Chronologie & dates exactes** ([V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md)) | Séparation canon `canon-mainline` vs `canon-expanded-isolation` vs `canon-earth` (`character.wendy_earth`) vs `avp-opt-in` (`faction.predator_clans`, *Badlands*) confirmée ; verrous *Nostromo* / *Sevastopol* / *Renaissance* / *LV-426* / *Fiorina 161* / *Auriga* alignés | Dates mois/jour exactes de certains modules *Alien RPG* / comics UE et chronologie fine de *Tantalus Reach* 2D |
| **H01-VER-02** | **Factions, rangs & corporations** ([V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md)) | Maîtres confirmés : `faction.uscm`, `faction.weyland_yutani`, `faction.seegson`, `faction.weyland_corp` (pré-fusion), `faction.colonists`, `faction.predator_clans` ; isolation stricte `faction.atarax_tantalus` côté 2D ; distinction *Seegson* vs *WY* confirmée | Organigramme détaillé *UPP* / *3WE* / *UA* et codes de directives spéciales hors films (`937`, `966`, etc.) |
| **H01-VER-03** | **Lieux physiques hommage & plans 1:1** ([V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md), [V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md), [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md), [V166](SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md)) | Maîtres confirmés : `location.lv426`, `location.hadleys_hope`, `location.fiorina161`, `location.lv223`, `location.sevastopol`, `location.renaissance` ; placement physique par système solaire encodé dans `galaxy.mjs` | Cotes métriques exactes au centimètre des 30 zones *Hadley's Hope*, tours *Sevastopol* et modules *Remus*/*Romulus* |
| **H01-VER-04** | **Vaisseaux & véhicules 1:1** ([V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md)) | Maîtres confirmés : `ship.nostromo`, `ship.narcissus`, `ship.sulaco`, `ship.prometheus`, `ship.covenant`, `vehicle.m577`, `vehicle.ud4`, `equipment.power_loader` + IDs fédérés `vehicle.ud-4l-cheyenne-dropship`, `vehicle.p-5000-powered-work-loader`, `vehicle.combat-power-loader` | Longueurs, masses et hauteurs de pont exactes issues des *Technical Manuals* et plans maîtres complets d'`Alien_Base` |
| **H01-VER-05** | **Arsenal, *M314* & équipements EVA** ([V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md), [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md)) | Maîtres confirmés : `weapon.m41a`, `weapon.m56`, `weapon.m240`, `weapon.ua571`, `weapon.vp78`, `weapon.flamethrower_isolation`, `equipment.motion_tracker`, `equipment.cryo`, `equipment.m3_armor` + catalogue `weapon-001`..`weapon-025` (dont `f44aa-pulse-rifle`, `ak-4047-pulse-rifle`, `ua-571-c-sentry-gun`) | Statut des `129` propositions `proposed-*` (`research-only`) et portées/calibres précis entre versions cinéma et *RPG* |
| **H01-VER-06** | **Bestiaire, castes & pathogène** ([V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md), [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md), [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md)) | **`26` maîtres confirmés** (`species.xenomorph`, `species.engineer`, `species.neomorph`, `life.egg/facehugger/chestburster`, `caste.drone/warrior/queen/runner/predalien/praetorian/crusher/spitter/boiler/lurker` + variantes `_afe`, `creature.trilobite/deacon/newborn/protomorph_covenant/offspring_romulus`) + **exclusion définitive `Kalisk`** (*Predator: Badlands* via `Yautja_Base`) | Tailles métriques exactes par caste, variantes comics non présentes dans le snapshot public, et déduplication des `45` liens en revue |
| **H01-VER-07** | **Personnages, synthétiques & isolation 2D** ([V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md), [V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md), [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md)) | Maîtres confirmés : `character.working_joe`, `character.ash`, `character.bishop`, `character.david`, `character.walter`, `character.rook`, `character.ripley`, `character.hicks`, `character.hudson`, `character.vasquez`, `character.amanda_ripley`, `character.rain` ; frontière stricte vérifiée avec `character.mara_vega_tantalus`, `bishop9_tantalus`, `david8r_tantalus` | Fiches complètes des `95` personnages et `65` synthétiques candidats de [V75](SPEE_USCM_V75_PERSONNAGES_1TO1.md) dans le dépôt privé |
| **H01-VER-08** | **Déduplication finale & passage `VERIFIED_1TO1`** ([V85](SPEE_USCM_V85_CERTIFICATION_AAA.md), [V164](SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md)) | Règle d'identité stricte vérifiée (`identityLinkPolicy` : aucune fusion automatique par nom) ; `0` collision sur le cast original (`V163`), la *Marche d'Ophir* (`V168`) et les `65` bâtiments (`V174`) | Validation visuelle primaire + revue humaine + synchronisation complète `scripts/sync-alien-base-v1.mjs` dès rattachement du dépôt privé |

---

## 2. Procédure exacte de clôture finale (dès accès `darknigthmare/alien_base`)
1. Rattacher `darknigthmare/alien_base` aux ressources du projet (ou exécuter la synchronisation dans un environnement local possédant le jeton autorisé).
2. Exécuter `scripts/sync-alien-base-v1.mjs` et vérifier la non-régression avec `npm run test:alien-base`.
3. Résoudre chaque `[À VÉRIFIER]` restant dans `H01-VER-01..08` sans fusionner les `45` propositions `source-version-review-pending` sans validation humaine explicite.

---

## 3. Prompts addenda (`VER173-01` à `VER173-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `AB126`, `YAU127` et `V164`.

| ID | Objet | Preuve attendue |
|---|---|---|
| VER173-01 | Audit automatisé des `84` maîtres `ALIEN_BASE_MASTER_ENTITIES_V1` vs bible SPEE | Rapport de couverture 0 divergence |
| VER173-02 | Classification des `200` fiches d'armes (`71` catalogue vs `129` `proposed-*`) | Filtrage strict hors runtime des `proposed-*` |
| VER173-03 | Revue manuelle des `45` liens `ALIEN_BASE_MASTER_LINKS_V1` en attente | Décision explicite accepter/rejeter par ID |
| VER173-04 | Vérification croisée des `33` liens fédérés `Yautja_Base` (`ae297941`) | Zéro fuite *Predator*/*Badlands* en mode *Alien* pur |
| VER173-05 | Levée des `[À VÉRIFIER]` chronologiques (`H01-VER-01`) contre dépôt privé | Tableau dates sourcées par œuvre |
| VER173-06 | Levée des `[À VÉRIFIER]` géopolitiques et directives (`H01-VER-02`) | Distinction ferme film vs UE/RPG |
| VER173-07 | Levée des `[À VÉRIFIER]` métriques architecturales (`H01-VER-03`) | Cotes vérifiées *Hadley's Hope* / *Sevastopol* / *Renaissance* |
| VER173-08 | Levée des `[À VÉRIFIER]` plans vaisseaux & véhicules (`H01-VER-04`) | Dimensions vérifiées *Sulaco* / *Nostromo* / *UD-4L* / *M577* |
| VER173-09 | Levée des `[À VÉRIFIER]` balistiques & *M314* (`H01-VER-05`) | Fiches calibres/portées par époque |
| VER173-10 | Levée des `[À VÉRIFIER]` biométriques bestiaire (`H01-VER-06`) | Tailles/masses par caste et source |
| VER173-11 | Revue complète des `95` personnages et `65` synthétiques (`H01-VER-07`) | Zéro collision avec cast original `V163` |
| VER173-12 | Gate final de passage `UNASSESSED` -> `VERIFIED_1TO1` par actif individuel | Reçu signé + comparaison visuelle primaire |

## 4. Limites
- Tant que le dépôt privé `darknigthmare/alien_base` n'est pas monté dans l'environnement, la clôture d'H01 reste **partielle** : les identités maîtres publiques sont vérifiées, mais les `110+` détails fins `[À VÉRIFIER]` (dimensions au centimètre, textes UE privés, propositions en attente) restent ouverts par rigueur documentaire.
