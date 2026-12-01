# Alien Resurrection DLC V105 - Animation & Combat de profondeur

V105 est une extension cumulative de V92-V104. Elle ne remplace aucune mécanique historique du DLC.

## Ajouts principaux

- contrats directionnels front/back/side pour Ripley 8, compagnons, Xenomorphes, Facehuggers et Newborn ;
- états `idle`, `move`, `attack` et `evade` pour Ripley ;
- filtrage des attaques de melee selon la ligne de profondeur ;
- Facehugger pounce autorise uniquement apres alignement de ligne ;
- collisions de groupe anti-pile ;
- trois zones lumineuses par arene 2.5D ;
- ombres de contact par ligne ;
- telegraphes de combat au sol ;
- cinq micro-props et trois noeuds de combat par arene ;
- Codex hybride porte a 52 regles ;
- sauvegarde V105 isolee sous `specialOperation.alienResurrectionV105`.

## Densite

21 arènes de profondeur :

- 63 zones lumineuses ;
- 105 micro-props ;
- 63 noeuds de combat ;
- 105 profils de ligne d'attaque ;
- 1008 etats d'animation contractuels comptes dans la matrice V105.

## Compatibilite

L'installateur V105 accepte une base propre ainsi que V92 a V104, et son rollback restaure exactement l'etat precedent.
