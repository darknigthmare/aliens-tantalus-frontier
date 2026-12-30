# Pack 09 — Véhicules et dropships
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| VEH-01 | Audit M577, UD-4, P-5000 | H01 | Vues et droits |
| VEH-02 | Conduite et suspension | C01 | Freinage et collision |
| VEH-03 | Pilotage dropship | D03 | Atterrissage et reprise |
| VEH-04 | Transport imbriqué | D02,H02 | Acyclicité et transfert atomique |
| VEH-05 | Occupants et sièges | D02 | Exclusivité |
| VEH-06 | Fret et Power Loader | D02 | Conservation |
| VEH-07 | Drones et véhicules civils | H01 | Profils distincts |
| VEH-08 | Garages et maintenance | G01 | Coûts et état |
## Prompt d'exécution
Réutiliser vehicles.mjs, entities.mjs, collision.mjs et flight.mjs. Raccorder le registre unique croiseur→dropship→APC→Marine. Mesurer streaming rapide, LOD, IK roues et occupants.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.