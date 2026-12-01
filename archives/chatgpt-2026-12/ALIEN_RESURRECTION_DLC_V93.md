# MIRE Archive 004 — Alien Resurrection / V93

## Objet

V93 prolonge la V92 du DLC `mire-archive-004-alien-resurrection` pour **Aliens: Tantalus Frontier**. La campagne reste une reconstruction MIRE isolée de la chronologie Frontière : elle ne remplace pas les événements de 2204 et conserve sa sauvegarde spéciale séparée.

La V93 ne transforme pas le film en une suite de cartes génériques. Chaque chapitre possède désormais son propre espace physique plein format, reconstruit par le runtime au changement de chapitre, tout en gardant une seule opération continue.

## Structure jouable

- 20 chapitres.
- 60 salles nommées (3 par chapitre).
- 20 signatures de level design différentes.
- 85 plateformes fixes.
- 34 échelles / connecteurs verticaux.
- 2 plateformes mobiles, dont le monte-charge.
- 40 sas / portes physiques.
- 9 volumes de danger dédiés.
- 19 nœuds d’interaction scénarisés.
- 71 points d’apparition authorés.
- 24 preuves MIRE.
- 20 beats historiques suivis par le runtime.
- 12 défis V92 toujours conservés.

## Progression et mise en scène

### 01 — Clone n°8
Laboratoire génétique plein format, terrasses d’observation, mémoire de l’opération de Ripley 8 et nœud facultatif lié au souvenir de Newt.

### 02 — Le Betty
Dock plus vaste, rampes, passerelles, monte-charge cargo et représentation physique du transit entre l’Auriga et le Betty.

### 03 — Cargaison vivante
Cryo-cargo multi-niveaux, convoyeurs et route physique des hôtes humains vers les laboratoires.

### 04 — Confinement
Cellules et passerelles d’observation, sas fermés et rencontre xénomorphe déclenchée en entrant réellement dans la zone de danger.

### 05 — Sang acide
Combat puis validation physique de la rupture par corrosion. La sortie reste verrouillée tant que l’observation du plancher fondu n’a pas été effectuée.

### 06 — Effondrement
Coursives brisées, plateformes d’évacuation, feu et arcs électriques.

### 07 — Alliance forcée
Gymnase / armurerie avec couvertures physiques et tirs de sécurité USM.

### 08 — Les sept précédentes
Deux interactions distinctes permettent soit la miséricorde envers le clone n°7, soit une divergence MIRE. La voie fidèle déclenche l’incinération du laboratoire.

### 09 — Les hôtes
Purvis doit être libéré physiquement avant que le joueur puisse continuer.

### 10 — Cuisines inondées
Le volume d’eau couvre réellement la route basse. L’oxygène se vide pendant toute la traversée, l’effort accélère la consommation et W/S permettent une nage verticale libre ajoutée au déplacement ralenti existant.

### 11 — Le monte-charge
Shaft à plusieurs hauteurs, trois échelles, un monte-charge mobile et une vraie embuscade de nid d’œufs : quatre facehuggers + une menace adulte.

### 12 — Trahison
La trahison de Wren est un beat scripté : Call est touchée et Wren s’échappe au lieu de devenir un boss générique que le joueur pourrait tuer trop tôt.

### 13 — Call / FATHER
Reprogrammation en trois étapes : authentification Auton, déverrouillage de navigation, redirection de l’Auriga. Le chapitre ne se valide pas tant que les trois étapes ne sont pas terminées.

### 14 — Purvis
La minuterie biologique s’écoule dès l’entrée réelle dans le secteur. Atteindre Wren à temps conserve la synchronisation historique ; un échec devient une divergence jouable et non un soft-lock.

### 15 — Ruche
Route résinée multi-niveaux, acide et cinq menaces authorées.

### 16 — Mutation de la Reine
Observation obligatoire de la transformation reproductive avant de quitter la chambre royale.

### 17 — Newborn
La naissance reste un setpiece narratif et non un combat de boss prématuré.

