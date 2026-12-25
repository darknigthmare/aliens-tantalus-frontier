# V172 — Moteur de quêtes (`QuestRecord`), lieux hommage physiques dans la galaxie & boucle de missions dynamiques (4 phases) — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Traduit [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md) et la boucle propriétaire de **missions générées dynamiquement** en contrats exécutables implémentés dans [`src/spee/core/quests.mjs`](../../src/spee/core/quests.mjs) et [`src/spee/core/galaxy.mjs`](../../src/spee/core/galaxy.mjs).

Légende : `[ATTESTÉ]` · `[UE/RPG]` · `[ORIGINAL/SPEE]` · `[À VÉRIFIER]`.

---

## 1. Lieux hommage physiques dans leur vrai système solaire (`galaxy.mjs`) `[ATTESTÉ]`
Clarification propriétaire (**2026-12-25**) : les lieux célèbres de la franchise ne sont **pas** des instances déconnectées hors carte. Ce sont de **vrais lieux physiques** (leur planète, lune ou station respective) placés **à leur bonne place dans leur système solaire et dans la galaxie** via `createFranchiseHomageAtlas()` + `resolveSystem()` :

| Site hommage physique | Système solaire réel | Corps parent / Orbite | Ère / Statut visite | Rôle campagne |
|---|---|---|---|---|
| **LV-426 (*Acheron*) / *Hadley's Hope*** | **Zeta² Reticuli** (`[ATTESTÉ]`) | Lune de la géante gazeuse *Calpamos* | Libre selon ère (cratère post-2179) / Archive 2179 | `physical_homage_site` (`mainCampaignAllowed: false`) |
| **LV-223** | **Zeta² Reticuli** (`[ATTESTÉ]`) | Lune voisine autour de *Calpamos* | Visitable en exploration EVA (tempêtes de silice) | `physical_homage_site` (`mainCampaignAllowed: false`) |
| **Sevastopol Station** | **Zeta Reticuli** (`[ATTESTÉ]`) | Orbite de la géante gazeuse **KG-348** | Débris post-2137 en libre / Station complète en Archive 2137 | `physical_homage_site` (`mainCampaignAllowed: false`) |
| **Fiorina « Fury » 161** | **Fiorina 16** (Secteur *Neroid*) (`[ATTESTÉ]`) | Planète-prison de la fonderie | Fonderie fermée post-2179 / Archive 2179 sans arme | `physical_homage_site` (`mainCampaignAllowed: false`) |
| **Jackson's Star (*LV-410*) & *Renaissance*** | **Système LV-410** (`[ATTESTÉ]`) | Colonie au sol + station en dérive d'anneau | Visitable / Archive 2142 (0-G acide) | `physical_homage_site` (`mainCampaignAllowed: false`) |
| **Planet 4** | **Secteur Origae / Covenant** (`[ATTESTÉ]`) | Planète tellurique (spores) | Visitable EVA obligatoire (spores actives) | `physical_homage_site` (`mainCampaignAllowed: false`) |
| **USM Auriga** | **Orbite système verrouillé** (`[ATTESTÉ]`) | Vaisseau-laboratoire mobile | **Verrouillé strictement `2381`** (`eraLock`) | `physical_homage_site` (`mainCampaignAllowed: false`) |

**Invariant moteur absolu** : `registerQuest()` **refuse par exception** toute quête `role: 'main'` ciblant un monde marqué `homageSite: true`. Le fil rouge principal reste exclusivement sur les mondes originaux de la **Marche d'Ophir** (`OR-11`..`OR-41`).

---

## 2. Boucle claire de missions générées dynamiquement (4 phases) `[ORIGINAL/SPEE]`
Pour garantir une boucle rejouable, lisible et fidèle à l'ADN *Alien* (en complément du fil rouge et des 21 expéditions), le générateur `generateDistressMission(seed, context)` construit une mission structurée en **4 phases obligatoires et séquentielles** :

