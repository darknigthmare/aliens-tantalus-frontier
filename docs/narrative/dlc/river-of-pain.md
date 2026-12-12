# Alien : Fleuve de la Douleur — bible de reprise du 26 novembre 2026

[Retour à l'index des DLC](../DLC_INDEX_20261126.md)

## PASS11 du 12 décembre 2026 — seize lieux en jeu

Le [jeu](../../../dlc/fleuve-de-la-douleur/visual-v1/JOUER.html) montre le poste des opérations sous la pluie, le couloir habité, les bornes d’arcade, la chambre d’isolement, le laboratoire, les cartes des prospecteurs, les rayonnages du quai et les conduites du sous-sol. Les huit études antérieures rejoignent ces huit nouveaux lieux en fond de scène. La caméra, l’alimentation électrique et les objets au premier plan déterminent ce que le joueur en voit.

Le filtre **Fond peint en jeu** de la [bible](../../../dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html) retrouve les seize fiches. Le jeu conserve ses 116 sprites. Parmi les 279 fiches de la bible, 136 ont un visuel propre, une seule dispose d’une image de contexte et 142 restent sans image. Ces études interprètent les données locales du projet. Les [contrôles](../../development/RIVER_OF_PAIN_SPRITE_QA.md) couvrent les départs de chaque salle sans certifier le roman ni le parcours intégral.

## PASS10 du 12 décembre 2026 — du sas aux pompes

La [bible interactive](../../../dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html) ajoute **huit études de lieux**. L’arrivée relie l’aire d’atterrissage, le sas et la coursive centrale. Le réfectoire et la buanderie montrent la vie quotidienne. Les archives, le garage et la station de pompage détaillent les espaces de travail. Ces vues suivent les repères du jeu. Le garage montre le pont roulant et la voie de service, avec le tracteur hors champ.

La [galerie](../../../dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html) ajoute **huit sprites pour 33 emplacements décoratifs**. Le cadran de la salle électrique reste lisible devant les câbles. Le modèle de collision et les 40 placements physiques des familles couvertes restent inchangés.

Le jeu dispose de **116 sprites** et la bible de **16 illustrations réservées à la production**. Sur 279 fiches, 128 ont une image propre et **151 attendent encore un visuel dédié**, dont 42 lieux et 42 objets. Une fiche dispose seulement d’une vue de contexte. Les 150 autres n’ont aucune image. Les décors en couches, les animations et la comparaison canonique 1:1 restent à vérifier séparément.

## PASS9 du 12 décembre 2026 — cadrans, tasses, grilles et câbles

Quatre nouveaux sprites remplacent les tracés de **39 éléments du décor**. La colonie compte six cadrans, six tasses, treize grilles d’aération et quatorze chemins de câbles concernés. Leurs proportions, leurs ancrages et leur ordre de dessin restent ceux du jeu. Les surfaces sont des interprétations des dessins Canvas.

La [bible structurée](../../../dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json) suit **279 fiches**, dont **167 sans image dédiée** et **166 sans aucune image**. Le jeu dispose de 108 sprites. La bible contient également huit illustrations. Les [preuves de production](../../../dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json) consignent les 39 tests de source et 432 contrôles dans Chromium. Les vérifications spécifiques de placement couvrent les quatre objets sur ordinateur et mobile. Le parcours complet et la comparaison canonique 1:1 restent ouverts.

## PASS8 du 10 décembre 2026 — antenne, conduite et câble

Le registre courant contient **104 sprites runtime et huit illustrations de bible**. Trois nouveaux originaux remplacent les corps décoratifs d’antenne, de conduite coudée et de câble : **21 consommateurs décoratifs** dans les données natives. L’unique conduite physique reste intégralement native. Le halo et la couleur de phase de l’antenne sont conservés par le renderer. Le modèle source et les neuf archives historiques sont inchangés.

La [bible structurée courante](../../../dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json) suit toujours **279 fiches**, dont **171 sans image dédiée** et **170 sans aucune image**. Les trois PNG sont des adaptations de silhouettes Canvas définies par le projet ; aucune certification globale 1:1 n’est ajoutée. Les [prompts et empreintes](../../../dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json) distinguent cette nouvelle preuve de chaque lot antérieur. Les états interactifs, la physique, les entrées, la lumière, la carte et les sauvegardes restent natifs.

La preuve actuelle passe **39/39 tests Node et 390/390 contrôles Chromium**, avec 104 PNG décodés et 47 captures. Les résultats détaillés sont consignés dans le [suivi visuel courant](../../../dlc/fleuve-de-la-douleur/visual-v1/README.md). Les départs de salles importés pour observer les corps sont déclarés ; ils ne constituent pas une traversée complète de la colonie. Les sujets encore absents ou seulement partiels demeurent ouverts dans la bible.

## Périmètre et version

**Source examinée : 0.9.0-candidate.1 + packs visuels.** Module autonome récupéré ; raccord et 42 sprites fusionnés dans main selon snapshot, 28 props sur branche distincte.

47 lieux ; 64 connexions /128 seuils ; 16 chapitres ; 49 objectifs +6 détours ; 14 profils ; 93 entrées documentaires.

Ces comptes reprennent la définition de la version source : états de scène, pièces physiques, inspections, occurrences de frames et images uniques sont comptés séparément.

## Publication et raccord au jeu

Module et 42 sprites fusionnés dans main ; 28 props supplémentaires en PR #66, soit 70 PNG sur cette branche.

[PR #60](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/60) · [PR #62](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/62) · [PR #66](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/66)

Chemins repérés : `dlc/fleuve-de-la-douleur/`, `archives/river-of-pain/`.

## Décisions à préserver

Cette fiche applique les exigences `D01`, `D02`, `D03`, `D04`, `D05`, `D06`, `D07`, `D08`, `D09`, `D13`, `D18`, `D19`, `D20`, `D21`, `D22` du [registre commun](../DLC_INDEX_20261126.md#exigences-issues-des-discussions). Leur portée est une demande de production et de qualité, pas l'affirmation que leur réalisation est achevée.

## Déjà documenté dans la source

- Types de seuil/support ; pistes sans portes isolées ; 44 props gênants déplacés.
- Corrections Russ/Brackett, Luisa/Newt et transmission Hidalgo.
- Anne/Newt désarmées ; M240/grenades facultatifs = adaptation.
- Plans reconstruits ; texte intégral non confronté.

## Écarts concrets encore ouverts

- **RIVER-OF-PAIN-01** — Séquences hors-colonie, certains personnages et équipements absents.
- **RIVER-OF-PAIN-02** — Unité médicale observable, sans chirurgie jouable.
- **RIVER-OF-PAIN-03** — Apparences source vectorielles : les packs plus récents doivent remplacer cette lecture historique.

## Reprise artistique et intégration

1. Intégrer/comparer les 28 props déjà produits avant génération ; conserver 42 sprites déjà fusionnés.
2. Raccorder les assets à leur scène, pas globalement à chaque type de prop.

Pour chaque asset, renseigner un identifiant stable, la référence et sa scène, la tenue/l'état, le fichier et son empreinte, le pivot et l'échelle, puis le propriétaire du raccord. Conserver les états **absent → candidat → admis → chargé → raccordé → observé en jeu**. La correction d'une pose ne change pas le collider, la sauvegarde ni le destin narratif du personnage. La règle de priorité est la couverture réellement manquante au commit courant, après comparaison des manifests et des PR ci-dessus.

## Production commune précisée par les discussions

Les décisions `D18` à `D22` complètent le contrat commun : PNG indépendant par asset ou pose, profil latéral 2D et direction artistique Tantalus ; identité, tenue et variante conservées ; galerie et archive vérifiables. Associer une référence visuelle contextualisée lorsque disponible. Un résultat de recherche non ouvert reste une piste. Chaque continuité et chaque version gardent leur provenance ; les états d’IA propres aux castes restent à relier à des comportements réellement présents. Ces exigences ne certifient ni la couverture, ni un raccord encore absent.

## Documents examinés

- `README.md` — contenu lu.
- `docs/CODEX_LEVEL_DESIGN.md` — contenu lu.

## Qualification

Les données décrivent les sources récupérées et les documents d'intégration cités. Aucun test gameplay n'a été relancé pour rédiger cette fiche. L'existence d'un document, d'un PNG ou d'une archive ne prouve pas sa jouabilité ni une fidélité 1:1.

La cible demeure `1:1` ; l'état de qualification reste `exact:false` et `canonExact:false` tant que la comparaison spécifique n'est pas acquise. Une adaptation identifiée conserve son étiquette.
