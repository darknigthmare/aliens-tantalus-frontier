// Original procedural catalogue. Not astronomical measurements or franchise canon.
export const GENERATOR='alien-galaxy-v1';
const AU=149597870700,G=6.67430e-11;
function rng(key){let h=2166136261;for(const c of key){h=Math.imul(h^c.charCodeAt(0),16777619);}return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
const range=(r,a,b)=>a+(b-a)*r();
function body(r,id,kind,orbitM,parentMass){
 const radiusM=kind==='moon'?range(r,150000,2500000):range(r,1500000,12000000);
 const density=range(r,2200,6500),massKg=4*Math.PI/3*radiusM**3*density;
 const pressurePa=r()<.35?0:Math.round(range(r,100,250000));
 return {id,kind,provenance:'ORIGINAL',radiusM,massKg,gravity:G*massKg/radiusM**2,orbitM,periodSeconds:2*Math.PI*Math.sqrt(orbitM**3/(G*(parentMass+massKg))),atmosphere:{pressurePa,kind:pressurePa===0?'vacuum':'unclassified'},moons:[]};
}
function startSystem(seed,cell){
 if(!Number.isSafeInteger(seed)||!Array.isArray(cell)||cell.length!==3||!cell.every(Number.isSafeInteger))throw Error('Invalid system address');
 const id=GENERATOR+':'+seed+':'+cell.join(','),r=rng(id);
 const star={id:id+':star',massKg:range(r,.35,1.8)*1.98847e30,temperatureK:Math.round(range(r,3200,8500)),provenance:'ORIGINAL'};
 return {id,r,star};
}
// An address can be drawn and targeted without allocating a single planet.
// Both paths consume the same two stellar draws from the original V1 seed.
export function stellarSeed(seed,cell){return startSystem(seed,cell).star;}
export function generateSystem(seed,cell){
 const {id,r,star}=startSystem(seed,cell);
 const planets=[];let orbit=range(r,.15,.6)*AU;
 const count=1+Math.floor(r()*8);
 for(let i=0;i<count;i++){const p=body(r,id+':p'+i,'planet',orbit,star.massKg);const n=Math.floor(r()*4);let moonOrbit=p.radiusM*5;for(let j=0;j<n;j++){p.moons.push(body(r,p.id+':m'+j,'moon',moonOrbit,p.massKg));moonOrbit*=2;}planets.push(p);orbit*=range(r,1.5,2.1);}
 return {id,generator:GENERATOR,seed,cell:[...cell],provenance:'ORIGINAL',star,planets};
}
export function resolveSystem(seed,cell,authored=new Map()){
 const generated=generateSystem(seed,cell);const entry=authored.get(generated.id);
 if(entry===undefined)return generated;
 if(entry.id!==generated.id||!entry.sourceRef||!['CANON_REFERENCE','ORIGINAL_AUTHORED'].includes(entry.provenance))throw Error('Invalid authored override');
 return structuredClone(entry);
}

// Physical franchise homage sites at their real astronomical places in their star systems (Owner decision 2026-12-25).
// Visitable physically in-universe (subject to eraLock), never allowed as main campaign planets (Marche d'Ophir OR-11..41).
export function createFranchiseHomageAtlas(seed=2179){
 if(!Number.isSafeInteger(seed))throw Error('Invalid atlas seed');
 const specs=[
  {cell:[39,0,-1],starSystem:'Zeta² Reticuli',sourceRef:'SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md',eraRange:[2093,2184],bodies:[
   {id:'calpamos',kind:'gas_giant',name:'Calpamos',moons:[
    {id:'lv-426',name:'LV-426 (Acheron / Hadley\'s Hope)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2179_ALIENS'},
    {id:'lv-223',name:'LV-223 (Complexe Ingénieur)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2093_PROMETHEUS'}
   ]}
  ]},
  {cell:[39,1,-1],starSystem:'Zeta Reticuli (Secteur KG-348)',sourceRef:'SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md',eraRange:[2137,2184],bodies:[
   {id:'kg-348',kind:'gas_giant',name:'KG-348',stations:[
    {id:'sevastopol-station',name:'Sevastopol Station (Seegson)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2137_ISOLATION'}
   ]}
  ]},
  {cell:[52,-4,8],starSystem:'Fiorina 16 (Secteur Neroid)',sourceRef:'SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md',eraRange:[2179,2184],bodies:[
   {id:'fiorina-161',kind:'planet',name:'Fiorina « Fury » 161',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2179_ALIEN3'}
  ]},
  {cell:[65,2,-6],starSystem:'Système LV-410 (Jackson\'s Star)',sourceRef:'SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md',eraRange:[2142,2184],bodies:[
   {id:'lv-410',kind:'planet',name:'Jackson\'s Star (LV-410)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2142_ROMULUS',stations:[
    {id:'renaissance-station',name:'Renaissance Station (Remus / Romulus)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2142_ROMULUS'}
   ]}
  ]},
  {cell:[112,-9,14],starSystem:'Secteur Origae / Covenant',sourceRef:'SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md',eraRange:[2104,2184],bodies:[
   {id:'planet-4',kind:'planet',name:'Planet 4 (Cité Ingénieur)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2104_COVENANT'}
  ]},
  {cell:[0,0,120],starSystem:'Orbite Sol / Secteur USM (2381)',sourceRef:'SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md',eraRange:[2381,2381],bodies:[
   {id:'usm-auriga',kind:'station',name:'USM Auriga (Verrou 2381)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2381_USM'}
  ]}
 ];
 const authored=new Map();
 for(const s of specs){
  const id=GENERATOR+':'+seed+':'+s.cell.join(',');
  authored.set(id,{
   id,generator:GENERATOR,seed,cell:[...s.cell],
   provenance:'CANON_REFERENCE',
   sourceRef:s.sourceRef,
   starSystem:s.starSystem,
   physicalLocation:true,
   homageSite:true,
   mainCampaignAllowed:false,
   eraRange:[...s.eraRange],
   planets:structuredClone(s.bodies)
  });
 }
 return authored;
}

export function createExtendedFranchiseHomageAtlas(seed=2179){
 const authored=createFranchiseHomageAtlas(seed);
 const cell=[88,-3,19];
 const id=GENERATOR+':'+seed+':'+cell.join(',');
 authored.set(id,{
  id,generator:GENERATOR,seed,cell,
  provenance:'CANON_REFERENCE',
  sourceRef:'SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md',
  starSystem:'Secteur Lethe / LV-895',
  physicalLocation:true,
  homageSite:true,
  mainCampaignAllowed:false,
  eraRange:[2198,2205],
  planets:[
   {id:'lethe',kind:'moon',name:'Lethe (Protocole Cerberus / USS Otago)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2198_DARK_DESCENT'},
   {id:'lv-895',kind:'planet',name:'LV-895 (Station Katanga)',physicalLocation:true,homageSite:true,mainCampaignAllowed:false,eraLock:'2202_FIRETEAM'}
  ]
 });
 return authored;
}
