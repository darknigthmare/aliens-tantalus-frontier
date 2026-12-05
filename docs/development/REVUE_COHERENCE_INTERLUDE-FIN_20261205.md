# Revue de cohérence · segment INTERLUDE-FIN (2026-12-05)

Document de développement, source seulement (admis par chemin exact dans `scripts/verify-public-release-v86.mjs`, jamais publié).

Périmètre : crise et traque de l'Interlude au pont 2, station Asphodèle S1-S4, audience Halloran et autres face-à-face, conseil de guerre, Acte IV (route du dépôt, Cocon noir, arrivée en surface), Acte V (murs du port, évacuation, course des APC, remorque, pont, Reine du dépôt), fins, générique, épilogue, appel de la Saison des Reines.

Base : `43b87071`. Serveur de développement local (`node scripts/dev.mjs`, port 5021), Chromium piloté par Playwright avec de vraies touches et de vrais clics. Références : bible `docs/narrative/CAMPAGNE_PRINCIPALE.md` (§5.4 à §5.8), `docs/development/AUDIT_CONTENU_V188.md`, `docs/development/QUESTIONS_PROPRIETAIRE_V188.md`, `specs/012-outils-dev/`.

## Parcours joué

Entrée du lanceur la plus proche de l'Interlude : **`main-interlude-alert`** (hub, pont 2, alerte de quarantaine ouverte après CIN-40, marine à x 760).

| Étape | Entrée | Mode | Résultat |
| --- | --- | --- | --- |
| Interlude, traque du pont 2 | `main-interlude-alert` | Réel, sans injection | 4 xénomorphes abattus au tir (F tapé), échelles, conduit de la quarantaine, armurerie → colonne → réacteur → support-vie, Jun Park sauvé, choix affiché, CAPTURER, CIN-41, loyauté de BISHOP-9 83 → 63 |
| Interlude, texte du choix (EN) | `main-interlude-choice` | Réel | Texte anglais vérifié |
| S1 « L'arrimage » | `station-s1` | Réel, **mode dieu** | Quai, collier, manivelle, traces, récupérateurs ; anneau atteint, mission non terminée |
| S2 Cassius, S3 laboratoire, S4 cale, murs du port | `checkpoint-station-s2-cassius`, `checkpoint-station-s3-lab`, `checkpoint-station-s4-hold`, `main-act5-port-walls` | Départs observés, **mode dieu** | Point d'arrivée, phase, HUD et premières menaces cohérents |
| Conseil de guerre | `main-council` | Réel (interface) | Recommandation « Tenir », Vega suit ; texte EN vérifié |
| Audience Halloran | `main-halloran-hearing` | Réel (interface) | Audience perdue (mauvais choix de clics du script) ; textes lus |
| Acte IV | `main-act4`, `main-story-route-depot` | Départs observés | Secteurs 2 → 3 ; route du dépôt lancée |
| Acte V, dernier trajet | `main-act5-last-run` | Réel (E, D, F, C/X) | Fret largué sur le pont, mission accomplie |
| Acte V, Reine du dépôt | `main-act5-depot-queen` | Réel | Reine tuée au carrefour ; remorque des colons arrachée par la Reine |
| Fins | `ending-freight-first`, `ending-relay-speaks` | Cinématiques regardées | CIN-61, appel (« 2 ») |
| Générique, épilogue, Saison des Reines | `ending-credits`, `ending-epilogue`, `queens-call` | Regardés | Appel de Nacre-7 ouvert **après** correction de la fixture C4 (voir IF-08) |

**Fixtures** : celles du lanceur (`devtools/dev-fixtures-v188.js`, injections déclarées par chaque entrée). **Injections ajoutées** : mode dieu du panneau DEV pour S1, les départs de checkpoints et les murs du port ; aucune pour la traque de l'Interlude réussie (le mode dieu ne couvrait pas encore le hub, voir IF-09). **Lectures du moteur** : positions, lieux, phase et invite lus pour guider le script ; aucune écriture dans l'état du jeu.

