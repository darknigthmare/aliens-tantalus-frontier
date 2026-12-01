# CODEX LEVEL DESIGN & PARALLAX — ALIENS 1986 v104

**Statut :** obligatoire pour toute nouvelle room, variante, replay ou extension du DLC *Aliens 1986*.

**But :** faire disparaître l'effet « niveau web / rectangles posés » et imposer un langage visuel de vrai jeu 2D/2.5D d'action-horreur : profondeur lisible, espaces logiques, silhouettes fortes, décor utile, parallax multi-plans, états du monde cohérents et mise en scène compatible avec le mode hybride v102/v103.

---

## 1. Doctrine générale

Le niveau ne doit jamais être conçu comme « une plateforme jouable + un fond ». Chaque écran est une **composition volumétrique** contenant un monde avant, pendant et après la zone de collision.

Chaque room est construite avec trois questions :

1. **Où suis-je ?** L'architecture, les matériaux, la lumière et le signage doivent suffire à identifier le lieu sans HUD.
2. **Où puis-je jouer ?** Le plan jouable doit rester immédiatement lisible malgré les couches de décor.
3. **Qu'est-ce qui se passe hors du plan jouable ?** Le parallax doit montrer que la colonie, le processeur, la ruche ou le hangar continuent au-delà de l'écran.

Le DLC conserve ses profils de vue : **SIDE / DEPTH / HYBRID / SETPIECE**. Le parallax doit renforcer ces profils, jamais les contredire.

---

## 2. Pipeline graphique : FAR / MID / NEAR / FOREGROUND

Tout élément graphique appartient à un niveau de détail explicite.

| LOD | Usage | Collision | Animation | Alpha typique |
|---|---|---:|---:|---:|
| FAR | horizon, montagnes, planète, silhouettes macro | non | lente/minimale | 0.25–0.70 |
| MID | bâtiments distants, structures secondaires, brouillard | non | légère | 0.35–0.80 |
| NEAR | props non bloquants, tuyaux, câbles, rails | non | possible | 0.45–0.90 |
| GAMEPLAY | plateformes, portes, cover, stations | oui | selon système | 1.00 |
| FOREGROUND | cadres, œufs proches, conduites, jambes de structure | non | légère | 0.18–0.55 |
| VFX | pluie, vapeur, poussière, alarmes, arcs, fumée | non | oui | 0.08–0.70 |

Un asset ne doit pas changer arbitrairement de LOD entre deux rooms voisines. Un même type de tuyau peut avoir plusieurs variantes, mais conserve le même langage de taille, matériau et profondeur.

---

## 3. Parallaxe v104 : 10 couches

Le système v104 autorise dix couches. Toutes les rooms n'ont pas besoin de montrer les dix à pleine intensité, mais leur rôle est fixe.

1. **HORIZON** — 0.025× caméra X. Monde très lointain : étoiles, montagne, planète, ligne de structures.
2. **MACRO** — 0.055×. Silhouette géante : Processor, anneau orbital, hangar, tour, ruche royale.
3. **FAR** — 0.11×. Architecture distante identifiable.
4. **WEATHER** — 0.16×. Pluie, poussière, nuages, brume derrière gameplay.
5. **MID** — 0.28×. Ponts, coursives, modules, nervures de ruche secondaires.
6. **GAMEPLAY** — 1×. Géométrie et collision.
7. **NEAR** — 0.42×. Props proches non collisionnés.
8. **FOREGROUND** — 0.72×. Occlusion partielle et éléments passant devant le joueur.
9. **LIGHT/VFX** — indépendant ou 0.18×. Faisceaux, alarmes, vapeur, particules.
10. **GRADE** — écran. Vignette, scanline légère, coloration spécifique au lieu.

### Règle anti-effet carton

Une scène extérieure doit présenter au minimum **4 couches visibles simultanément**. Une scène intérieure doit en présenter **3**. Une ruche royale ou un set-piece final doit en présenter **5** ou plus.

### Règle d'occlusion

Le premier plan ne doit jamais masquer durablement :
- la tête/torse du joueur ;
- un Facehugger à portée de bond ;
- le point d'interaction principal ;
- le contour de la Reine pendant un télégraphe ;
- le bord d'un trou ou d'une plateforme.

