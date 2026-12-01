# CODEX HYBRIDE ALIENS 1986 — V102

## 1. Doctrine

Le DLC Aliens 1986 possède deux présentations parallèles.

- **2D CLASSIQUE** : conserve la mise en scène Gold v100/v101 telle quelle.
- **HYBRIDE** : bascule automatiquement entre SIDE, DEPTH, HYBRID et SETPIECE selon la room courante.
- **F6** bascule entre CLASSIQUE et HYBRIDE pendant un replay MIRE. Le choix est mémorisé localement.
- Le mode hybride ne change ni les 162 objectifs, ni les récompenses, ni la continuité MIRE, ni la difficulté stratégique.

Le but n'est pas de mettre de la profondeur partout. Un couloir étroit, un sas, une scène de tension ou une pièce où la lecture latérale est meilleure reste SIDE. Une rue, un hangar, une salle d'Operations, une landing zone, une ligne de sentry, une nurserie ou un grand volume de ruche utilise la profondeur lorsque cela améliore déplacement, combat ou exploration.

## 2. Grammaire des quatre modes

### SIDE
Vue latérale Gold. Une seule bande. Aucune attaque n'est filtrée par profondeur.

### DEPTH
Plan jouable de type beat'em-up/arcade. A/D déplace horizontalement et W/S déplace vers l'arrière/avant de la scène. Les acteurs au fond sont légèrement réduits et ceux au premier plan légèrement agrandis. Les attaques ne touchent que des cibles suffisamment proches en profondeur.

### HYBRID
Pièce intermédiaire : largeur latérale conservée, mais trois bandes de profondeur permettent contour, exploration et combats courts. Pensé pour portes, intérieurs larges, escorte et transitions SIDE↔DEPTH.

### SETPIECE
Profondeur limitée et caméra plus contrainte pour APC, dropship, P-5000 et sas. Le gameplay principal de la séquence garde la priorité sur la liberté de déplacement.

## 3. Contrôles

- **A / D** : horizontal.
- **W / S** : arrière / avant en DEPTH, HYBRID et SETPIECE.
- **C** : accroupissement.
- **Échelle** : W/S reprend toujours priorité si le personnage grimpe ou se trouve au contact d'une échelle.
- **Coop local** : ↑ / ↓ contrôlent la profondeur du second joueur.
- **F6** : bascule 2D CLASSIQUE ↔ HYBRIDE.
- En véhicule dans une room autorisant la conduite en profondeur, W/S déplace le véhicule sur ses bandes au lieu de déplacer séparément le pilote.

## 4. Caméra et rendu

- SIDE : `side-lock`.
- DEPTH : `arena-depth`.
- HYBRID : `door-hybrid`.
- SETPIECE : `setpiece-track`.

Lors d'un changement de room, les inputs sont brièvement neutralisés, la caméra effectue un blend court et le nouveau mode prend la main. Un blend intermédiaire n'est jamais sérialisé : après chargement, la caméra arrive directement dans l'état valide de la room restaurée.

En profondeur :

1. décor arrière et props structurels ;
2. lignes/bandes de profondeur ;
3. acteurs triés du fond vers le premier plan ;
4. props d'avant-plan (barricades, caisses, résine, œufs, colonnes, wrecks, loader rack) redessinés au-dessus des acteurs si nécessaire.

## 5. Combat et collisions de profondeur

- Chaque acteur possède `aliensDepthV102` entre 0 et 1.
- Les rooms DEPTH/HYBRID/SETPIECE définissent leur intervalle jouable et leur tolérance de frappe.
- Un tir dont le propriétaire se trouve hors tolérance de profondeur n'inflige pas de dégâts à la cible.
- Un Xéno doit rejoindre la bande de sa cible avant de lancer son attaque de mêlée.
- Un projectile ennemi n'est créé que si tireur et cible sont dans une profondeur compatible au moment du tir.
- Les sentry, hazards, objectifs et scripts Gold ne sont pas réécrits : v102 ne court-circuite aucune mécanique v89→v101.

## 6. IA, escouade et Newt

