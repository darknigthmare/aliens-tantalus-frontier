# V226 · tableau de bord des navettes en patrouille

Le poste pilote et le poste d’observation utilisent le même véhicule, ses réserves, les occupants de la soute et son plan de vol. Depuis le parc d’essai, choisir l’UD-4L. En carrière, utiliser le parc du pont C. L’apprentissage guidé par Entrée reste disponible.

## Prise en main

1. Charger le M577 avec K et embarquer avec E. Les contrôles attendent que la soute soit sûre. L’absence de passager sanglé bloque le départ si un civil est monté.
2. Appuyer sur **I**, utiliser le bouton **Instruments** ou la croix haut au poste avant ou arrière. Cliquer sur les touches sous les écrans. Les flèches ou la croix choisissent une touche et **Entrée**, **E**, A ou X la pressent. Le bouton **Touches** ou **V** ou Y donne les intitulés en clair, également au tactile. Le temps continue.
3. En page **Démarrage**, choisir **Manuel**, **Batterie**, **Bâbord**, **Tribord**. Les deux tachymètres indiquent séparément la montée en régime. **Coupler** agit sur les deux moteurs. Vérifier les écrans, la radio et les six témoins au contrôle. Les turbines en attente consomment du carburant. Le démarrage assisté reste le réglage initial.
4. Appuyer sur **F** ou sur le stick droit pour inspecter les écrans. **R** ou LB règle la portée. **C** ou RB alterne radar, soute et données de vent. Page précédente et Page suivante règlent le compensateur du pilote. En approche, les deux traits orange indiquent les écarts latéral et vertical. Leur croisement se rapproche du réticule lorsque la route et la pente sont correctes.
5. Les commandes de vol manuel, assisté et automatique, le maintien d’altitude, le train, la voilure, les feux et le frein utilisent les organes de la machine. Le maintien d’altitude cède dès une commande verticale. Au sol avant le contrôle, choisir la réponse de vol dans **Auxiliaires**.
6. La **Relève** est possible à l’arrêt ou sur une trajectoire automatique. Il faut un Marine valide dans la cabine et une place disponible. Le joueur rejoint le poste arrière. Un deuxième appel replace chacun dans son rôle. Le chargement, l’effectif et la progression restent attachés à la patrouille.
7. Refermer par **I**, Retour arrière ou B. Tab ouvre le panneau des opérations. Le HUD du vol normal revient, avec son action guidée. Les réglages du poste, la manœuvre de relève et les pannes persistent dans la sauvegarde de carrière.

## Vérification

- `node --test scripts/verify-spee-flight-deck-v226.mjs tools/spee-preview/verify-flight-deck-view.mjs` couvre les 16 fiches de navettes associées aux cartes aériennes, les refus, l’extinction, les pannes, le pilotage, les transitions et la reprise. La lecture Three.js du cockpit fourni vérifie 150 points des six écrans et 24 centres de touches sur cinq formats.
- `tools/spee-preview/verify-flight-deck-browser.mjs` parcourt le parc d’essai, le départ à froid, le refus sur batterie coupée, les deux turbines, le contrôle, la montée et la relève, avec 13 prises de vue. Les événements initiaux et les clics sur le modèle passent par Chromium. La suite accélère le temps par pas fixes et injecte le signal de croix pour les vérifications de manette.
- Les abréviations des afficheurs sont communes. Le panneau des touches est bilingue. Le poste est une interprétation interactive destinée au jeu, avec des dimensions et des pivots mesurés sur le modèle livré. L’entraînement de proximité conserve sa carte condensée. Les navettes d’insertion de mission gardent leur boucle d’origine.
