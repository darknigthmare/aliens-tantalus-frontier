# Alien Resurrection DLC V109 - Level Design Density & Coherence

## Objectif

V108 rendait la geometrie tactique evolutive. V109 traite le probleme visuel restant : trop de fonds de travail generiques, des murs pouvant rester vides, et une densite de props encore inegale selon les segments.

La passe V109 couvre les 60 segments de la campagne, y compris les profils 2D proteges. Elle impose une grammaire de fond, de materiaux, de props et de signaletique adaptee a la fonction de chaque salle, tout en preservant les espaces necessaires au gameplay.

## Couche de fond a cinq plans

Chaque segment expose cinq familles visuelles distinctes :

1. **Deep shell** - silhouette de coque, volume structurel, profondeur spatiale ou masse organique lointaine.
2. **Far architecture** - travées, colonnes, baies, arches, racks lointains, volumes de laboratoire.
3. **Service infrastructure** - conduits, fibres, coolant, gaines, chemins de cables, ventilation.
4. **Functional backing** - consoles, stockage, equipement lie au role de la salle, signaletique principale.
5. **Atmosphere detail** - vapeur, condensation, poussiere, bioluminescence, fumee, particules.

Le fond commence au bord superieur du cadre et descend sous le niveau de sol afin d'eviter toute bande vide visible lors des mouvements de camera.

## Densite V109

Totaux authorés/proceduraux du registre V109 :

- 60 layouts de segment ;
- 300 plans de fond ;
- 2 879 modules de fond ;
- 554 props sol ;
- 523 props muraux ;
- 342 props plafond ;
- 172 props d'avant-plan ;
- 212 signaletiques ;
- 798 decals ;
- 406 lumieres ;
- 272 effets ambiants ;
- 6 158 elements visuels au total.

La densite n'est pas uniforme. Les segments centraux et les espaces ouverts supportent davantage de couches, tandis que les sequences de lecture precise (cuisines noyees, shaft, final Newborn) appliquent un budget plus retenu.

## Coherence fonctionnelle

Chaque segment definit :

- une fonction primaire ;
- un role de gameplay ;
- des materiaux dominants ;
- des familles de props autorisees ;
- des melanges interdits ;
- des ancrages obligatoires ;
- un beat narratif ;
- un budget de densite ;
- une politique de placeholder ;
- des zones de respiration.

Un prop doit etre attache a un support plausible : sol, mur ou plafond. La signaletique ne peut pas promettre une porte ou une destination inexistante. Les decals doivent avoir une cause visible ou une logique environnementale.

## Lisibilite gameplay

Les regles de degagement V109 imposent notamment :

- 96 px autour des interactions ;
- 122 px autour des objectifs ;
- 128 px pour un chemin obligatoire ;
- 58 px minimum pour une ligne de profondeur ;
- entrees/sorties visuellement respirantes ;
- pas de premier plan opaque cache durablement Ripley ou un objectif.

## Grammaires identitaires

### Betty

Plaques rapportees, cables visibles, chariots/outils, lumiere plus chaude, rangement imparfait, notes et equipement personnel. La silhouette ne doit pas etre confondue avec l'Auriga militaire.

### FATHER

Colonnes data verticales, fibres, refroidissement, conduits et consoles hierarchisees. Ce n'est pas une salle de serveurs generique ni une simple grille de rectangles.

### Clone Lab

Observation, cellules, gurneys, stations medicales, separation propre/souillure, traces et progression vers le Clone n°7. L'objectif conserve une zone de respiration.

### Ruche

La contamination est graduelle : metal de l'Auriga encore lisible -> depots organiques -> nervures/resine -> volumes royaux. La resine ne doit pas supprimer tous les reperes industriels d'un seul coup.

### Cuisines noyees

Les reperes fixes de cuisine restent identifiables sous l'eau. Le dressing ne doit pas gener la nage verticale ou l'oxygene.

### Final Newborn

La densite baisse autour du hublot, des entailles et de la poignee. La lisibilite de la mecanique finale est prioritaire sur le decor.

## Runtime

Le runtime V109 :

- remplace le fallback parallax V103 par le backdrop V109 ;
- dessine un fond complet depuis le haut du cadre ;
- utilise des silhouettes procedurales differenciees pour racks, consoles, colonnes, passerelles, ducts, carts/gurneys, fenetres, portes et formes organiques ;
- ajoute props sol/mur/plafond, signaletique, decals, lumieres et foreground ;
- audite le segment courant et expose sa note dans le HUD/Console MIRE ;
- sauvegarde/restaure son etat V109 ;
- conserve toutes les mecanismes hybrides V102-V108.

## Codex

Le fichier `CODEX_LEVEL_DESIGN_ULTRA_V109.md` contient la bible normative complete :

- 160 regles hybrides cumulees ;
- 72 regles V109 LD01-LD72 ;
- fiches normatives pour les 20 chapitres ;
- fiche detaillee pour chacun des 60 segments ;
- budgets, materiaux, props, signaletique, lumieres, FX, degagements et interdictions ;
- check-list QA et criteres de rejet immediat.

La matrice `LEVEL_DESIGN_MATRIX_V109.json` porte les memes contraintes sous forme exploitable par les prochaines passes runtime/QA.
