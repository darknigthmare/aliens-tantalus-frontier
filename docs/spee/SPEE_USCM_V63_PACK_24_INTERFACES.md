# Pack 24 — HUD, interfaces et expérience utilisateur
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| UI-01 | Design system CRT et variantes officielles | REF-05 | Références et lisibilité |
| UI-02 | HUD FPS/TPS et motion tracker | EQP-05 | État réel, hors champ |
| UI-03 | Carte tactique et ordres | SQD-08 | Sélection et refus |
| UI-04 | Atlas et navigation | GAL-03 | Filtres et itinéraires |
| UI-05 | Inventaire, armurerie et carrière | EQP-04,USCM-05 | Permissions et état |
| UI-06 | Terminaux de vaisseau et colonie | COL-06 | Interactions physiques |
| UI-07 | Sauvegardes, menus et retour 2D | ARC-05 | Isolation et erreurs |
| UI-08 | Accessibilité clavier, manette et tactile | A02 | Navigation, contraste et remapping |
| UI-09 | Localisation FR/EN et diagnostics | J01 | Textes, unités et logs |
## Prompt d'exécution
Auditer UI native avant intégration. Créer un design system rétrofuturiste Alien avec profils par œuvre, HUD lisible, CRT optionnel et interfaces diégétiques. Les données affichées proviennent du runtime, jamais d'un état parallèle. Prévoir navigation clavier/manette/tactile, sous-titres, contraste, réduction flash et remapping. Tester petits écrans, erreurs, sauvegardes et retour au jeu 2D.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.