Non joué de bout en bout : S1 complet, S2-S4 complets, Cocon noir, évacuation, course des APC hors du dernier trajet. Les seconds entrées de station n'ont été vues qu'à leur départ.

## Constats

Sévérité : P0 bloquant, P1 important, P2 mineur. Axes : **Complétude** (documents du projet) et **Univers** (cohérence avec Alien et cohérence interne présentée au joueur).

| Id | Sév. | Axe | Où | Constat et preuve | Attendu |
| --- | --- | --- | --- | --- | --- |
| IF-01 | P1 | Univers | `src/hub-v51-runtime.js:501` (`count` par défaut 4), `src/app.js:1196-1209` (épinglé) | La crise forcée de l'Interlude fait naître **4 xénomorphes adultes** d'un seul conteneur ou blessé. Après les 4 abattus, laissant de l'acide, le choix dit « La créature est maîtrisée… LA CAPTURER ». Le tableau des registres de la bible (ligne de l'Interlude) dit « créature unique » ; §5.4 dit « détruire la créature, ou la capturer ». Un hôte donne une créature (cycle de vie d'*Alien*, 1979). | Une seule créature, blessée ou acculée puis tenue dans la cellule, ou un texte qui correspond à ce qui est joué. **Question Q-IF-1.** |
| IF-02 | P1 | Complétude | `src/hub-v51-runtime.js:870` (invite), tir du hub (cadence 0,18 s, dégâts 28, une balle par appui) | L'invite dit « F / ENTRÉE — TIRER ». Garder F tire une seule balle : marine mort en 8 à 10 s. Taper F règle la traque sans dégâts (4 éliminations), ce qui rend la soudure et le routage facultatifs. | Décider du tir maintenu au hub et de la difficulté de la traque. Aucun rééquilibrage fait. **Question Q-IF-2.** |
| IF-03 | P2 | Complétude | Entrée `main-interlude-alert` | L'entrée pose le marine au milieu des menaces : sans mode dieu, il meurt immobile en 8 s (mesuré). | Accepté pour un outil de test ; noté pour les QA. |
| IF-04 | P2 | Univers | `src/app.js:5352` (épinglé) | Toast « Crise neutralisée dans le niveau. » : vocabulaire de développement sur un écran joueur. | Formulation de bord, par exemple « Pont sécurisé. » |
| IF-05 | P2 | Complétude | Conduits, support-vie | Jun Park n'est pas dessinée dans le conduit (lacune déjà connue de §5.4). | Silhouette ou indice visible au sauvetage. |
| IF-06 | P1 | Complétude | Acte IV, dépôt ; `src/story-dossier-v188.js` | Absents (bible §5.5) : berceaux QZ17 de la galerie basse, cocons humains aux badges de Port-Méridien et QZ-18, enregistreur signé Asphodèle. La pièce de dossier « Berceaux et cocons du dépôt » est accordée à la seule fin de mission. | Les accessoires de la révélation dans le niveau, ou une pièce gagnée par une interaction. Lot de décisions de l'intégrateur (Acte IV) : constat seulement. **Question Q-IF-3.** |
| IF-07 | P1 | Complétude | `main-story-route-depot` | « La route du dépôt » se joue dans un gabarit intérieur de colonie, pas dehors sous la pluie (déjà marqué [À CRÉER]). | Extérieur de surface, ou décision de garder l'intérieur. **Question Q-IF-4.** |
| IF-08 | P1 | Complétude | `devtools/dev-fixtures-v188.js` (`applyPendingDecisions`) | Le choix C4 par défaut des fixtures était `'quarantine'`, qui n'est pas une option. La décision restait donc en attente dans toutes les entrées après C4 : la boîte « Le culte du port · décision » s'ouvrait par-dessus le conseil, les fins et l'appel de Nacre-7. | **Corrigé** : `'marshals'`, refus levé en erreur, test de régression. |
| IF-09 | P2 | Complétude | `devtools/dev-session-v188.js` | Le « Mode dieu » ne s'appliquait qu'au moteur de mission : les bascules n'étaient appliquées qu'après sa mise à jour, jamais pendant la seule boucle du hub. | **Corrigé** : la boucle du hub applique aussi les bascules ; un marine mort n'est pas ranimé. Vérifié en navigateur (santé 100 pendant 24 s contre mort en 8 s sans). |
| IF-10 | P2 | Univers | Conseil de guerre | Le conseil montre le nom de la fin avant le choix (« → « Les vivants, sans preuve » »). | Montrer la conséquence sans nommer la fin. **Question Q-IF-5.** |
| IF-11 | P2 | Univers | `src/voyage-v188.js`, `src/galaxy-travel-v188.js` (hors segment) | L'ordinateur du Tantalus s'appelle MU/TH/UR, nom de celui du *Nostromo* (*Alien*, 1979). Choix du projet (bible §1). | Garder, ou nommer l'ordinateur du Tantalus autrement. **Question Q-IF-6.** |
| IF-12 | P2 | Univers | Écran Commandement (hors segment) | « Profil 1 · 143.0.0 » : numéro de version sur un écran joueur. | Version réservée aux outils de développement. |
| IF-13 | P2 | Complétude | Fixtures de fin de campagne | J01 06:00 et « 0 opérations » face à 17 sorties : artefacts de fixture, pas un état atteignable en jeu. | Noter pour les QA ; aucun changement. |
| IF-14 | P2 | Complétude | S1, quai | La position de la manivelle est gênée par un obstacle ; debout dessus, l'invite montre la porte verrouillée au lieu de la manivelle. | Manivelle atteignable et prioritaire sur l'invite de la porte. |
| IF-15 | Obs. | Complétude | S1, collier du quai | Une fois, 11 hostiles présents au collier pendant la phase du quai ; non reproduit à l'arrêt, cause inconnue. | À surveiller. |
| IF-16 | Obs. | Complétude | Acte V, dernier trajet | 0 coureur observé, chaleur de la tourelle à 0 % : run trop court pour conclure. | À rejouer. |
| IF-17 | P2 | Univers | Titres de mission de station | « ASPHODÈLE · L'ARRIMAGE » affiché tout en capitales au départ de mission. | Vérifier que la casse suit la convention des autres titres. |
| IF-18 | P2 | Univers | `src/story-act5-v188.js:506` | Épilogue `origin-18` : « Tout le convoi est arrivé. C'est rare. » est dit quelle que soit l'issue du convoi (la Reine a pourtant arraché la remorque des colons dans le run joué). | Ligne conditionnée au convoi, ou variante. **Question Q-IF-7.** |

Totaux : **P0 : 0 · P1 : 5 · P2 : 11 · observations : 2**. Par axe : Complétude 9 (P1 4, P2 5) et 2 observations ; Univers 7 (P1 1, P2 6).

Lots de l'intégrateur non refaits (constats seulement) : IF-06 relève du lot de décisions Acte IV. Rien d'anormal relevé sur CIN-50 ni sur l'approche Delta/Kappa dans les départs observés.

## Corrections

1. **IF-08** `devtools/dev-fixtures-v188.js` : choix C4 par défaut `'marshals'` ; une option refusée lève une erreur de fixture au lieu de laisser la décision en attente.
2. **IF-09** `devtools/dev-session-v188.js` : `instrumentHubV188` enveloppe la mise à jour du hub et applique les bascules (mode dieu, révélation) ; la santé n'est remontée que si le marine est vivant.
3. Tests : `scripts/verify-dev-tools-v188.mjs`. Les entrées après C4 (conseil, audience, dernier trajet, fins, générique, appel des Reines) ont C4 réglé et aucune décision en attente ; `colony-c4-decision` reste en attente. Le hub est instrumenté.

Aucun texte joueur modifié, aucun rééquilibrage d'arme, aucun module Forge ni Xeno Trials touché.

## Questions au propriétaire

Reportées dans `docs/development/QUESTIONS_PROPRIETAIRE_V188.md`, section « Revue INTERLUDE-FIN (2026-12-05) ».
