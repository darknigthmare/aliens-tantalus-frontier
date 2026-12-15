# Fleuve de la Douleur — bible détaillée

[Ouvrir la bible HTML](BIBLE_FLEUVE_DOULEUR.html) pour rechercher une identité, une salle, un équipement ou un manque, filtrer les huit domaines et consulter les placements.

- [Version Markdown](BIBLE_FLEUVE_DOULEUR.md) : fiches détaillées et tableaux.
- [Données JSON](BIBLE_FLEUVE_DOULEUR.json) : identifiants, états, coordonnées, sources et métadonnées.
- [Notes éditoriales](EDITORIAL_NOTES.json) : compléments sourcés et distinctions de continuité.
- [Registre des illustrations](PRODUCTION_ASSETS.json) : images de production réservées à la bible, avec fichiers, références, interprétations et provenance de génération.

## PASS25 du 15 décembre 2026 — trois rangements, six emplacements

Dans la [bible](BIBLE_FLEUVE_DOULEUR.html), choisir **Mobilier de rangement · PASS25** sous **État des images**. Le lien de chaque vignette ouvre le dessin original. **Emplacements du dessin** indique pour chaque exemplaire la salle, le repère et les coordonnées du jeu. Ce volet existe aussi pour les autres décors disposant d’un placement illustré.

Dans la salle de briefing, le [coffret fermé](../assets/prop-briefing-case.png) repose au sol devant l’[étagère vide](../assets/prop-briefing-shelf.png). Quatre [casiers fermés](../assets/prop-storage-cabinet.png) complètent le mobilier. Les PNG reprennent la palette de la [caisse existante](../assets/prop-crate.png). Les détails de fabrication sont des interprétations visuelles pour le jeu.

**112 fiches de mobilier et d’accessoires sur 112** possèdent une image de leur sujet. Le registre distingue les 95 fiches illustrées dans le jeu et les 17 fiches illustrées uniquement dans la bible. Les trois dessins portent le total à **193 sprites en jeu** et à **271 fiches sur 279** illustrées tous domaines confondus. Les huit autres fiches restent ouvertes. Le [journal des générations](../GENERATION_LOG.json) conserve les tentatives antérieures et les empreintes des originaux. La fidélité artistique 1:1 reste à vérifier.

## PASS18 du 14 décembre 2026 — les trois courses

Dans la [bible](BIBLE_FLEUVE_DOULEUR.html), choisir le filtre **Course** puis ouvrir **Revoir le mouvement** sur la fiche d’Anne ou de Newt. La liste s’ouvre sur la première course. Pour Newt, **Course après la chute** montre la deuxième tenue. **Pose suivante** permet de distinguer la suspension des poses 1 et 3 du contact au sol des poses 2 et 4. Le lecteur applique la hauteur et le décalage vertical du jeu. Sa cadence reste fixe.

Dans **Comparer les tenues**, les quatre paires de course s’ajoutent aux dix postures déjà disponibles. Les champs `runCycles` et `groundClearance` du [JSON](BIBLE_FLEUVE_DOULEUR.json) décrivent respectivement les séquences par tenue et la hauteur des pieds au-dessus du sol pendant la suspension.

Les **douze sprites** proviennent des douze poses de marche fournies dans le projet. Le [journal](../GENERATION_LOG.json) consigne les références, empreintes et choix entre versions. Le jeu réunit **190 sprites** et le lecteur montre **onze séquences de quatre poses**. Les fiches représentant leur sujet restent au nombre de **268 sur 279**. Les foulées sont des interprétations. L’inclinaison du buste, les bras, les plis et le côté de la bretelle en miroir restent à comparer. Aucune fidélité 1:1 n’est certifiée.

## PASS17 du 14 décembre 2026 — lecture des mouvements

