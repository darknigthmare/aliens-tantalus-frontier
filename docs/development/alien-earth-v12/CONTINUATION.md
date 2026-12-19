# Reprise technique et validation — Alien: Earth V12

## Continuation PASS22 — 14 décembre 2026

Le [reçu des marches après dialogue](PASS22_20261214.json) relie chaque trajet à son objectif, sa planche, ses huit poses et sa capture. Les fichiers servis restent au nombre de 234, dont 35 modules JavaScript et les 197 PNG d’origine. L’admission source compte 403 fichiers dans le module.

Dans `alien-earth-guides-pass21.js`, `EARTH_SPEAKER_WALKS_V22` reprend la distribution des dialogues de PASS18. Seule une réponse acceptée lance l’aller-retour. Le champ facultatif `speakerWalkV22` contient la tâche, le sens initial et le temps écoulé. Le chargement V11 recalcule le personnage et sa position depuis la salle et rejette un trajet hors contexte. Les sauvegardes antérieures fonctionnent sans migration.

La planche se charge dès l’ouverture du dialogue. Pendant le trajet, `drawEarthCampaignV21` sélectionne le profil de marche selon la direction et la pose selon la distance parcourue. Le repos reste fixe si le mouvement est réduit ou la planche indisponible. Le personnage n’ajoute ni obstacle ni récompense. Le choix et la progression de la tâche restent acquis après la fin du trajet ou le départ de la salle.

### Vérification reproductible

Depuis la racine du dépôt, lancer la suite Node puis le serveur local.

```sh
node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs
python -B -m http.server 8762 --bind 127.0.0.1 --directory modules/alien-earth/v12
```

Dans un autre terminal, avec Playwright et Chromium disponibles, lancer les contrôles ciblés.

```sh
python -B scripts/qa-earth-walks-pass22-20261214.py http://127.0.0.1:8762 /tmp/earth-walks
```

Les **1 388 tests Node**, dont 14 nouveaux, ont réussi. Chromium a observé 32 poses distinctes en campagne. Le mode QA place le joueur à proximité de chaque interlocuteur et prépare les chapitres antérieurs. Chaque dialogue est ensuite ouvert par la commande de jeu. La première réponse a été testée en français dans les quatre salles. En R21, la seconde réponse a été choisie en anglais sur écran tactile, avec pause puis reprise après rechargement. En R04, deux essais distincts ont vérifié le mouvement réduit et l’indisponibilité volontaire de la planche. Les captures et le journal `walks-all.json` restent dans le dossier de sortie. Ces essais locaux ne couvrent pas un parcours continu des 70 salles.

## Continuation PASS21 — 14 décembre 2026

Le paquet de 234 fichiers contient 35 scripts, une feuille de style, une page HTML et 197 PNG de 385 519 493 octets. Les planches proviennent de PASS20.

La campagne anime les 26 tenues des 25 rôles. **25 tenues sont portées sur place. La dernière est celle de Yutani, visible uniquement par transmission en R31.** Le bouton **Ouvrir la liaison à distance** fait apparaître sa projection bleutée. Elle ne rejoint jamais les survivants. Sur les 22 tenues avec marche, 21 sont physiques et une est projetée. Les quatre autres tenues ont des gestes de dialogue.

L’extension facultative `guidesV21` de la sauvegarde V11 retient par salle une phase et une abscisse. La phase indique l’approche, le rendez-vous, la marche, l’arrivée ou le repérage terminé. La reprise vérifie les bornes de la trajectoire, le sol libre, la visite et l’archive correspondante. L’absence de ce champ conserve le fonctionnement des parties précédentes. La reprise restaure le trajet en cours sans attribuer l’objectif. Les portes et les interactions natives conservent la priorité. En mode de mouvement réduit ou si la planche ne charge pas, le moteur utilise la silhouette fixe du même rôle.

Dans deux terminaux, servir la source et lancer les contrôles.

```sh
python -m http.server 8721 --bind 127.0.0.1 --directory modules/alien-earth/v12
python -B scripts/qa-earth-guides-pass21-20261214.py http://127.0.0.1:8721 /tmp/earth-guides all
node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs
```

Le pilote initialise chaque salle près de sa borne avec les chapitres antérieurs accomplis. Il lit ensuite les archives, utilise les commandes réelles et vérifie les deux profils en mouvement. R11 et R31 utilisent une sauvegarde locale initialisée à la borne puis enregistrée par le jeu lui-même. Le [relevé PASS21](PASS21_20261214.json) détaille les rechargements et les limites. Le pilote de PASS20 relâche la touche de déplacement pendant la capture PNG pour éviter de dépasser le récepteur en R37 et reprend la marche si nécessaire.

## Continuation PASS20 — 14 décembre 2026

Le paquet de 233 fichiers contient 34 scripts, une feuille de style, une page HTML et 197 PNG de 385 519 493 octets. Les 25 ajouts représentent 48 029 566 octets.

Les 26 tenues des 25 rôles ont désormais un cycle de marche en salle. Les 20 portraits animés représentent des tenues déjà comptées dans ce total. Les relais sont des exercices indépendants. Ils ne modifient ni la progression ni les points de vue de la campagne. Ils ne prouvent aucune présence dans la série.

Le moteur des relais charge la salle et son chapitre, puis déplace le personnage sur une ligne libre avec les collisions du jeu. Le poste de collecte reprend l’abscisse de l’archive. Sa profondeur est celle du couloir d’exercice. Le jeu retient les codes des tenues livrées et un seul parcours dans `sessionStorage` sous `earth.field-relays.20`. La reprise vérifie l’abscisse, le sens de marche et le chargement du relevé.

Pour reproduire les contrôles, lancer le serveur et le pilote dans deux terminaux.

```sh
python -m http.server 8775 --bind 127.0.0.1 --directory modules/alien-earth/v12
python -B scripts/qa-earth-relays-pass20-20261214.py http://127.0.0.1:8775 /tmp/earth-relays field
python -B scripts/qa-earth-relays-pass20-20261214.py http://127.0.0.1:8775 /tmp/earth-relays other
node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs
```

Le pilote utilise les touches et les commandes tactiles du module. Le mode d’inspection observe les positions et les images. Pour l’escorte en campagne seulement, il place le joueur au point de secours AE-11. Le [relevé PASS20](PASS20_20261214.json) documente la portée des essais.

## Continuation PASS19 — 14 décembre 2026

Les vingt planches ajoutent 34 894 091 octets. Le module réunit 32 scripts, 172 PNG (337 489 927 octets), une feuille de style et une page HTML. Les 206 fichiers publics sont recensés dans les admissions Earth.

Chaque entrée de `EARTH_FIELD_RECORDS_V12` associe une borne à une tenue. Lorsque la borne devient l’interaction la plus proche, le portrait pointe vers son emplacement. La position de la carte à l’écran fixe le profil. Le temps de simulation règle les deux phases et le geste se fige pendant la pause. Le portrait initial reste disponible si le PNG manque ou si les mouvements réduits sont activés.

L’exercice charge les mêmes planches. Les réponses et l’ordre des quarante cartes sont conservés dans la session de l’onglet sous `earth.signal-drill.19`. Le score est recalculé à la reprise. Le mode à mouvements réduits présente directement la pose bras levé. Une flèche prend le relais en cas de panne d’image. Le format des profils de campagne reste inchangé.

Lancer le serveur puis le pilote dans deux terminaux. Le pilote utilise des départs déclarés pour les vingt salles et ouvre une page tactile normale pour l’exercice en anglais. Pour la recette hôte, indiquer `--expected-raster-count 172`.

