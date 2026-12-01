# Alien Resurrection DLC V107 - Résilience d’arène & Propagation

## Objet de la passe

V107 poursuit la transformation des 21 arènes 2.5D en espaces persistants et cohérents. V106 laissait corps, acide et alertes dans le monde ; V107 fait désormais lire ces conséquences par la navigation, les compagnons et l’éclairage du vaisseau.

## Corrosion active des routes

Les mares acides V106 sont désormais comparées aux 126 portails de contournement V104. Un portail proche d’une mare est marqué comme corrodé. L’IA choisit en priorité l’alternative saine la plus proche de la ligne cible. Si les deux options sont corrodées, un fallback est conservé pour éviter tout softlock.

Cette logique reste locale au segment 2.5D courant et disparaît avec la mare acide correspondante.

## Corps comme obstacles souples

Les corps V106 créent une répulsion légère sur les ennemis et compagnons présents sur la même ligne. Ils deviennent ainsi des repères de combat et influencent la formation sans bloquer Ripley ni créer de collision invisible permanente.

## Propagation d’alerte

Chaque arène possède cinq relais, un par ligne. La menace alimente sa ligne, puis 56 % du signal passe aux lignes voisines et 24 % atteint la seconde couronne. Un ennemi non alerté peut être réveillé par le relais de sa ligne si le seuil est dépassé.

## Blessures compagnons

Les états V96 sont désormais reflétés dans le rendu V107. Les acteurs présents reçoivent un état visuel `stable`, `injured` ou `critical`, ainsi qu’un indicateur de santé. V107 ne touche pas aux décisions de mort/perte historiques gérées par V94/V96.

## Éclairage d’urgence de l’Auriga

V107 combine quatre sources :

- perte de puissance ;
- incendies ;
- intégrité de coque ;
- infestation ;
- plus l’alerte locale V106 comme contribution contextuelle.

Le résultat produit quatre états : `normal`, `emergency`, `critical`, `blackout`.

## Données de level design V107

Sur 21 arènes :

- 42 nœuds de corrosion ;
- 105 relais d’alerte ;
- 63 circuits d’urgence ;
- 84 volumes de corps souples ;
- 126 decals/dégâts structurels ;
- 76 règles Codex hybrides cumulées.

## Séquences 2D protégées

Les exceptions restent inchangées : cuisines noyées, shaft/monte-charge, chasse confinée du Newborn dans le Betty et final de décompression restent en profil 2D.

## Sauvegarde

V107 utilise `specialOperation.alienResurrectionV107`, schéma 16. La couche est additive et n’écrase pas les sauvegardes V92-V106.