Dans le [lecteur](BIBLE_FLEUVE_DOULEUR.html), sélectionner **Marche accroupie**, puis ouvrir **Revoir le mouvement** sur la fiche d’Anne ou de Newt. Le menu permet de choisir une marche debout ou accroupie. La lecture se lance sur demande. **Pose suivante** arrête la lecture et avance d’un dessin. **Miroir** montre la présentation gauche du jeu. Le trait horizontal indique la hauteur des appuis. Chaque dessin s’ouvre aussi en PNG.

Le lecteur rassemble **huit séquences de quatre poses** avec les deux marches d’escalier de Brackett et Paris. Pour Newt, **Comparer les tenues** comporte maintenant dix paires. La cadence de la démonstration est fixe. Le moteur, lui, tient compte du déplacement.

Les huit images supplémentaires portent le total à **178 sprites**. Anne reprend sa [pose basse](../assets/anne-crouch-right.png). Les deux tenues de Newt utilisent leurs dessins de pas précédents. Le [journal](../GENERATION_LOG.json) donne les sources, mesures et variantes retenues. Le nombre de fiches représentant leur sujet reste de **268 sur 279**. Les traits, l’alternance des appuis et les détails asymétriques restent à comparer. Aucune correspondance 1:1 n’est certifiée.

## PASS16 du 14 décembre 2026 — comparer les tenues de Newt

Dans le [lecteur](BIBLE_FLEUVE_DOULEUR.html), choisir **Comparer les tenues** pour afficher simultanément les versions du chapitre 7 et des chapitres 15 et 16. Le sélecteur propose huit postures. Un clic sur chaque silhouette ouvre le PNG original.

Le [JSON](BIBLE_FLEUVE_DOULEUR.json) associe les huit paires sous « wardrobeComparison ». Les marches debout se trouvent sous « walkCycle » et « lateWalkCycle ». Les deux appuis accroupis de chaque tenue se trouvent sous « crouchWalkCycles ». Pour les quatre personnages, la bible recense désormais **5 marches de quatre poses** et **2 marches accroupies de deux poses**. Le nombre de fiches avec représentation du sujet reste de **268 sur 279**.

Les dix nouveaux sprites sont des adaptations des dessins du jeu. Les six postures de la tenue tardive reprennent chacune le PNG correspondant de début de colonie. Les quatre dessins de marche basse partent de la [pose initiale](../assets/newt-crouch-right.png) ou de la [pose tardive](../assets/newt-late-crouch-right.png). Le [journal](../GENERATION_LOG.json) conserve les empreintes des sources, les deux essais remplacés et les mesures d’ancrage. La bretelle, les pieds et la continuité du visage restent à examiner. Aucune correspondance 1:1 n’est certifiée.

## PASS15 du 14 décembre 2026 — les cycles de marche

Dans le [lecteur](BIBLE_FLEUVE_DOULEUR.html), le filtre **Cycle de marche** réunit Anne, Newt, Brackett et Paris. La rubrique « walkCycle » du JSON conserve les quatre identifiants dans l’ordre de lecture, la limite de phase de la tenue de Newt et les restrictions de parcours. La [galerie](../GALLERY.html) présente chaque PNG entier, dont la nouvelle [pose basse d’Anne](../assets/anne-crouch-right.png).

**17 nouvelles poses** portent le registre à **160 sprites**. Les quatre personnages disposaient déjà d’une silhouette. Le nombre de fiches illustrées reste donc de **268 sur 279**. Les 97 illustrations documentaires et les 47 fonds sont inchangés.

Les quatre références proviennent des silhouettes debout du projet. Pour chaque pose, le [journal de génération](../GENERATION_LOG.json) conserve la référence, ses empreintes, les dimensions, les limites alpha et le point d’appui. Les variations de mains, de visage et de tissu restent à comparer. Le miroir gauche et les poses intermédiaires ne certifient aucune fidélité 1:1.

## PASS14 du 13 décembre 2026 — les quatorze portraits

