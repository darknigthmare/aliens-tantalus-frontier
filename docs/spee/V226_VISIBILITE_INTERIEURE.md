# V226 · Visibilité des grands intérieurs

## Rendu en jeu

Sur Vesta-6 et dans les missions comportant des cloisons, chaque caméra construit sa propre liste de parties visibles. L’ouverture d’une porte dévoile immédiatement la pièce suivante. Une arme qui dépasse d’un encadrement suffit à conserver tout son porteur. Les cris, les ordres, la perception, les gestes de rechargement, les chutes et les collisions continuent à leur cadence habituelle. Le filtre intervient à la soumission du dessin, après la mise à jour des poses.

La caméra d’épaule, la vue directe, les écrans de casque et le reflet au sol utilisent chacun leur position et leur projection courantes. Les vitres et les portes mobiles restent des objets à dessiner. Le filtre ne leur attribue aucune capacité à cacher une autre pièce. Pour empêcher une disparition à l’ouverture, même un battant fermé ne suffit jamais à masquer le couloir suivant.

## Constat initial

Le premier relevé utilise le jeu compilé à 384 × 216 pixels CSS avec le profil bas, la graine 2183 et une caméra d’entrée. Il compte les appels réellement soumis à WebGL, y compris les objets que Three ne retire pas du fait d’un volume collectif très large.

| Lieu | Pièces | Portes | Appels | Triangles |
|---|---:|---:|---:|---:|
| Vesta-6, pont A | 6 | 7 | 812 | 294 226 |
| Vesta-6, pont B | 5 | 5 | 301 | 216 878 |
| Vesta-6, pont C | 19 | 4 | 741 | 666 581 |
| Chapitre 2, colonie | 16 | 16 | 666 | 728 726 |
| Chapitre 3, Alcor | 18 | 13 | 486 | 644 112 |
| Chapitre 8, ruche | 12 | 11 | 1 155 | 5 718 892 |

Les chemins de câbles représentent à eux seuls 249 120 triangles au démarrage de chacun des chapitres 2 et 3. Dans la ruche, les parois, arches, voûtes et dalles organiques atteignent ensemble plus de quatre millions de triangles. Les personnages articulés gardent le test de visibilité d’origine désactivé sur leurs surfaces animées pour protéger leurs gestes. Cette combinaison explique le choix de traiter séparément les exemplaires des objets répétés et les silhouettes en mouvement.

## Vérification de la visibilité

- `interior-occlusion.mjs` emploie les boîtes des cloisons et des linteaux opaques réellement fusionnés dans `site-view.mjs`. Quatre plans passent par l’œil et les bords intérieurs d’une face. La boîte entière de la cible doit être derrière l’autre face et à l’intérieur des quatre plans d’une même cloison. Une marge de 55 mm resserre le rectangle. Pour les objets hors champ, la pyramide de vue est élargie de 10 cm. Pour ceux qu’un mur cache, les 5 % extérieurs de chaque bord du cadre restent protégés. Les cloisons coupées par un changement de pont ou par la projection proche, les matériaux translucides, les grilles, les plans obliques et le rendu filaire empêchent cette élimination.
- La lampe garde tout objet susceptible de contribuer à sa carte d’ombres. Pour une torche PCF et un mur projetant réellement une ombre, un second contrôle depuis la source exige que le volume soit intégralement derrière la face arrière opaque rendue dans la carte. Il ajoute une marge proportionnelle à la distance. Un autre type de projection ou une petite carte conserve le lanceur d’ombre si le doute subsiste.
- `interior-bounds.mjs` associe à chaque os les sommets sur lesquels son poids est positif. Les déplacements maximaux cumulés des morphes couvrent notamment les doigts, la bouche et les paupières. Les poids doivent être positifs ou nuls et normalisés. Chaque pose transforme les boîtes par les matrices actuelles des articulations et leur liaison d’origine. L’enveloppe inclut aussi les pièces rigides et l’arme. Les données se construisent progressivement, avec au plus 6 144 sommets nouveaux par passe et un cache à références faibles. Un costume nouveau, une morphologie inconnue ou une animation dont les bornes restent incomplètes conserve l’acteur.
- `interior-visibility.mjs` classe les meubles, pièces de structure décorative, vitrines, casiers, évents et éclairages de proximité dans une grille de 5 m. Le test porte sur l’enveloppe complète des objets d’un secteur, même s’ils dépassent de leur case. Les changements de matrices des battants remettent à jour les enveloppes. Les surfaces d’un même exemplaire, y compris les matériaux transparents, sont toujours retenues ensemble.

