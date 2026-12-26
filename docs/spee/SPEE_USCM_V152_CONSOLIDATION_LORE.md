# V152 — Consolidation lore, matrice de complétude V01–V191 et lacunes restantes — USCM : THE PERPETUAL CONQUEST

Statut : index de consolidation documentaire (`UNASSESSED`) établi sur la branche `docs/spee-uscm-foundation` à partir du commit `2726991368825d771778f75db465d7a4c99fdfbf`. Ne modifie ni ne remplace les registres gelés [V99](SPEE_USCM_V99_REGISTRE.json) (461 entrées), [V115](SPEE_USCM_V115_ADDENDA.json) (163 entrées) et [V135](SPEE_USCM_V135_ADDENDA.json) (96 entrées, soit **720 IDs gelés**). Aucun merge ni déploiement.

**Règle territoriale propriétaire (2026-12-25) :** les lieux connus de la franchise (*LV-426 / Hadley's Hope*, *LV-223*, *Sevastopol*, *Fiorina 161*, *Planet 4*, *Jackson's Star / Renaissance*, *USM Auriga*, *LV-895*, *Lethe*) sont de **vrais lieux physiques placés sur leur planète/station respective à leur bonne position dans leur système solaire et dans l'univers** (`physical_homage_site`, visitables en voyage spatial selon l'ère ou en Archive d'époque), jamais les planètes principales du fil rouge qui se déploie sur la *Marche d'Ophir* (`OR-11` à `OR-41`, [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md)).

