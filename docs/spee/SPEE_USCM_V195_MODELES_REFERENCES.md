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

À l'issue de cette première passe, le moniteur vidéo et les distances entre ponts restaient ouverts ; la troisième passe ci-dessous les raccorde. La seconde passe remplace l'impact unique du M37A2 et la tolérance de visée élargie du M56. Les silhouettes, détails, textures et proportions complètes des autres armes, véhicules, vaisseaux et créatures restent à comparer individuellement. Aucun modèle n'est certifié 1:1 par ce lot.

### Vérifications de ce lot

- 36/36 tests réussis : suites existantes `verify-spee-game-v192`, `grid-v207`, `xenos-v197`, `hands-v202` et `arsenal-1to1-v188`.
- 3/3 tests de pose Three.js réussis via `npm run test:film-pose` dans le preview. Les membres proviennent des articulations des GLB livrés ; aucun rendu n'est simulé par ces assertions.
- Build Vite du preview réussi dans la copie ciblée des sources et modèles. Les modèles non concernés absents de cette copie utilisent les formes de secours ; ceci n'est pas une validation complète du build historique 2D ni de sa distribution.
- Revue WebGL Chromium : trois captures du vrai chargeur GLTFLoader + MeshoptDecoder, des modèles et des fonctions de dessin/animation du jeu. Avant : GLB et `figures.mjs` de `efe67aec`. Après : sources et GLB corrigés. Lumières et caméra identiques, grille au sol ; contrôle de repos et de course. Aucune erreur JavaScript ou console sur le dernier passage. Assertions supplémentaires : Brown Bess appliqué au GLB du M41A et finition noire personnalisée préservée.
- Les captures utilisent une scène de revue dédiée, sans profil de joueur, sans mission injectée, avec matrice neutre pour le shader de réflexion. Elles ne constituent pas un parcours de mission dans le navigateur.
- Le workflow SPEE exécute désormais aussi le contrôle de pose et le build du preview, avec `npm ci` sur son verrou de dépendances. Les nouveaux fichiers de revue restent admis exactement en source et interdits dans la distribution historique construite.

[Repos avant/après](reviews-20261229/film-posture-idle.png) · [Course avant/après](reviews-20261229/film-posture-run.png) · [M41A avant/après](reviews-20261229/m41a-paint.png)

Dans la copie ciblée de cette première passe, le contrôle global `verify-spee-models-v195` ne pouvait pas conclure : les corps humains et le M577 n'y étaient pas matérialisés. Ses deux échecs de fichiers absents ne sont pas comptés parmi les 39 réussites ci-dessus. Le contrôle passe dans la copie complète de la seconde passe. Les plans des épaves restent côte à côte dans la simulation ; la troisième passe ajoute leur reprojection pour le détecteur.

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

Les deux comparaisons sont des scènes de revue dédiées avec matrice neutre pour le shader de réflexion. Aucun modèle n'est régénéré dans cette seconde passe. La CI SPEE de sa tête `909f2307404258877bcc96292239ed0cf60a8c92` a réussi. Le raccord vidéo et les distances entre ponts sont traités ci-dessous ; la recette globale 1:1 et les autres silhouettes restent ouvertes.

## Troisième passe du 29 décembre — lieux et fonctionnement

Base : `909f2307404258877bcc96292239ed0cf60a8c92`, même branche et PR #93. Cette passe modifie la simulation et les fonctions de rendu existantes, sans régénérer les GLB.

| Écart observé | Correction intégrée | Adaptation ou limite conservée |
| --- | --- | --- |
| Le P-5000 était attaché à la caméra et basculait avec le regard. | Le châssis suit le sol et le cap du pilote en coordonnées du monde. Son décalage vertical est calculé sur le corps du GLB livré. Les vrais pivots des bras répondent au coup accepté et à la prise de la reine. Le chargeur garé disparaît après embarquement. | Débattement, cadence et léger balancement des bras sont des choix du projet. Les jambes ne disposent pas encore d'une marche articulée complète et le pilote n'est pas ajouté dans cette passe. |
| L'archive Sulaco demandait de tuer la reine à coups de chargeur, puis de valider un bouton. | Le combat fait progresser une prise, sans retirer les PV de la reine ni compter une mort. Il faut l'approcher du puits pour la capturer vivante, puis ouvrir le vrai sas GLB. Les deux vantaux s'écartent ; reine et chargeur descendent et disparaissent avant que l'extraction soit permise. | Poussée de 0,9 m par coup, capture à 3,5 m du puits et temporisations sont des réglages de mission. Le joueur reste au bord : la descente, l'échelle et le désengagement exact de Ripley ne sont pas reproduits. Le plan du hangar reste adapté. |
| L'objectif barricade de Hadley's Hope se validait dans le mess sans souder une porte. | Le point et le cordon se trouvent maintenant sur la porte sud des opérations, `d3`, entre hub et ops. La porte se ferme avant soudure ; visée, proximité, mains disponibles et carburant sont requis. La soudure bloque passage physique et navigation, puis peut être découpée. Les états soudé et découpé persistent au checkpoint. | L'opération de l'équipier utilise son équipement abstrait et son animation existante ; ce n'est pas une nouvelle chorégraphie détaillée. Le plan de la colonie n'est pas certifié conforme au plateau. |
| La sortie Nostromo ciblait un mur et le Narcissus existant n'était pas placé sur la carte. | Un accès avec porte relie le lock à un quai d'embarquement. Le vrai GLB Narcissus y apparaît à son échelle native, avec un volume de collision contenant sa coque. Objectif et extraction se trouvent au-delà de cette porte ; l'ancien point ne termine plus la mission. | Connecteur, baie et seuil sont des adaptations du projet. Le modèle extérieur existant n'a pas d'intérieur traversable ni de lancement physique ajouté. Sa longueur de 18 m est déjà un choix du générateur ; elle n'est pas certifiée canonique. |
| Les ponts des épaves étaient distants de ±100 m dans le détecteur, comme dans les plans de navigation dépliés. | Les contacts mobiles passent dans un repère physique commun aux puits alignés, avec portée 3D et azimut horizontal. Aucun étage ni camp n'est révélé par le contact. | Les niveaux de plancher 0 / +6,8 / −6,8 m découlent de l'animation existante à deux demi-grimpes ; ils ne sont pas des dimensions canoniques de vaisseau. Les tirs entre ponts restent hors de ce lot. |
| Le circuit caméra était alimentable, sans image à consulter. | Un récepteur CRT au-dessus du tableau reprend les vues de casque déjà utilisées par le M577 : vrai rendu du décor, portes et murs compris. E change de canal une fois par appui. Circuit coupé : écran noir. Équipier à terre, embarqué ou absent : pas de signal. | Boîtier et emplacement sont une adaptation du projet. Optique existante : 66°, format 1,6, portée 160 m ; résolution 256 × 160 ou 384 × 240, capture à proximité seulement. Aucune reproduction exacte d'un écran de film n'est revendiquée. |