```sh
python -m http.server 8775 --bind 127.0.0.1 --directory modules/alien-earth/v12
python -B scripts/qa-earth-signals-pass19-20261214.py http://127.0.0.1:8775 /tmp/earth-signals
node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs
```

Le [relevé PASS19](PASS19_20261214.json) répertorie les sorties. Les instructions des passes précédentes documentent leur état historique.

## Continuation PASS18 — 14 décembre 2026

Le paquet public contient 185 fichiers, dont 31 modules JavaScript et 152 PNG. Les dix planches ajoutent 17 284 614 octets. Les images occupent au total 302 595 836 octets. La révision de sauvegarde reste la même.

`alien-earth-gestures-pass18.js` recense les quatre conversations avec un interlocuteur physique. La tâche doit correspondre au chapitre, au rôle, à la salle et à l’interaction la plus proche. Le rendu suit le côté d’approche du joueur. Le temps de simulation règle le geste dans la salle. Le portrait du dialogue suit une horloge visuelle pendant que le terrain est en pause. Le réglage de réduction des mouvements conserve les poses fixes. Si une planche échoue, le portrait fixe reste disponible et le choix de réponse reste actif.

Pour Wendy, le moteur impose déjà la marche basse en R51. La position et le temps de simulation permettent d’écarter les changements de salle et les sauts de position. Le pas tient compte de la profondeur et progresse sur quatre poses par tranche de 72 unités de jeu. Les suivis de pose restent dans le moteur de rendu. La commande tactile **C** active la même action que le clavier.

Le [relevé PASS18](PASS18_20261214.json) documente les essais sur le module source. Depuis la racine du dépôt, lancer le serveur dans un terminal séparé. Les deux pilotes acceptent aussi une URL pointant vers le module distribué. Pour la recette hôte, utiliser `--expected-raster-count 152`.

```sh
python -m http.server 8773 --bind 127.0.0.1 --directory modules/alien-earth/v12
python -B scripts/qa-earth-gestures-pass18-20261214.py http://127.0.0.1:8773 /tmp/earth-gestures
python -B scripts/qa-earth-strides-pass17-20261214.py http://127.0.0.1:8773 /tmp/earth-strides
node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs
```

## Continuation PASS17 — 14 décembre 2026

Le dossier source contient 338 fichiers. Le paquet public en admet 174, dont 30 modules JavaScript, 142 PNG, le HTML et la feuille de style. Les quatre planches de Wendy ajoutent 7 915 092 octets aux images, pour un total de 285 311 222 octets.

Le fichier `alien-earth-strides-pass17.js` suit la distance du joueur entre deux instants de simulation. Les deux profils ont des repères distincts pour le bassin et les pieds. Les phases aériennes de la course gardent l’ombre au sol. Le passage marche/course conserve la phase. Un changement de salle, un saut de position ou un arrêt réinitialise le suivi. Une pause fige la pose. Ces valeurs restent dans le moteur de rendu, hors sauvegarde.

Le lecteur des dossiers réutilise les mêmes cadres et décalages. La réduction des mouvements désactive les nouvelles animations automatiques, sans bloquer le feuilletage manuel. Les autres tenues, les conduits et les actions de service conservent le rendu antérieur. Une planche manquante laisse la commande du personnage au joueur.

Le [relevé PASS17](PASS17_20261214.json) précise les contrôles. Depuis la racine du dépôt, lancer le serveur puis exécuter le pilote dans un second terminal. Le premier argument peut aussi être l’URL du module dans la distribution. Pour la recette générale, utiliser `--expected-raster-count 142`.

```sh
python -m http.server 8772 --bind 127.0.0.1 --directory modules/alien-earth/v12
python -B scripts/qa-earth-strides-pass17-20261214.py http://127.0.0.1:8772 /tmp/earth-strides
node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs
```

## Continuation PASS16 — 14 décembre 2026

### Transferts narratifs

Avant cette passe, le bilan effaçait le choix de départ en attente. Sa fermeture renvoyait au terrain et il fallait interagir de nouveau avec le seuil. Le bilan conserve maintenant ce choix lors de la consultation des onglets. Le bouton de retour et la touche Échap rouvrent la confirmation du secteur courant. Rester dans le secteur annule le départ. La validation du transfert continue de dépendre du moteur.

Dans les deux langues, les compteurs du menu et de la confirmation sont calculés par `sectorReportV8`. La mention de fin de saison compte les objectifs des huit chapitres et les salles facultatives du registre. Le profil et la structure des sauvegardes restent inchangés.

### Retour au Tantalus

Lors du passage au DLC, Chromium peut annoncer le tampon de la musique complet alors que la lecture de la plage d’octets d’une URL Blob reste ouverte. Le retrait de la source sonore déclenche alors une annulation. Le menu fournit désormais directement au lecteur les octets déjà vérifiés de son arrangement WebM. Après la lecture asynchrone, le directeur contrôle que la scène reste active. Les pistes personnalisées, le repli Ogg et les autres scènes conservent leur chemin habituel.

Le pilote vérifie la lecture effective, le nombre d’octets et le SHA-256 de la piste de titre avant le départ et après chaque retour depuis le cache. Tous les échecs de requête restent consignés et bloquants. Les essais unitaires couvrent aussi la lecture qui aboutit après le départ et le recours au son de secours.

### Reproduire les essais

Depuis la racine du dépôt, avec Chromium et Playwright disponibles, choisir un répertoire de travail et une distribution compilée à jour.

```sh
sortie=$(mktemp -d)
python -B scripts/qa-earth-transfers-pass16-20261214.py "$sortie/transferts"
python -B scripts/qa-earth-transfers-pass16-20261214.py --objectives "$sortie/actions"
python -B scripts/qa-alien-earth-integration-v12.py --root dist --source-root "$PWD" --scenario host-roundtrips --trace-mode light --expected-raster-count 138 --output "$sortie/retours"
```

Les sorties sont vérifiées en français à 1 280 pixels et en anglais à 390 pixels. Chaque cas part d’une sauvegarde préparée au seuil et vérifie l’enregistrement, le rechargement puis la poursuite du récit. Huit autres sauvegardes laissent un objectif manquant et doivent empêcher le transfert. Le contrôle des actions utilise des positions initiales au voisinage de l’objectif et préremplit les objectifs principaux précédents. Les commandes passent ensuite par les boutons et le clavier, sans interface de débogage ni écriture du pilote dans une partie commencée. Ces contrôles distincts laissent à vérifier la continuité du parcours complet.

## Continuation PASS15 — 14 décembre 2026

Le module contient 138 PNG, 29 modules JavaScript, le HTML et la feuille de style, soit 169 fichiers d’exécution. Les quatre nouveaux originaux ajoutent 9 626 006 octets et portent l’ensemble des PNG à 277 396 130 octets. Les deux textures RVB et les deux véhicules RVBA mesurent 1 774 × 887 pixels. Le lecteur respecte le cadre entier et le sens d’origine. Un échec de chargement signale l’indisponibilité de l’image tout en conservant le texte et le lien de la salle.

### Reproduire les contrôles

Depuis la racine, lancer `python -B scripts/qa-earth-atlas-pass15-20261214.py DOSSIER` pour tester les vues en français et en anglais, le retour aux lieux, le guidage des quatre salles et les cas de stockage. Le script utilise Chromium et Playwright. La suite Node s’exécute avec `node --test --test-concurrency=1 modules/alien-earth/v12/tests/*.test.mjs`.

Dans `scripts/qa-alien-earth-integration-v12.py`, chaque contexte démarre sur une page HTML vide servie par le pilote HTTP local. Cette page n’exécute aucun code du jeu. Le pilote initialise le stockage vide une seule fois, puis le relit séparément. Le rapport `storageChecks` compare les octets et les empreintes des trois profils natifs, la sélection du deuxième profil et la présence ou l’absence de la sauvegarde Earth attendue. Un profil manquant ou différent arrête la procédure. Les contrôles suivants lisent le stockage sans réinitialiser les profils.

Pour la distribution complète, utiliser `--expected-raster-count 138`. Le scénario `--scenario host-roundtrips` permet d’isoler deux retours consécutifs via le menu puis l’historique du navigateur. Le contrôle initial reste actif dans chaque contexte.

## Continuation PASS14 — 13 décembre 2026

Le jeu regroupe 134 PNG et 29 modules JavaScript, soit 165 fichiers avec le HTML et la feuille de style. Les dix planches de la passe ajoutent 16 526 950 octets. Le poids cumulé des PNG est de 267 770 124 octets.

Le registre de `src/alien-earth-cycles-pass14.js` définit les profils admis et leurs rectangles source. Les déplacements du Maginot, de Neverland et de la Tique utilisent respectivement 29, 24 et 9 unités par changement d’appui. La durée du bond est de 0,52 s, la hauteur du tracé passe de 41 à 22 unités en conduit. La Mouche parcourt la séquence inverse pendant les 0,4 premières secondes de récupération. Les temps sont ceux du jeu. Aucun nouveau champ n’entre dans une sauvegarde.

Chaque fiche du codex débute sur son image fixe. Le lecteur charge le mouvement demandé et emploie une échelle commune aux quatre vues. Un échec laisse l’étude fixe visible et signale l’indisponibilité du mouvement. Dans le monde, les anciennes poses prennent le relais selon l’espèce.

Pour reproduire les essais, servir localement `modules/alien-earth/v12` et exécuter depuis la racine du dépôt `python -B scripts/qa-earth-cycles-pass14-20261213.py URL DOSSIER`. Les 35 situations préparées couvrent 32 identifiants de salle. La marche de la Tique en R05 est aussi suivie à l’horloge réelle. Les fiches sont parcourues en français et en anglais. Pour le contrôle d’intégration en distribution, choisir `--expected-raster-count 134`.

## Continuation PASS13 — 13 décembre 2026

Le jeu contient 124 PNG et 28 modules JavaScript, pour 154 fichiers avec HTML et CSS. Les huit planches ajoutent 13 525 909 octets. Les PNG occupent ensemble 251 243 174 octets.

Le module `src/alien-earth-cycles-pass13.js` décrit les rectangles source, points d’ancrage et échelles des 32 poses. Le moteur de rendu conserve la distance du dernier appui dans une table faible liée aux corps à l’écran. La pause et les changements de salle n’avancent pas les pas. Aucun nouvel état n’est sérialisé. Seule la hauteur affichée du bond varie. Les déplacements de jeu et interactions suivent les règles existantes.

Le contrôle `python scripts/qa-earth-cycles-pass13-20261213.py URL DOSSIER` utilise l’URL locale du module. Les treize cas isolent distance, sens et minuterie. Le clignement est aussi observé sur l’horloge réelle. Deux cas supplémentaires contrôlent l’échec de chargement et la préférence système de mouvement réduit.

Le parcours titre et retour du script d’intégration attend la lecture et la fin du transfert audio avant la navigation. Il conserve les erreurs de requêtes et les contrôles de sauvegarde. La version portable est testée sur un serveur local.

## Continuation PASS12 — 13 décembre 2026

Le jeu reçoit huit PNG RGBA de 10 976 149 octets au total. Les 116 images occupent 237 717 265 octets. Le graphe d’exécution comprend 27 modules JavaScript. Le nouveau module `src/alien-earth-records-pass12.js` associe les bornes et les fiches aux images du registre. La sauvegarde ne reçoit aucun champ supplémentaire.

Pour vérifier le raccord, servir le dossier du module en HTTP local, puis lancer depuis la racine `python scripts/qa-earth-records-pass12-20261213.py URL DOSSIER_DE_SORTIE`. Le test pilote Chromium, positionne le joueur près de chaque archive et vérifie la collecte en français et en anglais. Il relit le document AR-61 via le journal, contrôle le codex, observe sept poses avec leur minuterie figée et simule deux images manquantes. Le [reçu](PASS12_20261213.json) détaille le périmètre.

La suite vise les cycles animés, les variantes de scène et les silhouettes des conduits. Les limites antérieures concernant les costumes et la géométrie filmée restent valables. Le registre contient désormais un portrait provisoire de Sullivan et les quatre profils jusque-là sans illustration.

## Continuation PASS11 — 12 décembre 2026

Les 70 panoramas RVB de 2 172 × 724 pixels se chargent à la demande. Les 62 nouveaux originaux occupent 147 366 946 octets. Les 108 PNG du lot complet occupent 226 741 116 octets. Le jeu compilé comprend ces PNG, 26 modules JavaScript, son document HTML et sa feuille de style.

Le registre associe un point de raccord mesuré sur chaque original au chapitre, au thème, à la largeur et à l’objectif de la salle. Les salles ordinaires gardent la ligne de sol à 419. Les conduits R49 à R56 exigent aussi l’identifiant du conduit et son objectif. Ils dessinent les machines de 0 à 304 et les carters de 628 à 719. Entre ces bandes, le rendu V7 conserve visuellement le passage bas et ses interactions. Le moteur redessine le décor natif si le tracé de la seconde bande échoue.

### Reproduire les contrôles

Depuis la racine du dépôt, avec Node, Chromium et Playwright pour Python, créer une sortie temporaire. Adapter la variable ATF_CHROMIUM_EXECUTABLE au besoin.

```sh
sortie=$(mktemp -d)
node --test --test-concurrency=2 modules/alien-earth/v12/tests/*.test.mjs
ATF_BUILD_OUTPUT="$sortie/site" node scripts/build-alien-earth-dlc.mjs
node scripts/build-alien-earth-dlc.mjs --standalone --output="$sortie/earth.html"
python -B scripts/qa-earth-rooms-pass10-20261212.py --lot all --compact --root "$sortie/site" --output "$sortie/salles"
python -B scripts/qa-alien-earth-integration-v12.py --root "$sortie/site" --source-root "$PWD" --output "$sortie/jeu" --skip-title --expected-raster-count 108 --trace-mode light
```

Le pilote des panoramas accepte `--lot pass10` pour R01 à R08, `--lot pass11` pour R09 à R70 et `--lot all` pour la totalité des connexions entre les salles. L’option `--compact` ne garde sur disque que les vues centrales. Chaque vue reste contrôlée à la définition native, y compris les deux extrémités et la vue de secours après réponse HTTP 503.

Le pilote utilise le mode QA, place le joueur au seuil puis presse E. Il prépare les prérequis locaux et ouvre les grilles lors des passages autorisés. Les sorties R52 vers R40 et R53 vers R42 rejoignent la ligne 125 commune à leur salle latérale, conformément à `EarthEngine.enter`. Les autres sorties utilisent les deux coordonnées du portail. Les huit transitions narratives et une campagne suivie restent hors du contrôle des portes. Voir les [preuves des salles](PASS11_20261212.json) et le [relevé anglais](ENGLISH_PASS11_20261212.json).

## Historique PASS10 — 12 décembre 2026

Le registre charge à la demande huit vues originales RVB de 2 172 × 724 pixels. La sélection recoupe l’identifiant de salle, le chapitre, le thème du lieu, la largeur et l’objectif. Un conduit ou un plan différent garde son décor habituel.

