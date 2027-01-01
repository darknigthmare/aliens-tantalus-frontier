# V226 · Anticrénelage sur deux images

## Réglage

Dans les options de rendu, le choix **Contours sur deux images** ou **Two-frame edges** utilise le déplacement réel de la caméra pour préciser la forme de certains contours. Le jeu ne décale jamais la visée. Le mode **Automatique** reste sélectionné par défaut et conserve son arbitrage entre MSAA et lissage léger. L’option qui stabilise le brouillard reste indépendante.

La variante à deux images vise les déplacements lents sur Vesta-6 et dans les missions à pied. Elle cesse de consulter le guide pendant une visée, la lecture du détecteur, un tir, un rechargement, un éclair intense, une manœuvre rapide, un changement de focale, un changement de poste ou une interruption de plus d’un huitième de seconde. La reprise utilise le nouvel angle après un premier dessin de préparation. À l’arrêt, le jeu ne copie plus l’image.

Dans les menus, les ateliers, la patrouille, le vol spatial, les vues à plusieurs profondeurs, les véhicules et le P-5000, seule l’estimation spatiale reste disponible lorsque cette option est choisie. Le mode calme coupe le guide et libère son tampon. Les réglages bas et les appareils sans cible HDR conservent le rendu direct. Le réglage automatique de la qualité réduit le travail par étapes si le budget est dépassé.

| Palier de charge | Travail avec l’option choisie |
|---|---|
| 0 | Forme actuelle du contour et guide si la scène s’y prête |
| 1 | Forme actuelle uniquement, même résolution |
| 2 et 3 | Lissage léger antérieur |
| 4 et 5 | Sortie simple sans filtre de contour |

## Fonctionnement

### Couverture spatiale

Dans `edge-coverage.mjs`, la sortie linéaire HDR fournit la couleur centrale et les quatre valeurs voisines. Un contraste suffisant et une séparation en deux plages sont requis. Les points isolés, les montants droits et les traits étroits sont protégés en contrôlant la continuité des deux plages sur deux pixels. Des sondes supplémentaires à deux ou quatre pixels identifient les marches obliques. Les symétries ramènent ces configurations à une ligne de la forme `x + s y = d` dans le carré du pixel. Les poids initiaux proviennent de l’aire moyenne couverte par ces familles de lignes.

La zone centrale conserve les valeurs de l’image courante dans un rayon de 5,5 % de la hauteur. Ce rayon passe à 47,5 % pendant la visée et tant que la texture de la lunette reste visible. Il couvre les graduations, le télémètre, le cadre des cibles et le repère du grossissement. Les surfaces à moins de 1,65 m restent également intactes. L’effet s’installe progressivement sur les trois points de pourcentage et les 45 cm suivants. Les commandes et textes de l’interface HTML sont dessinés ailleurs.

### Guide de géométrie

Après présentation, `edge-history.mjs` enregistre une description de la scène linéaire avant le lissage final, le halo et la courbe de sortie. Un seul tampon RGBA8 à lecture au plus proche porte trois composantes de couleur comprimées et une profondeur logarithmique. Le code nul marque une profondeur invalide. Les 255 autres valeurs couvrent 2,6 à 96 m. Le premier essai employait un tampon RGBA16F. À résultat identique sur la mire à deux profondeurs, la mémoire réservée a pu être divisée par deux.

Chaque pixel retenu est reprojeté par la matrice de vue et projection précédente et l’inverse de la transformation courante. Sur une silhouette, la surface la plus proche pilote ce déplacement. Les deux côtés doivent retrouver séparément leur couleur et leur profondeur dans les quatre échantillons voisins de l’ancienne position. Un seul échantillon ambigu, incompatible ou hors de la zone valide annule la correction. Les cas de découverte d’une surface, d’un changement de profondeur ou d’un objet traversant rapidement le champ ont leurs propres essais.

Les échantillons acceptés resserrent un intervalle admissible de positions de la ligne. L’intégrale de l’aire sur cet intervalle donne une estimation de la fraction couverte. La correction est limitée à 0,2 avant une confiance maximale de 0,73. Les **seules couleurs mélangées** à cette étape sont celles du voisinage actuel. L’image lissée n’alimente jamais le guide suivant. Le filtre ne reconstruit pas de résolution supérieure. Un anticrénelage temporel global avec décalages de projection et vecteurs de déplacement par objet reste différé dans [l’audit du rendu](V226_RENDU.json).

La correction supplémentaire exige une séparation chromatique, deux profondeurs exploitables et un déplacement projeté de 0,04 à 3,5 pixels. Elle s’efface vers la limite de 96 m, le centre et la partie inférieure de l’image où se trouvent les bras. Les 34 % inférieurs ne consultent jamais le guide. Le jeu abandonne une réutilisation si le déplacement de la caméra atteint 28 cm, si la rotation dépasse environ 2,56° ou si le balayage central atteint quatre pixels. Un saut, une pause, une restauration de contexte, un redimensionnement, une nouvelle caméra et une nouvelle scène invalident les anciennes références. Une écriture interrompue ne marque pas le tampon comme valide.

