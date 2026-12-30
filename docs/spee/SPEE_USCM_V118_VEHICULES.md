# V118 — Véhicules terrestres et atmosphériques — USCM : THE PERPETUAL CONQUEST
V70 relue; appliquer V06/V11/V60/V83/V105/V111. Aucun nouveau dépouillement primaire. Candidats documentaires repris ci-dessous, non certifiés:
## VEH70-01 — Blindés et transports USCM
Cibles à vérifier : M577, M570, M579.
## VEH70-02 — Blindés lourds
Cibles à vérifier : M22 Jackson, M40 Ridgeway.
## VEH70-03 — Appui militaire fictif
Cibles à vérifier : M201 MLRS, M292.
## VEH70-04 — Aéronefs militaires
Cibles à vérifier : AD-19C/D Bearcat, Mi-220 Krokodil, MiG-730, VP-153D Kremlin.
## VEH70-05 — Dropships et manutention aérienne
Cibles à vérifier : UD-4L Cheyenne, UD-4S Skycrane, Cargo Lifter.
## VEH70-06 — Transport colonial
Cibles à vérifier : RT01, Terra-Truck 6×6, Aerodyne Light VTOL Gyrocar.
## VEH70-07 — Construction et industrie
Cibles à vérifier : P-5000, Colonial Construction Vehicle, MX11A1 Hovertread.
## VEH70-08 — Véhicules légers et spécialisés
Cibles à vérifier : OX Series HAMPV, Cobb-C/D Grasshopper, XT-37 Stinger, XT-37C.
## VEH70-09 — Secours, EVA et services
Cibles à vérifier : EVA-7C, EVAC-3, RF-30F Service Skiff.
## VEH70-10 — Drones et appareils autonomes
Cibles à vérifier : Echo Probe, Audi lunar quattro, drone 302.
## VEH70-11 — Jeux anciens et variantes licenciées
Cibles à vérifier : APC et Power Loader Infestation, Iron Tortoise, APC Bug Hunt.
## VEH70-12 — Intégration et certification
Cibles à vérifier : Tous véhicules admis.
## Contrats proposés
## Fiches individuelles
VehicleRef, VariantRef, VehicleInstance, Seat, CargoSlot, Attachment, PresentationProfile. Distinguer véhicule nommé, classe, variante, cosmétique, époque, continuité et source. Relever silhouette, dimensions attestées, matériaux, cockpit, intérieur, accès, roues/chenilles/propulsion fictive, éclairage, sons, animations et capacités documentées. Inconnues explicites; géométrie estimée ou originale séparée. Aucun mécanisme réel d'armement.
## Gameplay
Pilotage/conduite selon qualification, accès physique, embarquement/débarquement, sièges et occupants persistants, transport de marchandises, manutention, secours, exploration, maintenance abstraite. Vue cockpit, externe, passager et RTS autorisé; même instance et inventaire. Power Loader: manipulation de props de jeu avec sockets et contraintes fictives. Appareils atmosphériques: transition hangar/orbite/atmosphère/sol selon V06/V10; pas de téléportation ni traversée terrain non chargé. Transport imbriqué croiseur/dropship/APC/Marine selon compatibilité attestée ou originale. 
## Production et optimisation
Sprites multi-vues, pivots, animations, modèles GLB proposés, PBR, rig, sockets, collision simplifiée, LOD/HLOD, impostors, streaming, audio par état, VFX poussière/eau/éclairage selon environnement. Intérieurs attestés prioritaires, connecteurs originaux signalés. Budget V06 et tests réels avant certification.
## Persistance
Affectation unique, parentage acyclique, capacité sièges/fret, transfert atomique, état et maintenance, sauvegarde/reprise, événements idempotents. Distant agrégé indépendant du culling. 
## Prompts
VEH118-01 sources; 02 APC/blindés; 03 civils; 04 industriels; 05 Power Loaders; 06 dropships; 07 cockpits/intérieurs; 08 animations/audio/VFX; 09 conduite/pilotage; 10 transport imbriqué; 11 optimisation/persistance; 12 QA. Addenda VEH70/VEH/D02/3D83/2D82/CERT85; pas nouveaux tickets V99/V115. Tests accès, capacité, transfert unique, collision, transition, reprise, LOD, non-régression 2D. Aucun asset/runtime/test/merge/déploiement.
