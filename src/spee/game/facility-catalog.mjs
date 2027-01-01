// V226 Solstice. Stable IDs are the ones saved by citybuilder-catalog.mjs.
// Scene dressings in walking order. Work consumes inputs once per daily
// shift. Temporary output joins the same colony budget until the next pay.
const rows=[
 // administration
 ['ADM-01','desk archive map bench','Répartir le budget','Share the budget',{council:'fair_shares'}],
 ['ADM-02','desk map chair archive','Arbitrer les quotas','Set quotas',{council:'enforce_quota'}],
 ['ADM-03','map radar radio desk','Coordonner la garde','Dispatch patrols',{bonus:{defense:2,network:3}}],
 ['ADM-04','bench desk bars bars','Négocier les rations','Negotiate rations',{council:'bonus_rations',inputs:{food:2}}],
 ['ADM-05','archive server archive server','Indexer les archives','Index records',{bonus:{network:8,income:8}}],
 ['ADM-06','radio desk server radar','Relayer les manifestes','Relay manifests',{bonus:{network:6,income:14}}],
 // habitat
 ['HAB-01','bunk bunk locker','Préparer les couchettes','Prepare bunks',{morale:1}],
 ['HAB-02','bunk bunk locker sink bunk bunk','Répartir les quarts','Stagger shifts',{bonus:{water:4,thermal:2}}],
 ['HAB-03','bunk desk bunk locker bunk desk','Distribuer les repas','Serve family meals',{inputs:{food:1},morale:3}],
 ['HAB-04','lift locker bunk sink bunk bunk','Rééquilibrer les étages','Balance floors',{bonus:{energy:6,oxygen:5}}],
 ['HAB-05','bench bunk locker sink bunk bench bunk desk','Ouvrir la galerie chauffée','Heat the gallery',{bonus:{thermal:7,housing:4}}],
 ['HAB-06','bench stores tank bench','Préparer le refuge','Prepare the shelter',{inputs:{food:2},bonus:{housing:20,oxygen:3},emergency:true}],
 // life support
 ['SUP-01','turbine power turbine radiator','Synchroniser les turbines','Synchronize turbines',{bonus:{energy:12,thermal:3},emergency:true}],
 ['SUP-02','power','Coupler les batteries','Couple batteries',{bonus:{energy:8},emergency:true}],
 ['SUP-03','scrubber tank fan scrubber','Purger les filtres','Purge filters',{bonus:{oxygen:12},emergency:true}],
 ['SUP-04','pump tank sink pump','Laver les membranes','Flush membranes',{bonus:{water:10},emergency:true}],
 ['SUP-05','radiator boiler radiator pump','Purger la chaudière','Bleed the boiler',{bonus:{thermal:13,energy:2},emergency:true}],
 ['SUP-06','turbine fan boiler lift scrubber tank power pump','Régler le processeur','Tune processor',{inputs:{metal:1},terra:.5,bonus:{oxygen:30,water:8},emergency:true}],
 ['SUP-07','power scrubber locker pump','Tester les joints du sas','Pressure-test seals',{bonus:{oxygen:4,defense:.25},emergency:true}],
 ['SUP-08','power turbine tank','Amorcer la génératrice','Prime backup generator',{bonus:{energy:10},emergency:true}],
 // agriculture
 ['AGR-01','trays grow tank trays grow','Récolter les bacs','Harvest trays',{outputs:{food:6},water:true}],
 ['AGR-02','vats grow pump vats','Récolter les algues','Harvest algae',{outputs:{food:4},bonus:{oxygen:3},water:true}],
 ['AGR-03','grow trays crates vats trays grow','Récolter la serre','Harvest greenhouse',{outputs:{food:9},terra:.07,water:true}],
 ['AGR-04','galley table table sink','Servir le mess','Serve the mess',{inputs:{food:2},morale:5}],
 ['AGR-05','cold crates radiator cold','Régler les groupes froids','Tune cold storage',{bonus:{food:6,energy:2}}],
 ['AGR-06','galley press vats crates','Conditionner les rations','Pack rations',{outputs:{food:5},water:true}],
 // industry
 ['IND-01','drill','Extraire en surface','Run surface drill',{outputs:{ore:4}}],
 ['IND-02','lift ore drill stores ore bench','Remonter un wagonnet','Hoist ore cart',{outputs:{ore:8}}],
 ['IND-03','ore furnace tank ore','Concasser le minerai','Mill ore',{inputs:{ore:4},outputs:{metal:2}}],
 ['IND-04','furnace ore crane furnace','Couler les lingots','Cast ingots',{inputs:{ore:8},outputs:{metal:4}}],
 ['IND-05','press stores crane bench','Former les panneaux','Press panels',{inputs:{metal:6},outputs:{panel:3}}],
 ['IND-06','loader workbench crane stores','Ajuster les cadres','Fit panel frames',{inputs:{metal:2},outputs:{panel:1}}],
 ['IND-07','vats tank press pump','Mouler le revêtement','Mould cladding',{inputs:{metal:4},outputs:{panel:2}}],
 ['IND-08','workbench server stores desk','Réviser un drone','Overhaul a drone',{helper:'drone',inputs:{metal:1}}],
 ['IND-09','workbench crane stores loader','Dépanner un bâtiment','Repair a building',{mend:true,inputs:{panel:2}}],
 // medicine and science
 ['SCI-01','cot sink locker cot','Installer le dispensaire','Set up clinic',{bonus:{care:2},morale:2}],
 ['SCI-02','pod cot sink bed pod','Soigner un équipier','Treat a crew member',{tend:true,inputs:{food:1}}],
 ['SCI-03','glass sink cot bars','Fermer le secteur sanitaire','Isolate treatment ward',{bonus:{care:3,defense:.5}}],
 ['SCI-04','radar map radio ore','Cartographier la zone','Map the site',{terra:.12,bonus:{network:4}}],
 ['SCI-05','glass server glass desk','Archiver les observations','Log observations',{bonus:{defense:1.5,network:3}}],
 ['SCI-06','pod cold pod server','Stabiliser la cryostase','Stabilize cryosleep',{bonus:{energy:3,oxygen:4,care:1}}],
 ['SCI-07','diagnostic workbench server locker','Réviser un synthétique','Overhaul a synthetic',{helper:'synth',inputs:{metal:1}}],
 // security
 ['DEF-01','barrier','Renforcer le mur','Shore up wall',{inputs:{panel:1},bonus:{defense:1.5},emergency:true}],
 ['DEF-02','barrier power locker radio','Contrôler le sas blindé','Check armored gate',{bonus:{defense:1},emergency:true}],
 ['DEF-03','turret','Calibrer la tourelle','Calibrate sentry',{inputs:{metal:1},bonus:{defense:3}}],
 ['DEF-04','radar beam radio locker','Balayer le périmètre','Sweep perimeter',{bonus:{defense:1.25,network:1}}],
 ['DEF-05','bunk locker rack map bunk bunk','Relever la sentinelle','Relieve watches',{inputs:{food:1},bonus:{defense:2},morale:1}],
 ['DEF-06','rack locker stores workbench','Distribuer la dotation','Issue guard equipment',{inputs:{metal:1},bonus:{defense:2.5}}],
 ['DEF-07','bars tank stores bench','Préparer le confinement','Prepare containment',{bonus:{defense:1,oxygen:4},emergency:true}],
 ['DEF-08','radar radio server map','Recouper les échos','Correlate returns',{bonus:{defense:1.5,network:5}}],
 // community
 ['SOC-01','board desk desk archive','Former les apprentis','Train apprentices',{bonus:{income:10},morale:1}],
 ['SOC-02','chair desk chair bench','Tenir une permanence','Run support session',{morale:3}],
 ['SOC-03','bar table table galley','Ouvrir le foyer','Open lounge',{inputs:{food:2},morale:5}],
 ['SOC-04','memorial bench bench archive','Organiser une veillée','Hold a vigil',{morale:2}],
 ['SOC-05','bench trays desk stores bench','Organiser le marché','Open market',{bonus:{income:20},morale:1}],
 // transportation
 ['SPA-01','beam','Baliser la piste','Light the pad',{bonus:{income:14,network:2}}],
 ['SPA-02','crane crates stores loader radio map','Trier les arrivages','Sort arrivals',{bonus:{income:40},inputs:{food:2}}],
 ['SPA-03','rover workbench crane loader','Réparer le véhicule actif','Repair selected vehicle',{ride:'repair'}],
 ['SPA-04','rail bench barrier desk','Réguler les navettes','Dispatch shuttles',{bonus:{energy:2,income:18}}],
 ['SPA-05','map crane radio server lift stores','Acheminer les préfabriqués','Ship prefab modules',{inputs:{panel:2},bonus:{income:70,network:5}}],
 // logistics
 ['LOG-01','stores crates loader stores','Décharger la soute','Unload ship cargo',{unload:true}],
 ['LOG-02','tank','Ravitailler le véhicule actif','Refuel selected vehicle',{ride:'fuel'}],
 ['LOG-03','power','Délester le réseau','Shed auxiliary loads',{bonus:{energy:3,network:3},emergency:true}],
 ['LOG-04','pump tank power pump','Relancer le pompage','Restart pumps',{bonus:{water:6,thermal:2},emergency:true}],
 ['LOG-05','press crates sink stores','Recycler les chutes','Recycle scrap',{inputs:{panel:1},outputs:{metal:1},bonus:{water:2}}]
];
export const FACILITIES=Object.freeze(Object.fromEntries(rows.map(([id,decor,fr,en,q])=>['CB-'+id,Object.freeze({
 ...q,fr,en,decor:Object.freeze(decor.split(' ')),inputs:Object.freeze(q.inputs??{}),outputs:Object.freeze(q.outputs??{}),bonus:Object.freeze(q.bonus??{})
})])));
