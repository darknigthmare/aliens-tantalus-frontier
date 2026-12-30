# V164 — Audit de levée des points « À VÉRIFIER », matrice de déduplication (936 IDs) et reçu tests 143/143 — USCM : THE PERPETUAL CONQUEST

Statut : document d'audit préparatoire A01/H01 (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Ne modifie aucun fichier JSON gelé (`V99`, `V115`, `V135`).

## 1. Reçu de diagnostic et correctif runtime (`141/142` -> `143/143`)
- **Anomalie observée sur `27269913`** : échec `scripts/verify-spee-colony-v56.mjs:9` (`colony maintenance passage admits prone posture only`) -> `Error: Invalid door checkpoint` dans [`createDeckSession`](../../src/spee/rendering/deck-session.mjs).
- **Cause racine vérifiée** : le commit `966d4368` a ajouté les champs autoritaires `doorPosition` et `doorTarget` au checkpoint de `deck.state` avec validation stricte `snapshot.open === (doorPosition === 1 && doorTarget === 1)`. La fixture du test `verify-spee-colony-v56.mjs:11` (antérieure) recopiait `...c.deck` (`doorPosition: 0, doorTarget: 0`) en ne surchargeant que `open: true`.
- **Correctif minimal appliqué** ([verify-spee-colony-v56.mjs](../../scripts/verify-spee-colony-v56.mjs)) :
  1. Fixture de porte ouverte alignée sur l'invariant autoritaire (`open: true, doorPosition: 1, doorTarget: 1`).
  2. Assertion ajoutée confirmant que le checkpoint incohérent (`open: true` sans `doorPosition/doorTarget`) est bien rejeté.
  3. Nouveau test ajouté (`colony terminals require proximity and powered source circuit`) couvrant les terminaux alimentés par proximité introduits au commit `27269913` (`arrival-power`, `maintenance-power`).
- **Résultat brut mesuré (`node --test scripts/verify-spee-*.mjs`)** : **`143` tests, `143` pass, `0` fail** (`duration_ms 1690.999928`). Aucun module `src/spee/` modifié pour contourner un invariant.

## 2. Reçu de contrôle anti-collision des noms originaux (*Silent Colony*)
Recherche plein texte (`rg -i`) effectuée sur `docs/`, `src/` et `specs/` le 2026-12-25 :
- Collisions détectées et évitées avant gel : `Kowalczyk` (déjà utilisé dans `src/side-campaign-queens-v188.js` et `src/asphodele-hub-v188.js`), `Vanguard` (utilisé dans `UPP Vanguard`), `Kestrel` (utilisé dans `docs/development/data/ALIEN_BASE_PR7_REGISTRY_V1.json`).
- **Noms retenus `[PROPOSÉ / ORIGINAL/SPEE]` à 0 collision dans tout le dépôt** : `Henrik Lindholm`, `Priya Deshmukh`, `Tomasz Zielinski`, `Hélène Marceau`, `Kwame Mensah`, `Esteban Morales`, `ALDEN-3`, `VESTA-6`, indicatif `Petrel-1`.

## 3. Cartographie des `100` occurrences `[À VÉRIFIER]` (plan de levée H01)
Mesure exacte sur les `18` annexes lore (`V122`, `V146–V151`, `V153–V163` — incluant la ligne de légende présente dans chaque fichier) : **`150` `[ATTESTÉ]`**, **`48` `[UE/RPG]`**, **`41` `[ORIGINAL/SPEE]`**, **`100` `[À VÉRIFIER]`**.

Regroupement en **8 lots de levée H01** (sans fuite de données privées depuis `Alien_Base`) :

