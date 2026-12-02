# Alien Resurrection DLC V108

## Objectif de la passe

V107 rendait les consequences du combat persistantes. V108 rend maintenant une partie de la geometrie tactique evolutive : l'acide et l'urgence peuvent degrader des obstacles, certains effondrements ouvrent un raccourci, et les volets d'urgence repondent a la propagation d'alerte sans creer de softlock.

## Contenu ajoute

- 21 layouts V108, un par segment 2.5D.
- 42 obstacles structurels (2 par arene).
- 63 volets d'urgence (3 par arene).
- 105 noeuds de reponse (5 par arene).
- 126 decals de fracture (6 par arene).
- 12 nouvelles regles de Codex, total hybride : 88.

## Runtime

Le runtime V108 :

- initialise et persiste l'integrite des obstacles ;
- applique les degats d'acide uniquement si la mare est sur la bonne ligne et a portee ;
- applique une erosion lente sous urgence structurelle severe ;
- transforme un obstacle effondre en raccourci de navigation ;
- active des volets d'urgence en fonction de l'alerte de ligne et de l'etat de l'Auriga ;
- limite les volets actifs a deux ;
- protege la ligne d'objectif ;
- conserve un fallback meme si toutes les alternatives sont penalisees ;
- deplace uniquement les compagnons vers une ligne plus sure ;
- sauvegarde et restaure les etats V108.

## Compatibilite

V108 est cumulative et compatible avec les sauvegardes/etats des versions precedentes. Les systemes 2D proteges ne recoivent pas de layout V108.
