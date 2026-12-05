# RAPPORT D’INTÉGRATION PRODUCTION — Alien 3 V96

## État

**Production Safe V96 : PASS en fixture transactionnelle.**

La voie production installe automatiquement **V88→V96**, puis élimine les backups, docs, tests et rapports qui seraient interdits par le vérificateur public V86 du projet.

## Surface publique conservée

Après nettoyage production :

- **18 modules runtime Alien 3** (`alien3-dlc-v88/v96` + leurs runtimes)
- modifications des fichiers de liaison nécessaires
- extension publique de `src/audio-assets-v77.js` avec 8 slots SFX V96
- **0 artefact privé/QA injecté** dans la surface publique testée

Résultat `test-alien3-production-clean-v96.mjs` :

- productionSafe = true
- runtimeFiles = 18
- forbiddenInjectedArtifacts = 0

## Vérifications et build transactionnels

Sur un vrai checkout complet, l’installateur lance :

1. `npm run check`
2. `npm run build`

Le check public tient compte des nouveaux slots audio parce que `AUDIO_SLOTS_V77` les déclare explicitement ; le scanner audio existant accepte l’absence de médias et produit alors des sources vides avec fallback.

## Rollback forcé

Le test force volontairement un échec de build/check. Résultat :

- forcedBuildFailure = true
- rollbackBitPerfect = true
- runtimeResidue = 0

Le rollback restaure **6 fichiers de base** :

- `src/special-operations-v67.js`
- `src/mission-levels-v52.js`
- `src/game-v52-level-runtime.js`
- `src/game-production-runtime.js`
- `src/app.js`
- `src/audio-assets-v77.js`

Il restaure également l’état pré-installation du manifeste audio et supprime `dist/` généré par une tentative incomplète.

## Base réelle vérifiée

Base auditée : `496996f5ea557d970ec625aa346876f3eaed1c5f`.

Le déploiement Vercel de cette base est READY. Son journal de build réel confirme que Vercel a cloné ce commit, exécuté `node scripts/build.mjs` et construit **3450 entrées catalogue** sans erreur. Le build de base exécute aussi `verifyPublicReleaseV86` avant de produire `dist/`.

## Ce qui n’est pas revendiqué

Le build **V96** sur le dépôt complet n’a pas pu être déclenché depuis cette session :

- les opérations d’écriture GitHub (branche, blob et Contents) répondent HTTP 403 `Resource not accessible by integration` ;
- le conteneur local n’a pas accès au clone GitHub complet.

Par conséquent, aucun push, commit, PR ou déploiement V96 n’est annoncé. Le pack est prêt à réaliser check + build automatiquement lorsqu’il est lancé dans un checkout complet disposant des droits nécessaires.
