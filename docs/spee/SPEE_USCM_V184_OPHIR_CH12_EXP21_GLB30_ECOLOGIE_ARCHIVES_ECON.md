# V184 — Marche d'Ophir Ch. 09–12 & 21 Expéditions, M314/IA Traqueur 3D, Écologie/Combat 3D, 30 Actifs GLB PBR Normal/Dégâts, Archives 3D & AVP 3D, Économie V105–V109 & Import 2D — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Complète [V105](SPEE_USCM_V105_INDUSTRIE.md), [V106](SPEE_USCM_V106_TERRAFORMAGE.md), [V107](SPEE_USCM_V107_ADMINISTRATION.md), [V109](SPEE_USCM_V109_COMMERCE.md), [V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md), [V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md), [V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md), [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md), [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md), [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md), [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md), [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md), [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md) et [V182](SPEE_USCM_V182_TEXTURES_PBR_OPHIR_CH08_GUERRE_AVP_LANCEUR.md).

Légende : `[ATTESTÉ]` (films/jeux *Alien*) · `[UE/RPG]` (*CMTM* / *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Fil rouge *Marche d'Ophir* Ch. 09–12 (`OR-41`) + `21` Expéditions USCM `[ORIGINAL/SPEE]`
- [`src/spee/core/campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs) : ajout de `OPHIR_CHAPTERS_01_12` (`12/12` chapitres sur mondes originaux `OR-11..OR-41`, `homageSite: false`), `OPHIR_EPILOGUES` (`4` épilogues persistants sur les 3 axes [V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md) débloquant `perpetualCareerUnlocked: true`) et `createOphirCompleteCampaignSession` (checkpoint `v3`), en préservant `v1` et `v2`.
- [`src/spee/core/expeditions.mjs`](../../src/spee/core/expeditions.mjs) : catalogue exécutable des **`21` expéditions USCM (`E01`–`E21`)** couvrant les `4` rôles narratifs (`main`, `major_side`, `contract_bounty`, `dynamic_event`) × `6` mécaniques (`fetch_delivery`, `clear_secure`, `escort_protect`, `investigate_track`, `stealth_infiltrate`, `diegetic_puzzle`), toutes sur mondes originaux `OR-*`, rejouables sans FOMO avec archivage des runs et récompense unique non dupliquée.

---

## 2. Intégration 3D Infiltration, *Motion Tracker M314*, Torches/Soudeuses & IA Traqueur `[ATTESTÉ]`
- [`src/spee/rendering/deck-view.mjs`](../../src/spee/rendering/deck-view.mjs) (`createSixSectorDeckView`) intègre directement en 3D : faisceau directionnel `SpotLight` de torche consommable, blips 3D *M314* strictement mouvement-seul (+ faux positif vapeur), trappes de conduits plafond réagissant en direct au contournement du Traqueur adaptatif *Alien: Isolation* (`stalker.mode.includes('vent') || stalkerRoute.usedVent`), portes soudées 3D et actif GLB 2.0 `working-joe-frame`.

---

## 3. Écologie biologique & Combat 3D multi-factions (`?mission=tactical-ecology`) `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/tactical-ecology.mjs`](../../src/spee/core/tactical-ecology.mjs) + [`createTacticalEcologyView`](../../src/spee/rendering/special-views.mjs) unifient en 3D :
  - Cycle biologique `XX121` (`Ovomorph` -> `Facehugger` -> `Chestburster` -> `Drone`/`Warrior`/`Runner`/`Queen`) **strictement séparé** du Pathogène `A0-3959X.91-15` (*Neomorph* / spores).
  - *Working Joes* Seegson à fluide synthétique blanc (`white_synthetic`) et **immunité non-hôte** face aux *Facehuggers* (`rejected_synthetic_non_host`).
  - Mercenaires WY / sécurité Seegson (couvert/suppression), pluie acide corrosive hors abri et tempête EMP brouillant le *M314* et étourdissant les synthétiques.

---

## 4. Normal maps PBR tangentes, dégradations dynamiques & `30` actifs GLB 2.0 `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/rendering/cassette-textures.mjs`](../../src/spee/rendering/cassette-textures.mjs) génère désormais des cartes **normal map tangentes** déterministes (dérivées du champ de hauteur) + `4` états de dégradation dynamique `WEATHERING_OVERLAYS` (`none`, `acid_etch`, `soot_scorch`, `cryo_frost`), attachés (`map` + `roughnessMap` + `normalMap`) et libérés automatiquement dans [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs).
- [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) étend le catalogue à **`30` actifs GLB 2.0 canoniques (`CANONICAL_ASSET_SPECS_V184`)** : `15` V180 + `15` nouveaux (*USS Sulaco*, *USCSS Nostromo*, *Narcissus*, *USM Auriga*, *USS Otago*, *Working Joe*, *Facehugger*, *Queen XX121*, *M56 Smartgun*, *M37A2 Shotgun*, *Sas Sevastopol*, *Processeur atmosphérique*, *MU/TH/UR 6000*, *Urne Pathogène LV-223*, *Chalumeau soudeur*), tous dotés de `TEXCOORD_0` et d'un `textureProfile`.

---

## 5. Archives Historiques 3D (`2122`/`2179`/`2198`) & Escarmouche 3D *AVP* Opt-In `[ATTESTÉ]` / `[UE/RPG]`
- [`src/spee/core/historical-archives.mjs`](../../src/spee/core/historical-archives.mjs) + [`createHistoricalArchiveView`](../../src/spee/rendering/special-views.mjs) livrent `3` Archives d'époque strictement isolées (`archiveIsolated: true`, `mainCampaignAllowed: false`, `avpAllowed: false`, verrous `CanonLockRule`) :
  - *USCSS Nostromo* (`?mission=archive-nostromo`, `2122_ALIEN` — interdit `m41a_pulse_rifle`, *MU/TH/UR* Ordre 937 -> autodestruction -> *Narcissus*).
  - *USS Sulaco* (`?mission=archive-sulaco`, `2179_ALIENS` — *P-5000 Power Loader* -> *Queen* -> dépressurisation sas).
  - *USS Otago / Lethe* (`?mission=archive-otago`, `2198_DARK_DESCENT` — abri soudé/stress -> *Dead Hills* -> *Protocole Cerberus*).
- [`createAvpSkirmishView`](../../src/spee/rendering/special-views.mjs) (`?mission=avp-skirmish`) rend jouable en 3D l'escarmouche *AVP* opt-in (`OFF` par défaut, protection `pure_alien_campaign_protected`, vision thermique, rupture camouflage eau/EMP, code d'honneur *Yautja*).

---

## 6. Économie multi-colonies `V105`–`V109`, Import 2D lecture seule & Re-vérification `H01` `[ORIGINAL/SPEE]`
- [`src/spee/core/frontier-war.mjs`](../../src/spee/core/frontier-war.mjs) intègre les chaînes industrielles (`ore` -> `alloy` -> `parts`), l'indice de terraformage (`0..100 %`, `suitRequired = terraformingPct < 75`), les routes de fret rémunérées en `civilCredits` avec droits de douane, et les `4` juridictions (`ua_charter`, `wy_concession`, `seegson_budget`, `independent_free`).
- [`bridge-2d-3d.mjs`](../../src/spee/core/bridge-2d-3d.mjs) (`parseTantalus2dSaveReadOnly`, `importTantalus2dProfileToCodex`) et [`launcher.html`](../../tools/spee-preview/launcher.html) permettent d'importer en **lecture seule** un fichier/JSON réel *Tantalus Frontier* (`schemaVersion: 52`) pour débloquer codex et distinctions dans `uscm.spee.*` sans jamais écrire hors `uscm.spee.*`.
- Re-vérification `darknigthmare/alien_base` via `gh api` : toujours `HTTP 403` (non contourné) ; harnais [`audit-spee-h01-alien-base-v180.mjs`](../../scripts/audit-spee-h01-alien-base-v180.mjs) réexécuté (`134` marqueurs, `0` `VERIFIED_1TO1`, prêt pour `--alien-base-dir`).

---

## 7. Prompts addenda (`FIN184-01` à `FIN184-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) de 720 IDs) rattachables à `IND105`–`COM109`, `ARC158`, `QST168`, `AUD170`, `AIA175` et `WAR182`.

