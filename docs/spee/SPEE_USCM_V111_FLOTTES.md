# V111 — Flottes militaires et civiles — USCM : THE PERPETUAL CONQUEST
V69 relue; appliquer V04/V10/V60/V101/V109/V110. Références candidates, non certifiées, reprises de V69:
## SHP69-01 — Croiseurs militaires
## SHP69-02 — Transports militaires et classes RPG
## SHP69-03 — Remorqueurs et cargos
## SHP69-04 — Exploration et colonisation
## SHP69-05 — Vaisseaux indépendants et secours
## SHP69-06 — Flotte des jeux
## SHP69-07 — Flotte des romans et comics
## SHP69-08 — Ingénieurs et AVP
## SHP69-09 — Navettes et dropships
## SHP69-10 — Concepts et variantes abandonnées
## SHP69-11 — Stations et structures
## SHP69-12 — Production et intégration
## Contrats proposés
## Identités et fidélité
Distinguer ShipClass, HullVariant, NamedShip, ShipInstance, Compartment, AssetEvidence. Vérifier époque, source, dimensions, silhouette, matériaux, ponts, accès, cockpit, hangars, soutes, cryo, équipage, interfaces, sons et animations. Ne pas inventer plans intérieurs officiels; DOCUMENTED_GEOMETRY/ESTIMATED/ORIGINAL_CONNECTOR distincts. Droits avant production. Aucun nouveau dépouillement primaire.
## Flotte persistante
Fleet {id,authorityRef,shipIds,assignment,revision}; ShipAssignment {id,shipId,crewIds,missionId,routeId,state}; Berth {id,shipId,capacity,occupantIds}; MaintenanceJob {id,shipId,reservationIds,progress,state}. Propriété, exploitant, commandement et mandat distincts. Affectation unique, disponibilité, quarts, fatigue, ravitaillement, entretien, capacité cargo et appareils embarqués. Acquisition par affectation/réquisition ou commerce civil autorisé; aucun achat universel de croiseur.
## Hub incarné
Marine dispose d'un vaisseau d'affectation, quartiers, mess, armurerie, infirmerie, hangar, passerelle, opérations, cryo et atelier selon plan attesté. Routines équipage, briefing, départ dropship, retour, rapport. Transfert entre vaisseaux par trajet et accès; aucune téléportation depuis console. Même état des entités en FPS/TPS/RTS. Vaisseaux distants simulés par événements, matérialisation sans duplication.
## Commandement et chantiers
Console physique flotte: carte, affectations, état, équipages, cargaisons, maintenance, missions et alertes. Groupes de transport, secours, recherche, escorte fictive et opérations militaires abstraites. Chantiers orbitaux: réservation, assemblage progressif, inspection, mise en service, réparation, démantèlement; animations originales si non attestées. Coûts et durées fictifs à équilibrer. Communications et ordres distants V110; permissions, révocation, délais et reprise.
## Prompts
FLT111-01 sources/classes; 02 silhouettes et extérieurs; 03 plans intérieurs; 04 équipages; 05 hangars et transport imbriqué; 06 maintenance; 07 chantiers; 08 affectations; 09 console flotte; 10 missions autonomes; 11 streaming/persistance; 12 QA. Addenda SHP69/SHP/D01/D02/M01/GP84, pas nouveaux tickets V99. Tests transfert unique, équipage indisponible, cargo, panne, chantier, ordre distant, reprise, retour au hub, non-régression 2D. Aucun asset/runtime/test/merge/déploiement.
