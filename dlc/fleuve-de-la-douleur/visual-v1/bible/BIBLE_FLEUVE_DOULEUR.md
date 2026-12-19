# Fleuve de la Douleur — bible de production détaillée

Révision 2026-12-15.25 · Base récupérée 0.9.0-candidate.1

Profils humains et créatures natifs, lieux, props et placements, équipements, mobilité, matériaux et mondes du DLC récupéré, avec les manquants identifiés dans les sources consultées.

## État de production

**279 fiches**, **193 sprites en jeu**, **5 marches en quatre poses**, **3 marches accroupies en quatre poses**, **3 courses en quatre poses**, **47 lieux avec fond peint**, **97 illustrations de production**, **14 portraits au menu sur 7 planches**, **8 fiches sans image du sujet**, **8 fiches sans aucune image**, **47 salles**, **64 connexions**, **113 familles de props**, **547 placements** et **118 détails de phase**.

Définition, génération, intégration et validations restent distinctes. Les fiches distinguent les sprites des copies d’études utilisées en arrière-plan dans la version visuelle. Aucun statut de fidélité 1:1 n’est certifié.

| Domaine | Fiches | Avec sprite en jeu | Avec illustration de production | Sujet illustré en production | Sans image du sujet | Sans aucune image |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Personnages et créatures | 45 | 28 | 17 | 17 | 0 | 0 |
| Lieux | 52 | 0 | 52 | 52 | 0 | 0 |
| Armes et équipements | 27 | 15 | 4 | 4 | 8 | 8 |
| Props et mobilier | 112 | 95 | 17 | 17 | 0 | 0 |
| Véhicules | 5 | 1 | 4 | 4 | 0 | 0 |
| Vaisseaux | 5 | 1 | 4 | 4 | 0 | 0 |
| Terrains et matériaux | 31 | 2 | 29 | 29 | 0 | 0 |
| Planètes et satellites | 2 | 0 | 2 | 2 | 0 | 0 |

## Continuité

- **15 mars 2173** : Naissance de Newt ; cette variante se distingue de l’enfant de la campagne 2179. (R1).
- **2 avril 2173** : Scène collective après la naissance au centre de loisirs ; les tenues de cette époque ne valident pas automatiquement celles de 2179. (R1).
- **16 mai 2179** : Séquence de récupération spatiale de la navette de Ripley, distincte de la carte coloniale. (R1).
- **10 juin 2179** : Arrivée de Brackett ; Newt a six ans à cette date. (R1).
- **Campagne adaptée 2179** : Seize chapitres originaux dans le DLC récupéré. Dialogues, itinéraires et raccourcis ne constituent pas une reproduction scène par scène. (S1, R1, R5).

## Limites documentaires

- Le roman intégral et tous les plans officiels n’ont pas été consultés ; exhaustivité canonique complète non certifiée.
- PNG présent ne signifie pas animation complète, intégration dans tous les états ou fidélité 1:1.
- Les dimensions du modèle sont des choix du projet sauf preuve indépendante.
- La bible documente des contenus manquants sans les injecter au runtime.
- Les anciens rapports v0.9 restent historiques.
- Les PNG ont été relus par le générateur local : SHA-256, signature, taille et dimensions contrôlés. Cela ne certifie pas leur fidélité visuelle.

## Règles de raccordement

- Porte rattachée à une structure visible.
- Approche et arrivée dégagées.
- Seuil et destination cohérents.
- Scènes spatiales séparées.
- Passage d’escorté et voie de civière préservés.

Le HTML propose filtres et aperçus. Le JSON conserve toutes les coordonnées, connexions et métadonnées.

## Personnages et créatures

### Demian Brackett

Identifiant : `rop:personnages:brackett`

Capitaine de la garnison, personnage jouable.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** interprétation ; visage non décrit par les sources consultées Grade attesté ; traits du visage et uniforme précis restent à recouper.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Jouable. Capitaine · garnison coloniale. Arme de base : M41A. Quatre phases de marche mains libres dans les escaliers pendant le transfert. Les pas suivent la progression du personnage. Toute image manquante rétablit la marche native.

**Localisation :** Aire d’atterrissage ; Garage des prospecteurs ; Contrôle colonial ; Accès au processeur un ; Hangar scientifique