Budget d'occlusion écran :
- exploration : 10–28 % ;
- combat : 8–22 % ;
- horreur/ruche : 18–48 % ;
- boss : 12–34 %.

---

## 4. Familles graphiques v104

### A. Gateway / Orbital Civilian

**Matériaux :** composite peint, métal brossé, polymère médical, verre propre.

**Formes :** arcs, vitrages larges, panneaux civils, consoles de commission, lignes horizontales calmes.

**Palette :** cyan/vert froid, noir spatial, blanc médical, ambre discret.

**Interdits :** rouille lourde, résine, câblage militaire chaotique.

**Parallax :** étoiles → anneau/station → structures civiles → vitres/rails → cadres intérieurs.

### B. Sulaco / Military Clean

**Matériaux :** alliage naval, caoutchouc, verre blindé, peinture utilitaire.

**Formes :** bulkheads, racks, gantries, numéros de baie, rayures de danger.

**État initial :** propre, froid, fonctionnel.

**État final :** emergency red, dommages localisés, débris aspirés vers le sas.

### C. Acheron / Exterior Storm

**Matériaux :** basalte, boue, acier colonie, béton.

**Parallax :** relief noir → Processor macro → habitats → route → pluie/poussière → débris premier plan.

**Météo :** doit cacher partiellement le lointain mais pas le gameplay.

**Silhouette clé :** le Processor doit exister longtemps avant qu'il devienne jouable.

### D. Hadley's Hope / Colony Ruin

**Matériaux :** panneau colonial, acier galvanisé, béton, verre.

**États :** ABANDONED → DAMAGED → BREACHED → BURNING.

**Règle :** chaque nouvelle room doit montrer au moins un indice humain abandonné + un indice de rupture xénomorphe.

### E. Operations / Improvised Defense

**Matériaux :** panneaux blindés, caisses militaires, câbles, soudures.

**Props signature :** blast doors, map wall, lignes sentry, ammo stacks, câbles plafond.

**Composition :** lignes de tir propres ; aucun foreground ne doit masquer une sentry en fonctionnement.

### F. Atmosphere Processor / Industrial

**Matériaux :** acier chauffé, pipework, grating, isolation.

**Parallax :** cooling towers → pipe banks → gantries → vapeur → gameplay → conduites proches.

**Transition vers ruche :** métal visible sous la résine ; la ruche ne remplace pas l'architecture d'un seul coup.

### G. Landing Zone / Crash Field

**Matériaux :** alliage peint, céramique, boue, métal brûlé.

**Silhouettes :** beacon, dropship, wreck, landing lights.

**État :** APPROACH → CRASH → BURNING → EVAC.

### H. Medlab / Clinical Quarantine

**Matériaux :** polymère médical, verre, inox, caoutchouc.

**Valeurs :** murs clairs et froids, ombres nettes, alarmes rouges localisées.

**Règle Facehugger :** la petite silhouette doit rester visible ; ne jamais utiliser de foreground noir au niveau du sol dans une phase Facehugger.

### I. Hive / Resin Conversion

**Matériaux :** résine, slime, membrane, métal enterré.

**Familles :** rib, cocoon, egg cluster, drip, membrane, bone-pipe, organic arch.

**États :** INFESTED → DENSE → ROYAL → BURNED.

**Règle :** toujours conserver 10–25 % de technologie coloniale visible pour rappeler que la ruche s'est construite *dans* le Processor.

### J. Queen Nursery / Royal Architecture

**Formes :** nervures plus larges, arcs royaux, champs d'œufs, ovipositeur, grande silhouette Reine.

**Parallax :** la Reine peut apparaître en macro/far avant son entrée gameplay, mais ne doit jamais être confondue avec son véritable acteur de combat.

### K. Sulaco Emergency / Hangar

**Formes :** trusses, airlock frames, cargo stacks, loader rack, bandes lumineuses rouges.

**Parallax :** étoiles/planète → baie hangar → véhicule/dropship → gameplay → cargo foreground → debris vacuum.

**Règle finale :** au moment du sas, les éléments foreground doivent s'écarter visuellement de l'axe Reine → sas.

---

## 5. États CLEAN → DAMAGED → DESTROYED

Les assets destructibles et les décors doivent utiliser une grammaire commune :