Au dessin, la ligne de sol de chaque original rejoint la ligne 419 du Canvas de 1 280 × 720. La partie supérieure conserve ses proportions. Le sol suit le même défilement horizontal et sa profondeur s’adapte aux 301 pixels disponibles. Le parcours de la caméra expose les deux bords de chaque original. Les supports des appliques et des panneaux rejoignent le réseau existant. Les seuils, les objets, la grille praticable, la lumière et le premier plan sont toujours dessinés par le moteur. En attente, en cas d’erreur de chargement, de dimensions incompatibles ou de refus de dessin, le décor natif recouvre toute la surface.

Le [relevé PASS10](PASS10_20261212.json) détaille les contrôles. Depuis la racine du dépôt, ces commandes créent une sortie temporaire hors de la distribution. Le navigateur doit disposer de Chromium et de Playwright pour Python.

```sh
sortie=$(mktemp -d)
node --test modules/alien-earth/v12/tests/*.test.mjs
ATF_BUILD_OUTPUT="$sortie/site" node scripts/build-alien-earth-dlc.mjs
node scripts/build-alien-earth-dlc.mjs --standalone --output="$sortie/earth.html"
python -B scripts/qa-earth-rooms-pass10-20261212.py --root "$sortie/site" --output "$sortie/salles"
python -B scripts/qa-alien-earth-integration-v12.py --root "$sortie/site" --source-root "$PWD" --output "$sortie/jeu" --skip-title --expected-raster-count 46 --trace-mode light
```

Le pilote des salles active `?qa=1`. Il prépare les chapitres antérieurs, place le joueur et fige la simulation pour examiner les deux extrémités et le centre de chaque salle. Un second contexte HTTP provoque huit réponses 503 sur les seuls fonds. Les contrôles des accès positionnent le joueur sur chaque seuil et pressent E. Ils préparent uniquement les prérequis locaux lors des essais déverrouillés. Le contrôle historique distinct réalise la marche au clavier aller-retour R01 et R02, la sauvegarde, la reprise et l’import. Ces vérifications laissent la campagne complète et les transferts narratifs à parcourir.

## Historique PASS8 — 10 décembre 2026

Quatre nouveaux originaux Wētā documentés sont intégrés aux rencontres déjà présentes : Facehugger en récupération droite, Mouche adulte, Orchidée fermée et Orchidée ouverte. Le détail des gardes, des 15 IDs concernés et des manques conservés figure dans [le reçu courant](PASS8_20261210.json). Les 34 PNG précédents restent identiques ; aucun cycle complet, personnage, route ou interaction n’est inventé.

Le défaut de paquet indépendant était reproductible : le HTML Earth chargeait la voix par `/src/dlc-voice-v188.js` et une icône par `/assets/...`, alors que ces chemins appartenaient à l’hôte. Le graphe fermé importe maintenant deux copies exactes de la voix hôte ; le builder et l’admission imposent leur égalité. Les octets de l’icône existante sont embarqués dans le HTML. La décision propriétaire RM-5-b-2 continue de s’appliquer aux textes en univers, à FR/EN et au crédit.

Vérifications PASS8 : 1 273 tests de module réussis ; 57 raster/cycle de vie inclus ; 11 contrôles HTTP historiques réussis ; huit contrôles Chromium ciblés réussis. Une panne 503 d’une image est injectée et contrôlée précisément, sans ignorer les erreurs réseau inattendues. Le fichier autonome de 25 modules / 38 images fonctionne via HTTP FR/EN sans sous-requête. L’ouverture `file://` demeure bloquée par `ERR_BLOCKED_BY_ADMINISTRATOR` avant le démarrage du code. L’intégration globale reste à rejouer après le gel de la succession du fichier partagé V86 ; le résultat courant 15/16 est conservé comme tel.

Le pilote ciblé est `scripts/qa-earth-creatures-pass8-20261210.py`. Il n’écrit pas dans le moteur après les fixtures initiales ; les captures de Canvas en pause sont des lectures, les atlas clair/sombre sont des aperçus détachés identifiés. Le menu hôte et ses retours sont vérifiés séparément par la coordination principale. Aucune certification de campagne complète ni fidélité 1:1 n’est revendiquée.

---

## Historique conservé

Le point initial de la PR78, commit `c3fd0cdc72c58a9a4fd89684c00dc64125cee80d`, conservait huit PNG et sept documents après une perte d’accès à l’exécuteur. Le répertoire temporaire a ensuite disparu. Cette continuation a restauré la base depuis GitHub et reconstruit les raccords ; le texte des anciennes notes reste consultable dans ce commit historique.

Base hôte : `07ee99d56480780044c74d4f1eb11f31b07fef13`. Archive V11 : commit `6ed9b9210a097bbdf90ec3a22043a3fe5845e541`, dossier `archives/local-recovery-20261125/alien-earth/`, trois fragments assemblés en 23 895 722 octets. SHA‑256 de l’archive : `c6402939c7e3085609b191848f710cd2efe84c5bfe6547a2cf95ca39494c38f3`. Les 180 fichiers originaux sont couverts par `modules/alien-earth/RECOVERY_V11.json`. Le reçu a été recalculé depuis l’archive ; l’empreinte du reçu perdu n’est pas réutilisée.

## Raccords reconstruits

- Action ALIEN: EARTH dans le titre hôte, ouverture de `dlc/alien-earth/v12/index.html`, retour depuis le titre et la pause du DLC.
- Arrêt hôte par `bioforgeRuntimeV80.stopBioforgeEngineOnlyV80()` ; aucune persistance Forge implicite à l’ouverture. Le garde de sortie est réinitialisé sur `pageshow` après retour historique pour ne pas inhiber une sauvegarde native ultérieure.
- Retour Earth par `Navigation.back()` seulement lorsque l’API atteste l’entrée précédente de l’hôte, du même origin, au niveau principal. À défaut, l’URL hôte est ouverte directement. Un verrou empêche deux retours simultanés ; les rejets asynchrones conservent l’accès à la progression.
- Audio natif : la scène est neutralisée avant le départ, pour empêcher un chargement tardif de relancer la musique. Le directeur audio reste utilisable si le document est conservé en cache, puis sa scène est restaurée au retour. La destruction intervient lors d’un départ définitif. Les réglages muets et les volumes restent conservés.
- Garde d’enregistrement Earth `!started`, afin que `visibilitychange` au titre ne remplace pas une sauvegarde existante par l’état initial.
- Erreur d’enregistrement rendue explicite ; possibilité d’exporter avant un retour forcé.
- Registre raster avec chargement différé, dimensions contrôlées, URL relatives ou données embarquées, fallback Canvas et restauration de l’état de dessin.
- Huit ressources restaurées et sept nouvelles, avec usages limités aux bonnes poses, costumes et objets de salle.
- Apparence C03 cohérente entre PNG et animation de secours pour Curly/Nibs ; PNG distinct pour l’applique éteinte de R18 ; pas de conversion d’Arthur infecté en Arthur sain.
- Table, pipette, racks et lumières attachés à des IDs R18 précis ; géométrie et collisions conservées.
- Panneau du Zoo déplacé visuellement après constat qu’un rack masquait son texte.
- Builder de modules ES transitifs, export portable à images embarquées, admissions fermées et exclusion des documents du build public.

## Commandes de vérification

Depuis la racine du dépôt, avec Node 22 ou supérieur :

```sh
npm run test:dlc:earth
node --test scripts/verify-aliens1986-main-succession-v116.mjs scripts/verify-river-of-pain-succession.mjs
npm run build:dlc:earth
```

