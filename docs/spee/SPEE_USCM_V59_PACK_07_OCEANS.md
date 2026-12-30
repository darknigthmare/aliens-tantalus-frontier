# Pack 07 — Océans, fluides et exploration sous-marine
A01 requis. Oceanology UE5 est une référence de résultat, pas une dépendance web présumée.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| OCN-01 | Registre liquides, niveaux, bassins et propriétés | PLN-01 | Provenance, unités, profils distincts |
| OCN-02 | Océan FFT ou spectre équivalent, cascades et LOD | OCN-01,GPU-04 | Raccord horizon/côtes, budgets GPU |
| OCN-03 | Réfraction, absorption, caustiques, écume et sillages | OCN-02,GPU-05 | Captures réelles, fallback |
| OCN-04 | Marées, courants et météo marine | OCN-02,ATM-04 | Cohérence temporelle et reprise |
| OCN-05 | Nage, plongée, oxygène et pression fictive | OCN-01,ATM-06 | Transitions sol/eau, collisions, sauvegarde |
| OCN-06 | Flottabilité multipoints, navires et submersibles | OCN-04,D02 | Stabilité, tangage/roulis, embarquement |
| OCN-07 | Fonds marins, grottes, stations et organismes | OCN-05,PLN-04,H01 | Navigation, provenance et exploration |
| OCN-08 | Rivières, cascades, lave et liquides extraterrestres | OCN-01,PLN-03 | Matériaux distincts, simulation locale bornée |
## Prompt d'exécution
Créer des environnements aquatiques et sous-marins compatibles Alien, avec profils documentés ou originaux explicitement séparés. Réutiliser les contrats terrain, météo, santé et véhicules. Éviter la simulation globale coûteuse; privilégier champs analytiques et simulation locale mesurée. Ne pas inventer d'espèce officielle aquatique. Tester surface, immersion, remontée, collisions, flottabilité, transition caméra, sauvegarde et performances PC/mobile. Livrer captures, mesures et limites; aucun label Oceanology natif sans dépendance réelle. Tous critères ouverts.