### Cas limite des lots partiellement visibles

Le premier prototype retirait aussi les matrices des exemplaires placés derrière une cloison au sein d’un même appel. Une vue d’alerte dans le chapitre 2 a montré des différences sur quelques pixels. Dans une reproduction à caméra fixe, redessiner deux fois la référence a donné exactement la même image. Réactiver séparément le filtrage des personnages ou celui des groupes entiers conservait cette égalité. La suppression des exemplaires occultés d’un groupe partiellement visible a modifié dix pixels. La première surface du groupe de portes en expliquait deux. Conserver les indices d’origine ne corrigeait pas ces écarts.

| Même position en qualité basse sur la colonie | Appels | Triangles | Pixels RGBA différents |
|---|---:|---:|---:|
| Référence | 619 | 714 596 | 0 |
| Suppression de tous les exemplaires occultés | 346 | 184 388 | 10 |
| Retrait des groupes entiers seulement | 346 | 525 412 | 0 |
| Retrait des groupes et des exemplaires hors champ | 346 | 385 468 | 0 |

Dans cette série, le profil est resté identique entre les quatre variantes. La dernière règle gouverne les groupes mixtes. Les matrices conservées gardent leur ordre et sont copiées vers des tampons réutilisés. La géométrie, les couleurs des matériaux, le volume de tri transparent et la véritable position des portes restent intacts. Le jeu ne lit aucun pixel et n’attend aucune réponse du GPU pour construire ce masque.

Un second cas concernait trois bureaux d’un même groupe. La cloison mesurée par lancer de rayon à 3,50 m cachait un bureau à 4,75 m. En retirant le groupe entier, trois échantillons de bord changeaient quand deux bureaux chevauchaient les limites du champ. En gardant ce seul groupe, les différences disparaissaient. La protection des bords s’applique donc avant de rejeter les secteurs, groupes et personnages par les murs. Elle suit la véritable matrice de projection. Une vue de la colonie en 384 × 216 a montré un écart maximal de 232 niveaux sur le pixel de coordonnées (382, 126) avant cette protection. La mesure revient à zéro après activation de la marge.

Sur le chemin de secours sans cible HDR, une passe qui écrit des ombres conserve les matrices complètes. Three r180 peut réutiliser l’identifiant d’une telle passe à la construction de la caméra suivante. Les groupes entièrement masqués restent alors éligibles à l’élimination. Les scènes sans murs exploitables, les caméras parallèles, les matériaux de remplacement et les cartes d’ombres à variance reprennent la liste de dessin ordinaire. Le retrait du site restaure les fonctions de scène qui existaient à son arrivée.

### Protocole comparatif

Le banc appelle le jeu compilé à partir de `game.html?qa&lang=fr`. Chaque paire utilise exactement le même état du personnage, des battants, des lampes et de la scène. L’ordre avant et après est inversé d’une paire à l’autre. La caméra traverse cinq positions comprenant le sas fermé, l’ouverture partielle, le passage, une vue latérale en alerte et le retour en caméra d’épaule. Les deux missions emploient la lampe mobile. Le mode calme et la désactivation de l’historique temporel garantissent que les échantillons de brume ne se décalent pas entre les deux mesures. La géométrie, l’audio et la simulation ne sont pas modifiés par le filtre.

Pour chaque scène et chaque profil, deux paires d’échauffement précèdent trois parcours de cinq positions avec de petites variations d’angle. Les préparations des acteurs utilisent les vraies géométries livrées. Le banc amorce les boîtes de la première position avant les mesures. Les ressources d’autres poses restent préparées au fil du parcours. Les contrôles comparent chaque composante RGBA du rendu final. Ils vérifient que le nombre d’appels et le nombre de triangles n’augmentent pas. La lecture synchronisée d’un pixel délimite le temps complet de dessin. La lecture de toute l’image et la création des PNG restent hors de cette durée.

## Résultats

Jeu de production, Chromium 154, Three.js r180 et WebGL 2 sous ANGLE SwiftShader. Les niveaux utilisent une fenêtre de 384 × 216 pixels CSS et des tampons réels de 307 × 172 et 384 × 216 pixels. Le processeur est partagé par plusieurs processus. La qualité dynamique est arrêtée pour les mesures.

Les appels et les triangles sont des moyennes par image du parcours. Les durées sont des médianes en millisecondes. La soumission mesure l’appel complet côté JavaScript, y compris les blocages éventuels du pilote. La durée GL provient de la requête EXT_disjoint_timer_query_webgl2. Le temps complet inclut l’attente du dessin. La dernière colonne isole le temps de préparation et de restauration des masques par image, reflet compris. Les trois durées se chevauchent.

