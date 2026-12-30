# V175 — IA adaptative Xénomorphe (2 niveaux), Ennemis variés (*Working Joes*, Mercenaires WY/Seegson) & Environnements hostiles — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Approfondit [V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md) et [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md) selon les piliers gameplay propriétaires (**IA adaptative inspirée d'*Alien: Isolation***, **hiérarchie Traqueur spécial vs Essaim classique intelligent**, **ennemis variés non-Xénomorphes** et **environnements hostiles dynamiques**), prototypés dans [`src/spee/core/xeno-ai.mjs`](../../src/spee/core/xeno-ai.mjs) et [`src/spee/core/field-gear.mjs`](../../src/spee/core/field-gear.mjs).

Légende : `[ATTESTÉ]` (œuvre primaire) · `[UE/RPG]` · `[ORIGINAL/SPEE]` · `[À VÉRIFIER]`.

---

## 1. IA Xénomorphe adaptative à 2 niveaux (zéro course stupide en ligne droite)

### A. Niveau 1 — Xénomorphes « Spéciaux / Traqueurs » (*Stalker*, style *Alien: Isolation*) `[ATTESTÉ]`
Appliqué aux spécimens solitaires, *Big Chap / Drone Traqueur*, *Stalker*, *Praetorian* ou prédateurs alpha de missions d'infiltration/horreur :
- **Jamais de charge frontale stupide** : privilégie les angles morts, le retrait vertical et les déplacements par **conduits d'aération (`vent`)** dès qu'il est repéré à distance sans avantage.
- **Fuite face au lance-flammes (`flee_fire`)** : le feu (*M240 Incinerator Unit*) le force à reculer dans un conduit (`fireExposure`), mais son seuil de tolérance grimpe légèrement à chaque usage répété (`adaptationMemory.fire` : au bout de plusieurs menaces à vide ou répétées, il hésite moins et cherche à contourner par l'arrière).
- **Embuscades (`ambush`)** : lorsque la tension est modérée et qu'un bruit récurrent est localisé (porte soudée, terminal, carrefour sombre), il se poste immobile dans un conduit ou plafond — devenant **invisible au *Motion Tracker M314*** ([V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md)) jusqu'à son bond.
- **Adaptation tactique aux habitudes du joueur (`adaptationMemory`)** :
  - **Surutilisation de tourelles automatiques (*UA 571-C*)** : après détection répétée de tirs de tourelles sur un axe (`turret >= 2`), le Traqueur marque ces arêtes `turretGuarded: true` et **reroute automatiquement par un autre chemin ou conduit d'aération** (`routeAroundTurrets()`), voire coupe par un faux-plafond (exactement comme dans *Aliens* 1986 `[ATTESTÉ]`).
  - **Surutilisation de fusées éclairantes / leurres (`flare`)** : durée de distraction divisée progressivement ; le Traqueur vérifie la provenance du lancer.
  - **Portes soudées répétées (`weld`)** : bascule immédiatement sur la recherche de conduit alternatif ou de jonction parallèle plutôt que de frapper indéfiniment.

### B. Niveau 2 — Xénomorphes « Classiques / Essaim » (*Drone / Warrior / Runner* de groupe) `[ATTESTÉ]`
Lors des opérations USCM d'envergure (colonies infestées, extractions sous pression), les castes classiques jouent le rôle de **pression de masse (« chair à canon » tactique face aux *M41A*/*M56*)**, **tout en restant intelligentes** :
- **Flanquement multi-surfaces (`flank`)** : exploitent murs, plafonds et conduites pour diviser les lignes de tir au lieu de courir en file indienne dans un seul couloir.
- **Instinct de survie si isolé (`retreat_regroup`)** : un classique isolé pris sous feu soutenu sans alliés proches se replie temporairement vers l'ombre/conduit pour attendre une ouverture ou un congénère.
- **Coordination de ruche bornée** : pas de télépathie omnisciente ; le regroupement s'appuie sur les cris d'alerte acoustiques réels et les phéromones de proximité.

---

## 2. Ennemis variés non-Xénomorphes (éviter la lassitude, 100 % cohérents *Alien*)

Pour préserver la rareté et l'impact horrifique des Xénomorphes ([V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md)), les opérations de la *Marche d'Ophir* et des missions dynamiques opposent régulièrement des menaces humaines et synthétiques attestées :

| Classe d'ennemi | Origine canon | Comportement tactique distinctif | Contres cohérents |
|---|---|---|---|
| **Synthétiques défaillants (*Working Joes* Seegson / Sécurité corporative)** | *Alien: Isolation* `[ATTESTÉ]` / [V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md) | Démarche lente et implacable (`advance_relentless`), haute résistance balistique au torse, saisie corps à corps, **insensibles aux gaz/phéromones et au feu léger**, dialogues froids d'entreprise | **EMP** (étourdissement direct — et tempêtes EMP!), tirs précis à la tête, armes électriques/matraque, contournement furtif ou portes soudées |
| **Mercenaires & commandos *Weyland-Yutani* (PMCs)** | *Aliens* / *Alien³* / UE `[ATTESTÉ]` `[UE/RPG]` | Combat tactique en équipe : prise de **couverture (`take_cover`)**, tir de suppression, communications radio (audibles / interceptables), grenades flash/fumigènes, gestion de moral (`morale` -> repli ou reddition si encerclés) | Flanquement, coupure d'éclairage (`dark`), tirs de suppression, neutralisation non létale possible |
| **Agents de sécurité *Seegson* & pilleurs frontaliers** | *Alien: Isolation* / Frontière `[ATTESTÉ]` `[ORIGINAL/SPEE]` | Équipement plus léger (fusils à pompe, armes civiles, outils industriels), discipline variable, paniquent vite face à un Xénomorphe ou une perte d'éclairage | Intimidation, infiltration sans combat, coupure circuits, contournement |
| **Commandos *UPP* (incidents de frontière localisés)** | *Alien RPG* `[UE/RPG]` / [V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md) | Discipline militaire élevée, patrouilles coordonnées ; engagements diplomatiquement sensibles (solution non létale encouragée) | Infiltration, négociation, évitement d'escalade |

---

## 3. Environnements hostiles dynamiques (le milieu comme adversaire)

| Aléa environnemental | Effets gameplay mesurables (`field-gear.mjs`) | Opportunités & dilemmes tactiques |
|---|---|---|
| **Pluies acides (`acid_rain`)** `[ORIGINAL/SPEE]` / *Alien* Frontière | Dégrade progressivement l'intégrité des combinaisons EVA/armures (`suitIntegrity`) et véhicules exposés ; réduit la visibilité extérieure (`visibilityFactor < 0.5`) ; **bruit de pluie continu** qui masque les bruits faibles et rend les embuscades plus dangereuses | Impose des transitions rapides d'abri en abri (sas, tunnels, véhicules *M577*) ; avantage les kits WY à volets anti-tempête ([V174](SPEE_USCM_V174_NOYAU_CITYBUILDER_5M_65_STRUCTURES.md)) |
| **Tempêtes électromagnétiques (`emp_storm`)** `[ORIGINAL/SPEE]` / `[UE/RPG]` | **Brouille le *Motion Tracker M314*** (`empInterference: 0.7..1.0`), provoque des scintillements/coupures de torches et circuits, perturbe les **tourelles automatiques** (`turretsDisabled`) et les liaisons radio dropship | **Double tranchant** : prive le Marine de ses capteurs électroniques, **mais étourdit temporairement les *Working Joes* et ouvre des fenêtres d'infiltration face aux caméras/tourelles mercenaires !** |
| **Tempêtes de silice / Spores / Vide 0-G** | Visibilité nulle + radio coupée (*LV-223* `[ATTESTÉ]`) ; casque scellé obligatoire (*Planet 4* `[ATTESTÉ]`) ; dépressurisation + acide flottant (*Renaissance* `[ATTESTÉ]`) | Maintient une préparation différente à chaque descente orbitale |

---

## 4. Contrats logiciels (`xeno-ai.mjs` + `field-gear.mjs`)
```text
AdaptiveXenomorph {id, caste, tier('stalker'|'swarm'), mode, memory, age, fireExposure,
                   adaptation:{turret, flare, weld, fire}, avoidedEdges[]}
EnemyUnit         {id, archetype('working_joe'|'wy_mercenary'|'seegson_security'),
                   mode, hp, armor, empStunSec, morale, inCover:boolean}
HostileEnvState   {kind('clear'|'acid_rain'|'emp_storm'), intensity:0..1,
                   visibilityFactor, empInterference, suitCorrosionPerSec, turretsDisrupted:boolean}
```

## 5. Prompts addenda (`AIA175-01` à `AIA175-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `HOR157`, `BST162`, `SYN154` et `AI39`.

| ID | Objet | Preuve attendue |
|---|---|---|
| AIA175-01 | Machine à états `tier:'stalker'` (conduits `vent`, `ambush`, `flee_fire`, zéro charge stupide) | Tests comportementaux déterministes |
| AIA175-02 | Mémoire d'adaptation `adaptationMemory` + contournement tourelles (`routeAroundTurrets`) | Test reroutage par conduit après abus tourelles |
| AIA175-03 | Adaptation progressive au lance-flammes, fusées éclairantes et portes soudées | Tests seuils croissants et recherche d'itinéraire |
| AIA175-04 | Machine à états `tier:'swarm'` (classiques intelligents : flanquement + repli si isolé) | Tests flanquement multi-surface et non-suicide |
| AIA175-05 | Profil `working_joe` (lent, résistant balistique, vulnérable EMP, immunité gaz) | Tests dégâts différentiels et étourdissement EMP |
| AIA175-06 | Profils `wy_mercenary` & `seegson_security` (couverture, suppression, moral/repli) | Tests couverture et repli/reddition non létale |
| AIA175-07 | Aléa `acid_rain` (corrosion combinaison, visibilité réduite, masquage sonore) | Tests érosion combinaison hors abri vs sous abri |
| AIA175-08 | Aléa `emp_storm` (brouillage *M314*, coupure tourelles, étourdissement *Working Joes*) | Tests double effet joueur + synthétiques |
| AIA175-09 | Coexistence multi-factions en mission (ex. mercenaires WY vs Traqueur vs joueur) | Tests interactions neutres/hostiles cohérentes |
| AIA175-10 | Raccord Directeur de tension (`tensionStep`) à l'alternance traque / répit | Tests respiration horrifique sans épuisement |
| AIA175-11 | Sérialisation déterministe de `adaptationMemory` et `HostileEnvState` en checkpoint | Tests reprise sans amnésie IA |
| AIA175-12 | QA croisée 6 secteurs *Silent Colony* avec Traqueur + *M314* + soudeuse + EMP | Parcours complet vérifié |

## 6. Limites
- Les taux exacts d'apprentissage de `adaptationMemory`, de corrosion par pluie acide et de durée d'étourdissement EMP sont des paramètres d'équilibrage **[ORIGINAL/SPEE]** à ajuster par playtest.
