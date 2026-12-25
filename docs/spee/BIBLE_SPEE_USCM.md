# ALIENS: Tantalus Frontier — SPEE USCM
Statut : proposition de conception, aucun runtime livré. 2026-12-24.

## Objectif
Mode 3D spatial et terrestre parallèle au metroidvania existant, USCM en faction principale. Ne supprimer aucun mode, chapitre, DLC ni sauvegarde. Réutiliser les mécanismes génériques du SPEE Yautja, pas son identité de chasseur. Les autres factions restent simulées; extensions jouables séparées possibles.

## Sources et audit préalable obligatoire
- https://github.com/darknigthmare/alien_base/blob/main/README.md : registre historique et registre entities/bindings, snapshots versionnés, export-registry-snapshot.mjs, provenance et stats propres au jeu. Dépôt privé : aucune donnée privée brute, URL d'accès ou clé dans le client ou dépôt public. Export autorisé et filtré seulement.
- https://github.com/darknigthmare/Yautja_Base/blob/main/README.md : exports verified/licensed/full, liens Alien, identités stables, références AVP optionnelles.
- https://github.com/darknigthmare/yautja-la-longue-chasse/pull/476 : réserves continues, relief, IA, session, extraction.
- PR 477–484 du même dépôt : rites (à remplacer), présence, blessures, déplacement vertical, physique secondaire, arène, matériaux/LOD, atmosphère et étoiles. PR ouvertes et empilées : ne pas considérer main comme équivalent à leur contenu. Auditer leurs dépendances, commits, fichiers, tests, bibles et PR SPEE ultérieures avant portage. La liste n'est pas exhaustive.
- https://freeleaguepublishing.com/games/alien/ ; https://freeleaguepublishing.com/shop/alien-rpg-2/colonial-marines-operations-manual/ : cadre de campagne et références à dépouiller, pas de copie des livres.
- Tantalus : README.md indisponible à la lecture initiale. Inspecter arborescence, package, routes, moteur, sauvegardes, bibles, branches et PR avant tout changement runtime. Produire matrice source/ref/path/symbol/test/licence/portabilité/statut. Ne pas inventer les chemins existants.

## Boucle principale
Briefing -> préparation escouade et cargaison -> carte stellaire -> transit FTL/hypersommeil -> orbite -> reconnaissance -> descente en dropship -> APC/patrouille -> objectif -> extraction -> décontamination -> rapport, soins, réparations, promotion. Le joueur peut explorer hors mission; le monde continue à évoluer à une granularité simulée. Échec, abandon et décès ont des conséquences configurables; aucun blocage définitif de la campagne 2D.

## Architecture cible (chemins proposés, à adapter après audit)
- spee/core : seed, horloge, unités SI, coordonnées locales/origin rebasing, streaming, LOD, collision, navigation, sauvegarde, événements.
- spee/space : atlas, systèmes, orbites, atmosphères, vol, FTL, docking, trafic, stations.
- spee/surface : terrain déterministe, biomes, météo, structures, véhicules, intérieur, sous-sol.
- spee/uscm : escouade, ordres, équipement, soins, logistique, missions, carrière.
- spee/hive : cycle biologique, perception, population, infestation, comportements par caste.
- spee/content : adaptateurs de snapshots, registre de provenance, variantes par œuvre/époque, assets.
- spee/ui : HUD rétrofuturiste, carte, terminaux, options, accessibilité.
Séparer simulation et rendu. Interfaces proposées WorldSeed, EntityRef, SectorState, MissionState, CrewState, ShipState, HiveState, SaveEnvelope. Pas de dépendance circulaire entre core et factions. Feature flag désactivable; chargement paresseux. Sauvegarde SPEE séparée et versionnée, migration testée, retour 2D sans perte. Échanges 2D/3D explicites et transactionnels.

