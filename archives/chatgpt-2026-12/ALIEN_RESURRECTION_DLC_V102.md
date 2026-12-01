# MIRE Archive 004 — Alien Resurrection V102 — Réadaptation hybride

## Intention

V102 applique à l’intégralité du DLC Alien Resurrection la doctrine de vue hybride précédemment définie pour le DLC Alien. Le but n’est pas d’ajouter une pseudo-3D partout : chaque salle conserve ou adopte la perspective qui sert le mieux sa fonction.

- **PROFIL 2D** : pression, précision, plateforme, outils, narration, verticalité, nage, poursuite serrée et boss environnemental.
- **PROFONDEUR 2.5D** : salles ouvertes, meute, contournement, crossfire, docks, grandes zones de ruche et fuite à large échelle.

Le fichier normatif est `CODEX_HYBRID_ALIEN_RESURRECTION_V102.md`.

## Matrice de production

Les vingt chapitres possèdent chacun trois segments : **60 segments authorés** au total.

Validation actuelle :

- 39 profil 2D ;
- 21 profondeur 2.5D ;
- 17 changements réels de perspective ;
- 16 règles Codex ;
- 8 onglets Console MIRE.

La matrice exécutable et la documentation utilisent la même source conceptuelle. `HYBRID_VIEW_MATRIX_V102.json` permet aussi d’auditer les choix hors runtime.

## Transition de perspective

Une transition ne peut être déclenchée qu’à une couture architecturale lisible. V102 interdit la bascule au milieu :

- d’un grapple ;
- d’une cinématique ;
- de la décompression finale ;
- d’une action qui exige un plan précis.

Le changement conserve santé, munitions, objectifs, timers, preuves, blessures et état MIRE.

## Physique profondeur 2.5D

La profondeur n’est pas constituée de trois rails artificiels. Chaque salle de profondeur définit une **bande continue Y** dans laquelle Ripley et les ennemis peuvent se déplacer.

Le joueur contrôle :

- X avec gauche/droite ;
- Y avec haut/bas ;
- une esquive courte avec le bouton de saut.

L’esquive a un cooldown et une fenêtre d’invulnérabilité très courte uniquement contre les attaques adverses. Les hazards restent dangereux.

## IA

Les Xénomorphes V94 restent propriétaires de leur rôle, mais V102 ajoute la lecture de profondeur :

- pressure : rejoint la profondeur du joueur puis ferme X ;
- flanker/stalker : choisit un décalage pour former un angle ;
- Facehugger : cherche la profondeur de Ripley avant de bondir ;
- les ennemis sont répartis de façon déterministe afin d’éviter une pile unique sur la même ligne.

## Tir

Le tir part de la position Y réelle du tireur. Une cible beaucoup plus éloignée sur la profondeur n’est donc pas considérée comme automatiquement alignée sur une balle horizontale.

## Projection visuelle

Le rendu applique un facteur approximatif **90 % → 108 %** selon l’arrière/avant de la salle. Cette projection est temporaire : les rectangles de collision et données sauvegardées sont restaurés juste après le dessin.

Le gameplay n’utilise donc jamais une hitbox gonflée/rétrécie pour simuler la perspective.

## Chapitres protégés

### 10 — Cuisines noyées

Reste profil 2D avec nage libre V93. Passer en beat’em up profondeur casserait l’oxygène et la verticalité aquatique.

### 11 — Shaft

Reste profil vertical pour les échelles, le monte-charge, les œufs et les Facehuggers.

### 19 — Newborn à bord

Le Betty reste volontairement étroit pour conserver la peur de proximité.

### 20 — Décompression

Reste 100 % profil. Les trois entailles, la poignée, la pression et les six secondes de décompression doivent rester lisibles au pixel près.

## Console MIRE

V102 ajoute l’onglet `VUE HYBRIDE` à la Console MIRE V101/V100. Il expose la vue courante et le plan des trois salles du chapitre sans nécessiter un menu développeur.

## Accessibilité V101 conservée

Les transitions de perspective respectent :

- caméra réduite ;
- flash réduit ;
- contraste renforcé ;
- cibles tactiles ;
- gamepad Console ;
- focus trap ;
- 12 cues audio optionnels avec fallbacks synthétiques.

## Assets

Aucun asset supplémentaire n’est requis pour faire fonctionner V102. Les slots futurs de décor/parallaxe sont décrits dans `assets/README_MIRE004_HYBRID_ASSET_SLOTS_V102.md`.

Les sprites futurs de profondeur doivent idéalement fournir des directions supplémentaires, mais le runtime actuel peut utiliser les feuilles existantes avec sa projection de perspective.

## Sauvegarde

Schéma V102 : `11`.

Sont enregistrés :

- chapitre de la vue ;
- segment ;
- mode ;
- profondeur joueur/coop ;
- télémétrie des transitions/esquives.

Une reprise invalide est reclampée dans la bande authorée. Les états impossibles — par exemple airlock final restauré en 2.5D — sont corrigés par la matrice.

## Replay et Director

Replay V98 et Director V99 réutilisent exactement la matrice V102. Ils n’ont pas de variante de perspective cachée : une salle garde la même fonction dans la campagne canon, le Replay et le New Game+.
