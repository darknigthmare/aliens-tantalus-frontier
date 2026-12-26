# Pack 29 — Sauvegardes universelles
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| SAV-01 | Audit schémas V21/V22/V53 | A01 | Contrats et incompatibilités |
| SAV-02 | État global versionné | ARC-04 | IDs, références et validation |
| SAV-03 | Transactions et journal durable | ECO-09 | Atomicité et anti-rejeu |
| SAV-04 | Migration et rollback | SAV-02 | Fixtures anciennes et corruption |
| SAV-05 | Checkpoints et reprise de transitions | SAV-03 | Transit, sol, extraction et transport |
| SAV-06 | Stockage local et quotas | SAV-02 | IndexedDB/OPFS selon mesures |
| SAV-07 | Synchronisation cloud facultative | SAV-03 | Conflits, authentification et isolation |
| SAV-08 | Export/import et secours | SAV-04 | Intégrité, refus et restauration |
| SAV-09 | Tests multi-écrivains et non-régression | SAV-07 | Concurrence et save 2D intacte |
## Prompt d'exécution
Réutiliser state.mjs, entities.mjs, ledger-storage.mjs, operation-save.mjs et world-clock.mjs. Unifier les états SPEE sans toucher aux sauvegardes 2D. Prévoir validation profonde, version, checksum, journal, migrations, quotas, sauvegarde de secours et transactions. Cloud facultatif, pas de secrets côté client; définir stratégie de conflit et contrôle d'accès avant activation. Tester panne, corruption, rejeu, concurrence et reprise.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback.