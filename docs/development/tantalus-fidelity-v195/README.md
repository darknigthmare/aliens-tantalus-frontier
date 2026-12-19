# Intérieur du Tantalus — continuation V195

Ce lot poursuit le commit `6480506ec7ad418cdd2a587694ebcf4c0ea4f58b`. Il remplace des silhouettes et des enveloppes encore génériques, puis réorganise la cryostase autour des véritables portes, échelles et supports. Les notices V193/V194 décrivent leurs révisions antérieures ; leurs images, reçus et inverses ne sont pas réécrits.

| Famille | Production V195 | Contrat de rendu |
| --- | --- | --- |
| Postes spécialisés | Quatre PNG, onze admissions : dix annexes et les capteurs | Cabinets complets ou table d’autopsie ; pieds, capot solide, matelas et écrans repérés dans chaque source |
| Machines et utilitaires | Quatre PNG | Silhouettes complètes, vues frontales et variantes obliques ; appuis et contacts natifs explicités |
| Revêtements d’habitat | Un PNG, deux modules | Parois frontales répétées à une hauteur architecturale définie ; ouvertures vitrées réservées |
| Petit mobilier | Un PNG, trois objets originaux du Tantalus | Deux tables et un tabouret bas ; surfaces y602 et pieds y624 |
| Véhicules | Images déjà présentes dans le dépôt | Modèles militaires correspondant au rôle, sans nouvelle image dans le lot V195 |

Les dix nouveaux PNG sont conservés sans retouche de pixels. L’admission indépendante vérifie leurs dimensions, tailles, empreintes et descripteurs. Les deux images V194 réutilisées par les machines gardent leurs propres empreintes. Les scripts et notices de développement restent exclus du build.

## Sources et portée artistique

