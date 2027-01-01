// V148 / V172. Preserve the addresses and identities of the designer's
// homage atlas. Only the two Zeta stars have measured astrometry. Everything
// in the physical table below is tuning for the simulator, including the
// choice of Zeta 1 in the KG-348 sector and the unnamed parent of Lethe.
import {createExtendedFranchiseHomageAtlas} from '../core/galaxy.mjs';
import {PALA_MISSION} from './pala-station.mjs';
import {MISSIONS} from './catalog.mjs';
import {G_SI,AU_M} from './solar-system.mjs';

const lock=Object.freeze;
const source=[...createExtendedFranchiseHomageAtlas().values()];
const file=id=>source.find(q=>q.planets.some(p=>p.id===id));
const dated=(id,alias,fr,en,home)=>lock({key:id,alias,fr,en,home,...file(alias)});
const suns=[
 dated('fiorina-16','fiorina-161','Fiorina 16','Fiorina 16','fiorina-161'),
 dated('jacksons-star','lv-410','Jackson’s Star','Jackson’s Star','lv-410'),
 dated('origae','planet-4','Secteur Origae','Origae sector','planet-4'),
 dated('lethe-sector','lethe','Secteur Léthé','Lethe sector','lethe')
];
const z2='zeta2-reticuli',z1='zeta1-reticuli';
// Position at the V148 grid offsets relative to Sol, interpreting the three
// authored values as light years, never as indices in the 8 ly random grid.
export const RECORD_SYSTEMS=lock(suns.map(q=>lock({
 id:q.key,fr:q.fr,en:q.en,coords:lock([...q.cell]),home:q.home,sourceRef:q.sourceRef,legacyId:q.id
})));
// km, m/s², Pa, AU (moon orbits in km), rotation hours, T in K, climate.
const physical={
 [z2]:[
  ['calpamos','Calpamos','gas',69850,21.8,100000,3.54,10.32,156],
  ['lv-426','LV-426 · Acheron','moon',3370,8.35,90600,1240000,null,267,'ash','calpamos'],
  ['lv-223','LV-223','moon',3600,8.6,79500,713000,null,252,'silica','calpamos']
 ],
 [z1]:[['kg-348','KG-348','gas',61320,19.5,100000,16.75,11.44,118]],
 'fiorina-16':[['fiorina-161','Fiorina 161 · Fury','rock',5480,8.28,78700,1.27,29.3,282,'soot']],
 'jacksons-star':[['lv-410','LV-410 · Jackson’s Star','rock',5220,8.9,103200,1.18,32.8,277,'soot']],
 origae:[['planet-4','Planet 4','rock',6440,9.92,100100,1.01,23.3,293,'spores']],
 'lethe-sector':[
  ['cerberus-primary','Cerberus','gas',49000,18,100000,2.51,13.2,173],
  ['lethe','Lethe','moon',3090,7.23,87700,689000,null,274,'ash','cerberus-primary'],
  ['lv-895','LV-895','rock',5730,9.36,103700,1.02,25.9,290,'wet']
 ]
};
const grounds={
 'lv-426':[
  ['hadley',-17.24,132.16,'habitat','Hadley’s Hope','Hadley’s Hope'],
  ['derelict',-17.57,131.83,'observatory','Poste de l’épave','Derelict lookout']
 ],
 'lv-223':[['pyramid',-12.8,-21.65,'observatory','Station des dômes','Dome station']],
 'fiorina-161':[['foundry',26.18,-89.62,'habitat','Fonderie pénitentiaire','Prison foundry']],
 'lv-410':[['pit',45.52,25,'habitat','Puits de Jackson','Jackson mine']],
 'planet-4':[['clearing',22.16,156.24,'observatory','La clairière','The clearing']],
 lethe:[
  ['otago',19.96,-112.86,'observatory','USS Otago · zone de chute','USS Otago · crash site'],
  ['hills',19.87,-112.91,'habitat','Dead Hills','Dead Hills']
 ],
 'lv-895':[['perimeter',39.18,84.67,'habitat','Pala · puits six','Pala · shaft six']]
};
// Launch points. Ground gates are physical terminals in a streamed compound.
// A spaceborne scenario requires boarding its assigned hull.
const berths={
 'sevastopol-station':[z1,'kg-348','Sevastopol'],
 'renaissance-station':['jacksons-star','lv-410','Renaissance'],
 'usm-auriga':['sol','earth','USM Auriga'],
 'archive-nostromo':[z2,'lv-426','USCSS Nostromo'],
 'archive-sulaco':[z2,'lv-426','USS Sulaco']
};
const stages={
 'lv-426':[z2,'lv-426','hadley'],
 'lv-223':[z2,'lv-223','pyramid'],
 'fiorina-161':['fiorina-16','fiorina-161','foundry'],
 'planet-4':['origae','planet-4','clearing'],
 lethe:['lethe-sector','lethe','otago'],
 'lv-895':['lethe-sector','lv-895','perimeter'],
 'archive-otago':['lethe-sector','lethe','hills']
};
function entrance(m){
 const {id,worldId,year,fr,en}=m;
 const s=berths[worldId],g=stages[worldId];
 if(!s&&!g)throw Error('Missing archival address '+worldId);
 const [systemId,bodyId,entry]=s??g;
 const key=s?'port':'record:'+(id.startsWith('homage-derelict')?'derelict':entry);
 return lock({id,worldId,year,fr,en,systemId,bodyId,key,port:s?.[2]??null,via:m===PALA_MISSION?'Katanga':null,mission:m});
}
export const RECORDS=lock(MISSIONS.filter(m=>m.archiveIsolated||m.homageSite).concat(PALA_MISSION).map(entrance)
 .sort((a,b)=>a.year-b.year));
