# QA — Alien Resurrection V100

## Résultat

**V100 : 54/54 PASS**

Régression cumulative :

| Couche | Résultat |
| --- | ---: |
| V92 | 11/11 |
| V93 | 22/22 |
| V94 | 22/22 |
| V95 | 27/27 |
| V96 | 31/31 |
| V97 | 39/39 |
| V98 | 40/40 |
| V99 | 52/52 |
| V100 | 54/54 |
| **Total** | **298/298** |

## Couverture V100

La suite vérifie notamment :

- registres V100 et niveau ;
- 6 onglets ;
- 3 modes HUD ;
- 8 cartes de setpiece ;
- 5 terminaux physiques ;
- sanitization de préférences ;
- bornes des journaux ;
- ouverture/fermeture et état de pause ;
- sélection d'onglet ;
- sélection Replay ;
- modificateurs Replay ;
- sélection HUD ;
- prompt et interaction terminal ;
- dashboard de campagne ;
- clamp de l'état Auriga ;
- carte de boss et ratio de santé ;
- transition de chapitre ;
- refus d'un Replay verrouillé ;
- lancement d'un Replay valide ;
- lancement Director ;
- achat/refus Insight ;
- reprise checkpoint ;
- capture/reprise sauvegarde ;
- rejet de schéma invalide ;
- payload final ;
- résumé cumulatif ;
- fonctionnement sans DOM côté tests Node ;
- isolation non-DLC ;
- contrats navigateur : bouton exécutable, F2/Échap, modal ARIA, responsive mobile et six vues.

## Installateur

`verify-installer-v100.mjs` valide :

- main propre → V100 ;
- seconde installation V100 ;
- V100 → main propre ;
- V92 → V100 → V92 ;
- V93 → V100 → V93 ;
- V94 → V100 → V94 ;
- V95 → V100 → V95 ;
- V96 → V100 → V96 ;
- V97 → V100 → V97 ;
- V98 → V100 → V98 ;
- V99 → V100 → V99.

## Syntaxe

**63 fichiers JS/MJS : `node --check` PASS.**

## Risque restant

Le test automatisé Node vérifie les contrats du DOM et toute la logique de navigation, mais ne remplace pas une capture visuelle depuis le navigateur réel du projet installé. Aucun asset graphique supplémentaire n'est requis : la console et les terminaux disposent de fallbacks CSS/vectoriels.
