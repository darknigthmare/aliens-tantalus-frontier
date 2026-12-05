# Revue de cohérence — segment « PROLOGUE-ACTE2 » (2026-12-05)

Demande du propriétaire : rejouer le jeu depuis le prologue et vérifier que tout est fait à fond et de façon cohérente avec l'univers *Alien*. Segment : écran titre et menus (FR, EN, téléphone), création du personnage, prologue P-1/P-2/P-3 et ses cinématiques, premières heures à bord du Tantalus, Acte I (QZ-17), Acte II (QZ-18), missions C1-C5 de Port-Méridien et l'évacuation.

Base : `43b87071`. Document source uniquement (admis par chemin exact dans `scripts/verify-public-release-v86.mjs`, hors build public). Aucune fidélité « 1:1 » n'est revendiquée ; les références citées sont des repères.

## 1. Parcours réellement joué

Navigateur Chromium (Playwright), serveur `PORT=5011 node scripts/dev.mjs`, vraies entrées clavier/souris.

| Partie | Mode | Ce qui a été fait |
| --- | --- | --- |
| Écran titre, menu principal FR (1280 × 720) | **Réel**, profil neuf (stockage vierge) | Titre, menu, défilement du menu |
| Téléphone 390 × 844, menu FR puis EN | **Réel**, second contexte neuf | Menu, Système, langue anglaise, retour au menu |
| CIN-00, création du personnage | **Réel** | CIN-00 vue en entier ; nom, origine 13, validation |
| P-1 | **Réel** | Réveil (E), CIN-01, DAVID-8R, Velez en salle de briefing |
| P-2 | **Réel** | Couchette, dotation à l'armurerie, Proving Ground (console, échelle, 9 cibles, recharge), interruption et console de liaison (cin-p2), relais du réacteur, signal de détresse à la passerelle, fret de secours (médicaments) |
| CIN-02, CIN-03, P-3 | **Réel** | Briefing, descente, quai : lot, triage (cin-p3-wren, cin-p3-ferro), relais du sas, escorte des trois habitants au-delà du sas, constat (Rook, Velez), cin-doyenne |
| Commandement, Echo-9, carte galactique, archives, véhicules | **Réel** | Lecture des vues après le prologue |
| Acte I QZ-17 | **Réel** depuis la même partie | Ordre de mission ★, insertion en 5 étapes, CIN-10, secteur 1 et monte-charge ; marine tué au secteur 1 (≈ x 1 440) après ≈ 4 min de combat. Disjoncteur, console du verdict et extraction **non atteints**. |
| Acte II QZ-18, C1, C2, C3, C4, C5 (`act5-port-walls`), évacuation (`act5-evacuation`) | **Injecté** : lanceur `/devtools/`, entrées `mission:special-archive-relay`, `mission:colony-c1` … `c4`, `mission:act5-port-walls`, `mission:act5-evacuation` (fixtures `devtools/dev-fixtures-v188.js`, sauvegarde d'onglet isolée `?atf-dev=v188`, aucune autre injection) | Lancement, insertion, premières secondes, arme, rencontres, consignes |
| Table de navigation, premier saut, rapport d'arrivée | **Injecté** : `voyage:table`, `voyage:pod`, `voyage:arrival` | Textes affichés |
| Débat de la Bioforge | Non atteint (aucune entrée directe ; quête `ship-bioforge` hors de portée dans le temps de la revue) | — |

Aucune erreur de page ni erreur console pendant le parcours. Captures (petites, hors dépôt) dans le dossier de travail de la session.

## 2. Bilan

| Gravité | Complétude (bible, décisions) | Univers *Alien* | Total | Corrigés ici |
| --- | --- | --- | --- | --- |
| P0 | 0 | 0 | 0 | 0 |
| P1 | 4 | 6 | 10 | 4 |
| P2 | 11 | 12 | 23 | 2 |

## 3. Corrigé dans cette revue

| # | Gravité · axe | Où | Constat | Correction | Test |
| --- | --- | --- | --- | --- | --- |
| R-1 | P1 · complétude | `src/save.js` (`resolveOperationDeployment` : arme équipée = dernière de la dotation) ; dotation d'une nouvelle partie `[M41A, M4A3]` | Toutes les sorties d'une nouvelle partie (QZ-17, QZ-18, C1-C5, évacuation) partent avec le **M4A3** en main, alors que le dossier annonce « Dotation initiale : M41A, M4A3… », que la qualification se fait au M41A et que les Marines d'*Aliens* (1986) sortent au fusil à impulsions. Mort au secteur 1 de QZ-17 au pistolet. | `newPlayerTimelineV84` range la dotation `[M4A3, M41A]` (`NEW_TIMELINE_WEAPON_ORDER_V188`) : le M41A est l'arme équipée, le M4A3 l'arme de poing. Le lanceur de développement construit la même nouvelle partie. Sauvegardes existantes inchangées (question Q-R7). | `scripts/verify-coherence-prologue-review-v188.mjs` ; vérifié au navigateur (profil neuf → `weaponIds` se termine par le M41A) |
| R-2 | P1 · complétude | `src/story-cinematics-v188.js` (cin-p2) ; `src/app.js` l. 1419-1421 | À la liaison rétablie, Vega dit « on coupe l'exercice… rendez l'arme au pas de tir et montez en salle de briefing », pendant que le message dit « Rejoignez le pas de tir pour terminer la qualification » et que l'objectif suivant est le relais du réacteur. | « Velez, on abrège l'exercice. Echo-9, finissez vos cibles, puis le relais du réacteur : ce paquet doit passer en entier. » (EN équivalent). Bible §4 P-2 mise à jour. | idem |
| R-3 | P1 · univers (cohérence interne) | `src/player-opening-v88.js` / `i18n-v185.js` `dlg.v88.signal.1` ; cin-03 ; P-3 | Trois balises incompatibles : DAVID-8R « Ses balises annoncent un fonctionnement normal » ; Orlov « Le port n'émet plus de balise » ; Rook « La balise automatique annonce toujours « aucun survivant » ». | DAVID-8R : « Sa balise automatique annonce pourtant qu'il n'y a plus personne » ; Orlov : « plus de balise **d'approche** ». La réplique de Rook (texte de la bible) reste. Bible §4 CIN-03 annotée. | idem |
| R-4 | P1 · univers (présentation) | `src/mission-insertion-ui-v62.js` l. 124 ; `MISSION_INSERTION_MEDIA_V62` (`src/app.js`) | La légende des images d'insertion affichait « OpenAI project bitmap » au joueur à chaque sortie (note de production, AGENTS.md : les informations techniques restent dans la documentation). | La provenance reste dans le modèle (`provenance`), seule une légende `credit` explicite est affichée. | idem ; vérifié au navigateur (aucune légende sur QZ-17) |
| R-5 | P2 · univers (présentation) | `src/player-creator-ui-v84.js`, `i18n-v185.js` | Dossier personnel : « Ce dossier ne propose pas encore de variantes corporelles animées », « apparence de départ existante ». | « Dotation initiale : M41A, M4A3, détecteur de mouvements et kit médical. » ; « Tenue Echo-9 · dotation de relève ». | idem |
| R-6 | P2 · complétude (EN) | `index.html` `#title-river-of-pain` | Menu anglais : « FLEUVE DE LA DOULEUR » non traduit (titre anglais de l'œuvre : *Aliens: River of Pain*, roman de Christopher Golden, 2014). | Catalogue : « RIVER OF PAIN ». | idem |

Clés de catalogue ajoutées (exact, bloc annexé, sans retri) : les cinq textes français de R-3, R-5 et R-6, aussi inscrits dans `TANTALUS_I18N_DELTA_V188.exact.added`.

## 4. Constats non corrigés

### P1 (décision du propriétaire nécessaire)

| # | Axe | Où | Constat | Attendu (bible / univers) |
| --- | --- | --- | --- | --- |
| R-7 | Univers | `src/game-production-base.js` `selectEnemyEncounterCatalog` ; QZ-17 observé | Les chapitres d'histoire tirent leur effectif au hasard pondéré dans les 527 entrées du catalogue. QZ-17 (Acte I) a aligné : `enemy-037-neomorph`, `enemy-436-juvenile-k-series-yellow-xenomorph`, `enemy-335-hive-guard-atarax-ripper`, `enemy-186-acid-blooded-pale-crucible-hunter`, `enemy-555-neuro-linked-trilobite-echo`, `enemy-406-apex-combat-synthetic`, `enemy-264-vacuum-adapted-drone-big-chap`, `enemy-484-elder-burster`, `enemy-116-armored-carrier`. | §5.1 : « peu de combats, beaucoup de signes », contact avec un parasite ; §1.3 règle 5 (cycle œuf → parasite → éclosion → adulte). Le néomorphe vient d'*Alien: Covenant* (2017, spores, pas d'œuf) ; les variantes colorées et « Atarax » viennent de la gamme de jouets Kenner, pas d'une œuvre filmée. Question Q-R1. |
| R-8 | Univers | fil des éliminations, bandeau de mission | Noms anglais de jouets à l'écran français : « MENACE NEUTRALISÉE · Juvenile K-Series Yellow Xenomorph », « Hive Guard ATARAX Ripper », « Elder Burster ». | Un Marine dirait « drone », « porteur », « parasite ». Question Q-R1. |
| R-9 | Univers (chronologie) | `src/annex-mission-names-v188.js` (décision MC-1) ; ordre de mission juste après le prologue | Le suffixe d'époque mesure l'écart entre 2204 et l'**œuvre source** de l'annexe, pas le lieu : « Cocyte · Les remorques des quais, 111 ans après », « Sevastopol · L'enregistreur de l'anneau extérieur, 177 ans avant », « LV-895 · La purge du couvert, 100 ans après » (*Fireteam Elite* : 2202, donc 2 ans), « Katanga · …, 62 ans après ». Lu par un joueur, cela ressemble à un voyage dans le temps. | §21.1 : héritage = le lieu après coup, en 2204. Question Q-R2. |
| R-10 | Univers (chronologie) | carte galactique, `WORLDS` | Acheron / LV-426 : « Hadley's Hope, processeur atmosphérique et Derelict », population 6 204, infestation 59 % en 2204. | §21.2 règle 4 : Hadley's Hope a été détruit en 2179 (*Aliens*) ; « un lieu détruit reste détruit ». Correction manuelle déjà prévue (§21.3, §22.17). Rappel. |
| R-11 | Complétude | QZ-17, décision du 2026-11-15 | Premier contact armé dans les premières secondes, à ≈ 360 px de l'insertion (positions écrites, 4 s de grâce seulement), puis quatre adultes à la fois au secteur 1. | Décision appliquée, mais §1.3 règle 8 et §5.1 : signes avant le contact. Question Q-R3. |
| R-12 | Complétude | sauvegardes existantes | R-1 ne change que les nouvelles parties : un profil déjà créé garde le pistolet équipé tant que le joueur ne change pas d'arme à l'armurerie. | Question Q-R4. |

### P2

| # | Axe | Où | Constat |
| --- | --- | --- | --- |
| R-13 | Complétude | écran titre 1280 × 720 | Le menu déborde : « SYSTÈME » n'est visible qu'en faisant défiler, la ligne « EN ORBITE · Cocyte » chevauche les boutons. |
| R-14 | Complétude | écran titre 390 × 844 | Les trois lignes du pied (profil, orbite, auteur) se superposent et deviennent illisibles. |
| R-15 | Univers | écran titre | Le calque de nuages de la planète forme des disques nets (« bulles ») sur Cocyte. |
| R-16 | Complétude | HUD du Tantalus | « 16 SALLES · ANNEXES 0/19 » en haut, « 4 PONTS // 16 SALLES // 13 ANNEXES » sous le niveau. |
| R-17 | Univers | dialogues de bord | Une conversation en face à face est titrée « TRANSMISSION LOCALE // USS TANTALUS » ; DAVID-8R devient « Extraire le renseignement synthétique » ; « Préparer une opération avec Echo-9 » (le joueur *est* Echo-9). |
| R-18 | Univers (FR) | Velez, P-1 | « Un tracker signale un contact » : le jeu et la bible disent « détecteur de mouvement ». |
| R-19 | Complétude | Velez, P-1 | « Le point d'accueil est terminé. Consultez la passerelle pour la prochaine opération » alors que l'objectif affiché est la couchette (« UN LIT ET UN NOM »). |
| R-20 | Univers (FR) | annexes du Tantalus | « PROVING GROUND » dans le bandeau français alors que le panneau dit « TERRAIN D'ESSAI » ; porte « ARCHIVES MIRE » mais invite « ENTRER DANS ARCHIVES · PALIMPSEST ». |
| R-21 | Univers | P-2, fret de secours | « ÉNERGIE · −2 CARBURANT » se lit comme un coût (DAVID-8R parle de deux unités économisées) ; « il ne sera pas renouvelé en rechargeant la partie » parle du jeu, pas de la soute. |
| R-22 | Complétude (FR) | insertion (`STATUS_LABELS`) | « BRIEFING TERMINÉE », « DÉPLOIEMENT TERMINÉE » (accord unique au féminin). |
| R-23 | Univers (FR) | HUD de mission | « ESCOUADE DÉPLOYÉE · 4 alliés IA physiques », « 1. Motion Tracker · 2. Medkit », « TRACK 100% » ; QZ-17 affiche l'objectif générique « SÉCURISER LA FRONTIÈRE ». |
| R-24 | Complétude (FR) | vue Echo-9 | Rôles en anglais (« ENGINEER », « CORPSMAN », « SYNTHETIC SCIENCE OFFICER », « VEHICLE CHIEF ») et identifiants bruts (« engineering », « assault »). |
| R-25 | Complétude | horloge de bord | « J01 06:00 » pendant tout le prologue (réveil, exercice, descente, quai). |
| R-26 | Univers | cin-doyenne, plan « MUR NORD » | Le mur porte déjà deux mitrailleuses lourdes sous un coucher de soleil, alors que les tourelles sont le niveau 3 de la reconstruction (§6.3) et que Cocyte est montré sous la pluie partout ailleurs. |
| R-27 | Complétude | P-3, escorte | L'habitant resté à plus de 390 px s'arrête sans signe visible ; le conteneur vert masque entièrement le marine qui passe derrière. |
| R-28 | Univers | Port-Méridien | Enseigne « COLONY ARMORY · GEAR AMMO SUPPLIES REPAIRS » (vocabulaire de boutique de jeu) ; QZ-18 : panneau de salle « CONFRONTATION ». |
| R-29 | Univers | carte galactique | « 64 MONDES // COLONIES SIMULÉES » ; doublons générés (« USCSS Nostromo — Depths », « Cocyte — Station »). |
| R-30 | Univers | parc de véhicules | « Narcissus - Nostromo Lifeboat » achetable en 2204 (la navette de Ripley, *Alien* 1979 / *Aliens* 1986). |
| R-31 | Complétude (FR) | rapport d'arrivée du saut | « 1 unités de vivres », « 0 mondes suivis ont changé ». |
| R-32 | Complétude (FR) | répliques au joueur | « Lorsque vous êtes prêt » quel que soit le marine (aucun genre dans le dossier). |
| R-33 | Univers | insertion de QZ-17 | « INSERTION · APC » et « Caméra casque · APC » alors que CIN-10 montre le dropship d'Orlov ; cohérent si le M577 est largué par le dropship (*Aliens*), mais rien ne le dit. |

## 5. Conforme à la bible (vérifié en jeu)

- CIN-00 : les huit plans du §4 (relais QZ-18 18:41, `EN ATTENTE`, badge, 18:54 « TREIZE MINUTES », Asphodèle, Tantalus, titre).
- P-1 : `MU/TH/UR · RELÈVE ECHO-9 · CAPSULE 03 · RÉVEIL D'URGENCE`, sous-titre du givre, journal de bord, CIN-01 (« trente et une heures… la sixième »), casier ECHO-8.
- P-2 : réplique de Rook à l'interruption (mise en scène `beat-exercise-interrupt`), console « immobile 3 s », reprise, qualification validée.
- CIN-02 et CIN-03 au premier embarquement ; P-3 : sous-titre de la rampe, Velez « le quai est à vous », Wren, Ferro et le blessé à la poitrine bandée, Noor à la radio, constat de Rook et Velez, cin-doyenne et sa visite.
- Après le prologue, l'ordre de mission recommande ★ QZ-17 (décision du 2026-11-23).
- C1-C4, C5 et l'évacuation : niveaux dédiés lancés sans hostile au départ (zone sûre), consignes de phase (« MONTER LES SENTINELLES SUR LE MUR · PREMIÈRE VAGUE 42 s », « ABRI 12/12 · BANDES 3 · FUSÉES 3 ») ; QZ-18 démarre sur « E au PDA sur le quai ouest ».

## 6. Vérifications

Exécutées sur la base 43b87071 et les commits de cette revue :

- `node --test scripts/verify-coherence-prologue-review-v188.mjs` : 6/6.
- Suites des systèmes touchés (story-slice, dev-tools, campaign-art-v180, bugfix-insertion, insertion-cinematic, bugfix-i18n, bugfix-texts, xeno-trials-i18n-v186, side-campaign-queens, m577-everywhere) : 124 tests, 0 échec.
- `npm run i18n:check` : réussi (7 981 entrées exactes, 692 motifs).
- `npm run test:all` : 8 427 tests, 8 319 réussis, 107 échecs, 1 ignoré. 106 échecs sont des reçus d'audit qui épinglent les octets de fichiers modifiés ici (`package.json`, `scripts/verify-public-release-v86.mjs`, `docs/narrative/CAMPAGNE_PRINCIPALE.md`, `src/mission-insertion-ui-v62.js`, `docs/development/QUESTIONS_PROPRIETAIRE_V188.md`) ; les reçus ne sont pas régénérés dans ce lot. Le dernier (`verify-capture-observation-v177`, EPIPE) est un test instable connu : relancé seul, 27/27.
- `npm run check` échoue déjà sur la base (« Unapproved distribution path: archives/chatgpt-2026-12 ») ; indépendant de cette revue.
- Parcours navigateur : voir la section 1 (parcours réel et entrées injectées par le lanceur de développement).
