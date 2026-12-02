# Aliens: Tantalus Frontier — MIRE Archive 004: Alien Resurrection V102 — Hybrid View Codex

V102 est la livraison cumulative V92→V102. Elle reprend la couche d’accessibilité V101 et réadapte toute la campagne Alien Resurrection selon le **mode hybride** établi pour le DLC Alien : profil 2D de tension + profondeur 2.5D d’action, pilotés par le level design.

## Installation

```bash
node scripts/install-alien-resurrection-v102.mjs --root="CHEMIN_DU_PROJET_ALIENS_TANTALUS_FRONTIER"
```

Puis :

```bash
node scripts/verify-alien-resurrection-v102.mjs
npm run check
```

V102 accepte le `main` propre ou n’importe quelle V92 à V101. L’installation répétée ne duplique ni runtime ni directive.

## Retour arrière

```bash
node scripts/revert-alien-resurrection-v102.mjs
```

Le rollback restaure exactement la version présente avant V102.

## Mode hybride

La campagne contient désormais :

- **60 segments authorés** — trois par chapitre ;
- **39 segments PROFIL 2D** ;
- **21 segments PROFONDEUR 2.5D** ;
- **17 changements de perspective authorés** ;
- **40 coutures architecturales** potentielles entre salles ;
- **16 règles non négociables** dans le Codex.

La vue n’est jamais changée manuellement par le joueur. Elle change à une porte, un sas, un angle, un ascenseur ou un seuil de salle lorsqu’un changement sert réellement le gameplay.

## Contrôles en profondeur 2.5D

- gauche/droite : axe principal ;
- haut/bas : profondeur continue ;
- saut : esquive courte de profondeur ;
- tir : utilise la profondeur réelle ;
- ennemis : poursuite X/Y et décalages de lignes d’approche.

L’esquive donne une courte protection contre les attaques ennemies mais **jamais** contre acide, feu, chute, noyade, décompression ou autres dégâts environnementaux.

## Exceptions protégées

Certaines zones restent volontairement 100 % profil :

- chapitre 10 — cuisines noyées / nage libre ;
- chapitre 11 — shaft vertical / monte-charge / Facehuggers ;
- chapitre 19 — Betty étroit / chasse du Newborn ;
- chapitre 20 — hublot, poignée et décompression.

## Codex intégré

La Console MIRE passe à **8 onglets** avec `VUE HYBRIDE`. Cet onglet affiche :

- mode courant ;
- chapitre courant ;
- trois salles du chapitre ;
- perspective de chacune ;
- les 16 règles de production.

Le Codex complet est également fourni comme document :

`docs/CODEX_HYBRID_ALIEN_RESURRECTION_V102.md`

La matrice machine-readable est :

`docs/HYBRID_VIEW_MATRIX_V102.json`

## QA V102

- V102 : **54/54 PASS** ;
- V101 : **42/42 PASS** ;
- cumul V92 → V102 : **394/394 PASS** ;
- installateur : main + V92…V101 → V102 → rollback PASS ;
- **77 fichiers JS/MJS** : `node --check` PASS.

Aucun push GitHub/Vercel n’est effectué par ce pack.
