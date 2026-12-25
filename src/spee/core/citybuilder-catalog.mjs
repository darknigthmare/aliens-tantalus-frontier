// Deterministic 5m x 5m City Builder kernel covering all 65 structures from V167/V102, 3 Alien kits, 5 physical flows & compartment bridge (V174).
export const GRID_UNIT_M=5;

export const COLONY_KITS=Object.freeze({
 wy:{id:'wy',name:'Weyland-Yutani (Hadley\'s Hope 1:1)',costMult:1.15,maintenanceRate:0.85,acidResistance:0.8},
 seegson:{id:'seegson',name:'Seegson (Sevastopol 1:1)',costMult:0.85,maintenanceRate:1.3,acidResistance:0.45},
 frontier:{id:'frontier',name:'Indépendant Frontière (NEAR_1TO1)',costMult:1.0,maintenanceRate:1.0,acidResistance:0.65}
});

// Compact schema: [id, category, name, fidelity, cellsW, cellsD, tier, fpsInterior, energy, oxygen, water, thermal, network, housing, cost]
const RAW_STRUCTURES=[
 // 1. Administration (6)
 ['CB-ADM-01','administration','Centre administratif','1TO1_DERIVED',3,3,2,true,-6,-2,-1,-2,4,0,420],
 ['CB-ADM-02','administration','Bureau du gouverneur','NEAR_1TO1',3,2,4,true,-5,-2,-1,-2,4,0,680],
 ['CB-ADM-03','administration','Salle de commandement','1TO1_DERIVED',4,3,3,true,-10,-2,-1,-3,8,0,640],
 ['CB-ADM-04','administration','Tribunal / Bureau Marshal','1TO1_DERIVED',3,2,3,true,-4,-2,-1,-2,2,0,460],
 ['CB-ADM-05','administration','Archives / Mainframe','1TO1_DERIVED',2,2,3,true,-8,0,0,-4,10,0,520],
 ['CB-ADM-06','administration','Centre de communications','1TO1_DERIVED',2,3,2,true,-8,-1,0,-2,12,0,450],
 // 2. Habitat (6)
 ['CB-HAB-01','habitat','Abri préfabriqué','1TO1_DERIVED',2,1,1,true,-2,-2,-1,-2,0,4,120],
 ['CB-HAB-02','habitat','Dortoir ouvrier','1TO1_DERIVED',3,2,2,true,-5,-6,-4,-4,-1,16,320],
 ['CB-HAB-03','habitat','Logement familial','1TO1_DERIVED',3,2,2,true,-5,-5,-4,-4,-2,12,380],
 ['CB-HAB-04','habitat','Immeuble pressurisé','NEAR_1TO1',4,3,4,true,-14,-16,-12,-10,-4,48,920],
 ['CB-HAB-05','habitat','Quartier résidentiel','1TO1_DERIVED',6,4,4,true,-18,-20,-16,-14,-6,64,1280],
 ['CB-HAB-06','habitat','Refuge / Abri tempête','NEAR_1TO1',2,2,1,true,-3,2,0,-1,0,0,220],
 // 3. Support vital (8)
 ['CB-SUP-01','life_support','Générateur (réacteur local)','1TO1_DERIVED',3,2,1,true,30,0,-2,4,0,0,340],
 ['CB-SUP-02','life_support','Accumulateur (batteries)','NEAR_1TO1',2,1,1,false,8,0,0,0,0,0,150],
 ['CB-SUP-03','life_support','Station oxygène (MOX/scrubber)','1TO1_DERIVED',2,2,2,true,-8,24,-2,0,0,0,310],
 ['CB-SUP-04','life_support','Purificateur / Recyclage eau','NEAR_1TO1',2,2,1,true,-6,0,22,0,0,0,280],
 ['CB-SUP-05','life_support','Centrale thermique','NEAR_1TO1',3,2,2,true,-5,0,-2,28,0,0,320],
 ['CB-SUP-06','life_support','Processeur atmosphérique','1TO1_DERIVED',12,12,4,true,80,120,20,40,4,0,4200],
 ['CB-SUP-07','life_support','Sas pressurisé principal','1TO1_DERIVED',2,2,1,true,-2,0,0,-1,0,0,160],
 ['CB-SUP-08','life_support','Générateur de secours diesel/pile','NEAR_1TO1',2,1,1,true,12,0,0,2,0,0,180],
 // 4. Agriculture & nourriture (6)
 ['CB-AGR-01','agriculture','Serre hydroponique','1TO1_DERIVED',3,2,2,true,-6,6,-6,-4,0,0,340],
 ['CB-AGR-02','agriculture','Ferme à algues','NEAR_1TO1',2,2,1,true,-4,8,-5,-2,0,0,240],
 ['CB-AGR-03','agriculture','Bio-ferme modulaire','NEAR_1TO1',4,3,3,true,-10,10,-10,-6,-1,0,620],
 ['CB-AGR-04','agriculture','Cantine / Mess colonial','1TO1_DERIVED',3,2,2,true,-4,-3,-4,-2,-1,0,300],
 ['CB-AGR-05','agriculture','Chambre froide vivres','NEAR_1TO1',2,2,2,true,-5,0,-1,-4,0,0,250],
 ['CB-AGR-06','agriculture','Unité de rations synthétiques','1TO1_DERIVED',2,2,3,true,-6,-1,-3,-1,0,0,380],
 // 5. Industrie & extraction (9)
 ['CB-IND-01','industry','Foreuse minière de surface','1TO1_DERIVED',3,3,1,false,-8,0,-2,0,0,0,300],
 ['CB-IND-02','industry','Mine souterraine (puits)','1TO1_DERIVED',4,4,2,true,-14,-4,-4,-2,-1,0,680],
 ['CB-IND-03','industry','Raffinerie de minerais','1TO1_DERIVED',4,3,2,true,-16,-2,-6,6,-1,0,640],
 ['CB-IND-04','industry','Fonderie industrielle','1TO1_DERIVED',4,4,3,true,-20,-4,-6,12,-1,0,820],
 ['CB-IND-05','industry','Usine de préfabriqués 5 m','NEAR_1TO1',4,3,3,true,-14,-2,-2,2,-2,0,760],
 ['CB-IND-06','industry','Atelier P-5000 & véhicules','1TO1_DERIVED',4,3,2,true,-10,-2,-2,-1,-1,0,540],
 ['CB-IND-07','industry','Usine chimique / polymères','NEAR_1TO1',3,3,3,true,-14,-2,-6,4,-1,0,700],
 ['CB-IND-08','industry','Atelier électronique / CRT','1TO1_DERIVED',3,2,3,true,-10,-2,0,-2,2,0,620],
 ['CB-IND-09','industry','Dépôt de maintenance lourde','NEAR_1TO1',3,3,2,true,-6,-1,-1,-1,0,0,360],
 // 6. Science & médical (7)
 ['CB-SCI-01','science_medical','Infirmerie de terrain','1TO1_DERIVED',2,2,1,true,-4,-2,-2,-2,-1,0,260],
 ['CB-SCI-02','science_medical','Hôpital colonial (MedPod)','1TO1_DERIVED',4,3,3,true,-12,-6,-6,-4,-2,0,840],
 ['CB-SCI-03','science_medical','Laboratoire de quarantaine','1TO1_DERIVED',3,3,3,true,-10,-2,-3,-3,-2,0,720],
 ['CB-SCI-04','science_medical','Laboratoire géologique / atmosphère','1TO1_DERIVED',3,2,2,true,-8,-1,-2,-2,2,0,480],
 ['CB-SCI-05','science_medical','Centre de xénobiologie','1TO1_DERIVED',4,3,4,true,-14,-3,-4,-4,-3,0,1050],
 ['CB-SCI-06','science_medical','Station cryogénique coloniale','1TO1_DERIVED',3,2,2,true,-10,0,-1,-6,-1,0,500],
 ['CB-SCI-07','science_medical','Atelier de diagnostic synthétique','1TO1_DERIVED',3,2,3,true,-9,-1,0,-2,2,0,660],
 // 7. Militaire & défense (8)
 ['CB-DEF-01','defense','Mur périmétrique modulaire','1TO1_DERIVED',2,1,1,false,0,0,0,0,0,0,90],
 ['CB-DEF-02','defense','Porte blindée / Sas véhicule','1TO1_DERIVED',2,2,2,true,-3,0,0,0,-1,0,240],
 ['CB-DEF-03','defense','Tourelle automatique UA 571-C','1TO1_DERIVED',1,1,2,false,-3,0,0,0,-1,0,280],
 ['CB-DEF-04','defense','Tour de guet & projecteur','NEAR_1TO1',2,2,1,true,-3,0,0,0,-1,0,200],
 ['CB-DEF-05','defense','Caserne / Garnison USCM','1TO1_DERIVED',4,3,3,true,-8,-6,-4,-4,-2,12,720],
 ['CB-DEF-06','defense','Armurerie sécurisée','1TO1_DERIVED',2,2,2,true,-4,-1,0,-1,-1,0,420],
 ['CB-DEF-07','defense','Bunker de confinement','NEAR_1TO1',3,3,4,true,-6,4,-2,-2,-1,0,880],
 ['CB-DEF-08','defense','Station radar & capteurs périmètre','1TO1_DERIVED',2,2,3,true,-7,0,0,-1,4,0,520],
 // 8. Social & culture (5)
 ['CB-SOC-01','social','École / Centre formation','1TO1_DERIVED',3,2,3,true,-4,-3,-2,-2,-1,0,380],
 ['CB-SOC-02','social','Centre de soutien psychologique','NEAR_1TO1',2,2,2,true,-3,-2,-1,-2,-1,0,320],
 ['CB-SOC-03','social','Salle commune / Bar ouvrier','1TO1_DERIVED',3,2,2,true,-4,-3,-3,-2,-1,0,340],
 ['CB-SOC-04','social','Chapelle / Mémorial colonial','1TO1_DERIVED',2,2,2,true,-2,-1,0,-1,0,0,220],
 ['CB-SOC-05','social','Place couverte / Concourse','1TO1_DERIVED',4,3,4,true,-6,-4,-2,-4,0,0,640],
 // 9. Spatial & transport (5)
 ['CB-SPA-01','space_transport','Pad d\'atterrissage UD-4L','1TO1_DERIVED',4,4,1,false,-4,0,0,0,-1,0,360],
 ['CB-SPA-02','space_transport','Spatioport cargo lourd','1TO1_DERIVED',8,6,4,true,-16,-4,-4,-4,4,0,1800],
 ['CB-SPA-03','space_transport','Hangar M577 & rovers','1TO1_DERIVED',4,3,2,true,-6,-2,-1,-2,-1,0,520],
 ['CB-SPA-04','space_transport','Station de rail Transit','1TO1_DERIVED',3,2,3,true,-8,-1,0,-1,2,0,580],
 ['CB-SPA-05','space_transport','Relais chantier orbital','NEAR_1TO1',6,6,5,true,-24,-4,-4,-4,8,0,2600],
 // 10. Logistique & réseaux (5)
 ['CB-LOG-01','logistics','Entrepôt de fret modulaire','1TO1_DERIVED',3,3,1,true,-2,0,0,-1,0,0,200],
 ['CB-LOG-02','logistics','Silo carburant / cryogaz','1TO1_DERIVED',2,2,2,false,-2,0,0,0,0,0,260],
 ['CB-LOG-03','logistics','Nœud de distribution E/O₂','NEAR_1TO1',1,1,1,false,0,0,0,0,2,0,110],
 ['CB-LOG-04','logistics','Station de pompage & conduites','NEAR_1TO1',2,2,2,true,-4,0,10,0,0,0,240],
 ['CB-LOG-05','logistics','Centre de recyclage déchets','NEAR_1TO1',3,2,2,true,-5,2,6,0,0,0,310]
];