## Monde
Atlas hiérarchique galaxie/secteur/système/astre/région/structure/pièce. Coordonnées fictionnelles distinctes des données astronomiques réelles. Core Systems, Outer Veil, Frontier, zones contestées. Planètes, lunes, astéroïdes, anneaux, stations, épaves, colonies, mines, terraformeurs, laboratoires, ruines. Chaque monde a gravité, pression, température, composition atmosphérique, cycle jour/nuit, météo, ressources, faction, trafic, population, contamination. Génération par seed + version; conserver les modifications par delta. Les lieux nommés sont des zones authored prioritaires sur le procédural. LV-426/Hadley's Hope, LV-223, Fiorina 161, Sevastopol, LV-895, Renaissance, Terre, Tantalus, Planet 4 et Origae-6 : vérifier dates, disponibilité et géographie; ne pas mélanger événements incompatibles. Mode historique/scénarios séparés de la chronologie libre.

## Vaisseaux et véhicules
Conestoga/Sulaco, Nostromo, Prometheus, Covenant, autres classes du registre; UD-4 Cheyenne, M577 APC, P-5000 Power Loader, véhicules scientifiques et industriels. Extérieur et intérieur cohérents, dimensions sourcées ou marquées interprétées, cockpit, sièges, sas, hangar, armurerie, infirmerie, hypersommeil, réacteur, soutes, maintenance, alimentation et pression par compartiment. Navigation, carburant, avaries, réparation, arrimage, abordage, EVA, récupération, remorquage. Transitions sol/orbite sans écran lorsque réalisable; fallback explicite. Pas de téléportation silencieuse. Les classes distinctes ont géométrie, fonctions et animations propres.

## USCM
Classes : fusilier, chef d'escouade, smartgunner, médecin, technicien, pilote, reconnaissance, synthétique de soutien. Personnalisation morphologie, uniforme, armure, casque, marquages, sacs, accessoires, équipement par époque. Escouade persistante : compétences, fatigue, stress, blessures, loyauté, expérience, décès et remplacement. Ordres suivre/tenir/regrouper/interagir/évacuer; IA de couverture et navigation multi-niveaux. Caméra première et troisième personne proposées. M41A, M56, lance-flammes, armes secondaires, détecteur de mouvement, lampes, tourelles et outils : variantes référencées, animation, son, VFX, munitions et état. Stats de gameplay locales, jamais déclarées canon. Soins localisés, armure, oxygène, stress, contamination, infirmerie. Grade, habilitations, décorations, discipline, rapport et choix narratifs.

## Xénomorphes et autres organismes
Registre par œuvre : œuf, facehugger, chestburster, adulte, drone/warrior, runner, reine, variantes de jeux et hybrides selon leur continuité. Hôtes et stades persistants, nids, résine, cocons, expansion de ruche, déplacements murs/plafonds/conduits, perception bruit et proximité, embuscades, retrait, réactions aux dégâts, sang acide simulé dans le jeu. Ne pas fusionner toutes les castes en canon unique. Pathogène et organismes Prometheus/Covenant distincts. Synthétiques, humains, Ingénieurs, Yautja optionnels AVP, autres espèces sourcées. Rencontres rares et écologie crédible; pas de xénomorphes sur toutes les planètes.

## Factions et missions
United Americas/USCM, Weyland-Yutani, Seegson selon époque, UPP, Three World Empire, colons, mercenaires, pirates, scientifiques, synthétiques. Réputation distincte par faction, commerce, contrats, embargo, territoires, conflits, évacuations. Missions : signal perdu, sauvetage, reconnaissance, escorte, défense, récupération, enquête, épave, quarantaine, réparation, extraction, recherche, colonisation, opérations militaires, exploration de ruines. Générateur à préconditions, objectifs alternatifs, états de succès/échec, conséquences persistantes. Événements hors écran bornés; pas de destruction arbitraire des lieux historiques. Construction de bases, énergie, eau, oxygène, ateliers, stockage, sécurité, équipage, ravitaillement. Flotte et expéditions autonomes optionnelles.

## Direction artistique
Rétrofuturisme industriel, CRT, interfaces monochromes, câbles, métal usé, éclairage d'urgence, brouillard, silhouettes lisibles, spatialisation sonore, silence en vide selon contexte. Modèles 3D et sprites 2D liés par ID mais validés indépendamment. Matériaux PBR, LOD, rig, animations, collisions, VFX/SFX, variantes et vues de référence. Aucun asset licencié copié sans autorisation; aucune fidélité 1:1 déclarée sans comparaison visuelle documentée. Réduire flashs, secousses, gore et volume indépendamment.

