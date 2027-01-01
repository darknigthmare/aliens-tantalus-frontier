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

## Addenda V105–V115 — Industrie, expansion galactique et consolidation
Liens rétablis dans la Bible principale (anciennement signalés « liens V105+ en attente ») :
- [V105 — Industrie et chaînes de production](SPEE_USCM_V105_INDUSTRIE.md)
- [V106 — Terraformage et évolution planétaire](SPEE_USCM_V106_TERRAFORMAGE.md)
- [V107 — Administration, juridictions et politique](SPEE_USCM_V107_ADMINISTRATION.md)
- [V108 — Défense coloniale et crises](SPEE_USCM_V108_DEFENSE_CRISES.md)
- [V109 — Commerce interplanétaire et fret](SPEE_USCM_V109_COMMERCE.md)
- [V110 — Gestion multicolonies](SPEE_USCM_V110_MULTICOLONIES.md)
- [V111 — Flottes militaires et civiles](SPEE_USCM_V111_FLOTTES.md)
- [V112 — Expansion territoriale galactique](SPEE_USCM_V112_EXPANSION_GALACTIQUE.md)
- [V113 — Campagne et prologue](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md)
- [V114 — Guerre interstellaire dynamique](SPEE_USCM_V114_GUERRE_DYNAMIQUE.md)
- [V115 — Consolidation](SPEE_USCM_V115_CONSOLIDATION.md) et [Registre addenda V115](SPEE_USCM_V115_ADDENDA.json) (624 IDs cumulés avec V99).