export const CITYBUILDER_STRUCTURES_V167=Object.freeze(RAW_STRUCTURES.map(([id,category,name,fidelity,cellsW,cellsD,tier,fpsInterior,energy,oxygen,water,thermal,network,housing,costCredits])=>Object.freeze({
 id,category,name,fidelity,cellsW,cellsD,
 widthM:cellsW*GRID_UNIT_M,
 depthM:cellsD*GRID_UNIT_M,
 tier,fpsInterior,
 flows:Object.freeze({energy,oxygen,water,thermal,network}),
 housing,costCredits
})));

const STRUCTURE_MAP=new Map(CITYBUILDER_STRUCTURES_V167.map(s=>[s.id,s]));

export function getStructureProfile(id){
 return STRUCTURE_MAP.get(id)??null;
}

export function createColonyGrid(id,{tier=1,civilCredits=2000}={}){
 if(typeof id!=='string'||!id||!Number.isSafeInteger(tier)||tier<1||tier>5||!Number.isSafeInteger(civilCredits)||civilCredits<0)throw Error('Invalid colony grid');
 return {version:1,id,tier,gridUnitM:GRID_UNIT_M,civilCredits,structures:[]};
}

export function placeColonyStructure(colony,{instanceId,profileId,kit='frontier',gx,gz}){
 const profile=getStructureProfile(profileId);
 const kitSpec=COLONY_KITS[kit];
 if(!profile||!kitSpec||typeof instanceId!=='string'||!instanceId||colony.structures.some(s=>s.instanceId===instanceId))throw Error('Invalid structure placement');
 if(!Number.isSafeInteger(gx)||!Number.isSafeInteger(gz))throw Error('Invalid 5m grid coordinates');
 if(profile.tier>colony.tier)throw Error('Colony tier too low for structure');
 const cost=Math.round(profile.costCredits*kitSpec.costMult);
 if(colony.civilCredits<cost)throw Error('Insufficient civil credits');
 const overlap=colony.structures.some(a=>{
  const ap=getStructureProfile(a.profileId);
  return gx<a.gx+ap.cellsW&&gx+profile.cellsW>a.gx&&gz<a.gz+ap.cellsD&&gz+profile.cellsD>a.gz;
 });
 if(overlap)throw Error('Grid plot occupied');
 return {
  ...colony,
  civilCredits:colony.civilCredits-cost,
  structures:[...colony.structures,{instanceId,profileId,kit,gx,gz,enabled:true}]
 };
}