## Plan de production et critères
P0 audit complet + matrice SPEE/Alien, refs SHA et licence; aucun portage aveugle.
P1 route isolée et feature flag, seed, sauvegarde, snapshot filtré; tests déterminisme, migration, retour 2D.
P2 tranche verticale : un croiseur original de classe référencée, un système, une lune, un dropship, un site colonial, une escouade, une rencontre xéno, une extraction. Test navigateur de bout en bout sans téléportation de QA dans le parcours nominal.
P3 vol/orbite/atmosphère, docking, véhicules, intérieurs et EVA; tests collision, pression, transitions et reprise.
P4 IA escouade/ruche, cycle biologique, combat, blessures, inventaire, logistique; tests états et absence de duplication.
P5 atlas étendu, factions, économie, colonies, bases, missions, événements persistants; tests génération et simulation hors écran.
P6 lieux et variantes par œuvre, campagnes historiques, intégration 2D, accessibilité, optimisation; QA visuelle et audio, GPU réel, profil mémoire et FPS. Cible proposée 60 FPS desktop et 30 FPS mode réduit; mesurer avant certification.
P7 audit des mises à jour No Man's Sky, feature par feature, adapter ou justifier exclusion; inclure flottes, expéditions, construction, exploration sous-marine, épaves, économie, compagnons compatibles avec Alien, météo extrême, agriculture/colonisation, multijoueur seulement après architecture et tests. Ne pas revendiquer exhaustivité avant inventaire sourcé.
Chaque lot : code + tests + documentation + preuves + limites + PR distincte. Statuts RESEARCH, SPECIFIED, IMPLEMENTED, TESTED, VISUALLY_VERIFIED. Ne jamais confondre fiche, asset et gameplay. Ne pas fusionner automatiquement ni déployer sans validation.


## Addendum normatif V57–V58 — Dossier de prompts intégré à la Bible
Lecture obligatoire pour Codex et Claude Code avant tout lot. Les annexes suivantes font partie intégrante de cette Bible et complètent les chapitres précédents; la norme de fidélité prévaut sur toute adaptation contradictoire. Le moteur 2D demeure le défaut. A01 audit seul en premier, puis tickets selon dépendances. Aucun merge ni publication sans autorisation.
- [Prompt maître](SPEE_USCM_V57_PROMPT_MAITRE.md)
- [Norme fidélité absolue 1:1 et AAA](SPEE_USCM_V57_NORME_FIDELITE_AAA.md)
- [19 tickets de lancement](SPEE_USCM_V57_TICKETS_CODEX.md)
- [Prompts A01 et F01](SPEE_USCM_V57_PROMPTS_A01_F01.md)
- [Pack 01_ARCHITECTURE](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md)
- [Pack 02_REFERENTIELS](SPEE_USCM_V58_PACK_02_REFERENTIELS.md)
- [Pack 03_RENDER_AAA](SPEE_USCM_V58_PACK_03_RENDER_AAA.md)
Les trois packs V58 détaillent 23 sous-tickets; tous restent à auditer et valider. Aucun nouveau runtime ni test exécuté dans cette phase documentaire.

## Addendum V59 — Univers, planètes, atmosphères et océans
Ces quatre packs font partie intégrante de la Bible; appliquer le prompt maître et la norme V57. 31 sous-tickets supplémentaires, tous à auditer et valider.
- [Pack 04_GALAXIE](SPEE_USCM_V59_PACK_04_GALAXIE.md)
- [Pack 05_PLANETES](SPEE_USCM_V59_PACK_05_PLANETES.md)
- [Pack 06_ATMOSPHERES](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md)
- [Pack 07_OCEANS](SPEE_USCM_V59_PACK_07_OCEANS.md)
Aucun nouveau runtime ni test exécuté durant cette phase documentaire.

