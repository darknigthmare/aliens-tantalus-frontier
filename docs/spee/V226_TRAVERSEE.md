# V226 · Traverser un monde à pied et en M577

Après le [poser](V226_DEBARQUEMENT.md), ouvrir **Tab → Pilotage → Itinéraire**. Choisir **Repère suivant**, puis **Guider vers ce repère**. La carte de surface propose aussi le guidage vers un point choisi. Le poste pilote du M577, le Marine à pied, la manette et le tactile utilisent les mêmes destinations. **Arrêter le guidage** efface la cible. La navette, ses réserves et ses verrous restent à leur position de départ.

**Le cap affiché est direct.** Le HUD donne un angle par rapport au nord, la distance sur la sphère et des chevrons de proximité. Contourner un mur ou une mare reste possible. Plus près du but, un cercle marque le point choisi. Le menu indique aussi la distance réellement parcourue, le nombre de secteurs reconnus et les directions de retour. Un point visé sur la carte ne compte comme exploré qu’après le passage du Marine au sol ou du M577.

## Essai à la mine de Cendres

1. Sur OR‑17, repérer l’aire de poser et l’**Accès sud · 8 km**. Pour une sortie longue, sortir le M577 de la soute et faire embarquer les Marines avant de partir.
2. Repérer les traces de pneus, les réflecteurs ambre et vert et les élargissements pour les demi-tours. Cette piste de service existe sur les nouveaux sites d’Ophir dont le poste principal dispose d’une aire compatible. Elle dégage le petit décor aléatoire sur 10,2 m de large. Elle suit le relief. Les voies de traverse restent accessibles.
3. Au poste, l’alimentation, le sas, le terminal et les [contrats](V226_OPERATIONS_PLANETAIRES.md) utilisent les interactions physiques ordinaires. Pour le fret, prendre la caisse, revenir au sas du M577 et charger avant de monter. Un colis en transit reste dans le registre du véhicule. L’arrimage complet valide sa livraison.
4. Suivre le repère du sas de la navette. Reculer sur les marques d’alignement, immobiliser le M577, lancer **Arrimer le M577**, attendre les verrous puis rejoindre le poste pilote. Vérifier les passagers, la mallette et le matériel déployé avant le départ.

L’essai de conduite effectue le trajet de 7,5 km jusqu’à la mine et son retour sur les réserves initiales. L’essai de marche longue utilise un opérateur autonome en oxygène. En scaphandre ordinaire, l’air, la masse portée et le détour autour des obstacles limitent le rayon praticable. Le panneau conseille de faire demi-tour d’après le sas disponible le plus proche, avec une marge de 30 secondes et une estimation de 3 m par seconde d’oxygène. Le réservoir du M577 et les sondes P‑06 permettent de prolonger une sortie. Les conseils de trajet restent des estimations.

## Secours et conservation

L’alerte de détresse reste accessible en cas de blessure, de destruction du véhicule occupé ou d’épuisement de l’air. Une équipe isolée à plus de 1 km peut aussi appeler les secours depuis le panneau. Une confirmation dans les cinq secondes déclenche la récupération. Le trajet prend de 12 à 60 secondes de simulation. Les tubes portés sont perdus. Les places libres du vaisseau accueillent l’équipe, y compris les blessés, en conservant les inventaires, les soins nécessaires et les réservations. Si la place manque, le panneau refuse une récupération volontaire de groupe.

Une sonde PUPS rapatriée conserve sa charge et son compteur d’utilisations. Le véhicule reste sur le terrain. Le pilote peut le rechercher, ou signaler sa perte si une panne le bloque ou si un secours a laissé le M577 à plus de 1 km. **Une deuxième confirmation est nécessaire pour perdre le véhicule.** La carrière reçoit alors la perte et le journal conserve sa dernière position. Aucun M577 de remplacement n’est délivré par le site.

Les armes déposées gardent leur numéro, leurs pièces, leur état et leurs chargeurs. Leur emplacement redevient actif à l’approche du secteur. Les armes non ramassées en fin de sortie suivent la procédure ordinaire de retour au râtelier. Les balises, les [chantiers](V226_GEOLOGIE.md), les bornes et le registre de découverte restent attachés au lieu du poser. Le journal de vol conserve 32 sites complets et jusqu’à 4 096 résultats de postes. Les sites différents gardent chacun leur registre local.

## Implémentation et limites

L’objectif vient de [V59, pack 05](SPEE_USCM_V59_PACK_05_PLANETES.md) et des [prompts PLN‑07 et PLN‑08](SPEE_USCM_V88_PROMPTS_LOT1.md). Le [maillage orbital](V226_TERRAIN.md), son repli sur les niveaux parents et son budget graphique sont communs au vol et à la surface. Les valeurs suivantes concernent la traversée. Ce sont des choix de simulation.

