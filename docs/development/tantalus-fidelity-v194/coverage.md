# Couverture des décors Tantalus — v194

Baseline : `f1478fb6c30e992a9e5a40f16f6815f7c3025ab3`. **35 espaces, 82 vues, 81 rasters**, dont 55 décors et 26 feuilles d’acteurs. Tous les chemins dessinés, 1192 consommateurs du plan natif et 22 familles partagées sont classés ; aucune fidélité « 1:1 » n’est déclarée. La classification ci-dessous décrit la baseline ; le reçu final d’adaptation est ajouté en tête.

Les fichiers restent hors du dépôt et du build public. Le JSON conserve chaque consommateur, sa famille, son module et son pointeur vers l’inventaire natif complet ; les rectangles réellement dessinés sont dans les reçus de la baseline.


## Intégration et vérification finales

Les **35 espaces /82 vues** passent sur les11 modules et10 PNG actuels, avec1073 sources/rasters/script pinnés avant/après, aucune erreur JavaScript/HTTP et sept contrôles natifs réussis. Le fichier machine détaille les reçus de chaque scène et les décisions de conservation. Une adaptation vérifiée du projet ne certifie pas une fidélité1:1 à la franchise.

Les corps d’instruments, stockage et services précédemment signalés hors lot sont maintenant raccordés par equipment/fittings/identity/services. Les outils et grands cutouts compatibles, les consoles spécialisées, véhicules, objets personnels et acteurs restent explicitement conservés ; ils ne sont pas déclarés intégralement remplacés.

La seule évolution physique admise concerne03 : le support auparavant sur l’ancien canopy535,52 devient le matelas visible610,768 (x4663,w110), avec sol624, opérateur4720, ancien accès conservé et110 de longueur libre. Le réveilE après le beat natif, le saut réel et la reprise depuis l’ancienne hauteur ont passé. Tous les autres supports, collisions, ouvertures et plans natifs restent stricts par rapport à la baseline.

Parcours joués après fixtures déclarées : maintenance ouest/estE aller-retour ; trappeC+marche puisE entrée/sortie ; hangarD/S/A versz−80 ; réveilE ; saut sur matelas ; reprise depuis l’ancien canopy. Ces parcours représentatifs restent distincts des82 fixtures de rendu.

Le terminal Nexus et le vendeur concept de logistique sont corrigés, les repères jaunes sont peints après le matériau des plateformes, les trois lits fermés restent derrière les acteurs sur624 et03 possède sa propre verrière transparente.

Preuves externes du bundle final-model : report.json, consumer-index.json, semantic-receipts.json, geometry-comparison.json, asset-manifest.json, index.html et contact-sheet-35.png. Les anciens reçus failed des pilotes sont conservés séparément ; ils ne sont pas renommés passed.

La commande complète a achevé les82comparaisons et les septparcours, puis a quitté avec code1 lors du seul JSON.stringify du rapport global (RangeError: Invalid string length, snapshots natifs cumulés). `assembly-failure.json` conserve cet échec ; `report.json` est explicitement un **reçu de récupération**, pas le statut CLI original. Les82preuves géométriques, les82reçus sémantiques et les traces natives ont été relus et réassemblés avec des références de fichiers. La comparaison originale des1073empreintes a réussi avant l’écriture de ces preuves ; les cartes de valeurs du reçu sont reconstruites depuis les fichiers produit gelés et le script exécuté archivé, ce que le JSON déclare.

Le script livré sérialise désormais les snapshots et recettes par frame, avec un rapport global compact. Le bundle writer-check contient une nouvelle exécution réelle passée sur une vue, ses cartes brutes avant/après identiques et0erreur ; ses1072empreintes produit correspondent à la récupération, seule l’empreinte du script d’écriture corrigé diffère. Aucune nouvelle galerie82n’a été simulée ou inventée.

## Actions repérées dans la baseline (historique)

- **P0 — logistique :** remplacer/remapper le vrai crop `station_source_1448x1086.png`, boutique complète « NEXUS STATION ARMORY » avec vendeur et armes. Une teinte ne corrige ni le texte ni le rôle.
- **P1 — lots encore incomplets :** consoles natives `annex-stations-front`, équipements hérités `rear-equipment-v134`, stockage technique, instrumentation, fluides/puissance et enrichissements Canvas. Ils ne sont couverts ni par le seul mur ni par les six meubles annoncés.
- **P1 — compositions particulières :** passerelle/hangar gardent leurs propres enveloppes PNG ; REFUGE possède son masque de fenêtre et sa personnalisation ; les capsules proches du sol et le canopy ouvert sont distincts du PNG cryopod.
- **Conserver les détails compatibles :** véhicules militaires, petits outils, caisses et grands cutouts métalliques ne présentent pas de défaut « cartoon » démontré. Toute identité M577/UD-4L ou franchise reste à vérifier avec une référence précise.
- **Préserver le vivant :** les animaux/humains et leurs animations ne sont pas un lot décor. Le chat holographique bleu fait partie du système personnalisable du refuge.

## Familles requises et responsabilité

