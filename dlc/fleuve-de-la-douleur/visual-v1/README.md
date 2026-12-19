# Fleuve de la Douleur — présentation PNG

Cette présentation dérive de la version récupérée `0.9.0-candidate.1`. Elle ajoute
des sprites PNG individuels au jeu existant. Ce travail ne constitue pas une
récupération de la version 0.10 autrefois restée locale.

## PASS20 du 14 décembre 2026 — reprendre la bonne partie

Le [jeu](JOUER.html) efface le message du repère précédent au moment où le chargement réussit. Le personnage reprend la posture de sa sauvegarde. Le plan de la colonie se recentre sur son objectif et affiche de nouveau tous les niveaux. La caméra rejoint la nouvelle position, même si la salle ne change pas. Annuler un import laisse la partie intacte. Un fichier refusé garde son message d’erreur et un échec de sauvegarde après import reste signalé.

Le contrôle du guide compare les états avant et après le passage du chapitre 1 au chapitre 7, puis l’entrée en cabine au chapitre 3. Il recharge ensuite la partie du chapitre 7 avec deux repères et la posture basse, pose un troisième repère et vérifie **Continuer** depuis le menu. Le clavier et le tactile émulé utilisent les commandes du jeu.

La [bible](bible/BIBLE_FLEUVE_DOULEUR.html) conserve **268 fiches illustrées sur 279**. Les onze fiches sans image dédiée restent ouvertes. Cette correction de reprise ne modifie ni les illustrations, ni le format des sauvegardes, ni le jeu d’origine.

```sh
python scripts/verify-river-of-pain-sprites-browser.py --root . --guide-only --output /tmp/fleuve-reprise
```

## PASS19 du 14 décembre 2026 — guide d’exploration

Dans le [jeu](JOUER.html), appuyez sur **8** ou touchez **GUIDE** sous la mission. Le guide met le jeu en pause et affiche la suite des salles à traverser. **Échap** rend la main au personnage. Le bouton **Masquer le tracé** laisse la flèche et la distance à l’écran.

Sur le terrain, la flèche donne le premier virage. Le tracé en pointillé contourne les obstacles du chemin local. La distance affichée s’arrête au prochain passage ou à la destination si elle se trouve dans la salle. Elle suit l’échelle du jeu de 42 unités par mètre. Le cercle devient vert lorsque la bonne interaction passe en tête de liste. Si le chemin est indisponible, le guide invite à consulter le plan. Il s’efface pendant les traversées, à couvert et en cabine.

- Dans **Détours**, choisissez une tâche puis reprenez le jeu. Si vous aviez sélectionné **Mission**, ouvrez le guide et choisissez **Détour suivi**. Une escorte ou un détour inaccessible au personnage donne la priorité à la mission.
- Posez un repère avec **M** ou **REPÈRE**. Dans le guide, choisissez le point de retour puis **Guider vers ce repère**. La sauvegarde conserve les douze derniers repères. Le choix du point de retour s’efface au chargement.
- Sur écran tactile, maintenez **COURIR** avec une direction. En cabine, ce bouton devient **GUIDE** et **LAMPE** devient **PHARES**. La commande **BAS** devient **FREIN** comme auparavant. Les raccourcis clavier restent disponibles.

La [couverture du guide](../../../scripts/river-of-pain-manifest.json) dénombre les destinations vérifiées en modes profondeur et latéral. Les contrôles couvrent les 49 objectifs des 16 chapitres, les 18 étapes des six détours et les 12 emplacements de repères. Les quatre actions tactiles comptent les libellés dédiés à la course, à la lampe, aux phares et au repère. Le guide réutilise les 190 sprites et les calculs du moteur sans ajouter d’image ni de champ de sauvegarde.

Le contrôle Chromium utilise le clavier et une émulation tactile à quatre largeurs. Il commence au chapitre 1 puis importe deux sauvegardes validées par le jeu pour vérifier les chapitres 7 et 3. Il ne mesure pas les performances sur téléphone physique.

```sh
node --test scripts/verify-river-of-pain-sprites.mjs
python scripts/verify-river-of-pain-sprites-browser.py --root . --guide-only --output /tmp/fleuve-guide
```

## PASS18 du 14 décembre 2026 — courir sur le terrain

Dans le [jeu](JOUER.html), maintenir **Maj** avec **Q** ou **D** en position debout. Anne peut courir au chapitre 2. Le chapitre 7 permet de suivre Newt en tenue de début de colonie. Sa deuxième tenue apparaît aux chapitres 15 et 16. Relâcher Maj pour repasser à la marche. La touche **C** conserve la marche basse.

Les **douze nouveaux PNG** occupent **23 572 101 octets** et portent le [registre](sprite-manifest.json) à **190 sprites**. Chaque course comporte deux appuis et deux phases de suspension. Le dessin se soulève tandis que l’ombre reste au sol. Le moteur observe la vitesse du pas et la baisse d’endurance entre deux rendus de la même salle et du même chapitre. Il peut afficher un pas de marche avant de reconnaître une accélération. Le calcul conserve les règles de déplacement et de sauvegarde existantes.

Une phase absente ou encore en chargement rétablit la course native pour la tenue concernée. Les escaliers gardent le cycle de marche. Le mode de mouvement réduit conserve le déplacement natif. Le profil gauche est un miroir. Les transitions, les variations du buste, l’alternance des appuis et les détails de la bretelle demandent encore une relecture.

Le contrôle au clavier importe trois débuts de chapitre validés par le jeu, puis utilise C, les touches de déplacement et Maj. Il vérifie quatorze poses par tenue et les quatre foulées en miroir. Le parcours continu emploie le pilote de la campagne et relève les mouvements effectivement dessinés. Ce pilote se baisse uniquement pour Newt.

```sh
python scripts/verify-river-of-pain-sprites-browser.py --root . --movement-only --output /tmp/fleuve-clavier
python scripts/verify-river-of-pain-sprites-browser.py --root . --campaign-only --output /tmp/fleuve-parcours
```

