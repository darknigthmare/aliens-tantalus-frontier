# CODEX LEVEL DESIGN ULTRA - ALIEN RESURRECTION V109

## 0. Statut du document
Ce Codex est **normatif** pour MIRE Archive 004. Il remplace l’approche “placeholder + quelques props” par une grammaire complète de construction des 60 segments. Toute future passe visuelle, asset ou gameplay doit préserver ces contraintes avant d’ajouter de nouveaux éléments.

### Chiffres de référence V109
- **layouts** : 60
- **backgroundLayers** : 300
- **backgroundModules** : 2879
- **floorProps** : 554
- **wallProps** : 523
- **ceilingProps** : 342
- **signage** : 212
- **decals** : 798
- **lights** : 406
- **ambientFx** : 272
- **foregroundProps** : 172
- **totalVisualElements** : 6158
- **60 segments / 20 chapitres / 5 couches de fond par segment**.
- **160 règles hybrides cumulées**, dont **72 règles V109 exclusivement level design**.
- Le fond couvre toujours la partie haute du champ de jeu : aucune bande vide, aucun rectangle neutre dominant.

## 1. Objectif visuel général
Le joueur doit reconnaître un secteur en 1-2 secondes, comprendre sa fonction en 2-3 secondes et trouver le chemin principal / objectif sans avoir besoin du HUD. La densité sert l’immersion et le storytelling, jamais la confusion. Le niveau doit ressembler à une **architecture utilisée, entretenue, endommagée puis envahie**, pas à une galerie de sprites alignés.

### Priorités, dans cet ordre
1. Lecture du gameplay et des menaces.
2. Cohérence fonctionnelle de la salle.
3. Continuité narrative entre les trois segments du chapitre.
4. Richesse visuelle et variété de silhouette.
5. Densité décorative.
6. Spectacle / détails secondaires.

## 2. Stack obligatoire des cinq plans de fond
| Plan | Rôle | Vitesse parallax | Contenu attendu | Interdits |
|---|---|---:|---|---|
| Deep shell | donner l’échelle globale | 0.05 | coque, fenêtres, grands volumes, vide spatial | props gameplay, texte lisible |
| Far architecture | former la salle | 0.12 | baies, racks, cellules, vaults, grandes structures | répétition uniforme |
| Service infrastructure | raconter le fonctionnement | 0.24 | tuyaux, rails, fibres, conduites, armatures | éléments sans raccord |
| Functional backing | soutenir le gameplay | 0.38 | consoles, stockage, cloisons, équipements | silhouette trop contrastée derrière Ripley |
| Atmosphere detail | casser la rigidité | 0.52 | câbles, petits rails, brume, détails hauts | occultation longue ou forte |

## 3. Budgets de densité
- Segment profil 2D standard : **58-118 éléments visuels** selon son rôle et sa séquence.
- Segment profondeur 2.5D : **58-140 éléments visuels** ; la densité supplémentaire doit surtout aller au fond et aux lignes non jouées.
- Segment central d’un chapitre : multiplicateur cible **x1.18** avant modificateurs.
- Entrée : **x0.94**, sortie : **x1.00** ; elles doivent orienter le joueur plutôt que chercher la densité maximale.
- Cuisines noyées / shaft / final : multiplicateur réduit **x0.86** pour préserver la précision.
- Aucun segment ne peut utiliser les compteurs comme excuse : si l’image paraît vide ou incohérente, le segment échoue même avec 100 props.

## 4. Répartition des props et zones négatives
- Entrée libre : 0 à 7,5 % de la largeur.
- Sortie libre : 92,5 à 100 %.
- Interaction : rayon de respiration >= 96 px.
- Objectif : rayon de respiration >= 122 px.
- Chemin obligatoire : largeur lisible >= 128 px.
- Ligne 2.5D : largeur perceptive >= 58 px.
- Alterner clusters et respiration toutes les 350-650 unités horizontales.

## 5. Catégories d’ancrage
| Catégorie | Support obligatoire | Peut être solide ? | Exemple |
|---|---|---|---|
| Floor | sol / palette / rail | rarement | caisse, chariot, gurney |
| Wall | panneau / niche / rail | non | écran, plan, locker |
| Ceiling | truss / câble / conduit | non | lampe, bras, rail |
| Foreground | bord de cadre | non | câble, grille, montant |
| Surface decal | surface causale | non | huile, suie, acide, sang |
| Ambient FX | source identifiable | non | vapeur, givre, fumée |

## 6. Règles normatives V109 (LD01-LD72)
### Fonds & profondeur
- **LD01** - Le fond couvre toujours le canvas depuis sa limite haute jusqu’au dessous du plancher ; aucune bande vide n’est tolérée au-dessus d’une salle.
- **LD02** - Chaque segment possède cinq plans visuels distincts : coque profonde, architecture lointaine, infrastructure de service, backing fonctionnel et détail atmosphérique.
- **LD03** - Un fond procédural de secours doit décrire la fonction du lieu ; un simple rectangle uni n’est jamais un fallback acceptable.
- **LD04** - Un même motif de fond ne peut pas se répéter plus de deux fois consécutivement sans variation de taille, rythme ou type.
- **LD05** - Les silhouettes de fond ne doivent jamais concurrencer la silhouette du joueur : contraste maximal derrière Ripley réduit de 20 à 35 %.
- **LD06** - Les points de fuite et lignes structurelles convergent avec la perspective de la salle ; aucun mur, rail ou baie ne flotte sans ancrage.
- **LD07** - Les fonds organiques Hive/Royal utilisent courbes, côtes et membranes ; les fonds militaires utilisent grilles, montants, rails et panneaux orthogonaux.
- **LD08** - Une salle ne peut jamais être remplie uniquement par son background : au moins trois familles de profondeur doivent être visuellement distinctes.

### Densité & rythme
- **LD09** - La densité cible d’un segment standard est comprise entre 58 et 82 éléments visuels utiles ; une arène 2.5D dense peut monter à 92.
- **LD10** - Le noyau d’un chapitre peut être 15 à 25 % plus dense que ses segments d’entrée et de sortie, mais jamais au prix de la lisibilité.
- **LD11** - Les séquences de précision - cuisines noyées, shaft, final - utilisent une densité réduite d’environ 14 % pour préserver les repères de gameplay.
- **LD12** - Chaque segment doit contenir au minimum : cinq couches de fond, six lumières ou équivalent, dix decals et seize props fonctionnels hors fond.
- **LD13** - La densité n’est pas uniforme : alterner amas de props, zones respirantes et point focal toutes les 350 à 650 unités horizontales.
- **LD14** - Aucun segment ne doit présenter plus de 18 % de sa largeur comme paroi fonctionnellement vide sans détail, ouverture, signalétique ou rupture.
- **LD15** - Les avant-plans occultants sont limités et adaptatifs ; ils habillent l’espace sans masquer joueur, objectif ou menace critique.
- **LD16** - Les props répétés doivent changer d’orientation, de taille, de niveau d’usure ou de groupement afin d’éviter l’effet de copie.

### Props & ancrages
- **LD17** - Tout prop de sol possède un ancrage au sol explicite ; aucun crate, chariot, œuf, banc ou corps ne flotte au-dessus de sa surface.
- **LD18** - Tout prop mural possède une logique de fixation : rail, support, panneau, vis, niche, conduit ou cadre visible.
- **LD19** - Tout prop plafond possède un raccord crédible : câble, bras, truss, rail, tuyauterie ou support structurel.
- **LD20** - Les objets interactifs disposent de 96 px de dégagement minimal et ne sont jamais noyés au milieu d’un groupe décoratif dense.
- **LD21** - L’entrée et la sortie conservent chacune une zone de respiration horizontale d’au moins 7,5 % de la largeur du segment.
- **LD22** - Les props de gameplay solides ne doivent pas doubler un obstacle existant en créant une collision invisible ou une impasse.
- **LD23** - La signalétique est fonctionnelle : entrée, objectif, sortie et danger utilisent des messages/positions distincts, jamais du texte décoratif incohérent.
- **LD24** - Un prop ne peut appartenir à une autre fonction de salle sans justification narrative : aucun équipement médical propre au cœur d’une ruche mature, par exemple.

### Cohérence fonctionnelle
- **LD25** - Chaque segment possède une fonction primaire identifiable en moins de deux secondes : dock, cargo, médical, sécurité, FATHER, hive, royal, Betty, etc.
- **LD26** - La fonction primaire dicte matériaux, type de lumière, familles de props, signalétique, état de propreté et niveau de dégradation.
- **LD27** - Les matériaux changent progressivement aux coutures ; une transition métal → résine doit montrer contamination, mélange puis domination organique.
- **LD28** - La dégradation Auriga V96 modifie l’état des mêmes assets : intact, usé, fumant, fissuré ou détruit ; elle ne remplace pas aléatoirement la fonction du lieu.
- **LD29** - Les éléments organiques suivent la logique de la ruche : résine sur angles, sources de chaleur, passages hôtes et volumes protégés ; jamais répartie comme un papier peint uniforme.
- **LD30** - Le Betty doit toujours être reconnaissable à ses plaques rapportées, câbles apparents, lumière plus chaude, notes d’équipage et maintenance improvisée.
- **LD31** - Les laboratoires de clones utilisent verre, surfaces stériles, froid et répétition contrôlée ; les éléments gore sont localisés autour des expériences ratées.
- **LD32** - Les zones d’urgence utilisent dégâts directionnels cohérents avec la fuite : impacts, fumée, corps, câbles et débris doivent raconter un sens de mouvement.

### Navigation & lisibilité
- **LD33** - Un chemin principal reste lisible par contraste, éclairage, lignes de fuite ou signalétique ; les props ne doivent pas devenir eux-mêmes la navigation.
- **LD34** - Aucun objet non interactif ne doit être placé dans un rayon de 122 px autour d’un objectif si sa silhouette peut masquer le prompt ou la cible.
- **LD35** - En profondeur 2.5D, chaque ligne conserve au moins 58 px de largeur lisible et une solution de contournement autour des volumes solides.
- **LD36** - En profil 2D, le premier plan ne peut jamais masquer la trajectoire de saut, une échelle, une prise, un bord mortel ou un Facehugger actif.
- **LD37** - Les props de sol doivent laisser une largeur de marche minimale de 128 px sur la route obligatoire.
- **LD38** - Les portes et coutures reçoivent un cadre visuel avant d’être fonctionnelles : jamais de rectangle de porte flottant sans mur, montant ou sas.
- **LD39** - Un raccourci créé par destruction V108 doit rester visuellement lisible après l’effondrement par débris, éclairage et ouverture de silhouette.
- **LD40** - La signalétique ne contredit jamais la géométrie réelle : aucune flèche vers un mur, une route fermée ou une profondeur inaccessible.

### Lumière / decals / FX
- **LD41** - Chaque segment utilise au moins trois familles lumineuses : éclairage fonctionnel, éclairage de sécurité/état et lumière narrative ou atmosphérique.
- **LD42** - La lumière principale révèle le chemin et les interactions ; la lumière secondaire révèle profondeur et volume ; la lumière d’alerte ne remplace jamais les deux premières.
- **LD43** - Les états normal/emergency/critical/blackout V107 modulent les mêmes fixtures pour préserver la mémoire spatiale.
- **LD44** - En blackout, toute interaction obligatoire conserve un contour, voyant, reflet ou source locale permettant de l’identifier.
- **LD45** - Les decals répondent à une cause : corrosion sous une fuite acide, huile près d’une machine, sang près d’un conflit, suie près d’un incendie.
- **LD46** - Les decals n’utilisent jamais la même orientation et le même motif en série sur une grande paroi.
- **LD47** - Les FX de vapeur, fumée, froid et résine sont localisés autour d’une source crédible et laissent intacte la lecture du joueur.
- **LD48** - Le contraste d’une alarme est concentré sur la menace et les routes, pas sur l’intégralité de l’image à saturation égale.

### Narration environnementale
- **LD49** - Chaque salle raconte au moins un fait sans texte : fonction passée, incident récent, activité humaine, infestation ou urgence.
- **LD50** - Chaque chapitre possède au moins un motif visuel récurrent qui relie ses trois segments : matériau, couleur, symbole, structure ou type de dégâts.
- **LD51** - Les preuves MIRE doivent être placées dans un contexte crédible : poste de travail, corps, terminal, caisse, laboratoire ou zone de sécurité.
- **LD52** - Les traces des personnages suivent leur chronologie : un compagnon ne laisse pas d’équipement ou de blessure dans une zone qu’il n’a pas encore atteinte.
- **LD53** - Les morts historiques modifient ensuite le dressing lorsque pertinent : arme abandonnée, sang, équipement ou espace vide, sans créer de nouvelle interaction canonique.
- **LD54** - Les choix de route V95 doivent être préfigurés visuellement avant leur décision par différences de danger, lumière, propreté et signalétique.
- **LD55** - Les setpieces ont une silhouette propre et ne partagent pas exactement le même set de props que les salles de transition voisines.
- **LD56** - Les salles de repos relatif restent habitées : maintenance, rangement, outils, traces de passage et éclairage fonctionnel remplacent le vide artificiel.

