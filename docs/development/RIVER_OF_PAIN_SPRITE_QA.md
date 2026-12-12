# Fleuve de la Douleur — qualification du rendu PNG

## PASS11 — décors en jeu du 12 décembre 2026

Les huit nouveaux originaux totalisent **22 412 004 octets**. Les seize copies destinées au jeu pèsent 44 979 516 octets. Chacune a la même empreinte que l’étude dans le registre documentaire. Les 116 sprites et les 16 études antérieures gardent leurs métadonnées. Le manifeste d’admission limite la diffusion à 16 chemins sous `visual-v1/planes/`. L’index documentaire et les sources de génération restent hors du build.

La commande `node --test scripts/verify-river-of-pain-{integration,sprites,launcher}.mjs` a réussi 63 tests. Les contrôles incluent le nom des salles, les chemins, les dimensions, les empreintes, les chargements incomplets, la purge du cache et l’absence de mutation de la simulation.

Dans Chromium 154.0.8037.57, les 16 départs de contrôle ont été préparés avec la validation et la sauvegarde du jeu puis chargés par le bouton d’importation. L’observation de `drawImage` sur la scène a confirmé le bon fond dans chaque lieu et la couverture de toute la largeur du canevas. Les 16 requêtes ont abouti sans erreur JavaScript. Le filtre de la bible fournit les 16 liens attendus aux largeurs 1 280, 390 et 320 pixels. La recherche de `rop:lieux:ops` retrouve son illustration dans ces trois formats.

| Lieu | Fenêtre | Empreinte SHA-256 de la capture |
| --- | --- | --- |
| pad | 1280 × 800 | `fe213dc15e85da97444f4491cce94fdbc55e7c6930b1a9b668255d5caddbd10c` |
| airlock | 390 × 844 | `a10c4e58c9be379fe2ee5b008c074230bcf2510cba09fc3aedc359562e0df11c` |
| concourse | 1280 × 800 | `852444917ee6f11ae3cedfe780324c39319e10eece11f771db27fc945766a4d1` |
| mess | 390 × 844 | `aebf34ccee1fe7cd8e1238a9af96531f202e07e0b14b5111d119978434e30642` |
| records | 1280 × 800 | `c6cd799e2e423a5202bda6aca0858e84dac02a7ac44c6dcfb8f9a83f66ddd09f` |
| pump | 390 × 844 | `e5d6c4380ab8ba485074d65ac5f24bd6b611d6d9d124748d64d52089eb40dbc5` |
| wash | 1280 × 800 | `1f04e6b23b5cc1f3d2b05d536cbab81a53816cf19bef501f7506af2c72d48758` |
| garage | 390 × 844 | `492e1b4e194adf771e2b5755d3f907081bd79126cd22591defb7e39ff90f39cc` |
| ops | 1280 × 800 | `b1b30f229a0966003a445aa460161d6d8c078cdb90961061e5c2a9ee1468597b` |
| hab | 390 × 844 | `936328213d6db9353d7b6f5466091967074f1b03262fc2b656870f510f3704f3` |
| recreation | 1280 × 800 | `47f7958457edc370104142ee7ead952031773fad75e769e825b4c1c5f6fd1224` |
| isolation | 390 × 844 | `30bb98e889b015b1003b131137287e8a0b8d82211853e3715567719e8f0206f5` |
| science | 1280 × 800 | `06a07944d4fa80d2412677c022bc409b8417d7c0832e73723e8c5489fefc6855` |
| survey | 390 × 844 | `f815fd4b31c14e18fe1d69f6e06ae9551b436fe1ebb918c0ab31df9f70d15980` |
| stores | 1280 × 800 | `4b2637c03ef6ebe97bc02c841ee8d263bf0c684bb9d2a6f1cabca55a197984f2` |
| service | 390 × 844 | `d7a6109c3db72c32b978341eeb1ac14153702155521d8943e66e1bbe016894c6` |

Les captures sont conservées dans le dossier de vérification local. Les portraits d’écran étroits cadrent une fraction du panorama et les seuils peuvent en masquer une partie. Les seize départs indépendants ne valident pas une campagne continue. Les couleurs et les proportions restent des choix artistiques.

## Lot 4 — huit illustrations dans la bible, 26 novembre 2026

### Livraison et périmètre