**268 des 279 fiches** possèdent une image de leur sujet. Les 11 fiches sans visuel dédié relèvent de l’armement ou de son rangement. Le [registre](PRODUCTION_ASSETS.json) réunit 97 études, dont 7 nouvelles planches de deux portraits, soit 19 151 285 octets supplémentaires. Le [menu](../JOUER.html) affiche chaque moitié séparément à partir de sept copies identiques aux originaux. Les 143 sprites et les 47 fonds restent distincts.

Dans le [lecteur](BIBLE_FLEUVE_DOULEUR.html), le filtre **Portrait au menu** isole les 14 fiches. Chacune indique le côté de la planche, la référence de tenue et les éléments inventés. Les sept planches juxtaposent des études individuelles sans décrire une rencontre. Les traits et les couleurs restent à vérifier. Aucune de ces études ne vaut certification 1:1 ni intégration d’un personnage dans la campagne.

| Planche | À gauche | À droite |
| --- | --- | --- |
| [Prospection](production/portraits-prospection-study-v1.png) | Otto Finch | Curtis Finch |
| [La garnison](production/portraits-garnison-study-v1.png) | Sergent Coughlin | Soldat Stamovich |
| [Équipe de quart](production/portraits-quart-study-v1.png) | Sergent Marvin Draper | Yousseff |
| [Recherche](production/portraits-recherche-study-v1.png) | Dr Reese | Dr Hidalgo |
| [Arrivées](production/portraits-arrivees-study-v1.png) | Samantha Monet | Tressa |
| [Récupération spatiale](production/portraits-recuperation-study-v1.png) | Jernigan | Landers |
| [À bord](production/portraits-equipage-study-v1.png) | Fleet | Moore |

Le filtre **Décor repositionné** regroupe 34 fiches pour 50 ajustements dans 32 salles. Le [détail des contrôles](../README.md) précise le seuil de recouvrement et ses limites.

## PASS13 du 13 décembre 2026 — costumes et références

La [bible](BIBLE_FLEUVE_DOULEUR.html) compte **254 fiches avec une image de leur sujet**, **14 avec une étude de tenue uniquement** et **11 sans illustration**, sur 279 fiches. Les onze dernières concernent l’armement ou son rangement. Le [registre de production](PRODUCTION_ASSETS.json) contient 90 images. Les 143 sprites du jeu restent inchangés.

| Filtre | Résultat | Portée |
| --- | ---: | --- |
| Tenue sur mannequin | 14 fiches | Études originales de vêtements, sans portrait |
| Référence Aliens 1986 V115 | 3 fiches | Images existantes du projet, contrôlées par empreinte |
| Décor repositionné | 31 fiches | 45 positions de dessin ajustées dans 30 salles |
| Sans image du sujet | 25 fiches | 14 portraits et les 11 fiches sans illustration |

Les tenues originales occupent 37 978 943 octets. Les frères Finch se distinguent par [le ciré jaune d’Otto](production/costume-otto-finch-study-v1.png) et [la salopette de Curtis](production/costume-curtis-finch-study-v1.png). La [tenue de Tressa](production/costume-tressa-study-v1.png) et le [blouson de Moore](production/costume-moore-study-v1.png) distinguent la cabine de descente du poste de quart. Chaque étude précise les choix de couleur, de coupe et d’accessoires. La présence d’un mannequin anonyme conserve le statut de portrait manquant.

La [tenue d’audience de Ripley](production/reference-ripley-v115.png), le [gilet de terrain de Burke](production/reference-burke-v115.png) et la [vue de l’engin de manutention vide](production/reference-p5000-v115.png) reprennent trois images du [registre V115](../../../../docs/development/aliens-1986-sprites-v115/manifest.json), soit 4 732 483 octets. Ces vues identifient les sujets. Les vêtements de l’hôpital et la présence du véhicule dans le roman restent à documenter. Les images n’ajoutent aucun acteur ou engin au parcours.

## PASS12 du 13 décembre 2026 — repères de lecture