| Famille | Responsable | État baseline / action |
|---|---|---|
| walls | layout | assigned-reference-adaptation — Keep native bridge/hangar envelopes, training wall and REFUGE custom window aperture in the map; interior-wall atlas alone does not cover them. |
| floors | layout | assigned-reference-adaptation — Keep feet/supportY, underside cutaway, hangar z0..-80 and cart occlusion. |
| circulation | layout | assigned-reference-adaptation — Keep real collision/support endpoints and readable ladder landing. |
| doors | reference_design | assigned-reference-adaptation — Keep pair ids, E range, clear opening, arrivals and maintenance second endpoint. |
| vents | reference_design | assigned-reference-adaptation — Preserve duct route and readability independently of decorative vents. |
| furniture | furnishings | assigned-partial-reference-adaptation — Six referenced sprites are being produced; their existence does not cover all atlas cells or specialized assemblies. |
| rear-equipment | root-followup | unassigned-review-or-retain — Four detailed frontal industrial assemblies. Retain compatible material or map to explicit references; do not replace blindly. |
| stations | root-followup | unassigned-reference-review — Ten specialized station cells. Preserve console state, interaction face, glyph overlay and role; furniture lot does not cover this atlas. |
| surface-details | root-followup | unassigned-review-or-retain — Plausible detailed everyday items. Retain compatible cells; require references only for a stated identity claim. |
| unique-props | root-followup | retain-contract-review-identity — Detailed metallic props are not a demonstrated cartoon defect. Preserve pivots/footprints and review identity per prop. |
| vehicles | root-followup | preserve-review-identity — Keep readable side cutout and 4x4 APC action cycle. Neither filename nor inventory proves an exact UD-4L/M577 match. |
| storefront | root | replace-logistics-conflict-review-armory — P0: logistics contains baked NEXUS STATION ARMORY shop/vendor/guns. Replace/remap its actual cargo consumer, not merely recolor. |
| instrumentation | root-followup | unassigned-reference-adaptation — Replace/adapt visible housings and screen language while preserving changing values, feed, prompts and status semantics. |
| storage | root-followup | unassigned-reference-adaptation — Map specialized storage independently of generic tables; retain personal/sealed storage state and room purpose. |
| systems | root-followup | unassigned-reference-adaptation — Map connected assemblies and equipment silhouettes without moving service collision/route contracts. |
| clinical-cryo | root-and-furnishings | partial-cryo-sprite-only — Real foreground cryo capsules/open canopy are Canvas consumers separate from cryopod.png. Keep clinical framing, canopy/player order and Echo8 locker interaction. |
| live-interfaces | root-followup | preserve-runtime-adapt-housing — Keep live projection/feed as Canvas; a static console replacement cannot replace the functional screen. |
| signage-identity | root-followup | unassigned-reference-adaptation — Preserve readable functional destination labels; project text is adaptation, not source-exact set dressing. |
| training-hazard | root-followup | preserve-functional-review-housing — Preserve target cycle, hazard on/off readability and hit/collision contracts. Only actual admitted arsenal cells are in scope. |
| domestic-refuge | root-followup | unassigned-reference-adaptation-preserve-customization — Adapt habitat materials and fixtures while retaining animal identity, care contracts, portrait/hologram/customization and window mask. |
| hull-space | root | preserve-cutaway-contract — Preserve the newly verified cutaway and personalized exterior aperture; decorative planet is a simulated view. |
| actors | outside-scenery-scope | preserve — Observed and visually inspected for audit completeness; no character/animal redesign is implied by a scenery task. |

## Les 35 espaces

Les familles ci-dessous combinent plan natif et rasters dessinés. Le JSON distingue les rasters candidats dans le viewport des appels hors écran. Une union de salle sur un deck ne prouve pas qu’un objet voisin est visible dans cette salle.

