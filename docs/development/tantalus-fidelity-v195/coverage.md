# Couverture de l’intérieur Tantalus — V195

La version examinée passe **35 espaces / 38 fixtures de rendu**, **10 contrôles natifs**, avec **1092 empreintes produit identiques entre segments** et aucune erreur JavaScript, HTTP d’asset ou requête échouée. Les dix PNG nouveaux et les deux véhicules existants sont réellement consommés. Chaque segment ferme 1093 empreintes avant/après. Les trois versions du pilote diffèrent par l’attente de fin d’échelle, l’écran natif du catalogue APC et l’approche arrière de l’UD4L respectant la priorité des équipiers ; ces différences sont déclarées dans le JSON. Le rapport reste borné : snapshots, recettes et rectangles Canvas sont écrits par frame.

Les images sont des reconstructions guidées par références et des créations du Tantalus. Aucune fidélité canonique 1:1 n’est certifiée. La banque complète de nacelles EEV demeure non documentée ; son poste représente les commandes, sans nouveau trajet inventé.

## Contrôles de géométrie et de parcours

La comparaison archive la géométrie native du commit `6480506e`. Les nouveaux postes sont recalculés indépendamment depuis leurs anciens sockets et leurs vrais pixels source. Les colliders, props et identités non admis restent stricts. Les 11 postes, 8 segments véhicules et déplacement de 20 px de la trappe cryo constituent les admissions explicites ; les collisions véhicules ne sont pas déclarées inchangées.

Les quatre montées utilisent W/D ou A jusqu’aux vrais pieds : cryo 376, véhicule 370, réacteur 328, support-vie 376. La trappe cryo est atteinte par marche accroupie puis E, avec retour au palier 376. Les inspections APC et UD4L utilisent leurs anciens accès et E, ouvrent le catalogue APC ou le dialogue de vol UD4L puis reprennent le contrôle ; aucun choix de départ n’est activé. Le réveil, le saut sur le matelas 610,768 et la reprise depuis l’ancienne hauteur 535,52 passent.

Le contrôle Canvas vérifie les baies avant les équipements, les sources réellement peintes des stations/machines/booth, le linge et les classeurs sur les deux coussins mesurés, ainsi que les trois petits meubles à surface 602 / pieds 624. Le recouvrement du bandeau d’armurerie découvert pendant cette QA a été corrigé ; le reçu de cet échec reste séparé.

## Les 35 espaces

| Espace | Vues | Familles suivies |
| --- | ---: | --- |
| bridge | 1 | circulation, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| briefing | 1 | circulation, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| combat-information | 1 | circulation, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, surface-details, systems, unique-props, vents, walls |
| cryo-bay | 1 | circulation, clinical-cryo, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| crew-quarters | 1 | circulation, domestic-refuge, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| mess | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| medical | 1 | circulation, clinical-cryo, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| science-lab | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| quarantine | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| armory | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| workshop | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| vehicle-bay | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| dropship-hangar | 2 | circulation, domestic-refuge, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| reactor | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| life-support | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| sensor-array | 1 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| arrival-airlock | 2 | circulation, doors, floors, furniture, instrumentation, rear-equipment, signage-identity, stations, storage, surface-details, systems, walls |
| logistics | 1 | circulation, doors, floors, furniture, instrumentation, stations, storage, storefront, surface-details, systems, walls |
| mire-archives | 1 | circulation, doors, floors, furniture, instrumentation, rear-equipment, stations, storage, surface-details, systems, walls |
| synthetic-bay | 1 | circulation, doors, floors, furniture, instrumentation, stations, storage, surface-details, systems, walls |
| cctv | 1 | circulation, doors, floors, furniture, instrumentation, live-interfaces, stations, storage, surface-details, systems, walls |
| proving-ground | 1 | circulation, doors, floors, furniture, instrumentation, rear-equipment, signage-identity, stations, storage, systems, training-hazard, walls |
| morgue | 1 | circulation, doors, floors, furniture, instrumentation, rear-equipment, stations, storage, surface-details, systems, walls |
| escape-pods | 2 | circulation, doors, floors, furniture, instrumentation, stations, storage, surface-details, systems, walls |
| durandal | 1 | circulation, doors, floors, furniture, instrumentation, stations, storage, surface-details, systems, walls |
| bioforge | 1 | circulation, doors, floors, furniture, instrumentation, rear-equipment, signage-identity, stations, storage, surface-details, systems, training-hazard, walls |
| animal-care | 1 | domestic-refuge, doors, floors, furniture, instrumentation, rear-equipment, storage, surface-details, systems, walls |
| frontier-civil-counter | 1 | domestic-refuge, doors, floors, furniture, instrumentation, rear-equipment, storage, surface-details, systems, walls |
| personal-refuge | 1 | domestic-refuge, doors, floors, furniture, hull-space, instrumentation, storage, surface-details, systems, walls |
| flight-control-cockpit | 1 | doors, floors, furniture, instrumentation, signage-identity, storage, walls |
| galley-service | 1 | doors, floors, furniture, storage, surface-details, systems, walls |
| sanitary-bay | 1 | doors, floors, furniture, storage, surface-details, systems, walls |
| engine-room | 1 | circulation, doors, floors, furniture, instrumentation, storage, surface-details, systems, walls |
| water-recycling | 1 | doors, floors, furniture, storage, surface-details, systems, walls |
| maintenance-spine | 1 | circulation, doors, floors, furniture, storage, systems, walls |

Le [JSON](coverage.json) conserve les familles, les admissions et les fichiers de chaque vue. Les traces peuvent contenir des objets des pièces voisines : leurs rectangles candidats ne certifient pas une visibilité finale après clipping, transparence ou occlusion. Les 38 fixtures ne remplacent pas 35 parcours complets.

## Preuves et limites

Bundle externe final-aggregate : report.json, source-pins.json, consumer-index.json, semantic-receipts.json, geometry-comparison.json, asset-manifest.json, index.html et contact-sheet-35.png. Les captures et traces restent hors du dépôt et du build public.

L’ancienne galerie V194 de 82 vues reste historique. Le run final-interior-2 a été interrompu par le redémarrage après 11 vues ; le run final-interior-3 s’est arrêté sur une attente du pilote omettant deux métadonnées conservées. Aucun n’est renommé passed. Le run final-interior-4 a achevé les 38 assertions de rendu puis son CLI a échoué sur l’attente d’échelle du pilote ; une clôture indépendante a vérifié ses 1093 empreintes et 81 rasters avant correction du seul pilote. La présente couverture agrège explicitement cette galerie et les dix contrôles natifs répartis entre les runs final-native-5 et final-actions-7, clos séparément sur le même produit. Les trois hashes de pilote distincts restent déclarés. Le run intermédiaire final-actions-6 reste failed : l’équipier Orlov avait priorité au point d’approche ; l’approche arrière du run final respecte cette priorité native.

Deux installations de hangar restent volontairement omises : hydraulic-accumulator T168-E02 et battery-charger T168-E03, aux positions natives 640/350 et 800/350. Le nouveau UD4L recoupe leurs réservations ; aucun socket 80 × 56 libre n’a été trouvé dans leur bande. Le lot courant admet 98 installations sur 100 (85 Canvas + 13 atlas). Ce n’est pas un remplacement universel.

Les gardes Forge/Asphodèle et les contrôles Node sont des preuves séparées suivies dans la livraison ; ils ne sont pas présentés comme des parcours effectués par cette galerie.