- Les Marines IA suivent progressivement la profondeur du leader avec de petits offsets de formation.
- La chorégraphie v97 reste prioritaire pour cover, clear-zone, brace et autres scènes dirigées.
- Un acteur dans un véhicule, un conduit, une échelle, down ou en interaction critique n'est pas repositionné par la profondeur.
- Newt suit la profondeur de Ripley/du leader lorsqu'elle est escortée ; si elle embarque, elle hérite de la profondeur du véhicule.
- Les règles anti-soft-lock v91 et Gold v100 restent inchangées.

## 7. Véhicules et Reine

### M577
Les phases de percée utilisent SETPIECE avec trois bandes : A/D garde la progression et W/S sert à changer l'axe du véhicule. Les collisions/ram de v89 restent la source réelle des dégâts.

### Dropship
Les séquences de lancement/crash utilisent SETPIECE pour cadrer le véhicule et la zone d'embarquement, sans transformer le dropship en véhicule libre permanent.

### Reine / nurserie
La Reine possède elle aussi une profondeur. Elle rejoint la bande de sa cible avant les attaques rapprochées. Les phases Queen Guard/Queen Rage ont une tolérance plus large afin d'éviter les esquives artificielles par simple changement de bande.

### P-5000 / sas
Le duel est SETPIECE. P-5000 et Reine utilisent une tolérance élargie, mais les dégâts restent ceux de v90. Le coup final `power-loader-airlock` ignore le filtrage de profondeur : le sas reste l'autorité absolue sur la fin du boss.

## 8. Sauvegarde

`aliens1986V102.schema = 102` conserve :

- profil CLASSIQUE/HYBRIDE ;
- room et stage ;
- profondeur joueur / coop / véhicule ;
- profondeurs squad et ennemis ;
- rooms visitées ;
- télémétrie de profondeur.

Ne sont jamais restaurés : blend caméra en cours, verrou input transitoire ou animation de transition. La reprise est donc toujours stable.

## 9. Répartition des 64 rooms

| Chapitre | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| 01 Gateway | SIDE | HYBRID | SIDE | SIDE |
| 02 Sulaco | DEPTH | DEPTH | SIDE | SETPIECE |
| 03 Storm Descent | DEPTH | SETPIECE | DEPTH | HYBRID |
| 04 Hadley's Hope | DEPTH | HYBRID | DEPTH | HYBRID |
| 05 Operations | DEPTH | SIDE | HYBRID | SIDE |
| 06 Processor Hive | SIDE | HYBRID | DEPTH | HYBRID |
| 07 APC Breakout | HYBRID | SETPIECE | SETPIECE | HYBRID |
| 08 Landing Zone | DEPTH | DEPTH | SETPIECE | DEPTH |
| 09 Sentry Corridor | DEPTH | DEPTH | DEPTH | HYBRID |
| 10 Medlab | SIDE | SIDE | HYBRID | SIDE |
| 11 Ceiling Fall | SIDE | HYBRID | DEPTH | HYBRID |
| 12 Remote Pad | DEPTH | SIDE | DEPTH | DEPTH |
| 13 Solo Return | SIDE | HYBRID | HYBRID | DEPTH |
| 14 Queen Nursery | DEPTH | DEPTH | DEPTH | HYBRID |
| 15 Final Descent | HYBRID | DEPTH | DEPTH | SETPIECE |
| 16 Sulaco Airlock | DEPTH | DEPTH | SETPIECE | SETPIECE |

Totaux : **13 SIDE · 26 DEPTH · 17 HYBRID · 8 SETPIECE**. Il existe **48 transitions inter-room internes**, dont **34 changements réels de famille de vue**.

## 10. Règle de production pour toute extension future du DLC

Avant d'ajouter une nouvelle room, déterminer dans cet ordre :

1. lecture optimale de la menace ;
2. besoin réel de profondeur ;
3. risque de confusion de navigation ;
4. présence d'une interaction critique ;
5. compatibilité véhicules/Newt/Reine ;
6. transition d'entrée et de sortie ;
7. sauvegarde/reprise ;
8. fallback SIDE classique.

Une room ne devient jamais DEPTH simplement parce que la profondeur est disponible. Le mode est choisi pour le gameplay, pas pour démontrer la technologie.