### Séquences spécifiques
- **LD57** - Les cuisines noyées conservent des repères fixes visibles avant et après submersion : hottes, lignes de carrelage, rangements et portes.
- **LD58** - Le shaft privilégie lecture verticale : numéros de pont, guides de monte-charge, câbles, paliers et éclairage répétitif servant de mesure de hauteur.
- **LD59** - La ruche augmente sa densité organique par paliers : contamination → tunnel → chambre ouverte → royal ; aucun saut brutal d’un couloir propre à 100 % résine.
- **LD60** - Le final Newborn réduit volontairement le dressing au voisinage du hublot et de la poignée pour maximiser la lecture des trois entailles et de la décompression.
- **LD61** - Le Dock du Betty combine échelle militaire de l’Auriga et bricolage du Betty : grues, clamps, tuyaux, palettes, train de pose et repères d’amarrage.
- **LD62** - FATHER utilise verticales de données, colonnes de refroidissement, fibres et écrans alignés afin de paraître centralisé plutôt qu’une salle de consoles générique.
- **LD63** - Chaque segment doit passer un audit de densité automatique : budget d’éléments, variété, répétitions, zones vides, dégagement des interactions et couverture du fond.
- **LD64** - Chaque capture QA doit montrer au moins un fond complet, un cluster de props, une zone respirante, le chemin principal et la relation avant-plan/arrière-plan.

### QA & critères de rejet
- **LD65** - Une salle échoue la QA si un placeholder générique constitue son élément visuel dominant, même si les compteurs de props sont suffisants.
- **LD66** - Une salle échoue la QA si deux tiers de ses props appartiennent à une seule famille sans justification fonctionnelle.
- **LD67** - Une salle échoue la QA si l’objectif, une porte ou une interaction importante n’est pas repérable en moins de trois secondes sur la capture de test.
- **LD68** - Une salle échoue la QA si le décor présente des objets flottants, traversant un mur, posés devant une porte, ou sans support crédible.
- **LD69** - Une salle échoue la QA si son fond commence sous le haut du champ de jeu et laisse une bande vide ou un rectangle neutre visible.
- **LD70** - Le rapport visuel de version compare au moins un avant/après, trois familles de salles, une zone 2D protégée et la console Codex.
- **LD71** - Les budgets de densité sont des bornes de qualité, pas des quotas à remplir aveuglément ; tout prop doit conserver une raison spatiale ou narrative.
- **LD72** - La validation finale croise données machine-readable, rendu QA et inspection visuelle : aucun compteur automatique ne remplace l’œil humain.

## 7. Grammaire de cohérence
Chaque salle est construite à partir de quatre réponses : **Que faisait cette pièce ? Qui l’utilisait ? Quel incident récent l’a modifiée ? Quel est son état maintenant ?** Si un prop ne répond à aucune de ces questions et n’aide pas la lecture du gameplay, il est supprimé.

### Matériaux
- Ne jamais mélanger arbitrairement sterile-alloy, royal-resin et patch-plate dans la même pièce.
- Une transition de matériau doit être racontée : contamination, réparation, sas, changement de vaisseau ou fonction.
- Les variations “endommagé / critique / blackout” reprennent la même architecture afin de maintenir la mémoire spatiale.

### Répétition
- Deux modules identiques consécutifs maximum sur le même plan.
- Répétition autorisée seulement si elle sert la fonction : rangée de cryo-racks, casiers, cellules, data spines, ribs organiques.
- Toute répétition fonctionnelle reçoit variation de lumière, usure, ouverture, contenu ou silhouette.

## 8. Chapitre par chapitre - fiches normatives
### Clone n°8 - ar01-clone-eight
**Intention :** Stérile, froid, contrôlé, légèrement inhumain. Le décor doit faire sentir la répétition scientifique avant l’horreur.
**Props / décors prioritaires :** Verre médical, gurneys, consoles de diagnostic, bras chirurgicaux, condensation, signalétique bio.
**Interdits / vigilance :** Éviter cargo civil, props Betty, résine mature avant la contamination.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Salle de réveil 8 | profile-2d | entry | clone | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Bloc d’extraction | profile-2d | core | clone | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Observation génétique | profile-2d | exit | clone | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Salle de réveil 8
- **But de gameplay :** Réveil et observation chirurgicale
- **Fonction :** clone / rôle entry / vue profile-2d.
- **Matériaux :** sterile-alloy, frosted-glass, ceramic, wet-steel.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=coolant-riser,sealed-door,surgical-vault,observation-window; far-architecture=observation-window,surgical-vault,sealed-door,coolant-riser; service-infrastructure=coolant-riser,sealed-door,diagnostic-screen,bio-warning; functional-backing=sample-cart,sterile-bin,instrument-case,drain-channel; atmosphere-detail=air-scrubber,cable-tray,sterile-light,coolant-mist.
- **Props sol :** sample-cart, sterile-bin, instrument-case, drain-channel, gurney.
- **Props mur :** bio-warning, sample-cabinet, medical-rail, diagnostic-screen.
- **Props plafond :** air-scrubber, cable-tray, sterile-light, surgical-arm.
- **Signalétique :** restricted-lab, medical-arrow, biohazard, clone-index.
- **Decals :** fluid-stain, scrub-mark, serial-stencil, condensation.
- **Lumières :** status-cyan, surgical-white, cold-strip.
- **FX :** instrument-blink, coolant-mist, glass-condensation.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

#### Segment 2 - Bloc d’extraction
- **But de gameplay :** Tests mnésiques
- **Fonction :** clone / rôle core / vue profile-2d.
- **Matériaux :** sterile-alloy, frosted-glass, ceramic, wet-steel.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=surgical-vault,observation-window,specimen-stack,lab-grid; far-architecture=coolant-riser,lab-grid,specimen-stack,observation-window; service-infrastructure=observation-window,specimen-stack,lab-grid,coolant-riser; functional-backing=bio-warning,sample-cabinet,medical-rail,gurney; atmosphere-detail=air-scrubber,cable-tray,sterile-light,coolant-mist.
- **Props sol :** sterile-bin, instrument-case, drain-channel, gurney, sample-cart.
- **Props mur :** medical-rail, diagnostic-screen, bio-warning, sample-cabinet.
- **Props plafond :** cable-tray, sterile-light, surgical-arm, air-scrubber.
- **Signalétique :** clone-index, restricted-lab, medical-arrow, biohazard.
- **Decals :** fluid-stain, scrub-mark, serial-stencil, condensation.
- **Lumières :** cold-strip, status-cyan, surgical-white.
- **FX :** coolant-mist, glass-condensation, instrument-blink.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

#### Segment 3 - Observation génétique
- **But de gameplay :** Sortie du laboratoire
- **Fonction :** clone / rôle exit / vue profile-2d.
- **Matériaux :** sterile-alloy, frosted-glass, ceramic, wet-steel.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=lab-grid,coolant-riser,sealed-door,surgical-vault; far-architecture=surgical-vault,sealed-door,coolant-riser,lab-grid; service-infrastructure=sealed-door,diagnostic-screen,bio-warning,sample-cabinet; functional-backing=drain-channel,diagnostic-screen,bio-warning,sample-cabinet; atmosphere-detail=air-scrubber,cable-tray,sterile-light,coolant-mist.
- **Props sol :** sterile-bin, instrument-case, drain-channel, gurney, sample-cart.
- **Props mur :** sample-cabinet, medical-rail, diagnostic-screen, bio-warning.
- **Props plafond :** cable-tray, sterile-light, surgical-arm, air-scrubber.
- **Signalétique :** medical-arrow, biohazard, clone-index, restricted-lab.
- **Decals :** scrub-mark, serial-stencil, condensation, fluid-stain.
- **Lumières :** status-cyan, surgical-white, cold-strip.
- **FX :** instrument-blink, coolant-mist, glass-condensation.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