| Espace réel | Vues | Plan natif | Familles décor requises |
|---|---:|---:|---|
| bridge (main-room) | 2 | 31 | circulation, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| briefing (main-room) | 2 | 29 | circulation, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| combat-information (main-room) | 2 | 29 | circulation, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, surface-details, systems, unique-props, vents, walls |
| cryo-bay (main-room) | 2 | 36 | circulation, clinical-cryo, doors, floors, furniture, instrumentation, live-interfaces, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| crew-quarters (main-room) | 2 | 27 | circulation, domestic-refuge, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| mess (main-room) | 2 | 30 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| medical (main-room) | 2 | 33 | circulation, clinical-cryo, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| science-lab (main-room) | 2 | 28 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, unique-props, vents, walls |
| quarantine (main-room) | 2 | 27 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| armory (main-room) | 2 | 38 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| workshop (main-room) | 2 | 29 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| vehicle-bay (main-room) | 2 | 27 | circulation, doors, floors, furniture, instrumentation, signage-identity, storage, storefront, surface-details, systems, unique-props, vehicles, vents, walls |
| dropship-hangar (main-room) | 5 | 27 | circulation, domestic-refuge, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| reactor (main-room) | 2 | 28 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| life-support (main-room) | 2 | 30 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| sensor-array (main-room) | 2 | 27 | circulation, doors, floors, furniture, instrumentation, signage-identity, stations, storage, surface-details, systems, training-hazard, unique-props, vehicles, vents, walls |
| arrival-airlock (annex) | 3 | 39 | circulation, doors, floors, furniture, instrumentation, rear-equipment, signage-identity, stations, storage, surface-details, systems, walls |
| logistics (annex) | 3 | 42 | circulation, doors, floors, furniture, instrumentation, stations, storage, storefront, surface-details, systems, walls |
| mire-archives (annex) | 3 | 37 | circulation, doors, floors, furniture, instrumentation, rear-equipment, stations, storage, surface-details, systems, walls |
| synthetic-bay (annex) | 3 | 39 | circulation, doors, floors, furniture, instrumentation, stations, storage, surface-details, systems, walls |
| cctv (annex) | 3 | 40 | circulation, doors, floors, furniture, instrumentation, live-interfaces, stations, storage, surface-details, systems, walls |
| proving-ground (annex) | 3 | 64 | circulation, doors, floors, furniture, instrumentation, rear-equipment, signage-identity, stations, storage, systems, training-hazard, walls |
| morgue (annex) | 3 | 38 | circulation, doors, floors, furniture, instrumentation, rear-equipment, stations, storage, surface-details, systems, walls |
| escape-pods (annex) | 3 | 36 | circulation, doors, floors, furniture, instrumentation, stations, storage, surface-details, systems, walls |
| durandal (annex) | 3 | 39 | circulation, doors, floors, furniture, instrumentation, stations, storage, surface-details, systems, walls |
| bioforge (annex) | 3 | 38 | circulation, doors, floors, furniture, instrumentation, rear-equipment, signage-identity, stations, storage, surface-details, systems, training-hazard, walls |
| animal-care (annex) | 2 | 53 | domestic-refuge, doors, floors, furniture, instrumentation, rear-equipment, storage, surface-details, systems, walls |
| frontier-civil-counter (annex) | 2 | 39 | domestic-refuge, doors, floors, furniture, instrumentation, rear-equipment, storage, surface-details, systems, walls |
| personal-refuge (annex) | 2 | 41 | domestic-refuge, doors, floors, furniture, hull-space, instrumentation, storage, surface-details, systems, walls |
| flight-control-cockpit (annex) | 1 | 24 | doors, floors, furniture, instrumentation, signage-identity, storage, walls |
| galley-service (annex) | 1 | 28 | doors, floors, furniture, storage, surface-details, systems, walls |
| sanitary-bay (annex) | 1 | 28 | doors, floors, furniture, storage, surface-details, systems, walls |
| engine-room (annex) | 3 | 30 | circulation, doors, floors, furniture, instrumentation, storage, surface-details, systems, walls |
| water-recycling (annex) | 1 | 25 | doors, floors, furniture, storage, surface-details, systems, walls |
| maintenance-spine (annex) | 4 | 36 | circulation, doors, floors, furniture, storage, systems, walls |

## Les 21 rasters du plan principal

Tous sont vus dans les vrais consommateurs. Les noms désignent des fichiers du projet, pas une preuve d’origine artistique.

| Fichier | Famille | Décision audit |
|---|---|---|
| /assets/openai/hub/armory-v169/tantalus_source_1448x1086.png | storefront | P1 — review-project-branding-and-baked-vendor. Baked TANTALUS ARMORY storefront, vendor and brand/signage. Room role is armory; art is project-specific, not documentary franchise scenery. |
| /assets/openai/hub/layers/command-bridge-far.png | walls | P1 — assigned-shell-adaptation. Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. |
| /assets/openai/hub/layers/engineering-hangar-far.png | walls | P1 — assigned-shell-adaptation. Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. |
| /assets/openai/hub/layers/v138/interior-wall-atlas.png | walls | P1 — assigned-shell-adaptation. Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. |
| /assets/openai/hub/props/armory-counter-v61.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/bunk-module.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/cryopod.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/hangar-control-booth-v61.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/life-support-scrubber.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/quarantine-unit.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/reactor-column.png | unique-props | P2 — retain-compatible-review-reference. Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. |
| /assets/openai/hub/props/v134/rear-equipment-atlas.png | rear-equipment | P1 — unassigned-map-reference-or-retain. Four wide detailed frontal command/industrial/galley/clinical equipment assemblies. Shared inherited consumer separate from furniture atlases. |
| /assets/openai/hub/props/v139/annex-stations-front-atlas.png | stations | P1 — unassigned-map-reference-or-retain. Ten specialized frontal consoles with CRTs, diagnostics and role housings. Generic industrial identity; functional state overlays must remain live. |
| /assets/openai/hub/props/v139/dropship-hangar-side.png | vehicles | P1 — preserve-contract-review-vehicle-reference. Readable detailed military side cutout; exact UD-4L shape is unverified. |
| /assets/openai/hub/props/v139/furniture-atlas.png | furniture | P1 — assigned-partial-six-sprite-adaptation. Detailed frontal/side furniture and service kit. Some slight visible top planes; judge each actual target cell in the strict section, not the whole atlas in isolation. |
| /assets/openai/hub/props/v139/service-front-atlas.png | furniture | P1 — assigned-partial-six-sprite-adaptation. Detailed frontal/side furniture and service kit. Some slight visible top planes; judge each actual target cell in the strict section, not the whole atlas in isolation. |
| /assets/openai/hub/props/v139/ship-front-atlas.png | furniture | P1 — assigned-partial-six-sprite-adaptation. Detailed frontal/side furniture and service kit. Some slight visible top planes; judge each actual target cell in the strict section, not the whole atlas in isolation. |
| /assets/openai/hub/props/v139/surface-details-atlas.png | surface-details | P2 — retain-compatible-cell-review. Twelve mundane detailed worktop cutouts, trays, mugs, tools, towels and samples. No evidence that all must be replaced. |
| /assets/openai/metroidvania/props/electrical-arc-hazard.png | training-hazard | P1 — review-housing-style-preserve-danger-readability. Very bright saturated cyan arc spanning two pylons. Functional danger cue, not proven franchise-specific machinery. |
| /assets/openai/sprites/normalized/vehicles/m577-apc-action-sheet.png | vehicles | P1 — preserve-contract-review-vehicle-reference. Military APC action sheet, sixteen side profiles/actions; visible wheel layout does not establish exact M577 identity. |
| /assets/story/voyage-v192/navigation-table-body.png | live-interfaces | P2 — preserve-table-and-live-projection-contract. Heavy detailed layered navigation-table body, slightly visible top plane; actual live projection is a separate Canvas consumer. |

