# Parcours navigateur et corrections — V188, 28 novembre 2026

Document de développement, source uniquement. Il n'est pas livré dans le build public :
`scripts/verify-public-release-v86.mjs` l'admet par son chemin exact, avec les tests de
non-régression `scripts/verify-bugfix-playthrough-20261128-v188.mjs` (raccordés à `test:priorities:v188`).

## Cadre

- **Base** : `6d246645` (tête de `claude/nifty-shannon-qpy1hl`, avec le voyage interstellaire, le combat
  piloté par le registre, les castes, les ordres d'escouade de l'Acte I, l'arsenal lot C et le mouvement du corps).
- **Serveur** : `PORT=4891 node scripts/dev.mjs`. **Navigateur** : Chromium `chromium-1243` sans interface,
  piloté en CDP par Playwright ; la même page reste ouverte d'une commande à l'autre. 1366×768 ;
  390×844 (mobile et tactile émulés par CDP) pour le passage téléphone.
- **Profil** : nouvelle partie sur le profil 1 (titre → double confirmation → CIN-00 → créateur
  « Lena Ortiz », origine 01, mort définitive de l'équipage laissée active par défaut).
- **Lanceur de développement** : un second onglet sur `/devtools/` (stockage de session isolé ; le profil
  réel n'est ni lu ni écrit). Les entrées utilisées sont listées plus bas.
- Captures et journal brut dans le dossier de travail de l'agent (hors dépôt, supprimés après la livraison).

### Entrées réelles et injections déclarées

Entrées réelles : clavier A/D, W/S, Espace, C, Z, E (appui et maintien), F, R, N, B, P, Q, Entrée, Échap ;
touches 1 et 2 ; clics souris sur les boutons ; touchers émulés (`Input.dispatchTouchEvent`) au téléphone.
Le pilote lit l'état du jeu (positions, invites, cibles) pour choisir la touche suivante, comme un joueur
qui regarde l'écran.

| Code | Injection | Où |
| --- | --- | --- |
| M1 | Téléportation du marine (`player.x/y`) vers un lieu lu dans le niveau | QZ-17 : nœud d'alimentation (×2), échelle 509, archives, extraction ; station S4 : aucune |
| M2 | `defeatEnemy` du moteur sur les hostiles (plancher de santé 80) | QZ-17, après deux morts au combat réel (munitions épuisées en registre Horreur) |
| D1 | Entrées du lanceur `/devtools/` (sauvegarde cohérente construite par `dev-fixtures-v188.js`) | S4 (tenue du quai), stand de tir, C1 téléphone, conseil de guerre, Acte V course, générique, appel « Saison des Reines », niveaux 2.1/2.2/2.4/3.1/3.2, crise des œufs, réveils en route |
| D2 | API du stand (`range.spawn` par le formulaire « Cibles », tir réel au clavier) | stand de tir |

Aucune injection dans le prologue, la crise à bord, le saut interstellaire, l'achat d'arme, le débat de la Bioforge.

## Parcours réellement joué

| # | Étape | Résultat | Durée (horloge) |
| --- | --- | --- | --- |
| 1 | Titre → nouvelle partie → CIN-00 → créateur → réveil mis en scène → DAVID-8R → Velez → couchette → dotation | OK, entrées réelles | ≈ 8 min |
| 2 | P-2 : Proving Ground (console, échelle, qualification 7/9 qualifiée, liaison perdue, réparation 3 s, reprise), relais du réacteur, signal de la passerelle, manifeste (échelles, passerelle, conduit en rampant), fret médical, retour au sol par le conduit et les échelles | OK, entrées réelles ; l'injection H1 du parcours précédent n'est plus nécessaire | ≈ 10 min |
| 3 | P-3 : quai des vivants (lot, triage 2 s, échelle, sas 5 s, trois habitants, constat) | OK, entrées réelles | ≈ 5 min |
| 4 | « Préparer la suite » → **CONTINUER / DÉPLOYER** | **Défaut D1** : lance « Acheron — Écho 001 » au lieu de QZ-17 ; retraite | — |
| 5 | Acte I · QZ-17 (table → Commandement → Cocyte → QZ-17) | Terminé avec M1/M2 ; deux morts au combat réel ; **D2** (boucle de mort au vide) trouvé et corrigé en cours de partie ; verdict « maintenance » donné aux Archives après une retraite ; 2e déploiement avec une escouade réaffectée | ≈ 30 min |
| 6 | Retour : crise à bord (4 xénomorphes) | Gagnée au clavier (F), santé 89 | 1 min |
| 7 | Carte galactique → saut Acheron → Cocyte (10,7 al, 15 jours, 4 carburant) → caisson → rapport de veille → vue orbitale → lever | OK ; **D4** (aucune invite au caisson) corrigé ; écran titre « EN ORBITE · Cocyte » après rechargement | ≈ 4 min |
| 8 | Armurerie : achat de la **Hicks Ithaca 37 (194, plaque provisoire)**, 1 030 CR, équipée ; option « pompe manuelle » activée | OK | 2 min |
| 9 | Hero button après QZ-17 | **Défaut D3** : relance QZ-17 terminé (au lieu de QZ-18) ; joué avec l'Ithaca (pompe manuelle B vérifiée), puis retraite | 8 min |
| 10 | Bioforge, première visite, **au téléphone** : offre d'Inez, débat (4 échanges), « Ce qu'on garde en vie » terminée, Bioforge ouverte | OK, touchers | 3 min |

## Systèmes du jour

- **Voyage interstellaire** : carte (distance, durée, carburant, vivres affichés avant de confirmer), confirmation,
  invite du caisson (corrigée), coucher et lever du marine, séquence de saut, rapport de MU/TH/UR, vue orbitale,
  monde de l'écran titre. Réveils en route : entrées du lanceur « passager clandestin » (fouille, puis choix
  manifeste/consigne ; **D5** corrigé) et « brèche de coque » chargées sans erreur. Contrôle téléphone de la carte : OK.
- **Carburant +2** : 55 → 51 (sortie QZ-17) → 53 au retour. **Ravitaillement** : 65 → 59 (−6, pas de retour hors colonie, comme annoncé).
- **Registre** : QZ-17 en Horreur (pistolet 35/72, caisse de munitions de 6 cartouches) ; S4 en Action (réapprovisionnement observé en tenue).
- **Castes** : couvain du porteur (deux facehuggers `carrier-brood-v188`) observé dans QZ-17. Au stand, guerrier et
  cracheur posés avec « comportement » restent au repos sans alerte : non concluant ; voir la QA du lot ci-dessous.
- **Ordres d'escouade (Acte I)** : dock « COMMANDES · C » ouvert dans QZ-17, ordres « tenir » puis « suivre » appliqués (télémétrie 2 ordres).
- **Tir secondaire (N)** sur le M41A au stand : grenade 30 mm tirée (3/4 → 2/4), « POMPE » puis prêt.
- **Pompe manuelle** : F tire, F sans pomper ne tire pas, B pompe, F tire (QZ-17, Ithaca).
- **Arme à plaque provisoire** : 194 achetée en armurerie réelle ; au stand, trois cartouches abattent un drone à 6 m.
- **Mouvement du corps** : marche, échelles, conduit, saut, coucher/lever au caisson, mission : aucune pose cassée ni pièce détachée sur les images examinées (≈ 15).
- **S4, tenue du quai** (lanceur, sans Grue alliée) : 9 créatures (4 au plus en même temps), escouade IA de trois et pistolet :
  le quai est tenu 60 s sans dégât pour le marine, l'escouade abat les créatures, extraction ouverte à ≈ 70 s.
  **Gagnable et facile** dans cette configuration ; la variante à 6 avec Grue alliée n'a pas été jouée.
- **Téléphone (390×844)** : hub (déplacement au toucher), carte galactique, débat, mission C1 : aucun défilement horizontal.

## Défauts trouvés et corrigés (test d'abord)

- **D1 · P1 · Le bouton « CONTINUER / DÉPLOYER » lançait une opération générique après le prologue.**
  Reproduction : nouvelle partie, finir P-3, « Préparer la suite des opérations », cliquer « CONTINUER / DÉPLOYER » :
  « Acheron — Écho 001 » part. Capture : `pt1128/shots/30-cmd.jpg`. Cause : `renderOperationPlan` (rendu dès le
  démarrage, quand le récit ne recommande rien) enregistrait son dernier repli (première campagne d'un monde ouvert)
  comme campagne planifiée ; ce plan passait ensuite devant la recommandation (QZ-17). Conséquences observées : sortie et
  vivres consommés, retraite, chaîne d'infestation ouverte, crise de 4 xénomorphes à bord au retour de QZ-17.
  Correction (`src/app.js`) : `resolveOperationPlanV188()` partagé par le plan et `launchCampaign` ; le repli est affiché, jamais enregistré.
- **D2 · P0 · Boucle de mort au vide (QZ-17).** Reproduction : traverser les soutes dépressurisées (x 1324), aller au
  réacteur : le marine perd 8 PV toutes les 0,72 s loin de la brèche ; la reprise au checkpoint « power » meurt de même.
  Capture : `pt1128/shots/46-cp.jpg`. Cause : `updateEnvironmentStatus` ne rechargeait l'oxygène que si `lastHazard`
  n'était pas « vacuum », valeur jamais effacée. Correction (`src/game-final-runtime.js`) : recharge dès que le marine
  (ou le véhicule) est hors de toute brèche active. Vérifié dans la page (reprise à 55 PV stable, oxygène qui remonte).
- **D3 · P1 · Un chapitre principal terminé restait planifié.** Après QZ-17, le bouton relançait QZ-17 alors que
  l'objectif demandait QZ-18. Correction (`src/app.js`) : pour « CONTINUER / DÉPLOYER » seulement, un plan resté sur un
  chapitre de la ligne principale terminé (`storyChapterDoneV188`, `src/story-campaign-v188.js`) cède la place à l'étape
  suivante du récit. La vue du plan garde ce chapitre et son retour (continuité de Léthé, consultation du retour de QZ-18) ;
  son bouton de lancement le rejoue toujours. Une première version qui vidait le plan à la fin de la mission cassait ces vues
  (`verify-campaign-lethe-v163.mjs`) : abandonnée.
- **D4 · P1 · Aucune invite au caisson d'hypersommeil, à la table de navigation et à la fouille de réveil.**
  Après « CONFIRMER LE SAUT », au caisson : « CAISSON PRÊT · SAUT CONFIRMÉ » mais ligne d'invite vide (E fonctionnait).
  Capture : `pt1128/shots/63-pod.jpg`. Cause : le hub ne dessine l'invite d'un poste que pour un contact de priorité ≥ 100
  (`hubInteractionChoiceV188`) ; les contacts du voyage n'en avaient pas (la QA du lot lisait `nearestInteraction()`, pas la ligne dessinée).
  Correction (`src/hub-voyage-v188.js`) : priorité 110 et bornes propres.
- **D5 · P2 · Invite fausse à la fouille du passager clandestin.** La ligne affichait « ENTRER DANS SOUTE · LOGISTIQUE »
  (porte d'annexe voisine) alors que E lançait la fouille. Correction : `statusPrompt()` du voyage suit `interact()`.
- **D6 · P2 (outil de développement) · L'entrée « main-act3-convoy » du lanceur attendait jusqu'au délai.**
  Trouvé en rejouant `qa-combat-campaign-v188.mjs` (partie escouade, 17/18 deux fois). Cause : la sauvegarde construite
  ne signe pas le manifeste du M577 (seul un convoi terminé le signe) ; `launchCampaign` ouvre alors la boîte du manifeste et
  la session attendait une insertion. Correction (`devtools/dev-session-v188.js`) : le lanceur signe le manifeste par défaut
  avec le bouton de confirmation de la boîte, comme un joueur. Vérifié : l'entrée atterrit sur `mission:special-apc-convoy`.
- **QA · `qa-colony-crew-v188.mjs`** s'arrêtait à « ENTREPÔT NON CONFINÉ » : depuis les niveaux de colonie dédiés
  (2026-11-21), `missingObjectiveRequirement()` exige la phase d'extraction de C1 ; l'injection déclarée avance désormais
  les phases par `advanceColonyPhaseV188()`. Le compte des quêtes (16) est lu du module (20 depuis la Saison des Reines). 20/20.

## Problèmes restants

État au 2026-11-29 : R1-R6, R8 et la touche 2 sont corrigés selon les décisions du propriétaire
(`docs/development/QUESTIONS_PROPRIETAIRE_V188.md`, section du 2026-11-29 ; tests
`scripts/verify-bugfix-owner-20261129-v188.mjs`). R7 et R9 restent ouverts. Chaque entrée garde sa reproduction d'origine.

- **R1 · P1 · Escouade morte à l'Acte I, mort définitive par défaut.** — **Corrigé le 2026-11-29** : personnages du récit blessés graves au lieu de morts, sauvegardes restaurées avec un message, bouton et Echo-9 explicites. Après deux morts du marine et une retraite, Velez,
  Kwan et Okafor sont « Mémorial ». Ils restent affectés : la fiche dit « PRÊTS POUR LA RELÈVE · 4 affectés » ; le bouton du
  Commandement ne dit que « Aucun membre actif dans l'escouade. » sans renvoyer vers Echo-9 (réaffectation possible à la main ;
  Vega, blessée, ne peut pas quitter l'escouade : « escouade minimale »). Question au propriétaire : personnages du récit épargnés ?
- **R2 · P2 · Arc électrique de QZ-17 (x 4311, 160 px).** — **Corrigé le 2026-11-29** : bande de 96 px, disjoncteur 5 s, saut en course chronométré. Plus long qu'un saut en course (≈ 176 px depuis le bord sûr) :
  au moins deux décharges (48 PV) ; la reprise au checkpoint rend 55 PV. Non rééquilibré (hors périmètre).
- **R3 · P2 · QZ-17 annonce « EXTRACTION DISPONIBLE »** (**corrigé le 2026-11-29** : console de transit sur place, échelle déplacée, cloison jusqu'au pont supérieur) alors que le sas arrière exige un verdict donné aux Archives,
  hors mission (retraite puis redéploiement). L'échelle x 3831 descend à l'est du sas verrouillé (le sas extérieur reste fermé).
- **R4 · P2 · Le panneau d'insertion remplace ses boutons en continu** (**corrigé le 2026-11-29**) (nœud changé en moins de 500 ms) : Playwright les voit
  « instables » ; un clic humain qui chevauche un rendu peut se perdre.
- **R5 · P2 · Crise à bord sur le pont du joueur** (**corrigé le 2026-11-29**) : la crise enregistrée « pont 1, médical » apparaît en salle de briefing (pont 0). Suite de R2 du 22 novembre, corrigé seulement pour l'Interlude.
- **R6 · P2 · Saut confirmé : le panneau d'objectif du hub garde l'objectif QZ-18** (**corrigé le 2026-11-29**) ; seul le message et la carte disent de rejoindre le caisson.
- **R7 · Question · Orbite de départ** : une nouvelle partie orbite Acheron (écran titre « EN ORBITE · Acheron ») alors que
  le prologue et l'Acte I se passent à Cocyte ; les opérations partent vers Cocyte sans saut.
- **R8 · Question (équilibrage) · Simulation pendant le sommeil** (**décidé le 2026-11-29** : infestation deux fois plus lente pendant un trajet) : 15 jours de saut font passer Acheron, Katanga, Purdan et
  USM Auriga à 100 % d'infestation et Cocyte de 29 à 65 %.
- **R9 · Q4 du 22 novembre toujours ouverte** : QZ-17 part au M4A3 ; le M41A ramassé dans le niveau ne change que le mode
  (`weaponMode`), le sous-titre reste « M4A3 Service Pistol ».
- **Touche 2 confirmée et corrigée le 2026-11-29** : le dock numérotait ses objets sans touche chiffrée (le médikit est sur H) ; les touches 1-9 utilisent l'objet du même numéro. Toujours non confirmé : le drone suspendu sous la
  passerelle de QZ-17 n'a pas été touché au fusil à pompe (visée du pilote probable).

## Ce qui n'a pas été joué

QZ-18, C1–C5 (hors QA colonie et C1 au téléphone), l'Interlude, S1–S3 (collier, ferrailleurs), la tenue S4 avec Grue,
le conseil de guerre, l'Acte V, la fin et les arcs 1 à 3 de « La Saison des Reines » n'ont pas été joués de bout en bout.
Le lanceur a chargé sans erreur de page : conseil de guerre, Acte V (dernier départ), générique, appel de la Saison,
niveaux 2.1, 2.2, 2.4, 3.1 (bruit : marche +7/s debout, tir +14, mesurés au clavier), 3.2, crise des œufs, réveils en route.
Le temps est allé aux défauts trouvés dans le premier tiers et au voyage (six corrections).

## QA rejouées

- `qa-colony-crew-v188.mjs` : 20/20 (après correction du script).
- `qa-colony-levels-v188.mjs colony-c1,colony-c2,colony-c4` : 34/34.
- `qa-dev-tools-v188.mjs … range-arsenal` : 87/87, aucune erreur console.
- `qa-combat-campaign-v188.mjs` : 22/23 (castes : poussée du guerrier, recul du cracheur, facehuggers du porteur, tous
  réussis) ; l'échec unique était D6, corrigé (l'entrée du convoi atterrit ensuite ; la QA complète n'a pas été relancée).

## Corrections du 2026-11-29 (décisions du propriétaire) — QA navigateur

Serveur `PORT=4951 node scripts/dev.mjs`, Chromium `chromium-1243`, scripts de QA hors dépôt (supprimés après usage).

- **QZ-17 (R2, R3)** — fixture : entrée du lanceur `main-act1-qz17` (stockage d'onglet isolé). Entrées réelles : D maintenu,
  Espace, E, clic souris sur le bouton de verdict des archives de mission. Injections déclarées : M1 (téléportation du marine
  vers des lieux lus dans le niveau), M2 (`engine.enemies = []`), O1 (objectifs alimentation, route, menace, archive marqués
  faits), L1 (les quatre pièces de QZ-17 découvertes et lues dans le registre par les fonctions du jeu). 16/16 : mur de cloison
  (marche et saut en course arrêtés à l'ouest), bande sous tension qui choque à pied, disjoncteur à E (invite et décompte), bande
  coupée franchie à pied sans dégât, retour du courant, saut en course chronométré à la touche Espace (franchi au premier essai),
  console avant les preuves, HUD « VERDICT QZ-17 À RENDRE · CONSOLE DE TRANSIT », E qui ouvre les archives de mission, verdict
  « quarantaine » cliqué et enregistré dans la sauvegarde que lit l'écran Archives, cloison ouverte, HUD « EXTRACTION DISPONIBLE »
  seulement après. Aucune erreur de page.
- **Echo-9 (R1)** — fixture : `devVeteranSaveV188` avec l'escouade du 28 novembre (Velez, Kwan, Okafor morts au combat dans
  QZ-17, Vega blessée), écrite au profil 1 d'un contexte neuf avant le chargement (migrée par le jeu). Entrées réelles : clics
  (titre, Continuer, Commandement, CONTINUER / DÉPLOYER, Echo-9, COMPRIS), rechargement. Aucune injection dans le moteur. 8/8 :
  trois blessés graves hors du mémorial, résumé du Commandement, message du bouton (convalescents avec leur jour, Vega à soigner,
  remplaçants d'Echo-9), aucune opération lancée, bandeau « ESCOUADE À RECOMPOSER », message unique fermé par COMPRIS et
  sauvegardé, rien de rejoué au rechargement.
- R4, R5, R6, R8 et la touche 2 sont couverts par les tests Node (pas de QA navigateur dédiée).

## Vérifications

Voir le rapport de livraison de la branche (commit final) : `npm run test:all`, `check`, `i18n:check`, `build`, `check:built`.