## PASS17 du 14 décembre 2026 — trois marches accroupies

Dans le [jeu](JOUER.html), appuyer sur **C** pour se baisser puis sur **Q** ou **D**. Anne dispose maintenant de quatre dessins de marche basse. Les deux tenues de Newt passent chacune de deux à quatre poses. Le chapitre 2 permet d’essayer Anne, le chapitre 7 montre la première tenue de Newt et les chapitres 15 et 16 la seconde. Les deux silhouettes conservent une pose immobile distincte à l’arrêt.

Les huit nouveaux PNG occupent **12 048 471 octets** et portent le [registre](sprite-manifest.json) à **178 sprites**. Les pas utilisent la distance du jeu. Une pose manquante désactive tout le cycle concerné, sans changer le mouvement debout ni l’autre tenue. Le mouvement réduit conserve le dessin natif. Le retournement gauche reste un miroir. La course dédiée, les transitions et le détail des appuis demandent encore du travail.

Depuis la racine du dépôt, ce contrôle ouvre trois sauvegardes de départ validées par le jeu. Il utilise les touches C et D et enregistre trente images du canevas, avec la salle, le chapitre et la position de chaque pas. Le contrôle de la campagne intégrale reste distinct.

```sh
python scripts/verify-river-of-pain-sprites-browser.py --root . --movement-only --output /tmp/fleuve-mouvements
```

## PASS16 du 14 décembre 2026 — les deux tenues de Newt

Dans [le jeu](JOUER.html), Newt porte ses deux bretelles au chapitre 7. Aux chapitres 15 et 16, l’une se détache et la salopette est poussiéreuse. Cette différence suit la phase 3 définie dans le [rendu de la colonie](../src/river-of-pain/fidelity-visuals.js). Chaque tenue possède désormais huit poses à comparer dans la [bible](bible/BIBLE_FLEUVE_DOULEUR.html).

Utiliser **C** à l’arrêt pour se baisser, puis **Q** ou **D** pour marcher accroupie. La distance parcourue détermine le changement d’appui. Deux poses alternent en position basse et quatre en position debout. Dans les escaliers, le mouvement debout suit toujours le transfert entre étages. Le mode de mouvement réduit garde le déplacement natif.

Les **10 PNG** ajoutés représentent **19 815 585 octets** et portent le [registre](sprite-manifest.json) à **170 sprites**. Si une des phases échoue au décodage, le jeu dessine le mouvement natif pour le cycle concerné. Il ne mélange pas les deux tenues. L’apparence n’ajoute aucun champ de sauvegarde. Les deux appuis bas restent une ébauche de mouvement, avec les transitions et l’alternance anatomique des jambes à affiner. La bretelle change de côté lors du miroir gauche.

## PASS15 du 14 décembre 2026 — la marche des quatre personnages

Dans la [version visuelle](JOUER.html), les quatre personnages jouables disposent chacun de quatre poses de marche mains libres. Les pieds se calent sur la position calculée par le moteur. Au sol, la progression du pas suit la distance parcourue. Dans les escaliers, elle suit celle du transfert. Le mode de mouvement réduit conserve le rendu natif des déplacements.

| Personnage | Où observer le mouvement |
| --- | --- |
| Anne | Déplacements au sol et dans les escaliers. À l’arrêt, la touche C affiche aussi sa nouvelle posture basse. |
| Newt | Déplacements au sol et dans les escaliers avec la tenue de début de colonie. Les déplacements après la chute gardent le dessin natif. |
| Brackett et Paris | Passage d’un étage à l’autre dans les escaliers. La marche ordinaire conserve le rendu natif. |

Le [registre](sprite-manifest.json) contient **160 sprites**, dont **17 nouveaux PNG transparents** totalisant **31 148 090 octets**. Une image qui manque ou échoue au décodage suffit à désactiver le cycle concerné. Les échelles, les cordes, les cabines et les compagnons de trajet gardent leur comportement. Les mouvements rapides reprennent les mêmes poses à cadence accélérée. La course dédiée, la marche accroupie et les transitions restent à produire.

La commande de parcours ci-dessous enregistre également le premier dessin observé de chaque phase de marche. Chaque entrée du rapport indique la salle, le chapitre, le pas de simulation et l’empreinte de la capture du canevas.

## PASS14 du 13 décembre 2026 — Visages du récit

Dans le [menu du jeu](JOUER.html), ouvrir **Visages du récit**. Choisir un nom dans la liste ou faire défiler les portraits avec les flèches gauche et droite. Échap ferme la galerie. L’illustration se charge à la première consultation de la planche. Si ce chargement échoue, le nom et le rôle restent lisibles.

Les sept planches présentent **14 portraits originaux**. Les vêtements reprennent les [études de la bible](bible/README.md). Les visages sont des interprétations. Les fiches du menu restent indépendantes des personnages contrôlables et des sauvegardes.

### Dégagement de cinq espaces

La version visuelle ajuste désormais **50 accessoires dans 32 salles**. Au laboratoire, le meuble sur roulettes reste au sol à côté de la paillasse. Le chemin de câbles passe au-dessus du cadran. La buanderie sépare le manteau, le coffret et la machine. Dans l’office, le paquet de provisions dégage le placard. Dans l’atelier, la chaîne se situe au bord du portique. Les inscriptions des deux boîtiers marqués « FIRE » et « FOOD » suivent leur support.

Le test des 378 accessoires décoratifs mesure chaque paire de rectangles dans une projection de 760 unités de haut. Il relève **0 paire avec un recouvrement supérieur à 35 % du plus petit rectangle**, contre 5 à la révision précédente et 53 aux positions natives. Des recouvrements plus petits restent possibles. Le contrôle porte uniquement sur les accessoires admissibles et ne couvre pas toutes les configurations de caméra ni les personnages mobiles. Les emplacements physiques, accès et interactions restent inchangés.

La commande de parcours ci-dessous vérifie aussi la sélection des 14 portraits avant la première mission.

