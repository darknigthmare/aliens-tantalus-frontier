# V152 — Consolidation lore, matrice de complétude V01–V169 et lacunes restantes — USCM : THE PERPETUAL CONQUEST

Statut : index de consolidation documentaire (`UNASSESSED`) établi sur la branche `docs/spee-uscm-foundation` à partir du commit `2726991368825d771778f75db465d7a4c99fdfbf`. Ne modifie ni ne remplace les registres gelés [V99](SPEE_USCM_V99_REGISTRE.json) (461 entrées), [V115](SPEE_USCM_V115_ADDENDA.json) (163 entrées) et [V135](SPEE_USCM_V135_ADDENDA.json) (96 entrées, soit **720 IDs gelés**). Aucun merge ni déploiement.

**Règle territoriale propriétaire (2026-12-25) :** les lieux connus de la franchise (*LV-426 / Hadley's Hope*, *Sevastopol*, *Fiorina 161*, *LV-223*, *Planet 4*, *Jackson's Star / Renaissance*, *USM Auriga*, *LV-895*, *Lethe*) sont des **sites hommage / Archives historiques** (`homage_archive_only`). La trame principale (fil rouge) se déploie sur des **mondes frontaliers originaux** (*Marche d'Ophir* `OR-11` à `OR-41`, [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md)) conçus au plus proche du 1:1.

## 1. Points comblés dans cette vague complète (`V122` + `V146–V169`)
| Lot | Annexe | Couverture |
|---|---|---|
| Survie & médical | [V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md) (`MED122-01..12`) | Cryogénie, infirmeries/MedPods, 6 zones, EVA, quarantaine, stress |
| Chronologie | [V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md) (`CHR146-01..12`) | 12 continuités isolées, verrous d'époque `CanonLockRule` |
| Géopolitique | [V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md) (`GEO147-01..12`) | UA/USCM/USM/3WE/UPP, corporations, ICC/ECA/CMB, directives, espèces != factions |
| Atlas stellaire | [V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md) (`ATL148-01..12`) | Macro-régions, sites hommage marqués, séparation *Lethe*/*Cocyte* |
| Biologie & Pathogène | [V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md) (`BIO149-01..12`) | `XX121` vs `A0-3959X.91-15`, sang acide, résine, rareté galactique |
| Vaisseaux & Tech | [V150](SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md) (`TEC150-01..12`) | 6 grammaires *Cassette Futurism*, paradoxe *Prometheus*, FTL, 0-G, IA |
| Narration & Pont 2D | [V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md) (`NAR151-01..12`) | 3 piliers tonaux, 9 règles *Alien*, pont strict *Tantalus 2D* + 18 DLC, lexique FR/EN |
| Doctrine USCM | [V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md) (`MIL153-01..12`) | *Fireteam*/*Squad*/*Combat Drop*, arsenal par ère, dilemme réacteur, véhicules imbriqués |
| Synthétiques & IA | [V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md) (`SYN154-01..12`) | *David* à *Autons*, *Working Joes*, fluide blanc, non-hôtes xéno, `DirectiveStack` |
| Ingénieurs | [V155](SPEE_USCM_V155_INGENIEURS_ARCHEOLOGIE_MYSTERE.md) (`ENG155-01..12`) | *Space Jockey* / *LV-223* / *Planet 4* / *LV-895*, mystère préservé, archéologie |
| Société coloniale | [V156](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md) (`SOC156-01..12`) | 5 typologies sociales, contrats/parts ouvrières, griefs, économie duale |
| Horreur & IA | [V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md) (`HOR157-01..12`) | Directeur de tension + IA non omnisciente, *M314*, soudure, circuits, silence EVA |
| Archives, AVP & NMS | [V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md) (`ARC158-01..12`) | Archives isolées, *AVP* opt-in 3 camps, filtre parité *No Man's Sky* |
| Hommage LV-426 1:1 | [V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md) (`HAD159-01..12`) | 30 zones `HH103-01..30` + *Processeur atmosphérique* (site hommage + kit 5 m) |
| Plans vaisseaux 1:1 | [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) (`SHP160-01..12`) | *Sulaco*, *Nostromo* (+ *Narcissus*), *UD-4L*, *M577*, *P-5000* + Hub 4 ponts `VESTA-6` |
| Arsenal & EVA 1:1 | [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md) (`PRP161-01..12`) | Fiches 1:1 armes/détecteurs/M3-M10/EVA/props + outils `NEAR_1TO1` city builder |
| Bestiaire 1:1 | [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md) (`BST162-01..12`) | Anatomies/comportements 1:1 par œuvre (`Kalisk` confirmé hors *Alien* via `Yautja_Base`) + faune native |
| *Silent Colony* & tenues | [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md) (`SLC163-01..12`) | 6 secteurs `S1..S6` à boucles, 8 rôles 0 collision, fiches uniformes 1:1 |
| Déduplication & H01 | [V164](SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md) | 8 lots `H01-VER-01..08`, matrice déduplication, reçu correctif `colony-v56` |
| Hommages *Sevastopol*/*Romulus* | [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md) (`HOM165-01..12`) | *Sevastopol* (Seegson/Transit/APOLLO) & *Jackson's Star / Renaissance* (0-G acide) |
| Hommages *Fiorina*..*Auriga* | [V166](SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md) (`HOM166-01..12`) | *Fiorina 161* (sans arme), *LV-223* (silice), *Planet 4* (spores), *Auriga* (2381 inondé) |
| City Builder 65 structures | [V167](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md) (`BLD167-01..12`) | Fiches des `65` bâtiments (10 catégories, grille 5 m, 3 kits WY/Seegson/Indépendant) |
| Fil rouge, Quêtes & 21 Exp. | [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md) (`QST168-01..12`) | *Marche d'Ophir* (`OR-11..41`), 4 rôles narratifs × 6 mécaniques d'action, 12 chapitres, 21 expéditions |
| Reçu réel A01 / H01 | [V169](SPEE_USCM_V169_AUDIT_A01_H01_YAUTJA_ALIEN_BASE.md) | `Yautja_Base` (`ae297941`), snapshots `Alien_Base`, build Vite, QA Chromium, **147/147 tests SPEE** |

## 2. Comptage consolidé (sans altérer les snapshots gelés)
- **Snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md)** : `461` (V99) + `163` (V115) + `96` (V135) = **`720` IDs** (inchangés).
- **Nouveaux addenda documentaires (`22` annexes × `12`)** : **`264` entrées** (`UNASSESSED`, toutes rattachées aux parents `V99`/`V115`/`V135` — jamais `984` tâches indépendantes).
- **Total documentaire avant déduplication** : `720 + 264 = 984` identifiants (hors subdivisions `CB133` et `ART144`).

