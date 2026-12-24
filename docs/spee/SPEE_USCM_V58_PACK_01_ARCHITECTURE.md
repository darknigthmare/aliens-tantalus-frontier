# Pack 01 — Architecture et cohabitation
Appliquer le prompt maître et la norme V57 à chaque ticket. A01 validé avant toute implémentation.
| ID | Travail | Dépendance | Acceptation |
|---|---|---|---|
| ARC-01 | Inventaire routes, entrées, saves, modes et feature flags réels | A01 | Cartographie avec SHA et baseline |
| ARC-02 | Entrée SPEE facultative lazy-loaded | ARC-01 | 2D défaut, retour menu, aucun import 3D au démarrage 2D |
| ARC-03 | Cycle de vie session et renderer | ARC-02 | Annulation RAF, listeners, workers, GPU; 20 alternances mesurées |
| ARC-04 | Contrats communs ID, unités, événements, temps | ARC-01 | Tests compatibilité et refus, pas de duplication |
| ARC-05 | Persistance V22/V53, migrations et anti-rejeu | ARC-04 | Reprise et rollback, save 2D empreinte inchangée |
| ARC-06 | Diagnostics, erreurs et fallback | ARC-03 | Context loss, erreur chargement, retour sûr |
Prompt : auditer src/spee et tools/spee-preview avant modification; isoler le graphe d'import, injecter les services, conserver IDs et modes. Ne pas migrer de moteur sans justification. Livrer diff, tests Node et navigateur, mesures mémoire et preuve de non-régression. Chaque ligne est un lot distinct. Tous critères ouverts.