# CODEX HYBRIDE — Alien Resurrection / MIRE Archive 004 — V102

Ce document est la bible de production obligatoire du mode hybride du DLC **Alien Resurrection** pour *Aliens: Tantalus Frontier*. Il adapte le principe établi pour le DLC *Alien* : la perspective n’est jamais un gadget visuel. Chaque salle choisit la vue qui sert le mieux la tension, l’exploration, le combat et la lisibilité.

## 1. Principe directeur

- **PROFIL 2D** : tension, précision, conduits, échelles, interactions, choix, outils, nage verticale, poursuite en coursive et boss environnemental.
- **PROFONDEUR 2.5D** : salles larges, contournement, mêlée, meutes, crossfire, docks, gymnase, zones ouvertes de ruche et fuite de grande ampleur.
- Le joueur ne choisit pas manuellement la caméra : le niveau choisit la perspective par **couture architecturale**.
- Une couture est une porte, un sas, un angle de coursive, un ascenseur ou l’entrée clairement lisible d’une nouvelle salle.
- Les systèmes V92→V101 restent persistants pendant le changement de perspective : PV, munitions, blessures, preuves, objectifs, oxygène, Purvis, FATHER, timers, Replay et Director’s Cut.

## 2. Règles non négociables

**H01** — La vue change uniquement à une couture architecturale lisible : porte, sas, angle de coursive, ascenseur ou seuil de salle.
**H02** — La 2D profil est la vue de tension et de précision ; elle reste prioritaire pour les couloirs étroits, conduits, outils, choix narratifs et boss environnementaux.
**H03** — La profondeur 2.5D est utilisée seulement si l’espace offre au moins deux possibilités tactiques de contournement ou de placement vertical à l’écran.
**H04** — Une même rencontre ne change jamais de vue au milieu d’un combo, d’un grapple, d’une cinématique ou d’une décompression.
**H05** — Chaque couture conserve la position horizontale, l’état du joueur, les ennemis, les projectiles, les blessures, les timers et la sauvegarde MIRE.
**H06** — En profondeur : gauche/droite = axe principal, haut/bas = profondeur, saut = esquive courte. Aucun bouton de changement de vue manuel n’est requis.
**H07** — En profil : les contrôles historiques du Metroidvania restent inchangés, y compris saut, échelles, nage libre et interactions.
**H08** — Les ennemis en profondeur doivent poursuivre sur X et Y, choisir une ligne d’approche et éviter de tous occuper exactement la même profondeur.
**H09** — Le tir en profondeur utilise la profondeur réelle du tireur ; une cible très éloignée sur l’axe Y ne peut pas être touchée par une balle purement horizontale.
**H10** — La perspective 2.5D applique un léger changement d’échelle visuelle entre arrière et avant, mais ne modifie jamais les PV, dégâts ou hitboxes sauvegardées.
**H11** — Les Facehuggers privilégient la coupure de profondeur ; les Warriors pressent/flanquent ; le Newborn utilise des charges larges mais le final reste en profil 2D.
**H12** — Les cuisines noyées gardent la nage verticale V93 au centre : la profondeur est utilisée uniquement dans les zones sèches d’approche/sortie.
**H13** — Le shaft du monte-charge reste en profil vertical afin de préserver échelles, hauteur, œufs et lecture des Facehuggers.
**H14** — Le Betty reste majoritairement en profil 2D car ses coursives serrées doivent renforcer la chasse du Newborn, pas devenir une arène.
**H15** — La baie finale reste intégralement en profil 2D : hublot, trois entailles, poignée et décompression exigent une lecture millimétrée.
**H16** — Toute salle convertie en profondeur doit rester terminable en clavier, manette et tactile, et retourner proprement en profil après sauvegarde/reprise.

## 3. Contrôles

### PROFIL 2D

- Gauche / droite : déplacement latéral.
- Haut / bas : échelles, nage libre ou interaction verticale selon le secteur.
- Saut : saut Metroidvania normal.
- Tir, tracker, interactions et outils : comportement historique du runtime.

### PROFONDEUR 2.5D

- Gauche / droite : axe principal X.
- Haut / bas : déplacement continu sur l’axe de profondeur Y.
- Saut : **esquive de profondeur** courte, directionnelle, avec une brève fenêtre d’invulnérabilité contre les attaques ennemies uniquement.
- Les dégâts environnementaux — acide, feu, noyade, décompression, chute — ignorent cette fenêtre.
- Le tir part de la profondeur réelle de Ripley ; la profondeur devient donc une vraie donnée de placement, pas seulement une animation.

## 4. Caméra et perspective

