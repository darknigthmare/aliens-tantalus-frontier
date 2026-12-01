# QA Report — Alien Resurrection V99

## Résultat

**PASS**

## Suites de tests

| Version | Résultat |
|---|---:|
| V92 | 11/11 |
| V93 | 22/22 |
| V94 | 22/22 |
| V95 | 27/27 |
| V96 | 31/31 |
| V97 | 39/39 |
| V98 | 40/40 |
| V99 | 52/52 |
| **Total** | **244/244** |

## V99 — couverture principale

- validation des 4 presets Director's Cut ;
- validation des 5 actes ;
- validation des 6 méta-améliorations ;
- validation des 8 règles de réparation ;
- verrouillage Director's Cut avant fin de campagne ;
- snapshot canon complet ;
- reset NG+ vers chapitre 1 ;
- vies par preset ;
- bonus Résilience du clone ;
- interdiction de Replay imbriqué ;
- continuité santé/munitions/medkits ;
- Cache du Betty ;
- scoring par chapitre ;
- bonus de fin d'acte ;
- scaling d'ennemis Perfect Organism ;
- triage bloqué Last Breath ;
- Mémoire Xéno ;
- perte d'une vie + restart checkpoint ;
- game over + restauration canon ;
- victoire + restauration canon + Insights ;
- chaîne de déblocage des presets ;
- achats méta et verrou d'achat pendant un run ;
- Insight Replay A/S unique par chapitre ;
- réparation index chapitre ;
- réparation oxygène / timer Purvis ;
- réparation checkpoint ;
- quarantaine Replay orphelin ;
- quarantaine Director's Cut orphelin ;
- réparation d'une fin contradictoire ;
- migration V98 → V99 ;
- sauvegarde/reprise méta ;
- sauvegarde/reprise en plein Director's Cut ;
- bonus FATHER Routing ;
- bonus Focus MIRE ;
- scaling oxygène Last Breath ;
- soak 20 chapitres / 30 000 ticks.

## Installateur

- main → V99 : PASS
- deuxième installation V99 : PASS
- V99 → main : PASS
- V92 → V99 → V92 : PASS
- V93 → V99 → V93 : PASS
- V94 → V99 → V94 : PASS
- V95 → V99 → V95 : PASS
- V96 → V99 → V96 : PASS
- V97 → V99 → V97 : PASS
- V98 → V99 → V98 : PASS

## Syntaxe

**56 fichiers JS/MJS** validés avec `node --check`.

## Base GitHub vérifiée avant archivage

Le `main` vérifié conserve :

- `src/content.js` : cible 440 campagnes ;
- `src/special-operations-v67.js` : 19 directives, aucune `mire-archive-004` ;
- `src/game-production-runtime.js` : chaîne V70 → V86 sans runtime Alien Resurrection ;
- `index.html` : 440 campagnes / 19 directives.

SHA observés :

- `src/content.js` — `8cd7d03bfad66a61536cc300a76d41b4f4fef845`
- `src/special-operations-v67.js` — `4539900e7cf0ca8539482af9f46479c79a9c4256`
- `src/game-production-runtime.js` — `4341a87d8fb770713b257fb92a6ea783f6dbba6b`
- `index.html` — `e0c33c7e04e29985b22be23e6eee5f2260a6c546`

Aucun push ni déploiement n'est affirmé par ce rapport.