## PASS13 du 13 décembre 2026 — dégagement des décors

Dans la salle de contrôle, les écrans, le tableau d’affichage et l’horloge disposent désormais de supports distincts. La [version visuelle](JOUER.html) ajuste le dessin de **45 accessoires dans 30 salles**. Seuls des éléments décoratifs se déplacent. Les légendes, voyants, portes, obstacles, interactions et coordonnées de sauvegarde conservent leur place. Si un PNG manque, le moteur utilise la position d’origine.

Le test des sprites mesure le recouvrement des rectangles visibles des 378 accessoires décoratifs admissibles, dans la projection de référence de 760 unités de haut. Il compte les paires dont plus de 35 % du petit rectangle est couvert par le grand. Le total passe de 53 à 5. Les cas restants concernent le laboratoire, le tableau électrique, la buanderie, l’office et l’atelier. Les surfaces transparentes peuvent laisser voir le décor à travers ces rectangles.

### Rejouer le parcours de contrôle

Depuis la racine du dépôt avec Playwright et Chromium installés, exécuter

```sh
python scripts/verify-river-of-pain-sprites-browser.py --campaign-only --root . --output /tmp/fleuve-campagne
```

L’option `--executable` accepte le chemin d’un Chromium local. Le pilote de [parcours](../tests/traversal.cjs) commande la simulation du navigateur en mode hybride et difficulté histoire. Il déclenche les déplacements et les interactions sans importer de sauvegarde. La fenêtre du briefing suspend la boucle de saisie pendant que le pilote avance le jeu par pas de 50 millisecondes. Le rapport conserve les passages, les chapitres, les appels de rendu aux premières arrivées et la relecture de la sauvegarde finale.

Les six parcours du modèle couvrent les deux modes et les trois difficultés. Chacun atteint les 47 salles et les 16 chapitres. Le test navigateur contrôle une combinaison et échantillonne le dessin. Un parcours intégral aux commandes et la fidélité artistique restent à vérifier séparément.

## PASS12 du 13 décembre 2026 — les 47 salles de la colonie

Les 47 salles du [jeu visuel](JOUER.html) ont leur propre fond peint. Les 31 ajouts comprennent 29 peintures originales, l’infirmerie et la serre. L’[étude du seuil](bible/production/derelict-threshold-study-v1.png) distingue l’accès à l’épave de la [vue extérieure du vaisseau](bible/production/derelict-study-v1.png).

Les [143 sprites](GALLERY.html) incluent 27 nouveaux PNG transparents, soit 53 084 715 octets. Ces derniers habillent 79 emplacements décoratifs. Les 19 exemplaires des mêmes familles qui servent d’obstacles gardent leur dessin natif. Sur la route, le tracteur pilotable conserve ses commandes et son propre rendu. La navette posée dans le hangar et sa cabine ont chacune une illustration.

Les numéros de porte suivent les identifiants des logements. Les mâts radio et les piquets de prospection conservent leurs voyants et leur halo lié à l’alimentation. Les tests comparent le dessin de ces signaux aux appels du moteur d’origine dans les cinq phases.

La [bible](bible/README.md) détaille les limites des images et distingue les fiches documentaires du contenu jouable. Les adaptations restent à confronter aux sources avant toute validation de fidélité 1:1.

## PASS11 du 12 décembre 2026 — décors en couches

Les [seize fonds peints](bible/BIBLE_FLEUVE_DOULEUR.html) suivent la caméra derrière les acteurs, les équipements et les seuils. Les supports des baies défilent à la vitesse du premier plan. L’éclairage dépend du circuit de chaque salle. La zone de marche et les collisions gardent les coordonnées d’origine.

Le jeu charge la copie de chaque tableau à l’entrée dans le lieu. Il conserve les trois dernières images en mémoire. Le dessin du moteur reste visible en cas d’absence, de chargement incomplet ou de dimensions incorrectes. Les copies dans `planes/` sont vérifiées par rapport aux études et à l’index de diffusion. Les dossiers documentaires restent exclus du jeu distribué.

La galerie conserve les 116 sprites transparents. Le filtre **Fond peint en jeu** de la bible donne accès aux 16 autres images de la présentation. Le contrôle dans Chromium utilise seize départs importés. La vérification de l’intégralité du parcours et la fidélité au roman restent ouvertes.

## PASS10 du 12 décembre 2026 — réseaux, service et habitat

Le jeu utilise [116 sprites](GALLERY.html). Huit nouveaux PNG transparents, soit **11 910 518 octets**, reprennent les dessins Canvas de la colonie. Le moteur les affiche à 33 emplacements décoratifs dans 26 salles. Les [16 illustrations de la bible](bible/README.md) sont comptées séparément.

| Objet | Sprite | Emplacements |
| --- | --- | ---: |
| Barrière de balisage | [`prop-barrier`](assets/prop-barrier.png) | 5 |
| Panneau boulonné | [`prop-bolt-panel`](assets/prop-bolt-panel.png) | 5 |
| Coude de tuyauterie | [`prop-pipe-elbow`](assets/prop-pipe-elbow.png) | 9 |
| Raccord de ventilation | [`prop-duct-junction`](assets/prop-duct-junction.png) | 4 |
| Hotte | [`prop-kitchen-hood`](assets/prop-kitchen-hood.png) | 2 |
| Palan à chaîne | [`prop-chain-hoist`](assets/prop-chain-hoist.png) | 4 |
| Fenêtre à trois vitres | [`prop-window`](assets/prop-window.png) | 3 |
| Cabine de douche | [`prop-shower`](assets/prop-shower.png) | 1 |

Le [journal de génération](GENERATION_LOG.json) conserve les empreintes des dessins de référence, des fichiers originaux et de leurs sources. Les ancrages sont mesurés au seuil alpha 128. Le rendu conserve les proportions de chaque PNG dans l’enveloppe du dessin natif. Certains détails diffèrent, notamment le nombre de maillons du palan et la hauteur de la hotte.