| Scène | Profil | Appels | Triangles | Soumission JS | GL logiciel | Complet | Masque JS |
|---|---|---:|---:|---:|---:|---:|---:|
| Vesta-6 C | Bas | 643 → 526 | 506 605 → 301 957 | 26,3 → 22,9 | 2 277,1 → 1 593,9 | 2 314,3 → 1 680,0 | 1,2 |
| Colonie | Bas | 615 → 399 | 732 915 → 427 366 | 26,9 → 27,5 | 2 823,4 → 2 355,1 | 2 861,6 → 2 400,3 | 3,7 |
| Alcor | Bas | 436 → 328 | 650 159 → 248 052 | 19,7 → 25,7 | 1 459,6 → 1 284,5 | 1 493,6 → 1 387,7 | 1,3 |
| Vesta-6 C | Moyen | 1 583 → 1 323 | 1 324 780 → 924 159 | 49,6 → 29,1 | 1 288,7 → 870,2 | 1 327,8 → 951,7 | 2,2 |
| Colonie | Moyen | 1 431 → 1 065 | 2 058 272 → 1 235 879 | 112,8 → 119,2 | 5 356,9 → 4 115,5 | 5 453,2 → 4 367,5 | 14,6 |
| Alcor | Moyen | 1 069 → 868 | 1 783 373 → 646 365 | 155,2 → 96,5 | 4 136,9 → 2 595,9 | 4 385,9 → 2 793,9 | 5,5 |
| Vesta-6 C | Élevé | 1 583 → 1 323 | 1 324 780 → 924 159 | 46,2 → 72,6 | 4 298,4 → 4 182,8 | 4 349,5 → 4 263,9 | 3,1 |
| Colonie | Élevé | 1 431 → 1 065 | 2 059 352 → 1 236 959 | 100,5 → 83,4 | 9 570,8 → 7 609,0 | 9 723,1 → 7 744,9 | 9,6 |
| Alcor | Élevé | 1 069 → 869 | 1 783 381 → 646 372 | 30,1 → 42,2 | 2 766,4 → 2 268,5 | 2 853,0 → 2 295,2 | 3,2 |

Sur les neuf séries pondérées également, le filtre retire en moyenne 21,2 % des appels et 46,1 % des triangles soumis. Les 135 paires sont identiques sur les quatre composantes de chaque pixel. Les 90 reflets sont rendus à la même cadence dans les deux parcours. Les 225 passes de sélection incluent les caméras principales et les miroirs.

Le [relevé détaillé](V226_VISIBILITE_INTERIEURE.json) fournit les p95 et p99, les échantillons GL valides, le pic de mémoire JavaScript indiqué par Chromium, les textures et géométries enregistrées, le nombre de secteurs et les durées de préparation. Sur quinze valeurs, les p95 et p99 coïncident avec la plus grande mesure. Le temps de création commence avec l’ouverture du lieu et se termine après la première mise à jour. La première soumission synchronisée à froid est comptée à part. Les tableaux de matrices temporaires atteignent au maximum 102,4 Kio. Les deux variantes partagent les mêmes ressources. Le pic mémoire de la page ne permet donc pas d’isoler le coût de ces tableaux.

Ces mesures indiquent le travail soumis et la charge de ce banc logiciel. Les performances GPU physique, la VRAM du pilote et le coût sur téléphone restent à mesurer. La comparaison emploie compare_benchmarks.py de NextGen Contextual Tech 1.9.0. Les contrôles portent sur le nombre d’appels, les triangles, la cadence des reflets, la restauration des états et l’image, sans seuil de temps lié à cette machine.

### Autres contrôles

