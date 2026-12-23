# Questions au propriétaire — lot V188

Questionnaire de décision établi le 2026-11-15 sur le commit `b45e9eb`. Il rassemble les points encore ouverts du jeu : bible des campagnes (`docs/narrative/CAMPAGNE_PRINCIPALE.md`), features Spec Kit `specs/001-salles-hybrides-2d-25d/` et `specs/002-cales-qz17-profondeur-combat/`, marqueurs `[PROPOSÉ]` du code (`src/`) et constats des dernières chasses aux bugs.

Ce document est un fichier source de développement. Il est exclu du build public (`scripts/verify-public-release-v86.mjs`).

## Réponses reçues (2026-11-15)

| # | Réponse |
| --- | --- |
| 31 | A — d'autres soutes ou cales de mission, après évaluation de la cale QZ-17 |
| 38 | Le surplus vient d'un bonus de conséquence présent sur toutes les missions de paire : **gardé et annoncé** dans le plan d'opération (confirmé) |
| 39 | A — réduire la pression ennemie pendant la phase P-5000, sans toucher au véhicule |
| 63 | A — défilement automatique du rail jusqu'à la phase active (appliqué par défaut) |
| 78 | B — portraits en primitives Canvas avec un signe distinctif |
| 79 | A — primitives Canvas pour tout nouvel élément |
| 80 | Garder la ligne du §45.1 telle quelle (l'exclusion vaut pour la session de travail) |
| 86 | A — noms propres gardés tels quels, avec accents |

Décisions prises hors questionnaire le même jour : grâce de 4 s seule pour QZ-17 ; mission de Jeri en solo ; l'objectif des conduits ne compte que le joueur ; un checkpoint par phase dans `special-cargo-brutal` (et avant la passerelle d'extraction en extérieur).

## Comment répondre

- Répondre par numéro et lettre, par exemple : `12: B`, `40: A`, `71: C`.
- Une réponse libre est possible : `12: B, mais seulement en Horreur`.
- **Toute question sans réponse prend l'option marquée (Recommandé).**
- Les étiquettes indiquent l'urgence :
  - **[BLOQUANT]** : le code ne peut pas avancer sans la réponse ;
  - **[PRODUCTION]** : la réponse est nécessaire avant de produire le contenu concerné ;
  - **[PLUS TARD]** : la réponse peut attendre.
- Les valeurs chiffrées `[PROPOSÉ]` restent réglables après les tests de jeu sans nouvelle décision (§56.1). Une question ne porte sur une valeur que lorsqu'elle change une règle ou un contenu.

**Déjà tranché, donc absent de ce questionnaire :** toutes les lignes **Validé** des §12, §27.4, §44.3 et §45 à §45.3 ; ainsi que, pendant cette session, la zone sûre à l'insertion, la seule période de grâce pour QZ-17, la mission de ruche de Jeri en solo, l'objectif des conduits qui ne compte que le joueur, un checkpoint par phase dans `special-cargo-brutal`, la règle « l'invite affichée a toujours raison » pour E, l'Interlude qui remplace toute crise ordinaire, le libellé « Récupérer les renseignements du synthétique », les libellés courts de la carte galactique sur téléphone, le libellé conservé de LV-895 et la mise en attente de la Forge.

**Franchise :** aucune option ci-dessous ne promet une fidélité « 1:1 ». Les questions distinguent l'**apparence documentée** (ce que montrent les œuvres de référence), l'**adaptation du projet** (ce que le jeu invente ou simplifie) et ce qui reste **à définir**.

## Synthèse

| Thème | Questions | Dont [BLOQUANT] |
| --- | --- | --- |
| 1. Narration et campagne principale | 12 | 0 |
| 2. Campagnes annexes et Partie III | 9 | 0 |
| 3. Hubs : Tantalus, Asphodèle, Port-Méridien | 9 | 0 |
| 4. Level design et 2,5D | 7 | 1 |
| 5. Combat et équilibrage | 9 | 2 |
| 6. Ennemis et castes | 6 | 0 |
| 7. Économie et progression | 6 | 0 |
| 8. Frontier Forge | 4 | 0 |
| 9. Interface, UX et mobile | 6 | 1 |
| 10. Accessibilité | 4 | 0 |
| 11. Audio | 5 | 0 |
| 12. Art sans génération d'image | 8 | 2 |
| 13. Localisation | 5 | 1 |
| 14. Sauvegardes | 5 | 0 |
| 15. Performance | 3 | 0 |
| 16. Diffusion et outils | 5 | 0 |
| **Total** | **103** | **7** |

---

## 1. Narration et campagne principale

### 1. Course APC de l'Acte V [PRODUCTION]
*Contexte : §5.6, étape 4 — « nouvelle course APC, à construire à partir du chapitre existant » ; `last-course-tantalus` pointe aujourd'hui vers `special-apc-convoy` (Acte III).*
- A. Un nouveau chapitre construit à partir du moteur de `special-apc-convoy`, avec son tracé et son état propres. **(Recommandé)** — la bible le demande, et l'Acte III garde sa sauvegarde et ses tests intacts.
- B. Rejouer le chapitre de l'Acte III avec un autre état de départ.
- C. Remplacer la course par une mission de siège au complexe.

### 2. Le pont qui cède [PRODUCTION]
*Contexte : §5.6, étape 5 — lâcher la remorque de fret ou celle des colons en retard.*
- A. Choix chronométré pendant la course, sans pause. **(Recommandé)** — le registre Action de l'Acte V vit de la pression du temps.
- B. Choix en pause, dans un cadre de dialogue.
- C. Pas de choix : la remorque de fret est perdue d'office.

### 3. Vega avec 5 pièces mais sans canal sûr [PRODUCTION]
*Contexte : §5.7.1 — cas non écrit, implémenté `[PROPOSÉ]` dans `src/story-dossier-v188.js` : Vega tient la colonie.*
- A. Valider : Vega tient la colonie (« Les vivants, sans preuve »). **(Recommandé)** — cohérent avec la règle « protéger avec 5 pièces ou plus » du §5.6.
- B. Vega cède le dépôt pour sauver l'équipage.
- C. Vega convoque une scène supplémentaire où Echo-9 doit la convaincre.

### 4. Seuil du face-à-face au quai [PRODUCTION]
*Contexte : §5.6, étape 8 — on gagne « si le dossier est assez solide » ; le seuil n'est pas chiffré.*
- A. 5 pièces, le même seuil que l'option *Transmettre*. **(Recommandé)** — une seule règle, lisible dans « DOSSIER QZ17 · n/7 ».
- B. 6 pièces, le seuil de l'identité du signataire.
- C. 5 pièces et palier *Rétablie* de la colonie.

### 5. Forme de l'épilogue [PLUS TARD]
*Contexte : §5.8 `[PROPOSÉ]` — épilogue jouable, sans combat, visite des trois lieux.*
- A. Épilogue jouable au Tantalus seulement, puis plans fixes pour Port-Méridien et Asphodèle. **(Recommandé)** — le Tantalus existe déjà ; les deux autres hubs ne sont pas construits.
- B. Visite jouable des trois lieux.
- C. Cinématique seule (CIN-90).

### 6. Missions de la station S1 à S4 [PRODUCTION]
*Contexte : §7.2, §5.7.1 — *Transmettre* exige Asphodèle reprise ; la pièce de CASSIUS (S2) est « pas encore jouable ».*
- A. Produire S1 à S4 comme missions, avant le hub Asphodèle. **(Recommandé)** — elles débloquent la fin « Le relais parle » et une pièce du dossier sans attendre le hub.
- B. Produire les missions et le hub ensemble.
- C. Reporter la station après l'Acte V.

### 7. Choix CASSIUS [PLUS TARD]
*Contexte : §5.7.1 et §38.12 — conserver ou effacer CASSIUS entre S2 et S4.*
- A. Choix définitif, pris une fois. **(Recommandé)** — les conséquences au conseil de guerre restent claires et testables.
- B. Choix réversible jusqu'à S4.
- C. Pas de choix : CASSIUS est toujours conservé.

### 8. Fil du dossier caviardé (`origin-20`) [PLUS TARD]
*Contexte : §2.4.3, §56.6 — quatre fragments placés dans des lieux qui n'existent pas encore.*
- A. L'intégrer avec le hub Asphodèle, comme proposé au §56.6. **(Recommandé)** — le placer ailleurs déplacerait des scènes de la bible.
- B. Placer provisoirement les fragments au Tantalus.
- C. Retirer le fil.

### 9. Premières quêtes du Tantalus [PRODUCTION]
*Contexte : §8.1 — 16 quêtes conçues, aucun ordre de production.*
- A. Les quêtes qui nourrissent le dossier et l'Acte V : DAVID-8R, Harlow, Rook, Vega. **(Recommandé)** — elles servent directement la fin de la campagne.
- B. Celles qui suivent le prologue : Velez, Kwan.
- C. Les 16 dans l'ordre des actes.

### 10. Recrues (Mara Voss, Nadia Bensaïd, Jonas Reed, Jun Seo) [PRODUCTION]
*Contexte : §8.3, §56.8 — recrutement de Nadia au palier *Rétablie* encore à faire.*
- A. Recrues jouables avec une apparence composée dans le créateur de personnage existant. **(Recommandé)** — aucune image nouvelle n'est nécessaire.
- B. Recrues seulement narratives tant qu'aucun art propre n'existe.
- C. Reporter le recrutement.

### 11. Textes `[PROPOSÉ]` du prologue et de l'Interlude [PRODUCTION]
*Contexte : §56.7, §56.9, §56.11 — réplique de Vega, 37 messages retardés, personnel du quai nord, réplique de Jun Park, CIN-03, CIN-40/41.*
- A. Les valider en bloc. **(Recommandé)** — ils sont joués, traduits et testés ; une retouche ponctuelle reste possible.
- B. Les relire un par un avant validation.
- C. Les réécrire.

### 12. Cinématiques restantes [PRODUCTION]
*Contexte : §10 — CIN-21, CIN-59, CIN-60, CIN-61, CIN-70 à CIN-73, CIN-80, CIN-90 `[PROPOSÉ]`.*
- A. Le même lecteur Canvas que le prologue, décors en primitives provisoires. **(Recommandé)** — le lecteur existe et suit le §10 (`src/story-cinematics-v188.js`).
- B. Attendre un art définitif.
- C. Remplacer par des cartons de texte.

---

## 2. Campagnes annexes et Partie III

### 13. Ouverture du chantier des campagnes annexes [PLUS TARD]
*Contexte : §54, étape 10 — « une fois le cœur du jeu solide » ; §13.5 — déblocage à la fin de la campagne principale.*
- A. Après le premier test de joueurs de la tranche verticale.
- B. Après l'Acte V et la fin jouable de la campagne principale. **(Recommandé)** — le déblocage des annexes dépend d'une fin qui n'existe pas encore.
- C. En parallèle, dès maintenant.

### 14. Ordre de production des annexes [PLUS TARD]
*Contexte : §20 `[PROPOSÉ]` — 1 → 5 → 2 → 3 → 4 ; le déblocage progressif est validé (§13.5), pas l'ordre de production.*
- A. Valider 1 → 5 → 2 → 3 → 4. **(Recommandé)** — on commence par les campagnes qui réutilisent le plus de chapitres jouables.
- B. Suivre l'ordre de déblocage : 1 et 4, puis 2, 3, 5.
- C. Une seule campagne annexe complète avant de décider la suite.

### 15. Déplacement des `worldId` des chapitres V131 [PRODUCTION]
*Contexte : §13.4, §44.2 — déplacement validé, calendrier non fixé ; les chapitres sont sur `world-05-lethe`.*
- A. En une fois, dès maintenant, avec une migration de sauvegarde.
- B. Campagne par campagne, au moment où chacune est produite. **(Recommandé)** — chaque déplacement est testé avec le parcours et la reprise de sa campagne.
- C. Ne pas déplacer et garder Cocyte comme monde d'accueil.

### 16. Ampleur d'une première version des annexes [PLUS TARD]
*Contexte : §13.1 — 7 à 9 h d'histoire par campagne.*
- A. Garder 7 à 9 h dès la première version.
- B. Livrer d'abord un arc jouable par campagne, puis les compléter. **(Recommandé)** — on teste le fil QZ17 et la carte galactique sans produire 40 h de contenu d'un coup.
- C. Réduire définitivement chaque campagne à 4 h.

### 17. Première mécanique nouvelle à créer [PRODUCTION]
*Contexte : §37.3 — 16 mécaniques ; les chantiers de reconstruction et les faux signaux du détecteur sont déjà faits (V188).*
- A. Largage de remorque et face-à-face sans tir. **(Recommandé)** — elles servent l'Acte V de la campagne principale.
- B. Capture d'organisme vivant et test biologique.
- C. Apesanteur et gravité faible.
- D. Jauge de contamination.

### 18. Archives MIRE fidèles et licence [PLUS TARD]
*Contexte : §26.10 — reproduire des œuvres « relève de la licence et du propriétaire ; cette bible ne le vérifie pas » ; Hadley's Hope validée comme première archive fidèle.*
- A. Produire d'abord les archives originales et confirmer la licence avant toute archive fidèle. **(Recommandé)** — la condition juridique n'est pas vérifiée.
- B. Commencer Hadley's Hope sans attendre.
- C. Abandonner les archives fidèles.
- **Réponse du 2026-12-22 :** le propriétaire répond « oui » à la question de la licence et accepte la publication des archives fidèles sur `main`. Le projet n'a pas vu de document.

### 19. Protocoles MIRE [PLUS TARD]
*Contexte : §26.9 — un protocole à la fois, effets proposés à équilibrer.*
- A. Valider la règle « un seul, jamais obligatoire » et les effets proposés. **(Recommandé)** — ils restent modestes et lisibles.
- B. Deux protocoles équipables.
- C. Supprimer les protocoles ; les archives donnent seulement une pièce de renseignement.

### 20. Missions des sites frontaliers [PLUS TARD]
*Contexte : §25 — 32 contrats uniques sur les mondes `frontier-adaptation`.*
- A. Gabarits de missions génériques existants, avec un texte et un objectif propres à chaque site. **(Recommandé)** — 32 niveaux faits à la main ne sont pas réalistes avant les campagnes.
- B. Niveaux faits à la main.
- C. Reporter ces contrats.

### 21. Coût du voyage galactique [PRODUCTION]
*Contexte : §13.2, §38.14 — temps et carburant à créer ; ressource `fuel` existante (`src/save.js`).*
- A. Coût fixe par saut, en carburant et en jours, affiché avant le départ. **(Recommandé)** — simple à lire et à équilibrer.
- B. Coût proportionnel à la distance sur la carte.
- C. Voyage gratuit, seul le temps passe.

---

## 3. Hubs : Tantalus, Asphodèle, Port-Méridien

### 22. Méthode de construction d'Asphodèle [PRODUCTION]
*Contexte : §7.3 — « la Frontier Forge est le chemin naturel » ; la Forge est en attente.*
- A. Construire les modules directement dans le moteur du hub, comme les pièces du Tantalus. **(Recommandé)** — on ne dépend pas d'un outil mis en attente.
- B. Attendre la réouverture de la Forge.
- C. Un menu de navigation provisoire.

### 23. Plan général d'Asphodèle sans vue V3 [PRODUCTION]
*Contexte : §42.1, §40.4 — hub explorable complet validé ; le mode `ground-plane` V3 et les planches 8 directions n'existent pas.*
- A. Anneau et rayons en couloirs de profondeur (V2), modules en V1, tout parcouru à pied. **(Recommandé)** — la station reste explorable avec le moteur et l'art existants.
- B. Construire d'abord le mode V3.
- C. Plan en carte cliquable.

### 24. Gestion de Port-Méridien [PRODUCTION]
*Contexte : §43.1 — vue de gestion V3 proposée ; §56.8 — la table de reconstruction est jouable au Commandement.*
- A. Garder la table du Commandement et ajouter des quartiers visitables en V2, un par un. **(Recommandé)** — le système existe ; la V3 attend un moteur et un art absents.
- B. Construire la vue V3 complète.
- C. Garder la table seule.

### 25. Missions locales C1 à C5 [PRODUCTION]
*Contexte : §6.2, §56.8 — la validation d'un chantier passe aujourd'hui par n'importe quelle opération réussie sur Cocyte.*
- A. C1 puis C5 d'abord. **(Recommandé)** — C1 remplace la validation provisoire et C5 est la finale de l'Acte V.
- B. Dans l'ordre C1 à C5.
- C. Garder la validation provisoire.

### 26. Console de reconstruction physique [PRODUCTION]
*Contexte : §56.8 — console dans la salle commune ou les quartiers, encore à faire.*
- A. Une console au Commandement du Tantalus, et une au quai de Port-Méridien. **(Recommandé)** — deux lieux qui existent déjà et que le joueur traverse.
- B. Seulement dans la salle commune de la colonie, quand elle existera.
- C. Pas de console : la table reste dans l'interface.

### 27. Valeurs `[PROPOSÉ]` de la reconstruction [PRODUCTION]
*Contexte : §56.8 — ouverture après QZ-18, coûts par niveau, +3 de stabilité, +150 crédits et +10 alliage au palier *Autonome*.*
- A. Valider les règles et attendre les tests pour les chiffres. **(Recommandé)** — les règles sont cohérentes avec le §6.3 ; les chiffres se règlent sans nouvelle décision.
- B. Ouvrir la reconstruction seulement après C2, comme au §6.3.
- C. Revoir les coûts dès maintenant.

### 28. Habitants nommés de Port-Méridien [PLUS TARD]
*Contexte : §43.3 — 12 habitants nommés à terme.*
- A. Wren, Ferro et Sarrazin d'abord, puis des habitants génériques. **(Recommandé)** — ils existent déjà dans le récit et les scènes.
- B. Les 12 dès le premier quartier.
- C. Aucun habitant nommé de plus.

### 29. Vie de la colonie : nuit et événements [PLUS TARD]
*Contexte : §43.3 — cycle jour/nuit, panne, réfugiés, intrusion, tempête, visite de la compagnie.*
- A. Un événement possible par cycle entre deux missions, sans cycle jour/nuit pour l'instant. **(Recommandé)** — le temps de la colonie avance déjà entre les missions (§45.1).
- B. Cycle jour/nuit complet.
- C. Aucun événement.

### 30. Commerce Crucible d'Asphodèle [PLUS TARD]
*Contexte : §7.3, §42.2 — marché de l'anneau et commerce de pièces et d'armes.*
- A. Réutiliser l'économie existante (crédits et ressources) avec un stock limité par cycle. **(Recommandé)** — aucun nouveau système de monnaie.
- B. Troc contre ressources seulement.
- C. Pas de commerce.

---

## 4. Level design et 2,5D

### 31. Prochaines salles en profondeur [BLOQUANT]
*Contexte : §56.12 — « prochaines candidates : d'autres soutes ou cales de mission, après évaluation de QZ-17 » ; 7 pièces du Tantalus validées en V2 (§41.3).*
- A. D'autres soutes ou cales de mission, après une évaluation jouée de la cale QZ-17. **(Recommandé)** — c'est la suite prévue par la bible et le combat en profondeur y est déjà branché.
- B. Le briefing et le mess du Tantalus.
- C. La baie véhicules et la logistique.
- D. Aucune avant le test de joueurs.

### 32. Crises à bord dans les salles en profondeur [PLUS TARD]
*Contexte : `specs/001-salles-hybrides-2d-25d/spec.md` — aucune crise n'est placée dans une salle 2,5D tant que le combat en profondeur n'existe pas au hub.*
- A. Garder cette exclusion. **(Recommandé)** — le combat en profondeur n'est testé qu'en mission.
- B. Autoriser les crises au hangar.

### 33. Valeurs de profondeur [PRODUCTION]
*Contexte : §56.12 — tir à ±22, attaques à ±24, recalage de 30 %, 80 unités au hangar, allée de 36 dans la cale.*
- A. Les garder jusqu'au test de joueurs. **(Recommandé)** — elles sont testées sur le moteur réel ; seul le ressenti reste à mesurer.
- B. Élargir la bande de tir.
- C. Réduire la profondeur du hangar.