Huit images de production complètent les fiches de Jonesy, du Medlab, du
Daihotai, de l’épave, du sol rocheux, de la surface de LV-426, de la serre
et de la tour Uplink. Elles totalisent **19 582 657 octets**. Le registre
[`PRODUCTION_ASSETS.json`](../../dlc/fleuve-de-la-douleur/visual-v1/bible/PRODUCTION_ASSETS.json)
conserve leurs prompts exacts, leurs sources, les détails interprétés,
leurs dimensions, poids, SHA-256 et historique de génération applicable.

Ces images ont l’usage `bible_only`. Le manifeste des **78 PNG runtime**,
les raccordements du rendu, le chargeur et le gameplay sont identiques au
commit de départ `6fa117ae714a25ab070789bcabf9a7c9075a31bc`.
La nouvelle fiche Uplink est documentaire ; son lien de contexte vers
`rop:lieux:aerial` ne crée pas une tour ou un accès dans le niveau.

### Inspection des images

- **8/8 PNG décodables**, tailles et SHA-256 recalculés ; les empreintes Git
  correspondent aux blobs préparés pour la publication.
- Cinq images opaques : Jonesy, Medlab, terrain, panorama et serre.
  Trois images possèdent un canal alpha : Daihotai, épave et Uplink.
- Aucun des trois sujets détourés ne touche un bord à alpha ≥16. Des
  pixels périphériques d’alpha 1–15 subsistent ; aucune qualité de
  détourage runtime ni animation n’est certifiée.
- Les huit images complètes ont été relues visuellement. Les deux essais
  précédents de Jonesy, affectés par une frange colorée, restent hors
  des assets admis ; seule la version finale sur fond gris opaque est livrée.
- Les PNG sont conservés sans découpe, recoloration ou réencodage par script.

| Image | Dimensions en pixels | Poids en octets |
| --- | ---: | ---: |
| Jonesy | 1 585 × 992 | 2 125 979 |
| Medlab | 1 672 × 941 | 2 857 582 |
| Daihotai | 1 774 × 887 | 2 094 219 |
| Épave extraterrestre | 1 379 × 1 141 | 2 013 646 |
| Sol rocheux | 1 254 × 1 254 | 3 557 016 |
| Tour Uplink | 1 254 × 1 254 | 1 511 242 |
| Surface de LV-426 | 1 774 × 887 | 2 614 374 |
| Serre | 1 774 × 887 | 2 808 599 |

### Couverture et consultation

La bible reconstruite comprend **279 fiches** : 83 reliées à au moins un
PNG runtime, huit autres dont le sujet est illustré en production et une
avec seulement une image de contexte. Il reste **188 fiches sans image du
sujet**, dont **187 sans aucune image**. Les compteurs et filtres distinguent
ces cas ; une image de contexte n’efface pas le manque du sujet principal.
Les statuts d’intégration des 278 fiches antérieures sont conservés.

La recette locale de la bible a passé **29/29 contrôles** sous
**Chromium 143.0.7499.4 / Playwright 1.62.0** : recherche, catégories,
pagination, six filtres d’images, affichage des tentatives sans résultat,
décodage et dimensions des huit images, métadonnées sur mobile, ainsi que
quatre vérifications distinguant le contexte de la fiche `aerial` de son
sujet. Aucune erreur JavaScript ni débordement horizontal mobile constaté.
Les captures desktop 1 280 × 900, Medlab et Jonesy mobile à 390 pixels de
large ont été relues. Cette recette porte sur la bible ; elle ne constitue
pas une nouvelle recette de gameplay.

Le générateur vérifie l’identité des fiches et des sources, les rôles
`subject`/`context`, l’usage documentaire, les chemins confinés au dossier
de production, l’absence de lien symbolique, ainsi que les tailles,
dimensions et empreintes des fichiers. Les huit PNG et le registre sont
admis individuellement comme sources et exclus de la distribution publique.
La revue indépendante confirme **2/2 tests d’admission réussis**, le rejet
des chemins arbitraires et la conservation des **85 fichiers publics** et
des **222 sources historiques** par rapport au commit de départ.
Le résultat du workflow complet du DLC est attaché au commit de la
[PR 66](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/66).

### Sources, limites et tentatives sans résultat

Le Medlab et le Daihotai dérivent de concepts de Ron Cobb. L’épave utilise
une réplique sous licence, distinguée des photographies de production de
1979. Jonesy reprend une photographie de studio republiée, avec une pose
entière reconstruite. La miniature Uplink est documentée comme élément
de Hadley’s Hope. Le texte autorisé du roman atteste les grands caractères
de la serre et du terrain ; leurs détails et implantations restent interprétés.
Les références exactes figurent dans chaque fiche et dans le registre.