## 1. Points comblés dans cette vague complète (`V122` + `V146–V191`)
| Lot | Annexe | Couverture |
|---|---|---|
| Survie & médical | [V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md) (`MED122-01..12`) | Cryogénie, infirmeries/MedPods, 6 zones, EVA, quarantaine, stress |
| Chronologie | [V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md) (`CHR146-01..12`) | 12 continuités isolées, verrous d'époque `CanonLockRule` |
| Géopolitique | [V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md) (`GEO147-01..12`) | UA/USCM/USM/3WE/UPP, corporations, ICC/ECA/CMB, directives, espèces != factions |
| Atlas stellaire | [V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md) (`ATL148-01..12`) | Macro-régions, sites hommage physiques à leur place stellaire, *Lethe*/*Cocyte* |
| Biologie & Pathogène | [V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md) (`BIO149-01..12`) | `XX121` vs `A0-3959X.91-15`, sang acide, résine, rareté galactique |
| Vaisseaux & Tech | [V150](SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md) (`TEC150-01..12`) | 6 grammaires *Cassette Futurism*, paradoxe *Prometheus*, FTL, 0-G, IA |
| Narration & Pont 2D | [V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md) (`NAR151-01..12`) | 3 piliers tonaux, 9 règles *Alien*, pont strict *Tantalus 2D* + 18 DLC, lexique FR/EN |
| Doctrine USCM | [V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md) (`MIL153-01..12`) | *Fireteam*/*Squad*/*Combat Drop*, arsenal par ère, dilemme réacteur, véhicules imbriqués |
| Synthétiques & IA | [V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md) (`SYN154-01..12`) | *David* à *Autons*, *Working Joes*, fluide blanc, non-hôtes xéno, `DirectiveStack` |
| Ingénieurs | [V155](SPEE_USCM_V155_INGENIEURS_ARCHEOLOGIE_MYSTERE.md) (`ENG155-01..12`) | *Space Jockey* / *LV-223* / *Planet 4* / *LV-895*, mystère préservé, archéologie |
| Société coloniale | [V156](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md) (`SOC156-01..12`) | 5 typologies sociales, contrats/parts ouvrières, griefs, économie duale |
| Horreur & IA | [V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md) (`HOR157-01..12`) | Directeur de tension + IA non omnisciente, *M314*, soudure, circuits, silence EVA |
| Archives, AVP & NMS | [V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md) (`ARC158-01..12`) | Archives isolées, *AVP* opt-in 3 camps, filtre parité *No Man's Sky* |
| Hommage LV-426 1:1 | [V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md) (`HAD159-01..12`) | 30 zones `HH103-01..30` + *Processeur atmosphérique* (lune physique *Zeta² Reticuli* + kit 5 m) |
| Plans vaisseaux 1:1 | [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) (`SHP160-01..12`) | *Sulaco*, *Nostromo* (+ *Narcissus*), *UD-4L*, *M577*, *P-5000* + Hub 4 ponts `VESTA-6` |
| Arsenal & EVA 1:1 | [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md) (`PRP161-01..12`) | Fiches 1:1 armes/détecteurs/M3-M10/EVA/props + outils `NEAR_1TO1` city builder |
| Bestiaire 1:1 | [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md) (`BST162-01..12`) | Anatomies/comportements 1:1 par œuvre (`Kalisk` confirmé hors *Alien* via `Yautja_Base`) + faune native |
| *Silent Colony* & tenues | [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md) (`SLC163-01..12`) | 6 secteurs `S1..S6` à boucles, 8 rôles 0 collision, fiches uniformes 1:1 |
| Déduplication & H01 | [V164](SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md) | 8 lots `H01-VER-01..08`, matrice déduplication, reçu correctif `colony-v56` |
| Hommages *Sevastopol*/*Romulus* | [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md) (`HOM165-01..12`) | *Sevastopol* (*Zeta Reticuli*/*KG-348*) & *Jackson's Star / Renaissance* (*LV-410*, 0-G acide) |
| Hommages *Fiorina*..*Auriga* | [V166](SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md) (`HOM166-01..12`) | *Fiorina 161* (*Neroid*), *LV-223* (*Zeta² Reticuli*), *Planet 4*, *Auriga* (2381) |
| City Builder 65 structures | [V167](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md) (`BLD167-01..12`) | Fiches des `65` bâtiments (10 catégories, grille 5 m, 3 kits WY/Seegson/Indépendant) |
| Fil rouge, Quêtes & 21 Exp. | [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md) (`QST168-01..12`) | *Marche d'Ophir* (`OR-11..41`), 4 rôles narratifs × 6 mécaniques, 12 chapitres, 21 expéditions |
| Reçu réel A01 / H01 | [V169](SPEE_USCM_V169_AUDIT_A01_H01_YAUTJA_ALIEN_BASE.md) | `Yautja_Base` (`ae297941`), snapshots `Alien_Base`, build Vite, QA Chromium, baseline 2D |
| Audio, *M314* & Lumière | [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md) (`AUD170-01..12`) | *Motion Tracker* mouvement seul + faux positifs, torches, soudeuses, munitions strictes, CRT |
| Hub 4 ponts `VESTA-6` | [V171](SPEE_USCM_V171_HUB_4_PONTS_VESTA6.md) (`HUB171-01..12`) | Ponts A–D, ascenseur, sas EVA à interlock, circuits et prototype logique `hub-vesta6.mjs` |
| Moteur Quêtes & Détresse | [V172](SPEE_USCM_V172_MOTEUR_QUETES_MISSIONS_DYNAMIQUES.md) (`QEN172-01..12`) | `quests.mjs`, atlas hommage physique `galaxy.mjs`, boucle dynamique 4 phases |
| Audit partiel H01 | [V173](SPEE_USCM_V173_CLOTURE_PARTIELLE_H01_ALIEN_BASE.md) (`VER173-01..12`) | Bilan des 8 lots `H01-VER-01..08` contre `84` maîtres `Alien_Base` + `33` liens `Yautja_Base` |
| Noyau City Builder 5 m | [V174](SPEE_USCM_V174_NOYAU_CITYBUILDER_5M_65_STRUCTURES.md) (`CBK174-01..12`) | `citybuilder-catalog.mjs` : `65` profils, 3 kits, 5 flux, pont vers `compartments.mjs` |
| IA adaptative & Aléas | [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md) (`AIA175-01..12`) | Traqueur adaptatif (*Isolation*) vs Essaim intelligent, *Working Joes*, mercenaires, pluie acide, EMP |
| Coopération escouade | [V176](SPEE_USCM_V176_COOPERATION_ESCOUADE_ORDRES_TACTIQUES.md) (`SQD176-01..12`) | 5 ordres tactiques USCM, stress/panique, leader *Lindholm*, immunité `ALDEN-3`, callouts |
| Reçu gate complet 3D | [V177](SPEE_USCM_V177_RECU_GATE_COMPLET_PREVIEW_3D.md) | QA Chromium `8/8` parcours (`0` erreur), WebAudio synth, Hub `VESTA-6`, City Builder 3D, build public |
| Pipeline GLB, Véhicules & 0-G | [V178](SPEE_USCM_V178_PIPELINE_GLB_VEHICULES_ZEROG_HOMMAGES.md) (`GLB178-01..12`) | Constructeur binaire GLB 2.0 (5 actifs), *UD-4L*->*M577*->*P-5000*, *Hadley's Hope*/*Sevastopol* 3D, 0-G acide, escouade 3D |
| Reçu gate V178/16 parcours | [V179](SPEE_USCM_V179_RECU_GATE_GLB_VEHICULES_HOMMAGES.md) | QA Chromium `16/16` parcours (`0` erreur), `177/177` SPEE, `173/173` `test:operations`, build public & `check` |
| GLB15, Ophir Ch.01-03 & Pont | [V180](SPEE_USCM_V180_GLB15_CAMPAGNE_OPHIR_HOMMAGES_BIO_PONT.md) (`OPH180-01..12`) | `15` actifs GLB 2.0 + décodeur Three.js, fil rouge Ch. 01–03, `6` hommages 3D, bio `XX121`/Pathogène, pont 2D/3D, harnais `H01` |
| Reçu gate V180/26 parcours | [V181](SPEE_USCM_V181_RECU_GATE_V180_24_PARCOURS.md) | QA Chromium `26/26` parcours (`0` erreur), `188/188` SPEE, audit `H01`, build public & `check` |
| PBR UV, Ch.04–08, Guerre & AVP | [V182](SPEE_USCM_V182_TEXTURES_PBR_OPHIR_CH08_GUERRE_AVP_LANCEUR.md) (`WAR182-01..12`) | `6` profils PBR UV, Ch. 01–08 + `4` loyautés, `8` hommages 3D (*Renaissance*/*Lethe*), guerre multi-colonies, AVP opt-in, `launcher.html` |
| Reçu gate V182/33 parcours | [V183](SPEE_USCM_V183_RECU_GATE_V182_33_PARCOURS.md) | QA Chromium `33/33` parcours (`0` erreur), `194/194` SPEE, build public & `check` |
| Ch.09–12, 21 Exp., GLB30, Éco & Arch | [V184](SPEE_USCM_V184_OPHIR_CH12_EXP21_GLB30_ECOLOGIE_ARCHIVES_ECON.md) (`FIN184-01..12`) | `12/12` chapitres + `4` épilogues + `21` expéditions, `30` GLB PBR normal/dégâts, M314/conduits 3D, écologie/combat 3D, `3` Archives 3D, AVP 3D, économie V105–V109 & import 2D RO |
| Reçu gate V184/43 parcours | [V185](SPEE_USCM_V185_RECU_GATE_V184_43_PARCOURS.md) | QA Chromium `43/43` parcours (`0` erreur), `199/199` SPEE, audit H01, build public & `check` |
| 7 Loy., 5 Fact., 12 Inc., Méd., LOD, Pop, CRT | [V186](SPEE_USCM_V186_LOYAUTES7_FACTIONS_INCIDENTS_MEDICAL_LOD_AUDIO3D_POP_CRT.md) (`PRO186-01..12`) | `7/7` loyautés + `5/5` factions + `12` incidents hors-journal, médical 6 zones/MedPod/quarantaine `V122`, LOD0–2 & anim glTF, WebAudio 3D `PannerNode`, population RTS/FPS, CRT/Gamepad & planche 1:1 |
| Reçu gate V186 / `test:all` / 43 parcours | [V187](SPEE_USCM_V187_RECU_GATE_V186_TEST_ALL_QA.md) | `496/496` suites 2D ciblées, `207/207` SPEE, QA Chromium `43/43`, planche 1:1 (`30` GLB), build public, `check` & push |
| Studio 1:1, Traqueur 3D, Intérieurs, Arsenal, Exp. 21 & `main` | [V188](SPEE_USCM_V188_STUDIO_1TO1_TRAQUEUR3D_INTERIEURS_ARSENAL_EXP21_MAIN.md) (`PRO188-01..12`) | Studio 4 angles + planches contact (`120` vues), Traqueur 3D conduits/bruit/feu, intérieurs Baie D -> *UD-4L* -> *M577*, arsenal 1:1 LED (`95/99`), `21` expéditions 3D + `6` aléas, pipeline H01 & diagnostic `main` |
| Reçu gate V188 / Studio PNG / 46 parcours | [V189](SPEE_USCM_V189_RECU_GATE_V188_STUDIO_EXP21_MAIN.md) | QA Chromium `46/46` parcours + captures PNG 4 angles, `213/213` SPEE, diagnostic `main`, build public, `check` & push |
| 10 Silhouettes + PBR 256, 6 Rigs, Escouade 3D, Détresse 4P, MU/TH/UR & 2×2 | [V190](SPEE_USCM_V190_SILHOUETTES10_RIGS_ESCOUADE3D_DETRESSE4P_MUTHUR_2X2.md) (`PRO190-01..12`) | `10` silhouettes composées (`120–192` tris, `0 m`) + PBR `256×256`, `6` squelettes multi-joints glTF 2.0, Escouade 3D (`4` Marines + `ALDEN-3`), boucle détresse continue `4` phases, *MU/TH/UR 6000* + *Seegson Rewire* `4` circuits + `3` indices, planches `2×2` PNG & registre humain |
| Reçu gate V190 / Planches 2×2 / 48 parcours | [V191](SPEE_USCM_V191_RECU_GATE_V190_48_PARCOURS_2X2.md) | QA Chromium `48/48` parcours + `10` planches `2×2` PNG propres (`1280×798`), `220/220` SPEE, build public, `check` & push |

## 2. Comptage consolidé (sans altérer les snapshots gelés)
- **Snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md)** : `461` (V99) + `163` (V115) + `96` (V135) = **`720` IDs** (inchangés).
- **Nouveaux addenda documentaires (`36` annexes × `12`)** : **`432` entrées** (`UNASSESSED`, toutes rattachées aux parents `V99`/`V115`/`V135` — jamais `1 152` tâches indépendantes).
- **Total documentaire avant déduplication** : `720 + 432 = 1 152` identifiants (hors subdivisions `CB133` et `ART144`).

## 3. État technique vérifié le 2026-12-26
- **Prototypes runtime & tests SPEE (`node --test scripts/verify-spee-*.mjs`)** : **`220/220` PASS**, `0` fail (`69` suites couvrant `64` modules ESM `src/spee/`).
- **Build Vite `tools/spee-preview` + QA Playwright Chromium (`48/48` parcours + `10` planches contact `2×2` PNG propres)** : **PASS**, `0` erreur console / `0` erreur page, toutes reprises `resume=1` exactes, sentinelle 2D `atf_sentinel_v1` intacte.
- **Build public 2D (`npm run build` + `npm run check:built`) & `npm run check`** : **PASS**, zéro fuite SPEE dans `dist/` (`SPEE_SOURCE_FILES_V150` source-only).
- **Limites ouvertes** : accès direct dépôt privé `darknigthmare/alien_base` toujours `HTTP 403` hors scope du jeton VM (pipeline offline prêt), certification visuelle humaine `VERIFIED_1TO1` = `0/30` (planches `2×2` PNG + registre SHA-256 prêts pour signature humaine), réconciliation volontaire des `9` scripts historiques de gel SHA-256 à effectuer lors d'une PR vers `main`, maillages haute densité artistique pour les `20` actifs restants au-delà des `10` silhouettes composées + PBR `256×256` & `6` rigs glTF 2.0.


