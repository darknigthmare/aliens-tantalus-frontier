# Tâches : Bioforge, laboratoire de confinement

## Ce lot

- [x] T001 Audit de level design avec parcours réel depuis le hub, captures 1366×768 et 390×844 (`docs/development/BIOFORGE_AUDIT_V188.md`)
- [x] T002 Zones, accessoires nommés, interactions, cuves et rapports ; validation géométrique et d'accès (`src/bioforge-lab-layout-v188.js`)
- [x] T003 Stations `bioforge-control`, `bioforge-purge`, `bioforge-return` et cabine de sortie déplacées hors des battants de porte (`src/bioforge-level-v80.js`)
- [x] T004 Présentation en primitives : cloisons pleine hauteur, plafonds à hauteur humaine, signalétique, lumières, passerelles et échelles visibles, galerie d'observation, cuves, tableau d'admission, invites, HUD à droite, voile de premier plan allégé (`src/bioforge-lab-render-v188.js`)
- [x] T005 Liquide, bulles, brume, givre et braises par le pool VFX V188 ; type `bubble` et emplacement `liquid-bubble`
- [x] T006 Mixin `withBioforgeContainmentLabV188` ajouté en fin de chaîne : promenade sans session, sortie physique après purge, décontamination de sortie, interactions en lecture seule, aucune écriture périodique (`src/bioforge-lab-runtime-v188.js`, `src/bioforge-runtime-v80.js`)
- [x] T007 Raccordement de l'application : armement à l'ouverture de la vue, terminal demandé par la console, retour au hub par la porte, terminal réduit pendant la marche (`src/app.js`, `src/bioforge-ui-v80.js`)
- [x] T008 Terminal mobile sans chevauchement (`bioforge-v80.css`)
- [x] T009 Textes FR/EN (bloc relu du catalogue, delta Tantalus)
- [x] T010 Suite Node `scripts/verify-bioforge-lab-v188.mjs` (dans `test:priorities:v188`) et parcours Chromium `scripts/qa-bioforge-lab-v188.mjs` (`qa:bioforge:v188`)
- [x] T011 Mesure du coût de rendu avant/après dans la même scène
- [x] T012 Bible, audit de contenu, questions du propriétaire

## Reste (non livré, à ne pas déclarer terminé)

- [ ] T101 Images définitives des emplacements `bioforge-lab-*` et `liquid-bubble` (dessin Canvas). Les cuves montrent la créature réellement en file (2026-12-26).
- [x] T102 Galerie d'observation praticable (2026-12-26) : après la purge, échelle depuis la passerelle droite, sol derrière la vitre, Inez Harlow et BISHOP-9 répondent (E). Le monde garde ses 2 880 px ; aucune migration.
- [x] T103 Quête `ship-bioforge` « Ce qu'on garde en vie » (décision du 2026-11-23) : débat Inez / BISHOP-9 joué comme face-à-face sans tir (entrée `ship-bioforge-care` de la spec 010), choix de conservation enregistré dans `crewQuestsV188`, protocole affiché au stockage froid et sous la file d'admission, accès narratif à la Bioforge (conservé pour les sauvegardes qui l'ont déjà utilisée). Bible §8.6.
- [x] T108 Inez et BISHOP-9 visibles dans la galerie d'observation, portraits du débat tirés de leur planche (2026-12-26). Voix : non faites (enregistrement humain).
- [ ] T109 Effet de jeu du protocole sur les règles de session, s'il est souhaité (question B7) : aujourd'hui texte, loyauté, stress et recherche seulement.
- [x] T104 Reprise exacte pendant la sortie (PASS3) : rechargement réel `SaveSystem` de la position, des ressources et de la décontamination partielle ou terminée ; franchissement et retour au hub persistés une seule fois (`scripts/verify-bioforge-lab-v188.mjs`, QA `scripts/qa-bioforge-lab-v188.mjs`). Le checkpoint reste additif à `runtimeV81` et ne crédite aucun temps hors ligne ; une fermeture brutale sans événement de cycle de vie peut perdre les dernières 0,5 s. Preuve : `docs/development/BIBLES_CONTINUATION_PASS3_20261202.json`, lot `bioforge-egress` (198 tests Node, 40 contrôles sur le build statique de cette passe).
- [x] T105 Lisibilité mobile (2026-12-26) : caméra rapprochée jusqu'à ×1,75 sous 720 px d'affichage, bandeaux à leur taille. Vu en émulation Chromium, pas sur un téléphone réel.
- [x] T106 Son des cycles : sas, douche de sortie, incinérateur (`src/bioforge-lab-sound-v188.js`, synthèse du projet, 2026-12-26). Écoute humaine à faire.
- [x] T107 Échelles (2026-12-26) : W/S ou E après la purge ; fermées pendant un essai, où elles restent celles des spécimens.
