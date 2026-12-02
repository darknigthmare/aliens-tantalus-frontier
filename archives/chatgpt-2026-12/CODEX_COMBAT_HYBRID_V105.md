# CODEX COMBAT HYBRIDE V105 - ALIEN RESURRECTION

## Objet

V105 complète le Codex hybride V102-V104 en fixant les règles de combat, d'animation et de lumière pour les 21 segments en profondeur 2.5D de MIRE Archive 004.

Le profil 2D reste prioritaire dès que la précision de plateforme, de nage, de shaft ou de décompression est plus importante que l'amplitude spatiale.

## Règles A01-A12

- **A01 - Animation directionnelle.** Tout acteur en profondeur utilise une orientation `front`, `back` ou `side`. La pose latérale n'est qu'un fallback d'asset, jamais une excuse pour faire glisser le personnage.
- **A02 - Mêlée par ligne.** Une attaque ne touche pas une cible trop éloignée en profondeur même si les rectangles écran se chevauchent.
- **A03 - Facehugger.** Le pounce exige la même ligne avant le saut.
- **A04 - Castes lourdes.** Newborn/castes lourdes peuvent couvrir une ligne voisine uniquement avec télégraphe au sol.
- **A05 - Anti-pile.** Les ennemis d'une même ligne se repoussent légèrement pour garder les silhouettes lisibles.
- **A06 - Ripley ancre.** La résolution de groupe déplace d'abord ennemis et compagnons ; elle ne pousse pas Ripley hors de sa trajectoire volontaire.
- **A07 - Lumière de profondeur.** Trois zones lumineuses minimum par arène : fond, centre, avant.
- **A08 - Ombres de contact.** Ombre elliptique au sol par acteur, mise à l'échelle visuelle selon la ligne ; aucune influence sur la hitbox.
- **A09 - Télégraphes au sol.** Les attaques à risque se lisent sur la ligne ciblée, pas via un gros marqueur HUD.
- **A10 - Micro-dressing.** Cinq petits props minimum par arène, sans fermer les deux itinéraires réglementaires vers la sortie et l'objectif.
- **A11 - Assets optionnels.** Si une animation directionnelle manque, le runtime retombe sur la pose latérale sans changer timings, collisions ou dégâts.
- **A12 - QA illustrée.** Chaque rapport V105 doit montrer au moins une orientation avant/arrière, une attaque de ligne, une ombre de contact et une zone lumineuse.

## Contrats d'animation

### Ripley 8

- front: idle / step / fire / evade
- back: idle / step / fire / evade
- side: idle / run / fire / evade

### Compagnons du Betty

- front: idle / step / fire
- back: idle / step / fire
- side: idle / run / fire

### Xenomorphes

- front: stalk / advance / strike
- back: stalk / advance / strike
- side: stalk / run / strike

### Facehugger

- front/back/side: idle / scuttle / pounce

### Newborn

- front/back/side: idle / advance/run / swipe

## Combat par ligne

Chaque arène de profondeur conserve cinq lignes V104. V105 associe à chacune un profil d'attaque :

- tolérance mêlée: 0 ou 1 ligne selon la ligne et la caste ;
- tolérance tir: 1 ligne ;
- tolérance Facehugger: 0 ligne ;
- télégraphe au sol avant impact ;
- ombre et gain lumineux liés à la profondeur.

## Densité V105 par arène 2.5D

Chaque segment reçoit exactement :

- 3 zones lumineuses ;
- 5 micro-props ;
- 3 nœuds de combat ;
- 5 profils de ligne d'attaque ;
- contrats directionnels pour Ripley, compagnons, Xenos, Facehugger et Newborn.

Sur 21 arènes : **63 lumières, 105 micro-props, 63 nœuds de combat et 105 profils d'attaque**.

## Zones 2D protégées

V105 ne convertit pas :

- cuisines noyées ;
- shaft / monte-charge ;
- poursuite confinée du Newborn dans le Betty ;
- final hublot / poignée / décompression.

Ces séquences restent profil 2D pour préserver leurs mécaniques et leur lisibilité.