| Domaine | Contrat ou limite |
| --- | --- |
| Référence | Les coordonnées sont en radians et les longueurs en mètres. Le cap local est positif vers l’ouest. La navigation utilise la sphère du corps SI, y compris au voisinage des pôles et du méridien de changement de date. Les [outils géodésiques](V226_SOL_ET_CARTOGRAPHIE.md) restent distincts. |
| Changement de repère | Le point du poser et la soute conservent leurs axes. Un second repère tangent est recentré entre 260 et 768 m selon la taille de l’astre. Le retour dans le repère du poser se fait à 74 % de cette portée. Les positions, directions de tir et vitesses sont reprojetées. Le véhicule conserve son repère intérieur. |
| Chargement | La grille d’origine garde les ressources des sauvegardes. Une projection sur les six faces du cube prolonge le champ autour du corps. Le voisinage physique sur deux couronnes est chargé dès le changement de cellule. Le décor extérieur arrive à deux cellules par mise à jour. Limite de 81 cellules et 1 296 emplacements par forme instanciée. |
| Éloignement | Jusqu’à 1 152 adresses de veille conservent les positions absolues hors des deux repères. Les équipiers actifs continuent leur marche et leur consommation. Entre les zones chargées, leurs pas vérifient la pente et l’eau. Les obstacles détaillés utilisent la navigation locale. Quitter entièrement un relais en cours de défense expose à la perte de la mission. |
| Découverte | Une grille de 17 × 17 secteurs autour du poser et 64 × 64 par face pour le reste du globe partagent un masque de 829 entiers au maximum. Chaque cellule locale fait au plus 1,5 km de côté. Jusqu’à 12 derniers points de reconnaissance complètent les 96 repères du site. Le masque conserve les secteurs parcourus au-delà de cette liste. |
| Sauvegarde | `checkpoint().state.traverse` porte la marche active et `checkpoint({journal:true}).traverse` conserve le site après le départ. Une sauvegarde antérieure garde ses rochers et ses ressources, y compris sur l’emprise d’une nouvelle piste. Un retour à un moteur antérieur demande un point de sauvegarde pris avant la traversée. |

Les accès sud sont des aménagements fictifs d’Ophir. Les données géographiques terrestres, la topographie de référence et les sites historiques restent inchangés. La météo, les mers, les pentes et l’autonomie peuvent interrompre un trajet. La projection couvre la planète entière. Une route continue pour véhicules entre deux points arbitraires n’est pas garantie.

## Vérification reproductible

Dans un terminal Bash à la racine du dépôt, exécuter les contrôles de simulation.

```bash
node --test --test-concurrency=2 scripts/verify-spee-planet-{site,geology,operations,team,outposts,cabin,route,traverse}-v226.mjs scripts/verify-spee-{space,stores,ground-arms-v226,instruments-v226,arsenal-1to1-v188}.mjs
```

Le contrôle de conduite emploie les commandes publiques de direction, de freinage et de marche arrière. Le contrôle de marche utilise l’entrée continue du Marine. Des scénarios unitaires déplacent séparément le point d’observation pour forcer les raccords difficiles, notamment à travers un combat, un chantier ou un ordre lancé à plusieurs kilomètres.

Avec Chromium et Playwright disponibles, les contrôles visuels acceptent `BASE_URL`, `CHROMIUM` et `PLAYWRIGHT_MODULE`. Indiquer le chemin du répertoire d’images en premier argument. Le premier vise le serveur de développement Vite avec `planet-lab.mjs`, le second le jeu compilé.

```bash
node tools/spee-preview/verify-planet-traverse-browser.mjs ../scratch/traversee-webgl
node tools/spee-preview/verify-planet-traverse-ui.mjs ../scratch/traversee-interface
```

Sur le banc WebGL de développement, la conduite avec deux Marines a couvert 15 038,58 m avec 18 changements d’origine, arrêt à la mine et réarrimage. Les 12 vues de 940 × 544 en qualité intermédiaire ont relevé de 15 à 359 appels de dessin et jusqu’à 1 117 objets de proximité. Le M577 est revenu avec 300 points de coque et 3,33 unités de carburant sur 48. Aucune erreur WebGL. Ces mesures sous Chromium et SwiftShader décrivent le parcours observé. Elles ne constituent pas une mesure de fréquence d’images sur console.

La version compilée a parcouru le trajet vers Cendres, l’entrée et la sortie du premier repère, une reprise en plein déplacement et le retour en vol après épuisement de l’air puis confirmation des secours. Le parcours combine clavier, manette simulée et émulation tactile en 390 × 844.

## Carte, télécommande et bagage du Marine

**Tab → Surface** donne une carte locale à pied et en véhicule. Les symboles et les noms visibles sont cliquables. La liste donne accès aux points superposés. On peut rechercher le sas de la navette, le M577, un équipier sorti, une arme déposée, un appareil, une balise ou un relevé. **Trajet** ajuste la carte au plus court passage de longitude. **Guider vers ce point** affiche la distance et un azimut au-dessus du viseur. C’est un cap direct. Il revient au joueur de négocier les pentes et les obstacles. La sélection suit les objets encore présents. Le mode **Journal** permet de consulter à pied la position d’une note du même monde. Ni ce repère ni le guidage ne déplacent le site d’atterrissage.

Sur la surface, **O** déclenche une analyse, **M** commande le M314 et **P** lance ou rappelle la PUPS. La touche **Y**, **LT + croix haut** ou **Kit** ouvre la dotation de terrain à pied. Cette commande est aussi disponible lors des sorties à pied en patrouille. La vue regroupe le détecteur, le Tecker, la PUPS, le brouilleur, l’analyseur et la lampe à rayons X, avec les charges, les contacts et les actions disponibles. Depuis cette vue, **Manipuler l’arme** ouvre les commandes de prise en main.

Les quatre appareils déployables doivent être repris avant la sortie du secteur. Les usages et la charge suivent le pilote pendant le lancement, la reprise et le retour sur le pont C. L’extraction de secours confirmée rapatrie les appareils sans remise à neuf. Le chargeur déjà présent dans la navette rend à la PUPS rangée deux points de batterie par seconde. Le matériel porté utilisé par l’analyseur et la torche est prélevé sur les batteries existantes.

```bash
node --test scripts/verify-spee-ground-chart-v226.mjs scripts/verify-spee-navigation-v226.mjs
node tools/spee-preview/verify-ground-chart-browser.mjs
node tools/spee-preview/verify-ground-kit-browser.mjs
```