### 34. Ascenseur de service « B » de QZ-17 [PRODUCTION]
*Contexte : §56.12, limites — preuve du fragment de sceau, ascenseur non placé ; `AGENTS.md` demande qu'un accès corresponde à l'architecture visible.*
- A. Placer un ascenseur physique et accessible. **(Recommandé)** — la preuve désigne un lieu qui doit exister.
- B. Remplacer la mention par un accès qui existe (l'ascenseur de coque).
- C. Laisser tel quel.

### 35. Rôdeurs dans la cale [PRODUCTION]
*Contexte : §56.12, limites — « le nombre de rôdeurs peut dépasser trois ».*
- A. Plafonner à trois dans la cale. **(Recommandé)** — la profondeur se lit mal avec trop d'ennemis superposés.
- B. Laisser le directeur de tension décider.

### 36. Annonce des salles en profondeur [PLUS TARD]
*Contexte : §56.12 — bandeau « SALLE EN PROFONDEUR · W/S : AVANCER / RECULER ».*
- A. Garder le bandeau à la première entrée, puis un pictogramme discret. **(Recommandé)** — on apprend la règle sans écran technique répété.
- B. Garder le bandeau à chaque entrée.
- C. Le retirer.

### 37. Rues de défense de Port-Méridien en profondeur [PLUS TARD]
*Contexte : §43.1 — missions de défense en V2 (C1, C5, contrats locaux).*
- A. Décider après le test de la cale QZ-17. **(Recommandé)** — les hordes en profondeur n'ont pas encore été mesurées.
- B. Les prévoir en V2 dès maintenant.
- C. Les garder en V1.

---

## 5. Combat et équilibrage

### 38. Surplus de recherche de `pair-030-mire` [BLOQUANT]
*Contexte : chasse aux bugs (parcours `scripts/verify-bugfix-playthrough-v188.mjs`) — la mission verse 7 points de recherche de plus que les missions comparables.*
- A. Ramener le gain au barème des missions comparables. **(Recommandé)** — un écart isolé fausse l'économie de la recherche.
- B. Garder le surplus comme récompense propre à cette mission, et l'annoncer au briefing.
- C. Convertir le surplus en crédits.

### 39. Difficulté de `special-cargo-brutal` avec le P-5000 [BLOQUANT]
*Contexte : chasse aux bugs — phase de pilotage du P-5000 trop punitive ; un checkpoint par phase est déjà décidé.*
- A. Réduire la pression ennemie pendant la phase P-5000 (nombre ou cadence), sans toucher au véhicule. **(Recommandé)** — le P-5000 sert aussi dans d'autres chapitres.
- B. Renforcer le P-5000 (blindage, vitesse).
- C. Garder la difficulté et l'annoncer au briefing.
- D. N'adoucir qu'en difficulté `story`.

### 40. Bornes de la difficulté à la carte [PRODUCTION]
*Contexte : §55.4 — identifiant `custom` livré en P1-4 ; bornes non fixées dans la bible.*
- A. De 50 % à 150 % du niveau `standard` pour chaque réglage. **(Recommandé)** — assez large pour l'accessibilité, sans casser les rencontres écrites.
- B. De 25 % à 200 %.
- C. Trois crans par réglage (faible, normal, fort).

### 41. Munitions en registre Horreur [PRODUCTION]
*Contexte : §45.1 — « Horreur : peu d'ennemis, munitions rares, fuite » ; la rareté n'est pas chiffrée.*
- A. −30 % de munitions trouvées en Horreur, modulé par la difficulté. **(Recommandé)** — la règle du registre devient visible sans rendre les missions impossibles.
- B. −50 %.
- C. Pas de modification : les niveaux écrits suffisent.

### 42. Mort définitive pour une nouvelle partie [PRODUCTION]
*Contexte : §55.5, P1-2 — option choisie à la création ; les anciennes parties gardent la mort activée.*
- A. Désactivée par défaut (blessures et convalescence). **(Recommandé)** — un premier joueur ne perd pas un personnage d'histoire sans l'avoir choisi.
- B. Activée par défaut.
- C. Aucun choix par défaut : le joueur doit choisir.

### 43. Valeurs du directeur de tension [PLUS TARD]
*Contexte : §56.4 `[PROPOSÉ]` — pic à 85, relâche 30/20/10 s, multiplicateurs 0,5/0,8/1,2.*
- A. Les garder jusqu'au test de joueurs. **(Recommandé)** — seule une mesure humaine dira si la peur fonctionne.
- B. Allonger les relâches dès maintenant.

### 44. Capacités des origines [PLUS TARD]
*Contexte : §56.4, §56.6 — 10 à 15 % quand elles sont chiffrées ; 03, 11 et 16 réinterprétées.*
- A. Valider les 19 valeurs et les trois réinterprétations. **(Recommandé)** — elles sont modestes et raccordées.
- B. Revoir 03, 11 et 16.

### 45. Calendrier de la coop locale jusqu'à cinq [PLUS TARD]
*Contexte : §55.2, étape 1 ; hors P0/P1 (§56.3).*
- A. Après le test de joueurs et l'Acte V. **(Recommandé)** — c'est le lot le plus lourd et il dépend des autres (§55.9).
- B. Juste après la tranche verticale.

### 46. Mesure de la coop en ligne [PLUS TARD]
*Contexte : §55.2, étape 3 — mesurer latence et quotas de Supabase Realtime avant de s'engager.*
- A. Autoriser un prototype de mesure isolé, sans branchement au jeu. **(Recommandé)** — on décide sur des chiffres, sans risque pour la sauvegarde.
- B. Reporter toute coop en ligne.
- C. Passer directement au pair à pair (WebRTC).

---

## 6. Ennemis et castes

### 47. Enfants de l'Hôte Parfait [PRODUCTION]
*Contexte : §1.5 — renommés, mais « les visuels actuels sont adaptés d'un concept du jeu d'origine : l'art doit être refait pour être original » ; pas de génération d'image.*
- A. Les retirer du tirage des ennemis jusqu'à un art original. **(Recommandé)** — renommer ne suffit pas, et aucun art de remplacement n'est prévu.
- B. Les redessiner en primitives Canvas comme adaptation du projet.
- C. Garder les visuels actuels.

### 48. Noms français des castes [PRODUCTION]
*Contexte : `src/group-glossary-v188.js` — noms de castes `[PROPOSÉ]`, formulation du projet et non terminologie de la franchise.*
- A. Les valider. **(Recommandé)** — ils sont déjà affichés et traduits ; une retouche reste possible.
- B. Garder les noms anglais des castes en français aussi.
- C. Les relire un par un.

### 49. Reine du dépôt (Acte V) [PRODUCTION]
*Contexte : §5.6, §37.2 — Reine `[À CRÉER]`, nourrie par les livraisons QZ17.*
- A. Variante de la Reine existante, avec un comportement de poursuite propre. **(Recommandé)** — on réutilise l'art et on documente le comportement propre à la caste (`AGENTS.md`).
- B. Nouvelle créature.
- C. Pas de Reine : la poursuite est faite par une horde.

### 50. Castes suivantes à spécialiser [PRODUCTION]
*Contexte : §53.3, P1-1 — drone (recul, plafond), rôdeur et embusqué sont faits.*
- A. Guerrier et cracheur. **(Recommandé)** — ce sont les castes les plus fréquentes après celles déjà traitées.
- B. Facehugger et chestburster.
- C. Crusher et Reine.

### 51. Admissibilité des castes en profondeur [PRODUCTION]
*Contexte : §56.12 — Reine et Crusher, trop larges, sont reportés au pont de service de QZ-17.*
- A. En faire une règle générale : une caste trop large pour les allées est reportée hors de la salle en profondeur. **(Recommandé)** — la règle vérifie l'admissibilité avant la logique commune (`AGENTS.md`).
- B. Décider salle par salle.

### 52. Apparitions brèves des Yautja [PLUS TARD]
*Contexte : §21.2, §22.16 — traces surtout, apparitions brèves validées ; la règle de combat n'est pas écrite.*
- A. Le chasseur ne peut pas être combattu ; il disparaît s'il est visé. **(Recommandé)** — cela garde l'apparition brève et ne crée pas de boss imprévu.
- B. Il peut être blessé et fuit.
- C. Il peut être tué.

---

## 7. Économie et progression

### 53. Tableau « ce que le joueur gagne à chaque heure » [PRODUCTION]
*Contexte : §53.5 — à faire.*
- A. L'établir à partir des données actuelles des missions et du compte rendu. **(Recommandé)** — il révèle les écarts comme celui de `pair-030-mire`.
- B. L'établir après le test de joueurs.

### 54. Acquis de la nouvelle partie + [PLUS TARD]
*Contexte : §55.8 — « ce qui passe d'une partie à l'autre est à décider ».*
- A. Origine, apparence et archives MIRE débloquées. **(Recommandé)** — on garde l'identité du joueur sans rompre l'équilibre de l'arsenal.
- B. A, plus une partie de l'arsenal.
- C. Rien : seulement les cinématiques revisitables.

### 55. Score par mission [PLUS TARD]
*Contexte : §53.7 — à faire.*
- A. Pas de score chiffré : un bilan narratif (survivants, pièces, pertes). **(Recommandé)** — un score pousse au jeu d'action, contre le registre Horreur.
- B. Score et rang par mission.
- C. Score seulement pour les archives MIRE.

### 56. Modificateurs de partie [PLUS TARD]
*Contexte : §53.7 — cauchemar, mort définitive, ressources rares.*
- A. Ajouter seulement « ressources rares » comme réglage de difficulté à la carte. **(Recommandé)** — les deux autres existent déjà.
- B. Un écran de modificateurs séparé.

### 57. Système de prélèvement biologique [PLUS TARD]
*Contexte : §56.6 — `origin-16` donne +1 échantillon `pathogen` en attendant « un vrai système de prélèvement ».*
- A. Le créer avec la campagne annexe 4 (*Fièvre noire*). **(Recommandé)** — c'est là que la contamination et le test biologique servent.
- B. Le créer maintenant.
- C. Garder la règle actuelle.

### 58. Détail des récompenses au compte rendu [PLUS TARD]
*Contexte : commit `9d52d96` — le compte rendu montre ce qui est réellement versé.*
- A. Afficher en plus la part due à la difficulté et à l'origine, repliée par défaut. **(Recommandé)** — le joueur comprend ses gains sans écran technique.
- B. Garder seulement le total versé.

---

## 8. Frontier Forge

### 59. Quand rouvrir la Forge [PLUS TARD]
*Contexte : la Forge est en attente par décision du propriétaire ; §7.3 la cite pour Asphodèle.*
- A. Après le test de joueurs de la tranche verticale, au lancement d'Asphodèle. **(Recommandé)** — c'est le premier chantier où beaucoup de salles sont à construire.
- B. Avec les campagnes annexes.
- C. Pas avant la sortie.

### 60. Comment la rouvrir : salles en profondeur [PLUS TARD]
*Contexte : §56.12 — « Frontier Forge n'édite pas les salles en profondeur ».*
- A. Ajouter l'édition en profondeur avant toute réouverture. **(Recommandé)** — une Forge qui ne voit pas la profondeur produirait des salles incomplètes.
- B. Rouvrir en 2D seulement.

### 61. Espaces de travail Forge existants [PLUS TARD]
*Contexte : `AGENTS.md` distingue l'espace de travail Forge de la campagne et de la reprise.*
- A. Les conserver tels quels, avec une migration additive à la réouverture. **(Recommandé)** — aucune perte de travail.
- B. Repartir d'un espace vide.

### 62. Public de la Forge [PLUS TARD]
*Contexte : `AGENTS.md` — les informations techniques restent dans les outils de développement.*
- A. Outil de développement seulement. **(Recommandé)** — les écrans du joueur gardent la présentation de l'univers.
- B. Éditeur proposé aux joueurs.

---

## 9. Interface, UX et mobile

### 63. Rail des phases d'insertion sur téléphone [BLOQUANT]
*Contexte : chasse aux bugs — sur téléphone, le rail des phases (`src/mission-insertion-ui-v62.js`) cache la phase active.*
- A. Faire défiler automatiquement le rail jusqu'à la phase active. **(Recommandé)** — on garde toutes les phases et la phase active reste visible.
- B. Sur téléphone, n'afficher que la phase active et un compteur « 2/5 ».
- C. Rail vertical sur téléphone.

### 64. Audit « aucun écran technique pour le joueur » [PRODUCTION]
*Contexte : §53.9 — à faire.*
- A. Le faire avant le premier test de joueurs. **(Recommandé)** — un identifiant visible gâche la première impression.
- B. Après le test.

### 65. Carte du Tantalus pour le joueur [PRODUCTION]
*Contexte : §53.9 — « Prêt » en conception (§41).*
- A. Carte simple des ponts, ouverte depuis la pause, avec la position du joueur. **(Recommandé)** — elle aide sans changer le moteur du hub.
- B. Pas de carte.

### 66. Format du journal de bord [PRODUCTION]
*Contexte : `src/narrative-archives-ui-v68.js` — format de journal `[PROPOSÉ]` (année, jour de l'année).*
- A. Le valider. **(Recommandé)** — il évite les dates ISO techniques et reste dans l'univers.
- B. Date complète en clair selon la langue.

### 67. Niveau de soutien du téléphone [PLUS TARD]
*Contexte : §45.1 — PC clavier-souris de référence ; tactile secondaire.*
- A. Jouable au tactile, avec correctifs de lisibilité, sans optimisation dédiée. **(Recommandé)** — l'effort reste sur la plateforme de référence.
- B. Tablette seulement.
- C. Optimisation complète du téléphone.

### 68. Manette [PLUS TARD]
*Contexte : §53.8 — manette présente, qualité non évaluée.*
- A. Une passe de vérification sur la tranche verticale. **(Recommandé)** — on connaît l'état réel avant de promettre la manette.
- B. Laisser en l'état.

---

## 10. Accessibilité

### 69. Mode daltonien : panneaux HTML [PRODUCTION]
*Contexte : §56.10 — reste à faire : signaux d'interface HTML et autres codes couleur du canvas.*
- A. Étendre la palette Okabe–Ito aux panneaux et aux autres signaux. **(Recommandé)** — la décision « tout » (§45.1) n'est pas encore tenue.
- B. Limiter aux portes et au déplacement.

### 70. Étendue des sous-titres des sons [PRODUCTION]
*Contexte : P1-5 — sous-titres des sons importants.*
- A. Tous les sons de menace et d'état (détecteur, cris, alarmes, portes). **(Recommandé)** — ce sont ceux qui décident d'une action.
- B. Seulement les alarmes et le détecteur.

### 71. Lecteur d'écran [PLUS TARD]
*Contexte : §55.1 — vérification mobile et lecteur d'écran ouverte.*
- A. Menus, Système et compte rendu lisibles au lecteur d'écran. **(Recommandé)** — le jeu en Canvas ne peut pas tout exposer.
- B. Pas de soutien.

### 72. Option « moins de sursauts » [PLUS TARD]
*Contexte : §56.4 — fausses alertes du détecteur en Horreur et Tension.*
- A. Un réglage de la difficulté à la carte qui coupe les fausses alertes. **(Recommandé)** — utile aux joueurs sensibles, sans changer les registres.
- B. Pas d'option.

---

## 11. Audio

### 73. Musique pendant la pause [PLUS TARD]
*Contexte : conception actuelle — la musique continue pendant la pause.*
- A. La garder telle quelle.
- B. L'atténuer pendant la pause et couper les bruitages. **(Recommandé)** — la pause se lit clairement sans silence brutal.
- C. La couper.

### 74. Musiques en attente des morceaux Flow [PRODUCTION]
*Contexte : §53.2, P0-3 — les emplacements sans fichier rejouent la musique du menu.*
- A. Garder la musique du menu partout.
- B. Synthétiser des boucles originales provisoires pour l'alerte et le boss, hors ligne. **(Recommandé)** — la musique du menu casse la tension d'une alerte ; le dépôt sait déjà synthétiser des sons.
- C. Silence dans ces emplacements.

### 75. Sons de voix courts [PRODUCTION]
*Contexte : §45.1 — « texte + portraits, sons de voix courts, pas de doublage ».*
- A. Un grain vocal synthétisé par personnage, joué au début d'une réplique. **(Recommandé)** — il distingue les voix sans doublage ni échantillon externe.
- B. Aucun son de voix.

### 76. Ambiances des pièces [PLUS TARD]
*Contexte : §38.13 — une ambiance par pièce du Tantalus (35) et par module.*
- A. Une ambiance par secteur, pas par pièce. **(Recommandé)** — beaucoup moins de boucles pour un effet proche.
- B. Une par pièce.

### 77. Provenance des morceaux Flow [PRODUCTION]
*Contexte : §53.2 — `LICENSE_NOTICE.md` décrit une synthèse hors ligne ; il faudra y mentionner l'outil.*
- A. Ajouter une ligne par morceau livré (outil, date, prompt du §47-51). **(Recommandé)** — la provenance reste vérifiable morceau par morceau.
- B. Une mention globale.

---

## 12. Art sans génération d'image

### 78. Portraits de Wren, Ferro et Sarrazin [BLOQUANT]
*Contexte : `src/story-cinematics-v188.js`, `src/npc-dialogue-portraits-v168.js` — ces trois personnages n'affichent que leurs initiales ; la génération d'image est exclue.*
- A. Garder les initiales.
- B. Portraits en primitives Canvas avec un signe distinctif : gilet haute visibilité pour Wren, brassard à croix pour Ferro, écharpe de doyenne pour Sarrazin. **(Recommandé)** — cohérent avec les décors provisoires et avec les tenues déjà décrites au §56.12.
- C. Composer leurs portraits avec les pièces du créateur de personnage.
- D. Silhouette neutre identique pour tous.

### 79. Règle générale pour l'art provisoire [BLOQUANT]
*Contexte : §53.4, §56.11 — décors, terminal et conteneurs en primitives ; génération d'image exclue.*
- A. Primitives Canvas pour tout nouvel élément, avec échelle et proportions vérifiées. **(Recommandé)** — c'est la méthode des lots V188, testée par les passes de cohérence.
- B. Dessin à la main, hors outil, fourni par le propriétaire.
- C. Réutiliser seulement l'art existant et ne rien ajouter.

### 80. Mise à jour du §45.1 « Source des images » [PRODUCTION]
*Contexte : §45.1 indique « génération par IA, faite par le propriétaire » ; elle est désormais exclue.*
- A. Remplacer la ligne : pas de génération ; art en primitives ou fourni à la main. **(Recommandé)** — la bible doit dire la règle en vigueur.
- B. Noter une exclusion temporaire et garder les listes de commandes d'images.

### 81. Portraits d'archive des 20 origines [PRODUCTION]
*Contexte : §2.4.4 — 20 portraits prévus par génération.*
- A. Une fiche de dossier typographique (matricule, tampons, caviardage), sans photo. **(Recommandé)** — elle ne montre pas le visage du joueur, comme le prévoyait la bible.
- B. Silhouette en primitives.

### 82. Terminal de sauvegarde [PRODUCTION]
*Contexte : P0-8 — terminal placeholder dessiné au checkpoint sécurisé ; art définitif à produire.*
- A. Le garder en primitives, avec une passe de cohérence (échelle, lumière, état). **(Recommandé)** — il fonctionne et suit la règle 79.
- B. Attendre un art définitif.

### 83. Planches 8 directions et vue V3 [PLUS TARD]
*Contexte : §40.4, §44.1 — planches 8 directions pour chaque personnage présent en V2/V3.*
- A. Reporter la V3 tant qu'aucune source d'art n'existe. **(Recommandé)** — les planches 8 directions ne se font pas en primitives à une qualité acceptable.
- B. Faire la V3 avec des silhouettes simplifiées.

### 84. Expressions des portraits [PLUS TARD]
*Contexte : §53.6 — 3 expressions par membre d'équipage.*
- A. Les reporter ; l'expression passe par le texte et le cadre (couleur, neige radio). **(Recommandé)** — sans nouvelle image, c'est le seul moyen fiable.
- B. Variantes de cadre seulement.

### 85. Chapitres à art en dette [PRODUCTION]
*Contexte : §37.2, §53.4 — boss et créatures `[DETTE]` dans les chapitres V131.*
- A. Les signaler « en préparation » au joueur tant que leur art est en dette. **(Recommandé)** — on évite la mauvaise impression sans retirer le contenu.
- B. Les masquer.
- C. Les laisser tels quels.

---

## 13. Localisation

### 86. Noms propres en anglais [BLOQUANT]
*Contexte : catalogue `src/i18n-en-catalog-v185.js` — Orphée, Hiémale, Asphodèle et Port-Méridien sont gardés tels quels en anglais.*
- A. Les garder tels quels, avec accents. **(Recommandé)** — ce sont des noms originaux du projet, déjà validés (§45) ; les traduire créerait deux identités.
- B. Les garder sans accents (Orphee, Hiemale…).
- C. Les traduire (Orpheus, Asphodel, Meridian Port…).

### 87. Format des nombres [PRODUCTION]
*Contexte : commit `e935345` — nombres et dates formatés selon la langue.*
- A. Format de la langue (`1 600` en français, `1,600` en anglais), sans abréviation. **(Recommandé)** — lisible et déjà en place.
- B. Abréviations au HUD (`1,6 k`).
- C. Format unique pour les deux langues.

### 88. Panneaux dont le texte est dans l'image [PRODUCTION]
*Contexte : §55.1 — « panneaux dont les lettres sont intégrées aux images » restent ouverts.*
- A. Les redessiner en texte Canvas traduisible. **(Recommandé)** — c'est déjà la méthode des panneaux FR/EN du quai (§56.12).
- B. Les laisser en français.

### 89. Relecture anglaise [PLUS TARD]
*Contexte : §55.1 — relecture par un anglophone ouverte.*
- A. Une relecture de la tranche verticale avant toute présentation publique. **(Recommandé)** — c'est la partie la plus vue.
- B. Une relecture complète à la fin.

### 90. Autres langues [PLUS TARD]
*Contexte : §45.1 — français et anglais.*
- A. Rester en français et anglais. **(Recommandé)** — le catalogue anglais n'est pas encore relu.
- B. Prévoir une troisième langue.

---

## 14. Sauvegardes

### 91. Valeurs de la sauvegarde hors combat [PLUS TARD]
*Contexte : §56.4 — 640 px sans ennemi, 8 s sans dégât, terminal de 3 s.*
- A. Les garder jusqu'au test de joueurs. **(Recommandé)** — elles se règlent sans nouvelle décision.
- B. Rendre le terminal instantané.

### 92. Levée de protection pour les prochains lots [PRODUCTION]
*Contexte : §55, §56.1 — `src/save.js` est protégé ; levée accordée pour le lot V188.*
- A. Une levée par lot, avec son reçu d'audit, comme V188. **(Recommandé)** — chaque changement de sauvegarde reste tracé.
- B. Une levée générale pour la suite.

### 93. Conflit de synchronisation entre appareils [PLUS TARD]
*Contexte : §45.2 — synchronisation via Supabase (`src/cloud-sync-v119.js`) ; la règle à présenter au joueur n'est pas décrite dans la bible.*
- A. Montrer les deux sauvegardes (date, lieu, progression) et laisser choisir. **(Recommandé)** — aucune partie n'est écrasée sans accord.
- B. Garder toujours la plus récente.

### 94. Emplacements de partie [PLUS TARD]
*Contexte : §55.8 — la nouvelle partie + crée un nouveau profil.*
- A. Trois emplacements de partie. **(Recommandé)** — de la place pour une partie, une nouvelle partie + et un essai.
- B. Un seul emplacement.
- C. Sans limite.

### 95. Export local de sauvegarde [PLUS TARD]
*Contexte : `AGENTS.md` — préserver les sauvegardes existantes.*
- A. Ajouter un export et un import de fichier dans Système. **(Recommandé)** — une sécurité pour les testeurs, hors du nuage.
- B. Non.

---

## 15. Performance

### 96. Machine et cible de référence [PRODUCTION]
*Contexte : `AGENTS.md` — comparer la même scène et la même configuration ; aucune cible n'est fixée.*
- A. 60 images par seconde sur un PC portable de milieu de gamme, dans un navigateur Chromium. **(Recommandé)** — c'est la plateforme de référence (§45.1).
- B. 30 images par seconde.

### 97. Scènes de mesure [PRODUCTION]
*Contexte : `docs/development/GAMEDEV_GUIDANCE.md`, `performance-optimization`.*
- A. Trois scènes fixes : la cale de QZ-17, le hangar en profondeur et une horde de C-12. **(Recommandé)** — elles couvrent la profondeur, le hub et la charge maximale.
- B. Une scène par chantier, au cas par cas.

### 98. Qualité réduite sur téléphone [PLUS TARD]
*Contexte : §56.11 — grain, vignettage, pluie animée.*
- A. Un réglage « effets réduits », proposé par défaut sur téléphone. **(Recommandé)** — on garde l'image sur PC.
- B. Pas de réglage.

---

## 16. Diffusion et outils

### 99. Mode de diffusion [PLUS TARD]
*Contexte : §45.1, §53.10 — entre gratuite publique et privée, non tranché ; `LICENSE_NOTICE.md` indique un dépôt « préparé pour un titulaire de licence ».*
- A. Gratuite publique.
- B. Privée, pour un cercle de testeurs, jusqu'à une vérification de la licence. **(Recommandé)** — la condition de propriété intellectuelle n'est pas vérifiée.
- C. Privée sans limite de durée.

### 100. Premier test de joueurs [PRODUCTION]
*Contexte : §53.1, §53.11 — protocole prêt, première session bloquée par la tranche, désormais jouable (P0-1).*
- A. L'organiser maintenant sur la tranche verticale, avec 3 à 5 joueurs. **(Recommandé)** — beaucoup de valeurs `[PROPOSÉ]` attendent ce test.
- B. Après l'Acte V.

### 101. Numéro de version publique [PLUS TARD]
*Contexte : `AGENTS.md` — un suffixe `v188` identifie un module, pas la version publique.*
- A. Une version publique séparée (`0.x`), indépendante des suffixes de modules. **(Recommandé)** — elle évite de confondre lots internes et sorties.
- B. Garder V188 comme version publique.

### 102. Présentation publique [PLUS TARD]
*Contexte : §53.10 — page, bande-annonce, captures.*
- A. Après le test de joueurs et la relecture anglaise. **(Recommandé)** — les captures doivent venir d'une tranche validée.
- B. Dès maintenant.

### 103. Spec Kit pour les prochains chantiers [PLUS TARD]
*Contexte : `.ai-tools/README.md`, `specs/001-*`, `specs/002-*`.*
- A. Une feature Spec Kit pour chaque chantier majeur : Acte V, station S1–S4, prochaine salle en profondeur. **(Recommandé)** — les deux features livrées ont tenu leur périmètre.
- B. Seulement pour Asphodèle.
- C. Ne plus l'utiliser.

## Décisions du propriétaire (2026-11-22) — appliquées

Décisions reçues hors questionnaire après la course du convoi de l'Acte V (`c042b565`) et les niveaux dédiés de la colonie (`79df744c`). Elles sont appliquées sur la base `79df744c` ; le détail des règles et des valeurs est dans la bible (§5.7.1, §5.11 « Course du convoi », §6.4 « Niveaux dédiés C1-C4 ») et dans `AUDIT_CONTENU_V188.md`.

| # | Décision | Application | Reste ouvert |
| --- | --- | --- | --- |
| D1 | **Le M577 à l'échelle** dans toutes les missions APC (course du convoi et autres modes APC), au lieu des 190 px de l'ancienne planche d'action | `src/m577-scale-v188.js` : 8,8 m **[À VÉRIFIER]** à 51 px/m, soit 449 px ; boîte de collision de 449 × 112 px (coque de 2,2 m **[PROPOSÉ]**) ; substitut Canvas derrière l'emplacement nommé `m577-mission-side-scale` (aucun fichier demandé) ; deux roues par flanc sur la ligne des pieds, attelage arrière à 24 px, tourelle de toit arrière, cabine derrière le nez. Appliqué à *Dernier départ*, *La Reine du dépôt* et au convoi de l'Acte III (`special-apc-convoy`, avec ses voies). Remorques : 4,6 m **[PROPOSÉ]** (235 px), sur l'attelage. Cadrage : convoi entier dans la vue de 1 280 px ; M577 de l'Acte III à x 805 (nez à gauche) au lieu de 955 | La longueur n'est documentée dans aucune source du projet ; les sources extérieures divergent (AvP Central : 9,22 m tourelle rentrée, 8,58 m tourelle levée ; wiki de fans Weyland-Yutani : environ 7 m ; aucune ne cite de source primaire). La valeur de 8,8 m est celle de la question au propriétaire. Le M577 conduit librement dans les niveaux ordinaires et le M577 descendu du UD-4L quand il n'est pas le véhicule du joueur gardent leurs tailles (190 px et 236 px) : ce ne sont pas des missions APC (levé par D5) |
| D2 | **La perte de la remorque de fret compte** : les conteneurs perdus ne sont plus rapportés | `act5FreightLossV188`, `act5ContainersBroughtBackV188`, `act5RestitutionHeldV188` (`src/story-act5-v188.js`). *Céder le dépôt* n'est plus présenté comme « restitution » si le fret a été lâché au pont (choix ou délai) ou perdu sur la route : le coût moral (stress +10) s'applique une fois, au passage à la fin, et le champ additif `act5.restitutionLostV188` l'enregistre. La fin et l'épilogue mentionnent le fret perdu (FR + EN). Au conseil, une note précise que les conteneurs voyagent dans la remorque de fret | Le coût moral reprend la valeur [PROPOSÉ] existante de *Céder* sans restitution |
| D3 | **La Reine atteint toujours le carrefour** : blessée, déséquilibrée et repoussée pendant la poursuite, elle ne peut mourir qu'au face-à-face du carrefour du port | Machine à états dédiée conservée, état `recoil` ajouté (repoussée de 8 m en 0,8 s **[PROPOSÉ]**, retour à la traque) ; plancher de santé à 30 % **[PROPOSÉ]** tant que le convoi n'est pas arrêté au carrefour ; mort seulement en phase `stand` | — |
| D4a | C3 : **Noor Okafor** n'est pas à la fois équipière et figure de l'infirmerie | Retirée de l'escouade pour C3 seulement (rétablie ensuite, l'opération n'est pas modifiée) ; réplique FR/EN « Noor Okafor reste à l'infirmerie pour le contrôle biologique… » | Les écrans de préparation de l'opération listent encore Noor parmi l'équipe affectée (levé par D7) |
| D4b | Le **M577 du joueur** n'apparaît pas dans les rues de C1, C3, C4 | Véhicule rangé au démarrage (comme dans les gabarits de vaisseau), insertion et extraction à pied (couche UD-4L et cinématique d'insertion) | Le M577 garé au quai de C3, qui a amené les rescapés, reste un décor (primitive du largage, 236 px) : à confirmer s'il doit disparaître ou passer à l'échelle (levé par D6) |
| D4c | C4 : fermer la galerie technique, **second chemin** vers le rassemblement ; les conduits deviennent obligatoires | Grille de service soudée dans la galerie (entre l'échelle de la rue B et celle de la sécurité, du sol au plafond), et porte du toit soudée contre la structure du bloc des communications : le toit permettait lui aussi de contourner les conduits malgré le « cul-de-sac » décrit. Raison visible (emplacements `colony-utility-grate-sealed`, `colony-roof-hatch-sealed`) et invite. Contrôle logique (`colonyC4AccessV188`) et physique (marche et sauts) | Le chalumeau de la galerie reste accessible (à l'ouest de la grille) : il ouvre les conduits |
| D4d | C1 : **adoucir la perspective** excessive aux deux bouts du couloir de profondeur | Plafond de perspective du pont (`deckPerspectiveSpan` 640 px **[PROPOSÉ]**) : au-delà d'un demi-écran du centre, les joints gardent l'inclinaison qu'ils ont à cette distance (≈ 85 px au lieu de ≈ 296 px aux extrémités) ; les autres cales sont inchangées | — |

Aucune de ces décisions ne certifie une fidélité « 1:1 ».

## Face-à-face sans tir (2026-11-22, spec 010) — décisions par défaut et questions

Lot de la première mécanique nouvelle de Q17 A. Valeurs et règles appliquées par défaut (option recommandée), réglables sans nouvelle décision ; détail dans la bible (§5.11, « Audience au quai ») et `specs/010-face-a-face/`.

### Q-010-1. Le quai peut-il être perdu avec 5 pièces ou plus ? [PRODUCTION]
*Contexte : Q4 A fixait le retrait des commandos à 5 pièces, sans jeu. L'audience garde ce seuil comme borne (impossible sous 5, gagnable à partir de 5), mais une audience mal menée est perdue même avec 7 pièces.*
- A. Oui : l'audience décide, le dossier ouvre seulement la possibilité. **(Appliqué par défaut)** — c'est le sens d'un face-à-face joué.
- B. Non : avec 5 pièces ou plus, une audience perdue est rejouable jusqu'au retrait.
- C. L'audience devient facultative : un bouton « lire le dossier » applique directement Q4 A.

### Q-010-2. Effet de l'interrogatoire de CASSIUS sur la décision S2 [PRODUCTION]
*Contexte : entrée prête (`station-s2-cassius`), non raccordée ; aucune fin ni option nouvelle.*
- A. Gagné : CASSIUS « ne résiste pas » à *Réécrire* (texte seulement) ; perdu : rien ne change. **(Recommandé)**
- B. Perdu : *Réécrire* fermé, seuls *Brider* et *Effacer* restent.
- C. Aucun effet, l'interrogatoire est seulement narratif.

### Q-010-3. Interroger BISHOP-9 après CIN-41 (Interlude) [PLUS TARD]
*Contexte : CIN-41 dit que « personne ne l'a interrogé ». Le système le permet, mais aucune décision existante n'est à nourrir.*
- A. Plus tard, avec la quête `station-a-bishop` (« Accès administrateur »). **(Recommandé)**
- B. Ne pas l'ajouter.

### Q-010-4. Halloran : directrice ou représentant [PRODUCTION]
*Contexte : la bible (§2.3, §5.2, CIN-20) dit « Directrice Halloran » ; des répliques plus anciennes de l'Acte V disent « le représentant Halloran » et « il bluffe » (`story-act5-v188.js`, conseil de guerre). L'audience suit la bible (féminin).*
- A. Directrice : corriger les deux répliques du conseil. **(Recommandé)**
- B. Garder les deux formes.

## Niveaux dédiés de la station S1-S4 (2026-11-22) — valeurs par défaut appliquées

Demande reçue : des niveaux dédiés pour S1-S4 sur le modèle du lot colonie (spec `009-niveaux-station`, bible §7.10). Les choix ci-dessous sont appliqués par défaut **[PROPOSÉ]** et restent révisables.

| # | Question | Défaut appliqué | Autres options |
| --- | --- | --- | --- |
| S9-1 | Rendu des quatre niveaux | V1 (intérieur de station) ; la cale de cargo procédurale (caisses d'un cargo) est retirée de S1-S4 | V2 pour le collier d'arrimage de S1 (nouvelle définition de cale) |
| S9-2 | Faut-il enregistrer l'issue des récupérateurs de S1 (négociés / forcés) pour l'arrivée de S4 (« récupérateurs alliés si négociés », §7.2) ? | Non enregistrée ; S4 montre Grue si Port-Méridien a accepté son prix (`colonyMissionsV188.grue = accept`) | Champ additif `stationV188.s1Salvagers` (migration testée) |
| S9-3 | Conduits de la station pendant S1-S4 | Scellés (aucune traversée), pour que chaque cloison soit le seul passage | Ouvrir un réseau de conduits dédié dans S3 (ventilation) |
| S9-4 | Valeurs de jeu (minuteur de S3 150 s, tenue du quai 60 s, œufs, effectifs) | Celles de la bible §7.10 | À régler après playtest |
| S9-5 | Arrivée des colons volontaires en S4 (§7.2) | Non représentée (équipe technique et Grue seulement) | Silhouettes de colons de Port-Méridien selon le palier de la colonie |

Aucune de ces valeurs ne certifie une fidélité « 1:1 ». S9-1, S9-2 et S9-5 ont reçu une décision le 23 novembre 2026 (section « Décisions du propriétaire (2026-11-23) » en fin de document) ; S9-3 et S9-4 restent aux valeurs par défaut.

## Décisions du propriétaire (2026-11-22, second tour) — appliquées

Décisions reçues après la livraison `48b0a599` (D1-D4d ci-dessus). Elles lèvent les réserves « Reste ouvert » de D1, D4a et D4b. Base : `48b0a599`.

| # | Décision | Application | Reste ouvert |
| --- | --- | --- | --- |
| D5 | **Le M577 à l'échelle partout** : le M577 conduit dans les niveaux ordinaires (190 px) et celui que le UD-4L descend (236 px) passent à 449 px | Véhicules 001 et 002 (la variante de commandement partage la coque ; deux antennes et un coffre radio **[PROPOSÉ]** la distinguent) : boîte de 449 × 112 px, substitut Canvas `m577-mission-side-scale` (la planche d'action de 250 px n'est pas à cette échelle). Le véhicule est **garé sans toucher à la géométrie** : sur une voie de sol continue à la ligne des pieds (une cabine d'ascenseur de 120-144 px, moins de 3 m, ne le porte jamais ; un pont plus bas que ses 140 px dessinés coupe la voie ; une porte sépare les places de stationnement), sur la voie qui mène à l'extraction, sans franchir de porte depuis le point d'origine, à l'écart des pieds d'échelle et des points d'interaction (`m577LanesV188`, `m577ParkingV188`). Conduite bornée à cette voie ; sortie par la porte latérale entre les roues ; conducteur en cabine ; tir depuis la tourelle de toit arrière. Vérifié sur tous les niveaux ordinaires où il roule (gabarits `colony-multiroute` et `planet-exterior`, 001 et 002) : coque entièrement au sol, aucune porte, cabine, mur ni pont dans sa silhouette, dans les limites, caméra cadrant la coque entière. Exemple : dans la rue de la colonie il était garé **au-dessus de la cage d'ascenseur de la sécurité** ; il est maintenant à l'est de la cage, sur la voie du pad et de l'extraction. Reprises : la largeur est ajoutée à l'enregistrement du véhicule (champ additif `w`) ; un enregistrement antérieur (boîte de 190 px) est accepté et garde son centre, sans dérive d'une reprise à l'autre. **Largage** : sur ses patins, le ventre du UD-4L n'est qu'à 36 px du sol ; en mode APC le vaisseau **reste en vol stationnaire** (150 px **[PROPOSÉ]**), le M577 pend sous la soute (tourelle rentrée de 20 px), est descendu au sol, roule au plus 220 px dans sa voie (jamais à travers une porte ni hors du sol) et, s'il n'est pas le véhicule de la mission, revient sous le ventre et repart hissé avec le vaisseau (il disparaissait auparavant en roulant hors du sol). Extraction à bord : le point de levage reste au-dessus de la coque, sur sa voie, vaisseau en stationnaire au-dessus du toit | La longueur reste **[À VÉRIFIER]** (D1). La forge (projets et playtests) garde l'ancienne boîte : ses fichiers sont gelés (`AUDIT_DEFERRED_FORGE_SOURCES`) et ses niveaux sont dessinés par l'auteur ; à décider. Dans la cinématique hors niveau (`insertion-cinematic-v188.js`), le M577 est dessiné à environ 0,47 de la longueur du UD-4L au lieu de 0,52 : non modifié, à confirmer. Un planétaire où la voie la plus proche est le pad d'évacuation y gare le M577 sur le point d'extraction (l'interaction reste accessible) |
| D6 | C3 : **le M577 qui a amené les rescapés reste garé au quai**, à l'échelle, décor non conduisible | Coque de 449 px entièrement sur le sol du quai (marge de 8 px depuis le début de la rue), nez vers le début du niveau, porte arrière vers les rescapés ; dessiné avec l'art du mur du fond, sur le tablier du quai derrière la voie des marines : il passe derrière le UD-4L qui se pose devant lui (aucune intersection) et n'est pas un obstacle. Le M577 du joueur reste à bord (D4b) | — |
| D7 | C3 : **Noor Okafor reste listée** sur l'écran de préparation, marquée indisponible « à l'infirmerie », avec la raison | Plan opérationnel : l'escouade déployée sans elle, puis `INDISPONIBLE · Noor Okafor · À L'INFIRMERIE` et `MOTIF · Indisponible pour C3 : elle tient l'infirmerie de Port-Méridien pour le contrôle biologique des rescapés du M577.` (FR à l'écran, EN au catalogue : « AT THE INFIRMARY », « Unavailable for C3: … »). Affiché seulement si elle fait partie de l'escouade ; l'opération et la sauvegarde ne changent pas | — |
| D8 | Acte V : **la Reine coupée au bord gauche** à courte portée depuis que le convoi est plus long ; rendre son **recul** (`recoil`) observable dans la QA navigateur | Cadrage de poursuite **[PROPOSÉ]** (`ACT5_CHASE_FRAMING_V188`) : quand la Reine approche, la caméra cadre sa silhouette entière à 24 px du bord gauche en gardant la tourelle de toit du M577 à 48 px du bord droit ; elle se décale d'abord (la cabine et le nez peuvent sortir à droite), puis recule (zoom jusqu'à 0,78, autour de la ligne de route, échelle uniforme) quand les deux ne tiennent pas, cas du rejeu avec deux remorques. Les règles de la course gardent leurs coordonnées. Mesure (Node, deux remorques gardées attachées) : à moins de 3 m, queue jamais coupée de plus de 16 px. QA : quatrième parcours en rejeu de *La Reine du dépôt* (deux remorques), avec une injection déclarée qui maintient l'intégrité des remorques à 100 pour qu'aucune ne soit arrachée et dévorée : la Reine atteint son plancher et recule | Pendant le recul lui-même (8 m en 0,8 s), la queue peut sortir de quelques dizaines de pixels pendant une fraction de seconde (mesuré jusqu'à 44 px en Node). Le zoom est une proposition : à confirmer, ou préférer une vue plus large fixe pour la poursuite |
| — | Correction trouvée par la QA du largage | La touche E qui confirme l'extraction atteignait aussi l'écoute « passer » de la séquence qu'elle venait de lancer : l'embarquement en niveau était sauté. Un « passer » n'est accepté qu'après 0,25 s de séquence | — |

Aucune de ces décisions ne certifie une fidélité « 1:1 » ; tous les visuels du M577 en niveau restent des substituts Canvas.

## Réponses du propriétaire aux questions Q-010-1 à Q-010-4 (2026-11-22)

| Question | Réponse | Application |
| --- | --- | --- |
| Q-010-1 | **A** : l'audience décide ; 5 pièces ou plus rendent la victoire possible, pas automatique | Comportement actuel conservé (aucun changement de code) |
| Q-010-2 | **A** : l'issue de l'interrogatoire de CASSIUS ne change que le texte de la décision S2 | Réponse enregistrée ; l'entrée `station-s2-cassius` reste à raccorder dans ce sens (aucune option ni fin nouvelle) |
| Q-010-3 | **A** : l'interrogatoire de BISHOP-9 viendra plus tard, avec la quête `station-a-bishop` (« Accès administrateur ») | Reporté, rien n'est ajouté maintenant |
| Q-010-4 | **A** : Halloran est une femme, « Directrice » comme en §2.3 | Les deux répliques anciennes du conseil de guerre sont corrigées en FR et EN (`src/story-act5-v188.js`) : « devant la directrice Halloran » / "before Director Halloran", « elle bluffe sur les délais » / "she bluffs about deadlines". Recherche faite dans `src/`, `docs/` et `specs/` : aucune autre forme masculine pour Halloran |

## Campagne annexe 1 « La Saison des Reines » (2026-11-22, spec 011) — valeurs par défaut appliquées

Décisions déjà prises et appliquées : Q13 B (après l'Acte V), Q15 B (déplacement des `worldId` campagne par campagne), Q16 B (un arc jouable d'abord), Q21 A (coût fixe par saut). Valeurs par défaut de ce lot, à confirmer :

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| R1 | Moment exact de « fin de la campagne principale » (§13.5) | Après le générique de l'Acte V (`act5.phase === 'complete'`) | Dès la fin choisie (phase `ending`) |
| R2 | Abysse Noir après son déplacement sur Nacre-7 | Lancé seulement dans la campagne (appel accepté, orbite de Nacre-7, après 1.2) ; un ancien succès reste enregistré sans compter pour l'arc ; rejouable dans l'arc | Garder aussi une rejouabilité libre depuis le registre des opérations |
| R3 | 1.3 et 1.4 (§14.4) | Une seule partie du chapitre couvre les deux lignes (HADAL puis MANTA-6 et le boss) | Découper le chapitre en deux missions |
| R4 | Orbite requise | Les missions de la campagne se planifient depuis l'orbite de Nacre-7 | Planification à distance, comme les autres missions |
| R5 | Retard de l'appel | 9 j par le réseau QZ, 2 j par la salle des relais d'Asphodèle | Autres délais |
| R6 | Missions rejouées | Histoire et annexes une fois par campagne ; contrats rejouables | Tout rejouable |
| R7 | Œuf saisi | Enregistré (pièce du fil QZ17, risque à bord) sans crise immédiate | Déclencher une crise biologique à bord au retour |
| R8 | TR-0 | Absent du catalogue des 64 mondes ; l'arc 3 attend sa création | Réutiliser un monde existant |

Aucune de ces valeurs ne certifie une fidélité « 1:1 ».

### Décisions du propriétaire du 2026-11-23 (appliquées, spec 011 second lot)

| # | Décision | Application |
| --- | --- | --- |
| R1 | L'appel arrive après le générique (valeur conservée) | Inchangé : `act5.phase === 'complete'` |
| R2 | Abysse Noir : verrouillé jusqu'à sa place dans l'arc 1, puis librement rejouable depuis le registre des opérations ; une rejouabilité ne refait pas avancer la campagne | Une fois joué à sa place, le chapitre n'a plus de verrou d'orbite ; un succès rejoué ne change rien. La même règle s'applique aux trois autres chapitres réutilisés (Broodstorm, Reine-Mère, Ruche-monde) |
| R7 | Œuf saisi : le risque est enregistré maintenant ; la crise à bord éclate plus tard, à un moment choisi de l'arc 2 ou 3 | Crise du hub existante (xénomorphe, pont 2, quarantaine) créée par `createHubCrisis` au réveil d'hypersommeil en orbite de TR-0 (ouverture de l'arc 3) ; l'arc 3 attend son issue ; le module de l'Interlude n'est pas modifié |
| R8 | TR-0 : nouveau 65e monde, original au projet, ajouté à la carte galactique et caché jusqu'à l'arc 3 | `world-65-tr-0`, provenance `project-canon`, ajout additif ; caché jusqu'à la fin de l'arc 2 qui le révèle ; compteurs de mondes mis à jour (65) |

### Valeurs par défaut du second lot (2026-11-23), à confirmer

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| R9 | Moment exact de la crise de l'œuf | Réveil en orbite de TR-0, avant 3.1 : l'œuf royal « répond » au monde de la Mère | Retour de 2.4 (mort de la Reine volante) ; pendant le saut vers Echo Basin |
| R10 | Issue « équipe évacuée » de la crise | La crise est close avec les dégâts des règles existantes du hub ; l'arc 3 s'ouvre. **Décidé le 2026-11-23 (tour 4)** : un combat perdu se termine avec les dégâts au vaisseau (valeur confirmée) | Réarmer la crise jusqu'à la victoire, comme l'Interlude |
| R11 | « Si Rask a été épargné » (`queens-a-rask`, §14.5) | L'annexe s'ouvre seulement si l'œuf a été laissé à Rask | L'ouvrir aussi quand l'œuf a été détruit (Rask n'est tué dans aucune branche) |
| R12 | 2.4 « La Reine volante » sans rencontre en hauteur | Gabarit `planet-exterior`, caste royale du catalogue au sol, lignée aérienne (Runner, Spitter) | Attendre le niveau dédié ; fusionner 2.4 dans Broodstorm comme 1.3-1.4 |
| R13 | 3.3-3.4 et CQ-05 | Une partie du chapitre « Le chant de la Reine-Mère » couvre les deux lignes ; CQ-05 se joue à son retour | Découper le chapitre ; jouer CQ-05 avant son lancement |
| R14 | Caractéristiques du monde TR-0 | Danger 10, infestation 100, stabilité 5, biomes `badlands` / `hive`, atmosphère toxique, faction Red Hive, saut à 6 de carburant | Autres valeurs |
| R15 | TR-0 après la campagne | Le monde reste sur la carte, simulé comme les autres ; ses deux chapitres sont rejouables | État « effondré » (danger et infestation retombés, §39.3 `orig-tr0-1`) |
| R16 | Effets immédiats du choix du Praetorian | Inez : recherche +15 ; BISHOP-9 : confiance +10 | Autres valeurs ; arme anti-Reine à créer (lot arsenal) |
| R17 | Quêtes `ship-q-doyle` et `ship-q-orlov` | Quêtes d'analyse avec loyauté +10 ; les réglages du smartgun et du Cheyenne sont notés sans effet en mission | Leur donner un effet chiffré (cadence, suivi, coque du Cheyenne dans Broodstorm) |
| R18 | Echo Basin | Biomes générés `cryogenic` / `reactor` laissés tels quels | Les corriger en canyons (`badlands` / `caverns`), comme les corrections de §22.17 |
| R19 | Objectifs de base des annexes non fixés par la bible | `queens-a-mineurs`, `queens-a-rask`, `queens-a-ombelle` : `rescue survivors` ; `queens-a-sorensen` : `escort a colony convoy` ; `queens-a-grue` : `recover black-box data` | Autres objectifs |
| R20 | Nombre de créatures de la crise de l'œuf | Une seule (`QUEENS_EGG_CRISIS_COUNT_V188 = 1`) : un œuf, une créature, comme le disent les scènes ; le compte dérivé par le hub (cinq menaces lors de l'essai) est remplacé sur la crise créée. Le combat est donc court. **Décidé le 2026-11-23 (tour 4)** : une seule créature (valeur confirmée) | Garder le compte dérivé par le hub (plus de combat, à expliquer dans les textes) ; une créature unique plus résistante |

