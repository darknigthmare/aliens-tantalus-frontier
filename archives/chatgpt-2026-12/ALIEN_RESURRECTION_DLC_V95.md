# MIRE Archive 004 — Alien Resurrection V95

## Positionnement

V95 est une extension cumulative de V92/V93/V94. La campagne principale reste une reconstitution MIRE isolée de *Alien Resurrection* en 20 chapitres sur l’USM Auriga puis le Betty. Les systèmes V95 ajoutent du jeu autour de la reconstruction sans rendre les objectifs facultatifs obligatoires.

## 1. Objectifs secondaires physiques

Chaque chapitre possède un objectif secondaire distinct. Il est possible de terminer le chapitre sans le réaliser ; dans ce cas il est marqué comme manqué et la campagne continue.

Les objectifs couvrent notamment : séquence génétique de Ripley 8, signature du Betty, chaîne cryogénique, télémétrie des cellules, corrosion acide, balise d’évacuation, réserve du gymnase, dossiers des clones, moniteurs des hôtes, réserve d’air, relais du monte-charge, balistique de Wren, journal racine FATHER, stabilisation de Purvis, trois balises de ruche, imagerie de la Reine, signature du Newborn, raccourci d’amarrage, cloison arrière du Betty et enregistreur MIRE final.

La ruche est volontairement différente : le seul objectif « Balises de résine » possède **trois points physiques séparés**. Il n’est validé qu’après les trois poses.

## 2. Routes alternatives

Sept chapitres disposent d’un choix exclusif entre deux routes :

- effondrement de la sécurité ;
- laboratoire de clonage ;
- cuisines noyées ;
- shaft / monte-charge ;
- ruche ;
- course vers le Betty ;
- chasse dans le Betty.

Une route choisie reste persistante dans la sauvegarde et modifie la pression du directeur, la qualité du soutien allié et, pour le chapitre aquatique, la consommation d’oxygène réelle.

## 3. Directeur de tension

Le directeur V95 suit :

- chapitre courant ;
- santé de Ripley 8 ;
- nombre de menaces actives ;
- route sélectionnée ;
- urgence Purvis ;
- compte à rebours de l’Auriga ;
- décompression finale.

Il calcule une tension 0–100 et peut déclencher quatre catégories : bruit de conduits, instabilité lumineuse, écho tracker et renfort. Les renforts sont volontairement **non suivis par les IDs obligatoires du chapitre** : ils ne peuvent donc pas créer un soft-lock en empêchant le flag `cleared` d’une rencontre principale. Un chapitre compatible reçoit au maximum un renfort dynamique V95.

Aucun renfort n’est généré dans les chapitres Newborn/finale.

## 4. Équipage du Betty actif

Les personnages physiques de V94 deviennent des soutiens de gameplay :

- **Call** : scan et révélation de contacts ;
- **Johner** : tir de couverture ;
- **Christie** : tir de couverture plus rapide tant qu’il est historiquement présent ;
- **Distephano** : tir de couverture militaire ;
- **Vriess** : ravitaillement lorsque Ripley manque de munitions ;
- **Elgyn** : bonus de commandement avant sa disparition historique.

Une valeur de cohésion suit les pertes, la santé de Ripley et les divergences MIRE. Elle module l’efficacité des soutiens sans modifier la chronologie imposée.

## 5. Interactions secondaires à effet réel

Certains secondaires ont une conséquence concrète immédiate :

- réserve d’air : +26 oxygène ;
- casier du gymnase : munitions + medkit ;
- stabilisation Purvis : +10 s ;
- cloison arrière du Betty : baisse de tension et ralentissement temporaire du Newborn ;
- enregistreur final : flag distinct conservé dans le payload final.

## 6. Note de reconstruction MIRE

La note finale V95 n’est pas un simple compteur de collectibles. Le score sur 100 est composé de :

- preuves MIRE : 40 points ;
- maîtrises : 15 points ;
- secondaires : 20 points ;
- chronologie + synchronisation : 15 points ;
- survie de Ripley : 10 points.

Paliers : S ≥95, A ≥85, B ≥70, C ≥55, D <55.

Le payload de récompense conserve le détail des sous-scores, des routes, du directeur et de la cohésion.

## 7. Persistance et migration

V95 ajoute `specialOperation.alienResurrectionV95` sans remplacer les payloads V92/V93/V94. Les anciennes sauvegardes V94 sont acceptées : un état V95 propre est construit automatiquement si le bloc V95 n’existe pas.

Sont persistés : objectifs secondaires, manqués, routes, tension/directeur, nombre de renforts, cohésion et cooldowns de soutien, balises de ruche, enregistreur final et note de reconstruction.

## 8. Anti-softlock

Mesures V95 :

- les secondaires ne sont jamais lus par `handleAlienResurrectionStationV92` comme conditions de sortie ;
- les renforts du directeur ne sont jamais ajoutés aux `spawnedEnemyIds` obligatoires ;
- le directeur ne renforce pas les chapitres Newborn ;
- chaque route est exclusive mais aucune route n’enlève la station de chapitre ;
- les 20 layouts sont reconstruits dans un stress sweep automatisé ;
- tous les nœuds V95 restent dans les limites 80..5120 du runtime 5200 px.

## 9. Compatibilité

L’installateur V95 accepte : main, V92, V93 et V94. Il ne change pas `RELEASE.version` du projet de base (86.0.0) et ne prétend pas publier le dépôt.
