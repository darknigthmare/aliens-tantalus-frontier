# Level design et structure du Tantalus — V196

Cette continuation part du commit `dae4e5604b732023501450946195a97d1d3ee3fc`. Elle complète le placement des décors, les matériaux de structure et les appuis visibles du Tantalus. Les notices et images V193–V195 restent des références de leurs révisions antérieures ; leurs reçus et inverses sont conservés.

## Images et consommateurs

Les cinq PNG V196 sont des créations originales du projet Tantalus, avec `exact:false` et `canonExact:false`. Leurs proportions et mesures décrivent le moteur ; elles ne certifient pas des dimensions ou des modèles canoniques d’Alien.

| PNG | Consommateurs et contrat |
| --- | --- |
| `structure-strips.png` | Coque, chants et chemins de câbles ; les anneaux natifs et leurs découpes restent inchangés, les joints restent lisibles |
| `service-floor.png` | Sols arrière des 35 espaces : deux matériaux nouveaux, plus le matériau industriel du floor-kit V194 réemployé intact |
| `instrument-housings.png` | Onze instruments ; les faces, aiguilles et états restent dessinés par leurs callbacks natifs |
| `evacuation-open.png` | Nacelle de survie monoplace ouverte, avec espace humain mesuré et deux contacts du berceau |
| `evacuation-closed.png` | Nacelle monoplace fermée, dans un berceau mural avec fixations dessinées |

Les deux nacelles forment une banque passive dans l’annexe d’évacuation. Leur apparence originale n’est pas attribuée à l’EEV multipersonne d’Alien 3. Elles n’ajoutent ni porte jouable, ni interaction, ni destination.

Les sélections et plans de matériaux figurent dans [structure.json](structure.json), [service-floor.json](service-floor.json), [instruments.json](instruments.json) et [evacuation.json](evacuation.json). Les PNG sont admis par dimensions, taille et SHA-256 ; les originaux sélectionnés gardent leurs octets.

## Placement et accès

Le [plan de level design](level-design.json) conserve les objets et leur fonction tout en corrigeant leurs positions et réservations. Le plan actif admet les 100 installations batch, leurs 87 corps d’équipement et 13 éléments d’atlas, les 31 services et les 100 enrichissements. Les contrôles historiques V195 conservent séparément leur état de 98 installations, dont 85 corps d’équipement et 13 éléments d’atlas.

Les kits, la plaque du hangar et la lampe sont explicitement admis. La lampe native ajoutée est mesurée à `{x:450.8,y:191,w:70.4,h:12}` : les anciennes 305 entrées restent vérifiées séparément du runtime à 306. Les réservations de portes, ascenseurs, échelles et passages gardent leurs contrôles.

Le poste opérationnel du hangar répond à E depuis sa passerelle à y316, avec le joueur effectivement posé sur son appui et à portée. Son sélecteur et son activation utilisent la même garde. Le sol à y624 ne donne plus accès au poste situé au-dessus. [booth-access.json](booth-access.json) décrit les cas admis et refusés.

Les identifiants et le schéma de sauvegarde 52 sont conservés. Les peintres de matériaux ne déplacent pas les acteurs ; les changements de placement sont admis par le modèle partagé.

## Vérification

`npm run test:tantalus:level-design` regroupe les suites V196. `npm run qa:tantalus:level-design` pilote la recette navigateur. Les assertions Node, les vues de rendu et les parcours natifs restent des preuves distinctes. Les trois CLI indépendantes ont réussi : 41 vues pour 35 espaces, neuf contrôles de routes et cinq contrôles d’actions. Un aperçu CCTV supplémentaire en lecture seule a été vérifié séparément. Les 1 105 empreintes (1 104 fichiers produit et un pilote) sont restées identiques. Les résultats, fixtures et limites sont consignés dans [coverage.md](coverage.md) et [coverage.json](coverage.json). Les 33 cas V196 et les 84 cas historiques ont également réussi.

La continuation de source récupère les octets exacts de dae pour chaque hôte ou suite héritée modifié. Les nouveaux modules entrent dans le shell hors ligne ; les notices et outils restent exclus du build.

## Limites CI relevées sur la tête précédente

Sur `dae4e560`, Vercel signale le quota `api-deployments-free-per-day` (« more than 100 »). Aucune relance manuelle de déploiement, aucun paiement ni réglage de compte n’a été engagé.

Le [run River of Pain](https://github.com/darknigthmare/aliens-tantalus-frontier/actions/runs/48634901128) passe ses admissions et son build, puis son pilote attend directement `#title-river-of-pain`, masqué dans le sous-menu EXTENSIONS. Ce pilote et les fichiers de menu concernés sont inchangés depuis la base main `982c2ded`. Ce run ne prouve donc pas un parcours DLC réussi. Ces causes sont documentées sans correction hors du périmètre Tantalus ; aucune réussite de la CI globale n’est revendiquée.