Aucune de ces valeurs ne certifie une fidélité « 1:1 ».

## Parcours complet de la campagne principale (2026-11-22) — questions ouvertes

Le run est consigné dans `docs/development/PLAYTHROUGH_V188_20261122.md`. Aucune valeur n'avait été changée sur ces points à cette date. **Décisions rendues le 2026-11-23** : voir la section « Décisions du propriétaire (2026-11-23) — appliquées » en fin de document.

| # | Question | Constat du parcours | Options |
| --- | --- | --- | --- |
| P-1 | Ravitaillement de la ligne principale | 78 au départ, environ 6 par sortie sur Cocyte. Il reste 5 avant C4, après 13 sorties (actes, colonie, station). Le jeu n'affiche aucune source évidente. | Source visible (marché, annexe logistique) ; coût réduit pour les missions de la ligne principale ; stock de départ plus haut |
| P-2 | Infestation à bord avant le saut de la Saison des Reines | Le retour de « La Reine du dépôt » ouvre une chaîne pathogène qui bloque le saut vers Nacre-7 avec « Infestation à bord non résolue », sans indiquer le remède. | Guider vers les annexes (sas d'arrivée, CCTV, Bioforge) ; ne pas ouvrir de chaîne sur les missions finales ; ne pas bloquer le saut |
| P-3 | Ordre conseillé | QZ-18 est recommandé avant QZ-17. Le conseil de guerre s'ouvre avant C4 et l'Interlude avant C3. | Garder ; suivre l'ordre de la bible (Acte I d'abord) |
| P-4 | Crise de l'Interlude | L'objectif indique le pont 2, mais les menaces apparaissent sur le pont où se trouve le joueur (ancien système de crise du hub). | Placer la crise sur son pont ; ajuster le texte |
| P-5 | Texte du conseil avec un seul conteneur | « Sans conteneur à rendre… » s'affiche alors qu'un conteneur a été ramené (la restitution demande 2 conteneurs). | Reformuler (« Pas assez de conteneurs pour une restitution ») |

## Arsenal — complétion du lot A (2026-11-22, spec 014) — valeurs par défaut appliquées

Demande : « fidélité 1:1 comme le reste, compléter toutes les armes avec chargeurs, VFX, etc. ». La règle du projet est appliquée : rien n'est déclaré « 1:1 » ; documenté / adapté / à définir sont séparés dans `docs/development/ARSENAL_COMPLETION_V188.md`. **Décisions rendues le 2026-11-23 sur A1 à A5** : voir la section du même jour en fin de document (A1 et A5 changent, A2 à A4 sont confirmées).

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| A1 | Armes de franchise sans plaque native | Ajoutées au catalogue (194–196), jouables par chargement, **non achetables** (règle « plaque dédiée requise ») avec silhouette Canvas | Les garder en dossiers de recherche jusqu'aux plaques |
| A2 | Capacité des lanceurs M6B / M83 / M5 (72 dans le tube au catalogue historique) | Une roquette par tube, le reste en réserve (total conservé) | Garder le chiffre historique |
| A3 | Capacité du .357 (44 au catalogue historique) | 6 chambres (CSV « Capacité canon ») ; finitions identiques | Garder 44 |
| A4 | Finitions d'un fusil à pompe (p. ex. 90 cartouches) | Capacité de la base (4) | Garder les chiffres générés |
| A5 | Pompe | Automatique, 0,4 s après chaque tir [PROPOSÉ] | Pompe sur une touche dédiée |
| A6 | Chargeurs physiques hors M41A (VP70, M4A3, F44AA…) | Aucun sans preuve propre au modèle consignée | Fournir des sources par modèle |
| A7 | Sons | Indices existants partagés | Commander/synthétiser des sons propres par arme |
| A8 | Nostromo (lance-flammes, aiguillon), combinaison de Ripley | Non ajoutés : à inscrire d'abord à l'index avec source ; la combinaison demande deux alimentations | Les prioriser au prochain lot |
| A9 | Cadence « 900 coups/min » du M41A (Technical Manual, 1995) | Non appliquée (cadence de jeu 7,7/s inchangée) | Décision du propriétaire |

Option de développement : `arsenalFeedsV188: false` dans les options de `engine.start` rétablit le transfert numérique historique.

## Arsenal — lot B, armes de la franchise (2026-11-23, spec 014) — décisions appliquées et questions ouvertes

Demande : « ajouter toutes les armes manquantes de l'univers Aliens, jouables, avec une fidélité 1:1 (films, séries, jeux, comics, romans…) ». Rien n'est déclaré « 1:1 » : chaque valeur est documentée (source citée), adaptée [PROPOSÉ] ou à définir. Détail, sources et reste : `docs/development/ARSENAL_COMPLETION_V188.md` (section « Lot B »).

Décisions du propriétaire appliquées le 23 novembre 2026 :

| # | Décision | Application | Limite |
| --- | --- | --- | --- |
| A1 (révisée) | Les nouvelles armes sont achetables maintenant, avec une plaque provisoire | Les 38 armes du lot B (197–235) portent `admissionV188: 'provisional-plaque-purchasable'` : plaque dessinée en Canvas à l'armurerie, bouton « ACQUÉRIR » ouvert. Mécanisme partagé `src/weapon-provisional-plaque-v188.js` ; les armes 194–196 relèvent du lot parallèle | La plaque provisoire n'est pas un art terminé ; plaques natives à produire |
| A6 | Chargeur physique seulement avec une source citée par modèle | **VP70 admis** (accessoire réel Heckler & Koch VP70 : IMFDB, pages de l'acteur et de l'arme — sources secondaires) : chargeur physique et ramassage au sol par `weapon-feed-admission-v193`. **M4A3 et F44AA inchangés** | Recherché : IMFDB (VP70, *Aliens*), synthèses du *Technical Manual* (AVP Central), liste *Dark Descent* d'AvPGalaxy (« 12-round clip »), miroir de wiki (« replaceable magazines »), Wētā Workshop, Hook & Barrel, Popular Airsoft, The Firearm Blog (F44AA). M4A3 : aucune source primaire ni propre à l'accessoire. F44AA : rien sur un chargeur amovible. La capacité de jeu du VP70 (52) n'est pas ramenée aux 18 coups de l'arme réelle |
| A9 | La fiche du M41A cite 900 coups/min ; la cadence de jeu reste un réglage | Note de fiche « Cadence citée : 900 coups/min selon les synthèses du Colonial Marines Technical Manual (1995), source secondaire » (FR/EN) ; cadence de jeu 7,7/s [PROPOSÉ] inchangée | Le manuel lui-même n'a pas été consulté : chiffre étiqueté « secondaire » |
| A8 (suite) | Nostromo et combinaison de Ripley | Lance-flammes, aiguillon électrique et pistolet laser du Nostromo inscrits avec leur source puis ajoutés (197–199). Combinaison de Ripley **non ajoutée** | Elle demande un tir secondaire (deux alimentations), comme le lance-grenades du M41A |

