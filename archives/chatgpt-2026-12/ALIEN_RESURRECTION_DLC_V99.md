# Alien Resurrection — MIRE Archive 004 — V99

## Objectif de la passe

V99 transforme le contenu post-campagne de V98 en véritable boucle d'endgame. Le Replay MIRE reste disponible chapitre par chapitre, mais le joueur peut désormais lancer un **Director's Cut / New Game+ de vingt chapitres** avec ressources persistantes, vies limitées, presets de difficulté et progression méta. La campagne canon terminée reste isolée et est restaurée à la fin du run.

## Director's Cut / New Game+

### Archive+
Preset de référence : 5 vies, économie de ressources normale, multiplicateur de score x1,10.

### Auriga Collapse
4 vies. L'Auriga démarre déjà gravement endommagée, le directeur de tension ne redescend plus sous un niveau élevé, les réserves sont légèrement réduites et les ennemis sont renforcés.

### Perfect Organism
3 vies. Xénomorphes plus résistants, plus rapides et plus dangereux. Multiplicateur x1,48.

### Last Breath
2 vies. Réserves divisées, oxygène critique, triage interdit et pression maximale. Multiplicateur x1,72.

## Cinq actes

1. **Genesis** — chapitres 1 à 4.
2. **Breakout** — chapitres 5 à 8.
3. **Abyss** — chapitres 9 à 12.
4. **Hive** — chapitres 13 à 16.
5. **Resurrection** — chapitres 17 à 20.

Chaque acte possède un bonus de score. Le profil de pression évolue aussi au fil des actes : les rencontres des actes Hive et Resurrection gagnent des multiplicateurs supplémentaires.

## Continuité des ressources

Contrairement au Replay V98, un Director's Cut ne réinitialise pas Ripley à chaque chapitre. La santé, les munitions et les medkits sont propagés au chapitre suivant. La méta-amélioration **Cache du Betty** ajoute douze munitions de réserve lors d'une transition.

## Vies et défaite

Chaque mort :

- consomme une vie ;
- retire 350 points ;
- utilise le système de checkpoint robuste V97 ;
- conserve le run tant qu'une vie reste.

À zéro vie, V99 restaure immédiatement la campagne canon terminée et marque le run Director's Cut comme échoué.

## Score Director's Cut

Le score de chapitre combine :

- temps par rapport au par V98 ;
- kills ;
- dégâts subis ;
- synchronisation MIRE ;
- objectif secondaire V95 ;
- multiplicateur du preset ;
- éventuel bonus Focus MIRE.

La note finale est S/A/B/C/D. Les seuils sont calibrés sur un run complet de vingt chapitres.

## Insights MIRE et méta-progression

Six améliorations persistantes :

- **Focus MIRE** : +3 % au multiplicateur Director's Cut.
- **Cache du Betty** : +12 munitions à chaque transition.
- **Poumons hybrides** : consommation d'oxygène réduite de 10 %.
- **Résilience du clone** : +1 vie au départ.
- **Routage FATHER** : meilleure coque et meilleure alimentation au début d'un run.
- **Mémoire Xéno** : un pulse du Motion Tracker renforce immédiatement le Xeno-Instinct de Ripley 8.

Les Insights sont obtenus à la fin des Director's Cut et lors du premier Replay V98 noté A ou S de chaque chapitre.

## Déblocage progressif

Archive+ est disponible après le déblocage Director's Cut V98. Terminer Archive+ déverrouille Auriga Collapse. Un résultat suffisant sur Auriga Collapse débloque Perfect Organism, puis Perfect Organism permet de débloquer Last Breath.

## Réparation de sauvegarde V99

V99 ajoute huit règles d'intégrité :

1. index de chapitre hors limites ;
2. tableau d'états de chapitres incohérent ;
3. valeur d'oxygène invalide ;
4. timer Purvis invalide ;
5. checkpoint pointant hors des vingt chapitres ;
6. Replay V98 actif sans snapshot canon ;
7. Director's Cut actif sans snapshot canon ;
8. campagne marquée terminée alors que le Newborn n'a jamais été expulsé.

Les réparations sont journalisées dans l'état V99 et exposées au HUD/UI de debug du DLC. Un audit léger est également exécuté périodiquement pendant un Director's Cut.

## Isolation des modes

- Un Replay V98 ne peut pas commencer pendant un Director's Cut.
- Un Director's Cut ne peut pas commencer pendant un Replay.
- Le snapshot canon conserve V92 à V97.
- La méta V98/V99 continue d'évoluer sans altérer les décisions de la campagne principale.
- Après succès ou game over Director's Cut, Clone n°7, Purvis, FATHER, Newborn et toutes les décisions historiques reprennent exactement leurs valeurs canoniques.

## QA

V99 possède 52 tests propres. La régression complète V92–V99 totalise 244 tests verts. Un soak de 30 000 ticks couvre successivement les vingt secteurs sous Director's Cut.
