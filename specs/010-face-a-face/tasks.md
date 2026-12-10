# Tâches : face-à-face sans tir (spec 010)

- [x] T001 Règles pures et validation des entrées (`confrontation-state-v188.js`)
- [x] T002 Entrée Halloran au quai (7 clauses, FR/EN) et entrée CASSIUS S2 (5 consignes, FR/EN) (`confrontation-entries-v188.js`)
- [x] T003 Registre, lecture des pièces depuis le dossier, sauvegarde additive `storyCampaignV188.confrontationsV188`, reprise (`confrontation-v188.js`, `story-campaign-v188.js`)
- [x] T004 Acte V : action `'audience'`, issue → `act5.standoff`, repli Q4 A (`story-act5-v188.js`)
- [x] T005 Présentation Canvas + DOM, clavier, souris, toucher, Échap bloqué, mouvement réduit, sans limite de temps par défaut (`confrontation-ui-v188.js`)
- [x] T006 Raccordement de la table tactique et du panneau de l'Acte V (`app.js`)
- [x] T007 Coque hors ligne, admission des sources, suite déclarée, QA déclarée
- [x] T008 Tests Node (`verify-confrontation-v188.mjs`) et parcours Chromium (`qa-confrontation-v188.mjs`)
- [x] T009 Bible (§5.6, §5.11, §7.2), audit de contenu, questions au propriétaire (Q-010-1 à Q-010-4)
- [x] T010 Raccorder l'interrogatoire de CASSIUS en S2 (lot des niveaux de la station, spec 009) — fait : ouvert au cœur de CASSIUS après la relance du réacteur, avant la décision existante ; l'issue n'ajoute que la dernière réponse de CASSIUS au texte de la décision
- [ ] T011 Effet de l'issue de CASSIUS sur la décision existante (Q-010-2) — en attente du propriétaire
- [x] T012 Deux originaux adaptés au projet pour les portraits de Halloran et du cœur de CASSIUS (V192, PASS7) : identité/slot exacts, liaison CRT, anneau et œil pulsant natif, repli sur primitives pendant chargement/erreur, fermeture avant décodage, mouvement réduit. Deux parcours Halloran par import et vrais gestes/reload ; CASSIUS vérifié via ses véritables UI/états dans une fixture déclarée, sans parcours complet de S2. Preuve : `docs/development/CONFRONTATION_ART_V192_PASS7_20261203.json`. Visage et détails mécaniques restent des propositions artistiques, aucune fidélité franchise1:1 ni validation humaine revendiquée.
- [ ] T013 Voix des répliques — ouvert
- [x] T014 Troisième entrée (2026-11-23) : débat `ship-bioforge-care` de la quête « Ce qu'on garde en vie » ; extension additive du format (arguments propres `ownPieces`, portrait du témoin, libellés d'issue), entrées Halloran et CASSIUS inchangées
- [x] T015 Deux originaux de projet BISHOP-9 et Inez Harlow (V193, PASS8), limités aux slots speaker/witness du débat Bioforge. Voyant pulsant natif, repli indépendant, décodage tardif/fermeture et mouvement réduit conservés. Source :28 contrôles Node et23 contrôles de vraie UI native préparée / six captures, migration JSON et reload dédiés; aucun parcours complet du hub/Bioforge revendiqué. Visages et petits détails restent des propositions, sans certification franchise1:1. Voix T013 et présence physique en galerie restent ouvertes. Preuve : `docs/development/BIOFORGE_PORTRAITS_PASS8_20261210.json`.