| ID | Objet | Preuve attendue |
|---|---|---|
| FIN184-01 | Fil rouge *Marche d'Ophir* Ch. 09–12 (`OR-41`), `4` épilogues & carrière perpétuelle | Tests `OPHIR_CHAPTERS_01_12` + checkpoint `v3` dans `verify-spee-campaign-ophir-v180.mjs` |
| FIN184-02 | Catalogue exécutable des `21` expéditions USCM (`4` rôles × `6` mécaniques, zéro FOMO) | Tests `verify-spee-expeditions-v184.mjs` (`21/21`, récompense unique) |
| FIN184-03 | Intégration 3D `SpotLight` torche, blips *M314* et conduits plafond Traqueur | QA Chromium `silent-colony-6` + vérification `deck-view.mjs` |
| FIN184-04 | Moteur Écologie & Combat 3D (`XX121` vs `A0-3959X.91-15`, *Working Joe* non-hôte, mercenaires) | Tests `verify-spee-tactical-ecology-v184.mjs` + QA Chromium `tactical-ecology` |
| FIN184-05 | Normal maps tangentes PBR & `4` états de dégradation dynamique (`acid_etch`/`soot_scorch`/`cryo_frost`) | Tests `verify-spee-cassette-textures-v182.mjs` (`3` textures libérées/GLB) |
| FIN184-06 | Extension à `30` actifs GLB 2.0 canoniques (`CANONICAL_ASSET_SPECS_V184`, `TEXCOORD_0`) | Tests `30/30` valides + vérification Hub `VESTA-6` |
| FIN184-07 | Archives Historiques 3D *Nostromo 2122*, *Sulaco 2179*, *Otago 2198* (`CanonLockRule`) | Tests `verify-spee-historical-archives-v184.mjs` + QA Chromium `3` archives |
| FIN184-08 | Escarmouche 3D *AVP* Opt-In (`OFF` défaut, vision thermique, rupture cloak, honneur *Yautja*) | QA Chromium `avp-skirmish` + protection `pure_alien_campaign_protected` |
| FIN184-09 | Économie multi-colonies `V105`–`V109` (industrie, terraformage, fret, juridictions) | Tests `verify-spee-frontier-war-v182.mjs` + QA Chromium `frontier-war` |
| FIN184-10 | Import lecture seule d'une sauvegarde 2D `schemaVersion: 52` dans `launcher.html` | Tests `parseTantalus2dSaveReadOnly` + QA Chromium `launcher.html` (`atf_sentinel_v1` intact) |
| FIN184-11 | Re-vérification `H01` `Alien_Base` sans contournement `HTTP 403` | Exécution `audit-spee-h01-alien-base-v180.mjs` consignée en `V185` |
| FIN184-12 | Gate complet `43` parcours Chromium, `npm run build`, `check:built` et `check` | Reçu `V185`, `ZERO_SPEE_LEAK_IN_BUILT_DIST`, `privateDocuments: 0` |

## 8. Limites
- Les `30` actifs GLB 2.0 et leurs normal maps/dégradations procédurales (`64×64`) constituent un socle calibré (`0` `VERIFIED_1TO1`) : les maillages artistiques haute densité et textures peintes finales relèvent de la phase de production artistique.
- `darknigthmare/alien_base` demeure `HTTP 403` hors périmètre du jeton VM (non contourné).