Références primaires pour le P-5000 et la confrontation : [Aliens, 20th Century Studios](https://www.20thcenturystudios.com/movies/aliens) et [Power Loader HCG / Sideshow](https://www.sideshow.com/collectibles/aliens-alien-power-loader-hollywood-collectibles-group-905765). Les vues sous licence servent à comparer silhouette et rôle de l'exosquelette ; les dimensions du produit dérivé ne deviennent pas des mesures canoniques. Le raccord des vues de casque reprend `vehicle-interior.mjs`, sans ajouter de caméras fixes fictives sur la carte.

### Vérifications de cette passe

- **524/524 tests Node SPEE** réussis, sans échec, annulation ni test ignoré : `node --test scripts/verify-spee-*.mjs`. Les vingt ajouts couvrent les coordonnées entre ponts, le véritable mouvement de l'escouade et les transferts, la soudure avec ressources et sauvegarde, les gardes de prise du Sulaco, le parcours Narcissus, les reprises d'archive et le récepteur vidéo. Les restaurations de l'état du renderer, y compris après erreur, utilisent un double de renderer dans ces tests Node ; le rendu WebGL est vérifié séparément.
- **6/6 tests Three.js** réussis : `npm run test:film-pose --prefix tools/spee-preview`. Le nouveau cas charge le vrai P-5000 et vérifie ses pivots, le retour au repos, les matrices finies et la stabilité du châssis.
- Build Vite du preview réussi, avec l'avertissement de taille du chunk Three.js déjà connu. Les admissions source des nouveaux fichiers sont exactes ; ils restent exclus de la distribution historique construite et les chemins voisins inconnus sont refusés.
- `verify-franchise-browser.mjs`, Chromium/WebGL réel : archive Sulaco parcourue par le contrôleur d'autopilote existant, sans invulnérabilité, puis vérification des vrais vantaux aux étapes fermée/ouverte. La reine reste vivante pendant la prise et la descente ; résultat de mission avec zéro mort et zéro tir. Fixture Hadley contrôlée : étape opérations terminée, hostiles neutralisés, puis vrais pas de simulation pour souder, bloquer, couper et reprendre. Ce scénario ne prétend pas être une saisie clavier native ni un parcours de campagne complet. Aucun message d'erreur JavaScript ou console.
- Le même pilote charge le vrai Narcissus sur le terrain du Nostromo et mesure ses bornes transformées face au volume de collision et au plafond du quai. Fixture déclarée au dernier objectif, hostiles neutralisés : E simulé à l'ancien point ne valide pas l'embarquement mais soude légitimement la nouvelle porte proche ; une vraie découpe libère ensuite le passage. Le pilote traverse l'accès, valide au nouveau seuil et termine. Échelle native du GLB conservée, coque contenue dans le proxy de collision, aucune erreur JavaScript ou console. Les trois nouveaux tests Node couvrent séparément parcours complet et reprises ; cette observation WebGL ne prétend pas reproduire le lancement du film.
- `verify-weapons-browser.mjs` réexécuté : vrai clic pour le M37A2, huit plombs et une seule cartouche, pompe au repos après cycle ; raccord M56 conservé. Neuf combinaisons cap/inclinaison du P-5000 donnent un corps au sol, un axe vertical et aucun parent caméra, avec résidu numérique inférieur à 10⁻⁸. Les angles du contrôle de chargeur sont injectés pour isoler le rendu.
- Comparaison avant/après du P-5000 : fonctions du jeu à la base ci-dessus et fonctions corrigées, même GLB, même regard incliné, vue extérieure sur fond neutre. Avant, le corps bascule et son minimum est à −0,2705 m ; après, il reste vertical et son minimum au sol. Ces mesures concernent la pose de contrôle, pas les dimensions canoniques du modèle. Aucune erreur JavaScript ou console sur ce passage.
- `verify-monitor-browser.mjs`, Chromium/WebGL réel : activation du circuit par E, capture de scène depuis le casque, puis canal 0 → 1 avec E maintenu pendant 0,2 s simulée sans changement répété. Un équipier mis à terre dans la fixture produit le mode écran « PAS DE SIGNAL », puis la restauration rend le signal ; couper le circuit par E donne le mode noir. Le récepteur et les éléments de première personne sont masqués pendant la capture pour éviter la récursion. Fixture du premier terrain, graine 7, deux équipiers, hostiles neutralisés, qualité 0, ombres désactivées et ratio de pixels 0,5. Le dernier passage propre réussit sans erreur JavaScript ou console. Un essai parallèle avait subi un crash Chromium ; un autre essai utilisait un état d'embarquement incohérent que la simulation réinitialisait. Ils ne sont pas comptés comme réussites.
- La revue de l'image a révélé un défaut que ces premiers contrôles ne détectaient pas : appliquer `setViewport` après `setRenderTarget` multipliait une seconde fois les dimensions par le ratio du canvas. À 0,5, le flux ne remplissait qu'un quart du CRT. La capture utilise désormais le viewport physique du render target, sans modifier les réglages logiques du canvas. Le test Node modélise les deux domaines aux ratios 0,5 / 1 / 2, avec et sans cible précédente, y compris après exception. Le pilote WebGL contrôle aussi les pixels des quatre quadrants du vrai target à l'aide d'une carte de calibration temporaire, retirée avant la capture normale. Ce contrôle est distinct de la revue artistique du décor.

[P-5000 ancré au sol](reviews-20261229/p5000-grounded.jpg) · [Récepteur vidéo en jeu](reviews-20261229/monitor-live.jpg)

Pour reproduire les contrôles de navigateur, lancer le preview, puis utiliser `BASE_URL`, `PLAYWRIGHT_MODULE` et `CHROMIUM` comme pour la seconde passe, avec `verify-franchise-browser.mjs` ou `verify-monitor-browser.mjs` et un dossier de sortie. Leurs rapports JSON restent dans ce dossier. Ces pilotes de développement n'ajoutent pas Playwright aux dépendances de production.

À l'issue de cette troisième passe, marche et pilote du P-5000 restaient ouverts ; ils sont raccordés dans la passe suivante. Proportions et détails à comparer pièce par pièce, chorégraphie complète du sas, métrique des cartes, continuités entre ponts, cabine et lancement du Narcissus restent ouverts. Le raccord de sortie du Nostromo ne reconstruit pas l'architecture complète du vaisseau.

## Quatrième passe du 29 décembre — marche et opérateur du P-5000

Base : `ee3c7cc85c833bc7428d22e493b1c210d84c24f7`, dont la CI SPEE a réussi. Le même chargeur reçoit des pièces articulables et un opérateur lié à ses véritables commandes.

| Domaine | Comportement obtenu | Réglage ou limite |
| --- | --- | --- |
| Jambes | Les cuisses, tibias et pieds ont leurs vrais pivots distincts. Un appui reste au sol pendant que l'autre pied avance ; les pieds restent plats et les longueurs des segments sont conservées. | Stride de 0,9 m, levée de 8,5 cm et abaissement du châssis de 7 cm sont des paramètres d'animation du projet. Les phases suivent la distance effectivement parcourue, pas seulement la vitesse demandée contre un mur. Aucun pas n'est produit pendant la dérive sans appui. |
| Vérins | Fûts et pistons suivent les ancrages de genou et de cheville ; seuls les pistons coulissent, le corps des fûts reste rigide. | Les longs flexibles suivent encore leur pièce de manière rigide. Il ne s'agit pas d'une simulation hydraulique ou de masse complète. |
| Opérateur | Le corps du marine joueur est présent dans la cage. Ses mains ferment les poignées, ses pieds suivent les repose-pieds, son arme reste rangée. Les vrais rigs masculin et féminin utilisent leurs propres longueurs de membres. | Tenue et identité du marine sont conservées ; le casque standard est omis pour le pilotage, les accessoires personnalisés restent attachés. La gestuelle d'embarquement et le réglage détaillé du harnais restent à reprendre. |
| Caméra | La première personne est placée aux yeux articulés de l'opérateur. La troisième personne montre le chargeur et son pilote ; le visage, les yeux et les cheveux sont cachés uniquement à la caméra de première personne. | La caméra de jeu suit encore le cap instantané du joueur. L'inertie de rotation de la machine n'est pas simulée. La hauteur de visée de l'IA reste une approximation de 2,5 m, distincte de l'œil exact selon le corps et la pose. |
| Manipulation | Gabarit de châssis de 3,1 m de haut et 1 m de rayon, marche limitée à 2,6 m/s. Pas de sprint, saut, accroupissement ou propulsion EVA ; les commandes manuelles ne rechargent ni ne changent une arme et ne consomment pas de fusée, grenade, sentinelle ou soin. | Valeurs du projet. Le volume est conservateur et simplifié ; les pinces ont un contrôle séparé de portée, hauteur et visibilité, sans collision continue de chaque doigt. Le sas du Sulaco garde son interaction dédiée. |
| Décor et interface | Le collider du chargeur garé disparaît avec lui après embarquement, y compris à la reprise ; le raster de navigation est recalculé en conservant ses références et les portes bloquées. Le HUD affiche P-5000 et ses pinces au lieu des munitions du fusil rangé. | Cette passe ne crée pas de système de chargement industriel, de fret ou de désengagement manuel du harnais. |

### Modèle et conservation des surfaces

Le générateur `build_loader_sentry.py` produit 22 pièces et quatre ancrages. `retain_loader_surfaces.mjs` répartit ensuite les surfaces du modèle de référence local sur les nouvelles pièces. Cette étape permet de conserver la peinture et les couleurs/AO malgré les différences de Boolean entre la version Blender 4.3 disponible et le chemin Blender 5.3 documenté. Les bras et le gyrophare sont repris intégralement.

- 55 324 triangles conservés ; histogramme des matériaux et couleurs/AO inchangé.
- 42 612 triangles du corps répartis sans ambiguïté ; écart maximal de classement de 6,49 µm.
- Comparaison bidirectionnelle au repos : écart maximal des positions de 3,11 × 10⁻⁸ m, avec mêmes slots. Il s'agit d'une conservation technique de l'asset précédent, pas d'une précision attestée par rapport à l'accessoire du film.
- Export Blender réel, chargement GLTFLoader + MeshoptDecoder, instanciation `loadMachines` et reproduction complète du workflow vérifiés. La compression requantifie légèrement certaines normales d'un pas de 8 bits ; leur identité binaire n'est pas revendiquée.

Référence primaire complémentaire : [Hot Toys / Sideshow, Ellen Ripley et Power Loader](https://www.sideshow.com/collectibles/alien-power-loader-hot-toys-915786?var=9157862), qui décrit les jambes, pinces, commandes et système de harnais articulés. La [référence HCG](https://www.sideshow.com/collectibles/aliens-alien-power-loader-hollywood-collectibles-group-905765) reste celle du modèle extérieur. Les dimensions des objets de collection ne deviennent pas des cotes canoniques du jeu.

### Contrôles

- Suite Node SPEE complète : **531/531 tests**, sans échec, annulation ni test ignoré. Sept nouveaux cas couvrent le gabarit, les mains occupées, la dérive, la frappe, le collider garé et les reprises. Le Sulaco reste terminable sans invulnérabilité, avec zéro tir et zéro élimination. Les tests de parcours historiques et trois graines supplémentaires 0 / 7 / 426 ont réussi.
- **8/8 contrôles Three.js**, dont deux cas avec les vrais rigs humains masculin et féminin : 600 poses par corps couvrent repos, marche et retour au repos. Vérifications sur les vrais meshes du chargeur : pied d'appui, non-pénétration du sol, longueurs de segments, jonction des vérins, absence d'étirement du fût, paumes sur les poignées et pieds de l'opérateur sur les repose-pieds. Les rigs humains Node n'incluent ni textures ni meshes humains ; la validation visuelle est distincte.
- Après le dernier changement du HUD, les **28 cas gameplay/i18n** ont été rejoués : textes français/anglais, missions, sauvegardes et régressions d'armes réussis. Ces cas font déjà partie de la suite globale ; ils ne sont pas ajoutés une seconde fois au total.
- Build Vite final du preview réussi, avec l'avertissement de taille Three.js connu. L'outil de conservation des surfaces et les deux nouveaux JPEG ont des admissions source exactes ; ils restent exclus de la distribution historique construite.
- **Chromium/WebGL** : dans un profil neuf, la régression M37 garde le vrai clic de souris, une cartouche et huit plombs, la pompe à −85 mm puis au repos. Le M56 garde son raccord de canon. La fixture de chargeur utilise ensuite un équipement injecté dans le terrain d'instruction, les hostiles neutralisés, neuf angles et soixante pas de déplacement programmés pour isoler le rendu. Le contrôle porte sur les vrais meshes humains skinnés : paumes à moins de 6,2 µm des poignées, pieds à moins de 7,8 µm des repose-pieds, appui au sol, pied levé à 84,85 mm, articulations et absence de marche en dérive EVA. Ces résidus numériques ne sont pas des tolérances de fabrication ou de fidélité au film.
- Caméra exactement sur l'ancre des yeux, HUD P-5000 sans munitions d'arme rangée, zéro soumission du visage et des yeux en FPS, tête et yeux soumis en TPS. Une vérification de pixels confirme que le matériau réel du visage est visible depuis la vue frontale. Le profil de base a été testé ; les accessoires personnalisés, dont le casque de vol, n'ont pas tous été exercés séparément dans le navigateur.
- Les deux captures viennent du vrai terrain et du vrai `draw()` du jeu en qualité basse. Après les contrôles natifs, rAF est arrêté et les mises à jour/rendus sont déclenchés manuellement ; ce mode utilise le rendu direct, sans post-traitement. La vue FPS garde la caméra de jeu ; la vue frontale est une caméra de revue programmée, distincte de la TPS native également contrôlée. Aucun masque de diagnostic n'est présent dans les JPEG. La passe finale termine sans erreur JavaScript ou console. Les tentatives précédentes interrompues par HMR, délai de rendu logiciel ou crash à la capture ne sont pas comptées comme réussites. Aucune mesure de fluidité matérielle n'est revendiquée.
- `verify-franchise-browser.mjs` a été réexécuté après les raccordements du chargeur : Sulaco terminé sans invulnérabilité, reine vivante puis éjectée, sas animé et zéro élimination ; porte Hadley soudée/découpée/reprise ; Narcissus présent et son seuil atteint. Le contrôleur d'autopilote et les fixtures d'objectifs déclarées restent ceux de la troisième passe. Tous les contrôles ont réussi, sans erreur JavaScript ou console.

[Caméra du pilote en FPS](reviews-20261229/p5000-operator-fps.jpg) · [Opérateur depuis la caméra de revue](reviews-20261229/p5000-operator-third.jpg)

Reproduction : `verify-weapons-browser.mjs` utilise les mêmes variables `BASE_URL`, `PLAYWRIGHT_MODULE`, `CHROMIUM` et le dossier de sortie que la passe précédente. Le niveau de qualité est choisi avant la création du terrain. Les rapports distinguent le clic natif, les déplacements programmés, les contrôles de pixels et les vues normales.

La cabine du Narcissus reste au stade d'audit sourcé et de prompt de production : voir la section 9 du [dossier V184](SPEE_USCM_V184_OPHIR_CH12_EXP21_GLB30_ECOLOGIE_ARCHIVES_ECON.md). Les révisions 1979 et 1986 sont distinguées avant toute nouvelle implantation. Aucun ajout de cabine, aucun lancement et aucune certification globale 1:1 ne sont déduits de ce lot.

## Cinquième passe du 29 décembre — lance-grenades du M41A

Base : `02440bf1f4baad6086e7a52a8cd75f17991217a9`, PR #93, avec CI SPEE verte sur cette base. Les 82 branches distantes et quatre PR ouvertes ont été relevées à la reprise ; main est à `09d046c0`. Les travaux BIOFORGE et les modifications locales non publiées du chargeur restent séparés de cette passe.

Le tir secondaire utilisait un rayon de 28 m, puis déclenchait immédiatement une explosion au bout. Il lance maintenant un projectile dont la position évolue avant l'impact. Le départ, le vol et la détonation ont leurs propres événements ; le bruit d'explosion et les dégâts attendent le contact.

| Domaine | Correction | Limite de fidélité |
| --- | --- | --- |
| Trajectoire | Vol balistique, balayage des segments contre solides, portes fermées, créatures et œufs ; contacts avec sol et plafonds fermés, y compris les salles hautes. En apesanteur, la vitesse verticale reste constante. | Vitesse de 28 m/s, gravité de 9,81 m/s², rayon de 5,5 m et 110 dégâts sont des réglages du projet. Les six secondes de nettoyage retirent un projectile perdu sans inventer une fusée de détonation en vol. |
| Souffle | Portée mesurée en trois dimensions et visibilité vers chaque cible. Un mur ou une porte fermée protège son côté opposé. Le SADAR fournit aussi sa hauteur réelle d'impact au souffle partagé. | Une seule ligne vers le centre d'une cible représente l'exposition ; diffraction, fragmentation, destruction et dégâts aux équipiers ne sont pas simulés. Le SADAR conserve son ancienne résolution instantanée du trajet. |
| Présentation | Projectile sombre non lumineux, sans traînée de fusée ; lumière, débris et nuages à la hauteur de la détonation. Départ et impact ont deux effets sonores procéduraux distincts. | La petite forme du projectile est une représentation du projet ; elle ne constitue pas un nouveau modèle de munition certifié. Aucun son du film n'est reproduit. |
| Manipulation | La vraie pompe du GLB et la main gauche suivent le cycle du lance-grenades. Un tir de cartouche du fusil n'actionne pas cette pompe. L'ancrage du canon inférieur sert à l'éclair de départ. | Course et durée d'animation sont adaptées au jeu. Le projectile physique part du repère de visée abaissé ; le raccord visuel au canon ne simule pas intégralement la parallaxe de l'arme. |
| Reprise | Position, vitesse, âge et identifiant des projectiles actifs sont conservés dans le checkpoint, avec les munitions déjà consommées. Une reprise ne rejoue pas le départ et n'accorde pas de grenade supplémentaire. Les anciens checkpoints sans ces champs restent acceptés. | Le checkpoint historique replace toujours les acteurs selon l'objectif ; ce lot n'en fait pas une sauvegarde exacte de tout le combat. |

Référence primaire : [HCG / Sideshow, M41A Brown Bess](https://www.sideshow.com/collectibles/aliens-pulse-rifle-brown-bess-hollywood-collectibles-group-909920), qui identifie le lance-grenades sous le canon et son mécanisme à pompe. Le [Royal Armouries](https://royalarmouries.org/objects-and-stories/stories/m-41a-aliens-pulse-rifle) décrit l'accessoire conservé et ses variantes de tournage. Ces sources ne fournissent pas les réglages balistiques employés ici ; les propriétés de l'accessoire réel ne sont pas assimilées à celles de l'arme fictive.

La recette utilise `tools/spee-preview/verify-grenades-browser.mjs`, avec les mêmes variables `BASE_URL`, `PLAYWRIGHT_MODULE`, `CHROMIUM` et un dossier de sortie que les autres pilotes. Elle distingue une vraie pression de G, puis les pas de simulation et de rendu programmés. Les hostiles sont neutralisés dans le terrain d'instruction ; ce contrôle n'est pas une mission de campagne terminée.

La revue a aussi révélé un canon orienté en position basse pendant un départ TPS. La première pose suit maintenant la direction acceptée, puis conserve la prise épaulée pendant le cycle de pompe. Le placement rigide du M41A rejoint les deux poignées ; la limite de pliage de l'IK tient compte de la différence de longueur des deux segments, sans les étirer. Le garde-main de secours utilise aussi une pièce mobile, sans régénérer les GLB.

### Vérifications de cette passe

- **540/540 tests Node SPEE** : neuf nouveaux cas couvrent vol, découpage du temps, apesanteur, murs minces, portes, corps, œufs, plafonds, souffle protégé, munitions, gardes, reprise et hauteur du SADAR. Aucun échec, annulation ni test ignoré.
- **13/13 contrôles Three.js**, dont 216 poses de départ sur les deux rigs, en position basse ou visée, debout ou accroupie, avec inclinaisons −0,8 / 0 / +0,8 rad et rotations locales −0,2 / 0 / +0,2 rad. Les deux paumes rejoignent leurs prises dans ces poses, sans changement de longueur des bras. Les régressions M37A2, M56, créatures et P-5000 passent aussi. Ces mesures techniques ne constituent pas une précision canonique.
- Build Vite du preview réussi ; l'avertissement de taille de chunks reste présent. Le nouveau pilote a une admission source exacte, reste refusé dans la distribution historique construite et n'autorise aucun chemin voisin inconnu. La distribution historique 2D n'est pas reconstruite ici.
- **Chromium/WebGL sur le build statique** : pression native de G lue par une vraie exécution de la boucle du jeu ; une grenade consommée, 95 cartouches préservées, un projectile soumis au renderer et aucune détonation immédiate. Quinze échantillons de vol supplémentaires précèdent un seul impact et une seule explosion à leur hauteur réelle. Le mesh du projectile disparaît, la pompe atteint −75 mm puis revient au repos. Six départs programmés en FPS/TPS, avec inclinaisons −0,8 / 0 / +0,8 rad, raccordent direction du canon, flash et lumière à la visée acceptée. Une vraie recréation de l'opération depuis le checkpoint conserve le projectile et les munitions, sans rejouer le départ, puis produit une seule explosion. Aucun message d'erreur JavaScript ou console sur ce passage final.

Le profil navigateur est neuf. Qualité basse définie avant le chargement, ombres coupées, ratio 0,5 et viewport 960 × 600. La boucle du titre attend le chargement des modèles ; une seule animation frame native lit G, puis les pas de simulation et les rendus sont commandés par le pilote. Les six poses réapprovisionnent l'arsenal et réinitialisent le délai ; leurs projectiles de diagnostic sont retirés après mesure. Ces injections ne constituent pas une partie normale ni une mesure de fluidité. L'image de revue emploie les matériaux normaux du jeu, sans masque de diagnostic.

Les essais interrompus par une reconstruction du dossier servi, une attente de frame ou le démarrage à froid ne sont pas comptés comme réussites. Un profilage indépendant a observé le calcul synchrone des textures (`tileNoise`, `mapSet`, `blur`) pendant ce démarrage ; ce coût reste à traiter. Les nuages, la munition simplifiée et la prise de l'arme demandent encore une comparaison artistique détaillée. Aucun modèle n'est certifié globalement 1:1 par cette passe.

## Sixième passe du 29 décembre — jet et maniement du M240

Base : `874dc4f5a078fe9725b949cd035eaed180d9aec9`, dont la CI SPEE a réussi. Le lance-flammes infligeait ses dégâts dans un secteur horizontal, indépendamment de l'inclinaison du regard. Son contrôle des œufs pouvait dépasser un obstacle. Une simple pression de tir avec le M240 sélectionné suffisait aussi à signaler une flamme à l'IA, même sans combustible.

Référence primaire : [HCG / Sideshow, M240 Incinerator sous licence](https://www.sideshow.com/collectibles/aliens-aliens-m240-incinerator-hollywood-collectibles-group-905956). Elle documente sa silhouette, sa finition Brown Bess et son rôle à courte portée dans *Aliens*. Les vues sont annoncées comme celles d'un prototype de réplique. Leur longueur ne devient pas une cote canonique du jeu ; la source ne fournit ni capacité, ni débit, ni durée de jet ou valeur de dégâts.

| Domaine | Correction | Adaptation ou limite |
| --- | --- | --- |
| Contact | Un tir accepté produit un axe en 3D. Le jet et les contacts partagent une ouverture resserrée et une limite au premier obstacle central, avec un contrôle de visibilité vers chaque échantillon de cible. Œufs et créatures utilisent aussi leur hauteur. | Portée de 8,5 m, demi-angle de 0,12 rad, cadence et dégâts sont des réglages du projet. Les points pris sur des proxies verticaux ne constituent pas une collision contre chaque triangle du corps. |
| Prise et source | Le jet visible part de la vraie bouche du GLB, alignée sur le tir accepté en FPS/TPS. Les deux mains rejoignent les prises sans étirer le corps ou l'arme. | Le gameplay utilise un point de maniement abaissé et un contrôle conservateur de dégagement du canon. Ces volumes restent des approximations ; la parallaxe et les petites variations du modèle animé ne sont pas entièrement simulées. |
| Présentation | Des lobes réutilisés forment un jet continu, avec une lumière dédiée. Les anciens globules mobiles, traceurs et impacts de balle sont retirés pour le M240. | Aspect, largeur et couleur restent à comparer artistiquement aux plans du film. Il ne s'agit pas d'une simulation de fluide, de combustible au sol ou d'incendie propagé aux décors. |
| Réaction | Les contacts thermiques acceptés sont mémorisés jusqu'au prochain cycle normal d'IA. Un réservoir vide, une recharge ou une arme rangée n'invente pas de nouvelle émission. Le Stalker peut fuir sans être tué. | Cette mémoire brève ne crée pas de nouveaux dégâts après le contact. Le délai de perception et les réactions sont ceux du modèle de jeu, sans chronométrage canonique revendiqué. |
| Reprise | Une émission brève ne redémarre pas à la réouverture d'un checkpoint ; le combustible déjà dépensé reste consommé. | Les autres limites de la sauvegarde par objectif demeurent celles des passes précédentes. |

Le pilote `tools/spee-preview/verify-incinerator-browser.mjs` utilise `BASE_URL`, `PLAYWRIGHT_MODULE`, `CHROMIUM` et un dossier de sortie. Il reprend le profil neuf, la qualité basse avant chargement et une animation frame du vrai jeu pour lire un clic natif ; les poses et pas suivants sont programmés. Ces contrôles ne constituent pas une mission de campagne ni une mesure de fluidité.

### Vérifications de cette passe

- **551/551 tests Node SPEE**, aucun échec, annulation ni test ignoré. Les onze ajouts couvrent inclinaisons, corps bas et hauts, œufs, cône et portée, obstacle central, chemins de couverture, portes, relief, plafonds, origine de maniement et dégagement du canon. Le dernier combustible fournit un vrai contact ; les gardes n'en créent pas. Une instrumentation du cycle d'IA vérifie que les contacts se regroupent sans accélérer sa cadence.
- **15/15 contrôles Three.js**, dont 144 poses du M240 sur les deux rigs, en position basse ou visée, debout ou accroupie, à l'arrêt ou en marche, avec inclinaisons −0,8 / 0 / +0,8 rad et rotations locales −0,2 / 0 / +0,2 rad. Les deux paumes rejoignent les prises des vrais modèles et les longueurs des bras sont conservées. M41A, M37A2, M56, créatures et P-5000 gardent leurs régressions vertes. Ces résidus techniques ne sont pas des tolérances de fidélité au film.
- Build Vite du preview réussi, avec l'avertissement de taille de chunks connu. Admission source exacte du nouveau pilote vérifiée ; refus dans la distribution historique construite et refus du chemin voisin inconnu. La distribution historique 2D reste hors de cette recette.
- **Chromium/WebGL, build statique** : le clic natif produit une seule émission, 100 → 99 unités de carburant et 95 cartouches de fusil conservées. Les vrais nœuds `tank` et `trigger` du M240 sont présents. Les 36 meshes du jet sont réellement soumis au renderer ; 8 640 positions de sommets transformées restent hors des solides et sous le plafond dans la scène de contrôle. L'axe et la source rejoignent le canon réel en FPS et TPS pour les six poses programmées. Après relâchement, le jet et sa lumière sont éteints, sans nouvelle dépense de carburant. La reprise conserve 99 unités, sans rallumer le jet ni émettre un nouveau tir. Aucun message d'erreur JavaScript ou console sur les passages finaux.

Le terrain d'instruction utilise la graine 2179, sans équipier, avec les hostiles neutralisés, qualité basse avant chargement, ombres coupées, ratio 0,5 et viewport 960 × 600. Les six poses réapprovisionnent et réinitialisent le délai avant leur tir programmé. Un essai supplémentaire injecte uniquement une pente latérale dans la fonction de collision : 6 240 positions de sommets restent au-dessus de ce relief, sans modifier l'art de la carte. Les captures normales couvrent la FPS et la caméra TPS du jeu ; la seconde est exportée directement depuis le canvas après le rendu, sans masque de diagnostic.

Le gabarit conservateur du canon (premiers 1,05 m, sondes latérales à ±0,18 m) et les hauteurs de source 1,45 / 0,9 m sont des réglages de maniement du projet. Ils ne reproduisent pas exactement chaque position du canon animé. Les sondes du sol et du plafond sont échantillonnées ; cette pente de contrôle ne valide pas tous les reliefs très irréguliers. Le volume de collision reste distinct du corps triangulé et aucun incendie persistant n'est ajouté. La comparaison artistique de la flamme, des matériaux et des petites intersections de tenue reste ouverte ; aucune certification globale 1:1 n'est déduite de ce lot.

## Septième passe du 29 décembre — facehugger et laboratoire de Hadley’s Hope

Base : `5778f0aed6951e190e9a774f6146bf640b1a523a`, CI SPEE réussie. Trois travaux parallèles portent sur la créature, les cuves et l’agencement ; l’intégration relie les relevés aux spécimens physiques. Une relecture indépendante couvre les reprises et les contournements d’objectif.

Références : [véritable tube du film, Propstore, lot 14](https://propstore.com/product/aliens-1986/lot-14-facehugger-stasis-tube/), [réplique grandeur nature NECA du facehugger, vues dorsale et ventrale](https://store.necaonline.com/collections/alien-collection/products/aliens-life-size-foam-replica-facehugger-1), [accessoires NECA officiels](https://store.necaonline.com/blogs/news/shipping-ghostbusters-aliens-deadpool-and-dynamic-action-figure-stands-1), [concept Medlab de Ron Cobb](https://propstore.com/product/aliens-1986/hand-drawn-ron-cobb-medlab-concept-sketch/). Le concept est une référence de production, pas un plan coté du décor tourné. Le nombre de pièces dans un coffret NECA ne détermine pas celui des accessoires du film.

| Domaine | Changement livré | Limite de fidélité |
| --- | --- | --- |
| Forme du facehugger | Véritable GLB régénéré : huit doigts à trois segments, articulations intermédiaires, sacs plus larges, dessous plissé et queue effilée annelée. | Reconstruction procédurale comparée à des photographies sous licence ; ni scan du modèle original ni certification anatomique exhaustive. |
| Contention | Doigts repliés et queue enroulée par les articulations, sacs animés discrètement. Échelle globale identique à la créature libre. | Pose spécifique au projet ; la légère respiration ne reconstitue pas le statut précis de chaque spécimen de chaque plan du film. |
| Cuve | GLB remplacé : pied cylindrique, tirants, tête ajourée, raccord et interrupteurs. Verre latéral ouvert, sans disques opaques traversant l’animal. | Le prop mesuré par Propstore donne 33 × 33 × 86,5 cm. La reconstruction approche ces dimensions ; le meuble porteur de 92 cm est une adaptation indépendante. |
| Agencement | Deux postes alignés, lits en face, instruments et plan de travail ; allée centrale et accès nord/sud dégagés. | La cellule de 10 m, les deux cuves représentatives et les espacements sont adaptés au jeu. Cette salle ne reproduit pas tout le décor mesuré de Hadley’s Hope. |
| Relevé | Chaque cuve demande une approche frontale, une visée verticale et horizontale, une ligne de vue libre et les mains disponibles ; 2,6 s de maintien par spécimen au rythme de base. | Portée de 2,1 m, tolérances de visée et durée sont des réglages de gameplay. Le relevé n’ouvre pas la cuve et n’invente pas une analyse biologique canonique. |
| Reprise | Chaque relevé terminé est sauvegardé immédiatement dans la carrière. Le prochain repère vise la cuve restante. Les anciennes reprises déjà au-delà du laboratoire restent compatibles. | La progression incomplète du maintien n’est pas sauvegardée. Identifiants inconnus, doublons et progression contradictoire sont rejetés. |

Le collider du meuble reste solide pour les déplacements. La ligne d’inspection ignore uniquement l’enveloppe de sa propre cuve transparente ; les autres meubles, murs et portes continuent de masquer la cible. Une commande d’escouade ne termine plus cet objectif depuis un point vide. La découpe libre de la barricade antérieure reste utilisable.

La cavité utile est inscrite dans le GLB : rayon 0,137 m, verre entre Y 1,067 et 1,581 m ; réserve de contention testée de rayon 0,128 m et Y 1,082–1,566 m. Les calculs de sommets déformés vérifient cette réserve dans la vraie peau skinnée. Ces marges contrôlent les intersections du modèle livré et ne mesurent pas son écart à l’accessoire du film. Le verre est volontairement plus lisible que l’acrylique ancien photographié.

### Prompt de poursuite de la fidélisation

> Partir de la tête distante de la PR SPEE et inspecter les branches avant toute intégration. Pour chaque objet, fixer d’abord le film, l’année et la variante ; joindre les références primaires consultées et distinguer la mesure du prop, celle d’une réplique et une estimation photographique. Corriger le GLB et son générateur ensemble. Vérifier silhouette dorsale, ventrale et latérale, sections, articulations, matériaux, points de contact et échelle avec un marine ; ne pas masquer une intersection par une miniaturisation locale. Les props doivent correspondre à leurs colliders, interactions et passages. Relier chaque action à un objet visible, vérifier sa reprise et fermer les contournements par escouade ou ancien point d’objectif. Comparer les vrais modèles dans le moteur puis documenter les écarts encore ouverts, sans attribuer une fidélité globale de 100 %. Préserver les identifiants de sauvegarde et les autres variantes de la franchise.

### Vérifications et coût géométrique

- **557/557 tests Node SPEE** sur les fichiers finaux, aucun échec, annulation ni test ignoré. Quatre nouveaux cas couvrent relevés, visée/visibilité/mains libres, sauvegarde partielle, migration et données incohérentes, ainsi que l’interdiction du raccourci par escouade. Deux nouveaux cas de niveau vérifient les postes et le parcours physique, avec un corps qui traverse les deux seuils et revient autour du mobilier.
- **19/19 contrôles Three.js**, dont quatre nouveaux contrôles facehugger : peau GLB réellement chargée, influences des articulations, pose contenue, retour à la marche/attaque/mort et solution de repli sans asset. Les sommets sont mesurés après déformation ; les autres créatures, armes et P-5000 conservent leurs régressions.
- Le facehugger compressé passe de 192 296 à **375 036 octets**, de 18 à **36 articulations** et de 22 976 à **45 680 triangles proches**, avec **6 394 triangles lointains**. Sa longueur au repos est de 1,065879 m. À échelle 1, sa peau contenue atteint un rayon de 0,124925 m et Y 1,089494–1,558284 m. Il reste environ 3,075 mm jusqu’au cylindre de sécurité radial et au moins 7,494 mm aux extrémités. Ce coût accru demande encore une mesure de performance sur GPU cible.
- La cuve compressée compte **83 064 octets** et **5 564 triangles**. Sa partie canister décodée mesure environ **32,82 × 32,91 × 86,50 cm**, sur un support séparé de 92 cm ; sommet total à 1,785 m. Les 128 triangles latéraux du verre ont leurs normales vers l’extérieur et aucun disque supérieur ou inférieur parasite.
- Build Vite final réussi, dans un dossier de sortie distinct du premier serveur de revue. L’avertissement de taille de chunks demeure. Le pilote navigateur n’est admis que par son chemin source exact, avec refus en distribution historique construite et refus du chemin voisin inconnu.

La portée de relevé est horizontale, avec vérification distincte de l’inclinaison et de la ligne de vue ; les réglages ne sont pas un instrument de mesure diégétique certifié. Une revue Blender séparée des GLB finaux confirme l’absence de traversée visible dans la pose contenue. Elle relève aussi un métal plus propre/clair que le prop vieilli, des doigts très repliés et une queue en boucle épaisse. Cette vue de studio ne remplace pas le contrôle dans le moteur. La patine, les détails organiques fins et le plan complet du décor restent à améliorer.


### Contrôle navigateur final et images de revue

`tools/spee-preview/verify-medlab-browser.mjs` passe sur le build statique final avec Chromium et SwiftShader. Les deux vrais GLB et leurs peaux sont chargés ; les deux spécimens et les deux surfaces de verre sont soumis au renderer. Les sommets transformés restent dans la cavité sécurisée. Le verre est transparent et ne réécrit pas la profondeur. L’animation de respiration provient du véritable `site-view.update`, et l’état relevé suit les mêmes objets que la simulation.

La fixture utilise la mission Hadley, graine 2179, reprise déclarée à l’objectif 2, hostiles neutralisés, aucun équipier, qualité basse, ombres coupées, viewport 960 × 640 et ratio 0,5. La boucle du titre est différée. Après 2,55 s de maintien programmées, une pression native de E termine le premier relevé dans une frame du vrai contrôleur. La carrière et le `localStorage` contiennent son identifiant ; une nouvelle carrière est ensuite reconstruite depuis ce stockage, sans utiliser une simple copie mémoire de l’opération. Le second relevé programmé termine l’objectif. Aucun message d’erreur JavaScript ou console sur ce passage final.

Le renderer est suspendu pendant cette seule frame native : les captures et mesures WebGL utilisent des rendus réels distincts, avant et après. Les essais précédents bloqués pendant l’automatisation ou expirés à la capture ne sont pas comptés comme parcours réussis. L’origine exacte de ces blocages n’est pas établie ; aucune défaillance GPU ni mesure de fluidité ne s’en déduit. Le contrôle final prouve séparément le rendu, l’entrée, la sauvegarde et la reprise, sans revendiquer une session de jeu continue.

- [Vue du laboratoire dans le moteur](reviews-20261229/hadley-medlab-overview.jpg)
- [Inspection de la cuve dans le moteur](reviews-20261229/hadley-stasis-inspection.jpg)

Les deux images sont exportées directement du canvas après `draw()`, sans masque de diagnostic. La seconde utilise une position d’inspection programmée devant la même cuve ; elle ne représente pas un trajet au clavier. Le HUD DOM n’est pas inclus dans ces captures. Les reflets et l’éclairage très clair de la cavité demandent encore une comparaison artistique ; ils peuvent masquer de petits détails organiques.