## Addenda V116–V124 — Fiches métier 1:1 (incluant V122 comblé)
- [V116 — Organisation et carrière USCM 1:1](SPEE_USCM_V116_ORGANISATION_USCM.md)
- [V117 — Arsenal fictif et armurerie](SPEE_USCM_V117_ARMES_EQUIPEMENTS.md)
- [V118 — Véhicules terrestres et atmosphériques](SPEE_USCM_V118_VEHICULES.md)
- [V119 — Castes xénomorphes et ruches](SPEE_USCM_V119_XENOMORPHES.md)
- [V120 — Ingénieurs et technologies extraterrestres](SPEE_USCM_V120_INGENIEURS.md)
- [V121 — Synthétiques, robots et IA](SPEE_USCM_V121_SYNTHETIQUES_IA.md)
- [V122 — Médecine, survie, cryogénie et bio-confinement](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md) *(annexe créée pour combler l'absence V122 ; `MED122-01..12`, `UNASSESSED`, hors snapshot gelé V135)*
- [V123 — Interfaces et terminaux](SPEE_USCM_V123_INTERFACES_TERMINAUX.md)
- [V124 — Animations, VFX et SFX](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md)

## Addenda V125–V135 — Audits statiques et registre consolidé
- [V125 — Audit structurel des manquants](SPEE_USCM_V125_AUDIT_MANQUANTS.md)
- [V126 — Comparaison Alien_Base / SPEE](SPEE_USCM_V126_COMPARAISON_ALIEN_BASE.md)
- [V127 — Comparaison SPEE Yautja / USCM](SPEE_USCM_V127_COMPARAISON_YAUTJA.md)
- [V128 — Audit sprites et textures](SPEE_USCM_V128_AUDIT_SPRITES_TEXTURES.md)
- [V129 — Pipeline 3D et admission](SPEE_USCM_V129_PIPELINE_3D.md)
- [V130 — Audit audio et animations](SPEE_USCM_V130_AUDIT_AUDIO_ANIMATIONS.md)
- [V131 — Audit moteur planétaire](SPEE_USCM_V131_AUDIT_MOTEUR_PLANETAIRE.md)
- [V132 — Audit menus et sauvegardes](SPEE_USCM_V132_AUDIT_MENUS_SAUVEGARDES.md)
- [V133 — Audit city builder](SPEE_USCM_V133_AUDIT_CITYBUILDER.md)
- [V134 — Audit campagne, prologue et vaisseau-hub](SPEE_USCM_V134_AUDIT_CAMPAGNE_HUB.md)
- [V135 — Registre de production consolidé](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) et [Registre addenda V135](SPEE_USCM_V135_ADDENDA.json) (**720 IDs gelés** : 461 V99 + 163 V115 + 96 V135).

## Addenda V136–V145 — Contrats de lancement, vertical slice et gate
- [V136 — A01 baseline statique](SPEE_USCM_V136_BASELINE_A01.md)
- [V137 — Preuves CI SPEE](SPEE_USCM_V137_PREUVES_CI.md) *(run historique `134/134` sur `61718103`)*
- [V138 — Non-régression 2D](SPEE_USCM_V138_NON_REGRESSION_2D.md)
- [V139 — Contrats techniques A02 lanceur indépendant](SPEE_USCM_V139_CONTRATS_LANCEUR.md)
- [V140 — Contrats sauvegardes indépendantes H02/SAV](SPEE_USCM_V140_CONTRATS_SAUVEGARDES.md)
- [V141 — Architecture vaisseau-hub D01/D02](SPEE_USCM_V141_ARCHITECTURE_HUB.md)
- [V142 — Contrats Marine modulaire E01/CHR/ANI](SPEE_USCM_V142_MARINE_MODULAIRE.md)
- [V143 — Vertical slice Silent Colony](SPEE_USCM_V143_VERTICAL_SLICE.md)
- [V144 — Plan de production assets Silent Colony](SPEE_USCM_V144_PLAN_ASSETS.md)
- [V145 — Gate de production et prompt maître](SPEE_USCM_V145_GATE_PRODUCTION.md)

## Addenda V146–V191 — Lore Alien, 30 GLB Haute Fidélité & Rigs, Fil rouge Ch. 01–12, 7 Loyautés, 5 Factions, Escouade 3D, Boucle Détresse 4 Phases & Planches 2×2
432 nouveaux addenda documentaires (`36` annexes × `12`, tous `UNASSESSED` et **hors snapshot gelé V135 de 720 IDs**). **Décision propriétaire (2026-12-25) :** les lieux connus de la franchise (*LV-426*, *LV-223*, *Sevastopol*, *Fiorina 161*, *Planet 4*, *Jackson's Star / Renaissance*, *Auriga*, *LV-895*, *Lethe*) sont de **vrais lieux physiques placés sur leur planète/station respective à leur bonne position dans leur système solaire et dans l'univers** (`physical_homage_site`, visitables en voyage spatial selon l'ère active ou en Archive d'époque), **jamais** les planètes principales du fil rouge, qui se déploie sur des **mondes frontaliers originaux** (*Marche d'Ophir* `OR-11` à `OR-41`).
- [V146 — Chronologie multi-continuités et ponts transmedia](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md)
- [V147 — Géopolitique, factions, corporations et directives](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md)
- [V148 — Atlas stellaire, secteurs, colonies et lieux emblématiques](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md)
- [V149 — Taxonomie biologique, pathogène noir et écologie](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md)
- [V150 — Architecture navale, « Cassette Futurism » et vie à bord](SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md)
- [V151 — Doctrine narrative, ton horrifique, campagne étoffée et pont Tantalus 2D](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md)
- [V152 — Consolidation lore, matrice de complétude V01–V191 et lacunes restantes](SPEE_USCM_V152_CONSOLIDATION_LORE.md)
- [V153 — Doctrine militaire USCM, arsenal fictif et véhicules tactiques](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md)
- [V154 — Synthétiques, androïdes industriels, IA centrales et éthique artificielle](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md)
- [V155 — Civilisation des Ingénieurs, archéologie xéno et mystère cosmique](SPEE_USCM_V155_INGENIEURS_ARCHEOLOGIE_MYSTERE.md)
- [V156 — Société coloniale, économie de la Frontière et vie quotidienne](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md)
- [V157 — Horreur de survie, furtivité, paysage sonore, IA prédatrice et directeur de tension](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)
- [V158 — Archives historiques, mode AVP opt-in et filtrage de parité No Man's Sky](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md)
- [V159 — Fiches architecturales 1:1 de Hadley's Hope (LV-426) et du Processeur atmosphérique](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md)
- [V160 — Plans et compartiments 1:1 des vaisseaux et véhicules clés](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md)
- [V161 — Fiches 1:1 d'arsenal, combinaisons EVA, détecteurs et props iconiques](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md)
- [V162 — Fiches anatomiques et comportementales 1:1 du bestiaire & faune](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md)
- [V163 — Plan détaillé de Silent Colony (6 secteurs + 8 rôles originaux) & uniformes 1:1](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md)
- [V164 — Audit de levée des points « À VÉRIFIER », matrice de déduplication (936 IDs) et reçu tests 143/143](SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md)
- [V165 — Sites hommage 1:1 : Sevastopol Station & Renaissance Station / Jackson's Star](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md)
- [V166 — Sites hommage 1:1 : Fiorina 161, LV-223, Planet 4 & USM Auriga](SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md)
- [V167 — Catalogue détaillé 1:1 / au plus proche du 1:1 des 65 structures du City Builder](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md)
- [V168 — Fil rouge conducteur, architecture des quêtes (rôles & mécaniques) et 21 expéditions USCM](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md)
- [V169 — Reçu d'audit A01 / H01 : Yautja_Base, Alien_Base, Vite, Chromium & Prototype 6 secteurs](SPEE_USCM_V169_AUDIT_A01_H01_YAUTJA_ALIEN_BASE.md)
- [V170 — Bible Audio 1:1, Motion Tracker M314, Lumière/Torches/Soudeuses, Munitions & UI CRT](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md)
- [V171 — Hub modulaire 4 ponts VESTA-6 (Plans 1:1 / NEAR_1TO1, ascenseur, sas & routines)](SPEE_USCM_V171_HUB_4_PONTS_VESTA6.md)
- [V172 — Moteur de quêtes (QuestRecord), lieux hommage physiques & boucle missions dynamiques (4 phases)](SPEE_USCM_V172_MOTEUR_QUETES_MISSIONS_DYNAMIQUES.md)
- [V173 — Clôture partielle des 8 lots H01 sur snapshots autorisés Alien_Base & Yautja_Base](SPEE_USCM_V173_CLOTURE_PARTIELLE_H01_ALIEN_BASE.md)
- [V174 — Noyau logique City Builder 5 m × 5 m des 65 structures (3 kits, 5 flux & compartiments)](SPEE_USCM_V174_NOYAU_CITYBUILDER_5M_65_STRUCTURES.md)
- [V175 — IA adaptative Xénomorphe (2 niveaux), Ennemis variés & Environnements hostiles](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md)
- [V176 — Coopération escouade IA / multijoueur, ordres tactiques USCM, stress individuel & répliques](SPEE_USCM_V176_COOPERATION_ESCOUADE_ORDRES_TACTIQUES.md)
- [V177 — Reçu de validation complet : Preview 3D (8 parcours), WebAudio, Build public & Gate release](SPEE_USCM_V177_RECU_GATE_COMPLET_PREVIEW_3D.md)
- [V178 — Pipeline GLB 2.0 1:1 Cassette Futurism, Chaîne Véhicules USCM, Hommages Physiques 3D, 0-G Acide & Escouade 3D](SPEE_USCM_V178_PIPELINE_GLB_VEHICULES_ZEROG_HOMMAGES.md)
- [V179 — Reçu de validation complet : Pipeline GLB 2.0, Véhicules 1:1, Hommages 3D, 0-G Acide & QA 16 parcours](SPEE_USCM_V179_RECU_GATE_GLB_VEHICULES_HOMMAGES.md)
- [V180 — Rendu GLB 2.0 réel (15 actifs 1:1), Fil rouge Marche d'Ophir Ch. 01–03, 6 Sites Hommage Physiques, Écologie XX121/Pathogène, Pont 2D/3D & Harnais H01](SPEE_USCM_V180_GLB15_CAMPAGNE_OPHIR_HOMMAGES_BIO_PONT.md)
- [V181 — Reçu de validation complet : 15 GLB 2.0 rendus 3D, Marche d'Ophir Ch. 01–03, 6 Hommages Physiques & QA 26 parcours](SPEE_USCM_V181_RECU_GATE_V180_24_PARCOURS.md)
- [V182 — Textures PBR Cassette Futurism (UV), Marche d'Ophir Ch. 04–08 & Loyauté, 8 Hommages Physiques, Guerre Multi-colonies, AVP Opt-In & Lanceur Double-Jeu](SPEE_USCM_V182_TEXTURES_PBR_OPHIR_CH08_GUERRE_AVP_LANCEUR.md)
- [V183 — Reçu de validation complet : Textures PBR UV, Marche d'Ophir Ch. 01–08, 8 Hommages Physiques, Guerre Multi-colonies, AVP Opt-In & QA 33 parcours](SPEE_USCM_V183_RECU_GATE_V182_33_PARCOURS.md)
- [V184 — Marche d'Ophir Ch. 09–12 & 21 Expéditions, M314/IA Traqueur 3D, Écologie/Combat 3D, 30 Actifs GLB PBR Normal/Dégâts, Archives 3D & AVP 3D, Économie V105–V109 & Import 2D](SPEE_USCM_V184_OPHIR_CH12_EXP21_GLB30_ECOLOGIE_ARCHIVES_ECON.md)
- [V185 — Reçu de validation complet : Ophir Ch. 01–12 & 21 Expéditions, 30 GLB Normal/Dégâts, Écologie 3D, Archives 3D, AVP 3D, Économie V105–V109 & QA 43 parcours](SPEE_USCM_V185_RECU_GATE_V184_43_PARCOURS.md)
- [V186 — 7/7 Loyautés & 5 Factions, 12 Incidents Dynamiques, Survie Médicale V122, LOD/Anim GLB & WebAudio 3D, Population RTS/FPS, Journal CRT/Gamepad & Harnais 1:1](SPEE_USCM_V186_LOYAUTES7_FACTIONS_INCIDENTS_MEDICAL_LOD_AUDIO3D_POP_CRT.md)
- [V187 — Reçu de validation global : 7 Loyautés, 5 Factions, 12 Incidents, Médical V122, LOD/Anim GLB, WebAudio 3D, Population RTS/FPS, CRT/Gamepad, test:all & QA 43 parcours](SPEE_USCM_V187_RECU_GATE_V186_TEST_ALL_QA.md)
- [V188 — Studio Revue 1:1 (4 Angles), Traqueur 3D Conduits/Bruit/Feu, Intérieurs Baie D/UD-4L/M577, Arsenal 1:1 LED, 21 Expéditions 3D & Passerelle H01/main](SPEE_USCM_V188_STUDIO_1TO1_TRAQUEUR3D_INTERIEURS_ARSENAL_EXP21_MAIN.md)
- [V189 — Reçu de validation V188 : Studio 1:1 (4 angles + PNG), Traqueur 3D conduits, Intérieurs Baie D/UD-4L/M577, Arsenal 1:1 LED, 21 Expéditions 3D & Passerelle main](SPEE_USCM_V189_RECU_GATE_V188_STUDIO_EXP21_MAIN.md)
- [V190 — Silhouettes Haute Fidélité (10 GLB Iconiques + PBR 256×256), Rigs Multi-Joints glTF 2.0, Escouade 3D USCM, Boucle Détresse 4 Phases, MU/TH/UR & Seegson Rewire, Planches 2×2 & Registre Humain](SPEE_USCM_V190_SILHOUETTES10_RIGS_ESCOUADE3D_DETRESSE4P_MUTHUR_2X2.md)
- [V191 — Reçu de validation V190 : 10 Silhouettes Haute Fidélité + PBR 256×256, 6 Rigs glTF 2.0, Escouade 3D, Boucle Détresse 4 Phases, MU/TH/UR & Seegson Rewire, Planches 2×2 & QA 48 Parcours](SPEE_USCM_V191_RECU_GATE_V190_48_PARCOURS_2X2.md)
- [V192–V193 — Le jeu 3D d'un seul tenant : campagne jouable, vestiaire, armes alternatives, image](SPEE_USCM_V192_JEU_UNIFIE.md)
- [V194 — Service : spécialités, recrues, vaisseau, factions, commerce, contrats, rencontres, ruche vivante](SPEE_USCM_V194_SERVICE.md)






## Raccord jouable — lanceur commun et équipements LV-426

Le lanceur commun ouvre **ALIENS: TANTALUS FRONTIER** en Canvas 2D à `/tantalus/`, ou **USCM : THE PERPETUAL CONQUEST** avec SPEE 3D à `/uscm/game.html`. Les moteurs et les profils restent séparés ; le menu neutre ne charge pas les jeux avant le choix. Les deux cartes ont une commande clavier, manette et tactile, une langue explicite et un retour au choix des jeux.

Les hommages `homage-hadley-sentries` et `homage-derelict` restent hors de la campagne originale. Ils utilisent les vrais états d'armes, sentinelles, objectifs et reprises. Le M56 possède une assistance AUTO/MANUEL et son HMS ; la UA-571-C conserve ses munitions lors des manipulations et protège le personnel dans l'axe. Les coordonnées des anciennes reprises de Hadley ne sont pas réinterprétées.

Le [suivi des modèles, dixième passe](SPEE_USCM_V195_MODELES_REFERENCES.md) précise les changements, commandes, références effectivement examinées, captures et limites. Le plan officiel RPG de 5 m et le parcours existant de cellules de 10 m restent distincts. Aucun modèle ou intérieur n'est déclaré conforme 1:1 sur la seule base d'un test technique.

Le transport M577 se prépare désormais sur une vraie commande de plateforme, pont C : chargement, levage puis arrimage temporisé. Un M577 chargé suit le dropship, conserve sa pose à l'arrivée et se décharge avant conduite ; son retour et son arrimage conditionnent l'extraction s'il est encore utilisable. La carrière conserve l'état sans générer un véhicule gratuit à la reprise. La manœuvre reste une adaptation à trajectoire assistée, avec contrôles d'obstacles, d'acteurs et d'appuis ; voir le suivi de la dixième passe.

## Continuation des niveaux et fonctions existants

Le poste UA-571-C des opérations de Hadley affiche les bandes et les identifiants des unités réellement déployées. Le Marine doit être devant le poste, à portée, orienté vers son écran, sans obstacle et les mains libres. E, T, l'interaction tactile et la commande de manette ouvrent surveillance/veille par unité. Les commandes acceptées sont sauvegardées immédiatement, même en pause. Recharge, orientation physique et récupération restent locales. Le meuble et son implantation sont des adaptations SPEE.

La caisse de ravitaillement conserve son état consommé au checkpoint FIELD. Une ancienne sauvegarde sans ce champ conserve son comportement antérieur ; une caisse utilisée ne revient pas pleine à la reprise.

Le Derelict conserve ses onze cellules et ses ancres. Une aire extérieure plane permet d'approcher la coque et d'en faire le tour. Les collisions proviennent des mêmes stations que le maillage, avec des réserves explicites pour les connecteurs intérieurs existants. La coque visible est masquée depuis les salles fermées. Ces réserves sont des adaptations ; la reprise revient toujours à l'ancre de l'objectif, pas à une pose extérieure arbitraire.

Aliens 1986 2D utilise les 40 faces de passage et les 25 portes internes de la présentation V132. Neuf PNG existants de la PR 92 sont repris à octets exacts ; les 174 précédents et la simulation V114 sont préservés. Les vrais états ouvert/fermé commandent le rendu, avec les mêmes ouvertures et collisions. Les autres modifications de cette PR ne sont pas importées.

La fidélité globale 1:1 reste à établir. Sont encore à traiter : faux plafond et accès vertical des opérations, dimensions intérieures manquantes du Derelict, inertie et encombrement complets du M56, équipements mobiles intérieurs du M577. Les plans Hadley RPG de 5 m restent distincts du parcours existant de 10 m. Le suivi des modèles précise observations, adaptations et validations.

## Deux références sélectionnables pour LV-426

Hadley, sa défense UA-571-C et le Derelict ont des choix **Films / RPG** dans le tableau des hommages, en français et en anglais. Les anciens identifiants restent ceux des parcours films. Hadley RPG suit le plan Free League de 5 m ; Derelict RPG associe repères filmés et extrapolation cohérente autorisée. Les sauvegardes sont séparées par mission. Voir [références, parcours et limites](SPEE_USCM_VARIANTES_FILMS_RPG.md).

## Reprise visuelle des opérations et accessoires LV-426

La [continuation visuelle LV-426](SPEE_USCM_V196_FIDELITE_LV426.md) suit séparément les opérations Films, le terminal monoécran UA-571-C et le pilote du Derelict, avec références, contrôles et écarts restants. Les commandes, collisions, sauvegardes et choix Films / RPG sont conservés. Les références manquantes ne deviennent pas une certification globale 1:1.

## V226 · Armurerie, escouade, navigation et rendu

Les demandes [#99](https://github.com/darknigthmare/aliens-tantalus-frontier/issues/99) et [#100](https://github.com/darknigthmare/aliens-tantalus-frontier/issues/100) guident les interactions à bord et le maniement. Le suivi [#102](https://github.com/darknigthmare/aliens-tantalus-frontier/issues/102) concerne plusieurs jeux. Cette livraison porte sur SPEE USCM et le sélecteur commun. Les inventaires cumulés des classeurs V193, V197 et V198 ont été recoupés avec les catalogues du dépôt, en conservant la distinction entre variante, accessoire, apparence et comportement. Les classeurs et les autres campagnes gardent leurs propres identifiants.

### Commencer à jouer

1. Dans le sélecteur, ouvrir USCM. Une nouvelle relève permet d’écouter Koury, Deshmukh et ALDEN-3 en français avant de sortir du caisson. Le réveil utilise le pont B. Les sous-titres existent en français et en anglais.
2. Pour essayer l’équipement sans engager une carrière, ouvrir l’armurerie d’exercice. À C-02, prendre le M56 et son viseur. **Alt gauche** ou **L3 + R3** rapproche ou tend le bras. La visée et le tir le déploient si l’espace le permet. **J** commande le suivi. **Retour arrière** dépose l’arme avec sa dotation. La viser à portée et appuyer sur **E** pour la reprendre.
3. En pause ou au bilan de C-02, choisir **Revoir la sortie**. **Espace** lit ou suspend, **B** change de caméra, **V** change la vitesse, **←** et **→** avancent d’un pas dans le sens choisi. Ajouter **Maj** pour cinq secondes. **Échap** rend la main sans modifier la partie.
4. En carrière, partir du pont C et rejoindre le pilote après l’embarquement. Pour essayer la navigation sans dépense, choisir **Vol libre · planètes et étoiles** au titre. **Tab → Surface** choisit une destination, **O** lance la trajectoire, **K** commande le blindé une fois posé et **E** quitte le siège. Le vol libre a sa propre sauvegarde.

### Guides et limites

| Domaine | Contenu et vérification |
|---|---|
| Armurerie | [Prises et munitions](V226_PRISE_EN_MAIN.md), [armes et outils](V226_ARMES_OUTILS.md), [effets](V226_EFFETS_ARMES.md), [sons](V226_SONS_ARMES.md). Les 342 fiches incluent 106 variantes et 34 propositions d’essai. |
| Personnalisation | [Livrées et vestiaire](V226_LIVREES.md) et [armures](V226_ARMURES.md). Les 148 accessoires suivent des conditions de compatibilité. Les 602 tenues sont des assemblages de pièces, formes et teintes. |
| Carrière | [Ordres de mission](V226_ORDRES_MISSION.md), [doctrine et soins](V226_DOCTRINE.md), [escouade](V226_ESCOUADE.md), [milieux hostiles](V226_MILIEUX_HOSTILES.md), [rencontres](V226_BESTIAIRE.md), [archives](V226_ARCHIVES_PHYSIQUES.md). Avant de remplacer une sortie suspendue hors intervention radio, la reprendre ou l’abandonner depuis le terrain. |
| Engins et vaisseaux | Les 304 fiches d’engins et 53 coques comprennent des variantes, des véhicules d’étude et des stations. Les fonctions diffèrent selon la fiche. Consulter [l’embarquement](V226_EMBARQUEMENT.md), [le M577](V226_COMMAND_APC.md), [le pilotage](V226_PILOTAGE.md), [la cabine](V226_CABINE_ORBITALE.md), [la flotte](V226_FLOTTE_SERVICE.md) et [les modules](V226_MODULES_BORD.md). |
| Échelles et chargement | [Navigation et conventions](V226_NAVIGATION.md), [transit](V226_TRANSIT_STELLAIRE.md), [relief](V226_RELIEF_VOL.md), [atmosphères](V226_ATMOSPHERES.md) et [débarquement](V226_DEBARQUEMENT.md). Sol comprend 62 corps, Soleil compris. Le voisinage documenté ajoute 149 étoiles et 209 exoplanètes. Les secteurs au-delà des catalogues sont procéduraux. Le transit interstellaire emploie les conventions de la campagne. |
| Rendu | [Matériaux et volumes](V226_RENDU.md), [pages de texture terrestres](V226_PAGES_PLANETAIRES.md), [visibilité](V226_VISIBILITE_INTERIEURE.md), [anticrénelage](V226_ANTICRENELAGE.md) et [éclairage intérieur](V226_ECLAIRAGE_INTERIEUR.md). Les mesures WebGL en rendu logiciel documentent les compromis. Les gains sur carte graphique restent à mesurer. |

La relecture conserve en mémoire locale la dernière séquence de l’onglet. Elle échantillonne les commandes à 60 Hz, vérifie des états témoins toutes les deux secondes et s’arrête au premier écart détecté. La limite est de 30 minutes ou 8 192 commandes ponctuelles. Le lecteur est silencieux. L’option **Enregistrer les prochaines sorties** étend C-02 aux missions compatibles. Le vol continu, le terrain planétaire chargé à la demande et le fret piloté par une autre simulation sont exclus. Les tests de simulation utilisent `scripts/verify-spee-combat-review-v226.mjs`, le parcours navigateur utilise `tools/spee-preview/verify-combat-review-browser.mjs`.

Les maillages existants sont conservés lorsqu’ils sont disponibles. Les silhouettes provisoires et les adaptations de gameplay restent à distinguer d’un modèle final documenté. Les nombres de fiches ne mesurent ni le nombre de sculptures uniques ni une fidélité globale 1:1.
