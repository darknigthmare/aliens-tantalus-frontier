# V171 — Hub modulaire 4 ponts `VESTA-6` (Plans 1:1 / NEAR_1TO1, ascenseur, sas & routines) — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Concise traduction exécutable du vaisseau hub USCM à **4 ponts physiques** spécifié en [V141](SPEE_USCM_V141_ARCHITECTURE_HUB.md), [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) et [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md), prototypé côté logique dans [`src/spee/core/hub-vesta6.mjs`](../../src/spee/core/hub-vesta6.mjs).

Légende : `[ATTESTÉ]` (grammaire *USS Sulaco* / USCM) · `[UE/RPG]` (source étendue/RPG) · `[ORIGINAL/SPEE]` (agencement propre au hub `VESTA-6` au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Identité du vaisseau Hub (`VESTA-6`) `[ORIGINAL/SPEE]`
- **Rôle** : transport tactique colonial USCM de classe modulaire inspiré **1:1** de la grammaire *USS Sulaco* (acier bleu-gris, travées industrielles, caillebotis, sas pressurisés, écrans CRT verts/ambres), dimensionné pour être **100 % traversable à pied sans téléportation** entre les missions.
- **IA de bord** : **`VESTA-6`** (interface vocale/CRT froide et factuelle, strictement soumise aux protocoles USCM ; nom vérifié à `0` collision dans le dépôt).
- **Équipage permanent (zéro collision, [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md))** : *Sgt. Henrik Lindholm*, *Lt. Priya Deshmukh*, *Cpl. Tomasz Zielinski*, *Dr. Hélène Marceau*, *Tech. Kwame Mensah*, *Admin. Esteban Morales*, et le synthétique d'assistance *ALDEN-3*.

---

## 2. Architecture verticale des 4 ponts (`Deck A` -> `Deck D`)
Les 4 ponts sont reliés par une **colonne d'ascenseur pressurisée centrale** (`elevator-core`, 4 arrêts `A`/`B`/`C`/`D`) et une **échelle de secours technique** (praticable en cas de coupure de circuit).

| Pont | Nom & Circuit | Pièces physiques (`1TO1_GRAMMAR`) | Interactions & systèmes raccordés |
|---|---|---|---|
| **Pont A** | **Commandement & Passerelle** (`deck-a`) | Passerelle tactique, Table stellaire holographique/CRT, Salle *VESTA-6* Core, Bureau briefing (`Deshmukh`) | Carte galactique (`galaxy.mjs` + sites hommage physiques), choix missions & boucle détresse ([V172](SPEE_USCM_V172_MOTEUR_QUETES_MISSIONS_DYNAMIQUES.md)), console RTS colonies |
| **Pont B** | **Vie à bord, Cryo & Médical** (`deck-b`) | Baie d'hypersommeil (`12` caissons *Sulaco* 1:1), Infirmerie + MedPod (`Marceau`), Mess & cuisine, Vestiaires / Quartiers équipage (`Lindholm`, `Morales`) | Sortie cryo (Ch. 01), soins blessures/stress ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)), dialogues compagnons & arcs de loyauté, casier uniformes ([V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md)) |
| **Pont C** | **Armurerie & Hangar Dropship** (`deck-c`) | Armurerie USCM (râteliers *M41A*, *M56*, *M240*, torches, soudeuses, *M314*), Atelier *P-5000 Power Loader*, Baie hangar *UD-4L Cheyenne* & *M577 APC* (`Zielinski`, `ALDEN-3`) | Préparation charge utile stricte (munitions/torches/soudeuse), embarquement physique *UD-4L* pour la phase `orbital_descent` |
| **Pont D** | **Ingénierie, Réacteur & Sas EVA** (`deck-d`) | Salle du réacteur de fusion, Atelier maintenance (`Mensah`), Sas EVA double porte (`eva-inner` / `eva-outer` à interlock strict), Soute quarantaine bio | Routage des 4 circuits de pont, réparations en transit, sorties EVA en apesanteur, confinement échantillons |

---

## 3. Règles physiques, circuits & sécurité de bord
- **Interlock EVA absolu** : les deux portes du sas Pont D (`eva-inner` et `eva-outer`) ne peuvent **jamais** être ouvertes simultanément ; toute tentative retourne `reason: 'interlock'` (hérité de `compartments.mjs`).
- **Alimentation par pont** : `deck-a`, `deck-b`, `deck-c`, `deck-d` possèdent chacun un disjoncteur indépendant ; couper `deck-d` coupe l'ascenseur (repli vers l'échelle de secours) et bascule les ponts non prioritaires en éclairage `emergency`.
- **Séparation stricte de sauvegarde** : le hub utilise sa propre clé/version (`hub-vesta6`, `version: 1`), totalement isolée des sauvegardes *Tantalus Frontier 2D* (`localStorage` 2D intact).

