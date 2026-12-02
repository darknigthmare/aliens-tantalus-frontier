# ALIENS: TANTALUS FRONTIER — DLC MIRE ARCHIVE 001 : NOSTROMO V88

Ce pack transforme l’entrée déjà recensée `MIRE ARCHIVE 001 : NOSTROMO` en opération jouable native, sans créer un second mini-jeu séparé.

## Contenu jouable

La reconstitution est découpée en 12 chapitres :

1. Le Réveil — cryostase, pont et déroutement du Nostromo.
2. Le Signal — sortie EVA et progression dans la tempête de LV-426.
3. Le Derelict — exploration de l’épave et salle du pilote.
4. La Chambre des œufs — champ d’ovomorphes et événement Facehugger.
5. Quarantaine brisée — sas, objection de quarantaine et observation médicale.
6. Naissance — urgence au mess et fuite du Chestburster.
7. Jones — recherche dans le cargo et première chasse du Big Chap adulte.
8. Les Conduits — Dallas, détecteur et lance-flammes improvisé.
9. Le Sas — tentative de canaliser le prédateur vers l’extérieur.
10. MU/TH/UR — ordre corporatif caché et confrontation avec Ash.
11. Autodestruction — séquence multi-verrous, compte à rebours et récupération de Jones.
12. Narcissus — lancement, dernier contact et éjection finale.

## Systèmes dédiés

- casting historique de 8 entités : Ripley, Dallas, Lambert, Kane, Ash, Parker, Brett et Jones ;
- personnage jouable imposé par chapitre lorsque la scène l’exige ;
- Big Chap persistant : il poursuit, se repositionne par les conduits et ne peut pas être transformé en boss à points de vie ;
- lance-flammes contextuel : il repousse le Xénomorphe mais ne le tue pas ;
- détecteur de mouvement contextuel ;
- 19 entrées de codex MIRE récupérables ;
- score de synchronisation par chapitre + score global ;
- sauvegarde/reprise native `schema 1` avec sous-état `nostromoV88` ;
- autodestruction réellement chronométrée ;
- sauvegarde de Jones ;
- fin Narcissus ;
- déblocage `What If` dans le dossier MIRE après une réussite avec au moins 75 % de synchronisation.

## Isolation de la campagne 2204

Le DLC est volontairement une reconstitution MIRE. Il ne dépense ni carburant, ni fournitures, ni crédits. Il ne fait pas avancer l’horloge stratégique, ne blesse aucun membre d’Echo-9, n’altère aucune colonie et ne modifie ni stabilité ni infestation. Seul le dossier `mireArchivesV88` persiste : nombre de reconstitutions, meilleurs scores, codex, statut de Jones et déblocage What If.

## Intégration

Le pack remplace la reconstitution générique `pair-001-mire` liée à *Alien 1979* par l’opération dédiée. Le total de campagnes reste donc à **440** après installation.

Fichiers nouveaux :

- `src/mire-nostromo-v88.js`
- `src/mire-nostromo-runtime-v88.js`
- `mire-nostromo-v88.css`
- `scripts/verify-mire-nostromo-v88.mjs`
- `scripts/playtest-mire-nostromo-v88.mjs`

Fichiers patchés transactionnellement :

- `src/special-operations-v67.js`
- `src/content.js`
- `src/game-production-runtime.js`
- `src/save.js`
- `src/app.js`
- `index.html`
- `package.json`

## Installation

Prérequis : copie locale du dépôt `darknigthmare/aliens-tantalus-frontier`, avec Node.js 20+.

Depuis le dossier de ce pack :

```bash
node INSTALLER_MIRE_NOSTROMO_V88.mjs /chemin/vers/aliens-tantalus-frontier
```

Puis dans le projet :

```bash
npm run check:mire
npm run test:mire
npm run check
```

L’installateur vérifie les ancres de la version actuelle avant d’écrire. Il crée une sauvegarde dans `.mire-nostromo-v88/backups/` et effectue un rollback automatique si une étape échoue.

## Désinstallation

```bash
node INSTALLER_MIRE_NOSTROMO_V88.mjs --uninstall /chemin/vers/aliens-tantalus-frontier
```

Les fichiers d’origine sont restaurés depuis la sauvegarde créée au moment de l’installation.

## GitHub

La connexion GitHub visible pendant cette production autorise la lecture du dépôt mais a refusé les écritures (`403 Resource not accessible by integration`) aussi bien pour la création de branche que pour l’API Contents. Ce pack n’affirme donc pas avoir été poussé ou déployé sur `main`.