### Le Betty - ar02-betty-docking
**Intention :** Faire comprendre instantanément l’échelle de la baie de l’Auriga et la petitesse bricolée du Betty.
**Props / décors prioritaires :** Grues, clamps, tuyaux, palettes, guide-lights, train de pose, silhouette du Betty au fond.
**Interdits / vigilance :** Ne pas remplir la route centrale ; préserver la lecture du sas et des lignes 2.5D.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Sas Betty | depth-25d | entry | dock | 108 | 49 | 10 | 9 | 6 | 4 | 14 | 7 | 5 |
| 2 | Dock mercenaire | depth-25d | core | dock | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Contrôle douanier | profile-2d | exit | dock | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Sas Betty
- **But de gameplay :** Baie d’arrimage ouverte
- **Fonction :** dock / rôle entry / vue depth-25d.
- **Matériaux :** gunmetal, painted-steel, rubber, oil.
- **Densité :** 108 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=cargo-lift,service-bay,hangar-door,ship-silhouette; far-architecture=gantry-stack,ship-silhouette,hangar-door,service-bay; service-infrastructure=mooring-control,hazard-stripe,fuel-panel,dock-map; functional-backing=mag-clamp,hose-reel,tool-chest,mooring-control; atmosphere-detail=guide-light,vent-truss,dock-haze,engine-vapor.
- **Props sol :** mag-clamp, hose-reel, tool-chest, cargo-pallet, tow-cart.
- **Props mur :** mooring-control, hazard-stripe, fuel-panel, dock-map.
- **Props plafond :** vent-truss, crane-rail, chain-hoist, guide-light.
- **Signalétique :** fuel-warning, airlock-route, dock-number, betty-arrow.
- **Decals :** cargo-stencil, impact-scratch, tire-mark, oil-stain.
- **Lumières :** red-beacon, amber-guide, cool-white.
- **FX :** engine-vapor, sparks-low, dock-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Dock mercenaire
- **But de gameplay :** Manœuvre cargo et équipage
- **Fonction :** dock / rôle core / vue depth-25d.
- **Matériaux :** gunmetal, painted-steel, rubber, oil.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=service-bay,hangar-door,ship-silhouette,gantry-stack; far-architecture=hangar-door,service-bay,cargo-lift,dock-window; service-infrastructure=mooring-control,hazard-stripe,fuel-panel,dock-map; functional-backing=fuel-panel,dock-map,cargo-pallet,tow-cart; atmosphere-detail=engine-vapor,sparks-low,crane-rail,chain-hoist.
- **Props sol :** mag-clamp, hose-reel, tool-chest, cargo-pallet, tow-cart.
- **Props mur :** dock-map, mooring-control, hazard-stripe, fuel-panel.
- **Props plafond :** crane-rail, chain-hoist, guide-light, vent-truss.
- **Signalétique :** dock-number, betty-arrow, fuel-warning, airlock-route.
- **Decals :** tire-mark, oil-stain, cargo-stencil, impact-scratch.
- **Lumières :** red-beacon, amber-guide, cool-white.
- **FX :** engine-vapor, sparks-low, dock-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Contrôle douanier
- **But de gameplay :** Sas militaire
- **Fonction :** dock / rôle exit / vue profile-2d.
- **Matériaux :** gunmetal, painted-steel, rubber, oil.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=hangar-door,ship-silhouette,gantry-stack,dock-window; far-architecture=dock-window,gantry-stack,ship-silhouette,hangar-door; service-infrastructure=hazard-stripe,fuel-panel,dock-map,hangar-door; functional-backing=tool-chest,mooring-control,hazard-stripe,fuel-panel; atmosphere-detail=engine-vapor,sparks-low,crane-rail,chain-hoist.
- **Props sol :** mag-clamp, hose-reel, tool-chest, cargo-pallet, tow-cart.
- **Props mur :** hazard-stripe, fuel-panel, dock-map, mooring-control.
- **Props plafond :** guide-light, vent-truss, crane-rail, chain-hoist.
- **Signalétique :** airlock-route, dock-number, betty-arrow, fuel-warning.
- **Decals :** impact-scratch, tire-mark, oil-stain, cargo-stencil.
- **Lumières :** cool-white, red-beacon, amber-guide.
- **FX :** engine-vapor, sparks-low, dock-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Cargaison vivante - ar03-host-cargo
**Intention :** Un espace industriel dense mais ordonné, avec une lecture froide de “marchandise humaine”.
**Props / décors prioritaires :** Cryo-racks, palettes, caisses scellées, manifestes, sangles, diables de manutention, givre.
**Interdits / vigilance :** Pas d’éclairage chaud du Betty ; éviter le gore gratuit avant les événements.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Cryo-cargo | profile-2d | entry | cargo | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Convoyeur biomédical | depth-25d | core | cargo | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Préparation des hôtes | profile-2d | exit | cargo | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Cryo-cargo
- **But de gameplay :** Cryo-cargo étroit
- **Fonction :** cargo / rôle entry / vue profile-2d.
- **Matériaux :** painted-steel, canvas, polymer, frost.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=container-stack,cryo-wall,forklift-bay,cargo-elevator; far-architecture=cargo-elevator,forklift-bay,cryo-wall,container-stack; service-infrastructure=container-stack,cryo-wall,forklift-bay,cargo-elevator; functional-backing=rack-number,tie-down-panel,security-camera,cargo-crate; atmosphere-detail=cryo-fog,dust-motes,status-blink,load-rail.
- **Props sol :** sealed-drum, pallet, fork-module, strap-bundle, cargo-crate.
- **Props mur :** tie-down-panel, security-camera, manifest-screen, rack-number.
- **Props plafond :** sprinkler-line, cable-loom, load-rail, work-light.
- **Signalétique :** cargo-zone, host-warning, weight-limit, route-arrow.
- **Decals :** floor-number, fork-scrape, crate-mark, frost-patch.
- **Lumières :** work-white, amber-industrial, cold-cryo.
- **FX :** cryo-fog, dust-motes, status-blink.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Convoyeur biomédical
- **But de gameplay :** Zone de manutention
- **Fonction :** cargo / rôle core / vue depth-25d.
- **Matériaux :** painted-steel, canvas, polymer, frost.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=cargo-elevator,security-grille,cargo-rack-depth,container-stack; far-architecture=cargo-elevator,forklift-bay,cryo-wall,container-stack; service-infrastructure=security-grille,manifest-screen,rack-number,tie-down-panel; functional-backing=tie-down-panel,security-camera,cargo-crate,sealed-drum; atmosphere-detail=cable-loom,cryo-fog,dust-motes,status-blink.
- **Props sol :** cargo-crate, sealed-drum, pallet, fork-module, strap-bundle.
- **Props mur :** tie-down-panel, security-camera, manifest-screen, rack-number.
- **Props plafond :** cable-loom, load-rail, work-light, sprinkler-line.
- **Signalétique :** route-arrow, cargo-zone, host-warning, weight-limit.
- **Decals :** floor-number, fork-scrape, crate-mark, frost-patch.
- **Lumières :** work-white, amber-industrial, cold-cryo.
- **FX :** cryo-fog, dust-motes, status-blink.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Préparation des hôtes
- **But de gameplay :** Racks d’hôtes
- **Fonction :** cargo / rôle exit / vue profile-2d.
- **Matériaux :** painted-steel, canvas, polymer, frost.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=cargo-elevator,security-grille,cargo-rack-depth,container-stack; far-architecture=cryo-wall,container-stack,cargo-rack-depth,security-grille; service-infrastructure=forklift-bay,cargo-elevator,security-grille,manifest-screen; functional-backing=tie-down-panel,security-camera,cargo-crate,sealed-drum; atmosphere-detail=status-blink,load-rail,work-light,sprinkler-line.
- **Props sol :** strap-bundle, cargo-crate, sealed-drum, pallet, fork-module.
- **Props mur :** manifest-screen, rack-number, tie-down-panel, security-camera.
- **Props plafond :** sprinkler-line, cable-loom, load-rail, work-light.
- **Signalétique :** host-warning, weight-limit, route-arrow, cargo-zone.
- **Decals :** floor-number, fork-scrape, crate-mark, frost-patch.
- **Lumières :** work-white, amber-industrial, cold-cryo.
- **FX :** dust-motes, status-blink, cryo-fog.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Confinement - ar04-containment
**Intention :** La salle doit raconter la sécurité scientifique qui semble robuste avant la rupture.
**Props / décors prioritaires :** Cellules, verre blindé, consoles sécurité, capteurs, drainage, caméras, panneaux de procédures.
**Interdits / vigilance :** Aucune fissure critique ou résine massive avant la rupture.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Galerie des cellules | profile-2d | entry | containment | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Poste de contrôle xéno | profile-2d | core | containment | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Passerelle d’observation | profile-2d | exit | containment | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Galerie des cellules
- **But de gameplay :** Galerie d’observation
- **Fonction :** containment / rôle entry / vue profile-2d.
- **Matériaux :** armored-glass, steel, polymer, resin.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=security-vault,containment-window,specimen-corridor,blast-frame; far-architecture=observation-gallery,cell-bank,blast-frame,specimen-corridor; service-infrastructure=camera-node,warning-panel,cell-bank,observation-gallery; functional-backing=warning-panel,restraint-frame,service-case,drain-tray; atmosphere-detail=gas-nozzle,glass-fog,scanner-sweep,alarm-pulse.
- **Props sol :** service-case, drain-tray, bio-cart, portable-barrier, restraint-frame.
- **Props mur :** camera-node, warning-panel, cell-status, security-keypad.
- **Props plafond :** armored-light, gas-nozzle, sensor-array, sprinkler-line.
- **Signalétique :** evac-arrow, containment-id, xeno-warning, staff-only.
- **Decals :** cell-number, claw-scratch, fluid-smear, cleaning-mark.
- **Lumières :** amber-ready, clinical-white, security-red.
- **FX :** glass-fog, scanner-sweep, alarm-pulse.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Poste de contrôle xéno
- **But de gameplay :** Cellules de confinement
- **Fonction :** containment / rôle core / vue profile-2d.
- **Matériaux :** armored-glass, steel, polymer, resin.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=containment-window,specimen-corridor,blast-frame,cell-bank; far-architecture=blast-frame,specimen-corridor,containment-window,security-vault; service-infrastructure=blast-frame,cell-status,security-keypad,camera-node; functional-backing=bio-cart,portable-barrier,cell-status,security-keypad; atmosphere-detail=sprinkler-line,armored-light,gas-nozzle,glass-fog.
- **Props sol :** bio-cart, portable-barrier, restraint-frame, service-case, drain-tray.
- **Props mur :** security-keypad, camera-node, warning-panel, cell-status.
- **Props plafond :** gas-nozzle, sensor-array, sprinkler-line, armored-light.
- **Signalétique :** evac-arrow, containment-id, xeno-warning, staff-only.
- **Decals :** fluid-smear, cleaning-mark, cell-number, claw-scratch.
- **Lumières :** clinical-white, security-red, amber-ready.
- **FX :** alarm-pulse, glass-fog, scanner-sweep.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Passerelle d’observation
- **But de gameplay :** Sortie sécurité
- **Fonction :** containment / rôle exit / vue profile-2d.
- **Matériaux :** armored-glass, steel, polymer, resin.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=specimen-corridor,blast-frame,cell-bank,observation-gallery; far-architecture=security-vault,observation-gallery,cell-bank,blast-frame; service-infrastructure=security-keypad,camera-node,warning-panel,cell-bank; functional-backing=drain-tray,bio-cart,portable-barrier,cell-status; atmosphere-detail=sprinkler-line,armored-light,gas-nozzle,glass-fog.
- **Props sol :** bio-cart, portable-barrier, restraint-frame, service-case, drain-tray.
- **Props mur :** warning-panel, cell-status, security-keypad, camera-node.
- **Props plafond :** sprinkler-line, armored-light, gas-nozzle, sensor-array.
- **Signalétique :** staff-only, evac-arrow, containment-id, xeno-warning.
- **Decals :** claw-scratch, fluid-smear, cleaning-mark, cell-number.
- **Lumières :** amber-ready, clinical-white, security-red.
- **FX :** alarm-pulse, glass-fog, scanner-sweep.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Sang acide - ar05-acid-breach
**Intention :** Même architecture que le confinement, mais chaque dégât doit avoir une cause directionnelle.
**Props / décors prioritaires :** Corrosion basse, vapeur, alarmes, verre brisé, résidus de cellule, câbles exposés.
**Interdits / vigilance :** Ne pas transformer la salle en ruine totale : elle doit rester identifiable comme confinement.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Cellule triple | profile-2d | entry | containment | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Plancher corrosif | depth-25d | core | containment | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Conduit de fuite | profile-2d | exit | containment | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Cellule triple
- **But de gameplay :** Observation de cellule
- **Fonction :** containment / rôle entry / vue profile-2d.
- **Matériaux :** armored-glass, steel, polymer, resin.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=blast-frame,cell-bank,observation-gallery,security-vault; far-architecture=specimen-corridor,containment-window,security-vault,observation-gallery; service-infrastructure=cell-status,security-keypad,camera-node,warning-panel; functional-backing=bio-cart,portable-barrier,cell-status,security-keypad; atmosphere-detail=gas-nozzle,glass-fog,scanner-sweep,alarm-pulse.
- **Props sol :** restraint-frame, service-case, drain-tray, bio-cart, portable-barrier.
- **Props mur :** warning-panel, cell-status, security-keypad, camera-node.
- **Props plafond :** armored-light, gas-nozzle, sensor-array, sprinkler-line.
- **Signalétique :** evac-arrow, containment-id, xeno-warning, staff-only.
- **Decals :** cell-number, claw-scratch, fluid-smear, cleaning-mark.
- **Lumières :** security-red, amber-ready, clinical-white.
- **FX :** glass-fog, scanner-sweep, alarm-pulse.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Plancher corrosif
- **But de gameplay :** Rupture et meute
- **Fonction :** containment / rôle core / vue depth-25d.
- **Matériaux :** armored-glass, steel, polymer, resin.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=containment-window,specimen-corridor,blast-frame,cell-bank; far-architecture=containment-window,security-vault,observation-gallery,cell-bank; service-infrastructure=warning-panel,cell-bank,observation-gallery,security-vault; functional-backing=bio-cart,portable-barrier,cell-status,security-keypad; atmosphere-detail=sensor-array,sprinkler-line,armored-light,gas-nozzle.
- **Props sol :** restraint-frame, service-case, drain-tray, bio-cart, portable-barrier.
- **Props mur :** warning-panel, cell-status, security-keypad, camera-node.
- **Props plafond :** sprinkler-line, armored-light, gas-nozzle, sensor-array.
- **Signalétique :** containment-id, xeno-warning, staff-only, evac-arrow.
- **Decals :** fluid-smear, cleaning-mark, cell-number, claw-scratch.
- **Lumières :** amber-ready, clinical-white, security-red.
- **FX :** alarm-pulse, glass-fog, scanner-sweep.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Conduit de fuite
- **But de gameplay :** Évacuation de confinement
- **Fonction :** containment / rôle exit / vue profile-2d.
- **Matériaux :** armored-glass, steel, polymer, resin.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=security-vault,containment-window,specimen-corridor,blast-frame; far-architecture=cell-bank,blast-frame,specimen-corridor,containment-window; service-infrastructure=cell-bank,observation-gallery,security-vault,containment-window; functional-backing=portable-barrier,cell-status,security-keypad,camera-node; atmosphere-detail=sensor-array,sprinkler-line,armored-light,gas-nozzle.
- **Props sol :** restraint-frame, service-case, drain-tray, bio-cart, portable-barrier.
- **Props mur :** cell-status, security-keypad, camera-node, warning-panel.
- **Props plafond :** sprinkler-line, armored-light, gas-nozzle, sensor-array.
- **Signalétique :** containment-id, xeno-warning, staff-only, evac-arrow.
- **Decals :** fluid-smear, cleaning-mark, cell-number, claw-scratch.
- **Lumières :** clinical-white, security-red, amber-ready.
- **FX :** alarm-pulse, glass-fog, scanner-sweep.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Effondrement de la sécurité - ar06-collapse
**Intention :** Montrer l’évacuation chaotique avec une direction claire vers la sortie.
**Props / décors prioritaires :** Bulkheads tordus, incendies, chariots renversés, conduites rompues, panneaux d’évacuation, fumée.
**Interdits / vigilance :** Éviter les débris qui barrent la route obligatoire sans alternative.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Coursive d’évacuation | depth-25d | entry | emergency | 108 | 49 | 10 | 9 | 6 | 4 | 14 | 7 | 5 |
| 2 | Nœud sécurité | profile-2d | core | emergency | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Pont des capsules | depth-25d | exit | emergency | 117 | 54 | 11 | 10 | 6 | 4 | 15 | 8 | 5 |

#### Segment 1 - Coursive d’évacuation
- **But de gameplay :** Évacuation large
- **Fonction :** emergency / rôle entry / vue depth-25d.
- **Matériaux :** scorched-steel, copper, rubber, ash.
- **Densité :** 108 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=ruptured-pipe-wall,sparking-relay,broken-bulkhead,fire-door-depth; far-architecture=broken-bulkhead,sparking-relay,ruptured-pipe-wall,smoke-corridor; service-infrastructure=sparking-relay,broken-console,emergency-map,fire-panel; functional-backing=fallen-beam,hose-loop,maintenance-cart,broken-console; atmosphere-detail=hanging-cable,broken-light,steam-manifold,sprinkler.
- **Props sol :** fallen-beam, hose-loop, maintenance-cart, debris-pile, fire-canister.
- **Props mur :** cut-cable, broken-console, emergency-map, fire-panel.
- **Props plafond :** broken-light, steam-manifold, sprinkler, hanging-cable.
- **Signalétique :** danger-arrow, evac-route, fire-warning, deck-number.
- **Decals :** blood-smear, burn-scar, impact-mark, soot.
- **Lumières :** red-emergency, flicker-white, amber-hazard.
- **FX :** smoke-sheet, steam-burst, spark-rain.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Nœud sécurité
- **But de gameplay :** Ponts brisés
- **Fonction :** emergency / rôle core / vue profile-2d.
- **Matériaux :** scorched-steel, copper, rubber, ash.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=ruptured-pipe-wall,sparking-relay,broken-bulkhead,fire-door-depth; far-architecture=ruptured-pipe-wall,smoke-corridor,collapsed-service-bay,fire-door-depth; service-infrastructure=cut-cable,broken-bulkhead,fire-door-depth,collapsed-service-bay; functional-backing=fire-panel,cut-cable,debris-pile,fire-canister; atmosphere-detail=steam-burst,spark-rain,hanging-cable,broken-light.
- **Props sol :** maintenance-cart, debris-pile, fire-canister, fallen-beam, hose-loop.
- **Props mur :** cut-cable, broken-console, emergency-map, fire-panel.
- **Props plafond :** broken-light, steam-manifold, sprinkler, hanging-cable.
- **Signalétique :** danger-arrow, evac-route, fire-warning, deck-number.
- **Decals :** blood-smear, burn-scar, impact-mark, soot.
- **Lumières :** amber-hazard, red-emergency, flicker-white.
- **FX :** spark-rain, smoke-sheet, steam-burst.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Pont des capsules
- **But de gameplay :** Coursive incendie
- **Fonction :** emergency / rôle exit / vue depth-25d.
- **Matériaux :** scorched-steel, copper, rubber, ash.
- **Densité :** 117 éléments, tier standard, multiplicateur 1.08.
- **Fond :** 5 couches / 54 modules. Familles : deep-shell=sparking-relay,broken-bulkhead,fire-door-depth,collapsed-service-bay; far-architecture=broken-bulkhead,sparking-relay,ruptured-pipe-wall,smoke-corridor; service-infrastructure=sparking-relay,broken-console,emergency-map,fire-panel; functional-backing=broken-console,emergency-map,fire-panel,cut-cable; atmosphere-detail=sprinkler,smoke-sheet,steam-burst,spark-rain.
- **Props sol :** debris-pile, fire-canister, fallen-beam, hose-loop, maintenance-cart.
- **Props mur :** fire-panel, cut-cable, broken-console, emergency-map.
- **Props plafond :** sprinkler, hanging-cable, broken-light, steam-manifold.
- **Signalétique :** evac-route, fire-warning, deck-number, danger-arrow.
- **Decals :** burn-scar, impact-mark, soot, blood-smear.
- **Lumières :** flicker-white, amber-hazard, red-emergency.
- **FX :** spark-rain, smoke-sheet, steam-burst.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Alliance forcée - ar07-join-betty
**Intention :** Lieu humain reconnaissable, capable d’accueillir un combat large sans perdre son identité.
**Props / décors prioritaires :** Bancs, poids, casiers, tapis, miroirs, fontaine, équipements renversés.
**Interdits / vigilance :** Pas de faux props sportifs posés au hasard dans chaque ligne ; garder une logique de zones.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Gymnase | depth-25d | entry | gym | 108 | 49 | 10 | 9 | 6 | 4 | 14 | 7 | 5 |
| 2 | Armurerie auxiliaire | depth-25d | core | gym | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Jonction Betty | depth-25d | exit | gym | 117 | 54 | 11 | 10 | 6 | 4 | 15 | 8 | 5 |