## 3. État technique vérifié le 2026-12-25
- **Tests SPEE (`node --test scripts/verify-spee-*.mjs`)** : **`147/147 pass`, `0 fail`** (dont prototype 6 secteurs *Silent Colony* `S1..S6` dans `collision.mjs`, `compartments.mjs` et `colony-session.mjs`).
- **Baseline 2D non-régression ([V138](SPEE_USCM_V138_NON_REGRESSION_2D.md))** : **`692/692 pass`, `0 fail`** (`test:alien-base` `49`, `test:audit` `134`, `test:player` `294`, `test:ship` `86`, `test:tantalus` `129`).
- **Build Vite `tools/spee-preview` + QA Playwright Chromium** : **PASS** (`orbit`, `deck`, `silent-colony`, checkpoint + reprise `resume=1`, `0` erreur console/page, sentinelle 2D intacte).
- **Admission release (`scripts/verify-public-release-v86.mjs`)** : toutes les `25` nouvelles annexes (`V122`, `V146–V169`) inscrites dans `SPEE_SOURCE_FILES_V150` en source-only, exclues du build public.
- **Limites ouvertes** : accès direct dépôt privé `darknigthmare/alien_base` hors scope du jeton VM, certification `VERIFIED_1TO1` = `0`, modèles 3D `.glb`/`.gltf` = `0`, raccord navigateur de la session 6 secteurs encore à faire.
