# Relecture de cohérence — segment REINES-MIRE-ANNEXES (2026-12-05)

Demande du propriétaire : rejouer le jeu et vérifier que tout est fait à fond et de façon cohérente avec l'univers *Alien*. Ce segment couvre « La Saison des Reines » (arcs 1 à 3), les archives MIRE fidèles (Fiorina 161, Nostromo), un échantillon des annexes de chaque classe, les missions ajoutées du §5.9-§5.10 et « Le quai nord », le voyage interstellaire, le bestiaire et l'armurerie, et l'accès aux DLC depuis le menu titre. Base : `43b87071`.

Rien n'est déclaré « 1:1 ». Les jugements d'univers citent l'œuvre concernée.

## 1. Parcours réellement joué

Serveur de développement sur le port 5031 (`PORT=5031 node scripts/dev.mjs`), Chromium (Playwright) en 1280 × 800.

| Parcours | Point de départ | Entrées réelles | Fixtures et injections |
| --- | --- | --- | --- |
| Menu titre et DLC, FR et EN | `/`, profil neuf (contexte vierge) | Clics : « appuyer pour commencer », puis chaque bouton DLC et « Extensions » | Aucune |
| Saison des Reines, scènes | Lanceur caché, entrées `queens-call`, `queens-accepted`, `queens-travel`, `queens-arrival`, `queens-rask-choice`, `queens-arc1-debrief`, `queens-arc2-arrival`, `queens-arc2-debrief`, `queens-arc3-arrival`, `queens-egg-after`, `queens-specimen-choice`, `queens-ending-inez`, `queens-ending-bishop`, `queens-ending-egg` | Lecture du DOM | Sauvegardes du lanceur (`devtools/dev-fixtures-v188.js` : `createDefaultSave`, règles du jeu, `migrateSave`, `inspectSaveSlotV78`) |
| Saison des Reines, niveaux 2.1, 2.2, 3.1 | Entrées `queens-arc2-queens-2-1-relais`, `queens-arc2-queens-2-2-sol`, `queens-arc3-queens-3-1-peau` | Clavier (A/D/W, E maintenu, F, Q, S) ; 2.1 aussi parcouru à la main au clavier, mode dieu du panneau DEV coché | QA `scripts/qa-queens-levels-v188.mjs` : injections déclarées de cette QA (marine déplacé entre les lieux, apparitions retirées par `defeatEnemy`, bruit ajouté une fois en 3.1) |
| Voyage | Entrées `voyage-map`, `voyage-landmark`, `voyage-table`, `voyage-pod`, les six `voyage-wake-*`, `voyage-arrival`, `voyage-orbit`, `voyage-stowaway-aboard`, `voyage-stowaway-ashore`, `voyage-landing-planet`, `voyage-landing-peau` | Lecture du DOM et captures | Sauvegardes du lanceur |
| Bestiaire et armurerie | Entrée `queens-ending-inez`, puis navigation latérale | Clics « Xénobiologie », « Armurerie » | Sauvegarde du lanceur |
| Missions ajoutées, archives MIRE, annexes | Lecture du code et des noms affichés (`annexMissionNameV188` lié au catalogue) | — | — |

Captures (petites, hors dépôt) : dossier de travail de la session. Aucune image n'a été générée.

## 2. Bilan

| Gravité | Complétude (bible, décisions) | Univers *Alien* | Total | Corrigés |
| --- | --- | --- | --- | --- |
| P0 | 0 | 0 | 0 | — |
| P1 | 1 | 3 | 4 | 1 |
| P2 | 5 | 10 | 15 | 7 |

## 3. Constats

### P1