## Familles hors des lots initiaux (historique baseline ; décisions finales dans le JSON)

### rear-equipment

Four detailed frontal industrial assemblies. Retain compatible material or map to explicit references; do not replace blindly.

- 0 instances Canvas du plan ; 1 fichiers raster observés.
- Espaces : animal-care, arrival-airlock, bioforge, frontier-civil-counter, mire-archives, morgue, proving-ground.
- Types Canvas : aucun dans ces plans.
- Consommateurs : hub-room-parallax-v134.js:getHubRearEquipmentLayoutV134/drawHubRoomParallaxV134.

### stations

Ten specialized station cells. Preserve console state, interaction face, glyph overlay and role; furniture lot does not cover this atlas.

- 0 instances Canvas du plan ; 1 fichiers raster observés.
- Espaces : arrival-airlock, bioforge, bridge, briefing, cctv, combat-information, crew-quarters, cryo-bay, dropship-hangar, durandal, escape-pods, life-support, logistics, medical, mess, mire-archives, morgue, proving-ground, reactor, science-lab, sensor-array, synthetic-bay.
- Types Canvas : aucun dans ces plans.
- Consommateurs : hub-v71-runtime.js:drawAnnexPropLayerV71 ; src/hub-game.js#drawInteractionProp.

### surface-details

Plausible detailed everyday items. Retain compatible cells; require references only for a stated identity claim.

- 0 instances Canvas du plan ; 1 fichiers raster observés.
- Espaces : animal-care, armory, arrival-airlock, bioforge, bridge, briefing, cctv, combat-information, crew-quarters, cryo-bay, dropship-hangar, durandal, engine-room, escape-pods, frontier-civil-counter, galley-service, life-support, logistics, medical, mess, mire-archives, morgue, personal-refuge, quarantine, reactor, sanitary-bay, science-lab, sensor-array, synthetic-bay, vehicle-bay, water-recycling, workshop.
- Types Canvas : aucun dans ces plans.
- Consommateurs : hub-workstation-details-v139.js:drawHubWorkstationDetailsV139 ; src/hub-workstation-details-v139.js#drawHubWorkstationDetailsV139.

### unique-props

Detailed metallic props are not a demonstrated cartoon defect. Preserve pivots/footprints and review identity per prop.

- 0 instances Canvas du plan ; 7 fichiers raster observés.
- Espaces : armory, bridge, briefing, combat-information, crew-quarters, cryo-bay, dropship-hangar, life-support, medical, mess, quarantine, reactor, science-lab, sensor-array, vehicle-bay, workshop.
- Types Canvas : aucun dans ces plans.
- Consommateurs : src/hub-game.js#drawInteractionProp ; src/hub-room-life-v136.js#drawModularHangar.

### vehicles

Keep readable side cutout and 4x4 APC action cycle. Neither filename nor inventory proves an exact UD-4L/M577 match.

- 0 instances Canvas du plan ; 2 fichiers raster observés.
- Espaces : armory, dropship-hangar, life-support, quarantine, reactor, sensor-array, vehicle-bay, workshop.
- Types Canvas : aucun dans ces plans.
- Consommateurs : src/hub-depth-runtime-v188.js#drawDepthOccluderV188 ; src/hub-room-life-v136.js#drawVehicleBayActorV58.

### storefront

P0: logistics contains baked NEXUS STATION ARMORY shop/vendor/guns. Replace/remap its actual cargo consumer, not merely recolor.

