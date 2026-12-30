# Pack 30 — Optimisation, tests et livraison
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| QA-01 | Baseline CI V55/V56 et historique | A01 | Logs et codes retour |
| QA-02 | Tests unitaires et intégration | QA-01 | Invariants et couverture |
| QA-03 | Build Vite et navigateur | F01 | Captures et parcours réel |
| QA-04 | Tests de transitions et cohabitation | A02,H02 | 20 alternances et reprise |
| QA-05 | Profil GPU/CPU PC et mobile | GPU-01 | FPS, p95/p99, mémoire |
| QA-06 | Stress tests populations et streaming | AI-07,GPU-04 | Budgets et stabilité |
| QA-07 | Accessibilité et compatibilité | UI-08 | Clavier, manette, tactile |
| QA-08 | Audit droits et fidélité | HIS-08 | Registre et revue |
| QA-09 | Sécurité, sauvegardes et rollback | SAV-09 | Tests et procédures |
| QA-10 | Tranche verticale et dossier livraison | J02 | Preuves complètes, autorisation |
## Prompt d'exécution
Exécuter les tests réellement, distinguer échec, non exécuté et réussite. Mesurer sur appareils identifiés, pas seulement DOM simulé. Vérifier 2D, DLC, SPEE, transitions, ressources GPU, sauvegardes et droits. Les objectifs 60 FPS PC/30 mobile sont expérimentaux. Livrer rapport SHA, commandes, logs, captures, écarts, rollback et décision de revue. Aucun merge ni déploiement sans autorisation.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback.