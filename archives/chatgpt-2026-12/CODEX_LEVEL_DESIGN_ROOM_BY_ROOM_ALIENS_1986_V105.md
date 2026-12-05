# ALIENS 1986 — CODEX LEVEL DESIGN ROOM-BY-ROOM V105

Version de référence : **105.0.0 — Room-by-Room Hybrid Layout Pass**  
Autorité supérieure : Codex Hybride v102 + Addendum physique v103 + Codex Parallax/Graphic Families v104.  
But : transformer les 64 rooms Gold en espaces **lisibles, cohérents, traversables, tactiques et cinématographiques**, sans placement arbitraire de props.

---

## 1. Principe absolu

Une room n’est jamais « un fond + des plateformes + des caisses ». Elle doit pouvoir être décrite comme un espace architectural crédible avant même d’y placer le gameplay.

Chaque room v105 possède donc obligatoirement :

1. une **fonction architecturale** ;
2. une route principale compréhensible en moins de 3 secondes ;
3. des routes de profondeur reliées par des ouvertures visibles ;
4. des masses structurelles qui expliquent pourquoi on ne peut pas changer de lane partout ;
5. des couverts intégrés à l’architecture ;
6. des éléments de premier plan servant la profondeur sans cacher le joueur ;
7. un rythme de densité : respiration → information → pression → sortie ;
8. une continuité visuelle avec la room précédente et la suivante ;
9. une sortie physiquement crédible ;
10. au maximum un secret principal, caché par la logique du lieu et non par une « porte flottante ».

Aucun objet ne doit être placé « parce qu’il fallait remplir l’écran ».

---

# 2. Les 17 archétypes de room v105

Les 64 rooms utilisent 17 archétypes. Un archétype fixe la logique spatiale, pas l’apparence exacte.

## 2.1 ORBITAL SUITE
Usage : Gateway / espaces civils orbitaux.  
Lecture : horizontale, propre, calme.  
Architecture : grandes baies, cloisons techniques, medbay civil, consoles de commission.  
Profondeur : faible ; changements de plan rares et toujours expliqués par une cloison ou un passage de service.

## 2.2 CRYO BAY
Usage : Sulaco propre.  
Architecture : cryo racks perpendiculaires au déplacement, couloir d’armurerie, rails de plafond.  
Règle : les racks forment de vrais séparateurs de lane. On change de profondeur uniquement par les allées entre racks.

## 2.3 STORM APPROACH
Usage : extérieur LV-426.  
Architecture : relief, route, balises, floodlights, barrières de vent.  
Règle : la météo ne doit jamais masquer plus de 22 % de la silhouette du joueur pendant plus de 0,8 s.

## 2.4 COLONY STREET
Usage : Hadley’s Hope extérieur/intérieur large.  
Architecture : modules habitat, skybridges, conduites, petits véhicules, façades techniques.  
Règle : chaque façade doit avoir une fonction identifiable : habitation, maintenance, stockage, médical, operations.

## 2.5 OPERATIONS CROSSFIRE
Usage : Operations / défenses improvisées.  
Architecture : cartes murales, consoles, caisses munition, blast doors, câbles pendants.  
Règle : les lignes de tir doivent être lisibles depuis les sentry et les positions Marines.

## 2.6 PROCESSOR GANTRY
Usage : Atmospheric Processor.  
Architecture : colonnes, conduites, passerelles, vannes, cages d’échelle.  
Règle : la verticalité doit être visible avant d’être jouée ; aucune échelle ne doit apparaître sans support logique.

## 2.7 VEHICLE ROAD
Usage : APC / routes larges.  
Architecture : route, barrières, carcasses, fossés, murs de modules.  
Règle : largeur minimale permettant une lecture claire du M577 + deux lanes de menaces. Pas de micro-obstacle décoratif au centre de la trajectoire.

## 2.8 CRASH FIELD
Usage : dropship crash / landing zone.  
Architecture : sections de fuselage, moteur, cargo dispersé, balises cassées.  
Règle : les débris forment des couverts et des canaux, jamais un bruit visuel uniforme.

## 2.9 SENTRY KILLBOX
Usage : chapitre 9.  
Architecture : barricades, sentry, piles de munitions, blast frame.  
Règle : chaque sentry doit avoir une lane identifiable et une profondeur de tir cohérente.

## 2.10 MEDLAB ISOLATION
Usage : Medlab.  
Architecture : vitrage, gurneys, specimen tanks, isolation doors.  
Règle : room serrée. La profondeur existe mais reste comprimée ; les Facehuggers doivent être lisibles malgré la petite taille.

## 2.11 CEILING AMBUSH
Usage : attaque plafond.  
Architecture : plafond technique, grilles, bureaux, consoles, conduits.  
Règle : on doit comprendre visuellement d’où vient la menace verticale avant le premier assaut complet.

