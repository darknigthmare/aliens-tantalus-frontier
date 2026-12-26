# V80 — Audit de couverture par œuvre
Source privée ELEMENTS.md blob 1bc9ffcbf348394b8552aab4e8789522d6d5e295. 791 notices filtrées, 179 libellés distincts d'œuvres après séparation littérale sur « / » et déduplication. Les libellés ne sont pas des œuvres normalisées; éditions, adaptations et sous-titres peuvent être distincts. Aucune liste privée exportée.

| Nombre de catégories documentaires associées | Nombre de libellés |
|---|---:|
| 1 | 75 |
| 2 | 43 |
| 3 | 16 |
| 4 | 19 |
| 5 | 4 |
| 6 | 7 |
| 7 | 7 |
| 8 | 4 |
| 9 | 4 |

## Matrice de recherche à produire en environnement autorisé
Colonnes: WorkID, titre, média, édition, continuité, source primaire, périmètre accessible, scènes/pages/niveaux inspectés, catégories applicables, notices Base, candidats absents, assets existants, preuve runtime, droits, état. Statuts UNKNOWN, NOT_APPLICABLE, NOT_INSPECTED, PARTIAL, REVIEWED, BLOCKED_RIGHTS. Une catégorie sans notice n'est pas un manquant confirmé.

## Lots de recherche
| ID | Corpus | Unité de couverture |
|---|---|---|
| MED80-01 | Films Alien et prélogie | Scène, plan, version |
| MED80-02 | Alien Earth et séries | Épisode, scène |
| MED80-03 | Jeux modernes et DLC | Niveau, mission, version, menu |
| MED80-04 | Jeux anciens, arcade, mobiles | Niveau, sprite, édition |
| MED80-05 | Comics Dark Horse et Marvel | Série, numéro, page, case |
| MED80-06 | Romans et nouvelles | Édition, chapitre, passage |
| MED80-07 | RPG et manuels techniques | Édition, chapitre, planche |
| MED80-08 | Courts métrages et promotion | Film, scène, statut |
| MED80-09 | Concepts et scénarios alternatifs | Version, planche, scène |
| MED80-10 | Figurines et produits licenciés | Gamme, référence, variante |
| MED80-11 | AVP et Predator optionnels | Continuité, œuvre, variante |
| MED80-12 | Réconciliation et lacunes | Alias, doublons, droits, couverture |

## Prompt commun
Lire LORE-01/12, V57, V78 et V79. Normaliser les titres sans fusionner éditions ou continuités incompatibles. Inspecter uniquement les sources légalement accessibles. Pour chaque unité, relever identités, variantes, lieux, organismes, personnages, véhicules, armes, équipements, technologies, props, factions, animations, sons et interfaces applicables. Comparer aux IDs Base et preuves runtime; enregistrer les lacunes dans un registre privé. Exporter seulement les données autorisées. Produire métriques de couverture avec dénominateur explicite, sources, blocages et SHA. Ne pas déclarer exhaustivité sur corpus inaccessible. Aucun merge ni déploiement.

## Limites
Analyse de métadonnées, pas visionnage ni lecture intégrale des œuvres. Les 12 lots sont des sous-lots LORE-12 proposés, pas des tickets atomiques validés. Aucun runtime ni test exécuté.