La copie ajoute un appel plein écran de deux triangles uniquement quand la caméra se déplace dans les limites prévues. Le tampon représente 324 Kio en 384 × 216 et 7,91 Mio en 1 920 × 1 080. Le plafond de 2 304 000 pixels limite ce stockage à 8,79 Mio. Au-delà, le calcul reste spatial. La reconstruction des plans suppose les conventions de profondeur de la caméra perspective WebGL du jeu.

## Validation

Les essais emploient Chromium 154, Three.js r180 et WebGL 2 sous ANGLE SwiftShader. Les données détaillées et les choix de techniques figurent dans [le relevé de mesures](V226_ANTICRENELAGE.json).

### Mires

Dans `verify-edge-coverage-browser.mjs`, de véritables triangles dessinent les bandes. Le dessin de référence calcule analytiquement l’aire occupée dans chaque pixel, puis applique la même chaîne de sortie. La première mire contient des barres à 5 m devant un fond à 9 m. La seconde porte les deux couleurs sur un seul plan à 5 m. Pour chaque configuration, douze inclinaisons produisent six images avec une translation de caméra de 0,37 et −0,27 pixel par pas. Après deux images de préparation par inclinaison, 48 images restent à comparer.

L’erreur quadratique moyenne sur les trois canaux de 8 bits comprend l’image entière, même les zones protégées. La seconde mesure retire la variation analytique attendue entre deux images avant de calculer la même erreur. Une valeur plus faible indique un résultat plus proche de la couverture exacte de cette mire.

| Mire | Filtre | Erreur RGB | Erreur de variation |
|---|---|---:|---:|
| 256 × 144 | Sans filtre | 356,72 | 532,74 |
| 256 × 144 | Lissage léger | 117,50 | 215,92 |
| 256 × 144 | Couverture spatiale | 83,44 | 147,06 |
| 256 × 144 | Deux images | 77,47 | 130,67 |
| 256 × 144 | MSAA 4× | 44,27 | 92,06 |
| 512 × 288 | Sans filtre | 327,72 | 492,33 |
| 512 × 288 | Lissage léger | 119,70 | 214,17 |
| 512 × 288 | Couverture spatiale | 89,38 | 156,56 |
| 512 × 288 | Deux images | 84,24 | 142,22 |
| 512 × 288 | MSAA 4× | 41,15 | 85,17 |

Les mires ne prédisent pas le rendu de tous les éléments du jeu. Le MSAA 4× y donne la plus faible erreur moyenne. Le guide améliore la couverture spatiale seule, avec des maxima ponctuels qui peuvent dépasser ceux du filtre léger. L’intérêt est plus limité sur les matériaux texturés et les surfaces peu contrastées.

Les variantes indépendantes vérifient les traits d’un pixel, un bras à 1,3 m, une forme mobile de couleur proche, les surfaces occultées puis révélées, un remplacement de profondeur, une grande translation de l’objet et les interruptions de caméra. Sur ces situations, l’ajout du guide ne change aucun pixel par rapport au calcul spatial. Pour les trois premières, la comparaison avec le dessin sans filtre donne aussi zéro différence.

Un cas volontairement ambigu fait glisser un motif bicolore de 0,22 pixel à profondeur égale. L’ajustement de poids reste possible car un tel objet peut ressembler à un contour immobile vu depuis une position légèrement différente. Sur la première mire, 1 962 pixels sur 36 864 diffèrent du calcul spatial, avec au plus 26 niveaux sur un canal. Changer uniquement la teinte antérieure de l’objet donne exactement les mêmes pixels à la sortie. Des vecteurs de déplacement propres à chaque objet seraient nécessaires pour distinguer systématiquement ces deux situations.

### Jeu compilé

Dans `verify-edge-game-browser.mjs`, le passage au sas présente les portes de biais et révèle la pièce suivante. Les deux variantes du contrôle rejouent uniquement le dernier rectangle de sortie depuis les mêmes couleurs et profondeurs. Le calcul conserve la lentille, les ombres, les reflets, les éclairages et l’animation. La lecture séparée de la profondeur vérifie aussi le premier plan. La largeur et la hauteur CSS sont de 384 × 216 pixels.

Sur les 54 dessins, 44 utilisent l’option en HDR. Les autres contrôlent le retour au choix automatique et le rendu direct. Aucun écart lié au filtre ne touche les 241 776 échantillons de premier plan à moins de 1,63 m, ni la zone centrale testée. L’ajout du guide ne change jamais les 34 % inférieurs ou les points à moins de 2,59 m. Le contrôle final du M42A avec l’AFE Sargodha à 7,5 m ne montre aucune différence sur la totalité de l’image en pleine visée.