Dans la salle électrique, une ouverture ajustée au cadran laisse voir les aiguilles devant les câbles. Le rendu conserve les deux positions, l’ordre des couches et les objets qui passent devant le cadran. En l’absence du PNG du cadran, le chemin de câbles retrouve son rendu normal. Les objets physiques, les collisions et les sauvegardes restent inchangés.

## PASS9 du 12 décembre 2026 — objets du quotidien et réseaux techniques

La présentation utilise **108 sprites**. Les huit illustrations de la bible sont comptées à part. Les quatre nouveaux PNG totalisent 4 407 733 octets. Ils reprennent les proportions, la palette et les points d’ancrage des dessins Canvas existants. La matière des objets reste interprétée.

| Objet | Référence | Placements décoratifs |
| --- | --- | ---: |
| Cadran | `prop-gauge` | 6 |
| Tasse | `prop-mug` | 6 |
| Grille d’aération | `prop-vent-cover` | 13 |
| Chemin de câbles | `prop-cable-tray` | 14 |

Le moteur conserve le tri en profondeur et les superpositions du décor. Dans la salle de distribution électrique, le chemin de câbles masque ainsi une partie du cadran. Les 40 emplacements physiques restent sous le contrôle du moteur d’origine. Les 104 images précédentes et leurs métadonnées sont conservées.

Les [résultats du lot](GENERATION_LOG.json) distinguent les 39 tests de source et les 432 contrôles Chromium. Les 39 placements sont contrôlés par des cas de rendu ciblés, indépendamment du parcours joué. Les captures sur ordinateur et mobile couvrent chaque nouvelle silhouette. La fidélité absolue au roman et le parcours intégral restent à vérifier.

## PASS8 du 10 décembre 2026 — antenne, conduite et câble

**104 PNG runtime et huit illustrations de bible.** Ce lot ajoute trois originaux bruts, soit **733 843 octets**, avec une référence Canvas native propre à chaque silhouette. Les 101 images antérieures et leurs lignes complètes de manifeste sont conservées. Les 222 fichiers source récupérés et les neuf archives ont été revérifiés physiquement.

Les quatre antennes, huit conduites décoratives et neuf câbles représentent **21 consommateurs nouveaux**. L’unique conduite physique reste native. Les corps gardent leur ratio, leur enveloppe et leur ancre basse ; le témoin et le halo de l’antenne suivent encore la phase native. Les textures et détails sont des adaptations du projet, **exact: false** ; ils ne constituent pas une certification romanesque 1:1.

La bible conserve **279 fiches**, dont **171 sans image dédiée** et **170 sans aucune image**. Les trois sujets avancent ; les huit illustrations existantes ne sont pas recomptées comme nouvelles. Les [prompts, empreintes et reçus](GENERATION_LOG.json) distinguent cette passe de l’historique.

Vérifications réellement exécutées : **39/39 tests Node** et **390/390 contrôles Chromium**, avec les **104 PNG décodés et 47 captures**. Le pilote observe les 21 consommateurs dans leurs salles natives par 19 imports déclarés, trois familles à l’écran sur desktop/mobile, et la conduite physique protégée. Les vrais inputs D/W testent blocage et contournement ; les parcours existants rejouent les objectifs de pression, réserve finie et balise, puis sauvegarde/recharge, passage au runtime archivé et retour au titre hôte. Ces départs préparés ne sont pas une traversée continue de la colonie. Le build public et le cache hors ligne restent des validations distinctes, à exécuter par l’intégrateur.

## Lot 10 — portique, conduite avec vanne et turbine

Trois nouveaux originaux ImageGen, soit **3 088 931 octets**, portent le
registre à **97 PNG runtime**. Chaque référence de géométrie est un rendu
Canvas complet d’un vrai objet du modèle v0.9, avant raccordement du PNG.
La console précédente fournit uniquement les matériaux et la palette. Les
sorties sont conservées byte-identiques, sans retouche, recadrage ou conversion.

Les **douze consommateurs décoratifs** couvrent six portiques, quatre conduites
avec vanne et deux turbines. La turbine dotée d’une emprise physique conserve
son dessin natif intégral. Les vannes d’objectif et leurs tableaux de pression,
les passages et les autres objets interactifs gardent leurs propres dessins,
libellés, signaux et règles. Ces trois corps décoratifs sont statiques dans le
modèle : le rotor de cette turbine n’est pas le ventilateur animé.

Les enveloppes issues des vrais appels Canvas mesurent 233 × 237 pour le
portique, 218 × 131 pour la conduite et 224 × 172 pour la turbine. Les PNG
entiers gardent leur ratio, leur transparence et leur ancre basse ; ils sont
contenus dans ces enveloppes sans étirement. Les proportions générées, détails
et matériaux restent des adaptations du projet, **exact: false** ; aucune
fidélité film/roman 1:1 n’est certifiée. Une image absente ou invalide laisse
le rendu natif complet. La bible suit **178 sujets sans image dédiée** et
**177 fiches sans aucune image**, avec ses huit illustrations inchangées.

L’historique des candidats rejetés a été relu : les écarts de qualité ou
transparence des accessoires médicaux, du casier, de la plante et du panneau
incendie avaient déjà été remplacés par leurs versions admises. Le M41A avait
un premier écart de silhouette, puis une correction refusée par le service.
Aucun de ces refus de service, ni la tentative adulte explicitement bloquée
par modération, n’a été relancé dans ce lot.

La recette passe **38 tests Node** et **310 contrôles Chromium**, avec
les **97 PNG décodés**, **30 captures** et aucune erreur JavaScript, HTTP
ou réseau. Ses limites figurent dans le registre de génération. Les départs
importés sont déclarés ; ils ne constituent pas une traversée continue de la
colonie. Les consommateurs sont relevés dans les véritables frames du jeu,
avec captures desktop et mobile, collision et contournement par les commandes
natives, manipulation du tableau de pression sur E et boutons, puis recharge
de page. Le cache hors ligne et une campagne complète restent hors du parcours.