Les modèles de production Torrens publiés par [Liam Tart](https://pogop.artstation.com/projects/Ze1zN), les environnements et kits de [Tunde Glover](https://tunde_glover.artstation.com/projects/obooow), ses [planches de production](https://tunde_glover.artstation.com/projects/n0qqPo), les concepts cliniques de [Brad Wright](https://www.artstation.com/artwork/xJbym) et ses [études d’environnements](https://www.artstation.com/artwork/0qgPV) fournissent les formes visibles documentées. La photographie de décor publiée par [American Cinematographer](https://theasc.com/article/behind-the-scenes-of-alien/) fournit une référence de matériaux et de réseaux techniques.

Les concepts ne prouvent pas l’identité d’un modèle final du jeu. Les couchettes superposées utilisent aussi un [travail personnel de Liam Tart](https://www.artstation.com/artwork/kl9LA), distinct de ses modèles de production Torrens. Ce statut est conservé dans la provenance.

Les fonctions propres au Tantalus, les assemblages de commandes, les proportions compactes, les vues frontales et les faces cachées reconstruites sont des adaptations du projet. Les distances et mesures en pixels décrivent le moteur et le blockout ; elles ne constituent pas des dimensions canoniques du vaisseau. Les déclarations `exact:false` et `canonExact:false` restent applicables. Aucune certification de fidélité canonique 1:1 n’est donnée aux 35 espaces.

Le poste d’évacuation représente ses commandes. Une banque complète de nacelles EEV reste non renseignée, faute de référence primaire associée au lot. Les références retenues ne permettent pas de lui attribuer une apparence précise.

## Petit mobilier original du Tantalus

Trois petits meubles reçoivent des modèles originaux du Tantalus. Ils ne sont attribués à aucun prop canonique d’Alien. Les corps opaques mesurent 22 pixels de haut dans les anciennes boîtes de 32 pixels : les dix pixels supérieurs restent vides, les surfaces sont à y602 et les pieds à y624. Les livres, tasses et autres détails conservent leurs contacts natifs.

| Salle | Rôle | Gabarit actuel en pixels | Appui supérieur / pieds |
| --- | --- | --- | --- |
| Quartiers | `crew-bedside-table` | 28 × 32 | y602 / y624 |
| Refuge | `private-reading-table` | 42 × 32 | y602 / y624 |
| Refuge | `personal-stories` — tabouret bas | environ 25,36 × 32 | y602 / y624 |

Le relevé initial des primitives et les sources examinées figurent dans [stations.json](stations.json), champ `remainingSmallFurniture`. L’admission du nouveau lot est décrite dans [small-furniture.json](small-furniture.json). Ce sont trois créations du projet, comptées séparément des reconstructions guidées par une source de franchise. Une image en attente conserve le rendu de secours natif.

## Géométrie et intégration

Les nouveaux postes admettent ensemble leur source, leur appui physique et leur rendu. Leurs capots ou matelas correspondent aux surfaces réellement peintes. Les enveloppes d’interaction existantes sont conservées et vérifiées séparément. Ces admissions physiques sont décrites dans [stations.json](stations.json).

En cryostase, les couchettes fermées utilisent les appuis existants. Les fournitures rejoignent le sol ou des montures murales réellement dessinées. La couchette 04 utilise le palier haut à y376. La capsule active 03 conserve son réveil et son matelas V194. La trappe `cryo-vent` passe de x4620 à x4640 dans la fabrique de géométrie partagée : le rendu, l’entrée et le retour natif utilisent la même position. La réserve de transition est ajustée uniquement dans le coin terminal est sans porte ; les réservations des portes, ascenseurs et échelles sont conservées. Les identifiants du graphe et le schéma de sauvegarde 52 sont conservés. [level-design.json](level-design.json) précise les positions, réservations et exceptions.

Les baies architecturales sont peintes avant leurs équipements passifs. Les cadres de passage et les couches avant gardent leur phase native. Les détails soutenus par une banquette suivent la source effectivement dessinée ; une image en attente conserve le plan du rendu de secours.

Le lot véhicules utilise deux PNG existants byte-identiques. Il mesure huit segments d’appui dans leurs silhouettes, conserve les identités/actions, le stationnement et les anciennes approches E. Le nouveau consumer du hub est documenté dans [vehicles.json](vehicles.json) ; le manifeste historique V115 et sa mention `runtimeIntegrated:false` restent inchangés.

Le registre batch V168 conserve ses **100 installations authored**. Le plan V195 en admet **98** : 85 corps primitifs et 13 silhouettes atlas ; les 31 assemblages de service sont conservés. Deux équipements facultatifs du hangar restent dans les données mais ne sont pas peints : `T168-E02` (accumulateur hydraulique, x640/y350, 80 ×56) et `T168-E03` (chargeur de batteries, x800/y350, 80 ×56). Leurs enveloppes de 4 pixels croisent la réservation du nouvel UD4L, plus haut que le dessin V139. Aucun autre ID n’est omis.

Le contrôle des surfaces murales restantes n’a trouvé aucun socket de 80 ×56 libre sans déplacer d’autres installations ou enfreindre une réservation existante. Les tests exigent ces deux rejets précis, leur motif `existing-reservation` et leur seul conflit `parked-vehicle`. Une contre-épreuve remplaçant uniquement cette réservation par celle de V139 réadmet exactement ces deux IDs et rétablit le total 100. Cette révision n’a modifié aucun code produit ni les anciennes notices de résultat. [level-design.json](level-design.json), champ `reviewedOptionalBatchOmissions`, conserve les rectangles et la preuve.


## Notices et vérification

- [Postes spécialisés](stations.json) : onze sources, appuis, admissions physiques et limites des petits meubles.
- [Machines et assemblages arrière](machinery.json) : cellules complètes, projections, supports et références par objet.
- [Enveloppes](envelopes.json) : matériaux, découpes des ouvertures et plans concernés.
- [Level design](level-design.json) : blockout, trappe native, réservations et détails soutenus.
- [Véhicules](vehicles.json) : références existantes retenues, huit appuis et contrat de placement.
- [Petit mobilier](small-furniture.json) : créations originales, transparence, gabarits et contacts des trois objets.

`npm run test:tantalus:interior` regroupe les contrôles V195 disponibles ; `npm run qa:tantalus:interior` exécute la recette navigateur. Les assertions Node, les rendus de composants et les parcours natifs constituent des preuves distinctes. Les résultats d’intégration et leurs limites seront consignés dans [la couverture](coverage.md), avec les empreintes des octets produit réellement examinés.