Le service de génération a refusé le lot d’essais M41A/M240 et l’essai de
Xénomorphe adulte. Aucun résultat exploitable n’a été récupéré pour ces
entrées. Aucun asset ni raccordement runtime supplémentaire n’est compté
pour ces tentatives, qui restent consignées dans les fiches concernées.

La fidélité 1:1 générale et l’exhaustivité du canon restent non certifiées.
Les études ne définissent ni plans officiels, ni mesures réelles, ni cycles
d’animation, ni texture de terrain sans couture validée.

## Lot 3 — 78 PNG et bible de production, 26 novembre 2026

### Fichiers et rendu

Huit images ont été produites séparément avec un fond transparent :
`prop-rack`, `prop-shelf`, `prop-medicine`, `prop-cupboard`,
`prop-fridge`, `prop-table`, `prop-stove` et `prop-linen`.
Elles représentent 18 171 047 octets. Les huit empreintes SHA-256 et Git
calculées sur les octets récupérés correspondent aux blobs GitHub créés.
Les 70 PNG antérieurs restent inchangés.

Les contrats couvrent 36 familles de décor supplémentaires :
148 instances admissibles dessinent un PNG et 17 instances physiques gardent
leur dessin natif. Les huit nouveaux types ajoutent respectivement 26 et neuf
instances à ces ensembles. Les collisions, sauvegardes, portes et objectifs
synthétiques conservent le comportement du modèle d’origine.

### Vérifications obtenues avant l’interruption locale

- 29/29 tests de `verify-river-of-pain-sprites.mjs` ont réussi sur l’état
  file de quatre chargements, avant le dernier ajout de textures ImageBitmap.
- 78/78 PNG inspectés, sans erreur de décodage, avec canal alpha et pixels
  transparents. Aucun nouveau PNG ne touche le bord à alpha ≥16 ou ≥200.
  L’unique avertissement du corpus concerne l’image historique de Bronagh,
  à alpha ≥16 ; aucune image ne touche un bord à alpha ≥200.
- Les 222 fichiers historiques v0.9 ont été comparés en taille et SHA-256,
  sans différence. Cette passe n’a pas relu les neuf ZIP historiques.
- Les enveloppes natives, légendes, profondeurs et cas de repli ont été testés.
- Le nouveau journal de génération conserve chaque prompt et les originaux
  complets, sans recadrage ni modification des pixels.
- La construction initiale de la bible a vérifié l’unicité des fiches,
  les références, les 547 placements, les 118 détails de phase et les liens
  vers les 78 sprites. Trois corrections éditoriales issues d’une seconde
  revue distinguent Moore au pont, pistolet-grappin/bras de capture et Terre.

### Échec navigateur reproduit et reprise

Le workflow antérieur de PR66 échoue sur « All declared PNGs decode in Chromium ».
Le rapport a été corrigé pour conserver le détail des entrées avant l’assertion.
Une fixture locale avec Chromium143 et les 70 vrais PNG plante avec le chargement
historique et charge 70/70 images avec une file de quatre. Le parcours entier
reste insuffisamment validé : la file seule ne supprimait pas tous les crashes
dans l’environnement alors proche de la saturation.

Le complément ImageBitmap prépare une texture de rendu bornée à 1 024 pixels
sur son côté le plus long, puis libère la référence HTMLImage utilisée au
décodage. Le PNG source et ses dimensions logiques sont conservés.
Les tests de proportions, de rejet et de repli ont été préparés ; le dernier
test de notifications asynchrones a été corrigé pour comparer les identités
sans imposer l’ordre d’achèvement.

L’environnement est devenu indisponible avant la première recette finale. Les
sources, images et documents ont été reconstruits, vérifiés par leurs empreintes
Git et publiés au commit `18a95887aa0a9d0cc839879f4719abb3368767a3`.
Après rétablissement de l’exécuteur, une copie temporaire vérifiée a permis
d’achever les contrôles ci-dessous malgré le disque de travail saturé.

### Recette finale locale du lot 3

- **31/31 tests de sprites réussis**, y compris les textures ImageBitmap,
  les 148 décors admissibles, les 17 objets physiques et les légendes natives.