- 0 instances Canvas du plan ; 2 fichiers raster observés.
- Espaces : armory, logistics, quarantine, vehicle-bay, workshop.
- Types Canvas : aucun dans ces plans.
- Consommateurs : src/hub-armory-scene-v169.js#withHubArmoryStorefrontV169.

### instrumentation

Replace/adapt visible housings and screen language while preserving changing values, feed, prompts and status semantics.

- 93 instances Canvas du plan ; 0 fichiers raster observés.
- Espaces : animal-care, armory, arrival-airlock, bioforge, bridge, briefing, cctv, combat-information, crew-quarters, cryo-bay, dropship-hangar, durandal, engine-room, escape-pods, flight-control-cockpit, frontier-civil-counter, life-support, logistics, medical, mess, mire-archives, morgue, personal-refuge, proving-ground, quarantine, reactor, science-lab, sensor-array, synthetic-bay, vehicle-bay, workshop.
- Types Canvas : camera-dome, capsule-readout, chronometers, clock, clock-bank, comms-rack, communications, diagnostics, emergency-lamp, hazard-monitor, intercom, oxygen-readout, patch-bay, pressure-gauges, radio-rack, reel-recorder, sensor-calibration, sensor-head, signal, status-beacon.
- Consommateurs : hub-room-batch-details-v168.js:drawHubRoomBatchDetailsV168 ; hub-room-dressing-v134.js:drawEquipment ; hub-room-enrichment-v177.js:drawHubRoomEnrichmentV177 ; hub-room-identity-v137.js:drawHubRoomIdentityV137 ; hub-room-service-details-v165.js:drawHubRoomServiceDetailsV165 ; src/hub-room-batch-details-v168.js#drawHubRoomBatchDetailsV168 ; src/hub-room-dressing-v134.js#drawHubRoomDressingV134/drawEquipment ; src/hub-room-enrichment-v177.js#drawHubRoomEnrichmentV177 ; src/hub-room-service-details-v165.js#drawHubRoomServiceDetailsV165.

### storage

Map specialized storage independently of generic tables; retain personal/sealed storage state and room purpose.

- 116 instances Canvas du plan ; 1 fichiers raster observés.
- Espaces : animal-care, armory, arrival-airlock, bioforge, bridge, briefing, cctv, crew-quarters, cryo-bay, dropship-hangar, durandal, engine-room, escape-pods, flight-control-cockpit, frontier-civil-counter, galley-service, life-support, logistics, maintenance-spine, medical, mess, mire-archives, morgue, personal-refuge, proving-ground, quarantine, reactor, sanitary-bay, science-lab, sensor-array, synthetic-bay, vehicle-bay, water-recycling, workshop.
- Types Canvas : ammo-shelf, animal-supply, archive-rack, bin, cable-spool, cargo-manifest, cargo-rack, case, chart-cart, coat-hooks, cold-storage, compute-rack, conditional-state-variant, document-rack, flight-kit, freight-storage, lab-sample-rack, linen-cabinet, locker, map-case, medical-cabinet, medical-stock, muster-kit, oxygen-locker, parts-bin, parts-bins, personal-storage, ration-shelf, records, sample-fridge, sample-storage, sealed-crew-locker, sealed-record, secured-rack, server-rack, specimen-cabinet, spill-kit, sterile-storage, tool-board, tool-chest, tool-shadowboard, weapons-cleaning.
- Consommateurs : hub-annex-fixtures-v138.js:drawHubAnnexFixturesV138 ; hub-room-batch-details-v168.js:drawHubRoomBatchDetailsV168 ; hub-room-dressing-v134.js:drawEquipment ; hub-room-enrichment-v177.js:drawHubRoomEnrichmentV177 ; hub-room-identity-v137.js:drawHubRoomIdentityV137 ; src/hub-echo8-locker-v188.js#drawInteractionProp ; src/hub-room-batch-details-v168.js#drawHubRoomBatchDetailsV168 ; src/hub-room-dressing-v134.js#drawHubRoomDressingV134/drawEquipment ; src/hub-room-enrichment-v177.js#drawHubRoomEnrichmentV177 ; src/hub-voyage-v188.js#drawInteractionProp.

### systems

Map connected assemblies and equipment silhouettes without moving service collision/route contracts.