## Addendum V60 — Vaisseaux, véhicules, personnages, équipements et animations
40 sous-tickets supplémentaires; tous critères ouverts.
- [Pack 08 — Vaisseaux et cockpits](SPEE_USCM_V60_PACK_08_VAISSEAUX.md)
- [Pack 09 — Véhicules et dropships](SPEE_USCM_V60_PACK_09_VEHICULES.md)
- [Pack 10 — Personnages modulaires](SPEE_USCM_V60_PACK_10_PERSONNAGES.md)
- [Pack 11 — Armes et équipements](SPEE_USCM_V60_PACK_11_ARMES_EQUIPEMENTS.md)
- [Pack 12 — Animations et interactions](SPEE_USCM_V60_PACK_12_ANIMATIONS.md)
Phase documentaire uniquement; aucun nouveau runtime ni test exécuté.

## Addendum V61 — Espèces, IA, ruches et colonies
32 sous-tickets supplémentaires; tous critères ouverts.
- [Pack 13 — Espèces et castes](SPEE_USCM_V61_PACK_13_ESPECES.md)
- [Pack 14 — Intelligence artificielle](SPEE_USCM_V61_PACK_14_IA.md)
- [Pack 15 — Ruches et infestations](SPEE_USCM_V61_PACK_15_RUCHES.md)
- [Pack 16 — Colonies et stations](SPEE_USCM_V61_PACK_16_COLONIES.md)
Phase documentaire uniquement; aucun nouveau runtime ni test exécuté.

## Addendum V62 — Construction, économie, factions et carrière USCM
36 sous-tickets supplémentaires; tous critères ouverts. Les dépendances inter-packs doivent être résolues par A01 avant implémentation.
- [Pack 17 — Construction et terraformage](SPEE_USCM_V62_PACK_17_CONSTRUCTION.md)
- [Pack 18 — Économie, industrie et commerce](SPEE_USCM_V62_PACK_18_ECONOMIE.md)
- [Pack 19 — Factions et diplomatie](SPEE_USCM_V62_PACK_19_FACTIONS.md)
- [Pack 20 — Carrière militaire USCM](SPEE_USCM_V62_PACK_20_CARRIERE_USCM.md)
Phase documentaire uniquement; aucun nouveau runtime ni test exécuté.

## Addendum V63 — Escouades, missions, survie, interfaces et audio/VFX
43 sous-tickets supplémentaires; tous critères ouverts. Les dépendances inter-packs doivent être vérifiées par A01 avant implémentation.
- [Pack 21 — Escouades, compagnons et équipages](SPEE_USCM_V63_PACK_21_ESCOUADES.md)
- [Pack 22 — Missions et campagnes](SPEE_USCM_V63_PACK_22_MISSIONS.md)
- [Pack 23 — Survie, blessures et médecine fictive](SPEE_USCM_V63_PACK_23_SURVIE.md)
- [Pack 24 — HUD, interfaces et expérience utilisateur](SPEE_USCM_V63_PACK_24_INTERFACES.md)
- [Pack 25 — Audio, VFX et SFX AAA](SPEE_USCM_V63_PACK_25_AUDIO_VFX.md)
Phase documentaire uniquement; aucun nouveau runtime ni test exécuté.

