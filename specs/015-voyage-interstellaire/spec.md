# Spécification : voyage interstellaire et carte du ciel

**Spec** : `015-voyage-interstellaire` | **Date** : 2026-11-23 | **Demande** : décisions du propriétaire du 2026-11-23 (douze points : durée et carburant selon la distance, routes, carte du ciel, repères de la franchise, séquence de saut, événements en route, conséquences du temps, arrivée, accès, salle d'hypersommeil, unités).

## Contexte

Avant ce lot, un saut coûtait `2 + ⌈danger/3⌉` unités de carburant et 14 jours, quel que soit le trajet, après un compte à rebours de 8 secondes sur la carte galactique (`galaxy-jump-v115.js`, `galaxy-travel-v188.js`). La carte plaçait les 64 mondes sur une spirale sans rapport avec leurs secteurs. Le vieillissement de l'équipage restait à faire (spec 011, T108).

## Exigences

- **FR-001 Positions.** Chaque monde a une position sur une carte en années-lumière, dans une table séparée (`src/star-chart-v188.js`). Aucun champ ni identifiant des 64 mondes générés ni de TR-0 n'est modifié.
- **FR-002 Durée.** La durée d'un saut dépend de la distance : jours = ⌈années-lumière ÷ vitesse⌉. Vitesse du Tantalus **[PROPOSÉ]** : 0,74 année-lumière par jour (chiffre de la classe Conestoga, *Colonial Marines Technical Manual*, 1995, source secondaire). Affichée avant le départ.
- **FR-003 Carburant.** Le coût dépend de la distance et du type de trajet ; une seule fonction le donne (`jumpFuelCostV188`). Coût et réservoir restant affichés avant de confirmer. La ligne principale reste payable avec le stock de départ.
- **FR-004 Routes.** Saut libre dans un secteur ; couloirs balisés avec escales entre secteurs ; saut direct hors couloir limité par le réservoir ; zones fermées (quarantaine, interdite) jusqu'à un moment de l'histoire. Le blocage par infestation et TR-0 caché gardent leur comportement. La carte dit toujours pourquoi un monde n'est pas joignable et quoi faire.
- **FR-005 Carte du ciel.** Carte des secteurs (étoiles placées, secteurs nommés, route tracée, zoom et déplacement au clavier, à la souris et au toucher) et vue rapprochée du système choisi (étoile, corps, station, Tantalus en orbite s'il y est). Sur téléphone : étiquettes courtes et fiche en bas d'écran, comme avant.
- **FR-006 Repères de la franchise.** Marqueurs non visitables qui ouvrent une fiche d'archive (ce qui s'y est passé, source citée). Positions **[PROPOSÉ]** ; documenté, adapté et à définir séparés ; aucune fidélité « 1:1 » revendiquée ; aucun jeu sur Terre.
- **FR-007 Séquence de saut.** Complète la première fois (marche vers les caissons, hypersommeil, départ, traversée, réveil), courte ensuite, toujours passable ; réglage additif « Sauts : toujours la séquence complète ».
- **FR-008 Événements en route.** Les messages en retard existants, plus de rares réveils en cours de route avec un choix : certains réglés par une carte de choix, d'autres joués à bord (crise du hub, recherche dans le vaisseau). Rares, déterministes par sauvegarde, jamais bloquants.
- **FR-009 Conséquences du temps.** Les mondes évoluent pendant le trajet (simulation existante) avec un résumé à l'arrivée ; dates de départ et d'arrivée et journal de bord daté ; vieillissement de l'équipage face aux colonies (quelques répliques ; spec 011 T108) ; vivres consommés par le trajet, réduits en hypersommeil, économie du lot précédent testée.
- **FR-010 Arrivée.** Vue orbitale (monde vu d'orbite, balayage des capteurs, résumé du trajet) qui laisse choisir le site d'atterrissage quand la mission en déclare plusieurs. L'écran titre montre le monde autour duquel le vaisseau est en orbite (dernière sauvegarde), avec une valeur par défaut sans sauvegarde.
- **FR-011 Accès.** Table de navigation sur la passerelle, avec un membre d'équipage qui commente la route ; raccourci depuis le Commandement.
- **FR-012 Hypersommeil.** Le joueur confirme le saut à la carte, rejoint son caisson à pied et s'y allonge ; il se réveille au même endroit ; MU/TH/UR donne un rapport de veille.
- **FR-013 Unités.** Années-lumière et jours.
- **FR-014 Sauvegardes.** Champ additif `voyageV188` et réglage additif `voyageAlwaysFullV188` ; aucune migration de schéma ; une ancienne sauvegarde fonctionne ; un saut en cours reprend à son étape ; un compte à rebours lancé avant ce lot se règle comme avant.
- **FR-015 Outils de développement.** Entrées du lanceur pour la carte, la vue système, la séquence, chaque réveil, la vue orbitale et l'arrivée ; `devtools/` garde neuf fichiers.
- **FR-016 Art.** Substituts Canvas derrière des emplacements nommés ; aucune image produite. Les images existantes sont réutilisées quand elles conviennent (baie cryogénique, capsule de la baie).
- **FR-017 Performance.** Aucune boucle d'animation ajoutée à la carte ni au titre : dessins sur événement. Mesure avant/après sur la même scène consignée au plan.

## Fidélité

Rien n'est « 1:1 ». **Documenté** : distance Sol – Zeta II Reticuli (39 années-lumière, *Colonial Marines Technical Manual* ; étoile réelle à 39,3 a.-l.) ; LV-426 et LV-223 dans ce système (*Alien*, *Prometheus*) ; vitesse de 0,74 a.-l./jour pour la classe Conestoga (même manuel, source secondaire) ; faits des fiches d'archive, chacun avec sa source. **Adapté** : carte plane, Sol à l'origine ; mondes du catalogue jouables là où la franchise ne montre qu'un lieu ; Jackson's Star et Renaissance Station dans un même système. **[PROPOSÉ]** : toutes les autres positions, les contours des secteurs, les couloirs, les tarifs, les zones fermées, les réveils et leurs textes, la navigatrice. **À définir** : position de Fiorina 161, de Thedus (nom issu du scénario et de la novélisation, **[À VÉRIFIER]**) et d'Origae-6.

## Décisions du 2026-11-28

- **FR-018 Départ.** Une partie neuve commence en orbite au-dessus de Cocyte ; une sauvegarde existante garde son orbite.
- **FR-019 Sites d'atterrissage.** Les missions annexes, les contrats, les opérations génériques et les missions d'histoire dont le niveau a une autre entrée offrent deux sites ; le site enregistré dans la vue orbitale fixe le point d'arrivée, la distance à l'objectif et le premier contact, sans quitter la zone sûre de 900 px ni la grâce de 4 s. Une mission d'histoire qui ne peut pas en avoir plusieurs garde le sien, raison consignée.
- **FR-020 Passager clandestin.** Inscrit au manifeste, il devient un PNJ du vaisseau avec une courte quête d'équipage ; consigné, il est débarqué et écrit plus tard. Champ additif.
- **FR-021 Carte sur téléphone.** Même carte que sur ordinateur : pincer, glisser ; fiche en bas d'écran.

## Hors périmètre

Armes, niveaux de « La Saison des Reines », carburant rendu par mission et stand de tir (autres lots en cours) ; nouvelles géométries ou progressions écrites pour donner une seconde entrée aux niveaux dédiés qui n'en ont qu'une (question V-7b).