| Lot H01 | Annexes concernées (occ.) | Cibles exactes à trancher | Sources primaires autorisées à consulter |
|---|---|---|---|
| **H01-VER-01 · Chronologie & dates** | V146 (13), V158 (1) | Années exactes *Covenant*, *Isolation*, *Romulus*, *Fireteam*, *Dark Descent*, *Alien: Earth*, *Resurrection* ; dates relatives romans | Éditions films, *Alien RPG Core/CMOM*, `Alien_Base` filtré |
| **H01-VER-02 · Géopolitique & directives** | V147 (18) | Frontières UA/3WE/UPP, *CMISRS*, lien *Hyperdyne*/WY, sociétés secondaires V76, mégacorporations *Alien: Earth*, textes exacts `938`/`939`/`941`/`966` et programmes *Cerberus*..*Chimera* | *Alien RPG*, *Alien: Isolation*, *Alien: Earth*, `Alien_Base` |
| **H01-VER-03 · Atlas & plans coloniaux** | V148 (7), V159 (5) | Coordonnées/distances *Hadley's Hope* – *Processeur* – *Derelict*, grille 5 m PDF Free League (`HH103-01..30`), plan *Sevastopol*, *Jackson's Star*/*Renaissance*, *LV-895*, *Lethe* | `AL_HADLEYS_HOPE_map_PRINT.pdf`, scripts 1985, *Alien RPG* |
| **H01-VER-04 · Cotes vaisseaux & véhicules** | V150 (5), V153 (8), V160 (5) | Longueurs/masses/capacités *Sulaco* (~385 m), *Nostromo*, *UD-4L*, *M577*, *P-5000*, *EEV Type 337*, *Otago*, blindés UE (*M22/M40/M570*) | *Colonial Marines Technical Manual*, *Alien RPG*, `Alien_Base` |
| **H01-VER-05 · Arsenal, EVA & désignations** | V122 (8), V161 (4) | Références commerciales MedPod/caissons cryo, variantes *M41A2*/*M56A2*/*UA 571-D*/*F44AA*, marquages UPP, couleurs combinaisons EVA *Nostromo* | `tantalus_arsenal_master_v1.csv`, films, *CMTM*, `Alien_Base` |
| **H01-VER-06 · Biologie, échelles & `BIO68-12`** | V149 (7), V162 (8) | Tailles exactes *Big Chap*, *Warrior*, *Queen*, *Ingénieur*, *Facehugger Royal*, nom *Praetomorph*, audit anti-fuite *Predator* sur `BIO68-12` (*Kalisk*, *Drukathi*, etc.), *Alien: Earth* | Films, *Alien: Earth* ([BIBLE V12](../development/alien-earth-v12/BIBLE.md)), `Alien_Base`, `Yautja_Base` |
| **H01-VER-07 · Synthétiques & Ingénieurs** | V154 (5), V155 (3) | Séries synthétiques mineures, hybrides *Alien: Earth*, statut exact habitants *Planet 4*, plans intérieurs *LV-223*/*LV-895* | *Prometheus*, *Covenant*, *Romulus*, *Alien: Earth*, *Fireteam* |
| **H01-VER-08 · Société, horreur & *Silent Colony*** | V156 (1), V157 (1), V163 (1) | Barèmes coloniaux, validation propriétaire des 8 noms originaux (`Lindholm`..`ALDEN-3`, `VESTA-6`, `Petrel-1`), cotes finales des 6 secteurs `S1..S6` | Décision propriétaire + audit `src/spee/` |

## 4. Matrice de déduplication des `936` identifiants documentaires
Les `936` identifiants cumulés (`461` V99 + `163` V115 + `96` V135 + `216` nouveaux addenda V122/V146–V163) forment une **hiérarchie de raffinement**, jamais `936` tâches indépendantes. Chaque nouvelle famille de 12 addenda précise directement des parents déjà inscrits dans `V99` / `V115` / `V135` :

| Nouvelle famille (12 IDs chacune) | Parents directs dans `V99` (461) | Addenda recouverts dans `V115` (163) / `V135` (96) | Action de déduplication A01 |
|---|---|---|---|
| `MED122-01..12` ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)) | `SUR`, `TEC72-03/04/08/09`, `EQ71-08/10`, `PRP73-08`, `CERT85` | `POP104-07`, `DEF108-05/06`, `EQ117-09` | Fusionner les exigences cryo/quarantaine/6 zones dans les tickets `SUR` + `E01` |
| `CHR146-01..12` ([V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md)) | `HIS-07`, `LORE-10/12`, `MED80-01..12`, `H01` | `EXP112-02`, `WAR114-01`, `USC116-01` | Verrous `ContinuityRef`/`EpochRef` centralisés dans `H01` (`catalog.mjs`) |
| `GEO147-01..12` ([V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md)) | `FAC`, `FAC76-01..12`, `G01` | `ADM107-01..09`, `WAR114-02` | Unifier sous `FAC76` + `ADM107` (ne pas dupliquer le modèle de relations) |
| `ATL148-01..12` ([V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md)) | `GAL`, `PLN`, `LOC74-01..12`, `C01` | `MCL110-01..04`, `EXP112-01..09` | Unifier sous `LOC74` + `EXP112` + règle anti-collision *Lethe*/*Cocyte* |
| `BIO149-01..12` ([V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md)) | `BIO`, `HIV`, `BIO68-01..12` | `XEN119-01..12` | Intégrer comme règles normatives des 12 lots `XEN119` / `BIO68` |
| `TEC150-01..12` ([V150](SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md)) | `SHP`, `SHP69-01..12`, `TEC72-01..11`, `D01`, `D02` | `FLT111-01..09`, `UI123-02/06` | Unifier dans les fiches classes `SHP69` et le hub `D01`/`D02` |
| `NAR151-01..12` ([V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md)) | `MIS`, `M01`, `A02`, `J02` | `V101`, `CAM113-01..12` | Charte éditoriale unique rattachée à `CAM113` et `A02` |
| `MIL153-01..12` ([V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md)) | `USCM`, `SQD`, `EQP`, `VEH`, `EQ71`, `VEH70` | `USC116-02..10`, `EQ117-02..10`, `VEH118-02..10` | Fiche doctrinale unique chapeautant `USC116`/`EQ117`/`VEH118` |
| `SYN154-01..12` ([V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md)) | `CHR75-09/10`, `TEC72-01/06`, `AI` | `POP104-09`, `SYN121-01..12` | Enrichissement normatif direct de `SYN121` (qui ne faisait que 10 lignes) |
| `ENG155-01..12` ([V155](SPEE_USCM_V155_INGENIEURS_ARCHEOLOGIE_MYSTERE.md)) | `SHP69-08`, `TEC72-10`, `LOC74-03`, `BIO68` | `ENG120-01..12` | Enrichissement normatif direct de `ENG120` (qui ne faisait que 12 lignes) |
| `SOC156-01..12` ([V156](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md)) | `COL`, `BLD`, `ECO`, `G02` | `CB102`, `POP104`, `IND105`, `ADM107`, `TRD109` | Calibrage socio-économique rattaché au city builder `G02`/`CB102` |
| `HOR157-01..12` ([V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)) | `AI`, `ANI`, `AVX`, `UI`, `AV77` | `DEF108`, `UI123`, `AV124` | Spécification unifiée du cycle furtivité / tension (`xeno-ai.mjs`, `compartments.mjs`) |
| `ARC158-01..12` ([V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md)) | `HIS-01..08`, `AVP-01..08`, `NMS-01..10`, `MIS` | `CAM113-11` | Table de décision unique pour Archives, AVP opt-in et parité NMS |
| `HAD159-01..12` ([V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md)) | `LOC74-01`, `HIS-05`, `TEC72-05`, `3D83` | `ARCH103-01..12`, `TER106-02` | Fiches concrètes des 30 zones `HH103-01..30` rattachées à `ARCH103` |
| `SHP160-01..12` ([V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md)) | `SHP69-01..09`, `VEH70-01/05/07`, `D01`, `D02` | `FLT111-02/03/05`, `VEH118-02/05/06/07` | Plans compartiments 1:1 + hub 4 ponts rattachés à `D01`/`D02`/`SHP69` |
| `PRP161-01..12` ([V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md)) | `EQ71-01..11`, `PRP73-01..12`, `2D82`, `3D83` | `EQ117-02..10` | Fiches produit 1:1 rattachées à `EQ71`/`PRP73`/`EQ117` |
| `BST162-01..12` ([V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md)) | `BIO68-01..12`, `AV77-01/02`, `3D83` | `XEN119-02..09` | Fiches anatomiques/comportementales rattachées à `BIO68`/`XEN119` |
| `SLC163-01..12` ([V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md)) | `E01`, `F01`, `F02`, `F03`, `J02`, `CHR75` | `CAM113-04..07`, `USC116-05..07` | Blueprint exécutable du vertical slice `F01–F03`/`J02` + uniformes 1:1 |