## Addendum V64 — Historique, AVP, parité NMS, persistance et QA
45 sous-tickets supplémentaires; 30 packs documentés, 250 sous-tickets et 19 tickets principaux. Tous critères ouverts; les dépendances inter-packs doivent être auditées avant exécution. La couverture documentaire des packs ne prouve ni exhaustivité canon/NMS ni jeu terminé.
- [Pack 26 — Contenus historiques et fidélité 1:1](SPEE_USCM_V64_PACK_26_HISTORIQUE.md)
- [Pack 27 — Extensions AVP facultatives](SPEE_USCM_V64_PACK_27_AVP.md)
- [Pack 28 — Parité fonctionnelle No Man's Sky](SPEE_USCM_V64_PACK_28_PARITE_NMS.md)
- [Pack 29 — Sauvegardes universelles](SPEE_USCM_V64_PACK_29_PERSISTANCE.md)
- [Pack 30 — Optimisation, tests et livraison](SPEE_USCM_V64_PACK_30_QA.md)
Phase documentaire uniquement; aucun nouveau runtime ni test exécuté.

## Addendum V65 — Dossier maître de lancement
- [Lancement, index des packs et prompt atomique](SPEE_USCM_V65_LANCEMENT.md)
A01 seul en premier. Ordre proposé non certifié; registre consolidé et audit topologique restent ouverts.

## Addendum V66 — Registre vérifié et dépendances
- [Registre lot 1](SPEE_USCM_V66_REGISTRE_LOT1.md)
- [Registre lot 2](SPEE_USCM_V66_REGISTRE_LOT2.md)
- [Registre lot 3](SPEE_USCM_V66_REGISTRE_LOT3.md)
- [Audit statique et vagues](SPEE_USCM_V66_DEPENDANCES.md)
269 tickets, 269 IDs uniques, 0 références inconnues, 0 bloqués au tri. A01 seul en premier; aucune validation runtime.

## Addendum V67 — Lore manquant et fidélité 1:1
- [Audit de couverture et 12 prompts LORE](SPEE_USCM_V67_LORE_AUDIT.md)
Les notices candidates ne sont pas des manquants confirmés. Priorité au diff réel privé, props, classes de vaisseaux et technologies à sous-classer. Aucun export de notices privées, aucune certification automatique.

## Addendum V68 — Production biologique 1:1
- [12 sous-lots biologiques et prompts](SPEE_USCM_V68_BIOLOGIE_1TO1.md)
Sous-lots LORE-02; candidats à vérifier, pas manquants confirmés. Aucun asset ni runtime produit.

## Addendum V69 — Classes de vaisseaux et flotte 1:1
- [12 sous-lots flotte et contrats](SPEE_USCM_V69_FLOTTE_1TO1.md)
Sous-lots LORE-08; candidats à vérifier, pas manquants confirmés. Aucun asset ni runtime produit.

## Addendum V70 — Véhicules terrestres, aériens et industriels 1:1
- [12 sous-lots véhicules et contrats](SPEE_USCM_V70_VEHICULES_1TO1.md)
Sous-lots LORE-04; candidats à vérifier, pas manquants confirmés. Aucun asset ni runtime produit.

## Addendum V71 — Arsenal et équipements 1:1
- [12 sous-lots arsenal et équipements](SPEE_USCM_V71_EQUIPEMENTS_1TO1.md)
89 notices armes et 103 équipements candidates, non manquants confirmés. Sous-lots LORE-05; aucun asset ni runtime produit.

## Addendum V72 — Technologies humaines et extraterrestres 1:1
- [12 sous-lots technologies et contrats](SPEE_USCM_V72_TECHNOLOGIES_1TO1.md)
Sous-lots LORE-06; candidats à vérifier, pas manquants confirmés. Aucun asset ni runtime produit.

## Addendum V73 — Props, mobilier et accessoires 1:1
- [12 sous-lots props et contrats](SPEE_USCM_V73_PROPS_1TO1.md)
Sous-lots LORE-07; candidats à vérifier, pas manquants confirmés. Aucun asset ni runtime produit.

## Addendum V74 — Lieux, planètes et architectures 1:1
- [12 sous-lots lieux et contrats spatiaux](SPEE_USCM_V74_LIEUX_1TO1.md)
121 notices candidates, non manquants confirmés. Sous-lots LORE-03; aucun asset ni runtime produit.

## Addendum V75 — Personnages et synthétiques 1:1
- [12 sous-lots personnages et contrats](SPEE_USCM_V75_PERSONNAGES_1TO1.md)
95 notices personnages et 65 synthétiques candidates, non manquants confirmés. Sous-lots LORE-09; aucun asset ni runtime produit.

## Addendum V76 — Factions, organisations, protocoles et culture 1:1
- [12 sous-lots factions et contrats](SPEE_USCM_V76_FACTIONS_1TO1.md)
56 notices organisations et 27 protocoles candidates, non manquants confirmés. Sous-lots LORE-10; aucun asset ni runtime produit.

## Addendum V77 — Animations, VFX, SFX et interfaces 1:1
- [12 sous-lots audiovisuels et contrats](SPEE_USCM_V77_AUDIOVISUEL_1TO1.md)
Sous-lots LORE-11; 120 sous-lots documentaires V68–V77 à consolider. Aucun asset ni runtime produit.

## Addendum V78 — Registre consolidé LORE
- [120 sous-lots vérifiés et rattachements](SPEE_USCM_V78_REGISTRE_LORE.md)
120 IDs uniques extraits des dix annexes; dépendances exécutables et doublons fonctionnels à vérifier V79. Aucun runtime ni test exécuté.

## Addendum V79 — Raccordement technique LORE
- [120 sous-lots, prérequis et responsabilités](SPEE_USCM_V79_DEPENDANCES_LORE.md)
Identifiants techniques vérifiés; dépendances proposées par famille, non graphe complet. Aucun runtime ni test exécuté.

## Addendum V80 — Couverture par œuvre et média
- [Audit de métadonnées et 12 lots de recherche](SPEE_USCM_V80_COUVERTURE_MEDIAS.md)
Libellés non normalisés; aucune exhaustivité ni absence runtime déduite. Sous-lots LORE-12 proposés.

## Addendum V81 — Inventaire physique réel
- [Snapshot Git, comptages et matrice de qualification](SPEE_USCM_V81_INVENTAIRE_REEL.md)
Audit statique par extension; aucun manquant individuel confirmé ni test exécuté.

## Addendum V82 — Prompts de production 2D
- [12 prompts de production et critères d'acceptation](SPEE_USCM_V82_PROMPTS_2D.md)
Lots initiaux à subdiviser par identité après audit; conventions moteur à vérifier. Aucun asset ni test produit.

## Addendum V83 — Prompts de production 3D AAA
- [12 prompts 3D et critères d'acceptation](SPEE_USCM_V83_PROMPTS_3D.md)
Lots initiaux à subdiviser après audit; GLB/glTF et budgets V06 proposés, aucun asset ni test produit.

## Addendum V84 — Intégration gameplay
- [Prompt maître et 12 lots gameplay](SPEE_USCM_V84_PROMPTS_GAMEPLAY.md)
Réutilisation des modules V81; contrats et ordre proposés, aucun runtime ni test exécuté.

## Addendum V85 — Certification AAA et fidélité 1:1
- [Prompt maître, 12 lots QA et matrice de décision](SPEE_USCM_V85_CERTIFICATION_AAA.md)
Axes indépendants et preuves obligatoires; aucun test exécuté ni certification délivrée.

## Addendum V86 — Ordonnancement Codex
- [Vagues techniques recalculées et coordination](SPEE_USCM_V86_ORDONNANCEMENT.md)
Graphe explicite V66 uniquement; extensions et conflits à qualifier. Aucun agent lancé ni runtime modifié.

## Addendum V87 — Super-prompt de lancement global
- [Prompt maître Codex intégral](SPEE_USCM_V87_SUPER_PROMPT.md)
Entrée A01 audit uniquement; 461 entrées hiérarchiques, dépendances étendues à qualifier. Aucun agent lancé ni runtime modifié.

## Addendum V88 — 269 prompts individuels techniques
- [Lot 1 — 81 prompts](SPEE_USCM_V88_PROMPTS_LOT1.md)
- [Lot 2 — 90 prompts](SPEE_USCM_V88_PROMPTS_LOT2.md)
- [Lot 3 — 98 prompts](SPEE_USCM_V88_PROMPTS_LOT3.md)
269 IDs uniques, missions, dépendances, preuves et annexes V66 conservées. Fiches générées avec protocole commun; chemins et tests précis à qualifier après A01. Extensions LORE non atomisées. Aucun runtime ni test exécuté.

## Addendum V89 — Plan de livraison jouable
- [12 jalons de versions et portes de sortie](SPEE_USCM_V89_LIVRAISONS.md)
Versionnage SPEE proposé indépendant du jeu historique; tickets repères non exhaustifs. Aucun build, runtime ni test exécuté.

## Addendum V90 — Consolidation et index général
- [Index physique consolidé et arbitrages](SPEE_USCM_V90_INDEX_CONSOLIDE.md)
118 documents Markdown au snapshot pré-V90; 0 destinations locales non résolues par contrôle simple. Ancres et liens internes aux annexes non vérifiés. A01 reste première étape; aucun runtime ni test exécuté.

## Addendum V91 — Prompts parents LORE
- [12 prompts parents et critères spécifiques](SPEE_USCM_V91_PROMPTS_LORE_PARENTS.md)
Missions V67 conservées, 12 annexes métier accessibles; parents de coordination, pas nouvelles tâches indépendantes. Aucun runtime ni test exécuté.

## Addendum V92 — 120 prompts spécialisés LORE
- [Lot 1 — 24 prompts](SPEE_USCM_V92_PROMPTS_LORE_LOT1.md)
- [Lot 2 — 24 prompts](SPEE_USCM_V92_PROMPTS_LORE_LOT2.md)
- [Lot 3 — 24 prompts](SPEE_USCM_V92_PROMPTS_LORE_LOT3.md)
- [Lot 4 — 24 prompts](SPEE_USCM_V92_PROMPTS_LORE_LOT4.md)
- [Lot 5 — 24 prompts](SPEE_USCM_V92_PROMPTS_LORE_LOT5.md)
120 IDs uniques, missions V68–77 conservées, rattachements V79 proposés. 401 fiches techniques/LORE cumulées; aucune production ni test exécuté.

## Addendum V93 — Recherche documentaire par œuvre
- [12 prompts MED80 approfondis](SPEE_USCM_V93_PROMPTS_RECHERCHE.md)
413 fiches cumulées; critères par média et registre privé. Aucun corpus nouvellement inspecté ni runtime/test exécuté.

## Addendum V94 — Contrats 2D par identité
- [12 contrats 2D82 approfondis](SPEE_USCM_V94_CONTRATS_2D.md)
425 fiches cumulées; contrats et tests spécifiques, instanciation par identité après audit. Aucun asset ni test produit.

## Addendum V95 — Contrats 3D AAA par identité
- [12 contrats 3D83 approfondis](SPEE_USCM_V95_CONTRATS_3D.md)
437 fiches cumulées; contrats et tests spécifiques, instanciation après audit. Aucun modèle ni benchmark produit.

## Addendum V96 — Contrats d'intégration gameplay
- [12 contrats GP84 approfondis](SPEE_USCM_V96_CONTRATS_GAMEPLAY.md)
449 fiches cumulées; champs conceptuels et tests spécifiques, API à vérifier A01. Aucun runtime ni test exécuté.

## Consolidation V97–V100
- [SPEE_USCM_V97_CONTRATS_CERTIFICATION.md](SPEE_USCM_V97_CONTRATS_CERTIFICATION.md)
- [SPEE_USCM_V98_GRAPHE_ETENDU.md](SPEE_USCM_V98_GRAPHE_ETENDU.md)
- [SPEE_USCM_V99_SUIVI.md](SPEE_USCM_V99_SUIVI.md)
- [SPEE_USCM_V100_PACK_LANCEMENT.md](SPEE_USCM_V100_PACK_LANCEMENT.md)
## Addendum V101 — Deux jeux distincts et city builder incarné
- [Exigences prioritaires V101](SPEE_USCM_V101_IDENTITE_CAMPAGNE_CITYBUILDER.md)
Le SPEE est un jeu distinct accessible depuis un lanceur commun, avec titre propre à valider, intro, menu et prologue indépendants. Marine incarné, hub vaisseau, missions galactiques en temps réel contre factions et organismes variés. Console physique de gestion, vue RTS/city builder, chantiers progressifs animés, population, économie, réseaux et crises persistantes. V101 précise les tickets existants; aucun runtime produit.

## Addendum V102 — USCM : THE PERPETUAL CONQUEST
Titre retenu par utilisateur, remplace Frontier Command (nom de travail V101). [City builder approfondi](SPEE_USCM_V102_CITYBUILDER.md) : catalogue initial, progression, chantiers, population, économie, réseaux, console RTS et 12 addenda de prompts. Aucun runtime ni test exécuté.

## Addendum V103 — Architecture coloniale 1:1
- [Catalogue Hadley's Hope et contrats architecturaux](SPEE_USCM_V103_ARCHITECTURE_1TO1.md)
30 entrées locales de recherche, sources RPG/scénarios distinctes, géométrie attestée séparée des extensions originales. 12 addenda de prompts; aucun asset ni test produit.

## Addendum V104 — Population coloniale persistante
- [Population, familles, routines et synthétiques](SPEE_USCM_V104_POPULATION.md)
Références V75 prioritaires, rôles originaux distingués, population partagée RTS/FPS, 12 addenda POP104. Aucun nouveau dépouillement primaire ni runtime/test exécuté.