#### Segment 1 - Gymnase
- **But de gameplay :** Entrée gymnase
- **Fonction :** gym / rôle entry / vue depth-25d.
- **Matériaux :** painted-metal, rubber, mesh, glass.
- **Densité :** 108 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=mirror-bank,shower-entry,equipment-rack,gym-depth; far-architecture=equipment-rack,shower-entry,mirror-bank,training-cage; service-infrastructure=mirror-bank,shower-entry,equipment-rack,fitness-chart; functional-backing=training-mat,medicine-ball,towel-bin,fitness-chart; atmosphere-detail=mirror-glint,vent-haze,vent-grid,strip-light.
- **Props sol :** training-mat, medicine-ball, towel-bin, bench-press, weight-tree.
- **Props mur :** team-board, fitness-chart, locker-number, water-station.
- **Props plafond :** pipe-run, vent-grid, strip-light, speaker-box.
- **Signalétique :** locker-section, exit-arrow, medical-point, training-zone.
- **Decals :** sweat-stain, floor-stripe, shoe-mark, chalk-smear.
- **Lumières :** soft-white, locker-strip, emergency-red.
- **FX :** vent-haze, dust-motes, mirror-glint.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Armurerie auxiliaire
- **But de gameplay :** Crossfire central
- **Fonction :** gym / rôle core / vue depth-25d.
- **Matériaux :** painted-metal, rubber, mesh, glass.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=equipment-rack,gym-depth,locker-wall,training-cage; far-architecture=gym-depth,equipment-rack,shower-entry,mirror-bank; service-infrastructure=water-station,team-board,gym-depth,locker-wall; functional-backing=bench-press,weight-tree,training-mat,medicine-ball; atmosphere-detail=speaker-box,pipe-run,dust-motes,mirror-glint.
- **Props sol :** bench-press, weight-tree, training-mat, medicine-ball, towel-bin.
- **Props mur :** locker-number, water-station, team-board, fitness-chart.
- **Props plafond :** pipe-run, vent-grid, strip-light, speaker-box.
- **Signalétique :** medical-point, training-zone, locker-section, exit-arrow.
- **Decals :** chalk-smear, sweat-stain, floor-stripe, shoe-mark.
- **Lumières :** emergency-red, soft-white, locker-strip.
- **FX :** vent-haze, dust-motes, mirror-glint.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Jonction Betty
- **But de gameplay :** Armurerie / ralliement
- **Fonction :** gym / rôle exit / vue depth-25d.
- **Matériaux :** painted-metal, rubber, mesh, glass.
- **Densité :** 117 éléments, tier standard, multiplicateur 1.08.
- **Fond :** 5 couches / 54 modules. Familles : deep-shell=locker-wall,training-cage,mirror-bank,shower-entry; far-architecture=shower-entry,mirror-bank,training-cage,locker-wall; service-infrastructure=locker-number,water-station,team-board,gym-depth; functional-backing=locker-number,water-station,team-board,bench-press; atmosphere-detail=vent-grid,strip-light,speaker-box,pipe-run.
- **Props sol :** training-mat, medicine-ball, towel-bin, bench-press, weight-tree.
- **Props mur :** water-station, team-board, fitness-chart, locker-number.
- **Props plafond :** vent-grid, strip-light, speaker-box, pipe-run.
- **Signalétique :** locker-section, exit-arrow, medical-point, training-zone.
- **Decals :** shoe-mark, chalk-smear, sweat-stain, floor-stripe.
- **Lumières :** emergency-red, soft-white, locker-strip.
- **FX :** vent-haze, dust-motes, mirror-glint.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Les sept précédentes - ar08-clone-lab
**Intention :** Le décor doit porter le malaise narratif sans surcharger la décision du Clone n°7.
**Props / décors prioritaires :** Cuves, gurneys, moniteurs, canisters, drains, froid, verre, éclairage chirurgical.
**Interdits / vigilance :** La zone de décision autour du Clone n°7 reste volontairement dégagée.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Archives clonage | profile-2d | entry | clone | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Salle clones 1–6 | profile-2d | core | clone | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Cuve clone 7 | profile-2d | exit | clone | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Archives clonage
- **But de gameplay :** Galerie des clones
- **Fonction :** clone / rôle entry / vue profile-2d.
- **Matériaux :** sterile-alloy, frosted-glass, ceramic, wet-steel.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=lab-grid,coolant-riser,sealed-door,surgical-vault; far-architecture=lab-grid,specimen-stack,observation-window,surgical-vault; service-infrastructure=observation-window,specimen-stack,lab-grid,coolant-riser; functional-backing=gurney,sample-cart,sterile-bin,instrument-case; atmosphere-detail=glass-condensation,instrument-blink,surgical-arm,air-scrubber.
- **Props sol :** drain-channel, gurney, sample-cart, sterile-bin, instrument-case.
- **Props mur :** sample-cabinet, medical-rail, diagnostic-screen, bio-warning.
- **Props plafond :** surgical-arm, air-scrubber, cable-tray, sterile-light.
- **Signalétique :** clone-index, restricted-lab, medical-arrow, biohazard.
- **Decals :** scrub-mark, serial-stencil, condensation, fluid-stain.
- **Lumières :** status-cyan, surgical-white, cold-strip.
- **FX :** glass-condensation, instrument-blink, coolant-mist.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

#### Segment 2 - Salle clones 1–6
- **But de gameplay :** Clone n°7
- **Fonction :** clone / rôle core / vue profile-2d.
- **Matériaux :** sterile-alloy, frosted-glass, ceramic, wet-steel.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=specimen-stack,lab-grid,coolant-riser,sealed-door; far-architecture=specimen-stack,observation-window,surgical-vault,sealed-door; service-infrastructure=surgical-vault,observation-window,specimen-stack,lab-grid; functional-backing=diagnostic-screen,bio-warning,sample-cabinet,medical-rail; atmosphere-detail=air-scrubber,cable-tray,sterile-light,coolant-mist.
- **Props sol :** sterile-bin, instrument-case, drain-channel, gurney, sample-cart.
- **Props mur :** bio-warning, sample-cabinet, medical-rail, diagnostic-screen.
- **Props plafond :** sterile-light, surgical-arm, air-scrubber, cable-tray.
- **Signalétique :** medical-arrow, biohazard, clone-index, restricted-lab.
- **Decals :** serial-stencil, condensation, fluid-stain, scrub-mark.
- **Lumières :** surgical-white, cold-strip, status-cyan.
- **FX :** glass-condensation, instrument-blink, coolant-mist.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

#### Segment 3 - Cuve clone 7
- **But de gameplay :** Incinerator / décision
- **Fonction :** clone / rôle exit / vue profile-2d.
- **Matériaux :** sterile-alloy, frosted-glass, ceramic, wet-steel.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=specimen-stack,lab-grid,coolant-riser,sealed-door; far-architecture=coolant-riser,lab-grid,specimen-stack,observation-window; service-infrastructure=bio-warning,sample-cabinet,medical-rail,surgical-vault; functional-backing=drain-channel,diagnostic-screen,bio-warning,sample-cabinet; atmosphere-detail=instrument-blink,surgical-arm,air-scrubber,cable-tray.
- **Props sol :** gurney, sample-cart, sterile-bin, instrument-case, drain-channel.
- **Props mur :** bio-warning, sample-cabinet, medical-rail, diagnostic-screen.
- **Props plafond :** air-scrubber, cable-tray, sterile-light, surgical-arm.
- **Signalétique :** clone-index, restricted-lab, medical-arrow, biohazard.
- **Decals :** scrub-mark, serial-stencil, condensation, fluid-stain.
- **Lumières :** surgical-white, cold-strip, status-cyan.
- **FX :** instrument-blink, coolant-mist, glass-condensation.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

### Les hôtes - ar09-host-room
**Intention :** Passer du laboratoire à une urgence médicale improvisée.
**Props / décors prioritaires :** Autodocs, sangles, IV, med-carts, containers biologiques, panneaux de quarantaine.
**Interdits / vigilance :** Ne pas masquer Purvis ni sa route d’escorte par du dressing.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Incubation A | profile-2d | entry | medical | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Incubation B | depth-25d | core | medical | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Salle Purvis | profile-2d | exit | medical | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Incubation A
- **But de gameplay :** Salle médicale
- **Fonction :** medical / rôle entry / vue profile-2d.
- **Matériaux :** sterile-alloy, glass, vinyl, ceramic.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=isolation-door,autodoc-bank,ward-depth,specimen-window; far-architecture=specimen-window,ward-depth,autodoc-bank,isolation-door; service-infrastructure=surgery-wall,med-storage,isolation-door,patient-screen; functional-backing=patient-screen,med-locker,diagnostic-panel,oxygen-panel; atmosphere-detail=surgical-rig,light-boom,air-scrubber,oxygen-line.
- **Props sol :** med-case, gurney, bio-sample-cart, iv-stand, sterile-bin.
- **Props mur :** oxygen-panel, patient-screen, med-locker, diagnostic-panel.
- **Props plafond :** air-scrubber, oxygen-line, surgical-rig, light-boom.
- **Signalétique :** quarantine, triage-arrow, sterile-zone, ward-number.
- **Decals :** cleaning-streak, tape-mark, blood-drop, fluid-stain.
- **Lumières :** medical-white, cyan-status, amber-warning.
- **FX :** sterile-mist, monitor-blink, glass-fog.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

#### Segment 2 - Incubation B
- **But de gameplay :** Libération de Purvis
- **Fonction :** medical / rôle core / vue depth-25d.
- **Matériaux :** sterile-alloy, glass, vinyl, ceramic.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=isolation-door,autodoc-bank,ward-depth,specimen-window; far-architecture=ward-depth,autodoc-bank,isolation-door,med-storage; service-infrastructure=isolation-door,patient-screen,med-locker,diagnostic-panel; functional-backing=bio-sample-cart,iv-stand,sterile-bin,med-case; atmosphere-detail=monitor-blink,glass-fog,surgical-rig,light-boom.
- **Props sol :** med-case, gurney, bio-sample-cart, iv-stand, sterile-bin.
- **Props mur :** patient-screen, med-locker, diagnostic-panel, oxygen-panel.
- **Props plafond :** air-scrubber, oxygen-line, surgical-rig, light-boom.
- **Signalétique :** ward-number, quarantine, triage-arrow, sterile-zone.
- **Decals :** cleaning-streak, tape-mark, blood-drop, fluid-stain.
- **Lumières :** medical-white, cyan-status, amber-warning.
- **FX :** sterile-mist, monitor-blink, glass-fog.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