## Lot 9 — grille, panneau et caisse de fret

Trois nouveaux originaux ImageGen, soit **4 649 920 octets**, portent le
registre à **94 PNG runtime**. Les références principales sont des rendus
Canvas complets des objets v0.9 réellement présents ; le PNG de console
précédent sert uniquement de référence de matériaux et de palette. Les
fichiers livrés restent byte-identiques aux sorties, sans retouche,
recadrage ou conversion.

Le raccord couvre **neuf consommateurs décoratifs** : six grilles dans les
trois conduits, le panneau fermé de la navette et les deux caisses de fret
du magasin. Les **neuf caisses avec emprise physique** gardent leur dessin
natif intégral, dont le libellé SERVICE. La légende W-Y des deux caisses
décoratives est peinte par le texte natif au-dessus de la plaque vierge du
PNG. Les portails, objectifs, conteneurs interactifs, écrans et signaux
restent gérés par leurs consommateurs natifs.

Les enveloppes proviennent des véritables appels Canvas : grille 134 × 65,
panneau 115 × 170 et caisse 106 × 73 unités du modèle. Chaque PNG garde son
ratio complet et son ancre basse ; il est contenu dans l’enveloppe sans
étirement. Les proportions générées diffèrent légèrement du dessin de
référence : ce sont des adaptations du projet, sans fidélité film/roman
1:1 certifiée. Une image absente ou invalide restitue le dessin natif.
La bible suit désormais **181 sujets sans image dédiée** et **180 fiches
sans aucune image** ; les variantes physiques restent un travail distinct.

La recette locale passe **38 tests Node** et **283 contrôles Chromium**,
avec les **94 PNG décodés**, **23 captures** et aucune erreur JavaScript,
HTTP ou réseau. Ses limites sont consignées dans le registre de génération.
Les salles sont des départs déclarés, importés par l’interface ordinaire ;
les conduits utilisent Newt au chapitre d’index 6 et la navette Brackett au
chapitre d’index 13. Le premier décor caisse reste partiellement masqué par
le volet natif : ses appels de rendu sont observés, tandis que le second
est centré pour les captures. Les observations des neuf consommateurs ne
signifient donc pas neuf silhouettes simultanément visibles. Collision,
détour en profondeur, ouverture sur E, transfert de la réserve finie et
recharge de page utilisent les véritables commandes du jeu. Aucun parcours
continu de campagne, cache hors ligne ou nouveau résultat CI n’est revendiqué.

## Lot 8 — console, loisirs et buanderie, 3 décembre 2026

Trois nouveaux originaux ImageGen, soit **5 070 751 octets**, portent le
registre à **91 PNG runtime**. La console technique, la borne de loisirs
et la machine de buanderie reprennent leurs silhouettes et composants des
dessins Canvas v0.9 du projet. Le PNG `prop-vending` fournit uniquement une
référence de matériaux et de palette. Les sorties PNG restent byte-identiques
aux originaux livrés, sans retouche, recadrage ou conversion.

La couverture est précisément de **13 placements décoratifs** : huit consoles
sur dix, deux bornes sur trois et trois machines sur quatre. Les quatre
exemplaires avec emprise physique restent sous rendu natif intégral. Les
postes synthétiques d’objectif et d’interaction restent également natifs :
aucun écran actif, libellé, signal ou retour d’action n’est masqué par un décor.
Ces trois corps décoratifs sont statiques dans le modèle original, y compris
lors des changements de phase, de temps ou de circuit électrique.

Les enveloppes sont mesurées depuis les véritables appels Canvas : console
90 × 78, borne 92 × 176, machine 115 × 104 unités du modèle. Chaque PNG est
contenu dans son enveloppe, garde son ratio complet et son ancre basse ; une
image absente ou invalide restitue le dessin natif. Ces mesures sont des choix
du projet, sans cotation officielle ni fidélité film/roman 1:1 certifiée.

La bible conserve **279 fiches** et passe à **184 sujets sans image dédiée**
et **183 fiches sans aucune image associée**. Les trois familles ont désormais
une image propre ; leurs exemplaires physiques et les animations manquantes
restent des travaux distincts. Aucune nouvelle tentative n’a été faite pour
l’adulte dont la génération avait été refusée.

La recette locale passe **38 tests Node** et **245 contrôles Chromium** en
mode DLC seul, avec les 91 PNG décodés et seize captures. Neuf positions de
départ de salle, importées depuis des sauvegardes validées, permettent
l’observation des treize placements décoratifs dans leurs consommateurs réels.
Trois approches de collision sont également déclarées : D rencontre l’emprise,
puis W (alias Z) / D permet de la contourner en profondeur, sans changer l’obstacle. E
réalise le véritable objectif du tableau de service ; une recharge ordinaire
conserve cette progression. Les captures des trois familles en 1440 × 1000 et
390 × 844 ont été relues. Ces départs importés ne constituent pas une traversée
continue de la colonie ni une validation artistique 1:1. Le cache hors ligne et
une campagne complète restent hors de ce parcours.

## Lot 7 — adulte et corps inertes, 2 décembre 2026

Trois nouveaux raccordements portent le registre à **88 PNG runtime**.
Ce sont **trois copies byte-identiques de fichiers déjà présents**, soit
**5 234 141 octets** : référence utilisateur du Warrior nervuré pour l'adulte
immobile, corps inerte du Warrior du DLC Aliens1986 V116 et corps inerte
du facehugger V124. Aucun nouveau PNG unique n'a été généré dans ce lot.
La tentative ImageGen d'adulte vivant a été refusée au stade de sortie et
n'a produit aucun fichier ; son échec reste consigné séparément.

L'adulte remplace son corps vectoriel lorsqu'il est réellement immobile,
y compris dans une scène mise en pause. Marche, poursuite, préparation
d'attaque, frappe de volet et entrée en conduit gardent leurs présentations
natives et leurs avertissements. Le corps inerte n'est sélectionné que
pour une créature dont les PV sont déjà nuls et l'état déjà `dead` ; il ne
produit ni élimination, ni acide, ni ressource. Une image absente, invalide
ou impossible à dessiner restitue le rendu natif complet.