**251 fiches sur 279** ont désormais une image de leur sujet. La [galerie](../GALLERY.html) contient 143 sprites et le [registre](PRODUCTION_ASSETS.json) contient 73 études de production, soit 204 555 168 octets. Sur ces études, 47 sont également utilisées en jeu. Les copies de diffusion conservent les octets d’origine et restent hors du décompte des nouveaux dessins.

| Domaine | Fiches illustrées | Fiches à illustrer |
| --- | ---: | ---: |
| Personnages et créatures | 29 | 16 |
| Lieux | 52 | 0 |
| Armes et équipements | 19 | 8 |
| Accessoires et mobilier | 109 | 3 |
| Véhicules | 4 | 1 |
| Vaisseaux | 5 | 0 |
| Terrains et matériaux | 31 | 0 |
| Planètes et satellites | 2 | 0 |

Les **35 vues nouvelles** comprennent les 29 nouveaux décors, la [Terre depuis la station](production/earth-study-v1.png) et cinq intérieurs hors parcours. Les salles de récupération, la cabine de descente et l’hôpital orbital restent indépendants de la carte de la colonie.

Les **14 planches nouvelles** comprennent treize études à quatre sujets et une [étude de navette](production/sheet-canot-study-v1.png) à quatre vues. Les 52 fiches des planches collectives indiquent la position de leur vignette, dans l’ordre de lecture. La [planche des reliefs](production/sheet-mineraux-study-v1.png) rapproche le gravier, les ornières, la résine et une nervure minérale. Les textures répétables et les raccords en jeu restent à produire.

Les 28 fiches encore ouvertes comprennent seize personnages, onze éléments liés à l’armement et un engin dont la présence dans le texte reste à vérifier. Les études proposent des formes et des couleurs. Aucune fiche ne certifie une fidélité 1:1.

## PASS11 du 12 décembre 2026 — les fonds en jeu

Le filtre **Fond peint en jeu** regroupe seize lieux. La fiche de chacun porte un lien vers la copie chargée dans la [version visuelle](../JOUER.html). Les 16 copies conservent les octets des études. Les 116 sprites et leurs ancres restent inchangés.

Huit nouvelles études de 1 672 × 941 pixels montrent les opérations, le couloir résidentiel, les loisirs, la chambre d’isolement, le laboratoire, le bureau des prospecteurs, les réserves et la galerie de service. Le registre conserve les repères du jeu, le texte de génération, les dimensions, les empreintes et les limites de chaque composition.

Les 24 illustrations totalisent 64 562 173 octets. Sur 279 fiches, **136 ont un visuel dédié**. Une autre n’a qu’une vue de contexte. Les 142 fiches restantes n’ont aucune image. Il reste 34 lieux sans illustration propre parmi les 52 salles. Une étude de lieu représente une seule composition et ne documente pas chacun des angles ou événements du roman.

## PASS10 du 12 décembre 2026

Les **279 fiches** décrivent 547 placements d’objets, 118 détails de phase et 128 portails pour 64 connexions. Les **116 sprites** du jeu correspondent à **112 fiches**. Plusieurs poses d’un même personnage peuvent figurer sur une seule fiche.

Les **16 illustrations de production** totalisent **42 150 169 octets**. Elles apparaissent sur 17 fiches, dont 16 avec un sujet principal. La tour Uplink donne un contexte à la terrasse des antennes, qui attend toujours sa propre vue. Au total, **151 fiches attendent une image dédiée** et **150 n’ont encore aucune image**.

Les huit nouveaux lieux reprennent les repères du modèle de la colonie. Le registre conserve pour chacun le chemin, l’empreinte et les identifiants des objets dans `data.js`. Les couleurs, le mobilier et la perspective sont interprétés. Les vues restent dans la bible. Les fonds du jeu et leurs couches de parallaxe restent à produire.