- 187 instances Canvas du plan ; 2 fichiers raster observés.
- Espaces : animal-care, armory, arrival-airlock, bioforge, bridge, briefing, cctv, combat-information, crew-quarters, cryo-bay, dropship-hangar, durandal, engine-room, escape-pods, frontier-civil-counter, galley-service, life-support, logistics, maintenance-spine, medical, mess, mire-archives, morgue, personal-refuge, proving-ground, quarantine, reactor, sanitary-bay, science-lab, sensor-array, synthetic-bay, vehicle-bay, water-recycling, workshop.
- Types Canvas : air, air-filter, battery-charger, cable-distribution, cable-run, cable-tray, coolant-loop, cylinder, drink-dispenser, electrical, electrical-cabinet, electrical-isolator, engine-manifold, filter-panel, filter-stack, habitat, hose-reel, hydraulic-accumulator, hygiene, hygiene-dispenser, inspection-hatch, lamp, manifold, occluders, pipe, power-socket, pressure-station, safety-callpoint, sanitation-unit, serving-hatch, skid-ties-fuel-hose-boarding-box, utensil-rail, valve-box, valves, vent, vent-return, wash-station, water-treatment.
- Consommateurs : hub-annex-fixtures-v138.js:drawHubAnnexFixturesV138 ; hub-room-batch-details-v168.js:drawHubRoomBatchDetailsV168 ; hub-room-dressing-v134.js:drawEquipment ; hub-room-enrichment-v177.js:drawHubRoomEnrichmentV177 ; hub-room-identity-v137.js:drawHubRoomIdentityV137 ; hub-room-service-details-v165.js:drawHubRoomServiceDetailsV165 ; src/hub-prologue-rooms-v188.js#drawDepthFloorV116 ; src/hub-room-batch-details-v168.js#drawHubRoomBatchDetailsV168 ; src/hub-room-dressing-v134.js#drawHubRoomDressingV134/drawEquipment ; src/hub-room-enrichment-v177.js#drawHubRoomEnrichmentV177 ; src/hub-room-service-details-v165.js#drawHubRoomServiceDetailsV165 ; src/hub-v51-runtime.js#drawTraversalOcclusions.

### clinical-cryo

Real foreground cryo capsules/open canopy are Canvas consumers separate from cryopod.png. Keep clinical framing, canopy/player order and Echo8 locker interaction.

- 9 instances Canvas du plan ; 0 fichiers raster observés.
- Espaces : cryo-bay, medical.
- Types Canvas : closed-service-feed, conditional-state-variant, near-floor-capsule, open-canopy-overlay, service-rail, task-light, wall-lining.
- Consommateurs : src/hub-clinical-bay-v139.js#drawHubClinicalBayV139 ; src/hub-prologue-rooms-v188.js#drawInteractionProp ; src/hub-prologue-rooms-v188.js#drawWorld ; src/hub-voyage-v188.js#drawInteractionProp.

### live-interfaces

Keep live projection/feed as Canvas; a static console replacement cannot replace the functional screen.

- 3 instances Canvas du plan ; 1 fichiers raster observés.
- Espaces : bridge, briefing, cctv, combat-information, cryo-bay.
- Types Canvas : briefing-projection, live-remote-camera-feed-and-CRT-overlay, voyage-projection.
- Consommateurs : hub-training-v132.js:drawSecurityFeedV132 ; src/hub-prologue-rooms-v188.js#drawInteractionProp ; src/hub-voyage-v188.js#drawInteractionProp ; src/hub-voyage-v188.js#drawInteractionProp -> src/voyage-navigation-art-v192.js#drawVoyageNavigationBodyV192.

### signage-identity

Preserve readable functional destination labels; project text is adaptation, not source-exact set dressing.

- 21 instances Canvas du plan ; 0 fichiers raster observés.
- Espaces : armory, arrival-airlock, bioforge, bridge, briefing, combat-information, crew-quarters, cryo-bay, dropship-hangar, flight-control-cockpit, life-support, medical, mess, proving-ground, quarantine, reactor, science-lab, sensor-array, vehicle-bay, workshop.
- Types Canvas : air-filters, communications, exterior, manifold, medical-sign, personal-storage, planning-board, power-bus, sample-storage, sealed-observation, secured-rack, serving-hatch, sterile-storage, tool-board, warning-sign.
- Consommateurs : hub-room-dressing-v134.js:drawEquipment ; hub-room-identity-v137.js:drawHubRoomIdentityV137 ; src/hub-room-identity-v137.js#drawHubRoomIdentityV137.

### training-hazard

Preserve target cycle, hazard on/off readability and hit/collision contracts. Only actual admitted arsenal cells are in scope.

- 0 instances Canvas du plan ; 3 fichiers raster observés.
- Espaces : bioforge, dropship-hangar, life-support, proving-ground, reactor, sensor-array.
- Types Canvas : aucun dans ces plans.
- Consommateurs : hub-annex-fixtures-v138.js:drawHubAnnexFixturesV138 ; hub-v81-runtime.js:drawProvingImpactsV81 ; hub-v81-runtime.js:drawProvingTargetsV81 ; src/hub-room-life-v136.js#drawModularHangar.

### domestic-refuge

Adapt habitat materials and fixtures while retaining animal identity, care contracts, portrait/hologram/customization and window mask.