- **CLEAN** : intact, lumière complète, surface lisible.
- **USED** : salissure, condensation, traces d'usage.
- **DAMAGED** : fissure, lampe instable, peinture arrachée, petite fumée.
- **BREACHED** : verre cassé, câble arraché, trou visible, lumière d'urgence.
- **BURNING** : feu/fumée, accent orange.
- **DESTROYED** : silhouette réduite, débris, pas de collision si décor seulement.

Une transition d'état doit garder la silhouette d'origine assez longtemps pour que le joueur reconnaisse le lieu lors d'un retour.

---

## 6. Composition SIDE / DEPTH / HYBRID

### SIDE

- gameplay sur un plan clair ;
- parallax principalement horizontal ;
- foreground limité ;
- portes et couloirs guident naturellement le regard ;
- tension par compression latérale.

### DEPTH

- 3 lanes recommandées ;
- architecture doit matérialiser les bandes : rails, éclairage, grilles, supports ;
- un objet interactif appartient à une lane visible ;
- aucun décor ne doit faire croire qu'une autre lane est traversable s'il n'y a pas de gameplay derrière.

### HYBRID

- SIDE pour couloirs et transitions ;
- DEPTH pour arènes/operations/street/processor/hive ;
- changement de profil sur une porte, un seuil, un ascenseur, un sas, un passage de grille ou une rupture d'architecture identifiable.

### SETPIECE

- règles spéciales explicitement codées ;
- priorité lisibilité boss/vehicle ;
- parallax moins mobile si l'action demande un positionnement précis ;
- aucun effet décoratif ne doit modifier collision, dégâts, lane ou timing.

---

## 7. Géométrie et logique des routes

Chaque grande room doit contenir :

1. une route principale ;
2. un repère de destination lisible ;
3. un point de couverture ou d'observation ;
4. au moins un retour visuel vers la room précédente ;
5. une raison spatiale pour la transition suivante.

Chaque grande mission conserve la doctrine Metroidvania :
- interaction/capacité ;
- raccourci permanent ou route alternative ;
- zone facultative ;
- séquence horreur ;
- séquence action ;
- changement d'état ;
- raison de revisiter ou de comprendre le lieu autrement.

Les portes ne flottent jamais. Elles appartiennent à une paroi, un sas, une cloison, une cage d'ascenseur ou un module architectural.

---

## 8. Signage et orientation

Le signage est diégétique et hiérarchisé :

- **macro** : SULACO / OPERATIONS / MEDLAB / PROCESSOR ;
- **direction** : CONTROL → / HABITAT → / MAINTENANCE → ;
- **danger** : QUARANTINE / AIRLOCK / PRESSURE / SENTRY ;
- **numéro** : SECTOR B-3 / DECK C-4 / LEVEL H-7.

Un écran ne doit pas afficher plus de 3 messages signage majeurs à la fois.

Le texte de décor ne remplace pas l'objectif HUD ; il sert l'orientation et l'immersion.

---

## 9. Éclairage

Chaque room possède :
- une lumière dominante ;
- une lumière d'accent ;
- un niveau de sécurité/emergency ;
- un volume de brouillard ou d'air visible si pertinent.

### Valeurs recommandées

- Gateway : 4500–6000 K visuellement froid/neutre ;
- Sulaco : blanc industriel + accents verts ;
- Acheron : gris/ambre, éclairs froids ;
- Hadley : vert/ambre faible + emergency rouge ;
- Medlab : blanc froid + quarantine rouge ;
- Hive : vert/olive/ambre organique ;
- Hangar final : blanc naval + rouge emergency + vide bleu-noir.

Les flashs ne doivent jamais masquer un télégraphe ennemi.

---

## 10. Parallax extérieur

Pour LV-426, minimum :

1. ciel/tempête ;
2. montagnes ;
3. Processor macro ;
4. structures/habitats lointains ;
5. pluie/poussière ;
6. route gameplay ;
7. débris proches ;
8. lampes/faisceaux ;
9. foreground roches/rails.

Les montagnes ne doivent pas se déplacer à la même vitesse que les bâtiments.

Le Processor ne doit jamais apparaître/disparaître sans raison aux coutures de room.

---

## 11. Parallax intérieur

Minimum 3 plans :

- structure derrière la paroi ou la baie ;
- gameplay ;
- cadre/pipe/câble de premier plan.

