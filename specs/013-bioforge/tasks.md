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
- [ ] T102 Galerie d'observation praticable : exige d'agrandir le monde (validateurs V87 et V132 bornés à 2880 px) et une migration de sauvegarde.
- [x] T103 Quête `ship-bioforge` « Ce qu'on garde en vie » (décision du 2026-11-23) : débat Inez / BISHOP-9 joué comme face-à-face sans tir (entrée `ship-bioforge-care` de la spec 010), choix de conservation enregistré dans `crewQuestsV188`, protocole affiché au stockage froid et sous la file d'admission, accès narratif à la Bioforge (conservé pour les sauvegardes qui l'ont déjà utilisée). Bible §8.6.
- [x] T108 Inez et BISHOP-9 visibles dans la galerie d'observation, portraits du débat tirés de leur planche (2026-12-26). Voix : non faites (enregistrement humain).
- [ ] T109 Effet de jeu du protocole sur les règles de session, s'il est souhaité (question B7) : aujourd'hui texte, loyauté, stress et recherche seulement.
- [x] T104 Reprise exacte pendant la sortie (PASS3) : rechargement réel `SaveSystem` de la position, des ressources et de la décontamination partielle ou terminée ; franchissement et retour au hub persistés une seule fois (`scripts/verify-bioforge-lab-v188.mjs`, QA `scripts/qa-bioforge-lab-v188.mjs`). Le checkpoint reste additif à `runtimeV81` et ne crédite aucun temps hors ligne ; une fermeture brutale sans événement de cycle de vie peut perdre les dernières 0,5 s. Preuve : `docs/development/BIBLES_CONTINUATION_PASS3_20261202.json`, lot `bioforge-egress` (198 tests Node, 40 contrôles sur le build statique de cette passe).
- [x] T105 Lisibilité mobile du canvas V251 : cadrage dédié à 390 px (marine ≈ 55 px CSS), HUD 12 px, visée inverse et rotation sans recouvrement. QA Chromium à 390×844/DPR 2 et 1366×768, pause, sas et rechargement ; appareil physique non testé.
- [x] T106 Son des cycles : sas, douche de sortie, incinérateur (`src/bioforge-lab-sound-v188.js`, synthèse du projet, 2026-12-26). Écoute humaine à faire.
- [ ] T107 Escalade des échelles par l'opérateur (les passerelles restent réservées aux spécimens).

## Variantes de référence : extensions Trials et BIOFORGE V252

- [x] T110 Passe visuelle des 22 variantes : détails distinctifs revus, appendices de Hatsuné Born lissés, quatre tubes dorsaux de Tactical/Revenant rétablis, quatre ailes de la Queen contrôlées. Adaptations générées ; aucune certification globale 1:1.
- [x] T111 22 atlas dédiés et 88 poses de déplacement/vol : ondulation, marche bipède/quadrupède, articulations mécaniques et battement des ailes. Stature native et replis sur la source conservés.
- [x] T112 Trois piqués aériens distincts : anticipation, contact, garde et récupération vulnérable, coûts et horloges propres ; sauvegardes V251 admises.
- [x] T113 Évasion BIOFORGE dans Trials > Opérations : trois vagues, terminaux physiques, finales King Red / Queen quatre ailes, prêt des 22 sujets limité à ces parcours, reprise et prime unique.
- [x] T114 Équilibrage des 22 sujets sur 264 manches avant et après : puissance/vitesse/portée retouchées pour 14 profils, PV maximums, prix et géométries conservés. Bilan : `docs/forge/xeno-trials/reference-production-v252.json`.

## Variantes de référence en combat et opérations BIOFORGE V253

- [x] T115 Relier 22 planches de combat aux attaques, parades, blessures et chutes. Les 264 poses complètent les 88 poses de déplacement. Les volants descendent au lieu de bloquer en duel.
- [x] T116 Ajouter la comparaison synchronisée des 16 poses à la silhouette au repos, le zoom et les pixels natifs. Inventaire des repères anatomiques, empreintes et parties extrapolées dans `docs/forge/xeno-trials/reference-actions-v253.json`. Fidélité aux originaux non certifiée.
- [x] T117 Distinguer les trois phases du King Red et de la Queen à quatre ailes. Conserver l’attaque annoncée, le délai de réaction et la fenêtre de riposte à la reprise.
- [x] T118 Animer les contournements serpentins, charges quadrupèdes, relais des robots et piqués. Ajouter 44 techniques de contact et permettre l’entraînement des 22 modèles, y compris les trois volants.
- [x] T119 Proposer deux itinéraires de sabotage, deux sauvetages de capsule et deux extractions chronométrées. Vérifier les objectifs physiques, la reprise et la prime unique.
- [x] T120 Vérifier les enregistrements avant lecture et conserver les anciens duels divergents dans les archives. Tester trois vols V251 et une lecture compatible V252.
- [x] T121 Gérer deux doigts et la manette simultanément. Vérifier la déconnexion et le retour au neutre sous Chromium avec entrées simulées. Ajouter un diagnostic local accessible en pause.
- [x] T122 Proposer trois dispositions, la permutation des touches, les alertes contrastées et les effets réduits. Contrôler 21 vues sur sept formats.
- [x] T123 Charger les images à la vague, préserver les chutes et les ressources des duels hors ligne, comparer le premier groupe à froid à la V252.
- [x] T124 Relier six bruitages aux familles et au piqué dans Trials. Dans le laboratoire, déclencher un signal par amorce d’attaque sur le canal des effets. Mesures, conditions et procédure de vérification dans `docs/forge/xeno-trials/reference-field-tests-v253.json`.
- [ ] T125 Reproduire T121 et T122 sur téléphone et manette physiques. Aucun matériel de ce type n’était accessible dans l’environnement de validation.
- [x] T126 Guider les trois volants entre les passerelles de BIOFORGE avec 48 poses d’ailes repliées réservées au laboratoire. Vérifier cinq approches par sujet, le retour au vol déployé et la reprise de partie. Permettre aux trois grands attaquants de se rapprocher quand un obstacle bloque la frappe.
- [x] T127 Afficher la santé, le chargeur, la commande de recharge et le côté de la frappe dans le laboratoire. Vérifier la victoire en 14 tirs avec Obsidienne au clavier réaffecté et au tactile simulé. Relire le briefing et les noms des 22 sujets sur sept formats.
- [x] T128 Rendre reproductible la mesure de mémoire proportionnelle de Chromium sous Linux sur deux distributions autonomes et conserver les 14 relevés dans le rapport de terrain.
- [x] T129 Suspendre le combat dès l’arrivée d’un renfort sans silhouette. Réessayer uniquement l’image manquante après une coupure ou une image invalide. Vérifier la vague, les éliminations, les positions, les points de vie et le temps de jeu, y compris à faible cadence.
- [x] T130 Adapter les conseils à l’endurance restante, au vol et à la langue choisie. Sur les deux parcours avec Obsidienne, conserver les six annonces obtenues en combat et comparer au même instant attente, garde et recul. Vérifier les ouvertures de riposte puis les victoires sans modification des points de vie.
- [x] T131 Différer l’ouverture du menu de pause jusqu’au chargement du combat restauré. Retarder délibérément l’image de chaque boss, vérifier que le temps reste figé puis reprendre au premier appui tactile ou sur Start.
- [x] T132 Retirer le vainqueur de l’affichage dès la fin de sa sortie, même après un trajet de durée fractionnaire. Vérifier la dernière image avec le Gardien contre Prowler, la conservation du verdict et le paiement unique.