- 0 instances Canvas du plan ; 7 fichiers raster observés.
- Espaces : animal-care, crew-quarters, dropship-hangar, frontier-civil-counter, personal-refuge.
- Types Canvas : aucun dans ces plans.
- Consommateurs : hub-v71-runtime.js:drawHubPassageDoorV142 -> hub-door-passage-v142.js:drawHubDoorFaceV142 ; refuge-art-v87.js:drawRefugeLayerV87 ; refuge-art-v87.js:drawRefugeLayerV87(decor) ; ship-animal-habitat-v87.js:drawShipAnimalHabitatV87 ; ship-companion-controller-v87.js:draw -> ship-animal-enclosure-art-v87.js:drawShipAnimalEnclosuresV87 ; ship-companion-controller-v87.js:draw -> ship-animal-terrarium-art-v87.js:drawShipAnimalTerrariumV87 ; ship-port-room-v87.js:drawShipPortRoomV87 -> ship-animal-enclosure-art-v87.js ; ship-port-room-v87.js:drawShipPortRoomV87 -> ship-animal-terrarium-art-v87.js ; ship-port-room-v87.js:drawShipPortRoomV87 -> ship-port-art-v87.js:drawPortPropV87.

## Revue visuelle des 81 rasters

Les neuf planches proviennent des blobs Git originaux, revérifiés par SHA256. Elles ont toutes été ouvertes et lues. L’audit détaillé des onze cutouts historiques/véhicules/boutiques est conservé séparément. La perspective se juge dans la scène avec les pivots : quelques atlas montrent des plans supérieurs ou des cellules en trois quarts, mais cela ne démontre pas à lui seul un mauvais placement de tous leurs crops.

- render-baseline/raw-contact-01.png (`render-baseline/raw-contact-01.png`) : objets 1–9.
- render-baseline/raw-contact-02.png (`render-baseline/raw-contact-02.png`) : objets 10–18.
- render-baseline/raw-contact-03.png (`render-baseline/raw-contact-03.png`) : objets 19–27.
- render-baseline/raw-contact-04.png (`render-baseline/raw-contact-04.png`) : objets 28–36.
- render-baseline/raw-contact-05.png (`render-baseline/raw-contact-05.png`) : objets 37–45.
- render-baseline/raw-contact-06.png (`render-baseline/raw-contact-06.png`) : objets 46–54.
- render-baseline/raw-contact-07.png (`render-baseline/raw-contact-07.png`) : objets 55–63.
- render-baseline/raw-contact-08.png (`render-baseline/raw-contact-08.png`) : objets 64–72.
- render-baseline/raw-contact-09.png (`render-baseline/raw-contact-09.png`) : objets 73–81.

