# V226 — Éclairage local des véhicules et gaz en orbite

## Patrouille

Le rendu prélève les phares et projecteurs sur les éléments mobiles de chaque engin. Les axes et les positions sont convertis en coordonnées mondiales avant l'intégration de la lumière. Une seule liste sert à la chaîne V193. La torche reste indépendante et garde sa carte d'ombre.

| Lieu | Sources et milieu |
|---|---|
| Pont C | Plafonniers de la VESTA, témoins des brides de la rampe et phares de travail. La teinte des témoins change avec le verrouillage. |
| Vol | Jets aux sorties des tuyères, effet de sol, traînées chaudes, traversée des nuages. Le moteur défaillant perd sa contribution de son côté. |
| Sol | Phares du M577, poussière selon vitesse et glissement, gerbe humide, feu de coque, tirs des tourelles et balises relevées. |
| Sous la surface | Diffusion bleue plus forte et portée raccourcie des phares. L'eau ne partage pas la densité de l'air libre. |
| À pied | Reprise de la torche, de la chauffe du M240 et des flashes seulement quand le corps extérieur est actif. |
| Cabine pressurisée | Lampes du plafond, tableaux d'instruments et réflexion du radar sur le pupitre. Le point d'appoint est réaffecté dans le croiseur. L'extérieur dans le vide reste sans voile. |
| Rentrée V216 | L'échauffement commande deux flancs du front chaud et la lueur centrale. L'entrée dans les nuages prend le relais à la fin de la descente. |

`nearby-air.mjs` réemploie ses emplacements. `patrol-air.mjs` choisit les sources visibles et utiles en fonction de la puissance, de la portée, de l'orientation et de la proximité. L'éclairage diffus existant de la scène et la brume lointaine restent en place. Les phares utilisent le cône réel du projecteur. Le cône et le test de profondeur limitent l'effet aux échantillons visibles. Seuls le soleil et la torche disposent de l'ombre volumétrique lorsqu'une carte est disponible.

## Gaz dans le vide

`orbital-plumes.mjs` intègre le gaz à l'intérieur de volumes bornés, dans un dessin instancié. L'entrée du rayon dans la partie occupée du volume donne la profondeur à tester contre la coque. Rien n'est ajouté entre le casque et les étoiles à l'extérieur des panaches.

- Les soudures de coque se ferment séparément. La première vanne des circuits de vie et moteur coupe leur fuite. Le faisceau du casque et la soudure en cours changent la luminosité de chaque fuite.
- Les tuyères des barges, des escorteurs et des assaillants suivent les axes des cylindres déjà modélisés. Ces contacts ne fournissent pas de pression de chambre. Leur vitesse simulée règle l'intensité visuelle.
- La traversée interstellaire emploie la poussée prévue par ses phases. Les quatre sorties de la VESTA suivent le vaisseau. Les cônes de secours ne sont visibles qu'en l'absence des volumes actifs.

## Réglages et contrôles

Le niveau bas et l'option des volumes désactivée suppriment la passe locale et les boîtes de gaz. Les rubans et particules du jeu restent disponibles. Les niveaux moyen et haut retiennent respectivement cinq et huit sources, plus la torche. Chaque hausse de pression du rendu au-delà du premier palier retire deux sources jusqu'à deux. Le dernier palier suspend les volumes locaux. La réduction des mouvements stabilise la rentrée, la balise de réparation et les lueurs du poste de soudure, et ralentit les écoulements.

Les contrôles directs sous Node couvrent les 357 présentations du parc, les changements de siège et de milieu, l'arrêt des tuyères, les branchements de vraies lampes à V193, la fermeture des fuites et la destruction des ressources. La commande `node --test tools/spee-preview/verify-nearby-air.mjs` lance les quatorze cas. Le groupe de régression inclut les essais patrouille, EVA, rentrée, fret et orbite.

Pour le navigateur, construire la prévisualisation Vite et passer `BASE_URL` vers le répertoire de `game.html`. La commande `node tools/spee-preview/verify-nearby-air-browser.mjs /tmp/nearby-air` utilise Chromium et permet de définir `CHROMIUM` et `PLAYWRIGHT_MODULE`. Chaque comparaison reprend la même image avant et après retrait de la contribution locale. Un second contrôle éteint les deux phares dans la seule liste volumétrique. Le banc réduit n'altère ni les portées des armes ni le pilotage des véhicules.

Le parcours de contrôle complet a fourni 21 vues. Le retrait des deux phares sous l'eau a modifié 7 270 pixels au seuil du banc. Au poste du croiseur, le retrait de l'ensemble des sources locales en a modifié 150 490. La première soudure en EVA a réduit le nombre de fuites visibles de cinq à quatre.

## Mesures

Le même script lancé avec `BENCH=before` puis `BENCH=after` enregistre les routes de contrôle sans et avec volumes. Le banc concerne l'UD-4L sur le pont C. L'équipage est à bord. Après un parcours de chauffe, trois passages reprennent les angles −0,5, 0 et 0,6 rad sur la même scène. Chaque ligne compte neuf mesures en ms par image avec une lecture de pixel pour attendre la fin du rendu. Chromium, WebGL 2, Three.js r180, ANGLE SwiftShader, prévisualisation de production, 384 × 216. Ombres portées, matériaux supplémentaires, occultation ambiante, halos, filtrage temporel et réglage adaptatif sont coupés pour isoler le parcours.

| Scène | Médiane | p95 | p99 | Appels |
|---|---:|---:|---:|---:|
| Basse, option coupée | 836,9 | 1273,3 | 1273,3 | 236 |
| Basse, option active | 1249,0 | 1966,2 | 1966,2 | 236 |
| Moyenne, option coupée | 450,2 | 710,5 | 710,5 | 237 |
| Moyenne, option active | 557,3 | 807,8 | 807,8 | 240 |
| Haute, option coupée | 1234,1 | 2157,7 | 2157,7 | 237 |
| Haute, option active | 1589,9 | 2076,0 | 2076,0 | 240 |

La passe du brouillard et ses deux passes auxiliaires ajoutent trois appels dans ce montage. En qualité basse, les deux séries restent à 236 appels, aucune ne lance de passe volumétrique. La variation de durée sur ce témoin montre la sensibilité du moteur logiciel à la charge de l'instance partagée. Les deux hauts percentiles correspondent au même échantillon de cette série courte. Ces temps ne permettent ni d'attribuer une différence absolue à la carte graphique, ni d'annoncer une cadence matérielle. Les temps CPU et GPU séparés et la mémoire physique restent à mesurer sur machine équipée.

Le choix d'une liste courte de lampes réutilise la [chaîne de rendu Three.js](https://threejs.org/docs/pages/WebGLRenderer.html) et ses huit emplacements. Le calcul du gaz repose sur [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) et [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html). Avec bénéfice et effort gradués de 1 à 5 et confiance de 0 à 1, le rapport bénéfice × confiance / (effort + risque) a guidé le choix. Il vaut 4 × 0,95 / (2 + 1) pour les lumières existantes et 4 × 0,85 / (3 + 2) pour les panaches locaux. Un classement spatial de centaines de lampes, estimé à 1 × 0,6 / (5 + 3), n'est pas justifié par les effectifs observés. Les scores représentent des estimations de conception.