Le script `scripts/qa-alien-earth-integration-v12.py` accepte `--root`, `--source-root`, `--output`, `--skip-title`, `--standalone` et `--scenario all|portable|host-roundtrips`. Employer un répertoire de build choisi pour la tâche. Le binaire Chromium peut être fourni par `ATF_CHROMIUM_EXECUTABLE`. La trace légère conserve les captures explicites sans accumuler de captures automatiques.

La variante `--skip-title` ne prouve pas le menu hôte. Pour l’entrée et le retour natifs, servir les vrais fichiers de l’hôte et ses ressources exactes. Un dossier ne contenant que le DLC ne peut pas remplacer ce contrôle. Les scènes R18 chargées depuis une fixture de sauvegarde sont identifiées comme telles ; elles ne valent pas parcours de toute la campagne jusqu’à ce lieu.

## Vérifications déjà observées avant le lot final

La base restaurée avec huit images a passé 1 240 tests Node et 13 contrôles Chromium. Des erreurs de ressources dues au root hôte incomplet ont d’abord été observées, puis résolues en récupérant les ressources exactes depuis le commit hôte. Un crash d’onglet d’une passe accumulant plusieurs scénarios est resté dans les traces ; la passe ensuite isolée dans des navigateurs neufs a réussi avec la configuration par défaut de Playwright, sans relâcher les assertions. Une revue ultérieure a établi que Playwright désactivait implicitement BFCache ; cette passe ne prouvait donc pas le comportement avec ce cache actif. La validation finale doit retirer ce défaut de lancement et couvrir le retour historique.