Questions ouvertes :

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| B-A1 | Armes dont seul le nom vient du suivi (six armes d'*Alien Resurrection*) | Ajoutées et jouables comme adaptation de classe, tout en [PROPOSÉ], étiquetées « page non relue ». **Décidé le 2026-11-23 (tour 4)** : les six armes 203–208 restent en vente | Les retirer de la vente jusqu'à relecture de la source |
| B-A2 | Familles reportées (*Fireteam Elite* 17, *Colonial Marines* 14, *Fireteam Elite 2* 16, *Alien RPG* 5, engins d'*Isolation*, comics, romans) | Non ajoutées : listes inaccessibles pendant le lot (HTTP 403/402) ou sans source au niveau de l'arme. **Décidé le 2026-11-23 (tour 4)** : les ajouter maintenant sur le nom du suivi, tout en [PROPOSÉ] (lot parallèle) | Les ajouter sur le seul nom du suivi, comme B-A1 |
| B-A3 | Armes des Predators (34 dossiers) | Exclues : la demande porte sur les armes humaines | Les ouvrir dans un lot « Yautja » |
| B-A4 | Tir secondaire (lance-grenades U1 du M41A, combinaison de Ripley, F90 + SL40, M41A/2) | Non fait : touche et affichage à décider avec les réglages des commandes. **Décidé le 2026-11-23 (tour 4)** : touche dédiée réaffectable, bouton tactile et second compteur de munitions (lot parallèle) | Lot dédié ; touche proposée à choisir |
| B-A5 | Capacité du VP70 | 52 (valeur de jeu) avec chargeur physique. **Décidé le 2026-11-23 (tour 4)** : le VP70 reste à 52 | 18 (arme réelle) : changement d'équilibrage |
| B-A6 | Bolt Gun et harpon sonique (alimentation « single » du CSV) | Capacité de jeu inchangée, pas de pont natif | Un projectile par rechargement |
| B-A7 | M-90 Minigun : 900 coups (liste du jeu d'origine) | Appliqué tel quel, dégâts faibles [PROPOSÉ] | Réduire pour l'équilibrage |
| B-A8 | Engins lancés et mines (*Isolation*, GEM-80, claymore) | Aucune classe de jeu ; non ajoutés | Créer une classe « engin » |

## Outils de développement : lanceur de scènes caché et stand de tir (2026-11-22, spec 012) — valeurs par défaut appliquées

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| D-012-1 | Exposition de la page de développement | ~~Serveur de développement seulement (`/devtools/`, `/dev`, session `/?atf-dev=v188`) ; fichiers admis en source seulement, absents du build public~~ **Remplacée le 2026-11-23** (voir « Décision du propriétaire (2026-11-23) » plus bas) | Page déployée derrière un paramètre secret (refusé : un paramètre n'est pas une protection) |
| D-012-2 | Sauvegarde utilisée par une session de développement | Stockage en mémoire de l'onglet, alimenté par la fixture ; le profil réel n'est ni lu ni écrit ; supprimée en quittant | Emplacement de profil dédié dans `localStorage` (risque d'écrasement par erreur) |
| D-012-3 | Prérequis impossibles à produire sans falsifier un reçu runtime (retours ARBITER 02-06) | Entrées affichées désactivées avec leur raison | Forger les reçus (refusé : état impossible) |
| D-012-4 | Réglages du stand | En mémoire, appliqués par relance du niveau, exportés en diff JSON pour revue ; jamais écrits dans les sources | Écriture directe dans `content.js` |
| D-012-5 | Mission support du stand | Première campagne FRONTIER ordinaire de Cocyte (`pair-005-frontier`), pour que la doctrine d'escouade V132 et les posables soient actifs | Niveau de stand dédié à construire |

## Bioforge, laboratoire de confinement (2026-11-22, spec 013) — valeurs par défaut appliquées

Demande : « améliorer la Bio Forge — le level design est mal fait ». Audit : `docs/development/BIOFORGE_AUDIT_V188.md`. Valeurs appliquées, à confirmer :

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| B1 | Galerie d'observation | Décor de profondeur au-dessus de la cellule, derrière verre blindé, non praticable (le monde reste 2880 px) | Étage praticable (monde agrandi, migration des sauvegardes V87/V132) |
| B2 | Décontamination | Brume de présentation à l'entrée ; cycle obligatoire de 2,4 s à la sortie avant la porte du Tantalus | Cycle obligatoire aussi à l'entrée ; autre durée |
| B3 | Sortie après la purge | À pied (D ou E) si l'opérateur est vivant dans la cellule ; sinon bouton « RETOUR AU HUB » | Sortie à pied seulement ; terminal seulement |
| B4 | Marche sans session | Autorisée dans la salle de contrôle et le stockage froid, portes de sécurité fermées | Scène fixe jusqu'au lancement |
| B5 | Passerelles de la cellule | Réservées aux spécimens, signalées ; l'opérateur n'escalade pas | Escalade des échelles |
| B6 | Quête `ship-bioforge` | Non codée ; deux lieux préparés (stockage froid, galerie) | Lot dédié : débat Inez / BISHOP-9 et choix de conservation |

Aucune de ces valeurs ne certifie une fidélité « 1:1 ». B6 a reçu une décision le 23 novembre 2026 (section suivante).

## Décisions du propriétaire (2026-11-23) — appliquées

Décisions reçues sur les questions S9-1, S9-2, S9-5 (niveaux de la station) et B6 (quête `ship-bioforge`), plus les libellés génériques des zones. Base : `f8b22e68`. Détail des règles : bible §7.11 et §8.6. Tout ce qui est chiffré ou rédigé ci-dessous est **[PROPOSÉ]** et révisable.

| # | Décision | Application | Reste ouvert |
| --- | --- | --- | --- |
| S9-2 | **Enregistrer l'issue des récupérateurs de S1** ; en S4, négocié → Grue aide au quai ; forcé → hostile ou absente, quelle que soit la décision de la colonie | Champ additif `stationV188.s1Salvagers`, écrit une fois par la première réussite de S1. S4 : négocié → alliée (tenue 9 → 6 créatures, 3 à la fois, Grue à bord) quel que soit le prix ; forcé → **hostile** si le prix est refusé ou non décidé (2 récupérateurs armés dans la tenue), **absente** si le prix est accepté ; sauvegarde antérieure → comportement d'avant (présente si le prix est accepté) | Q-S9-6, Q-S9-7 |
| S9-1 | **Le collier d'arrimage de S1 en profondeur**, comme C1, avec le dropship d'Echo-8 au collier ; le reste de S1 en vue de côté | Définition `station-s1-docking-collar` ; trois objets d'Echo-8 sur le plancher (emplacements des cales réemployés) ; monte-charge du collier au repos ; liste de contrôle du niveau vérifiée ; checkpoint par phase | Art propre au collier |
| S9-5 | **Montrer les colons volontaires au quai de S4**, à la fin de la tenue | Nombre de la sauvegarde (`colonyMissionsV188.population`), six silhouettes au plus, entrée par le collier, texte avec le nombre réel ; primitive Canvas `station-volunteer-colonist` | Q-S9-8 ; silhouette définitive |
| — | **Libellés génériques** (« Soutes dépressurisées… ») dans les niveaux de la station | Onze noms de zone FR/EN propres à la station sur les plaques, la ligne de zone et le plan local de S1-S4 | Noms à confirmer — **2026-11-23 (tour 4)** : conservés ; le propriétaire les relira (liste dans la section du tour 4) |
| B6 | **Quête `ship-bioforge` « Ce qu'on garde en vie »** sur le système de face-à-face, sans tir, issue enregistrée, sans nouvelle fin, ouvrant l'accès narratif à la Bioforge | Entrée `ship-bioforge-care` ; protocole Harlow (loyauté d'Inez +5, stress de l'équipage −2) ou protocole BISHOP-9 (loyauté de BISHOP-9 +5, recherche +6) ; texte du protocole dans le laboratoire ; porte fermée jusqu'au débat, accès conservé aux sauvegardes qui ont déjà utilisé la Bioforge | B7, B8, B9 |
| — | Correction trouvée en appliquant S9-2 | La tenue du quai de S4 ne recevait que 2 de ses 9 créatures tant que la cloison de l'anneau restait fermée (apparitions abandonnées) ; elles apparaissent désormais au bord de la zone sûre | Équilibrage de la tenue complète (S9-4) |

Questions ouvertes par ces décisions :

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| Q-S9-6 | Négocié en S1 mais prix refusé par la colonie : Grue aide-t-elle encore ? | Oui (l'accord de l'anneau est le sien) | Présente sans aider ; absente |
| Q-S9-7 | Forme de l'aide de Grue | La vague est réduite ; deux récupérateurs en silhouette à la cloison. **Décidé le 2026-11-23 (tour 4)** : vague allégée, les récupérateurs alliés ne tirent pas (valeur confirmée) | Alliés armés qui tirent (comportement d'escouade à écrire) |
| Q-S9-8 | Plafond des silhouettes de colons | 6 dessinées, nombre réel dans le texte | Autant que le compte ; selon le palier de la colonie |
| B7 | Le protocole doit-il changer une règle de la Bioforge ? | Non : texte, loyauté, stress et recherche seulement. **Décidé le 2026-11-23 (tour 4)** : le protocole reste un texte (valeur confirmée) | Harlow : purge automatique en fin de session ; BISHOP-9 : un spécimen gardé pour la session suivante |
| B8 | Quand le débat se présente-t-il ? | À la première visite à la Bioforge, dès le début de la partie. **Décidé le 2026-11-23 (tour 4)** : à la première visite (valeur confirmée) | Après l'Acte I (le sceau), pour que la pièce du dossier soit disponible |
| B9 | Peut-on rouvrir le débat ? | Non : tranché une fois | Rejouable après l'Interlude ou l'Acte IV, avec les nouvelles pièces |

Aucune de ces décisions ne certifie une fidélité « 1:1 » ; les figures, objets et portraits ajoutés sont des substituts Canvas ou des PNG déjà admis.

## Décision du propriétaire (2026-11-23) — page de développement livrée cachée dans le build public (spec 012)

Décision : la page de développement cachée (lanceur de scènes et stand de tir) doit **aussi** être disponible dans le build publié, cachée : aucun lien depuis un écran joueur, accessible seulement par une adresse non évidente. Elle remplace la valeur par défaut D-012-1.

Appliqué :

| # | Point | Valeur appliquée | Remarque |
| --- | --- | --- | --- |
| D-012-6 | Adresse | `https://<site>/labo-tantalus-v188/` par défaut ; autre nom par `ATF_DEV_TOOLS_PATH` au build (un segment, 8 à 64 caractères `a-z`, `0-9`, `-`) | Le nom par défaut est public (ce dépôt). Un nom posé dans les variables d'environnement de l'hébergeur n'est écrit dans aucun fichier publié hors du dossier. |
| D-012-7 | Portée de « caché » | Discrétion seulement : aucun contrôle d'accès, `noindex`, aucun lien, nom du dossier absent de `index.html`, `sw.js`, `build-info.json` et `src/` | Ce n'est pas une protection : qui connaît ou devine l'adresse ouvre la page. Aucun secret dans le dépôt. |
| D-012-8 | Isolation sur hébergement statique | Premier script de `index.html`, en ligne, actif seulement pour `?atf-dev=v188` : `localStorage` → mémoire de l'onglet, `indexedDB` retiré, arrêt de la page si l'isolation échoue | D-012-2 inchangée (profil réel ni lu ni écrit). Le jeu normal n'exécute qu'un test d'expression régulière ; `index.html` publié contient ce script (≈3,7 Ko, 1,6 Ko compressé). |
| D-012-9 | Service worker | Fichiers des outils hors précache et hors cache ; lus sur le réseau à la demande | Hors ligne, le lanceur ne s'ouvre pas. |
| D-012-10 | Distribution | Les neuf fichiers de `devtools/` deviennent des chemins de distribution approuvés ; `scripts/`, `specs/`, `docs/` restent en source seulement | `check:built` contrôle la liste exacte et l'empreinte. |
| D-012-11 | Téléphone | Lanceur et panneaux utilisables au doigt à 390×844 ; panneaux repliés au départ | Contrôlé en émulation Chromium, pas sur un appareil réel. |

Questions ouvertes :

- **Q-012-1 [PRODUCTION].** Garder le nom par défaut public `labo-tantalus-v188` ou poser `ATF_DEV_TOOLS_PATH` chez l'hébergeur (recommandé si la discrétion compte) ? Dans ce cas l'adresse n'est connue que de ceux à qui elle est donnée, sans être protégée pour autant. **Décidé le 2026-11-23 (tour 4)** : adresse « genre /Dev-Pages/ » — le nom par défaut devient `dev-pages` (voir la section du tour 4).
- **Q-012-2 [PLUS TARD].** Faut-il un interrupteur de build pour publier sans les outils (par exemple une version destinée au public large), ou une protection côté hébergeur (mot de passe) ? Ni l'un ni l'autre n'est fait.
- **Q-012-3 [PLUS TARD].** Brancher le QA sur le build dans la CI (durée ≈ 6 min avec Chromium) ?

## Décisions du propriétaire (2026-11-23) — appliquées

Réponses aux questions P-1 à P-5 du parcours complet et A1 à A5 de l'arsenal. Appliquées sur la base `f8b22e68`. Tests : `scripts/verify-owner-decisions-20261123-v188.mjs` (dans `test:priorities:v188`). Les valeurs inventées portent **[PROPOSÉ]**.

| # | Décision | Application | Reste ouvert |
| --- | --- | --- | --- |
| P-1 | **Ravitaillement : source visible.** Chaque mission de colonie réussie et chaque chantier validé rendent du ravitaillement ; le Commandement dit où en gagner ; le message « ressources insuffisantes » reste | `COLONY_SUPPLY_RETURNS_V188` (`src/colony-reconstruction-v188.js`) : **+8 par mission de Port-Méridien réussie [PROPOSÉ]** (C1-C5, annexes, contrats, rejouées comprises), **+4 par niveau de chantier validé [PROPOSÉ]** (mission locale, quête d'équipage ou validation provisoire d'avant C1) ; soute plafonnée à 100. Une sortie sur Cocyte coûte 6 : une mission de colonie ou un contrat rapporte donc 2 net. Ligne sous les ressources du Commandement (FR/EN), rappel sous le refus de départ quand le ravitaillement manque, montant nommé au bilan. Simulation de la ligne principale (16 sorties depuis 78) : sans retour, la soute est vide après la 13e sortie ; avec retours, le point le plus bas reste à 30 ou plus, et cinq sorties ratées restent payables | Le **carburant** suit la même pente et n'a pas été décidé : 16 sorties × 4 = 64, soit exactement le stock de départ (64). Une seule sortie ratée bloque la ligne tant que le marché d'Asphodèle n'est pas ouvert (question P-6 ci-dessous). Sous 6 de ravitaillement, aucun départ n'est possible : il ne reste que le projet « Logistique du Tantalus » (+8, une fois) |
| P-2 | **Saut vers Nacre-7 bloqué par la chaîne d'infestation : expliquer et guider.** Le blocage reste | `infestationJumpGuidanceV188` (`src/galaxy-travel-v188.js`) : la préparation hyperspatiale de la carte galactique affiche, sous « Infestation à bord non résolue », pourquoi (étape de la chaîne) et où agir (FR/EN) : console du sas d'arrivée, matrice CCTV, contrôle du sas BIOFORGE — les trois services d'annexe qui renforcent déjà le confinement. Si le confinement a cédé, le texte renvoie à l'intrusion à bord | La chaîne n'a pas de mission dédiée : elle se clôt par ces trois contrôles et le temps de bord. Durée réelle entre l'exposition et la clôture non mesurée en jeu |
| P-3 | **Ordre des actes : QZ-17 d'abord.** | `deriveStoryCampaignV188` : après le prologue, l'objectif et l'étoile ★ de la table recommandent l'Acte I (QZ-17), puis l'Acte II (QZ-18). QZ-18 n'est **pas verrouillé** (dépriorisé seulement) : une sauvegarde qui l'a commencé ou terminé reste valide, et l'Acte I y reste recommandé ensuite | Le conseil de guerre s'ouvre toujours dès l'Acte IV terminé (avant C4) et l'Interlude avant C3 : non décidé. Le lanceur de développement garde son ordre interne de jalons (`act2` avant `act1`) |
| P-4 | **Crise de l'Interlude : pont 2, comme le dit l'objectif.** | `configureCrisis` (`src/hub-v51-runtime.js`) : une crise que l'hôte lie à son pont apparaît autour de sa salle (quarantaine, pont 2) et attend là ; sur un autre pont, aucune menace, et la crise ne se résout pas toute seule. Seule la crise de l'Interlude est liée (`interludeCrisisDeckBoundV188`, déduit de la sauvegarde : un Interlude déjà en cours est lié aussi). Le relevé du hub nomme les menaces en attente (« 4 AU PONT 2 ») | Les autres crises du hub gardent l'ancien comportement (menaces sur le pont du joueur). Les PNJ ne réagissent pas différemment selon le pont |
| P-5 | **Texte du conseil avec un seul conteneur.** | « Un seul conteneur à rendre : insuffisant pour une restitution. Céder pèse sur le moral de l’équipage. » / « Only one container to hand back: not enough for a restitution. Ceding weighs on the crew’s morale. » ; règle des 2-3 conteneurs inchangée | — |
| A1 | **194–196 achetables dès maintenant** à l'armurerie, derrière une plaque provisoire dessinée | `src/weapon-provisional-plaque-v188.js`, commun avec le lot B (197–235) : les trois entrées portent `admissionV188: 'provisional-plaque-purchasable'` ; plaque Canvas (cadre en tirets, silhouette de la classe, légende « PLAQUE PROVISOIRE · ILLUSTRATION À PRODUIRE ») derrière l'emplacement nommé `armory-plaque-provisional-<id>` ; aucun fichier image. Prix : règle ordinaire de l'armurerie (`getProcurementQuote`) appliquée aux statistiques **[PROPOSÉ]** — 910 CR pour l'Ithaca 37 sur une sauvegarde sans remise. Une arme sans plaque et sans cette admission garde « PLAQUETTE DÉDIÉE REQUISE » | La plaque provisoire n'est pas de l'art livré : plaques natives à produire. Les râteliers du hub n'affichent pas ces armes |
| A5 | **Fusils à pompe : option dans les réglages.** Automatique par défaut (0,4 s), pompe manuelle au choix | Réglage « Fusils à pompe : pompe manuelle (touche dédiée) » (`settings.pumpManualV188`, additif, faux par défaut) ; action « Pomper » réaffectable (B par défaut) ; bouton tactile « POMPE » affiché seulement quand l'option est active ; invite texte « POMPER [B] » au-dessus du marine. La course manuelle garde le même délai minimal de 0,4 s **[PROPOSÉ]** : un appui anticipé est retenu, aucun gain de cadence. Le rechargement arme toujours la pompe seul. L'équipier et la coop restent en automatique | B sert aussi à quatre opérations spéciales (ordres Alpha/Bravo, bombe, possession, frein APC) : avec la pompe manuelle, la touche y fait les deux ; elle se réaffecte dans Commandes |
| A2-A4 | **Capacités conservées** : une roquette par tube, 6 chambres pour le .357, capacité du modèle de base pour les finitions | Aucune modification : décision consignée | — |

Petits défauts du parcours corrigés dans le même lot :

| Réf. | Défaut | Correction |
| --- | --- | --- |
| R3 | L'objectif P-2 parlait de « deux échelles vers le sas supérieur » et les deux panneaux avaient deux textes | Un seul texte FR/EN pour `opening.qualification` et `exercise.arm` : porte du Proving Ground au niveau du sol, console, puis l'échelle jusqu'au pas de tir |
| R4 | `#hub-training-controls-v132` restait `display:flex` malgré `hidden` | Règle `[hidden]` dédiée ; les boutons sont retirés du document hors d'un pupitre |
| R5 | « Ce profil a changé dans une autre session » remontait en erreur de page | Message affiché dans l'interface (au plus un toutes les 15 s) ; les autres erreurs d'écriture restent levées |
| R6 | Deux boutons « CONFIRMER LA CONFRONTATION » identiques au verdict QZ-17 | Chaque bouton nomme sa conclusion : « CONFIRMER · … » |

Non traités : R1 (ancien point de reprise sous le sol dans les sauvegardes existantes) et Q4 (arme de départ affichée au plan).

### P-6. Carburant de la ligne principale [PRODUCTION] — décidé le 2026-11-23 (tour 4)

**Décision : un retour de carburant par mission réussie** (voir la section du tour 4 ci-dessous). Le texte d'origine de la question est conservé.

Le stock de départ (64) couvre exactement les 16 sorties de la ligne principale (4 chacune). Une sortie ratée ou un saut le rend insuffisant avant le marché d'Asphodèle.

**Options :**
- **A.** Même principe que le ravitaillement : la colonie rend du carburant (dépôt de Quais).
- **B.** Stock de départ plus haut.
- **C.** Garder : le marché d'Asphodèle est la source prévue.

Aucune de ces décisions ne certifie une fidélité « 1:1 ».

## Arsenal — lot C, reste de la franchise et tir secondaire (2026-11-23, spec 014) — décisions appliquées et hypothèses

Décisions du propriétaire du 23 novembre 2026, appliquées sur la base `001a20bd`. Détail, sources, accès et reste : `docs/development/ARSENAL_COMPLETION_V188.md` (section « Lot C »). Tests : `scripts/verify-weapon-franchise-lot-c-v188.mjs` ; QA navigateur : `scripts/qa-arsenal-lot-c-v188.mjs`.

| # | Décision | Application | Limite |
| --- | --- | --- | --- |
| C-A | Ajouter **maintenant** les armes rangées dans « reste » : *Fireteam Elite*, *Colonial Marines*, liste d'*AFE2*, *Alien RPG*, engins lancés d'*Isolation* si une classe peut les porter, Lacrima A20 / GEM-80, comics, romans. Répond aux questions B-A2 (ajoutées) et B-A3 (Predators toujours exclus) | 64 entrées de catalogue **236–301** (256 et 296 sautés : collision par modulo avec une plaque V112, comme 216), même admission `provisional-plaque-purchasable` et même plaque provisoire que le lot B ; registre `WEAPON_FRANCHISE_LEDGER_V188` (colonne `lot`). Les engins lancés sont portés par l'action de lancer V130 | 17 entrées « nom seul » (aucune page lisible : rien de documenté, tout [PROPOSÉ]) ; presque aucune capacité sourcée ; plaques natives à produire. Rien n'est « 1:1 » |
| C-B | Tir secondaire : une action dédiée réaffectable, bouton tactile seulement si l'arme en a un, manette si le projet en gère une, second compteur, reprise, stand de tir. Répond à B-A4 | Action « Tir secondaire » (touche **N** par défaut), bouton « TIR 2 », stick gauche pressé ; lance-grenades 30 mm natif du M41A (4 coups, pompe, contrat V174), combinaison M41A + M240 de Ripley (`weapon-266`), F90 + SL40, M41A/2, lance-grenades du Draco, deux canons du ZX-76, coup par coup du VP78 ; compteur « [N] LG 30 MM 4/4 · PRÊT » ; `player.secondaryFireV188` dans la reprise | Joueur seulement ; valeurs [PROPOSÉ] ; modes d'un autre mécanisme non faits (visée automatique, types de grenades, surcharges…) |
| C-C | Les six armes d'*Alien Resurrection* 203–208 restent en vente ; le VP70 reste à 52 (répond à B-A1 et B-A5) | Inchangé ; les 18 coups de l'arme réelle sont notés au dossier (`WEAPON_FEED_EVIDENCE_V188`, décision A6) | — |

Hypothèses prises pour avancer (valeur appliquée, à confirmer ou corriger) :

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| C-1 | Touche par défaut du tir secondaire | **N** : libre dans le tableau des touches réaffectables. Elle sert aussi, dans les seules missions de commandement de la ruche, à changer de recrue : le tir secondaire y est neutralisé tant que l'opérateur commande | G (prise par le soin du second joueur), une touche de chiffre, ou le clic droit |
| C-2 | Bouton de manette | Pression du stick gauche ; pas de tir secondaire à la manette tant que le pilote des chargeurs physiques est actif (le bouton y est le modificateur de rechargement rapide) | Une combinaison (viser + recharger), ou déplacer le modificateur |
| C-3 | Entrées « nom seul » des comics et des romans | Deux emplacements gardent le nom générique du suivi (« Unidentified Comic Marine Sidearm », « Unidentified Novel Security Firearm »), jouables et achetables | Les retirer de la vente, ou les remplacer par des armes nommées une fois sourcées (trouvées : Taser Web Rifle, Sound Cannon, charge thumper — déjà ajoutées) |
| C-4 | Mines (M20 Claymore, GEM-80, mine IEM) | Lancées comme des grenades à retardement | Une vraie classe « posée » (fil, proximité, cône) |
| C-5 | Un seul tir secondaire par arme | Combinaison de Ripley : les flammes du M240 ; son lance-grenades n'est pas jouable. Draco : lance-grenades ; mode fusil non jouable | Un sélecteur de mode secondaire |
| C-6 | Valeurs des tirs secondaires | 30 mm : 4 + 4 en réserve (8 au plus), 58 dégâts, rayon 130 px, pompe 0,5 s ; SL40 : un coup ; M240 de Ripley : 40 + 40 ; une caisse de munitions rend une grenade ou 20 unités | Autres valeurs ; réserve achetée à l'armurerie |
| C-7 | Pompe du lance-grenades | Toujours automatique, même quand l'option « pompe manuelle » est active | La relier à l'action « Pomper » |
| C-8 | Armes d'une même famille à plusieurs versions (EDS-93 Mk.2 et `weapon-160`, Type 21 Mk.2 et `weapon-156`, XM99A et `weapon-223`, armes légendaires et leurs modèles de base, F44AR et F44AA) | Entrées séparées, comme les lignes du suivi | Les fusionner en finitions d'un même modèle |

Trouvé pendant la lecture, hors du suivi et non ajouté (à décider) : « Vasquez's Pistol » (arme légendaire de *Colonial Marines*), grenade B15, Skeeter Launcher (*Aliens versus Predator* Gold), Pulse Bomb et Mega Grenade (comics), M39A2, BD-14 Gecho, BD-21 Khokosh, Type 102 et F44A d'*AFE2*. Le *Colonial Marines Technical Manual* n'a pas été consulté.

Aucune de ces décisions ne certifie une fidélité « 1:1 ».
## Niveaux dédiés de « La Saison des Reines », arcs 2 et 3 (2026-11-23, spec 011 T106) — valeurs par défaut appliquées

Décisions du propriétaire appliquées telles quelles : la crise de l'œuf reste une seule créature ; un combat de crise perdu se termine par des dégâts au vaisseau (inchangé) ; échelle des créatures (Warrior 118 px, Reine 245 px, marine 44 × 92, 1 m = 51 px) ; art en primitives Canvas derrière des emplacements nommés, sans génération d'image.

Questions ouvertes, avec la valeur appliquée en attendant :

- **QR-1. Brèche sous l'escouade (2.2).** La zone sûre de 900 px interdit une apparition près d'un marine ; la bible demande que le sol s'ouvre sous les pieds. Appliqué : exception pour ce seul niveau, avec 2,5 s d'avertissement, 4 s de grâce pour ce qui sort, et aucune brèche à moins de 900 px du point de pose. À confirmer ou à remplacer par une sortie à distance.
- **QR-2. Reine volante (2.4).** Appliqué : la caste royale du catalogue, qui s'abat une fois sur l'aire puis se bat au sol dans la section en profondeur. Un combat contre une Reine en vol demande un boss propre (hors de ce lot).
- **QR-3. Alerte de TR-0 (3.1, 3.2).** Appliqué : l'alerte ne fait jamais échouer la mission ; elle amène un Praetorian et des vagues tant que le bruit ne retombe pas. Une alerte qui fermerait la mission est possible si vous la préférez.
- **QR-4. M577.** Appliqué : l'escouade est à pied dans les six niveaux (tour relais, route des mineurs, aiguille, croûte). À confirmer pour 2.2, dont l'objectif de base est une escorte de convoi.
- **QR-5. Résultats des niveaux.** Lectures justes (2.1), plaques du convoi (2.2), chutes (2.4), pic de bruit (3.x) sont comptés mais ne changent ni récompense ni compte rendu. À décider.
- **QR-6. Biomes d'Echo Basin (T111).** Non modifiés : le monde généré porte encore `cryogenic` / `reactor`, et la ligne de zone du HUD affiche « cryogénie » dans les canyons. **Fait le 2026-12-22 (spec 020)** : `badlands` / `caverns`. `world-59-echo-basin-basin` passe de `vacuum` à `thin` (accord du propriétaire, 2026-12-22).

## Décisions du propriétaire (2026-11-23, tour 4)

Réponses reçues le 23 novembre 2026 aux questions restées ouvertes dans les sections précédentes. Les lignes d'origine sont annotées « Décidé le 2026-11-23 (tour 4) ». Base : `001a20bd`. Tout ce qui est chiffré ci-dessous reste **[PROPOSÉ]** et révisable ; rien ne certifie une fidélité « 1:1 ».

| # | Question | Décision | Application |
| --- | --- | --- | --- |
| B-A1 | Six armes d'*Alien Resurrection* (203–208) dont seul le nom vient du suivi | **Elles restent en vente** | Aucun changement : adaptation de classe, tout en [PROPOSÉ], étiquette « page non relue » conservée |
| B-A2 | Familles d'armes reportées (*Fireteam Elite*, *Colonial Marines*, *Fireteam Elite 2*, *Alien RPG*, etc.) | **Les ajouter maintenant sur le nom du suivi, tout en [PROPOSÉ]** | Lot parallèle (spec 014) ; non fait dans ce lot |
| B-A4 | Tir secondaire (lance-grenades du M41A, combinaison de Ripley, F90 + SL40, M41A/2) | **Touche dédiée réaffectable, bouton tactile, second compteur de munitions** | Lot parallèle (spec 014) ; non fait dans ce lot |
| B-A5 | Capacité du VP70 | **Reste à 52** | Aucun changement |
| R20 | Nombre de créatures de la crise de l'œuf | **Une seule créature** | Valeur déjà appliquée (`QUEENS_EGG_CRISIS_COUNT_V188 = 1`), confirmée |
| R10 | Combat de la crise de l'œuf perdu | **Il se termine avec les dégâts au vaisseau** | Valeur déjà appliquée (règles de crise du hub), confirmée ; pas de réarmement |
| B8 | Moment du débat de la Bioforge | **À la première visite** | Valeur déjà appliquée, confirmée |
| B7 | Effet du protocole de la Bioforge | **Texte seulement** | Valeur déjà appliquée, confirmée ; aucune règle de la Bioforge ne change |
| Q-S9-7 | Récupérateurs alliés au quai de S4 | **Vague allégée ; ils ne tirent pas** | Valeur déjà appliquée, confirmée |
| — | Noms des onze zones de la station | **Conservés ; le propriétaire les relira** | Aucun changement ; liste ci-dessous |
| P-6 | Carburant de la ligne principale | **Un retour de carburant par mission réussie** | Fait dans ce lot (ci-dessous) |
| Q-012-1 | Adresse de la page de développement | **« genre /Dev-Pages/ »** | Fait dans ce lot : nom par défaut `dev-pages` (ci-dessous) |

Restent ouvertes après ce tour : Q-S9-6, Q-S9-8, B9, B-A3, B-A6, B-A7, B-A8, Q-012-2, Q-012-3, R9 et R11 à R19.

### Carburant (P-6) — appliqué

Construit comme le retour de ravitaillement du lot précédent. Tests : `scripts/verify-owner-decisions-20261123-v188.mjs` (deux tests « P-6 fuel »).

| Point | Valeur appliquée | Remarque |
| --- | --- | --- |
| Retour | **+2 carburant par mission réussie [PROPOSÉ]** (`MISSION_FUEL_RETURN_V188.mission`, `src/mission-debrief-v188.js`) | Toute opération résolue en réussite par le bilan (`finalizeOperation`), rejouée ou non. Un échec ne rend rien |
| Plafond | **Le retour ne remplit pas au-delà de 64 [PROPOSÉ]**, le stock de départ (`MISSION_FUEL_RETURN_V188.cap`) | Le marché d'Asphodèle n'est pas plafonné par cette règle ; un réservoir déjà au-dessus de 64 n'est pas réduit |
| Source visible | Ligne sous les ressources du Commandement, FR/EN : « Carburant : +2 par mission réussie (cellules récupérées sur le terrain), jusqu’à 64 dans les réservoirs ; le marché d’Asphodèle vend des cellules. Chaque sortie et chaque saut en consomment. » | `missionFuelSourcesTextV188` |
| Bilan | « · +2 carburant récupéré en mission » / « · +2 fuel recovered on the mission » à la suite du versement | `missionFuelLineV188` |
| Refus de départ | Quand le carburant manque, la ligne « Ressources insuffisantes » est suivie de la phrase de source | Même emplacement que le ravitaillement |
| Sauvegardes | Aucun champ ajouté : la règle écrit `galaxy.resources.fuel`, déjà présent | Additif |

Simulation de la ligne principale (16 sorties à 4 de carburant depuis 64) : sans retour, le stock tombe exactement à 0 et une seule sortie ratée bloque la dernière mission ; avec le retour, une réussite coûte 2 net et la ligne se termine à 32. Cinq sorties ratées laissent 12 ; sept passent encore ; la huitième bloque la dernière mission (2/4) : le carburant reste une contrainte. Deux sauts (8) et trois sorties ratées passent aussi.

Limite : la valeur n'a pas été mesurée sur un parcours joué ; la phrase « cellules récupérées sur le terrain » est une justification proposée.

### Adresse de la page de développement (Q-012-1) — appliqué

| Point | Valeur appliquée | Remarque |
| --- | --- | --- |
| Nom par défaut | `dev-pages` au lieu de `labo-tantalus-v188` (`DEV_TOOLS_DEFAULT_PATH_V188`, `scripts/build-dev-tools-v188.mjs`) | Adresse : `https://<site>/dev-pages/`. `ATF_DEV_TOOLS_PATH` permet toujours un autre nom au build |
| Majuscules | **`/Dev-Pages/` n'atteint pas la page** ; l'adresse s'écrit en minuscules | Le validateur du chemin n'admet que `a-z`, `0-9`, `-` ; le dossier publié est en minuscules et un hébergement statique sensible à la casse ne le trouve pas. Sur Vercel, la requête retombe sur la réécriture générale vers le jeu |
| Redirection | **Non ajoutée** | Aucun projet déployé n'était accessible pour vérifier la casse du routage (une redirection insensible à la casse bouclerait sur `/dev-pages/`) ; elle ne suivrait pas `ATF_DEV_TOOLS_PATH` ; `vercel.json` ne doit pas nommer les outils (contrôle existant de `scripts/verify-dev-tools-v188.mjs`) |

Le nom par défaut est public (ce dépôt) : la page reste discrète, sans contrôle d'accès (D-012-7 inchangée).

- **Q-012-4 [PRODUCTION].** Faut-il que `/Dev-Pages/` (avec majuscules) fonctionne aussi ? Cela demande une redirection dans `vercel.json`, à vérifier sur un déploiement réel, et d'accepter que `vercel.json` nomme le dossier.

### Noms des zones de la station (conservés, à relire)

| Niveau | Identifiant de zone | Français | Anglais |
| --- | --- | --- | --- |
| S1 à S4 (défaut) | `ship-docking` | Collier d’arrimage | Docking collar |
| S1 à S4 (défaut) | `ship-cargo` | Anneau extérieur | Outer ring |
| S1 à S4 (défaut) | `ship-engineering` | Pont du réacteur | Reactor deck |
| S1 à S4 (défaut) | `ship-habitation` | Quartiers d’habitation | Habitation quarters |
| S1 à S4 (défaut) | `ship-command` | Pont de contrôle | Control deck |
| S1 à S4 (défaut) | `ship-extraction` | Sas extérieur | Outer airlock |
| S3 | `ship-docking` | Palier du sas 3 | Airlock 3 landing |
| S3 | `ship-cargo` | Laboratoire de transit | Transit laboratory |
| S3 | `ship-engineering` | Routage d’énergie | Power routing |
| S3 | `ship-extraction` | Sortie des ponts inférieurs | Lower decks exit |
| S4 | `ship-docking` | Quai d’arrimage | Docking quay |

Source : `STATION_ZONE_LABELS_V188` (`src/station-mission-levels-v188.js`).

### Stand de tir : panne du QA et passe de réglage — appliqué

Rapport complet : `docs/development/STAND_DE_TIR_REGLAGES_V188.md` ; mesures et diff au format du stand : `docs/development/stand-de-tir-reglages-v188.json`.

| Point | Constat mesuré | Application |
| --- | --- | --- |
| QA `range-arsenal` intermittent (M83 SADAR, M5 RPG : « fired 0 ») | Cause dans l'outil, pas dans le jeu : l'échéance du tir automatique est une heure du moteur, et l'horloge repart de 0 à la relance du niveau ; la roquette unique partait avant la fenêtre mesurée, puis le rechargement (2,2 s et 2,9 s) ne finissait pas toujours dans l'attente en temps réel | La relance annule le tir automatique ; le QA attend sur l'horloge du moteur et contrôle qu'aucun tir ne précède la fenêtre. 83/83 contrôles |
| Plombs contre le blindage | 1 dégât par plomb sur un guerrier : onze fusils à pompe de base ne le tuaient pas en 20 s | Les plombs d'une cartouche partagent une seule déduction de blindage (`src/weapon-actions-v131.js`) |
| TTK faussé par l'escouade | L'escouade tuait la cible à la place du marine | Option « Cessez-le-feu de l'escouade » du stand |
| Armes hors norme | 219 armes mesurées ; médiane des modèles de base : 1,41 s pour tuer un guerrier | 27 valeurs **[PROPOSÉ]** dans `WEAPON_RANGE_TUNING_V188` (`src/content-core-v50.js`) : douze lanceurs (une roquette tue un guerrier), Type 99, deux miniguns, Ripper, hache, six fusils à plombs, et quatre armes ramenées sous le M56 Smartgun (M39, M42A, F44AA, Cryo Lance). Avant/après pour chacune dans le rapport |

Questions ouvertes par la passe :

| # | Question | Valeur appliquée | Autre possibilité |
| --- | --- | --- | --- |
| Q-RT-1 | Finitions (Field, Veteran, Prototype) aux caractéristiques tirées au hasard : 20 dépassent le Smartgun (M41A — Field : 389 de DPS soutenu pour 85 au modèle de base) | Non modifiées, sauf les neuf finitions de lanceur | Les dériver du modèle de base (±10 à 20 % selon la finition) — **décidé le 2026-11-28 : dérivées, +5 / +10 / +15 % (section « lot D »)** |
| Q-RT-2 | Armes faibles par nature : aiguillon électrique (9,97 s), zip gun (7,82 s), pistolet laser du Nostromo (6,61 s), pistolet de cow-boy (5,27 s) | Non modifiées | Les relever sous 5 s |
| Q-RT-3 | Plafond des armes tenues | Le M56 Smartgun (268 de DPS soutenu) | Autre plafond — **décidé le 2026-11-28 : le M56 reste le plafond ; seules les armes lourdes, les lanceurs et les lance-flammes peuvent le dépasser** |
| Q-RT-4 | Ordres d'escouade : équipiers superposés après « se regrouper », repère accepté derrière une cloison, « suivre » lent après un recul avec cible en vue | Constatés dans un seul scénario, non modifiés | Lot dédié avec reproduction |

Aucune de ces décisions ne certifie une fidélité « 1:1 ».
## Voyage interstellaire et carte du ciel (2026-11-23, spec 015) — décisions appliquées et questions ouvertes

Les douze décisions du 2026-11-23 sont appliquées ; détail dans `specs/015-voyage-interstellaire/` et bible §13.8. Les valeurs inventées portent **[PROPOSÉ]**.

| # | Décision | Application | Reste ouvert |
| --- | --- | --- | --- |
| 1 | Durée selon la distance | Positions en table séparée, années-lumière, 0,74 a.-l./jour (classe Conestoga, *Colonial Marines Technical Manual*, source secondaire) | Positions à valider |
| 2 | Carburant selon la distance | `jumpFuelCostV188` ; coût et réservoir restant avant de confirmer ; ligne principale : 18 unités | À accorder avec le carburant rendu par mission (V-2) |
| 3 | Routes mixtes | Saut libre, couloirs et escales, portée du réservoir, zones fermées, raisons affichées | Zones fermées à valider (V-3) |
| 4 | Carte du ciel et vue système | Carte des secteurs zoomable, vue rapprochée ; téléphone inchangé dans son principe, repères en bande sous la carte | Art ; zoom sur téléphone |
| 5 | Repères de la franchise | Six fiches d'archive | Thedus à vérifier (V-4) |
| 6 | Séquence de saut | Complète puis courte, passable, réglage | Art |
| 7 | Événements en route | Messages existants ; six réveils | V-5 |
| 8 | Conséquences du temps | Résumé, journal daté, vieillissement, vivres | V-6 |
| 9 | Arrivée | Rapport, vue orbitale, titre | Sites d'atterrissage (V-7) |
| 10 | Accès | Table de navigation, Mara Vega, raccourci du Commandement | V-8 |
| 11 | Salle d'hypersommeil | Confirmation, marche au caisson, le joueur s'y couche (sprite du hub) et s'y relève, rapport de MU/TH/UR | Planche « allongé » à dessiner |
| 12 | Unités | Années-lumière, jours | — |

### V-1. Position de départ [RÉCIT]

Une partie neuve place le Tantalus au-dessus d'Acheron / LV-426 (premier monde du catalogue), alors que l'histoire s'ouvre au-dessus de Cocyte. La carte rend l'écart visible : le premier saut du joueur est Acheron → Cocyte (couloir, 15 jours, 4 unités). L'écran titre d'un profil sans partie jouée montre Cocyte.

**Options :** **A.** Faire démarrer les parties neuves au-dessus de Cocyte (les anciennes sauvegardes gardent leur orbite). **B.** Garder Acheron et l'écrire dans le récit (le Tantalus arrive de Zeta Reticuli). **C.** Garder tel quel.

### V-2. Tarifs du carburant [PRODUCTION]

Tarifs par année-lumière : 0,5 dans un secteur, 0,3 en couloir, 1 hors couloir. Ils rendent les sauts du Reach un peu moins chers que l'ancienne règle (2 à 5 au lieu de 3 à 6). Avec le carburant rendu par mission de l'autre lot (+2 par mission, plafond 64, sortie 4), la ligne principale (18 de sauts, 16 sorties) reste payable : point le plus bas 12 et fin à 14, même si tous les sauts précèdent les sorties ; trois sorties ratées restent payables. **Question :** garder ces tarifs ?

### V-3. Zones fermées [RÉCIT]

Secteur Neroid sous scellés jusqu'à « Le dernier relais » ; Espace profond interdit jusqu'à la fin de l'Acte V. Les opérations déjà ouvertes sur ces mondes restent lançables (une opération ne demande pas d'être en orbite). **Question :** ces deux zones et leurs moments d'ouverture conviennent-ils ? Faut-il qu'une zone fermée ferme aussi les opérations ?

### V-4. Thedus [FIDÉLITÉ]

Le nom vient du scénario et de la novélisation d'*Alien*, pas de l'écran. La fiche le dit et porte **[À VÉRIFIER]**. **Question :** le garder, ou le retirer tant qu'une source n'est pas recoupée ?

### V-5. Réveils en cours de route [PRODUCTION]

18 chances sur 100 par saut admissible. Le passager clandestin n'a pas de suite après le choix (ni recrue, ni débarquement) ; l'alerte de pont est un synthétique hostile du système de crise existant. **Question :** fréquence, et quelle suite donner au passager ?

### V-6. Simulation pendant les longs trajets [PRODUCTION]

La simulation existante fait monter l'infestation d'environ 30 points en 11 jours et s'arrête à 30 jours par appel. Un trajet plus long avance la date de toute sa durée mais les mondes de 30 jours seulement. **Question :** garder ce plafond, ou ralentir la simulation pendant l'hypersommeil ?

### V-7. Sites d'atterrissage [NIVEAUX]

La vue orbitale sait proposer et enregistrer un site, mais aucune mission n'en déclare plusieurs et le point d'arrivée en mission ne lit pas ce choix. **Question :** quelles missions doivent offrir plusieurs sites, et que change le site (point d'arrivée, itinéraire, menace) ?

### V-8. Navigatrice [RÉCIT]

Mara Vega, déjà postée sur la passerelle, commente la route. **Question :** est-ce elle, ou un autre membre d'équipage doit-il tenir la navigation ?

### Décisions du propriétaire du 2026-11-28 (voyage) — appliquées

- **V-1 → A.** Une partie neuve commence en orbite au-dessus de Cocyte. Le premier saut vers Acheron reste possible (Cocyte → Acheron, couloir). Additif : une sauvegarde existante garde son orbite ; aucun vaisseau déjà placé n'est déplacé (`createDefaultSave`, `migrateSave` inchangé pour les anciennes). Suite `verify-voyage-decisions-v188.mjs`.
- **V-7 → « 1 et 2 ».** Deux sites d'atterrissage **[PROPOSÉ]** par gabarit (`src/landing-sites-v188.js`), choisis et enregistrés dans la vue orbitale, lus au lancement : point d'arrivée et checkpoint d'insertion au nœud du site, distance à l'objectif affichée, premier contact placé à partir du nouveau point (zone sûre de 900 px pour toutes les vagues, grâce de 4 s). Proposés pour 483 missions sur 527 : annexes et contrats des trois fronts, opérations génériques, missions d'histoire sans niveau dédié, et C1 et C3 parmi les niveaux dédiés. Un seul site, raison consignée : C2, C4, S1-S4, les six niveaux dédiés des arcs 2 et 3 des Reines, QZ-17 ; arrivée mise en scène : opérations spéciales, courses de l'Acte V, chapitres de fin, Fiorina. Modules Forge figés intacts. Suite `verify-landing-sites-v188.mjs` (dont la zone sûre depuis chaque site de chaque mission).
- **V-5 → suite donnée au passager.** Inscrit au manifeste : PNJ du vaisseau en baie véhicules, quête d'équipage « La caisse du quai 4 » (règles des quêtes existantes). Consigné : débarqué à l'arrivée du trajet, message en retard au trajet suivant. Champ additif `voyageV188.stowaway`.
- **Carte sur téléphone.** Même carte que sur ordinateur (pincer, glisser), fiche en bas d'écran conservée ; clavier et souris inchangés.

### V-7b. Niveaux dédiés à un seul site [NIVEAUX]

C2, C4, S1-S4, les six niveaux dédiés des arcs 2 et 3 des Reines et QZ-17 gardent leur arrivée : leur progression écrite part du point d'insertion (ordre des ponts, cloisons scellées, convoi, ascension, membranes, quai). Leur donner une autre entrée demande d'écrire une autre progression ou une nouvelle ouverture dans la géométrie. **Question :** les garder ainsi, ou commander pour certains une seconde entrée écrite (laquelle d'abord) ?

### V-7c. Troisième site [NIVEAUX]

Aucun troisième nœud des gabarits ne tient la zone sûre de 900 px : la balise de la planète (gardienne apex à 150 px), le sas d'ingénierie du vaisseau (rôdeurs à 364 px), la trappe de la galerie technique de la colonie (rôdeur de l'entrepôt à 665 px). **Options :** **A.** Deux sites. **B.** Déplacer ces rencontres quand le site est choisi (change le niveau). **C.** Réduire la zone sûre pour ces sites.

### V-5b. Passager clandestin [RÉCIT]

Nom **[PROPOSÉ]** : Ilan Varga, colon de Port-Méridien monté dans une caisse du quai 4 ; sa quête le relie au dossier QZ17 (une caisse voisine, contrôlée au transit d'Asphodèle, ouverte de l'intérieur) ; récompense recherche +3 ; aucun rôle en mission. La fréquence des réveils (18 sur 100) n'a pas reçu de réponse et reste inchangée. **Question :** nom, lien au dossier et fréquence conviennent-ils ?

## Combat de la campagne, lots A et B (2026-11-28) — valeurs par défaut appliquées et questions ouvertes

Détail des règles et des valeurs : bible §56.21. Toutes les valeurs chiffrées sont **[PROPOSÉ]**.

Réponses par défaut (« Recommandé ») appliquées en attendant une réponse :

| Question | Défaut appliqué | Code |
| --- | --- | --- |
| 35 | Trois rôdeurs au plus gardent leur rythme dans une cale en profondeur ; les suivants prennent la file ordinaire | `PROWLER_HOLD_CAP_V188`, `src/mission-depth-v188.js` |
| 40 | Bornes 50-150 % de la difficulté à la carte (vitesse 80-125 %) ; anciennes valeurs ramenées dans les bornes | `src/run-options-v188.js` |
| 41 | −30 % de munitions trouvées en Horreur (−15 % en Histoire), sur les caisses et le butin, jamais sur le chargement de départ ; Action +20 % et un chargeur à chaque checkpoint | `REGISTER_RESOURCES_V188`, `src/mission-register-v188.js` |
| 50 | Guerrier et cracheur spécialisés ; le porteur lâche aussi ses facehuggers | `src/caste-behaviors-v188.js` |
| 56 | « Ressources rares » couvert par le réglage « munitions trouvées » (minimum 50 %) ; pas de réglage séparé | — |
| 72 | Option « sans fausses alertes du détecteur » dans la difficulté à la carte | `src/run-options-runtime-v188.js` |

Questions que seul le propriétaire peut trancher :

### CB-1. Ordres d'escouade, entrées arrière et horde dans les chapitres d'histoire [PRODUCTION]
Défaut appliqué : ordres ouverts dans l'Acte I (seul chapitre `special-*` avec des marines IA) ; entrées arrière par conduit et directeur de horde restent hors des chapitres `special-*`, qui gardent leurs rencontres écrites (décision du 2026-11-14).
- **A.** Garder ainsi. **(Recommandé)**
- **B.** Ouvrir aussi les entrées arrière dans l'Acte I.

**Décidé par le propriétaire le 2026-11-28 : B, étendu au directeur de horde** (section « lot D » ci-dessous).

### CB-2. Drones au plafond dans les chapitres d'histoire [PLUS TARD]
Défaut appliqué : Acte I seulement (registre Horreur), jamais au-dessus de la cale en profondeur.
- **A.** Garder l'Acte I seul. **(Recommandé)**
- **B.** Ajouter le Cocon noir (Acte IV).

### CB-3. Facehuggers du porteur hors du catalogue de la mission [PRODUCTION]
Défaut appliqué : le porteur lâche ses facehuggers même quand la sélection de rencontres de la mission n'en contient pas (c'est sa charge) ; jamais dans la Forge, l'éditeur ni les missions de ruche.
- **A.** Garder. **(Recommandé)**
- **B.** Seulement quand la mission a déjà des facehuggers (le porteur garderait sa charge dans 340 campagnes sur 368).

### CB-4. Castes suivantes [PLUS TARD]
Praetorian, Boiler et Crusher gardent leur IA de base.
- **A.** Boiler ensuite (explosion au contact), puis Praetorian. **(Recommandé)**
- **B.** Crusher ensuite.

**Décidé par le propriétaire le 2026-11-28 :** Boiler, Praetorian, « Rampant » (Crawler) et « Chasseur » (Stalker), dans cet ordre (section « lot D » ci-dessous) ; le Crusher attend.

### CB-5. Origines 14 et 15 [PLUS TARD]
Les missions n'ont pas d'objet « casier » et le M577 n'a pas de réparation jouable en mission. Adaptation appliquée : origine 14 ouvre sans chalumeau tous les accès verrouillés par outil ; origine 15 accélère la pose et le repli de la tourelle portative (+20 %) et les plans de réparation de terrain.
- **A.** Garder ces adaptations jusqu'à l'ajout de casiers et d'une réparation du M577. **(Recommandé)**
- **B.** Ajouter des casiers aux missions de colonie et de station.
## Mouvement du corps du joueur (2026-11-28) — valeurs par défaut appliquées et questions ouvertes

Demande : mouvement de chaque partie du corps plus réaliste, « moins comique et pantin ». Détail, mesures et planches : `docs/development/PLAYER_MOTION_V188.md`.

**Appliqué par défaut** (présentation seule ; boîte de collision, ligne des pieds, proportions, poignée, bouche du canon et origine du tir inchangées et testées comme telles) : roulis des bottes (talon, pointe), jambes en foulée pendant un saut avec élan, inclinaison de la colonne à l'accélération, au freinage et à la réception, contre-rotation des épaules, tête stabilisée, sac en retard, respiration, demi-tour adouci, balancement des bras à mains vides dans le hub. Le réglage « mouvement réduit » retire l'ensemble. Toutes les amplitudes sont des valeurs [PROPOSÉ].

### Q-M1. Pose en l'air [PRÉSENTATION + JOUABILITÉ]

En saut, l'image du torse (images 9 et 10 de l'atlas) est abaissée : la hanche n'est qu'à 28 px du bas de la boîte de collision. Depuis le 2026-11-28, un saut avec élan sépare les jambes (genou avant monté, jambe arrière tendue) au lieu de les replier en boule ; un saut sur place garde le repli, et le torse reste ramassé. Le redresser change la hauteur des épaules, donc la hauteur de tir pendant un saut (environ 20 px).

**Options :**
- **A.** Garder la pose et la hauteur de tir actuelles.
- **B.** Torse droit en l'air, jambes à demi fléchies ; les tirs en saut partent environ 20 px plus haut (à tester sur les rencontres).
- **C.** Produire une image de torse en l'air dédiée (art à créer, emplacement nommé en attendant).

### Q-M2. Changements de posture [JOUABILITÉ]

S'accroupir, se relever, tirer depuis le repos et recevoir un coup changent l'image du torse en une image (6 à 25 px aux épaules). Les adoucir demande soit de faire glisser l'arme avec le corps pendant 0,1 s environ (la bouche du canon suit, le tir part d'une position intermédiaire), soit de garder le changement instantané.

**Options :**
- **A.** Garder l'instantané (réponse immédiate, état actuel).
- **B.** Transition de 0,08 à 0,12 s, arme comprise.

### Q-M3. Amplitude générale [PRÉSENTATION]

Les valeurs choisies restent discrètes à 92 px de haut (inclinaison de 3 à 4°, épaule dessinée déplacée de 1 px en course, 3 px au demi-tour).

**Options :**
- **A.** Garder.
- **B.** Plus marqué (environ ×1,5).
- **C.** Plus sobre (environ ×0,6).

### Q-M4. Coéquipiers, PNJ et ennemis humains [PRODUCTION]

Ils sont dessinés depuis des atlas d'images complètes : aucune pièce séparée à faire rouler ou incliner. Les rapprocher du joueur demande un rig modulaire par personnage (pièces à produire).

**Options :**
- **A.** Ne rien changer.
- **B.** Rig modulaire pour les quatre coéquipiers d'abord.


### Décisions du propriétaire du 2026-11-28 (mouvement) — appliquées

- **Q-M1 → B.** Torse droit en l'air. L'image du torse en saut est celle que l'opérateur aurait au sol (marche, repos, visée ou tir) ; l'ancienne image abaissée ne sert plus qu'au bas du corps d'un repli natif complet. Mesuré (suite `verify-player-posture-v188.mjs`) : bouche du canon à 66,1 px au-dessus de la ligne des pieds au sol comme en l'air (l'ancien torse de saut abaissait les épaules d'environ 20 px). Boîte de collision, ligne des pieds et bottes au-dessus du bas de la boîte inchangées et testées. Jambes en l'air réglées de nouveau pour la hanche plus haute [PROPOSÉ].
- **Q-M2 → B.** Transition de **0,10 s [PROPOSÉ]** (plage 0,08–0,12 s choisie par le propriétaire) entre images du torse : s'accroupir, se relever, appel, réception, tir depuis le repos, coup reçu. L'état change aussitôt (entrée, boîte, choix d'image, acceptation du tir) ; seul le recalage du torse, du bassin et de l'arme est progressif. La bouche du canon suit le torse dessiné et **le tir part de la bouche dessinée**, y compris pendant la transition (testé à 1e-7 px). À l'appel et à la réception, les bottes dessinées partent de là où elles étaient sur la même durée ; les contacts certifiés ne bougent pas.
- **Q-M3 → A.** Amplitudes gardées.
- **Q-M4 → B, derrière un interrupteur.** Réglage additif dans Options, « Coéquipiers : mouvement articulé réaliste » / « Squad mates: realistic articulated motion », activé par défaut (sauvegarde : `settings.squadRigV188`, seul `false` le coupe) ; bascule du panneau DEV « Coéquipiers : ancien rendu (atlas) ». Coupé : l'ancien rendu est appelé tel quel (appels de dessin identiques, testé) et aucun champ V188 n'est écrit. Les PNJ du vaisseau ne sont pas faits (étape suivante, même interrupteur) ; les ennemis humains sont hors champ.

### Q-M5. Coéquipiers nommés (identité) [PRODUCTION]

Le rig modulaire est appliqué aux coéquipiers dont l'identité **est** l'uniforme Echo9 standard (recrues V85, dessinées jusqu'ici avec l'atlas du joueur). Les coéquipiers nommés (Mara Vega, Rook, Bishop-9…) ont leur visage, leur casquette et leur treillis seulement dans leurs atlas ; les pièces modulaires ne savent pas les reproduire, et la consigne demande de garder couleurs et identités. Ils restent sur leur atlas.

**Options :**
- **A.** Les garder sur leurs atlas. **(Recommandé tant que les pièces n'existent pas)**
- **B.** Corps modulaire Echo9 + marquage d'épaule pour eux aussi (perte de visage et de treillis).
- **C.** Produire par coéquipier une tête et un torse modulaires (art à créer, emplacements nommés en attendant).

### Q-M6. Origine des tirs des coéquipiers [JOUABILITÉ]

Le tir des coéquipiers part toujours de l'IA (centre de la boîte, 36 px sous le haut, + 22 px), comme avec l'atlas ; avec le rig, la bouche dessinée est ailleurs (environ 66 px au-dessus des pieds, plus en avant). Le combat est hors de ce lot.

**Options :**
- **A.** Garder l'origine de l'IA.
- **B.** Faire partir le tir de la bouche dessinée quand le rig est actif (lot combat).

### Décisions du propriétaire du 2026-11-28 (coéquipiers nommés, origine des tirs) — appliquées

- **Q-M5 → C.** Chaque coéquipier nommé reçoit une tête et un torse (et, pour garder sa tenue lisible, des bras et des jambes) à sa ressemblance, peints en primitives Canvas d'après son atlas du projet et le tableau de l'équipage (peau, coiffure ou couvre-chef, treillis, marque ; tells synthétiques pour BISHOP-9, DAVID-8R et ECHO-A), derrière quatre **emplacements nommés** par personnage (`crew.<nom>.head|torso|arms|legs.v188`, 64 au total, `awaiting-final-art`) pour l'art définitif à produire. Même rig, même mouvement et même interrupteur que les recrues ; coupé, l'ancien atlas est dessiné à l'identique (testé). Aucune ressemblance « 1:1 » revendiquée ; formes de grade [PROPOSÉ]. Planches de comparaison avec les atlas produites (`scripts/qa-squad-likeness-v188.mjs`). Détail : `PLAYER_MOTION_V188.md` § 12.
- **Q-M6 → B.** Interrupteur ouvert et rig dessiné : la balle part de la bouche dessinée et passe par le point visé par l'IA à la distance de la cible ; si un mur, une couverture ou une porte se trouve entre l'ancienne origine (ou l'épaule) et la bouche, l'ancienne origine est gardée. Coupé : ancienne origine de l'IA. IA, boîtes, santé, armes et sauvegardes inchangées ; mêmes tireurs, mêmes dégâts sur cible fixe, mur et absence de tir ami vérifiés (`verify-squad-motion-rig-v188.mjs`).

Questions ouvertes issues de ces décisions :

- **Q-M7 [PRODUCTION].** Smartgun de Sanaa Doyle : aucun profil d'arme tenue M56 n'existe ; elle tient un M41A sur le rig. A : garder le M41A ; B : produire un profil M56 tenu (lot armes).
- **Q-M8 [PRODUCTION].** Pistolet à une main (BISHOP-9 dans son atlas de mission) : le rig le tient à deux mains, comme le joueur. A : garder ; B : prise à une main pour les synthétiques (solveur des mains à étendre).
## Combat de la campagne, lot C : sièges et missions (2026-11-28) — valeurs par défaut appliquées et questions ouvertes

Détail des règles et des valeurs : bible §56.22. Toutes les valeurs chiffrées sont **[PROPOSÉ]**.

Décisions et défauts appliqués :

| Point | Appliqué | Code |
| --- | --- | --- |
| Question 5 de l'audit combat (C5) | Le niveau des Murs et sas et l'avantage de Sanaa deviennent de vraies sentinelles et l'intégrité des brèches ; « jusqu'à l'aube » = trois vagues écrites | `src/colony-siege-v188.js` |
| Question 6 (Interlude) | La crise du hub au pont 2 est gardée (décision du 2026-11-23) et reçoit soudure, routage, caméras et acide ; la récupération de la créature capturée est jouée pendant C5 (§5.7.1) | `src/hub-interlude-hunt-v188.js` |
| Question 14 (ordre) | C5 et l'évacuation d'abord, puis l'Interlude, puis « Le quai nord » | — |
| Récupérateurs armés de S4 (Q-S9-7) | Décision du propriétaire : ils ne tirent pas ; inchangé | — |

Questions que seul le propriétaire peut trancher :

### LC-1. Bonus de lancement de C5 [ÉQUILIBRAGE]
Les sentinelles et l'intégrité du mur viennent maintenant du niveau des Murs et sas et de Sanaa ; les anciens bonus (+40 munitions / blindage 60 / +80 munitions, et +120 munitions de Sanaa) restent appliqués en plus.
- **A.** Garder les deux. **(Recommandé)** — rien ne change pour les sauvegardes en cours.
- **B.** Retirer les bonus de munitions de C5 (le blindage reste).

### LC-2. Pertes de la nuit [RÉCIT]
Les colons perdus dans l'abri ou les colonnes sont retirés de l'appel de CIN-61 (jamais sous zéro).
- **A.** Garder, sans autre effet. **(Recommandé)**
- **B.** Retirer aussi de la stabilité ou de la population de Port-Méridien.

### LC-3. Admettre de nouvelles missions au catalogue des campagnes [PRODUCTION]
Le reçu historique de `scripts/audit-tantalus-priorities-v188.mjs` épingle 527 campagnes, Fiorina en dernier ; « Le quai nord » est jouable par sa couche mais n'apparaît pas dans les opérations.
- **A.** Autoriser un successeur de reçu revu qui admet les missions du §5.9-§5.10 après Fiorina. **(Recommandé)**
- **B.** Garder le catalogue figé ; les missions ajoutées attendent une autre version.

### LC-4. Sauvegarde de la traque de l'Interlude [PRODUCTION]
Les soudures et le routage vivent dans la session.
- **A.** Garder ainsi (la crise et ses menaces restent sauvegardées). **(Recommandé)**
- **B.** Les sauvegarder dans l'état du hub (champ additif).

### LC-5. Équipements spécifiques [PLUS TARD]
Perche de capture, capteurs sismiques et scanner de contamination gardent leur effet générique.
- **A.** Capteurs sismiques : révéler ce qui bouge sous le sol et dans les conduits ; scanner : révéler les hôtes et les porteurs. **(Recommandé)**
- **B.** Garder les effets génériques.

## Combat de la campagne, lot D (2026-11-28) — décisions du propriétaire appliquées et questions ouvertes

Détail des règles et des valeurs : bible §56.23 ; réglage des armes : `docs/development/STAND_DE_TIR_REGLAGES_V188.md` (section « Finitions dérivées du modèle de base ») et `docs/development/stand-de-tir-reglages-v188.json` (`finishesV188`). Toutes les valeurs chiffrées sont **[PROPOSÉ]**. Aucune fidélité « 1:1 ».

Décisions du propriétaire du 2026-11-28 :

| Décision | Appliqué | Code |
| --- | --- | --- |
| 1. Acte I (QZ-17) : entrées arrière ET directeur de horde, en plus des ordres d'escouade (CB-1 B, étendu) | Rencontres écrites gardées comme ossature ; vague de horde ×0,5 (Horreur : 5 créatures) au rythme du directeur de tension ; jamais à moins de 900 px de l'insertion ni pendant la grâce de 4 s ; jamais au-dessus de la cale en profondeur ; zones des scènes écrites fermées tant qu'elles attendent ou courent, aucune vague pendant une scène ; autres chapitres `special-*` inchangés | `STORY_PRESSURE_V188` (`src/horde-director-v132.js`), `src/enemy-tactics-v130.js` |
| 2. Castes, dans l'ordre : Boiler, Praetorian, Crawler (« Rampant »), Stalker (« Chasseur ») (CB-4) | Admissibilité par profil et lignée du catalogue, contrats spécialisés respectés ; capacités et références par caste dans le module ; cibles du stand de tir | `src/caste-behaviors-v188.js`, `devtools/dev-range-v188.js` |
| 3. Finitions d'armes dérivées du modèle de base : Field +5 %, Veteran +10 %, Prototype +15 % ; le M56 Smartgun reste le plafond des armes tenues (Q-RT-1, Q-RT-3) | Voir le rapport du stand ; prix d'armurerie recalculés par la règle existante | `WEAPON_FINISH_BONUS_V188`, `WEAPON_FINISH_CEILING_CAP_V188` (`src/content-core-v50.js`) |

Questions que seul le propriétaire peut trancher :

### LD-1. « Crawler / Rampant » = les lignées Lurker ? [FIDÉLITÉ]
Le catalogue n'a aucune caste nommée Crawler. Appliqué : les 22 entrées des lignées Lurker et Arcology Lurker (le Lurker d'*Aliens: Colonial Marines* se déplace sur les murs et les plafonds). Elles perdent l'embuscade simple au profit du plafond, des conduits et de la chute ; les rencontres écrites de l'Acte I qui en contiennent en héritent.
- **A.** Garder les lignées Lurker. **(Recommandé)**
- **B.** Créer une caste « Rampant » propre (nouvelle entrée de catalogue, art à produire) et rendre l'embuscade simple aux Lurkers.

### LD-2. « Stalker / Chasseur » = les lignées Reef Stalker et Caravan Stalker ? [FIDÉLITÉ]
Appliqué : les 22 entrées des deux lignées concepts du projet (aucune source franchise documentée). Le Korari Stalker (faune, contrat propre) est exclu.
- **A.** Garder ces lignées. **(Recommandé)**
- **B.** Désigner une autre caste (le Prowler exact garde son contrat V66 ; ses variantes suivent la règle « embusqué »).

### LD-3. Finitions du M56 Smartgun au-dessus du M56 [ÉQUILIBRAGE]
Appliqué : le Smartgun est une arme lourde ; ses finitions prennent +5 / +10 / +15 % comme les autres et dépassent donc le M56 de base.
- **A.** Garder (le plafond est le modèle M56 ; ses finitions sont des armes lourdes). **(Recommandé)**
- **B.** Plafonner aussi les finitions du M56 au modèle de base.

### LD-4. Horde absente d'une partie de l'Acte I sur cinq [PRODUCTION]
Le directeur de horde existant ne tire un évènement que dans quatre missions sur cinq (selon l'identité de la mission) ; l'Acte I suit cette règle.
- **A.** Garder. **(Recommandé)** — la horde reste une surprise.
- **B.** Toujours une horde dans l'Acte I.

### LD-5. Rareté et prix des finitions [ÉQUILIBRAGE]
Le prix d'armurerie suit dégâts, chargeur, pénétration et rareté. Les finitions prennent le chargeur et la pénétration du modèle de base, et gardent leur rareté : 62 prix montent (+11 380 crédits au total), 42 baissent (−7 190), 2 restent égaux.
- **A.** Garder la règle de prix existante. **(Recommandé)**
- **B.** Fixer le prix d'une finition à celui du modèle de base + 10 / 20 / 30 %.
## Décisions du propriétaire du 2026-11-28 : classes de missions, catalogue après Fiorina, lot C et missions du §5.9-§5.10

### A. Archives MIRE et annexes — appliqué

Seules les reconstitutions fidèles d'une œuvre, avec ses personnages, sont des **archives MIRE** : `special-alien3-fiorina-161` et `special-nostromo-v131`. Elles se jouent à part comme aujourd'hui (en code : opération solo, sans escouade ni dotation — il n'existe pas d'emplacement de sauvegarde séparé) et rapportent à la campagne, une fois, **+300 crédits, +6 recherche et leur fiche d'archive [PROPOSÉ]** ; plus aucune conséquence de monde, de chantier ni de quête n'en revient. Préquelles, suites et héritages sont des **annexes** de la campagne réelle ; les 206 reconstitutions générées (anciennes « archives originales », escouade du joueur) en font partie. Classement complet : `docs/development/MISSION_CLASSES_V188.md` ; bible §21.2 (règle 5, amendée et datée) et §21.4. Identifiants, modes et sauvegardes inchangés ; aucune archive originale n'a jamais tourné dans une sauvegarde isolée, il n'y a donc rien à fermer.

Questions ouvertes :

- **MC-1 — Noms générés.** Les 206 annexes générées s'appellent encore « … — Adaptation MIRE 001 » (et les échos « … — Écho 001 »). **A.** Garder les noms (la classe s'affiche en tête de carte). **(Recommandé : aucun texte de sauvegarde ne change)** **B.** Renommer à l'affichage en « Annexe … ».
- **MC-2 — Déblocage de l'archive.** La décision mentionne un déblocage possible ; les protocoles MIRE (§26.9) ne sont pas construits. **A.** Récompense = crédits + recherche + fiche, sans déblocage. **(Appliqué par défaut)** **B.** Débloquer un protocole MIRE par archive quand ils existeront (Fiorina → « Fonderie »).
- **MC-3 — Dates non confirmées.** 15 œuvres du catalogue généré n'ont pas d'année confirmée (*AVP 2000*, *Dark Horse*, *Kenner*…) ; leurs échos sont classés héritage par défaut **[PROPOSÉ]**, sans date inventée (§21.2 règle 6). Si *AVP 2000* désigne *Aliens versus Predator 2* (2230), ses huit échos deviendraient des préquelles.

### B. LC-3 — catalogue après Fiorina — appliqué

Nouveau lien revu `scripts/audit-campaigns-after-fiorina-v188.mjs`, dans le style des liens existants : données gelées, empreinte exacte de la déclaration JSON canonique de chaque campagne ajoutée (sans champ caché, accesseur ni trou), position fixe après Fiorina, identités uniques ; puis le reçu historique `FIORINA_HISTORICAL_CAMPAIGNS_V188`, inchangé, reçoit le préfixe exact de 527 lignes. Aucun reçu historique n'est réécrit ; le reçu seul refuse toujours le catalogue étendu et les octets modifiés (suite `verify-campaigns-after-fiorina-v188.mjs`). `story-quai-nord` est au catalogue : verrou (après l'Acte II), liste, lancement et issue par le raccordement existant.

### C. Lot C — appliqué

- **LC-1 → B étendu** : bonus de lancement des murs retiré (munitions et blindage) ; +120 de Sanaa retiré dans les **deux** missions de siège (C5 et l'évacuation : ses tourelles y sont déjà des sentinelles et des bandes), gardé dans *Dernier départ* et *La Reine du dépôt*. **LC-1b** : si le propriétaire voulait le retirer seulement de C5, rendre l'évacuation (une ligne dans `applyAct5LaunchAdvantagesV188`).
- **LC-2 → B** : pertes retirées de l'appel et de la population de Port-Méridien (jamais sous zéro) ; pas d'effet sur la stabilité (non demandé).
- **LC-4 → B** : routage et soudures sauvegardés dans la crise du hub (champ additif), retrouvés à la reprise.
- **LC-5 → A** : perche 10 s sur facehugger / petite créature ; capteurs sismiques 1 600 px (conduits, sous le sol, pas lourds) ; scanner de contamination 900 px (porteurs, contaminés). Valeurs **[PROPOSÉ]**. **LC-5b** : le scanner désigne le porteur de C3 à distance (marqueur), sans valider le contrôle au poste de Noor ; dire si cela facilite trop C3.

### D. Missions du §5.9-§5.10 — construites en [PARTIEL] (défauts appliqués)

Onze missions jouables sur une couche commune (bible §56.23) : `story-route-depot`, `story-moyeu`, `story-recuperation` et les huit annexes. Défauts appliqués **[PROPOSÉ]** : gabarit de la rue de la colonie pour Cocyte et pont inférieur du vaisseau pour Asphodèle (décors en primitives) ; verrous de placement : C3, S3, seuil de l'Acte V, C1, C2, Acte II, *La balise du hameau*, S3, *Les journaux de l'équipage*, *Le pacte de l'anneau*, S1 (le §5.9 ne place pas « Le sas 7 »). Questions :

- **MD-1 — Issues à raccorder.** Les issues sont enregistrées une fois mais pas encore lues : (a) approche `drain` / `fence` → point de départ de la sortie de l'Acte IV ; (b) remise en pression amorcée → début de S4 ; (c) renseignements de *L'atterrissage* → avantages du conseil de guerre ; (d) effets de Kessler → casier d'Echo-8 au Tantalus ; (e) étals tenus → commerce de Grue ; (f) sas 7 → sécurité de la station. **A.** Les raccorder au prochain lot (recommandé, une fonction de lecture existe pour a, b, c). **B.** Garder l'enregistrement seul.
- **MD-2 — « Le sas 7 » sans placement.** Ouvert après S1 par défaut. Confirmer ou placer.
- **MD-3 — Gravité de « Le moyeu ».** Paliers 1 → 0,3 et marche ×0,7 au plus bas : à régler en test de jeu ; l'effet est limité au marine (pas aux créatures ni aux débris, qui ne sont que dessinés).

## Décisions du propriétaire du 2026-11-29 : suites des missions ajoutées (MD-1), noms des annexes (MC-1), secondes entrées (V-7b) — appliquées

Valeurs **[PROPOSÉ]**, réglables sans nouvelle décision. Code : `src/added-mission-outcomes-v188.js`, `src/annex-mission-names-v188.js`, `src/landing-sites-v188.js`. Suites : `scripts/verify-added-outcomes-v188.mjs`, `scripts/verify-annex-names-v188.mjs`, `scripts/verify-second-entries-v188.mjs` ; parcours Chromium `scripts/qa-aftermath-entries-v188.mjs` (lanceur de développement, touches réelles). Détail : bible §56.24.

### MD-1 → A (toutes les issues raccordées, annoncées)

Rien de nouveau n'est écrit dans la sauvegarde : chaque effet se lit dans l'enregistrement déjà gardé à la première réussite (`storyCampaignV188.addedMissionsV188`, `quaiNordV188`, champs additifs). Une ancienne sauvegarde sans eux joue comme avant ; une partie qui a déjà réussi une mission reçoit l'effet tout de suite. Chaque suite est listée au Commandement (« SUITES DES MISSIONS ») et annoncée là où elle joue :

| Mission | Issue | Effet visible | Annonce |
| --- | --- | --- | --- |
| *La route du dépôt* | `drain` / `fence` | Acte IV : la sortie repérée part à moitié faite (fossé → vanne du circuit de refroidissement 1,5 s sur 3 ; clôture → échelle industrielle 3 s sur 6), état vivant et checkpoint | Plan d'opération (« SUITE »), réplique radio de Harlow, repère « REPÉRÉE » sur la sortie |
| *Le moyeu* | remise en pression amorcée | S4 : la vanne de jonction (cœur de CASSIUS) est ouverte, il reste deux vannes de secteur | Plan d'opération, réplique de Kwan |
| *L'atterrissage* | effectifs / matériel / ordre écrit | Conseil : +3 s au pont ; +20 blindage au départ des missions finales (plafond 100, sans effet si Cal l'a déjà porté à 100) ; Vega suit Echo-9 dès 50 de confiance au lieu de 55 | Lignes « L'ATTERRISSAGE » au conseil, toast au départ |
| *Le casier de Kessler* | effets ramenés | Casier ECHO-8 du Tantalus : photos et lettre dessinées, note lisible (E) avec la réplique de Tamsin Velez | Note du casier |
| *La nuit de l'anneau* | étals tenus 0-3 | Marché de Grue : stock d'achat +0 / +1 / +1 / +2 par cycle | Phrase d'ouverture du marché |
| *Le sas 7* | nid purgé | Sécurité de la station +10 (−1 de risque sur les opérations d'Asphodèle, règle existante) | Panneau des suites |
| *La salle de classe* | école rouverte | Stabilité +2 (déjà au compte rendu) ; la classe dans la salle commune | Panneau des suites |
| *Les citernes* | citerne scellée | Vivres +6 (déjà) ; briefing du *Converti* (`colony-a-ferro`) : l'eau écartée, la piste des hôtes se confirme | Plan d'opération |
| *Le registre du port* | page manquante | Pièce « Témoignage de Tomas Wren » du dossier : « une page arrachée au registre » (aucune nouvelle pièce) ; briefing de *Ce que le quai a vu* | Dossier QZ17, plan d'opération |
| *La dernière ferme* | famille, semences | Population et vivres (déjà) | Panneau des suites |
| *L'administratrice* | bureau fouillé | Front d'Asphodèle au Commandement : ce qu'Ivarsson a signé et ce qu'on lui a refusé (aucune nouvelle pièce) | Front d'Asphodèle |
| *Le quai nord* | 0-4 survivants | Population de Port-Méridien (lecture, donc aussi pour une partie déjà jouée) ; ils restaient comptés à l'appel de CIN-61 | Panneau des suites |

Non fait : la scène de classe **dessinée** au hub de Port-Méridien (§5.10) ; CASSIUS qui parle pendant la montée du *Moyeu* ; l'interprétation de « point de départ de la sortie de l'Acte IV » est une adaptation (sortie à moitié préparée), voir MD-4.

- **MD-4 — Point de départ de l'Acte IV.** Appliqué : la sortie repérée (fossé → vanne, clôture → échelle) part à moitié faite. **A.** Garder. **(Appliqué)** **B.** Déplacer en plus le point d'arrivée en surface (Delta) selon l'approche (demande une autre géométrie de la surface).
- **MD-5 — Ordre écrit.** Vega suit dès 50 au lieu de 55 : dire si l'ordre écrit doit plutôt peser dans l'audience du quai (crédibilité).

### MC-1 → noms propres (couche d'affichage)

Les 206 annexes générées (`pair-NNN-mire`) s'affichent sous un nom propre FR/EN, généré de façon déterministe à partir du **lieu** (nom du monde porteur, sans suffixe de site frontalier, et un site de son premier biome), du **type** de mission (16 objectifs, trois titres chacun) et de l'**époque** (écart entre 2204 et l'année de l'œuvre : « 82 ans après », « 177 ans avant » ; rien pour une œuvre sans date, §21.2 règle 6). Exemples : « USCSS Nostromo · Personne ne répond à l'anneau extérieur, 82 ans après » / “USCSS Nostromo · No Answer at the Outer Ring, 82 years on” ; « Fiorina 161 · Le confinement de la fonderie, 25 ans après » ; « New Galveston · Les filtres de la fonderie ». Aucun titre de scène ni d'œuvre, aucun personnage (contrôle dans la suite) ; 206 noms uniques. Les déclarations du catalogue (épinglées par le reçu Fiorina) et les sauvegardes ne changent pas : le nom est lu à l'affichage (cartes, liste du Commandement, plan, titre de mission, journal stratégique). Un échantillon d'environ quarante noms a été relu à l'œil le 2026-11-29 ; « Walling {site} » a été corrigé en « Walling the Nest at {site} ».

- **MC-1b — Échos.** Les 206 échos `pair-NNN-frontier` gardent « … — Écho 001 ». Les renommer de la même façon ?

### V-7b → secondes entrées où elles tiennent

| Niveau | Seconde entrée | Ce que le joueur voit et utilise | Rencontres |
| --- | --- | --- | --- |
| S4 « Le hub Asphodèle » | **Sas de service arrière** (nœud `ship-extraction`) | Collier d'arrimage sur le sas ; le sas extérieur et la cloison arrière s'ouvrent à E ; le nid est tout près, le quai à tenir à l'autre bout | Inchangées : les vagues des phases sont déjà placées derrière 900 px du marine, 4 s de grâce |
| 2.1 « Relais Gorge-Seize » | **Plate-forme d'envol** (nœud `colony-extraction`) | Le UD-4L d'Orlov se pose sur la plate-forme où il reprendra les mineurs ; on entre par le volet est (ouvert avant les alertes) | Inchangées (meutes appelées au relais, derrière la zone sûre) |

Un checkpoint par phase inchangé ; accès logique (verrous inchangés), passage physique (marche réelle jusqu'au premier objectif), arrivée (point et checkpoint d'insertion au site), aller-retour (retour au site, extraction atteignable) et reprise (checkpoint de phase restauré avec le site) vérifiés. Gardent un site, raison mise à jour ou maintenue : C2, C4, S1, S2, S3, 2.2, 2.4, 2.5, 3.1, 3.2 et QZ-17.

- **QZ-17 (point d'entrée seul).** Aucun fichier de QZ-17 n'est modifié par ce lot (la bande électrique, la console du verdict et l'échelle sont traitées en parallèle). Seule la raison du site unique change : CIN-10 et le tableau du tube d'amarrage (« Quatre accès. Aucun ne répond. ») partent du quai ; une arrivée par le sas arrière contredirait le tableau et laisserait la cale derrière l'escouade. **V-7d — Question :** faut-il une entrée arrière pour QZ-17 (alors réécrire le tableau à cinq accès et revoir les rencontres de la cale) ?
- **V-7e — Suivants possibles.** 3.1 par le plateau (une membrane de moins, atterrissage bruyant) et S2 par le sas arrière (demande de réordonner les disjoncteurs) restent possibles ; dire si on les fait.
## Décisions du propriétaire du 2026-11-29 : défauts restants du parcours du 28 novembre (R1-R6, R8, touche 2)

Parcours et reproduction : `docs/development/PLAYTHROUGH_V188_20261128.md`. Tests : `scripts/verify-bugfix-owner-20261129-v188.mjs` (raccordé à `test:priorities:v188`). Valeurs **[PROPOSÉ]**.

### R1. Personnages du récit et mort au combat — appliqué

- Les membres nommés d'Echo-9 (les 16 du roster `CREW` : Vega, Velez, Kwan, Okafor, BISHOP-9, Rook, Doyle, Orlov, Harlow, DAVID-8R, Park, Mbaye, Reyes, ECHO-A, Sørensen, Mercer) ne meurent plus au combat, quelle que soit l'option de mort définitive : à 0 PV ils tombent « grièvement blessés » dans la convalescence existante (`convalescenceUntilDay`, 3 jours, appliquée). Les recrues générées restent mortelles avec l'option active. Les trois chemins de mort au combat passent par la même règle (`spareCrewMemberV188`, `src/run-options-v188.js`).
- La mort d'un personnage du récit ne peut venir que d'un choix scénarisé : `recordScriptedCrewDeathV188` (mémorial `reason: 'scripted-choice'`, avec l'identifiant du choix). **Aucun choix de ce type n'est écrit à ce jour.**
- Sauvegardes existantes (choix appliqué, champ additif `storyCrewRestoredV188`) : un personnage du récit `deceased` **dont le mémorial dit qu'il est tombé au combat** (toute raison autre que `scripted-choice`) revient blessé grave, en convalescence à partir du jour du chargement, et quitte le mémorial ; un message unique l'explique (Commandement et Echo-9, bouton « COMPRIS ») et une ligne est ajoutée au journal de commandement. Une mort scénarisée est conservée ; un membre `deceased` **sans entrée au mémorial** (cause inconnue) est conservé aussi, pour ne rien ressusciter en silence.
- Le bouton « CONTINUER / DÉPLOYER » et le panneau Echo-9 disent la situation réelle : prêts, en convalescence (avec leur jour), blessés à soigner, au mémorial, et les membres disponibles à Echo-9 à affecter ; la carte d'un membre affiche « Convalescence · jour N ». Le refus « Escouade minimale » explique d'affecter d'abord un autre membre.
- **Question R1-a :** le panneau Echo-9 compte « disponibles » tous les membres actifs (escouade et réserve), comme avant. Le garder, ou ne compter que la réserve ?

### R2. Arc électrique de QZ-17 — appliqué

Bande `ship-hazard-seed` (électrique sur QZ-17) ramenée à 96 px (≈ 1,9 m) et décalée vers l'ouest : 103 px de sol sûr restent devant le cadre du sas extérieur, d'où sa poignée est atteinte (avant, seulement depuis la bande). Un saut en course la franchit si l'appel est pris dans une fenêtre d'environ 34 px (≈ 0,14 s) avant le bord ; à pied, elle choque et arrête le marine. Un disjoncteur mural, 300 px avant la bande, coupe le courant **5 s** : voyant vert, levier baissé, décompte sur le panneau et sur l'invite, son de levier et sous-titre, bip et sous-titre 1,2 s avant le retour du courant. La coupure n'est pas sauvegardée (une reprise retrouve la bande sous tension). Accès, passage et reprise inchangés ailleurs.

### R3. Fin de QZ-17 — appliqué

- Une console de transit, du côté verrouillé de la cloison arrière, rend le verdict sur place : E ouvre les archives de mission (même lecteur et même registre que l'écran Archives : le verdict donné en mission y apparaît). Avant les quatre preuves, elle les compte ; après le verdict, elle le montre.
- Le HUD n'affiche plus « EXTRACTION DISPONIBLE » tant que le verdict manque (« VERDICT QZ-17 À RENDRE · CONSOLE DE TRANSIT »). La cloison et le conduit renvoient à la console.
- L'échelle de service `ship-e13` descend désormais du côté verrouillé (x 3690, au lieu de 3831 dans le sas) ; son palier haut s'arrête à la cloison, qui monte jusqu'au pont supérieur (mur dessiné « CLOISON ÉTANCHE », bloque corps, tirs et créatures). Sur QZ-17 seulement ; les autres missions du gabarit gardent l'échelle.
- **Point de contact (fusion) :** `src/qz17-end-access-v188.js` (nouveau), une ligne de composition dans `src/qz17-level-dressing-v188.js`. Bande, disjoncteur, console, échelle et mur seulement ; l'entrée de QZ-17 n'est pas touchée.

### R4, R5, R6, R8, touche 2 — appliqués

- **R4 :** le panneau d'insertion ne reconstruit plus ses boutons à chaque pas de progression (mise à jour sur place de la barre et du plan) ; un changement de phase, de pause, d'incident ou de choix le reconstruit toujours.
- **R5 :** une crise ordinaire apparaît sur le pont et dans la salle enregistrés ; ses menaces attendent sur ce pont. La crise de l'Interlude (œufs, pont 2, quarantaine) garde sa règle et sa traque. Le relevé du hub nomme le pont (« PONT HABITAT ») au lieu d'un numéro.
- **R6 :** un saut confirmé (ou un réveil en route) passe en tête du panneau d'objectif du hub, suivi de l'objectif du récit.
- **R8 :** pendant un trajet (caisson ou compte à rebours), la hausse d'infestation des mondes est divisée par deux (`TRAVEL_INFESTATION_RATE_V188 = 0,5`) ; une baisse n'est pas ralentie ; le bilan d'arrivée est inchangé.
- **« Touche 2 · Medkit 6/6 »** : défaut réel. Le dock d'équipement numérote ses objets (« 2. Medkit · 6/6 ») mais aucune touche chiffrée n'existait ; le médikit ne répond qu'à H. Les touches 1 à 9 utilisent maintenant l'objet du même numéro (même chemin qu'un clic ; un objet indisponible dit pourquoi). Les missions qui lisent les chiffres (ordres de la ruche, menu du parcours M577) les gardent.
- **Question R7 (inchangée) :** orbite de départ d'une nouvelle partie (Acheron) alors que le prologue et l'Acte I se passent à Cocyte.
## Décisions du propriétaire du 2026-11-29 : lot D (LD-1 à LD-5), Smartgun de Sanaa (Q-M7) et pistolet à une main (Q-M8) — appliquées

Détail : bible §56.24 ; armes : `docs/development/STAND_DE_TIR_REGLAGES_V188.md` (section « Prix des finitions (LD-5) ») ; mouvement : `docs/development/PLAYER_MOTION_V188.md` § 13. Toutes les valeurs chiffrées sont **[PROPOSÉ]**. Aucune fidélité « 1:1 » ; aucune image produite (emplacements nommés et primitives Canvas).

| Décision | Appliqué | Code |
| --- | --- | --- |
| **LD-1 → B.** « Rampant » (Crawler) devient une caste propre du catalogue ; les lignées Lurker retrouvent leur comportement d'avant le lot D | Entrée ajoutée **à la fin** du catalogue des ennemis (`enemy-572-crawler`, 572 entrées ; aucun identifiant déplacé) ; identité du registre `Crawler` → profil `ambusher` (une ligne ajoutée) ; règle `crawler` de la couche des castes (plafond, chute sur le marine, frappe à l'atterrissage, conduits) ; corps de **60 × 59 px**, moitié de la hauteur du guerrier (118 px) ; art provisoire en primitives Canvas derrière l'emplacement `enemy.crawler.body.v188` ; fiche du bestiaire FR/EN ; références citées (documenté / adapté / à définir). Admission : missions génériques (`pair-*`, `signature-*`) qui comptent des xénomorphes, **une** créature ajoutée aux apparitions écrites de conduit, de grotte et de ruche ; dans la horde, une créature sur cinq (missions génériques et Acte I). Jamais dans la sélection pondérée des rencontres : toutes les listes d'ennemis existantes sont identiques. Les Lurkers redeviennent « embusqués » partout, rencontres écrites de l'Acte I comprises ; cible du stand de tir | `src/crawler-caste-v188.js`, `src/caste-behaviors-v188.js`, `src/content-core-v50.js`, `src/enemy-behavior-registry-v119.js`, `src/game-production-base.js`, `src/horde-director-v132.js`, `devtools/dev-range-v188.js` |
| **LD-2 → A** (Stalker = Reef / Caravan Stalker) | Inchangé | — |
| **LD-3 → A** (finitions du Smartgun au-dessus du M56 de base) | Inchangé | — |
| **LD-4 → B.** La horde a toujours lieu dans l'Acte I | L'état du directeur porte `alwaysV188` dans un chapitre d'histoire (QZ-17) : l'évènement est toujours tiré ; le tirage « une mission sur cinq sans horde » reste pour les missions génériques (un drapeau forgé y est refusé). Une sauvegarde de l'Acte I écrite avant la décision (sans le drapeau) reprend avec son ancien tirage | `src/horde-director-v132.js` |
| **LD-5 → B.** Prix d'une finition = prix du modèle de base + 10 % (Field), + 20 % (Veteran), + 30 % (Prototype) | Même règle d'armurerie appliquée au modèle de base (sa rareté comprise), puis la majoration ; remise de recherche inchangée. Par rapport à la règle du lot D (prix calculé sur la finition elle-même) : **106 hausses** (+14 630 crédits au total), aucune baisse ; Field 41 610 → 44 570, Veteran 42 660 → 48 640, Prototype 28 150 → 33 840 crédits pour l'ensemble de chaque finition. Les autres armes gardent leur prix | `WEAPON_FINISH_PRICE_BONUS_V188` (`src/content-core-v50.js`), `getProcurementQuote` (`src/save.js`) |
| **Q-M7 → B.** Sanaa Doyle tient un M56 Smartgun | Prise « à la hanche » du M56 (ses quatre finitions partagent l'image) dans le solveur des mains : poignée arrière basse à la hanche, main d'appui sur la poignée avant, harnais (sangle, plaque de hanche, bras articulé jusqu'à l'arme) en primitives Canvas derrière l'emplacement `weapon.m56-smartgun.harness.v188`. Utilisée par le rig de Sanaa **et** par le joueur quand il l'équipe | `src/held-grip-styles-v188.js`, `src/held-weapon-renderer-v125.js`, `src/squad-crew-likeness-v188.js` |
| **Q-M8 → B.** Prise à une main pour les pistolets | Le pistolet est tenu au bout du bras proche tendu, sur la ligne de visée ; la main libre reste au repos à la hanche. Joueur et coéquipiers (BISHOP-9, Idris Kwan, Maksim Orlov) | `src/held-grip-styles-v188.js` |

Garanties vérifiées : le tir part de la bouche dessinée (écart 0) ; erreur main-arme 0 ; mouvement réduit respecté (aucun recul ni mouvement secondaire) ; interrupteur des coéquipiers coupé : ancien rendu identique octet pour octet (testé avec Sanaa, BISHOP-9 et Kwan). Suites : `scripts/verify-crawler-caste-v188.mjs`, `scripts/verify-owner-decisions-20261129-v188.mjs`, `scripts/verify-combat-castes-v188.mjs`, `scripts/verify-squad-motion-rig-v188.mjs`, `scripts/verify-player-posture-v188.mjs` ; QA Chromium `scripts/qa-owner-decisions-20261129-v188.mjs` (lanceur de développement, touches réelles).

Questions ouvertes issues de ces décisions :

- **LD-6 [FIDÉLITÉ].** Aucune caste nommée « Crawler » n'a été trouvée dans les sources citées par le projet ; le comportement est adapté des conduits d'*Alien* (1979), du plafond d'*Aliens* (1986) et du Lurker d'*Aliens: Colonial Marines* (2013). **A.** Garder « Rampant » comme caste du projet. **(Recommandé)** **B.** Désigner une source précise (œuvre, page ou plan) pour la documenter.
- **LD-7 [PRODUCTION].** Admission du « Rampant » : une créature par apparition de conduit, de grotte ou de ruche des missions génériques, une sur cinq dans la horde. **A.** Garder. **(Recommandé)** **B.** L'admettre aussi dans les chapitres de la colonie et de la station (rencontres écrites à revoir).
- **Q-M9 [PRODUCTION].** Le viseur de tête du smartgunner (*Aliens*, 1986) n'est pas dessiné. **A.** L'ajouter à l'emplacement du harnais. **B.** Le laisser à l'art définitif.

## Décisions du propriétaire du 2026-11-29 (second tour) : MD-4, MD-5, MC-1b, V-7d, V-7e, R1-a, LD-6, LD-7, Q-M9 — appliquées

Valeurs **[PROPOSÉ]**, réglables sans nouvelle décision. Détail : bible §56.25. Suite : `scripts/verify-owner-decisions-20261129b-v188.mjs` (13 tests) ; Sanaa : `scripts/verify-squad-motion-rig-v188.mjs` (test Q-M9) ; QA Chromium : `scripts/qa-owner-decisions-20261129b-v188.mjs` (lanceur de développement, touches réelles ; entrées `main-aftermath-act4-drain`, `voyage-landing-qz17`, `voyage-landing-s2`, `voyage-landing-peau`, `main-echo9-reserve`, `main-smartgun-hub`, `main-smartgun-mission`).

| Question | Réponse | Appliqué |
| --- | --- | --- |
| MD-4 | B, en plus de la sortie à moitié faite | Arrivée en surface par le fossé (approche par le fossé) ou par l'échelle industrielle (approche par la clôture) quand la sortie repérée est prise ; zone sûre 900 px, 4 s de grâce, checkpoint « surface » à l'arrivée, reprise. **Interprétation :** Delta (le point de pose refusé) et Kappa (l'extraction) ne bougent pas ; c'est le point où l'escouade sort en surface qui change |
| MD-5 | Conseil **et** audience | Huitième pièce `written-order` (« Ordre écrit de l'équipe de récupération ») ; manche « Mandat de l'équipe de récupération, article 2 » ; seuil de Vega 50 gardé. Règle « ≥ 5 pièces » : nécessaire et suffisante, vérifiée sur les 256 combinaisons. Le signataire reste établi à 6 pièces (6 sur 8) |
| MC-1b | Renommer | 206 noms d'échos, couche d'affichage ; jamais un nom d'annexe ; ordre de repli : autre variante, autre biome, titres génériques |
| V-7d | Entrée arrière | Le quatrième accès (conduit de maintenance) répond en forçage manuel ; CIN-10 et le tableau disent « à distance » ; accès, passage, arrivée, aller-retour, reprise vérifiés |
| V-7e | Faire 3.1 et S2 | 3.1 par le plateau (une membrane de moins, atterrissage bruyant) ; S2 par le sas arrière (disjoncteurs réordonnés côté arrière, mêmes clés de sauvegarde) |
| R1-a | Ne compter que la réserve | « N affectés · M disponibles en réserve » |
| LD-6 | Chercher une source | Aucune trouvée (voir §56.25) : « Rampant » reste une caste du projet, marquée au bestiaire ; le Prowler de *Fireteam Elite* est cité comme comportement voisin, sans équivalence |
| LD-7 | B (colonie et station) | Apparitions ambiantes **ajoutées** dans C1-C4 et S1-S4 (rencontres écrites inchangées) |
| Q-M9 | A | Viseur de tête (primitives Canvas, emplacement `weapon.m56-smartgun.head-sight.v188`) |

`LANDING_SINGLE_SITE_REASONS_V188` : les raisons de QZ-17, 3.1 et S2 sont retirées (ils offrent deux sites). Gardent un site : C2, C4, S1, S3, 2.2, 2.4, 2.5, 3.2.

Questions ouvertes issues de ces décisions :

- **MD-4b [NIVEAUX].** Faut-il aussi déplacer Delta (le point de pose refusé) selon l'approche ? Aujourd'hui seul le point de sortie en surface change.
- **LD-7b [ÉQUILIBRAGE].** Deux Rampants ambiants par mission (60 s puis 90 s) : garder, ou relier au registre (Horreur moins, Action plus) ?
- ~~**V-7d-b [RÉCIT].** Arrivée par le quai arrière : jouer une variante de CIN-10 (Rook indique le conduit) ou garder la cinématique commune ?~~ **Répondu le 2026-12-05 : variante** (CIN-10-ARRIÈRE, section du 2026-12-05).
- **Q-M9-b [PRÉSENTATION].** Au hub, viseur relevé seulement si le M56 est l'arme équipée : l'afficher aussi pour Sanaa à bord quand elle sera dessinée sur le rig du hub ?

## Décisions du propriétaire du 2026-12-05 : cinématiques manquantes — appliquées

Demande : produire CIN-21, CIN-50, CIN-59, CIN-73, les cinématiques prévues pour les missions ajoutées et une variante de CIN-10 pour le quai arrière de QZ-17, dans le lecteur Canvas du projet. Détail : bible §56.26.

| Question | Réponse | Appliqué |
| --- | --- | --- |
| V-7d-b | Variante | CIN-10-ARRIÈRE (30 s) au départ de QZ-17 par le site `sas-arriere` : quai arrière, tableau « Quatre accès. Aucun ne répond à distance. » (dessin du niveau), conduit MANUEL, Rook à la radio |
| Cinématiques du §5.10 | Les produire | CIN-21 (départ du quai nord), CIN-59 (crête), CIN-73 (départ du moyeu), CIN-50 dégradée et jouée aussi à la grille de la route du dépôt, reprise CIN-50-COURT ; placeholders Canvas, répliques [PROPOSÉ] |

Questions ouvertes issues de ces décisions :

- **CIN-A [RÉCIT].** Les huit annexes ajoutées n'ont pas de cinématique dans la bible ; aucune n'a été inventée. **A.** Garder ainsi. **(Recommandé)** **B.** Écrire une courte ouverture pour les annexes d'horreur (`colony-a-pluie`, `station-a-sas`).
- **CIN-B [PRÉSENTATION].** CIN-50 vue à la grille de la route du dépôt : au départ de l'Acte IV, la reprise courte (8 s) est jouée. **A.** Garder la reprise. **(Recommandé)** **B.** Ne rien rejouer. **C.** Rejouer CIN-50 en entier.
- **CIN-C [PRÉSENTATION].** Les cinématiques de départ jouent après l'atterrissage en niveau (avant, CIN-10 sautait l'atterrissage). **A.** Garder. **(Recommandé)** **B.** Couper l'atterrissage quand une cinématique d'approche suit.
## Décisions du propriétaire du 2026-12-05 : MD-4b, LD-7b, Q-M9-b — appliquées
Valeurs **[PROPOSÉ]**, réglables sans nouvelle décision. Détail : bible §56.26. Suite : bloc du 2026-12-05 à la fin de `scripts/verify-owner-decisions-20261129b-v188.mjs` (10 tests) ; QA Chromium : sections `md4b-ditch`, `md4b-ladder`, `qm9b-hub`, `qm9b-mission` de `scripts/qa-owner-decisions-20261129b-v188.mjs` (lanceur de développement, touches réelles ; entrées `main-aftermath-act4-drain`, `main-aftermath-act4`, `main-sanaa-hub` (nouvelle), `main-smartgun-mission`).
| MD-4b | Delta et Kappa suivent l'approche choisie au dépôt et couvrent celle que prend l'escouade | Sortie repérée prise : Kappa (balises 1 et 2, rampe) à 200 / 450 / 620 px de l'échelle de sortie (fossé ou échelle industrielle), sa zone de 610 px couvrant la tête d'échelle ; Delta au-delà (+1050 px, au plus x 4920). Répliques de Harlow FR/EN à l'arrivée et au refus de Delta ; checkpoints et reprise ; zone sûre 900 px et 4 s de grâce gardées ; autre sortie : disposition d'origine. **Interprétation :** « équipes » Delta et Kappa = le point Delta et le site d'extraction Kappa (aucune équipe PNJ de ce nom n'existe) |
| LD-7b | Selon le registre : Horreur 1, Mixte 2, Action 3 | « Mixte » lu comme le registre Tension (`tension`) ; Calme 0 ; toujours un seul vivant ; autres règles inchangées (directeur de tension, grâce, sections de profondeur, 900 px) |
| Q-M9-b | Relevé au hub comme celui du joueur, abaissé en mission | Sanaa porte le viseur relevé à bord (posé sur son atlas de marche, faute de rig du hub) ; abaissé en mission (rig inchangé) ; interrupteur des coéquipiers coupé : rien, au hub comme en mission |
- **LD-7c [ÉQUILIBRAGE].** Dans C1 (*Tenir le port*), toute la rue du port est une section de profondeur (x 320-4770) qui contient les quatre conduits : la règle LD-7 « jamais dans une section de profondeur » n'y laisse sortir aucun Rampant, alors que le registre Action en autorise 3. Ajouter une bouche de conduit hors de la rue, autoriser la sortie au fond de la section, ou laisser C1 sans Rampant ambiant ?
- **MD-4c [NIVEAUX].** Les vagues du maintien de Kappa arrivent toujours par l'ouest de la balise 1 (règle d'Acte IV). Les faire remonter par l'approche elle-même (le fossé ou l'échelle) ?
- **Q-M9-c [PRÉSENTATION].** Au hub, le viseur n'est posé que sur la planche de marche de Sanaa ; sur une autre planche, pendant un fondu de pose ou derrière une porte, il n'est pas dessiné. Relever les points de tête de ses autres planches, ou attendre Sanaa sur un rig du hub ?
## Questions du 2026-12-05 : relecture de cohérence « Saison des Reines », archives MIRE, annexes, voyage, bestiaire et armurerie
Source : `docs/development/REVUE_COHERENCE_REINES-MIRE-ANNEXES_20261205.md`. Les corrections sûres sont faites (voir ce document) ; restent les choix suivants.
| # | Sujet | Constat | Options proposées |
| --- | --- | --- | --- |
| RM-1 [RÉCIT, P1] | Crise de l'œuf saisi (§14.11) | Le caisson est « ouvert de l'intérieur », l'œuf « vide », puis un xénomorphe adulte est à bord : aucun hôte n'est nommé. Le cycle documenté passe par un facehugger, un hôte et un chestburster (*Alien*, 1979 ; *Alien³*, 1992, où l'œuf du Sulaco éclot en transit et trouve des hôtes). | A : BISHOP-9 nomme l'hôte dans la scène d'alerte (par exemple un animal de laboratoire ou de la Bioforge [PROPOSÉ]) ; B : la créature est encore un facehugger, traqué au pont de quarantaine (crise différente) ; C : garder, en assumant l'ellipse. |
| RM-2 [FIDÉLITÉ, P1] | Archive MIRE fidèle « Nostromo » (`special-nostromo-v131`) | Classée « reconstitution fidèle avec les personnages de l'œuvre », mais l'opérateur est un membre du casting actuel en costume Nostromo (dette `complete-nostromo-cast`), armé d'un fusil (180 coups) ; la phase « contention / chasse » exige d'abattre la créature. *Alien* (1979) : aucune arme à feu à bord, lance-flammes, aiguillon et détecteur ; la créature survit jusqu'à la navette Narcissus. | A : remplacer le fusil par le lance-flammes et l'aiguillon du lot B (197, 198) et faire de la chasse une mise en fuite (comme l'archive Fiorina) ; B : déclasser le chapitre en « annexe » tant que l'équipage n'est pas produit ; C : garder et l'écrire comme écart assumé. |
| RM-3 [UNIVERS, P1] | Annexe `pair-001-mire` et site « USCSS Nostromo — Depths » | Nom affiché « USCSS Nostromo · Personne ne répond à l'anneau extérieur, 82 ans après » : une annexe jouée en 2204 sur un vaisseau détruit en 2122, contraire au §22.5 (« aucun vaisseau à visiter »). | A : afficher le lieu « Route de Zeta » (§0.4) pour le monde `world-15-uscss-nostromo` dans les noms d'annexes et sur la carte ; B : déplacer l'annexe vers Acheron ; C : garder. |
| RM-4 [UNIVERS, P2] | Armes Yautja à l'armurerie | Combi-Stick, Smart Disc, Wrist Blades, Plasma Rifle s'achètent en crédits au Tantalus. | A : les réserver à la mission liée à *Yautja : la Longue Chasse* (§22.16) ou à des trophées ; B : garder. |
| RM-5 [PRÉSENTATION, P2] | Texte de production sur les écrans du joueur | Armurerie (« Plaque provisoire dessinée », « selon l'IMFDB », « fiche propre non relue »), fiches d'archive de la carte (« ADAPTATION DU PROJET », « À DÉFINIR », « pas une reproduction 1:1 »), pages d'accueil des DLC (« V114 · BRANCHE AUTONOME », « ADAPTATION NON OFFICIELLE », « AVP · 2004 · v0.11.0 », « Version 12.0.0 »), HUD « 3 alliés IA physiques », bestiaire « MÉDIA VISUEL NON DOCUMENTÉ ». AGENTS.md demande de garder ces informations dans la documentation. | A : une ligne de source courte dans l'univers (« Archive : *Aliens*, 1986 ») et le reste dans un mode développeur ; B : garder (décision de la spec 015 pour les fiches). |
| RM-6 [PRÉSENTATION, P2] | Variantes de mondes sur la carte | « Fiorina 161 — Basin », « Renaissance Station — Station », « Gateway Station — Prime », « Cocyte — Station · station » ; étiquettes superposées autour de Zeta II Reticuli. | Renommer l'affichage des sites frontaliers (§25) par un nom de lieu, identifiants inchangés ; décaler les étiquettes. |
| RM-7 [DLC, P2] | Entrées du menu titre | *Alien: Blackout* (`dlc/alien-blackout/`) est publié mais n'a aucune entrée ; « EXTENSIONS » ne contient qu'AVP, les autres DLC ont chacun un bouton. | ~~À regrouper par le lot DLC prévu.~~ **Répondu le 2026-12-06 :** tous les DLC dans le sous-menu « EXTENSIONS », *Alien: Blackout* compris (section « revue C »). |
## Revue de cohérence du 2026-12-05 : prologue à l'Acte II (segment PROLOGUE-ACTE2) — questions ouvertes
Rapport : `docs/development/REVUE_COHERENCE_PROLOGUE-ACTE2_20261205.md`. Corrigé sans décision (textes et défaut de dotation) : M41A équipé dans une nouvelle partie, réplique de Vega à l'exercice, une seule histoire de balise, légendes de production retirées des insertions, dossier personnel sans note technique, « RIVER OF PAIN » en anglais.
- **Q-R1 [UNIVERS · RENCONTRES].** Les chapitres d'histoire (QZ-17 observé) tirent leurs créatures au hasard dans tout le catalogue : néomorphe (*Alien: Covenant*), variantes de jouets Kenner (« Juvenile K-Series Yellow Xenomorph », « Hive Guard ATARAX Ripper »), chasseur « Crucible », trilobite. **A.** Liste blanche par chapitre (Acte I : parasite, porteur, drone, rôdeur ; Acte II : idem sans porteur), noms affichés en français du Marine (« drone », « porteur », « parasite »). **(Recommandé)** **B.** Garder le tirage, n'exclure que les créatures sans œuvre filmée. **C.** Garder tel quel.
- **Q-R2 [CHRONOLOGIE · ANNEXES].** Le suffixe des noms d'annexes (MC-1) mesure l'écart à l'œuvre source, pas au lieu : « Cocyte · …, 111 ans après », « Sevastopol · …, 177 ans avant », « LV-895 · …, 100 ans après ». **A.** Retirer le suffixe quand le monde hôte n'est pas celui de l'œuvre, et pour toute préquelle afficher « avant l'incident » sans chiffre. **(Recommandé)** **B.** Calculer l'écart depuis l'événement du monde hôte (§21.3). **C.** Garder.
- **Q-R3 [RÉCIT · ACTE I].** QZ-17 ouvre sur un combat dans les premières secondes (positions écrites, décision du 2026-11-15) et quatre adultes au secteur 1, alors que §1.3 règle 8 et §5.1 promettent des signes avant le contact. **A.** Reculer la patrouille du quai derrière la zone sûre de 900 px comme les autres missions. **B.** Garder les positions, mais remplacer la patrouille d'entrée par des signes (résine, acide, bip). **C.** Garder.
- **Q-R4 [SAUVEGARDES].** Les profils créés avant cette revue gardent le M4A3 comme arme équipée. **A.** Migration additive : si la dotation est exactement `[M41A, M4A3]` et que le joueur n'a jamais changé d'arme, inverser l'ordre. **B.** Laisser le joueur la changer à l'armurerie, avec une ligne de Velez au premier départ. **(Recommandé)** **C.** Ne rien faire.
- ~~**Q-R5 [PRÉSENTATION].** Écran titre : à 1280 × 720 le bouton « SYSTÈME » sort de l'écran et la ligne « EN ORBITE » chevauche le menu ; au téléphone, les trois lignes du pied se superposent. **A.** Compacter le menu et masquer le pied quand le menu est ouvert. **B.** Deux colonnes de boutons sur grand écran.~~ **Répondu le 2026-12-06 : A** (section « revue C »).
- **Q-R6 [UNIVERS · CATALOGUE].** Le parc de véhicules vend la « Narcissus - Nostromo Lifeboat » en 2204, et la carte annonce « 64 MONDES // COLONIES SIMULÉES ». **A.** Retirer la Narcissus de l'achat (relique d'archive seulement) et renommer le bandeau « 64 MONDES // RÉSEAU COLONIAL ». **B.** Garder.
## Revue INTERLUDE-FIN (2026-12-05) — questions ouvertes
Constats détaillés : `docs/development/REVUE_COHERENCE_INTERLUDE-FIN_20261205.md`. Aucune de ces questions n'a reçu de valeur par défaut ; le comportement actuel est inchangé.
- **Q-IF-1 [RÉCIT · UNIVERS].** La crise de l'Interlude fait naître 4 xénomorphes adultes d'un seul conteneur ou blessé ; le joueur les abat tous, puis le choix dit « La créature est maîtrisée… LA CAPTURER ». La bible parle d'une « créature unique ». A : une seule créature (blessée ou acculée, puis tenue dans la cellule de quarantaine) ; B : garder 4 menaces et réécrire le texte du choix (par exemple, capturer celle qui reste vivante) ; C : autre.
- **Q-IF-2 [COMBAT].** Au hub, l'invite dit « F / ENTRÉE — TIRER », mais garder F ne tire qu'une balle (le marine meurt en 8 à 10 s) ; taper F règle la traque sans dégâts, et la soudure et le routage deviennent facultatifs. Faut-il un tir maintenu au hub, et quelle difficulté pour la traque ? (Aucun rééquilibrage fait.)
- **Q-IF-3 [NIVEAUX].** Acte IV : les berceaux QZ17, les cocons humains aux badges de Port-Méridien et de QZ-18 et l'enregistreur signé Asphodèle (§5.5) ne sont pas dans le niveau ; la pièce « Berceaux et cocons du dépôt » est accordée à la fin de mission. Les placer dans la galerie basse avec une interaction qui donne la pièce ?
- **Q-IF-4 [NIVEAUX].** « La route du dépôt » se joue dans un gabarit intérieur de colonie. Créer l'extérieur sous la pluie prévu, ou garder l'intérieur ?
- **Q-IF-5 [PRÉSENTATION].** Le conseil de guerre nomme la fin qui découlera du choix (« → « Les vivants, sans preuve » »). Garder, ou ne montrer que la conséquence ?
- **Q-IF-6 [UNIVERS].** L'ordinateur du Tantalus s'appelle MU/TH/UR, nom de celui du *Nostromo* (*Alien*, 1979). Garder ce choix (bible §1) ou donner un autre nom à l'ordinateur du Tantalus ?
- **Q-IF-7 [RÉCIT].** Épilogue `origin-18` : « Tout le convoi est arrivé. C'est rare. » est dit même quand la Reine a arraché la remorque des colons. Conditionner la ligne à l'issue du convoi, ou écrire une variante ?
## Décisions du propriétaire du 2026-12-05 sur les trois revues de cohérence (lot A) — appliquées

Sources : `REVUE_COHERENCE_PROLOGUE-ACTE2_20261205.md`, `REVUE_COHERENCE_INTERLUDE-FIN_20261205.md`, `REVUE_COHERENCE_REINES-MIRE-ANNEXES_20261205.md`. Les valeurs inventées sont **[PROPOSÉ]** et réglables sans nouvelle décision. Suite de régression : `scripts/verify-review-decisions-a-20261205-v188.mjs`. Détail : bible `docs/narrative/CAMPAGNE_PRINCIPALE.md` §56.27.

| Question | Réponse | Appliqué |
| --- | --- | --- |
| RM-1 | Montrer tout le cycle — répondu le 2026-12-05 | La crise de l'œuf saisi s'ouvre sur quatre pages : le parasite s'est échappé par la grille d'aération ; l'hôte nommé, Dace Kowalczyk, technicien de quart **[PROPOSÉ]**, est retrouvé dans la salle des pompes ; l'éclosion à l'infirmerie ; la créature adulte au pont 2. Le bilan cite son nom. Sources : *Alien* (1979), *Alien³* (1992). Trois emplacements Canvas ajoutés (`queens-egg-facehugger`, `queens-egg-host`, `queens-egg-burst`). |
| RM-2 | Archive fidèle à *Alien* (1979) — répondu le 2026-12-05 | `special-nostromo-v131` : le joueur est un membre d'équipage du *Nostromo* sans arme à feu (lance-flammes de l'équipage, catalogue `weapon-197`, réserve de carburant 60 **[PROPOSÉ]** ; détecteur de mouvement ; conduits d'aération dessinés). Le feu fait reculer la créature, jamais en dessous de 70 PV **[PROPOSÉ]** ; elle s'enfuit vivante par le second conduit. La victoire reste la fuite à bord du *Narcissus* ; la créature survit. Opérateur du casting actuel et fusil à 180 coups retirés. Identifiant de mission et récompense unique inchangés ; un point de reprise pris après la fuite (aucun acteur) reste admis. |
| RM-3 | Vaisseau frère ou site de récupération, [PROPOSÉ] — répondu le 2026-12-05 | Les annexes et échos hébergés sur `world-15-uscss-nostromo` ou `world-47-uscss-nostromo-depths` se jouent à bord de l'**USCSS Halyard**, vaisseau de classe Nostromo **[PROPOSÉ]** ; la fiche le précise. Appliqué à toutes ces missions, pas seulement à `pair-001-mire`. Identifiants inchangés. |
| Q-R1 | Liste approuvée par chapitre — répondu le 2026-12-05 | Acte I (QZ-17) : drone, parasite, rôdeur, porteur (`enemy-004-drone-big-chap`, `enemy-002-facehugger`, `enemy-015-prowler`, `enemy-012-carrier`) ; Acte II (QZ-18) : la même liste sans le porteur. Noms du HUD et du fil des éliminations dans les mots du marine (Drone, Parasite, Rôdeur, Porteur ; EN : Drone, Facehugger, Prowler, Carrier). Annexes, DLC et Xeno Trials inchangés. Le Rampant (règle d'admission propre) n'est pas concerné. |
| Q-R2 | Retirer le suffixe hors du monde de l'œuvre — répondu le 2026-12-05 | Le suffixe d'époque n'apparaît que si l'annexe se joue sur le monde de l'œuvre ; une préquelle affiche « avant l'incident » sans chiffre. 65 noms d'annexes sur 412 gardent un suffixe. |
| Q-R3 | Garder les positions, signes avant le contact — répondu le 2026-12-05 | La patrouille d'entrée éveillée (`ship-dock-patrol`) laisse ses places à des signes : résine, acide, bip du détecteur (écho bref) avant la légende. Les dormeurs écrits gardent leur place ; la clé de sécurité passe à la créature suivante. Une mission reprise garde ses acteurs. |
| Q-R4 | Pas de migration, rappel de Velez — répondu le 2026-12-05 | Au premier départ avec le M4A3 en main et le M41A dans la dotation, Velez rappelle de passer à l'armurerie (choix : armurerie ou partir ainsi). Joué une fois, enregistré comme temps fort (`beat-velez-m41a-reminder`, champ additif). |
| Q-IF-1 | Une seule créature, plus résistante — répondu le 2026-12-05 | La crise de l'Interlude ne fait naître qu'une créature (420 PV, dégâts 12 **[PROPOSÉ]**), traquée à travers le pont 2 ; la sauvegarde de la crise enregistre `count: 1`. Texte du choix : « La créature est acculée, à terre, encore vivante. » |
| Q-IF-2 | Tir maintenu au hub, traque plus dure — répondu le 2026-12-05 | F ou Entrée maintenus tirent en continu (cadence du hub, 0,18 s), comme en mission ; la commande tactile aussi. La créature n'encaisse qu'un dixième d'un tir tant qu'elle a une issue, fuit après une rafale (40 points), se régénère en fuyant (8 PV/s) et passe par un conduit au bout du pont ; acculée entre le marine et une cloison qui la retient (soudée, ou fermée sous l'énergie des cloisons), elle prend tous les dégâts. Chaque blessure laisse une flaque d'acide. Mesures (simulation Node, `verify-review-decisions-a`) : tir maintenu 10 s sans outil → marine vivant (100 PV), créature vivante ; frappes à 3 coups/s pendant 30 s → traque non réglée ; soudure ou cloisons alimentées → créature abattue en moins de 3 s. Parcours navigateur : voir §56.27 de la bible. |
| Q-IF-5 | Ne pas nommer la fin — répondu le 2026-12-05 | Le conseil décrit chaque ligne et ses conséquences, sans le titre de la fin ; le titre n'apparaît qu'après le choix. |
| Q-IF-6 | Renommer l'ordinateur du Tantalus — répondu le 2026-12-05 | **ARGOS** **[PROPOSÉ]** (le gardien aux cent yeux, mythologie grecque, comme Tantale) remplace MU/TH/UR partout où il s'agit du Tantalus (hub, voyage, carte, briefings, chapitres Convoi et Lethe, survie V70), en FR et en EN. MU/TH/UR reste dans les contextes Nostromo et dans les DLC et modules qui le citent pour leur propre vaisseau (*Covenant*, *Alien: Earth*). Non renommé, à trancher : la campagne ARBITER de Xeno Trials (`xeno-arbiter-campaign-v190.js`, catalogue relu à part). Les anciennes entrées du catalogue EN restent (Xeno Trials épingle sa base). |
| Q-IF-7 | Selon les véhicules arrivés — répondu le 2026-12-05 | La réplique d'`origin-18` suit le convoi : le M577 et ses remorques, moins celles lâchées en route et celle que prend le pont. Deux remorques : réplique d'origine ; une : « Le blindé est arrivé avec une remorque sur deux… » ; aucune : « Le blindé est arrivé seul… » **[PROPOSÉ]**. Avec la règle actuelle (le pont prend toujours une remorque), la réplique d'origine n'est plus atteignable. |
| R-10 | Détruite en 2179 — répondu le 2026-12-05 | La fiche d'Acheron / LV-426 affiche « POPULATION : AUCUNE · DÉTRUITE EN 2179 » et une note de site abandonné ; l'état simulé de la sauvegarde n'est pas migré. |
| IF-03 | Placer le marine en sécurité — répondu le 2026-12-05 | L'entrée `main-interlude-alert` du lanceur pose le marine à l'atelier, au tableau d'énergie (x 2860), deux cloisons loin de la créature. |
| IF-04 | Texte de bord — répondu le 2026-12-05 | Toast : « Pont sécurisé. Les équipes de quart reprennent leurs postes. » (EN : « Deck secured. The watch crews return to their stations. »). |

Questions ouvertes issues de ces décisions :

- **Q-R1-b [UNIVERS · RENCONTRES].** Les listes des Actes III à V et des chapitres de colonie et de station ne sont pas données : ces chapitres tirent toujours au hasard dans le catalogue. Donner une liste par chapitre ?
- **RM-3-b [UNIVERS].** Le nom **USCSS Halyard** est proposé pour le vaisseau frère ; l'autre option était un site de récupération d'épave. Valider le nom ou choisir l'épave ?
- **Q-IF-6-b [UNIVERS].** La campagne ARBITER de Xeno Trials garde MU/TH/UR (catalogue relu à part). La renommer aussi ?
- **CB-1-b [COMBAT · ACTE I].** Avec la liste approuvée de l'Acte I (Q-R1), la seule créature écrite éveillée au niveau de l'entrée arrière ouverte (pont d'habitation) est un parasite, qui ne prend jamais d'entrée arrière : plus aucune créature n'arrive par l'arrière au départ de QZ-17 (décision CB-1 du 2026-11-28). Le directeur de hordes reste actif. Confier l'entrée arrière à un rôdeur ou à un drone, ou accepter ?
- **Q-IF-2-b [ÉQUILIBRAGE].** Le routage « cloisons » rend presque toute cloison fermée bloquante : une fois l'énergie routée, la créature est acculée dès qu'une cloison fermée est derrière elle. Garder, ou réserver l'acculement aux cloisons soudées ?

## Décisions du propriétaire du 2026-12-05 (revue B : niveaux, cinématiques, écrans du joueur) — appliquées
Suite de régression : `scripts/verify-review-decisions-b-20261205-v188.mjs` (13 tests, `npm run test:review-decisions-b:v188`). Valeurs **[PROPOSÉ]** réglables sans nouvelle décision. Détail : bible §56.28. Aucune image générée : tout ce qui est dessiné l'est en primitives Canvas derrière des emplacements nommés, **pas de l'art terminé**.
| Question | Réponse | Application |
| --- | --- | --- |
| CIN-A | Une ouverture de 10 à 15 s pour les huit annexes, après l'atterrissage | `cin-a-ecole`, `cin-a-pluie`, `cin-a-registre`, `cin-a-ferme`, `cin-a-kessler`, `cin-a-ivarsson`, `cin-a-anneau`, `cin-a-sas` (12 s : un plan de lieu de 7 s, puis la réplique d'ouverture de la mission à la radio, 5 s) ; une fois par sauvegarde, jamais sur une reprise |
| CIN-C | Les cinématiques attendent l'atterrissage du dropship | Comportement gardé (report jusqu'à `insertion-handover-complete-v188`) et testé ; parcours Chromium de `cin-a-sas` |
| CIN-B | Retirer `cin-50-court` ; l'Acte IV rejoue CIN-50 entière | **Interprétation retenue (option C)** : quand CIN-50 a déjà été vue à la grille de *La route du dépôt*, le départ de l'Acte IV la rejoue **une fois** en entier (35 s, passable) et enregistre le repère additif `cin-50-acte4` ; jamais vue, elle se joue comme avant. Une sauvegarde qui a déjà vu l'ancienne reprise (`cin-50-court`) ne la rejoue pas |
| LD-7c (C1) | Un conduit visible hors de la section de profondeur | Conduit `colony-c1-ambient-vent` à l'ouest de la rue (x 204, sol de la rue) ; le Rampant ambiant en sort et y retourne : 8 s après avoir perdu l'escouade, ou 45 s sans l'avoir approchée **[PROPOSÉ]** ; seulement pour ce conduit ajouté, les autres chapitres sont inchangés |
| MD-4c (Kappa) | Les vagues du maintien remontent par l'approche repérée | Pied de l'échelle de l'approche (fossé ou échelle industrielle `colony-e19`), alertées, elles grimpent ; même nombre, même plafond de six, même horloge ; l'autre sortie garde les vagues d'origine |
| Q-IF-3 (dépôt) | Berceaux QZ17, cocons humains badgés, enregistreur Asphodèle examinables ; la pièce vient de l'examen | Trois objets dans la galerie du tunnel (x 1650, 1790, 2420) ; E : texte FR/EN ; la pièce « Berceaux et cocons du dépôt » est tenue quand les trois sont examinés (enregistrement additif `storyCampaignV188.depotRevealV188`) ; une sauvegarde qui avait fini l'Acte IV avant ce lot garde la pièce |
| Q-IF-4 (route du dépôt) | Extérieur sous la pluie, en Canvas, emplacements nommés | Ciel de nuit, silhouette du dépôt, clôture, sol boueux et pluie (`route-depot-ext-sky`, `-depot`, `-fence`, `-ground`, `-rain`) ; tuyaux et câbles d'intérieur retirés ; la géométrie du niveau (passerelles, échelles) est inchangée |
| RM-5 | Retirer les notes de production des écrans du joueur | Armurerie : légende « SCHÉMA DE L'ARMURERIE », ligne de modèle sans citation d'œuvre ; la section « RÉFÉRENCES » garde pour le joueur la seule ligne « Œuvre : … » (option A) ; notes documentaires, statut de plaque, provenance, politique et liens externes réservés au mode développeur ; fiches de repères de la carte : fiche de navigation dans la voix de l'univers (la fiche sourcée reste en documentation et en tests) ; ligne d'escouade « N marines en appui » ; plus de cadre d'image vide sur les fiches d'archive |
| RM-4 | Armes Yautja hors de l'armurerie principale ; armes possédées gardées | Non possédées : ni listées ni achetables (« ARCHIVE YAUTJA · HORS DOTATION ») ; possédées : listées et équipables |
| Restes d'anglais | Filtres du bestiaire, « — Altered », Motion Tracker / Medkit, « survivant(s) » | Filtres en français (valeurs inchangées), « — altéré », « Détecteur de mouvement » / « Kit médical » sur le plan d'opération et la barre d'équipement, singulier et pluriel réels ; l'anglais passe par le catalogue |
| RM-6 | Carte : nom de base, chevauchements autour de Zeta, compte à rebours | Une étiquette par lieu (« Fiorina 161 ») portée par la variante en orbite, sélectionnée, ouverte, sinon la première ; nom complet sur le bouton ; la légende d'un repère posé sur un monde n'apparaît qu'au survol ou au focus ; un compte à rebours enregistré par une horloge en avance est borné à 8 s puis relancé (plus de « T−5587790279 s ») |
| IF-12 | Pas de numéro de version dans « Profil 1 · … » | « Profil 1 · N opérations · LOCAL » ; la version reste dans `build-info.json` et les outils de développement |
| IF-14 | Manivelle de S1 atteignable, son invite prioritaire | Bande dégagée de 260 px à l'ouest de la manivelle (abri et fusil M41A déplacés à l'ouest) ; l'invite de la manivelle l'emporte sur un objet à ramasser |

**Questions ouvertes**
- ~~**CIN-A-1 [PRÉSENTATION].** Grue n'a pas de portrait : sa réplique radio dans `cin-a-anneau` (*La nuit de l'anneau*) affiche ses initiales. Produire un portrait, ou garder les initiales ?~~ **Répondu le 2026-12-06 : portrait de substitution dessiné** (section « revue C »).
- ~~**RM-5-b [DLC].** Les lignes de version des pages DLC n'ont pas été touchées : ces pages sont épinglées par empreinte et relèvent du lot DLC prévu ; à traiter avec lui, en séparant mentions légales et notes de production.~~ **Répondu le 2026-12-06 : réécrites dans la voix de l'univers là où l'épinglage le permet ; mention réelle en crédits** (section « revue C »).
- ~~**RM-5-c [PRÉSENTATION].** Le cartouche de mission affiche toujours « ESCOUADE IA » au-dessus des coéquipiers ; le garder (terme de jeu) ou le remplacer (« ESCOUADE ») ?~~ **Répondu le 2026-12-06 : « ESCOUADE » (EN « SQUAD »)** (section « revue C »).
- **RM-6-b [PRÉSENTATION].** Autour de Zeta II Reticuli, l'étiquette d'« Acheron / LV-426 » passe encore sur le point d'une variante voisine au zoom par défaut. Écarter les variantes d'un même lieu, ou les masquer à ce zoom ?
- ~~**Q-IF-4-b [NIVEAUX].** L'extérieur est un décor : le niveau garde les passerelles et échelles du gabarit de colonie. Faut-il un tracé propre au plein air (sol continu, clôture franchissable) ?~~ **Répondu le 2026-12-06 : tracé propre au plein air** (section « revue C »).

## Décisions du propriétaire du 2026-12-06 (revue C : écran titre, extensions, pages DLC, route du dépôt, Grue) — appliquées
Suite de régression : `scripts/verify-review-decisions-c-20261206-v188.mjs` (`npm run test:review-decisions-c:v188`). Valeurs **[PROPOSÉ]** réglables sans nouvelle décision. Détail : bible §56.29. Aucune image générée : ce qui est dessiné l'est en primitives Canvas derrière des emplacements nommés, **pas de l'art terminé**.
| Question | Réponse | Application |
| --- | --- | --- |
| Menu DLC | Regrouper toutes les entrées DLC dans « EXTENSIONS » ; une seule entrée sur l'écran titre | Menu principal : CONTINUER/CRÉER, NOUVELLE PARTIE, EXTENSIONS, FRONTIER FORGE, SYSTÈME. EXTENSIONS ouvre en place `#title-dlc-menu` (AVP, Isolation, Fleuve de la douleur, Aliens 1986, Alien: Earth, Covenant, Hors des ombres, La Mer des Chagrins, *Alien: Blackout*, RETOUR) ; chaque entrée garde son rappel, son identifiant et sa sauvegarde ; clavier (flèches, Tab, Début/Fin, Entrée, Échap), manette (A, B, croix) et RETOUR ramènent au menu principal, focus sur EXTENSIONS. Une ligne de lieu par entrée, FR/EN, sans version |
| RM-7 | Ajouter *Alien: Blackout* | Entrée `#title-blackout` → `dlc/alien-blackout/expedition.html` (cadre de la page jouable, « Retour au Tantalus », mention d'œuvre de fan en pied de page) ; au retour, une liaison en cours est sauvegardée par l'expédition elle-même (sa clé), le profil Tantalus n'est pas touché. Build : 2 fichiers admis par chemin exact et empreinte (`expedition.html`, `index.html`), le reste de `dlc/alien-blackout/` reste source |
| Q-R5 | A : menu compact, pied masqué quand un menu est ouvert | Pied (profil, orbite, auteur et version) masqué dans les états `menu` et `dlc` ; espacements réduits ; dans le sous-menu, logo réduit et filet masqué ; vérifié à 1280 × 720 et 390 × 844, FR et EN |
| RM-5-c | « ESCOUADE » | Cartouche des coéquipiers : « ESCOUADE » (EN « SQUAD », entrée existante du catalogue) |
| RM-5-b | Lignes de version et de production dans la voix de l'univers ; mention légale réelle en crédits | `dlc/index.html` : « Rapport d'inspection · LV–178 · signal reçu », « DOSSIERS DE L'EXPÉDITION », « PREMIER RELEVÉ », « copie de terrain » ; page FR/EN selon la langue du Tantalus ; « Adaptation non officielle… Version de travail » remplacé par une ligne « Crédits · œuvre de fan d'après le roman de James A. Moore, sans lien avec les ayants droit » en bas de page. Fiches de la galerie DLC (`src/dlc-menu.js`) sans numéro de version. Écrans internes des expéditions : voir questions ouvertes |
| Q-IF-4-b | Géométrie extérieure propre | *La route du dépôt* : une chaussée continue (x 55 → 5045, hauteur d'arrivée), 5 épaves-abris franchissables, pylônes, flaques, clôture coupée, grille chaude, bouches du caniveau, borne, mur et portail fermé du dépôt après la grille ; étages intérieurs retirés pour cette mission seulement ; objets hors chaussée ramenés dessus à l'écart des étapes ; identifiant, phases, étapes, résultat et sauvegardes inchangés ; une reprise au-delà du portail est ramenée sur la chaussée |
| CIN-A-1 | Portrait de Grue | Buste dessiné de substitution `placeholder-grue` (harnais de récupération, bonnet) pour « GRUE · RADIO » dans `cin-a-anneau` |

QA Chromium (build servi en statique, profil neuf par parcours, 1280 × 720 et 390 × 844, FR et EN) : menu principal (5 entrées visibles, pied masqué, sans défilement horizontal), sous-menu (10 entrées visibles, focus sur AVP, Échap → focus sur EXTENSIONS), puis aller-retour par le clavier dans les 9 DLC (36 parcours) : retour au titre du Tantalus pour chacun ; *Hors des ombres* par sa pause. Corrigé pendant la QA : la ligne de zone de la route nommait les zones intérieures du gabarit (« CENTRE CIVIQUE · HABITAT ») ; pylônes trop sombres. Relevé sans correction : *Alien: Earth* et *Covenant* signalent par intermittence une ressource 404 au chargement (2 parcours sur 72) ; les expéditions internes restent en français en contexte EN.

**Questions ouvertes**
- ~~**RM-5-b-2 [DLC].** Les écrans internes des expéditions gardent leurs lignes de production : *La Mer des Chagrins* (« Adaptation non officielle… Version de travail 0.10.0 », « Édition visuelle 0.10.5 », galerie « fidélité 1:1 non certifiée »), *Aliens 1986* (« V114 · BRANCHE AUTONOME »), *Isolation* (« PROTOTYPE 0.8.0 », notice « Adaptation… non officielle »), *Fleuve de la douleur* (« VERSION JOUABLE 0.9 · PROJET DE FAN NON OFFICIEL · DÉCORS PROVISOIRES »), *Covenant* (« Campagne de fan non officielle · version 0.14.0 »), *Alien: Earth* (« Version 12.0.0 »), *AVP* (manifeste épinglé), *Blackout* (notices internes). Chaque fichier est épinglé par son manifeste **et** par des rapports et journaux de génération historiques (reçus) qu'il ne faut pas régénérer. Accepter une révision de ces reçus par DLC, ou laisser ces lignes tant que chaque DLC n'a pas sa propre passe ?~~ **Répondu le 2026-12-06 : texte de chaque DLC dans la voix de l'univers, mention réelle en crédits** (section « revue D »).
- ~~**RM-7-b [DLC].** *Alien: Blackout* est présenté en français seulement à l'intérieur de l'expédition (le cadre et le menu sont FR/EN). Traduire l'expédition, ou l'annoncer « en français » dans sa ligne du menu ?~~ **Répondu le 2026-12-06 : traduire, selon la langue enregistrée** (section « revue D »).
- ~~**RM-7-c [DLC].** *Hors des ombres* : son écran titre n'offre aucun retour direct au Tantalus ; il faut entrer dans le Marion, ouvrir la pause (II ou Échap) puis « Retour au Tantalus » (ou utiliser le retour du navigateur). L'expédition est épinglée par son manifeste : ajouter ce lien sur son titre avec une révision du manifeste ?~~ **Répondu le 2026-12-06 : « Retour au Tantalus » direct sur le titre** (section « revue D »).
- ~~**Q-IF-4-c [NIVEAUX].** La route est droite et plate : le fossé de drainage reste un passage maintenu (E) qui téléporte à sa sortie, sans tranchée jouable. Faut-il un fossé en contrebas parcourable, avec ses propres abris ?~~ **Répondu le 2026-12-06 : oui, fossé jouable** (section « revue D »).

## Portage du contenu Xeno Trials V250 (2026-12-06) — appliqué

Décision : porter combattants (189 → 202), modes, art de la bible de combat, textes du joueur et suites de jeu de la branche V250, sans adopter son architecture d'audit. Détail : `docs/development/AUDIT_CONTENU_V188.md`, section du 2026-12-06.

**Questions ouvertes**
- ~~**XT-250-a [DISTRIBUTION].** L'édition autonome (`xeno-trials.html`, build `dist-xeno-trials`, worker hors ligne, workflow CI) n'est pas portée. La publier à part, l'intégrer au build principal, ou y renoncer ?~~ **Répondu le 2026-12-06 : les deux — Xeno Trials reste dans le jeu principal et a son édition autonome** (section « revue D »).
- **XT-250-b [AUDIT].** Les tests d'audit historiques que V250 réécrivait (succession V156-V163, audits V186-V206, terminal AVP) n'ont pas été modifiés. Intégration du 2026-12-06 : maillon de queue `XENO_TRIALS_V250_PORT_SUCCESSORS_20261206` ; les suites V156-V159 (effectif de 189) passent par le successeur `scripts/verify-audit-continuation-roster-v250.mjs`. En revanche, le portage modifie une trentaine de suites de jeu Xeno Trials publiées sur `main` (V145-V204, par exemple `roster.slice(0, 189)`) : les garder ainsi, ou les remplacer par des successeurs additifs ?

## Décisions du propriétaire du 2026-12-06 (revue D : Xeno Trials autonome, voix et langue des DLC, fossé de la route du dépôt) — appliquées
Suite de régression : `scripts/verify-review-decisions-d-20261206-v188.mjs` (`npm run test:review-decisions-d:v188`). Valeurs **[PROPOSÉ]** réglables sans nouvelle décision. Aucune image générée : le fossé est dessiné en primitives Canvas derrière des emplacements nommés, **placeholder, pas de l'art terminé**. Les pages DLC publiées gardent leurs octets : tout passe par des modules additifs.
| Question | Réponse | Application |
| --- | --- | --- |
| XT-250-a | Dans le jeu principal **et** en édition autonome | Xeno Trials reste au terminal du jeu principal. Édition autonome : `xeno-trials.html` (sauvegarde propre `atf:xeno-trials:standalone:v1`, le profil Tantalus n'est ni lu ni écrit), `npm run build:trials` → `dist-xeno-trials/`, `npm run check:trials:built`, worker hors ligne ; workflow `.github/workflows/xeno-trials-standalone-v207.yml` : build et tests seulement (jeton en lecture, artefact de revue, aucun push ni déploiement). Servie en développement à `/xeno-trials` |
| RM-5-b-2 | Texte de chaque DLC dans la voix de l'univers ; mention réelle d'œuvre de fan gardée, déplacée en crédits | Couche de voix de l'hôte `src/dlc-voice-v188.js` (textes : `src/dlc-voice-texts-v188.js`) : lignes de version, « prototype », « non officiel », « 1:1 » réécrites (« SEVASTOPOL · UNE STATION, DES CHEMINS », « HADLEY’S HOPE · OPÉRATION DE SAUVETAGE », « ARCHIVES MIRE »…) ; une ligne « Crédits · œuvre de fan d’après …, sans lien avec les ayants droit » par DLC. Pages épinglées (AVP, Isolation, Covenant, Hors des ombres, La Mer des Chagrins, Blackout) ouvertes telles quelles dans le cadre `/dlc/expedition-voice/` ; Aliens 1986, Fleuve de la douleur et Alien: Earth chargent la couche eux-mêmes. Sauvegardes et identifiants inchangés |
| RM-7-b | Traduire *Alien: Blackout*, selon la langue enregistrée | Page anglaise `dlc/expedition-voice/alien-blackout-en.html` dérivée de la page revue par `scripts/build-alien-blackout-english-v188.mjs` et la table revue `scripts/alien-blackout-english-v188.json` (1 494 paires, 2 648 remplacements ; même code, même clé de sauvegarde ; `--check` reconstruit à l'octet). En anglais, le cadre de l'expédition ouvre cette page |
| Autres DLC en anglais | Suivre le réglage EN dans la mesure du raisonnable | Titres, menus, commandes de retour, crédits et libellés d'interface listés suivent la langue (22 à 68 entrées par DLC). **Restent en français** : dialogues, codex, journaux, objectifs et récit en jeu d'AVP, Isolation, Aliens 1986, Fleuve de la douleur, Covenant, Alien: Earth, Hors des ombres et La Mer des Chagrins (détail : `docs/development/AUDIT_CONTENU_V188.md`, revue D) |
| RM-7-c | « Retour au Tantalus » direct sur le titre de *Hors des ombres* | Bouton « Retour au Tantalus » / « Back to the Tantalus » ajouté aux actions du titre ; il déclenche l'action de sortie propre à la chronique (sauvegarde du carnet, puis le Tantalus) ; dans le cadre, le retour remplace toute la fenêtre |
| Q-IF-4-c | Fossé jouable | *La route du dépôt* : tranchée de drainage sous la chaussée (profondeur 170 **[PROPOSÉ]**, plus qu'un saut), entrée par la première bouche du caniveau et sortie par la seconde (échelles), deux abris dans la tranchée, passage sous la quatrième épave ; caché depuis la route (aucune patrouille tirée ni perception depuis le fossé) ; ressortir par la seconde bouche pendant la patrouille donne `approach = drain` ; demi-tour par la même bouche sans effet ; une reprise est ramenée sur la route. Emplacements `route-depot-ditch`, `-ditch-ladder`, `-ditch-shelter` |
| 404 intermittents (*Alien: Earth*, *Covenant*) | Trouver la cause | Cause : ces pages ne déclarent pas d'icône, et Chromium demande alors `/favicon.ico`, absent du site (requête du navigateur, non systématique). Corrigé : icône déclarée dans `modules/alien-earth/v12/index.html` ; *Covenant* (et les autres pages épinglées) s'ouvrent maintenant dans le cadre, qui déclare l'icône. Reste : une ouverture directe de `/dlc/covenant/` peut encore demander `/favicon.ico` |
| Lanceur DEV | Garder le réglage EN | Le lanceur démarre dans la langue enregistrée du jeu ; une langue choisie dans une session isolée revient au lanceur (cet onglet seulement) |

QA Chromium (serveur de développement ; pages publiées seulement au build — Isolation, Hors des ombres, La Mer des Chagrins — servies depuis leurs fichiers sources par un relais de QA ; 1280 × 720, profil neuf par parcours, FR et EN) : aller-retour depuis le sous-menu EXTENSIONS dans les 9 DLC (18 parcours) : aucune ligne de production visible, ligne de crédits présente, retour au titre du Tantalus pour chacun, langue conservée, aucune réponse 4xx ; *Hors des ombres* par son nouveau bouton de titre. Corrigé pendant la QA : libellé de retour du *Fleuve de la douleur* collé (« REVENIR ÀTANTALUS », déjà en FR) → « REVENIR AU TANTALUS » / « BACK TO THE TANTALUS ». Édition autonome : un duel lancé (campagne), points de vie des deux combattants entamés, sauvegarde écrite sous sa seule clé, profil du jeu principal inchangé. Fossé : parcours au clavier (descente, tranchée, sortie) jusqu'à la phase « grille » avec `approach = drain` ; les quatre étapes précédentes par placement déclaré.

**Questions ouvertes**
- ~~**Q-IF-4-d [NIVEAUX].** Le passage maintenu (E) du fossé, qui téléporte à la sortie, est gardé : des suites publiées l'épinglent. Le retirer au profit du seul fossé jouable (successeurs additifs de ces suites), ou garder les deux ?~~ **Répondu le 2026-12-06 : seul le fossé jouable reste** (section « revue E »).
- ~~**RM-5-b-3 [DLC].** Traduire aussi le contenu en jeu (dialogues, codex, journaux, objectifs) des huit autres DLC, par tables revues comme *Blackout*, DLC par DLC ? Ordre de priorité ?~~ **Répondu le 2026-12-06 : oui, dans l'ordre Aliens 1986, AVP, Isolation, puis les autres** (section « revue E » ; deux DLC faits, six restants).
- ~~**RM-5-b-4 [DLC].** *Covenant* ouvert directement (`/dlc/covenant/`, hors du cadre) ne déclare pas d'icône : régénérer sa page (`scripts/build-covenant-v011.mjs`, source `modules/covenant/`) avec une icône, ou laisser ?~~ **Répondu le 2026-12-06 : corriger sans réécrire les octets épinglés** (section « revue E »).

## Décisions du propriétaire du 2026-12-06 (revue E : expéditions en anglais, fossé seul, coût de la couche de voix, icône de Covenant, Xeno Trials déployé) — appliquées en partie

Suite de régression : `scripts/verify-review-decisions-e-20261206-v188.mjs` (`npm run test:review-decisions-e:v188`). Suites publiées du fossé : `scripts/verify-depot-ditch-reviewed-20261206-v188.mjs` (successeur additif).

| Question | Réponse | Application |
| --- | --- | --- |
| RM-5-b-3 | Traduire le contenu en jeu des huit autres DLC, dans l'ordre Aliens 1986, AVP, Isolation, Covenant, Alien: Earth, Le Fleuve de la douleur, Hors des ombres, La Mer des Chagrins | **Fait pour 8 sur 8** : *Aliens 1986* (1 041 entrées revues, 2 215 remplacements), *AVP — Sous la glace* (2 105 / 4 285), *Alien: Isolation* (1 819 / 2 737), *Alien: Covenant* (2 432 / 6 295), *Alien: Earth* (2 257 / 4 180, 24 fichiers), *Le Fleuve de la douleur* (1 438 / 2 548), *Hors des ombres* (1 705 / 2 844, 5 fichiers) et *La Mer des Chagrins* (1 651 / 2 456, 16 fichiers). Copies anglaises dérivées des octets français épinglés par `scripts/build-expedition-english-v188.mjs` (tables `scripts/expedition-english-<id>-v188.json`, `npm run check:expedition-english` les reconstruit octet pour octet), sous `dlc/expedition-english/<id>/`, admises par chemin et empreinte exacts (`scripts/public-expedition-english-20261206.mjs`). La couche de voix ouvre la copie anglaise quand le jeu est enregistré en anglais ; en français, la page revue est ouverte, inchangée. Une chaîne comparée ou utilisée comme clé n'est jamais traduite (le générateur refuse l'entrée). Termes : M41A pulse rifle, motion tracker, Weyland-Yutani, Colonial Marines, xenomorph, facehugger, chestburster ; noms propres des films. **Restent en français** : valeurs comparées par le code (affichées en anglais par la couche de voix quand elle les couvre), messages de refus d'import du *Fleuve*, notes de provenance de son manifeste, copie de terrain téléchargeable de *La Mer des Chagrins*, identifiants techniques ; détail par expédition dans `AUDIT_CONTENU_V188.md`. Noms propres gardés. Revue de style par un locuteur natif à faire |
| Q-IF-4-d | Garder seulement le fossé jouable | *La route du dépôt* : l'étape « approach » n'a plus de durée ; aucune invite ni passage maintenu (E) à la bouche du caniveau ; `approach = drain` vient seulement de la sortie par la seconde bouche après la tranchée. Valeurs enregistrées et sauvegardes inchangées. Corrigé pendant la QA : ressortir de la tranchée attirait la patrouille de drones dans la même image (l'étape restait ouverte) ; la voie silencieuse reste silencieuse. Les deux suites publiées qui maintenaient E (`verify-added-missions-v188`, `verify-review-decisions-c-20261206-v188`) tournent inchangées par leur successeur, sur les octets revus de `src/added-missions-v188.js` (édition inverse exacte, deux empreintes vérifiées ; motif de `verify-audit-continuation-roster-v250`). Le script de QA navigateur historique `scripts/qa-owner-decisions-20261128-v188.mjs` maintient encore E au fossé : il n'est pas rejoué (non modifié) |
| Couche de voix | Remplacer le sondage par des événements, borner le cache, mesurer | Plus de `setInterval` : un cadre est suivi par son chargement et `pagehide` (veille de 16 ms bornée à 10 s pendant une navigation) ; observateur des cadres ajoutés limité à la fenêtre hôte ; attributs ciblés par sélecteur. Mémo à deux générations borné (4 096 chaînes). Mesures Chromium sans affichage, 1280 × 720, fenêtre de 10 s après chauffe, même scène et même configuration avant/après, temps propre du profileur dans `dlc-voice-v188.js` : *Aliens 1986* FR en jeu 66,7 / 77,8 / 66,8 ms → 69,6 / 59,3 / 49,4 ms (après 60 s de chauffe : 61,9 → 55,2 ms) ; titre du cadre AVP FR 9,6 / 10,3 / 11,0 → 0,0 ms ; titre du cadre Covenant EN 12,8 / 16,0 / 12,5 → 0,6 / 1,4 / 2,3 ms. Durée moyenne d'image inchangée (16,7–17,0 ms sur *Aliens 1986*) ; durées totales de script dominées par les jeux et trop bruitées : **aucun gain global annoncé**. Microbanc (6 000 chaînes distinctes puis 600 000 appels récurrents) : 861–1 073 → 22–32 ns par appel (*Aliens 1986* EN) |
| RM-5-b-4 | Corriger l'icône de Covenant sans réécrire ses octets | `favicon.ico` à la racine du site, dérivé octet pour octet de l'icône 192 px du jeu (ICO contenant le PNG), admis par `scripts/public-site-icon-20261206.mjs`. La page de Covenant reste identique ; le navigateur demande `/favicon.ico` faute de lien d'icône (vaut aussi pour *Hors des ombres* et *La Mer des Chagrins*). Un fichier est servi avant toute réécriture Vercel |
| Xeno Trials | Publiée avec le jeu | L'édition autonome est servie dans le même déploiement que le jeu, à `/xeno-trials.html` (et `/xeno-trials`) : `npm run build` la copie dans `dist/`, `vercel.json` la sort du repli de l'application, `.vercelignore` n'exclut que le paquet séparé `dist-xeno-trials/`. Rien à corriger dans la configuration |

QA Chromium (serveur de développement, 1280 × 720, profil neuf, langue injectée dans le stockage avant chargement) : détails et captures dans le rapport de la PR.

**Questions ouvertes**
- ~~**RM-5-b-3-a [DLC].** Six expéditions restent en français dans le jeu enregistré en anglais. Poursuivre dans le même ordre au prochain lot ?~~ **Fait le 2026-12-06** : les six sont traduites, une par commit, dans l'ordre demandé (voir RM-5-b-3).
- **Q-IF-4-e [QA].** Le script de QA navigateur publié `scripts/qa-owner-decisions-20261128-v188.mjs` attend encore le passage maintenu du fossé. Lui donner un successeur additif, ou le laisser historique ?

## Rendu « next-gen » des missions (demande du 2026-12-21)

Fait : ciel, nuages, météo, lumière à rebonds, images en flux et niveau de détail ; détail, limites et mesures dans [RENDU_NEXT_GEN_V188.md](RENDU_NEXT_GEN_V188.md).

Réponses du propriétaire (2026-12-22) :

| Question | Réponse | Application |
| --- | --- | --- |
| RN-1 [RENDU] Canvas 2D ou WebGL | WebGL en parallèle, sans remplacer pour le moment | Réglage RENDU DU CIEL : Canvas 2D (défaut) ou WebGL, avec retour automatique au Canvas |
| RN-2 [RENDU] Qualité par défaut | « Haute » reste le défaut | Rien à changer |
| RN-3 [JEU] Météo qui agit sur le jeu | Oui | `src/weather-play-v188.js` : pluie et vent couvrent le bruit, brume, poussière et neige réduisent la vue ; valeurs [PROPOSÉ] |

**Questions ouvertes**
- **RN-4 [RENDU].** Le mode WebGL est-il fluide sur ta machine (Réglages, RENDU DU CIEL) ? La réponse décide s'il faut lui confier aussi la lumière.
- **RN-5 [JEU].** Les pourcentages de la météo conviennent-ils (orage : bruit −40 %, brume : vue −40 %) ?
- **RN-6 [ART].** Les silhouettes dessinées par le code (robots, boss de siège, Sauria, cloche) conviennent-elles, ou faut-il les rapprocher d'une référence précise ? Elles sont [PROPOSÉ]. **Réponse (2026-12-22) :** trop générique, aller vers la fusion dinosaure et xénomorphe ; fait dans `src/sauria-paint-v188.js`.
- **RN-7 [UI].** Pangaea et TR-0 affichent encore « personnages vectoriels provisoires · planches dédiées à produire » en mission. Un test approuvé exige cette ligne : peut-on la retirer et adapter ce test ? — **Répondu le 2026-12-22 : oui.** Ligne retirée pour Pangaea et TR-0 (la Reine-Mère garde la sienne) ; l’assertion correspondante du test est inversée.
- **RN-8 [JEU].** Les campagnes annexes 2 à 5 reprennent des chapitres déjà jouables seuls (*Le faux fils*, *Éloïse*, *Pangaea*, archive *Nostromo*, Z-110, A.T.A.X.-Q, *Talos*). Aujourd'hui ils restent ouverts à tout moment. Faut-il les verrouiller jusqu'à leur place dans leur campagne, comme pour « La Saison des Reines » ?
- **RN-9 [JEU] — décidé le 2026-12-23 : « VP70 18 et bolt gun 1 ».** Fait, dégâts et rechargement [PROPOSÉ]. Historique : (Le 2026-12-23 la question avait été mal posée : 52 et 18 sont des coups dans le chargeur, pas des dégâts. Rien n'est changé.) Chargeurs (spec 022) : tu avais gardé le VP70 à 52 coups et la boulonneuse à 61. L'arme réelle en contient 18 et la boulonneuse d'*Alien: Isolation* se charge boulon par boulon. Garde-t-on ces deux exceptions, ou les aligne-t-on aussi ? (2026-12-23 : fusion de `1fa55767` sur `main` acceptée ; le « oui » ne tranche pas RN-9, les valeurs gardées par le propriétaire, 52 et 61, restent.)
- **RN-11 [FIDÉLITÉ] — ouvert.** Vestiaire (spec 025) : l'aspect de David 8, Walter, du spécialiste (*Fireteam Elite*) et du technicien (*Dark Descent*) n'est décrit par aucune source trouvée. Ces quatre tenues restent indisponibles tant que le propriétaire n'a pas fourni une image de référence ou accepté une version proposée.
- **RN-12 [ÉQUILIBRAGE] — décidé le 2026-12-23 : « 1 oui et 2 oui ».** Un Marine porte 12 roquettes par lanceur et 24 boulons, projectile en place compris (un ravitaillement complète la charge, il ne la dépasse pas). Arc, harpon et harpon sonique tirent un projectile puis se rechargent ; 24 flèches et 12 harpons portés, dégâts et rechargements [PROPOSÉ].
- **RN-10 [JEU] — répondu le 2026-12-23 : oui, la Reine reste à 400.** Créatures (spec 023) : la Reine passe de 185 à 400 points de vie et mène des combats plus longs ; les humains et la faune deviennent plus fragiles. Cet équilibre convient-il ? Les valeurs sont **[PROPOSÉ]**.
- **Fusion.** Commit `14d93ea1` fusionné sur `main` le 2026-12-23, avec l'accord du propriétaire.
- **RN-13 [JEU] — décidé le 2026-12-23 : « réponse en cohérence pour les 5 ».** Choix faits, valeurs [PROPOSÉ] : 24 flèches et 12 harpons portés (inchangé) ; 4 grenades par équipier et par mission (inchangé) ; apesanteur, jets réservés aux combinaisons pressurisées, poussées aux parois pour tous, créatures et escouade agrippées, corps qui dérivent ; première dose de traitement donnée par le poste de la colonie après *Les mains de Noor*, avant les données de Moreau ; trois fusées éclairantes dans toute mission ordinaire (inchangé), sauf quand la mission impose son propre équipement.
- **Fusion.** Commit `08153399` fusionné sur `main` le 2026-12-23, avec l'accord du propriétaire (« fusionne sur main si tout passe »).
- **Fusion.** Commit `1144ecad` fusionné sur `main` le 2026-12-23, avec l’accord du propriétaire (« Oui et continue à fond les manquants »).
- **Fusion.** Commit `2352addd` fusionné sur `main` le 2026-12-23, avec l’accord du propriétaire (« Oui »), après la suite complète (12 280 tests, 0 échec, 1 ignoré) et les six constructions.