## 2.12 REMOTE PLATFORM
Usage : antenne / Bishop / pad.  
Architecture : antenne, boîtiers de contrôle, pad extérieur, garde-corps.  
Règle : horizon très lisible et foreground peu dense afin de garder la lecture de l’approche dropship.

## 2.13 HIVE TUNNEL
Usage : ruche.  
Architecture : métal colonial enseveli sous la résine, ribs, cocons, arches organiques.  
Règle : la géométrie d’origine doit rester déductible. La ruche transforme le lieu ; elle ne crée pas un niveau sans architecture.

## 2.14 NURSERY BASIN
Usage : Queen nursery.  
Architecture : egg fields, royal ribs, ovipositor, colonnes de résine.  
Règle : la Reine doit toujours disposer d’un volume lisible, avec une silhouette dégagée au moins 65 % du temps.

## 2.15 EVAC RUN
Usage : fuite processeur / évacuation.  
Architecture : incendies, sections effondrées, panneaux d’évacuation, landing pad.  
Règle : accélérer le rythme sans transformer la route en slalom arbitraire.

## 2.16 HANGAR ARENA
Usage : Sulaco final avant sas.  
Architecture : trusses, loader rack, cargo, airlock frame, dropship silhouette.  
Règle : centre suffisamment vide pour le duel P-5000 ; les alliés restent aux bords grâce à `clear-zone`.

## 2.17 AIRLOCK FINALE
Usage : décompression finale.  
Architecture : anneau du sas, contrôle latéral, vide spatial visible, warning structures.  
Règle : aucun prop ne doit pouvoir masquer la Reine, le P-5000 ou la commande du sas.

---

# 3. Géométrie de profondeur

## 3.1 Lane ≠ décor

Une lane est une **zone de circulation et de combat**, pas une ligne graphique.

Chaque lane doit posséder :
- une surface lisible ;
- une justification architecturale ;
- un accès depuis une autre lane ;
- au moins un repère visuel distinctif ;
- une largeur visuelle suffisante pour deux acteurs sans superposition constante.

## 3.2 Barrières de lane

Une barrière de lane empêche uniquement le changement de profondeur. Elle ne doit jamais bloquer artificiellement la progression horizontale.

Types autorisés :
- mur habitat ;
- rack cryo ;
- pipe bank ;
- console wall ;
- blast frame ;
- carcasse de véhicule ;
- specimen glass ;
- resin wall / royal rib.

Une barrière doit toujours être visible avant le contact.

## 3.3 Passages inter-lanes

Les changements de profondeur s’effectuent aux :
- portes ;
- allées ;
- rampes ;
- brèches ;
- passages de maintenance ;
- ouvertures organiques ;
- zones ouvertes clairement matérialisées.

Le joueur ne doit jamais deviner qu’un changement de lane est possible uniquement parce que W/S fonctionne.

---

# 4. Couvertures v105

Les covers v105 sont des **points tactiques authorés** reconnus par le système de cover existant.

Règles :
- 2 à 6 covers par room selon densité ;
- distance moyenne 12–24 % de largeur de room ;
- jamais deux covers identiques collés ;
- une cover appartient à une lane ;
- impossible de profiter d’une cover d’une autre lane grâce au filtre v103 ;
- les covers doivent être des objets crédibles : caisse, console, gurney, barricade, rack, valve bank, resin ridge ;
- aucune cover ne doit bloquer la console d’objectif ou le sas.

---

# 5. Secrets

Un secret v105 n’est jamais matérialisé par une « porte bonus » flottante.

Secrets autorisés :
- panneau de service ;
- espace derrière un rack ;
- culvert extérieur ;
- maintenance alley ;
- ceiling service ;
- under-gantry ;
- cargo pocket ;
- service duct ;
- cabinet médical ;
- upper service ;
- platform underdeck ;
- resin crawlspace ;
- royal niche ;
- evac cache ;
- maintenance bay.

Le secret est découvert parce que :
1. la composition donne un indice ;
2. le joueur atteint la bonne lane ;
3. il approche la zone ;
4. le jeu confirme discrètement le passage.

Un secret ne peut jamais être requis pour terminer le chapitre.

---

# 6. Règles de composition graphique héritées du v104

Chaque room utilise les 10 couches :

1. HORIZON
2. MACRO
3. FAR
4. WEATHER
5. MID
6. GAMEPLAY
7. NEAR
8. FOREGROUND
9. LIGHT/VFX
10. GRADE

## Budget d’occlusion

- SIDE : foreground 8–18 % de l’écran.
- DEPTH : 10–22 %.
- HYBRID : 8–20 %.
- SETPIECE : 4–15 %.
- Boss royal : jamais > 12 % sur la silhouette de la Reine.
- Newt : jamais masquée > 0,65 s lors d’une séquence d’escorte active.

