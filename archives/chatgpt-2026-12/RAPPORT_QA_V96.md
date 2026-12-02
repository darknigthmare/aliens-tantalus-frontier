# RAPPORT QA — Alien 3 / Fiorina 161 V96 Atmosphere / Optional Audio

## Résultat

**PASS** pour la couche V96 et **31/31 suites de non-régression PASS**.

La V96 conserve volontairement la topologie V95 au lieu d’ajouter des routes artificielles : **72 nœuds, 119 connexions, 4 routes, 6 zones**.

## Runtime V96

Validation structurale :

- 72 nœuds
- 119 connexions
- 4 routes
- 6 zones
- 6 microclimats
- 8 cues audio optionnels
- 8 stations V96
- 18 dossiers MIRE V96
- 18 preuves V96

Parcours de référence :

- 6/6 zones visitées
- exposition froid maximale : 34,07
- contrainte thermique maximale : 0,25
- visibilité minimale : 0,60
- disjoncteurs infirmerie / service / fonderie validés
- déflecteur vapeur validé
- extracteur du four validé
- 8/8 cues acoustiques observés
- 23 déclenchements fallback sans média audio réel
- 23 captions de menace
- preuve directionnelle GAUCHE validée
- preuve directionnelle DROITE validée
- diagnostic acoustique validé
- 18/18 preuves récupérées
- 18/18 dossiers déverrouillés
- Archive parfaite V96 : validée
- sauvegarde/reprise : validée, 6 zones et diagnostic restaurés

Le calcul de score V96 atteint bien son plafond **S+++++++** lorsqu’il reçoit un héritage V95 parfait. Le mock minimal de fin de mission affiche séparément `completionGrade: A` parce qu’il ne rejoue volontairement pas tout le parcours parfait V88→V95 avant de tester l’empilement des récompenses. Ce `A` ne doit donc pas être interprété comme le plafond V96 ; il valide uniquement l’intégration de la récompense finale sur un état hérité minimal.

## Audio optionnel / fail-safe

Le QA n’utilise volontairement aucun vrai MP3/WAV/OGG/M4A/WebM. Les 8 slots V96 sont quand même déclenchés et les 23 événements correspondants utilisent les fallbacks du runtime sans bloquer la progression. Le diagnostic acoustique n’exige jamais qu’un média externe soit présent.

Slots :

- alien3-wind
- alien3-runner
- alien3-steam
- alien3-mire
- alien3-foundry
- alien3-prison
- alien3-company
- alien3-heartbeat

## QA physique

- 72/72 nœuds connectés
- 119 connexions
- 4 routes
- 36 connecteurs verticaux
- 177 surfaces de support
- 8/8 stations V96 supportées
- 0 nœud orphelin
- extraction atteignable

## QA installation cumulative

Installation validée : **V88 → V89 → V90 → V91 → V92 → V93 → V94 → V95 → V96**.

Le scénario d’installation confirme :

- 72 nœuds / 119 connexions / 4 routes
- 18/18 preuves V96
- 18/18 dossiers V96
- 6 zones visitées
- 8 cues V96
- diagnostic acoustique validé
- score V96 S+++++++ validé
- Archive parfaite V96 validée
- désinstallation `--full` bit-perfect

Six fichiers de base sont restaurés bit-à-bit, y compris désormais `src/audio-assets-v77.js`.

## Non-régression complète

**31/31 PASS** :

- 9 runtimes : V88→V96
- 6 topologies : V91→V96
- 8 installations cumulatives : V89→V96
- 4 contrôles Production Safe : V93→V96
- 4 rollbacks forcés : V93→V96

Aucune régression détectée dans les générations précédentes du DLC.

## Contrôles syntaxiques

Les nouveaux modules et scripts V96 passent `node --check`.

## Limite externe

Ce rapport ne revendique pas un `npm run check` / `npm run build` V96 sur le dépôt GitHub complet. La connexion GitHub de la session est en lecture seule (403 sur les écritures), et le conteneur ne dispose pas du checkout complet. Le mode Production Safe V96 lance ces deux commandes sur un checkout réel et annule transactionnellement l’installation si l’une échoue.
