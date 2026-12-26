# V105 — Industrie et chaînes de production — USCM : THE PERPETUAL CONQUEST
V13/V70/V73 relues. Priorité aux identités et variantes officielles; aucune nouvelle source primaire inspectée. Les chaînes et chiffres de simulation sont originaux, non données canon. Rapprocher Alien_Base via H01/LORE-01.
## Références industrielles à qualifier
P-5000 Power Loader, Colonial Construction Vehicle, MX11A1 Hovertread (VEH70-07); OX Series HAMPV, Cobb-C/D Grasshopper, XT-37 Stinger/XT-37C (VEH70-08); UD-4S Skycrane, Cargo Lifter (VEH70-05). Classification et fonctions exactes à vérifier avant admission. Nostromo et remorque raffinerie (Alien), Jackson's Star (Romulus), Hadley's Hope (Aliens), Sevastopol (Isolation), complexes Fiorina 161 (Alien 3): références architecturales par œuvre, pas interchangeables. PRP73-04/06 stockage et maintenance, TEC72 support vital, SHP69 cargos. Chaque modèle: identité, variante, dimensions attestées, rig, cockpit, sièges, sockets, animation, collision, état et droits.
## Chaînes de production originales
| Chaîne | Intrants abstraits | Étapes | Sorties |
|---|---|---|---|
| Métallurgie | minerai, énergie | extraction, transport, raffinage | métal, résidus |
| Construction | métal, composites, pièces | atelier, assemblage, livraison | modules |
| Maintenance | pièces, outils, énergie | diagnostic, réparation | équipement disponible |
| Agriculture | eau, énergie, semences fictives | serre, récolte, stockage | nourriture |
| Support vital | eau, énergie, consommables | traitement fictif | réserves de service |
| Recyclage | déchets, énergie | tri, récupération | matériaux secondaires |
| Logistique | stock, capacité transport | réservation, chargement, transit | livraison |
| Recherche | échantillons fictifs, temps | analyse abstraite | dossier, accès |
Recettes de jeu seulement; aucun procédé réel dangereux. Équipements militaires fictifs via réquisition et ateliers abstraits.
## Simulation
ResourceLot {id,type,quantity,siteId,containerId,quality}; Recipe {id,version,inputs,outputs,duration,requirements}; ProductionJob {id,recipeId,reservationIds,workerIds,machineIds,progress,state,revision}; CargoOrder {id,source,destination,lotIds,vehicleId,state}; MachineState {id,assetRef,condition,energy,operatorId,taskId}. Quantités non négatives, réservation atomique, débit borné par intrants/énergie/personnel/capacité, sorties uniques. Files de production, priorités, entretien, pièces, usure, arrêt, annulation et remboursement non consommé. Recyclage rendement borné, pas boucle de création gratuite.
## Gameplay incarné
Marine visite mine, atelier, raffinerie, dépôt, hangar; observe machines et opérateurs, peut piloter véhicule industriel si qualifié, déplacer cargaison, réparer via interactions fictives, escorter convoi ou secourir installation. Console RTS: ordres, files, stock, débit, goulots, routes, coûts, alertes. Même lot physique et état entre vues. Animation chargement, levage, convoyeurs, portes, grues, livraison, usure; progression liée aux événements et non au rendu.
## Logistique et optimisation
Chaîne dépôt->véhicule->atelier->entrepôt->cargo; capacités masse/volume, parentage acyclique, trajet, délai, panne, perte et récupération. Simulation proche détaillée, distante agrégée, événements idempotents, recalcul local, instancing/HLOD, budgets V06. Aucun stock créé par culling ou reprise.
## Prompts
IND105-01 audit identités; 02 gisements; 03 extraction; 04 raffinage; 05 ateliers; 06 machines/rigs; 07 stocks; 08 transport; 09 maintenance; 10 console RTS/FPS; 11 simulation distante; 12 QA. Addenda IND V13, G01/G02, VEH70, PRP73, GP84; pas nouveaux tickets V99 sans qualification. Tests réservation, manque intrant, panne, annulation, livraison unique, transfert imbriqué, reprise, visite FPS, non-régression 2D. Aucun asset/runtime/test/merge/déploiement.