- La reconstruction canonique conserve exactement le HTML publié :
  **946 358 octets**, SHA-256
  `81052e40e01f91df501be7d8c353c6d4c2f21303c20122559df2dafb62ea85d3`.
  La galerie reconstruite reste elle aussi identique.
- **183/183 contrôles navigateur en HTTP, mode DLC**, avec chargement des
  **78/78 PNG**, puis **78/78 après rechargement réel**, déplacement natif,
  export, reprise, inventaire, passage à la version d’origine et échappement F6.
- **175/175 contrôles en ouverture directe file://**, avec le même corpus,
  reprise de sauvegarde et résolution des chemins relatifs.
- Navigateur : **Chromium 143.0.7499.4**, piloté par **Playwright 1.62.0**.
  Aucune erreur JavaScript, requête de jeu échouée ou réponse HTTP en erreur
  n’a été enregistrée dans ces deux parcours.
- La composition des 78 états admissibles utilise les véritables méthodes
  Canvas et a été examinée visuellement. Les huit nouveaux meubles sont
  entièrement visibles et ajustés à leurs enveloppes. Cette fixture reste
  distincte d’un parcours complet des missions.
- La bible a été reconstruite à partir des **78 PNG réels**, tous vérifiés
  par signature et SHA-256 : dimensions et tailles connues, total
  **137 932 789 octets**. Elle contient **278 fiches**,
  **83 avec au moins un PNG** et **195 sans PNG individuel**.
- **9/9 contrôles HTML de la bible réussis** : recherche, catégories,
  pagination, détails, images et absence de débordement. Captures desktop
  1 280 × 900 et mobile 390 × 844 relues ; aucune erreur JavaScript.

Les deux parcours locaux de sprites ne valident pas le titre hôte complet,
une sauvegarde Frontier préexistante ni le build de production. Ces points
appartiennent au workflow distant. La passe locale des tests d’intégration
a atteint 23/25, avec deux blocages de copie sparse (archives et
`vercel.json` absents) ; le contrôle complet du modèle récupéré était
également bloqué par l’absence locale des archives. Ces blocages ne sont pas
présentés comme des réussites.