| Lieu | Profil | Dessins | Échantillons proches | Pixels filtrés | Dont ajustés par le guide |
|---|---|---:|---:|---:|---:|
| Vesta-6 C | Moyen | 8 | 3 | 7 395 | 54 |
| Colonie | Moyen | 9 | 86 207 | 6 874 | 4 |
| M42A | Moyen | 5 | 34 678 | 2 026 | 2 |
| Vesta-6 C | Élevé | 8 | 3 | 7 697 | 52 |
| Colonie | Élevé | 9 | 86 207 | 6 879 | 5 |
| M42A | Élevé | 5 | 34 678 | 2 063 | 2 |

Le guide ajuste 119 pixels sur un total de 32 934 pixels filtrés, avec un écart maximal de 12 niveaux de canal par rapport au calcul spatial. Ce bilan sur les vues obliques du sas et le pas de tir explique le maintien de cette option comme choix explicite. Le bénéfice mesuré sur la mire se concentre sur des bords bien séparés qui ne représentent qu’une petite partie de ces images.

### Coût du rendu

Les durées suivantes sont en millisecondes. La soumission JavaScript comprend les éventuelles attentes du pilote. La durée GL utilise EXT_disjoint_timer_query_webgl2. Le temps complet inclut une lecture synchronisée d’un pixel. Ces durées se chevauchent.

Dans les deux scènes de mires, l’angle de mesure est de 23°. Trois essais de dix images par variante suivent trois passages de préparation. Dans le jeu compilé, le profil moyen à 384 × 216 utilise trois essais de cinq vues mobiles par scène après trois passages de préparation chacun. Les poses et l’éclairage sont communs aux deux chaînes, déjà compilées. Le banc alterne l’ordre de dessin. Les mesures de temps de la scène principale excluent les reflets dans les deux variantes, afin que les deux dessins suivent la même séquence de soumission des instances après les ombres. Le contrôle d’image séparé conserve les reflets.

Les temps du jeu ne comptent ni la mise à jour commune de la pose ni la préparation des enveloppes de visibilité. Le banc exige le même nombre de triangles et d’appels, à la copie plein écran du guide près. Ce garde-fou a écarté les premières paires où la préparation d’un personnage ou l’ordre des passes de réflexion modifiaient le travail soumis entre les deux dessins.

| Scène | Filtre | Temps médian | p95 | p99 | Soumission JS | GL logiciel | Appels |
|---|---|---:|---:|---:|---:|---:|---:|
| 256 × 144 | Lissage léger | 33,5 | 68,0 | 103,8 | 0,1 | 24,9 | 3,0 |
| 256 × 144 | Couverture spatiale | 45,0 | 88,5 | 125,5 | 0,1 | 40,2 | 3,0 |
| 256 × 144 | Deux images | 57,4 | 83,2 | 84,0 | 0,2 | 52,3 | 4,0 |
| 256 × 144 | MSAA 4× | 27,8 | 74,7 | 81,9 | 0,1 | 21,0 | 3,0 |
| 512 × 288 | Lissage léger | 362,6 | 718,6 | 795,0 | 0,2 | 294,1 | 2,0 |
| 512 × 288 | Couverture spatiale | 607,3 | 1 232,9 | 1 276,1 | 0,1 | 580,8 | 2,0 |
| 512 × 288 | Deux images | 726,1 | 1 150,6 | 1 333,5 | 0,3 | 686,5 | 3,0 |
| 512 × 288 | MSAA 4× | 521,9 | 1 160,9 | 1 776,0 | 0,2 | 503,8 | 2,0 |
| Vesta-6 C | Lissage léger | 3 203,4 | 5 194,8 | 5 194,8 | 41,7 | 3 095,5 | 891,4 |
| Vesta-6 C | Deux images | 2 812,5 | 4 926,2 | 4 926,2 | 36,2 | 2 764,5 | 892,4 |
| Colonie | Lissage léger | 3 305,2 | 4 238,1 | 4 238,1 | 39,6 | 3 246,8 | 654,0 |
| Colonie | Deux images | 3 311,5 | 4 411,3 | 4 411,3 | 39,2 | 3 258,7 | 655,0 |

Le filtre avec guide ajoute du travail mesurable sur les deux scènes de mires. Les séries synthétiques ont tourné à des priorités différentes sous charge, dont la seconde en basse priorité. Leurs temps se comparent uniquement à l’intérieur de chaque série. Dans le jeu, les écarts de temps complet sur le pont C et dans la colonie changent de sens. Ils ne permettent pas d’établir un gain de vitesse. L’option ajoute bien un appel par image mobile dans les deux lieux.

