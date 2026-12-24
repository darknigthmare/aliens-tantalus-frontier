# V66 — Registre consolidé lot 1
Extraction des annexes réelles, tickets principaux et packs 01–08. Statut A AUDITER.
| ID | Travail | Dépendances | Preuve | Source |
|---|---|---|---|---|
| A01 | Audit SHA, bible, Excel, assets, CI V55/V56, baseline historique et preview | — | Rapport réel, logs, erreurs et commandes reproductibles | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| A02 | Entrée SPEE facultative et cycle de vie | A01 | 20 alternances 2D/3D sans fuite ni modification save native | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| H01 | Snapshot Alien_Base filtré, Yautja AVP optionnel | A01 | Hash, provenance, droits, IDs et refus explicites | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| H02 | Consolidation sauvegarde V53 et registre V22 | A01 | Reprise transit/sol, anti-rejeu, migration, corruption et rollback | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| F01 | Raccord graphique Silent Colony V56 | A01 | Build Vite, navigateur, FPS/TPS, terminal visible, porte, extraction | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| F02 | Combat spatial et IA xéno | F01 | Contact visible, cadence réelle, visée/occlusion, navigation multisurface, test reprise | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| F03 | Colonie originale six secteurs | F02,H01 | Parcours complet, éclairage, audio, collisions, streaming | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| D01 | Cockpit et hangar USCM | A02,H01,H02 | Siège exclusif, même instance, entrée/sortie physique | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| D02 | Transport imbriqué croiseur/dropship/APC/Marine | D01,H02 | Registre acyclique, capacité, transfert atomique et reprise | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| B01 | Globe, géodésie et précision | A01 | Pôles, antiméridien, origine flottante, tests déterministes | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| C01 | Terrain et streaming prédictif | B01 | Collision avant accès, raccord LOD, annulation et budgets | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| D03 | Vol, orbite, rentrée, atterrissage et ascension | C01,D02 | Retour même vaisseau, reprise et preuve navigateur | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| E01 | Marine modulaire et équipement officiel | H01 | Planche multi-angle, rig, sockets, animations, droits et revue | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| G01 | Horloge, colonies, ruches, économie et flottes | H02 | Rattrapage borné, conservation, déterminisme et reprise | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| G02 | Construction, réseaux, terraformage | G01,C01 | Placement, énergie, support vital, évolution et sauvegarde | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| M01 | Carrière USCM, escouades, missions et conséquences | F03,G01 | Mission complète, promotion, blessures, extraction et règlement | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| J01 | QA GPU, accessibilité et non-régression | A01 | Mesures PC/mobile, p95/p99, mémoire, logs et rollback | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| J02 | Tranche verticale complète | A02,H02,D03,M01,J01 | Briefing→croiseur→orbite→sol→mission→retour→débriefing, reprise à chaque étape | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| X01 | Extensions transmedia et parité NMS | J02,H01 | Audit V16 et sources officielles, tickets atomiques et preuve par capacité | [Annexe](SPEE_USCM_V57_TICKETS_CODEX.md) |
| ARC-01 | Inventaire routes, entrées, saves, modes et feature flags réels | A01 | Cartographie avec SHA et baseline | [Annexe](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md) |
| ARC-02 | Entrée SPEE facultative lazy-loaded | ARC-01 | 2D défaut, retour menu, aucun import 3D au démarrage 2D | [Annexe](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md) |
| ARC-03 | Cycle de vie session et renderer | ARC-02 | Annulation RAF, listeners, workers, GPU; 20 alternances mesurées | [Annexe](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md) |
| ARC-04 | Contrats communs ID, unités, événements, temps | ARC-01 | Tests compatibilité et refus, pas de duplication | [Annexe](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md) |
| ARC-05 | Persistance V22/V53, migrations et anti-rejeu | ARC-04 | Reprise et rollback, save 2D empreinte inchangée | [Annexe](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md) |
| ARC-06 | Diagnostics, erreurs et fallback | ARC-03 | Context loss, erreur chargement, retour sûr | [Annexe](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md) |
| REF-01 | Auditer schémas, exports, licences, SHA des bases | A01 | Inventaire sourcé, aucune donnée privée exposée | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| REF-02 | Snapshot Alien_Base filtré et versionné | REF-01 | Hash, export reproductible, refus des entrées non admises | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| REF-03 | Adaptateur catalog.mjs et bridge natif | REF-02 | IDs stables, stats locales, variantes non fusionnées | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| REF-04 | AVP opt-in via Yautja_Base | REF-03 | Désactivation par défaut, tests de séparation | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| REF-05 | Registre assets par œuvre/édition/scène/page | REF-01 | Provenance, droits, angles, statut, hash | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| REF-06 | Pipeline GLB/PBR/rig/animations/audio | REF-05 | Validation technique, comparaison multi-angle, revue humaine | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| REF-07 | Audit manquants transmedia | REF-03,REF-05 | Matrice film/série/jeu/DLC/comic/roman/guide/NECA/Kenner, lacunes explicites | [Annexe](SPEE_USCM_V58_PACK_02_REFERENTIELS.md) |
| GPU-01 | Baseline WebGL2/WebGPU, profils matériel | A01 | FPS médian, p95/p99, mémoire, draw calls, temps chargement | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-02 | Frustum/horizon/backface/occlusion/portal culling | GPU-01 | Tests faux négatifs, preuve visuelle, simulation indépendante | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-03 | LOD/HLOD/impostors/instancing/batching | GPU-02 | Hystérésis, silhouette préservée, comparaison avant/après | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-04 | Streaming mapping, quadtree, cache, workers, annulation | GPU-01 | Budgets RAM/GPU, parent fallback, collision prête | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-05 | PBR/HDR/IBL, GI Lumen-like, ombres adaptatives | GPU-01 | Captures réelles, fallback et coût mesuré | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-06 | Atmosphère Rayleigh/Mie, météo, volumétriques | GPU-05 | Cohérence orbite/sol, options flash et qualité | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-07 | Oceanology-like FFT, flottabilité, submersion | GPU-04,GPU-05 | Raccord côtes, vagues, physique et fallback | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-08 | High-poly proche, meshopt/KTX2, streaming géométrie | GPU-03,GPU-04 | Budget mémoire, qualité et temps décodage | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-09 | Animation LOD, IK, audio spatial, particules | GPU-03 | Profil CPU/GPU, accessibilité et nettoyage | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GPU-10 | Robustesse GPU et session longue | GPU-02,GPU-04 | Context/device loss, reprise, absence de fuite mesurée | [Annexe](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) |
| GAL-01 | Audit atlas Alien_Base, coordonnées, époques et routes | H01 | Sources, incertitudes, aucun emplacement inventé comme canon | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| GAL-02 | Génération déterministe étoiles, systèmes, planètes, lunes | GAL-01 | Seed/version stable, IDs uniques, tests de bornes | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| GAL-03 | Carte galactique interactive, filtres, balises et découverte | GAL-02,A02 | Navigation réelle, clavier/manette, sauvegarde | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| GAL-04 | Routes FTL, carburant, ETA, hypersommeil | GAL-03,H02 | Routes fermées, pénuries, reprise sans double débit | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| GAL-05 | Orbites, stations, épaves, anomalies et amarrage | GAL-02,D01 | Position relative, accès et retour même instance | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| GAL-06 | Trafic, flottes et événements hors écran | GAL-04,G01 | Déterminisme, budgets, absence de duplication | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| GAL-07 | Carte locale 3D et transition galaxie/système/astre | GAL-03,B01 | Sélection, zoom, précision et preuve navigateur | [Annexe](SPEE_USCM_V59_PACK_04_GALAXIE.md) |
| PLN-01 | Profils d'astres, gravité, dimensions et provenance | GAL-01 | Unités, sources, paramètres estimés signalés | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-02 | Cube-sphère, relief et tuiles multi-LOD | PLN-01,B01 | Coutures, pôles, précision, normales et UV | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-03 | Biomes, géologie, cratères et distribution minérale | PLN-02 | Seeds stables, transitions, cohérence altitude/climat | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-04 | Grottes, sous-sols, ruines et intérieurs | PLN-03 | Accès physique, collisions et reprise | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-05 | Faune, flore, colonies et sites authored | PLN-03,H01 | Provenance, densités bornées, aucun écrasement historique | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-06 | Déformation locale, extraction et construction | PLN-02,H02 | Deltas persistants, rollback, collision mise à jour | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-07 | Streaming stratosphère-sol et déplacement rapide | PLN-02,C01 | Parent fallback, collision avant accès, budgets mesurés | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| PLN-08 | Cartographie et découverte planétaire | PLN-05,GAL-07 | Carte, balises, régions découvertes conservées | [Annexe](SPEE_USCM_V59_PACK_05_PLANETES.md) |
| ATM-01 | Profil pression, composition, température et gravité | PLN-01 | Unités, valeurs documentées/estimées séparées | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-02 | Diffusion Rayleigh/Mie et ciel orbital/sol | ATM-01,GPU-05 | Transitions, comparaison visuelle, fallback | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-03 | Nuages volumétriques, brouillard et cycle jour/nuit | ATM-02 | Ombres, continuité, coût GPU mesuré | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-04 | Météo régionale déterministe, saisons, vent | ATM-01,G01 | Reprise, cohérence régionale et hors écran | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-05 | Pluie, neige, poussière, wetness et accumulation | ATM-03,ATM-04 | Transitions, matériaux, accessibilité | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-06 | Dangers environnementaux et protection Marine | ATM-04,H02 | Exposition, oxygène, équipement, refus et tests | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-07 | Dépressurisation, sas, ventilation et support vital | ATM-01,ARC-04 | Conservation gaz, portes, reprise, limites du modèle | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| ATM-08 | Terraformage progressif | ATM-04,G02 | Ressources, durée, effets bornés et persistants | [Annexe](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md) |
| OCN-01 | Registre liquides, niveaux, bassins et propriétés | PLN-01 | Provenance, unités, profils distincts | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-02 | Océan FFT ou spectre équivalent, cascades et LOD | OCN-01,GPU-04 | Raccord horizon/côtes, budgets GPU | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-03 | Réfraction, absorption, caustiques, écume et sillages | OCN-02,GPU-05 | Captures réelles, fallback | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-04 | Marées, courants et météo marine | OCN-02,ATM-04 | Cohérence temporelle et reprise | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-05 | Nage, plongée, oxygène et pression fictive | OCN-01,ATM-06 | Transitions sol/eau, collisions, sauvegarde | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-06 | Flottabilité multipoints, navires et submersibles | OCN-04,D02 | Stabilité, tangage/roulis, embarquement | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-07 | Fonds marins, grottes, stations et organismes | OCN-05,PLN-04,H01 | Navigation, provenance et exploration | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| OCN-08 | Rivières, cascades, lave et liquides extraterrestres | OCN-01,PLN-03 | Matériaux distincts, simulation locale bornée | [Annexe](SPEE_USCM_V59_PACK_07_OCEANS.md) |
| SHP-01 | Audit classes et variantes | H01 | Sources et dimensions | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-02 | Coques et composants | D01 | Identité et dégâts persistants | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-03 | Cockpits FPS/TPS | D01 | Siège exclusif et commandes | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-04 | Hangars, sas et hypersommeil | ATM-07 | Parcours et pression | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-05 | Vol 6DOF | GAL-04 | Inertie et carburant | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-06 | Amarrage et rentrée | D03 | Retour même instance | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-07 | Chantier naval | G01 | Coûts et compatibilité | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |
| SHP-08 | Flottes et équipages | GAL-06 | Simulation bornée | [Annexe](SPEE_USCM_V60_PACK_08_VAISSEAUX.md) |