Le workflow distant [45815754453](https://github.com/darknigthmare/aliens-tantalus-frontier/actions/runs/45815754453)
sur le commit `18a9588` a ensuite validé les **31 tests sprites**,
les **21 tests de lancement/intégration**, les **4 tests de succession**,
les **246 contrôles du modèle récupéré**, les **222 fichiers et neuf ZIP**,
l’admission des sources, le build de production et **26 contrôles du parcours
hôte complet**. Son second parcours, sans barre finale, a échoué sur une
assertion immédiate de fin de chargement du wrapper, avant les recettes PNG.

La recette attend désormais que le véritable indicateur `#river-loading`
soit masqué (timeout 30 s), puis conserve la même assertion. Le runtime n’est
pas modifié par cette correction de synchronisation. Une navigation ciblée
sur l’alias HTTP sans slash a confirmé la fin réelle du chargement, la
conservation de l’URL et l’absence d’erreur JS/HTTP ; la suite complète est
réexécutée par la CI du commit de consolidation.

La trace Canvas réelle a aussi confirmé une seule légende STOCK par rendu
de fridge, cupboard et locker, dans la version native comme dans la version
PNG. Le contraste sur le réfrigérateur clair reste celui de la légende native.

### Portée artistique

Les huit meubles sont des adaptations documentées du projet. Le texte du roman
et l’art de production servent de références générales ; aucun modèle individuel
de ce lot n’est présenté comme une reproduction authentifiée 1:1.
Les fiches sans PNG, les états animés, les personnages supplémentaires et les
véhicules/vaisseaux non raccordés restent explicitement à produire.

## Lot 2 — 70 PNG admis

Le deuxième lot ajoute **28 PNG individuels** au lot de 42 intégré par la PR 62.
Le manifeste de production et son index de distribution contiennent désormais
**70 entrées**. Les 28 nouvelles images occupent **48 930 500 octets** ; les 70
fichiers totalisent **119 761 742 octets**. Les images complètes sont conservées
sans découpe, redimensionnement ni réencodage par script.

### Qualification locale du 25 novembre 2026

- **49 tests Node réussis sur 49** : 28 tests de sprites et 21 tests d'intégration
  et de lancement.
- **70 PNG décodés sur 70**, tous RGBA avec une seule image et un vrai canal
  transparent ; aucune erreur d'inspection.
- Aucun bord touché à alpha >= 200. La seule alerte à alpha >= 16 reste celle
  du PNG historique de Bronagh, déjà documentée dans le bilan du lot 1.
- **222 fichiers récupérés, neuf archives historiques et 42 PNG du lot 1**
  identiques à leur base ; les cinq points d'entrée hôte contrôlés sont inchangés.

Les sept nouveaux contrôles Node comparent les enveloppes aux appels Canvas
du moteur natif. Ils couvrent **122 instances décoratives** admissibles et
**huit instances physiques** dont le dessin natif complet est conservé.
L'identité et le type doivent correspondre à une vraie entrée de la pièce ;
les consoles ou radios synthétiques des interactions ne deviennent pas des décors PNG.

L'image entière est ajustée uniformément dans l'enveloppe native, sans étirement.
Le centre et le bas de ses bornes alpha >= 16 conservent la hauteur des montages
muraux, des pieds ou des roues. Les quatre inscriptions `UNITÉ OBSTÉTRICALE`,
`FIRE`, `STOCK` et `!` restent natives. Le test de légende capture le style
au moment de `fillText` et vérifie sa restauration au moyen d'une vraie pile
de styles simulée. Retirer la paire `save/restore` est détecté par ce contrôle.

Les vitrages du capot obstétrical et de la vitrine ont été régénérés après
détection d'un fond peint presque opaque. Les fichiers retenus contiennent un
véritable alpha partiel ; les cadres et le mobilier intérieur restent visibles.
Leurs brouillons exclus et leurs prompts exacts sont consignés dans
`GENERATION_LOG.json`. Les reflets ont été examinés sur fonds contrastés.

### Revue indépendante des compositions

Les 28 types ont été composés avec les véritables méthodes Canvas, dans une
fixture isolée : 130 instances examinées, 122 dessins PNG et huit exclusions
physiques comparées pixel à pixel au rendu natif. Les enveloppes et ancrages
sont respectés, sans modification de la simulation. Les inscriptions STOCK
et ! sont lisibles sans doublon ; les vitrages corrigés ont été revus sur
fonds contrastés.

La revue a demandé un cartouche plus haut pour FIRE. Le PNG a été régénéré,
puis les neuf armoires incendie ont été contrôlées de nouveau avec la version
finale : aucune erreur, aucun avertissement et légende entièrement contenue
dans le cartouche. La position native du texte est conservée. Les 27 autres
PNG ont des empreintes inchangées ; ce contrôle ciblé ne prétend pas être un
second rendu complet des 28 types.

### Empreintes du résultat construit

| Fichier | SHA-256 |
| --- | --- |
| Manifeste des 70 images | `21d9717d8f3956bb0131e1e9809fec67deaa50307314054169d5c2d11f71194d` |
| HTML dérivé, 936 928 octets | `1975c08689f91fa347e0f3ff5310b8f159880df75b1d07130d805d5e951fa175` |
| Standalone original conservé | `91ae538879b939018cea5dc3ba2eb9e45faea7693fdd952efbe8531b33cdfced` |

Le workflow DLC exécute séparément les parcours Chromium HTTP et `file://`
sur le commit proposé. Les contrôles locaux ci-dessus ne sont pas un résultat
navigateur. La composition de tous les PNG utilise une fixture identifiée ;
elle ne constitue pas un parcours complet de toutes les missions.


## Historique du lot 1 — état vérifié le 25 novembre 2026

Les adaptateurs et le builder dérivé sont implémentés. La recette Node ciblée a réussi **21 tests sur 21** et couvre les images individuelles, les poses, les identités, les alertes et les interfaces existantes. Le contrôle indépendant du snapshot a confirmé **222 fichiers sur 222**, avec les tailles et SHA-256 du manifeste de récupération.

La première CI Forge du lot a révélé une dépendance de chargement dans sa
copie partielle du dépôt : importer la politique de distribution tentait de
charger le dossier visuel absent. Ce défaut a été reproduit avec les quatre
fichiers de scripts et de manifeste nécessaires, sans aucun fichier du DLC.
L'admission s'appuie désormais sur un index exact de chemins PNG et de SHA-256
dans le manifeste des scripts. Avant toute copie, la construction exige le
véritable manifeste visuel, son empreinte exacte, sa validation complète et
l'égalité de sa liste avec cet index. Les liens symboliques, fichiers absents,
chemins non admis et index désynchronisés restent refusés.

Les **21 tests d'intégration et de lancement** passent, dont deux nouvelles
régressions pour cette copie partielle et les désynchronisations de manifeste.
Avec les 21 tests de rendu, les trois suites ciblées totalisent **42 réussites**.
Ces contrôles locaux ne constituent pas une réussite de la CI complète du
nouveau commit. La correction de la copie partielle doit aussi passer dans
le véritable workflow Forge.

### Première qualification Chromium publiée

Le [run DLC 45689142393](https://github.com/darknigthmare/aliens-tantalus-frontier/actions/runs/45689142393)
a réussi pour la PR au head `5ce9d153f2542f048181ca2929fa8b332f93937d`
(merge de test `8271dbcc79e7159cede67683f3aeb695ec882935`). Il utilise
Playwright **1.57.0** et Chromium **143.0.7499.4**. Les rapports téléchargés
ont confirmé :

- **111 contrôles réussis** pour le nouvel habillage : les 42 PNG sont
  réellement décodés, leurs octets vérifiés et leur composition exercée ;
  le parcours couvre équipement, sauvegarde, rechargement, export,
  retour par F6 et passage vers la version d'origine ;
- **26 contrôles réussis** pour le parcours hôte/DLC et la préservation
  d'une sauvegarde Frontier existante ;
- **15 contrôles réussis** pour l'URL du wrapper sans barre finale ;
- aucune erreur de page dans les trois rapports, et réussite des étapes
  `npm run check`, `npm run build`, `npm run check:built` et du contrôle
  d'absence de modification des sources par la construction.

Le HTML dérivé testé a pour SHA-256
`8e3e1c5e879c1788d5d34899f0a6e039de4a590fc1e11e652815b1b6aa5e5511`.
L'artefact `river-of-pain-integration-evidence` de ce run a pour SHA-256
`106c5e7227b557ef5fb7dc8ceb462286a3a54305c73ea7c1b2be55595d723469`.
Ces résultats qualifient ce run précis ; le workflow relance ces parcours
sur chaque nouveau commit et ajoute désormais l'ouverture directe
`file://`. Le résultat de cette dernière ne doit pas être déduit du
parcours HTTP.

Localement, le lanceur Chromium n'a pas de binaire et l'installation
officielle a répondu HTTP 403. Cette exécution locale reste bloquée ; les
résultats Chromium ci-dessus proviennent réellement de GitHub Actions.

## Inspection des 42 fichiers sélectionnés

L'inspecteur en lecture seule a décodé **42 PNG sur 42**, sans erreur. Tous
possèdent un canal **RGBA**, une seule image et des pixels entièrement
transparents. Le total des fichiers sélectionnés est de **70 831 242 octets**.
Leurs SHA-256 et leurs bornes utiles à alpha >= 16 correspondent aux 42
entrées du manifeste ; les ancrages sont contenus dans ces bornes.

Les dix derniers résidents conservent la hauteur native
`0.78 * resident.height + 29`. Le centre horizontal de leurs pieds est mesuré
sur la bande inférieure de 10 % de la silhouette à alpha >= 200 ; leur ligne
de sol suit le dernier pixel des bornes à alpha >= 16. Leurs dix fichiers
ne touchent aucun bord à ces deux seuils. Les PNG sont identiques à leurs
fichiers de génération, sans redimensionnement, découpe ni réencodage.

Une alerte reste documentée pour Bronagh : **20 pixels de faible alpha**
atteignent le bord inférieur au seuil 16. Aucun pixel n'y atteint le seuil
200 ; les semelles opaques restent dans le canevas. Aucun des 42 PNG ne
touche un bord à alpha >= 200. Ce contrôle géométrique et la revue des images
isolées ne remplacent pas l'observation des compositions en jeu.

Le rapport d'inspection comporte une entrée par PNG sélectionné. Les copies
de travail et les brouillons exclus ne sont pas ajoutés au total.

Une revue de composition indépendante a également dessiné les 42 images
avec les véritables méthodes de rendu : 42 dessins PNG, aucun repli natif
involontaire, aucun changement de la simulation isolée et aucun PNG source
modifié. Quatre planches ont été examinées : personnages, résidents avec
outils, inventaire, créature et décors. Les pieds, les silhouettes entières,
les tailles relatives des enfants et les outils uniques des résidents sont
cohérents ; le vitrage est translucide et surélevé à son ancrage mural.
Cette fixture utilise pngjs pour décoder les octets vers un Canvas Skia,
dont le décodeur direct refusait les PNG ; la cause précise de ce refus
n'est pas établie. Elle qualifie la composition, pas un parcours navigateur.
Le décodage Chromium est établi séparément par le run cité plus haut.

## Commandes reproductibles

```sh
node --test scripts/verify-river-of-pain-sprites.mjs
node scripts/build-river-of-pain-visuals.mjs
python3 scripts/verify-river-of-pain-sprites-browser.py --root dist --output /tmp/river-sprites-browser
```

Le script accepte `--executable /chemin/vers/chromium`. Sinon, il utilise `ATF_CHROMIUM_EXECUTABLE` ou le navigateur installé par Playwright. `--dlc-only` couvre le wrapper et le DLC sans qualifier le menu hôte. `--file-only` ouvre directement le HTML dérivé, sans wrapper ni hôte. Les résultats doivent rester hors du dépôt et de la distribution.

## Périmètre de la suite Node

Les tests exécutent les véritables modules Canvas et leurs enveloppes dans des contextes JavaScript isolés. Un faux décodeur contrôlé permet de tester le raccordement sans attendre les PNG de production. Un véritable PNG minuscule contrôle séparément la lecture des fichiers, les dimensions déclarées et le rejet d’un SHA incorrect.

Les assertions portent sur l’ancrage au sol, les échelles et le miroir, le dessin de l’image entière, les replis après erreur, les poses non couvertes, l’interdiction d’un M41A illustré quand le M240 est équipé, et l’identité des résidents reçue par `appearance.id`. Elles conservent les alertes de préparation d’attaque, de frappe contre un volet et d’entrée dans une gaine.

Trois régressions provoquent une exception dans `drawImage` du contexte Canvas
de test pour un personnage, un résident et une caisse non collisionnable
réellement présente dans les données. Le même scénario complète le test de
créature existant. Chaque cas compare le repli à un runtime natif indépendant
sans PNG : une seule géométrie complète doit être dessinée, avec outil et
labels lorsqu'ils s'appliquent, après restauration de toute la pile Canvas.
L'image défaillante passe en erreur et n'est pas redessinée à l'image suivante ;
la simulation, les objets et les sauvegardes restent inchangés. Ces exceptions
sont des injections déclarées dans la doublure Canvas, pas des pannes observées
en Chromium. Le correctif du rendu de créature tient également compte du
booléen d'échec, afin qu'une erreur d'image ne fasse pas disparaître son corps.

Pour les douze profils sans arme, les appels du renderer natif sont identiques en pose debout `idle` et `stowed` : les mains restent vides et les bras baissés. Un portrait immobile `stowed` peut donc reprendre son image `idle` si aucune image `stowed` explicite n’existe. Le test compare cette géométrie native pour chacun des douze profils et vérifie que ce raccord ne s’applique ni à l’accroupissement, ni au mouvement, ni aux Marines. Brackett et Paris exigent toujours une image correspondant exactement à leur pose et à leur arme ; une image sans arme ne remplace pas un Marine équipé.

Les douze résidents d’arrière-plan ont un chemin distinct, qui conserve leur identité et leur accessoire professionnel. Le champ optionnel `accessory` signifie que l’outil est déjà peint dans le PNG. Il doit correspondre exactement au `def.tool` natif du résident et ne s’applique qu’à `category: person`, `pose: idle`, `weapon: none`. La validation refuse les outils incorrects, les autres personnages et les poses incompatibles. La table d’admission est confrontée aux douze définitions du fichier de données original.

Seul un dessin PNG réussi par `P.resident` supprime son second outil vectoriel. Les labels de proximité, leurs positions, le message d’alarme et l’inscription dans le passage trié en profondeur restent natifs. Mouvement, posture recroquevillée, image non décodée ou dessin refusé réactivent intégralement le personnage et l’outil d’origine. Les tests comparent les appels natifs sur ces replis et contrôlent les douze accessoires, sans modification de la simulation ni des méthodes générales du contexte Canvas.

Les tests d’interface appellent les vraies fabriques `ROP_LIFE_UI` et `ROP_FIDELITY_UI`. Ils contrôlent les images près des noms et des compteurs sans changer quantités, droits d’usage ni boutons désactivés. Les huit types d’objet sont couverts entre poches et réserves : la balise sonore est fabriquée, tandis que la ration se consomme dans une réserve et n’est pas inventée comme un stock porté.

Les huit œufs fermés du caveau utilisent `sealed-egg`. L’emprise `egg-bed` conserve sa géométrie ; un œuf vertical n’est jamais étiré sur ce sol. Un éventuel décor de sol dédié doit être large et reste limité à l’emprise physique. Le spécimen servant de couverture conserve son dessin d’origine. Le cadre vitré d’isolation reçoit le même relèvement de 53 unités que les fenêtres vectorielles natives, au même ancrage x/z ; il n’est pas placé comme une porte.

Le helper `renderRiverOfPainVisuals` recompose le résultat canonique sans écriture. Le builder écrit seulement le HTML dérivé, vérifie l’original et laisse les scripts du modèle intacts. Le manifeste et les scripts sont inline ; les PNG utilisent le dossier relatif `assets/`.

## Parcours navigateur reproductible

Le parcours normal passe par le bouton DLC du menu hôte, vérifie le wrapper, le décodage des PNG, leurs URL et leurs hashes, puis utilise les commandes normales du DLC. Il effectue un déplacement, un export natif, une sauvegarde par le menu et un véritable rechargement.

Il compare l’état observé avant/après rechargement et les octets du stockage non-DLC. Il vérifie les images dans le panneau équipement, F6, le passage vers l’original et la reprise de l’état enregistré. Le flush natif de départ peut actualiser les slots du DLC ; la recette distingue cette écriture normale d’une modification de l’état par l’habillage.

Ce parcours utilise un profil navigateur neuf. La qualification d’une sauvegarde Frontier déjà remplie relève du parcours séparé `qa-river-of-pain.py`. Les service workers sont bloqués dans cette recette ciblée ; aucune capacité de pré-cache hors ligne n’est affirmée.

Une planche Canvas séparée appelle les mêmes renderers pour chaque image admise, sur un fond quadrillé. Elle vérifie qu’un dessin PNG a été effectué et que l’état de la simulation active est inchangé. Cette planche est une **fixture de présentation**, pas une scène de campagne parcourue.

## Preuves et limites

Chaque exécution écrit `report.json`. Si le navigateur peut exécuter le parcours, elle ajoute une capture du jeu, une planche Canvas identifiée et un export natif aux étapes effectivement franchies. Le statut est `passed`, `failed` ou `blocked` : une absence de navigateur ne devient jamais un succès et ne produit aucune capture. Les rapports ne nécessitent ni secret, ni identifiant de compte, ni URL de téléchargement signée.

La composition doit être revue visuellement avant de conclure sur la fidélité artistique. Des valeurs RGB dans des pixels d’alpha nul ne sont pas un halo visible ; l’image compositée fait foi. Les images sont des poses individuelles et **cette révision n’ajoute aucune animation**. Les mouvements, attaques, morts, raccords et poses absentes utilisent le renderer d’origine. Les armes sans PNG admis conservent leur présentation native.



## Passe7 — contrôles des surfaces natives

La suite Node ciblée compare49 enveloppes au vrai renderer,206 placements décoratifs et39 variantes physiques. Un nouveau cas compare les rectangles, couleurs et halo natifs des lits, cuves et balises sur cinq phases. Les replis après erreur Canvas ou décodage couvrent aussi les quatre nouvelles familles ; le texte FUEL conserve ses coordonnées, taille et peinture. Les appels d’observation navigateur enregistrent les bornes dessinées : un callback hors champ ne devient pas une silhouette visible. Les scènes de départ importées, le trajet réel, les objectifs antérieurs déclarés et les contrôles de présentation restent distingués dans le reçu.

Rejeu source de la passe7 : **39/39 Node**, **351 contrôles navigateur**, **40 captures**. Quatre familles ont chacune une capture native desktop et390px revue. Les24 consommateurs renderer et huit variantes physiques sont listés dans le reçu ; quatre exemples seulement sont crédités comme silhouettes revues. La cuve physique bloque D à x800,833 depuis x755 ; W puis D permettent x1280/z0,25. Le puzzle de pression est résolu en `[false,true,true]` par ses trois boutons. E puis le vrai délai d’action valident la balise ; reload conserve Anne, plateau et l’objectif3. Les objectifs antérieurs de départ sont explicitement déclarés. Les pannes de décodage/Canvas sont couvertes par les fixtures Node ; aucune panne Chromium ajoutée n’est revendiquée. Aucun build hôte, précache ou parcours intégral n’est validé ici.