La récupération spatiale est datée du **16 mai 2179**. Moore reste au poste de pilotage, séparé du groupe qui descend. Le **pistolet-grappin de la navette** et les **bras de capture de la baie** sont deux éléments distincts. La **Terre vue depuis Gateway** est un cadre orbital documentaire, séparé de **LV-426, lune de Hadley’s Hope**.

Les scènes spatiales et Gateway ne sont pas connectées à la colonie par une porte. Les dimensions du modèle sont des choix du projet, pas des mesures officielles. L’exhaustivité du roman intégral et la fidélité exacte de chaque visuel ne sont pas certifiées.

## Reconstruction

Depuis la racine du dépôt :

```sh
node scripts/build-river-of-pain-bible.mjs
```

Le générateur relit le modèle, les notes, le manifeste runtime, le registre de production et les PNG présents. Il vérifie les identifiants, sources, couvertures de placement, signatures PNG, SHA-256 et admission exacte des illustrations, puis reconstruit JSON, Markdown et HTML.

La première reconstruction locale utilisait 78 PNG après une sauvegarde distante pendant l’interruption. La reconstruction courante vérifie les 116 sprites et les 16 études. Leurs signatures, SHA-256, tailles et dimensions ont été relus et vérifiés. Aucun asset ne conserve de dimension globale ou de taille inconnue dans cette édition. Cette vérification des fichiers reste distincte d’une validation artistique ou d’un parcours en jeu.

## Illustrations de production

Le registre référence uniquement des PNG effectivement livrés dans `production/`. Une tentative sans fichier récupéré reste décrite parmi les manquants et ne devient pas un asset. Le lot d’essais M41A/M240 du 26 novembre 2026 a été refusé par le service ; aucun PNG exploitable n’a été récupéré pour ces entrées. La tentative de génération du Xénomorphe adulte a également été bloquée et n’a fourni aucun fichier image.

| Illustration livrée | Sujet principal | Contexte associé |
| --- | --- | --- |
| [Jonesy](production/jonesy-study-v1.png) | `rop:personnages:jonesy` | — |
| [Medlab](production/medlab-study-v1.png) | `rop:lieux:med` | — |
| [Daihotai](production/daihotai-study-v1.png) | `rop:vehicules:daihotai-reference` | — |
| [Épave](production/derelict-study-v1.png) | `rop:vaisseaux:prop-wreck` | — |
| [Terrain rocheux](production/exterior-terrain-study-v1.png) | `rop:terrains:material-exterior` | — |
| [Tour Uplink](production/uplink-study-v1.png) | `rop:props:colony-uplink-tower` | `rop:lieux:aerial` |
| [Surface de LV-426](production/lv426-surface-study-v1.png) | `rop:planetes:lv426` | `rop:terrains:material-exterior` |
| [Serre](production/greenhouse-study-v1.png) | `rop:lieux:greenhouse` | — |
| [Aire d’atterrissage](production/pad-study-v1.png) | `rop:lieux:pad` | — |
| [Sas des arrivants](production/airlock-study-v1.png) | `rop:lieux:airlock` | — |
| [Coursive centrale](production/concourse-study-v1.png) | `rop:lieux:concourse` | — |
| [Réfectoire](production/mess-study-v1.png) | `rop:lieux:mess` | — |
| [Salle des archives](production/records-study-v1.png) | `rop:lieux:records` | — |
| [Station de pompage](production/pump-study-v1.png) | `rop:lieux:pump` | — |
| [Buanderie](production/wash-study-v1.png) | `rop:lieux:wash` | — |
| [Garage des prospecteurs](production/garage-study-v1.png) | `rop:lieux:garage` | — |

Jonesy utilise la version finale sur fond opaque ; les essais de détourage rejetés restent dans l’historique de génération. Pour Daihotai, l’épave et Uplink, les silhouettes principales sont entières au seuil alpha 16 ; quelques pixels faibles en périphérie restent signalés. Ces découpes sont des illustrations de production, sans validation de leur emploi comme sprites.