Les temps incluent les suspensions du processus sur une machine partagée. Les deux chaînes restent en mémoire, ce qui empêche d’isoler leurs ressources d’après le pic de mémoire de la page. Les nombres de textures et géométries, les p95, les p99, les valeurs GL valides et les tailles du guide sont enregistrés pour chaque série. Sur quinze valeurs, les p95 et p99 coïncident avec la plus grande mesure. Le script `compare_benchmarks.py` de NextGen Contextual Tech 1.9.0 vérifie les configurations et calcule les percentiles. Les performances GPU physique, la consommation de VRAM et le comportement sur téléphone restent à mesurer.

## Références et compatibilité

- [Three.js r180](https://threejs.org/docs/pages/WebGLRenderTarget.html), [textures de profondeur](https://threejs.org/docs/pages/DepthTexture.html) et [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html), vérifiés avec les sources locales sous licence MIT.
- [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) et [cibles flottantes](https://developer.mozilla.org/en-US/docs/Web/API/EXT_color_buffer_float) pour le chemin HDR. Les capacités réelles de couleur, de profondeur et de nombre d’échantillons du contexte restent décisives.
- Yang, Liu et Salvi, [A Survey of Temporal Antialiasing Techniques](https://research.nvidia.com/labs/rtr/publication/yang2020survey/), 2020, pour les limites de reprojection et de validation de l’historique.
- Jimenez et al., [SMAA](https://doi.org/10.1111/j.1467-8659.2012.03014.x), 2012, pour la classification morphologique des contours. Le filtre ci-dessus emploie son propre calcul sur des demi-plans et ne requiert aucune table externe.

Les notes du relevé suivent l’ordre bénéfice, confiance, effort, risque, chacune sur cinq. Leur rapport bénéfice × confiance / (effort + risque) classe les pistes. Les variantes déjà disponibles gardent la priorité pour le réglage automatique.

## Autres contrôles

- Les essais unitaires couvrent la reprojection en translation et rotation, le redimensionnement, les changements de caméra et de lentille, les paliers de charge, les projections non prises en charge, les échecs de dessin ou d’écriture et la libération du tampon.
- Le pas de tir du M41A vérifie un tir accepté et le geste de rechargement 0,9 seconde après le changement de chargeur demandé. Les 15 571 échantillons de premier plan du geste restent intacts. L’interface enregistre le choix `coverage` et conserve la sélection lors des changements de langue.
- Les 304 contrôles Node d’intégration couvrent les parcours de campagne, les armes, les poses, la lumière et le budget de rendu. Le contrôle historique du lissage léger retrouve 582 pixels modifiés sur les diagonales, 8 sur les traits droits et un contexte WebGL fonctionnel après sa restauration. Le test d’éclairage conserve aussi les changements de direction du faisceau, la stabilisation de la brume et le retour au rendu direct.
- Une perte de contexte provoquée sur le pont C pendant une rotation enregistre un guide actif de 331 776 octets. La chaîne est libérée avant le rétablissement du contexte. La première image rétablie n’utilise aucun tampon, la deuxième prépare la copie, la troisième la réutilise. Ces trois dessins sont visibles, sans erreur WebGL.

## Reproduire

Depuis la racine du projet, installer les dépendances de `tools/spee-preview`. Définir `CHROMIUM` et `PLAYWRIGHT_MODULE` pour le navigateur, puis `BASE_URL` vers un serveur local de la sortie compilée pour les contrôles du jeu.

```sh
node --test tools/spee-preview/verify-{edge-coverage,frame-pacing}.mjs
RELIEF=1 TIMINGS=1 node tools/spee-preview/verify-edge-coverage-browser.mjs .qa/spee-edges-depth
WIDTH=512 HEIGHT=288 TIMINGS=1 node tools/spee-preview/verify-edge-coverage-browser.mjs .qa/spee-edges-flat
SCENES=scope,C,colony LEVELS=1,2,0 node tools/spee-preview/verify-edge-game-browser.mjs .qa/spee-edges-game
SCENES=action,C LEVELS=1 INTERFACE=1 RESTORE=1 node tools/spee-preview/verify-edge-game-browser.mjs .qa/spee-edges-recovery
TIMINGS=1 LEVELS=1 node tools/spee-preview/verify-edge-game-browser.mjs .qa/spee-edges-perf
node tools/spee-preview/verify-recovery-browser.mjs .qa/spee-restored
node tools/spee-preview/verify-lighting-browser.mjs .qa/spee-lighting
python3 .agents/skills/nextgen-contextual-tech/scripts/compare_benchmarks.py .qa/spee-edges-perf/C-1-legacy.json .qa/spee-edges-perf/C-1-guide.json
```
