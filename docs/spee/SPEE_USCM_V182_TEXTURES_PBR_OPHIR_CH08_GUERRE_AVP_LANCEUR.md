# V182 — Textures PBR Cassette Futurism (UV), Marche d'Ophir Ch. 04–08 & Loyauté, 8 Hommages Physiques, Guerre Multi-colonies, AVP Opt-In & Lanceur Double-Jeu — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Complète [V110](SPEE_USCM_V110_MULTICOLONIES.md), [V111](SPEE_USCM_V111_FLOTTES.md), [V114](SPEE_USCM_V114_GUERRE_DYNAMIQUE.md), [V139](SPEE_USCM_V139_CONTRATS_LANCEUR.md), [V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md), [V150](SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md), [V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md), [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md), [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md) et [V180](SPEE_USCM_V180_GLB15_CAMPAGNE_OPHIR_HOMMAGES_BIO_PONT.md).

Légende : `[ATTESTÉ]` (films/jeux *Alien* : *Alien*, *Aliens*, *Alien³*, *Resurrection*, *Prometheus*, *Covenant*, *Isolation*, *Romulus*, *Dark Descent*, *Fireteam Elite*) · `[UE/RPG]` (*CMTM* / *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord technique au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Fil rouge *Marche d'Ophir* Ch. 04–08 (`OR-17` -> `OR-36`) & Quêtes de loyauté `[ORIGINAL/SPEE]`
Extension de [`src/spee/core/campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs) (`OPHIR_CHAPTERS_01_08`, `CREW_LOYALTY_ARCS`, `createOphirExtendedCampaignSession`, checkpoint `v2`, tout en préservant `createOphirCampaignSession` `v1`) :
- **5 chapitres supplémentaires sur mondes originaux (`homageSite: false`)** : `Ch. 04` Avant-poste minier *Cendres* (`OR-17`, sabotage Seegson/WY), `Ch. 05` Relais FTL *Borealis* (`OR-22`, brouillage EMP / blocus UPP), `Ch. 06` Station de quarantaine *Styx* (`OR-27`, bio-confinement `XX121`), `Ch. 07` Blocus corporatif WY/UPP (`OR-31`, saisie d'ordre spécial), `Ch. 08` Ruche centrale *Solstice* (`OR-36`, dilemme évacuation civile vs purge orbitale).
- **`4` quêtes de loyauté d'équipage (`major_side`)** : **Sgt. Henrik Lindholm** (`OR-17`), **Cpl. Tomasz Zielinski** (`OR-22`), **`ALDEN-3`** (conflit `DirectiveStack 937` : `protect_crew` vs `obey_wy`) et **Dr. Hélène Marceau** (éthique quarantaine `OR-27`), déterminant dynamiquement l'embranchement final (`frontier_free`, `uscm_shield`, `corporate_shadow`, `pyrrhic_quarantine`).

---

## 2. Textures procédurales PBR *Cassette Futurism* & UVs `TEXCOORD_0` `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) génère désormais des coordonnées **`TEXCOORD_0`** (`VEC2`, `bufferView: 3`, alignement 4 octets) et assigne un `textureProfile` à chacun des **`15` actifs canoniques**.
- [`src/spee/rendering/cassette-textures.mjs`](../../src/spee/rendering/cassette-textures.mjs) génère de manière déterministe (sans image externe ni dépendance DOM) `6` profils PBR (`albedo` + `roughness` RGBA `Uint8Array` -> `DataTexture`) : `crt_green` (scanlines phosphore vert *MU/TH/UR*/*M314*), `hazard_yellow` (stries sécurité 45° jaunes/noires *P-5000*/sas), `uscm_hull` (tôles rivetées olive-ardoise), `seegson_amber` (panneaux industriels *Sevastopol* ambre), `bio_organic` (chitine nervurée `XX121`) et `med_white` (céramique stérile *MedPod*/*Cryotube*), automatiquement chargés et libérés par [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs).

---

## 3. Complément des sites hommage physiques : `8` sites jouables sur `7` systèmes réels `[ATTESTÉ]`
Extension de [`src/spee/core/homage-sites.mjs`](../../src/spee/core/homage-sites.mjs) et [`createExtendedFranchiseHomageAtlas`](../../src/spee/core/galaxy.mjs) (règle propriétaire : `physicalLocation: true`, `homageSite: true`, `mainCampaignAllowed: false` sur tous) :
- **#7 — *Jackson's Star & Renaissance Station*** (*Système LV-410* `[65, 2, -6]`, ère `2142_ROMULUS`, [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md)) : modules jumeaux *Remus*/*Romulus*, siphonnage cryo-carburant, bascule `0-G` acide et compte à rebours avant impact avec les anneaux planétaires + évasion *Corbelan*.
- **#8 — *Lethe / Secteur LV-895*** (`[88, -3, 19]`, ère `2198_DARK_DESCENT`, [V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md)) : périmètre *USS Otago*, scan télémétrie ruche *Dead Hills* et désactivation du *Protocole Cerberus* bloquant la sortie orbitale *Dropship*.

---

## 4. Guerre dynamique interstellaire, Flottes & Multi-colonies `[ORIGINAL/SPEE]`
Implémenté dans [`src/spee/core/frontier-war.mjs`](../../src/spee/core/frontier-war.mjs) et rendu en 3D via [`createFrontierWarView`](../../src/spee/rendering/special-views.mjs) (`?mission=frontier-war`) :
- Relie `5` colonies de la *Marche d'Ophir* (`OR-11`, `OR-12`, `OR-17`, `OR-22`, `OR-36`), chacune dotée d'une grille réelle `5 m × 5 m` issue de [`citybuilder-catalog.mjs`](../../src/spee/core/citybuilder-catalog.mjs) (`CB-SUP-01`, `CB-HAB-01`, `CB-IND-01`, `CB-DEF-01`, `CB-SCI-01`).
- Crises bornées hors écran (`hive_incursion`, `wy_blockade`, `upp_raider`, `emp_outage`), convois de ravitaillement `O₂`, déploiement de flottes USCM (*USS VESTA-6 Conestoga*, *UD-4L Wing Alpha*) et checkpoint `v1`.

---

## 5. Mode *AVP* Opt-In strictement isolé (`Yautja_Base`) `[UE/RPG]` / `[ORIGINAL/SPEE]`
Implémenté dans [`src/spee/core/avp-optin.mjs`](../../src/spee/core/avp-optin.mjs) sur provenance vérifiée `darknigthmare/Yautja_Base` (`ae297941`, `33` liens croisés) :
- **Désactivé par défaut (`enabled: false`)** ; refuse systématiquement toute activation dans la campagne *Alien* pure (`main_alien_campaign`) ou les archives historiques *Alien* (`pure_alien_campaign_protected`).
- En escarmouche opt-in explicite uniquement : code d'honneur *Yautja* (épargne civils désarmés/blessés `spare_unarmed`, chasse honorable contre `XX121` et combattants armés), camouflage thermique perturbé par eau/EMP/tir plasma et matrice 3 camps (`uscm`, `xx121`, `yautja`).

---

## 6. Lanceur prototype double-jeu isolé (`tools/spee-preview/launcher.html`) `[ORIGINAL/SPEE]`
[`tools/spee-preview/launcher.html`](../../tools/spee-preview/launcher.html) + [`launcher-main.mjs`](../../tools/spee-preview/launcher-main.mjs) (source-only, jamais dans `dist/` public) présentent les deux jeux distincts (`tantalus-2d` par défaut en `schema 52` lecture seule vs `uscm-3d` sous `uscm.spee.*`), l'inspection lecture seule, la synchronisation atomique du codex, le garde-fou AVP et l'accès direct aux modules 3D.

---

## 7. Prompts addenda (`WAR182-01` à `WAR182-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) de 720 IDs) rattachables à `COL110`, `FLT111`, `WAR114`, `LAN139`, `ARC158`, `HOM165`, `QST168` et `OPH180`.

| ID | Objet | Preuve attendue |
|---|---|---|
| WAR182-01 | Fil rouge *Marche d'Ophir* Ch. 04–08 (`OR-17`..`OR-36`, `homageSite: false`) | Tests progression complète 8 chapitres dans `verify-spee-campaign-ophir-v180.mjs` |
| WAR182-02 | `4` quêtes de loyauté d'équipage (`Lindholm`, `Zielinski`, `ALDEN-3`, `Marceau`) & matrice de fins | Tests `DirectiveStack` + calcul des 4 embranchements finaux |
| WAR182-03 | Coordonnées UV `TEXCOORD_0` (4 octets) sur les `15` buffers GLB 2.0 | Tests `hasUv === true` dans `verify-spee-cassette-textures-v182.mjs` |
| WAR182-04 | `6` profils de textures procédurales PBR *Cassette Futurism* (`albedo` + `roughness`) | Tests déterminisme RGBA + attachement/libération GPU `glb-loader.mjs` |
| WAR182-05 | Site hommage physique #7 *Renaissance Station / LV-410* (*Remus*/*Romulus*, anneaux) | Tests cryo-carburant, 0-G & *Corbelan* + QA Chromium |
| WAR182-06 | Site hommage physique #8 *Lethe / LV-895* (*USS Otago*, *Protocole Cerberus*) & atlas `7` systèmes | Tests `createExtendedFranchiseHomageAtlas` (`7`) & Cerberus + QA Chromium |
| WAR182-07 | Simulateur multi-colonies `5` mondes adossé aux grilles `5 m` `citybuilder-catalog.mjs` | Tests bilans ressources & structures dans `verify-spee-frontier-war-v182.mjs` |
| WAR182-08 | Convois `O₂`, crises hors écran bornées & déploiement flottes USCM (*VESTA-6*) | Tests résolution crise, ETA convoi & checkpoint v1 |
| WAR182-09 | Vue 3D tactique Guerre Interstellaire (`createFrontierWarView`, `?mission=frontier-war`) | QA Chromium `frontier-war` + `resume=1` (`0` erreur) |
| WAR182-10 | Mode *AVP* Opt-In isolé (`OFF` par défaut, protection campagne *Alien* pure, code *Yautja*) | Tests refus `main_alien_campaign` + code d'honneur dans `verify-spee-avp-optin-v182.mjs` |
| WAR182-11 | Lanceur prototype double-jeu `launcher.html` + pont lecture seule `schema 52` | QA Chromium `launcher.html` + vérification `atf_sentinel_v1` intacte |
| WAR182-12 | Gate complet `33` parcours Chromium, `npm run build`, `check:built` et `check` | Reçu `V183`, `ZERO_SPEE_LEAK_IN_BUILT_DIST`, `privateDocuments: 0` |

## 8. Limites
- Les textures PBR *Cassette Futurism* sont des cartes procédurales `64×64` déterministes (socle visuel calibré, `0` `VERIFIED_1TO1`) : les textures haute résolution peintes/scannées et normal maps artistiques restent à produire en phase production finale.
- `darknigthmare/alien_base` reste `HTTP 403` dans cette VM ; le harnais [`audit-spee-h01-alien-base-v180.mjs`](../../scripts/audit-spee-h01-alien-base-v180.mjs) reste prêt pour `--alien-base-dir <chemin>` dès rattachement autorisé.
