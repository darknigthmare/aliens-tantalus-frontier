# Tâches : voyage interstellaire et carte du ciel

## Ce lot

- [x] T001 Table de positions séparée, secteurs, systèmes, distances en années-lumière (`src/star-chart-v188.js`)
- [x] T002 Durée selon la distance et vitesse citée ; coût en carburant par une seule fonction (`jumpFuelCostV188`) ; ligne principale testée contre le stock de départ
- [x] T003 Routes : saut libre, couloirs et escales, portée du réservoir, zones fermées ; raisons et marche à suivre en français et en anglais pour chaque refus
- [x] T004 Carte des secteurs (zoom, déplacement, clavier, souris, toucher) et vue rapprochée du système ; téléphone : étiquettes courtes et fiche en bas d'écran
- [x] T005 Six repères de la franchise avec fiche d'archive (documenté, adapté, à définir, source)
- [x] T006 Séquence de saut complète, courte et « réveil en cours de route » ; réglage « Sauts : toujours la séquence complète »
- [x] T007 Six réveils en cours de route : quatre cartes de choix, deux joués à bord ; tirage déterministe par sauvegarde
- [x] T008 Conséquences du temps : résumé des mondes à l'arrivée, dates et journal de bord, vieillissement (trois répliques), vivres
- [x] T009 Arrivée : rapport de veille de MU/TH/UR, vue orbitale ; monde en orbite derrière le titre
- [x] T010 Table de navigation sur la passerelle, commentaire de la navigatrice, caisson en baie cryogénique
- [x] T011 Sauvegarde additive `voyageV188`, reprise à chaque étape, ancien compte à rebours conservé
- [x] T012 Lanceur de développement : carte, vue système, repère, table, caisson, six réveils, arrivée, vue orbitale ; les trois séquences avec les cinématiques
- [x] T013 Suite `scripts/verify-voyage-v188.mjs` (`test:voyage:v188`) ; QA Chromium `scripts/qa-voyage-v188.mjs` (bureau et téléphone)
- [x] T014 Bible §13.6 et §13.8, audit, questions du propriétaire, spec 011 T108
- [x] T022 **Pose allongée** : à E devant le caisson, le sprite du hub (costume du joueur) se couche sur la capsule (1,1 s, pivot aux pieds, 0,3 s en mouvement réduit) avant la séquence et se relève après (1 s) ; aucune marche ni interaction pendant la pose ; rien n'attend un hub en pause ou une autre salle (`beginPodPoseV188`, `hub-voyage-v188.js`). Pose obtenue par rotation du sprite existant : aucune planche « allongé » dessinée.
- [x] T031 **Repères sur téléphone** : les six fiches d'archive sont dans une bande sous la carte (cibles de 44 px) ; depuis le 2026-11-28 les épingles sont aussi sur la carte.
- [x] T032 **Carburant rendu par mission** (autre lot : +2 par mission, plafond 64, sortie 4) : la ligne principale (18 de sauts + 16 sorties) reste payable, point le plus bas 12, fin 14, même si tous les sauts précèdent les sorties ; trois sorties ratées restent payables (test).
- [x] T033 **Départ au-dessus de Cocyte** (décision V-1 du 2026-11-28) : `createDefaultSave` place le Tantalus au-dessus de Cocyte ; le saut vers Acheron reste possible ; les sauvegardes existantes gardent leur orbite (`scripts/verify-voyage-decisions-v188.mjs`, QA A).
- [x] T034 **Sites d'atterrissage raccordés** (décision V-7 « 1 et 2 ») : catalogue `src/landing-sites-v188.js` (deux sites par gabarit, réservés aux nœuds qui tiennent la zone sûre), lecture au lancement (`landingSiteRuntimeV188`, option `landingSiteV188` d'`engine.start`), point d'arrivée et checkpoint d'insertion au site, toutes les vagues placées derrière la zone sûre de 900 px depuis le site, distance à l'objectif affichée dans la vue orbitale. 483 missions sur 527, dont C1 et C3 ; un seul site, raison consignée, pour C2, C4, S1-S4, les niveaux dédiés des arcs 2-3 des Reines et QZ-17 (`scripts/verify-landing-sites-v188.mjs`, QA B et C).
- [x] T035 **Passager clandestin** (décision V-5) : PNJ en baie véhicules et quête « La caisse du quai 4 » (règles de `crew-quests-v188.js`), ou débarquement et message au trajet suivant ; champ additif `voyageV188.stowaway` (`src/voyage-stowaway-v188.js` ; suite et QA D). Dessiné en primitives (`voyage-stowaway-npc`).
- [x] T036 **Carte sur téléphone** : même carte que sur ordinateur, pincer et glisser, fiche en bas d'écran conservée, le geste ne sélectionne aucun monde ; clavier et souris inchangés (QA E, 390×844 tactile).
- [x] T037 **Lanceur** : `voyage-stowaway-aboard`, `voyage-stowaway-ashore`, `voyage-landing-contract`, `-planet`, `-ship`, `-c1` (injections déclarées : réveil forcé, messages délivrés, site choisi) ; `devtools/` garde neuf fichiers.