- Profil 2D : cadrage latéral serré, priorité aux portes, menaces hors-champ, silhouettes et lignes de tir.
- Profondeur 2.5D : cadrage légèrement plus large et recentrage vertical vers le plan de combat.
- Les acteurs sont projetés visuellement entre **90 % et 108 %** selon leur position arrière/avant.
- Cette projection est appliquée uniquement au rendu puis restaurée immédiatement ; les dimensions de gameplay et de sauvegarde ne sont jamais modifiées.
- Une transition de perspective utilise une courte impulsion visuelle (~0,34 s), jamais un écran de chargement.
- Avec l’option V101 `Mouvements caméra réduits`, l’amplitude des panoramiques reste plafonnée.

## 5. Géométrie des salles de profondeur

- Le plan 2.5D utilise une bande continue arrière→avant, pas trois rails rigides.
- Cinq repères visuels de profondeur peuvent être dessinés pour le débogage et la lisibilité.
- Les obstacles doivent créer des choix de contournement ; s’ils ne changent pas la trajectoire, ils restent décoratifs.
- Une salle de profondeur doit proposer au minimum deux lignes d’approche significatives.
- Les objets narratifs et terminaux restent accessibles par proximité horizontale afin de ne pas introduire de softlock lié à la profondeur.

## 6. IA en profondeur

- **Warrior / pressure** : rejoint la profondeur du joueur puis ferme la distance X.
- **Flanker / stalker** : conserve un décalage de profondeur afin de former des angles.
- **Facehugger** : cherche prioritairement la profondeur exacte de Ripley avant son bond.
- **Newborn** : peut utiliser les salles ouvertes pour charger, mais les chapitres 19 et 20 restent en profil afin de préserver la chasse serrée puis le final environnemental.
- Les ennemis reçoivent une profondeur déterministe dérivée de leur identité afin d’éviter le paquet unique au centre de l’écran.

## 7. Transitions

- Les coutures principales sont à la séparation des trois grandes salles existantes de chaque chapitre.
- Si une couture est franchie pendant un grapple, la transition attend la libération.
- La décompression du chapitre 20 interdit toute transition.
- Une sauvegarde prise en profondeur enregistre la profondeur de Ripley et du coop ; la reprise reclampe cette valeur dans la bande authorée.
- Une sauvegarde incohérente est réparée par la matrice V102 : le shaft, le Betty et l’airlock ne peuvent pas être restaurés artificiellement en 2.5D.

## 8. Matrice des 20 chapitres

| # | Chapitre | Salle 1 | Salle 2 | Salle 3 | Intention |
|---:|---|---|---|---|---|
| 01 | Ripley 8 | 2D profil | 2D profil | 2D profil | Réveil et observation chirurgicale / Tests mnésiques / Sortie du laboratoire |
| 02 | Arrivée du Betty | 2.5D profondeur | 2.5D profondeur | 2D profil | Baie d’arrimage ouverte / Manœuvre cargo et équipage / Sas militaire |
| 03 | La cargaison humaine | 2D profil | 2.5D profondeur | 2D profil | Cryo-cargo étroit / Zone de manutention / Racks d’hôtes |
| 04 | Confinement | 2D profil | 2D profil | 2D profil | Galerie d’observation / Cellules de confinement / Sortie sécurité |
| 05 | Rupture acide | 2D profil | 2.5D profondeur | 2D profil | Observation de cellule / Rupture et meute / Évacuation de confinement |
| 06 | Évacuation de l’Auriga | 2.5D profondeur | 2D profil | 2.5D profondeur | Évacuation large / Ponts brisés / Coursive incendie |
| 07 | Alliance avec le Betty | 2.5D profondeur | 2.5D profondeur | 2.5D profondeur | Entrée gymnase / Crossfire central / Armurerie / ralliement |
| 08 | Laboratoire des clones | 2D profil | 2D profil | 2D profil | Galerie des clones / Clone n°7 / Incinerator / décision |
| 09 | Purvis | 2D profil | 2.5D profondeur | 2D profil | Salle médicale / Libération de Purvis / Sortie escortée |
| 10 | Cuisines noyées | 2D profil | 2D profil | 2D profil | Approche des cuisines / Nage verticale / apnée / Sortie et regroupement |
| 11 | Monte-charge / Facehuggers | 2D profil | 2D profil | 2D profil | Base du shaft / Montée œufs/Facehuggers / Monte-charge |
| 12 | Trahison de Wren | 2.5D profondeur | 2.5D profondeur | 2D profil | Coursive de confrontation / Embuscade Wren / Retrait vers FATHER |
| 13 | Call / FATHER | 2D profil | 2D profil | 2D profil | Chapelle technique / FATHER en trois étapes / Navigation Auriga |
| 14 | Course de Purvis | 2D profil | 2.5D profondeur | 2D profil | Accès Betty / Course avec Purvis / Confrontation Wren |
| 15 | La ruche | 2D profil | 2.5D profondeur | 2.5D profondeur | Entrée résinée / Ruche ouverte / meute / Approche royale |
| 16 | Mutation de la Reine | 2.5D profondeur | 2.5D profondeur | 2D profil | Chambre royale / Mutation / panique / Sortie étroite |
| 17 | Naissance du Newborn | 2.5D profondeur | 2.5D profondeur | 2D profil | Chambre de naissance / Zone ouverte Newborn / Fuite de la ruche |
| 18 | Course vers le Betty | 2.5D profondeur | 2D profil | 2.5D profondeur | Poursuite large / Pont cassé / Rampe du Betty |
| 19 | Newborn à bord | 2D profil | 2D profil | 2D profil | Coursive Betty / Compartiment équipage / Approche baie finale |
| 20 | Décompression finale | 2D profil | 2D profil | 2D profil | Sas intérieur / Poignée de maintien / Hublot / décompression |

