# QA — MIRE Archive 004 / Alien Resurrection V93

Date de passe : 2026-09-24

## Résultat

**PASS** sur la suite spécifique V93 et sur l’installateur local.

### Suite héritée V92

- `verify-alien-resurrection-v92.mjs` : **11/11**.
- Contrats de contenu, 20 chapitres, 24 preuves, 12 défis.
- Reprise en plein combat.
- Newborn non tuable par dégâts conventionnels.
- Décompression requise pour la validation finale V92.

### Suite V93

- `verify-alien-resurrection-v93.mjs` : **22/22**.
- Contrat d’extension V93.
- 20 layouts physiques uniques et 60 salles runtime.
- Reconstruction plein format au changement de chapitre.
- Spawn de rencontres à l’entrée du secteur, et non uniquement au terminal de sortie.
- Reprise mid-combat sans IDs périmés.
- Validation physique de la rupture acide.
- Choix du clone n°7 + divergence MIRE.
- Sauvetage obligatoire de Purvis.
- Oxygène actif sur tout le volume inondé + nage verticale.
- Piège du monte-charge : quatre facehuggers + menace adulte.
- Trahison de Wren scriptée.
- FATHER en trois étapes obligatoires.
- Résolution Purvis/Wren dans le temps ou divergence non bloquante.
- Compte à rebours d’impact du chapitre 18.
- Plancher de vie du Newborn.
- Décompression finale de six secondes + traction + poignée.
- Déverrouillage conditionnel de l’archive édition spéciale.
- Sauvegarde/restauration du sous-état V93.
- Non-régression : une campagne hors DLC n’active pas V93.

### Installateur

- `verify-installer-v93.mjs` : **PASS**.
- Installation sur projet propre.
- Deuxième installation identique sans doublons.
- Exécution de la QA V93 depuis le projet installé.
- Retour V93 exact.
- Installation V92 puis mise à niveau V93.
- Retour V93 restaurant V92.
- Retour V92 restaurant l’état initial.

## Géométrie V93

- 20 patterns physiques distincts.
- 60 salles runtime.
- 85 plateformes fixes.
- 34 échelles.
- 2 plateformes mobiles.
- 6 couvertures dédiées.
- 40 portes/sas.
- 9 volumes de danger.
- 19 nœuds scénarisés.
- 71 ancrages d’apparition.

## Vérification syntaxique

Tous les `.js` et `.mjs` du pack passent `node --check`.

## Limite connue de livraison

La branche GitHub n’a pas été créée : l’intégration connectée a déjà répondu HTTP 403 sur la création de référence. La V93 est donc fournie comme **pack local installable et réversible**. Aucun push et aucun déploiement Vercel ne sont revendiqués dans ce rapport.
