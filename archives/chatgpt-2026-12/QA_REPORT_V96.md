# Rapport QA — MIRE Archive 004 Alien Resurrection V96

## Résultat

**PASS**

### Suites gameplay

| Suite | Résultat |
|---|---:|
| V92 | 11/11 |
| V93 | 22/22 |
| V94 | 22/22 |
| V95 | 27/27 |
| V96 | 31/31 |
| **Cumul** | **113/113** |

## V96 — points testés

- validation des 20 cinématiques et 40 beats de dialogue ;
- un ancrage cinématique physique par chapitre ;
- déclenchement à la position prévue ;
- gel du joueur et des ennemis pendant la scène ;
- délai empêchant un skip involontaire immédiat ;
- persistance `seen/skipped` ;
- blocage d’une nouvelle scène pendant la décompression ;
- continuité coque/puissance/feu/eau/infestation ;
- influence de la dégradation sur le directeur V95 ;
- différence réelle Archive ↔ Cauchemar sur oxygène et Purvis ;
- blessures de compagnons par proximité hostile ;
- impossibilité de tuer prématurément un personnage historique par cette couche ;
- statut critique et suspension du soutien V95 ;
- triage au medkit ;
- synchronisation avec les morts historiques V94 ;
- scoring de chapitre sensible au temps, aux dégâts et aux secondaires ;
- génération du debrief au changement de chapitre ;
- save/resume V96 ;
- migration d’une sauvegarde V95 ;
- payload final V96 ;
- limite de l’historique de dialogue ;
- stress sweep des 20 scènes.

## Installateur

Résultats :

- `main → V96` : PASS
- deuxième installation V96 : PASS
- `V96 → main` : PASS
- `V92 → V96 → V92` : PASS
- `V93 → V96 → V93` : PASS
- `V94 → V96 → V94` : PASS
- `V95 → V96 → V95` : PASS

Le script `revert-alien-resurrection-v96.mjs` est copié dans le projet cible et est supprimé au rollback s’il n’existait pas avant.

## Syntaxe

35 fichiers `.js` / `.mjs` du pack passent `node --check`.

## Publication

Aucun push GitHub ou déploiement Vercel n’est déclaré par ce rapport. La précédente tentative de création de branche via l’intégration GitHub avait retourné HTTP 403.