**Dimensions et ancrage :** {"modelHeight":87,"bodyScale":1.1,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [brackett-stowed-right](../assets/brackett-stowed-right.png) — 1024 × 1536, pose stowed, ancre 500/1516 ; [brackett-crouch-stowed-right](../assets/brackett-crouch-stowed-right.png) — 1207 × 1303, pose crouch, ancre 586/1257 ; [brackett-crouch-pulse-right](../assets/brackett-crouch-pulse-right.png) — 1207 × 1303, pose crouch, ancre 580/1260 ; [brackett-idle-pulse-right](../assets/brackett-idle-pulse-right.png) — 1024 × 1536, pose idle, ancre 505/1512 ; [brackett-walk1-right](../assets/brackett-walk1-right.png) — 1024 × 1536, pose walk1, ancre 496.6/1509 ; [brackett-walk2-right](../assets/brackett-walk2-right.png) — 1024 × 1536, pose walk2, ancre 519.8/1494 ; [brackett-walk3-right](../assets/brackett-walk3-right.png) — 1024 × 1536, pose walk3, ancre 484.8/1508 ; [brackett-walk4-right](../assets/brackett-walk4-right.png) — 1024 × 1536, pose walk4, ancre 505.2/1501

**Production documentaire :** no_production_image.

**À compléter :**

- Course spécifique, transitions et marche accroupie à produire. Vérifier l’alternance des appuis et la continuité du visage. Les autres déplacements conservent le dessin natif.
- Accroupissement avec M240, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder ; les poses accroupies immobiles avec M41A ou mains vides possèdent leurs PNG propres.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Julisa Paris

Identifiant : `rop:personnages:paris`

Lieutenant Paris, personnage jouable.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** interprétation ; aucune ressemblance avec une comédienne audio revendiquée Conserver grade et identité propres ; un visage de comédienne audio ne constitue pas une preuve.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Jouable. Marine · garnison coloniale. Arme de base : M41A. Quatre phases de marche mains libres dans les escaliers pendant le transfert. Les pas suivent la progression du personnage. Toute image manquante rétablit la marche native.

**Localisation :** Aire d’atterrissage ; Infirmerie ; Laboratoire de la Compagnie

**Dimensions et ancrage :** {"modelHeight":82,"bodyScale":0.91,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [paris-stowed-right](../assets/paris-stowed-right.png) — 1024 × 1536, pose stowed, ancre 490/1523 ; [paris-crouch-stowed-right](../assets/paris-crouch-stowed-right.png) — 1207 × 1303, pose crouch, ancre 560/1265 ; [paris-crouch-pulse-right](../assets/paris-crouch-pulse-right.png) — 1207 × 1303, pose crouch, ancre 560/1267 ; [paris-idle-pulse-right](../assets/paris-idle-pulse-right.png) — 1024 × 1536, pose idle, ancre 485/1522 ; [paris-walk1-right](../assets/paris-walk1-right.png) — 1024 × 1536, pose walk1, ancre 490.9/1493 ; [paris-walk2-right](../assets/paris-walk2-right.png) — 1024 × 1536, pose walk2, ancre 483.5/1490 ; [paris-walk3-right](../assets/paris-walk3-right.png) — 1024 × 1536, pose walk3, ancre 482.3/1503 ; [paris-walk4-right](../assets/paris-walk4-right.png) — 1024 × 1536, pose walk4, ancre 476.5/1512

**Production documentaire :** no_production_image.

**À compléter :**

- Course spécifique, transitions et marche accroupie à produire. Vérifier l’alternance des appuis et la continuité du visage. Les autres déplacements conservent le dessin natif.
- Accroupissement avec M240, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder ; les poses accroupies immobiles avec M41A ou mains vides possèdent leurs PNG propres.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Anne Jorden

Identifiant : `rop:personnages:anne`

Prospectrice, mère de Newt.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** cheveux bouclés attestés ; teinte et tenue interprétées Cheveux bouclés documentés ; équipement et tenue de campagne à préciser.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Jouable. Prospectrice · Hadley’s Hope. Arme de base : aucune. Quatre phases de marche mains libres sur le terrain et dans les escaliers. La touche C permet de se baisser. Le pas accroupi comporte quatre poses et garde le rythme du déplacement. Maintenir Maj en avançant debout pour courir. Les poses 1 et 3 montrent la suspension. Les poses 2 et 4 marquent le contact au sol. La course dépend du rythme et du souffle restant. Les pas suivent la progression du personnage. Toute image manquante rétablit la marche native.

**Localisation :** Logement des Jorden ; Bureau des prospecteurs ; Infirmerie

**Dimensions et ancrage :** {"modelHeight":79,"bodyScale":1,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [anne-idle-right](../assets/anne-idle-right.png) — 1024 × 1536, pose idle, ancre 517/1532 ; [anne-walk1-right](../assets/anne-walk1-right.png) — 1024 × 1536, pose walk1, ancre 467.7/1513 ; [anne-walk2-right](../assets/anne-walk2-right.png) — 1024 × 1536, pose walk2, ancre 492.1/1510 ; [anne-walk3-right](../assets/anne-walk3-right.png) — 1024 × 1536, pose walk3, ancre 497/1511 ; [anne-walk4-right](../assets/anne-walk4-right.png) — 1024 × 1536, pose walk4, ancre 509.8/1514 ; [anne-crouch-right](../assets/anne-crouch-right.png) — 1024 × 1536, pose crouch, ancre 485/1421 ; [anne-sneak1-right](../assets/anne-sneak1-right.png) — 1254 × 1254, pose sneak1, ancre 614/1181 ; [anne-sneak2-right](../assets/anne-sneak2-right.png) — 1254 × 1254, pose sneak2, ancre 523.2/1230 ; [anne-sneak3-right](../assets/anne-sneak3-right.png) — 1254 × 1254, pose sneak3, ancre 563.8/1169 ; [anne-sneak4-right](../assets/anne-sneak4-right.png) — 1254 × 1254, pose sneak4, ancre 568.4/1211 ; [anne-run1-right](../assets/anne-run1-right.png) — 1536 × 1024, pose run1, ancre 779.2/950 ; [anne-run2-right](../assets/anne-run2-right.png) — 1024 × 1536, pose run2, ancre 427/1475 ; [anne-run3-right](../assets/anne-run3-right.png) — 1024 × 1536, pose run3, ancre 492.9/1193 ; [anne-run4-right](../assets/anne-run4-right.png) — 1024 × 1536, pose run4, ancre 482.8/1504

**Production documentaire :** no_production_image.

**À compléter :**

- Transitions entre marche, course et position basse à produire. Vérifier l’alternance des appuis et la continuité du visage.
- Accroupissement immobile disponible. Interaction, blessure et franchissement à produire.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Rebecca « Newt » Jorden

Identifiant : `rop:personnages:newt`

Rebecca Jorden, enfant jouable dans les conduits.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R3](https://necaonline.com/2016/08/aliens-30th-anniversary-rescuing-newt-deluxe-action-figure-2-pack/), [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/), [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** silhouette inspirée du film/licence ; pas de casque de Hicks dans cette époque Tenue et salissures selon phase. Le casque de Hicks appartient à une scène ultérieure, exclue de cette variante.

**Chronologie :** Six ans en juin 2179. Distinguer cette variante du nouveau-né de 2173.

**Jeu :** Jouable. Habitat · conduits. Arme de base : aucune. Quatre phases de marche mains libres sur le terrain et dans les escaliers. Au chapitre 7, Newt porte ses deux bretelles. Aux chapitres 15 et 16, son pull et sa salopette sont couverts de poussière. La bretelle détachée du dessin natif reste à comparer entre les quatorze poses. La touche C permet de se baisser. Le pas accroupi comporte quatre poses et garde le rythme du déplacement. Maintenir Maj en avançant debout pour courir. Les poses 1 et 3 montrent la suspension. Les poses 2 et 4 marquent le contact au sol. La course dépend du rythme et du souffle restant. Les pas suivent la progression du personnage. Toute image manquante rétablit la marche native.

**Localisation :** Bureau des prospecteurs ; Logement des Jorden ; Cache des conduits

**Dimensions et ancrage :** {"modelHeight":51,"bodyScale":0.78,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [newt-idle-right](../assets/newt-idle-right.png) — 887 × 1774, pose idle, ancre 453/1766 ; [newt-crouch-right](../assets/newt-crouch-right.png) — 1102 × 1428, pose crouch, ancre 540/1391 ; [newt-walk1-right](../assets/newt-walk1-right.png) — 1024 × 1536, pose walk1, ancre 472.5/1514 ; [newt-walk2-right](../assets/newt-walk2-right.png) — 1024 × 1536, pose walk2, ancre 520.8/1517 ; [newt-walk3-right](../assets/newt-walk3-right.png) — 1024 × 1536, pose walk3, ancre 488.5/1517 ; [newt-walk4-right](../assets/newt-walk4-right.png) — 1024 × 1536, pose walk4, ancre 481/1508 ; [newt-late-idle-right](../assets/newt-late-idle-right.png) — 1024 × 1536, pose idle, ancre 498/1531 ; [newt-late-walk1-right](../assets/newt-late-walk1-right.png) — 1024 × 1536, pose walk1, ancre 473.3/1513 ; [newt-late-walk2-right](../assets/newt-late-walk2-right.png) — 1024 × 1536, pose walk2, ancre 521.1/1518 ; [newt-late-walk3-right](../assets/newt-late-walk3-right.png) — 1024 × 1536, pose walk3, ancre 489.4/1517 ; [newt-late-walk4-right](../assets/newt-late-walk4-right.png) — 1024 × 1536, pose walk4, ancre 483/1508 ; [newt-late-crouch-right](../assets/newt-late-crouch-right.png) — 1024 × 1536, pose crouch, ancre 516/1515 ; [newt-late-sneak1-right](../assets/newt-late-sneak1-right.png) — 1024 × 1536, pose sneak1, ancre 487.1/1325 ; [newt-late-sneak2-right](../assets/newt-late-sneak2-right.png) — 1024 × 1536, pose sneak2, ancre 397.6/1360 ; [newt-sneak1-right](../assets/newt-sneak1-right.png) — 1024 × 1536, pose sneak1, ancre 478.2/1353 ; [newt-sneak2-right](../assets/newt-sneak2-right.png) — 1024 × 1536, pose sneak2, ancre 362.8/1383 ; [newt-sneak3-right](../assets/newt-sneak3-right.png) — 1254 × 1254, pose sneak3, ancre 626/1133 ; [newt-sneak4-right](../assets/newt-sneak4-right.png) — 1254 × 1254, pose sneak4, ancre 578.4/1199 ; [newt-late-sneak3-right](../assets/newt-late-sneak3-right.png) — 1254 × 1254, pose sneak3, ancre 609/1176 ; [newt-late-sneak4-right](../assets/newt-late-sneak4-right.png) — 1254 × 1254, pose sneak4, ancre 598.4/1177 ; [newt-run1-right](../assets/newt-run1-right.png) — 1536 × 1024, pose run1, ancre 807.5/994 ; [newt-run2-right](../assets/newt-run2-right.png) — 1024 × 1536, pose run2, ancre 467.9/1467 ; [newt-run3-right](../assets/newt-run3-right.png) — 1024 × 1536, pose run3, ancre 477/1229 ; [newt-run4-right](../assets/newt-run4-right.png) — 1024 × 1536, pose run4, ancre 461.4/1505 ; [newt-late-run1-right](../assets/newt-late-run1-right.png) — 1536 × 1024, pose run1, ancre 805.8/1005 ; [newt-late-run2-right](../assets/newt-late-run2-right.png) — 1024 × 1536, pose run2, ancre 461.5/1466 ; [newt-late-run3-right](../assets/newt-late-run3-right.png) — 1024 × 1536, pose run3, ancre 475.2/1198 ; [newt-late-run4-right](../assets/newt-late-run4-right.png) — 1024 × 1536, pose run4, ancre 470.5/1510

**Production documentaire :** no_production_image.

**À compléter :**

- Transitions entre marche, course et position basse à produire. Vérifier l’alternance des appuis et la continuité du visage.
- Interaction, blessure et franchissement à produire. Vérifier la forme et le côté de la bretelle flottante sur les poses tardives.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Russ Jorden

Identifiant : `rop:personnages:russ`

Russell « Russ » Jorden, prospecteur.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

**Apparence :** apparence fatiguée attestée ; détails du visage interprétés

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Logement des Jorden

**Dimensions et ancrage :** {"modelHeight":86,"bodyScale":1.08,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [russ-idle-right](../assets/russ-idle-right.png) — 1024 × 1536, pose idle, ancre 500/1529

**Production documentaire :** no_production_image.

**À compléter :**

- Variantes intacte et retour médical à établir sans confondre leurs événements.
- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Dr Theodora Komiskey

Identifiant : `rop:personnages:komiskey`

Médecin de la colonie.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** silhouette petite et trapue, boucles brunes et yeux bleus attestés ; blouse interprétée Silhouette petite et trapue, boucles brunes et yeux bleus à conserver.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Aire d’atterrissage

**Dimensions et ancrage :** {"modelHeight":71,"bodyScale":1.42,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [komiskey-idle-right](../assets/komiskey-idle-right.png) — 1024 × 1536, pose idle, ancre 484/1533

**Production documentaire :** no_production_image.

**À compléter :**

- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Luisa

Identifiant : `rop:personnages:luisa`

Enfant distincte de Newt, suivie avec une synthèse secondaire.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [S4](https://www.avpcentral.com/demian-brackett)

**Apparence :** enfant distincte de Newt ; apparence provisoire non attestée

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Bureau des prospecteurs

**Dimensions et ancrage :** {"modelHeight":53,"bodyScale":0.78,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [luisa-idle-right](../assets/luisa-idle-right.png) — 1024 × 1536, pose idle, ancre 510/1532

**Production documentaire :** no_production_image.

**À compléter :**

- Recouper apparence et scènes sur une source primaire du roman.
- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Colon du bloc C

Identifiant : `rop:personnages:civilian`

Colon original des interactions locales.

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** personnage de gameplay

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Réfectoire

**Dimensions et ancrage :** {"modelHeight":80,"bodyScale":1,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [civilian-idle-right](../assets/civilian-idle-right.png) — 1024 × 1536, pose idle, ancre 490/1520

**Production documentaire :** no_production_image.

**À compléter :**

- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Dr Mori

Identifiant : `rop:personnages:mori`

Scientifique de la recherche de la Compagnie.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** silhouette provisoire, visage non authentifié

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Hangar scientifique

**Dimensions et ancrage :** {"modelHeight":81,"bodyScale":0.9,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [mori-idle-right](../assets/mori-idle-right.png) — 1024 × 1536, pose idle, ancre 507/1529

**Production documentaire :** no_production_image.

**À compléter :**

- Préserver son rôle spécifique ; ne pas fusionner avec Komiskey.
- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Tim Jorden

Identifiant : `rop:personnages:tim`

Frère de Newt, famille Jorden.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Enfant de la famille Jorden, attesté ; tenue et visage interprétés.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Logement des Jorden

**Dimensions et ancrage :** {"modelHeight":61,"bodyScale":0.85,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [tim-idle-right](../assets/tim-idle-right.png) — 1024 × 1536, pose idle, ancre 514/1524

**Production documentaire :** no_production_image.

**À compléter :**

- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Al Simpson

Identifiant : `rop:personnages:simpson`

Administrateur de la colonie.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Administrateur attesté ; dialogue, tenue et poste local interprétés.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Contrôle colonial

**Dimensions et ancrage :** {"modelHeight":84,"bodyScale":1.16,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [simpson-idle-right](../assets/simpson-idle-right.png) — 1024 × 1536, pose idle, ancre 491/1530

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer la scène administrative à l’extrait de 2179.
- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Greg Hansard

Identifiant : `rop:personnages:hansard`

Ingénieur en chef cité dans l’extrait.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Ingénieur en chef attesté ; dialogue, tenue et poste local interprétés.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Distribution électrique

**Dimensions et ancrage :** {"modelHeight":86,"bodyScale":1.05,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [hansard-idle-right](../assets/hansard-idle-right.png) — 1024 × 1536, pose idle, ancre 509/1528

**Production documentaire :** no_production_image.

**À compléter :**

- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Joel

Identifiant : `rop:personnages:joel`

Infirmier de la scène médicale.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Infirmier mince attesté ; visage, tenue et état en 2179 interprétés. Mince et à peau sombre dans l’extrait ; la palette historique #be9f85 ne valide pas cette caractéristique.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Infirmerie

**Dimensions et ancrage :** {"modelHeight":86,"bodyScale":0.82,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [joel-idle-right](../assets/joel-idle-right.png) — 1024 × 1536, pose idle, ancre 500/1531

**Production documentaire :** no_production_image.

**À compléter :**

- Revoir modèle et PNG sur ce point. Cette fiche ne retouche pas les octets historiques.
- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Bronagh Flaherty

Identifiant : `rop:personnages:bronagh`

Cuisinière de la colonie citée dans l’extrait.

**Provenance :** identite_roman_apparence_partiellement_interpretee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Cuisinière attestée ; visage, tenue et état en 2179 interprétés.

**Chronologie :** Variante 2179. Un passage situé en 2173 ne valide pas automatiquement la tenue ou la scène de 2179.

**Jeu :** Personnage de scène/contact ; un portrait ne crée pas une campagne jouable.

**Localisation :** Réfectoire

**Dimensions et ancrage :** {"modelHeight":79,"bodyScale":1.1,"units":"unites_logiques_du_rendu_pas_centimetres"}

**État :** génération = png_present ; intégration = png_selectif_repli_natif_pour_etats_absents ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [bronagh-idle-right](../assets/bronagh-idle-right.png) — 1024 × 1536, pose idle, ancre 500/1535

**Production documentaire :** no_production_image.

**À compléter :**

- Cycles de marche/course et transitions complets absents du registre PNG.
- Accroupissement, interaction, blessure, franchissement et actions d’arme applicables à produire puis raccorder.
- Comparer visage, costume, proportions et détails asymétriques aux références de la période.

**Contrôles attendus :**

- Un PNG entier par pose, avec la bonne identité.
- Conserver pieds, proportions et attaches d’équipement.
- Vérifier les états animés et la sauvegarde/reprise.

### Iona Vale

Identifiant : `rop:personnages:vale`

Maintenance de l’habitat

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure short, outil tools, palette #658b89. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Coursive résidentielle

**Dimensions et ancrage :** {"modelHeight":93,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [vale-idle-right](../assets/vale-idle-right.png) — 1014 × 1551, pose idle, ancre 510/1548

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Malik Rhee

Identifiant : `rop:personnages:rhee`

Cuisine collective

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure cap, outil mug, palette #ab9066. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Réfectoire

**Dimensions et ancrage :** {"modelHeight":96,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [rhee-idle-right](../assets/rhee-idle-right.png) — 1024 × 1536, pose idle, ancre 490/1533

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Vera Arden

Identifiant : `rop:personnages:arden`

Soins de proximité

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure tied, outil tablet, palette #b2c6ba. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Infirmerie

**Dimensions et ancrage :** {"modelHeight":99,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [arden-idle-right](../assets/arden-idle-right.png) — 1024 × 1536, pose idle, ancre 477.5/1520

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Arun Becker

Identifiant : `rop:personnages:becker`

Archivage des relevés

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure short, outil tablet, palette #7385a0. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Salle des archives

**Dimensions et ancrage :** {"modelHeight":102,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [becker-idle-right](../assets/becker-idle-right.png) — 1024 × 1536, pose idle, ancre 472.5/1521

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Solène Ferris

Identifiant : `rop:personnages:ferris`

Manutention du fret

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure cap, outil tools, palette #b59258. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Magasin de fret

**Dimensions et ancrage :** {"modelHeight":93,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [ferris-idle-right](../assets/ferris-idle-right.png) — 1024 × 1536, pose idle, ancre 495/1526

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Nils Corban

Identifiant : `rop:personnages:corban`

Relais des transmissions

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure short, outil tablet, palette #648995. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Relais de communications

**Dimensions et ancrage :** {"modelHeight":96,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [corban-idle-right](../assets/corban-idle-right.png) — 1024 × 1536, pose idle, ancre 504.5/1531

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Ezra Hale

Identifiant : `rop:personnages:hale`

Atelier des prospecteurs

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure cap, outil tools, palette #aa7961. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Garage des prospecteurs

**Dimensions et ancrage :** {"modelHeight":99,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [hale-idle-right](../assets/hale-idle-right.png) — 1024 × 1536, pose idle, ancre 490.5/1504

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Mei Doran

Identifiant : `rop:personnages:doran`

Maintenance biomédicale

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure tied, outil tablet, palette #85a59b. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Atelier biomédical

**Dimensions et ancrage :** {"modelHeight":102,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [doran-idle-right](../assets/doran-idle-right.png) — 1024 × 1536, pose idle, ancre 470.5/1499

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Lina Sato

Identifiant : `rop:personnages:sato`

Lingerie de service

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure tied, outil linen, palette #958799. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Buanderie

**Dimensions et ancrage :** {"modelHeight":93,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [sato-idle-right](../assets/sato-idle-right.png) — 1024 × 1536, pose idle, ancre 485.5/1518

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Tomas Bell

Identifiant : `rop:personnages:bell`

Entretien des loisirs

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure short, outil tools, palette #82985e. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Centre de loisirs

**Dimensions et ancrage :** {"modelHeight":96,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [bell-idle-right](../assets/bell-idle-right.png) — 1024 × 1536, pose idle, ancre 475/1519

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Rosa Kent

Identifiant : `rop:personnages:kent`

Accueil des arrivants

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure tied, outil tablet, palette #9b8464. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Coursive centrale

**Dimensions et ancrage :** {"modelHeight":99,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [kent-idle-right](../assets/kent-idle-right.png) — 1024 × 1536, pose idle, ancre 502/1514

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Anton Voss

Identifiant : `rop:personnages:voss`

Relevés des prospecteurs

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Profil original : coiffure short, outil tablet, palette #879aa3. Aucune identité de roman revendiquée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Résident mobile, phases 0 à 1. Échanges : Votre poste et votre matériel ; Les passages du secteur.

**Localisation :** Bureau des prospecteurs

**Dimensions et ancrage :** {"modelHeight":102,"units":"unites_logiques_du_rendu"}

**État :** génération = png_present ; intégration = png_idle_selectif_repli_natif_en_mouvement ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [voss-idle-right](../assets/voss-idle-right.png) — 1024 × 1536, pose idle, ancre 487/1513

**Production documentaire :** no_production_image.

**À compléter :**

- Marche et transitions vers le refuge à produire ; seul état fixe en PNG.
- Posture de peur et interaction métier sans double outil.

**Contrôles attendus :**

- Conserver le bon accessoire ; retirer son doublon natif uniquement quand le PNG est dessiné.
- Nom et chemin restent propres au résident.

### Otto Finch

Identifiant : `rop:personnages:otto-finch`

Prospecteur, l’un des frères Finch.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Traits et couleurs proposés par le projet. Le ciré jaune tombe au-dessus du genou. Une sacoche brune en bandoulière et des bottes à semelle ocre évoquent les sorties sous la pluie.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/prospection.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Otto Finch — Le ciré de prospection

![Otto Finch — Le ciré de prospection](production/costume-otto-finch-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-otto-finch-study-v1` ; 1024 × 1536 ; 2676237 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Le ciré jaune tombe au-dessus du genou. Une sacoche brune en bandoulière et des bottes à semelle ocre évoquent les sorties sous la pluie.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Prospection — Otto Finch et Curtis Finch

**Emplacement sur la planche** · à gauche.

![Prospection — Otto Finch et Curtis Finch](production/portraits-prospection-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-prospection-study-v1` ; 1774 × 887 ; 2621152 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Les boucles rousses et la barbe d’Otto reprennent les tons du ciré jaune. Le casque à lampe et les taches de rousseur distinguent Curtis.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Curtis Finch

Identifiant : `rop:personnages:curtis-finch`

Prospecteur distinct d’Otto.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Traits et couleurs proposés par le projet. Le plastron vert à poches contraste avec le pull côtelé couleur rouille. La loupe du casque et les gants clairs distinguent cette proposition de celle d’Otto.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/prospection.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Curtis Finch — Salopette et casque de terrain

![Curtis Finch — Salopette et casque de terrain](production/costume-curtis-finch-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-curtis-finch-study-v1` ; 1024 × 1536 ; 2680846 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Le plastron vert à poches contraste avec le pull côtelé couleur rouille. La loupe du casque et les gants clairs distinguent cette proposition de celle d’Otto.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Prospection — Otto Finch et Curtis Finch

**Emplacement sur la planche** · à droite.

![Prospection — Otto Finch et Curtis Finch](production/portraits-prospection-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-prospection-study-v1` ; 1774 × 887 ; 2621152 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Les boucles rousses et la barbe d’Otto reprennent les tons du ciré jaune. Le casque à lampe et les taches de rousseur distinguent Curtis.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Sergent Coughlin

Identifiant : `rop:personnages:coughlin`

Marine de la garnison.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Petit et corpulent ; traits fins et tenue à préciser. Le mannequin trapu porte une veste vert bouteille serrée à la taille. Le pantalon ample se resserre au-dessus des bottines.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/garnison.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Sergent Coughlin — La veste courte

![Sergent Coughlin — La veste courte](production/costume-coughlin-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-coughlin-study-v1` ; 1024 × 1536 ; 2807112 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Le mannequin trapu porte une veste vert bouteille serrée à la taille. Le pantalon ample se resserre au-dessus des bottines.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — La garnison — Sergent Coughlin et Soldat Stamovich

**Emplacement sur la planche** · à gauche.

![La garnison — Sergent Coughlin et Soldat Stamovich](production/portraits-garnison-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-garnison-study-v1` ; 1774 × 887 ; 2671114 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Les épaules larges de Coughlin contrastent avec le visage étroit de Stamovich. La vue de face permet difficilement de juger le profil du nez de ce dernier.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Soldat Stamovich

Identifiant : `rop:personnages:stamovich`

Marine de la garnison.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Mince, pâle, nez aquilin ; tenue détaillée à documenter. Sur la silhouette élancée, les manches vertes prolongent les épaules grises. Le pantalon se termine par un revers court sur la chaussure noire.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/garnison.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Soldat Stamovich — La chemise bicolore

![Soldat Stamovich — La chemise bicolore](production/costume-stamovich-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-stamovich-study-v1` ; 1024 × 1536 ; 2581479 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Sur la silhouette élancée, les manches vertes prolongent les épaules grises. Le pantalon se termine par un revers court sur la chaussure noire.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — La garnison — Sergent Coughlin et Soldat Stamovich

**Emplacement sur la planche** · à droite.

![La garnison — Sergent Coughlin et Soldat Stamovich](production/portraits-garnison-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-garnison-study-v1` ; 1774 × 887 ; 2671114 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Les épaules larges de Coughlin contrastent avec le visage étroit de Stamovich. La vue de face permet difficilement de juger le profil du nez de ce dernier.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Sergent Marvin Draper

Identifiant : `rop:personnages:marvin-draper`

Marine identifié dans le chapitre 7.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Traits et couleurs proposés par le projet. Une veste ouverte laisse voir le col ocre. La casquette pliée glissée sous la patte d’épaule et le pli du pantalon donnent une allure soignée.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/quart.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Sergent Marvin Draper — Le col roulé ocre

![Sergent Marvin Draper — Le col roulé ocre](production/costume-marvin-draper-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-marvin-draper-study-v1` ; 1024 × 1536 ; 2715691 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Une veste ouverte laisse voir le col ocre. La casquette pliée glissée sous la patte d’épaule et le pli du pantalon donnent une allure soignée.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Équipe de quart — Sergent Marvin Draper et Yousseff

**Emplacement sur la planche** · à gauche.

![Équipe de quart — Sergent Marvin Draper et Yousseff](production/portraits-quart-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-quart-study-v1` ; 1774 × 887 ; 2647040 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Le col ocre de Draper souligne sa barbe grise. Les cheveux courts et le foulard bleu de Yousseff dégagent le col de la combinaison.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Yousseff

Identifiant : `rop:personnages:yousseff`

Membre de la garnison cité dans l’extrait.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Traits et couleurs proposés par le projet. Les manches retroussées laissent voir le tricot clair. Un foulard bleu au col et des chaussures de toile ivoire éclaircissent la silhouette vert sauge.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/quart.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Yousseff — La combinaison de service

![Yousseff — La combinaison de service](production/costume-yousseff-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-yousseff-study-v1` ; 1024 × 1536 ; 2769206 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Les manches retroussées laissent voir le tricot clair. Un foulard bleu au col et des chaussures de toile ivoire éclaircissent la silhouette vert sauge.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Équipe de quart — Sergent Marvin Draper et Yousseff

**Emplacement sur la planche** · à droite.

![Équipe de quart — Sergent Marvin Draper et Yousseff](production/portraits-quart-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-quart-study-v1` ; 1774 × 887 ; 2647040 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Le col ocre de Draper souligne sa barbe grise. Les cheveux courts et le foulard bleu de Yousseff dégagent le col de la combinaison.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Dr Reese

Identifiant : `rop:personnages:reese`

Chercheur de la Compagnie.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Traits et couleurs proposés par le projet. Une blouse longue à boutonnage décentré couvre le pantalon gris. Deux crayons signalent la poche de poitrine.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/recherche.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Dr Reese — La blouse ivoire

![Dr Reese — La blouse ivoire](production/costume-reese-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-reese-study-v1` ; 1024 × 1536 ; 2650605 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Une blouse longue à boutonnage décentré couvre le pantalon gris. Deux crayons signalent la poche de poitrine.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Les chercheurs — Dr Reese et Dr Hidalgo

**Emplacement sur la planche** · à gauche.

![Les chercheurs — Dr Reese et Dr Hidalgo](production/portraits-recherche-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-recherche-study-v1` ; 1774 × 887 ; 2815011 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Des lunettes fines soulignent le regard de Reese. La chevelure sombre et bouclée de Hidalgo contraste avec le pull moutarde.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Dr Hidalgo

Identifiant : `rop:personnages:hidalgo`

Chercheur distinct de Mori et Reese.

**Provenance :** personnage_atteste_extrait_roman. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Traits et couleurs proposés par le projet. Le manteau bleu usé reste ouvert sur un pull moutarde et un pantalon clair. Les lunettes accrochées à la poche permettent de distinguer la silhouette de celle de Reese.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/recherche.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Dr Hidalgo — Le manteau de travail bleu

![Dr Hidalgo — Le manteau de travail bleu](production/costume-hidalgo-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-hidalgo-study-v1` ; 1024 × 1536 ; 2741764 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R5).

**Interprétations :**

- Le manteau bleu usé reste ouvert sur un pull moutarde et un pantalon clair. Les lunettes accrochées à la poche permettent de distinguer la silhouette de celle de Reese.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Les chercheurs — Dr Reese et Dr Hidalgo

**Emplacement sur la planche** · à droite.

![Les chercheurs — Dr Reese et Dr Hidalgo](production/portraits-recherche-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-recherche-study-v1` ; 1774 × 887 ; 2815011 octets.

**Sources :** [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R5).

**Interprétations :**

- Des lunettes fines soulignent le regard de Reese. La chevelure sombre et bouclée de Hidalgo contraste avec le pull moutarde.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Samantha Monet

Identifiant : `rop:personnages:monet`

Identité du registre historique, sans profil individuel.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Traits et couleurs proposés par le projet. Gilet matelassé brique, pull à grosses mailles et pantalon de denim indigo. La sacoche et les bottines en cuir reprennent les tons chauds du gilet.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/arrivees.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Samantha Monet — Une tenue civile

![Samantha Monet — Une tenue civile](production/costume-monet-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-monet-study-v1` ; 1024 × 1536 ; 2755340 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre du projet mentionne cette identité. L’extrait associé ne fournit pas une référence graphique complète. (R1).

**Interprétations :**

- Gilet matelassé brique, pull à grosses mailles et pantalon de denim indigo. La sacoche et les bottines en cuir reprennent les tons chauds du gilet.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Arrivées — Samantha Monet et Tressa

**Emplacement sur la planche** · à gauche.

![Arrivées — Samantha Monet et Tressa](production/portraits-arrivees-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-arrivees-study-v1` ; 1774 × 887 ; 2830171 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R1).

**Interprétations :**

- Les cheveux roux de Samantha Monet reprennent la couleur du gilet. Le casque à micro de Tressa et les sangles claires évoquent le poste de pilotage.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Ellen Ripley

Identifiant : `rop:personnages:ripley`

Personnage de la récupération et de Gateway.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Visage, costume précis et couleurs à documenter. La chemise claire et le pantalon taille haute correspondent à l’audience de Gateway dans la collection V115. La couchette et l’hôpital demandent chacun une tenue différente.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** salvage_shuttle ; orbital_medical

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Ripley — audience à Gateway · référence de projet V115

![Ripley — audience à Gateway · référence de projet V115](production/reference-ripley-v115.png)

**Rôle :** référence du projet Aliens 1986 V115. **Fichier :** `prod-reference-ripley-v115` ; 1024 × 1536 ; 1492531 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le récit situe cette identité à Gateway. La tenue représentée provient de la collection visuelle Aliens 1986 du projet. (R1).

**Interprétations :**

- La chemise claire et le pantalon taille haute correspondent à l’audience de Gateway dans la collection V115. La couchette et l’hôpital demandent chacun une tenue différente.

**Chronologie :** Référence comparative du projet Aliens 1986. Son emploi dans la séquence du roman reste à vérifier.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Cette copie conserve les octets du visuel V115. La comparaison concerne le sujet représenté, sans attestation de scène ni nouvelle intégration en jeu.

**À compléter :**

- Profil en jeu, PNG runtime et états propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Carter Burke

Identifiant : `rop:personnages:burke`

Personnage lié à Gateway.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Visage, costume précis et couleurs à documenter. La chemise à carreaux et le gilet beige appartiennent à la tenue de terrain V115. La tenue de visite à Gateway reste à documenter séparément.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** orbital_medical

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Burke — gilet et chemise de terrain · référence de projet V115

![Burke — gilet et chemise de terrain · référence de projet V115](production/reference-burke-v115.png)

**Rôle :** référence du projet Aliens 1986 V115. **Fichier :** `prod-reference-burke-v115` ; 1024 × 1536 ; 1592804 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le récit situe cette identité à Gateway. La tenue représentée provient de la collection visuelle Aliens 1986 du projet. (R1).

**Interprétations :**

- La chemise à carreaux et le gilet beige appartiennent à la tenue de terrain V115. La tenue de visite à Gateway reste à documenter séparément.

**Chronologie :** Référence comparative du projet Aliens 1986. Son emploi dans la séquence du roman reste à vérifier.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Cette copie conserve les octets du visuel V115. La comparaison concerne le sujet représenté, sans attestation de scène ni nouvelle intégration en jeu.

**À compléter :**

- Profil en jeu, PNG runtime et états propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Jonesy

Identifiant : `rop:personnages:jonesy`

Chat de Ripley ; acteur animal distinct des créatures hostiles.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R21](https://www.sideshow.com/collectibles/alien-ellen-ripley-hot-toys-902230), [R22](https://reactormag.com/jonesy-versus-the-big-bad-cat-power-in-the-alien-franchise/)

**Apparence :** Chat roux tigré. La photographie créditée au studio montre tête et torse dans les bras de Ripley ; le corps complet, la pose à quatre pattes et les états de locomotion restent reconstruits. La réplique sous licence sert de complément, sans certification 1:1.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** salvage_shuttle

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Jonesy — étude de personnage

![Jonesy — étude de personnage](production/jonesy-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-jonesy-study-v1` ; 1585 × 992 ; 2125979 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R21](https://www.sideshow.com/collectibles/alien-ellen-ripley-hot-toys-902230), [R22](https://reactormag.com/jonesy-versus-the-big-bad-cat-power-in-the-alien-franchise/)

- Jonesy accompagne Ripley dans la séquence de récupération et auprès de son lit. (R1).
- La photographie créditée au studio montre la tête et le torse d’un chat roux tigré tenu par Ripley. (R22).
- Le produit sous licence de Ripley comporte une représentation de Jonesy, utilisable comme complément. (R21).

**Interprétations :**

- Le corps complet, la pose à quatre pattes et le cadrage sont une reconstruction pour cette étude.
- La source photographique renvoie à Alien (1979) ; elle ne valide pas les animations ou une apparence mesurée dans la campagne 2179.

**Chronologie :** Étude pour le personnage du récit en 2179 ; références visuelles issues d’Alien (1979) et de produits sous licence.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Image entière relue : chat roux tigré sur fond gris opaque, pose complète reconstruite.
- Version finale opaque retenue ; les essais de détourage précédents sont conservés dans l’historique et restent hors registre d’assets.

**À compléter :**

- Profil en jeu, PNG runtime et états propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Tressa

Identifiant : `rop:personnages:tressa`

Pilote du véhicule de descente de Brackett.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Traits et couleurs proposés par le projet. Un harnais en toile claire traverse la combinaison orange. Les renforts aux genoux, les bottes bleues et le casque à micro proposent une lecture immédiate du poste de pilotage.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** dropship_arrival

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/arrivees.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Tressa — La tenue de descente

![Tressa — La tenue de descente](production/costume-tressa-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-tressa-study-v1` ; 1024 × 1536 ; 2685398 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R1).

**Interprétations :**

- Un harnais en toile claire traverse la combinaison orange. Les renforts aux genoux, les bottes bleues et le casque à micro proposent une lecture immédiate du poste de pilotage.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Arrivées — Samantha Monet et Tressa

**Emplacement sur la planche** · à droite.

![Arrivées — Samantha Monet et Tressa](production/portraits-arrivees-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-arrivees-study-v1` ; 1774 × 887 ; 2830171 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R1).

**Interprétations :**

- Les cheveux roux de Samantha Monet reprennent la couleur du gilet. Le casque à micro de Tressa et les sangles claires évoquent le poste de pilotage.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Jernigan

Identifiant : `rop:personnages:jernigan`

Membre de la récupération spatiale.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Traits et couleurs proposés par le projet. Sur le scaphandre ivoire, les épaules orange, les moufles brunes et la visière ambrée permettent de distinguer le premier membre de l’équipe de récupération.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** salvage_bay

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/recuperation.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Jernigan — Empiècements orange

![Jernigan — Empiècements orange](production/costume-jernigan-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-jernigan-study-v1` ; 1024 × 1536 ; 2786237 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R1).

**Interprétations :**

- Sur le scaphandre ivoire, les épaules orange, les moufles brunes et la visière ambrée permettent de distinguer le premier membre de l’équipe de récupération.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Récupération spatiale — Jernigan et Landers

**Emplacement sur la planche** · à gauche.

![Récupération spatiale — Jernigan et Landers](production/portraits-recuperation-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-recuperation-study-v1` ; 1774 × 887 ; 2787483 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R1).

**Interprétations :**

- Le visage buriné de Jernigan et les cheveux ras de Landers se détachent des cols rigides. Les casques retirés permettent de comparer les deux expressions.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Landers

Identifiant : `rop:personnages:landers`

Membre de la récupération à individualiser.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Traits et couleurs proposés par le projet. Les gants bleus reprennent la couleur du plastron et des guêtres. Une poche de toile latérale accompagne le vêtement de récupération.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** salvage_bay

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/recuperation.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Landers — Le plastron bleu

![Landers — Le plastron bleu](production/costume-landers-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-landers-study-v1` ; 1024 × 1536 ; 2673554 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R1).

**Interprétations :**

- Les gants bleus reprennent la couleur du plastron et des guêtres. Une poche de toile latérale accompagne le vêtement de récupération.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — Récupération spatiale — Jernigan et Landers

**Emplacement sur la planche** · à droite.

![Récupération spatiale — Jernigan et Landers](production/portraits-recuperation-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-recuperation-study-v1` ; 1774 × 887 ; 2787483 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R1).

**Interprétations :**

- Le visage buriné de Jernigan et les cheveux ras de Landers se détachent des cols rigides. Les casques retirés permettent de comparer les deux expressions.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Fleet

Identifiant : `rop:personnages:fleet`

Membre de la récupération à individualiser.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Traits et couleurs proposés par le projet. Des rayures jaunes sur les manches reprennent le jaune des épaules. Une lampe domine la visière et les renforts gris signalent les articulations.

**Chronologie :** Conserver scène, époque et rôle du roman ; aucune insertion automatique dans la colonie.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** salvage_bay

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à gauche sur la [planche du menu](../portraits/equipage.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Fleet — Les brassards jaunes

![Fleet — Les brassards jaunes](production/costume-fleet-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-fleet-study-v1` ; 1024 × 1536 ; 2738461 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R1).

**Interprétations :**

- Des rayures jaunes sur les manches reprennent le jaune des épaules. Une lampe domine la visière et les renforts gris signalent les articulations.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — À bord — Fleet et Moore

**Emplacement sur la planche** · à gauche.

![À bord — Fleet et Moore](production/portraits-equipage-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-equipage-study-v1` ; 1774 × 887 ; 2779314 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R1).

**Interprétations :**

- Les cheveux noirs de Fleet contrastent avec les bandes jaunes du vêtement. Moore garde un casque audio autour du cou, au-dessus du blouson en cuir.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Moore

Identifiant : `rop:personnages:moore`

Reste au poste de pilotage pendant que les trois autres récupérateurs descendent.

**Provenance :** personnage_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Traits et couleurs proposés par le projet. Le blouson court en cuir usé laisse voir les poignets rayés de la combinaison marine. Un casque audio repose autour du cou.

**Chronologie :** Récupération spatiale, 16 mai 2179.

**Jeu :** Portrait consultable dans « Visages du récit » depuis le menu. Profil de jeu et placement à définir dans la séquence correspondante.

**Localisation :** salvage_flight_deck

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Visages du récit** · Portrait à droite sur la [planche du menu](../portraits/equipage.png).

**Production documentaire :** illustration_present.

#### Illustration de production — Moore — La veste du quart

![Moore — La veste du quart](production/costume-moore-study-v1.png)

**Rôle :** étude de tenue sur mannequin anonyme. **Fichier :** `prod-costume-moore-study-v1` ; 1024 × 1536 ; 2717013 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- La fiche du projet rattache le rôle à cet extrait. Les textiles et les couleurs relèvent de la conception des costumes. (R1).

**Interprétations :**

- Le blouson court en cuir usé laisse voir les poignets rayés de la combinaison marine. Un casque audio repose autour du cou.

**Chronologie :** Piste vestimentaire pour le récit de 2179. Le port de cette tenue à une date précise reste à documenter.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tenue est présentée sur mannequin anonyme. Une planche distincte propose un visage. Les poses et états jouables restent à produire.

#### Illustration de production — À bord — Fleet et Moore

**Emplacement sur la planche** · à droite.

![À bord — Fleet et Moore](production/portraits-equipage-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-portraits-equipage-study-v1` ; 1774 × 887 ; 2779314 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- Le registre associe les deux noms à cette source. Les vêtements reprennent les deux études sur mannequin du projet. (R1).

**Interprétations :**

- Les cheveux noirs de Fleet contrastent avec les bandes jaunes du vêtement. Moore garde un casque audio autour du cou, au-dessus du blouson en cuir.

**Chronologie :** Étude de personnages du récit de 2179. La juxtaposition des portraits ne suppose aucune rencontre.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les traits du visage, l’âge apparent et la coiffure sont des propositions originales. La copie du menu présente chaque moitié séparément.

**À compléter :**

- Confronter la proposition de visage et la tenue aux sources de la scène concernée.
- Profil, sprites et états de jeu propres à la scène à produire.
- Placement, interactions et séquence à intégrer après validation des sources.

**Contrôles attendus :**

- Ne pas utiliser un comédien de doublage comme visage canonique sans preuve.
- Préserver grade, métier, époque et localisation.

### Xénomorphe adulte

Identifiant : `rop:personnages:adult`

Patrouille, recherche, poursuite et préparation d’attaque natives.

**Provenance :** creature_franchise_adaptee_au_jeu. Références : [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/), [R17](https://propstore.com/product/aliens-1986/lot-7-xenomorph-warrior-head/), [R18](https://propstoreauction.com/lot-details/index/catalog/10/lot/1259/ALIENS-1986-Alien-Warrior-Suit), [R20](https://www.stanwinstonschool.com/blog/aliens-movie-the-making-of-a-xenomorph-drone)

**Apparence :** Variante de Xenomorph Warrior nervurée de la production Aliens (1986), à comparer aux références de tête, costume et atelier. Le passage à une pose latérale de jeu reste une adaptation. Comparer silhouette, membres, queue, matière et échelle aux références dédiées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** La pose immobile ne remplace pas les animations d’attaque ou locomotion. Un corps inerte admis ne produit ni élimination, ni acide, ni animation intermédiaire de décès.

**Localisation :** Atelier de manutention ; Dérivation des eaux grises

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = png_idle_et_corps_inerte_selectifs_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [adult-idle-right](../assets/adult-idle-right.png) — 1536 × 1024, pose idle, ancre 1100/1002 ; [adult-dead-right](../assets/adult-dead-right.png) — 1900 × 828, pose idle, ancre 1000/802

**Production documentaire :** no_production_image.

**Tentatives sans nouvelle livraison :**

- 2026-11-26 — Tentative de génération de l’adulte immobile bloquée par le service ; aucun fichier image produit ni intégré.
- 2026-12-02 — HTTP400 moderation_blocked ; aucun nouveau PNG produit. La référence utilisateur existante est réemployée séparément, sans retouche et sans présenter cette admission comme une génération réussie.

**À compléter :**

- Marche, course, attaque, recul et entrée par conduit à produire.
- Animation complète de décès à produire ; le seul corps inerte possède son PNG propre.
- Marche, course, attaque, recul, entrée par conduit et animation complète de décès restent à produire ; les tentatives bloquées demeurent historiques, les trois nouveaux raccordements sont des réemplois de fichiers existants.

**Contrôles attendus :**

- Conserver hitboxes, signaux d’attaque et comportement natif.

### Facehugger

Identifiant : `rop:personnages:facehugger`

Créature basse ; les PNG couvrent les seuls états explicitement admis.

**Provenance :** creature_franchise_adaptee_au_jeu. Références : [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

**Apparence :** Comparer silhouette, membres, queue, matière et échelle aux références dédiées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** La pose immobile ne remplace pas les animations d’attaque ou locomotion. Un corps inerte admis ne produit ni élimination, ni acide, ni animation intermédiaire de décès.

**Localisation :** Atelier biomédical

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = png_idle_et_corps_inerte_selectifs_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [facehugger-idle-right](../assets/facehugger-idle-right.png) — 1920 × 819, pose idle, ancre 1100/703 ; [facehugger-dead-right](../assets/facehugger-dead-right.png) — 1536 × 1024, pose idle, ancre 820/716

**Production documentaire :** no_production_image.

**À compléter :**

- Locomotion, bond/attaque, recul et conduit absents du registre PNG.
- Animation complète de décès à produire ; le seul corps inerte possède son PNG propre.

**Contrôles attendus :**

- Conserver hitboxes, signaux d’attaque et comportement natif.

## Lieux

### Aire d’atterrissage

Identifiant : `rop:lieux:pad`

Périmètre, niveau 0. Repère : Tour de contrôle et feux d’approche.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Famille exterior, variante approach_lights, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-01 : Retrouver Paris ; rop-05 : Prendre en charge le retour des prospecteurs

**Localisation :** Aire d’atterrissage

**Dimensions et ancrage :** {"authoredMetres":[69,9,3.4],"widthModelUnits":2900,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/pad.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Aire d’atterrissage — Feux d’approche sous l’averse

![Aire d’atterrissage — Feux d’approche sous l’averse](production/pad-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-pad-study-v1` ; 1672 × 941 ; 2996457 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Le balisage orange se reflète dans l’aire détrempée. Le touret et la rambarde guident le regard vers les bâtiments bas.
- Repère du modèle du jeu (pad) — Tour de contrôle et feux d’approche.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La tour de contrôle du jeu se confond ici avec les autres bâtiments. Les feux marquent une direction sans fixer les distances de la piste.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| pad>airlock | Sas des arrivants | side-bulkhead | 170 / 0.69 | selon phase |

### Sas des arrivants

Identifiant : `rop:lieux:airlock`

Accueil, niveau 0. Repère : Double porte pressurisée, douche de décontamination.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille decontamination, variante double_bulkhead, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Sas des arrivants

**Dimensions et ancrage :** {"authoredMetres":[42.9,2.8,3.4],"widthModelUnits":1800,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/airlock.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Sas des arrivants — Le seuil de décontamination

![Sas des arrivants — Le seuil de décontamination](production/airlock-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-airlock-study-v1` ; 1672 × 941 ; 2852622 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Trois douches longent le couloir. Le tuyau rouge et le cylindre vert balisent le passage vers les deux battants du fond.
- Repère du modèle du jeu (airlock) — Double porte pressurisée, douche de décontamination.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Le cadre du premier seuil reste partiellement hors champ. Les traces de pas et la rigole jaune sont des choix de mise en scène.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| airlock>pad | Aire d’atterrissage | side-bulkhead | 170 / 0.7 | selon phase |
| airlock>concourse | Coursive centrale | side-bulkhead | 1630 / 0.7 | selon phase |

### Coursive centrale

Identifiant : `rop:lieux:concourse`

Accueil, niveau 0. Repère : Signalétique des blocs, galerie vitrée.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille concourse, variante glazed_gallery, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Coursive centrale

**Dimensions et ancrage :** {"authoredMetres":[71.4,9,3.4],"widthModelUnits":3000,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/concourse.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Coursive centrale — La galerie vitrée

![Coursive centrale — La galerie vitrée](production/concourse-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-concourse-study-v1` ; 1672 × 941 ; 2959599 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Les bancs et les baies suivent la coursive jusqu’au seuil éclairé. Deux distributeurs jouxtent le panneau des annonces sur le mur opposé.
- Repère du modèle du jeu (concourse) — Signalétique des blocs, galerie vitrée.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Le panneau suggère des avis sans reproduire la signalétique des blocs du jeu. Le tracé précis des embranchements reste à définir.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| concourse>airlock | Sas des arrivants | side-bulkhead | 170 / 0.69 | selon phase |
| concourse>ops | Contrôle colonial | side-bulkhead | 2830 / 0.69 | selon phase |
| concourse>hab | Coursive résidentielle | rear-bay | 840 / 0.28 | selon phase |
| concourse>med | Infirmerie | rear-bay | 1440 / 0.28 | selon phase |
| concourse>garage | Garage des prospecteurs | rear-bay | 2040 / 0.28 | selon phase |

### Contrôle colonial

Identifiant : `rop:lieux:ops`

Administration, niveau 1. Repère : Baie de supervision et consoles de communications.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille command, variante observation_bay, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-01 : Consulter le tableau de service ; rop-08 : Relever les dernières balises PDT

**Localisation :** Contrôle colonial

**Dimensions et ancrage :** {"authoredMetres":[57.1,9,3.4],"widthModelUnits":2400,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/ops.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Contrôle colonial — La veille sous la pluie

![Contrôle colonial — La veille sous la pluie](production/ops-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-ops-study-v1` ; 1672 × 941 ; 2941210 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Un casque suspendu ouvre la rangée de consoles à écrans verts. Les lampes se reflètent sur les vitres inclinées de la baie.
- Repère du modèle du jeu (ops) — Baie de supervision et consoles de communications.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La position des tours, le détail des écrans et l’heure de la pendule sont interprétés.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| ops>concourse | Coursive centrale | side-bulkhead | 170 / 0.69 | selon phase |
| ops>briefing | Poste de la garnison | side-bulkhead | 2230 / 0.69 | selon phase |
| ops>relay | Relais de communications | rear-bay | 672 / 0.28 | selon phase |
| ops>aerial | Terrasse des antennes | rear-bay | 1320 / 0.28 | service-aerial |
| ops>armory | Armurerie de la garnison | rear-bay | 1770 / 0.28 | selon phase |

### Poste de la garnison

Identifiant : `rop:lieux:briefing`

Administration, niveau 1. Repère : Casiers individuels et table de service.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille barracks, variante locker_bays, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-01 : Prendre la dotation

**Localisation :** Poste de la garnison

**Dimensions et ancrage :** {"authoredMetres":[52.4,2.8,3.4],"widthModelUnits":2200,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/briefing.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Poste de la garnison — étude d’ambiance

![Poste de la garnison — étude d’ambiance](production/briefing-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-briefing-study-v1` ; 1672 × 941 ; 2667649 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Les imperméables orange ponctuent le mur de casiers. Les cartes roulées et les tabourets situent le rassemblement à venir.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| briefing>ops | Contrôle colonial | side-bulkhead | 170 / 0.7 | selon phase |
| briefing>armory | Armurerie de la garnison | rear-bay | 1230 / 0.7 | selon phase |

### Coursive résidentielle

Identifiant : `rop:lieux:hab`

Habitat, niveau 1. Repère : Portes numérotées et fenêtres des logements.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille residential, variante numbered_alcoves, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Coursive résidentielle

**Dimensions et ancrage :** {"authoredMetres":[64.3,2.8,3.4],"widthModelUnits":2700,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/hab.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Coursive résidentielle — Le banc du palier

![Coursive résidentielle — Le banc du palier](production/hab-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-hab-study-v1` ; 1672 × 941 ; 2501885 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Des bottes attendent près du paillasson. Un tricot repose sur le banc, sous les pots de la fenêtre éclairée.
- Repère du modèle du jeu (hab) — Portes numérotées et fenêtres des logements.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les plaques sur les portes restent vierges. La vue ne donne pas les numéros des appartements.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| hab>concourse | Coursive centrale | side-bulkhead | 170 / 0.7 | selon phase |
| hab>jorden | Logement des Jorden | side-bulkhead | 2530 / 0.7 | selon phase |
| hab>recreation | Centre de loisirs | rear-bay | 756 / 0.7 | selon phase |
| hab>wash | Buanderie | rear-bay | 1296 / 0.7 | selon phase |
| hab>pantry | Office de la cuisine | rear-bay | 1720 / 0.7 | service-pantry |

### Logement des Jorden

Identifiant : `rop:lieux:jorden`

Habitat, niveau 1. Repère : Table familiale, lits et dessins d’enfant.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Famille domestic, variante low_ceiling, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-02 : Préparer la tournée

**Localisation :** Logement des Jorden

**Dimensions et ancrage :** {"authoredMetres":[44,9,3.4],"widthModelUnits":1850,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/jorden.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Logement des Jorden — étude d’ambiance

![Logement des Jorden — étude d’ambiance](production/jorden-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-jorden-study-v1` ; 1672 × 941 ; 2897226 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Une lampe éclaire la table et les couchettes superposées. Un oiseau de bois et des soleils dessinés occupent l’étagère du haut.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| jorden>hab | Coursive résidentielle | side-bulkhead | 170 / 0.69 | selon phase |
| jorden>vent_hab | Conduits de l’habitat | side-bulkhead | 1680 / 0.69 | enfant |

### Réfectoire

Identifiant : `rop:lieux:mess`

Habitat, niveau 0. Repère : Tables, cuisine et distributeurs.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille canteen, variante kitchen_pass, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-02 : Récupérer les provisions ; rop-09 : Accompagner un colon jusqu’au magasin ; rop-15 : Trouver de quoi manger

**Localisation :** Réfectoire

**Dimensions et ancrage :** {"authoredMetres":[61.9,9,3.4],"widthModelUnits":2600,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/mess.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Réfectoire — Devant le passe-plat

![Réfectoire — Devant le passe-plat](production/mess-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-mess-study-v1` ; 1672 × 941 ; 2534315 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Le plateau et la tasse du premier plan prolongent la rangée de tables jusqu’à la cuisine. La hotte domine le comptoir sous un éclairage plus chaud.
- Repère du modèle du jeu (mess) — Tables, cuisine et distributeurs.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Le distributeur, la vaisselle émaillée et la vue par le hublot donnent une échelle d’ambiance. Les bâtiments au loin sont imaginés.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| mess>recreation | Centre de loisirs | side-bulkhead | 170 / 0.69 | selon phase |
| mess>wash | Buanderie | side-bulkhead | 2430 / 0.69 | selon phase |
| mess>stores | Magasin de fret | rear-bay | 728 / 0.28 | selon phase |
| mess>pantry | Office de la cuisine | rear-bay | 1850 / 0.28 | selon phase |

### Centre de loisirs

Identifiant : `rop:lieux:recreation`

Habitat, niveau 0. Repère : Jeux, bancs et accès à la maintenance.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Famille leisure, variante recessed_arcades, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Centre de loisirs

**Dimensions et ancrage :** {"authoredMetres":[53.6,9,3.4],"widthModelUnits":2250,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/recreation.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Centre de loisirs — Après la fête

![Centre de loisirs — Après la fête](production/recreation-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-recreation-study-v1` ; 1672 × 941 ; 2802992 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Une guirlande relie les trois bornes d’arcade. La table de ping-pong repliée dégage la vue sur les banquettes.
- Repère du modèle du jeu (recreation) — Jeux, bancs et accès à la maintenance.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les reliefs de la baie et la décoration sont imaginés. Les écrans ne présentent aucun jeu.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| recreation>hab | Coursive résidentielle | side-bulkhead | 170 / 0.69 | selon phase |
| recreation>mess | Réfectoire | side-bulkhead | 2080 / 0.69 | selon phase |
| recreation>vent_hab | Conduits de l’habitat | rear-bay | 630 / 0.28 | enfant |
| recreation>greenhouse | Serre vitrée | rear-bay | 1590 / 0.81 | selon phase |

### Infirmerie

Identifiant : `rop:lieux:med`

Médical, niveau 0. Repère : Lits isolés, vitres d’observation et moniteurs.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Famille medical, variante observation_partitions, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-05 : Transmettre le bilan à Komiskey ; rop-06 : Consulter le registre des patients

**Localisation :** Infirmerie

**Dimensions et ancrage :** {"authoredMetres":[66.7,9,3.4],"widthModelUnits":2800,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/med.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Infirmerie — étude du Medlab

![Infirmerie — étude du Medlab](production/medlab-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-medlab-study-v1` ; 1672 × 941 ; 2857582 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R10](https://propstore.com/product/aliens-1986/hand-drawn-ron-cobb-medlab-concept-sketch/)

- L’extrait décrit le service médical de la colonie et ses soins. (R1).
- Un concept original de Ron Cobb représente le Medlab avant sa dégradation. (R10).

**Interprétations :**

- L’implantation proposée pour le jeu ne constitue pas un relevé du décor final ni un plan officiel.
- Le cadrage, les raccordements aux autres pièces et les dimensions sont à définir dans le modèle du projet.

**Chronologie :** Étude de l’infirmerie coloniale pour 2179 ; les scènes médicales de 2173 sont distinctes.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Vue intérieure relue : volumes, postes et surfaces visibles ; composition et matériaux interprétés à partir du concept.
- Vue de production sans plan coté, couches séparées ou parcours de validation.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| med>concourse | Coursive centrale | side-bulkhead | 170 / 0.69 | selon phase |
| med>isolation | Chambre d’isolement | side-bulkhead | 2630 / 0.69 | selon phase |
| med>clinic_store | Réserve médicale | rear-bay | 784 / 0.28 | selon phase |
| med>science | Laboratoire de la Compagnie | rear-bay | 1344 / 0.28 | selon phase |
| med>biomed | Atelier biomédical | rear-bay | 2000 / 0.28 | selon phase |

### Chambre d’isolement

Identifiant : `rop:lieux:isolation`

Médical, niveau 0. Repère : Lit d’observation et hublot de quarantaine.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille medical, variante sealed_observation, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-05 : Fermer l’isolement médical

**Localisation :** Chambre d’isolement

**Dimensions et ancrage :** {"authoredMetres":[40.5,2.8,3.4],"widthModelUnits":1700,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/isolation.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Chambre d’isolement — Le cercle du hublot

![Chambre d’isolement — Le cercle du hublot](production/isolation-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-isolation-study-v1` ; 1672 × 941 ; 2543598 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Sur le bureau, le téléphone et le registre se trouvent à portée de main. Au-delà du hublot, une lampe éclaire le lit vide.
- Repère du modèle du jeu (isolation) — Lit d’observation et hublot de quarantaine.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Le hublot circulaire et le mobilier du poste sont proposés pour cette vue. La chambre ne représente aucun patient.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| isolation>med | Infirmerie | side-bulkhead | 170 / 0.7 | selon phase |
| isolation>vent_med | Conduits de l’infirmerie | side-bulkhead | 1530 / 0.7 | enfant |

### Laboratoire de la Compagnie

Identifiant : `rop:lieux:science`

Recherche, niveau 0. Repère : Paillasses, cuves et racks de confinement.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille laboratory, variante containment_bays, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-06 : Lire la directive scientifique ; rop-13 : Recevoir la transmission de Brackett

**Localisation :** Laboratoire de la Compagnie

**Dimensions et ancrage :** {"authoredMetres":[57.1,9,3.4],"widthModelUnits":2400,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/science.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Laboratoire de la Compagnie — Sous les suspensions

![Laboratoire de la Compagnie — Sous les suspensions](production/science-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-science-study-v1` ; 1672 × 941 ; 2929155 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Deux cuves vitrées vides se détachent devant le paysage. Un microscope et des casiers occupent la longue paillasse.
- Repère du modèle du jeu (science) — Paillasses, cuves et racks de confinement.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les instruments donnent une échelle à la pièce. Aucun protocole ni contenu des cuves ne peut en être déduit.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| science>med | Infirmerie | side-bulkhead | 170 / 0.69 | selon phase |
| science>records | Salle des archives | side-bulkhead | 2230 / 0.69 | selon phase |
| science>service | Galerie technique | rear-bay | 672 / 0.28 | selon phase |
| science>hangar | Hangar scientifique | rear-bay | 1152 / 0.28 | scienceClearance |

### Salle des archives

Identifiant : `rop:lieux:records`

Recherche, niveau 1. Repère : Bandes de données et baie réseau.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille archive, variante server_aisles, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-06 : Conserver une copie des échanges

**Localisation :** Salle des archives

**Dimensions et ancrage :** {"authoredMetres":[42.9,2.8,3.4],"widthModelUnits":1800,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/records.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Salle des archives — Entre les bandes magnétiques

![Salle des archives — Entre les bandes magnétiques](production/records-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-records-study-v1` ; 1672 × 941 ; 2691436 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Un lecteur à deux bobines borde l’allée de rangement. Un tiroir ouvert mène le regard vers le poste à écran vert sous les lampes ambrées.
- Repère du modèle du jeu (records) — Bandes de données et baie réseau.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les étiquettes et les écrans ne donnent aucun indice de jeu. Le câblage et la baie réseau restent partiellement hors champ.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| records>science | Laboratoire de la Compagnie | side-bulkhead | 170 / 0.7 | selon phase |
| records>relay | Relais de communications | side-bulkhead | 1630 / 0.7 | selon phase |

### Garage des prospecteurs

Identifiant : `rop:lieux:garage`

Logistique, niveau 0. Repère : Tracteur de prospection sur sa voie de service.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille hangar, variante overhead_crane, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-03 : Prendre le matériel de secours ; rop-04 : Préparer le tracteur

**Localisation :** Garage des prospecteurs

**Dimensions et ancrage :** {"authoredMetres":[76.2,9,3.4],"widthModelUnits":3200,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/garage.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Garage des prospecteurs — Sous le pont roulant

![Garage des prospecteurs — Sous le pont roulant](production/garage-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-garage-study-v1` ; 1672 × 941 ; 2833942 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Un palan jaune descend au-dessus de la voie de service. Les pneus de rechange, l’escalier et l’établi occupent le mur de droite.
- Repère du modèle du jeu (garage) — Tracteur de prospection sur sa voie de service.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Le tracteur de prospection reste hors champ. Cette étude ne documente ni sa silhouette ni son gabarit.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| garage>concourse | Coursive centrale | side-bulkhead | 170 / 0.69 | selon phase |
| garage>survey | Bureau des prospecteurs | side-bulkhead | 3030 / 0.69 | selon phase |
| garage>service | Galerie technique | rear-bay | 896 / 0.28 | selon phase |
| garage>road | Piste du plateau | rear-bay | 1536 / 0.28 | selon phase |
| garage>workshop | Atelier de manutention | rear-bay | 2580 / 0.28 | selon phase |

### Bureau des prospecteurs

Identifiant : `rop:lieux:survey`

Logistique, niveau 0. Repère : Cartes topographiques et postes radio.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille command, variante survey_wall, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-04 : Recevoir la grille de prospection ; rop-10 : Renforcer la fermeture du bureau ; rop-12 : Alimenter le verrou une dernière fois ; rop-12 : Dégager l’accès au conduit ; rop-12 : Mettre Newt à l’abri ; rop-13 : Dégager Luisa et la conduire au hangar

**Localisation :** Bureau des prospecteurs

**Dimensions et ancrage :** {"authoredMetres":[59.5,9,3.4],"widthModelUnits":2500,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/survey.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Bureau des prospecteurs — La table des prospecteurs

![Bureau des prospecteurs — La table des prospecteurs](production/survey-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-survey-study-v1` ; 1672 × 941 ; 2927233 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- La lampe articulée éclaire le plateau miniature et les courbes de niveau tracées sur le papier. L’imperméable sèche derrière le poste de radio.
- Repère du modèle du jeu (survey) — Cartes topographiques et postes radio.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les cartes et la maquette représentent une topographie inventée. Elles ne servent pas à la navigation.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| survey>garage | Garage des prospecteurs | side-bulkhead | 170 / 0.69 | selon phase |
| survey>stores | Magasin de fret | side-bulkhead | 2330 / 0.69 | selon phase |
| survey>vent_survey | Conduits des prospecteurs | rear-bay | 700 / 0.28 | enfant |

### Magasin de fret

Identifiant : `rop:lieux:stores`

Logistique, niveau 0. Repère : Palettes, rack de levage et allées dégagées.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille warehouse, variante loading_racks, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-09 : Mettre le refuge provisoire sous tension ; rop-10 : Récupérer un poste à souder

**Localisation :** Magasin de fret

**Dimensions et ancrage :** {"authoredMetres":[73.8,9,3.4],"widthModelUnits":3100,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/stores.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Magasin de fret — Les rayonnages du quai

![Magasin de fret — Les rayonnages du quai](production/stores-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-stores-study-v1` ; 1672 × 941 ; 2791572 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Les travées de stockage convergent vers le quai éclairé. Un chariot jaune stationne au pied d’une palette retenue par un filet.
- Repère du modèle du jeu (stores) — Palettes, rack de levage et allées dégagées.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Les conteneurs et la profondeur de l’allée donnent une échelle au dépôt. Leur nombre ne décrit pas l’inventaire.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| stores>survey | Bureau des prospecteurs | side-bulkhead | 170 / 0.69 | selon phase |
| stores>power | Distribution électrique | side-bulkhead | 2930 / 0.69 | selon phase |
| stores>mess | Réfectoire | rear-bay | 868 / 0.28 | selon phase |

### Distribution électrique

Identifiant : `rop:lieux:power`

Maintenance, niveau -1. Repère : Deux banques de coupe-circuits et conduites.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille industrial, variante busbar_banks, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-02 : Réarmer le départ habitat ; rop-10 : Rétablir le circuit de secours ; rop-11 : Fermer derrière le groupe

**Localisation :** Distribution électrique

**Dimensions et ancrage :** {"authoredMetres":[61.9,9,3.4],"widthModelUnits":2600,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/power.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Distribution électrique — étude d’ambiance

![Distribution électrique — étude d’ambiance](production/power-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-power-study-v1` ; 1672 × 941 ; 2658935 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- De hauts isolateurs de céramique dominent les armoires vertes. Les lignes de cuivre se perdent dans le bleu de la salle.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| power>stores | Magasin de fret | side-bulkhead | 170 / 0.69 | selon phase |
| power>pump | Station de pompage | side-bulkhead | 2430 / 0.69 | selon phase |
| power>coolant | Galerie du refroidissement | rear-bay | 728 / 0.28 | selon phase |

### Station de pompage

Identifiant : `rop:lieux:pump`

Maintenance, niveau -1. Repère : Collecteurs, vannes et caniveaux protégés.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille industrial, variante collector_wall, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-08 : Détourner la pression du passage

**Localisation :** Station de pompage

**Dimensions et ancrage :** {"authoredMetres":[57.1,9,3.4],"widthModelUnits":2400,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/pump.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Station de pompage — La passerelle des collecteurs

![Station de pompage — La passerelle des collecteurs](production/pump-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-pump-study-v1` ; 1672 × 941 ; 2844531 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Le manomètre et les volants rouges précèdent les moteurs bleus, les cuves et les grilles de drainage.
- Repère du modèle du jeu (pump) — Collecteurs, vannes et caniveaux protégés.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- La perspective sépare la passerelle du sol humide. Les raccords et le nombre de cuves constituent une proposition de décor.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| pump>power | Distribution électrique | side-bulkhead | 170 / 0.69 | selon phase |
| pump>service | Galerie technique | side-bulkhead | 2230 / 0.69 | selon phase |
| pump>approach | Accès au processeur un | rear-bay | 672 / 0.28 | selon phase |
| pump>drain | Dérivation des eaux grises | rear-bay | 1200 / 0.28 | selon phase |

### Galerie technique

Identifiant : `rop:lieux:service`

Maintenance, niveau -1. Repère : Passage sous les bâtiments, conduites continues.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille maintenance, variante pipe_trench, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-08 : Suivre les traces dans la galerie

**Localisation :** Galerie technique

**Dimensions et ancrage :** {"authoredMetres":[71.4,2.8,3.4],"widthModelUnits":3000,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/service.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Galerie technique — La grille déposée

![Galerie technique — La grille déposée](production/service-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-service-study-v1` ; 1672 × 941 ; 2974359 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- La lumière des ampoules se reflète dans les caillebotis mouillés. La plaque appuyée au mur laisse voir les tuyaux sous le sol.
- Repère du modèle du jeu (service) — Passage sous les bâtiments, conduites continues.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- L’ouverture du premier plan fait partie de la peinture et ne marque aucun passage utilisable.
- La version visuelle utilise une copie identique en arrière-plan. Les seuils et collisions restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| service>pump | Station de pompage | side-bulkhead | 170 / 0.7 | selon phase |
| service>science | Laboratoire de la Compagnie | side-bulkhead | 2830 / 0.7 | selon phase |
| service>garage | Garage des prospecteurs | rear-bay | 840 / 0.7 | selon phase |

### Piste du plateau

Identifiant : `rop:lieux:road`

Périmètre, niveau 0. Repère : Piquets de balisage, roches et ravines non praticables.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille exterior, variante rock_cutting, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Piste du plateau

**Dimensions et ancrage :** {"authoredMetres":[88.1,9,3.4],"widthModelUnits":3700,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/road.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Piste du plateau — étude d’ambiance

![Piste du plateau — étude d’ambiance](production/road-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-road-study-v1` ; 1672 × 941 ; 3077474 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- La pluie creuse les ornières entre les falaises de basalte. Les bornes reliées par une chaîne suivent le virage.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| road>garage | Garage des prospecteurs | side-bulkhead | 170 / 0.69 | selon phase |
| road>plateau | Plateau des relevés | terrain | 3530 / 0.69 | selon phase |
| road>processor6 | Processeur six | terrain | 1036 / 0.28 | selon phase |

### Plateau des relevés

Identifiant : `rop:lieux:plateau`

Périmètre, niveau 0. Repère : Jalons de prospection, dépôt de service et accès à pied vers l’épave.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille exterior, variante survey_ridge, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-04 : Poser une balise sur le plateau

**Localisation :** Plateau des relevés

**Dimensions et ancrage :** {"authoredMetres":[69,9,3.4],"widthModelUnits":2900,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/plateau.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Plateau des relevés — étude d’ambiance

![Plateau des relevés — étude d’ambiance](production/plateau-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-plateau-study-v1` ; 1672 × 941 ; 2858674 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Le trépied et les fanions orange marquent le bord du plateau. Les reliefs lointains disparaissent dans la brume.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| plateau>road | Piste du plateau | terrain | 170 / 0.69 | selon phase |
| plateau>derelict | Seuil de l’épave | organic-shell | 2730 / 0.69 | selon phase |

### Seuil de l’épave

Identifiant : `rop:lieux:derelict`

Épave, niveau 0. Repère : Arches biomécaniques et coque affaissée.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R2](https://www.avpgalaxy.net/website/interviews/christopher-golden/)

**Apparence :** Famille derelict, variante organic_vault, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-04 : Examiner le seuil de l’épave

**Localisation :** Seuil de l’épave

**Dimensions et ancrage :** {"authoredMetres":[59.5,9,3.4],"widthModelUnits":2500,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/derelict.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Seuil de l’épave — étude d’ambiance

![Seuil de l’épave — étude d’ambiance](production/derelict-threshold-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-derelict-threshold-study-v1` ; 1672 × 941 ; 3005238 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Une lumière ambrée émane du seuil. Des concrétions minérales composent le relief de ses bords.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| derelict>plateau | Plateau des relevés | organic-shell | 170 / 0.69 | selon phase |
| derelict>derelict_gallery | Galerie biomécanique | organic-shell | 2330 / 0.69 | selon phase |

### Processeur six

Identifiant : `rop:lieux:processor6`

Terraformage, niveau 0. Repère : Passerelle industrielle et conduites sous pression.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille industrial, variante heat_exchangers, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-03 : Isoler la conduite endommagée ; rop-03 : Récupérer le rapport d’intervention

**Localisation :** Processeur six

**Dimensions et ancrage :** {"authoredMetres":[71.4,9,3.4],"widthModelUnits":3000,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/processor6.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Processeur six — étude d’ambiance

![Processeur six — étude d’ambiance](production/processor6-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-processor6-study-v1` ; 1672 × 941 ; 2659318 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Des instruments ronds rythment la file des échangeurs. La vapeur efface les machines les plus éloignées de la passerelle.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| processor6>road | Piste du plateau | terrain | 170 / 0.69 | selon phase |
| processor6>workshop | Atelier de manutention | rear-bay | 1870 / 0.28 | service-workshop |

### Accès au processeur un

Identifiant : `rop:lieux:approach`

Terraformage, niveau 0. Repère : Pylônes, sas de maintenance et énormes échangeurs.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille exterior, variante processor_columns, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Accès au processeur un

**Dimensions et ancrage :** {"authoredMetres":[76.2,9,3.4],"widthModelUnits":3200,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/approach.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Accès au processeur un — étude d’ambiance

![Accès au processeur un — étude d’ambiance](production/approach-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-approach-study-v1` ; 1672 × 941 ; 2898832 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Sous le processeur, le chemin disparaît sous les piliers. Les reflets des projecteurs traversent les flaques.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| approach>pump | Station de pompage | side-bulkhead | 170 / 0.69 | selon phase |
| approach>lift | Monte-charge du processeur | side-bulkhead | 3030 / 0.69 | selon phase |

### Monte-charge du processeur

Identifiant : `rop:lieux:lift`

Terraformage, niveau -1. Repère : Cabine de fret et paliers identifiés.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille shaft, variante counterweights, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-11 : Commander le monte-charge

**Localisation :** Monte-charge du processeur

**Dimensions et ancrage :** {"authoredMetres":[42.9,2.8,3.4],"widthModelUnits":1800,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/lift.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Monte-charge du processeur — étude d’ambiance

![Monte-charge du processeur — étude d’ambiance](production/lift-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-lift-study-v1` ; 1672 × 941 ; 2838347 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- La cage rouge et les seuils rayés découpent les paliers. Les câbles verticaux soulignent la hauteur du puits.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| lift>approach | Accès au processeur un | side-bulkhead | 170 / 0.7 | selon phase |
| lift>hive | Soubassements envahis | side-bulkhead | 1630 / 0.7 | selon phase |

### Soubassements envahis

Identifiant : `rop:lieux:hive`

Terraformage, niveau -2. Repère : Résine sur les structures industrielles, balises PDT.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille hive, variante resin_on_steel, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-11 : Retrouver la source des signaux

**Localisation :** Soubassements envahis

**Dimensions et ancrage :** {"authoredMetres":[71.4,9,3.4],"widthModelUnits":3000,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/hive.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Soubassements envahis — étude d’ambiance

![Soubassements envahis — étude d’ambiance](production/hive-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-hive-study-v1` ; 1672 × 941 ; 2638118 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- La résine emprisonne les poutres. Quelques reflets bleu nuit distinguent les conduites de leurs nouvelles enveloppes.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| hive>lift | Monte-charge du processeur | side-bulkhead | 170 / 0.69 | selon phase |
| hive>coolant | Galerie du refroidissement | side-bulkhead | 2830 / 0.69 | selon phase |

### Galerie du refroidissement

Identifiant : `rop:lieux:coolant`

Terraformage, niveau -2. Repère : Passage étroit entre les échangeurs, ruche en arrière-plan.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille hive, variante buried_exchangers, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-11 : Baliser la route de repli

**Localisation :** Galerie du refroidissement

**Dimensions et ancrage :** {"authoredMetres":[64.3,9,3.4],"widthModelUnits":2700,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/coolant.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Galerie du refroidissement — étude d’ambiance

![Galerie du refroidissement — étude d’ambiance](production/coolant-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-coolant-study-v1` ; 1672 × 941 ; 2652129 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Un brouillard vert longe les conduites isolées. Les brides claires guident le regard au-dessus des dépôts noirs.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| coolant>hive | Soubassements envahis | side-bulkhead | 170 / 0.69 | selon phase |
| coolant>power | Distribution électrique | side-bulkhead | 2530 / 0.69 | selon phase |
| coolant>drain | Dérivation des eaux grises | rear-bay | 1500 / 0.28 | service-drain |

### Conduits de l’habitat

Identifiant : `rop:lieux:vent_hab`

Ventilation, niveau 1. Repère : Jonctions basses, grilles et câbles de repérage.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille vent, variante habitat_branch, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-07 : Retrouver les repères de Tim ; rop-16 : Vérifier le chemin de retour

**Localisation :** Conduits de l’habitat

**Dimensions et ancrage :** {"authoredMetres":[61.9,1.1,3.4],"widthModelUnits":2600,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/vent_hab.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Conduits de l’habitat — étude d’ambiance

![Conduits de l’habitat — étude d’ambiance](production/vent-hab-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-vent-hab-study-v1` ; 1672 × 941 ; 2728476 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- La lumière chaude traverse les lames de la grille. Un ruban rouge donne une échelle aux canalisations gainées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| vent_hab>jorden | Logement des Jorden | side-bulkhead | 170 / 0.7 | enfant |
| vent_hab>vent_med | Conduits de l’infirmerie | side-bulkhead | 2430 / 0.7 | enfant |
| vent_hab>vent_survey | Conduits des prospecteurs | rear-bay | 728 / 0.7 | enfant |
| vent_hab>recreation | Centre de loisirs | rear-bay | 1248 / 0.7 | enfant |

### Conduits de l’infirmerie

Identifiant : `rop:lieux:vent_med`

Ventilation, niveau 1. Repère : Grilles d’observation et courbe de service.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille vent, variante observation_grille, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-07 : Écouter derrière la grille

**Localisation :** Conduits de l’infirmerie

**Dimensions et ancrage :** {"authoredMetres":[57.1,1.1,3.4],"widthModelUnits":2400,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/vent_med.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Conduits de l’infirmerie — étude d’ambiance

![Conduits de l’infirmerie — étude d’ambiance](production/vent-med-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-vent-med-study-v1` ; 1672 × 941 ; 2436745 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Une grille horizontale donne sur l’infirmerie. Les reflets bleus sur les rivets reprennent la lumière de la pièce.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| vent_med>vent_hab | Conduits de l’habitat | side-bulkhead | 170 / 0.7 | enfant |
| vent_med>isolation | Chambre d’isolement | side-bulkhead | 2230 / 0.7 | enfant |
| vent_med>nest | Renfoncement des câbles | rear-bay | 1070 / 0.7 | enfant |

### Conduits des prospecteurs

Identifiant : `rop:lieux:vent_survey`

Ventilation, niveau 0. Repère : Grille de secours au-dessus de la dernière barricade.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille vent, variante survey_branch, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-15 : Passer sans attirer la créature

**Localisation :** Conduits des prospecteurs

**Dimensions et ancrage :** {"authoredMetres":[56,1.1,3.4],"widthModelUnits":2350,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/vent_survey.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Conduits des prospecteurs — étude d’ambiance

![Conduits des prospecteurs — étude d’ambiance](production/vent-survey-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-vent-survey-study-v1` ; 1672 × 941 ; 2837733 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Une coupe dégage la galerie sous le poste de relevés. Une lumière ambrée éclaire les supports et les câbles au pied des bâtiments.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| vent_survey>vent_hab | Conduits de l’habitat | side-bulkhead | 170 / 0.7 | enfant |
| vent_survey>survey | Bureau des prospecteurs | side-bulkhead | 2180 / 0.7 | enfant |
| vent_survey>refuge | Cache des conduits | rear-bay | 658 / 0.7 | enfant |

### Cache des conduits

Identifiant : `rop:lieux:refuge`

Ventilation, niveau 0. Repère : Petit renfoncement hors des axes de ventilation.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille refuge, variante service_recess, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-07 : Préparer une petite cache ; rop-16 : Regagner la cache

**Localisation :** Cache des conduits

**Dimensions et ancrage :** {"authoredMetres":[41.7,1.1,3.4],"widthModelUnits":1750,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/refuge.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Cache des conduits — étude d’ambiance

![Cache des conduits — étude d’ambiance](production/refuge-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-refuge-study-v1` ; 1672 × 941 ; 2522929 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Une guirlande d’étoiles en papier éclaire la petite tente entre les gaines de service. Le refuge donne ici sur une terrasse ouverte.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| refuge>vent_survey | Conduits des prospecteurs | side-bulkhead | 170 / 0.7 | enfant |
| refuge>wash | Buanderie | side-bulkhead | 1580 / 0.7 | enfant |
| refuge>nest | Renfoncement des câbles | rear-bay | 1180 / 0.7 | service-nest |

### Hangar scientifique

Identifiant : `rop:lieux:hangar`

Recherche, niveau 0. Repère : Navette de service, passerelle et réserves de carburant.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille hangar, variante shuttle_bay, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-13 : Déverrouiller la navette scientifique ; rop-14 : Vérifier l’embarquement

**Localisation :** Hangar scientifique

**Dimensions et ancrage :** {"authoredMetres":[78.6,9,3.4],"widthModelUnits":3300,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/hangar.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Hangar scientifique — étude d’ambiance

![Hangar scientifique — étude d’ambiance](production/hangar-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-hangar-study-v1` ; 1672 × 941 ; 2832678 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- La charpente domine le berceau vide. Les colis regroupés sur le côté dégagent la rampe.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| hangar>science | Laboratoire de la Compagnie | side-bulkhead | 170 / 0.69 | scienceClearance |
| hangar>shuttle | Navette de la Compagnie | side-bulkhead | 3130 / 0.69 | selon phase |

### Navette de la Compagnie

Identifiant : `rop:lieux:shuttle`

Recherche, niveau 0. Repère : Sas arrière, sièges et commandes de navigation.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille shuttle, variante pressure_shell, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-14 : Désengager la trajectoire automatique ; rop-14 : Décoller

**Localisation :** Navette de la Compagnie

**Dimensions et ancrage :** {"authoredMetres":[51.2,2.8,3.4],"widthModelUnits":2150,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/shuttle.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Navette de la Compagnie — étude d’ambiance

![Navette de la Compagnie — étude d’ambiance](production/shuttle-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-shuttle-study-v1` ; 1672 × 941 ; 2804311 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Deux rangées de sièges sous harnais encadrent la coursive. La coque arrondie se referme autour du hublot.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| shuttle>hangar | Hangar scientifique | side-bulkhead | 170 / 0.7 | selon phase |

### Buanderie

Identifiant : `rop:lieux:wash`

Habitat, niveau 0. Repère : Machines, linge abandonné et évier de service.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille utility, variante laundry_racks, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-15 : Récupérer de l’eau

**Localisation :** Buanderie

**Dimensions et ancrage :** {"authoredMetres":[44,9,3.4],"widthModelUnits":1850,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/wash.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Buanderie — Une machine entrouverte

![Buanderie — Une machine entrouverte](production/wash-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-wash-study-v1` ; 1672 × 941 ; 2854610 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books situe le récit dans la colonie. Le plan du lieu relève du jeu. (S1).

**Interprétations :**

- Le linge plié remplit le chariot devant les machines. L’évier se trouve sous le miroir, à côté du dévidoir rouge.
- Repère du modèle du jeu (wash) — Machines, linge abandonné et évier de service.

**Chronologie :** Colonie en 2179, étude d’ambiance sans attribution à une scène précise.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Le linge resté dans la machine ouverte suggère une tâche interrompue. La disposition des arrivées d’eau et le revêtement du sol sont interprétés.
- Image de production en une seule couche. Les collisions, les seuils et la parallaxe restent ceux du jeu.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| wash>refuge | Cache des conduits | side-bulkhead | 170 / 0.69 | enfant |
| wash>mess | Réfectoire | side-bulkhead | 1680 / 0.69 | selon phase |
| wash>hab | Coursive résidentielle | rear-bay | 518 / 0.28 | selon phase |
| wash>greenhouse | Serre vitrée | rear-bay | 1030 / 0.81 | selon phase |

### Relais de communications

Identifiant : `rop:lieux:relay`

Administration, niveau 1. Repère : Baie relais et émetteurs directionnels.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille archive, variante relay_backbone, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Relais de communications

**Dimensions et ancrage :** {"authoredMetres":[46.4,2.8,3.4],"widthModelUnits":1950,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/relay.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Relais de communications — étude d’ambiance

![Relais de communications — étude d’ambiance](production/relay-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-relay-study-v1` ; 1672 × 941 ; 2906930 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Les câbles de liaison pendent entre les baies informatiques. Un siège pliant marque le poste de veille.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| relay>records | Salle des archives | side-bulkhead | 170 / 0.7 | selon phase |
| relay>ops | Contrôle colonial | side-bulkhead | 1780 / 0.7 | selon phase |
| relay>aerial | Terrasse des antennes | rear-bay | 480 / 0.7 | selon phase |

### Réserve médicale

Identifiant : `rop:lieux:clinic_store`

Médical, niveau 0. Repère : Tiroirs de soins et stockage réfrigéré.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille medical, variante cold_storage, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** rop-09 : Prendre les soins d’urgence

**Localisation :** Réserve médicale

**Dimensions et ancrage :** {"authoredMetres":[40.5,2.8,3.4],"widthModelUnits":1700,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/clinic_store.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Réserve médicale — étude d’ambiance

![Réserve médicale — étude d’ambiance](production/clinic-store-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-clinic-store-study-v1` ; 1672 × 941 ; 2714908 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Des piles de linge clair occupent les rayonnages entre les meubles réfrigérés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| clinic_store>med | Infirmerie | side-bulkhead | 170 / 0.7 | selon phase |
| clinic_store>biomed | Atelier biomédical | rear-bay | 1160 / 0.7 | service-biomed |

### Office de la cuisine

Identifiant : `rop:lieux:pantry`

Habitat, niveau 0. Repère : Passe-plats, chambre froide et escalier réservé au personnel.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille canteen, variante pantry-service-loop, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Office de la cuisine

**Dimensions et ancrage :** {"authoredMetres":[50,9,3.4],"widthModelUnits":2100,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/pantry.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Office de la cuisine — étude d’ambiance

![Office de la cuisine — étude d’ambiance](production/pantry-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-pantry-study-v1` ; 1672 × 941 ; 2761698 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Des bandes colorées distinguent les rations. La lumière ambrée de la cuisine déborde sur l’évier en acier.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| pantry>mess | Réfectoire | side-bulkhead | 170 / 0.81 | selon phase |
| pantry>hab | Coursive résidentielle | side-bulkhead | 1930 / 0.81 | service-pantry |

### Atelier biomédical

Identifiant : `rop:lieux:biomed`

Médical, niveau 0. Repère : Banc de réparation, berceaux de moniteurs et porte de la réserve.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille medical, variante biomed-service-loop, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Atelier biomédical

**Dimensions et ancrage :** {"authoredMetres":[58.3,9,3.4],"widthModelUnits":2450,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/biomed.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Atelier biomédical — étude d’ambiance

![Atelier biomédical — étude d’ambiance](production/biomed-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-biomed-study-v1` ; 1672 × 941 ; 2614078 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Une loupe et des lampes articulées encadrent les moniteurs de l’établi. Des outils sont rangés sur la cloison latérale.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| biomed>med | Infirmerie | side-bulkhead | 170 / 0.81 | selon phase |
| biomed>clinic_store | Réserve médicale | side-bulkhead | 2280 / 0.81 | service-biomed |

### Terrasse des antennes

Identifiant : `rop:lieux:aerial`

Administration, niveau 2. Repère : Mâts inclinés par le vent, boîtier de synchronisation et cage d’escalier.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille exterior, variante aerial-service-loop, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Terrasse des antennes

**Dimensions et ancrage :** {"authoredMetres":[64.3,9,3.4],"widthModelUnits":2700,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/aerial.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Tour Uplink de Hadley’s Hope — étude extérieure

![Tour Uplink de Hadley’s Hope — étude extérieure](production/uplink-study-v1.png)

**Rôle :** contexte visuel associé. **Fichier :** `prod-uplink-study-v1` ; 1254 × 1254 ; 1511242 octets.

**Sources :** [R24](https://propstore.com/product/aliens-1986/lot-13-uplink-tower-model-miniature/)

- La miniature de la tour Uplink a servi aux plans lointains de Hadley’s Hope dans Aliens. (R24).

**Interprétations :**

- La tour extérieure fournit un contexte architectural à la terrasse des antennes du projet.
- Le plan, le chemin d’accès et la terrasse jouable ne sont pas établis par la miniature ; ils restent à produire et à vérifier.

**Chronologie :** Référence extérieure d’Aliens (1986) associée à l’adaptation de la colonie en 2179.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Structure entière relue ; la tour reste une référence de production extérieure, sans ancrage au runtime.
- Fin bruit alpha résiduel hors silhouette signalé ; détourage destiné à l’illustration documentaire, non certifié pour un sprite.
- La silhouette principale reste entière au seuil alpha 16 ; seuls des pixels faibles (alpha 1 à 15) atteignent la périphérie.

#### Illustration de production — Terrasse des antennes — étude d’ambiance

![Terrasse des antennes — étude d’ambiance](production/aerial-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-aerial-study-v1` ; 1672 × 941 ; 2971914 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Les paraboles se découpent dans l’orage. Les câbles posés sur le toit longent le garde-corps.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| aerial>relay | Relais de communications | side-bulkhead | 170 / 0.81 | selon phase |
| aerial>ops | Contrôle colonial | side-bulkhead | 2530 / 0.81 | service-aerial |

### Atelier de manutention

Identifiant : `rop:lieux:workshop`

Logistique, niveau 0. Repère : Chaîne de palan, établi moteur et galerie vers le processeur six.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille hangar, variante workshop-service-loop, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Atelier de manutention

**Dimensions et ancrage :** {"authoredMetres":[71.4,9,3.4],"widthModelUnits":3000,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/workshop.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Atelier de manutention — étude d’ambiance

![Atelier de manutention — étude d’ambiance](production/workshop-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-workshop-study-v1` ; 1672 × 941 ; 2666844 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Le pont roulant rouge surplombe le chariot et le capot jaune. Des traces d’huile brillent sur le sol.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| workshop>garage | Garage des prospecteurs | side-bulkhead | 170 / 0.81 | selon phase |
| workshop>processor6 | Processeur six | side-bulkhead | 2830 / 0.81 | service-workshop |

### Dérivation des eaux grises

Identifiant : `rop:lieux:drain`

Maintenance, niveau -2. Repère : Deux vannes de purge, cuves fermées et passerelle latérale sèche.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille maintenance, variante drain-service-loop, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Dérivation des eaux grises

**Dimensions et ancrage :** {"authoredMetres":[67.9,9,3.4],"widthModelUnits":2850,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/drain.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Dérivation des eaux grises — étude d’ambiance

![Dérivation des eaux grises — étude d’ambiance](production/drain-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-drain-study-v1` ; 1672 × 941 ; 2928204 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- La passerelle en caillebotis franchit un mince filet d’eau entre les conduites oxydées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| drain>pump | Station de pompage | side-bulkhead | 170 / 0.81 | selon phase |
| drain>coolant | Galerie du refroidissement | side-bulkhead | 2680 / 0.81 | service-drain |

### Renfoncement des câbles

Identifiant : `rop:lieux:nest`

Ventilation, niveau 1. Repère : Rubans colorés, couverture pliée et petite grille d’observation.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille refuge, variante nest-service-loop, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Renfoncement des câbles

**Dimensions et ancrage :** {"authoredMetres":[46.4,1.2,2.2],"widthModelUnits":1950,"navigableZ":[0.7,0.7],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/nest.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Renfoncement des câbles — étude d’ambiance

![Renfoncement des câbles — étude d’ambiance](production/nest-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-nest-study-v1` ; 1672 × 941 ; 2625064 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Les câbles composent une niche au-dessus de la couche de fortune. Le garde-corps laisse voir les bâtiments en contrebas.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| nest>vent_med | Conduits de l’infirmerie | side-bulkhead | 170 / 0.7 | enfant |
| nest>refuge | Cache des conduits | side-bulkhead | 1780 / 0.7 | service-nest |

### Serre vitrée

Identifiant : `rop:lieux:greenhouse`

Habitat, niveau 0. Repère : Dôme vitré hémisphérique : présence attestée, culture et plan interprétés.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Famille greenhouse, variante glass_dome, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Serre vitrée

**Dimensions et ancrage :** {"authoredMetres":[65.5,9,5.5],"widthModelUnits":2750,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/greenhouse.png) · 1774 × 887

**Production documentaire :** illustration_present.

#### Illustration de production — Serre hémisphérique — étude de lieu

![Serre hémisphérique — étude de lieu](production/greenhouse-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-greenhouse-study-v1` ; 1774 × 887 ; 2808599 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait décrit une serre hémisphérique en matériau vitré parmi les bâtiments de la colonie. (R1).

**Interprétations :**

- Ossature précise, porte, plantations, équipements et implantation sont interprétés.
- L’image ne fixe ni dimensions officielles, ni circulation, ni parallaxe finale du niveau.

**Chronologie :** Étude de la serre visible à l’arrivée de Brackett en 2179.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Vue extérieure relue : dôme vitré hémisphérique, cultures, sas fermé et terrain rocheux.
- Volumes détaillés, assemblage des panneaux et sas interprétés ; aucune cote officielle ou ouverture jouable certifiée.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| greenhouse>recreation | Centre de loisirs | side-bulkhead | 170 / 0.69 | selon phase |
| greenhouse>wash | Buanderie | side-bulkhead | 2580 / 0.69 | selon phase |

### Armurerie de la garnison

Identifiant : `rop:lieux:armory`

Administration, niveau 1. Repère : Râteliers identifiés et dépôt séparé du poste de commandement.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Famille garrison, variante racks, ambiance cold. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** {"authoredMetres":[52.4,9,5.5],"widthModelUnits":2200,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/armory.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Armurerie de la garnison — étude d’ambiance

![Armurerie de la garnison — étude d’ambiance](production/armory-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-armory-study-v1` ; 1672 × 941 ; 2720414 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Des casiers grillagés et des bacs fermés longent un sol à carreaux sous les tubes fluorescents.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| armory>briefing | Poste de la garnison | side-bulkhead | 170 / 0.69 | selon phase |
| armory>ops | Contrôle colonial | side-bulkhead | 2030 / 0.69 | selon phase |

### Galerie biomécanique

Identifiant : `rop:lieux:derelict_gallery`

Épave, niveau 0. Repère : Coque nervurée ; le passage continue au-delà du seuil.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R2](https://www.avpgalaxy.net/website/interviews/christopher-golden/)

**Apparence :** Famille derelict, variante organic_vault, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Galerie biomécanique

**Dimensions et ancrage :** {"authoredMetres":[57.1,9,5.5],"widthModelUnits":2400,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/derelict_gallery.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Galerie biomécanique — étude d’ambiance

![Galerie biomécanique — étude d’ambiance](production/derelict-gallery-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-derelict-gallery-study-v1` ; 1672 × 941 ; 2926280 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Des arches minérales longent une coursive bordée de câbles. Des lumières froides et chaudes alternent sous la voûte.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| derelict_gallery>derelict | Seuil de l’épave | organic-shell | 170 / 0.69 | selon phase |
| derelict_gallery>pilot_chamber | Chambre du pilote | organic-shell | 2230 / 0.69 | selon phase |

### Chambre du pilote

Identifiant : `rop:lieux:pilot_chamber`

Épave, niveau 0. Repère : Siège fossile central, sans déplacement du pilote vers la colonie.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R2](https://www.avpgalaxy.net/website/interviews/christopher-golden/)

**Apparence :** Famille derelict, variante organic_vault, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Chambre du pilote

**Dimensions et ancrage :** {"authoredMetres":[71.4,9,5.5],"widthModelUnits":3000,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/pilot_chamber.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Chambre du pilote — étude d’ambiance

![Chambre du pilote — étude d’ambiance](production/pilot-chamber-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-pilot-chamber-study-v1` ; 1672 × 941 ; 2595531 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Un siège de pierre fait face à un instrument circulaire. Les arcades ouvrent la salle sur un horizon orangé.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| pilot_chamber>derelict_gallery | Galerie biomécanique | organic-shell | 170 / 0.69 | selon phase |
| pilot_chamber>egg_vault | Cale aux œufs | organic-shell | 2830 / 0.69 | selon phase |

### Cale aux œufs

Identifiant : `rop:lieux:egg_vault`

Épave, niveau -1. Repère : Nappe de brume et ovoides sous la coque ; parcours d’observation original.

**Provenance :** lieu_reconstitue_plan_original_non_cote. Références : [R2](https://www.avpgalaxy.net/website/interviews/christopher-golden/)

**Apparence :** Famille derelict, variante organic_vault, ambiance amber. Parcours relié et jouable. Implantation et distances non attestées dans le texte intégral.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Circulation, exploration ou service relié au plan existant.

**Localisation :** Cale aux œufs

**Dimensions et ancrage :** {"authoredMetres":[67.9,9,5.5],"widthModelUnits":2850,"navigableZ":[0.25,0.9],"officialMeasurements":false}

**État :** génération = painted_background_present ; intégration = fond_peint_et_repli_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Fond en jeu** · [Copie du décor](../planes/egg_vault.png) · 1672 × 941

**Production documentaire :** illustration_present.

#### Illustration de production — Cale aux œufs — étude d’ambiance

![Cale aux œufs — étude d’ambiance](production/egg-vault-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-egg-vault-study-v1` ; 1672 × 941 ; 2624563 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Des volumes sombres aux reflets d’ambre affleurent dans la résine noire. Une lumière bleue traverse la cale. Le relief suggère le lit d’œufs sans en préciser la forme ou le nombre.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Une copie identique sert de fond dans la salle. Les accès, les collisions et les distances restent ceux du modèle jouable.

**À compléter :**

- Vérifier le raccord du fond mobile aux cloisons et aux objets de premier plan dans chaque état de la salle.
- Vérifier chaque seuil, sa cloison, l’arrivée dégagée et l’aller-retour en jeu.
- Plans et dimensions officiels non établis par les sources consultées.

**Contrôles attendus :**

- Porte intégrée à un support visible et physiquement accessible.
- Changements d’étage avec un accès approprié ; scènes orbitales séparées.
- Mesures listées = modèle du projet, jamais cotation officielle revendiquée.

**Connexions :**

| Accès | Destination | Montage | x / z | Condition |
| --- | --- | --- | --- | --- |
| egg_vault>pilot_chamber | Chambre du pilote | organic-shell | 170 / 0.69 | selon phase |

### Baie et sas du récupérateur

Identifiant : `rop:lieux:salvage_bay`

Séquence extérieure au plan colonial, attestée dans l’extrait. Ne pas la relier à la colonie par une porte.

**Provenance :** sequence_roman_absente_du_parcours. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Vue de référence, matériaux, échelle et circulation à documenter.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Jeu :** Lieu manquant ; aucune porte locale vers Hadley’s Hope.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Baie et sas du récupérateur — étude d’ambiance

![Baie et sas du récupérateur — étude d’ambiance](production/salvage-bay-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-salvage-bay-study-v1` ; 1672 × 941 ; 2625168 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- Le grand cadre d’amarrage fait face au chariot. La rambarde jaune souligne le seuil du sas latéral.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Décor jouable, acteurs, objectifs et transitions propres à la scène absents.
- Références et plan architectural à établir.

**Contrôles attendus :**

- Ne jamais relier Gateway ou la récupération spatiale à LV-426 par une porte.

### Navette retrouvée / couchette de Ripley

Identifiant : `rop:lieux:salvage_shuttle`

Séquence extérieure au plan colonial, attestée dans l’extrait. Ne pas la relier à la colonie par une porte.

**Provenance :** sequence_roman_absente_du_parcours. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Vue de référence, matériaux, échelle et circulation à documenter.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Jeu :** Lieu manquant ; aucune porte locale vers Hadley’s Hope.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Navette retrouvée / couchette de Ripley — étude d’ambiance

![Navette retrouvée / couchette de Ripley — étude d’ambiance](production/salvage-shuttle-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-salvage-shuttle-study-v1` ; 1672 × 941 ; 2495963 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- La couchette ouverte et les couvertures défaites occupent l’étroite cabine éclairée par le hublot.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Décor jouable, acteurs, objectifs et transitions propres à la scène absents.
- Références et plan architectural à établir.

**Contrôles attendus :**

- Ne jamais relier Gateway ou la récupération spatiale à LV-426 par une porte.

### Service médical de Gateway Station

Identifiant : `rop:lieux:orbital_medical`

Séquence extérieure au plan colonial, attestée dans l’extrait. Ne pas la relier à la colonie par une porte.

**Provenance :** sequence_roman_absente_du_parcours. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Vue de référence, matériaux, échelle et circulation à documenter.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Jeu :** Lieu manquant ; aucune porte locale vers Hadley’s Hope.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Service médical de Gateway Station — étude d’ambiance

![Service médical de Gateway Station — étude d’ambiance](production/orbital-medical-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-orbital-medical-study-v1` ; 1672 × 941 ; 2696554 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- La courbe de la Terre emplit la fenêtre inclinée. Une couverture bleue et des fougères adoucissent la lumière du poste médical.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Décor jouable, acteurs, objectifs et transitions propres à la scène absents.
- Références et plan architectural à établir.

**Contrôles attendus :**

- Ne jamais relier Gateway ou la récupération spatiale à LV-426 par une porte.

### Cabine de descente de Brackett

Identifiant : `rop:lieux:dropship_arrival`

Séquence extérieure au plan colonial, attestée dans l’extrait. Ne pas la relier à la colonie par une porte.

**Provenance :** sequence_roman_absente_du_parcours. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Vue de référence, matériaux, échelle et circulation à documenter.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Jeu :** Lieu manquant ; aucune porte locale vers Hadley’s Hope.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Cabine de descente de Brackett — étude d’ambiance

![Cabine de descente de Brackett — étude d’ambiance](production/dropship-arrival-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-dropship-arrival-study-v1` ; 1672 × 941 ; 3040428 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- Les sièges à harnais orange longent les hublots striés de pluie. Les poignées épaisses ponctuent la cabine.

**Chronologie :** Scène indépendante de la carte coloniale ; ellipse de récit explicite.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Décor jouable, acteurs, objectifs et transitions propres à la scène absents.
- Références et plan architectural à établir.

**Contrôles attendus :**

- Ne jamais relier Gateway ou la récupération spatiale à LV-426 par une porte.

### Pont de pilotage du récupérateur

Identifiant : `rop:lieux:salvage_flight_deck`

Poste où Moore reste pendant la descente des autres récupérateurs.

**Provenance :** lieu_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Consoles, sièges, affichages et volumes à documenter.

**Chronologie :** 16 mai 2179 — récupération spatiale.

**Jeu :** Scène hors carte coloniale ; aucun ajout de porte locale.

**Localisation :** salvage_flight_deck

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Pont de pilotage du récupérateur — étude d’ambiance

![Pont de pilotage du récupérateur — étude d’ambiance](production/salvage-flight-deck-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-salvage-flight-deck-study-v1` ; 1672 × 941 ; 2826032 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- Deux fauteuils usés font face à la baie du remorqueur. Un écran rond se détache parmi les instruments de navigation.

**Chronologie :** 16 mai 2179 — récupération spatiale.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Scène, décor, profil de Moore et raccord vers la baie à produire.

**Contrôles attendus :**

- Conserver Moore au poste de pilotage dans cette scène ; pas dans le groupe qui descend.

## Armes et équipements

### M41A · fusil à impulsion

Identifiant : `rop:armes_equipements:pulse`

M41A utilisable dans le modèle récupéré.

**Provenance :** equipement_de_gameplay. Références : [R8](https://propstore.com/product/aliens-1986/m41a-pulse-rifle/)

**Apparence :** Silhouette, poignée supérieure, canon, lance-grenades et compteur à contrôler. Chargeur de 30 = règle du jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** référence visuelle du film ; chargeur de 30 = équilibre de jeu. Règles de jeu : {"fuel":60,"grenades":3,"issueDuration":2,"flameRange":350,"flameDamage":11,"flameInterval":0.16,"grenadeRange":560,"grenadeRadius":135,"grenadeDamage":95}.

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**Tentatives sans nouvelle livraison :**

- 2026-11-26 — Lot d’essais M41A/M240 refusé par le service ; aucun PNG exploitable récupéré pour cette entrée.

**À compléter :**

- PNG individuel et vues utiles absents.
- Poses tenue, visée, tir et rechargement à produire pour les personnages admissibles.
- Lot d’essais M41A/M240 refusé par le service ; aucun PNG exploitable récupéré pour cette entrée.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### M240 · lance-flammes

Identifiant : `rop:armes_equipements:flame`

M240 facultatif du râtelier.

**Provenance :** reference_identifiee_implementation_adaptee. Références : [R4](https://propstore.com/product/aliens-1986/19-ellen-ripleys-sigourney-weaver-practical-special-effects-m240-flamethrower/), [R15](https://propstore.com/product/aliens-1986/lot-12-lightweight-colonial-marine-flamethrower/)

**Apparence :** Référence d’accessoire du film ; dotation exacte dans le roman à confirmer.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** accessoire du film attesté R4 ; attribution dans ce roman à confirmer. Règles de jeu : {"fuel":60,"grenades":3,"issueDuration":2,"flameRange":350,"flameDamage":11,"flameInterval":0.16,"grenadeRange":560,"grenadeRadius":135,"grenadeDamage":95}.

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**Tentatives sans nouvelle livraison :**

- 2026-11-26 — Lot d’essais M41A/M240 refusé par le service ; aucun PNG exploitable récupéré pour cette entrée.

**À compléter :**

- PNG individuel et vues utiles absents.
- Poses tenue, visée, tir et rechargement à produire pour les personnages admissibles.
- Lot d’essais M41A/M240 refusé par le service ; aucun PNG exploitable récupéré pour cette entrée.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Lance-grenades sous canon

Identifiant : `rop:armes_equipements:grenade`

Mode sous-canon du M41A, projectile et explosion natifs.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Reste attaché au bon fusil ; pas une arme autonome ajoutée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** complément du M41A ; règles et réserve originales. Règles de jeu : {"fuel":60,"grenades":3,"issueDuration":2,"flameRange":350,"flameDamage":11,"flameInterval":0.16,"grenadeRange":560,"grenadeRadius":135,"grenadeDamage":95}.

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**À compléter :**

- PNG individuel et vues utiles absents.
- Poses tenue, visée, tir et rechargement à produire pour les personnages admissibles.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Fusil à pompe — présence à vérifier

Identifiant : `rop:armes_equipements:shotgun`

Référence du fusil de Hicks dans Aliens ; aucun porteur ou scène de River of Pain confirmé.

**Provenance :** presence_dans_ce_recit_a_verifier. Références : [R9](https://propstoreauction.com/lot-details/index/catalog/318/lot/94872/Lot-19-ALIENS-1986-Corporal-Dwayne-Hicks-Michael-Biehn-Hero-Shotgun)

**Apparence :** Forme filmique documentée ; pas d’ajout automatique à la dotation de Brackett.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**À compléter :**

- PNG individuel et vues utiles absents.
- Présence dans River of Pain non confirmée ; ne pas ajouter par analogie avec Aliens.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Pile de service

Identifiant : `rop:armes_equipements:cell`

Équipement du système d’inventaire colonial.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Pile de service","capacity":6}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Pile de service","capacity":6},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-cell](../assets/item-cell.png) — 1536 × 1024, pose inventory, ancre 785/523

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Fil de raccordement

Identifiant : `rop:armes_equipements:wire`

Équipement du système d’inventaire colonial.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Fil de raccordement","capacity":6}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Fil de raccordement","capacity":6},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-wire](../assets/item-wire.png) — 1536 × 1024, pose inventory, ancre 765/526

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Boîtier vide

Identifiant : `rop:armes_equipements:casing`

Équipement du système d’inventaire colonial.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Boîtier vide","capacity":4}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Boîtier vide","capacity":4},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-casing](../assets/item-casing.png) — 1536 × 1024, pose inventory, ancre 768/509

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Balise sonore

Identifiant : `rop:armes_equipements:decoy`

création de gameplay

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Balise sonore","capacity":2}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Balise sonore","capacity":2},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-decoy](../assets/item-decoy.png) — 1362 × 1155, pose inventory, ancre 653/568

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Portion froide

Identifiant : `rop:armes_equipements:ration`

Équipement du système d’inventaire colonial.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Portion froide","healing":25}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Portion froide","healing":25},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-ration](../assets/item-ration.png) — 1536 × 1024, pose inventory, ancre 763/509

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Trousse de soins

Identifiant : `rop:armes_equipements:medkit`

règle de soin simplifiée

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Trousse de soins","capacity":8}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Trousse de soins","capacity":8},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-medkit](../assets/item-medkit.png) — 1536 × 1024, pose inventory, ancre 753/514

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Munitions M41A

Identifiant : `rop:armes_equipements:ammo`

Équipement du système d’inventaire colonial.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Munitions M41A","capacity":150}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Munitions M41A","capacity":150},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-ammo](../assets/item-ammo.png) — 1536 × 1024, pose inventory, ancre 769/524

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Fusée de détresse

Identifiant : `rop:armes_equipements:flare`

durée simulée

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Équipement de l’inventaire interprété dans le langage industriel du film. La fonction et l’identifiant proviennent des données du DLC ; dessin généré, sans certification d’un modèle canonique exact ni ajout de capacité de jeu.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. {"label":"Fusée de détresse","capacity":8}

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** {"inventoryRules":{"label":"Fusée de détresse","capacity":8},"physicalMeasurement":"non_documentee"}

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-flare](../assets/item-flare.png) — 1536 × 1024, pose inventory, ancre 781/523

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Détecteur

Identifiant : `rop:armes_equipements:tracker`

Détecteur de mouvements et interface natifs.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Forme documentée dans le registre d’images ; portée et détection simplifiées pour le jeu. Corps guidé par les photographies de la réplique Master Replicas M314 et boîtier d’écran guidé par un accessoire filmique présenté par Propstore. La réplique n’est pas un original de tournage. Poignée ouverte et écran latéral saillant conservés ; affichage radar et petits détails de surface interprétés, sans certification 1:1.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. présent · contacts locaux et échos

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-tracker](../assets/item-tracker.png) — 1312 × 1199, pose inventory, ancre 672/586

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Poste à souder

Identifiant : `rop:armes_equipements:weld`

Outil de soudure des passages.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Prise, câble, porte ciblée et point d’effet alignés. Référence photographique fournie : accessoire de soudage portatif d’Aliens (1986). Poignée nervurée, clip latéral, commande rouge, embout transversal et écran de protection relevé conservés. Interprétation peinte sans effet de découpe ni ajout de capacité de jeu ; reproduction 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. présent · soudures physiques

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-weld](../assets/item-weld.png) — 1254 × 1254, pose inventory, ancre 634/636

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Lampe

Identifiant : `rop:armes_equipements:light`

Lampe de service à batterie.

**Provenance :** equipement_de_gameplay. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Lentille, prise, faisceau et attachage alignés sur l’action. Référence photographique Propstore : USCM Shoulder Torch Pack, collection Harry Harris. Boîtier perforé, poignée ouverte, bras articulés et tête carrée à lentille circulaire conservés. Interprétation peinte sans faisceau actif ; aucun modèle 1:1 certifié.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. présent · batterie et faisceau

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = png_inventaire ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [item-light](../assets/item-light.png) — 1536 × 1024, pose inventory, ancre 768/508

**Production documentaire :** no_production_image.

**À compléter :**


**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Balise de repli

Identifiant : `rop:armes_equipements:marker`

Balise de repli du gameplay.

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette, pièces et marquages à documenter.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Objet ou commande natif. présent · repères persistants

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Secours et récupération

**Emplacement sur la planche** · en haut à gauche.

![Secours et récupération](production/sheet-secours-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-secours-study-v1` ; 1254 × 1254 ; 2862138 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Balise de repli en haut à gauche.
- Robot de découpe de récupération en haut à droite.
- Scanner de récupération en bas à gauche.
- Scaphandre de récupération en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG individuel et vues utiles absents.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Robot de découpe de récupération

Identifiant : `rop:armes_equipements:cutter`

Robot de découpe de récupération spatiale.

**Provenance :** reference_identifiee_implementation_adaptee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Réserver à la séquence de récupération ; aucune attribution marine sans source.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Secours et récupération

**Emplacement sur la planche** · en haut à droite.

![Secours et récupération](production/sheet-secours-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-secours-study-v1` ; 1254 × 1254 ; 2862138 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Balise de repli en haut à gauche.
- Robot de découpe de récupération en haut à droite.
- Scanner de récupération en bas à gauche.
- Scaphandre de récupération en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG individuel et vues utiles absents.
- Scène spatiale et fonctionnalités propres absentes du parcours.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Scanner de récupération

Identifiant : `rop:armes_equipements:scanner`

Scanner de récupération spatiale.

**Provenance :** reference_identifiee_implementation_adaptee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Capteur distinct du détecteur de mouvements colonial.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Secours et récupération

**Emplacement sur la planche** · en bas à gauche.

![Secours et récupération](production/sheet-secours-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-secours-study-v1` ; 1254 × 1254 ; 2862138 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Balise de repli en haut à gauche.
- Robot de découpe de récupération en haut à droite.
- Scanner de récupération en bas à gauche.
- Scaphandre de récupération en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG individuel et vues utiles absents.
- Scène spatiale et fonctionnalités propres absentes du parcours.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Scaphandre de récupération

Identifiant : `rop:armes_equipements:suit`

Scaphandre de récupération spatiale.

**Provenance :** reference_identifiee_implementation_adaptee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Casque, combinaison, gants et joints à documenter pour cette scène.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Secours et récupération

**Emplacement sur la planche** · en bas à droite.

![Secours et récupération](production/sheet-secours-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-secours-study-v1` ; 1254 × 1254 ; 2862138 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Balise de repli en haut à gauche.
- Robot de découpe de récupération en haut à droite.
- Scanner de récupération en bas à gauche.
- Scaphandre de récupération en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG individuel et vues utiles absents.
- Scène spatiale et fonctionnalités propres absentes du parcours.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Pistolet-grappin de la navette

Identifiant : `rop:armes_equipements:grappler`

Déposé sur les commandes de la navette de Ripley ; distinct du réseau de bras de capture de la baie.

**Provenance :** reference_identifiee_implementation_adaptee. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Arme/outil et emplacement à référencer séparément des bras qui retiennent le vaisseau.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** salvage_shuttle

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**À compléter :**

- PNG individuel et vues utiles absents.
- Scène spatiale et fonctionnalités propres absentes du parcours.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Smartgun

Identifiant : `rop:armes_equipements:smartgun`

Ne pas déduire sa présence dans River of Pain du seul arsenal de la franchise.

**Provenance :** presence_dans_ce_recit_a_verifier. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette, pièces et marquages à documenter.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**À compléter :**

- PNG individuel et vues utiles absents.
- Présence dans River of Pain non confirmée ; ne pas ajouter par analogie avec Aliens.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Tourelle automatique

Identifiant : `rop:armes_equipements:sentry`

Ne pas déduire sa présence dans River of Pain du seul arsenal de la franchise.

**Provenance :** presence_dans_ce_recit_a_verifier. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette, pièces et marquages à documenter.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**À compléter :**

- PNG individuel et vues utiles absents.
- Présence dans River of Pain non confirmée ; ne pas ajouter par analogie avec Aliens.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Pistolet de service

Identifiant : `rop:armes_equipements:pistol`

Ne pas déduire sa présence dans River of Pain du seul arsenal de la franchise.

**Provenance :** presence_dans_ce_recit_a_verifier. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette, pièces et marquages à documenter.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucun objet jouable spécifique livré dans ce DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** no_production_image.

**À compléter :**

- PNG individuel et vues utiles absents.
- Présence dans River of Pain non confirmée ; ne pas ajouter par analogie avec Aliens.

**Contrôles attendus :**

- Une forme filmique ne prouve pas sa dotation dans le roman.
- Conserver portée, ressources, règles et sauvegardes natives.

### Outils portés des résidents

Identifiant : `rop:armes_equipements:resident-tools`

Accessoire métier inclus dans certains PNG humains, sans sprite autonome.

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Conserver outil, prise et échelle propres au résident.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Ne crée pas un objet récupérable.

**Localisation :** Coursive résidentielle ; Magasin de fret ; Garage des prospecteurs ; Centre de loisirs

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = inclus_dans_png_personnage_et_rendu_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [vale-idle-right](../assets/vale-idle-right.png) — 1014 × 1551, pose idle, ancre 510/1548 ; [ferris-idle-right](../assets/ferris-idle-right.png) — 1024 × 1536, pose idle, ancre 495/1526 ; [hale-idle-right](../assets/hale-idle-right.png) — 1024 × 1536, pose idle, ancre 490.5/1504 ; [bell-idle-right](../assets/bell-idle-right.png) — 1024 × 1536, pose idle, ancre 475/1519

**Production documentaire :** no_production_image.

**À compléter :**

- Vues individuelles et attaches modulaires pour les animations métier.

**Contrôles attendus :**

- Ne pas doubler un outil déjà inclus dans le corps.

### Gobelet porté du résident

Identifiant : `rop:armes_equipements:resident-mug`

Accessoire métier inclus dans certains PNG humains, sans sprite autonome.

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Conserver outil, prise et échelle propres au résident.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Ne crée pas un objet récupérable.

**Localisation :** Réfectoire

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = inclus_dans_png_personnage_et_rendu_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [rhee-idle-right](../assets/rhee-idle-right.png) — 1024 × 1536, pose idle, ancre 490/1533

**Production documentaire :** no_production_image.

**À compléter :**

- Vues individuelles et attaches modulaires pour les animations métier.

**Contrôles attendus :**

- Ne pas doubler un outil déjà inclus dans le corps.

### Tablette de service des résidents

Identifiant : `rop:armes_equipements:resident-tablet`

Accessoire métier inclus dans certains PNG humains, sans sprite autonome.

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Conserver outil, prise et échelle propres au résident.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Ne crée pas un objet récupérable.

**Localisation :** Infirmerie ; Salle des archives ; Relais de communications ; Atelier biomédical ; Coursive centrale ; Bureau des prospecteurs

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = inclus_dans_png_personnage_et_rendu_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [arden-idle-right](../assets/arden-idle-right.png) — 1024 × 1536, pose idle, ancre 477.5/1520 ; [becker-idle-right](../assets/becker-idle-right.png) — 1024 × 1536, pose idle, ancre 472.5/1521 ; [corban-idle-right](../assets/corban-idle-right.png) — 1024 × 1536, pose idle, ancre 504.5/1531 ; [doran-idle-right](../assets/doran-idle-right.png) — 1024 × 1536, pose idle, ancre 470.5/1499 ; [kent-idle-right](../assets/kent-idle-right.png) — 1024 × 1536, pose idle, ancre 502/1514 ; [voss-idle-right](../assets/voss-idle-right.png) — 1024 × 1536, pose idle, ancre 487/1513

**Production documentaire :** no_production_image.

**À compléter :**

- Vues individuelles et attaches modulaires pour les animations métier.

**Contrôles attendus :**

- Ne pas doubler un outil déjà inclus dans le corps.

### Linge porté du résident

Identifiant : `rop:armes_equipements:resident-linen`

Accessoire métier inclus dans certains PNG humains, sans sprite autonome.

**Provenance :** creation_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Conserver outil, prise et échelle propres au résident.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Ne crée pas un objet récupérable.

**Localisation :** Buanderie

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = png_present ; intégration = inclus_dans_png_personnage_et_rendu_natif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [sato-idle-right](../assets/sato-idle-right.png) — 1024 × 1536, pose idle, ancre 485.5/1518

**Production documentaire :** no_production_image.

**À compléter :**

- Vues individuelles et attaches modulaires pour les animations métier.

**Contrôles attendus :**

- Ne pas doubler un outil déjà inclus dans le corps.

## Props et mobilier

### Antenne technique

Identifiant : `rop:props:prop-antenna`

Communication ou mesure, raccordée au poste. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Mât et croix d’antenne de la silhouette native, boîtier de témoin conservé ; métal et fixations interprétés. Halo et couleur d’état restent Canvas natifs. Aucune fidélité filmique ou romanesque 1:1 certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Aire d’atterrissage ; Contrôle colonial ; Relais de communications ; Terrasse des antennes

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-40,"right":40,"top":-230,"bottom":0,"width":80,"height":230,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-antenna](../assets/prop-antenna.png) — 1254 × 1254, pose static, ancre 627/1075

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-set-1 | pad | 845 / 0.22 | FIXTURES / renderer | non |
| ops-set-3 | ops | 1540 / 0.22 | FIXTURES / renderer | non |
| relay-set-1 | relay | 791 / 0.22 | FIXTURES / renderer | non |
| aerial-set-2 | aerial | 2250 / 0.27 | FIXTURES / floor | non |

### Borne de loisirs

Identifiant : `rop:props:prop-arcade`

Machine du centre de loisirs avec état d’alimentation cohérent. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor arcade dessiné par le renderer v0.9 du projet. Silhouette, parties et emprise natives servent de référence ; matériaux repris du PNG vending admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; objectifs synthétiques, interactions et exemplaires collidables restent entièrement natifs. PNG entier non retouché, ancre et calibration alpha16 ; fidélité film/roman 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Centre de loisirs

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-41,"right":51,"top":-176,"bottom":0,"width":92,"height":176,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"recreation-cover1","room":"recreation","footprint":{"w":125,"d":0.17}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- recreation-set-0 · recreation · x 24 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-arcade](../assets/prop-arcade.png) — 907 × 1734, pose static, ancre 453.5/1583

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| recreation-set-0 | recreation | 417 / 0.22 | FIXTURES / renderer | non |
| recreation-set-2 | recreation | 1125 / 0.22 | FIXTURES / renderer | non |
| recreation-cover1 | recreation | 810 / 0.48 | ACTORS / renderer | oui |

### Barrière de périmètre

Identifiant : `rop:props:prop-barrier`

Guide la circulation d’un espace industriel ou extérieur. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Barrière de balisage à six bandes obliques, sur deux pieds métalliques sans socle. Le panneau est un peu plus étroit que le tracé de départ. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Accès au processeur un ; Terrasse des antennes

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-62,"right":60,"top":-68,"bottom":0,"width":122,"height":68,"centerX":-1,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- pad-detail-3 · pad · x -120 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-barrier](../assets/prop-barrier.png) — 1680 × 936, pose static, ancre 839.5/835

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-detail-3 | pad | 2001 / 0.38 | ACTORS / floor | non |
| road-detail-3 | road | 2553 / 0.38 | ACTORS / floor | non |
| plateau-detail-3 | plateau | 2001 / 0.38 | ACTORS / floor | non |
| approach-detail-3 | approach | 2208 / 0.38 | ACTORS / floor | non |
| aerial-set-5 | aerial | 1450 / 0.26 | FIXTURES / floor | non |

### Balise d’approche

Identifiant : `rop:props:prop-beacon`

Repère lumineux de la zone d’arrivée. 8 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Balise sur un poteau fin ; la lentille neutre laisse le moteur dessiner son signal et son halo selon la phase. Corps décoratif seulement ; aucune variante collidable, objectif, récompense ou fidélité filmique 1:1 admise.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Accès au processeur un ; Terrasse des antennes

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-18,"right":18,"top":-142,"bottom":0,"width":36,"height":142,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-beacon](../assets/prop-beacon.png) — 1189 × 1323, pose static, ancre 594.5/1125

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-set-0 | pad | 442 / 0.22 | FIXTURES / renderer | non |
| pad-set-3 | pad | 1652 / 0.22 | FIXTURES / renderer | non |
| road-set-0 | road | 562 / 0.22 | FIXTURES / renderer | non |
| road-set-3 | road | 2494 / 0.22 | FIXTURES / renderer | non |
| plateau-set-2 | plateau | 1450 / 0.22 | FIXTURES / renderer | non |
| approach-set-1 | approach | 1056 / 0.22 | FIXTURES / renderer | non |
| approach-set-4 | approach | 2688 / 0.22 | FIXTURES / renderer | non |
| aerial-set-9 | aerial | 2440 / 0.27 | FIXTURES / floor | non |

### Lit

Identifiant : `rop:props:prop-bed`

Distinguer mobilier médical et domestique selon la salle. 8 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Lit bas à deux pieds et oreiller à droite ; texture et couture adaptées. La couverture native conserve sa couleur de phase au-dessus du corps PNG. Corps décoratif seulement ; aucune variante collidable, objectif, récompense ou fidélité filmique 1:1 admise.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Logement des Jorden ; Infirmerie ; Chambre d’isolement ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-81,"right":81,"top":-40,"bottom":9,"width":162,"height":49,"centerX":0,"mountHeight":-9},"physicalFootprints":[{"id":"med-cover1","room":"med","footprint":{"w":210,"d":0.14}},{"id":"biomed-cover1","room":"biomed","footprint":{"w":205,"d":0.13}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-bed](../assets/prop-bed.png) — 2172 × 724, pose static, ancre 1086.5/660

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| jorden-set-0 | jorden | 354 / 0.22 | FIXTURES / renderer | non |
| jorden-set-4 | jorden | 1268 / 0.22 | FIXTURES / renderer | non |
| med-set-0 | med | 433 / 0.22 | FIXTURES / renderer | non |
| med-set-2 | med | 1207 / 0.22 | FIXTURES / renderer | non |
| med-set-5 | med | 2367 / 0.22 | FIXTURES / renderer | non |
| med-cover1 | med | 1050 / 0.48 | ACTORS / renderer | oui |
| isolation-set-0 | isolation | 362 / 0.22 | FIXTURES / renderer | non |
| biomed-cover1 | biomed | 720 / 0.46 | ACTORS / renderer | oui |

### Lampe de chevet

Identifiant : `rop:props:prop-bed-lamp`

Éclairage associé au lit et à son support. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Logement des Jorden ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Lumières de la colonie

**Emplacement sur la planche** · en haut à gauche.

![Lumières de la colonie](production/sheet-lampes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-lampes-study-v1` ; 1254 × 1254 ; 2499728 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lampe de chevet en haut à gauche.
- Éclairage de plafond en haut à droite.
- Projecteur en bas à gauche.
- Luminaire de service en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| jorden-detail-3 | jorden | 1276 / 0.38 | ACTORS / floor | non |
| biomed-set-8 | biomed | 615 / 0.27 | FIXTURES / floor | non |

### Banc

Identifiant : `rop:props:prop-bench`

Assise collective ; certaines instances sont physiques. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Banc collectif bas et large, assise gris-vert, dossier rectangulaire vert sombre à cinq séparations verticales, deux pieds épais. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 3 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Coursive centrale ; Centre de loisirs

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-64,"right":61,"top":-69,"bottom":0,"width":125,"height":69,"centerX":-1.5,"mountHeight":0},"physicalFootprints":[{"id":"concourse-cover1","room":"concourse","footprint":{"w":190,"d":0.12}},{"id":"concourse-cover3","room":"concourse","footprint":{"w":150,"d":0.1}},{"id":"recreation-cover2","room":"recreation","footprint":{"w":240,"d":0.12}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-bench](../assets/prop-bench.png) — 1686 × 933, pose static, ancre 842.5/852

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-set-0 | concourse | 420 / 0.22 | FIXTURES / renderer | non |
| concourse-set-6 | concourse | 2580 / 0.22 | FIXTURES / renderer | non |
| concourse-cover1 | concourse | 1030 / 0.47 | ACTORS / renderer | oui |
| concourse-cover3 | concourse | 2500 / 0.44 | ACTORS / renderer | oui |
| recreation-set-1 | recreation | 771 / 0.22 | FIXTURES / renderer | non |
| recreation-cover2 | recreation | 1430 / 0.51 | ACTORS / renderer | oui |

### Couverture

Identifiant : `rop:props:prop-blanket`

Textile domestique ou médical lié à son support. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Couverture verte pliée, à carreaux clairs. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-50,"right":53,"top":-25,"bottom":2,"width":103,"height":27,"centerX":1.5,"mountHeight":-2},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-blanket](../assets/prop-blanket.png) — 2127 × 739, pose static, ancre 1068/594

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| refuge-set-1 | refuge | 716 / 0.22 | FIXTURES / renderer | non |
| nest-set-1 | nest | 560 / 0.7 | FIXTURES / floor | non |

### Panneau boulonné

Identifiant : `rop:props:prop-bolt-panel`

Plaque technique fixée dans sa paroi. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Plaque à quatre nervures claires de longueurs alternées. Des boulons apparents soulignent les angles du cadre vert. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-148,"bottom":-99,"width":72,"height":49,"centerX":0,"mountHeight":99},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- refuge-detail-3 · refuge · x 80 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-bolt-panel](../assets/prop-bolt-panel.png) — 1520 × 1035, pose static, ancre 759.5/893

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| vent_hab-detail-3 | vent_hab | 1794 / 0.7 | FIXTURES / wall | non |
| vent_med-detail-3 | vent_med | 1656 / 0.7 | FIXTURES / wall | non |
| vent_survey-detail-3 | vent_survey | 1622 / 0.7 | FIXTURES / wall | non |
| refuge-detail-3 | refuge | 1388 / 0.7 | FIXTURES / wall | non |
| nest-set-5 | nest | 1190 / 0.7 | FIXTURES / floor | non |

### Câble de service

Identifiant : `rop:props:prop-cable`

Liaison à raccorder à un appareil ou cheminement. 9 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Faisceau de câble sous gaine à quatre attaches ; silhouette native partagée avec la conduite, matière différenciée par adaptation. Neuf occurrences décoratives seulement. Aucune fidélité filmique ou romanesque 1:1 certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Aire d’atterrissage ; Distribution électrique ; Galerie technique ; Plateau des relevés ; Monte-charge du processeur ; Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-120,"right":98,"top":-117,"bottom":0,"width":218,"height":117,"centerX":-11,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- power-set-4 · power · x 104 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-cable](../assets/prop-cable.png) — 1254 × 1254, pose static, ancre 604.5/1068

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-set-4 | pad | 2055 / 0.22 | FIXTURES / renderer | non |
| power-set-4 | power | 1830 / 0.22 | FIXTURES / renderer | non |
| service-set-3 | service | 2004 / 0.22 | FIXTURES / renderer | non |
| plateau-set-4 | plateau | 2418 / 0.22 | FIXTURES / renderer | non |
| lift-set-0 | lift | 405 / 0.22 | FIXTURES / renderer | non |
| vent_hab-set-1 | vent_hab | 876 / 0.22 | FIXTURES / renderer | non |
| vent_med-set-1 | vent_med | 960 / 0.22 | FIXTURES / renderer | non |
| vent_survey-set-1 | vent_survey | 941 / 0.22 | FIXTURES / renderer | non |
| nest-set-9 | nest | 1580 / 0.7 | FIXTURES / floor | non |

### Touret de câble

Identifiant : `rop:props:prop-cable-spool`

Réserve de câble sur bobine. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Touret de câble horizontal à deux flasques métalliques circulaires, moyeu sombre et trois perforations dans chaque flasque, câble entre les flasques. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Accès au processeur un ; Terrasse des antennes ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-51,"right":51,"top":-67,"bottom":-9,"width":102,"height":58,"centerX":0,"mountHeight":9},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- road-detail-2 · road · x -120 · y 0
- approach-detail-2 · approach · x 136 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-cable-spool](../assets/prop-cable-spool.png) — 1662 × 946, pose static, ancre 829.5/919

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-detail-2 | pad | 1450 / 0.38 | ACTORS / floor | non |
| road-detail-2 | road | 1850 / 0.38 | ACTORS / floor | non |
| plateau-detail-2 | plateau | 1450 / 0.38 | ACTORS / floor | non |
| approach-detail-2 | approach | 1600 / 0.38 | ACTORS / floor | non |
| aerial-set-3 | aerial | 1710 / 0.29 | FIXTURES / floor | non |
| workshop-set-6 | workshop | 1860 / 0.29 | FIXTURES / floor | non |

### Chemin de câbles

Identifiant : `rop:props:prop-cable-tray`

Support mural ou suspendu pour réseaux. 14 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Chemin de câbles mural à onze brides. Les faisceaux visibles distinguent ce modèle du cache de ventilation procédural. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 4 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Salle des archives ; Magasin de fret ; Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Monte-charge du processeur ; Soubassements envahis ; Galerie du refroidissement ; Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Relais de communications ; Terrasse des antennes

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-66,"right":66,"top":-175,"bottom":-123,"width":132,"height":52,"centerX":0,"mountHeight":123},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- records-detail-2 · records · x 0 · y -64
- power-detail-4 · power · x -32 · y -40
- service-detail-3 · service · x 0 · y -96
- vent_med-detail-2 · vent_med · x 0 · y -48

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-cable-tray](../assets/prop-cable-tray.png) — 1254 × 1254, pose static, ancre 627.5/857

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| records-detail-2 | records | 900 / 0.7 | ACTORS / floor | non |
| stores-detail-4 | stores | 2728 / 0.38 | ACTORS / floor | non |
| power-detail-4 | power | 342 / 0.38 | ACTORS / floor | non |
| pump-detail-4 | pump | 366 / 0.38 | ACTORS / floor | non |
| service-detail-3 | service | 2070 / 0.7 | ACTORS / floor | non |
| processor6-detail-4 | processor6 | 2640 / 0.38 | ACTORS / floor | non |
| lift-detail-2 | lift | 900 / 0.7 | ACTORS / floor | non |
| hive-detail-4 | hive | 2640 / 0.38 | ACTORS / floor | non |
| coolant-detail-4 | coolant | 2376 / 0.38 | ACTORS / floor | non |
| vent_hab-detail-2 | vent_hab | 1517 / 0.7 | ACTORS / floor | non |
| vent_med-detail-2 | vent_med | 1380 / 0.7 | ACTORS / floor | non |
| vent_survey-detail-2 | vent_survey | 1175 / 0.7 | ACTORS / floor | non |
| relay-detail-2 | relay | 975 / 0.7 | ACTORS / floor | non |
| aerial-set-8 | aerial | 2070 / 0.27 | FIXTURES / wall | non |

### Chariot de manutention

Identifiant : `rop:props:prop-cart`

Roues et plateau doivent garder une ligne de sol cohérente. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 3 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Infirmerie ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"med-cover2","room":"med","footprint":{"w":165,"d":0.16}},{"id":"med-cover3","room":"med","footprint":{"w":140,"d":0.04}},{"id":"biomed-cover3","room":"biomed","footprint":{"w":135,"d":0.1}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Machines et manutention

**Emplacement sur la planche** · en haut à gauche.

![Machines et manutention](production/sheet-machines-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-machines-study-v1` ; 1254 × 1254 ; 2919518 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Chariot de manutention en haut à gauche.
- Ventilateur en haut à droite.
- Baie informatique en bas à gauche.
- Roue de réserve en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-cover2 | med | 1830 / 0.51 | ACTORS / renderer | oui |
| med-cover3 | med | 1630 / 0.865 | ACTORS / renderer | oui |
| biomed-cover3 | biomed | 1830 / 0.41 | ACTORS / renderer | oui |

### Mallette rigide

Identifiant : `rop:props:prop-case`

Conteneur de service, distinct des conteneurs interactifs. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Caisse d’armurerie créée pour remplacer le modèle générique des cinq instances case. Design industriel de l’adaptation ; aucun modèle canonique exact revendiqué.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [armory-case](../assets/armory-case.png) — 1774 × 887, pose static, ancre 884/762

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| armory-v09-1 | armory | 418 / 0.41 | ACTORS / renderer | non |
| armory-v09-3 | armory | 758 / 0.41 | ACTORS / renderer | non |
| armory-v09-4 | armory | 1128 / 0.41 | ACTORS / renderer | non |
| armory-v09-6 | armory | 1458 / 0.41 | ACTORS / renderer | non |
| armory-v09-8 | armory | 1828 / 0.41 | ACTORS / renderer | non |

### Éclairage de plafond

Identifiant : `rop:props:prop-ceiling-light`

Luminaire relié visuellement à un support supérieur. 10 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Garage des prospecteurs ; Bureau des prospecteurs ; Monte-charge du processeur ; Hangar scientifique ; Navette de la Compagnie

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Lumières de la colonie

**Emplacement sur la planche** · en haut à droite.

![Lumières de la colonie](production/sheet-lampes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-lampes-study-v1` ; 1254 × 1254 ; 2499728 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lampe de chevet en haut à gauche.
- Éclairage de plafond en haut à droite.
- Projecteur en bas à gauche.
- Luminaire de service en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Les données historiques indiquent parfois mount=floor malgré le nom ceiling-light. Vérifier le vrai dessin avant de déplacer l’ancre ; ne pas corriger par simple renommage.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-detail-4 | airlock | 438 / 0.7 | ACTORS / floor | non |
| concourse-detail-1 | concourse | 1147 / 0.38 | ACTORS / floor | non |
| ops-detail-4 | ops | 366 / 0.38 | ACTORS / floor | non |
| briefing-detail-4 | briefing | 1936 / 0.7 | ACTORS / floor | non |
| hab-detail-3 | hab | 1863 / 0.7 | ACTORS / floor | non |
| garage-detail-4 | garage | 2816 / 0.38 | ACTORS / floor | non |
| survey-detail-4 | survey | 354 / 0.38 | ACTORS / floor | non |
| lift-detail-4 | lift | 655 / 0.7 | ACTORS / floor | non |
| hangar-detail-4 | hangar | 2904 / 0.38 | ACTORS / floor | non |
| shuttle-detail-4 | shuttle | 1892 / 0.7 | ACTORS / floor | non |

### Palan à chaîne

Identifiant : `rop:props:prop-chain-hoist`

Levage nécessitant support et charge cohérents. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Palan suspendu à une seule chaîne terminée par un demi-anneau à droite. Le boîtier est plus étroit et le nombre de maillons diffère du modèle. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Garage des prospecteurs ; Monte-charge du processeur ; Hangar scientifique ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-25,"right":25,"top":-225,"bottom":-41,"width":50,"height":184,"centerX":0,"mountHeight":41},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- hangar-detail-0 · hangar · x -96 · y 0
- workshop-set-0 · workshop · x -108 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-chain-hoist](../assets/prop-chain-hoist.png) — 723 × 2176, pose static, ancre 361.5/2093

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| garage-detail-0 | garage | 384 / 0.38 | ACTORS / floor | non |
| lift-detail-0 | lift | 650 / 0.7 | ACTORS / floor | non |
| hangar-detail-0 | hangar | 396 / 0.38 | ACTORS / floor | non |
| workshop-set-0 | workshop | 2140 / 0.27 | FIXTURES / floor | non |

### Chaise

Identifiant : `rop:props:prop-chair`

Assise des postes ou des espaces civils. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Chaise coloniale simple sans accoudoirs, assise vert pâle, dossier rectangulaire vert sombre et pieds tubulaires gris-vert. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Contrôle colonial ; Réfectoire ; Centre de loisirs ; Bureau des prospecteurs

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-24,"right":24,"top":-86,"bottom":0,"width":48,"height":86,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- mess-detail-0 · mess · x 104 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-chair](../assets/prop-chair.png) — 1246 × 1263, pose static, ancre 620/1232

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| ops-detail-0 | ops | 1156 / 0.38 | ACTORS / floor | non |
| mess-detail-0 | mess | 1180 / 0.38 | ACTORS / floor | non |
| recreation-detail-0 | recreation | 921 / 0.38 | ACTORS / floor | non |
| survey-detail-0 | survey | 1168 / 0.38 | ACTORS / floor | non |

### Cocon de ruche

Identifiant : `rop:props:prop-cocoon`

Volume organique lié à la phase d’envahissement. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Cocon de résine vide à nervures sombres. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Soubassements envahis ; Galerie du refroidissement

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-38,"right":38,"top":-170,"bottom":-6,"width":76,"height":164,"centerX":0,"mountHeight":6},"physicalFootprints":[{"id":"hive-cover2","room":"hive","footprint":{"w":190,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- coolant-set-2 · coolant · x -56 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-cocoon](../assets/prop-cocoon.png) — 864 × 1821, pose static, ancre 428/1808

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hive-set-1 | hive | 870 / 0.22 | FIXTURES / renderer | non |
| hive-set-5 | hive | 2550 / 0.22 | FIXTURES / renderer | non |
| hive-cover2 | hive | 2010 / 0.57 | ACTORS / renderer | oui |
| hive-detail-2 | hive | 1500 / 0.38 | ACTORS / floor | non |
| coolant-set-2 | coolant | 1350 / 0.22 | FIXTURES / renderer | non |
| coolant-detail-2 | coolant | 1350 / 0.38 | ACTORS / floor | non |

### Bobine industrielle

Identifiant : `rop:props:prop-coil`

Stockage ou réseau selon la fonction de la salle. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Enroulement de cuivre sur un bâti industriel. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Distribution électrique

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-55,"right":55,"top":-182,"bottom":2,"width":110,"height":184,"centerX":0,"mountHeight":-2},"physicalFootprints":[{"id":"power-cover2","room":"power","footprint":{"w":210,"d":0.13}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-coil](../assets/prop-coil.png) — 971 × 1620, pose static, ancre 486/1564

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| power-set-5 | power | 2183 / 0.22 | FIXTURES / renderer | non |
| power-cover2 | power | 1680 / 0.51 | ACTORS / renderer | oui |

### Console technique

Identifiant : `rop:props:prop-console`

Pupitre et affichage associés à une fonction réelle. 10 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : [R11](https://propstore.com/product/aliens-1986/hand-drawn-ron-cobb-a-pcontrol-and-operations-concept-sketch/)

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor console dessiné par le renderer v0.9 du projet. Silhouette, parties et emprise natives servent de référence ; matériaux repris du PNG vending admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; objectifs synthétiques, interactions et exemplaires collidables restent entièrement natifs. PNG entier non retouché, ancre et calibration alpha16 ; fidélité film/roman 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Contrôle colonial ; Laboratoire de la Compagnie ; Salle des archives ; Bureau des prospecteurs ; Hangar scientifique ; Navette de la Compagnie ; Relais de communications

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-40,"right":50,"top":-78,"bottom":0,"width":90,"height":78,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"ops-cover1","room":"ops","footprint":{"w":210,"d":0.16}},{"id":"ops-cover2","room":"ops","footprint":{"w":170,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- ops-set-2 · ops · x 56 · y 0
- shuttle-set-2 · shuttle · x 72 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-console](../assets/prop-console.png) — 1346 × 1169, pose static, ancre 705/1088

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Pupitre et instrumentation propres à chaque salle ; un concept A.P. ne valide pas tous les contrôles.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| ops-set-0 | ops | 400 / 0.22 | FIXTURES / renderer | non |
| ops-set-2 | ops | 1040 / 0.22 | FIXTURES / renderer | non |
| ops-cover1 | ops | 960 / 0.49 | ACTORS / renderer | oui |
| ops-cover2 | ops | 1660 / 0.55 | ACTORS / renderer | oui |
| science-set-1 | science | 900 / 0.22 | FIXTURES / renderer | non |
| records-set-2 | records | 900 / 0.22 | FIXTURES / renderer | non |
| survey-set-1 | survey | 846 / 0.22 | FIXTURES / renderer | non |
| hangar-set-3 | hangar | 2214 / 0.22 | FIXTURES / renderer | non |
| shuttle-set-2 | shuttle | 1075 / 0.22 | FIXTURES / renderer | non |
| relay-set-2 | relay | 1159 / 0.22 | FIXTURES / renderer | non |

### Caisse de fret

Identifiant : `rop:props:prop-crate`

Conteneur souvent utilisé comme couverture physique. 11 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor crate dessiné par le renderer v0.9 du projet. Silhouette et composants natifs observés avant raccordement ; matériaux repris du PNG console admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; passages, objectifs, conteneurs et exemplaires collidables restent entièrement natifs. Plaque vierge ; légende W-Y peinte séparément par le texte natif. PNG entier non retouché, calibration alpha16 ; fidélité film/roman 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 9 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Aire d’atterrissage ; Garage des prospecteurs ; Bureau des prospecteurs ; Magasin de fret ; Piste du plateau ; Plateau des relevés ; Accès au processeur un ; Terrasse des antennes ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-48,"right":58,"top":-73,"bottom":0,"width":106,"height":73,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"pad-cover1","room":"pad","footprint":{"w":160,"d":0.13}},{"id":"garage-cover3","room":"garage","footprint":{"w":120,"d":0.12}},{"id":"survey-cover2","room":"survey","footprint":{"w":190,"d":0.14}},{"id":"stores-cover2","room":"stores","footprint":{"w":180,"d":0.13}},{"id":"road-cover1","room":"road","footprint":{"w":160,"d":0.13}},{"id":"plateau-cover1","room":"plateau","footprint":{"w":160,"d":0.13}},{"id":"approach-cover1","room":"approach","footprint":{"w":160,"d":0.13}},{"id":"aerial-cover1","room":"aerial","footprint":{"w":240,"d":0.16}},{"id":"workshop-cover3","room":"workshop","footprint":{"w":150,"d":0.12}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-crate](../assets/prop-crate.png) — 1513 × 1039, pose static, ancre 766.5/901

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-cover1 | pad | 1102 / 0.56 | ACTORS / renderer | oui |
| garage-cover3 | garage | 2850 / 0.48 | ACTORS / renderer | oui |
| survey-cover2 | survey | 1675 / 0.57 | ACTORS / renderer | oui |
| stores-set-0 | stores | 458 / 0.22 | FIXTURES / renderer | non |
| stores-set-4 | stores | 2205 / 0.22 | FIXTURES / renderer | non |
| stores-cover2 | stores | 2110 / 0.52 | ACTORS / renderer | oui |
| road-cover1 | road | 1406 / 0.56 | ACTORS / renderer | oui |
| plateau-cover1 | plateau | 1102 / 0.56 | ACTORS / renderer | oui |
| approach-cover1 | approach | 1216 / 0.56 | ACTORS / renderer | oui |
| aerial-cover1 | aerial | 830 / 0.47 | ACTORS / renderer | oui |
| workshop-cover3 | workshop | 2370 / 0.52 | ACTORS / renderer | oui |

### Placard

Identifiant : `rop:props:prop-cupboard`

Rangement posé ou fixé à une structure. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « cupboard » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Logement des Jorden ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-45,"right":45,"top":-158,"bottom":0,"width":90,"height":158,"centerX":0,"mountHeight":0},"physicalFootprints":[{"id":"jorden-cover2","room":"jorden","footprint":{"w":130,"d":0.16}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-cupboard](../assets/prop-cupboard.png) — 948 × 1660, pose static, ancre 473.5/1621

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| jorden-set-3 | jorden | 1039 / 0.22 | FIXTURES / renderer | non |
| jorden-cover2 | jorden | 1190 / 0.53 | ACTORS / renderer | oui |
| pantry-set-3 | pantry | 1500 / 0.27 | FIXTURES / floor | non |

### Plaque de porte

Identifiant : `rop:props:prop-door-plaque`

Signalétique liée à une porte précise. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Plaque de logement bordée de métal. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Coursive résidentielle

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-148,"bottom":-99,"width":72,"height":49,"centerX":0,"mountHeight":99},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-door-plaque](../assets/prop-door-plaque.png) — 1519 × 1035, pose static, ancre 759.5/852

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hab-detail-0 | hab | 324 / 0.7 | FIXTURES / wall | non |

### Dessin personnel

Identifiant : `rop:props:prop-drawing`

Détail de vie coloniale attaché à un support. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Maison et soleil dessinés sur une feuille fixée au mur. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Coursive résidentielle ; Logement des Jorden ; Centre de loisirs ; Conduits de l’habitat ; Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-33,"right":34,"top":-117,"bottom":-60,"width":67,"height":57,"centerX":0.5,"mountHeight":60},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-drawing](../assets/prop-drawing.png) — 1354 × 1161, pose static, ancre 675.5/1104

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hab-set-5 | hab | 2275 / 0.22 | FIXTURES / renderer | non |
| jorden-set-2 | jorden | 811 / 0.22 | FIXTURES / renderer | non |
| recreation-set-4 | recreation | 1833 / 0.22 | FIXTURES / renderer | non |
| vent_hab-set-4 | vent_hab | 2148 / 0.22 | FIXTURES / renderer | non |
| refuge-set-3 | refuge | 1351 / 0.22 | FIXTURES / renderer | non |
| nest-set-0 | nest | 380 / 0.7 | FIXTURES / floor | non |

### Jonction de conduit

Identifiant : `rop:props:prop-duct-junction`

Raccord aligné sur les volumes de ventilation. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Raccord de ventilation à onze montants vert sombre. Les fermoirs latéraux et les rivets sont interprétés. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-66,"right":66,"top":-175,"bottom":-123,"width":132,"height":52,"centerX":0,"mountHeight":123},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- vent_med-detail-0 · vent_med · x 0 · y -48
- vent_survey-detail-0 · vent_survey · x 8 · y -96

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-duct-junction](../assets/prop-duct-junction.png) — 1999 × 787, pose static, ancre 999.5/704

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| vent_hab-detail-0 | vent_hab | 1614 / 0.7 | ACTORS / floor | non |
| vent_med-detail-0 | vent_med | 722 / 0.7 | ACTORS / floor | non |
| vent_survey-detail-0 | vent_survey | 933 / 0.7 | ACTORS / floor | non |
| nest-set-4 | nest | 870 / 0.7 | FIXTURES / floor | non |

### Œuf xénomorphe

Identifiant : `rop:props:prop-egg`

Œuf individuel, silhouette et échelle propres à la scène. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Interprétation peinte d’un œuf filmique fourni en référence : volume ovoïde, enveloppe organique brun olive et quatre lèvres closes. Prop statique fermé ; aucun état ouvert ni contenu généré.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Soubassements envahis

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [egg-sealed](../assets/egg-sealed.png) — 1254 × 1254, pose static, ancre 627/1154

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hive-set-4 | hive | 2130 / 0.22 | FIXTURES / renderer | non |

### Lit d’œufs

Identifiant : `rop:props:prop-egg-bed`

Zone organique large ; un œuf seul ne la remplace pas. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Tapis organique large ancré dans son empreinte de sol.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Cale aux œufs

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"egg_vault-v09-10","room":"egg_vault","footprint":{"w":2060,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Repères de la colonie et du récit orbital

**Emplacement sur la planche** · en haut à gauche.

![Repères de la colonie et du récit orbital](production/sheet-signes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-signes-study-v1` ; 1254 × 1254 ; 2978363 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lit d’œufs en haut à gauche.
- Siège du pilote de l’épave en haut à droite.
- Présence médicale signalée en bas à gauche.
- Bras de capture du récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Texture large spécifique absente ; un œuf vertical ne remplace pas cette emprise.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| egg_vault-v09-10 | egg_vault | 1400 / 0.33 | ACTORS / renderer | oui |

### Ventilateur

Identifiant : `rop:props:prop-fan`

Organe d’air fixé à une ouverture technique. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Coursive centrale ; Galerie technique ; Conduits de l’habitat

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Machines et manutention

**Emplacement sur la planche** · en haut à droite.

![Machines et manutention](production/sheet-machines-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-machines-study-v1` ; 1254 × 1254 ; 2919518 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Chariot de manutention en haut à gauche.
- Ventilateur en haut à droite.
- Baie informatique en bas à gauche.
- Roue de réserve en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-set-2 | airlock | 900 / 0.22 | FIXTURES / renderer | non |
| concourse-set-5 | concourse | 2220 / 0.22 | FIXTURES / renderer | non |
| service-set-1 | service | 996 / 0.22 | FIXTURES / renderer | non |
| vent_hab-set-3 | vent_hab | 1724 / 0.22 | FIXTURES / renderer | non |

### Armoire incendie

Identifiant : `rop:props:prop-fire-cabinet`

Coffret mural de secours, légende conservée. 9 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Armoire incendie verticale rouge-brun patiné, cadre rectangulaire et niche sombre montrant un extincteur ocre avec poignée, inscription FIRE. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Coursive centrale ; Coursive résidentielle ; Réfectoire ; Centre de loisirs ; Magasin de fret ; Galerie technique ; Buanderie ; Atelier de manutention ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-31,"right":31,"top":-128,"bottom":-26,"width":62,"height":102,"centerX":0,"mountHeight":26},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- wash-detail-4 · wash · x -24 · y -104

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-fire-cabinet](../assets/prop-fire-cabinet.png) — 982 × 1602, pose static, ancre 491.5/1523

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-detail-2 | concourse | 1717 / 0.38 | ACTORS / floor | non |
| hab-detail-1 | hab | 1054 / 0.7 | ACTORS / floor | non |
| mess-detail-4 | mess | 342 / 0.38 | ACTORS / floor | non |
| recreation-detail-4 | recreation | 384 / 0.38 | ACTORS / floor | non |
| stores-detail-3 | stores | 2139 / 0.38 | ACTORS / floor | non |
| service-detail-4 | service | 2640 / 0.7 | ACTORS / floor | non |
| wash-detail-4 | wash | 866 / 0.38 | ACTORS / floor | non |
| workshop-set-9 | workshop | 2660 / 0.27 | FIXTURES / floor | non |
| drain-set-7 | drain | 2450 / 0.27 | FIXTURES / floor | non |

### Projecteur

Identifiant : `rop:props:prop-floodlight`

Éclairage industriel, pied et câble raccordés. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Accès au processeur un ; Terrasse des antennes ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Lumières de la colonie

**Emplacement sur la planche** · en bas à gauche.

![Lumières de la colonie](production/sheet-lampes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-lampes-study-v1` ; 1254 × 1254 ; 2499728 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lampe de chevet en haut à gauche.
- Éclairage de plafond en haut à droite.
- Projecteur en bas à gauche.
- Luminaire de service en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-detail-1 | pad | 899 / 0.38 | ACTORS / floor | non |
| road-detail-1 | road | 1364 / 0.38 | ACTORS / floor | non |
| plateau-detail-1 | plateau | 899 / 0.38 | ACTORS / floor | non |
| approach-detail-1 | approach | 992 / 0.38 | ACTORS / floor | non |
| aerial-set-4 | aerial | 1150 / 0.27 | FIXTURES / floor | non |
| drain-set-9 | drain | 2570 / 0.27 | FIXTURES / floor | non |

### Réfrigérateur

Identifiant : `rop:props:prop-fridge`

Stockage de cuisine ou du réfectoire. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « fridge » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Réserve médicale ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-45,"right":45,"top":-158,"bottom":0,"width":90,"height":158,"centerX":0,"mountHeight":0},"physicalFootprints":[{"id":"pantry-cover2","room":"pantry","footprint":{"w":160,"d":0.16}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-fridge](../assets/prop-fridge.png) — 1086 × 1448, pose static, ancre 544.5/1430

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| clinic_store-set-2 | clinic_store | 1002 / 0.22 | FIXTURES / renderer | non |
| pantry-set-0 | pantry | 1320 / 0.27 | FIXTURES / floor | non |
| pantry-cover2 | pantry | 1220 / 0.53 | ACTORS / renderer | oui |

### Réserve de carburant

Identifiant : `rop:props:prop-fuel`

Conteneur en zone extérieure ou de maintenance. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Caisse de carburant décorative, plaque vierge ; la légende FUEL reste du texte Canvas natif. Corps décoratif seulement ; aucune variante collidable, objectif, récompense ou fidélité filmique 1:1 admise.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Aire d’atterrissage ; Garage des prospecteurs ; Hangar scientifique ; Terrasse des antennes ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-48,"right":58,"top":-73,"bottom":0,"width":106,"height":73,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"hangar-cover1","room":"hangar","footprint":{"w":245,"d":0.16}},{"id":"aerial-cover2","room":"aerial","footprint":{"w":180,"d":0.13}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-fuel](../assets/prop-fuel.png) — 1510 × 1042, pose static, ancre 756.5/862

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-set-2 | pad | 1248 / 0.22 | FIXTURES / renderer | non |
| garage-set-2 | garage | 1780 / 0.22 | FIXTURES / renderer | non |
| hangar-set-1 | hangar | 1086 / 0.22 | FIXTURES / renderer | non |
| hangar-cover1 | hangar | 1270 / 0.46 | ACTORS / renderer | oui |
| aerial-cover2 | aerial | 1670 / 0.52 | ACTORS / renderer | oui |
| workshop-set-7 | workshop | 820 / 0.27 | FIXTURES / floor | non |

### Portique

Identifiant : `rop:props:prop-gantry`

Structure porteuse avec base et passage visibles. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor gantry dessiné par le renderer v0.9 du projet. Silhouette et composants natifs observés avant raccordement ; matériaux repris du PNG console admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; passages, objectifs, conteneurs et exemplaires collidables restent entièrement natifs. PNG entier non retouché, calibration alpha16 ; fidélité film/roman1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Garage des prospecteurs ; Magasin de fret ; Processeur six ; Monte-charge du processeur ; Hangar scientifique ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-110,"right":123,"top":-237,"bottom":0,"width":233,"height":237,"centerX":6.5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-gantry](../assets/prop-gantry.png) — 1244 × 1264, pose static, ancre 621.5/1114

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| garage-set-3 | garage | 2144 / 0.22 | FIXTURES / renderer | non |
| stores-set-3 | stores | 1768 / 0.22 | FIXTURES / renderer | non |
| processor6-set-3 | processor6 | 2184 / 0.22 | FIXTURES / renderer | non |
| lift-set-2 | lift | 1065 / 0.22 | FIXTURES / renderer | non |
| hangar-set-2 | hangar | 1650 / 0.22 | FIXTURES / renderer | non |
| workshop-set-8 | workshop | 2140 / 0.27 | FIXTURES / floor | non |

### Manomètre

Identifiant : `rop:props:prop-gauge`

Instrument relié à un circuit de pression. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Cadran à douze graduations et deux aiguilles aux orientations du dessin natif. Le contour du nouveau cadran est très légèrement ovale. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Monte-charge du processeur ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-25,"right":25,"top":-159,"bottom":-109,"width":50,"height":50,"centerX":0,"mountHeight":109},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-gauge](../assets/prop-gauge.png) — 1254 × 1254, pose static, ancre 622/1100

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| power-detail-0 | power | 312 / 0.38 | FIXTURES / wall | non |
| pump-detail-0 | pump | 288 / 0.38 | FIXTURES / wall | non |
| service-detail-0 | service | 360 / 0.7 | FIXTURES / wall | non |
| processor6-detail-0 | processor6 | 360 / 0.38 | FIXTURES / wall | non |
| lift-detail-3 | lift | 1242 / 0.7 | FIXTURES / wall | non |
| drain-set-2 | drain | 690 / 0.27 | FIXTURES / floor | non |

### Vitre d’isolement

Identifiant : `rop:props:prop-glass`

Fenêtre murale ; jamais une porte debout au milieu du sol. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Fenêtre murale d’isolement : bas visible à 53 unités au-dessus du sol. Transparence réelle requise. Cloison vitrée d’isolement créée pour le type glass. Matériaux et forme interprétés à partir de sa fonction dans la scène ; pas un plan canonique du roman.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Chambre d’isolement

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [isolation-glass](../assets/isolation-glass.png) — 1161 × 1354, pose static, ancre 580/1321

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| isolation-set-2 | isolation | 850 / 0.22 | FIXTURES / renderer | non |

### Armoire vitrée

Identifiant : `rop:props:prop-glass-cabinet`

Rangement au vitrage réellement transparent. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Le type glass-cabinet partageait un panneau vitré mobile. La vitrine à deux étagères individualise ce type dans son enveloppe native, avec vrai vitrage transparent ; aménagement interprété, sans accessoire filmique exact authentifié.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Laboratoire de la Compagnie ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-57,"right":57,"top":-154,"bottom":3,"width":114,"height":157,"centerX":0,"mountHeight":-3},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- science-detail-0 · science · x -92 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-glass-cabinet](../assets/prop-glass-cabinet.png) — 1068 × 1472, pose static, ancre 533.5/1401

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| science-detail-0 | science | 1373 / 0.38 | ACTORS / floor | non |
| biomed-set-4 | biomed | 1570 / 0.27 | FIXTURES / floor | non |

### Grille technique

Identifiant : `rop:props:prop-grille`

Protection de conduit ou de sol dans la bonne orientation. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor grille dessiné par le renderer v0.9 du projet. Silhouette et composants natifs observés avant raccordement ; matériaux repris du PNG console admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; passages, objectifs, conteneurs et exemplaires collidables restent entièrement natifs. Aucune ouverture, interaction ou signal supplémentaire créé. PNG entier non retouché, calibration alpha16 ; fidélité film/roman 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-67,"right":67,"top":-65,"bottom":0,"width":134,"height":65,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-grille](../assets/prop-grille.png) — 1799 × 874, pose static, ancre 899.5/746

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| vent_hab-set-0 | vent_hab | 452 / 0.22 | FIXTURES / renderer | non |
| vent_hab-set-2 | vent_hab | 1300 / 0.22 | FIXTURES / renderer | non |
| vent_med-set-0 | vent_med | 480 / 0.22 | FIXTURES / renderer | non |
| vent_med-set-2 | vent_med | 1440 / 0.22 | FIXTURES / renderer | non |
| vent_survey-set-0 | vent_survey | 474 / 0.22 | FIXTURES / renderer | non |
| vent_survey-set-2 | vent_survey | 1409 / 0.22 | FIXTURES / renderer | non |

### Civière roulante

Identifiant : `rop:props:prop-gurney`

Passage libre pour patient et roues. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Brancard médical vide large et bas, matelas vert désaturé, plateau clair sur deux pieds métalliques à petites roulettes. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Infirmerie ; Chambre d’isolement ; Réserve médicale ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-77,"right":77,"top":-82,"bottom":5,"width":154,"height":87,"centerX":0,"mountHeight":-5},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-gurney](../assets/prop-gurney.png) — 1670 × 942, pose static, ancre 835.5/886

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-detail-4 | med | 2464 / 0.38 | ACTORS / floor | non |
| isolation-detail-4 | isolation | 667 / 0.7 | ACTORS / floor | non |
| clinic_store-detail-4 | clinic_store | 1496 / 0.7 | ACTORS / floor | non |
| biomed-set-0 | biomed | 540 / 0.27 | FIXTURES / floor | non |

### Porte de logement décorative

Identifiant : `rop:props:prop-hab-door`

Façade à distinguer d’un portail interactif. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Porte de logement fermée au seuil renforcé. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Coursive résidentielle

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-45,"right":45,"top":-158,"bottom":0,"width":90,"height":158,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-hab-door](../assets/prop-hab-door.png) — 959 × 1639, pose static, ancre 479.5/1562

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hab-set-0 | hab | 425 / 0.22 | FIXTURES / renderer | non |
| hab-set-2 | hab | 1165 / 0.22 | FIXTURES / renderer | non |
| hab-set-4 | hab | 1905 / 0.22 | FIXTURES / renderer | non |

### Diable

Identifiant : `rop:props:prop-hand-truck`

Outil à roues et bavette de manutention. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Diable de manutention vide, cadre tubulaire gris-vert à deux montants et barre de poignée, petite bavette basse, deux roues sombres. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Magasin de fret ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-37,"right":38,"top":-100,"bottom":11,"width":75,"height":111,"centerX":0.5,"mountHeight":-11},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-hand-truck](../assets/prop-hand-truck.png) — 1036 × 1518, pose static, ancre 517/1502

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| stores-detail-0 | stores | 372 / 0.38 | ACTORS / floor | non |
| workshop-set-5 | workshop | 1320 / 0.27 | FIXTURES / floor | non |

### Manteau suspendu

Identifiant : `rop:props:prop-hanging-coat`

Vêtement accroché à hauteur cohérente. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Manteau de travail colonial vert désaturé suspendu à une petite barre et un cintre, deux manches baissées et fermeture verticale centrale. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Poste de la garnison ; Logement des Jorden ; Navette de la Compagnie ; Buanderie ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-145,"bottom":-33,"width":72,"height":112,"centerX":0,"mountHeight":33},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- shuttle-detail-0 · shuttle · x -80 · y 0
- wash-detail-0 · wash · x -88 · y -128

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-hanging-coat](../assets/prop-hanging-coat.png) — 1024 × 1536, pose static, ancre 510.5/1519

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| briefing-detail-0 | briefing | 698 / 0.7 | ACTORS / floor | non |
| jorden-detail-2 | jorden | 925 / 0.38 | ACTORS / floor | non |
| shuttle-detail-0 | shuttle | 692 / 0.7 | ACTORS / floor | non |
| wash-detail-0 | wash | 873 / 0.38 | ACTORS / floor | non |
| pantry-set-8 | pantry | 1790 / 0.27 | FIXTURES / floor | non |

### Trappe

Identifiant : `rop:props:prop-hatch`

Ouverture technique distincte d’un conduit traversable. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor hatch dessiné par le renderer v0.9 du projet. Silhouette et composants natifs observés avant raccordement ; matériaux repris du PNG console admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; passages, objectifs, conteneurs et exemplaires collidables restent entièrement natifs. Aucune ouverture, interaction ou signal supplémentaire créé. PNG entier non retouché, calibration alpha16 ; fidélité film/roman 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Navette de la Compagnie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-52.5,"right":62.5,"top":-170,"bottom":0,"width":115,"height":170,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-hatch](../assets/prop-hatch.png) — 1033 × 1522, pose static, ancre 515/1348

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| shuttle-set-4 | shuttle | 1743 / 0.22 | FIXTURES / renderer | non |

### Enrouleur de flexible

Identifiant : `rop:props:prop-hose-reel`

Flexible sur support de service. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Enrouleur de flexible, grande bobine circulaire métallique avec tuyau sombre en spires concentriques et extrémité pendante à droite presque jusqu’au sol. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Sas des arrivants ; Garage des prospecteurs ; Hangar scientifique ; Buanderie ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-37,"right":37,"top":-107,"bottom":-4,"width":74,"height":103,"centerX":0,"mountHeight":4},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- garage-detail-2 · garage · x 48 · y 0
- wash-detail-1 · wash · x -40 · y -32

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-hose-reel](../assets/prop-hose-reel.png) — 1190 × 1322, pose static, ancre 588/1291

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-detail-1 | airlock | 558 / 0.7 | ACTORS / floor | non |
| garage-detail-2 | garage | 1817 / 0.38 | ACTORS / floor | non |
| hangar-detail-2 | hangar | 1867 / 0.38 | ACTORS / floor | non |
| wash-detail-1 | wash | 791 / 0.38 | ACTORS / floor | non |
| drain-set-3 | drain | 1100 / 0.27 | FIXTURES / floor | non |

### Hotte de cuisine

Identifiant : `rop:props:prop-kitchen-hood`

Extraction au-dessus de la cuisson. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Hotte à onze lamelles, filtre métallique et deux attaches couleur laiton. La largeur reste celle du modèle, la hauteur visible est réduite. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Réfectoire ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-66,"right":66,"top":-175,"bottom":-123,"width":132,"height":52,"centerX":0,"mountHeight":123},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-kitchen-hood](../assets/prop-kitchen-hood.png) — 1999 × 787, pose static, ancre 999.5/691

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| mess-detail-2 | mess | 1517 / 0.38 | ACTORS / floor | non |
| pantry-set-5 | pantry | 850 / 0.27 | FIXTURES / floor | non |

### Paillasse

Identifiant : `rop:props:prop-lab-bench`

Plan de travail scientifique ; certaines instances sont physiques. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : [R10](https://propstore.com/product/aliens-1986/hand-drawn-ron-cobb-medlab-concept-sketch/)

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Établi de laboratoire bas et large, plateau gris-vert clair sur deux pieds métalliques, petit tapis ou support vert et deux récipients translucides sur le plateau. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Laboratoire de la Compagnie ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-77,"right":77,"top":-114,"bottom":-3,"width":154,"height":111,"centerX":0,"mountHeight":3},"physicalFootprints":[{"id":"science-cover1","room":"science","footprint":{"w":210,"d":0.15}},{"id":"biomed-cover2","room":"biomed","footprint":{"w":190,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- science-detail-1 · science · x -36 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-lab-bench](../assets/prop-lab-bench.png) — 1478 × 1064, pose static, ancre 738.5/957

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer au concept Medlab puis au décor final sans confondre les deux.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| science-detail-1 | science | 1395 / 0.38 | ACTORS / floor | non |
| science-cover1 | science | 840 / 0.51 | ACTORS / renderer | oui |
| biomed-cover2 | biomed | 1450 / 0.5 | ACTORS / renderer | oui |

### Luminaire de service

Identifiant : `rop:props:prop-lamp`

Éclairage ponctuel fixé à l’architecture. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Monte-charge du processeur

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Lumières de la colonie

**Emplacement sur la planche** · en bas à droite.

![Lumières de la colonie](production/sheet-lampes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-lampes-study-v1` ; 1254 × 1254 ; 2499728 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lampe de chevet en haut à gauche.
- Éclairage de plafond en haut à droite.
- Projecteur en bas à gauche.
- Luminaire de service en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-set-4 | airlock | 1428 / 0.22 | FIXTURES / renderer | non |
| lift-set-3 | lift | 1395 / 0.22 | FIXTURES / renderer | non |

### Linge

Identifiant : `rop:props:prop-linen`

Textile de réserve ou en transport. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « linen » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Buanderie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-41.5,"right":51.5,"top":-89,"bottom":0,"width":93,"height":89,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"wash-cover2","room":"wash","footprint":{"w":190,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-linen](../assets/prop-linen.png) — 1278 × 1230, pose static, ancre 630/1169

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| wash-set-2 | wash | 925 / 0.22 | FIXTURES / renderer | non |
| wash-cover2 | wash | 1240 / 0.57 | ACTORS / renderer | oui |

### Casier

Identifiant : `rop:props:prop-locker`

Rangement vertical à la hauteur et légende natives. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Casier de stockage colonial haut à deux portes étroites, acier vert-bleu sombre, fentes d’aération supérieures, poignée claire et marquage STOCK. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Poste de la garnison

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-45,"right":45,"top":-158,"bottom":0,"width":90,"height":158,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-locker](../assets/prop-locker.png) — 948 × 1659, pose static, ancre 472/1633

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-set-1 | airlock | 636 / 0.22 | FIXTURES / renderer | non |
| briefing-set-0 | briefing | 383 / 0.22 | FIXTURES / renderer | non |
| briefing-set-3 | briefing | 1243 / 0.22 | FIXTURES / renderer | non |
| briefing-set-5 | briefing | 1817 / 0.22 | FIXTURES / renderer | non |

### Plan mural

Identifiant : `rop:props:prop-map`

Orientation ; contenu du plan à documenter séparément. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Carte murale encadrée à courbes de niveau. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Contrôle colonial ; Bureau des prospecteurs

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-90,"right":90,"top":-160,"bottom":-56,"width":180,"height":104,"centerX":0,"mountHeight":56},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-map](../assets/prop-map.png) — 1635 × 962, pose static, ancre 816.5/864

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| ops-set-5 | ops | 2000 / 0.22 | FIXTURES / renderer | non |
| survey-set-0 | survey | 442 / 0.22 | FIXTURES / renderer | non |

### Signal médical

Identifiant : `rop:props:prop-medical-cross`

Repère mural au-dessus du poste ou passage. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Plaque carrée médicale ivoire, simple croix vert désaturé centrée, cadre fin. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Infirmerie ; Chambre d’isolement ; Réserve médicale ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-25,"right":25,"top":-142,"bottom":-90,"width":50,"height":52,"centerX":0,"mountHeight":90},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- med-detail-2 · med · x -48 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-medical-cross](../assets/prop-medical-cross.png) — 1263 × 1246, pose static, ancre 628.5/1117

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-detail-2 | med | 1580 / 0.38 | FIXTURES / wall | non |
| isolation-detail-2 | isolation | 850 / 0.7 | FIXTURES / wall | non |
| clinic_store-detail-2 | clinic_store | 850 / 0.7 | FIXTURES / wall | non |
| biomed-set-6 | biomed | 970 / 0.27 | FIXTURES / wall | non |

### Médicaments

Identifiant : `rop:props:prop-medicine`

Fournitures sur rangement médical identifiable. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « medicine » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Infirmerie ; Réserve médicale ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-62,"right":62,"top":-170,"bottom":1,"width":124,"height":171,"centerX":0,"mountHeight":-1},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- biomed-set-5 · biomed · x -144 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-medicine](../assets/prop-medicine.png) — 1070 × 1470, pose static, ancre 529.5/1433

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-set-4 | med | 2160 / 0.22 | FIXTURES / renderer | non |
| clinic_store-set-0 | clinic_store | 392 / 0.22 | FIXTURES / renderer | non |
| clinic_store-set-3 | clinic_store | 1308 / 0.22 | FIXTURES / renderer | non |
| biomed-set-5 | biomed | 1520 / 0.29 | FIXTURES / floor | non |

### Microscope

Identifiant : `rop:props:prop-microscope`

Optique d’observation et socle. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** L’optique du PNG précise une forme native générique ; cette précision reste une adaptation. Le type microscope existait avec un pupitre générique. La forme optique individualise ce sens dans la même enveloppe de rendu ; dessin interprété, sans modèle filmique ou description détaillée authentifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Laboratoire de la Compagnie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-40,"right":50,"top":-78,"bottom":0,"width":90,"height":78,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-microscope](../assets/prop-microscope.png) — 1346 × 1169, pose static, ancre 671/1155

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| science-set-4 | science | 1680 / 0.22 | FIXTURES / renderer | non |

### Moniteur

Identifiant : `rop:props:prop-monitor`

Appareil de contrôle sur son support. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Terminal médical rétro compact, écran cyan sombre au-dessus d’un socle pupitre gris-vert, commandes physiques sur une surface inclinée. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Infirmerie ; Chambre d’isolement ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-40,"right":50,"top":-78,"bottom":0,"width":90,"height":78,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-monitor](../assets/prop-monitor.png) — 1344 × 1170, pose static, ancre 657.5/1148

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-set-1 | med | 1000 / 0.22 | FIXTURES / renderer | non |
| isolation-set-1 | isolation | 606 / 0.22 | FIXTURES / renderer | non |
| biomed-set-1 | biomed | 655 / 0.27 | FIXTURES / floor | non |

### Gobelet

Identifiant : `rop:props:prop-mug`

Objet d’usage quotidien des postes civils. 6 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Tasse du décor avec ouverture elliptique et anse carrée à droite. Cet objet ne remplace jamais la tasse portée par un résident. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Logement des Jorden ; Réfectoire ; Centre de loisirs ; Cache des conduits ; Office de la cuisine ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-9,"right":17,"top":-23,"bottom":0,"width":26,"height":23,"centerX":4,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-mug](../assets/prop-mug.png) — 1254 × 1254, pose static, ancre 631.5/1021

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| jorden-detail-1 | jorden | 574 / 0.38 | ACTORS / floor | non |
| mess-detail-1 | mess | 1240 / 0.38 | ACTORS / floor | non |
| recreation-detail-2 | recreation | 1125 / 0.38 | ACTORS / floor | non |
| refuge-detail-0 | refuge | 861 / 0.7 | ACTORS / floor | non |
| pantry-set-6 | pantry | 950 / 0.27 | FIXTURES / floor | non |
| nest-set-6 | nest | 650 / 0.7 | FIXTURES / floor | non |

### Présence médicale signalée

Identifiant : `rop:props:prop-named-doctor`

Repère de scène qui ne remplace pas un humain individualisé. 1 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Infirmerie

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Repères de la colonie et du récit orbital

**Emplacement sur la planche** · en bas à gauche.

![Repères de la colonie et du récit orbital](production/sheet-signes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-signes-study-v1` ; 1254 × 1254 ; 2978363 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lit d’œufs en haut à gauche.
- Siège du pilote de l’épave en haut à droite.
- Présence médicale signalée en bas à gauche.
- Bras de capture du récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Distinguer repère de décor et véritable profil médical individualisé.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-v09-16 | med | 1810 / 0.38 | ACTORS / renderer | non |

### Unité obstétricale

Identifiant : `rop:props:prop-natal-unit`

Nacelle médicale volumineuse à capot transparent. 1 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Capot principalement transparent, corps volumineux. Châssis détaillé et raccords adaptés. Unité obstétricale et capot principalement transparent décrits dans l’extrait autorisé Titan Books / Daily Dead (S18). Enveloppe, socle et commande à droite repris du DLC ; géométrie détaillée et matériaux interprétés. Vitrage à véritable alpha partiel ; aucun patient représenté.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Infirmerie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-93,"right":111,"top":-109,"bottom":3,"width":204,"height":112,"centerX":9,"mountHeight":-3},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-natal-unit](../assets/prop-natal-unit.png) — 1690 × 931, pose static, ancre 837.5/868

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-v09-14 | med | 2220 / 0.32 | ACTORS / renderer | non |

### Panneau d’affichage

Identifiant : `rop:props:prop-noticeboard`

Informations murales de la colonie. 7 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Tableau mural colonial horizontal, cadre métal gris-vert, surface vert pâle et petites fiches ou lignes de consigne claires. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Centre de loisirs ; Bureau des prospecteurs ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-148,"bottom":-99,"width":72,"height":49,"centerX":0,"mountHeight":99},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- ops-detail-1 · ops · x 0 · y -64
- briefing-detail-2 · briefing · x 0 · y -64

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-noticeboard](../assets/prop-noticeboard.png) — 1520 × 1035, pose static, ancre 760/863

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-detail-0 | concourse | 360 / 0.38 | FIXTURES / wall | non |
| ops-detail-1 | ops | 924 / 0.38 | FIXTURES / wall | non |
| briefing-detail-2 | briefing | 920 / 0.7 | FIXTURES / wall | non |
| hab-detail-4 | hab | 2376 / 0.7 | FIXTURES / wall | non |
| recreation-detail-1 | recreation | 878 / 0.38 | FIXTURES / wall | non |
| survey-detail-1 | survey | 955 / 0.38 | FIXTURES / wall | non |
| pantry-set-9 | pantry | 460 / 0.27 | FIXTURES / wall | non |

### Bouteille d’oxygène

Identifiant : `rop:props:prop-oxygen`

Réservoir, régulateur et support stable. 7 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Bouteille d’oxygène verticale gris-vert, col étroit avec robinet et petit manomètre rond à droite, pied rectangulaire sombre. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Sas des arrivants ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Navette de la Compagnie ; Réserve médicale ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-18,"right":18,"top":-99,"bottom":1,"width":36,"height":100,"centerX":0,"mountHeight":-1},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- science-detail-2 · science · x 48 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-oxygen](../assets/prop-oxygen.png) — 724 × 2172, pose static, ancre 367.5/1964

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-detail-0 | airlock | 433 / 0.7 | ACTORS / floor | non |
| med-detail-1 | med | 1736 / 0.38 | ACTORS / floor | non |
| isolation-detail-1 | isolation | 527 / 0.7 | ACTORS / floor | non |
| science-detail-2 | science | 1417 / 0.38 | ACTORS / floor | non |
| shuttle-detail-1 | shuttle | 666 / 0.7 | ACTORS / floor | non |
| clinic_store-detail-1 | clinic_store | 527 / 0.7 | ACTORS / floor | non |
| biomed-set-2 | biomed | 465 / 0.27 | FIXTURES / floor | non |

### Palette

Identifiant : `rop:props:prop-pallet`

Support de fret avec emprise lisible. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Chargement sanglé sur une palette de bois. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 3 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Magasin de fret ; Hangar scientifique

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-48,"right":58,"top":-73,"bottom":0,"width":106,"height":73,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"stores-cover1","room":"stores","footprint":{"w":280,"d":0.14}},{"id":"stores-cover3","room":"stores","footprint":{"w":120,"d":0.04}},{"id":"hangar-cover2","room":"hangar","footprint":{"w":260,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-pallet](../assets/prop-pallet.png) — 1510 × 1041, pose static, ancre 755/956

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| stores-set-2 | stores | 1332 / 0.22 | FIXTURES / renderer | non |
| stores-cover1 | stores | 1160 / 0.48 | ACTORS / renderer | oui |
| stores-cover3 | stores | 2430 / 0.86 | ACTORS / renderer | oui |
| hangar-set-4 | hangar | 2778 / 0.22 | FIXTURES / renderer | non |
| hangar-cover2 | hangar | 2130 / 0.54 | ACTORS / renderer | oui |

### Panneau de commande

Identifiant : `rop:props:prop-panel`

Interface fixée à la cloison ou à l’appareil. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Poste à écran cathodique et pupitre intégré. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Sas des arrivants ; Distribution électrique ; Monte-charge du processeur

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-40,"right":50,"top":-78,"bottom":0,"width":90,"height":78,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- power-set-3 · power · x -72 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-panel](../assets/prop-panel.png) — 1345 × 1169, pose static, ancre 672.5/1093

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-set-3 | airlock | 1164 / 0.22 | FIXTURES / renderer | non |
| power-set-1 | power | 950 / 0.22 | FIXTURES / renderer | non |
| power-set-3 | power | 1477 / 0.22 | FIXTURES / renderer | non |
| lift-set-1 | lift | 735 / 0.22 | FIXTURES / renderer | non |

### Photographie personnelle

Identifiant : `rop:props:prop-photo`

Détail domestique ; ne pas inventer une identité canonique. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Portrait de famille aux teintes sépia dans un cadre clair. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Logement des Jorden ; Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-148,"bottom":-99,"width":72,"height":49,"centerX":0,"mountHeight":99},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-photo](../assets/prop-photo.png) — 1510 × 1042, pose static, ancre 756.5/958

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| jorden-detail-0 | jorden | 222 / 0.38 | FIXTURES / wall | non |
| refuge-detail-1 | refuge | 542 / 0.7 | FIXTURES / wall | non |
| nest-set-8 | nest | 720 / 0.7 | FIXTURES / wall | non |

### Siège du pilote de l’épave

Identifiant : `rop:props:prop-pilot-seat`

Structure biomécanique monumentale liée à sa chambre. 1 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R2](https://www.avpgalaxy.net/website/interviews/christopher-golden/)

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Chambre du pilote

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"pilot_chamber-v09-10","room":"pilot_chamber","footprint":{"w":280,"d":0.17}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Repères de la colonie et du récit orbital

**Emplacement sur la planche** · en haut à droite.

![Repères de la colonie et du récit orbital](production/sheet-signes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-signes-study-v1` ; 1254 × 1254 ; 2978363 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lit d’œufs en haut à gauche.
- Siège du pilote de l’épave en haut à droite.
- Présence médicale signalée en bas à gauche.
- Bras de capture du récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Référence du pilote/Space Jockey, proportions du siège et raccord à sa chambre à établir.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pilot_chamber-v09-10 | pilot_chamber | 1470 / 0.34 | ACTORS / renderer | oui |

### Conduite

Identifiant : `rop:props:prop-pipe`

Réseau technique continu avec fixations. 9 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Conduite coudée à quatre brides, même enveloppe et ancrage natifs ; seules huit occurrences décoratives sont illustrées, la conduite physique reste native. Aucune fidélité filmique ou romanesque 1:1 certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Station de pompage ; Galerie technique ; Processeur six ; Accès au processeur un ; Conduits de l’infirmerie ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-120,"right":98,"top":-117,"bottom":0,"width":218,"height":117,"centerX":-11,"mountHeight":0},"physicalFootprints":[{"id":"processor6-cover2","room":"processor6","footprint":{"w":210,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- drain-set-1 · drain · x -160 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-pipe](../assets/prop-pipe.png) — 1254 × 1254, pose static, ancre 609/1068

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pump-set-1 | pump | 816 / 0.22 | FIXTURES / renderer | non |
| service-set-0 | service | 492 / 0.22 | FIXTURES / renderer | non |
| service-set-2 | service | 1500 / 0.22 | FIXTURES / renderer | non |
| service-set-4 | service | 2508 / 0.22 | FIXTURES / renderer | non |
| processor6-set-4 | processor6 | 2508 / 0.22 | FIXTURES / renderer | non |
| processor6-cover2 | processor6 | 2080 / 0.49 | ACTORS / renderer | oui |
| approach-set-2 | approach | 1600 / 0.22 | FIXTURES / renderer | non |
| vent_med-set-3 | vent_med | 1920 / 0.22 | FIXTURES / renderer | non |
| drain-set-1 | drain | 550 / 0.27 | FIXTURES / floor | non |

### Coude de conduite

Identifiant : `rop:props:prop-pipe-elbow`

Changement de direction raccordé aux tronçons. 9 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Coude de tuyauterie tourné vers le bas à droite. Les deux colliers du modèle sont présents, avec une bordure rivetée ajoutée. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 3 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Coursive centrale ; Coursive résidentielle ; Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Soubassements envahis ; Galerie du refroidissement ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-60,"right":52,"top":-145,"bottom":-24,"width":112,"height":121,"centerX":-4,"mountHeight":24},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- concourse-detail-4 · concourse · x 48 · y 0
- hab-detail-2 · hab · x -112 · y 0
- processor6-detail-1 · processor6 · x -80 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-pipe-elbow](../assets/prop-pipe-elbow.png) — 1206 × 1304, pose static, ancre 575/1091

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-detail-4 | concourse | 2640 / 0.38 | ACTORS / floor | non |
| hab-detail-2 | hab | 1567 / 0.7 | ACTORS / floor | non |
| power-detail-1 | power | 1240 / 0.38 | ACTORS / floor | non |
| pump-detail-1 | pump | 961 / 0.38 | ACTORS / floor | non |
| service-detail-1 | service | 1147 / 0.7 | ACTORS / floor | non |
| processor6-detail-1 | processor6 | 930 / 0.38 | ACTORS / floor | non |
| hive-detail-3 | hive | 2070 / 0.38 | ACTORS / floor | non |
| coolant-detail-3 | coolant | 1863 / 0.38 | ACTORS / floor | non |
| drain-set-5 | drain | 1500 / 0.27 | FIXTURES / floor | non |

### Plante cultivée

Identifiant : `rop:props:prop-plant`

Culture entretenue dans un contenant. 1 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Plante cultivée en pot ; une serre ne prouve pas une flore sauvage de LV-426. Petite plante de logement en pot cubique gris-vert, cinq feuilles ou tiges longues vert olive en éventail, silhouette entière isolée. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Coursive résidentielle

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-33,"right":33,"top":-101.8414519259386,"bottom":0,"width":66,"height":101.8414519259386,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-plant](../assets/prop-plant.png) — 1024 × 1536, pose static, ancre 511.5/1500

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hab-set-3 | hab | 1535 / 0.22 | FIXTURES / renderer | non |

### Bac de culture

Identifiant : `rop:props:prop-planter`

Culture intérieure, drainage et support. 8 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Bac de culture intérieur avec drainage et support cohérents. Bac de culture sur pieds avec végétation. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 4 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Serre vitrée

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-110,"right":115,"top":-84.30515485383202,"bottom":19,"width":225,"height":103.30515485383202,"centerX":2.5,"mountHeight":-19},"physicalFootprints":[{"id":"greenhouse-v09-0","room":"greenhouse","footprint":{"w":250,"d":0.11}},{"id":"greenhouse-v09-1","room":"greenhouse","footprint":{"w":250,"d":0.11}},{"id":"greenhouse-v09-2","room":"greenhouse","footprint":{"w":250,"d":0.11}},{"id":"greenhouse-v09-3","room":"greenhouse","footprint":{"w":250,"d":0.11}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-planter](../assets/prop-planter.png) — 1860 × 846, pose static, ancre 929.5/736

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| greenhouse-v09-0 | greenhouse | 650 / 0.4 | ACTORS / renderer | oui |
| greenhouse-v09-1 | greenhouse | 1300 / 0.4 | ACTORS / renderer | oui |
| greenhouse-v09-2 | greenhouse | 1950 / 0.4 | ACTORS / renderer | oui |
| greenhouse-v09-3 | greenhouse | 1260 / 0.58 | ACTORS / renderer | oui |
| greenhouse-v09-4 | greenhouse | 460 / 0.19 | FIXTURES / renderer | non |
| greenhouse-v09-5 | greenhouse | 900 / 0.19 | FIXTURES / renderer | non |
| greenhouse-v09-6 | greenhouse | 1650 / 0.19 | FIXTURES / renderer | non |
| greenhouse-v09-7 | greenhouse | 2180 / 0.19 | FIXTURES / renderer | non |

### Paravent médical

Identifiant : `rop:props:prop-privacy-screen`

Séparation mobile autour des soins. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Paravent médical mobile à panneau rectangulaire translucide vert pâle, deux montants métalliques, pieds en T et petites roulettes. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Infirmerie ; Chambre d’isolement ; Réserve médicale ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-57,"right":57,"top":-154,"bottom":3,"width":114,"height":157,"centerX":0,"mountHeight":-3},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- isolation-detail-0 · isolation · x 144 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-privacy-screen](../assets/prop-privacy-screen.png) — 1086 × 1448, pose static, ancre 543.5/1419

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-detail-0 | med | 336 / 0.38 | ACTORS / floor | non |
| isolation-detail-0 | isolation | 638 / 0.7 | ACTORS / floor | non |
| clinic_store-detail-0 | clinic_store | 638 / 0.7 | ACTORS / floor | non |
| biomed-set-7 | biomed | 815 / 0.27 | FIXTURES / floor | non |

### Moteur de pompe

Identifiant : `rop:props:prop-pump-motor`

Machine reliée au réseau, parfois physique. 7 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Groupe moteur de pompe bas horizontal, corps sombre à nombreuses ailettes verticales vert-gris, carter circulaire à droite et semelle métallique rectangulaire. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Distribution électrique ; Station de pompage ; Processeur six ; Atelier de manutention ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-70,"right":79,"top":-83,"bottom":0,"width":149,"height":83,"centerX":4.5,"mountHeight":0},"physicalFootprints":[{"id":"pump-cover2","room":"pump","footprint":{"w":175,"d":0.14}},{"id":"drain-cover2","room":"drain","footprint":{"w":240,"d":0.13}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- pump-detail-2 · pump · x 40 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-pump-motor](../assets/prop-pump-motor.png) — 1682 × 935, pose static, ancre 848/915

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| power-detail-2 | power | 1517 / 0.38 | ACTORS / floor | non |
| pump-detail-2 | pump | 1417 / 0.38 | ACTORS / floor | non |
| pump-cover2 | pump | 1620 / 0.52 | ACTORS / renderer | oui |
| processor6-detail-2 | processor6 | 1717 / 0.38 | ACTORS / floor | non |
| workshop-set-4 | workshop | 1570 / 0.27 | FIXTURES / floor | non |
| drain-set-4 | drain | 1390 / 0.27 | FIXTURES / floor | non |
| drain-cover2 | drain | 1620 / 0.5 | ACTORS / renderer | oui |

### Rayonnage

Identifiant : `rop:props:prop-rack`

Rangement de pièces sur plusieurs niveaux. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « rack » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Salle des archives ; Relais de communications

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-62,"right":62,"top":-170,"bottom":1,"width":124,"height":171,"centerX":0,"mountHeight":-1},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-rack](../assets/prop-rack.png) — 1070 × 1470, pose static, ancre 534/1451

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| records-set-0 | records | 372 / 0.22 | FIXTURES / renderer | non |
| records-set-1 | records | 636 / 0.22 | FIXTURES / renderer | non |
| records-set-3 | records | 1164 / 0.22 | FIXTURES / renderer | non |
| relay-set-0 | relay | 424 / 0.22 | FIXTURES / renderer | non |
| relay-set-3 | relay | 1526 / 0.22 | FIXTURES / renderer | non |

### Poste radio

Identifiant : `rop:props:prop-radio`

Communications, antenne et support. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Poste de radio colonial fixe sur pupitre compact gris-vert, petit écran sombre, commandes physiques sur plan incliné, antenne verticale mince à droite. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Poste de la garnison ; Bureau des prospecteurs ; Terrasse des antennes

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-40,"right":50,"top":-135,"bottom":0,"width":90,"height":135,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-radio](../assets/prop-radio.png) — 1024 × 1536, pose static, ancre 508/1525

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| briefing-set-4 | briefing | 1530 / 0.22 | FIXTURES / renderer | non |
| survey-set-2 | survey | 1250 / 0.22 | FIXTURES / renderer | non |
| aerial-set-6 | aerial | 1970 / 0.27 | FIXTURES / floor | non |

### Mât radio

Identifiant : `rop:props:prop-radio-mast`

Structure extérieure raccordée au site. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Mât de communication sur des pieds évasés. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Contrôle colonial ; Bureau des prospecteurs ; Terrasse des antennes

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-64,"right":64,"top":-266,"bottom":0,"width":128,"height":266,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-radio-mast](../assets/prop-radio-mast.png) — 865 × 1818, pose static, ancre 432.5/1781

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| ops-detail-2 | ops | 1020 / 0.38 | ACTORS / floor | non |
| survey-detail-2 | survey | 1467 / 0.38 | ACTORS / floor | non |
| aerial-set-0 | aerial | 460 / 0.27 | FIXTURES / floor | non |
| aerial-set-1 | aerial | 1810 / 0.27 | FIXTURES / floor | non |

### Rations exposées

Identifiant : `rop:props:prop-ration`

Réserve visible distincte de l’objet d’inventaire. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Ration individuelle emballée. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Cache des conduits ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-29,"right":39,"top":-40,"bottom":0,"width":68,"height":40,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- pantry-set-4 · pantry · x -48 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-ration](../assets/prop-ration.png) — 1635 × 962, pose static, ancre 817/847

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| refuge-set-2 | refuge | 1034 / 0.22 | FIXTURES / renderer | non |
| pantry-set-4 | pantry | 1470 / 0.29 | FIXTURES / floor | non |

### Coffret de fusil

Identifiant : `rop:props:prop-rifle-case`

Conteneur dédié, contenu à référencer. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Coffret de transport fermé à coins sombres et poignée ocre. Le dessin reprend la palette industrielle du projet. La forme et les couleurs sont interprétées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Poste de la garnison

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-53,"right":53,"top":-139,"bottom":-78,"width":106,"height":61,"centerX":0,"mountHeight":78},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- briefing-detail-1 · briefing · x 150 · y 78

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-briefing-case](../assets/prop-briefing-case.png) — 1654 × 951, pose static, ancre 826/829

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| briefing-detail-1 | briefing | 682 / 0.7 | ACTORS / floor | non |

### Râtelier à fusils

Identifiant : `rop:props:prop-rifle-rack`

Support qui ne crée pas une dotation supplémentaire. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Étagère vide à quatre tablettes et trois ouvertures transparentes. Le dessin reprend la palette industrielle du projet. La forme et les couleurs sont interprétées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Poste de la garnison

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-58,"right":58,"top":-134,"bottom":-11,"width":116,"height":123,"centerX":0,"mountHeight":11},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- briefing-set-1 · briefing · x -68 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-briefing-shelf](../assets/prop-briefing-shelf.png) — 1305 × 1205, pose static, ancre 652.5/1122

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| briefing-set-1 | briefing | 670 / 0.22 | FIXTURES / renderer | non |

### Écran mural

Identifiant : `rop:props:prop-screen`

Affichage lié au contrôle local. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Écran de contrôle à tracé lumineux. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Contrôle colonial ; Salle des archives ; Navette de la Compagnie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-90,"right":90,"top":-160,"bottom":-56,"width":180,"height":104,"centerX":0,"mountHeight":56},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- ops-set-4 · ops · x -24 · y -128

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-screen](../assets/prop-screen.png) — 1635 × 962, pose static, ancre 817.5/815

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| ops-set-1 | ops | 900 / 0.22 | FIXTURES / renderer | non |
| ops-set-4 | ops | 1500 / 0.22 | FIXTURES / renderer | non |
| records-set-4 | records | 1428 / 0.22 | FIXTURES / renderer | non |
| shuttle-set-3 | shuttle | 1409 / 0.22 | FIXTURES / renderer | non |

### Œuf fermé

Identifiant : `rop:props:prop-sealed-egg`

État fermé sans animation d’ouverture implicite. 8 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Interprétation peinte d’un œuf filmique fourni en référence : volume ovoïde, enveloppe organique brun olive et quatre lèvres closes. Prop statique fermé ; aucun état ouvert ni contenu généré.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Cale aux œufs

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [egg-sealed](../assets/egg-sealed.png) — 1254 × 1254, pose static, ancre 627/1154

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| egg_vault-v09-11 | egg_vault | 510 / 0.36 | ACTORS / renderer | non |
| egg_vault-v09-12 | egg_vault | 735 / 0.3 | ACTORS / renderer | non |
| egg_vault-v09-13 | egg_vault | 1010 / 0.36 | ACTORS / renderer | non |
| egg_vault-v09-14 | egg_vault | 1260 / 0.36 | ACTORS / renderer | non |
| egg_vault-v09-15 | egg_vault | 1510 / 0.36 | ACTORS / renderer | non |
| egg_vault-v09-16 | egg_vault | 1770 / 0.36 | ACTORS / renderer | non |
| egg_vault-v09-17 | egg_vault | 2040 / 0.36 | ACTORS / renderer | non |
| egg_vault-v09-18 | egg_vault | 2260 / 0.36 | ACTORS / renderer | non |

### Assise intégrée

Identifiant : `rop:props:prop-seat`

Siège associé à la salle ou au véhicule. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Banquette capitonnée sur bâti de métal sombre. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Navette de la Compagnie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-64,"right":61,"top":-69,"bottom":0,"width":125,"height":69,"centerX":-1.5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-seat](../assets/prop-seat.png) — 1681 × 936, pose static, ancre 840/862

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| shuttle-set-0 | shuttle | 407 / 0.22 | FIXTURES / renderer | non |
| shuttle-set-1 | shuttle | 741 / 0.22 | FIXTURES / renderer | non |

### Baie informatique

Identifiant : `rop:props:prop-server`

Meuble technique ventilé et alimenté. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Salle des archives ; Relais de communications

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Machines et manutention

**Emplacement sur la planche** · en bas à gauche.

![Machines et manutention](production/sheet-machines-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-machines-study-v1` ; 1254 × 1254 ; 2919518 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Chariot de manutention en haut à gauche.
- Ventilateur en haut à droite.
- Baie informatique en bas à gauche.
- Roue de réserve en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| records-detail-0 | records | 650 / 0.7 | ACTORS / floor | non |
| relay-detail-0 | relay | 631 / 0.7 | ACTORS / floor | non |

### Étagère

Identifiant : `rop:props:prop-shelf`

Rangement ouvert, posé ou fixé. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « shelf » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Bureau des prospecteurs ; Magasin de fret ; Réserve médicale

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-62,"right":62,"top":-170,"bottom":1,"width":124,"height":171,"centerX":0,"mountHeight":-1},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-shelf](../assets/prop-shelf.png) — 1070 × 1470, pose static, ancre 536/1454

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| survey-set-4 | survey | 2058 / 0.22 | FIXTURES / renderer | non |
| stores-set-1 | stores | 1075 / 0.22 | FIXTURES / renderer | non |
| stores-set-5 | stores | 2642 / 0.22 | FIXTURES / renderer | non |
| clinic_store-set-1 | clinic_store | 698 / 0.22 | FIXTURES / renderer | non |

### Douche de décontamination

Identifiant : `rop:props:prop-shower`

Arrivée et évacuation dans le sas. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Cabine de douche du sas. Le panneau dépoli est plus clair que dans le modèle. Sa poignée et les gouttes sur la vitre sont ajoutées. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-52.5,"right":62.5,"top":-170,"bottom":0,"width":115,"height":170,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-shower](../assets/prop-shower.png) — 1031 × 1525, pose static, ancre 514.5/1408

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-set-0 | airlock | 372 / 0.22 | FIXTURES / renderer | non |

### Signalétique

Identifiant : `rop:props:prop-sign`

Panneau cohérent avec la direction réelle du secteur. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Panneau bleu-vert à bordure rivetée. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Coursive centrale

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-85,"right":85,"top":-170,"bottom":-130,"width":170,"height":40,"centerX":0,"mountHeight":130},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-sign](../assets/prop-sign.png) — 2172 × 724, pose static, ancre 1086/537

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-set-2 | concourse | 1140 / 0.22 | FIXTURES / renderer | non |

### Évier

Identifiant : `rop:props:prop-sink`

Cuve, robinet et raccords. 7 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Meuble évier industriel compact gris-vert, grand bac ovale sombre intégré au plan supérieur, robinet coudé métallique simple à droite. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Réfectoire ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Buanderie ; Office de la cuisine ; Atelier biomédical

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-50,"right":60,"top":-107,"bottom":0,"width":110,"height":107,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- science-set-3 · science · x 56 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-sink](../assets/prop-sink.png) — 1262 × 1246, pose static, ancre 611.5/1228

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| mess-set-5 | mess | 2183 / 0.22 | FIXTURES / renderer | non |
| med-set-3 | med | 1593 / 0.22 | FIXTURES / renderer | non |
| isolation-set-3 | isolation | 1094 / 0.22 | FIXTURES / renderer | non |
| science-set-3 | science | 1360 / 0.22 | FIXTURES / renderer | non |
| wash-set-3 | wash | 1199 / 0.22 | FIXTURES / renderer | non |
| pantry-set-2 | pantry | 540 / 0.27 | FIXTURES / floor | non |
| biomed-set-9 | biomed | 2090 / 0.27 | FIXTURES / floor | non |

### Bocal de spécimen

Identifiant : `rop:props:prop-specimen`

Contenant scientifique ; préserver sa version physique. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Bocal de laboratoire créé pour le prop specimen. Contenant, détails et disposition interprétés ; ne constitue pas une preuve de l’apparence exacte d’un accessoire filmique.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Chambre d’isolement ; Laboratoire de la Compagnie

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"science-cover2","room":"science","footprint":{"w":175,"d":0.12}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [specimen-jar](../assets/specimen-jar.png) — 1024 × 1536, pose static, ancre 512/1518

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| isolation-set-4 | isolation | 1338 / 0.22 | FIXTURES / renderer | non |
| science-set-0 | science | 400 / 0.22 | FIXTURES / renderer | non |
| science-set-2 | science | 860 / 0.22 | FIXTURES / renderer | non |
| science-cover2 | science | 1570 / 0.45 | ACTORS / renderer | oui |

### Appareil de cuisson

Identifiant : `rop:props:prop-stove`

Cuisine et extraction reliées au plan de travail. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « stove » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Réfectoire ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-50,"right":60,"top":-87,"bottom":0,"width":110,"height":87,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-stove](../assets/prop-stove.png) — 1402 × 1122, pose static, ancre 692.5/1090

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| mess-set-1 | mess | 950 / 0.22 | FIXTURES / renderer | non |
| pantry-set-1 | pantry | 850 / 0.27 | FIXTURES / floor | non |

### Piquet de relevé

Identifiant : `rop:props:prop-survey-stake`

Repère de prospection implanté au sol. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Jalon de prospection orange sur un unique pied. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Accès au processeur un

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-64,"right":64,"top":-124,"bottom":4,"width":128,"height":128,"centerX":0,"mountHeight":-4},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-survey-stake](../assets/prop-survey-stake.png) — 1254 × 1254, pose static, ancre 627/1204

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-detail-0 | pad | 348 / 0.38 | ACTORS / floor | non |
| road-detail-0 | road | 444 / 0.38 | ACTORS / floor | non |
| plateau-detail-0 | plateau | 348 / 0.38 | ACTORS / floor | non |
| approach-detail-0 | approach | 384 / 0.38 | ACTORS / floor | non |

### Table

Identifiant : `rop:props:prop-table`

Surface de travail ou mobilier civil selon la pièce. 12 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Adaptation du type « table » présent dans le renderer v0.9 et les salles du DLC. Palette et construction cohérentes avec le mobilier industriel de Hadley’s Hope. Forme individuelle non attestée comme accessoire précis du film. Dimensions, placement et légendes natifs conservés ; aucune fidélité 1:1 de l’objet ni état ouvert/animé certifiés. Ancrage mesuré sur alpha ≥ 16 ; le PNG entier reste dessiné, pixels inchangés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 6 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Poste de la garnison ; Logement des Jorden ; Réfectoire ; Centre de loisirs ; Bureau des prospecteurs ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-87,"right":90,"top":-57,"bottom":0,"width":177,"height":57,"centerX":1.5,"mountHeight":0},"physicalFootprints":[{"id":"jorden-cover1","room":"jorden","footprint":{"w":205,"d":0.14}},{"id":"mess-cover1","room":"mess","footprint":{"w":185,"d":0.13}},{"id":"mess-cover2","room":"mess","footprint":{"w":250,"d":0.14}},{"id":"mess-cover3","room":"mess","footprint":{"w":130,"d":0.1}},{"id":"survey-cover1","room":"survey","footprint":{"w":160,"d":0.13}},{"id":"pantry-cover1","room":"pantry","footprint":{"w":220,"d":0.13}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-table](../assets/prop-table.png) — 2206 × 713, pose static, ancre 1101/697

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| briefing-set-2 | briefing | 957 / 0.22 | FIXTURES / renderer | non |
| jorden-set-1 | jorden | 582 / 0.22 | FIXTURES / renderer | non |
| jorden-cover1 | jorden | 760 / 0.46 | ACTORS / renderer | oui |
| mess-set-2 | mess | 1123 / 0.22 | FIXTURES / renderer | non |
| mess-set-3 | mess | 1477 / 0.22 | FIXTURES / renderer | non |
| mess-set-4 | mess | 2010 / 0.22 | FIXTURES / renderer | non |
| mess-cover1 | mess | 910 / 0.48 | ACTORS / renderer | oui |
| mess-cover2 | mess | 1580 / 0.49 | ACTORS / renderer | oui |
| mess-cover3 | mess | 2060 / 0.53 | ACTORS / renderer | oui |
| recreation-set-3 | recreation | 1479 / 0.22 | FIXTURES / renderer | non |
| survey-cover1 | survey | 950 / 0.56 | ACTORS / renderer | oui |
| pantry-cover1 | pantry | 730 / 0.44 | ACTORS / renderer | oui |

### Cuve

Identifiant : `rop:props:prop-tank`

Réservoir avec base et conduites cohérentes. 10 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Cuve cylindrique : silhouette adaptée depuis le rendu natif. Sept bandes sur le PNG contre six dans la référence ; écart documentaire conservé, écran natif redessiné. Corps décoratif seulement ; aucune variante collidable, objectif, récompense ou fidélité filmique 1:1 admise.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 4 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Laboratoire de la Compagnie ; Station de pompage ; Galerie du refroidissement ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-55,"right":55,"top":-182,"bottom":2,"width":110,"height":184,"centerX":0,"mountHeight":-2},"physicalFootprints":[{"id":"pump-cover1","room":"pump","footprint":{"w":210,"d":0.17}},{"id":"coolant-cover1","room":"coolant","footprint":{"w":160,"d":0.13}},{"id":"drain-cover1","room":"drain","footprint":{"w":280,"d":0.16}},{"id":"drain-cover3","room":"drain","footprint":{"w":190,"d":0.1}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tank](../assets/prop-tank.png) — 971 × 1619, pose static, ancre 486/1482

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| science-set-5 | science | 2000 / 0.22 | FIXTURES / renderer | non |
| pump-set-0 | pump | 432 / 0.22 | FIXTURES / renderer | non |
| pump-set-3 | pump | 1584 / 0.22 | FIXTURES / renderer | non |
| pump-cover1 | pump | 920 / 0.48 | ACTORS / renderer | oui |
| coolant-set-0 | coolant | 462 / 0.22 | FIXTURES / renderer | non |
| coolant-set-3 | coolant | 1794 / 0.22 | FIXTURES / renderer | non |
| coolant-cover1 | coolant | 1026 / 0.56 | ACTORS / renderer | oui |
| drain-set-0 | drain | 490 / 0.27 | FIXTURES / floor | non |
| drain-cover1 | drain | 820 / 0.46 | ACTORS / renderer | oui |
| drain-cover3 | drain | 2180 / 0.44 | ACTORS / renderer | oui |

### Bobines d’enregistrement

Identifiant : `rop:props:prop-tape-reel`

Appareil à bandes fixé au poste. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Petit enregistreur industriel à deux bobines métalliques circulaires côte à côte, moyeux et trois perforations dans chaque bobine, bande sombre entre les deux. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Salle des archives ; Relais de communications

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-51,"right":51,"top":-142,"bottom":-84,"width":102,"height":58,"centerX":0,"mountHeight":84},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tape-reel](../assets/prop-tape-reel.png) — 1663 × 945, pose static, ancre 831/868

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| records-detail-1 | records | 558 / 0.7 | FIXTURES / wall | non |
| relay-detail-1 | relay | 784 / 0.7 | FIXTURES / wall | non |

### Panneau d’outillage

Identifiant : `rop:props:prop-tool-board`

Rangement mural d’outils. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Panneau mural horizontal métallique sombre, six outils manuels longs bien distincts suspendus verticalement, cadre gris-vert. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Garage des prospecteurs ; Magasin de fret ; Hangar scientifique ; Atelier biomédical ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-53,"right":53,"top":-139,"bottom":-78,"width":106,"height":61,"centerX":0,"mountHeight":78},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- garage-detail-3 · garage · x 96 · y 0
- stores-detail-1 · stores · x 40 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tool-board](../assets/prop-tool-board.png) — 1654 × 951, pose static, ancre 826/867

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| garage-detail-3 | garage | 2208 / 0.38 | FIXTURES / wall | non |
| stores-detail-1 | stores | 1141 / 0.38 | FIXTURES / wall | non |
| hangar-detail-3 | hangar | 2277 / 0.38 | FIXTURES / wall | non |
| biomed-set-3 | biomed | 1240 / 0.27 | FIXTURES / wall | non |
| workshop-set-3 | workshop | 1650 / 0.27 | FIXTURES / wall | non |

### Outillage

Identifiant : `rop:props:prop-tools`

Outils sur support ou suspendus. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Caisse à outils à fermoirs clairs et poignée. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Garage des prospecteurs ; Bureau des prospecteurs ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-29,"right":39,"top":-40,"bottom":0,"width":68,"height":40,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"garage-cover1","room":"garage","footprint":{"w":230,"d":0.17}},{"id":"workshop-cover2","room":"workshop","footprint":{"w":210,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tools](../assets/prop-tools.png) — 1635 × 962, pose static, ancre 817/851

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| garage-set-0 | garage | 512 / 0.22 | FIXTURES / renderer | non |
| garage-set-1 | garage | 1056 / 0.22 | FIXTURES / renderer | non |
| garage-cover1 | garage | 1230 / 0.47 | ACTORS / renderer | oui |
| survey-set-3 | survey | 1654 / 0.22 | FIXTURES / renderer | non |
| workshop-cover2 | workshop | 1800 / 0.5 | ACTORS / renderer | oui |

### Tour industrielle

Identifiant : `rop:props:prop-tower`

Volume du périmètre raccordé à l’horizon. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Tour de traitement bordée de passerelles. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Accès au processeur un

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-55,"right":55,"top":-182,"bottom":2,"width":110,"height":184,"centerX":0,"mountHeight":-2},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tower](../assets/prop-tower.png) — 962 × 1635, pose static, ancre 443/1579

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| approach-set-0 | approach | 512 / 0.22 | FIXTURES / renderer | non |
| approach-set-3 | approach | 2144 / 0.22 | FIXTURES / renderer | non |

### Jouet

Identifiant : `rop:props:prop-toy`

Objet personnel de l’habitat familial. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Ourson en tissu vêtu de bleu. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Logement des Jorden ; Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-20,"right":20,"top":-49,"bottom":7,"width":40,"height":56,"centerX":0,"mountHeight":-7},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-toy](../assets/prop-toy.png) — 1060 × 1484, pose static, ancre 527.5/1437

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| jorden-set-5 | jorden | 1496 / 0.22 | FIXTURES / renderer | non |
| refuge-set-0 | refuge | 399 / 0.22 | FIXTURES / renderer | non |
| nest-set-2 | nest | 600 / 0.7 | FIXTURES / floor | non |

### Marque de piste

Identifiant : `rop:props:prop-trace-mark`

Indice au sol associé au passage et à la phase. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Repère orange portant un pictogramme de montagne. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-148,"bottom":-99,"width":72,"height":49,"centerX":0,"mountHeight":99},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- vent_med-detail-4 · vent_med · x 112 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-trace-mark](../assets/prop-trace-mark.png) — 1520 × 1035, pose static, ancre 759.5/881

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| vent_hab-detail-4 | vent_hab | 2288 / 0.7 | FIXTURES / wall | non |
| vent_med-detail-4 | vent_med | 1932 / 0.7 | FIXTURES / wall | non |
| vent_survey-detail-4 | vent_survey | 1888 / 0.7 | FIXTURES / wall | non |
| refuge-detail-2 | refuge | 875 / 0.7 | FIXTURES / wall | non |
| nest-set-3 | nest | 970 / 0.7 | FIXTURES / floor | non |

### Transformateur

Identifiant : `rop:props:prop-transformer`

Appareil associé au circuit et à ses sécurités. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Transformateur à ailettes et isolateurs de céramique. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Distribution électrique

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-55,"right":75,"top":-182,"bottom":2,"width":130,"height":184,"centerX":10,"mountHeight":-2},"physicalFootprints":[{"id":"power-cover1","room":"power","footprint":{"w":240,"d":0.16}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-transformer](../assets/prop-transformer.png) — 1052 × 1494, pose static, ancre 527.5/1464

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| power-set-0 | power | 417 / 0.22 | FIXTURES / renderer | non |
| power-set-2 | power | 1123 / 0.22 | FIXTURES / renderer | non |
| power-cover1 | power | 1000 / 0.45 | ACTORS / renderer | oui |

### Plateau

Identifiant : `rop:props:prop-tray`

Support de nourriture ou d’instruments selon la salle. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Plateau métallique bas vu de profil. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Réfectoire

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-35,"right":38,"top":-16,"bottom":-5,"width":73,"height":11,"centerX":1.5,"mountHeight":5},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tray](../assets/prop-tray.png) — 2172 × 724, pose static, ancre 1086/451

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| mess-detail-3 | mess | 1614 / 0.38 | ACTORS / floor | non |

### Turbine

Identifiant : `rop:props:prop-turbine`

Machine rotative dans son volume industriel. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor turbine dessiné par le renderer v0.9 du projet. Silhouette et composants natifs observés avant raccordement ; matériaux repris du PNG console admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; passages, objectifs, conteneurs et exemplaires collidables restent entièrement natifs. PNG entier non retouché, calibration alpha16 ; fidélité film/roman1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Processeur six

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-112,"right":112,"top":-173,"bottom":-1,"width":224,"height":172,"centerX":0,"mountHeight":1},"physicalFootprints":[{"id":"processor6-cover1","room":"processor6","footprint":{"w":260,"d":0.16}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-turbine](../assets/prop-turbine.png) — 1431 × 1099, pose static, ancre 716/1002

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| processor6-set-0 | processor6 | 492 / 0.22 | FIXTURES / renderer | non |
| processor6-set-2 | processor6 | 1500 / 0.22 | FIXTURES / renderer | non |
| processor6-cover1 | processor6 | 1090 / 0.47 | ACTORS / renderer | oui |

### Vanne

Identifiant : `rop:props:prop-valve`

Commande montée sur son réseau de fluides. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor valve dessiné par le renderer v0.9 du projet. Silhouette et composants natifs observés avant raccordement ; matériaux repris du PNG console admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; passages, objectifs, conteneurs et exemplaires collidables restent entièrement natifs. PNG entier non retouché, calibration alpha16 ; fidélité film/roman1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Station de pompage ; Processeur six ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-120,"right":98,"top":-131,"bottom":0,"width":218,"height":131,"centerX":-11,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-valve](../assets/prop-valve.png) — 1617 × 973, pose static, ancre 784/882

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pump-set-2 | pump | 1380 / 0.22 | FIXTURES / renderer | non |
| pump-set-4 | pump | 1968 / 0.22 | FIXTURES / renderer | non |
| processor6-set-1 | processor6 | 996 / 0.22 | FIXTURES / renderer | non |
| drain-set-6 | drain | 1770 / 0.27 | FIXTURES / floor | non |

### Distributeur

Identifiant : `rop:props:prop-vending`

Mobilier de service ; certaines instances restent physiques. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Distributeur automatique colonial haut et étroit gris-vert, grande vitre sombre montrant trois rangées de quatre produits, fente de livraison basse et petite commande à droite. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Coursive centrale ; Réfectoire

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-41,"right":51,"top":-176,"bottom":0,"width":92,"height":176,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"concourse-cover2","room":"concourse","footprint":{"w":220,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- concourse-set-3 · concourse · x -24 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-vending](../assets/prop-vending.png) — 903 × 1741, pose static, ancre 451/1702

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-set-3 | concourse | 1680 / 0.22 | FIXTURES / renderer | non |
| concourse-cover2 | concourse | 1810 / 0.53 | ACTORS / renderer | oui |
| mess-set-0 | mess | 417 / 0.22 | FIXTURES / renderer | non |

### Capot de ventilation

Identifiant : `rop:props:prop-vent-cover`

Grille fixée à une bouche ou un conduit. 13 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Grille murale à onze évidements verticaux. Le corps illustré est un peu moins haut que le dessin natif à largeur égale. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 2 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Sas des arrivants ; Logement des Jorden ; Laboratoire de la Compagnie ; Salle des archives ; Galerie technique ; Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Cache des conduits ; Navette de la Compagnie ; Buanderie ; Relais de communications ; Renfoncement des câbles

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-66,"right":66,"top":-175,"bottom":-123,"width":132,"height":52,"centerX":0,"mountHeight":123},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- service-detail-2 · service · x 0 · y -96
- vent_survey-detail-1 · vent_survey · x -104 · y -96

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-vent-cover](../assets/prop-vent-cover.png) — 1999 × 786, pose static, ancre 999.5/666

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-detail-3 | airlock | 1242 / 0.7 | FIXTURES / wall | non |
| jorden-detail-4 | jorden | 1628 / 0.38 | FIXTURES / wall | non |
| science-detail-4 | science | 2112 / 0.38 | FIXTURES / wall | non |
| records-detail-3 | records | 1242 / 0.7 | FIXTURES / wall | non |
| service-detail-2 | service | 1500 / 0.7 | FIXTURES / wall | non |
| vent_hab-detail-1 | vent_hab | 986 / 0.7 | FIXTURES / wall | non |
| vent_med-detail-1 | vent_med | 744 / 0.7 | FIXTURES / wall | non |
| vent_survey-detail-1 | vent_survey | 908 / 0.7 | FIXTURES / wall | non |
| refuge-detail-4 | refuge | 1360 / 0.7 | FIXTURES / wall | non |
| shuttle-detail-3 | shuttle | 1484 / 0.7 | FIXTURES / wall | non |
| wash-detail-2 | wash | 925 / 0.38 | FIXTURES / wall | non |
| relay-detail-3 | relay | 1346 / 0.7 | FIXTURES / wall | non |
| nest-set-7 | nest | 1570 / 0.7 | FIXTURES / floor | non |

### Horloge murale

Identifiant : `rop:props:prop-wall-clock`

Repère horaire accroché au mur. 12 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Horloge murale ronde, bord métal gris-vert, cadran crème jauni à douze graduations, deux aiguilles sombres orientées haut-droite et bas-gauche. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 3 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Centre de loisirs ; Infirmerie ; Chambre d’isolement ; Salle des archives ; Bureau des prospecteurs ; Buanderie ; Relais de communications ; Réserve médicale ; Office de la cuisine

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-25,"right":25,"top":-159,"bottom":-109,"width":50,"height":50,"centerX":0,"mountHeight":109},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- briefing-detail-3 · briefing · x -40 · y 0
- relay-detail-4 · relay · x 72 · y 0
- clinic_store-detail-3 · clinic_store · x 32 · y 0

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-wall-clock](../assets/prop-wall-clock.png) — 1261 × 1247, pose static, ancre 626/1212

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-detail-3 | concourse | 2250 / 0.38 | FIXTURES / wall | non |
| ops-detail-3 | ops | 1476 / 0.38 | FIXTURES / wall | non |
| briefing-detail-3 | briefing | 1518 / 0.7 | FIXTURES / wall | non |
| recreation-detail-3 | recreation | 1553 / 0.38 | FIXTURES / wall | non |
| med-detail-3 | med | 1752 / 0.38 | FIXTURES / wall | non |
| isolation-detail-3 | isolation | 1173 / 0.7 | FIXTURES / wall | non |
| records-detail-4 | records | 1404 / 0.7 | FIXTURES / wall | non |
| survey-detail-3 | survey | 1725 / 0.38 | FIXTURES / wall | non |
| wash-detail-3 | wash | 1276 / 0.38 | FIXTURES / wall | non |
| relay-detail-4 | relay | 1536 / 0.7 | FIXTURES / wall | non |
| clinic_store-detail-3 | clinic_store | 1353 / 0.7 | FIXTURES / wall | non |
| pantry-set-7 | pantry | 380 / 0.27 | FIXTURES / wall | non |

### Panneau d’avertissement

Identifiant : `rop:props:prop-warning-board`

Signal lié au risque local. 12 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Plaque d’avertissement murale horizontale, cadre gris-vert, fond ocre clair, triangle noir centré avec point d’exclamation. Enveloppe, palette et emplacement issus du rendu natif du DLC ; détails matériels interprétés, sans certification d’un accessoire filmique exact.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Laboratoire de la Compagnie ; Garage des prospecteurs ; Magasin de fret ; Distribution électrique ; Station de pompage ; Processeur six ; Monte-charge du processeur ; Hangar scientifique ; Navette de la Compagnie ; Terrasse des antennes ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-36,"right":36,"top":-148,"bottom":-99,"width":72,"height":49,"centerX":0,"mountHeight":99},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-warning-board](../assets/prop-warning-board.png) — 1519 × 1036, pose static, ancre 760/923

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| airlock-detail-2 | airlock | 900 / 0.7 | FIXTURES / wall | non |
| science-detail-3 | science | 1656 / 0.38 | FIXTURES / wall | non |
| garage-detail-1 | garage | 1172 / 0.38 | FIXTURES / wall | non |
| stores-detail-2 | stores | 1550 / 0.38 | FIXTURES / wall | non |
| power-detail-3 | power | 1794 / 0.38 | FIXTURES / wall | non |
| pump-detail-3 | pump | 1656 / 0.38 | FIXTURES / wall | non |
| processor6-detail-3 | processor6 | 2070 / 0.38 | FIXTURES / wall | non |
| lift-detail-1 | lift | 558 / 0.7 | FIXTURES / wall | non |
| hangar-detail-1 | hangar | 1023 / 0.38 | FIXTURES / wall | non |
| shuttle-detail-2 | shuttle | 1075 / 0.7 | FIXTURES / wall | non |
| aerial-set-7 | aerial | 1400 / 0.27 | FIXTURES / wall | non |
| drain-set-8 | drain | 2110 / 0.27 | FIXTURES / wall | non |

### Machine de buanderie

Identifiant : `rop:props:prop-washer`

Appareil de lavage et raccordements. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Habillage statique du décor washer dessiné par le renderer v0.9 du projet. Silhouette, parties et emprise natives servent de référence ; matériaux repris du PNG vending admis. Seuls les vrais exemplaires décoratifs sans collision ni empreinte physique sont admissibles ; objectifs synthétiques, interactions et exemplaires collidables restent entièrement natifs. PNG entier non retouché, ancre et calibration alpha16 ; fidélité film/roman 1:1 non certifiée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 1 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Buanderie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-52.5,"right":62.5,"top":-104,"bottom":0,"width":115,"height":104,"centerX":5,"mountHeight":0},"physicalFootprints":[{"id":"wash-cover1","room":"wash","footprint":{"w":160,"d":0.13}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-washer](../assets/prop-washer.png) — 1320 × 1192, pose static, ancre 660/1039

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| wash-set-0 | wash | 377 / 0.22 | FIXTURES / renderer | non |
| wash-set-1 | wash | 831 / 0.22 | FIXTURES / renderer | non |
| wash-set-4 | wash | 1473 / 0.22 | FIXTURES / renderer | non |
| wash-cover1 | wash | 703 / 0.56 | ACTORS / renderer | oui |

### Râtelier d’armurerie

Identifiant : `rop:props:prop-weapon-rack`

Support lié aux règles d’équipement. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Casier de rangement à portes fermées. Le dessin reprend la palette industrielle du projet. La forme et les couleurs sont interprétées.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-65,"right":65,"top":-139,"bottom":0,"width":130,"height":139,"centerX":0,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-storage-cabinet](../assets/prop-storage-cabinet.png) — 1219 × 1290, pose static, ancre 609.5/1255

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| armory-v09-0 | armory | 390 / 0.22 | FIXTURES / renderer | non |
| armory-v09-2 | armory | 730 / 0.22 | FIXTURES / renderer | non |
| armory-v09-5 | armory | 1430 / 0.22 | FIXTURES / renderer | non |
| armory-v09-7 | armory | 1800 / 0.22 | FIXTURES / renderer | non |

### Roue de réserve

Identifiant : `rop:props:prop-wheel`

Pièce stockée au garage. 4 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Garage des prospecteurs ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"garage-cover2","room":"garage","footprint":{"w":240,"d":0.13}},{"id":"workshop-cover1","room":"workshop","footprint":{"w":290,"d":0.17}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Machines et manutention

**Emplacement sur la planche** · en bas à droite.

![Machines et manutention](production/sheet-machines-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-machines-study-v1` ; 1254 × 1254 ; 2919518 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Chariot de manutention en haut à gauche.
- Ventilateur en haut à droite.
- Baie informatique en bas à gauche.
- Roue de réserve en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| garage-set-4 | garage | 2868 / 0.22 | FIXTURES / renderer | non |
| garage-cover2 | garage | 2070 / 0.52 | ACTORS / renderer | oui |
| workshop-set-2 | workshop | 765 / 0.29 | FIXTURES / floor | non |
| workshop-cover1 | workshop | 890 / 0.45 | ACTORS / renderer | oui |

### Moniteur médical blanc

Identifiant : `rop:props:prop-white-monitor`

Châssis blanc, témoins verts et bleus. 1 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Châssis blanc, témoins verts/bleus ; pied et tracé d’écran interprétés. Moniteurs blancs à indicateurs verts et bleus décrits dans l’extrait autorisé Titan Books / Daily Dead (S18). Silhouette sur pied et palette du DLC ; forme CRT et tracé ECG sont une adaptation, sans modèle exact authentifié.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base.  Le décalage visuel de 1 exemplaire(s) dégage les objets voisins. Les coordonnées de jeu restent inchangées.

**Localisation :** Infirmerie

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-26,"right":27,"top":-103,"bottom":0,"width":53,"height":103,"centerX":0.5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**Montage des décors** · décalages du dessin en unités du modèle, axe vertical positif vers le bas.

- med-v09-15 · med · x 0 · y -80

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-white-monitor](../assets/prop-white-monitor.png) — 904 × 1739, pose static, ancre 452.5/1706

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| med-v09-15 | med | 2250 / 0.3 | ACTORS / renderer | non |

### Fenêtre

Identifiant : `rop:props:prop-window`

Vitrage intégré à un mur. 3 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Fenêtre à trois vitres bleu sombre avec reflet oblique. Les montants et les renforts aux angles sont plus visibles que dans le tracé du jeu. Matières interprétées à partir des références Canvas du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Coursive centrale ; Coursive résidentielle

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-105,"right":105,"top":-175,"bottom":-53,"width":210,"height":122,"centerX":0,"mountHeight":53},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-window](../assets/prop-window.png) — 1646 × 956, pose static, ancre 824/825

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| concourse-set-1 | concourse | 600 / 0.22 | FIXTURES / renderer | non |
| concourse-set-4 | concourse | 1860 / 0.22 | FIXTURES / renderer | non |
| hab-set-1 | hab | 795 / 0.22 | FIXTURES / renderer | non |

### Éclairage défaillant

Identifiant : `rop:props:prop-broken-light`

Variante de phase de l’installation existante. 0 placement(s) de base et 32 de phase.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Logement des Jorden ; Réfectoire ; Centre de loisirs ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Salle des archives ; Garage des prospecteurs ; Bureau des prospecteurs ; Magasin de fret ; Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Monte-charge du processeur ; Soubassements envahis ; Galerie du refroidissement ; Hangar scientifique ; Navette de la Compagnie ; Buanderie ; Relais de communications ; Réserve médicale ; Office de la cuisine ; Atelier biomédical ; Terrasse des antennes ; Atelier de manutention ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Indices de passage

**Emplacement sur la planche** · en haut à gauche.

![Indices de passage](production/sheet-indices-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-indices-study-v1` ; 1254 × 1254 ; 2749434 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Éclairage défaillant en haut à gauche.
- Flèche d’urgence en haut à droite.
- Papiers dispersés en bas à gauche.
- Trace de brûlure en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Variantes et raccords de phase à contrôler.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

### Flèche d’urgence

Identifiant : `rop:props:prop-emergency-arrow`

Doit indiquer un trajet accessible. 0 placement(s) de base et 27 de phase.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Logement des Jorden ; Réfectoire ; Centre de loisirs ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Salle des archives ; Garage des prospecteurs ; Bureau des prospecteurs ; Magasin de fret ; Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Monte-charge du processeur ; Soubassements envahis ; Galerie du refroidissement ; Hangar scientifique ; Navette de la Compagnie ; Buanderie ; Relais de communications ; Réserve médicale

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Indices de passage

**Emplacement sur la planche** · en haut à droite.

![Indices de passage](production/sheet-indices-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-indices-study-v1` ; 1254 × 1254 ; 2749434 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Éclairage défaillant en haut à gauche.
- Flèche d’urgence en haut à droite.
- Papiers dispersés en bas à gauche.
- Trace de brûlure en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Variantes et raccords de phase à contrôler.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

### Papiers dispersés

Identifiant : `rop:props:prop-paper-trail`

Désordre sans collision ajoutée. 0 placement(s) de base et 32 de phase.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Logement des Jorden ; Réfectoire ; Centre de loisirs ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Salle des archives ; Garage des prospecteurs ; Bureau des prospecteurs ; Magasin de fret ; Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Monte-charge du processeur ; Soubassements envahis ; Galerie du refroidissement ; Hangar scientifique ; Navette de la Compagnie ; Buanderie ; Relais de communications ; Réserve médicale ; Office de la cuisine ; Atelier biomédical ; Terrasse des antennes ; Atelier de manutention ; Dérivation des eaux grises

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Indices de passage

**Emplacement sur la planche** · en bas à gauche.

![Indices de passage](production/sheet-indices-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-indices-study-v1` ; 1254 × 1254 ; 2749434 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Éclairage défaillant en haut à gauche.
- Flèche d’urgence en haut à droite.
- Papiers dispersés en bas à gauche.
- Trace de brûlure en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Variantes et raccords de phase à contrôler.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

### Trace de brûlure

Identifiant : `rop:props:prop-scorch`

Détail de surface sans trou traversable implicite. 0 placement(s) de base et 27 de phase.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Sas des arrivants ; Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Logement des Jorden ; Réfectoire ; Centre de loisirs ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Salle des archives ; Garage des prospecteurs ; Bureau des prospecteurs ; Magasin de fret ; Distribution électrique ; Station de pompage ; Galerie technique ; Processeur six ; Monte-charge du processeur ; Soubassements envahis ; Galerie du refroidissement ; Hangar scientifique ; Navette de la Compagnie ; Buanderie ; Relais de communications ; Réserve médicale

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Indices de passage

**Emplacement sur la planche** · en bas à droite.

![Indices de passage](production/sheet-indices-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-indices-study-v1` ; 1254 × 1254 ; 2749434 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Éclairage défaillant en haut à gauche.
- Flèche d’urgence en haut à droite.
- Papiers dispersés en bas à gauche.
- Trace de brûlure en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Variantes et raccords de phase à contrôler.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

### Bras de capture du récupérateur

Identifiant : `rop:props:salvage-capture-arms`

Réseau de bras maintenant la navette dans la baie ; distinct du pistolet-grappin posé sur ses commandes.

**Provenance :** equipement_de_scene_atteste. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Articulations, prises, points d’attache et silhouette à documenter.

**Chronologie :** 16 mai 2179 — récupération spatiale.

**Jeu :** Équipement de la baie, sans nouvelle arme jouable.

**Localisation :** salvage_bay

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Repères de la colonie et du récit orbital

**Emplacement sur la planche** · en bas à droite.

![Repères de la colonie et du récit orbital](production/sheet-signes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-signes-study-v1` ; 1254 × 1254 ; 2978363 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Lit d’œufs en haut à gauche.
- Siège du pilote de l’épave en haut à droite.
- Présence médicale signalée en bas à gauche.
- Bras de capture du récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Sprites, articulations, ancrages et états de capture/libération à produire.

**Contrôles attendus :**

- Séparer cet équipement de manutention et le pistolet-grappin de Ripley.

### Tour Uplink de Hadley’s Hope

Identifiant : `rop:props:colony-uplink-tower`

Tour de communication extérieure attestée par une miniature de production utilisée dans les plans lointains de la colonie dans Aliens (1986).

**Provenance :** maquette_filmique_attestee_fiche_documentaire_hors_runtime. Références : [R24](https://propstore.com/product/aliens-1986/lot-13-uplink-tower-model-miniature/)

**Apparence :** Structure industrielle sur trois appuis, panneau central incliné et deux bras symétriques à grilles. L’état visible de la miniature documente une référence extérieure ; la traduction en illustration reste une adaptation.

**Chronologie :** Référence visuelle d’Aliens (1986), étudiée pour le cadre colonial de 2179 ; sa scène propre dans le roman n’est pas établie par cette source.

**Jeu :** Fiche documentaire. Aucun objet, spawn, accès ou volume de collision ajouté à la carte du DLC.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Tour Uplink de Hadley’s Hope — étude extérieure

![Tour Uplink de Hadley’s Hope — étude extérieure](production/uplink-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-uplink-study-v1` ; 1254 × 1254 ; 1511242 octets.

**Sources :** [R24](https://propstore.com/product/aliens-1986/lot-13-uplink-tower-model-miniature/)

- La miniature de la tour Uplink a servi aux plans lointains de Hadley’s Hope dans Aliens. (R24).

**Interprétations :**

- La tour extérieure fournit un contexte architectural à la terrasse des antennes du projet.
- Le plan, le chemin d’accès et la terrasse jouable ne sont pas établis par la miniature ; ils restent à produire et à vérifier.

**Chronologie :** Référence extérieure d’Aliens (1986) associée à l’adaptation de la colonie en 2179.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Structure entière relue ; la tour reste une référence de production extérieure, sans ancrage au runtime.
- Fin bruit alpha résiduel hors silhouette signalé ; détourage destiné à l’illustration documentaire, non certifié pour un sprite.
- La silhouette principale reste entière au seuil alpha 16 ; seuls des pixels faibles (alpha 1 à 15) atteignent la périphérie.

**À compléter :**

- Dimensions du bâtiment à pleine échelle et implantation précise non établies.
- Plan d’accès, ancrage, collisions et variantes d’état à définir avant toute intégration.
- La terrasse des antennes du projet conserve son plan adapté ; la miniature n’en constitue pas un relevé.

**Contrôles attendus :**

- Conserver la distinction entre maquette de production et bâtiment aux dimensions officielles.
- Lier la tour à la terrasse uniquement comme référence extérieure, sans inventer de connexion ou d’accès.
- Maintenir les états génération documentaire, intégration en jeu et fidélité séparés.

## Véhicules

### Tracteur statique — décor

Identifiant : `rop:vehicules:prop-tractor`

Distinct du tracteur pilotable natif. 2 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : [R6](https://propstore.com/product/aliens-1986/hand-illustrated-ron-cobb-daihotai-tractor-concept-sketch/)

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Tracteur de service à cabine orange et châssis allongé. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Aire d’atterrissage ; Atelier de manutention

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-180,"right":180,"top":-143,"bottom":15,"width":360,"height":158,"centerX":0,"mountHeight":-15},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-tractor](../assets/prop-tractor.png) — 1895 × 830, pose static, ancre 958/803

**Production documentaire :** no_production_image.

**À compléter :**

- Établir si cette instance correspond au Daihotai ou à un autre modèle ; ne pas assimiler au heavy-crawler du roman.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-set-5 | pad | 2458 / 0.22 | FIXTURES / renderer | non |
| workshop-set-1 | workshop | 610 / 0.27 | FIXTURES / floor | non |

### Tracteur de prospection 01

Identifiant : `rop:vehicules:prospector-01`

Tracteur pilotable entre piste et plateau, distinct des véhicules statiques.

**Provenance :** vehicule_de_gameplay_reference_generale_du_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Cabine, châssis et train roulant adaptés ; concept Daihotai ne prouve pas cette identité.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Conduite, montée/descente, batterie, freinage et réparation. {"maxForward":520,"maxReverse":220,"acceleration":300,"braking":850,"rollingResistance":135,"steerSpeed":150,"boardingTime":1.5,"exitTime":1.1,"repairTime":3.2,"chargeTime":2.8,"hornTime":1.2,"hornCooldown":5,"minimumBattery":0.5}

**Localisation :** Piste du plateau ; Plateau des relevés

**Dimensions et ancrage :** {"width":304,"height":130,"depth":0.1,"units":"unites_du_modele"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Transports de surface et de récupération

**Emplacement sur la planche** · en haut à gauche.

![Transports de surface et de récupération](production/sheet-transports-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-transports-study-v1` ; 1254 × 1254 ; 2725125 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Tracteur de prospection 01 en haut à gauche.
- Heavy-crawler — récupération en haut à droite.
- Véhicule de descente de Brackett en bas à gauche.
- Vaisseau récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Châssis et états de conduite PNG absents.
- Vues, train roulant, conducteur et accès à produire.
- Modèle précis de la scène à confirmer.

**Contrôles attendus :**

- Conserver empreinte et voies accessibles.
- Ne pas réintroduire les copies statiques supprimées par la mobilité.

### Daihotai — référence terrestre

Identifiant : `rop:vehicules:daihotai-reference`

Concept de tracteur conçu pour Aliens.

**Provenance :** reference_externe_non_integree. Références : [R6](https://propstore.com/product/aliens-1986/hand-illustrated-ron-cobb-daihotai-tractor-concept-sketch/)

**Apparence :** Comparer vues de conception et version finale avant d’y identifier le véhicule du jeu.

**Chronologie :** Référence filmique ; attribution à la scène du roman à vérifier.

**Jeu :** Référence ; aucun véhicule additionnel créé.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Daihotai — étude du tracteur terrestre

![Daihotai — étude du tracteur terrestre](production/daihotai-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-daihotai-study-v1` ; 1774 × 887 ; 2094219 octets.

**Sources :** [R6](https://propstore.com/product/aliens-1986/hand-illustrated-ron-cobb-daihotai-tractor-concept-sketch/)

- Le dessin de Ron Cobb représente le tracteur des Jorden de face, arrière, côté et dessus. (R6).

**Interprétations :**

- Le passage du concept à cette vue peinte reste une reconstruction ; les détails non visibles sont interprétés.
- Les dimensions de la feuille de dessin ne sont pas les dimensions du véhicule.
- Aucune identification automatique au heavy-crawler du roman ou au tracteur pilotable du projet.

**Chronologie :** Référence de conception d’Aliens (1986), étudiée pour la campagne 2179.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Vue latérale relue : trois roues visibles du flanc, cabine vitrée et équipement de toit ; traduction peinte du concept.
- Aucun état de conduite ni ancrage runtime n’est livré par cette étude.
- Fin bruit alpha résiduel hors silhouette signalé ; détourage destiné à l’illustration documentaire, non certifié pour un sprite.
- La silhouette principale reste entière au seuil alpha 16 ; seuls des pixels faibles (alpha 1 à 15) atteignent la périphérie.

**À compléter :**

- Référence de scène et version exacte à confirmer.
- Vues, pivots, parties mobiles, accès et collision à produire.

**Contrôles attendus :**

- Un modèle terrestre ne devient pas une navette ; sa forme filmique ne prouve pas sa présence dans le roman.

### Heavy-crawler — récupération

Identifiant : `rop:vehicules:heavy-crawler-reference`

Véhicule de récupération évoqué au chapitre 7.

**Provenance :** reference_externe_non_integree. Références : [R5](https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf)

**Apparence :** Modèle précis non établi ; ne pas l’assimiler au Daihotai.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Référence ; aucun véhicule additionnel créé.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Transports de surface et de récupération

**Emplacement sur la planche** · en haut à droite.

![Transports de surface et de récupération](production/sheet-transports-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-transports-study-v1` ; 1254 × 1254 ; 2725125 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Tracteur de prospection 01 en haut à gauche.
- Heavy-crawler — récupération en haut à droite.
- Véhicule de descente de Brackett en bas à gauche.
- Vaisseau récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Référence de scène et version exacte à confirmer.
- Vues, pivots, parties mobiles, accès et collision à produire.

**Contrôles attendus :**

- Un modèle terrestre ne devient pas une navette ; sa forme filmique ne prouve pas sa présence dans le roman.

### Power Loader P-5000 — présence à vérifier

Identifiant : `rop:vehicules:p5000`

Piste historique du registre, sans présence authentifiée dans ce récit.

**Provenance :** presence_dans_ce_recit_a_verifier. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Ne pas ajouter l’exosquelette sur la seule base d’autres scènes Aliens. La vue de l’engin vide permet de comparer sa silhouette au matériel de manutention. Sa présence dans le roman reste à établir. Aucun véhicule jouable supplémentaire n’est introduit.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Référence ; aucun véhicule additionnel créé.

**Localisation :** Hors parcours ou scène à préciser.

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — P5000 — poste vide, orienté à droite · référence de projet V115

![P5000 — poste vide, orienté à droite · référence de projet V115](production/reference-p5000-v115.png)

**Rôle :** référence du projet Aliens 1986 V115. **Fichier :** `prod-reference-p5000-v115` ; 1312 × 1199 ; 1647148 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de l’éditeur situe la campagne dans la colonie. Elle ne confirme pas la présence de cet engin. (S1).

**Interprétations :**

- La vue de l’engin vide permet de comparer sa silhouette au matériel de manutention. Sa présence dans le roman reste à établir. Aucun véhicule jouable supplémentaire n’est introduit.

**Chronologie :** Référence comparative du projet Aliens 1986. Son emploi dans la séquence du roman reste à vérifier.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Cette copie conserve les octets du visuel V115. La comparaison concerne le sujet représenté, sans attestation de scène ni nouvelle intégration en jeu.

**À compléter :**

- Référence de scène et version exacte à confirmer.
- Vues, pivots, parties mobiles, accès et collision à produire.

**Contrôles attendus :**

- Un modèle terrestre ne devient pas une navette ; sa forme filmique ne prouve pas sa présence dans le roman.

## Vaisseaux

### Navette de la Compagnie — décor

Identifiant : `rop:vaisseaux:prop-shuttle`

Modèle et nom exacts non établis. 1 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Navette de recherche posée sur son train, hublots sombres et carénage clair. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Hangar scientifique

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-230,"right":230,"top":-178,"bottom":11,"width":460,"height":189,"centerX":0,"mountHeight":-11},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-shuttle](../assets/prop-shuttle.png) — 1954 × 805, pose static, ancre 975/725

**Production documentaire :** no_production_image.

**À compléter :**

- Nom et classe non confirmés ; ne pas nommer Onager ou Daihotai par défaut.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hangar-set-0 | hangar | 522 / 0.22 | FIXTURES / renderer | non |

### Épave extraterrestre — silhouette

Identifiant : `rop:vaisseaux:prop-wreck`

Vaisseau en fer à cheval associé à son seuil. 1 placement(s) de base.

**Provenance :** repere_source_forme_et_implantation_adaptees. Références : [R2](https://www.avpgalaxy.net/website/interviews/christopher-golden/), [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

**Apparence :** Silhouette générale en fer à cheval ; échelle, accès et raccord intérieur à vérifier.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Piste du plateau

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Épave extraterrestre — étude extérieure

![Épave extraterrestre — étude extérieure](production/derelict-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-derelict-study-v1` ; 1379 × 1141 ; 2013646 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/), [R13](https://ukm.propstoreauction.com/lot-details/index/catalog/232/lot/56541/), [R14](https://www.sideshow.com/collectibles/alien-derelict-ship-hollywood-collectibles-group-906247)

- Le récit relie l’exploration des Jorden à l’épave extraterrestre. (S1).
- Les photographies de production d’Alien montrent un concept, une miniature et des détails de sa surface. (R13).
- Une réplique sous licence présente la forme organique du vaisseau et un socle rocheux. (R14).

**Interprétations :**

- La source primaire renvoie au film de 1979 ; les dommages précis du récit en 2179 restent à vérifier.
- Le socle de la réplique est une représentation, sans valeur de carte officielle.
- Échelle, accès, intérieur et collision du jeu restent à produire ou à contrôler séparément.

**Chronologie :** Étude de l’épave pour la campagne 2179 à partir de références de production d’Alien (1979) et d’une réplique sous licence.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Vue trois quarts relue avec son socle rocheux ; comparaison artistique 1:1 non certifiée.
- Le socle fait partie de cette étude de réplique ; il ne définit pas le relief du niveau.
- Fin bruit alpha résiduel hors silhouette signalé ; détourage destiné à l’illustration documentaire, non certifié pour un sprite.
- La silhouette principale reste entière au seuil alpha 16 ; seuls des pixels faibles (alpha 1 à 15) atteignent la périphérie.

**À compléter :**

- PNG runtime individuel absent.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| road-set-4 | road | 3138 / 0.22 | FIXTURES / renderer | non |

### Véhicule de descente de Brackett

Identifiant : `rop:vaisseaux:brackett-dropship`

Appareil piloté par Tressa à l’arrivée.

**Provenance :** sequence_source_forme_detaillee_a_documenter. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Cabine et extérieur à documenter ; classe UD-4 non supposée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Vaisseau/scène indépendant de la circulation coloniale.

**Localisation :** dropship_arrival ; Aire d’atterrissage

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Transports de surface et de récupération

**Emplacement sur la planche** · en bas à gauche.

![Transports de surface et de récupération](production/sheet-transports-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-transports-study-v1` ; 1254 × 1254 ; 2725125 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Tracteur de prospection 01 en haut à gauche.
- Heavy-crawler — récupération en haut à droite.
- Véhicule de descente de Brackett en bas à gauche.
- Vaisseau récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Extérieur, intérieur pertinent, accès et transitions à produire.
- Nom et modèle gardés non établis sans source.

**Contrôles attendus :**

- Pas de porte locale entre scène spatiale et Hadley’s Hope.
- Déplacement par séquence ou ellipse cohérente.

### Vaisseau récupérateur

Identifiant : `rop:vaisseaux:salvage-ship`

Cadre spatial de récupération, distinct de la colonie.

**Provenance :** sequence_source_forme_detaillee_a_documenter. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Baie, sas et pont de pilotage à documenter ; nom exact non établi ici.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Vaisseau/scène indépendant de la circulation coloniale.

**Localisation :** salvage_bay ; salvage_flight_deck

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Transports de surface et de récupération

**Emplacement sur la planche** · en bas à droite.

![Transports de surface et de récupération](production/sheet-transports-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-transports-study-v1` ; 1254 × 1254 ; 2725125 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Tracteur de prospection 01 en haut à gauche.
- Heavy-crawler — récupération en haut à droite.
- Véhicule de descente de Brackett en bas à gauche.
- Vaisseau récupérateur en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Extérieur, intérieur pertinent, accès et transitions à produire.
- Nom et modèle gardés non établis sans source.

**Contrôles attendus :**

- Pas de porte locale entre scène spatiale et Hadley’s Hope.
- Déplacement par séquence ou ellipse cohérente.

### Navette retrouvée de Ripley

Identifiant : `rop:vaisseaux:ripley-shuttle`

Navette et couchette de la scène de récupération.

**Provenance :** sequence_source_forme_detaillee_a_documenter. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Référence du modèle précis à relier à la scène avant reconstruction détaillée.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Vaisseau/scène indépendant de la circulation coloniale.

**Localisation :** salvage_shuttle

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — La navette retrouvée sous quatre angles

![La navette retrouvée sous quatre angles](production/sheet-canot-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-canot-study-v1` ; 1254 × 1254 ; 2632446 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- Les points de vue explorent la forme du canot. Les divergences entre les vues restent à résoudre avant toute modélisation.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Extérieur, intérieur pertinent, accès et transitions à produire.
- Nom et modèle gardés non établis sans source.

**Contrôles attendus :**

- Pas de porte locale entre scène spatiale et Hadley’s Hope.
- Déplacement par séquence ou ellipse cohérente.

## Terrains et matériaux

### Résine organique

Identifiant : `rop:terrains:prop-resin`

Habillage de ruche selon phase et surface. 10 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 2 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Soubassements envahis ; Galerie du refroidissement ; Conduits des prospecteurs

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"hive-cover1","room":"hive","footprint":{"w":160,"d":0.13}},{"id":"coolant-cover2","room":"coolant","footprint":{"w":190,"d":0.14}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Basalte, ornières et concrétions

**Emplacement sur la planche** · en bas à gauche.

![Basalte, ornières et concrétions](production/sheet-mineraux-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-mineraux-study-v1` ; 1254 × 1254 ; 3537290 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- GRAVIER MEUBLE en haut à gauche.
- ORNIÈRES en haut à droite.
- Résine organique en bas à gauche.
- Nervure biomécanique en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| hive-set-0 | hive | 450 / 0.22 | FIXTURES / renderer | non |
| hive-set-3 | hive | 1710 / 0.22 | FIXTURES / renderer | non |
| hive-cover1 | hive | 1140 / 0.56 | ACTORS / renderer | oui |
| hive-detail-0 | hive | 360 / 0.38 | ACTORS / floor | non |
| hive-detail-1 | hive | 930 / 0.38 | ACTORS / floor | non |
| coolant-set-1 | coolant | 906 / 0.22 | FIXTURES / renderer | non |
| coolant-cover2 | coolant | 1809 / 0.57 | ACTORS / renderer | oui |
| coolant-detail-0 | coolant | 324 / 0.38 | ACTORS / floor | non |
| coolant-detail-1 | coolant | 837 / 0.38 | ACTORS / floor | non |
| vent_survey-set-3 | vent_survey | 1876 / 0.22 | FIXTURES / renderer | non |

### Nervure biomécanique

Identifiant : `rop:terrains:prop-rib`

Structure de l’épave ou de la ruche. 38 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 5 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Seuil de l’épave ; Soubassements envahis ; Galerie du refroidissement ; Galerie biomécanique ; Chambre du pilote ; Cale aux œufs

**Dimensions et ancrage :** {"nativeEnvelope":null,"physicalFootprints":[{"id":"derelict-cover1","room":"derelict","footprint":{"w":160,"d":0.13}},{"id":"derelict_gallery-v09-6","room":"derelict_gallery","footprint":{"w":145,"d":0.11}},{"id":"derelict_gallery-v09-7","room":"derelict_gallery","footprint":{"w":145,"d":0.11}},{"id":"pilot_chamber-v09-8","room":"pilot_chamber","footprint":{"w":145,"d":0.11}},{"id":"pilot_chamber-v09-9","room":"pilot_chamber","footprint":{"w":145,"d":0.11}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Basalte, ornières et concrétions

**Emplacement sur la planche** · en bas à droite.

![Basalte, ornières et concrétions](production/sheet-mineraux-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-mineraux-study-v1` ; 1254 × 1254 ; 3537290 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- GRAVIER MEUBLE en haut à gauche.
- ORNIÈRES en haut à droite.
- Résine organique en bas à gauche.
- Nervure biomécanique en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- PNG runtime individuel absent.
- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| derelict-set-0 | derelict | 442 / 0.22 | FIXTURES / renderer | non |
| derelict-set-1 | derelict | 846 / 0.22 | FIXTURES / renderer | non |
| derelict-set-2 | derelict | 1250 / 0.22 | FIXTURES / renderer | non |
| derelict-set-3 | derelict | 1654 / 0.22 | FIXTURES / renderer | non |
| derelict-set-4 | derelict | 2058 / 0.22 | FIXTURES / renderer | non |
| derelict-cover1 | derelict | 950 / 0.56 | ACTORS / renderer | oui |
| derelict-detail-0 | derelict | 734 / 0.38 | ACTORS / floor | non |
| derelict-detail-1 | derelict | 775 / 0.38 | ACTORS / floor | non |
| derelict-detail-3 | derelict | 1725 / 0.38 | ACTORS / floor | non |
| derelict-detail-4 | derelict | 2200 / 0.38 | ACTORS / floor | non |
| hive-set-2 | hive | 1290 / 0.22 | FIXTURES / renderer | non |
| coolant-set-4 | coolant | 2238 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-0 | derelict_gallery | 380 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-1 | derelict_gallery | 690 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-2 | derelict_gallery | 1000 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-3 | derelict_gallery | 1310 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-4 | derelict_gallery | 1620 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-5 | derelict_gallery | 1930 / 0.22 | FIXTURES / renderer | non |
| derelict_gallery-v09-6 | derelict_gallery | 768 / 0.54 | ACTORS / renderer | oui |
| derelict_gallery-v09-7 | derelict_gallery | 1536 / 0.54 | ACTORS / renderer | oui |
| pilot_chamber-v09-0 | pilot_chamber | 380 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-1 | pilot_chamber | 690 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-2 | pilot_chamber | 1000 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-3 | pilot_chamber | 1310 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-4 | pilot_chamber | 1620 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-5 | pilot_chamber | 1930 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-6 | pilot_chamber | 2240 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-7 | pilot_chamber | 2550 / 0.22 | FIXTURES / renderer | non |
| pilot_chamber-v09-8 | pilot_chamber | 960 / 0.54 | ACTORS / renderer | oui |
| pilot_chamber-v09-9 | pilot_chamber | 1920 / 0.54 | ACTORS / renderer | oui |
| egg_vault-v09-0 | egg_vault | 380 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-1 | egg_vault | 690 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-2 | egg_vault | 1000 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-3 | egg_vault | 1310 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-4 | egg_vault | 1620 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-5 | egg_vault | 1930 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-6 | egg_vault | 2240 / 0.22 | FIXTURES / renderer | non |
| egg_vault-v09-7 | egg_vault | 2550 / 0.22 | FIXTURES / renderer | non |

### Bloc rocheux

Identifiant : `rop:terrains:prop-rock`

Relief extérieur parfois utilisé comme couverture. 12 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Bloc de basalte à strate claire. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor avec 7 exemplaire(s) physique(s) conservés sous rendu natif. 

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Seuil de l’épave ; Accès au processeur un ; Cale aux œufs

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-86,"right":89,"top":-73,"bottom":3,"width":175,"height":76,"centerX":1.5,"mountHeight":-3},"physicalFootprints":[{"id":"pad-cover2","room":"pad","footprint":{"w":190,"d":0.14}},{"id":"road-cover2","room":"road","footprint":{"w":190,"d":0.14}},{"id":"plateau-cover2","room":"plateau","footprint":{"w":190,"d":0.14}},{"id":"derelict-cover2","room":"derelict","footprint":{"w":190,"d":0.14}},{"id":"approach-cover2","room":"approach","footprint":{"w":190,"d":0.14}},{"id":"egg_vault-v09-8","room":"egg_vault","footprint":{"w":145,"d":0.11}},{"id":"egg_vault-v09-9","room":"egg_vault","footprint":{"w":145,"d":0.11}}],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-rock](../assets/prop-rock.png) — 1900 × 828, pose static, ancre 951.5/722

**Production documentaire :** no_production_image.

**À compléter :**

- Habillage des exemplaires physiques à concevoir sans réduire emprise ou interactions.
- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-cover2 | pad | 1943 / 0.57 | ACTORS / renderer | oui |
| road-set-1 | road | 1206 / 0.22 | FIXTURES / renderer | non |
| road-set-2 | road | 1850 / 0.22 | FIXTURES / renderer | non |
| road-cover2 | road | 2479 / 0.57 | ACTORS / renderer | oui |
| plateau-set-0 | plateau | 482 / 0.22 | FIXTURES / renderer | non |
| plateau-set-1 | plateau | 966 / 0.22 | FIXTURES / renderer | non |
| plateau-set-3 | plateau | 1934 / 0.22 | FIXTURES / renderer | non |
| plateau-cover2 | plateau | 1943 / 0.57 | ACTORS / renderer | oui |
| derelict-cover2 | derelict | 1675 / 0.57 | ACTORS / renderer | oui |
| approach-cover2 | approach | 2144 / 0.57 | ACTORS / renderer | oui |
| egg_vault-v09-8 | egg_vault | 912 / 0.54 | ACTORS / renderer | oui |
| egg_vault-v09-9 | egg_vault | 1824 / 0.54 | ACTORS / renderer | oui |

### Fragment rocheux

Identifiant : `rop:terrains:prop-rock-fragment`

Détail du sol dans la palette de la zone. 5 placement(s) de base.

**Provenance :** forme_et_implantation_originales_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Silhouette et palette de la famille locale ; détails non sourcés explicitement adaptés. Éclat de roche sombre à face de fracture claire. Détails et couleurs interprétés dans le gabarit décoratif du projet.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Décor sans collision pour ses instances de base. 

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Seuil de l’épave ; Accès au processeur un

**Dimensions et ancrage :** {"nativeEnvelope":{"left":-25,"right":35,"top":-32,"bottom":0,"width":60,"height":32,"centerX":5,"mountHeight":0},"physicalFootprints":[],"units":"coordonnees_logiques ; z = profondeur_normalisee"}

**État :** génération = png_present ; intégration = png_decoratif_selectif ; automatique = file_sha256_and_png_dimensions_verified ; visuel = not_certified.

**PNG runtime :** [prop-rock-fragment](../assets/prop-rock-fragment.png) — 1729 × 910, pose static, ancre 866.5/811

**Production documentaire :** no_production_image.

**À compléter :**

- Comparer échelle et montage en contexte ; référence filmique exacte non certifiée.

**Contrôles attendus :**

- Conserver chaque identifiant, coordonnée, couche et empreinte.
- Objets muraux ou suspendus reliés à leur support ; aucune obstruction illogique.
- Préserver légendes, témoins et retours d’interaction natifs.

**Placements exacts :**

| Identifiant | Salle | x / z | Couche / montage | Physique |
| --- | --- | --- | --- | --- |
| pad-detail-4 | pad | 2552 / 0.38 | ACTORS / floor | non |
| road-detail-4 | road | 3256 / 0.38 | ACTORS / floor | non |
| plateau-detail-4 | plateau | 2552 / 0.38 | ACTORS / floor | non |
| derelict-detail-2 | derelict | 1250 / 0.38 | ACTORS / floor | non |
| approach-detail-4 | approach | 2816 / 0.38 | ACTORS / floor | non |

### Matériaux des archives

Identifiant : `rop:terrains:material-archive`

Stockage, cloisons et circulation administrative.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : server_aisles, relay_backbone.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Salle des archives ; Relais de communications

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Revêtements des postes de travail

**Emplacement sur la planche** · en bas à gauche.

![Revêtements des postes de travail](production/sheet-postes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-postes-study-v1` ; 1254 × 1254 ; 3307699 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du contrôle en haut à gauche.
- Matériaux de la garnison en haut à droite.
- Matériaux des archives en bas à gauche.
- Matériaux de l’armurerie en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de la garnison

Identifiant : `rop:terrains:material-barracks`

Aménagement militaire local et dotation.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : locker_bays.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Poste de la garnison

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Revêtements des postes de travail

**Emplacement sur la planche** · en haut à droite.

![Revêtements des postes de travail](production/sheet-postes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-postes-study-v1` ; 1254 × 1254 ; 3307699 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du contrôle en haut à gauche.
- Matériaux de la garnison en haut à droite.
- Matériaux des archives en bas à gauche.
- Matériaux de l’armurerie en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de restauration

Identifiant : `rop:terrains:material-canteen`

Sols, surfaces lavables et service civil.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : kitchen_pass, pantry-service-loop.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Réfectoire ; Office de la cuisine

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Les sols du quotidien

**Emplacement sur la planche** · en bas à droite.

![Les sols du quotidien](production/sheet-habitats-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-habitats-study-v1` ; 1254 × 1254 ; 3470515 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux domestiques en haut à gauche.
- Matériaux résidentiels en haut à droite.
- Matériaux des loisirs en bas à gauche.
- Matériaux de restauration en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux du contrôle

Identifiant : `rop:terrains:material-command`

Pupitres et structures du poste colonial.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : observation_bay, survey_wall.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Contrôle colonial ; Bureau des prospecteurs

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Revêtements des postes de travail

**Emplacement sur la planche** · en haut à gauche.

![Revêtements des postes de travail](production/sheet-postes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-postes-study-v1` ; 1254 × 1254 ; 3307699 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du contrôle en haut à gauche.
- Matériaux de la garnison en haut à droite.
- Matériaux des archives en bas à gauche.
- Matériaux de l’armurerie en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des coursives centrales

Identifiant : `rop:terrains:material-concourse`

Assemblages répétables entre les secteurs.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : glazed_gallery.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Coursive centrale

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du couloir à la cabine

**Emplacement sur la planche** · en haut à gauche.

![Du couloir à la cabine](production/sheet-passages-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-passages-study-v1` ; 1254 × 1254 ; 3272097 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux des coursives centrales en haut à gauche.
- Matériaux des conduits en haut à droite.
- Matériaux des puits en bas à gauche.
- Matériaux de la navette en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux du sas

Identifiant : `rop:terrains:material-decontamination`

Joints, drainage et surfaces de décontamination.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : double_bulkhead.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Sas des arrivants

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Humidité et surfaces lavables

**Emplacement sur la planche** · en bas à droite.

![Humidité et surfaces lavables](production/sheet-soins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-soins-study-v1` ; 1254 × 1254 ; 3293870 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de la serre en haut à gauche.
- Matériaux médicaux en haut à droite.
- Matériaux de laboratoire en bas à gauche.
- Matériaux du sas en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de l’épave

Identifiant : `rop:terrains:material-derelict`

Parois et nervures biomécaniques monumentales.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : organic_vault.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Seuil de l’épave ; Galerie biomécanique ; Chambre du pilote ; Cale aux œufs

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Roches, tissus et résine

**Emplacement sur la planche** · en haut à gauche.

![Roches, tissus et résine](production/sheet-recoins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-recoins-study-v1` ; 1254 × 1254 ; 3672354 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de l’épave en haut à gauche.
- Matériaux des cachettes en haut à droite.
- Matériaux de ruche en bas à gauche.
- Matériaux des services en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux domestiques

Identifiant : `rop:terrains:material-domestic`

Logements, textiles et vie quotidienne.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : low_ceiling.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Logement des Jorden

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Les sols du quotidien

**Emplacement sur la planche** · en haut à gauche.

![Les sols du quotidien](production/sheet-habitats-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-habitats-study-v1` ; 1254 × 1254 ; 3470515 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux domestiques en haut à gauche.
- Matériaux résidentiels en haut à droite.
- Matériaux des loisirs en bas à gauche.
- Matériaux de restauration en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Terrain extérieur colonial

Identifiant : `rop:terrains:material-exterior`

Roche, poussière et structures exposées.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : approach_lights, rock_cutting, survey_ridge, processor_columns, aerial-service-loop.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Aire d’atterrissage ; Piste du plateau ; Plateau des relevés ; Accès au processeur un ; Terrasse des antennes

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Sol rocheux de LV-426 — étude de terrain

![Sol rocheux de LV-426 — étude de terrain](production/exterior-terrain-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-exterior-terrain-study-v1` ; 1254 × 1254 ; 3557016 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R14](https://www.sideshow.com/collectibles/alien-derelict-ship-hollywood-collectibles-group-906247)

- À l’arrivée de Brackett, l’extérieur est noir et gris, balayé par le vent et une poussière abrasive. (R1).
- Le socle de la réplique sous licence propose un environnement rocheux associé à LV-426. (R14).

**Interprétations :**

- Répartition des blocs, granularité, raccords et relief local conçus pour cette étude.
- Le raccord sans couture, les échelles d’utilisation et les couches de jeu ne sont pas validés ; aucune collision n’est dérivée de cette image.

**Chronologie :** Direction de terrain de la colonie en 2179 ; géométrie locale adaptée.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude de roche sombre et granulats relue.
- Répétition sans couture et échelle de texel non validées ; aucune couche runtime n’est remplacée.

#### Illustration de production — LV-426 / Acheron — vue de surface

![LV-426 / Acheron — vue de surface](production/lv426-surface-study-v1.png)

**Rôle :** contexte visuel associé. **Fichier :** `prod-lv426-surface-study-v1` ; 1774 × 887 ; 2614374 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/), [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R12](https://propstore.com/product/aliens-1986/hadleys-hope-model-miniature-building/)

- LV-426 / Acheron est le monde de Hadley’s Hope et du récit. (S1).
- L’arrivée montre un paysage noir et gris, des bâtiments cubiques, une serre hémisphérique et un processeur atmosphérique dans la tempête. (R1).
- Des maquettes de bâtiments ont servi aux vues extérieures de la colonie dans Aliens. (R12).

**Interprétations :**

- Cadrage de surface et implantation proposés ; aucune cartographie globale, géographie orbitale ou dimension planétaire certifiée.
- Les distances et le relief entre la colonie, les processeurs et l’épave ne sont pas établis par cette image.

**Chronologie :** Vue de contexte de la colonie en 2179 ; LV-426 est qualifiée de lune.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Panorama relu : colonie et relief rocheux sous un ciel sombre.
- Topographie, composition et distances interprétées ; aucune carte ou vue orbitale certifiée.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de l’armurerie

Identifiant : `rop:terrains:material-garrison`

Supports, cloisons sécurisées et sol dégagé.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : racks.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Armurerie de la garnison

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Revêtements des postes de travail

**Emplacement sur la planche** · en bas à droite.

![Revêtements des postes de travail](production/sheet-postes-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-postes-study-v1` ; 1254 × 1254 ; 3307699 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du contrôle en haut à gauche.
- Matériaux de la garnison en haut à droite.
- Matériaux des archives en bas à gauche.
- Matériaux de l’armurerie en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de la serre

Identifiant : `rop:terrains:material-greenhouse`

Vitrage, ossature, culture et drainage.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : glass_dome.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Serre vitrée

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Humidité et surfaces lavables

**Emplacement sur la planche** · en haut à gauche.

![Humidité et surfaces lavables](production/sheet-soins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-soins-study-v1` ; 1254 × 1254 ; 3293870 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de la serre en haut à gauche.
- Matériaux médicaux en haut à droite.
- Matériaux de laboratoire en bas à gauche.
- Matériaux du sas en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux du hangar

Identifiant : `rop:terrains:material-hangar`

Manutention, sol porteur et ouvertures.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : overhead_crane, shuttle_bay, workshop-service-loop.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Garage des prospecteurs ; Hangar scientifique ; Atelier de manutention

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du hangar aux quais de fret

**Emplacement sur la planche** · en haut à gauche.

![Du hangar aux quais de fret](production/sheet-ateliers-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-ateliers-study-v1` ; 1254 × 1254 ; 3439148 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du hangar en haut à gauche.
- Matériaux des processeurs en haut à droite.
- Matériaux de maintenance en bas à gauche.
- Matériaux du fret en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de ruche

Identifiant : `rop:terrains:material-hive`

Résine superposée au bâti industriel.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : resin_on_steel, buried_exchangers.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Soubassements envahis ; Galerie du refroidissement

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Roches, tissus et résine

**Emplacement sur la planche** · en bas à gauche.

![Roches, tissus et résine](production/sheet-recoins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-recoins-study-v1` ; 1254 × 1254 ; 3672354 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de l’épave en haut à gauche.
- Matériaux des cachettes en haut à droite.
- Matériaux de ruche en bas à gauche.
- Matériaux des services en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des processeurs

Identifiant : `rop:terrains:material-industrial`

Métal, machines, tuyaux et passerelles.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : busbar_banks, collector_wall, heat_exchangers.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Distribution électrique ; Station de pompage ; Processeur six

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du hangar aux quais de fret

**Emplacement sur la planche** · en haut à droite.

![Du hangar aux quais de fret](production/sheet-ateliers-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-ateliers-study-v1` ; 1254 × 1254 ; 3439148 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du hangar en haut à gauche.
- Matériaux des processeurs en haut à droite.
- Matériaux de maintenance en bas à gauche.
- Matériaux du fret en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de laboratoire

Identifiant : `rop:terrains:material-laboratory`

Surfaces techniques, vitrages et mobilier.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : containment_bays.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Laboratoire de la Compagnie

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Humidité et surfaces lavables

**Emplacement sur la planche** · en bas à gauche.

![Humidité et surfaces lavables](production/sheet-soins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-soins-study-v1` ; 1254 × 1254 ; 3293870 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de la serre en haut à gauche.
- Matériaux médicaux en haut à droite.
- Matériaux de laboratoire en bas à gauche.
- Matériaux du sas en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des loisirs

Identifiant : `rop:terrains:material-leisure`

Mobilier civil et détente.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : recessed_arcades.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Centre de loisirs

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Les sols du quotidien

**Emplacement sur la planche** · en bas à gauche.

![Les sols du quotidien](production/sheet-habitats-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-habitats-study-v1` ; 1254 × 1254 ; 3470515 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux domestiques en haut à gauche.
- Matériaux résidentiels en haut à droite.
- Matériaux des loisirs en bas à gauche.
- Matériaux de restauration en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de maintenance

Identifiant : `rop:terrains:material-maintenance`

Trappes, outillage et réseaux.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : pipe_trench, drain-service-loop.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Galerie technique ; Dérivation des eaux grises

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du hangar aux quais de fret

**Emplacement sur la planche** · en bas à gauche.

![Du hangar aux quais de fret](production/sheet-ateliers-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-ateliers-study-v1` ; 1254 × 1254 ; 3439148 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du hangar en haut à gauche.
- Matériaux des processeurs en haut à droite.
- Matériaux de maintenance en bas à gauche.
- Matériaux du fret en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux médicaux

Identifiant : `rop:terrains:material-medical`

Surfaces nettoyables et circulation de soins.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : observation_partitions, sealed_observation, cold_storage, biomed-service-loop.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Infirmerie ; Chambre d’isolement ; Réserve médicale ; Atelier biomédical

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Humidité et surfaces lavables

**Emplacement sur la planche** · en haut à droite.

![Humidité et surfaces lavables](production/sheet-soins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-soins-study-v1` ; 1254 × 1254 ; 3293870 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de la serre en haut à gauche.
- Matériaux médicaux en haut à droite.
- Matériaux de laboratoire en bas à gauche.
- Matériaux du sas en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des cachettes

Identifiant : `rop:terrains:material-refuge`

Volumes abrités, câbles et accès enfant.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : service_recess, nest-service-loop.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Cache des conduits ; Renfoncement des câbles

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Roches, tissus et résine

**Emplacement sur la planche** · en haut à droite.

![Roches, tissus et résine](production/sheet-recoins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-recoins-study-v1` ; 1254 × 1254 ; 3672354 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de l’épave en haut à gauche.
- Matériaux des cachettes en haut à droite.
- Matériaux de ruche en bas à gauche.
- Matériaux des services en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux résidentiels

Identifiant : `rop:terrains:material-residential`

Coursives, plaques et façades de logements.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : numbered_alcoves.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Coursive résidentielle

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Les sols du quotidien

**Emplacement sur la planche** · en haut à droite.

![Les sols du quotidien](production/sheet-habitats-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-habitats-study-v1` ; 1254 × 1254 ; 3470515 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux domestiques en haut à gauche.
- Matériaux résidentiels en haut à droite.
- Matériaux des loisirs en bas à gauche.
- Matériaux de restauration en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des puits

Identifiant : `rop:terrains:material-shaft`

Guides, parois, plateformes et niveaux.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : counterweights.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Monte-charge du processeur

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du couloir à la cabine

**Emplacement sur la planche** · en bas à gauche.

![Du couloir à la cabine](production/sheet-passages-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-passages-study-v1` ; 1254 × 1254 ; 3272097 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux des coursives centrales en haut à gauche.
- Matériaux des conduits en haut à droite.
- Matériaux des puits en bas à gauche.
- Matériaux de la navette en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux de la navette

Identifiant : `rop:terrains:material-shuttle`

Cabine, sièges et seuils du vaisseau.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : pressure_shell.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Navette de la Compagnie

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du couloir à la cabine

**Emplacement sur la planche** · en bas à droite.

![Du couloir à la cabine](production/sheet-passages-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-passages-study-v1` ; 1254 × 1254 ; 3272097 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux des coursives centrales en haut à gauche.
- Matériaux des conduits en haut à droite.
- Matériaux des puits en bas à gauche.
- Matériaux de la navette en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des services

Identifiant : `rop:terrains:material-utility`

Buanderie, réserves et conduites.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : laundry_racks.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Buanderie

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Roches, tissus et résine

**Emplacement sur la planche** · en bas à droite.

![Roches, tissus et résine](production/sheet-recoins-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-recoins-study-v1` ; 1254 × 1254 ; 3672354 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux de l’épave en haut à gauche.
- Matériaux des cachettes en haut à droite.
- Matériaux de ruche en bas à gauche.
- Matériaux des services en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux des conduits

Identifiant : `rop:terrains:material-vent`

Sections étroites, raccords et grilles.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : habitat_branch, observation_grille, survey_branch.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du couloir à la cabine

**Emplacement sur la planche** · en haut à droite.

![Du couloir à la cabine](production/sheet-passages-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-passages-study-v1` ; 1254 × 1254 ; 3272097 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux des coursives centrales en haut à gauche.
- Matériaux des conduits en haut à droite.
- Matériaux des puits en bas à gauche.
- Matériaux de la navette en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### Matériaux du fret

Identifiant : `rop:terrains:material-warehouse`

Stockage, marquages et manutention.

**Provenance :** direction_artistique_et_materiaux_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Sols, murs et plafond propres à la famille. Variantes : loading_racks.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Aucune nouvelle collision ou vitesse sans règle explicitement liée à une surface.

**Localisation :** Magasin de fret

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Du hangar aux quais de fret

**Emplacement sur la planche** · en bas à droite.

![Du hangar aux quais de fret](production/sheet-ateliers-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-ateliers-study-v1` ; 1254 × 1254 ; 3439148 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- Matériaux du hangar en haut à gauche.
- Matériaux des processeurs en haut à droite.
- Matériaux de maintenance en bas à gauche.
- Matériaux du fret en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Textures sans couture et couches de profondeur finales absentes du registre.
- Raccords seuil/sol/mur, variantes dégradées et éclairage à produire.

**Contrôles attendus :**

- Échelle de détail cohérente entre salles adjacentes.
- Aucune ouverture traversable suggérée sans passage réel.
- Les couches proches ne masquent pas acteurs et arrivées.

### GRAVIER MEUBLE

Identifiant : `rop:terrains:road-gravel`

Surface routière du système de mobilité.

**Provenance :** regle_de_terrain_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Granulats meubles et raccord diffus au sol rocheux.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Vitesse plafonnée à 260 unités logiques/s.

**Localisation :** Piste du plateau

**Dimensions et ancrage :** {"widthModelUnits":350,"navigableZ":[0.25,0.9]}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Basalte, ornières et concrétions

**Emplacement sur la planche** · en haut à gauche.

![Basalte, ornières et concrétions](production/sheet-mineraux-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-mineraux-study-v1` ; 1254 × 1254 ; 3537290 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- GRAVIER MEUBLE en haut à gauche.
- ORNIÈRES en haut à droite.
- Résine organique en bas à gauche.
- Nervure biomécanique en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Texture individuelle et transitions latérales à produire.

**Contrôles attendus :**

- Zone visuelle identique à la zone de ralentissement.
- Ne pas déduire la collision des pixels.

### ORNIÈRES

Identifiant : `rop:terrains:plateau-ruts`

Surface routière du système de mobilité.

**Provenance :** regle_de_terrain_originale_du_projet. Références : Données du projet ; référence externe précise non établie.

**Apparence :** Ornières alignées sur le passage, relief adapté au véhicule.

**Chronologie :** Campagne coloniale 2179 ; dialogues et parcours adaptés.

**Jeu :** Vitesse plafonnée à 225 unités logiques/s.

**Localisation :** Plateau des relevés

**Dimensions et ancrage :** {"widthModelUnits":290,"navigableZ":[0.25,0.9]}

**État :** génération = no_png ; intégration = native_procedural ; automatique = data_inventory_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Basalte, ornières et concrétions

**Emplacement sur la planche** · en haut à droite.

![Basalte, ornières et concrétions](production/sheet-mineraux-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-sheet-mineraux-study-v1` ; 1254 × 1254 ; 3537290 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/)

- La présentation de Titan Books donne le cadre du récit. Les détails visuels suivent les fiches du projet. (S1).

**Interprétations :**

- GRAVIER MEUBLE en haut à gauche.
- ORNIÈRES en haut à droite.
- Résine organique en bas à gauche.
- Nervure biomécanique en bas à droite.
- Chaque case illustre une fiche distincte. Les vues sont à des échelles différentes.

**Chronologie :** Étude pour la campagne de 2179. Les vignettes ne forment pas une séquence chronologique.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Texture individuelle et transitions latérales à produire.

**Contrôles attendus :**

- Zone visuelle identique à la zone de ralentissement.
- Ne pas déduire la collision des pixels.

## Planètes et satellites

### LV-426 / Acheron — lune de Hadley’s Hope

Identifiant : `rop:planetes:lv426`

Lune du récit, territoire de la colonie et de l’épave.

**Provenance :** cadre_du_roman_confirme_par_editeur. Références : [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/), [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** Roche, poussière et météo sévère à l’échelle des scènes. Relief global, taille et carte planétaire non mesurés dans ces sources.

**Chronologie :** Prologue 2173 et campagne 2179 à distinguer.

**Jeu :** Monde de référence ; aucun vol spatial libre ou globe détaillé intégré.

**Localisation :** Aire d’atterrissage ; Sas des arrivants ; Coursive centrale ; Contrôle colonial ; Poste de la garnison ; Coursive résidentielle ; Logement des Jorden ; Réfectoire ; Centre de loisirs ; Infirmerie ; Chambre d’isolement ; Laboratoire de la Compagnie ; Salle des archives ; Garage des prospecteurs ; Bureau des prospecteurs ; Magasin de fret ; Distribution électrique ; Station de pompage ; Galerie technique ; Piste du plateau ; Plateau des relevés ; Seuil de l’épave ; Processeur six ; Accès au processeur un ; Monte-charge du processeur ; Soubassements envahis ; Galerie du refroidissement ; Conduits de l’habitat ; Conduits de l’infirmerie ; Conduits des prospecteurs ; Cache des conduits ; Hangar scientifique ; Navette de la Compagnie ; Buanderie ; Relais de communications ; Réserve médicale ; Office de la cuisine ; Atelier biomédical ; Terrasse des antennes ; Atelier de manutention ; Dérivation des eaux grises ; Renfoncement des câbles ; Serre vitrée ; Armurerie de la garnison ; Galerie biomécanique ; Chambre du pilote ; Cale aux œufs

**Dimensions et ancrage :** {"officialDiameterKm":null,"worldMap":"non_etablie"}

**État :** génération = no_png ; intégration = cadre_narratif_sans_asset_orbital ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — LV-426 / Acheron — vue de surface

![LV-426 / Acheron — vue de surface](production/lv426-surface-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-lv426-surface-study-v1` ; 1774 × 887 ; 2614374 octets.

**Sources :** [S1](https://titanbooks.com/6486-alien-river-of-pain-book-3/), [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/), [R12](https://propstore.com/product/aliens-1986/hadleys-hope-model-miniature-building/)

- LV-426 / Acheron est le monde de Hadley’s Hope et du récit. (S1).
- L’arrivée montre un paysage noir et gris, des bâtiments cubiques, une serre hémisphérique et un processeur atmosphérique dans la tempête. (R1).
- Des maquettes de bâtiments ont servi aux vues extérieures de la colonie dans Aliens. (R12).

**Interprétations :**

- Cadrage de surface et implantation proposés ; aucune cartographie globale, géographie orbitale ou dimension planétaire certifiée.
- Les distances et le relief entre la colonie, les processeurs et l’épave ne sont pas établis par cette image.

**Chronologie :** Vue de contexte de la colonie en 2179 ; LV-426 est qualifiée de lune.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Panorama relu : colonie et relief rocheux sous un ciel sombre.
- Topographie, composition et distances interprétées ; aucune carte ou vue orbitale certifiée.

**À compléter :**

- Vue orbitale, globe et grand terrain à référencer puis produire.
- Itinéraires colonie/prospection/processeurs/épave à recouper.

**Contrôles attendus :**

- Ne pas importer LV-178, Planet 4 ou Origae-6.
- Qualifier LV-426 de lune ; coordonnées du jeu non officielles.

### Terre — cadre orbital de Gateway

Identifiant : `rop:planetes:earth`

La Terre est visible depuis Gateway dans l’extrait ; fiche de cadre orbital distincte du terrain de LV-426.

**Provenance :** cadre_orbital_atteste_extrait_roman. Références : [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

**Apparence :** La station cadre une vue peinte de la Terre. Les masses nuageuses et le point de vue restent interprétés.

**Chronologie :** Séquence de Gateway en 2179 ; ne pas la fusionner avec le prologue colonial de 2173.

**Jeu :** Cadre documentaire ; pas de surface terrestre jouable créée.

**Localisation :** orbital_medical

**Dimensions et ancrage :** Mesures précises non documentées.

**État :** génération = no_png ; intégration = absent ; automatique = source_reference_only ; visuel = not_certified.

**PNG runtime :** Aucun sprite individuel référencé.

**Production documentaire :** illustration_present.

#### Illustration de production — Terre — cadre orbital de Gateway — étude d’ambiance

![Terre — cadre orbital de Gateway — étude d’ambiance](production/earth-study-v1.png)

**Rôle :** sujet principal de la fiche. **Fichier :** `prod-earth-study-v1` ; 1672 × 941 ; 2877885 octets.

**Sources :** [R1](https://dailydead.com/read-exclusive-excerpt-alien-river-pain/)

- L’extrait situe la séquence dans le récit. La composition et les proportions sont libres. (R1).

**Interprétations :**

- Depuis une ouverture de la station, la mer et les terres ocre se distinguent sous les nuages. Un trait bleu souligne l’atmosphère.

**Chronologie :** Séquence de Gateway en 2179 ; ne pas la fusionner avec le prologue colonial de 2173.

**Échelle :** Aucune échelle physique, ancre ou ligne de sol certifiée.

**Validation :** fichier = file_sha256_and_png_dimensions_verified ; revue visuelle = reviewed_with_limitations ; fidélité 1:1 = not_certified.

- Étude documentaire. Les proportions et les couleurs sont proposées pour le projet. La scène et ses interactions restent à traiter séparément.

**À compléter :**

- Valider le cadrage depuis Gateway et produire la transition spatiale en jeu.

**Contrôles attendus :**

- La Terre n’ajoute aucune porte sur la carte coloniale de LV-426.
- Ne pas inventer une nouvelle planète ou un itinéraire terrestre.

## Sources

### S1 — Titan Books — Alien: River of Pain

https://titanbooks.com/6486-alien-river-of-pain-book-3/

Type : editeur. Usage : Auteur, prémisse, colonie, famille Jorden, garnison, épave

### S2 — Audible France — ALIEN Audible Original

https://www.audible.fr/series/ALIEN-Audible-Original-Livres-Audio/B07MXJYR1P

Type : editeur_audio. Usage : Titre français Le Fleuve des souffrances ; distinguer adaptation sonore et roman

### S3 — Christopher Golden — entretien AvPGalaxy

https://www.avpgalaxy.net/website/interviews/christopher-golden/

Type : entretien_auteur. Usage : Intention de prélude à Aliens et liens avec les récits préexistants

### S4 — AvP Central — Demian Brackett

https://www.avpcentral.com/demian-brackett

Type : source_secondaire. Usage : Brackett, Paris, Mori, Luisa ; issue distincte du sort de Newt, navette distincte de l’Onager ; à recouper sur le roman intégral

### S5 — AvP Central — Hadley’s Hope colonists

https://www.avpcentral.com/hadleys-hope-colonists

Type : source_secondaire. Usage : Identification des personnages secondaires ; ne pas fusionner médecins et Draper de continuités différentes

### R1 — Titan Books / Daily Dead — extrait autorisé, chapitres Rebecca et Arrivals

https://dailydead.com/read-exclusive-excerpt-alien-river-pain/

Type : texte_primaire_extrait_autorise. Usage : Anne, Komiskey, matériel médical ; secteurs hors-colonie identifiés, pas roman intégral.

### R2 — Christopher Golden — entretien auteur, 30 octobre 2014

https://www.avpgalaxy.net/website/interviews/christopher-golden/

Type : entretien_primaire. Usage : Intérieur de l’épave, groupes du récit ; pas de plan coté.

### R3 — NECA — Rescuing Newt, figurines sous licence

https://necaonline.com/2016/08/aliens-30th-anniversary-rescuing-newt-deluxe-action-figure-2-pack/

Type : reference_visuelle_sous_licence. Usage : Silhouette filmique de Newt ; objets de scènes ultérieures exclus.

### R4 — Propstore — accessoire M240 employé dans Aliens

https://propstore.com/product/aliens-1986/19-ellen-ripleys-sigourney-weaver-practical-special-effects-m240-flamethrower/

Type : accessoire_de_production. Usage : Silhouette et nom M240 ; pas une preuve de dotation de Hadley’s Hope dans le roman.

### R5 — Titan Books / Dread Central — extrait autorisé, chapitre 7, pages 64–75

https://www.dreadcentral.com/wp-content/uploads/2014/11/RiverOfPainExcerpt.pdf

Type : texte_primaire_extrait_autorise. Usage : Garnison, personnages secondaires, administration, recherche et récupération. Ni plan coté ni référence visuelle complète.

### R6 — Propstore — concept Ron Cobb du tracteur Daihotai

https://propstore.com/product/aliens-1986/hand-illustrated-ron-cobb-daihotai-tractor-concept-sketch/

Type : dessin_de_conception_de_production. Usage : Forme d’un véhicule terrestre conçu pour Aliens. Distinguer concept, modèle final et attribution dans River of Pain.

### R7 — Titan Books — Alien: The Blueprints

https://titanbooks.com/9152-alien-the-blueprints/

Type : editeur_ouvrage_sous_licence. Usage : Existence d’un ouvrage de plans. Ne fournit pas les plans non consultés ni des dimensions à inventer.

### R8 — Propstore — M41A Pulse Rifle, Aliens (1986)

https://propstore.com/product/aliens-1986/m41a-pulse-rifle/

Type : accessoire_de_production. Usage : Forme de l’accessoire du film ; ne prouve pas sa dotation individuelle dans le roman.

### R9 — Propstore — fusil de Hicks, Aliens (1986)

https://propstoreauction.com/lot-details/index/catalog/318/lot/94872/Lot-19-ALIENS-1986-Corporal-Dwayne-Hicks-Michael-Biehn-Hero-Shotgun

Type : accessoire_de_production. Usage : Référence du shotgun de Hicks ; sa présence dans River of Pain reste à établir.

### R10 — Propstore — concept Ron Cobb du Medlab

https://propstore.com/product/aliens-1986/hand-drawn-ron-cobb-medlab-concept-sketch/

Type : dessin_de_conception_de_production. Usage : Distinguer concept du laboratoire, décor final et aménagement original du jeu.

### R11 — Propstore — concept Ron Cobb, Atmospheric Processor Control and Operations

https://propstore.com/product/aliens-1986/hand-drawn-ron-cobb-a-pcontrol-and-operations-concept-sketch/

Type : dessin_de_conception_de_production. Usage : Direction architecturale des espaces de contrôle, sans graphe complet du DLC.

### R12 — Propstore — maquette de bâtiment Hadley’s Hope

https://propstore.com/product/aliens-1986/hadleys-hope-model-miniature-building/

Type : maquette_de_production. Usage : Volumes et matériaux extérieurs de la colonie ; les dimensions logiques du jeu ne deviennent pas officielles.

### R13 — Propstore — photographies de production de l’épave, Alien (1979)

https://ukm.propstoreauction.com/lot-details/index/catalog/232/lot/56541/

Type : photographies_de_production. Usage : Onze photographies du concept, de la miniature et de sa surface. Référence de production de 1979 ; les dommages et le cadrage du récit en 2179 restent à vérifier.

### R14 — Sideshow / Hollywood Collectibles — réplique sous licence du Derelict

https://www.sideshow.com/collectibles/alien-derelict-ship-hollywood-collectibles-group-906247

Type : replique_sous_licence. Usage : Galerie d’une réplique issue du modèle exposé en 2012. Silhouette et revêtement organique ; le socle propose un terrain rocheux. Ni miniature filmée ni carte officielle de LV-426.

### R15 — Propstore — M240 léger de production, Aliens (1986)

https://propstore.com/product/aliens-1986/lot-12-lightweight-colonial-marine-flamethrower/

Type : accessoire_de_production. Usage : Référence de forme et de finition d’un accessoire léger, dont l’état comprend une restauration. Ne prouve ni la dotation d’un personnage du roman ni l’existence d’un nouveau PNG.

### R17 — Propstore — tête originale de Xenomorph Warrior, Aliens (1986)

https://propstore.com/product/aliens-1986/lot-7-xenomorph-warrior-head/

Type : accessoire_de_production. Usage : Référence de tête nervurée de la production de 1986 ; les proportions du corps et les poses nécessitent des références complémentaires.

### R18 — Propstore — costume de cascade Alien Warrior, Aliens (1986)

https://propstoreauction.com/lot-details/index/catalog/10/lot/1259/ALIENS-1986-Alien-Warrior-Suit

Type : costume_de_production. Usage : Référence de construction et de silhouette du corps ; l’état conservé de l’objet ne certifie pas toutes les parties ni une pose animée.

### R20 — Stan Winston School — fabrication du Xenomorph Drone d’Aliens

https://www.stanwinstonschool.com/blog/aliens-movie-the-making-of-a-xenomorph-drone

Type : documentation_primaire_atelier_effets_speciaux. Usage : Photographies et fabrication des créatures de 1986. Employer les images de la version correspondante ; aucune animation de jeu n’est fournie par cette référence.

### R21 — Sideshow / Hot Toys — Ellen Ripley et Jonesy, produit sous licence

https://www.sideshow.com/collectibles/alien-ellen-ripley-hot-toys-902230

Type : replique_sous_licence. Usage : Galerie du produit inspiré d’Alien (1979), avec Jonesy. Complément de silhouette ; ne pas présenter cette figurine comme une photographie du chat filmé.

### R22 — Reactor — photographie de Ripley et Jonesy créditée 20th Century Studios

https://reactormag.com/jonesy-versus-the-big-bad-cat-power-in-the-alien-franchise/

Type : photographie_studio_republiee. Usage : Employer uniquement la photographie créditée au studio pour la tête et le torse du chat roux tigré tenu par Ripley. L’article ne sert pas d’autorité pour les interprétations de comportement ; la pose à quatre pattes reste reconstruite.

### R24 — Propstore — miniature de la tour Uplink, Aliens (1986)

https://propstore.com/product/aliens-1986/lot-13-uplink-tower-model-miniature/

Type : maquette_de_production. Usage : Miniature utilisée pour les vues lointaines de Hadley’s Hope. Structure industrielle et bras à grilles ; la terrasse des antennes et sa circulation appartiennent au plan adapté du jeu.

## Reconstruction

```sh
node scripts/build-river-of-pain-bible.mjs
```

Le générateur contrôle les identifiants, références et couvertures. En mode local il relit également les PNG et vérifie leurs empreintes. Une recette en jeu reste distincte.
