# V57 — Prompts atomiques
Chaque ligne est un ordre de travail à compléter avec le prompt maître et la norme. Statut initial A AUDITER, pas constat d'absence. Ne pas démarrer un ticket dont les dépendances ne sont pas validées. 
| ID | Travail | Dépendances | Preuve de sortie |
|---|---|---|---|
| A01 | Audit SHA, bible, Excel, assets, CI V55/V56, baseline historique et preview | — | Rapport réel, logs, erreurs et commandes reproductibles |
| A02 | Entrée SPEE facultative et cycle de vie | A01 | 20 alternances 2D/3D sans fuite ni modification save native |
| H01 | Snapshot Alien_Base filtré, Yautja AVP optionnel | A01 | Hash, provenance, droits, IDs et refus explicites |
| H02 | Consolidation sauvegarde V53 et registre V22 | A01 | Reprise transit/sol, anti-rejeu, migration, corruption et rollback |
| F01 | Raccord graphique Silent Colony V56 | A01 | Build Vite, navigateur, FPS/TPS, terminal visible, porte, extraction |
| F02 | Combat spatial et IA xéno | F01 | Contact visible, cadence réelle, visée/occlusion, navigation multisurface, test reprise |
| F03 | Colonie originale six secteurs | F02,H01 | Parcours complet, éclairage, audio, collisions, streaming |
| D01 | Cockpit et hangar USCM | A02,H01,H02 | Siège exclusif, même instance, entrée/sortie physique |
| D02 | Transport imbriqué croiseur/dropship/APC/Marine | D01,H02 | Registre acyclique, capacité, transfert atomique et reprise |
| B01 | Globe, géodésie et précision | A01 | Pôles, antiméridien, origine flottante, tests déterministes |
| C01 | Terrain et streaming prédictif | B01 | Collision avant accès, raccord LOD, annulation et budgets |
| D03 | Vol, orbite, rentrée, atterrissage et ascension | C01,D02 | Retour même vaisseau, reprise et preuve navigateur |
| E01 | Marine modulaire et équipement officiel | H01 | Planche multi-angle, rig, sockets, animations, droits et revue |
| G01 | Horloge, colonies, ruches, économie et flottes | H02 | Rattrapage borné, conservation, déterminisme et reprise |
| G02 | Construction, réseaux, terraformage | G01,C01 | Placement, énergie, support vital, évolution et sauvegarde |
| M01 | Carrière USCM, escouades, missions et conséquences | F03,G01 | Mission complète, promotion, blessures, extraction et règlement |
| J01 | QA GPU, accessibilité et non-régression | A01 | Mesures PC/mobile, p95/p99, mémoire, logs et rollback |
| J02 | Tranche verticale complète | A02,H02,D03,M01,J01 | Briefing→croiseur→orbite→sol→mission→retour→débriefing, reprise à chaque étape |
| X01 | Extensions transmedia et parité NMS | J02,H01 | Audit V16 et sources officielles, tickets atomiques et preuve par capacité |