## LOD

- FAR : silhouettes et masses, aucune petite signalétique.
- MID : architecture identifiable, pas de micro-détails animés inutiles.
- NEAR : props principaux et lectures gameplay.
- FOREGROUND : éléments graphiques larges et simples ; aucun texte essentiel.

---

# 7. Densité des props

Densité cible par largeur d’écran 1280 px :

- Gateway : 5–8 éléments visuels majeurs.
- Sulaco clean : 6–10.
- Acheron storm : 4–7 structures + météo.
- Hadley : 8–13.
- Operations : 9–14.
- Processor : 10–16, mais répartis verticalement.
- Crash field : 7–12.
- Medlab : 7–11.
- Hive : 9–15, dont au moins 30 % organiques.
- Nursery : 10–18, mais grande zone Reine préservée.
- Hangar final : 6–10, centre dégagé.

La densité n’est jamais uniforme. On alterne :
**dense → respiration → dense → sortie**.

---

# 8. Signalétique

La signalétique doit expliquer l’espace, pas le décorer.

Exemples :
- Hadley : habitat, medlab, operations, maintenance, landing pad.
- Processor : cooling, pressure, maintenance, reactor access.
- Sulaco : cryo, armory, hangar, airlock.

Interdictions :
- panneaux répétés sans logique ;
- textes de développeur ;
- flèches pointant vers une zone inexistante ;
- signalétique flottante non attachée à une surface.

---

# 9. Parallaxe room-by-room

Chaque room doit sélectionner :
- un layer FAR dominant ;
- un MID architectural ;
- un NEAR de contextualisation ;
- un FOREGROUND limité ;
- un layer atmosphérique éventuel.

Un changement de room peut changer le facteur de parallaxe, mais jamais brutalement pendant un blend.

Règle de couture : le bord droit de la room N doit posséder au moins **un motif structurel compatible** avec le bord gauche de la room N+1 : même famille de mur, conduit, skybridge, truss, resin rib ou horizon.

---

# 10. Chapitres 1–16 — application obligatoire

## CH01 Gateway
Archétype dominant : ORBITAL SUITE.  
Très faible densité. Aucune ruine gratuite. La tension vient du vide et des archives, pas des barricades.

## CH02 Sulaco
CRYO BAY.  
Racks et allées structurent les lanes. L’armurerie n’est jamais un simple tas de caisses.

## CH03 Descente / LV-426
STORM APPROACH + VEHICLE ROAD.  
L’horizon Processor reste visible comme landmark récurrent.

## CH04 Hadley’s Hope
COLONY STREET + OPERATIONS CROSSFIRE.  
Les façades doivent correspondre à leur fonction. Routes et conduites doivent avoir une continuité.

## CH05 Operations
OPERATIONS CROSSFIRE / SENTRY logic.  
Les défenses semblent montées à la hâte mais restent tactiquement rationnelles.

## CH06 Processor
PROCESSOR GANTRY + HIVE TUNNEL.  
Le métal industriel doit rester visible sous l’infestation.

## CH07 APC Breakout
VEHICLE ROAD.  
Pas de caisses au milieu de la trajectoire juste pour remplir. Les obstacles sont de vrais blocs routiers, carcasses ou effondrements.

## CH08 Crash / Fortification
CRASH FIELD puis OPERATIONS CROSSFIRE.  
La position du wreck doit expliquer les lignes de cover.

## CH09 Sentry Line
SENTRY KILLBOX.  
Chaque sentry possède un axe, un espace de repli et une réserve visible. Aucune sentry ne vise à travers un mur de lane.

## CH10 Medlab
MEDLAB ISOLATION.  
Couloir serré, vitrage et gurneys. Peu de depth libre, beaucoup de tension rapprochée.

## CH11 Ceiling Attack
CEILING AMBUSH.  
Les plafonds techniques annoncent la menace. Les routes de fuite restent visibles malgré les câbles et la fumée.

## CH12 Bishop Platform
REMOTE PLATFORM.  
Vue dégagée, antenne et pad cohérents. Les ramps expliquent les changements de profondeur.

## CH13 Hive Rescue
HIVE TUNNEL.  
Resin crawlspace possible mais jamais obligatoire. Newt reste lisible dans la route principale.

## CH14 Queen Nursery
NURSERY BASIN.  
La profondeur sert la mise en scène de la Reine. Les œufs ne forment pas un labyrinthe aléatoire.

## CH15 Last Dropship
EVAC RUN → REMOTE PLATFORM.  
Le level design accélère par la longueur des lignes et la destruction, pas par des obstacles absurdes.

## CH16 Sulaco Hangar
HANGAR ARENA → AIRLOCK FINALE.  
Centre de duel libre. Les lanes latérales appartiennent aux alliés/cargo. La commande du sas reste toujours visible et accessible.

---

