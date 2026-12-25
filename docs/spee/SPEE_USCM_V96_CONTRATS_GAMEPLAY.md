# V96 — Contrats d'intégration gameplay
12 lots GP84 conservés, non nouveaux tickets. Champs ci-dessous proposés comme contrats conceptuels, pas exports existants; inspecter API et schémas A01 avant modification. Simulation autoritaire indépendante du rendu, préserver 2D/DLC. Aucun runtime exécuté.

## GP84-01 — Entrée SPEE et isolation 2D
**Modules à inspecter :** state, operation-save, renderer (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Entrée optionnelle lazy, retour menu, sauvegardes distinctes, récupération erreur GPU. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Jeu historique inchangé; démarrage et retour testés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Entrée/fermeture :** SessionID, mode, lifecycle, save namespace. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Démarrage, retour, erreur GPU, 20 alternances; sauvegarde 2D inchangée. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-02 — Atlas et voyage spatial
**Modules à inspecter :** atlas, galaxy, spatial, flight (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Sélection destination, transit FTL fictif, cockpit, orbite, annulation et reprise. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Pas de double consommation; position et destination persistantes. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Transit :** ShipID, origin, destination, route, fuel, eventID. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Route invalide, annulation, reprise et événement répété sans double débit. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-03 — Atterrissage et transport imbriqué
**Modules à inspecter :** flight, vehicles, entities, terrain (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Dropship, APC, occupants, cargo, passage orbite-sol et extraction. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Parentage acyclique, transfert atomique, aucune duplication. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Transport :** EntityID, parentID, seatID, cargo, revision. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Cycle refusé, transfert atomique, occupant unique, reprise après interruption. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-04 — Exploration FPS/TPS
**Modules à inspecter :** marine, collision, navigation, deck-session (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Déplacement, caméra, portes, échelles, interactions, EVA selon profil. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Collisions, changement caméra et reprise vérifiés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Exploration :** ActorID, position, frame, camera, interaction. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Collision, porte fermée, changement FPS/TPS, reprise position. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-05 — Carrière USCM
**Modules à inspecter :** squad, vitals, missions, inventory (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Recrutement, qualifications, affectations, promotions et réquisitions selon sources. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Permissions et progression persistantes; pas de grade canon inventé. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Carrière :** MarineID, qualification, assignment, permission, rankRef. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Promotion idempotente, permission refusée, qualification persistante. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-06 — Escouades et commandement
**Modules à inspecter :** squad, navigation, vitals, operation (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Ordres, formations, assistance, vue tactique et passage contrôle direct. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Même état autoritaire entre vues; ordres invalides rejetés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Escouade :** SquadID, memberIDs, orderID, formation, revision. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Ordre invalide, membre indisponible, passage tactique/direct sans duplication. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-07 — Combat et détection
**Modules à inspecter :** combat, inventory, xeno-ai, vitals (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Combat fictif, tracker, équipement, stress, dégâts et effets synchronisés. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Événements uniques, cooldowns et contacts indépendants du rendu. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Combat fictif :** ActorID, equipmentID, actionID, cooldown, hitEvent. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Équipement absent, cooldown, événement répété, détection indépendante du rendu. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-08 — Ruches et écologie
**Modules à inspecter :** hive, xeno-ai, world-clock (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Population abstraite, territoires, transitions multi-surfaces et infestation fictive. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Conservation des cohortes, reprise hors écran, budgets bornés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Ruches :** HiveID, cohort, sector, tick, eventID. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Conservation des cohortes selon règles fictives, simulation distante bornée, reprise déterministe. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-09 — Colonies et construction
**Modules à inspecter :** construction, compartments, atmosphere, economy (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Modules, réseaux, énergie, accès, production et pannes. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Pas de chevauchement invalide, services cohérents, sauvegarde. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Colonies :** SiteID, buildingID, network, stock, revision. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Chevauchement refusé, panne réseau, transaction et sauvegarde. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-10 — Factions, équipages et économie
**Modules à inspecter :** economy, entities, world-clock, catalog (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Contrats, relations directionnelles, routines, compagnons et flottes. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Transactions atomiques, identités uniques, permissions vérifiées. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Factions :** FactionID, relation, contractID, ledger, crewID. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Permission refusée, double transaction, affectation unique, évolution hors écran. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-11 — Missions et campagnes
**Modules à inspecter :** missions, scenario, operation, colony-session (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Briefing, objectifs, extraction, récompenses, conséquences et campagnes historiques séparées. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Objectifs et récompenses idempotents; échec et reprise testés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Missions :** MissionID, objectiveID, state, settlementID. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Objectif invalide, échec, extraction partielle, récompense unique et reprise. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## GP84-12 — Vertical slice et QA
**Modules à inspecter :** operation-save, scenario, colony-session, renderer (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Relier boucle complète avec assets admis; tester navigateur et appareils réels. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Preuves de bout en bout, mesures p95, non-régression 2D et rollback. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

**Contrat proposé — Vertical slice :** SessionID, missionID, snapshot, evidence. Identifier types, invariants, propriétaire de l'état, commandes, événements, erreurs et migrations selon API réelle. Vérifier dépendances V66/V79 et réserver fichiers. **Tests spécifiques :** Parcours navigateur complet, erreur/reprise, tests 2D, mesures V06 et preuves V85. Ajouter fixtures reproductibles, cas nominal et erreurs; exécuter tests disponibles et parcours navigateur si applicable. Livrer diff minimal, SHA, commandes, résultats bruts, captures, écarts et rollback. Aucun PASS sans preuve, aucun merge ni déploiement.

## Invariants transverses
Identité unique, parentage acyclique, transactions atomiques, événements idempotents, révisions et sauvegardes versionnées, reprise, permissions, simulation hors écran indépendante du culling. Les champs proposés ne doivent pas imposer une migration inutile. V98 qualifiera dépendances fines. Aucun test ni gameplay produit.