export function colonyResourceBudget(colony){
 const totals={energy:0,oxygen:0,water:0,thermal:0,network:0,housing:0,maintenanceIndex:0};
 for(const s of colony.structures){
  if(!s.enabled)continue;
  const p=getStructureProfile(s.profileId);
  const k=COLONY_KITS[s.kit];
  totals.energy+=p.flows.energy;
  totals.oxygen+=p.flows.oxygen;
  totals.water+=p.flows.water;
  totals.thermal+=p.flows.thermal;
  totals.network+=p.flows.network;
  totals.housing+=p.housing;
  totals.maintenanceIndex+=k.maintenanceRate;
 }
 totals.maintenanceIndex=Math.round(totals.maintenanceIndex*100)/100;
 return {
  ...totals,
  powered:totals.energy>=0,
  breathable:totals.oxygen>=0,
  viable:totals.energy>=0&&totals.oxygen>=0&&totals.water>=0
 };
}

// Bridges the 5m City Builder state directly into compartments.mjs room/circuit format for FPS inspection.
export function buildColonyCompartmentNetwork(colony){
 const budget=colonyResourceBudget(colony);
 const rooms=colony.structures.filter(s=>getStructureProfile(s.profileId)?.fpsInterior).map(s=>({
  id:s.instanceId,
  profileId:s.profileId,
  circuit:getStructureProfile(s.profileId).category==='life_support'?'priority':'general'
 }));
 return {
  rooms,
  portals:[],
  circuits:{priority:colony.structures.some(s=>s.enabled&&getStructureProfile(s.profileId).flows.energy>0),general:budget.powered},
  emergency:true
 };
}
