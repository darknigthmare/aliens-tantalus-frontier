// GAL-05. Stable artificial satellites of one primary. The common frame is a
// circular orbit fixed at the game epoch. Outlying equipment holds formation.
// Do not tie this frame to the Vesta's current approach or to an eye position.
import {arrivalOrbit,formation} from './carrier-route.mjs';
import {V,EPOCH_2183,TAU,add,sub,norm,mul,localDirection} from './orbital-mechanics.mjs';
import {skyHash,randomSky} from '../core/cosmic-grid.mjs';
import {shellsOf} from './orbit.mjs';

export const ORBITAL_KINDS=Object.freeze(['port','wreck','relay','anomaly','rescue']);
const titles={
 'sol/earth':['Station Hautes-Routes','High Roads station'],
 'sol/moon':['Quai du Levant','Sunrise pier'],
 'sol/mars':['Darse Pavonis','Pavonis harbour'],
 'OR-11/OR-11':['Kaldor-B · Garde','Kaldor-B · Guard'],
 'OR-14/OR-14':['Dépôt de Beryl','Beryl depot'],
 'OR-22/OR-22':['Borealis','Borealis'],
 'OR-27/OR-27':['Station Styx','Styx station'],
 'OR-31/OR-31':['Quai Cénotaphe','Cenotaph pier']
};
const aliases=['Altaïr','Jade','Islande','Faro','Concorde','Levant','Timor','Cassis','Nacre','Méandre','Varda','Arcadie'];
const billets=['Sureau','Quercy','Cyclone','Herbier','Aster','Pluvier','Argon','Pétrel','Kerguelen','Cormoran','Sternes','Roc'];
const sample=(r,a)=>a[Math.floor(r()*a.length)];
// Minimum position in X for the nose on the clear side of each hull. The
// Cheyenne is 25.2 m long. Port and wreck have a physical boarding collar.
const ends={port:47.5,wreck:14.25,relay:8.5,anomaly:44,rescue:7.8};
const fixed=v=>Object.freeze(v);
const code=(r,n=3)=>String(Math.floor(10**n*r())).padStart(n,'0');
export function makeOrbitalSites(system,body){
 if(!system.has(body.id)||body.kind==='star')throw Error('Missing orbital primary');
 const key=system.id+'/'+body.id,seed='spee-orbital-1/'+key;
 const r=randomSky(seed),haven=key==='sol/earth';
 const titlesHere=titles[key]??['Quai '+sample(r,aliases)];
 const names=[titlesHere,[sample(r,billets)+'-'+code(r,2)],['R-'+code(r)],['Δ '+code(r,4)],['Capsule '+code(r,2)]];
 if(!titlesHere[1])titlesHere.push(titlesHere[0].slice(5)+' pier');
 names[4].push('Lifeboat '+names[4][0].slice(8));
 // Radii differ from all ordinary carrier orbits by 6.5 km, including
 // after a fresh arrival on the far side of the primary.
 const base=arrivalOrbit(system,body,EPOCH_2183);
 const radiusM=base.radiusM+6500;
 const orbit=fixed({...base,radiusM,rate:Math.sqrt(body.mu/radiusM**3)});
 const turn=r()*TAU;
 const items=ORBITAL_KINDS.map((kind,k)=>{
  const [fr,en=fr]=body.stationNames?.[kind]??names[k],label=kind==='port'?'PT':kind==='wreck'?'WR':kind==='relay'?'RL':kind==='rescue'?'SAR':'AX';
  const a=turn+(k-1)*Math.PI/2+.24*(r()-.5),dist=1030+450*r();
  const pos=fixed(k===0?V():V(-48+90*r(),dist*Math.sin(a),dist*Math.cos(a)));
  const skin=kind==='port'?(haven?'haven':'port'):kind==='rescue'?'distress':kind;
  const collar=fixed(add(pos,V(-ends[kind]-12.8)));
  const hold=fixed(add(collar,V(-(haven&&kind==='port'?282:kind==='port'?124:kind==='wreck'?94:kind==='anomaly'?78:52))));
  const field={id:kind,address:key+'/'+kind,provenance:'ORIGINAL',kind,skin,fr,en,
   code:label+'-'+code(r),spin:r()*TAU,pos,collar,hold,berth:kind==='port'||kind==='wreck',endM:ends[kind]};
  return fixed(field);
 });
 const lookup=new Map(items.map(q=>[q.id,q]));
 return fixed({version:1,key,seed:skyHash(seed),systemId:system.id,bodyId:body.id,orbit,
  items:fixed(items),get:id=>lookup.get(id),periodS:TAU/orbit.rate});
}
export function localOrbitPose(area,stamp,r,v){
 const f=formation(area.orbit,stamp,V());
 const p=localDirection(f.axes,sub(r,f.r)),u=localDirection(f.axes,sub(v,f.v));
 u.y+=area.orbit.rate*p.z;u.z-=area.orbit.rate*p.y;
 return {axes:f.axes,pos:p,relative:u};
}
// Match the V211 primary ring and the two pairs of stiff solar wings. Its
// existing axial bumpers remain authoritative around the boarding collar.
const ringShells=fixed([
 ...shellsOf({kind:'port'}),
 ...Array.from({length:24},(_,i)=>fixed([0,46*Math.sin(TAU*i/24),46*Math.cos(TAU*i/24),5.4])),
 ...[-1,1].flatMap(x=>[-1,1].flatMap(z=>[17,27,37,47,56].map(k=>fixed([x*26,0,z*k,5.3]))))
]);
const antennaShells=fixed([...shellsOf({kind:'relay'}),fixed([-10,0,0,3.8]),fixed([10,0,0,3.8])]);
export function facilityShells(row){
 if(row.kind==='anomaly')return [];
 if(row.kind==='rescue')return shellsOf({kind:'distress'});
 if(row.kind==='escort')return shellsOf({kind:'raider'});
 if(row.kind==='port'&&row.skin!=='haven')return ringShells;
 if(row.kind==='relay')return antennaShells;
 const shapes=shellsOf(row)??[];
 if(!row.velocity||norm(row.velocity)<=.1)return shapes;
 // The lighters and supply vessel point their local +Z along their track.
 const d=mul(row.velocity,1/norm(row.velocity));
 return shapes.map(([x,y,z,r])=>[x+z*d.x,y+z*d.y,z*d.z,r]);
}
// Three measurement points on the safe side of the ion cloud.
export function samplePoint(q,n){
 return n===1?add(q.hold,V(22,18,-33)):n===2?add(q.hold,V(22,-18,33)):q.hold;
}
export function localReadout(q,frame,at=q.hold){
 const centre=sub(q.pos,frame.pos),relative=sub(q.velocity??V(),frame.relative);
 const point=sub(at,frame.pos),toward=norm(point);
 const rate=toward?-(relative.x*point.x+relative.y*point.y+relative.z*point.z)/toward:0;
 return {rangeM:norm(centre),speedMps:norm(relative),closingMps:rate,
  holdM:toward,collarM:q.collar?norm(sub(q.collar,frame.pos)):null,delta:point,
  vector:centre,relative:mul(relative,-1)};
}
