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

## Huitième passe du 29 décembre — silhouettes, matériels USCM et raccords de fonctionnement

Base : `04e4c5bb0204698fb9de31b7b8b8edb5b36d8355`, avec CI SPEE verte sur cette base. Ce résultat antérieur ne valide pas les modifications ci-dessous. Le lot réunit revue de références, production de vrais GLB et raccordements au runtime ; aucun actif n’acquiert une certification globale « 1:1 ».

### Changements concrets et limites

| Élément | Modification du lot | Adaptation ou limite conservée |
| --- | --- | --- |
| Reine d’*Aliens* (1986) | Couronne reconstruite : deux grands lobes arrière creusés, carène, nervures, front élargi et crochets de joues. Six lames dorsales pointues remplacent les tuyaux ouverts hérités des ouvriers. GLB et générateur changent ensemble ; quatre bras et rig sont conservés. | Reine mobile, sans ovipositeur. Torse, jambes, mains et animation restent interprétés sur le rig partagé. Visage rétractable non simulé. |
| Runner et Crusher | Poignet d’appui relevé de 0,07 à 0,27 m pour les seuls quadrupèdes, dans le générateur et l’animation ; deux GLB régénérés, longueurs et cadence conservées. | Correction d’intersection, pas cote anatomique canonique ni solveur d’appui sur terrain accidenté. Big Chap et Warrior gardent leur course bipède. |
| M314 | Vrai boîtier, moniteur et gâchette raccordés à une tenue en main FPS/TPS. M ouvre ou range le détecteur ; les commandes incompatibles libèrent les mains. Un écran canvas de 300 × 224 pixels suit le même objet, sans zoom de mire ni fusil superposé ; texture et plane sont réutilisés entre équipements et vues. Plaque et bouton du boîtier sont repris. | Portée affichée de 30 m, projection avant, balayage et cadence visuelle sont des réglages du projet. Contacts de mouvement mesuré, anonymes et non mémorisés à la reprise. Les épaules FPS du détecteur sont reprises pour dégager le CRT : 594 rayons de visibilité sur les vraies peaux des deux rigs, sans bras masqué ou étiré, puis capture WebGL lisible. Le détecteur d’*Isolation* n’est pas substitué au M314. |
| Soudeur de main USCM | Nouveau `uscm_hand_welder.glb`, distinct du chariot d’atelier `welding_set`. Poignée, tuyère, écran protecteur et clip ; prise droite et bras gauche libre. L’outil remplace l’arme seulement pendant une consommation de carburant acceptée, sans bras d’interaction supplémentaire en FPS. | Enveloppe ajustée aux 9,5 × 5 × 25,5 cm du prop conservé ; sections, boutons et patine reconstruits par photographies. Tuyau souple de combustible non simulé. |
| Soudure/découpe | Le rayon doit rencontrer la face réelle du vantail, dans sa largeur, entre 0,25 et 2,4 m de hauteur, à moins de 2,3 m. Arc de 4 mm, lumière locale bornée et petit profil d’étincelles distinct des impacts de balle utilisent uniquement le contact accepté. Simple prompt, action refusée, rayon hors vantail ou réservoir vide ne produisent pas ce contact. | Portée, marges, consommation et durée sont des paramètres de jeu. Pas de simulation thermique ni de liaison continue tuyère-métal ; aucun long faisceau ne comble la distance. État visuel transitoire remis au repos à la reprise. |
| UA 571-C, forme | Support incliné, bras arrière plats réellement ajourés, patins rectangulaires et batterie haute avec poignée. Repères de canon et de capteur sur la tête orientable. | Capteur supérieur reconstruit d’après film/NECA : l’optique manque sur le survivant Propstore. Matières et échelle photographique non certifiées ; élévation de la tête entière et câbles rigides restent des adaptations. |
| UA 571-C, fonctionnement | Base au cap de pose, tête en lacet/élévation et flash à la vraie bouche. Déploiement avec mains disponibles, sol porteur et volume libre. Tir depuis la bouche transformée après contrôle d’arc, visibilité et alignement ; pas de cartouche dépensée sur un refus. Kits, orientation et munitions sont conservés au checkpoint et contrôlés à la restauration. | Arc ±90°, élévation ±0,65 rad, portée 22 m, capacité 500, cadence 0,09 s, dégâts et probabilité d’impact sont les réglages du projet. Classification allié/hostile et volumes de cible simplifiés ; pas de capteur thermique ou de balistique par triangle. |
| M577 | Vantail séparé et ouverture réelle dans la coque ; porte coulissant vers l’arrière, ouverte à l’arrêt lorsque le joueur est à pied. Quatre roues et deux tourelles gardent leurs pivots. Marquage frontal corrigé en « SULACO ». | Enveloppe et course de porte choisies pour le modèle ; grande tourelle sans mécanisme de rangement certifié pour le transport dans le dropship. |
| UD-4L | Ailes, pods, trois jambes et leurs patins séparés ; compensation des patins, plateforme ventrale relevable et quatre tiges télescopiques. Gorges creuses et sept tubes aux sorties de nacelles, selon la référence sous licence. | Longueur d’environ 17 m choisie par le projet. L’API `animateDropship` est préparée et testée, mais n’a pas d’appel dans le runtime courant : aucun cycle jouable vol/rampe/train n’est annoncé. Plateforme articulable ne signifie pas transport du M577 validé : blocage mesuré ci-dessous. |
| Vidéo casques et poste M577 | Vraies captures de scène depuis les poses de casque existantes. Image désaturée, balayage, bruit, instabilité et perte de signal selon distance, cloison et EMP. Source morte, à terre, embarquée, cachée ou hors scène exclue. Capture avec restauration des états du renderer et masquage de son récepteur. Les vraies lampes proches du casque sont sélectionnées temporairement ; positions, couleurs et intensités du pool du joueur sont restaurées en `finally`, même après exception ou capture imbriquée, sans avancer le temps ou l’animation. Le plan tactique ne révèle plus les coordonnées omniscientes des ennemis. | Poses de caméra, seuils et dégradation sont des paramètres du projet. Courbes et valeurs du poste médical restent des indicateurs de jeu, pas des mesures physiologiques réalistes. |

Les dimensions d’un objet de collection identifient la variante et aident à comparer l’apparence ; elles ne deviennent pas automatiquement des dimensions de véhicule ou d’anatomie. Le soudeur est une exception documentée : sa notice décrit l’accessoire de production conservé, pas une figurine réduite.

### Inventaire complet des créatures livrées ou seulement déclarées

Le générateur et `figures.mjs` déclarent neuf adultes ; `models.mjs` charge leurs neuf GLB et les trois stades précoces. Le rendu choisit l’apparence par l’identité de l’acteur : un alias d’IA ne change pas sa taxonomie. Les références X1 à X9 sont détaillées après la table.

| Identité / fichier | Variante ou lignée | Présence et état dans ce lot | Écarts et référence |
| --- | --- | --- | --- |
| `drone` / `xeno-drone.glb` | Adulte générique XX121 du projet | Dôme lisse, quatre tubes dorsaux, seconde mâchoire et queue ; inchangé. | Pas un costume 1979 ou une créature d’*Isolation* certifiée. Anatomie et pieds communs au projet ; X1 distingue les réalisations filmiques. |
| `warrior` / `xeno-warrior.glb` | *Aliens* (1986) | Crâne strié sans dôme transparent, appuis bas et course bipède ; inchangé. | Nervures, corps, peinture et proportions non validés pièce par pièce ; tête X3, réalisation originale X1. |
| `runner` / `xeno-runner.glb` | Dog Alien d’*Alien 3* (1992) | Brun, quadrupède, sans tuyaux dorsaux ; appui des doigts corrigé. | Pas de déclinaison séparée par hôte ou montage du film. Le Runner de *Fireteam Elite* n’est pas substitué à cette apparence ; X4. |
| `praetorian` / `xeno-praetorian.glb` | Famille issue des jeux | Stature augmentée, crête courte et tubes ; inchangé. | Pas de version précise entièrement validée par une référence de sculpture. Ne pas fusionner les apparences des jeux en conformité universelle ; X8. |
| `queen` / `xeno-queen.glb` | Reine mobile d’*Aliens* (1986) | Couronne, joues et dos refaits ; quatre bras et seconde mâchoire conservés. | Ni Reine de *Resurrection* ni version avec ovipositeur. Corps et animation interprétés ; X1 et prototype sous licence X2. |
| `bigchap` / `xeno-bigchap.glb` | Big Chap d’*Alien* (1979) | Dôme translucide sur crâne interne, quatre tubes, pieds bas et course bipède ; inchangé. | Transparence, crâne, matière et proportions complètes non certifiés ; pas une variante *Covenant* ou *Isolation* ; X5. |
| `neomorph` / `xeno-neomorph.glb` | Espèce de *Covenant*, distincte de XX121 | Peau pâle nue, tête relevée, épines, absence de tuyaux ; inchangé. | Bouche très déployée du lookdev, plis, dents et membres non reconstruits complètement. Alias d’IA `runner` sans valeur taxonomique ; X6. |
| `crusher` / `xeno-crusher.glb` | Famille issue des jeux | Quadrupède à bouclier frontal nervuré ; appui des doigts corrigé. | Corps trop proche de la base élancée commune. Masse/armure à comparer à une version choisie de *Colonial Marines*, *Fireteam Elite* ou *Dark Descent*. Pas de fiche primaire détaillée de sculpture validée ; X8 ne certifie que le contexte de jeu. |
| `predalien` / `xeno-predalien.glb` | *AVP: Requiem*, mode AVP séparé | Mandibules, mèches annelées et crâne strié ; inchangé. | Corps, mâchoire, coloration et proportions interprétés. X7 documente l’origine ADI du buste ; revue des vues agrandies non exhaustive. Nombre de pièces du produit dérivé sans valeur anatomique. |
| `facehugger` / `xeno-facehugger.glb` | Stade parasitoïde XX121 | Huit doigts à trois segments, deux sacs, longue queue ; modèle de la septième passe gelé. | Aucun octet modifié ; limites de sculpture, patine et contention de cette passe conservées ; X9. |
| `chestburster` / `xeno-chestburster.glb` | Stade larvaire XX121 | Corps annelé, petits bras, dents et douze articulations ; inchangé. | Versions filmiques non toutes distinguées. X1 documente les petits bras de la réalisation 1986 ; visage, proportions et mouvement à comparer à une variante précise. |
| `ovomorph` / `xeno-ovomorph.glb` | Œuf XX121, identifié `egg` dans l’écologie | Corps, quatre lèvres, intérieur et racines ; cinq articulations ; inchangé. | Matière, dimensions et raccord à la ruche non certifiés. Aucun ovipositeur ou embryon détaillé ajouté ; X9. |
| `neomorph_spore` / aucun GLB dédié | Spore / Pathogen A0-3959X.91-15 | Déclaré dans `PATHOGEN_SPECS_V162`, absent du chargeur de modèles. | Le Neomorph adulte ne remplace pas un stade spore. Une définition d’écologie n’est pas un actif visuel livré. |
| `trilobite` / aucun GLB dédié | Parasitoïde / Pathogen A0-3959X.91-15 | Déclaré dans l’écologie, sans admission de modèle correspondante. | Ne pas annoncer une autre caste XX121 déjà produite. |
| `deacon` / aucun GLB dédié | Adulte / Pathogen A0-3959X.91-15 | Déclaré dans l’écologie, sans fichier dédié chargé. | Ne pas confondre avec le Neomorph ou une caste XX121. |

Les douze fichiers présents ont été observés en revue de studio ; ces vues ne remplacent ni les shaders du jeu ni une mission. Les neuf adultes gardent 41 articulations et leurs variantes distantes. Les trois stades précoces et les six adultes non modifiés restent identiques octet pour octet à la base.

`stalker` et `stalkerRunner` sont des profils de rencontre sans GLB portant leur nom, résolus vers drone/Big Chap ou Runner. L’hommage Sevastopol réutilise actuellement Big Chap ; une variante visuelle propre à *Alien: Isolation* demeure absente. Douze fichiers ne représentent donc pas toutes les créatures de la franchise.

### Sources primaires des créatures

| Réf. | Source consultée | Portée de la preuve |
| --- | --- | --- |
| X1 | [Stan Winston School, sculpture de la Reine par Shane Mahan](https://www.stanwinstonschool.com/blog/aliens-behind-the-scenes-sculpting-alien-queen) ; [réalisation d’*Aliens*](https://www.stanwinstonschool.com/blog/aliens-30th-anniversary) | Photographies des sculptures, tête et couronne ; distinction des réalisations et petits bras du chestburster. Pas un relevé métrique intégral. |
| X2 | [Hot Toys / Sideshow, Reine 915784](https://www.sideshow.com/collectibles/aliens-alien-queen-hot-toys-915784) | Vues latérale et trois quarts sous licence, annoncées comme prototype. |
| X3 | [CoolProps / Sideshow, tête Warrior 902729](https://www.sideshow.com/collectibles/aliens-alien-warrior-life-size-head-coolprops-902729) | Profil de crâne strié 1986 ; pas validation du corps complet. |
| X4 | [NECA, Ultimate Dog Alien 51597](https://necaonline.com/2019/07/alien-3-7-scale-action-figure-ultimate-dog-alien/) | Identité explicite *Alien 3* (1992), vues du produit et pose quadrupède. |
| X5 | [Hot Toys / Sideshow, Big Chap 914712](https://www.sideshow.com/collectibles/alien-big-chap-hot-toys-914712?var=9147121) | Apparence 1979, dôme et tête ; pas certification d’une autre continuité. |
| X6 | [MPC, travail VFX de *Covenant*](https://www.mpcvfx.com/en/filmography/alien-covenant/) | Le studio distingue Neomorph et Xenomorph ; image de lookdev de la bouche entièrement ouverte. |
| X7 | [ADI / Sideshow, PredAlien 400023](https://www.sideshow.com/collectibles/alien-vs-predator-predalien-sideshow-collectibles-400023) | Notice annonçant des moules des costumes/accessoires d’*AVP: Requiem* ; pas comparaison exhaustive du modèle SPEE. |
| X8 | [Cold Iron, *Fireteam Elite*](https://www.aliensfireteamelite.com/en/) ; [Focus, *Dark Descent*](https://www.focus-entmt.com/en/games/aliens-dark-descent) | Contexte et familles du jeu ; insuffisant pour certifier une crête ou une armure propre à une édition. |
| X9 | [NECA, réplique de facehugger](https://store.necaonline.com/collections/alien-collection/products/aliens-life-size-foam-replica-facehugger-1) ; [accessoires officiels *Aliens*](https://store.necaonline.com/blogs/news/shipping-ghostbusters-aliens-deadpool-and-dynamic-action-figure-stands-1) | Sources de la septième passe, conservées sans nouvelle revendication de conformité des trois stades précoces. |

### Prompt de poursuite — castes et variantes encore absentes

> Interroger les sources réellement accessibles d’alien_Base et comparer leurs identifiants au registre, aux fichiers et aux chargements SPEE. Inventorier aussi les castes des jeux qui ne sont pas présentes : par exemple Spitter, Boiler, Burster, puis les autres candidats effectivement trouvés. Choisir et consigner le jeu, l’édition et la variante avant toute sculpture ; distinguer homonymes, stades, lignées et variantes de comportement. Pour chaque candidat, indiquer « déclaré », « fichier produit », « chargé », « observé » ou « absent », avec une source primaire et les écarts. Ne pas traiter les douze GLB actuels comme une liste exhaustive de la franchise, ni annoncer un accès à alien_Base qui n’a pas eu lieu. Cette mini-passe documentaire ne demande aucun GLB supplémentaire.

### Références des matériels et des véhicules

Le [M314 HCG / Sideshow](https://www.sideshow.com/collectibles/aliens-m314-motion-tracker-hollywood-collectibles-group-905454) identifie les composants Kango 426 et Hama employés pour la réplique. Les prises et l’écran sont raccordés au vrai boîtier ; électronique et seuils du jeu ne sont pas déduits de la vidéo de démonstration de la réplique. L’enveloppe existante du modèle, environ 334 × 260 × 203 mm, est conservée malgré les dimensions approximatives 28 × 23 cm du produit HCG : ce désaccord n’est pas présenté comme résolu.

Le [soudeur USCM, Propstore Londres 2021 lot 8](https://ukm.propstoreauction.com/lot-details/index/catalog/299/lot/80214/Lot-8-ALIENS-1986-USCM-Hand-Welder) documente poignée, tuyère métallique, écran en acrylique et clip. Le prop décrit a perdu deux boutons : compléter sa sculpture ne prouve pas avoir retrouvé leur état de tournage. La [sentinelle conservée par Propstore](https://propstore.com/the-prop-store-collection/aliens/sentry-gun/), le [dessin de production UA 571-C, lot 18](https://propstore.com/product/aliens-1986/lot-18-hand-drawn-ua-571-c-automated-sentry-gun-blueprint/) et les [accessoires officiels NECA](https://store.necaonline.com/blogs/news/shipping-this-week-30-groot-foam-figure-and-aliens-uscm-arsenal-weapons-pack-1) distinguent support, rotation et élévation. Les 45 pouces annoncés par Propstore concernent le survivant privé de son optique originale ; ils ne certifient pas la hauteur du modèle SPEE avec son capteur reconstruit. Les dimensions de la feuille de dessin ne sont pas celles de l’arme.

Références des véhicules : [M577 Hiya / Sideshow 909079](https://www.sideshow.com/collectibles/aliens-armored-personnel-carrier-green-version-hiya-toys-909079), [UD-4L HCG / Sideshow 911817](https://www.sideshow.com/collectibles/aliens-ud-4-cheyenne-dropship-hollywood-collectibles-group-911817), [galerie officielle HCG](https://www.hollywood-collectibles.com/hcg-exclusive-dropship), [miniature APC de tournage, Propstore lot 6](https://propstoreauction.com/lot-details/index/catalog/359/lot/118643/Lot-6-ALIENS-1986-Light-up-Remote-controlled-Photo-matched-1-12th-scale-APC-Model-Miniature-and-Collection-of-Production-Materia), [plan M577 de production, lot 17](https://propstore.com/product/aliens-1986/lot-17-hand-drawn-m577-armored-personnel-carrier-a-p-c-blueprint). Les prototypes sous licence aident à comparer porte, roues, tourelles et poses du dropship ; le plan APC n’est pas un plan commun avec sa soute. Les photographies montrant le transport ne fournissent pas de cote authentifiée du volume utile.

### Vaisseaux de film et créations du projet

| Fichier ou identité | Statut | Ce que ce lot change ou distingue | Limite restante |
| --- | --- | --- | --- |
| `uss_sulaco.glb` | Interprétation du vaisseau de film, classe Conestoga ; [HCG / Sideshow 906304](https://www.sideshow.com/collectibles/aliens-aliens-uss-sulaco-hollywood-collectibles-group-906304) | Le décor d’approche abandonne sa réduction arbitraire à une diagonale de 190 m et garde l’échelle métrique native du fichier. Instance identifiée comme référence Sulaco/Conestoga. | Coque GLB inchangée ; échelle native ne certifie pas les dimensions du générateur. Placement près de la station = composition SPEE, pas un plan du film ni une géométrie propre à VESTA-6. |
| `uscss_nostromo.glb` | Interprétation du remorqueur d’*Alien* (1979) ; [HCG / Sideshow 905899](https://www.sideshow.com/collectibles/alien-uscss-nostromo-hollywood-collectibles-group-905899) | Identité conservée séparément de la coque militaire du Sulaco ; aucune nouvelle coque créée dans cette passe. | Plans, reliefs et volumes internes restent à comparer. Ni un cargo original de la Marche ni une variante ultérieure ne sont validés par réutilisation de ce fichier. |
| `narcissus.glb` | Interprétation de la navette d’*Alien* (1979) | Raccord de quai de la troisième passe et audit de cabine du dossier V184 conservés comme suivis de référence. | Cabine non visitable et lancement physique non ajoutés. Le [dyeline extérieur de production](https://propstore.com/product/alien-1979/narcissus-external-full-external-of-narcissus-production-dyeline/) est signalé comme différent du vaisseau filmé ; ne pas le fusionner avec les plans de 1986. |
| VESTA-6 et autres noms de coques de campagne | Instances/identités du projet | Nom de coque ou classe dans les données ne signifient pas nouveau GLB photographiquement validé. | Réutiliser la référence Conestoga ne restitue pas les équipements distinctifs de chaque vaisseau nommé. |
| Halde, Marguerite, Falaise, Courlis, Tadorne, Brisant | Flotte originale de la Marche dans `game/fleet.mjs` | Transport, secours, escorte, exploration, usure et chantier sont des systèmes de jeu propres à SPEE. | Ces créations ne deviennent pas des vaisseaux de film par proximité avec Sulaco, Nostromo ou Narcissus. Une entrée de catalogue ne certifie pas une nouvelle coque et son intérieur. |

Le catalogue V184, ses identifiants et ses métadonnées `1TO1_DERIVED` ne constituent pas une signature de conformité artistique. Appareils locaux et machines originales — rovers, engins de chantier, transports et bâtiments de la Marche — restent séparés des variantes historiques de la franchise. Les autres instanciations réduites du hangar font l’objet d’un relevé distinct ; la correction du décor d’approche ne prétend pas remettre toute la flotte à échelle 1.

Au relevé du hub VESTA-6, pont C, `site-view.mjs` conserve un UD-4L à 0,72 et un M577 à 0,8. Cette scène est distincte de l’archive `archive-sulaco`, qui utilise déjà le GLB à échelle 1. Retirer seulement ces facteurs ne résout pas l’agencement : le UD-4L à 1 atteint 5,69 m sous un plafond de 5,2 m, soit 0,49 m de dépassement, et ses pods rencontrent les partitions espacées de 7 m ; le M577 à 1 rencontre la caisse `p39` et le mur nord `w19`. Celui à 0,8 rencontre déjà la même caisse. Le collider UD-4L conserve une ancienne empreinte inexacte et l’APC décoratif n’a pas de collider propre. Échelle, architecture et collisions du hangar restent donc à reprendre ensemble.

La [notice de l’archive de tournage des caméras de casque et du détecteur](https://propstore.com/product/aliens-1986/lot-15-colonial-marine-helmet-cam-and-motion-tracker-footage-tape-archive/) confirme les prises de vue de production employées pour ces affichages. Elle ne fournit pas de loi de propagation radio, de seuil de distance ou de cadence canonique ; les paramètres SPEE restent des adaptations. Aucun extrait audiovisuel de cette archive n’est importé.

### Transport du M577 dans le UD-4L : blocage mesuré

L’audit `tools/spee-preview/audit-ud4l-cargo-clearance.mjs` examine les **trois vrais fichiers livrés à échelle 1** : M577, extérieur UD-4L et étude intérieure `ud4l_hold`. M577 avec porte fermée et tourelle déployée ; aucune pièce cachée, retirée ou miniaturisée pour obtenir un passage. Plateforme extérieure relevée. L’intérieur est analysé séparément, aligné sur les axes de roues ; sa transformation dans la coque extérieure n’est pas vérifiée.

| Mesure sur la géométrie livrée | Résultat et conséquence |
| --- | --- |
| M577 complet | Largeur 3,185 m, hauteur 2,760410 m et longueur 7,424001 m dans la pose auditée. |
| Plateforme extérieure relevée | 1,650 m de large et 4,471634 m de long : déficits de 1,535 m et 2,952367 m face à l’enveloppe du M577. Les quatre roues manquent d’appui. |
| Largeur de cavité extérieure | Cinq sondes donnent 1,610 m à l’arrière puis 0,900 m vers l’avant, face aux 3,185 m du véhicule. Ces sondes mesurent le modèle, pas la largeur canonique du dropship. |
| Dégagement vertical extérieur | Sommet du M577 placé à Y 4,518409 m ; plafond mesuré à Y 2,640 m, soit 1,878409 m de recouvrement. Même la coque fixe atteint Y 4,139924 m : ranger seulement la tourelle ne résoudrait pas tout le défaut. |
| Étude intérieure indépendante | Après translation Y de 0,041925 m et sans changement d’échelle, 4 163 paires de triangles en contact/intersection, regroupées en 145 zones, entre M577 et aménagements. Largeur nominale des parois ne signifie pas espace libre : sièges, tiges et ferrures empiètent sur ce volume. |

Le rapport porte explicitement **`status: "BLOCKED"` et `cargoFitValidated: false`**. Un audit qui se termine correctement ne signifie pas que le véhicule entre. L’option `--require-fit` refuse cette géométrie tant que des blocages restent présents. Les contrôles de triangles distinguent aussi les faux contacts dus au seul chevauchement de boîtes englobantes.

Il reste à reconstruire et recaler ensemble coque, plateforme, soute, appuis et éventuel rangement de tourelle, puis à vérifier une trajectoire continue d’entrée et de sortie avec collisions. Même l’absence future de blocage sur les poses échantillonnées ne suffirait pas à certifier ce parcours. L’animation actuelle du train et de la plateforme n’est donc pas annoncée comme une capacité de transport validée.

### Coût du lot et reproduction

| GLB concerné | Octets à la base | Octets après production du lot |
| --- | ---: | ---: |
| `xeno-queen.glb` | 1 126 184 | 1 244 124 |
| `xeno-runner.glb` | 923 304 | 921 068 |
| `xeno-crusher.glb` | 1 125 540 | 1 123 656 |
| `m314_motion_tracker.glb` | 242 336 | 244 216 |
| `ua571c.glb` | 235 856 | 271 108 |
| `uscm_hand_welder.glb` | absent | 77 244 |
| `m577.glb` | 858 492 | 863 396 |
| `ud4l.glb` | 1 064 636 | 1 159 204 |

La Reine passe de 123 592 à 138 536 triangles proches, avec 19 410 triangles distants. L’appui a été mesuré sur les peaux réellement déformées : avant, jusqu’à −0,166 m pour Runner et −0,246 m pour Crusher ; après, minimum +0,00339 m pour Runner et −0,00388 m pour Crusher, ce dernier sur les semelles. Le contrôle utilise une tolérance de sol de 15 mm ; il ne revendique pas une précision anatomique du film.

Ces huit productions ajoutent au total 327 668 octets. Elles restent individuellement sous 4,5 Mo ; le contrôle des enveloppes et du budget total de chargement des modèles passe dans la suite Node. Fabrication avec Blender 4.3.2 et compression Meshopt via l’outillage externe déjà installé ; aucune dépendance glTF de production ajoutée au dépôt. Générateurs et binaires restent traçables ensemble.

Les rendus de studio comparent caméras et lumières fixes. Pour les courses, les positions des vraies peaux animées par Three.js sont exportées temporairement puis rendues sur un sol neutre dans Blender. Les primitives distantes superposées sont masquées comme dans le chargeur du jeu. Ces vues ne remplacent ni les matériaux normaux en WebGL, ni une mesure de fluidité sur GPU ou téléphone.

### Validation finale du lot intégré

Les résultats ci-dessous portent sur les fichiers intégrés de cette huitième passe, après la correction des prises FPS, des étincelles et de l’éclairage des transmissions. Les sept passes précédentes restent des preuves distinctes.

| Contrôle attendu | État de validation finale |
| --- | --- |
| Suites Node SPEE, interfaces M314/vidéo/soudeur et logique de sentinelle | **582/582**, aucun échec, annulation ou test ignoré. Dont 16 interfaces et 9 cas de sentinelle. |
| `npm run test:film-pose --prefix tools/spee-preview` : poses, équipements, véhicules et mains | **42/42** : 22 poses partagées, 6 équipements, 8 véhicules/auditeur et 6 mains. Les fixtures de rig sont distinguées des mesures sur vraies peaux. |
| `node tools/spee-preview/audit-ud4l-cargo-clearance.mjs --require-fit` | **Transport bloqué** selon les mesures ci-dessus ; aucun chargement validé. |
| Budgets de modèles, admission source, build du preview et contrôles de distribution applicables | Budgets GLB et chargement valides dans la suite ; **build Vite réussi**, avec avertissement de taille de chunks conservé. 22 admissions exactes valides en source, refusées dans la distribution historique construite et pour les chemins voisins ou répertoires ; distribution historique 2D non reconstruite. |
| Recette Chromium/WebGL sur le build statique : M314, soudeur, UA 571-C, flux casque/APC et extérieur Sulaco | Passage complet réussi, aucune erreur JavaScript ou console. Entrées natives M/T lues séparément des rendus ; vrais modèles, écran M314, bouche et munitions UA 571-C, carburant du soudeur, reprise de sentinelle, cibles vidéo 4:3, lampes de source et restauration mesurés. Porte M577, articulations UD-4L et créatures contrôlées dans la suite Three.js et les vues de studio, pas annoncées comme parcours navigateur supplémentaire. |
| Comparaison artistique et coût sur matériel cible | Ouverts ; aucune certification globale 1:1 ni mesure GPU déduite des assertions techniques. |

Le pilote est `tools/spee-preview/verify-iconic-browser.mjs`, avec `BASE_URL`, `PLAYWRIGHT_MODULE`, `CHROMIUM` et un dossier de sortie. Chromium/Playwright sont fournis par l’environnement de vérification, sans dépendance de production ajoutée.

Fixture de ce passage : profil neuf, viewport 960 × 640, qualité basse, ombres coupées et ratio 0,5 ; les images du canvas mesurent 480 × 320 et excluent le HUD DOM. Titre différé, puis une frame native pour chaque touche M/T avec le renderer suspendu pendant la lecture de cette seule frame. Simulation et rendus suivants sont commandés séparément. Ce contrôle ne termine pas une campagne et ne mesure pas la fluidité.

- Instruction, graine 2179, aucun équipier, un Runner déclaré et replacé à 7 m avec santé de contrôle : M314 réellement soumis au renderer, écran 300 × 224 et 95 cartouches préservées. Déploiement natif de la sentinelle puis pas programmés : bouche GLB et origine du tir coïncident à moins de 1 mm dans la pose mesurée ; 498 cartouches et zéro kit après les tirs. Événement `pagehide` synthétique déclaré pour tester le vrai hook de stockage, puis opération reconstruite : mêmes 498 cartouches, zéro kit, aucun tir rejoué.
- Hadley, graine 2179, reprise programmée avant la soudure, hostiles neutralisés et aucun équipier : contact accepté sur la barricade, vrai soudeur en main, carburant 100 → 99,8 et 95 cartouches préservées. Relâchement : contact supprimé et arme rétablie. Le contrôle des refus et des reprises sans arc appartient aussi aux tests Node.
- VESTA-6, graine 7, APC ajouté et deux équipiers, hostiles neutralisés. Le circuit caméra est actionné par la commande d’interaction du simulateur ; les lumières restent alimentées. Hazard EMP forcé puis retiré pour comparer le même flux : force 0,28 puis 0,78 au récepteur mural. Mise à terre programmée du transmetteur : passage à « pas de signal ». Embarquement direct déclaré au poste de commandement APC ; deux vrais émetteurs et deux canaux sans émetteur. Les lampes sélectionnées pendant les captures correspondent aux lampes du monde les plus proches du casque ; après capture, le pool correspond à la caméra principale. Les trois captures APC enregistrées remplissent leurs cibles, comme la capture murale. Aucun équipier n’est déplacé pour masquer le défaut d’éclairage.
- Revue du Sulaco depuis une caméra extérieure programmée, cockpit masqué et une lumière directionnelle de revue ajoutée : échelle native `[1,1,1]`, sans vol ou docking terminé. Cette lumière et ce cadrage ne sont pas présentés comme une vue ordinaire depuis le cockpit.

Les essais interrompus ou expirés et le premier pilote qui basculait à tort un circuit lumineux déjà allumé ne sont pas comptés comme réussites finales. Le passage final emploie la correction d’éclairage locale ; les captures précédentes à écran masqué ou aux étincelles surdimensionnées sont écartées.


### Revue des vrais modèles et prochain lot de correction

[Couronne de la Reine, avant/après](reviews-20261229/icons-queen-comparison.jpg) · [Inventaire des douze GLB](reviews-20261229/icons-xeno-inventory.jpg) · [M577](reviews-20261229/icons-apc-studio.png) · [UD-4L](reviews-20261229/icons-dropship-studio.png). Ces quatre images sont des rendus de studio hors ligne des géométries, pas des captures de partie. Aucune photographie de référence n’est insérée dans ces planches de nos modèles.

Prompt de production pour la poursuite :

> Repartir de la tête distante de la PR 93 et conserver les matériels déjà raccordés. Priorité au couple M577/UD-4L : choisir une variante de tournage documentée, reconstruire conjointement proportions de coque, cavité, plateforme, train et aménagement, puis raccorder une vraie séquence de chargement/déchargement. Garder l’APC à échelle inchangée et rejouer l’auditeur strict ; un test qui constate le blocage n’est pas une réussite de transport. Reprendre ensuite le hangar VESTA-6 pont C avec architecture, placements et collisions cohérents à pleine échelle, circulation sous ailes et accès aux deux baies. Ne pas remplacer ces volumes par une seule boîte qui obstrue tout le hangar. Raccorder l’API articulée du dropship à des états réellement pilotés avant de l’annoncer jouable. Pour chaque caste suivante, sélectionner un jeu/film et sa variante, comparer les vues de référence, produire le fichier, le charger et observer son animation. Conserver les sources, les écarts et les captures normales ; aucune entrée de catalogue, mesure entre deux de nos exports ou génération procédurale ne suffit à certifier le 1:1.


Captures du canvas WebGL du lot intégré : [M314](reviews-20261229/icons-m314.jpg) · [UA 571-C](reviews-20261229/icons-ua571c.jpg) · [Soudeur](reviews-20261229/icons-welder.jpg) · [Vidéo EMP](reviews-20261229/icons-video.jpg) · [Vidéo sans EMP](reviews-20261229/icons-video-clear.jpg) · [Poste APC](reviews-20261229/icons-apc-console.jpg) · [Revue du Sulaco](reviews-20261229/icons-sulaco.jpg).

## Neuvième passe du 29 décembre — Praetorian, approche UD-4L et hangars à pleine échelle

Base : `e48d83877a4634979e55a42166685b396a33cee5`, avec CI SPEE verte sur cette base (run #465). Les audits bloqués de soute et de hangar de la huitième passe décrivent cette base ; ils restent dans l’historique. Les contrôles ci-dessous portent sur les nouveaux fichiers et gardent leurs propres limites.

### Praetorian : une variante définie, un vrai modèle et une course corrigée

La variante choisie est le **Praetorian d’*Aliens: Dark Descent***. La forme n’est plus présentée comme une synthèse universelle de *Colonial Marines*, *Fireteam Elite* et *Dark Descent*.

| Source primaire | Contenu effectivement consulté | Limite |
| --- | --- | --- |
| [Focus Entertainment, page du jeu](https://www.focus-entmt.com/en/games/aliens-dark-descent) et [visuel de bestiaire Praetorian](https://cdn.focus-home.com/fhi-fastforward-admin/custom/aliens-dark-descent/bestiary/Praetorian.png) | Identité du jeu, vue frontale/trois quarts du haut du corps : pointe de couronne, carénage latéral et longues pointes dorsales. Le PNG de l’éditeur a été observé. | Cette vue n’est pas un relevé orthographique du corps entier et ne fournit pas de cotes anatomiques. |
| [Tamás Kerti, Praetorian Dark Descent, projet 39GyG2](https://tomycurti.artstation.com/projects/39GyG2) | Identité du modèle et notice de l’artiste de production. Il distingue sa présentation personnelle et ses animations de test des captures et animations du jeu. | La galerie d’images n’a pas été récupérée en accès direct ; ses vues ne sont pas déclarées observées. |

Le générateur et `xeno-praetorian.glb` sont modifiés ensemble : couronne triangulaire haute terminée en pointe, flancs épaissis, rails de bord et nervures latérales. Quatre longues lames dorsales s’ajoutent aux quatre tuyaux d’épaule conservés et allongés. Le fichier porte les métadonnées `sourceVariant` et `reference`. Il garde **41 articulations**, deux bras et une peau distante ; aucun bras interne de Reine n’est ajouté.

| Mesure du fichier produit | Résultat |
| --- | ---: |
| Octets | 1 190 140, contre 1 042 748 à la base : +147 392 |
| Triangles proches / lointains | 130 712 / 18 312 |
| Couronne, dans le repère tête | X −0,296906 à +0,297630 m ; Y maximal 0,484101 m ; arrière Z −0,803020 m |
| Lames dorsales, dans le repère thorax | Z minimal −0,759634 m |

Ces cotes décrivent notre export, sans certifier celles du modèle original. Le corps commun, les mains, les matériaux et les surfaces hors cadrage restent interprétés ; le fallback visuel reste générique. Les onze autres GLB de créatures, dont Crusher, restent identiques octet pour octet à la base.

La revue de peau a aussi trouvé un défaut de fonctionnement : malgré `quad=false`, le Praetorian basculait dans la course basse commune au-delà du seuil de vitesse. Ses doigts atteignaient environ **−0,243625 m** sous le plan du sol dans le contrôle de l’ancienne animation. `animateXeno` lui conserve maintenant une course bipède avec talons hauts, pas plus courts et rotation descendante du pied limitée pour que les longues griffes ne plongent pas dans le sol.

Sur les échantillons de vraie peau à 0 / 2 / 6 m/s, le minimum final est **+0,000806 m**. Il s’agit d’un contrôle sur sol plat, sans IK de terrain général ni animation de film certifiée. Les deux nouveaux cas vérifient identité, forme, LOD, course bipède, appuis et longueurs des bras. Les **24 contrôles de poses exécutés pour ce lot de caste** passent avant l’intégration finale. Un contrôle négatif en lecture seule, injectant l’ancien `figures.mjs`, échoue précisément sur la bascule en course quadrupède ; cet essai négatif ne compte pas comme un passage réussi.

### Le vrai UD-4L est raccordé à l’approche FPS/TPS

L’API articulée du dropship, auparavant seulement préparée, est maintenant appelée depuis la boucle d’approche. `createDropshipFlightView` utilise `buildDropship()` et `animateDropship()` avec les états acceptés de `createApproach`, puis `game-main.mjs` appelle cette vue pendant la descente et le docking.

| Raccord produit | Comportement dans le code intégré | Limite de fidélité |
| --- | --- | --- |
| Ancrage terrain commun | `approachLandingPoint(site)` fournit le même point à l’approche et à l’extérieur posé de la mission : sol de surface, arrivée intérieure ouverte ou emplacement `site.ship.full`. Le dropship de décor déjà posé est masqué pendant l’approche pour éviter son double. | Placements et trajectoire restent ceux du projet, pas une reconstitution d’une prise de vue du film. |
| Vue TPS | Le vrai extérieur `approach-ud4l` suit position, inclinaison et roulis acceptés. La caméra suit son enveloppe métrique ; le cockpit de premier plan est masqué. | Pas de physique aérodynamique complète ou de simulation de masse du véhicule. |
| Vue FPS | La caméra rejoint le repère de cockpit porté par le GLB ; l’extérieur est masqué et l’intérieur de cockpit reste visible. La commande existante B change la vue et apparaît dans le HUD d’approche. | Ce raccord ne produit pas un nouveau pilote humain animé ou une validation intégrale des commandes, sièges et pédales. |
| Train et plateforme | En descente, le train se déploie à l’approche du contact ; la plateforme reste fermée tant que la simulation n’a pas accepté l’arrivée. Son ouverture commence après `done`. En docking, train et plateforme restent rangés. | Seuil de 180 m, interpolation des pièces et temporisations sont des réglages du projet. Une plateforme animée ne valide pas à elle seule le chargement du M577. |
| Distance de vue et nettoyage | Le plan lointain de caméra couvre les mètres de l’approche, puis revient à sa valeur précédente. Quitter l’approche retire son extérieur, son cockpit et ses lumières propres. | L’étendue de visibilité ne constitue pas un gain de fluidité mesuré. |

Le marqueur glTF `cockpit_frame`, sa position, `cockpitSourceEye` et `cockpitScale` relient coque et intérieur sans agrandir le cockpit humain pour remplir la nouvelle coque. Le helper conserve un repère de secours explicite lorsque ces métadonnées sont absentes. Le contrôle Three.js compare la position transformée de l’œil source et celle de la caméra ; cette coïncidence numérique entre nos objets n’est pas une précision mesurée sur l’accessoire original.

`machine-models.mjs` conserve les métadonnées nécessaires du nœud. La géométrie des machines provient du cache commun ; la sortie d’approche la préserve. `disposeApproachGeometry` distingue notamment l’extérieur Sulaco partagé des primitives propres au décor de docking. Les contrôles `verify-dropship-flight.mjs` vérifient retrait de la scène, conservation des géométries partagées et restauration de caméra.

La relecture a trouvé un phare de docking attaché à l’extérieur masqué en FPS. Son repère lumineux est maintenant un groupe visible distinct qui suit la même pose ; lumière et cible restent dans la traversée visible dans les deux vues, puis quittent la scène au nettoyage. Un autre défaut perdait le signe du déport à l’arrivée : le résultat ne portait que sa distance scalaire et le décor revenait sur l’ancre nominale. L’appel réel de transition transmet maintenant la position monde du vaisseau ; la mission et son checkpoint conservent `landingPose`. Les deux signes d’un déport de 10 m sont vérifiés avec le vrai GLB, le rendu du site et la reconstruction d’opération. Les anciennes sauvegardes sans cette donnée gardent l’arrivée nominale ; coordonnées non finies ou hors borne technique et pose de surface dans un autre environnement sont refusées. Le joueur et les objectifs conservent leurs points de mission ; ce correctif visuel ne crée pas une sortie de cockpit continue.

Le raccord est présent dans les appelants réels. La recette navigateur distingue touche B native, étapes programmées, changements de portée, géométrie effectivement dessinée et arrivée acceptée. Une vue TPS produite ne vaut pas une mission terminée.

### Zones d’atterrissage de surface

Le gabarit agrandi débordait de l’ancienne arrivée en Z −64 : sa queue dépassait la limite de terrain et les patins arrière sortaient du sol aplani. L’ancre partagée passe à `(0,-58)`, avec un plateau de rayon 18 m autour du spawn existant, puis raccord progressif au relief. Les générateurs de surface et de postes fortifiés réservent les enveloppes mesurées des ensembles du dropship, avec marge de 1 m et rayon du prop ; les couronnes des conifères sont prises en compte.

Deux cas Three.js supplémentaires contrôlent **132 configurations** : dix missions de catalogue, vingt-quatre missions de reconnaissance et dix opérations d’avant-poste, aux graines 1, 77 et 2179. Les vrais triangles restent dans les bornes, sans contact de décor, et les trois patins reposent sur le terrain. L’enveloppe mondiale Z est `[−72.425975,−47.899067]`, à l’intérieur de ±74 m. Une scène Planet 4 confronte aussi les couronnes réellement instanciées. Points d’objectifs, spots, spawn et sortie sont comparés à leur état antérieur et restent identiques. Ce contrôle concerne ces arrivées générées à pose nominale ; il ne valide pas toute dérive d’atterrissage ou tous les autres types de niveaux.

### VESTA-6, pont C : architecture du hangar reprise

Le volume de travail du hangar est porté à **30 × 40 × 10 m**, avec douze cellules ouvertes entre elles. Le site comprend aussi la bande avant de l’armurerie et de l’ascenseur : ses bornes globales vont de X −15 à +15 m et de Z −5 à +45 m. Ces dimensions sont un aménagement original de VESTA-6, pas un plan authentifié du Sulaco.

Les identifiants de stations, l’ascenseur, les accès à l’armurerie, l’expédition, les services véhicules et le fret sont conservés. Les cloisons de sept mètres entre baies et le mobilier qui empiétait sur les véhicules sont repris ; le meuble de fret est déplacé en (−14,3 ; 40) et le poste de carburant en (12,95 ; 16,8). Le vrai dropship, sa soute, l’APC et le chargeur sont instanciés à l’échelle `[1,1,1]`, sans les anciens facteurs 0,72 et 0,8.

La collision utilise les enveloppes mesurées de quatorze ensembles du dropship et de huit ensembles APC, avec coque et quatre roues solides. Le passage sous les parties hautes reste accessible. Huit volumes vides, dérivés des pièces du M577 dans sa pose chargée, retirent les faux murs du proxy de soute. Le test vérifie que ces retraits ne suppriment aucun vrai triangle de coque ou de doublure et que les proxies restants n’obstruent pas le M577 dans cette pose. Ce contrôle statique ne crée pas de commande d’embarquement.

`scripts/verify-spee-hangar-scale.mjs` exécute un parcours avec le vrai walker, commandes de déplacement et actions de panneaux de porte, depuis l’arrivée jusqu’aux armes, à l’expédition, aux services et au fret, puis retour à l’ascenseur. Environ 180 m sont parcourus, avec deux actions de panneaux, neuf services et trois voies de circulation. Les points d’utilisation sont choisis dans la navigation du site ; le contrôleur ne téléporte pas le marcheur après son apparition. Les cinq contrôles `verify-hangar-models.mjs` passent sur les vrais GLB : pièces et proxies concordants, échelle native, absence d’intersection avec architecture/mobilier/plafond, passage sous ailes, pieds solides et cavité conservée.

### Archive Sulaco : aire arrière agrandie, combat préservé

Le nouveau gabarit du dropship demande aussi une reprise de la baie de l’archive `archive-sulaco`. Quatre cellules arrière ajoutent une aire de travail : dix salles au total, bornes X −5 à +15 m et Z −5 à +45 m, hauteur 8,2 m. Le dropship est posé en (5 ; 34), la grue en (−1,5 ; 22). Les six salles initiales, identifiants et objectifs du chargeur, de la Reine et du sas, ainsi que le puits de combat, sont conservés. Cette extension est un aménagement jouable du projet ; son plan n’est pas certifié conforme au plateau du film.

Le contrôleur de recette existant termine l’archive aux graines 1, 77 et 2179, avec zéro coup de feu et la Reine vivante jusqu’à son éjection : accès au chargeur, capture, puits, ouverture du sas et évacuation. Les tests de reprise du combat passent aussi. Le contrôle Three.js confronte les vrais triangles du dropship à l’architecture et aux accessoires repositionnés ; aucune intersection n’est détectée. Ces parcours programmés ne sont pas présentés comme une partie humaine ou une comparaison métrique au décor original.

### Soute et chemin du M577 : contrôle géométrique strict positif

Le générateur de l’extérieur et celui de la soute sont repris conjointement. Le repère métrique partagé, la plateforme, les sièges rabattus et la cavité sont contrôlés avec le **M577 inchangé à pleine échelle**, porte fermée et tourelle déployée. Aucune pièce du véhicule n’est retirée ou masquée. La soute est réellement ajoutée à `buildDropship()` ; son ancien plancher doublant la plateforme est supprimé.

Les vues sous licence [HCG](https://www.hollywood-collectibles.com/hcg-exclusive-dropship), dont [vue 13](https://www.hollywood-collectibles.com/images/product/dropship13.jpg) et [vue 30](https://www.hollywood-collectibles.com/images/product/dropship30.jpg), et la [présentation Sideshow](https://www.sideshow.com/collectibles/aliens-ud-4-cheyenne-dropship-hollywood-collectibles-group-911817) guident la silhouette et l’articulation. Les nouvelles dimensions sont des choix de reconstruction du projet. Aucune cote primaire de 25,18 m n’a été vérifiée ; cette valeur n’est pas utilisée pour certifier le modèle.

`audit-ud4l-cargo-clearance.mjs --require-fit` termine avec code 0, `GEOMETRY_CLEAR` et `cargoFitValidated:true`, dans le périmètre suivant :

| Constat sur les exports gelés | Résultat |
| --- | --- |
| UD-4L : octets et enveloppe L × l × h | 1 452 396 octets ; 24,526908 × 12,695999 × 7,640001 m |
| Soute : octets et repère | 859 920 octets ; même repère que l’extérieur, échelle 1 et translation nulle |
| Plateforme et cavité | Surface nominale 3,8 × 9,2 m ; largeur intérieure mesurée 4,065 m aux cinq sondes |
| M577 inchangé | 863 396 octets ; enveloppe 7,424001 × 3,185 × 2,760410 m |
| Pose chargée réellement retenue | Translation `[0,2.133178,-0.312]` m et tangage 0,002907 rad ; distincte de la translation nominale de métadonnée `[0,2.1,-0.312]` |
| Appuis | Quatre roues supportées à chaque pose ; tolérance d’appui 15 mm, écart maximal observé 3,225 mm |
| Chemin | 41 pas d’entrée et 12 pas de levage ; 54 poses, 53 intervalles balayés ; sortie par le chemin géométrique inverse |
| Obstruction | Zéro intersection statique de triangles avec coque/doublure ; zéro intervalle obstrué, zéro pose sans appui |
| Balayage conservateur | Union des AABB par pièce aux extrémités, élargie par la flèche angulaire ; confrontation aux vrais triangles fixes |

SHA-256 : extérieur `eeb17ef69fba284a33c29ee58fb119d81efffe77db2f6a8794a18594a7c7211a`, soute `6801a2a10cac81b5c43af3335cf4d43d9b26c7580a98d5023a3d02bcc240f637`, M577 `64e1081eea531530c511a4d176ea161cb20e01778250f3d3d3c5351818a7a20e`.

Le balayage d’obstruction est conservateur entre les poses ; les appuis de roues restent échantillonnés. Il ne valide ni suspension dynamique, ni arrimage, ni transport sous accélération, ni fidélité métrique au film. Les dix contrôles véhicules comprennent un obstacle mince entre deux poses, qui doit être détecté. **Le contrôleur jouable de chargement/déchargement APC reste à produire**, avec commandes, états et reprise ; le vol du dropship ne transporte pas automatiquement l’APC de mission.

[Rapport géométrique complet](reviews-20261229/cargo-clearance.json) · [Couple APC–dropship, trois quarts](reviews-20261229/cargo-coupling-3q.png) · [Dégagement bas](reviews-20261229/cargo-coupling-low.png) · [Praetorian avant/après](reviews-20261229/cargo-praetorian-comparison.jpg). Les trois images sont des rendus de modèles hors ligne, avec caméra et éclairage de revue. Elles ne sont pas des captures de partie et n’intègrent aucune photographie source.

### Validation de la neuvième passe

Les suites ci-dessous ont été relancées sur le lot intégré. Les chiffres historiques ne sont pas additionnés au total courant.

| Vérification du lot intégré | Résultat |
| --- | --- |
| Suites Node SPEE et routes physiques du pont C | **590/590**, zéro échec, annulation ou test ignoré |
| Suite Three.js : variantes, appuis, machines, hangar, surface, vol, phare et raccord d’arrivée | **60/60**, zéro échec, annulation ou test ignoré |
| Audit strict de la soute et trajectoire du M577 | Code 0, `GEOMETRY_CLEAR`, quatre roues supportées, 53 intervalles sans obstruction ; périmètre et limites ci-dessus |
| Archive Sulaco : accès, combat, sas et reprise | Recettes aux graines 1/77/2179 réussies sans tirer ; Reine vivante jusqu’à éjection, reprise vérifiée |
| Build preview, budget de modèles et admissions exactes des sources et images | Vite réussi, 368 modules ; avertissement de chunks >500 kB conservé. Budget des modèles vérifié dans la suite. 17 nouvelles admissions exactes : sources acceptées, build historique/dossiers/voisins refusés. Aucun build historique 2D exécuté |
| Chromium/WebGL : hangar, B natif, vrai extérieur TPS, cockpit FPS, train/plateforme, nettoyage, raccord d’arrivée et Praetorian | Passage intégré réussi, aucune erreur JavaScript ou console ; vrais modèles soumis au renderer, pose signée identique au passage en mission et dans le checkpoint |
| CI de la nouvelle tête | Résultat et lien du SHA publié consignés dans la [PR 93](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/93). La CI #465 ne prouve que la base e48d838 |

Recette finale : profil neuf, viewport 960 × 640, canvas 480 × 320, ombres coupées et ratio 0,5. Qualité basse pour hangar et vol, puis qualité 2 pour le LOD proche du Praetorian. Titre différé ; renderer suspendu pendant la seule frame native B, puis simulation et captures programmées séparément. Le mode QA utilise le pilote automatique réel d’approche.

- VESTA-6 C : les PNJ ambiants sont retirés de la fixture ; caméra de revue programmée à l’intérieur du hangar. Aucun mur ou véhicule n’est masqué. Dropship et APC restent à échelle 1 sous le plafond de 10 m.
- Solstice, graine 2179, aucun équipier : portée raccourcie à 350 m, puis 100 m, puis 0,5 m avec déport +10 m avant contact. Le train atteint 0,99925 et la plateforme reste fermée en vol ; après arrivée acceptée, elle atteint 0,78346 dans l’échantillon capturé. L’œil source de cockpit rejoint la caméra à moins de 10⁻¹⁴ m, à échelle 1.
- Le vrai callback de transition reconstruit ensuite la mission : position du dropship avant/après et dans le checkpoint `[-9.889693286309868,0,-58]`. Aucun appel direct à `startField` ou réécriture de coordonnées après le contact ne produit ce raccord. Les groupes d’approche et de lumière ont quitté la scène ; après la fixture suivante, aucun cockpit ne subsiste et le plan lointain est revenu à 900 m. La reconstruction depuis checkpoint est également contrôlée dans Node et Three.js ; aucun événement de stockage navigateur n’est revendiqué ici.
- Instruction, graine 2179 : un Praetorian déclaré est placé à 2,5 m, santé de contrôle 1000, pose de course 6 m/s commandée par les updates de vue. Qualité 2 pour afficher le détail proche : sept peaux et 130 712 triangles. Caméra programmée à l’intérieur de la salle d’arrivée ; l’arme du joueur reste visible. Aucun comportement d’IA ou combat terminé n’est déduit de cette pose.

[Rapport WebGL complet](reviews-20261229/cargo-browser.json) · [Hangar](reviews-20261229/cargo-hangar.jpg) · [Vue TPS](reviews-20261229/cargo-flight-tps.jpg) · [Train](reviews-20261229/cargo-flight-gear.jpg) · [Plateforme après arrivée](reviews-20261229/cargo-flight-unloading.jpg) · [Cockpit FPS](reviews-20261229/cargo-flight-fps.jpg) · [Praetorian](reviews-20261229/cargo-praetorian.jpg).

Ces six images proviennent du canvas WebGL et excluent le HUD DOM. Elles restent distinctes des rendus de modèles hors ligne cités plus haut. La recette ne termine pas une campagne, ne simule pas un chargement APC jouable et ne mesure aucune cadence matérielle. Aucune fidélité globale 1:1 n’est déduite des assertions techniques.

### Prompt de poursuite

> Repartir de la tête distante de la PR 93. Préserver les GLB du M577, le cockpit humain à échelle native, la soute enregistrée et les parcours du pont C et de l’archive Sulaco. Produire maintenant un vrai contrôleur de chargement/déchargement du M577 : accès, commande, progression sur la plateforme, levage, arrimage, refus d’obstacle, sauvegarde et reprise, puis transport et restitution. Rejouer l’auditeur strict et tester les états réellement utilisés en partie ; le rapport géométrique positif ne remplace pas ce contrôleur. Vérifier également l’appui et les collisions aux déports d’atterrissage conservés, au-delà de la pose nominale. Affiner silhouette extérieure, train, matières et cockpit contre des vues primaires choisies et comparables ; nos cotes de reconstruction ne constituent pas une référence canonique. Pour la prochaine caste, choisir une variante explicite et conserver les preuves avant/après, les poses de vraie peau et le chargement effectif du GLB. Ne déclarer refait que le fichier effectivement modifié et observé.

## Dixième passe — M56, UA-571-C, LV-426 et lanceur commun

Base : PR #93, `docs/spee-uscm-foundation`, `d7043060c8c97689f79ca3e95e4ae4c060e5a9ef`. Le moteur SPEE 3D existant est conservé ; les autres PR ne sont pas fusionnées.

- **M56** : acquisition de 0,2 s sur un mouvement admissible, perte immédiate sur obstacle, AUTO/MANUEL conservé sans mémoriser une cible. J, L3 + Y / triangle et tactile changent le mode. Tir et canon lisent le même état. Le changement de bande de 4,2 s anime les vrais tambour, levier et gâchette ; la main gauche rejoint les pièces en FPS/TPS sans étirer bras ni harnais. Le nouveau HMS comporte bandeau, écran côté gauche de l'opérateur et câble tête–col, attachés à l'articulation de tête. Casque et personnalisation sont préservés.
- **UA-571-C** : pose et commandes T, veille, orientation O, recharge R et récupération K. Le socle est physique ; le tir est suspendu si un allié, civil ou joueur traverse l'axe. Mouvements, tirs et dégâts interrompent une manipulation. La bande récupérée garde ses cartouches, y compris à zéro ; la réserve M56 est débitée lors du réapprovisionnement. Orientation 1,15 s, recharge 3,2 s et récupération 2 s sont des réglages de jeu.
- **Hadley** : le laboratoire et les identifiants de reprise existants restent en place. `homage-hadley-sentries` ajoute un parcours alternatif, deux kits de mission, pose obligatoire d'une unité active et chargée, défense de 40 s, relais et extraction. L'ordre d'escouade ne contourne pas la pose et les kits attribués ne créent aucun remboursement de carrière.
- **Derelict** : `homage-derelict`, destination séparée, relie approche, entrée, galeries, pilote, œufs et retour à pied. Pilote et œufs ont des volumes physiques. Quatre vrais GLB, relief organique et occlusion sont raccordés. Les connecteurs restent une adaptation métrique SPEE ; l'extérieur s'efface depuis les salles et ne constitue pas une coque creuse intégrale.
- **Lanceur** : choix entre **ALIENS: TANTALUS FRONTIER** et **USCM : THE PERPETUAL CONQUEST**, routes `/tantalus/` et `/uscm/game.html`. Aucun moteur ne charge avant sélection. FR/EN, clavier, tactile, manette, retour explicite et sauvegardes séparées sont raccordés. L'entrée DEV isolée est conservée. Le build commun valide un inventaire strict du paquet USCM ; documents et outils restent en source.

### Références et limites

[M56 et opérateurs](https://www.avpcentral.com/m56-smartgun-specs-types-operators) : photographies du harnais/HMS effectivement inspectées. Les inscriptions personnelles ADIOS et STEADY CHARGERS ne deviennent pas celles de tous les Marines. La référence HCG/Sideshow 906248 renvoie ici une boucle HTTP 302 ; elle n'est pas présentée comme inspectée pendant cette passe. Cotes du HMS et rembourrage adaptées à la photo et au rig, surfaces cachées simplifiées.

[UA-571-C](https://www.avpcentral.com/ua-571-c-automated-sentry-gun) : bande de 500 et M250 10×28 mm commun avec le M56. Portée, cadence, durées et angle de la simulation restent des réglages du projet.

[Derelict LV-426](https://www.avpcentral.com/space-jockey-ships) : deux cadres du film inspectés, cornes massives tronquées et dissymétriques. [Pilote](https://www.avpcentral.com/space-jockey-lore) : illustration biomécanique inspectée, distincte d'une photographie du décor. La comparaison a guidé coque, thorax incliné, siège fusionné et télescope, sans fournir les dimensions ou faces invisibles.

[Plan Free League](https://freeleaguepublishing.com/wp-content/uploads/2023/09/AL_HADLEYS_HOPE_map_PRINT.pdf) : les deux pages ont été ouvertes, grille 5 m, blocs A à E, étages et sous-sol. **Le plan Hadley actuel de cellules de 10 m ne reproduit pas cette édition RPG.** Ne pas confondre conservation des sauvegardes, plan RPG et conformité au plateau du film.

Aucun modèle n'est certifié 1:1. Les cotes de plateau, surfaces cachées, raccords de coque, matériaux et proportions intégrales restent non validés. Les références brutes ne sont pas redistribuées. L'historique de cette passe vient de la bible et de Git ; Claude-Mem n'est pas connecté.

### Preuves et recette

Le build et le serveur communs utilisent les deux paquets verrouillés : `npm ci --ignore-scripts --no-audit --no-fund`, puis `npm ci --prefix tools/spee-preview --ignore-scripts --no-audit --no-fund`. `npm run dev` sert ensuite le choix des jeux ; `npm run build` produit les deux entrées dans `dist`. CI de release et installation Vercel exécutent également ces deux installations.

`npm run test:spee:lv426`, `node --test scripts/verify-spee-*.mjs`, `npm run test:film-pose --prefix tools/spee-preview` et `npm run test:launcher` couvrent les états, stocks, reprises, parcours, corps et lanceur. Les pilotes de parcours déclarent leur immunité ; ils utilisent la marche et les interactions réelles, sans téléportation.

`tools/spee-preview/verify-uscm-lv426-browser.mjs` utilise Chromium/WebGL et des profils neufs. Équipement de contrôle, ennemis neutralisés et caméras programmées sont déclarés. J/T/R/K/O et veille sont des entrées natives ; la manette est une fixture standard explicite, pas un test matériel. Le M56 est rechargé hors portée d'une tourelle. Le HMS et son câble sont réellement dessinés. Hadley avant/après conserve caméra et FOV. Cette recette n'est ni un parcours humain intégral, ni une mesure de FPS sur le PC du joueur.

[Menu](reviews-20261230/launcher.png) · [Sentinelle et M56](reviews-20261230/lv426-sentry.png) · [Derelict extérieur](reviews-20261230/derelict-exterior.jpg) · [Pilote](reviews-20261230/derelict-pilot.jpg) · [Bande FPS](reviews-20261230/m56-reload-fps.jpg) · [Bande TPS](reviews-20261230/m56-reload-tps.jpg)

### Chargement jouable du M577 — poursuite de la neuvième passe

Le pont C reçoit une voie de travail supplémentaire, portant son volume continu à 40 × 40 × 10 m, sans déplacer ses services. Le M577 de transport est présenté à échelle 1 dans cette voie ; le parc des véhicules d'expédition garde sa place. Une commande physique actionnée par E fait reculer le M577 sur la vraie plateforme, puis lève celle-ci. Chaque étape demande une nouvelle commande ; relâcher suspend le mouvement. L'arrimage engage quatre retenues pendant 1,5 s avant d'autoriser le départ. Un décollage pendant une manipulation est refusé.

Le contrôleur conserve phase, position, inclinaison, arrimage, site et dommages ; les appuis sont recalculés. Le M577 est attaché au vrai UD-4L pendant l'approche ; une arrivée acceptée fixe l'ancre de déchargement. Au sol, le M577 transporté sort de la plateforme, s'embarque, se conduit et revient pour récupération et nouvel arrimage. Un véhicule vivant non arrimé bloque l'extraction. Une destruction à bord éjecte l'opérateur hors de l'épave ; une perte ne crée pas un véhicule neuf dans la sauvegarde. Les anciennes missions sans ce transport gardent leur comportement.

Les mouvements vérifient les huit enveloppes des pièces du GLB, les obstacles et acteurs actifs, ainsi que quatre appuis sur la plateforme réelle. L'interpolation initiale des 54 poses levait une roue trop tôt au bord de la rampe. Des mesures à pas de 2 mm aux deux transitions corrigent cette trajectoire ; les cycles aller/retour sont testés à 0,033, 0,05 et 0,1 s. Les rayons d'appui sondent le centre et ±2,5 cm sur les nervures ; la tolérance de 15 mm est conservée. Un trou, acteur ou obstacle entraîne un refus avant translation. Les acteurs hors scène et civils évacués ne produisent pas de blocage invisible.

La carrière fournit le transport uniquement lorsqu'il est chargé et compatible avec le terrain. Reprise JSON, pose finale de déchargement, siège, conduite, HP et retour sont contrôlés. Le rendu lit les positions acceptées après le rendu natif ; il ne crée pas un second APC. Les matériaux et géométries partagés survivent à la sortie de scène.

Vitesse de manœuvre, levage, retenues, voie du hangar et suspension sont des adaptations du projet. La trajectoire assistée par la commande n'est pas un relevé de procédure de tournage. Il n'y a pas de certification des accélérations, de la masse ou des retenues canoniques. `npm run test:spee:cargo` vérifie le noyau, le pont FIELD et les vrais modèles ; `tools/spee-preview/verify-dropship-loading-browser.mjs` reproduit la recette du jeu avec ses fixtures déclarées.

L'auditeur `node tools/spee-preview/audit-ud4l-cargo-clearance.mjs --require-fit` a également été rejoué : sortie 0, `GEOMETRY_CLEAR`, 54 poses, 53 intervalles, aucune obstruction ni pose sans appui. Les GLB du M577 et du UD-4L sont inchangés. Cet audit géométrique est distinct du contrôleur continu et de la recette jouable.

La recette cargo utilise une carrière de contrôle OR-17 sans escouade. E, B et W passent par les entrées natives ; les longues séquences de plateforme et de marche utilisent des pas déclarés de 50 ms dans les contrôleurs réels. Les soumissions WebGL sont suspendues pendant le chronométrage des entrées ; les captures sont rendues séparément. Caméras et positions initiales d'inspection sont programmées ; les mains attachées à la caméra sont masquées pour les seules captures extérieures. Aucun callback d'appui toujours positif ne remplace les rayons sur les vrais GLB.

Obstruction, acteur et absence d'appui refusent le déplacement. La sauvegarde d'un déchargement en cours est reconstruite dans le hub ; E sur la vraie commande de départ restitue la mission à la même phase et à la même pose. Les trois relevés du contrat sont exécutés, l'extraction est refusée avant récupération, puis acceptée après retour du véhicule, levage et arrimage. Une commande d'arrimage refusée peut être retentée après dégagement. Ce parcours ne constitue ni une campagne terminée ni une mesure de cadence matérielle.

[Rapport LV-426](reviews-20261230/lv426-browser.json) · [Rapport cargo](reviews-20261230/dropship-loading-browser.json) · [Voie du hangar](reviews-20261230/cargo-staging.jpg) · [Chargement](reviews-20261230/cargo-loading.jpg) · [Retenues](reviews-20261230/cargo-secured.jpg) · [Déploiement au sol](reviews-20261230/cargo-terrain.jpg)

### Validation finale de la dixième passe

| Contrôle exécuté | Résultat | Portée |
| --- | ---: | --- |
| Suite Node SPEE complète | **630/630** | États du jeu, reprises, routes physiques, stocks, missions et budgets de modèles |
| Suite Three.js complète `test:film-pose` | **83/83** | Vrais GLB, rigs, appuis, manipulations et raccord cargo |
| Lanceur commun | **6/6** | Routes, langues, choix et isolation du moteur 2D |
| Outils DEV V188 | **22/22** | Isolation du profil conservée avec le nouveau point d'entrée |
| Collecteur des suites de release | **4/4** | Expansion SPEE exacte, chemins Three admis, déduplication et refus des commandes voisines |
| Politique du service worker | **19/19** | Ressources du shell, cache et nouvelle entrée 2D |
| Service worker sous Chromium | **12/12** | Worker de production et fixtures HTTP déclarées : cache public hors ligne, refus privé/authentifié, mise à jour différée et caches étrangers préservés |
| Auditeur strict de soute `--require-fit` | **Sortie 0** | `GEOMETRY_CLEAR`, 53 intervalles sans obstacle, quatre roues supportées |
| Chromium/WebGL LV-426 et cargo | **Aucune erreur JS/console** | Commandes et fixtures décrites ci-dessus ; rapports versionnés, sans mesure de FPS |
| Build commun et `check:built` | **Réussis** | 4 317 fichiers fingerprintés, 1 420 entrées shell, schéma de sauvegarde 52 ; avertissement connu de chunks Vite >500 kB |

Les suites qui se recouvrent ne sont pas additionnées en un total global. Ces contrôles locaux restent distincts des résultats CI de la tête publiée, suivis dans la PR 93.

Le [parcours du portail de production](reviews-20261230/production-portal.json) utilise le vrai `dist`, sans mock : aucun moteur avant le choix, ouverture du titre USCM 3D, retour au menu puis démarrage effectif du runtime 2D. Langue et sentinelle de progression sont conservées, sans erreur JavaScript ou console. Les recettes historiques qui attendent le moteur 2D naviguent désormais vers son entrée explicite ; un retour DLC au menu commun passe par le choix natif du jeu.

Le retour au choix des jeux reste disponible dans les menus 2D et s'efface pendant la marche et les missions, laissant libres les commandes tactiles Tir et Saut. Une caisse qui complète la bande du M56 termine également son état de recharge : le checkpoint conserve le chargeur et la réserve, sans temporisation incompatible avec une bande pleine. Ces deux cas sont vérifiés respectivement dans les styles calculés du vrai document et par une interaction suivie d'une reprise JSON.

Les lecteurs d'audit historique disposent de fixtures explicites pour la branche et la fusion de test GitHub. Leurs empreintes entrantes et leurs prédécesseurs sont vérifiés ; les tableaux publiés gardent leurs octets. Les suites V161/V162/V163 passent 60/60 sur chaque profil et l'audit DLC passe 94/94. La revue indépendante compare 183 reconstructions aux objets Git et refuse 183 altérations. Les tests du jeu et du lanceur lisent leurs fichiers actuels.

## Onzième passe — silhouette et fonctions des niveaux existants

Les deux photogrammes extérieurs d'**Alien (1979)** reproduits sur [Space Jockey ships](https://www.avpcentral.com/space-jockey-ships) montrent des cols relevés et des têtes épaisses, inégales, en surplomb. La nouvelle coque reprend ces observations ; les faces cachées, la taille en mètres et les stations sont des choix SPEE. Une vue générée et un export GLB ne mesurent pas le décor. Le pilote, les arches et les murs ne sont pas régénérés, faute de nouvelle référence primaire pour leurs proportions intérieures.

Le contrôle distant des UA-571-C reprend une fonction visible dans **Aliens (1986), édition longue**. Le meuble existant reçoit compteurs, identifiants stables et surveillance/veille ; il ne fournit pas de positions ennemies. Le [contrôle physique](../../src/spee/game/field-sim.mjs) vérifie portée, face, regard, obstacles, état de mission et mains avant toute mutation. Le rendu et le panneau consomment ce contexte accepté. Le [plan officiel Hadley's Hope RPG](https://freeleaguepublishing.com/wp-content/uploads/2023/09/AL_HADLEYS_HOPE_map_PRINT.pdf) reste séparé, sans conversion silencieuse de la carte existante.

Les parcours natifs vérifient les deux sens du tour extérieur, le contact avec la coque, l'entrée et le retour à l'extraction. Le checkpoint pris dans l'extérieur reprend à l'ancre historique de l'objectif puis rejoint à pied le nouveau terrain. Les réserves physiques des onze cellules ne découpent pas la peau extérieure ; celle-ci est masquée depuis ces salles. Les dimensions absolues et la distribution intérieure ne sont pas certifiées 1:1.

Commandes de validation : `npm run test:spee:lv426`, `npm run test:aliens1986:frames:v132`, suites d'intégration Aliens 1986, puis `check`, `build`, `check:built`. Le pilote `tools/spee-preview/verify-existing-levels-browser.mjs` rend les mêmes caméras extérieures avec la coque courante et, si `BASELINE_HULL` est fourni, les octets locaux de la précédente. Il déclare caméras injectées, simulation figée et qualité ; ce comparatif ne remplace pas les tests de marche. Les limites fonctionnelles et de fidélité restantes figurent dans la bible principale.

Contrôles exécutés sur cette continuation : suite SPEE complète **661/661**, parcours Derelict **4/4** avec les **89** proxies finaux, géométrie décodée **7/7**, huit comparatifs WebGL extérieurs et recette UA clavier/tactile/manette sans erreur. Les compteurs restent lisibles pendant une recharge, un soin ou l'usage du tracker ; seules les commandes exigent les mains libres. Côté Aliens 1986 : six nouveaux tests V132, douze comparatifs dont trois replis sans PNG, ouvertures et états exportés conservés, puis fermeture/refus/ouverture/traversée/retour et reprise au clavier natif. Le préflight et les assertions d'inventaire V123 sont raccordés aux 183 images, sans modifier la simulation. Les contrôles sources admettent 14 938 fichiers et 2 691 assets, avec zéro document privé dans la distribution ; le build commun est construit avec le schéma 52. La suite Node globale de tout le dépôt n'a pas été rejouée dans cette passe.

Le contrôle `check:built` a également réussi : **4 429 fichiers**, **1 448 entrées shell**, schéma de sauvegarde **52**. L'avertissement Vite sur les chunks supérieurs à 500 kB demeure ; aucun gain de FPS ni conformité 1:1 ne découle de ce build.
