# SPEE V195 — Personnages, véhicules et armes modélisés

Les personnages, les machines et les armes principales sont maintenant des modèles construits dans Blender. Les anciennes formes du jeu ne servent plus que si un fichier ne se charge pas.

**Aucune certification « 1:1 » (0/30).** Les modèles suivent des photos et des fiches publiques ; seule une personne peut signer la conformité, pièce par pièce.

## Personnages

- Deux corps (féminin, masculin) à proportions humaines : *Human Base Meshes* v1.4.1 de Blender Studio, licence **CC0**, <https://download.blender.org/demo/asset-bundles/human-base-meshes/>. Le jeu ne contient que la tête, les bras et les mains de ces corps ; le reste est toujours un vêtement.
- Vêtements drapés par simulation de tissu, squelette avec poignets et mains, neuf variations de visage, paupières, parole, cheveux et barbe en mèches.
- Au-delà de 7 m, chaque personnage passe à une version allégée de ses pièces.

## Références et écarts restants

| Élément | Appui | Écarts connus |
| --- | --- | --- |
| Armure M3, casque M10 | avpcentral.com/m3-armor, thearmorylife.com/colonial-marine-armor-project | pas d'inscriptions personnelles ; camouflage recréé |
| M41A | natedsanders.com (lot 46649), avpcentral.com/m41a-pulse-rifle-history-and-variants | marquages simplifiés |
| M56 et harnais | hollywood-collectibles.com, avpcentral.com/m56-smartgun-specs-types-operators | harnais : pièce la moins proche |
| M240, M314 | hollywood-collectibles.com, avpcentral.com | textes simplifiés |
| M37A2 | commons.wikimedia.org/wiki/File:Ithaca_37.jpg | |
| VP70 | modernfirearms.net, athlonoutdoors.com | |
| M4A3, M83 SADAR | avpcentral.com/colonial-marine-weapons-uscm-arsenal | adaptations : photos insuffisantes |
| M577 | starshipmodeler.com/rv/ps_apc.htm, brothers-brick.com, avpcentral.com/m577-apc | largeur de 3 m tirée des photos (4 m sur certaines fiches) |
| UD-4L | hollywood-collectibles.com/aliens-dropship | nez simplifié |
| P-5000 | avpcentral.com/p-5000-power-loader | |
| UA 571-C | avpcentral.com/ua-571-c-automated-sentry-gun | dos et pieds interprétés |

La M42A, la M41AE2 et les autres armes de rechange gardent une construction du projet.

## Fabrication

Scripts et mode d'emploi : `tools/spee-assets/README.md`.

## Limites

- Aucune mesure de fluidité sur une vraie carte graphique ni sur téléphone.
- Créatures : voir `SPEE_USCM_V197_XENOMORPHES.md`.

## Vérification

`node --test scripts/verify-spee-models-v195.mjs`

## Revue de fidélité du 29 décembre 2026

État examiné : `main` à `09d046c0`, SPEE à `efe67aec`, BIOFORGE à `9912b7dd`.
L'inventaire GitHub comporte 82 branches et quatre PR ouvertes. Les têtes des PR ont été comparées ; les 82 branches n'ont pas toutes fait l'objet d'une revue visuelle.

| PR | Périmètre observé | Conséquence pour cette correction |
| --- | --- | --- |
| #91 | Intérieur Tantalus 2D ; conflits avec main | Préserver ses décors ; aucune fusion dans ce lot |
| #92 | Bibles, campagne et DLC ; conflits avec main | Préserver les sources et références existantes |
| #93 | Runtime spatial SPEE, modèles Blender, preview et documentation | Branche corrigée ; son ancienne mention « documentation uniquement » était obsolète |
| #94 | BIOFORGE, Xeno Trials, variantes 2D et commandes mobiles | Aucun SPEE dans cette branche ; ses ajouts ne sont pas remplacés |

SPEE accuse onze commits de retard sur main à cette date. Aucun de leurs 65 chemins modifiés ne touche `src/spee/`. Ce lot reste localisé à SPEE ; il ne constitue pas une fusion de ces onze commits ni une mise à jour de la production.

### Corrections intégrées