**Bilan de déduplication structurelle** : les `216` nouveaux addenda (`V122`, `V146–V151`, `V153–V163`) se résorbent intégralement comme **spécifications normatives des `269` tickets techniques `V66`/`V99` et `120` lots `LORE`**, sans ajouter de nouveaux nœuds racine au graphe d'exécution `A01 -> A02/H01/H02/F01 -> D01/E01/F02 -> D02/F03 -> J02`.

## 5. Ordre d'exécution recommandé après clôture documentaire
1. **Clore A01 (preuves manquantes)** : compiler `tools/spee-preview` (Vite), exécuter les tests navigateur Chromium (`orbit` + `deck` + `colony`), relever la baseline 2D ([V138](SPEE_USCM_V138_NON_REGRESSION_2D.md)) et valider le plan de rollback.
2. **Exécuter H01 (`H01-VER-01..08`)** : lever les `100` occurrences `[À VÉRIFIER]` depuis `Alien_Base` filtré et sources primaires autorisées, puis geler `catalog.mjs` avec `ContinuityRef`/`EpochRef`.
3. **Valider les 8 noms originaux & livrer le vertical slice *Silent Colony* (`F01`/`F02`/`F03`/`J02` + [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md))** : étendre `collision.mjs` aux 6 secteurs `S1..S6`, raccorder `colony-session.mjs` à `xeno-ai.mjs` ([V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)) et intégrer le lanceur indépendant (`A02` / [V139](SPEE_USCM_V139_CONTRATS_LANCEUR.md)) + sauvegarde IndexedDB isolée (`H02` / [V140](SPEE_USCM_V140_CONTRATS_SAUVEGARDES.md)).

## 6. Limites
- Les dépôts externes privés (`Alien_Base`, `Yautja_Base`, `yautja-la-longue-chasse`) et livres sous droits (*CMTM*, *Alien RPG*) n'ont pas été relus dans cette passe : les `8` lots `H01-VER-01..08` restent `UNASSESSED` jusqu'à leur dépouillement effectif.
- Aucun build Vite, test navigateur Chromium, merge ni déploiement n'a été exécuté ici.