- Le sélecteur seul, sur la caméra principale en profil bas, prend en médiane 0,1 ms sur C, 0,4 ms dans la colonie et 0,3 ms sur l’Alcor. Chaque lieu fait l’objet de trois essais de 80 passages de préparation puis 192 mesures sur une oscillation de ±0,18 radian, sans soumettre d’image. Sur 576 mesures par lieu, les p95 atteignent respectivement 4,6, 8,5 et 1,6 ms, les p99 27,6, 23,2 et 4,5 ms. Les suspensions du processus pendant les autres rendus logiciels entrent dans le chronométrage.
- Une passe supplémentaire de cinq paires par endroit en qualité basse sur le pont A et dans la ruche donne dix images sans écart. Les moyennes passent de 477 à 447 appels et de 186 584 à 129 775 triangles sur A, puis de 873 à 469 appels et de 5 724 765 à 3 075 956 triangles dans la ruche. Le temps médian de dessin complet augmente sur ce court passage du pont A, de 1 107,9 à 1 228,2 ms. Il diminue dans la ruche de 20 109 à 18 921,3 ms.
- Sur le chapitre 2, une lecture supplémentaire compare les cartes d’ombre PCF de la torche indépendamment de l’image finale. Les cinq positions sont rejouées en 512 × 512 et en 1 024 × 1 024. Sur 6 553 600 texels, dont 4 991 910 portent une profondeur, aucun octet ne change. Les dix rendus couleur de ce contrôle en 320 × 180 restent aussi identiques.
- Pour chaque niveau, la première mission alimente le récepteur, puis affiche Lindholm et Zielinski. Les six images de casque sont identiques sur les quatre composantes du tampon RGBA16F. Sur les trois profils, Lindholm passe de 571 408 à 349 088 triangles. Zielinski passe de 564 242 à 196 298 en 256 × 192 et de 700 076 à 332 132 en 320 × 240. Le signal se coupe quand le second Marine est à terre. Le parcours séparé au clavier confirme l’alimentation, le changement de canal et l’arrêt par la touche E.
- Les 17 tests dédiés couvrent notamment les huit coins des boîtes occultées parmi 6 000 cas aléatoires, les portes mobiles, une paroi vitrée, les vrais fichiers GLB des deux corps humains et du guerrier et la conservation des alertes hors champ. Le second chapitre reproduit le même cri, le même déplacement et l’alerte du second drone avec le filtre activé ou désactivé. Les 246 tests de régression des intérieurs, équipements, lumières, personnages et armes passent.

### Reproduire

Depuis la racine du projet, après installation des dépendances de `tools/spee-preview`, avec un serveur local qui sert la sortie compilée. Définir `BASE_URL`, `PLAYWRIGHT_MODULE` et `CHROMIUM` selon le poste.

```sh
node --test tools/spee-preview/verify-interior-visibility.mjs
WIDTH=384 HEIGHT=216 SAMPLES=5 TRIALS=3 WARMUP=2 LEVELS=0,1,2 SCENES=C,colony,alcor node tools/spee-preview/verify-interior-visibility-browser.mjs .qa/spee-interior
WIDTH=384 HEIGHT=216 SAMPLES=5 TRIALS=1 WARMUP=1 LEVELS=0 SCENES=A,hive node tools/spee-preview/verify-interior-visibility-browser.mjs .qa/spee-compartments
for essai in 1 2 3
do
  WIDTH=384 HEIGHT=216 MASK_PROBE=1 LEVELS=0 SCENES=C,colony,alcor node tools/spee-preview/verify-interior-visibility-browser.mjs .qa/spee-selection-$essai
done
WIDTH=320 HEIGHT=180 SAMPLES=5 TRIALS=1 WARMUP=1 LEVELS=1,2 SCENES=colony SHADOW_PROBE=1 node tools/spee-preview/verify-interior-visibility-browser.mjs .qa/spee-shadow-depth
node tools/spee-preview/verify-monitor-browser.mjs .qa/spee-receiver
LEVELS=0,1,2 SCENES=monitor node tools/spee-preview/verify-interior-visibility-browser.mjs .qa/spee-monitor
```

## Sources et choix

Le moteur reste Three.js r180, WebGL 2, sous licence MIT. Les API publiques de [Frustum](https://threejs.org/docs/pages/Frustum.html), [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) et [SkinnedMesh](https://threejs.org/docs/pages/SkinnedMesh.html) ont été contrôlées avec les sources locales du moteur. Les décisions de projection des ombres et d’envoi des matrices tiennent compte de `WebGLShadowMap.js`, `WebGLRenderer.js` et `WebGLObjects.js` dans cette version.

Pour choisir les techniques, le bénéfice, la confiance, l’effort et le risque reçoivent chacun une note de 1 à 5. Le rapport bénéfice × confiance / (effort + risque) sert à classer les pistes.

| Technique | Notes dans cet ordre | Priorité |
|---|---|---:|
| Volumes opaques existants | 5, 4, 2, 2 | 5 |
| Secteurs et lots existants | 5, 5, 3, 2 | 5 |
| Enveloppes articulées | 4, 4, 3, 2 | 3,2 |
| Découpage par portes fermées | 2, 1, 3, 5 | 0,25 |

Les vitrages, conduits et passages ouverts justifient d’écarter le dernier découpage. Les requêtes d’occultation matérielles synchrones sont également écartées pour éviter de bloquer la scène. Les niveaux de détail existants des visages, silhouettes et armes sont conservés.