## 9. Exceptions importantes

### Cuisines noyées — chapitre 10
La zone noyée conserve **intégralement** la physique de nage libre V93. Convertir l’eau en plan beat’em up casserait l’oxygène, la verticalité et la poursuite aquatique.

### Shaft — chapitre 11
Le shaft reste intégralement en profil vertical : trois niveaux, échelles, monte-charge, œufs et Facehuggers reposent sur la lecture haut/bas réelle.

### Betty — chapitre 19
Les coursives sont volontairement étroites. La peur vient du manque d’espace et de la proximité du Newborn ; la profondeur serait contre-productive.

### Airlock — chapitre 20
Aucune profondeur 2.5D. Les trois entailles au sang acide, la poignée, la pression et les six secondes de décompression doivent rester parfaitement lisibles sur un plan.

## 10. Parallaxe et décor

- Chaque salle peut conserver les couches far/mid/foreground existantes.
- En profondeur, le sol reçoit des lignes de perspective à faible opacité et un avant-plan plus lourd.
- Les rails, câbles, rampes et bras mécaniques doivent servir d’occlusion de premier plan, jamais cacher durablement Ripley.
- Les silhouettes interactives ne doivent pas fusionner avec la résine de ruche ou les câbles du Betty.
- Les VFX de vapeur, feu et alarme doivent rester des couches indépendantes, compatibles avec `reducedFlash` V101.

## 11. Asset codex

- Les sprites de personnages restent indépendants des décors.
- Aucun élément d’échelle (échelle métallique, porte, console, hublot) ne doit être peint dans le sprite du personnage.
- Les variantes 2.5D n’exigent pas de nouveaux sprites si les feuilles actuelles supportent correctement la direction ; le runtime applique la projection de perspective.
- Pour des assets futurs plus riches, authorer au minimum profil gauche/droite + face/3-4 avant/3-4 arrière pour les mouvements de profondeur.
- Les ombres au sol doivent être séparées afin de rester cohérentes lorsque l’échelle visuelle change.

## 12. Sauvegarde, Replay et Director

- Le mode courant et la profondeur sont dans `alienResurrectionV102`.
- Replay V98 et Director V99 utilisent la même matrice de vue que la campagne principale.
- Une restauration canonique de Replay/Director ne doit pas transférer une profondeur temporaire vers la campagne canon si le chapitre restauré est en profil.
- Les données V102 ne modifient jamais les choix historiques V92–V99.

## 13. Accessibilité V101 obligatoire

- Manette : View ouvre la console, LB/RB changent d’onglet, B ferme.
- Focus clavier piégé dans la modal quand activé.
- Cibles tactiles agrandies.
- Contraste renforcé, flash réduit et caméra réduite doivent rester compatibles avec les transitions V102.
- Les 12 cues audio sont facultatifs : si les médias n’existent pas, le système utilise les fallbacks synthétiques déjà présents dans le moteur.

## 14. Critères QA d’acceptation

Une salle hybride n’est validée que si :

1. elle est terminable au clavier ;
2. elle est terminable à la manette ;
3. les interactions restent atteignables quel que soit Y ;
4. aucun ennemi ne sort de la bande de profondeur ;
5. la sauvegarde/reprise restaure le bon mode ;
6. un grapple ne force pas une transition de vue ;
7. les dégâts environnementaux ne sont pas annulés par l’esquive ;
8. le passage retour vers le profil remet les acteurs sur un sol valide ;
9. le final Newborn reste 100 % profil 2D ;
10. aucune conversion ne casse les tests V92→V101.

## 15. Anti-patterns interdits

- Changer la perspective toutes les trente secondes « pour faire joli ».
- Utiliser la profondeur dans un couloir où elle n’offre aucun choix.
- Téléporter verticalement Ripley sans couture architecturale.
- Faire dépendre une interaction critique d’un Y exact.
- Convertir le final de décompression en arène 2.5D.
- Placer tous les Xénos sur la même ligne de profondeur.
- Modifier les hitboxes sauvegardées pour simuler la perspective.
- Ajouter un bouton manuel « changer de vue » : la vue doit être une propriété du level design.

## 16. Statut V102

La matrice machine-readable associée est `docs/HYBRID_VIEW_MATRIX_V102.json`. Le runtime V102 applique cette matrice directement ; le Codex n’est donc pas une simple documentation séparée du jeu.