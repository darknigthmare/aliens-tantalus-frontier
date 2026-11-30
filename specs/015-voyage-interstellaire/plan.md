# Plan : voyage interstellaire et carte du ciel

**Spec** : `specs/015-voyage-interstellaire/spec.md`

## Architecture

| Élément | Fichier | Raccordement |
| --- | --- | --- |
| Carte (positions, secteurs, systèmes, couloirs, zones fermées, repères, coût, durée, route) | `src/star-chart-v188.js` (nouveau, pur) | Lit `WORLDS` sans le modifier. `jumpFuelCostV188` est la seule fonction de coût ; `galaxy-jump-v115.js` l'appelle dans `getJumpReadinessV115` |
| Règles du saut | `src/galaxy-jump-v115.js` | Chaque refus porte un code (`codes`, même ordre que `reasons`) ; une balise de secteur est joignable comme escale ; zone fermée refusée ; reste inchangé (préparation, annulation, débit à l'arrivée) |
| Durée | `src/galaxy-travel-v188.js`, `src/travel-messages-v188.js` | Jours selon la distance ; 14 jours seulement pour un monde inconnu de la carte ; les messages lisent la durée du reçu du saut |
| Voyage (état, étapes, réveils, vivres, vieillissement, journal, rapport, textes) | `src/voyage-v188.js` (nouveau, pur) | Champ additif `voyageV188` (`src/save.js` : création et normalisation, comme `travelMessagesV188`) |
| Dessins (carte, vue système, vue orbitale, titre) | `src/star-map-view-v188.js` (nouveau) | Canvas, emplacements `voyage-*` ; aucun dessin par image |
| Séquences de saut | `src/voyage-cinematics-v188.js` (nouveau) | Rejoignent `CINEMATICS_V188` ; même lecteur Canvas que les autres cinématiques (passer, avancer) |
| Interface | `src/voyage-ui-v188.js` (nouveau) | Reçoit les services de l'application (`runTimedMutation`, `commitCandidateV188`, lecteur de cinématiques, dialogue de scène) ; n'écrit jamais dans le stockage |
| Hub | `src/hub-voyage-v188.js` (nouveau mixin) | Ajouté en fin de la liste `NativeHubGame` : la chaîne épinglée `withForgeShipRuntimeV141(withHubPrologueRoomsV188(withHubEcho8LockerV188(NativeHubGame)))` est inchangée |
| Application | `src/app.js` | Positions et panneau de navigation délégués à l'interface ; même bouton `data-confirm-jump-v115` ; extras d'arrivée partagés (`settleJumpArrivalExtrasV188`) entre l'ancien compte à rebours et le caisson |
| Lanceur de développement | `devtools/dev-catalog-v188.js`, `dev-fixtures-v188.js`, `dev-session-v188.js` | Catégorie « Voyage interstellaire » ; les étapes passent par les règles du voyage ; neuf fichiers |
| Sites d'atterrissage (2026-11-28) | `src/landing-sites-v188.js` (nouveau, pur) | `voyage-v188.js` lit le catalogue ; `app.js` passe `landingSiteV188` à `engine.start` ; `game-v52-level-runtime.js` place l'équipe au nœud du site et toutes les vagues derrière la zone sûre depuis ce point |
| Passager clandestin (2026-11-28) | `src/voyage-stowaway-v188.js` (nouveau, pur) | Quête ajoutée en fin de `CREW_QUESTS_ALL_V188` ; message `stowaway` de `travel-messages-v188.js` ; PNJ et contact dans `hub-voyage-v188.js` ; dialogue dans `voyage-ui-v188.js` |
| Carte sur téléphone (2026-11-28) | `styles.css`, `star-map-view-v188.js` | Plus de grille ni de carte masquée sous 760 px ; le geste qui se termine sur un monde ne le sélectionne pas |
| Hors ligne / distribution | `sw.js` (6 modules, cache renommé), `scripts/verify-public-release-v86.mjs` (chemins source exacts) | `verify-audit-v143.mjs` suit le nom de cache |

## Déroulement d'un saut

1. **Table de navigation** (passerelle, ou « 03 // NAVIGATION » au Commandement) : choix du monde, coût et raisons affichés, `confirmVoyageV188` enregistre le saut confirmé. Rien n'est débité.
2. **Caisson** (baie cryogénique) : `departVoyageV188`. Sans réveil, l'arrivée est réglée dans la même transaction. Avec un réveil, la première moitié du trajet est passée, le réveil est enregistré, la séquence « réveil en cours de route » joue.
3. **Réveil** : carte de choix, ou d'abord une partie à bord (passager clandestin à trouver en baie véhicules ; alerte de pont jouée par la crise du hub), puis retour au caisson.
4. **Arrivée** : `arriveVoyageV188` appelle `prepareJumpV116` puis `confirmJumpV115` (mêmes contrôles, débit du carburant), ajoute les jours restants, retire les vivres, tient le journal. L'application joue ensuite la simulation des mondes (`simulateElapsed`), puis `finalizeArrivalV188` fige le résumé.
5. **Séquence, rapport de veille, vue orbitale.**

## Nombres retenus [PROPOSÉ]

| Sujet | Valeur |
| --- | --- |
| Vitesse | 0,74 année-lumière par jour ; transfert dans un système : 1 jour |
| Carburant | dans un système : 1 ; saut libre dans un secteur : 0,5 par a.-l. (minimum 2) ; couloir balisé : 0,3 par a.-l. (minimum 3) ; direct hors couloir : 1 par a.-l. (minimum 6) |
| Ligne principale | Acheron → Cocyte 10,7 a.-l., 15 j, 4 ; Cocyte → Nacre-7 7,6 a.-l., 11 j, 4 ; Nacre-7 → Echo Basin 4,5 a.-l., 7 j, 3 ; Echo Basin → TR-0 3,5 a.-l., 5 j, 2 ; TR-0 → Cocyte 8,8 a.-l., 12 j, 5. Total : 18 unités de carburant, 50 jours, 9 unités de vivres |
| Vivres | 1 unité par 7 jours d'hypersommeil (arrondi au-dessus) ; 1 unité par jour éveillé ; réserve vide : rationnement, moral −5, saut non refusé |
| Réveils | 18 chances sur 100 par saut admissible ; jamais au premier saut, ni sur un trajet de moins de 5 jours, ni deux sauts de suite ; 1 jour éveillé |
| Zones fermées | Secteur Neroid (quarantaine) jusqu'à « Le dernier relais » ; Espace profond (interdit) jusqu'à la fin de l'Acte V |
| Séquences | complète 34 s, courte 8 s, réveil 10 s |
| Carte | 11 secteurs, 30 systèmes, 15 couloirs, 6 repères |

## Choix

- **Compte à rebours remplacé par le caisson.** Le reçu `jumpV116` garde sa forme : la préparation est datée 8 secondes avant l'arrivée, sans attente. Un compte à rebours lancé avant ce lot reste réglé par l'ancien planificateur.
- **Ne jamais bloquer.** Chaque réveil a un choix gratuit ; un choix ne fait jamais passer coque, énergie ou support-vie sous les seuils du saut ; après un réveil, MU/TH/UR complète le carburant et les systèmes jusqu'au strict nécessaire plutôt que de laisser le vaisseau entre deux étoiles. Une crise ou une infestation à bord retiennent toujours le saut : elles se jouent dans le vaisseau.
- **Simulation des mondes.** La simulation existante plafonne chaque appel à 30 jours : un trajet plus long fait avancer la date de toute sa durée, mais les mondes de 30 jours au plus.
- **Caisson.** Le contact est posé sur la capsule ouverte déjà dessinée dans la baie cryogénique (celle du prologue) ; il ne prend la touche E que si un saut l'attend.
- **Titre.** Un disque Canvas du monde en orbite est posé dans la couche « planète » de la scène du titre (il suit sa parallaxe) quand aucune des trois images existantes ne représente ce monde ; dessiné à chaque rendu de la scène, jamais par image.

## Mesures (même scène, 1440×900, Chromium sans écran)

| Mesure | Avant (001a20bd) | Après |
| --- | --- | --- |
| Écran titre, durée d'image médiane sur 6 s (deux passes) | 66,7 ms ; 100 ms | 83,3 ms ; 100 ms |
| Carte galactique, `renderAll()` médian sur 35 appels (deux passes) | 95 ms ; 173 ms | 164 ms ; 108 ms |
| Carte galactique au repos, durée d'image médiane | 16,7 ms | 16,7 ms |
| Redessin de la carte (zoom), médian sur 190 appels | — | 7,8 ms |

Les passes se recouvrent : aucun écart mesurable au-delà de la variation d'une passe à l'autre sur cette machine partagée. Aucun gain ni perte n'est annoncé.