#### Segment 3 - Salle Purvis
- **But de gameplay :** Sortie escortée
- **Fonction :** medical / rôle exit / vue profile-2d.
- **Matériaux :** sterile-alloy, glass, vinyl, ceramic.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=specimen-window,surgery-wall,med-storage,isolation-door; far-architecture=ward-depth,autodoc-bank,isolation-door,med-storage; service-infrastructure=diagnostic-panel,oxygen-panel,autodoc-bank,ward-depth; functional-backing=diagnostic-panel,oxygen-panel,gurney,bio-sample-cart; atmosphere-detail=glass-fog,surgical-rig,light-boom,air-scrubber.
- **Props sol :** gurney, bio-sample-cart, iv-stand, sterile-bin, med-case.
- **Props mur :** diagnostic-panel, oxygen-panel, patient-screen, med-locker.
- **Props plafond :** light-boom, air-scrubber, oxygen-line, surgical-rig.
- **Signalétique :** sterile-zone, ward-number, quarantine, triage-arrow.
- **Decals :** blood-drop, fluid-stain, cleaning-streak, tape-mark.
- **Lumières :** cyan-status, amber-warning, medical-white.
- **FX :** glass-fog, sterile-mist, monitor-blink.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** hive-egg-cluster, royal-throne.

### Cuisines inondées - ar10-flooded-kitchen
**Intention :** Conserver des repères fixes avant/après submersion afin que l’eau n’efface pas la navigation.
**Props / décors prioritaires :** Hottes, carrelage, rangements, éviers, racks, drains, chariots, flotteurs, lignes de niveau d’eau.
**Interdits / vigilance :** Densité réduite ; aucun premier plan ne masque la nage verticale ou l’oxygène.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Cuisine supérieure | profile-2d | entry | kitchen | 74 | 35 | 6 | 6 | 4 | 3 | 10 | 5 | 3 |
| 2 | Cuisine submergée | profile-2d | core | kitchen | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |
| 3 | Puits de sortie | profile-2d | exit | kitchen | 79 | 38 | 7 | 7 | 4 | 3 | 10 | 5 | 3 |

#### Segment 1 - Cuisine supérieure
- **But de gameplay :** Approche des cuisines
- **Fonction :** kitchen / rôle entry / vue profile-2d.
- **Matériaux :** stainless, tile, rubber, water.
- **Densité :** 74 éléments, tier restrained, multiplicateur 0.81.
- **Fond :** 5 couches / 35 modules. Familles : deep-shell=cold-store,service-window,industrial-sink,kitchen-depth; far-architecture=kitchen-depth,industrial-sink,service-window,cold-store; service-infrastructure=industrial-sink,kitchen-depth,drain-bank,menu-screen; functional-backing=sealed-bin,dish-rack,food-case,drain-grate; atmosphere-detail=steam-haze,reflection-shimmer,extract-hood,pipe-run.
- **Props sol :** food-case, drain-grate, prep-cart, sealed-bin, dish-rack.
- **Props mur :** pressure-gauge, storage-label, water-panel, menu-screen.
- **Props plafond :** fluoro-light, sprinkler-line, extract-hood, pipe-run.
- **Signalétique :** cold-store, flood-warning, route-arrow.
- **Decals :** rust-streak, water-line, food-stain, grease-mark.
- **Lumières :** blue-reflection, fluoro-white, emergency-red.
- **FX :** steam-haze, reflection-shimmer, water-drip.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Cuisine submergée
- **But de gameplay :** Nage verticale / apnée
- **Fonction :** kitchen / rôle core / vue profile-2d.
- **Matériaux :** stainless, tile, rubber, water.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.01.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=industrial-sink,kitchen-depth,drain-bank,galley-wall; far-architecture=industrial-sink,service-window,cold-store,galley-wall; service-infrastructure=pressure-gauge,storage-label,water-panel,galley-wall; functional-backing=pressure-gauge,storage-label,water-panel,prep-cart; atmosphere-detail=steam-haze,reflection-shimmer,extract-hood,pipe-run.
- **Props sol :** prep-cart, sealed-bin, dish-rack, food-case, drain-grate.
- **Props mur :** water-panel, menu-screen, pressure-gauge, storage-label.
- **Props plafond :** extract-hood, pipe-run, fluoro-light, sprinkler-line.
- **Signalétique :** galley-zone, cold-store, flood-warning, route-arrow.
- **Decals :** water-line, food-stain, grease-mark, rust-streak.
- **Lumières :** blue-reflection, fluoro-white, emergency-red.
- **FX :** reflection-shimmer, water-drip, steam-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Puits de sortie
- **But de gameplay :** Sortie et regroupement
- **Fonction :** kitchen / rôle exit / vue profile-2d.
- **Matériaux :** stainless, tile, rubber, water.
- **Densité :** 79 éléments, tier restrained, multiplicateur 0.86.
- **Fond :** 5 couches / 38 modules. Familles : deep-shell=drain-bank,galley-wall,cold-store,service-window; far-architecture=drain-bank,kitchen-depth,industrial-sink,service-window; service-infrastructure=kitchen-depth,drain-bank,menu-screen,pressure-gauge; functional-backing=water-panel,prep-cart,sealed-bin,dish-rack; atmosphere-detail=steam-haze,reflection-shimmer,extract-hood,pipe-run.
- **Props sol :** prep-cart, sealed-bin, dish-rack, food-case, drain-grate.
- **Props mur :** water-panel, menu-screen, pressure-gauge, storage-label.
- **Props plafond :** sprinkler-line, extract-hood, pipe-run, fluoro-light.
- **Signalétique :** galley-zone, cold-store, flood-warning.
- **Decals :** grease-mark, rust-streak, water-line, food-stain.
- **Lumières :** blue-reflection, fluoro-white, emergency-red.
- **FX :** reflection-shimmer, water-drip, steam-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Le monte-charge - ar11-shaft
**Intention :** La répétition verticale sert de mesure de hauteur et de tension.
**Props / décors prioritaires :** Guides d’ascenseur, numéros de pont, câbles, paliers, lampes de maintenance, boîtiers, œufs localisés.
**Interdits / vigilance :** Ne pas introduire de motifs horizontaux qui brouillent la lecture de la montée.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Monte-charge bas | profile-2d | entry | shaft | 74 | 35 | 6 | 6 | 4 | 3 | 10 | 5 | 3 |
| 2 | Nid d’œufs | profile-2d | core | shaft | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |
| 3 | Monte-charge haut | profile-2d | exit | shaft | 79 | 38 | 7 | 7 | 4 | 3 | 10 | 5 | 3 |

