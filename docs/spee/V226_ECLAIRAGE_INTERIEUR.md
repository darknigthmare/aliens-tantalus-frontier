# V226 · Éclairage des grands intérieurs

Dans les options de rendu, sélectionner **Haute**, puis **Éclairage local étendu**. Le choix reste mémorisé. Il est désactivé au premier lancement. La qualité basse, la qualité moyenne et la régulation automatique de la résolution gardent leurs réglages.

## Effet dans le jeu

Les plafonniers de fond cessent de basculer brutalement dans le hangar C quand la caméra change de voisin le plus proche. Un reflet sur le fuselage, une plaque métallique ou une vitre reçoit les lampes à portée de la surface. Le mode à sept lampes garde sa limite, mais la phase des tubes défectueux et la couleur en alarme suivent désormais chaque lampe. Les flux à trois et cinq lampes conservent leurs circuits d’origine.

La torche du joueur conserve son ombre. Les tirs, les fusées, le lance-flammes et les outils gardent leurs positions animées. La lampe du garde arrière et l’arc du soudeur de l’escouade alimentent aussi le brouillard de V193. Les deux premières entrées restent l’éclair de tir et le jet de flammes. Le budget volumétrique reste limité à huit sources locales et à la torche du joueur. Les lampes fixes les moins proches s’atténuent à la limite du groupe volumétrique.

Quand le joueur colle l’œil à une lunette, le fusil masqué conserve sa bouche animée pour les effets. Cela évite de rechercher l’arme d’un personnage extérieur absent. La visée ne déplace plus le canon vers le bas une fois le modèle masqué. Une porte qui intercepte le canon bloque encore l’éclair derrière la tôle. Le tir et son impact restent décidés par la simulation.

## Fonctionnement et limites

- `lamp-cells.mjs` découpe le repère du lieu en cubes de 5 m. Le classement teste la sphère de chaque lampe fixe contre les boîtes, avec une marge de 6 cm. Un texel d’entrée par cube contient trois indices et le lien éventuel vers les suivants. Le plafond de six groupes représente 18 indices par cube. Une disposition hors limite repasse intégralement au groupe de proximité.
- `clustered-lamps.mjs` prépare à la demande une texture RGBA32F en lecture seule. La première ligne conserve les coordonnées métriques des lampes. Un tableau séparé de 64 puissances signées porte intensité, circuit normal ou rouge, panne, assombrissement et oscillation. Le changement de caméra ne transfère pas de nouvelle texture. Le retour casque restaure les puissances, les couleurs et les positions, y compris si un rendu échoue.
- `clustered-material.mjs` retrouve le point du fragment dans le lieu depuis sa position dans le repère de la caméra. Ce classement spatial fixe donne le même résultat dans un miroir ou une visière. Le programme élimine les sources hors des 17 m puis applique la même atténuation et la même fonction `RE_Direct` de Three.js que les sources ponctuelles. Les matériaux physiques conservent spéculaire, vernis, normales et éclairage diffus personnalisé de la peau et de la résine. L’insertion passe par `material-layers.mjs`, y compris quand le détail des matériaux est coupé.
- `site-view.mjs` neutralise la contribution directe des lampes de proximité pendant le rendu étendu. Elles restent accessibles au brouillard. Les tubes émissifs et les éclairages mobiles sont distincts. L’obscurité conserve 5 % de la puissance habituelle. En panne, l’équivalent d’une lampe de secours à 10 % se répartit entre les voisines à leur frontière. La décroissance d’ambiance par rapport à la caméra reste celle du jeu et tombe à zéro à 34 m.
- Le calcul reste un éclairage direct par groupes spatiaux, adapté aux lampes fixes de ces coursives. Il ne crée ni nouvelles ombres de plafonniers ni occlusion physique à travers les cloisons. Le brouillard conserve une approximation bornée. Aucun changement de furtivité, de dégâts ou d’IA.

Le mode étendu est réservé aux intérieurs de plus de sept lampes, hors studio et hors rendu à deux repères. Il se coupe au premier palier de surcharge. Il demande WebGL 2, au moins 16 unités de texture de fragment, 256 vecteurs d’uniformes et une largeur de texture de 128. Les plafonds sont de 64 lampes fixes et 1 Mio par atlas. Une lampe déplacée, des matériaux trop chargés ou un programme d’éclairage incompatible conduisent au repli. Si seule la compilation révèle une accroche manquante, ce repli prend effet à la préparation de l’image suivante. Les textures et les programmes sont libérés avec leurs propriétaires. Une nouvelle variante peut demander une compilation lors de l’activation ou d’un changement de niveau.

## Mesures

