# Pack 18 — Économie, industrie et commerce
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| ECO-01 | Registre ressources et recettes fictives | H01 | Unités, provenance et conservation |
| ECO-02 | Extraction, raffinage et fabrication | ECO-01 | Stocks et temps de production |
| ECO-03 | Marchés régionaux et prix | G01 | Offre/demande bornées |
| ECO-04 | Contrats de fret et routes | GAL-06 | Livraison unique et pertes tracées |
| ECO-05 | Réquisitions militaires et budgets | M01 | Permissions et refus |
| ECO-06 | Agriculture et support colonial | BLD-07 | Production et consommation |
| ECO-07 | Automatisation synthétiques et drones | VEH-07 | Capacité et maintenance |
| ECO-08 | Commerce inter-factions et embargos | FAC-03 | Règles et conséquences |
| ECO-09 | Transactions et journal durable | H02 | Anti-rejeu et conservation |
## Prompt d'exécution
Réutiliser economy.mjs, entities.mjs, inventory.mjs et world-clock.mjs. Séparer crédits personnels, budget militaire, stocks locaux et cargaisons. Les recettes sont des abstractions de gameplay. Simuler production, consommation, pénuries, prix et fret hors écran avec limites et événements idempotents. Interdire duplication et soldes négatifs; tester transactions interrompues, rechargement et reprise.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.