Le choix des identités et des états vient du modèle Fleuve existant ; les
échelles et ancrages restent des réglages de présentation. Les copies
conservent leurs pixels et leur transparence d'origine. Ces poses fixes
ne constituent ni une animation complète de décès, ni une locomotion,
ni une certification de fidélité film/roman 1:1.

La bible reste à **279 fiches**. L'adulte n'est plus un sujet dépourvu de
PNG : **187 sujets sans image dédiée** et **186 fiches sans aucune image**
restent suivis. Les deux états de corps inerte complètent des consommateurs
réels ; les mouvements et gestes absents restent explicitement ouverts.

La recette locale passe **38 tests Node** et **216 contrôles Chromium en
mode DLC seul**, avec les 88 PNG décodés et dix captures. Deux rencontres
vivantes sont préparées par des sauvegardes validées et importées par
l'interface ordinaire. Les tirs réels sur F produisent trois impacts pour
l'adulte et un pour le facehugger, une élimination et une flaque d'acide
native chacun ; aucun résultat n'est injecté. Export et import conservent
le corps, l'acide, les munitions et les compteurs. Le validateur historique
vide uniquement le cache de navigation `enemy.path`, normalisation
explicitement contrôlée. Les captures des deux corps inertes ont été relues
à l'échelle du jeu. Ce parcours borné ne remplace pas une campagne complète.

## Lot 6 — Marines debout au M41A et Newt accroupie, 2 décembre 2026

Trois nouveaux PNG, soit **5 230 262 octets**, portent le registre à **85
images**. Brackett et Paris possèdent désormais chacun leur propre pose
debout au M41A : elle est utilisée par le joueur et les présences de scène
quand ils sont immobiles avec cette arme. Les mêmes visages, costumes et
équipements sont repris des PNG admis ; le dessin M41A natif V117 fournit
la référence supplémentaire de l'arme. Tir, visée, mouvement, blessure,
rechargement et M240 gardent leur présentation native.

Newt dispose d'une pose accroupie sans arme, appelée par la touche **C**.
Elle conserve la tenue de début de colonie et ses deux bretelles. La phase
3, après la chute, reprend le dessin natif correspondant à son costume
tardif ; la nouvelle pose n'est pas appliquée à cette variante. Aucune
dotation, collision, règle de mission ou sauvegarde n'est modifiée.

Les trois PNG sont conservés entiers, sans retouche de pixels. Le registre
de génération garde leurs prompts, références et mesures alpha. Les
ancrages suivent les appuis et les hauteurs natives ; le sens opposé utilise
le miroir du lecteur existant. Ce lot livre des poses fixes et ne certifie
ni l'anatomie de chaque animation, ni une reproduction film/roman 1:1.

La recette locale passe **36 tests Node** et **204 contrôles Chromium en
mode DLC seul**, avec les 85 PNG décodés avant/après export et rechargement
réels. Brackett est observé depuis une nouvelle partie ; Paris et Newt
depuis deux fixtures validées importées par l'interface ordinaire, sans
revendiquer les chapitres précédents comme joués. Les captures des deux
Marines debout et de Newt accroupie ont été relues à l'échelle du jeu.
La bible reste à 279 fiches et 188 sujets sans image dédiée : ces états
complètent des identités déjà illustrées.

## Lot 5 — poses accroupies de Brackett et Paris, 2 décembre 2026

Le registre contient désormais **82 PNG**, dont quatre nouveaux originaux
totalisant **5 127 225 octets**. Brackett et Paris possèdent chacun une pose
accroupie avec M41A et une pose accroupie mains vides. Les images reprennent
leurs identités et costumes des PNG debout du projet ; le M41A utilise le
dessin natif V117 comme référence supplémentaire. Les octets antérieurs sont
conservés, et aucun nouveau fichier n'est issu d'une retouche de pixels.

La touche **C** appelle réellement la pose M41A du personnage vivant quand
il est immobile, accroupi et porte cette arme. Marche, visée, tir,
rechargement, blessure, passage et M240 gardent leur rendu natif. Une image
absente ou en erreur restitue le corps natif complet. Les deux poses mains
vides ne sont sélectionnées que si le consommateur fournit explicitement
`stowed` ; aucun nouveau bouton de rangement d'arme n'est ajouté au jeu.

Les ancrages suivent les deux semelles, les silhouettes au seuil alpha ≥ 16
et la hauteur du corps accroupi du renderer (`h × .79 × .67 + 36`). Ces
mesures sont des unités du projet. Les quatre PNG restent des poses fixes,
sans cycle de marche, animation de tir ou fidélité romanesque 1:1 certifiée.
Le registre de génération conserve les références, prompts et limites de
revue ; de faibles pixels alpha et de fins liserés périphériques restent
présents dans les originaux natifs.

La bible reste à **279 fiches** et **188 sujets sans image dédiée** : ces
quatre états améliorent deux identités déjà illustrées, sans supprimer
artificiellement d'autres manquants. Les illustrations de production restent
au nombre de huit et conservent leur usage documentaire.

La vérification locale de ce lot passe **34 tests Node** et **194 contrôles
Chromium en mode DLC seul**. La recette ouvre le jeu, emploie la touche C
sur Brackett, vérifie le retour debout, marche, exporte et recharge réellement
la sauvegarde, puis décode et dessine les 82 PNG. Paris est contrôlée par
la même touche après import ordinaire d'une fixture validée du chapitre 9 ;
les huit chapitres précédents ne sont pas présentés comme joués. Les deux
captures accroupies ont été relues à l'échelle du jeu. Ce résultat local
ne constitue ni une recette du titre hôte, ni une campagne complète, ni une
validation humaine ou artistique 1:1.

## Lot 4 — huit illustrations documentées dans la bible