La carte des trois dimensions est vérifiée sur les 51 intérieurs au-delà de sept lampes parmi 56 lieux intérieurs du catalogue et des ponts pour la graine 2183. Les 34 365 sondes de sphères et centres de salle retrouvent leurs sources. Les cellules les plus denses contiennent 13 lampes. La texture vaut en moyenne 70 797 octets après intégration du nouveau décor et atteint 716 800 octets sur les plans Hadley à 38 lampes. Le hangar C demande 38 912 octets. Sur 28 160 positions de son plancher, la liste propose en moyenne 7,66 lampes, dont 4,90 sont effectivement dans le rayon de 17 m.

Les comparaisons d’éclairage et de temps emploient toutes le même lot de décors, avant la mise à jour des maillages. Le banc du vrai jeu fige l’image à 384 × 216. Seul le point de sélection des lampes se déplace de −1 à +1 mm sur chacun des axes X et Z. Le contrôle sans déplacement reste identique. Le tableau compte les pixels dont au moins une composante varie de plus de 3 niveaux sur 255.

| Vue | Sept lampes à circuits fixes | Groupes spatiaux | Dix-neuf sources natives |
| --- | ---: | ---: | ---: |
| UD-4L | 14 244 | 0 | 0 |
| Caisses | 25 087 | 0 | 0 |
| Alarme | 15 437 | 0 | 0 |
| Sas en alarme | 19 907 | 0 | 0 |
| Obscurité | 635 | 0 | 0 |
| Panne | 0 | 0 | 0 |

Le groupe à sept garde des changements de portée. Avant la fixation des circuits par lampe, la vue en alarme comptait 50 217 pixels modifiés et celle du sas 18 083. La correction réduit fortement les variations de la première et en ajoute 1 824 dans la seconde. La couleur de chaque lampe ne change plus selon la position du joueur. Les deux vues sans alarme conservent leurs comptes initiaux.

Les dix-neuf lampes natives de contrôle sont propres au banc. Elles reprennent les mêmes puissances, y compris la panne. La comparaison directe avec le mode étendu sur les douze images donne **33 pixels différents sur 995 328**, d’un seul niveau chacun. Les images en obscurité et en panne sont identiques. Un banc indépendant recalcule les puissances et éprouve le plancher, du verre et 24 objets à vernis instanciés.

Chromium 154, Three.js r180, WebGL 2 sous ANGLE SwiftShader. Durées synchronisées en millisecondes après échauffement, hors simulation. Trois passages de six positions en jeu, trois passages de dix positions dans le banc de matériaux. Sur le second banc, les trois variantes restent en mémoire et passent à tour de rôle en tête.

| Essai | Variante | Médiane | p95 | p99 | Soumission JS médiane | Mesure GL médiane |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Jeu | 7 lampes | 2 088,2 | 4 637,1 | 4 637,1 | 17,1 | 2 060,0 |
| Jeu | Groupes | 1 507,4 | 2 992,8 | 2 992,8 | 24,0 | 1 480,3 |
| Jeu | 19 lampes | 1 707,8 | 2 591,8 | 2 591,8 | 13,3 | 1 652,8 |
| Matériaux | 7 lampes | 130,8 | 385,6 | 412,4 | 0,40 | 119,7 |
| Matériaux | Groupes | 208,1 | 444,9 | 491,5 | 0,45 | 183,1 |
| Matériaux | 19 lampes | 221,0 | 386,4 | 433,6 | 0,60 | 192,7 |

La charge de la machine partagée variait pendant les séries en jeu, exécutées séparément. Leurs médianes ne permettent pas de conclure à une accélération. Le banc alterné montre un surcoût face aux sept lampes et une faible différence avec les dix-neuf lampes. Aucun gain matériel de cadence n’est déduit de ce rendu logiciel. Le mode étendu apporte ici une continuité d’image vérifiée. Aucune passe d’écran supplémentaire. Les trois variantes gardent 328 appels et 308 522 triangles à la médiane dans le hangar, trois appels et 18 982 triangles sur les éprouvettes.

Le [relevé détaillé](V226_ECLAIRAGE_INTERIEUR.json) indique les conditions, les durées, les compteurs WebGL, le volume des ressources, les risques et les choix différés. La mémoire vidéo réelle et la consommation énergétique restent à mesurer sur les appareils cibles.

## Contrôles dans le jeu

La colonie met en jeu seize plafonniers, le soudage d’un accès, la couverture arrière de Lindholm en rotation, le tir du M41A, l’obscurité puis la panne. La scène conserve la réflexion et l’ombre de torche à 1 024 pixels. Le brouillard emploie dix-huit pas et respecte le plafond de huit sources locales. Le récepteur de Vesta lit deux caméras de casque à 320 × 240, avec des images et des puissances distinctes. La liste de proximité et les puissances du joueur reviennent à leur valeur exacte après chaque caméra.

