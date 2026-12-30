# SPEE USCM V02 — Portage et contrats de production
Avenant à BIBLE_SPEE_USCM.md. Documentation uniquement.
Sources : Yautja PR #414 (V11, 150 critères), #427 (cœur et documentation livraison), #485 (V12, 17 fichiers). Lecture de SPEE_Consolidation_V120.md, SPEE_Contrats_Production_V120.md, extraits des matrices NMS et titres/descriptions des PR. Ne pas considérer les descriptions comme validation du code. Source V12 : https://github.com/darknigthmare/yautja-la-longue-chasse/pull/485/files .
## Matrice de portage
| PR Yautja | Socle à examiner | Adaptation USCM | Recette |
|---|---|---|---|
| 423,427,475 | entrée, flag, lazy load | mode SPEE indépendant | aucun asset chargé avant entrée; retour 2D |
| 424 | adaptateur Base lecture seule | snapshots Alien et Yautja filtrés | provenance et IDs, pas de clé privée |
| 432,444 | DEM, terrain et relief | Terre et mondes coloniaux | coordonnées stables, attribution |
| 428–431,435,457 | coques et hangar | croiseur, navette, dropship | même appareil au retour |
| 455,484 | vol, étoiles, atmosphère | FTL, navigation, rentrée | trajet complet, annulation et panne |
| 462,464 | signaux, épaves, missions | SOS, balise, récupération, sauvetage | signal unique et rapport |
| 466 | avaries | composants, pression, énergie | panne persistante et réparation |
| 473 | salles de vaisseau | passerelle, dortoir, armurerie, hangar | chemin physique continu |
| 442,443,446,448 | espèces, mondes, villes | écosystèmes originaux, colonies et industrie | seed stable, sources séparées |
| 467,469,471 | climat, calendrier, populations, LOD | combinaisons, migrations, catastrophes | simulation hors écran et réaction des PNJ |
| 451,480 | gravité et escalade | EVA, échelles, déplacement xéno | collisions et transitions |
| 449–454,461 | combat et arsenal | M41A, M56 et équipements sourcés | animations, munitions, sons, inventaire |
| 459,463 | outils et capteurs | motion tracker, terminaux, outils techniques | capteur et consommation persistants |
| 468,456 | compagnons et montures | synthétiques, drones et véhicules | ordres, transport et pertes |
| 474,476 | siège, réserve et extraction | opération militaire, escouades, zone ouverte | briefing, objectif, retour |
| 477 | interactions avec dépouilles | récupération scientifique et preuves | inventaire unique, confinement |
| 478,481 | présence, animation secondaire | posture Marine, sangles et câbles | rig distinct, collisions |
| 479 | blessures et soin | médecin, infirmerie, évacuation | état localisé conservé |
| 482 | arène | simulateur d'entraînement | aucune récompense de campagne dupliquée |
| 483 | matériaux et LOD | peau, métal, résine, textiles | mesures GPU et comparaison visuelle |

## Contrats de simulation
USCM-SAVE-01 : catalogue immuable + état mutable + journal d'événements. IDs stables pour système, astre, site, pièce, équipage, ruche, appareil, mission. Chaque mutation a eventId, expectedRevision, result; rejeu idempotent. Sauvegarder avant et après chaque transition, refuser version future, migration testée. Transfert 2D/3D explicitement autorisé et réversible.
USCM-FLT-01 : état Hangar -> Launch -> LocalFlight -> FTL -> Orbit -> Descent -> Landed -> Extraction -> Docked. Conditions : appareil disponible, équipage, énergie, carburant, destination, intégrité. Refus explicites, secours si panne. Le croiseur et le dropship ont des IDs distincts. Aucune duplication de cargaison.
USCM-SHIP-01 : graphe de compartiments avec portes, sas, pression, énergie, accès et occupants. Une panne peut isoler une pièce. Interactions : terminaux, lits, casiers, consoles, sièges, stockage, maintenance. Plan et dimensions sourcés ou marqués interprétés.
USCM-SQUAD-01 : roster persistant, spécialité, état, équipement, stress, fatigue, blessure, position et ordre courant. Ordres suivre, tenir, interagir, regrouper, évacuer. Un ordre invalide est refusé avec raison; un soldat absent ne réapparaît pas au chargement.
USCM-HIVE-01 : états biologiques par variante et continuité, population bornée, ressources et hôtes simulés, propagation entre zones selon connectivité. Ne pas appliquer les variantes de jeux à tous les films. Les entités proches ont IA détaillée, les secteurs distants un résumé déterministe. Une ruche détruite ne revient pas sans événement causal.
USCM-MISSION-01 : briefing, préparation, transit, reconnaissance, objectif, extraction, décontamination, bilan. Échec, abandon, secours, objectifs optionnels, preuves et conséquences. Récompense transactionnelle unique.
USCM-BASE-01 : modules, énergie, oxygène, eau, stockage, personnel, communications, quarantaine, maintenance. Construction en prévisualisation, validation de collision, coût, annulation et démantèlement. Colonies habitées distinctes des bases personnelles.
USCM-ART-01 : fiche source par asset, œuvre/scène/page, continuité, ID Base, dimensions, vues, modèle, matériaux, rig, animations, collision, VFX/SFX, statut. Pas de certification 1:1 sans preuve.
## Parité NMS — adaptation par familles (à détailler après lecture complète du journal officiel)
- Base/Atlas : atlas colonial, scan scientifique, missions, commerce, archives et relais de navigation.
- Foundation/Frontiers : bases modulaires, agriculture hydroponique, colonies, décisions et infrastructure.
- Pathfinder/Mech : APC, rover, Power Loader, véhicules industriels, spécialisations et permadeath optionnelle.
- Next/Beyond/Crossplay : FPS/TPS, coopération, hubs, énergie, recherche, compatibilité web/bureau; VR optionnelle après stabilisation.
- Abyss/Visions : plongée, épaves immergées, fossiles, ruines, biomes rares.
- Synthesis : chantier, recyclage, amélioration, stockage.
- Living Ship : recherche biomécanique extraterrestre; pas de vaisseau vivant humain canon inventé.
- Desolation/Halloween : épaves, horreur, journaux, récupération, quarantaine.
- Origins/Prisms/Next Gen : relief, météo, faune, rendu, budgets et LOD.
- Companions : synthétiques, drones, animaux de colonie originaux; pas de xénomorphe domestique par défaut.
- Expeditions : campagnes USCM à jalons, scénarios historiques et opérations saisonnières.
- Sentinel/Outlaws : sécurité corporative, synthétiques hostiles, pirates, contrebande, inspections.
- Endurance : croiseurs visitables, ponts, flotte et expéditions autonomes.
Les familles ultérieures et chaque patch restent à inventorier; source https://www.nomanssky.com/release-log/ . Ne pas présenter cette liste comme exhaustive.
## Première tranche verticale
1. Créer une entrée optionnelle et une sauvegarde séparée.
2. Croiseur USCM original inspiré d'une classe attestée, hangar et passerelle.
3. Un système et une lune coloniale originale; départ et arrivée dans le même appareil.
4. Escouade de quatre, armurerie, détecteur, équipement et véhicule.
5. SOS d'une installation, exploration, rencontre xéno, récupération d'un survivant ou de données.
6. Extraction, retour, décontamination, bilan et reprise après fermeture.
Tests : parcours nominal, panne, abandon, décès, interruption à chaque transition, inventaire non dupliqué, seed, collision, accessibilité et retour 2D. Mesures GPU réel et écoute audio avant certification. Ne pas fusionner ni déployer automatiquement.