Le 26 novembre 2026, huit études visuelles complètent la
[bible de production](bible/README.md) : Jonesy, le Medlab, le Daihotai,
l’épave extraterrestre, le sol rocheux, la surface de LV-426, la serre et la
tour de communications Uplink. Ces huit PNG représentent **19 582 657 octets**.
Ils sont conservés entiers dans `bible/production/`, avec leurs prompts,
références, dimensions, empreintes et limites dans
[PRODUCTION_ASSETS.json](bible/PRODUCTION_ASSETS.json).

La tour Uplink possède une nouvelle fiche documentaire distincte. Son image
illustre cette fiche et fournit un contexte visuel au lieu « antenne » ; elle
ne valide pas le plan ou l’implantation de ce lieu. Les fiches distinguent
les illustrations du sujet, les références de contexte et les PNG du jeu.

La bible comprend **279 fiches** : 83 reliées à un PNG runtime, huit autres
dont le sujet est illustré en production et une fiche avec seulement une
image de contexte. **188 fiches restent sans image de leur sujet**, dont
**187 sans aucune image**. Le filtre « Sans image du sujet » conserve les
fiches qui ne disposent que d’un contexte.

Les **78 PNG runtime** et leurs raccordements restent ceux du lot 3. Les
nouvelles images sont des études de production : elles ne créent ni acteur
animé, ni véhicule pilotable, ni intérieur traversable. Les fichiers de la
bible sont admis précisément comme sources et exclus de la distribution publique.

La version retenue de Jonesy est sur fond gris opaque, après deux essais de
détourage écartés. Les découpes du Daihotai, de l’épave et de la tour conservent
un faible bruit alpha périphérique, documenté avant toute éventuelle intégration.
Le terrain ne constitue pas une texture sans couture certifiée et le panorama
de LV-426 ne définit pas une carte officielle.

Le service de génération a refusé le lot d’essais M41A/M240 et l’essai de
Xénomorphe adulte ; aucun PNG exploitable de ces essais n’est déclaré livré.
Les fiches correspondantes conservent les manquants et la trace des tentatives.
Le [rapport de qualification](../../../docs/development/RIVER_OF_PAIN_SPRITE_QA.md)
précise les vérifications réalisées pour ce lot.

## Lot 3 — huit meubles et bible de production

Le 26 novembre 2026, huit PNG individuels complètent les familles `rack`,
`shelf`, `medicine`, `cupboard`, `fridge`, `table`, `stove` et `linen`.
Les nouveaux fichiers totalisent **18 171 047 octets**. Le corpus actif contient
**78 PNG**, soit **137 932 789 octets**, sans modification des pixels des lots antérieurs.

Ces huit familles concernent 35 placements existants : 26 décors sont admissibles
à la présentation PNG et neuf obstacles gardent leur dessin natif. Avec le lot 2,
les 36 familles de décor supplémentaires couvrent **148 décors admissibles** et
**17 instances physiques conservées**. L’enveloppe des étagères descend à +1
unité : leur hauteur logique est 171, mesurée dans le renderer d’origine.

Les ancrages du lot 3 utilisent les bornes alpha ≥ 16. Le PNG entier est dessiné
sans découpe ni retouche de pixels. Aucun des huit nouveaux fichiers ne touche
un bord à ce seuil ; de faibles pixels alpha 1–15 peuvent subsister autour du
détourage. Les meubles reprennent les types du projet : leur modèle individuel
n’est pas authentifié comme accessoire précis du film.

### Bible détaillée

La [bible de production](bible/README.md) regroupe personnages, lieux,
armes et équipements, props, véhicules, vaisseaux, terrains et mondes.
Elle conserve les identifiants, les placements, les connexions et les sources,
et distingue production d’une image, intégration au jeu et validation de fidélité.
Elle inclut des fiches manquantes attestées dans les extraits du roman.

### Chargement et validation

Le chargement est limité à quatre PNG simultanés. Les navigateurs disposant de
`createImageBitmap` préparent des textures de rendu dont le plus grand côté est
limité à 1 024 pixels, tout en conservant les PNG sources, leurs dimensions et
les coordonnées des ancrages. Le navigateur conserve le chemin de chargement
classique si cette API n’est pas disponible.

La recette locale finale valide **31/31 tests de sprites**, **183/183 contrôles
HTTP du DLC** et **175/175 contrôles file://** sous Chromium 143.0.7499.4.
Les **78 PNG** chargent avant et après la reprise réelle de sauvegarde.
La construction canonique du HTML et de la galerie est identique à la version
publiée. Les 222 fichiers historiques v0.9 restent identiques à leurs empreintes.

La bible comprend **278 fiches** et les dimensions vérifiées des **78 PNG** ;
ses neuf contrôles HTML et ses vues desktop/mobile ont été validés. Les tests
de production et du parcours complet depuis le titre hôte sont suivis dans
le workflow associé à la PR. La bible et la galerie ne prouvent ni la jouabilité
des fiches absentes, ni une fidélité 1:1 complète.

## Jouer et examiner les images

- Ouvrir le DLC depuis le menu de Tantalus Frontier : le wrapper lance cette présentation.
- Dans un dossier extrait, ouvrir `JOUER.html` en conservant `assets/` à côté.
- Ouvrir `GALLERY.html` pour comparer chaque sprite sur fond sombre, clair ou damier,
  filtrer par catégorie et télécharger les PNG séparément.
- Le lien « Version d’origine » du wrapper conserve l’accès au jeu 0.9 historique.

Les nouvelles images n’ajoutent ni objet dans une sauvegarde ni arme dans la dotation.
Les sauvegardes utilisent toujours le préfixe historique du DLC.

## Couverture réelle

Le fichier `sprite-manifest.json` est la liste exacte des images admises, de leurs
identités, poses, accessoires, ancrages et empreintes. Une image représente un
seul personnage, objet ou élément de décor, sans planche de sprites découpée.

### Lot 1 intégré — PR 62

Le premier lot a retenu **42 PNG individuels** : 26 identités humaines, un
facehugger, quatre images de décor et onze objets ou équipements. Sa recette
Chromium a été réalisée et validée dans le cadre de la PR 62.