- **Big Chap 1979 et Warrior 1986** : deux GLB régénérés, talons abaissés, métatarses raccourcis, ergot de jeu retiré. Générateur, articulations et animation partagent ces proportions. La course de ces deux variantes reste bipède ; le Runner garde sa posture propre. Voir le suivi V197.
- **M41A** : la finition réglementaire emploie une approximation de Brown Bess (`#665b49`), y compris dans sa forme de secours. Les peintures choisies par le joueur restent applicables. Il s'agit d'une décision de rendu sous lumière neutre, sans calibration colorimétrique de l'accessoire original.
- **M41A, fonctionnement** : le lance-grenades attend la fin du rechargement du fusil ; il est également indisponible pendant le portage, l'accrochage d'un parasite et l'usage du chargeur P-5000. Le tir consomme une grenade et conserve les cartouches du fusil. Le délai existant est un réglage de gameplay ; la balistique instantanée du lance-grenades reste une adaptation.
- **M314** : le jeu mesure le déplacement physique des acteurs entre deux pas de simulation. Une cible connue de l'IA, une caméra alimentée, un indice résolu ou une minuterie de conduit ne suffisent plus à produire un contact immobile. Les retours sont anonymes : même symbole, couleur et traitement sonore pour un allié ou un hostile mobile. Les corps morts et les créatures hors scène sont exclus. Les émergences et transferts discontinus ne produisent pas de faux déplacement.

### Références primaires retenues

| Cible | Référence | Ce qu'elle permet de contrôler |
| --- | --- | --- |
| Big Chap | [Hot Toys / Sideshow](https://www.sideshow.com/collectibles/alien-big-chap-hot-toys-914712?var=9147121) | Variante 1979, silhouette, dôme et jambes ; aucune dimension de figurine convertie en mesure anatomique canonique |
| Warrior | [CoolProps / Sideshow](https://www.sideshow.com/collectibles/aliens-alien-warrior-life-size-head-coolprops-902729) | Variante 1986, tête striée ; les deux crânes restent distincts |
| M41A | [HCG / Sideshow, Brown Bess](https://www.sideshow.com/collectibles/aliens-pulse-rifle-brown-bess-hollywood-collectibles-group-909920) | Carénages, pompe sous le canon, compteur 95 ; ce compteur seul ne prouve pas une capacité maximale universelle |
| M314 | [HCG / Sideshow](https://www.sideshow.com/collectibles/aliens-m314-motion-tracker-hollywood-collectibles-group-905454) | Boîtier spécifique et séquence de contacts qui approchent ; la portée et le seuil du jeu restent des adaptations |

Le détecteur d'Isolation et ses règles d'affichage ne sont pas substitués au modèle M314 d'Aliens. La correction retire l'identification magique et la révélation d'immobiles ; elle ne prétend pas simuler exactement le capteur du film.

### Écarts encore ouverts

Le moniteur du circuit de vidéosurveillance reste à raccorder : alimenter ce circuit ne transforme plus le M314 en radar de cibles immobiles. Le M37A2 utilise encore un impact unique plutôt qu'une gerbe. L'assistance du M56 est encore une tolérance de visée élargie. Les silhouettes, détails, textures et proportions complètes des autres armes, véhicules, vaisseaux et créatures restent à comparer individuellement. Aucun modèle n'est certifié 1:1 par ce lot.

### Vérifications de ce lot

- 36/36 tests réussis : suites existantes `verify-spee-game-v192`, `grid-v207`, `xenos-v197`, `hands-v202` et `arsenal-1to1-v188`.
- 3/3 tests de pose Three.js réussis via `npm run test:film-pose` dans le preview. Les membres proviennent des articulations des GLB livrés ; aucun rendu n'est simulé par ces assertions.
- Build Vite du preview réussi dans la copie ciblée des sources et modèles. Les modèles non concernés absents de cette copie utilisent les formes de secours ; ceci n'est pas une validation complète du build historique 2D ni de sa distribution.
- Revue WebGL Chromium : trois captures du vrai chargeur GLTFLoader + MeshoptDecoder, des modèles et des fonctions de dessin/animation du jeu. Avant : GLB et `figures.mjs` de `efe67aec`. Après : sources et GLB corrigés. Lumières et caméra identiques, grille au sol ; contrôle de repos et de course. Aucune erreur JavaScript ou console sur le dernier passage. Assertions supplémentaires : Brown Bess appliqué au GLB du M41A et finition noire personnalisée préservée.
- Les captures utilisent une scène de revue dédiée, sans profil de joueur, sans mission injectée, avec matrice neutre pour le shader de réflexion. Elles ne constituent pas un parcours de mission dans le navigateur.
- Le workflow SPEE exécute désormais aussi le contrôle de pose et le build du preview, avec `npm ci` sur son verrou de dépendances. Les nouveaux fichiers de revue restent admis exactement en source et interdits dans la distribution historique construite.

[Repos avant/après](reviews-20261229/film-posture-idle.png) · [Course avant/après](reviews-20261229/film-posture-run.png) · [M41A avant/après](reviews-20261229/m41a-paint.png)

Le contrôle global `verify-spee-models-v195` ne peut pas conclure dans la copie ciblée : les corps humains et le M577 n'y sont pas matérialisés. Ses deux échecs de fichiers absents ne sont pas comptés parmi les 39 réussites ci-dessus. Autre limite préexistante : les épaves placent leurs ponts côte à côte dans la simulation ; les retours du détecteur ne sont pas encore reprojetés à la distance physique réelle entre ponts.