Dans l’Alcor à dix-huit plafonniers, le M42A tire en visée ×4 puis ×8 dans deux essais. Le jeu accepte ensuite le passage au M4A3 et un nouveau tir. Pour ces quatre tirs, la lumière coïncide avec la bouche animée à moins de 0,1 mm. À la reprise du fusil, une porte soudée intercepte le tir à moins de 48 cm du joueur. Aucun nouvel éclair n’est émis derrière la porte. Le test sans navigateur couvre aussi le changement de point de vue à la troisième personne et l’ancrage des particules.

### Reprise graphique

Le passage sous pression rend le contrôle au groupe de proximité. À la levée de la pression, les cellules reprennent le relais. Les qualités moyenne et basse se passent de grille. Le mode haut sans détail de matériaux conserve l’éclairage étendu. Ces contrôles incluent le stockage du choix et sa présentation en français et en anglais.

Les reflets diffus des métaux et des vitres utilisent un environnement précalculé par Three.js. Après une coupure WebGL, le moteur recrée les textures mais le contenu de cette cible doit être recalculé. `surface-maps.mjs` suit les vues vivantes de chaque moteur, y compris les scènes temporairement masquées. À la reprise, seules leurs textures sont repeintes. La scène de pause et la scène du jeu gardent la même référence. La fermeture d’une vue libère sa participation au prochain calcul. La mémoire temporaire inclut une cible de copie le temps de la restauration de chaque environnement.

Avec Three.js r180, une géométrie utilisée avant et après une coupure garde aussi des rappels de libération vers ses anciennes ressources WebGL. `context-bindings.mjs` les détache pendant la perte, avant que le nouveau contexte prenne la main. Le parcours comprend jeu, vestiaire, relecture et premiers plans, y compris les objets masqués. Il déduplique géométries, maillages instanciés, cartes de squelette, matériaux, ombres, uniformes et cibles. Les objets de jeu et leurs données d’animation restent en mémoire. Ce contrôle porte sur les ressources encore reliées à ces scènes. Les caches externes et les cibles de rendu créées par d’autres modules restent sous la responsabilité de leurs propriétaires.

Deux constructions figées du hangar partagent les mêmes 174 modèles GLB et la même image de départ à 384 × 216. Le test masque le hangar pendant la coupure, rend une seconde scène avec un objet métallique puis revient au jeu. Les valeurs sont relevées avant et après `WEBGL_lose_context`.

| Différences après la coupure | Témoin | Reprise corrigée |
| --- | ---: | ---: |
| Pixels du hangar | 80 360 | 0 |
| Dont variation supérieure à 3 niveaux | 59 473 | 0 |
| Plus grande variation sur 255 | 144 | 0 |
| Composantes modifiées parmi les 786 432 texels d’environnement | 2 131 968 | 0 |
| Composantes modifiées de la scène de pause en 64 × 64 | 7 656 | 0 |

L’essai de relecture enregistre 24 pas dans l’Alcor. Le jeu reste en pause pendant la coupure WebGL au sixième pas de la relecture. Une géométrie propre à chaque scène signale un seul détachement. La relecture reprend au sixième pas. Son image et celle du jeu retrouvé sont chacune identiques à leur témoin, sans erreur WebGL. Les positions, le temps de mission, la santé, le nombre de tirs et l’arme active du joueur restent inchangés.

## Reproduction

Depuis la racine du dépôt, servir la version de production de `tools/spee-preview` en HTTP local. Définir `BASE_URL` vers la racine qui contient `game.html`. Les scripts acceptent `PLAYWRIGHT_MODULE` et `CHROMIUM` pour des installations externes de Playwright et Chromium. Le dernier argument donne le répertoire des captures et relevés.

```sh
node --test tools/spee-preview/verify-clustered-lamps.mjs tools/spee-preview/verify-context-bindings.mjs
TRIALS=3 FRAMES=6 node tools/spee-preview/verify-clustered-lamps-browser.mjs /tmp/spee-lampes
TRIALS=3 FRAMES=10 node tools/spee-preview/verify-clustered-material-browser.mjs /tmp/spee-vernis
node tools/spee-preview/verify-clustered-actors-browser.mjs /tmp/spee-acteurs
```

Le banc du hangar emploie le mode calme, le filtre spatial et des réglages constants sans adaptation, réflexion, occlusion de contact, halo ou volumes. L’essai des acteurs réactive les volumes et utilise les réflexions dans la colonie et au récepteur. `SCENES=colony,alcor,scope8,monitor,tiers,recovery,review` permet d’isoler des séquences. Le banc de matériaux charge directement les modules en local.

Principe de classement par position inspiré de [Olsson, Billeter et Assarsson, 2012](https://doi.org/10.2312/EGGH/HPG12/087-096), adapté à la topologie fixe des plafonniers. Interfaces de référence [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext), [DataTexture](https://threejs.org/docs/pages/DataTexture.html), [Material](https://threejs.org/docs/pages/Material.html) et [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html). L’insertion dépend des points d’accroche de Three.js r180. Revalider ces points et les comparaisons de pixels à chaque changement de moteur.
