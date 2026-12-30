# Pack 04 — Galaxie et systèmes stellaires
Appliquer le prompt maître et la norme V57; A01 préalable. Réutiliser spatial.mjs, galaxy.mjs, atlas.mjs, flight.mjs et world-clock.mjs. Ne pas remplacer les systèmes déjà valides.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| GAL-01 | Audit atlas Alien_Base, coordonnées, époques et routes | H01 | Sources, incertitudes, aucun emplacement inventé comme canon |
| GAL-02 | Génération déterministe étoiles, systèmes, planètes, lunes | GAL-01 | Seed/version stable, IDs uniques, tests de bornes |
| GAL-03 | Carte galactique interactive, filtres, balises et découverte | GAL-02,A02 | Navigation réelle, clavier/manette, sauvegarde |
| GAL-04 | Routes FTL, carburant, ETA, hypersommeil | GAL-03,H02 | Routes fermées, pénuries, reprise sans double débit |
| GAL-05 | Orbites, stations, épaves, anomalies et amarrage | GAL-02,D01 | Position relative, accès et retour même instance |
| GAL-06 | Trafic, flottes et événements hors écran | GAL-04,G01 | Déterminisme, budgets, absence de duplication |
| GAL-07 | Carte locale 3D et transition galaxie/système/astre | GAL-03,B01 | Sélection, zoom, précision et preuve navigateur |
## Prompt d'exécution
Auditer les modules existants et les sources Alien_Base. Prioriser LV-426, LV-223, Fiorina 161, Sevastopol, LV-895, Renaissance, Terre et Tantalus original, en distinguant lieux et astres. Respecter les coordonnées attestées; sinon ESTIMATED ou ORIGINAL. Générer les systèmes non documentés sans déplacer les sites historiques. Implémenter chaque ticket séparément, avec unités explicites, origine flottante, simulation orbitale bornée, route FTL validée et persistance. Ne pas assimiler FTL fictif à physique réelle. Comparer les résultats à la Bible Yautja et aux fonctions NMS sans copier assets. Livrer tests, captures réelles, mesures et rollback. Tous critères ouverts.