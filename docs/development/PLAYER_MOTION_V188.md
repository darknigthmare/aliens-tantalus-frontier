# Mouvement du corps du joueur — V188

Demande du propriétaire : améliorer le mouvement de chaque partie du corps du joueur pour qu'il soit plus réaliste, « moins comique et pantin ».

Ce document décrit l'état relevé avant modification, ce qui a été changé, les mesures avant/après et ce qui reste raide. Il reste un fichier source (admission exacte dans `scripts/verify-public-release-v86.mjs`, exclu du build public).

- Module ajouté : [`src/player-motion-v188.js`](../../src/player-motion-v188.js).
- Raccordements : [`player-locomotion-rig-v129.js`](../../src/player-locomotion-rig-v129.js), [`player-modular-rig-v126.js`](../../src/player-modular-rig-v126.js), [`player-appearance-runtime-v126.js`](../../src/player-appearance-runtime-v126.js) (missions), [`player-appearance-hub-v126.js`](../../src/player-appearance-hub-v126.js) (hub).
- Contrôles : `node --test scripts/verify-player-motion-v188.mjs` (14 tests, inclus dans `test:priorities:v188`, donc dans `npm run test:all`) ; capture navigateur `scripts/qa-player-motion-v188.mjs`.

## 1. Chaîne de pose relevée avant de modifier

`src/app.js` → `GameEngine` de `game-production-runtime.js` → mixin `withPlayerAppearanceV126` (au-dessus de `withPlayerWeaponRigV125`).

