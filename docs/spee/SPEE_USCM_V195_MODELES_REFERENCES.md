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

Le moniteur du circuit de vidéosurveillance reste à raccorder : alimenter ce circuit ne transforme plus le M314 en radar de cibles immobiles. La seconde passe ci-dessous remplace l'impact unique du M37A2 et la tolérance de visée élargie du M56. Les silhouettes, détails, textures et proportions complètes des autres armes, véhicules, vaisseaux et créatures restent à comparer individuellement. Aucun modèle n'est certifié 1:1 par ce lot.

### Vérifications de ce lot

- 36/36 tests réussis : suites existantes `verify-spee-game-v192`, `grid-v207`, `xenos-v197`, `hands-v202` et `arsenal-1to1-v188`.
- 3/3 tests de pose Three.js réussis via `npm run test:film-pose` dans le preview. Les membres proviennent des articulations des GLB livrés ; aucun rendu n'est simulé par ces assertions.
- Build Vite du preview réussi dans la copie ciblée des sources et modèles. Les modèles non concernés absents de cette copie utilisent les formes de secours ; ceci n'est pas une validation complète du build historique 2D ni de sa distribution.
- Revue WebGL Chromium : trois captures du vrai chargeur GLTFLoader + MeshoptDecoder, des modèles et des fonctions de dessin/animation du jeu. Avant : GLB et `figures.mjs` de `efe67aec`. Après : sources et GLB corrigés. Lumières et caméra identiques, grille au sol ; contrôle de repos et de course. Aucune erreur JavaScript ou console sur le dernier passage. Assertions supplémentaires : Brown Bess appliqué au GLB du M41A et finition noire personnalisée préservée.
- Les captures utilisent une scène de revue dédiée, sans profil de joueur, sans mission injectée, avec matrice neutre pour le shader de réflexion. Elles ne constituent pas un parcours de mission dans le navigateur.
- Le workflow SPEE exécute désormais aussi le contrôle de pose et le build du preview, avec `npm ci` sur son verrou de dépendances. Les nouveaux fichiers de revue restent admis exactement en source et interdits dans la distribution historique construite.

[Repos avant/après](reviews-20261229/film-posture-idle.png) · [Course avant/après](reviews-20261229/film-posture-run.png) · [M41A avant/après](reviews-20261229/m41a-paint.png)

Le contrôle global `verify-spee-models-v195` ne peut pas conclure dans la copie ciblée : les corps humains et le M577 n'y sont pas matérialisés. Ses deux échecs de fichiers absents ne sont pas comptés parmi les 39 réussites ci-dessus. Autre limite préexistante : les épaves placent leurs ponts côte à côte dans la simulation ; les retours du détecteur ne sont pas encore reprojetés à la distance physique réelle entre ponts.

## Seconde passe du 29 décembre — gerbe, pompe et smartgun

Base vérifiée : SPEE `a82031b29de861f54425e483f261b6c01f59eeda`, PR #93, branche `docs/spee-uscm-foundation`. Les métadonnées des quatre PR ouvertes ont été consultées ; BIOFORGE #94 reste séparé. La référence distante main est vérifiée à `09d046c0` : cette passe ne fusionne aucune autre branche.

### Changements jouables

| Élément | Comportement obtenu | Réglage ou limite d'adaptation |
| --- | --- | --- |
| M37A2, gerbe | Huit trajectoires répartissent les dégâts d'une cartouche ; chaque plomb s'arrête sur son propre obstacle, corps ou œuf. Plusieurs cibles voisines peuvent être atteintes. | Huit plombs, cône initial de 0,05 rad et dégâts sont des valeurs du projet, pas des spécifications canoniques établies. La portée et l'atténuation existantes sont conservées. |
| M37A2, présentation | La vraie pièce GLB `pump` coulisse avec la main gauche en première et troisième personne. Traceurs et impacts suivent chaque plomb ; son, éclair, recul, dépense et statistiques restent comptés une fois par cartouche. | Course de pompe de 8,5 cm entre 0,12 et 0,66 s après le tir ; cycle adapté à la cadence de jeu. Le port sans crosse est rapproché pour conserver la prise gauche. Le rechargement complet reste simplifié. |
| M56, acquisition | Une cible mobile admissible dans un cône 3D dégagé oriente réellement le rayon ; les volumes de collision ne sont plus agrandis. Les morts, cibles hors scène, rendues ou camouflées sont exclus de l'acquisition. | Cône de 0,14 rad, ou 0,18 avec la compétence existante ; portée de 80 m conservée. Le mouvement réutilise la vitesse physique mesurée pour le M314. Une cible immobile reste touchable par visée manuelle. |
| M56, canon et bras | `smartgunAim()` fournit le même calcul pur au tir et au rendu. Le canon visible suit les angles suivis, avec ses mains, en première et troisième personne. | La dispersion et le recul restent des retours de jeu ; il ne s'agit pas d'une simulation électromécanique complète. |
| M56, harnais | Socket du plastron, coude et spigot rejoignent leurs points réels même en marche, accroupissement et visée inclinée. L'arme reste dans la portée des deux liens rigides avant de placer les mains. | Le modèle de harnais et ses dimensions ne sont pas reconstruits ni certifiés conformes à l'accessoire original. |