1. **Phase 1 — `distress_signal` (Réception du signal de détresse)** :
   - Un avant-poste frontalier, une station minière Seegson ou un cargo corporatif émet un appel tronqué (coordonnées réelles, type d'alerte, météo planétaire, soupçon de menace : Xénomorphe Traqueur, Essaim, *Working Joes* défaillants, mercenaires WY/Seegson ou accident environnemental).
   - Le joueur accepte, choisit sa charge utile sur le Pont C du Hub `VESTA-6` (munitions strictes, torche, soudeuse, *M314*, lance-flammes, tourelles).
2. **Phase 2 — `orbital_descent` (Descente en orbite)** :
   - Vol d'approche en *UD-4L Cheyenne Dropship* depuis le vaisseau hub vers le site (gestion fenêtre météo : pluie acide, tempête EMP ou ciel clair ; confirmation zone d'atterrissage et point d'extraction `LZ`).
3. **Phase 3 — `complex_exploration` (Exploration du complexe abandonné)** :
   - Progression incarnée dans un complexe sombre à boucles (circuits coupés, portes à souder/découper, *Motion Tracker M314* comme guide principal, combinaison de mécaniques : enquête sur terminaux CRT, récupération physique, secours civils, infiltration ou purge bornée).
   - Menaces cohérentes à la graine : Traqueur adaptatif dans les conduits, Essaim intelligent, *Working Joes*, mercenaires rivaux et aléas (pluie acide / tempête EMP).
4. **Phase 4 — `pressured_extraction` (Extraction sous pression -> `extracted`)** :
   - Une fois l'objectif critique résolu (ou en cas d'abandon d'urgence), l'alerte monte : compte à rebours d'approche du *Dropship* (ou fenêtre météo/réacteur), pression prédatrice accrue, repli tactique vers la `LZ` (soudure d'arrière-garde, gestion des dernières balles) et décollage confirmé.

---

## 3. Matrice exécutable des 4 rôles narratifs × 6 mécaniques (`quests.mjs`)
- **4 rôles narratifs validés** : `main`, `major_side`, `contract_bounty`, `dynamic_event` (plus `expedition` et `physical_homage` hors fil rouge).
- **6 mécaniques d'action validées** : `fetch_delivery`, `clear_secure`, `escort_protect`, `investigate_track`, `stealth_infiltrate`, `diegetic_puzzle`.
- **Monnaies duales strictes** : `uscm_req` (Réquisitions USCM : matériel tactique, munitions, carburant dropship) **jamais** fongible automatiquement avec `civil_credits` (Crédits civils : city builder, commerce colonial).
- **Anti-duplication** : chaque `questId` réglé est verrouillé dans `settledIds` ; aucune double récompense possible après sauvegarde/reprise.

---

## 4. Prompts addenda (`QEN172-01` à `QEN172-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `QST168`, `ATL148` et `MIS`.

| ID | Objet | Preuve attendue |
|---|---|---|
| QEN172-01 | Registre astronomique `createFranchiseHomageAtlas()` branché sur `resolveSystem()` | Coordonnées exactes + `physicalLocation:true` |
| QEN172-02 | Invariant dur `registerQuest()` rejetant tout `homageSite:true` en `role:'main'` | Test exception déterministe |
| QEN172-03 | Validation stricte des 4 rôles narratifs et 6 mécaniques d'action dans `quests.mjs` | Tests rejet types inconnus |
| QEN172-04 | Séparation comptable `uscmRequisitions` vs `civilCredits` + anti-duplication | Tests double règlement rejeté |
| QEN172-05 | Générateur déterministe `generateDistressMission(seed)` borné et cohérent au lore | Même graine = même mission, zéro spawn absurde |
| QEN172-06 | Machine à états 4 phases (`distress_signal` -> `orbital_descent` -> `complex_exploration` -> `pressured_extraction`) | Tests transitions invalides rejetées |
| QEN172-07 | Compte à rebours d'extraction sous pression et repli d'urgence (extraction anticipée) | Tests succès partiel vs complet |
| QEN172-08 | Injection d'aléas dynamiques cohérents (`acid_rain`, `emp_storm`, `working_joe`, `wy_mercenary`, `stalker`) | Tests compatibilité par biome/faction |
| QEN172-09 | Moteur d'incidents hors journal `DynamicIncident` (expiration et non-répétition) | Tests nettoyage des incidents expirés |
| QEN172-10 | Raccordement des 7 arcs de loyauté compagnons aux 3 axes d'épilogue | Tests persistance des décisions |
| QEN172-11 | Persistance atomique du journal de quêtes (`version: 1`) | Tests roundtrip JSON sans corruption |
| QEN172-12 | QA bout en bout : signal détresse -> Pont C Hub -> descente -> exploration 6 secteurs -> extraction | Parcours complet vérifié |

## 5. Limites
- Les coordonnées galactiques `(x, y, z)` des cellules de `createFranchiseHomageAtlas()` respectent les positions relatives canoniques (**Zeta² Reticuli** regroupant *LV-426*, *LV-223* et *KG-348 / Sevastopol* dans le même voisinage *Zeta Reticuli*), tandis que les distances exactes en années-lumière de certaines lunes UE/RPG restent **[À VÉRIFIER]** lors d'H01.
