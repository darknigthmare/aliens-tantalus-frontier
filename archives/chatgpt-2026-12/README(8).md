# Alien 3 — Fiorina 161 V96 Atmosphere / Optional Audio — patch cumulatif Production Safe

Ce pack installe automatiquement **V88 → V89 → V90 → V91 → V92 → V93 → V94 → V95 → V96** sur la base auditée d’**Aliens: Tantalus Frontier** (`496996f5ea557d970ec625aa346876f3eaed1c5f`).

## V96 — Atmosphere / Optional Audio

La V96 ne gonfle pas artificiellement le niveau : elle conserve volontairement la topologie V95 certifiée de **72 nœuds, 119 connexions, 4 routes et 6 zones**. La passe ajoute une couche d’ambiance et de lisibilité systémique au monde existant.

- 6 microclimats : côte/EEV, infirmerie, bloc carcéral, galeries techniques, fonderie et four/Patna.
- température, humidité, exposition au froid, contrainte thermique, visibilité, alimentation électrique et masque vapeur persistants.
- 3 disjoncteurs, sono carcérale, déflecteur vapeur, extracteur du four, télémétrie météo et diagnostic acoustique.
- 8 cues audio optionnels spécifiques à Fiorina.
- menace Runner accessible : `LOINTAIN / PROCHE / CRITIQUE` et `GAUCHE / DROITE / CENTRE`, sans révéler ses coordonnées exactes.
- feedback du climat sur le Hunter Director et sur le stress des détenus.
- 18 nouveaux dossiers MIRE + 18 nouvelles preuves V96.
- **130 dossiers Alien 3 cumulés** après V88→V96.
- diagnostic acoustique final avant scellement de l’archive.
- scoring V96 jusqu’à **S+++++++**.
- sauvegarde/reprise schéma 96 pour toute la couche atmosphère/acoustique.

## Audio facultatif

V96 étend le scanner audio V77 existant avec ces huit slots :

- `assets/audio/sfx/alien3-wind.*`
- `assets/audio/sfx/alien3-runner.*`
- `assets/audio/sfx/alien3-steam.*`
- `assets/audio/sfx/alien3-mire.*`
- `assets/audio/sfx/alien3-foundry.*`
- `assets/audio/sfx/alien3-prison.*`
- `assets/audio/sfx/alien3-company.*`
- `assets/audio/sfx/alien3-heartbeat.*`

Formats pris en charge par l’architecture existante : **MP3, WAV, OGG, M4A, WebM**.

Aucun fichier son n’est obligatoire. En leur absence, le runtime utilise une synthèse légère ou le silence et la progression continue normalement. Le QA V96 de référence a volontairement été exécuté sans média réel : **23 déclenchements fallback** ont été acceptés sans casser la mission. Dès qu’un vrai fichier compatible est placé dans un slot, le scanner de manifeste existant le détecte et le runtime le privilégie.

## Installation développement / QA

```bash
node scripts/install-alien3-dlc-v96.mjs /chemin/vers/aliens-tantalus-frontier
```

Options :

```bash
--dry-run
--force
```

Cette voie conserve les backups, rapports et scripts de QA.

## Installation production recommandée

```bash
node scripts/install-alien3-dlc-v96-production.mjs /chemin/vers/aliens-tantalus-frontier
```

Options :

```bash
--dry-run
--force
--no-build
```

Le mode Production Safe installe V88→V96, nettoie tous les artefacts privés/QA puis ne conserve que les **18 modules runtime Alien 3** et les modifications publiques nécessaires. Il exécute ensuite automatiquement :

```bash
npm run check
npm run build
```

Si un contrôle échoue, rollback transactionnel : restauration des **6 fichiers de base** bit-à-bit, suppression des 18 modules runtime, restauration du manifeste audio pré-installation et nettoyage de `dist/`.

Les six fichiers de base restaurables sont :

1. `src/special-operations-v67.js`
2. `src/mission-levels-v52.js`
3. `src/game-v52-level-runtime.js`
4. `src/game-production-runtime.js`
5. `src/app.js`
6. `src/audio-assets-v77.js`

## Désinstallation

V96 uniquement :

```bash
node scripts/uninstall-alien3-dlc-v96.mjs /chemin/vers/aliens-tantalus-frontier
```

Retour complet à la base pré-V88 :

```bash
node scripts/uninstall-alien3-dlc-v96.mjs /chemin/vers/aliens-tantalus-frontier --full
```

## QA principal

```bash
node scripts/test-alien3-dlc-v96.mjs
node scripts/test-alien3-physical-v96.mjs
node scripts/test-alien3-installation-v96.mjs
node scripts/test-alien3-production-clean-v96.mjs
node scripts/test-alien3-production-rollback-v96.mjs
```

La non-régression complète V96 couvre **31 suites** : runtimes V88→V96, topologies V91→V96, installations V89→V96, Production Safe V93→V96 et rollbacks V93→V96.

## Limite de cette livraison

Le commit de base `496996f5ea557d970ec625aa346876f3eaed1c5f` a un vrai build Vercel READY ; ce build de base a exécuté `node scripts/build.mjs` et construit 3450 entrées catalogue. En revanche, le **build V96 sur le dépôt complet n’est pas revendiqué ici** : l’intégration GitHub disponible dans cette session refuse toute écriture avec HTTP 403 et le conteneur ne peut pas cloner le dépôt complet. L’installateur Production Safe est précisément conçu pour exécuter `npm run check` et `npm run build` transactionnellement dès qu’il est lancé dans un checkout complet autorisé.