---

## 4. Contrat logique (`src/spee/core/hub-vesta6.mjs`)
```text
Vesta6HubState {deck('A'|'B'|'C'|'D'), elevatorDeck('A'|'B'|'C'|'D'), marine:{x,y,z,yaw},
                network:{rooms[], portals[], circuits:{'deck-a','deck-b','deck-c','deck-d'}},
                lighting:{A,B,C,D}, stationsVisited:[], readyForDrop:boolean}
```

## 5. Prompts addenda (`HUB171-01` à `HUB171-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `HUB141`, `SHP160` et `SLC163`.

| ID | Objet | Preuve attendue |
|---|---|---|
| HUB171-01 | Géométrie collision + navigation 4 ponts (`A`..`D`) + colonne ascenseur | Tests traversée complète sans téléportation |
| HUB171-02 | Graphe circuits `deck-a`..`deck-d` et interlock sas EVA Pont D | Tests refus double ouverture + panne ascenseur |
| HUB171-03 | Pont A : table galactique (Marche d'Ophir + sites hommage physiques) & terminal *VESTA-6* | Tests sélection mission et coordonnées réelles |
| HUB171-04 | Pont B : baie cryo 12 caissons, infirmerie *Dr Marceau*, mess et vestiaires | Tests soin blessures, stress et changement tenue |
| HUB171-05 | Pont C : armurerie physique (*M41A*/*M240*/*M314*/torche/soudeuse) & hangar *UD-4L*/*P-5000* | Tests préparation charge utile avant drop |
| HUB171-06 | Pont D : réacteur, atelier *Mensah*, soute quarantaine et sas EVA | Tests dépressurisation contrôlée et quarantaine |
| HUB171-07 | Routines horaires PNJ (7 membres d'équipage selon cycle 3 quarts) | Tests présence cohérente sans doublon ni blocage |
| HUB171-08 | Transition physique Pont C -> embarquement *UD-4L* -> descente orbitale | Tests chaîne hub -> surface sans coupure magique |
| HUB171-09 | Ambiance sonore et éclairage différenciés par pont (calme Pont B vs machines Pont D) | Mixage dédié + modes `normal`/`emergency`/`dark` |
| HUB171-10 | Console RTS coloniale incarnée sur Pont A (raccord City Builder `V174`) | Tests lecture bilans colonie depuis la passerelle |
| HUB171-11 | Sauvegarde et reprise atomique du Hub `VESTA-6` (`version: 1`) | Tests roundtrip position, pont, circuits et état |
| HUB171-12 | QA navigateur 3D preview du Hub 4 ponts + non-régression 2D | 0 erreur console + sentinelle 2D intacte |

## 6. Limites
- `VESTA-6` est un transport modulaire original **[ORIGINAL/SPEE]** inspiré 1:1 de la grammaire *Sulaco*, et non une copie métrique intégrale des `385 m` du *USS Sulaco* (dont le plan canon reste **[À VÉRIFIER]** sur références primaires H01).