Pour Operations/Sulaco : utiliser cadres de bulkhead et câbles.

Pour Medlab : fenêtres, tanks et rails plafond.

Pour Hive : ribs/arcs/œufs en profondeur.

---

## 12. Couvertures et profondeur

Avec la physique v103 :

- cover, sentry, loot, hazard et projectile appartiennent à une profondeur ;
- le décor graphique doit matérialiser cette profondeur ;
- une crate de lane arrière ne doit pas sembler posée sur le joueur en lane avant ;
- une sentry doit avoir une ligne de tir visible compatible avec sa lane.

Répartition recommandée d'une arène DEPTH 3 lanes :

- lane arrière : observation / tir long / route secondaire ;
- lane médiane : route principale ;
- lane avant : cover lourde / risque / flank.

---

## 13. Hordes

Les hordes possèdent des LOD collectifs :

- FAR : silhouettes/masse, pas de collision ;
- MID : groupes simplifiés ;
- GAMEPLAY : acteurs individuels ;
- FOREGROUND : passages rapides non interactifs servant l'échelle.

Ne jamais transformer un décor de horde en ennemi collidable sans télégraphe clair.

---

## 14. Ennemis accrochés et overlays

Pour plafond/mur/cocoon : séparer visuellement :

- **back layer** : résine/ombre/support ;
- **body layer** : créature ;
- **front layer** : câbles/slime/foreground.

Cela évite l'effet « sprite collé sur le mur ».

---

## 15. Familles VFX

Le Codex reconnaît :

- impact ballistic ;
- smartgun tracer ;
- flame/incinerator ;
- acid splash ;
- glass break ;
- metal break ;
- steam ;
- electrical arc ;
- sentry muzzle ;
- APC ram ;
- loader impact ;
- queen royal hit ;
- airlock vacuum ;
- rain/dust ;
- resin burn.

Un VFX possède toujours : source, direction, durée, profondeur et budget alpha.

---

## 16. CSS / UI contract v104

Le CSS ne dessine jamais la géométrie du niveau. Il gère :

- frame du Canvas ;
- toolbar mission ;
- mission log ;
- touch controls ;
- panel DLC ;
- selector Classic/Hybrid ;
- scanlines/grain très léger ;
- thème couleur de la famille graphique ;
- état stable/damaged/critical ;
- responsive ;
- reduced-motion ;
- high contrast.

Le Canvas reste l'autorité visuelle du monde.

### Variables obligatoires

`--aliens86-accent`, `--aliens86-hazard`, `--aliens86-emergency`, `--aliens86-fog`.

Le runtime v104 les met à jour par famille graphique.

---

## 17. Budgets visuels

### Écran combat

- maximum 2 sources de lumière pulsante fortes ;
- maximum 1 grande couche foreground traversant le joueur ;
- maximum 25 % de brouillard opaque sur le plan gameplay ;
- signage principal ≤ 3 ;
- VFX simultanés prioritaires : télégraphe > projectile > impact > décor.

### Écran horreur

- foreground peut monter à 48 % si les menaces restent lisibles ;
- lumière locale plus restreinte ;
- silhouettes FAR/MID peuvent annoncer l'ennemi avant collision.

---

## 18. Déclinaison des 16 chapitres

| Ch. | Famille | Parallax dominant | État |
|---:|---|---|---|
| 01 | Gateway | étoiles + anneau + intérieur civil | CLEAN |
| 02 | Sulaco Clean | bulkheads + cryo/hangar | CLEAN |
| 03 | Acheron Storm | montagnes + Processor + pluie | STORM |
| 04 | Hadley Ruin | habitats + rues + câbles | ABANDONED/DAMAGED |
| 05 | Operations | défenses + cartes + câbles | FORTIFIED |
| 06 | Processor | tours + pipes + vapeur + résine | INFESTED |
| 07 | Acheron/APC | route + relief + silhouettes | STORM |
| 08 | Landing Zone | beacon + dropship + wreck | CRASH/BURNING |
| 09 | Operations Sentry | sentry lines + ammo + corridors | SIEGE |
| 10 | Medlab | verre + tanks + rails | BREACHED |
| 11 | Operations Collapse | plafonds + câbles + brèches | COLLAPSE |
| 12 | Remote Pad | relief + antenne + pluie | EXPOSED |
| 13 | Hive Resin | métal enterré + ribs + cocons | DENSE |
| 14 | Nursery Royal | œufs + royal ribs + Reine macro | ROYAL |
| 15 | Acheron Terminal | pluie + évac + Processor critique | TERMINAL |
| 16 | Sulaco Emergency | hangar + airlock + vide | BREACH/VACUUM |