export const recordById=id=>RECORDS.find(v=>v.id===id)??null;
export const recordTime=record=>(Date.UTC(record.year,0,2)-Date.UTC(2000,0,1,12))/1000;
const originOf=id=>source.find(s=>s.planets.some(p=>p.id===id||p.moons?.some(m=>m.id===id)));
function marker(body,year,[key,a,b,kind,fr,en]){
 let note;
 if(key==='hadley'&&year>2179){
  fr='Hadley’s Hope · bord du cratère';en='Hadley’s Hope · crater rim';kind='observatory';
  // The actual crater centre remains the original coordinate, 2.45 km south.
  a+=2450/body.radiusM*180/Math.PI;
  note=['Les balises encerclent la cuvette. La colonie a disparu en 2179.',
   'Beacons surround the depression. The colony was lost in 2179.'];
 }else if(key==='foundry'&&year>2179){
  fr='Fiorina 161 · fonderie fermée';en='Fiorina 161 · sealed foundry';kind='wreck';
 }else if(key==='derelict'&&year>2179){
  fr='Épave · périmètre interdit';en='Derelict · exclusion zone';kind='wreck';
 }else if(key==='otago'&&year<2198){
  fr='Plateau de Léthé';en='Lethe plateau';
 }else if(key==='perimeter'&&year<2202){
  fr='Poste géologique';en='Geological post';
 }
 return lock({id:'record:'+key,lat:a*Math.PI/180,lon:b*Math.PI/180,kind,fr,en,source:'homage',major:true,
  ...(note?{findFr:note[0],findEn:note[1]}:{})});
}
function environment(body,year){
 const groundsHere=(grounds[body.id]??[]).filter(([id])=>!(id==='hadley'&&year<2179));
 body.archiveSites=lock(groundsHere.map(raw=>marker(body,year,raw)));
 if(body.id==='lv-426'&&year>2179){
  const [,a,b]=groundsHere[0];
  body.impactCentre=lock([a*Math.PI/180,b*Math.PI/180]);
 }
 const port=RECORDS.find(q=>q.port&&q.bodyId===body.id&&year===q.year);
 const label=port?.port??(body.id==='lv-895'&&year>=2202?'Katanga':null);
 if(label)body.stationNames={port:[label,label]};
 else if(body.id==='kg-348'&&year>2137)body.stationNames={wreck:['Débris de Sevastopol','Sevastopol debris']};
 else if(body.id==='lv-410'&&year>2142)body.stationNames={wreck:['Fragments de Renaissance','Renaissance debris']};
}
// Called only in the free flight simulator or in an isolated historical run.
// Append, never re-index the previous catalogue. Clone before adding an
// orbital station to Earth to keep the shared Solar System immutable.
export function recordedBodies(sys,year,make){
 if(sys.id==='sol'&&year===2381){
  const bodies=sys.bodies.map(b=>{if(b.id!=='earth')return b;
   const q={...b};environment(q,year);return q;});
  return {...sys,bodies};
 }
 if(!Object.hasOwn(physical,sys.id))return sys;
 const bodies=sys.bodies.slice();
 for(const [id,name,kind,km,g,pressurePa,distance,hours,temperatureK,climate,parentId] of physical[sys.id]){
  const parent=parentId?bodies.find(b=>b.id===parentId):sys.star;
  const radiusM=km*1000,massKg=g*radiusM**2/G_SI,origin=originOf(id)??originOf('lethe');
  const raw={id,name,kind,pressurePa,radiusM,massKg,orbitM:distance*(parentId?1000:AU_M),
   atmosphere:{pressurePa,temperatureK,...(climate==='silica'?{composition:{CO2:.82,N2:.18}}:{})},
   eccentricity:parentId?.006:.014,inclination:parentId?.013:.04,climate,
   ...(hours?{rotationS:hours*3600}:{}),epoch:year,source:'homage',sourceRef:origin.sourceRef,legacyId:origin.id,
   mainCampaignAllowed:false,homageSite:true,breathable:false,estimates:['physical','position','climate','spin','phase']};
  const b=make(raw,parent,kind,sys);
  if(!hours)b.rotationS=b.periodS;
  environment(b,year);
  bodies.push(b);
 }
 return {...sys,bodies};
}