#### Segment 1 - Monte-charge bas
- **But de gameplay :** Base du shaft
- **Fonction :** shaft / rôle entry / vue profile-2d.
- **Matériaux :** ribbed-steel, grease, cable, mesh.
- **Densité :** 74 éléments, tier restrained, multiplicateur 0.81.
- **Fond :** 5 couches / 35 modules. Familles : deep-shell=elevator-door,shaft-depth,lift-guide,ladder-bank; far-architecture=shaft-depth,elevator-door,maintenance-grid,service-spine; service-infrastructure=ladder-bank,service-spine,maintenance-grid,elevator-door; functional-backing=debris-small,egg-shell,junction-box,level-number; atmosphere-detail=cable-sway,lift-spark,lift-motor,cable-bundle.
- **Props sol :** debris-small, egg-shell, tool-case, cable-coil, repair-cart.
- **Props mur :** warning-plate, junction-box, level-number, service-panel.
- **Props plafond :** pipe-cross, lift-motor, cable-bundle, work-light.
- **Signalétique :** height-mark, deck-level, lift-warning.
- **Decals :** acid-pit, grease-streak, shoe-mark, scrape.
- **Lumières :** shaft-white, alarm-red, work-amber.
- **FX :** cable-sway, lift-spark, dust-fall.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Nid d’œufs
- **But de gameplay :** Montée œufs/Facehuggers
- **Fonction :** shaft / rôle core / vue profile-2d.
- **Matériaux :** ribbed-steel, grease, cable, mesh.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.01.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=elevator-door,shaft-depth,lift-guide,ladder-bank; far-architecture=elevator-door,maintenance-grid,service-spine,ladder-bank; service-infrastructure=level-number,service-panel,warning-plate,shaft-depth; functional-backing=repair-cart,debris-small,egg-shell,junction-box; atmosphere-detail=work-light,pipe-cross,dust-fall,cable-sway.
- **Props sol :** egg-shell, tool-case, cable-coil, repair-cart, debris-small.
- **Props mur :** junction-box, level-number, service-panel, warning-plate.
- **Props plafond :** work-light, pipe-cross, lift-motor, cable-bundle.
- **Signalétique :** lift-warning, maintenance-arrow, height-mark, deck-level.
- **Decals :** grease-streak, shoe-mark, scrape, acid-pit.
- **Lumières :** shaft-white, alarm-red, work-amber.
- **FX :** dust-fall, cable-sway, lift-spark.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Monte-charge haut
- **But de gameplay :** Monte-charge
- **Fonction :** shaft / rôle exit / vue profile-2d.
- **Matériaux :** ribbed-steel, grease, cable, mesh.
- **Densité :** 79 éléments, tier restrained, multiplicateur 0.86.
- **Fond :** 5 couches / 38 modules. Familles : deep-shell=maintenance-grid,elevator-door,shaft-depth,lift-guide; far-architecture=shaft-depth,elevator-door,maintenance-grid,service-spine; service-infrastructure=elevator-door,junction-box,level-number,service-panel; functional-backing=egg-shell,junction-box,level-number,service-panel; atmosphere-detail=cable-bundle,work-light,pipe-cross,dust-fall.
- **Props sol :** debris-small, egg-shell, tool-case, cable-coil, repair-cart.
- **Props mur :** service-panel, warning-plate, junction-box, level-number.
- **Props plafond :** lift-motor, cable-bundle, work-light, pipe-cross.
- **Signalétique :** maintenance-arrow, height-mark, deck-level.
- **Decals :** shoe-mark, scrape, acid-pit, grease-streak.
- **Lumières :** alarm-red, work-amber, shaft-white.
- **FX :** cable-sway, lift-spark, dust-fall.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Trahison - ar12-betrayal
**Intention :** La salle doit être une zone de contrôle militaire capable de basculer en embuscade.
**Props / décors prioritaires :** Checkpoints, weapon-lockers, caméras, panneaux d’incident, barrières mobiles, vitres blindées.
**Interdits / vigilance :** Conserver des lignes de tir claires et ne pas cacher Wren.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Coursive technique | depth-25d | entry | security | 108 | 49 | 10 | 9 | 6 | 4 | 14 | 7 | 5 |
| 2 | Verrou de Wren | depth-25d | core | security | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Plateforme blessés | profile-2d | exit | security | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Coursive technique
- **But de gameplay :** Coursive de confrontation
- **Fonction :** security / rôle entry / vue depth-25d.
- **Matériaux :** armored-steel, glass, rubber, polymer.
- **Densité :** 108 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=checkpoint-depth,weapon-locker,camera-bank,blast-door; far-architecture=camera-bank,weapon-locker,checkpoint-depth,brig-wall; service-infrastructure=security-hub,brig-wall,checkpoint-depth,weapon-locker; functional-backing=evidence-case,camera-feed,access-panel,incident-board; atmosphere-detail=camera-sweep,dust-motes,camera-array,alarm-light.
- **Props sol :** evidence-case, portable-barrier, ammo-case, security-desk, riot-shield.
- **Props mur :** weapon-status, camera-feed, access-panel, incident-board.
- **Props plafond :** camera-array, alarm-light, cable-tray, sensor-grid.
- **Signalétique :** route-arrow, detention-id, security-zone, authorized-only.
- **Decals :** blood-smear, bullet-mark, shoe-scuff, warning-stripe.
- **Lumières :** security-white, alarm-red, status-green.
- **FX :** screen-scan, camera-sweep, dust-motes.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Verrou de Wren
- **But de gameplay :** Embuscade Wren
- **Fonction :** security / rôle core / vue depth-25d.
- **Matériaux :** armored-steel, glass, rubber, polymer.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=brig-wall,checkpoint-depth,weapon-locker,camera-bank; far-architecture=security-hub,blast-door,camera-bank,weapon-locker; service-infrastructure=incident-board,weapon-status,security-hub,brig-wall; functional-backing=incident-board,weapon-status,portable-barrier,ammo-case; atmosphere-detail=screen-scan,camera-sweep,dust-motes,camera-array.
- **Props sol :** evidence-case, portable-barrier, ammo-case, security-desk, riot-shield.
- **Props mur :** incident-board, weapon-status, camera-feed, access-panel.
- **Props plafond :** sensor-grid, camera-array, alarm-light, cable-tray.
- **Signalétique :** authorized-only, route-arrow, detention-id, security-zone.
- **Decals :** bullet-mark, shoe-scuff, warning-stripe, blood-smear.
- **Lumières :** alarm-red, status-green, security-white.
- **FX :** screen-scan, camera-sweep, dust-motes.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Plateforme blessés
- **But de gameplay :** Retrait vers FATHER
- **Fonction :** security / rôle exit / vue profile-2d.
- **Matériaux :** armored-steel, glass, rubber, polymer.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=brig-wall,checkpoint-depth,weapon-locker,camera-bank; far-architecture=checkpoint-depth,brig-wall,security-hub,blast-door; service-infrastructure=access-panel,incident-board,weapon-status,security-hub; functional-backing=access-panel,incident-board,weapon-status,portable-barrier; atmosphere-detail=camera-sweep,dust-motes,camera-array,alarm-light.
- **Props sol :** portable-barrier, ammo-case, security-desk, riot-shield, evidence-case.
- **Props mur :** incident-board, weapon-status, camera-feed, access-panel.
- **Props plafond :** cable-tray, sensor-grid, camera-array, alarm-light.
- **Signalétique :** detention-id, security-zone, authorized-only, route-arrow.
- **Decals :** shoe-scuff, warning-stripe, blood-smear, bullet-mark.
- **Lumières :** alarm-red, status-green, security-white.
- **FX :** dust-motes, screen-scan, camera-sweep.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Call - ar13-call
**Intention :** Doit paraître centralisé, vertical, intelligent et distinct de toutes les autres salles à consoles.
**Props / décors prioritaires :** Data spines, fibre, coolant columns, logic racks, nav displays, status nodes, canopée de câbles.
**Interdits / vigilance :** Aucune console générique répétée à l’infini ; chaque îlot sert une étape FATHER.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Chapelle | profile-2d | entry | father | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Interface FATHER | profile-2d | core | father | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Relais navigation | profile-2d | exit | father | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Chapelle
- **But de gameplay :** Chapelle technique
- **Fonction :** father / rôle entry / vue profile-2d.
- **Matériaux :** black-alloy, glass, fiber, coolant.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=terminal-bank,fiber-vault,logic-wall,server-depth; far-architecture=server-depth,logic-wall,fiber-vault,terminal-bank; service-infrastructure=server-depth,core-window,system-map,access-plinth; functional-backing=relay-screen,nav-display,data-spine,coolant-column; atmosphere-detail=sensor-boom,data-pulse,coolant-mist,screen-flicker.
- **Props sol :** logic-rack, fiber-coil, service-case, data-spine, coolant-column.
- **Props mur :** access-plinth, relay-screen, nav-display, system-map.
- **Props plafond :** coolant-line, status-light, sensor-boom, cable-canopy.
- **Signalétique :** navigation, restricted-core, route-arrow, father-node.
- **Decals :** service-stencil, coolant-stain, access-number, scuff.
- **Lumières :** data-blue, cool-white, alert-red.
- **FX :** data-pulse, coolant-mist, screen-flicker.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Interface FATHER
- **But de gameplay :** FATHER en trois étapes
- **Fonction :** father / rôle core / vue profile-2d.
- **Matériaux :** black-alloy, glass, fiber, coolant.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=core-window,data-cathedral,terminal-bank,fiber-vault; far-architecture=terminal-bank,data-cathedral,core-window,server-depth; service-infrastructure=terminal-bank,fiber-vault,logic-wall,server-depth; functional-backing=coolant-column,logic-rack,fiber-coil,service-case; atmosphere-detail=coolant-line,status-light,sensor-boom,data-pulse.
- **Props sol :** data-spine, coolant-column, logic-rack, fiber-coil, service-case.
- **Props mur :** relay-screen, nav-display, system-map, access-plinth.
- **Props plafond :** status-light, sensor-boom, cable-canopy, coolant-line.
- **Signalétique :** father-node, navigation, restricted-core, route-arrow.
- **Decals :** coolant-stain, access-number, scuff, service-stencil.
- **Lumières :** cool-white, alert-red, data-blue.
- **FX :** data-pulse, coolant-mist, screen-flicker.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Relais navigation
- **But de gameplay :** Navigation Auriga
- **Fonction :** father / rôle exit / vue profile-2d.
- **Matériaux :** black-alloy, glass, fiber, coolant.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=core-window,data-cathedral,terminal-bank,fiber-vault; far-architecture=logic-wall,fiber-vault,terminal-bank,data-cathedral; service-infrastructure=terminal-bank,fiber-vault,logic-wall,server-depth; functional-backing=nav-display,data-spine,coolant-column,logic-rack; atmosphere-detail=status-light,sensor-boom,data-pulse,coolant-mist.
- **Props sol :** logic-rack, fiber-coil, service-case, data-spine, coolant-column.
- **Props mur :** access-plinth, relay-screen, nav-display, system-map.
- **Props plafond :** coolant-line, status-light, sensor-boom, cable-canopy.
- **Signalétique :** navigation, restricted-core, route-arrow, father-node.
- **Decals :** access-number, scuff, service-stencil, coolant-stain.
- **Lumières :** data-blue, cool-white, alert-red.
- **FX :** data-pulse, coolant-mist, screen-flicker.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Compte à rebours biologique - ar14-purvis
**Intention :** Le décor doit soutenir la vitesse et l’urgence, avec des repères répétables.
**Props / décors prioritaires :** Panneaux de route, incendies localisés, chariots renversés, portes de sécurité, caches médicales.
**Interdits / vigilance :** Pas d’obstacles décoratifs serrés qui ralentissent artificiellement Purvis.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Couloir du Betty | profile-2d | entry | chase | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Sas de verrouillage | depth-25d | core | chase | 137 | 62 | 13 | 11 | 8 | 5 | 18 | 9 | 6 |
| 3 | Accès Purvis | profile-2d | exit | chase | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Couloir du Betty
- **But de gameplay :** Accès Betty
- **Fonction :** chase / rôle entry / vue profile-2d.
- **Matériaux :** scorched-steel, glass, cable, ash.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=collapsed-gantry,escape-tunnel,fire-door-wall,debris-depth; far-architecture=fire-door-wall,escape-tunnel,collapsed-gantry,burning-depth; service-infrastructure=fire-door-wall,debris-depth,sparking-frame,warning-panel; functional-backing=cut-cable,debris-pile,fallen-light,broken-trolley; atmosphere-detail=spark-rain,fire-glow,hanging-cable,broken-light.
- **Props sol :** fuel-canister, cable-whip, debris-pile, fallen-light, broken-trolley.
- **Props mur :** fire-panel, cut-cable, warning-panel, broken-map.
- **Props plafond :** hanging-cable, broken-light, sprinkler, smoke-duct.
- **Signalétique :** betty-route, evac-arrow, deck-number, impact-warning.
- **Decals :** blood-smear, burn-scar, soot, impact-mark.
- **Lumières :** red-emergency, flicker-white, amber-guide.
- **FX :** spark-rain, fire-glow, smoke-sheet.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Sas de verrouillage
- **But de gameplay :** Course avec Purvis
- **Fonction :** chase / rôle core / vue depth-25d.
- **Matériaux :** scorched-steel, glass, cable, ash.
- **Densité :** 137 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=debris-depth,sparking-frame,burning-depth,collapsed-gantry; far-architecture=escape-tunnel,collapsed-gantry,burning-depth,sparking-frame; service-infrastructure=fire-panel,cut-cable,burning-depth,collapsed-gantry; functional-backing=cut-cable,debris-pile,fallen-light,broken-trolley; atmosphere-detail=smoke-duct,smoke-sheet,spark-rain,fire-glow.
- **Props sol :** broken-trolley, fuel-canister, cable-whip, debris-pile, fallen-light.
- **Props mur :** warning-panel, broken-map, fire-panel, cut-cable.
- **Props plafond :** smoke-duct, hanging-cable, broken-light, sprinkler.
- **Signalétique :** impact-warning, betty-route, evac-arrow, deck-number.
- **Decals :** blood-smear, burn-scar, soot, impact-mark.
- **Lumières :** amber-guide, red-emergency, flicker-white.
- **FX :** smoke-sheet, spark-rain, fire-glow.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Accès Purvis
- **But de gameplay :** Confrontation Wren
- **Fonction :** chase / rôle exit / vue profile-2d.
- **Matériaux :** scorched-steel, glass, cable, ash.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=burning-depth,collapsed-gantry,escape-tunnel,fire-door-wall; far-architecture=escape-tunnel,collapsed-gantry,burning-depth,sparking-frame; service-infrastructure=warning-panel,broken-map,fire-panel,cut-cable; functional-backing=warning-panel,broken-map,fire-panel,cut-cable; atmosphere-detail=hanging-cable,broken-light,sprinkler,smoke-duct.
- **Props sol :** fuel-canister, cable-whip, debris-pile, fallen-light, broken-trolley.
- **Props mur :** cut-cable, warning-panel, broken-map, fire-panel.
- **Props plafond :** sprinkler, smoke-duct, hanging-cable, broken-light.
- **Signalétique :** evac-arrow, deck-number, impact-warning, betty-route.
- **Decals :** impact-mark, blood-smear, burn-scar, soot.
- **Lumières :** red-emergency, flicker-white, amber-guide.
- **FX :** fire-glow, smoke-sheet, spark-rain.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### La ruche de l’Auriga - ar15-hive
**Intention :** La contamination augmente par paliers et garde encore des traces de l’Auriga.
**Props / décors prioritaires :** Résine sur angles, cocons, œufs, côtes, mucus, conduits organiques, restes de panneaux militaires.
**Interdits / vigilance :** Éviter le “papier peint résine” uniforme ; garder des poches de métal lisibles.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Galerie résinée | profile-2d | entry | hive | 86 | 42 | 8 | 8 | 5 | 0 | 11 | 6 | 4 |
| 2 | Nid central | depth-25d | core | hive | 132 | 62 | 13 | 11 | 8 | 0 | 18 | 9 | 6 |
| 3 | Puits de capture | depth-25d | exit | hive | 113 | 54 | 11 | 10 | 6 | 0 | 15 | 8 | 5 |

#### Segment 1 - Galerie résinée
- **But de gameplay :** Entrée résinée
- **Fonction :** hive / rôle entry / vue profile-2d.
- **Matériaux :** resin, bone, mucus, acid.
- **Densité :** 86 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=bone-arch,resin-vault,rib-depth,cocoon-wall; far-architecture=bone-arch,egg-shadow,organic-tunnel,cocoon-wall; service-infrastructure=organic-vent,resin-vault,rib-depth,cocoon-wall; functional-backing=acid-scar,resin-node,host-cocoon,membrane; atmosphere-detail=hanging-resin,rib-spine,cocoon-strand,organic-duct.
- **Props sol :** acid-scar, egg-cluster, mucus-pool, bone-cache, resin-mound.
- **Props mur :** membrane, organic-vent, resin-node, host-cocoon.
- **Props plafond :** hanging-resin, rib-spine, cocoon-strand, organic-duct.
- **Signalétique :** aucune - organique.
- **Decals :** claw-gouge, blood-organic, acid-sheen, mucus-trail.
- **Lumières :** amber-organic, emergency-bleed, biolume-dim.
- **FX :** resin-drip, breath-pulse, mist-organic.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

#### Segment 2 - Nid central
- **But de gameplay :** Ruche ouverte / meute
- **Fonction :** hive / rôle core / vue depth-25d.
- **Matériaux :** resin, bone, mucus, acid.
- **Densité :** 132 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=rib-depth,cocoon-wall,organic-tunnel,egg-shadow; far-architecture=rib-depth,resin-vault,bone-arch,egg-shadow; service-infrastructure=bone-arch,resin-node,host-cocoon,membrane; functional-backing=host-cocoon,membrane,organic-vent,egg-cluster; atmosphere-detail=organic-duct,resin-drip,breath-pulse,mist-organic.
- **Props sol :** resin-mound, acid-scar, egg-cluster, mucus-pool, bone-cache.
- **Props mur :** resin-node, host-cocoon, membrane, organic-vent.
- **Props plafond :** cocoon-strand, organic-duct, hanging-resin, rib-spine.
- **Signalétique :** aucune - organique.
- **Decals :** blood-organic, acid-sheen, mucus-trail, claw-gouge.
- **Lumières :** amber-organic, emergency-bleed, biolume-dim.
- **FX :** resin-drip, breath-pulse, mist-organic.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

#### Segment 3 - Puits de capture
- **But de gameplay :** Approche royale
- **Fonction :** hive / rôle exit / vue depth-25d.
- **Matériaux :** resin, bone, mucus, acid.
- **Densité :** 113 éléments, tier standard, multiplicateur 1.08.
- **Fond :** 5 couches / 54 modules. Familles : deep-shell=egg-shadow,bone-arch,resin-vault,rib-depth; far-architecture=resin-vault,bone-arch,egg-shadow,organic-tunnel; service-infrastructure=organic-vent,resin-vault,rib-depth,cocoon-wall; functional-backing=host-cocoon,membrane,organic-vent,egg-cluster; atmosphere-detail=rib-spine,cocoon-strand,organic-duct,resin-drip.
- **Props sol :** acid-scar, egg-cluster, mucus-pool, bone-cache, resin-mound.
- **Props mur :** resin-node, host-cocoon, membrane, organic-vent.
- **Props plafond :** organic-duct, hanging-resin, rib-spine, cocoon-strand.
- **Signalétique :** aucune - organique.
- **Decals :** mucus-trail, claw-gouge, blood-organic, acid-sheen.
- **Lumières :** amber-organic, emergency-bleed, biolume-dim.
- **FX :** resin-drip, breath-pulse, mist-organic.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

### Mutation de la Reine - ar16-queen-birth
**Intention :** Donner une échelle cérémonielle et organique tout en gardant l’arène jouable.
**Props / décors prioritaires :** Royal ribs, cocoon mass, egg throne, membrane, bone-like buttresses, pools, biolume.
**Interdits / vigilance :** Ne pas saturer le centre ; la mutation et les silhouettes doivent dominer.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Antichambre royale | depth-25d | entry | royal | 104 | 49 | 10 | 9 | 6 | 0 | 14 | 7 | 5 |
| 2 | Utérus de la Reine | depth-25d | core | royal | 132 | 62 | 13 | 11 | 8 | 0 | 18 | 9 | 6 |
| 3 | Niche Gediman | profile-2d | exit | royal | 89 | 44 | 8 | 8 | 5 | 0 | 12 | 6 | 4 |