Référence primaire complémentaire : [HCG / Sideshow, M56](https://www.sideshow.com/collectibles/aliens-m56-smartgun-hollywood-collectibles-group-906248). La fiche et les vues du modèle sous licence décrivent le suivi infrarouge sensible au mouvement. Elles ne fixent ni le cône d'acquisition, ni les paramètres d'équilibrage employés ici. La variante L56A3 de Fireteam Elite n'est pas renommée en M56.

### Vérifications de cette passe

- **504/504 tests Node SPEE** : `node --test scripts/verify-spee-*.mjs`, sans échec, annulation ni test ignoré. Les huit nouveaux tests de tir utilisent le vrai pas de simulation dans un stand contrôlé : décors retirés, cibles placées et passives, obstacles ajoutés explicitement. Ils couvrent gerbe, dégâts partagés, cartouche unique, statistiques, œufs, murs, porte fermée, visibilité géométrique, immobilité, camouflage, cône vertical, accroupissement et pureté du calcul de visée.
- La CI de la base échouait sur une seule assertion historique V210 exigeant encore la révélation d'un immobile après enquête. Le test vérifie désormais la conservation de la conclusion et des trois indices après reprise, et l'absence de contact immobile avant comme après enquête. Le paiement unique garde son test distinct. Les autres contrôles ne sont pas désactivés.
- **5/5 tests Three.js** : `npm run test:film-pose --prefix tools/spee-preview`. Les deux nouveaux cas utilisent les vrais GLB des machines et le squelette livré du corps masculin, sans meshes humains ni textures dans ce test Node. Contrôle de pompe et prise gauche dans les deux vues ; 3 240 poses de smartgun couvrent vitesses, visée, angles, accroupissement et bras rigides. Ces assertions cinématiques ne constituent pas une recette artistique.
- `verify-spee-models-v195` passe **2/2** dans cette copie complète des modèles ; ces deux cas sont déjà inclus dans les 504, pas ajoutés une seconde fois. Les fichiers humains et M577 auparavant absents sont cette fois présents.
- `npm ci` et build Vite du preview réussis. L'avertissement de taille de chunk Three.js reste présent. Le runtime et la distribution historiques 2D ne sont pas reconstruits dans ce lot.
- Revue WebGL Chromium avec les vrais GLB et fonctions de rendu : caméra, lumière et modèles identiques, avant `a82031b` et après. À 0,38 s, la pompe passe de sa position fixe à un recul de 8,5 cm avec la main gauche. Sur la pose de harnais photographiée, le défaut spigot–attache passe d'environ 5,0 cm à moins de 10⁻¹² m par calcul numérique ; ce résidu n'est pas une précision de fabrication. Aucune erreur JavaScript ou console sur ce passage.

- Recette dans le preview complet, profil Chromium neuf : chargement du parcours d'instruction, équipement de contrôle, ennemis neutralisés, puis un vrai clic de souris. Une seule cartouche passe de 8 à 7, un événement contient huit plombs, la pompe atteint −8,5 cm puis revient au repos. Le canon M56 suit ensuite des angles de visée injectés pour isoler le raccord de rendu ; les cibles réelles sont couvertes par les tests de simulation. Le résidu directionnel est inférieur à 10⁻¹². Aucune erreur JavaScript ou console. Ce scénario ne prétend pas finir une mission de campagne.
- QA reproductible : après `npm run dev --prefix tools/spee-preview`, exécuter `BASE_URL=http://127.0.0.1:5173/ PLAYWRIGHT_MODULE=<chemin-module-playwright> CHROMIUM=<exécutable> node tools/spee-preview/verify-weapons-browser.mjs <sortie>`. Le module Playwright et Chromium proviennent de l'installation locale externe ; ils ne sont pas ajoutés aux dépendances de production. La requête `?qa` fournit les accès de test déjà présents. Le rapport JSON va dans le dossier indiqué. La mesure des angles ne demande pas de capture de la scène complète.
- Trois fichiers nouveaux sont admis exactement en source : ce pilote et les deux JPEG. Le contrôle vérifie leur refus en distribution historique construite et refuse aussi un fichier voisin inconnu.

[Pompe et main gauche](reviews-20261229/m37a2-pump.jpg) · [Attache du harnais](reviews-20261229/m56-harness.jpg)

Les deux comparaisons sont des scènes de revue dédiées avec matrice neutre pour le shader de réflexion. Aucun modèle n'est régénéré dans cette passe. La recette globale 1:1, le moniteur de vidéosurveillance, les distances physiques inter-ponts et les autres silhouettes restent ouverts. La CI de la nouvelle tête et son éventuelle production doivent fournir leurs propres résultats.