Chaque entrée contient un identifiant `prod-…`, un chemin PNG concret, un titre, un type d’étude, des cibles `rop:…`, les sources utilisées et les faits qu’elles établissent, les interprétations, la chronologie, les mesures du fichier, le prompt exact et la revue visuelle. Une échelle physique non établie reste `null` ; une illustration de scène ne reçoit pas artificiellement une ancre de sol.

| Champ | Contrat |
| --- | --- |
| `kind` | `character_study`, `environment_study`, `vehicle_study`, `ship_study`, `terrain_study`, `world_study` ou `equipment_study` |
| `targets` | Objets `{recordId, role}` ; rôle `subject` pour le sujet principal, `context` pour un contexte associé |
| `sourceIds` et `sourceClaims` | Références connues et objets `{sourceId, claim}` décrivant les seuls faits établis |
| `interpretations` et `chronology` | Choix de représentation et période explicitement qualifiés |
| `sha256`, `bytes`, `pixels` | Empreinte, taille et dimensions mesurées puis revérifiées par le générateur |
| `generation` | `{tool, createdOn, prompt, referenceUrls}` ; date réelle au format `AAAA-MM-JJ`, URLs de référence si utilisées |
| `scale` | `null` ou description avec `officialMeasurements: false` |
| `validation` | `{visual, fidelity1to1, notes}` ; revue `pending` ou `reviewed_with_limitations`, fidélité `not_certified` |
| `usage` | `bible_only` |

Les champs `assets` et `status.integration` des fiches continuent à décrire le runtime. Les champs `productionAssets` et `productionStatus` décrivent les illustrations documentaires. Une image de contexte est identifiée comme telle ; elle ne clôt pas les besoins propres au sujet de la fiche.

La provenance de génération conserve les prompts exacts, les références HTTPS publiques, les identifiants d’essais stables et leur historique. Un `parentAttemptId` renvoie à une entrée de cet historique. Les chemins locaux transitoires de sortie ou de références ne font pas partie du registre ; le validateur les refuse. Le fichier canonique et son SHA-256 identifient l’image effectivement livrée.

Les filtres distinguent sprites en jeu, fonds peints en jeu, illustrations de production, sujet illustré en production, absence de sprite en jeu, absence d’image du sujet et absence de toute image. Le compteur « sans aucune image » inclut uniquement les fiches sans PNG runtime et sans illustration associée. Le compteur « sans image du sujet » inclut les fiches sans PNG runtime et sans illustration de production au rôle `subject` ; il conserve donc les fiches illustrées uniquement en contexte parmi les manquants dédiés.

## Validation et distribution

Définition, PNG présent, intégration sélective et validation en jeu restent distincts. Un élément listé ne devient pas jouable par cette documentation.

Le générateur, les documents de ce dossier, le registre et ses illustrations sont des sources de production exclues du build public. Chaque nouveau chemin est admis individuellement dans `visualSourceFiles` de `scripts/river-of-pain-manifest.json`. Les images de ce registre n’entrent pas dans `visualAssets` ou `runtimeFiles`. Le générateur exige l’égalité entre les PNG déclarés et leurs chemins admis, puis contrôle les fichiers réels. Les archives v0.9, sauvegardes, dialogues et collisions ne sont pas réécrits.

Le HTML utilise une pagination de 20 fiches et des images chargées à la demande. La recette historique des 279 fiches et des huit premières illustrations a validé **29 contrôles sur 29** dans Chromium 143, sans erreur JavaScript : compteurs, pagination, filtres runtime/production/sujet, filtre `dedicated-missing`, quatre cas de la fiche `aerial`, décodage des huit images et consultation des métadonnées. Les captures d’ensemble et du Medlab en 1280 × 900, ainsi que celle de Jonesy en 390 × 844, ont été relues sans débordement. Une revue indépendante a également vérifié les fichiers, l’admission source et les rôles sujet/contexte. La validation artistique et le parcours en jeu conservent leurs états propres.
