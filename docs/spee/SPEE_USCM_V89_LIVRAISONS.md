# V89 — Plan de livraison par versions jouables
Versions proposées du module SPEE, indépendantes du versionnage historique Tantalus. Pas de date ni engagement de publication. Les tickets cités sont des points d'entrée, non listes exhaustives de prérequis; appliquer graphe V66/V86 et fiches V88.

## SPEE 0.1 — Fondations
**Tickets repères :** A01,A02,H01,H02.
**Périmètre :** Entrée optionnelle, référentiel filtré, sauvegarde distincte.
**Porte de sortie :** 20 alternances 2D/3D, baseline historique et reprise.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.2 — Vaisseau principal
**Tickets repères :** D01,D02.
**Périmètre :** Cockpit, compartiments, portes et transport imbriqué.
**Porte de sortie :** Parcours intérieur, transfert atomique et sauvegarde.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.3 — Galaxie
**Tickets repères :** B01,D03.
**Périmètre :** Atlas, navigation, orbite et transit fictif.
**Porte de sortie :** Voyage aller-retour, coordonnées et consommation idempotente.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.4 — Surface
**Tickets repères :** C01,E01.
**Périmètre :** Terrain, atterrissage, Marine et transport.
**Porte de sortie :** Transition orbite-sol, collision, streaming et reprise.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.5 — Silent Colony
**Tickets repères :** F01,F02,F03,J02.
**Périmètre :** Boucle briefing-déploiement-objectifs-extraction-retour.
**Porte de sortie :** Parcours navigateur réel de bout en bout.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.6 — Escouades et combat
**Tickets repères :** F02,E01,M01.
**Périmètre :** FPS/TPS/tactique, équipement et progression initiale.
**Porte de sortie :** État partagé, ordres, blessures et sauvegarde.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.7 — Monde dynamique
**Tickets repères :** G01.
**Périmètre :** Ruches, colonies, horloge et simulation distante.
**Porte de sortie :** Reprise hors écran, cohortes et événements cohérents.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.8 — Construction et économie
**Tickets repères :** G02,G01.
**Périmètre :** Bases, réseaux, ressources, factions.
**Porte de sortie :** Transactions, permissions et pannes testées.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 0.9 — Carrière et extension
**Tickets repères :** M01,X01.
**Périmètre :** Qualifications, missions, flottes et destinations.
**Porte de sortie :** Progression persistante et couverture déclarée.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 1.0 — Version principale
**Tickets repères :** J01,J02.
**Périmètre :** Périmètre USCM validé et stabilisé.
**Porte de sortie :** V85, benchmarks réels, droits, non-régression et revue.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 1.x — Extensions historiques
**Tickets repères :** X01.
**Périmètre :** Contenus transmedia admis par lots.
**Porte de sortie :** Variantes et continuités séparées, preuve par contenu.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## SPEE 2.0 — AVP facultatif
**Tickets repères :** X01.
**Périmètre :** Extensions Yautja et rencontres compatibles.
**Porte de sortie :** Opt-in, snapshots filtrés et non-régression Alien.
**Livraison :** build isolé, manifeste des assets admis, SHA, notes de version, tests réels, sauvegarde/migration et rollback. Si une porte échoue, rester en preview; aucun déploiement sans autorisation.

## Politique de livraison
A01 avant toute production; les versions ne sont pas un ordre alternatif aux dépendances. Silent Colony peut être démontrée avec assets originaux autorisés avant couverture transmedia, sans certification 1:1 fictive. Préserver 2D et DLC; feature flag désactivable, sauvegardes séparées. Version 1.0 certifie uniquement le périmètre déclaré, pas l'intégralité des 791 notices. Extensions facultatives et droits vérifiés. Aucun runtime, build ou test exécuté dans V89.