Les personnages nommés disposent d’une pose fixe ; les Marines ont une pose
avec arme rangée. Les résidents originaux portent leur accessoire métier dans le PNG.
Le moteur n’ajoute pas un second outil vectoriel lorsque cette image est utilisée.
Le facehugger, les œufs, les mallettes, la vitre et les bocaux ont des correspondances
sélectives. Les objets illustrent les poches, les réserves et les commandes existantes.

### Lot 2 admis — 28 types de décor supplémentaires

Le deuxième lot ajoute **28 PNG admis**, un par type, pour le mobilier médical,
l’atelier, la manutention, les appareils de contrôle et l’habitat. Le manifeste
validé par le builder contenait alors **70 PNG individuels**, avec les
42 images du premier lot. Le dossier conserve le nom `visual-v1` pour
accueillir les deux lots.

Les 28 types représentent **130 instances existantes dans le plan du DLC** :
122 sont des décors sans collision ni empreinte physique, admissibles au nouvel
habillage ; huit restent dessinées par le moteur natif, avec leurs obstacles et
leurs emprises. Ces huit exemplaires appartiennent aux types `lab-bench`,
`pump-motor`, `bench` et `vending`. Le décompte détaillé se trouve dans
[l’inventaire](../../../docs/development/RIVER_OF_PAIN_SPRITE_INVENTORY.md).

L’adaptateur retrouve chaque décor par son identifiant et son type dans sa
salle. Les appareils synthétisés pour les objectifs et les conteneurs
interactifs suivent leurs propres chemins de rendu. Pour les décors admis,
le PNG entier est redimensionné uniformément dans l’enveloppe visible du
modèle natif : proportions conservées, largeur plafonnée, ancre basse et
hauteur d’accrochage respectées. Le contrôle de l’image complète porte aussi
sur les pieds, roues, antennes et flexibles. Les textes `UNITÉ OBSTÉTRICALE`, `FIRE`, `STOCK` et `!`
sont conservés par le moteur et réservés hors des inscriptions du PNG, afin
de garder une seule légende au bon emplacement.

Les mouvements, tirs, blessures, accroupissements et autres poses absentes conservent
le dessin natif. Le Warrior adulte et les sprites d’armes ne sont pas remplacés par
des images non validées. Les collisions, alertes, passages et états de mission restent
ceux du modèle récupéré.

## Références et limites de fidélité

La fidélité 1:1 est un objectif de travail, pas une propriété certifiée de ce lot.
Les notes de chaque entrée distinguent référence filmique, accessoire original,
réplique commerciale, description du roman et création propre au DLC. Les visages
non documentés demeurent des interprétations. Le miroir gauche retourne l’image ;
il ne valide pas la position des détails asymétriques d’un costume.

Pour le lot 2, l’extrait autorisé de *River of Pain* documente la grande unité
natale sous un capot principalement transparent et les moniteurs blancs aux
témoins verts et bleus. Ces repères concernent `natal-unit` et `white-monitor` ;
leur châssis détaillé, le contrôleur, le pied et le tracé ECG restent adaptés.
L’apparence des 26 autres types reprend le modèle et la palette du DLC. Aucun
accessoire précis du film n’est certifié pour ces objets. L’optique de
`microscope` précise notamment un rôle que le dessin natif représentait par
un pupitre générique.

Le détecteur utilise une réplique Master Replicas pour la forme complète et une
photo d’écran original comme référence complémentaire. Les photos de recherche ne
sont pas redistribuées. Le journal `GENERATION_LOG.json` conserve les prompts et les
résultats retenus ; le [registre des références](../../../docs/development/RIVER_OF_PAIN_SPRITE_REFERENCES.md)
détaille les sources et les limites de chaque comparaison.

## Construction reproductible

Depuis la racine du dépôt :

```sh
node scripts/build-river-of-pain-visuals.mjs
node scripts/build-river-of-pain-sprite-gallery.mjs
node --test scripts/verify-river-of-pain-sprites.mjs
```

Le build hôte appelle les deux générateurs. Ils lisent le standalone original sans
le réécrire. Les 222 fichiers récupérés et les neuf archives historiques gardent
leurs empreintes. Les métadonnées, prompts, scripts de production et rapports ne
sont pas servis dans la distribution publique ; seuls les fichiers runtime
explicitement admis y sont copiés.

Les images sont les PNG complets produits par le générateur, sans recadrage ni
retouche par un script. Leur canal alpha est contrôlé : des couleurs RGB peuvent
subsister sous un alpha nul et apparaître dans certains aperçus bruts, sans être
visibles dans une composition normale.

Les versions retenues de `natal-unit` et `glass-cabinet` corrigent leurs vitrages
avec une transparence réelle dans le canal alpha. Les PNG admis restent les
fichiers complets produits par le générateur, sans modification de leurs pixels
par les scripts de contrôle ou d’intégration.

La construction historique du lot 2 a validé le manifeste de 70 images et reconstruit le standalone
dérivé. La recette du lot 2 porte sur les proportions, les légendes et la
composition dans les scènes réelles ; le bilan historique du lot 1 reste
identifié séparément.


## Passe7 — quatre objets de niveau, 3 décembre2026

Le catalogue passe à101 PNG runtime, en conservant les97 antérieurs. Les nouveaux originaux sont `prop-bed`, `prop-tank`, `prop-beacon` et `prop-fuel`. Ils habillent24 placements décoratifs existants ; les huit variantes physiques, les objectifs, leurs collisions, les commandes E et les sauvegardes restent natifs. La couverture de lit, l’écran de cuve, le feu/halo de balise et le texte FUEL sont redessinés par le moteur au-dessus des corps PNG. Les images sont entières, sans retouche, étirage ni certification1:1. La cuve comporte une bande de renfort supplémentaire ; sa silhouette plus étroite est contenue par mise à l’échelle uniforme dans l’enveloppe native.