Ces résultats historiques ne valident pas à eux seuls les sept images ajoutées ensuite. Le lot de quinze images a ensuite passé les contrôles du DLC et du fichier autonome. Le workflow [Alien Earth DLC du commit 249e6abd](https://github.com/darknigthmare/aliens-tantalus-frontier/actions/runs/45837123348) a également réussi ses tests, ses builds et ses douze contrôles navigateur sans hôte. Cette preuve précède le dernier correctif de retour et d’audio.

## Contrôles du dernier correctif

La suite Earth compte **1 266 tests réussis** : 1 216 hérités, 4 de cycle de vie, 30 de rendu raster et 16 d’intégration. Les successions Aliens/Fleuve passent **7 tests**. Une passe ciblée de **105 tests** couvre l’intégration, le lanceur global, l’audit V143, le harpon et le cycle audio V162 ; elle recouvre une partie des suites précédentes et ne doit pas être additionnée comme 105 tests tous distincts.

Le lanceur global développe uniquement le motif littéral admis `modules/alien-earth/v12/tests/*.test.mjs`, puis déduplique les fichiers. Les autres motifs et fragments shell restent rejetés. Les contextes VM des anciens tests de harpon reçoivent le drapeau natif `leavingForEarthV12=false`, sans retirer d’assertion.

Les essais hôte antérieurs sont conservés dans le rapport navigateur. Une passe avait accompli deux cycles mais comportait 111 ressources absentes ; une autre, avec toutes les ressources rétablies, avait planté au deuxième retour sans erreur JavaScript ou de ressource observée. Ces deux résultats restent distincts. La cause du crash n’est pas établie par ces observations.

La validation navigateur du dernier correctif, les empreintes des fichiers jouables et la portée exacte des fixtures sont consignées dans [le rapport navigateur](qa/browser-report.json) et [le rapport de tests](qa/test-report.json). Une même clé d’historique ne prouve pas la conservation du même document : `performance.timeOrigin` et `pageshow.persisted` sont rapportés séparément.

## Preuve CI de la révision finale

Le [workflow Earth de la révision 6ac32413](https://github.com/darknigthmare/aliens-tantalus-frontier/actions/runs/45846386818) a réussi ses deux jobs. Le job `earth` passe 1 266 tests Earth, 7 tests de succession et 12 contrôles navigateur DLC/portable. Le job `host-roundtrips` utilise le vrai build natif complet, un contexte navigateur unique et deux allers-retours consécutifs par les menus.

| Cycle | Retour effectué | Entrée et document natifs | Audio après retour |
| --- | --- | --- | --- |
| 1 | Bouton de retour du DLC | Même entrée d’historique, nouveau document | Directeur non détruit ; déverrouillage au vrai clic de menu suivant |
| 2 | Retour historique réel du navigateur | Même entrée et même document ; `pageshow.persisted=true` | Directeur non détruit, contexte actif, scène du menu en lecture |

Les sauvegardes Earth, les trois profils natifs de test et le profil sélectionné restent identiques avant/après les deux cycles. Les empreintes des fixtures correspondent à celles des essais locaux. Le rapport ne contient aucune exception JavaScript ni ressource applicative échouée. Trois messages console 404 correspondent précisément à `/favicon.ico` dans la trace ; cette icône était déjà exclue du filtre de ressources du harnais. Ce résultat ne constitue donc pas une absence totale de messages console.

Le code de jeu validé est `6ac32413c6b0c00d3e4d9fe8a35561ac430804b0`. GitHub a testé son commit de fusion temporaire `abbe6ed8e3e1d5f73fa4493a1337f31fdc316a05` ; son arbre `d58e25af95c320811d91f4ae2bcad8bf7c264f51` est exactement celui du code publié. La finalisation des documents et du reçu de vérificateur décrit ci-dessous ne modifie aucun fichier du runtime. Le rapport brut CI est identifié par le blob `8454cd5c20a9bc68891d6a0830ee3c7d1fc76a23` ; sa représentation assainie, conservant les égalités d’identifiants, est incluse dans `qa/browser-report.json`.

Le [workflow Gameplay V162 de cette révision](https://github.com/darknigthmare/aliens-tantalus-frontier/actions/runs/45846386754) passe également 63 tests Node, les contrôles de distribution, le build natif de 2 200 fichiers et les parcours navigateur Harpoon/audio/medical/convoy. Les autres contrôles du dépôt restent consultables dans la PR ; ces résultats ne sont pas présentés comme une validation universelle de tous les scénarios.

Le succès CI ne supprime pas le crash GPU observé localement et ne démontre pas sa cause. Aucun parcours intégral des 70 salles n’est revendiqué ; la scène R18 demeure une fixture visuelle explicitement déclarée.

### Dernier reçu de vérificateur

Le premier run global de cette révision, `45846387234`, a exécuté 5 394 tests : 5 391 réussites, deux échecs et un test optionnel ignoré. Les deux échecs V165 provenaient du même reçu manquant pour `scripts/verify-audit-v143.mjs`, déjà modifié pour admettre la suite Earth. Le registre terminal Earth ajoute maintenant ce neuvième chemin avec son prédécesseur exact `825a8672e074c335568669ce8e5c496ed2fb70af9e11f3d834169da1a8d5a1c2` et son successeur exact `2de1172c3c821113eec7fdac46b4fa27206f03e4fbb735da7f7dccd197e5517f`.

Les huit reçus antérieurs et le code des résolveurs restent identiques. Les tests refusent neuf faux prédécesseurs et neuf corruptions isolées. La vraie suite V165 passe **8/8**, après restauration de ses 62 fichiers de référence depuis leurs blobs exacts, puis exécution sans hook ni lecture substituée. Earth repasse **1 266/1 266** et la compatibilité audit/successions **79/79**. Ces groupes se recouvrent et ne s’additionnent pas en un total de tests distincts. Le statut du nouveau run global reste celui des contrôles de PR ; le résultat historique à deux échecs n’est pas réécrit comme un succès.

## Périmètre de livraison

Le moteur Earth reste autonome ; schéma 11, espace `atf.dlc.alien-earth.s1.profile-1`. L’intégration de navigation ne constitue pas une fusion dans le GameEngine natif. Le module source contient les 180 fichiers historiques, les sources V12 et les 15 PNG finaux. Les 30 journaux historiques V11 appartiennent à la provenance, sans être de nouveaux résultats QA.

Les trois nouvelles silhouettes Kirsh/Curly/Nibs sont accessibles dans le catalogue ; leur affichage comme PNJ de campagne n’est pas revendiqué. Aucune animation complète, aucun extérieur de véhicule ou de vaisseau et aucune texture planétaire supplémentaire ne sont livrés par cette reprise. Les manquants détaillés sont dans la bible et l’inventaire.


## Continuation du 2 décembre 2026 — attentes de Morrow, Sylvia et Boy

La source de départ est `9ea42ab0f83e7a1c896bccc1f7d1e767502c42b4`. Trois originaux RGBA sont ajoutés sans retouche : 18 PNG au total, neuf silhouettes humaines, 16 personnages sans PNG individuel (contre 19). Les références FX/D23, les prompts et les empreintes des fichiers se trouvent dans le manifeste et le journal de génération. Le bas de tenue des deux portraits et les poses debout sont adaptés ; aucune certification 1:1 ni animation complète.

`selectEarthRasterHumanV12` admet Sylvia uniquement en C01/index 0 et Boy en C08/index 7, debout, immobiles et mains libres. Les dialogues natifs R01 et R31 utilisent effectivement ces images. Morrow est strictement un aperçu de catalogue : le moteur garde son pistolet WY en campagne, donc son image mains libres ne le remplace pas. Les gardes d’action, de marche, d’accroupissement, de conduit, de portage et de costume restent actives. Les sélecteurs ne changent aucune collision, statistique, sauvegarde ou étape de scénario.

La suite du module passe **1 252/1 252 tests**, dont **32 tests raster** (deux ajoutés pour les gardes et les vrais PNJ de dialogue). Le test d’intégration de succession attend encore la réconciliation du reçu du fichier partagé `scripts/verify-public-release-v86.mjs` ; ses autres quinze cas passent. Le lot ne convertit pas cette attente en réussite globale.

La construction séparée produit **43 fichiers, 23 modules JS et 18 PNG**. Le contrôle Chromium HTTP passe **11 vérifications DLC**, avec `--skip-title` déclaré : sauvegardes, mouvement clavier, aller-retour réel R01/R02, pause, export/import, chargement des 18 images, sept attentes de catalogue et menu mobile. La scène Zoo provient d’une fixture visuelle déclarée. Le run complet demeure échoué parce que le contrôle suivant du fichier autonome est refusé par la politique Chromium (`file://`, `ERR_BLOCKED_BY_ADMINISTRATOR`). Cette restriction n’a pas été contournée ; la production du HTML autonome ne certifie pas son ouverture locale. Un premier essai à zéro vérification, avec une différence des octets de fixture au titre, reste conservé comme échec de cause non établie ; une vérification isolée et la reprise avec le même code conservent les octets.

Deux parcours Chromium ciblés supplémentaires observent les nouveaux PNJ : scènes initialisées séparément par `__EARTH_QA.loadRoom('R01'/'R31')`, chapitres précédents déclarés terminés uniquement pour l’accès aux scènes, puis approche par de vraies touches et dialogue ouvert par E. Les deux PNG sont réellement dessinés et les objectifs ne changent pas à la seule ouverture du dialogue. Quatre captures sont relues. Ce sont deux parcours de rencontre préparés, pas une traversée intégrale de campagne. Les rapports actuels sont consignés dans `qa/browser-report.json` et `qa/test-report.json`, sous `continuation20261202`, sans transfert des preuves CI historiques à quinze images.


## Deuxième passe du 2 décembre 2026 — catalogue Smee, Slightly, Tootles

Le lot part de `2b45e222`. Trois PNG individuels complètent le catalogue natif de silhouettes, désormais à **21 images cumulées et 12 personnages disposant d’une image** ; **13 personnages sans PNG individuel** restent ouverts. Les trois originaux sont conservés sans retouche et référencés par SHA-256. Les portraits officiels FX documentent les visages, le groupe officiel D23 documente les combinaisons grises. La pose latérale, les poches occultées, les coutures, les bottes et la vue opposée sont adaptés. Un halo faible de l’alpha natif peut rester visible. La revue indépendante de Smee n’attribue aucune ressemblance 1:1.

Ces personnages n’ont ni tâche talk ni rôle jouable dans les données actuelles. La nouvelle garde `cataloguePreview` n’est émise que par le sélecteur d’aperçu : les **24 combinaisons rôle/chapitre ordinaires** ne sélectionnent aucune de ces images. Déplacement, action, accroupissement, portage, conduit bas, équipement incompatible, tenue initiale et erreur de chargement gardent le rendu historique. Aucun PNJ ou dialogue n’est inventé pour promouvoir les PNG hors catalogue.

Validation ciblée : **34/34 tests raster**, puis **6/6 contrôles sélectionnés d’admission, route de développement, intégrité de l’archive, dérivé, sortie portable déterministe et refus de lien symbolique**. Le filtre de noms est explicitement déclaré dans le manifeste : il ne constitue pas une nouvelle exécution complète de la suite d’intégration. La construction réellement produite contient **46 fichiers, 23 modules JavaScript et 21 PNG**.

Le parcours Chromium du dérivé passe **six contrôles**, sans observateur QA ni fixture de sauvegarde injectée : depuis le titre, ouverture du vrai menu de références puis de l’onglet Silhouettes ; trois nouveaux PNG chargés et dessinés par le chargeur natif ; six captures de cartes desktop/mobile relues ; aucun octet de stockage écrit depuis le catalogue de titre ; lancement d’une campagne neuve, déplacement aux flèches, pause, réouverture du catalogue, puis retour au jeu. L’export natif constate x=247,485 après le déplacement, contre x=120 à l’origine. Les sauvegardes restent inchangées pendant la consultation ; à 390 px, les cartes restent dans le panneau. Aucune exception JavaScript ni ressource applicative échouée. Ce parcours valide les aperçus et leur accès ; il n’ajoute aucune preuve de PNJ, de campagne entière, d’allers-retours hôte ou d’ouverture portable `file://`.

Trois essais préparatoires du nouveau pilote restent conservés : un sélecteur trop large (HUD inerte et titre), une comparaison ignorant la mise en majuscules CSS, puis un mauvais nom d’action de briefing. Leurs zéro, un et trois contrôles acquis ne sont pas transformés en succès complets ; le pilote corrigé passe les six contrôles sur le même code du produit. Le manifeste `verification.continuation20261202LostBoys` consigne les commandes, les empreintes des journaux, les captures et la portée exacte.


## Troisième passe du 2 décembre 2026 — catalogue Siberian, Rashidi et Atom

Le lot part de `84962a3a`. Trois originaux PNG individuels sont intégrés sans retouche : **24 images cumulées, dont 15 silhouettes humaines**, et **10 personnages encore sans PNG individuel**. Les portraits de la galerie officielle FX attestent les visages et les hauts de tenue. Le bas des vêtements, les chaussures, la pose latérale, les parties masquées et la vue opposée restent adaptés ; le faible halo d’alpha natif est conservé. Aucune ressemblance 1:1 n’est certifiée. La source et le prompt exact de chaque génération sont consignés dans `generation-ledger.json`.

Les trois ressources sont réservées au véritable catalogue de silhouettes, avec le drapeau d’aperçu et le costume FX correspondant. La locutrice Siberian de la tâche scan AE-06/R06 reste une console dans le moteur ; elle ne devient pas un corps PNJ. Rashidi et Atom n’ont aucune tâche talk. Un test du rendu natif R06 utilise une fixture Node explicitement préparée, observe la console et refuse les trois images. Les **24 combinaisons ordinaires rôle/chapitre** restent rejetées ; action, mouvement, équipement incompatible et erreur de chargement préservent les dessins de secours. Aucun consommateur de campagne n’est inventé.

La validation ciblée passe **36/36 tests raster** et **6/6 contrôles sélectionnés d’admission, route de développement, intégrité de l’archive, dérivé, sortie portable déterministe et refus de lien symbolique**. Le filtre de noms est consigné dans le manifeste : la suite complète d’intégration n’est pas déclarée rejouée. Le dérivé construit contient **49 fichiers, 23 modules JavaScript et 24 PNG**.

Le parcours Chromium sur ce dérivé passe **sept contrôles** avec un stockage isolé neuf, la route normale sans observateur QA et aucune fixture de sauvegarde ou de PNJ injectée. Les vrais boutons du titre et de la pause ouvrent Références puis Silhouettes ; les trois nouveaux PNG sont chargés et dessinés par le chargeur de production. Les cartes portent les indications de référence adaptée et de bas de tenue adapté. Six captures desktop/mobile sont conservées ; les cartes restent dans le panneau à **390 px**. Le catalogue du titre n’écrit pas de sauvegarde.

Une campagne neuve démarre par le menu natif, puis un déplacement réel aux flèches porte x de 120 à **243,7725**. La pause et le retour au catalogue ne modifient pas la progression. Après export, véritable rechargement de la page et action native Continuer, la salle R01, la position et les objectifs sont identiques ; les trois aperçus se rouvrent. Aucune exception JavaScript ni ressource applicative échouée n’est observée. La source, les empreintes des journaux, les captures et la déclaration exacte du parcours figurent sous `verification.continuation20261202FXPortraits` dans `manifest.json`. Cette passe ne certifie ni toute la campagne, ni les allers-retours vers l’hôte, ni l’ouverture autonome `file://`. Les reçus précédents gardent leur portée et leurs limites.


## Quatrième passe du 3 décembre 2026 — catalogue Yutani, Zaveri et Rahim

Base `cea3d4ba0c284923d89f3f35d504f96e38c1506f`. Trois originaux RGBA sont copiés intacts : **27 PNG au total, 18 humains et sept personnages encore sans PNG individuel**. Yutani est documentée par son portrait officiel FX ; Zaveri et Rahim par les photos identifiées de la galerie FX de l’épisode 5. L’alt FX « Zaverni » est consigné sans renommer le rôle `zaveri`.

Les trois aperçus requièrent le catalogue et la tenue FX du bon personnage ; les 24 combinaisons ordinaires rôle/chapitre ne les sélectionnent pas. Zaveri nommée dans AE-63/R63 reste la voix d’une tâche field avec console native de hauteur 85 ; aucun corps de PNJ n’est ajouté. Yutani et Rahim n’ont pas de tâche talk. La fixture Node R63 est préparée explicitement ; elle ne vaut pas parcours navigateur jusqu’à cette salle. Les actions, armes incompatibles, erreurs d’image et dimensions invalides conservent le dessin existant.

Les jambes, chaussures, parties masquées et vues opposées restent adaptées. Le regard de Yutani, la pose calme sans chalumeau et la ceinture simplifiée de Zaveri, les insignes et la typographie du nom de Rahim ne sont pas certifiés 1:1. L’alpha natif conserve un faible halo sur fond contrasté ; aucune retouche n’est effectuée. Les trois sources et les six cartes natives desktop/mobile ont été relues ; une génération ne certifie pas la ressemblance.

Validation ciblée : **38/38 tests raster**, puis **6/6 contrôles sélectionnés d’admission, route de développement, intégrité de l’archive, dérivé, portable déterministe et refus de lien symbolique**. Le filtre exact figure dans le manifeste ; aucune nouvelle exécution complète des suites communes n’est revendiquée. Le dérivé construit contient **52 fichiers, 23 modules JS et 27 PNG**.

Le parcours Chromium du dérivé passe **sept contrôles**, sur la route normale sans observateur QA et sans fixture de sauvegarde ou de PNJ injectée. Les vrais menus titre/pause ouvrent Références puis Silhouettes ; les trois nouveaux PNG sont chargés et dessinés. Le catalogue du titre n’écrit aucun stockage ; celui de pause conserve la progression. Après démarrage réel et déplacement au clavier, le joueur passe de x120 à **244,605**. Export natif, rechargement réel puis Continuer conservent R01, le joueur et les objectifs. Les trois aperçus se rouvrent et les cartes restent dans le panneau à **390 px**. Aucune exception JavaScript ni ressource applicative échouée.

Ce contrôle porte sur l’accès au catalogue, le déplacement réel et la reprise de profil ; il ne certifie ni la campagne complète, ni le trajet hôte, ni l’ouverture autonome `file://`. Les empreintes et limites sont dans `verification.pass4_20261203` du manifeste ; les preuves précédentes gardent leur portée. Les journaux de préparation restent conservés : le premier test de fixture attendait 98 au lieu de 85 et le manifeste n’était pas encore actualisé ; les premiers contrôles d’admission précédaient l’ajout des trois chemins par root. Ces essais ne sont pas présentés comme des validations finales.


## Cinquième passe — Clem et Teng

Base `ad140b3aad99bdf37313a1e7b2d94d4b2c504cb6`. Deux originaux image_gen RGBA sont copiés intacts : **29 PNG, 20 humains et cinq personnages encore sans PNG individuel** (`chibuzo`, `shmuel`, `malachite`, `petrovich`, `sullivan`). Les clichés de la galerie officielle FX de l’épisode 5 identifient Clem à droite de Morrow et Teng à gauche face à Morrow. Aucun personnage n’est attribué depuis l’ordre seul d’une légende de groupe.

Clem conserve sa chemise grège retroussée et son gilet olive ; ses écussons sont simplifiés. Teng conserve son crâne chauve et sa veste marine à col brun ; la construction frontale, les poches, poignets et ceinture de veste masqués sont adaptés. Pose debout, jambes, chaussures, dos et vues opposées des deux personnages restent adaptés. Les halos alpha natifs sont conservés sans retouche, les visages ne sont pas certifiés et aucun `exact:true` n’est acquis.

Les aperçus exigent le catalogue, leur tenue FX propre, des mains vides et une pose idle. Les 16 combinaisons ordinaires rôle/chapitre les refusent. Les 70 salles n’ont aucune tâche nommant Clem ou Teng ; aucun corps ni dialogue n’est ajouté. Les erreurs de chargement, dimensions invalides, actions et équipements incompatibles gardent les dessins historiques. La fixture Node R17/C05 préparée utilise le vrai moteur/rendu pour vérifier l’absence de ces corps et la pureté de l’état ; elle ne vaut pas parcours navigateur jusqu’au Maginot.

Validation : **40/40 tests raster** et **7/7 contrôles Chromium sur la route normale du module source** `/modules/alien-earth/v12/index.html`, sans observateur QA ni injection de sauvegarde ou de PNJ. Les vrais menus titre et pause ouvrent Références/Silhouettes ; les deux PNG sont chargés/dessinés, le catalogue n’altère pas la sauvegarde et les quatre cartes desktop/mobile sont inspectées. Une campagne neuve démarre par le menu, puis le clavier déplace le joueur de x120 à **247.48499999999999**. Export natif, vrai rechargement et Continuer conservent R01, le joueur et les objectifs. Les cartes restent dans le panneau à 390 px ; aucune exception JavaScript ni ressource applicative échouée.

Aucun contrôle global, dérivé de distribution, sortie autonome `file://`, trajet hôte ni campagne complète n’est revendiqué. Root possède les gates partagés ; deux chemins exacts sont proposés dans le patch de travail, sans modification de ces gates par ce lot. Les empreintes et le périmètre des reçus sont sous `verification.pass5_20261203` ; les résultats historiques restent identifiés comme tels.


## Sixième passe — groupe du Maginot

Trois originaux ImageGen complètent le catalogue : **32 PNG, dont 23 silhouettes humaines ; deux personnages restent sans PNG individuel : petrovich et sullivan**. La photographie FX de l’épisode 5 fournit les hauts de tenue. Les légendes spatiales de la photo Patrick Brown/FX, vérifiées dans le Los Angeles Times et Fangirlish, identifient explicitement Malachite à gauche, Chibuzo au centre et Shmuel à droite. Elles lèvent la réserve de la passe précédente sur les deux positions latérales.

Chibuzo porte la chemise olive, Malachite la veste olive et l’écharpe claire, Shmuel la veste camel et les lunettes relevées. Les poses debout, jambes, chaussures, dos et vues opposées restent adaptés ; les cheveux, petits écussons, bretelles et détails masqués ne sont pas certifiés. Les originaux alpha sont conservés sans retouche. Aucun `exact:true` ni acteur de monde n’est ajouté. Les aperçus exigent le catalogue, la tenue propre et des mains libres ; actions, mauvais costume, chargement absent et dimensions invalides conservent le rendu natif.

La recette ciblée passe **43 tests raster et quatre tests de persistance**, avec les trois tenues propres, deux orientations, 24 exclusions de monde et les replis de chargement, décodage, dimensions et dessin. Le parcours natif source passe **sept contrôles**, avec **six captures desktop/mobile**. Une campagne neuve parcourt réellement x120→243,75 au clavier ; export, recharge de page et Continuer conservent le joueur et les objectifs. Le catalogue laisse le stockage intact. Shmuel reste la voix de la tâche field/console native de R64, sans nouveau corps ; aucun des trois rôles n’a de tâche talk.

Les contrôles courants et limites figurent sous `verification.pass6_20261203`. Aucun build global, trajet hôte, campagne complète ni distribution autonome file:// n’est validé ici. Le manifeste SHA V11 historique reste inchangé ; les 32 empreintes actuelles sont celles du manifeste de production. Les reçus précédents gardent leur portée.


## Sixième passe — Petrovich, quatrième original

État courant : **33 PNG, dont 24 silhouettes humaines ; Sullivan seul reste sans PNG individuel**. Le gros plan de la [scène d’ouverture FX](https://www.fxnetworks.com/shows/alien-earth/video-extras/video/689cdaf346e0fb00018e39be) à **260,000 s** porte la bande de poitrine **PETROVITCH** lisible. Ce marquage établit l’identité sans déduction de visage ou d’âge ; le nom de rôle `petrovich` reste celui du catalogue existant. La chemise grège, les poches, la moustache et l’écusson sont documentés par ce plan partiel.

Le sprite demeure un **aperçu de catalogue**, mains libres et tenue propre. Aucun nouveau corps, dialogue ou objectif n’est ajouté au monde. Pose debout, pantalon, chaussures, dos et vue opposée sont adaptés. Couleurs sous l’éclairage du plateau, visage, coupe masquée et glyphes des petits insignes ne sont pas certifiés. Le halo alpha léger de l’original est conservé sans retouche ; aucune fidélité 1:1 n’est revendiquée. Les règles, identifiants et sauvegardes existants sont conservés.

Les anciens **43 tests raster** ont été rejoués sur cet ajout, puis la suite enrichie passe **46/46** ; les **quatre tests de persistance** sont également rejoués. Le parcours natif source passe **sept contrôles et huit captures** pour Chibuzo, Malachite, Shmuel et Petrovich sur desktop et à 390 px : clavier, export, reload/Continuer et catalogue sans mutation du stockage. Les quatre PNG restent exclus des 32 combinaisons ordinaires rôle/chapitre.

Validation courante : `verification.pass6Petrovich_20261203` dans le manifeste. Le reçu antérieur des trois premiers PNG garde sa portée historique. Aucun build global, trajet hôte ou file:// n’est validé ici.


## Septième passe — Curly dans sa tenue de Neverland

Le catalogue de production contient **34 PNG, dont 25 silhouettes humaines pour 24 rôles distincts** : Curly dispose de deux tenues. Sullivan reste sans PNG individuellement attribué. Les 33 originaux précédents sont conservés sans retouche.

Le nouveau tee-shirt et pantalon marine de Curly proviennent de la photographie de presse FX de l’épisode 4, explicitement légendée dans [l’entretien de la costumière](https://www.motionpictures.org/2025/09/costume-designer-suttirat-anne-larlarb-on-dressing-scorching-corporate-controlled-future-in-alien-earth/). La pose debout, les jambes, chaussures, vues opposées et détails masqués sont adaptés. L’emploi sur la scène existante R21/C06 est une adaptation de tenue, pas une certification du costume d’un plan E06.

Le sprite remplace seulement l’idle du **PNJ Curly déjà présent en R21, tâche AE-21, chapitre index 5**. Il exige ce contexte natif précis. Le costume de sauvetage C03 reste séparé et le joueur n’est pas remplacé. Aucun corps, dialogue, objectif, récompense ou volume physique n’est ajouté. Le repli Canvas garde les actions et les chargements refusés. Aucun `exact:true`. Validation courante : `verification.pass7_20261203`.

Validation PASS7 ciblée rejouée : **49 tests raster + 4 de persistance**, dont les 46 anciens raster rejoués, puis **16 contrôles navigateur source et 7 captures**. Bureau et 390 px : déplacement clavier, interaction E, choix existant AE-21, export, rechargement/Continuer, conservation du catalogue de sauvetage et repli sous échec HTTP503 déclaré. Les comparaisons de chargement utilisent des doubles Image déclarés ; le parcours natif utilise un profil initial C06/R21 importé par l’interface et ne force ensuite aucun acteur, résultat ou horloge. Les 33 anciens PNG et lignes de manifeste sont conservés. Aucun build global ni parcours complet de campagne revendiqué.


### Synchronisation commune finale de la voix — 10 décembre 2026

Après le raccord anglais Blackout appliqué par la coordination principale, les **deux** modules de voix Earth ont été recopiés exactement depuis leurs sources communes. Le graphe/portable est reconstruit : **65 fichiers, 25 modules, 38 PNG**. Les deux copies du paquet construit correspondent également aux sources ; une corruption isolée d’un octet de chacune est refusée par le vrai builder dans deux fixtures de fichiers distinctes.

Sur cette révision et avec les deux garde-côtés finales, **1 273 tests de module, 11 contrôles HTTP et huit contrôles Chromium ciblés passent**. La fixture positive de la Mouche commence désormais en récupération droite native de 1,1 seconde : l’ancienne attente en patrouille avait pris le côté gauche au premier tick et le PNG était correctement resté non demandé. Cet échec de fixture est conservé, sans mutation du moteur après entrée ni garde relâchée. Les dernières preuves additives sont dans `verification.voiceSyncFinal_20261210` du manifeste et du reçu PASS8 ; les anciennes empreintes et le refus administrateur `file://` restent historiques.

La sélection de six contrôles d’intégration conserve cinq réussites et un échec au manifeste partagé AVP en cours de modification ; le contrôle global de succession attend le gel et le replay de la coordination. Il n’est pas transformé en réussite Earth globale. Aucun nouveau runtime ni asset n’est ajouté après cette synchronisation.