---

## 19. Tests QA obligatoires

Chaque nouvelle room ou refonte doit avoir :

1. capture à l'entrée ;
2. capture au milieu ;
3. capture en combat ;
4. capture après changement d'état ;
5. test reduced-motion ;
6. test Classic 2D ;
7. test Hybrid ;
8. test 1280×720 ;
9. test viewport mobile ;
10. test que foreground ne masque pas un danger ;
11. test continuité des coutures ;
12. test que les 10 couches ne dérivent pas de la caméra ;
13. test que les props depth-aware v103 restent lisibles ;
14. test screenshot comparatif avant/après.

---

## 20. Interdictions absolues

- portes flottantes ;
- plateformes sans support visuel ;
- route qui se termine contre un décor sans sortie ;
- décor FAR utilisé comme collision ;
- foreground opaque au-dessus d'un Facehugger actif ;
- parallax identique sur toutes les couches ;
- bâtiment visible avant une couture puis absent après ;
- lumière qui ne correspond à aucune source ;
- prop moderne/clean dans une zone déjà détruite sans justification ;
- ruche qui apparaît comme un skin complet sans transition métal→résine ;
- CSS transformant le canvas en carte web ;
- surcharge de HUD permanent ;
- VFX décoratif modifiant gameplay ;
- assets de familles graphiques mélangés sans règle de matériau.

---

## 21. Définition de “room Gold v104”

Une room est Gold si :

- sa famille graphique est identifiable sans HUD ;
- elle utilise au moins 3 couches intérieur / 4 couches extérieur ;
- son plan gameplay est lisible ;
- sa profondeur correspond aux règles v103 ;
- le signage oriente sans spam ;
- les transitions ont une logique architecturale ;
- l'état de dégâts correspond au chapitre ;
- les foregrounds servent l'échelle sans gêner ;
- les captures QA ne montrent aucun rectangle vide ou couture incohérente ;
- Classic et Hybrid restent tous deux jouables.

Ce document devient l'autorité de level design visuel du DLC *Aliens 1986* à partir de v104.

---

## 22. Slots d’assets réels déjà exploitables

v104 n'impose pas un remplacement immédiat de tout l'art existant. Le runtime possède des **slots d'assets par famille graphique** et réutilise d'abord les couches déjà présentes dans Tantalus avant d'employer le fallback procédural.

### Sources déjà compatibles

- **Sulaco / Gateway / intérieurs navals** : `tantalus-mission-far.png`, `tantalus-mission-mid.png`, `tantalus-mission-foreground.png` ;
- **Hadley's Hope / Operations / Medlab / zones coloniales** : `colony-multiroute-far.png`, `colony-multiroute-mid.png`, `colony-multiroute-foreground.png` ;
- **Acheron / Landing Zone / extérieur Processor** : `planet-exterior-far.png`, `planet-exterior-mid.png`, `planet-exterior-foreground.png` ;
- les variantes de zones v56/v57 restent compatibles avec le même contrat FAR/MID/FOREGROUND.

### Règle de migration des futurs assets Aliens dédiés

Pour remplacer progressivement les couches génériques par une direction artistique dédiée :

1. conserver le slot logique (`far`, `mid`, `foreground`) ;
2. garder le point d'ancrage et le facteur de parallaxe du Codex ;
3. ne modifier que le chemin média dans `ALIENS_1986_PARALLAX_ASSET_SLOTS_V104` ;
4. préserver une variante fallback procédurale ;
5. produire au minimum les états `clean`, `damaged` et `destroyed` lorsqu'ils sont pertinents ;
6. pour les éléments attachés à une créature ou un véhicule, fournir si nécessaire `back/body/front` ;
7. vérifier la couture sur trois rooms successives avant publication.

Cette architecture permet donc de remplacer l'art **famille par famille** sans réécrire le level design, les collisions ou le runtime hybride.
