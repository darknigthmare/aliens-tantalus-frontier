# Pack 22 — Missions et campagnes
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| MIS-01 | Registre historique par œuvre | REF-07 | Sources et continuité |
| MIS-02 | Générateur de contrats par préconditions | FAC-05 | Seeds et objectifs accessibles |
| MIS-03 | Graphe objectifs et alternatives | F01 | Dépendances et refus |
| MIS-04 | Reconnaissance, sauvetage et extraction | SQD-03 | Preuves spatiales |
| MIS-05 | Épaves, recherche et anomalies | GAL-05 | Accès et retour |
| MIS-06 | Conséquences coloniales et diplomatiques | COL-07,FAC-04 | Événements persistants |
| MIS-07 | Récompenses et débriefing | ECO-09 | Règlement durable unique |
| MIS-08 | Campagnes historiques et relecture | MIS-01 | Séparation des saves |
| MIS-09 | Expéditions et missions longues | GAL-04 | Reprise à chaque étape |
## Prompt d'exécution
Réutiliser missions.mjs, scenario.mjs, operation.mjs et operation-save.mjs. Construire objectifs DAG, conditions d'entrée, alternatives, preuves d'accomplissement, extraction et règlement atomique. Préserver les campagnes 2D et distinguer reconstitution, alternative et original. Aucun objectif validé par simple bouton hors contexte. Tester échec partiel, abandon, reprise et récompense anti-rejeu.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.