# 11. Véhicules

## M577
- profondeur autorisée uniquement dans les rooms marquées `vehicleCorridor` ;
- rayon de virage visuel anticipé ;
- aucun petit prop indestructible au centre ;
- les carcasses forment des canaux, pas des chicanes arcade arbitraires.

## P-5000
- arène centrale large ;
- aucun cover ne doit coincer les bras du loader ;
- la Reine doit pouvoir changer de lane ;
- l’airlock reste dans le même système de profondeur ;
- `power-loader-airlock` reste l’autorité de résolution.

---

# 12. IA et navigation

Les Xénos ne changent plus de profondeur partout : les barrières v105 s’appliquent également à eux.

Conséquences recherchées :
- contournement naturel ;
- apparition latérale plus lisible ;
- choke points réels ;
- pression Sentry cohérente ;
- impossibilité de traverser mentalement un rack, vitrage ou mur de résine.

Interdiction : créer un choke point dont le joueur ne peut pas comprendre la sortie.

---

# 13. Cover / hazard / loot

V103 reste l’autorité physique :
- cover uniquement sur la même lane ;
- hazard uniquement sur la même lane ;
- loot uniquement sur la même lane ;
- sentry uniquement sur sa lane ;
- ram véhicule uniquement sur lane compatible.

V105 ajoute la logique spatiale expliquant **où** ces éléments doivent être placés.

---

# 14. QA obligatoire pour chaque room

Chaque room est refusée si une seule condition critique échoue.

### Architecture
- fonction du lieu compréhensible ?
- supports visibles ?
- aucun élément flottant ?
- portes attachées à une structure ?

### Navigation
- route principale visible ?
- passage inter-lane compréhensible ?
- aucune barrière invisible ?
- aucun aller simple involontaire ?

### Combat
- cover accessible sur bonne lane ?
- aucun ennemi protégé par un obstacle visuellement absent ?
- sentry et véhicule ont un corridor logique ?

### Parallaxe
- au moins FAR + MID + foreground lorsque pertinent ?
- foreground respecte budget d’occlusion ?
- aucune couche ne donne l’impression de glisser indépendamment du monde ?

### Story
- objectif principal reste lisible ?
- Newt visible lors des escorts ?
- Reine/P-5000/sas jamais masqués par décor ?

### Sauvegarde
- resume dans la bonne room ?
- depth compatible ?
- secret déjà découvert ne rejoue pas son reveal ?
- transition intermédiaire non restaurée ?

---

# 15. Interdictions absolues v105

1. Porte flottante.
2. Échelle sans surface d’arrivée.
3. Lumens/collectibles formant une ligne artificielle à travers une plateforme.
4. Secret signalé par un objet qui n’existe pas dans le langage graphique de la zone.
5. Caisses placées au hasard tous les 200 px.
6. Architecture qui change de matériau sans transition.
7. Foreground cachant constamment le joueur.
8. Décor de ruche sans structure coloniale sous-jacente quand le lieu est Hadley/Processor.
9. Sentry sans lane de tir.
10. M577 coincé par de petits props.
11. Reine enfermée par un cover ou une barrière décorative.
12. Sas masqué ou placé hors structure.
13. Objet de gameplay uniquement décoratif alors que son apparence promet une interaction évidente.
14. Interaction obligatoire située sur une autre lane sans passage visible.
15. Transition de room déclenchée au milieu d’un obstacle.

---

# 16. Définition d’une room Gold v105

Une room Gold v105 doit être capable de répondre « oui » à toutes ces questions :

- Je comprends où je suis sans lire le HUD ?
- Je comprends où aller ?
- Je comprends pourquoi je ne peux pas changer de lane ici ?
- Je vois où je pourrai changer de lane ?
- Les props appartiennent-ils tous à cette fonction architecturale ?
- Le parallaxe renforce-t-il la profondeur au lieu de la brouiller ?
- Les covers correspondent-ils aux positions de combat ?
- Le foreground cadre-t-il la scène sans la cacher ?
- Une capture sans HUD ressemble-t-elle à un lieu, pas à un éditeur de niveau ?
- Un joueur qui revient après 10 minutes retrouve-t-il immédiatement son orientation ?

Si une réponse est non, la room n’est pas Gold.

---

# 17. Contrat d’évolution

Toute future extension Aliens 1986 doit :
1. choisir une famille graphique v104 ;
2. choisir ou créer un archétype spatial v105 ;
3. déclarer ses lanes ;
4. déclarer ses barrières et ouvertures ;
5. déclarer ses covers ;
6. déclarer son secret éventuel ;
7. respecter les slots FAR/MID/FOREGROUND ;
8. passer la QA architecture/navigation/combat/parallaxe/story/save.

La génération automatique peut proposer un brouillon, mais **aucune room ne doit être validée uniquement par placement procédural**.