1. Après la physique, `advancePlayerWeaponActorV125` observe une fois par pas : distance parcourue (V125), transit (V128), marche (`advancePlayerLocomotionStateV129`).
2. `resolvePlayerBodyRigV125` choisit une image du torse (atlas locomotion ou combat), sa matrice, les épaules.
3. `resolvePlayerLocomotionRigV129` pose les pieds dans le monde (contacts fixes pendant l'appui), résout les jambes par cinématique inverse, déplace d'un bloc le haut du corps avec le bassin (`weightTransferV160`). **Ce cadre décoré sert aussi à l'arme** : poignée, bouche du canon et origine du tir acceptée en dépendent.
4. `getHeldWeaponPoseV125` place l'arme ; `drawPlayerModularRigV126` compose dos, bras, jambes, tête, torse, casque, arme, mains.
5. Le hub suit le même chemin par `player-appearance-hub-v126.js` (mains vides). Échelles, conduits, blessé au sol : `player-transit-rig-v128.js`. Mêlée, outils, coup reçu : `player-action-rig-v127.js`.

## 2. Ce qui faisait « pantin » (relevé sur planches et mesures)

Fixtures : lanceur de développement (`/devtools/`, stockage isolé), entrées « Stand de tir » et « Armurerie » ; Chromium ; pas à pas à 1/60 s. Vitesses réelles : 245 px/s en mission (4,8 m/s à 51 px/m : une course), 270 px/s (marche) et 370 px/s (course) dans le hub.

| Partie | Constat avant (V129) | Mesure |
| --- | --- | --- |
| Pieds | Botte toujours à plat, y compris la jambe arrière au décollage : effet de palette | roulis de cheville 0 rad en appui, −0,15 rad au plus en l'air |
| Tibias, cuisses | Déjà résolus par cinématique inverse sur contacts fixes ; genou correct | glissement des appuis < 0,01 px |
| Bassin | Déjà mobile : descend quand les pieds s'écartent | 5,1 px d'amplitude verticale en course |
| Colonne, torse | Bloc rigide translaté avec le bassin ; aucune inclinaison à l'accélération, au freinage, à la réception | rotation ajoutée : 0 |
| Épaules | Aucune contre-rotation ; au demi-tour, miroir complet en une image | — |
| Tête, cou | Verrouillés sur le torse | — |
| Sac, équipement | Collés au torse, aucun retard | — |
| Bras, mains (hub, mains vides) | Balancier sinusoïdal de ±2 px, coude figé, quelle que soit la vitesse | ±2 px |
| Mains sur l'arme | Tenues par cinématique inverse : correct | erreur main-cible 0 px |
| Repos | 4 images quasi identiques à 2 Hz, respiration : échelle uniforme de 0,25 % | épaule : 0,3 px |
| Accroupi, saut | Changement d'image du torse en une image | saut d'épaule de 25 px (accroupi), 20 px (appel et réception) |
| Tir, coup reçu, mêlée | Changement d'image du torse en une image | saut d'épaule de 6 px |

## 3. Principe retenu : mouvement secondaire, cadre de l'arme intact

La consigne interdit de changer le temps de réponse, les boîtes de collision, la ligne des pieds, les proportions (44 × 92 px) et la position de la bouche du canon sans preuve. Le choix fait ici est de **ne pas les toucher du tout** :

- le cadre V125/V129 (matrice, épaules, transfert de poids, poignée neutre, poche, donc poignée, bouche et origine du tir) est calculé exactement comme avant ;
- le module V188 ajoute une **présentation** : le torse, la tête, le sac et les épaules *dessinés* peuvent s'incliner, se vriller et respirer autour de la ceinture ; les bottes roulent autour d'un point de contact qui ne bouge pas ;
- l'arme reste où elle est ; les bras la rejoignent depuis les épaules dessinées. Si un bras n'atteignait plus sa cible, le déplacement est réduit (recherche par dichotomie) jusqu'à ce que les deux mains tiennent ; si le cadre d'origine n'atteignait déjà pas, rien n'est ajouté ;
- sans état observé (tests du contrat V129, aperçus, **mouvement réduit**), le corps dessiné est l'objet d'origine, sans copie.

L'état (`actor.playerMotionStateV188`) est observé une fois par pas de simulation, au même endroit que la marche : une pause, un redessin ou un instantané ne font rien avancer. Changement de salle, reprise, téléportation (> 160 px), échelle, conduit, véhicule, joueur à terre : retour au neutre. L'état ne contient que des nombres finis, des booléens et `null` (pas de `-Infinity`) : un opérateur copié reste encodable par le checkpoint de playtest Forge et par JSON (`verify-forge-playtest-checkpoint-v157` ; test dédié dans la suite V188).

## 4. Ce qui change, partie par partie

Toutes les amplitudes sont des réglages du projet **[PROPOSÉ]**, choisis dans les ordres de grandeur des références (§ 7) ; aucune n'est une mesure de film ou de capture de mouvement.

| Partie | Changement | Valeurs [PROPOSÉ] | Mesure après |
| --- | --- | --- | --- |
| Pieds | Attaque du talon (pointe relevée, pivot au talon) puis mise à plat ; lever du talon en fin d'appui (pivot à la pointe) jusqu'au décollage, relâché en début de balancement. Vitesse angulaire bornée | pointe relevée 0,26 rad (marche) / 0,16 (course) ; talon levé 0,36 / 0,52 rad ; 12 rad/s au plus | roulis −0,26…+0,52 rad ; pas ≤ 0,2 rad/image ; pivot fixe à 1e-8 px près |
| Tibias, cuisses | Inchangés dans leur méthode ; le genou plie davantage en fin d'appui parce que la cheville monte | — | flexion ≤ 81° (borne testée : 150°) |
| Jambes en l'air (saut avec élan) | Au lieu de replier les deux tibias sous le torse de saut, les jambes se séparent : genou avant monté, jambe arrière longue derrière la hanche, pointe tendue ; en descente, les deux pieds vont chercher le pont. Introduit sur 0,18 s après l'appel (temps de simulation) : l'image d'appel est celle du V129. Saut sur place : repli V129 inchangé ; saut en reculant : 30 % | avant 30 px canoniques / garde 26 ; arrière 58 / 24, pointe 0,45 rad (montée) ; 20 / 8 et 24 / 10 (descente) | cuisse arrière −26° (derrière la hanche) au lieu de +25° (devant), genou arrière 95° au lieu de 150° ; genou avant ≤ 145° ; bottes ≥ 1 px au-dessus du bas de la boîte de collision ; ≤ 3,6 px/image par articulation par rapport à la hanche ; poche de service sur la cuisse V129 |
| Bassin | Inchangé (hauteur et transfert appartiennent au cadre de l'arme) | — | identique octet pour octet |
| Colonne, torse | Inclinaison autour de la ceinture : vers l'avant à l'accélération, vers l'arrière au freinage, compression à la réception, impulsion en s'accroupissant et en se relevant. Ressort amorti critique, temps de simulation | 15 rad/s ; ≤ 0,13 rad ; 0,12 rad pour 1500 px/s² | 0,077 rad au plus sur le parcours de test (≈ 4,4°) ; ≤ 0,026 rad/image |
| Épaules | Contre-rotation opposée aux jambes résolues (cisaillement avant/arrière des deux épaules) ; ×0,45 avec une arme tenue ; au demi-tour, la ligne d'épaules se resserre puis se rouvre | 3,2 px source ; resserrement 42 % sur 0,16 s | décalage d'épaule dessinée ≤ 3,3 px ; ≤ 0,81 px/image hors changement d'image |
| Tête, cou | Contre-rotation de 75 % de l'inclinaison du torse : la tête reste presque droite | 0,75 | — |
| Sac | Suit la colonne en retard, avec un dépassement (ressort sous-amorti) | 10 rad/s, amortissement 0,5, ≤ 0,09 rad | ≤ 0,006 rad/image |
| Bras, mains vides (hub) | Opposés aux jambes résolues, amplitude selon la vitesse, avant-bras qui se replie à l'avant | 9 px canoniques (marche) à 14 (course) | ±4,4 px (marche lente) à ±5,9 px (course), contre ±2 px |
| Mains sur l'arme | Cibles inchangées ; bras résolus depuis les épaules dessinées | — | 73 602 poses (174 armes portables × 3 visées × parcours) : erreur ≤ 2e-6 px ; déplacement réduit dans 193 cas |
| Repos | Respiration : étirement vertical du torse autour de la ceinture ; fréquence et amplitude montent après l'effort et retombent | 0,25 Hz au repos, +0,30 Hz après une course ; ±2 % à ±3,6 % | épaule ±0,6 px au repos |

### Mesures de démarche (suite Node, pas de navigateur)

| Vitesse | Foulée (cycle) | Appui | Pas/s | Glissement des appuis | Roulis | Genou max | Main vide |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 60 px/s | 73,6 px | 54 % | 1,63 | 1e-13 px | −0,26…+0,36 rad | 63,5° | ±4,4 px |
| 110 px/s | 74,6 px | 53 % | 2,95 | 8e-9 px | −0,26…+0,36 rad | 64,2° | ±4,4 px |
| 245 px/s (mission) | 156,4 px | 25 % | 3,13 | 3e-13 px | −0,16…+0,52 rad | 80,9° | ±5,9 px |
| 370 px/s (hub) | 156,4 px | 25 % | 4,73 | 3e-13 px | −0,16…+0,52 rad | 80,9° | ±5,9 px |

La foulée, la part d'appui et la cadence viennent du module V133/V136 existant, non modifié : la distance parcourue pilote déjà la phase, d'où l'absence de glissement.

### Capture navigateur (Chromium, `scripts/qa-player-motion-v188.mjs`, 58 contrôles réussis, relancée le 2026-11-28 après l'ajout des jambes en l'air)

Planches avant/après (6 images par ligne, ×2) : [mission](PLAYER_MOTION_V188_MISSION.jpg) — course, demi-tour, saut ; [hub](PLAYER_MOTION_V188_HUB.jpg) — marche, course.

Planches complémentaires regardées sans être versées au dépôt (même lanceur, même méthode avant/après) : course vers la gauche en tenue utilitaire, saut vers la droite (marine) et vers la gauche (utilitaire), accroupi, échelle de mission, et salle en profondeur du hub (hangar du pont 3 : marche des deux côtés, déplacement en profondeur). Constats : la jambe arrière tendue casse la silhouette « en boule » pendant la montée ; les deux tenues et les deux sens donnent la même pose miroir ; l'échelle et le déplacement en profondeur ne changent pas (état neutre ou chemin inchangé). Les conduits (`ventTransit`) passent par la même pose de transit que l'échelle, où l'état V188 est neutre ; ils n'ont pas été capturés.

| Scénario | Roulis (rad) | Inclinaison max (rad) | Épaule dessinée : décalage max / par image (px) | Erreur main-cible | Cadre de l'arme identique |
| --- | --- | --- | --- | --- | --- |
| repos | 0 | 0 | 0,16 / 0,004 | 0 | oui (120 images) |
| course | −0,16…+0,52 | 0,060 | 1,05 / 0,13 | 0 | oui (56) |
| départ-arrêt | −0,20…+0,52 | 0,060 | 1,05 / 0,13 | 0 | oui (72) |
| demi-tour | −0,16…+0,52 | 0,077 | 3,22 / 0,48 | 0 | oui (66) |
| accroupi | −0,13…+0,18 | 0,052 | 0,95 / 0,40 | 0 | oui (72) |
| saut | −0,16…+0,50 | 0,061 | 1,05 / 0,21 | 0 | oui (94), jambes en l'air comprises |
| visée, tir, course-tir | — | ≤ 0,060 | ≤ 1,05 / ≤ 0,14 | 0 | oui (56, 48, 64) |
| coup reçu | 0 | 0 | 0,28 / 0,25 | 0 (1 réduction) | oui (37) |
| échelle | 0 | 0 | 0 | 0 | état neutre (pose de transit) |
| hub marche / demi-tour / course | −0,23…+0,52 | ≤ 0,077 | ≤ 3,40 / ≤ 0,37 | 0 | sans objet (mains vides) |

« Cadre de l'arme identique » compare, sur la même image et le même acteur, matrice, épaules, poignée neutre, poche, sprite, image et transfert de poids résolus avec et sans l'état V188.

## 5. Performance (mesurée)

- **Résolution et composition d'un opérateur, Node 22, 98 poses de course avec fusil M41A** (médiane de 9 séries, contexte Canvas simulé) : 80–86 µs avant, 118–121 µs après, plus 1,5–3 µs d'observation par pas : **environ +0,04 ms par opérateur et par image**, soit 0,2 % d'une image à 60 Hz.
- Même mesure relancée le 2026-11-28 sur une machine chargée (autres travaux en parallèle) : course 104 → 167 µs, plus 8 µs d'observation ; 80 poses en l'air 171 → 221 µs, plus 1,4 µs. **+0,05 à +0,07 ms par opérateur et par image** ; les valeurs absolues dépendent de la charge, l'écart reste sous 0,5 % d'une image à 60 Hz.
- **Image complète dans Chromium sans accélération matérielle** (240 `draw()` de la même scène en pause, après chaque scénario) : 18,7–24,7 ms avant, 19,2–26,3 ms après en mission ; 33,1–35,6 ms avant, 29,7–39,0 ms après dans le hub. Relance du 2026-11-28 (avec les jambes en l'air, machine chargée) : 19,1–37,1 ms avant, 20,2–35,2 ms après en mission ; 33,1–41,6 ms avant, 35,2–38,4 ms après dans le hub ; saut seul 20,2 → 23,2 ms, course 28,2 → 22,8 ms. L'écart entre deux séries identiques dépasse l'écart avant/après : **aucune différence mesurable à cette échelle**, aucun gain n'est annoncé.

## 6. Ce qui reste raide, et pourquoi

L'art est un assemblage de pièces Canvas (torse en 3 familles d'images, tête, bras, jambes articulées), pas une animation dessinée image par image.

1. *(Traité le 2026-11-28, Q-M2, § 11.)* **Changement d'image du torse en une image** : accroupi (25 px), appel et réception du saut (20 px), tir depuis le repos, coup reçu, mêlée (6 px). Ces images déterminent les épaules donc la bouche du canon : les lisser déplacerait l'origine du tir ou détacherait les mains. Le V188 n'ajoute qu'une impulsion d'inclinaison autour de ces instants.
2. *(Traité le 2026-11-28, Q-M1, § 11 : torse droit en l'air.)* **Torse de saut abaissé** (images 9 et 10 de l'atlas) : la hanche n'est qu'à 28 px du bas de la boîte de collision en montée (52 px debout). Les jambes ne se replient plus en boule quand il y a de l'élan, mais le genou avant reste très plié (≤ 145°) faute de place, et un saut sur place garde le repli V129. Redresser le torse change la hauteur d'épaule, donc la hauteur de tir pendant un saut — question Q-M1.
2 bis. *(Traité le 2026-11-28, § 11 : bottes dessinées fondues sur 0,10 s.)* **Appel et réception** : les jambes changent encore de pose en une image à l'appel et à la réception (genou et cheville de 10 à 36 px par rapport au corps, valeurs identiques au V129 à l'appel), parce que la hauteur de hanche suit l'image du torse qui change elle-même d'un coup (Q-M2). Le V188 évite seulement d'y ajouter un saut supplémentaire (introduction progressive de la foulée en l'air).
3. **Demi-tour** : le miroir reste instantané (l'arme tire aussitôt dans le nouveau sens) ; seule la ligne d'épaules est adoucie pendant 0,16 s. La tête et les jambes basculent d'un coup.
4. **Torse à l'arrêt** : la respiration reste sous le pixel aux épaules (±0,6 px à 92 px de haut).
5. **Hub** : l'image de torse de marche est penchée vers l'avant ; avec de grandes foulées à 270 px/s, la silhouette reste voûtée. Le balancement des bras et le roulis des bottes l'atténuent sans changer l'image.
6. **Recul de l'arme** : inchangé (géré par `held-weapon-renderer-v125.js`, lot « armes » en parallèle).
7. **Genou près du sol en accroupi** : quand la correction de garde au sol existante déplace une botte, son roulis est abandonné pour cette image.
8. Défaut **préexistant** observé, non corrigé : un déplacement imposé de moins de 160 px sans vitesse (téléportation courte par script) laisse les contacts des pieds à l'ancien endroit jusqu'au pas suivant. Aucun parcours de jeu connu ne le produit ; la capture le contourne en repartant d'un état neuf.

## 7. Non couvert

- *(2026-11-28 : les recrues V85 de l'escouade passent sur le rig, § 11.)* **Coéquipiers, PNJ humains, ennemis humains** : ils sont dessinés depuis des atlas d'images (`human-patrol-animation-v133.js` avance une image d'atlas selon la distance) ; il n'y a ni jambes résolues ni épaules séparées à faire rouler ou incliner. Le code partagé (`human-motion-v136.js`) n'est pas modifié. Les grimpeurs PNJ (`npc-*-climb-rig-v165`) gardent leurs contacts d'échelle.
- **Échelles, conduits, blessé au sol, réanimation, capsules** (`player-transit-rig-v128.js`) : poses à contacts imposés, inchangées ; l'état V188 est neutre pendant ces phases.
- **Tenue HADAL** (`hadal-player-art-v188.js`) : ses matrices de torse et de casque sont précalculées ; seul le roulis des bottes s'applique.
- **Costumes dédiés** (`player-costume-skins-v119.js`), armure personnalisée, forme neuro-xéno : ce ne sont pas des corps modulaires.
- **Aperçu de l'armurerie** (`player-appearance-preview-v126.js`) et scène du cocon noir : sans état observé, donc rendu V129.
- **Salles en profondeur (2,5D)** : même chemin de dessin que les missions ; non capturées séparément.
- Tenues : la suite dessine les deux jeux de pièces V126 (marine, utilitaire) sur mission et hub et compare la liste des calques au rendu V129 ; les pièces coloniales et de costume V165 passent par la même attache en triangle du torse mais n'ont pas été capturées une à une.

## 8. Accessibilité

Le réglage « mouvement réduit » du jeu (`accessibilityRuntime.reducedMotion`, `hub.reducedMotion`) supprime l'état V188 : aucun roulis, aucune inclinaison, aucune respiration ajoutée. Vérifié dans la suite Node (rendu identique au V129, comparaison JSON complète) et dans Chromium.

## 9. Références

Sources générales utilisées pour les ordres de grandeur ; citées de mémoire, pages et valeurs exactes **à vérifier** avant toute affirmation plus forte.

- J. Perry, J. Burnfield, *Gait Analysis: Normal and Pathological Function*, 2e éd., 2010 — phases d'appui et de balancement, bascules du talon, de la cheville et de l'avant-pied.
- D. A. Winter, *Biomechanics and Motor Control of Human Movement*, 4e éd., 2009 — amplitudes articulaires de la marche.
- J. Saunders, V. Inman, H. Eberhart, « The major determinants in normal and pathological gait », *J. Bone Joint Surg.*, 1953 — oscillation verticale du bassin, deux fois par cycle.
- T. Novacheck, « The biomechanics of running », *Gait & Posture*, 1998 — appui court et phases de vol en course.
- T. Pozzo, A. Berthoz, L. Lefort, « Head stabilization during various locomotor tasks in humans », *Exp. Brain Res.*, 1990 — stabilisation de la tête.
- F. Thomas, O. Johnston, *The Illusion of Life*, 1981 ; R. Williams, *The Animator's Survival Kit*, 2001 — anticipation courte, chevauchement, mouvement entraîné.
- Guides du projet : `create-game-assets` et `game-feel` (révision figée dans `GAMEDEV_GUIDANCE.md`).

## 10. Questions au propriétaire

Consignées dans `QUESTIONS_PROPRIETAIRE_V188.md` (section du 2026-11-28) : pose en l'air (Q-M1), lissage des changements de posture avec l'arme (Q-M2), amplitude générale (Q-M3), PNJ et coéquipiers (Q-M4) — tranchées le 2026-11-28 (§ 11) ; coéquipiers nommés (Q-M5) et origine des tirs des coéquipiers (Q-M6), tranchées le même jour (§ 12). Ouvertes : smartgun tenu de Sanaa Doyle (Q-M7), pistolet à une main (Q-M8).

## 11. Décisions du propriétaire du 2026-11-28

Q-M1 B (torse droit en l'air), Q-M2 B (transition de 0,08 à 0,12 s, arme comprise, tir depuis la bouche dessinée), Q-M3 A (amplitudes gardées), Q-M4 B (coéquipiers sur le même rig, derrière un interrupteur). Contrôles : `node --test scripts/verify-player-posture-v188.mjs scripts/verify-squad-motion-rig-v188.mjs` (dans `test:priorities:v188`) ; capture `scripts/qa-posture-squad-v188.mjs`.

### Transitions de posture (Q-M2) — [`src/player-posture-v188.js`](../../src/player-posture-v188.js)

- Familles : debout (déplacement, repos), visée/tir, accroupi, accroupi en couverture, en l'air, coup reçu. Les autres actions, les transits (échelles, conduits, capsules) et la tenue HADAL gardent leur minutage.
- L'état est observé une fois par pas de simulation (pas par le tir ni par un dessin). Au changement de famille, l'écart entre l'épaule dessinée et celle de la nouvelle image est mémorisé, puis effacé en **0,10 s [PROPOSÉ]** (courbe en S). L'écart s'applique au cadre partagé dans `resolvePlayerLocomotionRigV129` : bassin (jambes résolues sur les mêmes contacts), torse, épaules, poignée neutre. Ce cadre sert au dessin **et** au tir : la bouche du canon et l'origine du tir accepté restent identiques (écart < 1e-7 px testé à chaque image, y compris un second tir en pleine transition).
- Jambes presque tendues : la part de l'écart qu'elles ne peuvent pas lever est portée par le haut du corps seul (quelques pixels pendant moins de 0,1 s).
- Admission du tir : un tir est refusé si la pose **ou** la pose stabilisée (sans transition) touche un mur ou une barrière ; la transition ne fait jamais passer une balle au travers d'un obstacle proche (`playerWeaponFireBlockedV160`, couvert par `verify-placeables-extension-v132`).
- Un changement pas encore observé (tir accepté entre deux pas) démarre à 0 au même instant pour le tir et pour l'image suivante ; un état d'une autre horloge (> 0,05 s, saut de temps scripté) ne décale rien.
- Appel et réception : les bottes **dessinées** partent de là où elles étaient et rejoignent leur cible en 0,10 s ; contacts certifiés, poche de service et cadre de l'arme suivent la cible.

| Mesure (Node, moteur de production, 60 images/s) | Avant | Après |
| --- | --- | --- |
| Accroupi/relevé : plus grand pas d'une articulation par image (épaule, hanche, genou, cheville, relatif aux pieds) | 28,2 px (épaule) | 8,8 px (genou) |
| Tir depuis le repos : saut d'épaule au tir | 6 px | < 0,5 px au tir, < 3 px par image ensuite |
| Saut avec élan : plus grand pas d'articulation (appel, réception) | 10 à 36 px (§ 6) | 6,2 px |
| Contacts plantés pendant la transition | — | glissement < 1e-6 px |
| Mains sur l'arme | 0 | < 1e-6 px |

Chromium (`qa-posture-squad-v188.mjs`, même lanceur, mêmes entrées) : pas d'épaule maximal 27,95 → 8,16 px (accroupi), 6,10 → 1,76 px (tir depuis le repos) ; drapeaux d'accroupi et de sol identiques image par image.

### Torse droit en l'air (Q-M1)

`selectPose` (`player-body-rig-v125.js`) choisit en l'air l'image du haut du corps qu'aurait l'opérateur au sol (déplacement, repos, visée ou tir). La hanche passe d'environ 28 px à 48 px au-dessus du bas de la boîte ; la bouche du canon reste à 66,1 px au-dessus de la ligne des pieds (66,0–66,1 px en l'air, 66,1 px au sol) : les tirs en saut partent **environ 20 px plus haut** qu'avec l'ancien torse abaissé, comme accepté. Boîte de collision et ligne des pieds inchangées ; bottes ≥ 0,5 px au-dessus du bas de la boîte (testé). Jambes en l'air réglées de nouveau [PROPOSÉ] : cuisse arrière −22° (derrière la hanche), genou avant monté à 77° ; pas d'articulation en l'air ≤ 4,2 px/image. L'ancienne image 9/10 reste le bas du corps du repli natif complet.

### Coéquipiers sur le rig (Q-M4) — [`src/squad-motion-rig-v188.js`](../../src/squad-motion-rig-v188.js)

- **Qui** : les coéquipiers dont l'identité est l'uniforme Echo9 standard (recrues V85, déjà dessinées avec l'atlas du joueur), avec les pièces V126 par défaut et leur marquage d'épaule V110. Depuis Q-M5 (§ 12), les seize coéquipiers nommés aussi, avec leur propre apparence. Les PNJ du vaisseau ne sont pas faits ; les ennemis humains sont hors champ.
- **Quoi** : même chaîne que le joueur — torse V125, jambes V129 sur contacts fixes, mouvement secondaire V188, transitions de posture, arme tenue par `getHeldWeaponPoseV125` (arme de la dotation V85, ou M41A comme l'atlas ; mains vides si la recrue n'a pas d'arme). Visée vers l'ennemi le plus proche à portée, recul au tir observé (compteur de tirs). L'orientation **dessinée** ignore une hésitation de l'IA de quelques images (0,2 s ou 60 px/s [PROPOSÉ]) ; l'orientation de l'IA est inchangée.
- **Inchangé** : IA, boîte 40 × 90, santé, armes, sauvegardes ; l'origine des tirs suit la bouche dessinée depuis Q-M6 (§ 12). L'échantillon d'atlas est toujours pris et sa tenue de compte (`spriteHitbox`, `spritePivot`, `humanVisualV133`) écrite à l'identique (testé sur toute une séquence, interrupteur ouvert et fermé). Échelle : même stature que le joueur, comme l'atlas du joueur l'imposait déjà.
- **Interrupteur** : Options, « Coéquipiers : mouvement articulé réaliste » (FR/EN), activé par défaut, sauvegarde additive `settings.squadRigV188` (seul `false` le coupe ; anciennes sauvegardes : activé) ; panneau DEV « Coéquipiers : ancien rendu (atlas) ». Coupé : l'ancien `drawSquadActor` est appelé tel quel — mêmes appels de dessin, octet pour octet (testé contre la méthode d'origine), aucun champ `squadRig*` écrit.
- **Images** : les pièces et armes de l'escouade s'ajoutent au cache partagé dans sa limite (16) après celles des opérateurs ; tant qu'une image manque, l'atlas est dessiné.
- Mesures (Node, 3 recrues, marche puis arrêt) : 504 images articulées, genou ≤ 93,7°, glissement des contacts plantés 3,6e-13 px, erreur main-arme 0, pas d'articulation ≤ 14,7 px/image (12,8 px depuis la montée de foulée du § 12) hors demi-tour (un demi-tour est un miroir en une image, comme pour le joueur) et hors recalage de formation de l'IA (> 8 px en une image).

### Performance (mesurée, sans annonce de gain)

Chromium sans accélération matérielle, même scène (stand de tir, 3 recrues, marche), séries alternées de 120 images (mise à jour 1/60 s + dessin) : médianes 28,1 ms avant (posture coupée, interrupteur coupé) et 26,9 ms après ; séries de 23,4 à 33,1 ms dans les deux cas : **différence non mesurable** à cette échelle. Dessin de l'escouade seul (même image, 200 répétitions) : **0,06 ms avec l'atlas, 1,07 ms avec le rig**, soit environ 0,35 ms par coéquipier et par image, plus une résolution du corps par coéquipier et par pas pour l'observation de posture. C'est le coût à surveiller si l'escouade grandit ou sur mobile.

Planches avant/après (non versées au dépôt) : transitions (accroupi, tir depuis le repos, saut) et escouade interrupteur coupé/ouvert, produites par `qa-posture-squad-v188.mjs`.

## 12. Décisions du propriétaire du 2026-11-28 : coéquipiers nommés (Q-M5) et origine de leurs tirs (Q-M6)

Q-M5 : une tête et un torse modulaires par coéquipier nommé, à sa ressemblance, derrière des **emplacements nommés** pour l'art définitif qu'une autre IA produira ; même rig et même mouvement que les recrues, sous le même interrupteur. Q-M6 : interrupteur ouvert, les tirs partent de la bouche dessinée ; coupé, l'ancienne origine de l'IA.

Modules : [`src/squad-crew-likeness-v188.js`](../../src/squad-crew-likeness-v188.js) (apparences, emplacements, peintres Canvas) ; [`src/squad-motion-rig-v188.js`](../../src/squad-motion-rig-v188.js) (admission, tenue V126, arme tenue, origine des tirs) ; [`src/player-modular-rig-v126.js`](../../src/player-modular-rig-v126.js) reçoit une option `identityV188` facultative (sans elle, dessin inchangé).

### Ce qui est dessiné

Sources : les atlas du projet de chaque personnage (`assets/openai/sprites/normalized/npcs/<nom>-locomotion-sheet.png` et `-mission-sheet.png`, créations du projet et non canon de la franchise : `Alien_Base_Import_Status.csv`, « project-original-not-franchise-canon ») et le tableau de l'équipage de la bible (`docs/narrative/CAMPAGNE_PRINCIPALE.md` : rang, rôle, espèce). **Documenté** = relevé à l'œil sur l'atlas ; **adapté** = primitives Canvas (formes et couleurs simplifiées) ; **à définir** = l'art définitif des emplacements ; formes de grade et de métier [PROPOSÉ]. Aucune ressemblance « 1:1 » n'est revendiquée.

| Personnage | Tête (relevée sur l'atlas, adaptée) | Torse, bras, jambes | Marque [PROPOSÉ] | Arme tenue (atlas de mission) |
| --- | --- | --- | --- | --- |
| Mara Vega | peau mate, chignon brun foncé, casquette de terrain olive, casque-micro | veste olive, gilet pare-balles noir liseré rouge, treillis olive, genouillères | commandante : deux barrettes dorées au col | M41A |
| Tamsin Velez | peau mate, chignon auburn, casque olive, casque-micro | veste olive, gilet noir, écusson bordeaux | sergente : deux chevrons à l'épaule | M41A |
| Idris Kwan | peau foncée, cheveux courts, lunettes de protection sur le front | combinaison bleue, harnais olive, pantalon bleu, bottes brunes | ingénieur : écusson orange | pistolet M4A3 |
| Noor Okafor | peau foncée, tresse, casquette kaki | tenue claire crème, sac de terrain | soignant : croix sur pastille verte | M41A |
| BISHOP-9 | **synthétique** : peau très pâle, cheveux noirs plaqués, œil clair, couture au cou | uniforme bleu marine, plastron gris clair, diode cyan au col, mains nues pâles | — | pistolet M4A3 |
| Rook | peau foncée, casquette de patrouille noire | treillis presque noir, gilet noir, témoin cyan, sac | reconnaissance | M41A |
| Sanaa Doyle | peau foncée, cheveux courts bouclés, casque-micro | veste olive, gilet noir, témoins orange du harnais, sac | smartgunner | M41A (aucun profil d'arme tenue M56) |
| Maksim Orlov | peau claire, barbe brune, casque de vol gris, visière orange relevée, micro | combinaison de vol marine à bandes orange, harnais | pilote : bande orange | pistolet M4A3 |
| Inez Harlow | peau mate, chignon, tête nue | combinaison claire à panneaux sarcelle, col métallique, gants sarcelle | science | M41A |
| DAVID-8R | **synthétique** : peau très pâle, cheveux blond cendré coiffés en arrière, couture au cou, éraflure au front (« récupéré ») | veste anthracite, plastron gris | — | M41A |
| Jun Park | peau claire, cheveux noirs, lunettes à verres verts sur la tête | combinaison sarcelle sombre, bandoulière | technicien | M41A |
| Asha Mbaye | peau foncée, tresses en chignon, oreillette blanche | veste ardoise à liseré cuivré, bandoulière, pantalon olive | liaison | M41A |
| Pablo Reyes | peau mate, dégradé court, moustache | veste matelassée olive, col noir, cordon orange en travers | démolition | M41A |
| ECHO-A | **synthétique** : peau foncée, crâne rasé, implant cyan à la tempe | tenue tactique noire, gilet, témoin cyan | — | M41A |
| Leila Sørensen | peau claire, tresse blonde, capuche grise | veste gris-vert, témoins cyan, pantalon bleu-gris | éclaireuse | M41A |
| Cal Mercer | peau claire, cheveux et barbe auburn, lunettes ambrées sur le front | combinaison anthracite à empiècement ocre, bandoulière | chef véhicules | M41A |

L'arme tenue n'est que présentation : l'arme de jeu, ses dégâts et sa cadence ne changent pas. Sac de terrain V126 pour Noor, Rook et Sanaa (leurs atlas en portent un) ; ni casque ni masque V126 pour les nommés (la tête peinte les remplace). Le marquage d'épaule V110 est dessiné comme avant.

### Emplacements nommés (pour l'art définitif)

Quatre par personnage, 64 au total (`SQUAD_CREW_ART_SLOTS_V188`) : `crew.<nom>.head.v188`, `crew.<nom>.torso.v188`, `crew.<nom>.arms.v188`, `crew.<nom>.legs.v188` (par exemple `crew.bishop-9.head.v188`). État : `awaiting-final-art`, aucune image. Contrat (`SQUAD_CREW_SLOT_CONTRACT_V188`) : les ancres des pièces V126, V125 et V129 — tête (cou, oreille, nez, profil vers +x), torse (épaules proche et lointaine, taille ; veste au-dessus de la ceinture articulée), bras (proximal et distal par segment et main), jambes (hanche, genou, cheville, talon, pointe). L'art définitif pourra se brancher sur les mêmes transformations (attache et triangle) ; ce branchement n'est pas écrit tant qu'aucune image n'existe.

### Interrupteur, ordre de dessin, ce qui ne change pas

- Même interrupteur que Q-M4 (`settings.squadRigV188`, panneau DEV). **Coupé** : l'ancien `drawSquadActor` (atlas nommé) est appelé tel quel — appels de dessin identiques octet pour octet, testé pour les recrues **et** les nommés, par Options comme par le panneau DEV ; aucun champ `squadRig*` écrit ; aucun tir déplacé.
- Ouvert : bras lointain, bras proche, jambes résolues (pantalon, poche, genouillère, botte sur les contacts certifiés), torse, tête, arme, avant-bras et mains proches : l'ordre V126. La tenue de compte de l'atlas (`spriteHitbox`, `spritePivot`) reste écrite à l'identique.
- IA, boîte 40 × 90, santé, armes, sauvegardes : inchangés (aucun champ de sauvegarde ajouté).
- Foulée : la vitesse qui forme la foulée dessinée monte vers celle de l'IA avec la réponse au sol du joueur (16 par seconde) [PROPOSÉ], jamais sous la vitesse réellement parcourue. Raison mesurée : l'IA des nommés fixe 215 px/s alors que le coéquipier est encore tenu à sa place ; au premier déplacement, la jambe s'ouvrait de 22,7 px en une image. Après : ≤ 13,1 px (nommés) et 12,8 px (recrues, contre 14,7) ; genou, glissement et mains inchangés.

### Origine des tirs (Q-M6)

- Ouvert, rig dessiné : quand l'IA engage un tir (`emitCommittedWeaponShotV124`, même chemin pour la règle V52 des nommés et la dotation V85 des recrues), le tir est observé comme pour l'image suivante, la pose dessinée est résolue et la balle part de la **bouche dessinée** ; sa direction passe par le point que visait l'IA à la distance de la cible, donc la balle atteint le même point (vitesse, dégâts, pénétration inchangés).
- Garde : si le chemin de l'ancienne origine de l'IA, ou de l'épaule dessinée, jusqu'à la bouche croise un mur, une couverture ou une porte fermée, l'ancienne origine et l'ancienne direction sont gardées (`reason: 'obstructed'`). Aucune balle ne franchit ainsi un obstacle que l'ancienne origine avait devant elle.
- Coupé, ou rig non dessiné (image manquante, véhicule, échelle, à terre) : ancienne origine (centre de la boîte, 36 px sous le haut, + 22 px), inchangée.
- Hauteur : bouche à 66 px au-dessus des pieds (pistolet 67,6 px), contre environ 54 px pour l'ancienne origine.
- Les armes à action V130 des recrues (lancer, outils) gardent leur origine propre.

### Mesures

- Node (`verify-squad-motion-rig-v188.mjs`, 11 tests) : nommés (Mara Vega incarnée ; BISHOP-9, Tamsin Velez, Pablo Reyes en coéquipiers), marche puis arrêt : 504 images articulées, genou ≤ 89,3°, glissement des contacts 2,8e-13 px, erreur main-arme 0, pas d'articulation ≤ 13,1 px/image ; mêmes états de jeu interrupteur ouvert et coupé ; déterminisme ; mouvement réduit.
- Tirs sur une cible immobile (dégâts 0, vitesse 0) : nommés 10 balles, recrues 50 balles ; origine égale à la bouche dessinée (écart 0, seuil 1e-6 px) ; mêmes tireurs dans le même ordre ; dégâts identiques ouvert et coupé (203 et 757,9) ; joueur et escouade intacts (pas de tir ami, ouvert comme coupé). Mur entre l'escouade et la cible : 0 dégât ouvert et coupé, aucune balle ne part au-delà. Rebord fin entre l'origine de l'IA et la bouche : origine de l'IA gardée, aucune balle déplacée à travers.
- Chromium (`scripts/qa-squad-likeness-v188.mjs`, lanceur de développement, stockage isolé, 4 contrôles) : planches des 16 personnages, atlas et rig côte à côte à l'échelle du jeu (repos, marche) et ×3. Temps d'image, même scène en pause, escouade complète de **quatre nommés** (Mara Vega, BISHOP-9, Rook, Sanaa Doyle), séries alternées de 120 images : médianes 32,2 ms coupé et 30,7 ms ouvert, séries de 28,1 à 36,6 ms dans les deux cas : **différence non mesurable** à cette échelle. Dessin de l'escouade seule : 0,04 ms (atlas) → 1,44 ms (rig), soit **0,35 ms par coéquipier et par image**, comme les recrues.
- `qa-posture-squad-v188.mjs` relancé : 9 contrôles sur 9.

### Limites

- Têtes et visages en primitives : lisibles par la couleur de peau, la coiffure, le couvre-chef et la tenue, sans traits fins. La tête suit les proportions du rig, plus petite que celle, stylisée, des atlas ; silhouette plus élancée que l'atlas (stature du joueur, comme les recrues).
- ~~Le pistolet est tenu à deux mains par le solveur du joueur ; l'atlas de BISHOP-9 le tient à une main.~~ Prise à une main depuis le 2026-11-29 (§ 13).
- ~~Smartgun de Sanaa Doyle non tenu (pas de profil d'arme tenue M56) : M41A en attendant.~~ M56 à la hanche sur son harnais depuis le 2026-11-29 (§ 13).
- Bras proche : V126 le dessine sous le torse ; une épaule peinte porte l'écusson ou les chevrons.
- PNJ du vaisseau (hub) : non faits.

Planches (non versées au dépôt) : `SQUAD_LIKENESS_V188_A.jpg` (Vega à Orlov) et `SQUAD_LIKENESS_V188_B.jpg` (Harlow à Mercer), produites par `qa-squad-likeness-v188.mjs`.

## 13. Décisions du propriétaire du 2026-11-29 : Smartgun tenu (Q-M7) et pistolet à une main (Q-M8)

Module : [`src/held-grip-styles-v188.js`](../../src/held-grip-styles-v188.js), appelé par `getHeldWeaponPoseV125` (`src/held-weapon-renderer-v125.js`) : la même pose sert au dessin, aux mains et au tir accepté, pour le joueur (mission, hub, aperçu) et les coéquipiers du rig. Valeurs **[PROPOSÉ]**.

- **Q-M8 (pistolets, 30 profils à une main)** : la poignée est au bout du bras proche tendu (0,86 × la longueur du bras) sur la ligne de visée, 2 % de la stature plus bas ; la main libre reste au repos à la hanche (repos existant du solveur quand l'arme n'a pas de point d'appui), dessinée en main détendue. BISHOP-9, Idris Kwan et Maksim Orlov sur le rig ; le joueur quand il équipe un pistolet.
- **Q-M7 (M56 Smartgun et ses trois finitions)** : poignée arrière basse à la hanche (25 % de la stature sous l'épaule, ± 6 % avec la visée verticale ; l'arme tourne autour de la poignée), main d'appui sur la poignée avant ; harnais en primitives Canvas derrière l'emplacement nommé `weapon.m56-smartgun.harness.v188` (`awaiting-final-art`) : sangle de l'épaule lointaine à la hanche, plaque de hanche, bras articulé à deux segments jusqu'au point de fixation sous l'arme (pixel 820 × 560 de l'image du M56). La fixation suit l'arme (y compris quand un obstacle la recule), la plaque reste sur le corps. Sanaa Doyle tient désormais le M56 sur le rig. Fidélité : documenté — *Aliens* (1986), smartgunners au harnais à bras articulé ; adapté — profil simplifié ; à définir — art du harnais, viseur de tête.
- **Mesures** (Node, moteur de production) : erreur main-arme **0** (deux mains pour le M56, main proche pour le pistolet) ; bouche du canon à 71 px au-dessus des pieds pour le pistolet tendu (67,6 px avant), à 44-46 px pour le M56 à la hanche (environ 66 px pour une arme longue tenue à l'épaule) : les tirs du Smartgun partent environ **20 px plus bas** ; tir accepté parti de la bouche dessinée (écart 0) ; mouvement réduit : aucun recul, harnais à moins d'un pixel ; interrupteur des coéquipiers coupé : ancien rendu identique octet pour octet (Sanaa, BISHOP-9, Kwan).
- **Chromium** (`scripts/qa-owner-decisions-20261129-v188.mjs rig`, lanceur, touches réelles F et D, armes choisies dans l'onglet Armes du stand) : tirs du M56 et du pistolet depuis la bouche dessinée (écart 0) ; Sanaa, BISHOP-9 et Kwan sur le rig, mains sur leurs contacts ; planche de contact atlas / rig (non versée au dépôt).
- **Limites** : la main d'appui du M56 tient la poignée avant dessinée sur l'image native (point existant du profil) ; le bras articulé ne porte pas l'arme physiquement (présentation) ; l'aperçu du hub prend aussi la nouvelle prise.

