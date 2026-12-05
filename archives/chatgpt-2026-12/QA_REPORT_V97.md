# Rapport QA — MIRE Archive 004 Alien Resurrection V97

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
| V97 | 39/39 |
| **Cumul** | **152/152** |

## V97 — points testés

- 60 objectifs principaux et 60 zones réactives ;
- trois objectifs exactement par chapitre ;
- progression ordonnée des objectifs de portée ;
- conditions Clone n°7, FATHER et final ;
- bark contextuel déclenché une seule fois ;
- écriture d’un checkpoint après validation ;
- santé, munitions, medkits, oxygène et Purvis sauvegardés ;
- reprise avec plancher de santé ;
- reprise respirable dans les cuisines noyées ;
- reprise anti-softlock du timer de Purvis ;
- synchronisation du checkpoint de base avec le dernier objectif ;
- panne de courant conditionnelle à l’état de l’Auriga ;
- vapeur conditionnelle au feu/inondation ;
- tremblement de coque en phase dégradée ;
- événements réactifs strictement one-shot ;
- extinction correcte de l’impulsion visuelle ;
- HUD / phase sur l’objectif actif ;
- blocage d’une sortie uniquement lorsqu’une étape conditionnelle manque ;
- passage de chapitre après validation ;
- nouveau checkpoint d’entrée au chapitre suivant ;
- migration d’une sauvegarde V96 ;
- save/resume V97 ;
- persistance des zones réactives ;
- payload final V97 ;
- UI state V97 ;
- séquence finale rupture → poignée ;
- stress structurel des 20 scènes ;
- stress longue durée **18 000 ticks** ;
- 60 labels et barks non vides ;
- couverture des trois familles d’incidents ;
- absence de double comptage ;
- absence d’impact sur les campagnes non-DLC.

## Installateur

Résultats :

- `main → V97` : PASS
- deuxième installation V97 : PASS
- `V97 → main` : PASS
- `V92 → V97 → V92` : PASS
- `V93 → V97 → V93` : PASS
- `V94 → V97 → V94` : PASS
- `V95 → V97 → V95` : PASS
- `V96 → V97 → V96` : PASS

Le script `revert-alien-resurrection-v97.mjs` est copié dans le projet cible et le rollback restaure l’état antérieur exact.

## Syntaxe

**42** fichiers `.js` / `.mjs` du pack passent `node --check`.

## Régression cumulée

Toutes les suites V92 à V97 ont été rejouées après la finalisation de l’installateur. Aucun test d’une version antérieure n’a régressé.

## Publication

Aucun push GitHub ni déploiement Vercel n’est déclaré par ce rapport. Le pack est une livraison locale réversible.