| Fichier réellement consommé | Famille | Constat et suite |
|---|---|---|
| layers/command-bridge-far.png | walls | P1 — Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. assigned-shell-adaptation. |
| v139/service-front-atlas.png | furniture | P1 — Detailed frontal/side furniture and service kit. Some slight visible top planes; judge each actual target cell in the strict section, not the whole atlas in isolation. assigned-partial-six-sprite-adaptation. |
| v139/furniture-atlas.png | furniture | P1 — Detailed frontal/side furniture and service kit. Some slight visible top planes; judge each actual target cell in the strict section, not the whole atlas in isolation. assigned-partial-six-sprite-adaptation. |
| v139/ship-front-atlas.png | furniture | P1 — Detailed frontal/side furniture and service kit. Some slight visible top planes; judge each actual target cell in the strict section, not the whole atlas in isolation. assigned-partial-six-sprite-adaptation. |
| v139/surface-details-atlas.png | surface-details | P2 — Twelve mundane detailed worktop cutouts, trays, mugs, tools, towels and samples. No evidence that all must be replaced. retain-compatible-cell-review. |
| v138/interior-wall-atlas.png | walls | P1 — Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. assigned-shell-adaptation. |
| props/vent-entrance.png | vents | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| bioforge/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| v139/annex-stations-front-atlas.png | stations | P1 — Ten specialized frontal consoles with CRTs, diagnostics and role housings. Generic industrial identity; functional state overlays must remain live. unassigned-map-reference-or-retain. |
| voyage-v192/navigation-table-body.png | live-interfaces | P2 — Heavy detailed layered navigation-table body, slightly visible top plane; actual live projection is a separate Canvas consumer. preserve-table-and-live-projection-contract. |
| props/cryopod.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/lift-door.png | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| npcs/tamsin-velez-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/david-8r-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/echo-a-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/mara-vega-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| player/echo9-marine-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| mire-archives/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| cctv/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| escape-pods/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| v87/refuge-props-atlas.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| props/bunk-module.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| npcs/bishop-9-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/leila-s-rensen-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/noor-okafor-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/asha-mbaye-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| morgue/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| synthetic-bay/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| armory-v169/tantalus_source_1448x1086.png | storefront | P1 — Baked TANTALUS ARMORY storefront, vendor and brand/signage. Room role is armory; art is project-specific, not documentary franchise scenery. review-project-branding-and-baked-vendor. |
| vehicles/m577-apc-action-sheet.png | vehicles | P1 — Military APC action sheet, sixteen side profiles/actions; visible wheel layout does not establish exact M577 identity. preserve-contract-review-vehicle-reference. |
| props/quarantine-unit.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/armory-counter-v61.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| npcs/sanaa-doyle-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/pablo-reyes-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/inez-harlow-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/cal-mercer-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| proving-ground/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| durandal/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| logistics/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| layers/engineering-hangar-far.png | walls | P1 — Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. assigned-shell-adaptation. |
| props/hangar-control-booth-v61.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/electrical-arc-hazard.png | training-hazard | P1 — Very bright saturated cyan arc spanning two pylons. Functional danger cue, not proven franchise-specific machinery. review-housing-style-preserve-danger-readability. |
| arrival-airlock/door.webp | doors | P1 — Detailed metal framed opening/hatch. Source likeness unverified; compare opening and wall foot in actual native target rather than raw outline alone. assigned-door-hatch-adaptation. |
| v87/port-props.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| v139/dropship-hangar-side.png | vehicles | P1 — Readable detailed military side cutout; exact UD-4L shape is unverified. preserve-contract-review-vehicle-reference. |
| props/reactor-column.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/life-support-scrubber.png | unique-props | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| npcs/rook-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/idris-kwan-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/jun-park-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| npcs/maksim-orlov-locomotion-sheet.png | actors | P3 — Detailed player/NPC locomotion sheet; outside scenery redesign. Preserve identity, pivot and animation cells. preserve-outside-scenery. |
| v134/rear-equipment-atlas.png | rear-equipment | P1 — Four wide detailed frontal command/industrial/galley/clinical equipment assemblies. Shared inherited consumer separate from furniture atlases. unassigned-map-reference-or-retain. |
| props/supply-crates.png | storage | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/ceiling-cables.png | systems | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/maintenance-pipe.png | systems | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| armory-v169/station_source_1448x1086.png | storefront | P0 — Baked NEXUS STATION ARMORY retail facade, vendor and weapons; actual consumer is logistics. Concrete text/room-role conflict. replace-or-remap-logistics-consumer. |
| v82/proving-ground-wall-v82.webp | walls | P1 — Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. assigned-shell-adaptation. |
| v82/proving-ground-ceiling-beam-v82.png | walls | P1 — Detailed panelled wall/background. Main flight envelopes and proving-ground material are distinct consumers; no single wall-atlas swap covers them. assigned-shell-adaptation. |
| props/wall-ladder.png | circulation | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| props/overhead-catwalk.png | circulation | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| v81/proving-ground-target-cycle-v81.png | training-hazard | P2 — Eight-stage silhouette target raise/hit/fall cycle on metal base; functional range animation. preserve-cycle-review-housing. |
| openai/arsenal-props-atlas.png | training-hazard | P1 — Detailed military/alien equipment collage. Several cells use three-quarter angles; scope only actual admitted proving-ground crops, not every atlas object. review-actual-crops-for-section-perspective. |
| props/floor-segment.png | floors | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| v87/habitat-props.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| v87/port-vendor-atlas.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/moka-atlas.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/brume-atlas.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/luciole-atlas.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/enclosure-props.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| v87/noisette-atlas-v2.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/cafe-atlas.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/tic-atlas-v2.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/tac-atlas-v2.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/terrarium-props.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| v87/mica-atlas-v2.png | actors | P3 — Stylized animated animal/vendor identity; outside scenery redesign. Preserve species, identity and animation cell contract. preserve-outside-scenery. |
| v87/habitat-wall.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| stars/stars-01-distant-field.png | hull-space | P2 — Distant stars or decorative Ceto planet texture; REFUGE view is explicitly simulated. No source-exact claim. preserve-aperture-and-semantic-role. |
| planet/planet-02-ceto-basin.png | hull-space | P2 — Distant stars or decorative Ceto planet texture; REFUGE view is explicitly simulated. No source-exact claim. preserve-aperture-and-semantic-role. |
| layers/habitat-quarters-overhead.png | floors | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |
| v87/refuge-hologram-atlas.png | domestic-refuge | P1 — Domestic/animal-care industrial cutouts with visible top surfaces. REFUGE has deliberate personal portrait, window and blue-cat hologram slots; customization must remain. review-material-and-perspective-preserve-care-and-customization. |
| layers/habitat-quarters-foreground.png | floors | P2 — Detailed metallic industrial cutout/material. No demonstrated cartoon defect in this audit; source identity is unverified. retain-compatible-review-reference. |

## Preuves et limites

- Galerie 82 vues (`render-baseline/index.html`), 35 vues représentatives (`render-baseline/contact-sheet-35.png`), consommateurs réels (`render-baseline/consumer-index.json`), rapport (`render-baseline/report.json`), hashes raster (`render-baseline/asset-manifest.json`).
- Audit des onze cutouts (`render-baseline/raster-specials-audit.md`), couverture machine complète (`coverage.json`).
- Les fixtures de rendu ne remplacent pas 35 parcours ; la visite REFUGE a utilisé son entrée native E car sa reprise active est volontairement normalisée.
- Les intersections écran sont des candidats rectangulaires ; clipping, alpha et recouvrement ne sont pas reconstruits. Les opérations vectorielles sont classées depuis les plans/modules, pas interceptées individuellement.
- Les vues couvrent la baseline f1478, pas encore les remplacements en cours. Aucun espace n’est déclaré terminé par cet inventaire.
