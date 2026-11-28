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
- [x] T031 **Repères sur téléphone** : sous 760 px, les épingles restent masquées avec la carte, mais les six fiches d'archive sont dans une bande sous la carte (cibles de 44 px).
- [x] T032 **Carburant rendu par mission** (autre lot : +2 par mission, plafond 64, sortie 4) : la ligne principale (18 de sauts + 16 sorties) reste payable, point le plus bas 12, fin 14, même si tous les sauts précèdent les sorties ; trois sorties ratées restent payables (test).

## Reste (non fait dans ce lot)

- [ ] T020 **Sites d'atterrissage** : la vue orbitale propose le choix et l'enregistre (`landingSitesV188`, `selectedLandingSiteV188`), mais aucune mission du catalogue ne déclare plusieurs sites et le point d'arrivée en mission ne lit pas encore ce choix. À raccorder par les lots de niveaux (`campaign.landingSitesV188`, lecture au lancement).
- [ ] T021 **Art** : tous les dessins sont des substituts Canvas (`voyage-chart-backdrop`, `voyage-system-view`, `voyage-orbit-view`, `voyage-title-orbit`, `voyage-planet-disc`, `voyage-station-glyph`, `voyage-tantalus-orbit`, `voyage-navigation-table`, `voyage-wake-contact`, `voyage-cin-*`). Aucune image produite. Le disque du titre remplace l'image de planète existante par un substitut plus pauvre pour les mondes sans image.
- [ ] T023 **Passager clandestin** : cherché dans une salle du vaisseau (baie véhicules), sans annexe ni matrice CCTV ; son sort après le choix n'a pas de suite (ni recrue réelle, ni débarquement).
- [ ] T024 **Alerte de pont** : la crise du hub est celle du système existant (un synthétique hostile) ; elle n'a pas de mise en scène propre.
- [ ] T025 **Contrats** : la simulation existante ne fait pas évoluer de contrats ; le résumé d'arrivée rapporte infestation, stabilité, alertes et routes ouvertes.
- [ ] T026 **Trajets de plus de 30 jours** : la date avance de toute la durée ; la simulation existante n'applique que 30 jours aux mondes par appel.
- [ ] T027 **Vieillissement** : trois répliques seulement (navigatrice, messages d'Adèle Sarrazin, rapport de veille) ; aucune conversation du hub ne change, aucun âge n'est affiché sur les fiches.
- [ ] T028 **Téléphone** : grille d'étiquettes courtes rangée selon la carte ; pas de carte zoomable sous 760 px (les repères y sont en bande, T031).
- [ ] T029 **Position de départ** : une sauvegarde neuve place le Tantalus au-dessus d'Acheron (`WORLDS[0]`) alors que l'histoire s'ouvre au-dessus de Cocyte ; l'écran titre sans partie jouée montre Cocyte. Question posée au propriétaire.
- [ ] T030 **QA des autres lots** : les trois QA (`qa-colony-crew-v188.mjs`, les deux de « La Saison des Reines ») passent par le crochet `__ATF_VOYAGE_V188__.sleep` puis ferment le rapport de veille de MU/TH/UR par un clic, comme le joueur. Rejoués : Saison des Reines 35/35 et arcs 46/46. `qa-colony-crew-v188.mjs` s'arrête avant le saut, à l'injection de fin de C1 (« ENTREPÔT NON CONFINÉ » : exigence de la mission de colonie, hors de ce lot) ; sa partie voyage n'a pas été rejouée.