### 18 — Course vers le Betty
Vraie séquence de fuite avec plateformes détruites, feu, vague de poursuite et compte à rebours d’impact de l’Auriga.

### 19 — Passager clandestin
Le Newborn devient persistant à bord du Betty. Les dégâts conventionnels ne peuvent toujours pas le tuer.

### 20 — Décompression
Le final n’est plus instantané. Le joueur doit attirer le Newborn dans la baie, entailler le hublot, puis survivre pendant six secondes de décompression. La pression chute de 100 à 0 %, le Newborn est aspiré vers la brèche et Ripley doit rejoindre puis utiliser la poignée de maintien pour réduire son propre déplacement vers le vide.

## Édition spéciale MIRE

Un chemin bonus d’archive peut être déverrouillé sans remplacer la fin cinéma standard. Il demande :

- le souvenir de Newt récupéré au chapitre 1 ;
- FATHER entièrement reprogrammé ;
- au moins 20 preuves MIRE ;
- la décompression finale réussie.

Le runtime émet alors l’événement `alien-resurrection-special-epilogue-v93` avec le décor `earth-paris-ruins`, destiné à un futur écran/segment épilogue dédié.

## Sauvegarde et anti-softlock

V92 conserve la structure de sauvegarde principale `specialOperation.alienResurrectionV92`. V93 ajoute `specialOperation.alienResurrectionV93` : layout courant, beats, choix du clone, état FATHER, escorte Purvis, trahison, nage, œufs, Reine, timer d’impact, décompression et état de l’édition spéciale.

Lors d’une reprise en plein combat, les identifiants d’ennemis périmés ne sont jamais considérés comme fiables. Le chapitre et sa géométrie sont reconstruits depuis les données déterministes, puis la rencontre peut être recréée normalement.

## Audio

Six familles de cues facultatifs sont déclarées dans V93 (labos, confinement, eau, ruche, Newborn, décompression). Aucun média manquant ne bloque le jeu : les chemins sont des emplacements futurs compatibles avec la politique audio optionnelle du projet.

## Installation

Depuis la racine d’une copie du projet :

```bash
node <CHEMIN_DU_PACK>/scripts/install-alien-resurrection-v93.mjs --root=.
node scripts/verify-alien-resurrection-v93.mjs
npm run check
```

L’installateur accepte :

1. le `main` actuel sans Alien Resurrection ;
2. un projet où V92 est déjà installé.

Il est idempotent : une deuxième installation V93 ne duplique ni l’opération, ni l’import, ni la chaîne runtime.

Pour revenir exactement à l’état antérieur à V93 :

```bash
node <CHEMIN_DU_PACK>/scripts/revert-alien-resurrection-v93.mjs --root=.
```

Si V93 a été installé par-dessus V92, ce retour restaure V92. Le script de retour V92 peut ensuite restaurer l’état pré-DLC.

## Intégration projet

Après installation propre sur le `main` audité :

- cible campagnes : 440 → 441 ;
- directives suivies : 19 → 20 ;
- opération : `mire-archive-004` ;
- campagne : `mire-archive-004-alien-resurrection` ;
- monde : `world-14-usm-auriga` ;
- mode : `MIRE` ;
- version globale du projet laissée inchangée (`86.0.0`) afin de ne pas usurper une release principale non publiée.

## Références de continuité utilisées

La progression a été recoupée avec le synopsis d’**Alien Resurrection (1997)** : Ripley 8 et la Reine clonées sur l’Auriga, arrivée du Betty et des hôtes, rupture par sang acide, clones ratés, Purvis, cuisines inondées, monte-charge et facehuggers, révélation de Call, redirection de l’Auriga, ruche, naissance du Newborn, retour au Betty et mort du Newborn par décompression.

L’archive facultative V93 s’appuie également sur les différences documentées de l’édition spéciale de 2003 : références supplémentaires à Newt et fin alternative avec le Betty posé sur une Terre dévastée devant les ruines de Paris.
