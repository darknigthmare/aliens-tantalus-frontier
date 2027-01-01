// A field terminal or a survey plate occupies its own small foundation.
// These additions are local to the landing tangent and do not rewrite the DEM.
import {nearbyOutposts} from './planet-outposts.mjs';
import {terrainPoint,terrainRelative} from './planet-terrain.mjs';
import {LANDMARKS} from './landmarks.mjs';

export const FACILITY_CLEARANCE=28;
const regions={fort:14,city:14,habitat:12,relay:10,survey:10,observatory:11,wreck:8,heritage:6};
const clamp=x=>Math.max(0,Math.min(1,x));

function shoreMarker(land,site,frame){
 if(!land.sample(site.x,site.z).sea)return site;
 // A coarse shore mask can submerge an exact Natural Earth reference.
 // Keep it unchanged and install only an explicitly named shore contact.
 if(site.marker.kind!=='city')return null;
 const pad=site.marker.landing;if(!pad)return null;
 const q=terrainRelative(land.body,frame.basis,terrainPoint(land.body,pad.lat,pad.lon,pad.groundM));q.x+=frame.offset;
 for(let i=0;i<12;i++){
  const a=pad.yaw+(i%2?1:-1)*Math.ceil(i*.5)*Math.PI/6,x=q.x+44*Math.sin(a),z=q.z+44*Math.cos(a);
  if(land.sample(x,z).sea||Math.hypot(x,z)<FACILITY_CLEARANCE)continue;
  return {...site,x,z,shore:true};
 }
 return null;
}
function pad(land,site){
 const {x,z,marker:m}=site,r=regions[m.kind];
 const elevations=[];
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)elevations.push(land.sample(x+r*i/4,z+r*j/4).y);
 const y=Math.max(...elevations)+.057,span=y-Math.min(...elevations);
 const apron=Math.min(13,Math.max(3,span*2.7)),extent=r+apron;
 function height(a,b,base){
  const outside=Math.max(Math.abs(x-a),Math.abs(z-b))-r;
  const t=clamp(1-outside/apron);
  return Math.max(base,base+(y-base)*t*t*(3-2*t));
 }
 return {...site,y,r,extent,apron,height};
}
// Stamp the collision volumes and the operator contact points together.
// A facility door consists of two sliding leaves in the 2.4 m opening.
function layout(q){
 const {marker:m}=q,boxes=[],contacts=[],leaves=[];
 function box(label,x,z,w,h,d,mat='alloy',base=0){
  const id=m.id+'#'+label;
  const b={id,mat,owner:m.id,min:[q.x+x-w/2,q.y+base-.045,q.z+z-d/2],max:[q.x+x+w/2,q.y+base+h,q.z+z+d/2]};
  boxes.push(b);return b;
 }
 function post(label,x,z,w=.63,d=.54){
  const b=box(label,x,z,w,1.42,d);
  contacts.push({id:b.id,part:label,x:q.x+x,z:q.z+z,y:q.y,height:1.55});
 }
 const hall=['city','habitat','fort','relay','observatory'].includes(m.kind);
 if(hall){
  box('rear',0,3.8,9,3.35,.32);
  for(const sign of [-1,1]){
   box('side'+sign,sign*4.34,0,.32,3.35,7.6);
   box('front'+sign,sign*2.85,-3.8,3.3,3.35,.32);
   leaves.push(box('hatch'+sign,sign*.6,-3.8,1.2,2.7,.22));
  }
  box('lintel',0,-3.8,2.42,.66,.32,'lintel',2.7);
  box('roof',0,0,9,.24,7.9,'lintel',3.31);
  post('supply',-2.95,-4.35);post('terminal',0,2.55,1.64,.77);
  box('bench',-3.68,1.8,.74,.95,3.3);
  box('cabinet',3.53,1.29,.94,2.42,3.84);
  // Hatches can also be opened or closed from the sheltered side.
  for(const side of [-1,1])contacts.push({id:m.id+'#control'+side,part:'gate',x:q.x+1.49,z:q.z-3.8+side*.3,y:q.y,height:1.63});
  if(m.kind==='fort'||m.kind==='city'||m.kind==='habitat'){
   const tall=m.kind==='city';
   for(const sign of [-1,1])box('annex'+sign,sign*8.15,2,4.7,tall?(sign>0?16:10):4.5,9.3);
   if(m.kind==='fort'){
    for(const sign of [-1,1]){
     box('watch'+sign,sign*10,-8,3,7,3);box('barrier'+sign,sign*6.28,-10,7.6,1.5,.51);
    }
   }
  }else if(m.kind==='relay')box('aerial',-7.5,4,1.4,11.5,1.4);
  else box('observatory',7.4,4.5,4.15,4.4,4.15);
 }else{
  if(m.kind==='survey'){
   LANDMARKS[m.landmarkId].solids.forEach(([x,z,w,h,d],i)=>box('solid'+i,x,z,w,h,d,'landmark'));
   post('plaque',0,-8.05);
  }else if(m.kind==='heritage'){
   box('heritage',0,.6,3.4,2.43,3.4);post('plaque',0,-3.58);
  }else{
   box('wreck',0,.8,6.45,2.62,4.4);box('tail',-4.1,3.6,2.5,2.4,3);
   post('plaque',0,-3.25);
  }
 }
 return {...q,hall,boxes,contacts,leaves};
}
export function createFoundations(land,origin,R,frame=land.home){
 const rows=nearbyOutposts(land.body,origin.lat,origin.lon,R-28);
 const sites=[];
 for(const a of rows){
  if(!frame.offset&&a.distance<FACILITY_CLEARANCE)continue;
  const q=shoreMarker(land,{...a,x:a.x+frame.offset},frame);
  if(!q||Math.hypot(q.x-frame.offset,q.z)>R-28||sites.some(b=>Math.hypot(q.x-b.x,q.z-b.z)<49))continue;
  sites.push(layout(pad(land,q)));
 }
 // Keep the landing lane clear and exclude static obstacles from foundations.
 const lanes=frame.offset?[]:sites.filter(q=>Math.hypot(q.x,q.z)<154);
 function reserved(x,z,radius=0){
  for(const a of sites)if(Math.max(Math.abs(x-a.x),Math.abs(z-a.z))<a.extent+radius+.2)return true;
  for(const a of lanes){
   const t=clamp((x*a.x+z*a.z)/(a.x*a.x+a.z*a.z));
   if(Math.hypot(x-a.x*t,z-a.z*t)<3.05+radius)return true;
  }
  return false;
 }
 function floor(x,z,base){
  for(const a of sites)if(Math.max(Math.abs(x-a.x),Math.abs(z-a.z))<a.extent)base=a.height(x,z,base);
  return base;
 }
 function dry(x,z){
  return sites.some(a=>Math.max(Math.abs(x-a.x),Math.abs(z-a.z))<a.extent-.12);
 }
 const boxes=sites.flatMap(q=>q.boxes);
 return {sites,boxes,reserved,floor,dry};
}
