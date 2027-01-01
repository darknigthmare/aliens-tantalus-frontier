// Persistent stars and bodies. Separate astronomical data, the authored map,
// and procedural sights. Opening a chart never generates all their planets.
import {WORLDS} from './catalog.mjs';
import {RECORD_SYSTEMS,recordedBodies} from './recorded-sites.mjs';
import {NEARBY_STARS} from './nearby-stars.mjs';
import {generateSystem,stellarSeed} from '../core/galaxy.mjs';
import {LOCAL,LANDMARKS,sectorOf,skyHash,randomSky,addressOf,parseAddress,sectorSeed,
 galacticOffset,starBlockStream,distanceLy} from '../core/cosmic-grid.mjs';
import {SOLAR_SYSTEM,solarPosition,solarVelocity,AU_M,G_SI} from './solar-system.mjs';

export const SPATIAL_VERSION='spee-survey-1',STAR_SEED=2179;
const PI=Math.PI,TAU=2*PI,MS=1.98847e30,RS=695700000;
const V=(x=0,y=0,z=0)=>({x,y,z}),sum=(a,b,k=1)=>V(a.x+k*b.x,a.y+k*b.y,a.z+k*b.z);
const temperature=(mass)=>Math.round(5772*Math.pow(mass,.45));
const HEX_ORIGIN=addressOf([0,0,0]);
// Mission coordinates already express the Ophir chart in light-years. Its
// absolute origin was unspecified. Use the existing 12-day Sol link at .7 ly/d
// as a game anchor for OR-11. The career ticket remains a fixed 12 days.
export const OPHIR_OFFSET_LY=8.4;
const reserve={
 // Radius km, surface gravity m/s², mean pressure Pa, stellar distance AU, terrain, rotation hours.
 'OR-11':[6590,10.15,97400,1.08,'rock',26.3],
 'OR-12':[5884,8.85,109100,.95,'rock',28.5],
 'OR-14':[395,.38,0,2.63,'rock',13.7],
 'OR-17':[5690,9.12,158500,.76,'rock',44.3],
 'OR-22':[4420,7.37,53400,1.35,'ice',22.4],
 'OR-27':[953,1.64,0,2.44,'ice',17.2],
 'OR-29':[7330,11.06,126400,1.01,'ocean',31.6],
 'OR-31':[1410,2.12,0,2.6,'rock',53],
 'OR-36':[5810,8.9,95000,.96,'rock',22.5],
 'OR-38':[58000,18.6,100000,5.6,'gas',10.8],
 'OR-41':[6634,9.61,101400,1.13,'rock',24.6]
};
const shipNames={'OR-14':['Béryl · noyau','Beryl · core'],'OR-27':['Styx · primaire','Styx · primary'],'OR-31':['Cénotaphe','Cenotaph']};
function starData(source,name){
 const {massKg=MS,radiusM=RS*(massKg/MS)**.8}=source;
 const color=source.temperatureK??temperature(massKg/MS);
 return {...source,kind:'star',type:'star',seed:String(source.id),name,fr:source.fr??name,en:source.en??name,
  temperatureK:color,massKg,radiusM,mu:G_SI*massKg,gravity:G_SI*massKg/radiusM**2,
  luminosity:(radiusM/RS)**2*(color/5772)**4,landable:false,pressurePa:0,rotationS:25*86400,orbitM:0};
}
function signedPoint(id,name,coords,star,type,fields={}){
 return {id,name,fr:name,en:name,sector:LOCAL,localLy:coords,positionLy:coords,star,source:type,...fields};
}
function catalogue(nearby,year){
 const list=[signedPoint('sol','Sol',[0,0,0],starData(SOLAR_SYSTEM.star,'Sol'),'astronomy',{home:'earth',code:HEX_ORIGIN})];
 for(const [id,p] of Object.entries(WORLDS)){
  const name=p.fr.split(',')[0],star=starData({id:id+'-star',massKg:MS*(1+.07*Math.sin(p.x)),temperatureK:5510+Math.round(315*Math.cos(p.y))},id);
  list.push(signedPoint(id,name,[OPHIR_OFFSET_LY+p.x,0,p.y],star,'ophir',{home:id,fr:p.fr,en:p.en}));
 }
 for(const source of nearby){
  const {id,name,x,y,z,planets=[],fr=name,en=name}=source;
  if(![x,y,z].every(Number.isFinite)||!id||!name||list.some(q=>q.id===id))throw Error('Invalid star record');
  // Do not retain planetary arrays in a point-cloud vertex.
  const {planets:omitted,...star}=source;
  list.push(signedPoint(id,name,[x,y,z],starData({...star,id:id+'-star'},name),'astronomy',{fr,en,sourceRef:source.sourceRef,home:planets[0]?.id??null}));
 }
 if(year!==null)for(const {id,fr,en,coords,home,legacyId,sourceRef} of RECORD_SYSTEMS){
  if(list.some(q=>q.id===id))throw Error('Duplicate historical sector');
  list.push(signedPoint(id,fr,coords,starData({id:id+'-star'},fr),'homage',{fr,en,home,sourceRef,legacyId}));
 }
 return list;
}
function planet(source,parent,kind,sys,extra={}){
 const b={...source,...extra},r=randomSky(sys.id+'/'+b.id),a=b.orbitM,mu=b.mu??G_SI*b.massKg;
 const inclination=b.inclination??(r()-.5)*(kind==='moon'?.47:.19),node=TAU*r(),e=b.eccentricity??r()*.087;
 const tilt=(r()-.5)*1.25,season=r()*TAU;
 const authoredPressure=b.pressurePa??b.atmosphere?.pressurePa??0;
 // A procedural V1 satellite can be too small to hold its randomly drawn
 // atmosphere. With a surface escape speed below 1.6 km/s leave it airless.
 const strip=b.provenance==='ORIGINAL'&&authoredPressure&&Math.sqrt(2*mu/b.radiusM)<1600;
 const p=strip?0:authoredPressure;
 const {name,id,radiusM}=b;
 return {...b,id,name,fr:b.fr??name,en:b.en??name,kind,parentId:parent.id,seed:b.seed??sys.id+'/'+id,
  ...(strip?{generatedPressurePa:authoredPressure,atmosphere:{pressurePa:0,kind:'vacuum'}}:{}),
  type:kind==='moon'?'satellite':'planet',landable:kind!=='gas',mu,gravity:mu/(radiusM**2),pressurePa:p,
  escapeMps:Math.sqrt(2*mu/radiusM),rotationS:b.rotationS??(r()<.07?-1:1)*(9+r()*48)*3600,
  periodS:b.periodS??b.periodSeconds??TAU*Math.sqrt(a**3/(parent.mu+mu)),phase:r()*TAU,
  axis:V(Math.sin(tilt)*Math.cos(season),Math.cos(tilt),Math.sin(tilt)*Math.sin(season)),
  prime:r()*TAU,inclination,node,eccentricity:Math.max(0,Math.min(.999,e)),source:b.source??sys.source};
}
function ophirSystem(point){
 const id=point.id,sys={id,star:point.star,name:point.name,bodies:[],source:'ophir'};
 const [km,g,p,au,kind,hours]=reserve[id],radiusM=km*1000;
 const w=WORLDS[id],[fr,en]=shipNames[id]??[w.fr.split(',')[0],w.en.split(',')[0]];
 const primary=planet({id,name:fr,fr,en,radiusM,massKg:radiusM**2*g/G_SI,orbitM:au*AU_M,pressurePa:p,
  rotationS:hours*3600,sky:w.sky,color:w.color,sourceRef:'catalog.mjs/WORLDS',estimates:['physical']},point.star,kind,sys);
 sys.bodies.push(primary);
 // Never turn a station or a convoy into a landable settlement. The free
 // approach reaches the adjacent natural body. Services retain their IDs.
 if(kind==='gas'||radiusM>2.6e6){
  const r=randomSky(id+'-satellite');
  for(let i=0;i<(kind==='gas'?4:1);i++){
   const radiusM=primary.radiusM*(kind==='gas'?.02:.078)*(1+r());
   const m=planet({id:id+'-m'+i,name:id+' '+String.fromCharCode(97+i),radiusM,
    massKg:4*PI/3*radiusM**3*2940,orbitM:primary.radiusM*(6+4*r())*2.15**i,pressurePa:0},primary,'moon',sys);
   sys.bodies.push(m);
  }
 }
 return sys;
}
function remoteSystem(point,elements){
 const sys={id:point.id,star:point.star,name:point.name,bodies:[],source:point.source};
 const synthetic=point.source==='procedural';
 const seed=synthetic?point.seed:skyHash('spee-exoplanets-1/'+point.id);
 const full=generateSystem(seed,synthetic?point.cell:[0,0,0]);
 if(synthetic)sys.generatorId=full.id;
 if(elements?.length){
  for(const entry of elements){
   // Observations set the orbit and scale. The surface and climate are
   // scenario hypotheses. Never present these as measured at the archive.
   const temperature=255*Math.pow(point.star.luminosity,.25)*Math.sqrt(AU_M/entry.orbitM);
   const v=randomSky('biosphere/'+entry.id)(),gas=entry.radiusM>1.8e7;
   const kind=entry.kind??(gas?'gas':temperature<175?'ice':temperature<313&&v<.32?'ocean':'rock');
   const pressurePa=gas?1e5:entry.gravity<2||temperature>800||v>.81?0:Math.round(142000*(.1+v));
   const atmosphere={pressurePa,temperatureK:Math.round(Math.max(20,Math.min(1200,temperature*1.12)))};
   sys.bodies.push(planet({...entry,atmosphere,source:'exoplanet',
    estimates:[...(entry.estimates??[]),'climate','kind','spin','phase']},sys.star,kind,sys));
  }
  return sys;
 }
 let count=0;
 for(const {moons,...entry} of full.planets){
  count++;
  // Planet IDs from the original generator remain stable across visits.
  const name=point.name+' '+String.fromCharCode(97+count);
  const c=randomSky(entry.id)(),water=entry.atmosphere.pressurePa>35000&&c<.31;
  const kind=water?'ocean':entry.orbitM>2.2*AU_M&&c<.61?'ice':'rock';
  const world=planet({...entry,name,source:'procedural'},sys.star,kind,sys);
  sys.bodies.push(world);
  for(const [i,sat] of moons.entries()){
   const {moons:unused,...q}=sat;
   sys.bodies.push(planet({...q,name:name+' · '+(i+1),source:'procedural'},world,'moon',sys));
  }
 }
 return sys;
}
export function localOrbitPoint(body,t){
 const a=body.orbitM,e=body.eccentricity,ma=body.phase+TAU*(t%body.periodS)/body.periodS;
 let E=ma;
 for(let i=0;i<8;i++)E-=(E-e*Math.sin(E)-ma)/(1-e*Math.cos(E));
 const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),i=body.inclination,omega=body.node;
 return V(Math.sin(omega)*x+Math.cos(omega)*Math.cos(i)*y,Math.sin(i)*y,Math.cos(omega)*x-Math.sin(omega)*Math.cos(i)*y);
}
function equipSystem(point,raw){
 const star=raw.id==='sol'?point.star:raw.star;
 const lookup=new Map([star,...raw.bodies].map(b=>[b.id,b])),solar=raw.id==='sol';
 function body(id){const b=lookup.get(typeof id==='string'?id:id?.id);if(!b)throw Error('Unknown body');return b;}
 function pos(id,t){
  const b=body(id);
  if(b===star)return V();
  if(solar)return solarPosition(b,t);
  const local=localOrbitPoint(b,t);
  return b.parentId===star.id?local:sum(pos(b.parentId,t),local);
 }
 function vel(id,t){
  const b=body(id);
  return b===star?V():solar?solarVelocity(b,t):sum(pos(b,t+.5),pos(b,t-.5),-1);
 }
 return {...raw,star,point,home:lookup.get(point.home)??raw.bodies.find(o=>o.landable)??raw.bodies[0],
  has:id=>lookup.has(id),body,pos,vel};
}
export function createStellarAtlas({seed=STAR_SEED,nearby=NEARBY_STARS,year=null}={}){
 if(!Number.isSafeInteger(seed))throw Error('Invalid catalogue seed');
 if(year!==null&&(!Number.isSafeInteger(year)||year<2000||year>2500))throw Error('Invalid epoch');
 const named=catalogue(nearby,year),fixed=new Map(named.map(q=>[q.id.toUpperCase(),q]));
 const known=new Map(nearby.map(q=>[q.id,q.planets]));
 const systems=new Map();
 function glimpse(address){
  if(typeof address!=='string')throw Error('Expected stellar address');
  const text=address.trim().toUpperCase(),found=fixed.get(text);
  if(found)return found;
  const {sector,id,cell}=parseAddress(text);
  if(id===HEX_ORIGIN)return named[0];
  const key=sectorSeed(seed,sector.id),star=stellarSeed(key,cell),localLy=galacticOffset(key,cell);
  const name=(sector.id===LOCAL?'OPH':sector.id)+' '+id.split('/').at(-1);
  return {id,code:id,name,en:name,fr:name,seed:key,cell,sector:sector.id,localLy,
   positionLy:localLy.map((v,i)=>sector.origin[i]+v),source:'procedural',star:starData(star,name)};
 }
 function get(address){
  const p=glimpse(address);
  let sys=systems.get(p.id);
  if(sys)systems.delete(p.id);
  else{
   const data=p.id==='sol'?SOLAR_SYSTEM:p.source==='ophir'?ophirSystem(p):
    p.source==='homage'?{id:p.id,star:p.star,name:p.name,bodies:[],source:p.source}:remoteSystem(p,known.get(p.id));
   sys=equipSystem(p,year===null?data:recordedBodies(data,year,planet));
  }
  systems.set(p.id,sys);
  if(systems.size>8)systems.delete(systems.keys().next().value);
  return sys;
 }
 function* visible(address,quality=1){
  const center=glimpse(address);
  const seen=new Set([center.id]);
  for(const p of named)if(!seen.has(p.id)){seen.add(p.id);yield {point:p,level:0};}
  for(const galaxy of LANDMARKS){
   if(galaxy.id===LOCAL||galaxy.id===center.sector)continue;
   const p=glimpse(addressOf([0,0,0],galaxy.id));
   if(!seen.has(p.id)){seen.add(p.id);yield {point:p,level:8,galaxy};}
  }
  const key=sectorSeed(seed,center.sector);
  for(const {level,cell} of starBlockStream(key,center.localLy,quality)){
   const id=addressOf(cell,center.sector);
   if(seen.has(id)||id===HEX_ORIGIN)continue;
   const point=glimpse(id);
   // Suppress generated foreground stars in the measured solar neighbourhood.
   if(center.sector===LOCAL&&Math.hypot(...point.localLy)<12)continue;
   yield {point,level};
  }
 }
 function close(address,n=8){
  const here=glimpse(address),stars=[];
  for(const entry of visible(here.id,0)){
   if(entry.level>0)break;
   stars.push({...entry.point,distanceLy:distanceLy(here,entry.point)});
  }
  // The iterator presents named galaxies before synthesized neighbours.
  const center=here.localLy.map(x=>Math.max(-32768,Math.min(32767,Math.round(x/8))));
  for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
   const cell=[x,y,z].map((k,i)=>center[i]+k);if(cell.some(k=>k<-32768||k>32767))continue;
   const p=glimpse(addressOf(cell,here.sector));
   if(p.id===here.id||here.sector===LOCAL&&Math.hypot(...p.localLy)<12)continue;
   stars.push({...p,distanceLy:distanceLy(here,p)});
  }
  return stars.sort((a,b)=>a.distanceLy-b.distanceLy||a.id.localeCompare(b.id)).slice(0,n);
 }
 return {get,glimpse,visible,nearby:close,year,named,landmarks:LANDMARKS,seed,
  sector:address=>sectorOf(glimpse(address).sector),stats:()=>({resident:systems.size,ids:[...systems.keys()]})};
}