| # | Axe | Où | Constat | Attendu | Suite |
| --- | --- | --- | --- | --- | --- |
| 1 | Complétude | `devtools/dev-fixtures-v188.js:206` | Le choix C4 par défaut des fixtures était `quarantine`, qui n'est pas une option (`marshals`, `exile`, `mediation`). Toutes les entrées du lanceur à partir du jalon « colony » (Saison des Reines, fins, voyage tardif) s'ouvraient sur « Le culte du port · décision » au lieu de leur scène, alors que la liste des annexes affichait « Trop tard : le culte du port a déjà été jugé ». | Chaque entrée ouvre sa scène (spec 012). | **Corrigé** (`marshals`), test de régression. |
| 2 | Univers | Crise de l'œuf saisi (`side-campaign-queens-v188.js`, scène « Alerte biologique · pont de quarantaine ») | L'œuf « vide », puis un xénomorphe adulte à bord ; aucun hôte. | Œuf → facehugger → hôte → chestburster → adulte (*Alien*, 1979 ; *Alien³*, 1992 pour l'éclosion en transit). | Question RM-1. |
| 3 | Univers / fidélité | Archive MIRE `special-nostromo-v131` (`legacy-operation-state-v131.js`, `legacy-operations-v131.js`) | Classée fidèle « avec les personnages de l'œuvre » ; en jeu, opérateur du casting actuel, fusil de 180 coups, la créature doit être abattue pendant « contention / chasse ». | *Alien* (1979) : pas d'arme à feu à bord, la créature survit jusqu'au Narcissus. | Question RM-2 ; note ajoutée au §26.2 de la bible. |
| 4 | Univers | Annexe `pair-001-mire` | Affichée « USCSS Nostromo · Personne ne répond à l'anneau extérieur, 82 ans après » et jouée en 2204 : le Nostromo est détruit en 2122. | Bible §22.5 : « aucun vaisseau à visiter ». | Question RM-3. |

### P2

| # | Axe | Où | Constat | Suite |
| --- | --- | --- | --- | --- |
| 5 | Univers (langue) | Panneau de campagne, orbite | « Le Tantalus est en orbite de Echo Basin. » | **Corrigé** : élision « d'Echo Basin ». |
| 6 | Univers (langue) | Fiche de monde de la carte | Étiquettes de biome brutes en anglais (« oceanic », « mines ») sur l'écran français. | **Corrigé** : `biomeLabelV188`. |
| 7 | Univers (langue) | Rapport de veille de MU/TH/UR, vue orbitale, ligne de route | « 4.2 années-lumière », « 1 unités de vivres », « 0 mondes suivis ont changé », « % » rejeté seul à la ligne. | **Corrigé** : virgule décimale, « u. », espaces insécables, ligne de bilan sans accord fautif. |
| 8 | Complétude | Repère Arcturus (`star-chart-v188.js`) | Placé à 16 a.-l. de Sol alors que sa fiche cite 37 a.-l. | **Corrigé** : (−28, −24), ≈ 36,9 a.-l. ; test. |
| 9 | Univers | Table de navigation | Sous « DESTINATION · Nacre-7 » en préparation, Mara Vega disait « On y est déjà. Choisissez une destination. » | **Corrigé** : pas de commentaire sous un saut en préparation. |
| 10 | Univers (langue) | Suite de « Le quai nord » | « 0 survivant(s) installé(s), présents à l'appel des portes. » | **Corrigé** : formulations pour aucun, un et plusieurs. |
| 11 | Complétude | Bible §14.11, ligne « Voyage » | Carburant `2 + ⌈danger/3⌉` et 14 jours, remplacés depuis le §13.8. | **Corrigé** : valeurs relues en jeu (4/11 j, 3/7 j, 2/5 j). |
| 12 | Complétude | Entrée `queens-travel` | « Stabilisation du champ · T−5587790279 s » : l'horloge fixe des fixtures (2204) contre l'horloge réelle. Une sauvegarde dont le départ est dans le futur (horloge reculée) afficherait la même chose sans jamais partir. | Signalé ; à traiter dans `galaxy-jump-v115.js` si le propriétaire le veut. |
| 13 | Univers | Armurerie | Armes Yautja achetables. | Question RM-4. |
| 14 | Univers (présentation) | Armurerie, fiches d'archive, DLC, HUD, bestiaire | Texte de production à l'écran du joueur. | Question RM-5. |
| 15 | Univers (présentation) | Carte du ciel | Variantes « Fiorina 161 — Basin », « Gateway Station — Prime », « Cocyte — Station · station » ; étiquettes superposées à Zeta II Reticuli. | Question RM-6. |
| 16 | Univers (langue) | Bestiaire, barre d'objets | Filtres en identifiants anglais (« xenomorph », « hybrid », « pathogen »), suffixes « — Altered », « Motion Tracker », « Medkit » sur l'écran français. | Signalé (convention des noms propres de la franchise à trancher pour les filtres). |
| 17 | Complétude | Fiche d'archive d'un repère | Grand espace vide au-dessus du texte (emplacement d'image sans substitut). | Signalé. |
| 18 | Complétude | Menu titre | *Alien: Blackout* publié sans entrée ; « Extensions » ne contient qu'AVP. | Question RM-7 (lot DLC). |
| 19 | Univers (langue) | Message en mission de « Le quai nord » | « Chambre froide ouverte : {0} survivant(s). » (clé du catalogue). | Signalé. |

## 4. Ce qui tient (vérifié)

- **Saison des Reines.** Appel, acceptation, saut, arrivées des trois arcs, choix de l'œuf de Rask et du Praetorian, comptes rendus et trois fins nuancées : jouables par le lanceur, textes FR et EN présents, ton industriel et cynique de la compagnie (« La compagnie paie l'observation, sergent »). TR-0 reste caché jusqu'à la fin de l'arc 2 (« Arc 3 · origine des lignées : monde inconnu »). Les niveaux 2.1, 2.2 et 3.1 se parcourent jusqu'à l'extraction (46 vérifications sur 46 de la QA).
- **Archive Fiorina 161.** Pas d'arsenal (fusées de diversion), le feu canalise sans tuer, le plomb puis l'extinction, refus de la récupération par la compagnie : conforme à *Alien³* (1992).
- **Repères de la carte.** Ripley recueillie après 57 ans (*Aliens*) ; Nostromo sur LV-426 en 2122 ; Hadley's Hope perdue en 2179 ; 39 a.-l. (*Colonial Marines Technical Manual*, source secondaire) ; Fiorina « fermée et scellée » ; Covenant et ses deux mille colons. Thedus reste [À VÉRIFIER]. La réplique « arcturienne » attribuée à *Aliens* n'a pas été recoupée par cette relecture.
- **Classes de mission.** Années des œuvres conformes au §21.3 ; 2 archives fidèles, 206 anciennes archives originales, 212 héritages, 10 préquelles, 109 campagne.
- **Missions ajoutées.** Les onze missions et « Le quai nord » ont leur fiche, leur registre et une suite visible (`added-mission-outcomes-v188.js`).
- **Bestiaire.** « Rampant » est présenté comme caste du projet, avec ses sources de comportement.
- **Armurerie (échantillon des lots).** Lance-flammes et aiguillon du Nostromo (*Alien*), S&W 39 de Vasquez (*Aliens*), F90 de Cole et Remington de Faris (*Covenant*), armes d'*Alien: Earth* données comme relevées par la presse : attributions prudentes et sourcées.

## 5. Fichiers modifiés

`devtools/dev-fixtures-v188.js`, `src/side-campaign-queens-v188.js`, `src/app.js`, `src/star-chart-v188.js`, `src/voyage-v188.js`, `src/voyage-ui-v188.js`, `src/added-mission-outcomes-v188.js`, `scripts/verify-voyage-v188.mjs`, `scripts/qa-voyage-v188.mjs`, `scripts/verify-review-reines-mire-20261205-v188.mjs` (nouveau), `package.json`, `scripts/verify-public-release-v86.mjs`, `docs/narrative/CAMPAGNE_PRINCIPALE.md`, `docs/development/QUESTIONS_PROPRIETAIRE_V188.md`, ce document.

## 6. Vérifications

- `node --test scripts/verify-review-reines-mire-20261205-v188.mjs` : 5/5.
- Suites des systèmes touchés (missions ajoutées et suites, outils de développement, sites d'atterrissage, classes de mission, niveaux et campagne de la Saison des Reines, « Le quai nord », voyage et décisions du voyage) : 118/118.
- QA Chromium `scripts/qa-queens-levels-v188.mjs` (2.1, 2.2, 3.1) : 46/46.
- `npm run i18n:check` : réussi.
- `npm run test:all` : 8317 réussis, 108 échecs. 107 sont des reçus d'audit qui refusent les octets des fichiers épinglés modifiés ici (`package.json`, `scripts/verify-public-release-v86.mjs`, `src/app.js`, `docs/narrative/CAMPAGNE_PRINCIPALE.md`, `docs/development/QUESTIONS_PROPRIETAIRE_V188.md`) ; l'intégrateur chaîne les reçus. Le dernier (`verify-legacy-operations-v131`, fondu de l'intro) est connu instable : relancé seul, 25/25.
- Non exécutés : `check`, `build`, `check:built` (hors demande de ce lot de relecture).