## Reste (non fait dans ce lot)

- [ ] T020 **Sites d'atterrissage, suite** : raccordés le 2026-11-28 (T034). V-7b fait le 2026-11-29 (T035). Reste : un troisième site par gabarit (V-7c : aucun nœud ne tenait la zone sûre), et les secondes entrées encore en question (V-7d QZ-17, V-7e 3.1 et S2).
- [x] T035 **Secondes entrées des niveaux dédiés** (décision V-7b du 2026-11-29) : S4 par le sas de service arrière (collier d'arrimage, sas extérieur et cloison arrière à E) et 2.1 par la plate-forme d'envol (UD-4L, volet est) ; checkpoints par phase, zone sûre de 900 px et 4 s de grâce inchangés ; raisons du site unique mises à jour pour les autres (QZ-17 : point d'entrée seul, aucun fichier de QZ-17 modifié). `scripts/verify-second-entries-v188.mjs`, `scripts/verify-landing-sites-v188.mjs`, QA `scripts/qa-aftermath-entries-v188.mjs` (entrées `voyage-landing-s4`, `voyage-landing-relais`).
- [ ] T021 **Art, partiellement livré** : les cinématiques utilisent le Tantalus existant pour le départ et la traversée (réemploi sans nouvelle copie), un châssis de cryocabine V190 et un cadre de verrière V191 générés et raccordés aux plans natifs (`src/voyage-art-v190.js`, `src/voyage-canopy-art-v191.js`, `src/voyage-cinematics-v188.js`). Les superpositions, le dormeur, le verre, le givre et le temps restent natifs ; cartes, systèmes, orbites, projection de la table de navigation, contacts et autres emplacements ci-dessus restent à illustrer. Preuves distinctes : `docs/development/BIBLES_CONTINUATION_PASS5_20261203.json` (lot `voyage-art-v190`) et `docs/development/BIBLES_CONTINUATION_PASS6_20261203.json` (lot `voyage-canopy-v191`). La fidélité franchise 1:1 reste ouverte. La table physique de navigation V192 est désormais illustrée sur le pont natif, avec projection et contacts conservés (`src/voyage-navigation-art-v192.js`, preuve : `docs/development/VOYAGE_NAVIGATION_V192_PASS7_20261203.json`). Elle reste une adaptation originale, sans certification 1:1.
- [ ] T023 **Passager clandestin, art** : sa suite est faite (T035) ; il reste cherché sans annexe ni matrice CCTV et dessiné en primitives, sans planche ; il n'est pas une recrue de mission.
- [ ] T024 **Alerte de pont** : la crise du hub est celle du système existant (un synthétique hostile) ; elle n'a pas de mise en scène propre.
- [ ] T025 **Contrats** : la simulation existante ne fait pas évoluer de contrats ; le résumé d'arrivée rapporte infestation, stabilité, alertes et routes ouvertes.
- [ ] T026 **Trajets de plus de 30 jours** : la date avance de toute la durée ; la simulation existante n'applique que 30 jours aux mondes par appel.
- [ ] T027 **Vieillissement** : trois répliques seulement (navigatrice, messages d'Adèle Sarrazin, rapport de veille) ; aucune conversation du hub ne change, aucun âge n'est affiché sur les fiches.
- [x] T028 **Téléphone** : fait le 2026-11-28 (T036) ; la bande des repères (T031) reste sous la carte.
- [x] T029 **Position de départ** : fait le 2026-11-28 (T033).
- [ ] T030 **QA des autres lots** : les trois QA (`qa-colony-crew-v188.mjs`, les deux de « La Saison des Reines ») passent par le crochet `__ATF_VOYAGE_V188__.sleep` puis ferment le rapport de veille de MU/TH/UR par un clic, comme le joueur. Rejoués : Saison des Reines 35/35 et arcs 46/46. `qa-colony-crew-v188.mjs` s'arrête avant le saut, à l'injection de fin de C1 (« ENTREPÔT NON CONFINÉ » : exigence de la mission de colonie, hors de ce lot) ; sa partie voyage n'a pas été rejouée.
