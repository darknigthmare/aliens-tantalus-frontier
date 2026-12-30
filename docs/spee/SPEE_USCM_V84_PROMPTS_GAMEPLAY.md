# V84 — Prompts d'intégration gameplay
Douze lots initiaux, non tâches atomiques par identité. Modules observés V81; vérifier exports et dépendances V66 avant modification. Aucun runtime produit.
## Prompt maître
Lire BIBLE_SPEE_USCM.md, V57, V66, V79, V81–83. Auditer A01/H01 avant édition. Réutiliser les modules existants, ne pas créer de moteur parallèle. Séparer simulation autoritaire et présentation. Connecter assets admis par ID/variante/hash. Garantir transactions atomiques, sauvegardes versionnées, reprise, permissions et simulation hors écran. Tester chaque contrat puis boucle complète USCM sur navigateur réel. Préserver jeu 2D et DLC. Rapporter SHA, fichiers, tests, mesures et blocages. Aucun merge ni déploiement sans autorisation.
## GP84-01 — Entrée SPEE et isolation 2D
**Modules à inspecter :** state, operation-save, renderer (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Entrée optionnelle lazy, retour menu, sauvegardes distinctes, récupération erreur GPU. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Jeu historique inchangé; démarrage et retour testés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-02 — Atlas et voyage spatial
**Modules à inspecter :** atlas, galaxy, spatial, flight (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Sélection destination, transit FTL fictif, cockpit, orbite, annulation et reprise. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Pas de double consommation; position et destination persistantes. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-03 — Atterrissage et transport imbriqué
**Modules à inspecter :** flight, vehicles, entities, terrain (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Dropship, APC, occupants, cargo, passage orbite-sol et extraction. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Parentage acyclique, transfert atomique, aucune duplication. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-04 — Exploration FPS/TPS
**Modules à inspecter :** marine, collision, navigation, deck-session (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Déplacement, caméra, portes, échelles, interactions, EVA selon profil. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Collisions, changement caméra et reprise vérifiés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-05 — Carrière USCM
**Modules à inspecter :** squad, vitals, missions, inventory (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Recrutement, qualifications, affectations, promotions et réquisitions selon sources. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Permissions et progression persistantes; pas de grade canon inventé. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-06 — Escouades et commandement
**Modules à inspecter :** squad, navigation, vitals, operation (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Ordres, formations, assistance, vue tactique et passage contrôle direct. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Même état autoritaire entre vues; ordres invalides rejetés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-07 — Combat et détection
**Modules à inspecter :** combat, inventory, xeno-ai, vitals (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Combat fictif, tracker, équipement, stress, dégâts et effets synchronisés. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Événements uniques, cooldowns et contacts indépendants du rendu. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-08 — Ruches et écologie
**Modules à inspecter :** hive, xeno-ai, world-clock (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Population abstraite, territoires, transitions multi-surfaces et infestation fictive. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Conservation des cohortes, reprise hors écran, budgets bornés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-09 — Colonies et construction
**Modules à inspecter :** construction, compartments, atmosphere, economy (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Modules, réseaux, énergie, accès, production et pannes. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Pas de chevauchement invalide, services cohérents, sauvegarde. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-10 — Factions, équipages et économie
**Modules à inspecter :** economy, entities, world-clock, catalog (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Contrats, relations directionnelles, routines, compagnons et flottes. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Transactions atomiques, identités uniques, permissions vérifiées. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-11 — Missions et campagnes
**Modules à inspecter :** missions, scenario, operation, colony-session (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Briefing, objectifs, extraction, récompenses, conséquences et campagnes historiques séparées. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Objectifs et récompenses idempotents; échec et reprise testés. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## GP84-12 — Vertical slice et QA
**Modules à inspecter :** operation-save, scenario, colony-session, renderer (src/spee/core ou rendering, extension .mjs). Vérifier chemins et API avant édition.
**Prompt :** appliquer le prompt maître ci-dessus. Relier boucle complète avec assets admis; tester navigateur et appareils réels. Réserver fichiers, définir contrat et fixtures, intégrer par petits changements, tester cas nominal, erreur, annulation et reprise. **Acceptation :** Preuves de bout en bout, mesures p95, non-régression 2D et rollback. Fournir preuves, SHA et limitations; aucun label jouable sans exécution réelle.

## Ordre proposé
01 puis 02–04; 05–10 après contrats concernés; 11 après intégration nécessaire; 12 après preuves. Ne remplace pas le graphe V66. Aucun test exécuté.