#### Segment 1 - Antichambre royale
- **But de gameplay :** Chambre royale
- **Fonction :** royal / rôle entry / vue depth-25d.
- **Matériaux :** royal-resin, bone, mucus, amber-organic.
- **Densité :** 104 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=egg-throne-depth,queen-rib,cocoon-mass,organic-aperture; far-architecture=royal-vault,bone-cathedral,organic-aperture,cocoon-mass; service-infrastructure=organic-vent,royal-vault,egg-throne-depth,queen-rib; functional-backing=resin-buttress,acid-sheen,royal-node,membrane-fold; atmosphere-detail=organic-haze,royal-spine,hanging-resin,rib-canopy.
- **Props sol :** mucus-pool, bone-altar, resin-buttress, acid-sheen, egg-throne.
- **Props mur :** membrane-fold, host-shell, organic-vent, royal-node.
- **Props plafond :** hanging-resin, rib-canopy, cocoon-strand, royal-spine.
- **Signalétique :** aucune - organique.
- **Decals :** acid-burn, bone-scar, royal-sheen, mucus-trail.
- **Lumières :** biolume-low, blood-red, amber-organic.
- **FX :** organic-haze, breath-pulse, resin-drip.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

#### Segment 2 - Utérus de la Reine
- **But de gameplay :** Mutation / panique
- **Fonction :** royal / rôle core / vue depth-25d.
- **Matériaux :** royal-resin, bone, mucus, amber-organic.
- **Densité :** 132 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=queen-rib,cocoon-mass,organic-aperture,bone-cathedral; far-architecture=queen-rib,egg-throne-depth,royal-vault,bone-cathedral; service-infrastructure=egg-throne-depth,queen-rib,cocoon-mass,organic-aperture; functional-backing=resin-buttress,acid-sheen,royal-node,membrane-fold; atmosphere-detail=breath-pulse,resin-drip,organic-haze,royal-spine.
- **Props sol :** egg-throne, mucus-pool, bone-altar, resin-buttress, acid-sheen.
- **Props mur :** membrane-fold, host-shell, organic-vent, royal-node.
- **Props plafond :** rib-canopy, cocoon-strand, royal-spine, hanging-resin.
- **Signalétique :** aucune - organique.
- **Decals :** bone-scar, royal-sheen, mucus-trail, acid-burn.
- **Lumières :** biolume-low, blood-red, amber-organic.
- **FX :** resin-drip, organic-haze, breath-pulse.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

#### Segment 3 - Niche Gediman
- **But de gameplay :** Sortie étroite
- **Fonction :** royal / rôle exit / vue profile-2d.
- **Matériaux :** royal-resin, bone, mucus, amber-organic.
- **Densité :** 89 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=cocoon-mass,organic-aperture,bone-cathedral,royal-vault; far-architecture=cocoon-mass,queen-rib,egg-throne-depth,royal-vault; service-infrastructure=royal-node,membrane-fold,host-shell,organic-vent; functional-backing=host-shell,organic-vent,egg-throne,mucus-pool; atmosphere-detail=rib-canopy,cocoon-strand,breath-pulse,resin-drip.
- **Props sol :** resin-buttress, acid-sheen, egg-throne, mucus-pool, bone-altar.
- **Props mur :** organic-vent, royal-node, membrane-fold, host-shell.
- **Props plafond :** rib-canopy, cocoon-strand, royal-spine, hanging-resin.
- **Signalétique :** aucune - organique.
- **Decals :** bone-scar, royal-sheen, mucus-trail, acid-burn.
- **Lumières :** amber-organic, biolume-low, blood-red.
- **FX :** breath-pulse, resin-drip, organic-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

### Le Newborn - ar17-newborn
**Intention :** La salle passe de royal à panique ; le décor doit cadrer la silhouette du Newborn.
**Props / décors prioritaires :** Structures royales, membranes déchirées, traces de violence, lumière ambrée qui se brise.
**Interdits / vigilance :** Pas de clutter proche de la zone de naissance ni du chemin de fuite.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Chambre du Newborn | depth-25d | entry | royal | 104 | 49 | 10 | 9 | 6 | 0 | 14 | 7 | 5 |
| 2 | Passage royal | depth-25d | core | royal | 132 | 62 | 13 | 11 | 8 | 0 | 18 | 9 | 6 |
| 3 | Sortie du nid | profile-2d | exit | royal | 89 | 44 | 8 | 8 | 5 | 0 | 12 | 6 | 4 |

#### Segment 1 - Chambre du Newborn
- **But de gameplay :** Chambre de naissance
- **Fonction :** royal / rôle entry / vue depth-25d.
- **Matériaux :** royal-resin, bone, mucus, amber-organic.
- **Densité :** 104 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=organic-aperture,bone-cathedral,royal-vault,egg-throne-depth; far-architecture=royal-vault,bone-cathedral,organic-aperture,cocoon-mass; service-infrastructure=royal-node,membrane-fold,host-shell,organic-vent; functional-backing=bone-altar,resin-buttress,acid-sheen,royal-node; atmosphere-detail=rib-canopy,cocoon-strand,breath-pulse,resin-drip.
- **Props sol :** acid-sheen, egg-throne, mucus-pool, bone-altar, resin-buttress.
- **Props mur :** royal-node, membrane-fold, host-shell, organic-vent.
- **Props plafond :** rib-canopy, cocoon-strand, royal-spine, hanging-resin.
- **Signalétique :** aucune - organique.
- **Decals :** bone-scar, royal-sheen, mucus-trail, acid-burn.
- **Lumières :** amber-organic, biolume-low, blood-red.
- **FX :** organic-haze, breath-pulse, resin-drip.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

#### Segment 2 - Passage royal
- **But de gameplay :** Zone ouverte Newborn
- **Fonction :** royal / rôle core / vue depth-25d.
- **Matériaux :** royal-resin, bone, mucus, amber-organic.
- **Densité :** 132 éléments, tier dense, multiplicateur 1.27.
- **Fond :** 5 couches / 62 modules. Familles : deep-shell=organic-aperture,bone-cathedral,royal-vault,egg-throne-depth; far-architecture=organic-aperture,cocoon-mass,queen-rib,egg-throne-depth; service-infrastructure=royal-node,membrane-fold,host-shell,organic-vent; functional-backing=resin-buttress,acid-sheen,royal-node,membrane-fold; atmosphere-detail=resin-drip,organic-haze,royal-spine,hanging-resin.
- **Props sol :** egg-throne, mucus-pool, bone-altar, resin-buttress, acid-sheen.
- **Props mur :** host-shell, organic-vent, royal-node, membrane-fold.
- **Props plafond :** cocoon-strand, royal-spine, hanging-resin, rib-canopy.
- **Signalétique :** aucune - organique.
- **Decals :** royal-sheen, mucus-trail, acid-burn, bone-scar.
- **Lumières :** blood-red, amber-organic, biolume-low.
- **FX :** resin-drip, organic-haze, breath-pulse.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

#### Segment 3 - Sortie du nid
- **But de gameplay :** Fuite de la ruche
- **Fonction :** royal / rôle exit / vue profile-2d.
- **Matériaux :** royal-resin, bone, mucus, amber-organic.
- **Densité :** 89 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=queen-rib,cocoon-mass,organic-aperture,bone-cathedral; far-architecture=royal-vault,bone-cathedral,organic-aperture,cocoon-mass; service-infrastructure=host-shell,organic-vent,royal-vault,egg-throne-depth; functional-backing=host-shell,organic-vent,egg-throne,mucus-pool; atmosphere-detail=cocoon-strand,breath-pulse,resin-drip,organic-haze.
- **Props sol :** mucus-pool, bone-altar, resin-buttress, acid-sheen, egg-throne.
- **Props mur :** host-shell, organic-vent, royal-node, membrane-fold.
- **Props plafond :** hanging-resin, rib-canopy, cocoon-strand, royal-spine.
- **Signalétique :** aucune - organique.
- **Decals :** mucus-trail, acid-burn, bone-scar, royal-sheen.
- **Lumières :** amber-organic, biolume-low, blood-red.
- **FX :** resin-drip, organic-haze, breath-pulse.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** office-furniture, clean-medical, civilian-cargo.

### Course vers le Betty - ar18-run-to-betty
**Intention :** Le décor sert le mouvement : flèches, rupture, feu et profondeur lisible.
**Props / décors prioritaires :** Débris directionnels, panneaux BETTY, portes feu, câbles, fumée, chariots, lights guides.
**Interdits / vigilance :** Ne jamais faire hésiter sur le sens de la fuite.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Coursive en rupture | depth-25d | entry | chase | 108 | 49 | 10 | 9 | 6 | 4 | 14 | 7 | 5 |
| 2 | Dock principal | profile-2d | core | chase | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Rampe du Betty | depth-25d | exit | chase | 117 | 54 | 11 | 10 | 6 | 4 | 15 | 8 | 5 |

#### Segment 1 - Coursive en rupture
- **But de gameplay :** Poursuite large
- **Fonction :** chase / rôle entry / vue depth-25d.
- **Matériaux :** scorched-steel, glass, cable, ash.
- **Densité :** 108 éléments, tier standard, multiplicateur 1.02.
- **Fond :** 5 couches / 49 modules. Familles : deep-shell=escape-tunnel,fire-door-wall,debris-depth,sparking-frame; far-architecture=debris-depth,fire-door-wall,escape-tunnel,collapsed-gantry; service-infrastructure=burning-depth,collapsed-gantry,escape-tunnel,fire-door-wall; functional-backing=warning-panel,broken-map,fire-panel,cut-cable; atmosphere-detail=fire-glow,hanging-cable,broken-light,sprinkler.
- **Props sol :** debris-pile, fallen-light, broken-trolley, fuel-canister, cable-whip.
- **Props mur :** cut-cable, warning-panel, broken-map, fire-panel.
- **Props plafond :** broken-light, sprinkler, smoke-duct, hanging-cable.
- **Signalétique :** evac-arrow, deck-number, impact-warning, betty-route.
- **Decals :** burn-scar, soot, impact-mark, blood-smear.
- **Lumières :** amber-guide, red-emergency, flicker-white.
- **FX :** spark-rain, fire-glow, smoke-sheet.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Dock principal
- **But de gameplay :** Pont cassé
- **Fonction :** chase / rôle core / vue profile-2d.
- **Matériaux :** scorched-steel, glass, cable, ash.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=sparking-frame,burning-depth,collapsed-gantry,escape-tunnel; far-architecture=collapsed-gantry,burning-depth,sparking-frame,debris-depth; service-infrastructure=collapsed-gantry,escape-tunnel,fire-door-wall,debris-depth; functional-backing=cut-cable,debris-pile,fallen-light,broken-trolley; atmosphere-detail=sprinkler,smoke-duct,smoke-sheet,spark-rain.
- **Props sol :** broken-trolley, fuel-canister, cable-whip, debris-pile, fallen-light.
- **Props mur :** warning-panel, broken-map, fire-panel, cut-cable.
- **Props plafond :** broken-light, sprinkler, smoke-duct, hanging-cable.
- **Signalétique :** evac-arrow, deck-number, impact-warning, betty-route.
- **Decals :** burn-scar, soot, impact-mark, blood-smear.
- **Lumières :** amber-guide, red-emergency, flicker-white.
- **FX :** smoke-sheet, spark-rain, fire-glow.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Rampe du Betty
- **But de gameplay :** Rampe du Betty
- **Fonction :** chase / rôle exit / vue depth-25d.
- **Matériaux :** scorched-steel, glass, cable, ash.
- **Densité :** 117 éléments, tier standard, multiplicateur 1.08.
- **Fond :** 5 couches / 54 modules. Familles : deep-shell=debris-depth,sparking-frame,burning-depth,collapsed-gantry; far-architecture=sparking-frame,debris-depth,fire-door-wall,escape-tunnel; service-infrastructure=warning-panel,broken-map,fire-panel,cut-cable; functional-backing=debris-pile,fallen-light,broken-trolley,fuel-canister; atmosphere-detail=spark-rain,fire-glow,hanging-cable,broken-light.
- **Props sol :** cable-whip, debris-pile, fallen-light, broken-trolley, fuel-canister.
- **Props mur :** broken-map, fire-panel, cut-cable, warning-panel.
- **Props plafond :** hanging-cable, broken-light, sprinkler, smoke-duct.
- **Signalétique :** betty-route, evac-arrow, deck-number, impact-warning.
- **Decals :** impact-mark, blood-smear, burn-scar, soot.
- **Lumières :** flicker-white, amber-guide, red-emergency.
- **FX :** fire-glow, smoke-sheet, spark-rain.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Passager clandestin - ar19-newborn-aboard
**Intention :** Contraste fort avec l’Auriga : plus étroit, plus chaud, plus bricolé, plus personnel.
**Props / décors prioritaires :** Plaques rapportées, notes, outils, weapon racks, câbles apparents, sièges, sacs cargo.
**Interdits / vigilance :** Limiter la densité pendant la chasse Newborn pour préserver la tension.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Soute Betty | profile-2d | entry | betty | 90 | 42 | 8 | 8 | 5 | 4 | 11 | 6 | 4 |
| 2 | Coursive équipage | profile-2d | core | betty | 108 | 51 | 9 | 9 | 6 | 5 | 14 | 7 | 5 |
| 3 | Accès observation | profile-2d | exit | betty | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |

#### Segment 1 - Soute Betty
- **But de gameplay :** Coursive Betty
- **Fonction :** betty / rôle entry / vue profile-2d.
- **Matériaux :** aged-steel, patch-plate, rubber, paint.
- **Densité :** 90 éléments, tier restrained, multiplicateur 0.94.
- **Fond :** 5 couches / 42 modules. Familles : deep-shell=airlock-frame,betty-corridor,patched-bulkhead,crew-locker; far-architecture=patched-bulkhead,betty-corridor,airlock-frame,engine-service; service-infrastructure=patched-bulkhead,crew-locker,pipe-depth,engine-service; functional-backing=seat-frame,ammo-case,crew-note,patch-panel; atmosphere-detail=engine-vibration,steam-haze,light-flicker,exposed-cable.
- **Props sol :** spare-part, seat-frame, ammo-case, tool-box, cargo-bag.
- **Props mur :** route-map, crew-note, patch-panel, weapon-rack.
- **Props plafond :** exposed-cable, pipe-run, work-light, fan-unit.
- **Signalétique :** crew-mark, engine-arrow, airlock-route, warning-note.
- **Decals :** oil-stain, boot-mark, weld-scar, handwritten-mark.
- **Lumières :** status-green, emergency-red, warm-work.
- **FX :** light-flicker, engine-vibration, steam-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Coursive équipage
- **But de gameplay :** Compartiment équipage
- **Fonction :** betty / rôle core / vue profile-2d.
- **Matériaux :** aged-steel, patch-plate, rubber, paint.
- **Densité :** 108 éléments, tier dense, multiplicateur 1.18.
- **Fond :** 5 couches / 51 modules. Familles : deep-shell=crew-locker,pipe-depth,engine-service,airlock-frame; far-architecture=airlock-frame,engine-service,pipe-depth,crew-locker; service-infrastructure=betty-corridor,patched-bulkhead,crew-locker,pipe-depth; functional-backing=route-map,tool-box,cargo-bag,spare-part; atmosphere-detail=fan-unit,engine-vibration,steam-haze,light-flicker.
- **Props sol :** tool-box, cargo-bag, spare-part, seat-frame, ammo-case.
- **Props mur :** crew-note, patch-panel, weapon-rack, route-map.
- **Props plafond :** exposed-cable, pipe-run, work-light, fan-unit.
- **Signalétique :** airlock-route, warning-note, crew-mark, engine-arrow.
- **Decals :** handwritten-mark, oil-stain, boot-mark, weld-scar.
- **Lumières :** status-green, emergency-red, warm-work.
- **FX :** steam-haze, light-flicker, engine-vibration.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Accès observation
- **But de gameplay :** Approche baie finale
- **Fonction :** betty / rôle exit / vue profile-2d.
- **Matériaux :** aged-steel, patch-plate, rubber, paint.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=patched-bulkhead,crew-locker,pipe-depth,engine-service; far-architecture=airlock-frame,engine-service,pipe-depth,crew-locker; service-infrastructure=crew-locker,pipe-depth,engine-service,airlock-frame; functional-backing=weapon-rack,route-map,tool-box,cargo-bag; atmosphere-detail=light-flicker,exposed-cable,pipe-run,work-light.
- **Props sol :** ammo-case, tool-box, cargo-bag, spare-part, seat-frame.
- **Props mur :** route-map, crew-note, patch-panel, weapon-rack.
- **Props plafond :** pipe-run, work-light, fan-unit, exposed-cable.
- **Signalétique :** crew-mark, engine-arrow, airlock-route, warning-note.
- **Decals :** oil-stain, boot-mark, weld-scar, handwritten-mark.
- **Lumières :** emergency-red, warm-work, status-green.
- **FX :** steam-haze, light-flicker, engine-vibration.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

### Décompression - ar20-airlock
**Intention :** Le dressing s’efface au profit du hublot, de la poignée et des trois entailles.
**Props / décors prioritaires :** Pressure gauges, seal arms, tether reel, cold lights, frost, hull map, emergency panel.
**Interdits / vigilance :** Aucun élément décoratif ne doit concurrencer hublot/poignée/Newborn ; priorité absolue à la lecture.

| Segment | Salle | Vue | Rôle | Thème | Éléments | Fond | Sol | Mur | Plafond | Signes | Decals | Lumières | FX |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Baie d’observation | profile-2d | entry | airlock | 74 | 35 | 6 | 6 | 4 | 3 | 10 | 5 | 3 |
| 2 | Hublot externe | profile-2d | core | airlock | 93 | 44 | 8 | 8 | 5 | 4 | 12 | 6 | 4 |
| 3 | Poste de pilotage Betty | profile-2d | exit | airlock | 79 | 38 | 7 | 7 | 4 | 3 | 10 | 5 | 3 |

#### Segment 1 - Baie d’observation
- **But de gameplay :** Sas intérieur
- **Fonction :** airlock / rôle entry / vue profile-2d.
- **Matériaux :** armored-steel, glass, seal-rubber, ice.
- **Densité :** 74 éléments, tier restrained, multiplicateur 0.81.
- **Fond :** 5 couches / 35 modules. Familles : deep-shell=pressure-door,service-lock,vacuum-frame,brace-wall; far-architecture=outer-hull-window,airlock-depth,brace-wall,vacuum-frame; service-infrastructure=airlock-depth,outer-hull-window,pressure-door,service-lock; functional-backing=brace-case,seal-tool,oxygen-pack,tether-reel; atmosphere-detail=pressure-line,seal-arm,cold-light,sensor-array.
- **Props sol :** brace-case, seal-tool, oxygen-pack, tether-reel, drain-grid.
- **Props mur :** pressure-gauge, seal-status, emergency-panel, hull-map.
- **Props plafond :** cold-light, sensor-array, pressure-line, seal-arm.
- **Signalétique :** pressure-zone, harness-point, exit-arrow.
- **Decals :** frost, acid-scar, scrape, pressure-mark.
- **Lumières :** warning-red, status-blue, cold-white.
- **FX :** frost-haze, air-stream, window-glint.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 2 - Hublot externe
- **But de gameplay :** Poignée de maintien
- **Fonction :** airlock / rôle core / vue profile-2d.
- **Matériaux :** armored-steel, glass, seal-rubber, ice.
- **Densité :** 93 éléments, tier standard, multiplicateur 1.01.
- **Fond :** 5 couches / 44 modules. Familles : deep-shell=vacuum-frame,brace-wall,airlock-depth,outer-hull-window; far-architecture=airlock-depth,brace-wall,vacuum-frame,service-lock; service-infrastructure=vacuum-frame,brace-wall,pressure-gauge,seal-status; functional-backing=pressure-gauge,seal-status,emergency-panel,hull-map; atmosphere-detail=frost-haze,air-stream,window-glint,pressure-line.
- **Props sol :** drain-grid, brace-case, seal-tool, oxygen-pack, tether-reel.
- **Props mur :** emergency-panel, hull-map, pressure-gauge, seal-status.
- **Props plafond :** cold-light, sensor-array, pressure-line, seal-arm.
- **Signalétique :** harness-point, exit-arrow, vacuum-warning, pressure-zone.
- **Decals :** acid-scar, scrape, pressure-mark, frost.
- **Lumières :** cold-white, warning-red, status-blue.
- **FX :** air-stream, window-glint, frost-haze.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

#### Segment 3 - Poste de pilotage Betty
- **But de gameplay :** Hublot / décompression
- **Fonction :** airlock / rôle exit / vue profile-2d.
- **Matériaux :** armored-steel, glass, seal-rubber, ice.
- **Densité :** 79 éléments, tier restrained, multiplicateur 0.86.
- **Fond :** 5 couches / 38 modules. Familles : deep-shell=brace-wall,airlock-depth,outer-hull-window,pressure-door; far-architecture=pressure-door,outer-hull-window,airlock-depth,brace-wall; service-infrastructure=pressure-door,service-lock,vacuum-frame,brace-wall; functional-backing=emergency-panel,hull-map,brace-case,seal-tool; atmosphere-detail=pressure-line,seal-arm,cold-light,sensor-array.
- **Props sol :** oxygen-pack, tether-reel, drain-grid, brace-case, seal-tool.
- **Props mur :** hull-map, pressure-gauge, seal-status, emergency-panel.
- **Props plafond :** cold-light, sensor-array, pressure-line, seal-arm.
- **Signalétique :** vacuum-warning, pressure-zone, harness-point.
- **Decals :** frost, acid-scar, scrape, pressure-mark.
- **Lumières :** status-blue, cold-white, warning-red.
- **FX :** window-glint, frost-haze, air-stream.
- **Clairances :** entrée [0, 0.075], sortie [0.925, 1], interaction 96 px, objectif 122 px.
- **Interdits de mix :** royal-organics.

## 9. Règles spécifiques 2D profil
- Les props ne doivent jamais masquer les arcs de saut, échelles, bords mortels, Facehuggers ou interactions.
- L’arrière-plan peut être dense ; le plan de gameplay doit rester plus respirant.
- Les silhouettes de portes sont renforcées par montants, murs et lumière : aucune porte isolée dans le vide.
- La profondeur peut être suggérée par parallax, silhouettes lointaines, fenêtres et architecture, sans créer de faux chemin jouable.

## 10. Règles spécifiques 2.5D
- Les 5 lignes restent visibles par sol, lumière, obstacles et densité différente.
- Les props décoratifs ne remplacent pas les obstacles V103/V104 : ils ne créent pas de collision surprise.
- Avant-plan plus dense sur L1/L5, plus léger sur la ligne objective.
- Les modules de fond suivent le point de fuite ; l’échelle augmente légèrement vers l’avant.

## 11. Lumière & urgence
- Le mode normal est la référence mémorisable. Emergency/critical/blackout modifient cette référence sans changer tous les placements.
- Toujours garder une lumière de chemin, une lumière de volume et une lumière narrative.
- Les projecteurs rouges ne doivent pas écraser le code couleur des interactions.
- Les zones organiques utilisent biolume/ambre en soutien, jamais comme néon uniforme.

## 12. Placeholders et fallbacks
- Un asset absent utilise une construction procédurale cohérente : cadres, rails, panneaux, courbes organiques, racks, tuyaux, fenêtres ou signage.
- Le fallback doit ressembler à une **structure**, pas à un rectangle marqué “placeholder”.
- Les dossiers d’assets futurs reprennent les mêmes familles de noms que la matrice machine-readable ; remplacer un fallback ne doit pas changer la géométrie gameplay.
- Si une future image possède une perspective incompatible avec le segment, conserver le fallback plutôt que forcer l’image.

## 13. Checklist de revue visuelle
- [ ] **QA-01** Fond visible depuis le haut du champ de jeu, sans bande vide.
- [ ] **QA-02** Cinq plans identifiables sans compter le HUD.
- [ ] **QA-03** Fonction de la salle identifiable en moins de 2 s.
- [ ] **QA-04** Chemin principal identifiable en moins de 3 s.
- [ ] **QA-05** Entrée et sortie dégagées.
- [ ] **QA-06** Objectif non masqué.
- [ ] **QA-07** Aucun prop flottant.
- [ ] **QA-08** Aucun prop traversant une porte.
- [ ] **QA-09** Aucune signalétique vers une route inexistante.
- [ ] **QA-10** Aucun motif dominant répété plus de deux fois sans variation.
- [ ] **QA-11** Au moins trois familles de props.
- [ ] **QA-12** Une zone respirante entre deux clusters.
- [ ] **QA-13** Decals liés à une cause.
- [ ] **QA-14** FX liés à une source.
- [ ] **QA-15** Lumières avec rôles distincts.
- [ ] **QA-16** Les props de plafond possèdent un support.
- [ ] **QA-17** Les props muraux possèdent une fixation.
- [ ] **QA-18** Les props de sol touchent une surface.
- [ ] **QA-19** Pas de collision invisible créée par le dressing.
- [ ] **QA-20** Pas de premier plan sur une interaction critique.
- [ ] **QA-21** La chronologie des personnages est respectée.
- [ ] **QA-22** La progression de contamination est graduelle.
- [ ] **QA-23** Le Betty se distingue visuellement de l’Auriga.
- [ ] **QA-24** La ruche n’est pas un papier peint uniforme.
- [ ] **QA-25** Le final conserve sa zone de lecture minimaliste.
- [ ] **QA-26** La capture QA contient chemin + cluster + respiration + profondeur.
- [ ] **QA-27** La densité automatique est dans le budget.
- [ ] **QA-28** L’audit machine ne remonte aucune violation.
- [ ] **QA-29** Le rendu QA est inspecté visuellement.
- [ ] **QA-30** La sauvegarde/reprise conserve le thème et le segment.

## 14. Critères de rejet immédiat
Un segment doit être repris avant livraison si l’un des points suivants est vrai : fond plat dominant ; grande bande vide ; props flottants ; porte sans architecture ; objectif caché ; plus de deux tiers de props d’une seule famille sans justification ; mélange incohérent de fonctions ; signalétique fausse ; trajet obligatoire obstrué ; décor identique à un autre chapitre sans variation fonctionnelle ; placeholder générique plus visible que l’identité de la salle.

## 15. Source machine-readable
La matrice exacte utilisée par V109 se trouve dans `LEVEL_DESIGN_MATRIX_V109.json`. Le runtime, le renderer QA et ce Codex se basent sur la même source afin d’éviter les écarts entre documentation et jeu.