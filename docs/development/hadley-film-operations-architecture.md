# Hadley’s Hope — structure visible d’Operations, variante Films

Le volume jouable existant d’Operations reçoit des baies vitrées à montants, une trame de plafond technique, des panneaux muraux rectangulaires et une paire de caches ronds verticaux. Le rendu et les volumes physiques utilisent les mêmes données dans `src/spee/game/hadley-ops-architecture.mjs`. La porte centrale `d3`, la porte nord `d4`, les objectifs et les deux boucles de retour gardent leurs identifiants et leurs positions.

## Références examinées

| Source | Observation utilisable | Limite |
| --- | --- | --- |
| [Photogramme Operations](https://www.avpcentral.com/images/hadleys-hope/hadleys-hope-operations.webp), depuis [Hadley’s Hope](https://www.avpcentral.com/hadleys-hope-colony) | Baies derrière l’équipe, montants, structure supérieure, table lumineuse déjà existante. | Cadre partiellement masqué par les acteurs ; dimensions, nombre total de baies et orientation absolue indéterminés. |
| [Photogramme Hicks à Operations](https://www.avpcentral.com/images/dwayne-hicks/hicks-operations-battle.webp), depuis [Dwayne Hicks](https://www.avpcentral.com/dwayne-hicks) | Trame rectangulaire supérieure, panneaux muraux avec bordure, deux caches ronds dans une colonne verticale. | Projection et éclairage différents du jeu ; profil exact des panneaux et distances métriques non calibrés. |
| [Ron Cobb — Colony Operations Centre](https://roncobb.net/img/filmography/21-AlienS/KA-215-on-Acheron_Colony_Operations_Centre-alienS.jpg) | Dessin de conception de la façade avec rampe et structure extérieure. | Ne constitue pas un relevé du décor filmé. La petite cote sur cette image reste ambiguë ; elle ne justifie aucune conversion de profondeur. |

Les deux photogrammes, de 1 350 × 900 pixels, ont respectivement les SHA-256 `639aa17a1fb5d1648ba88f20d2bb61bced8e7e2ca6c375d6d79741be759d0fb4` et `89decd2da5d1f0b37b3b41f88a4e8bc23b04e7c6bb134ef69f79faf9d38c5ed9`. Les images de travail et les rapports restent hors de la distribution, dans le dossier local de revue.

## Choix d’intégration et inconnues

Le plan Films conserve sa trame SPEE de 10 m et son toit à 3,4 m. Les baies donnent sur le véritable hub voisin, de part et d’autre de la porte existante. Leur position au sud, leurs quatre panneaux, leurs dimensions, l’espacement de la grille, l’implantation des panneaux muraux, les couleurs et les matériaux sont des adaptations au niveau existant. Ce lot ne certifie pas ces valeurs comme dimensions du plateau.

Le toit opaque reste à son altitude initiale ; son habillage peu profond et sa grille remplacent le toit texturé générique d’Operations, sans créer un autre étage. Aucun plénum, conduit praticable ou accès vertical supplémentaire n’est inventé. La liaison verticale filmée reste à documenter avant une reconstruction fonctionnelle complète.

Les vitres laissent passer la perception visuelle des acteurs. Elles bloquent les projectiles, les dommages des alliés et des hostiles, les griffes du loader et le déplacement du corps. Elles restent non destructibles : ce comportement est une adaptation du projet, et non une reproduction complète du verre du film. La ligne physique demeure le comportement par défaut pour les armes, les commandes et les interactions.

Le modèle extérieur `hh_operations.glb` n’est pas remesuré dans ce lot : la rampe et la profondeur doivent faire l’objet d’un relevé cohérent avant modification. Les variantes RPG restent distinctes et ne reçoivent pas cette géométrie.

## Contrôles

`scripts/verify-spee-hadley-architecture.mjs` exerce la perception native FIELD, un mur opaque témoin, un tir consommant réellement une munition, l’arrêt du corps devant le vitrage, les tirs alliés et hostiles, puis le parcours depuis l’entrée avec objectifs, reprise JSON et extraction. Les fixtures d’acteurs passifs sont déclarées dans le test. `scripts/verify-spee-hadley-ops-view.mjs` contrôle les instances Three, les rayons réels, la correspondance des enveloppes physiques et la libération des ressources.

Les captures de revue utilisent avant/après les mêmes trois poses, FOV 76°, buffer 720 × 480, qualité 0, pixel ratio 0,75, ombres désactivées et ennemis neutralisés. Elles prouvent le rendu du niveau réel à configuration fixe ; elles ne reproduisent pas les caméras du film, ne remplacent pas le parcours natif et ne constituent pas une mesure de FPS. Le terminal UA apparaît dans un lot distinct intégré en parallèle.

La fiche [.fidelity/subjects/hadley-film-operations](../../.fidelity/subjects/hadley-film-operations/README.md) conserve les limites de cette révision. Aucun statut global « 1:1 » n’est accordé.

## Reprise après la première contre-revue

La première contre-revue a rejeté les panneaux plats mêlés aux petites grilles du matériau générique, ainsi que l’espacement vertical de la colonne. L’état correspondant et ses preuves restent archivés hors dépôt dans `resume-hadley/attempt-01` et `after-v2` ; la révision 001 est conservée.

La passe suivante masque ce matériau concurrent sur les deux murs latéraux avec un parement uni. Les nouveaux panneaux comportent un cadre épais saillant, un biseau incliné et un champ central effectivement en retrait. Un canal sombre au-dessus et un bandeau inférieur séparé reprennent les registres visibles du photogramme. La paire ronde commence plus près du sommet de son support ; une grille verticale localisée et sa lèvre saillante occupent sa partie basse. La géométrie visible reste comprise dans les enveloppes physiques du site. Les tests Three vérifient les trois profondeurs par de vrais rayons et le raccord de la grille, en plus des contrôles existants.

Les dimensions absolues, le nombre complet de panneaux et la projection du plateau restent indéterminés. Les captures `after-v3` reprennent les trois caméras inchangées ; une nouvelle contre-revue est requise pour cet état, liée à une nouvelle empreinte de dossier. L’avis rejetant `after-v2` ne vaut pas avis sur `after-v3`.

## Traverse ronde et rapports locaux du panneau

La contre-revue de `after-v3` a encore rejeté la traverse manquante et les panneaux trop allongés. La passe `after-v4` ajoute une traverse réellement cylindrique, avec une enveloppe physique concordante, interrompue par le support des deux caches. La grille locale existante reste inchangée.

L’extrait exact du panneau dégagé du photogramme Hicks donne approximativement 228 × 169 pixels pour le cadre extérieur et 188 × 116 pixels pour le champ intérieur, soit des rapports de 1,35 et 1,62. Les relevés manuels ont une incertitude d’environ trois pixels. Le module du jeu reprend ces rapports et un encadrement plus large en haut et en bas. Le nombre de répétitions sur les murs reste une adaptation au volume SPEE existant.

Le test projette les véritables sommets du modèle à travers la caméra native déclarée ; il vérifie les rapports apparents à une tolérance de 0,05, ainsi que la section ronde de la traverse par deux rayons décentrés. Cette vérification locale ne calibre pas les optiques du film et ne donne aucune dimension métrique du plateau. Les trois poses larges restent fixes ; une vue native rapprochée supplémentaire permet d’examiner le relief de la traverse et du cadre.

## Couronnements individuels

La contre-revue de `after-v4` a validé la présence des équipements visibles et a rejeté le couronnement encore manquant. `after-v5` ajoute au-dessus de chaque grand cadre un volume extrudé à épaules obliques, dessus trapézoïdal rétréci et face biseautée en retrait. Une baguette ronde horizontale ressort de cette face. Les couleurs ne servent pas à simuler ces reliefs.

Avant les nouvelles captures, les deux photogrammes et les extraits exacts ont été relus pour les cadres, couronnements, traverse, support des deux caches, grille et lèvre. Les parties masquées et les reflets ne sont pas interprétés comme de nouveaux équipements. La grille, les cadres et leurs rapports locaux, la traverse, les caches, les baies, les portes et les hauteurs sont conservés. Les nouveaux volumes utilisent un préfixe de collision distinct ; aucun identifiant ou volume existant n’est remplacé.

Les tests vérifient les épaules par des rayons qui rencontrent le bas et dégagent les angles supérieurs, le dessus rétréci, la profondeur de la face et la baguette réellement saillante. Les trois vues larges et la vue rapprochée gardent les poses précédentes. La révision 004 attend un nouvel avis indépendant ; les révisions 001 à 003 et les images précédentes restent figées. Les dimensions et optiques inconnues du film restent inconnues.
