// Fixed local coordinates for walkable entities while the flight renderer
// keeps its floating origin under the observer. All coordinates are metres.
import {terrainProfile,terrainHeight,terrainFrame,terrainPoint,terrainCoordinates,terrainRelative} from './planet-terrain.mjs';
import {mapWater} from './planet-maps.mjs';
import {dot} from '../core/spatial.mjs';
import {at,clamp,STAGE,wrap} from './patrol-chart.mjs';
import {cargoLocalPose} from './dropship-cargo.mjs';

export function landingFailure(body,lat,lon,yaw){
 if(!body?.id||!Number.isFinite(body.radiusM)||body.radiusM<=0||body.landable===false||
    ['star','gas','gas_giant'].includes(body.kind))return 'noSurface';
 if(!Number.isFinite(lat)||Math.abs(lat)>Math.PI/2||!Number.isFinite(lon)||!Number.isFinite(yaw))return 'coordinates';
 return null;
}
export function landingReport({floorM,deck}){
 const reason=deck.sea?'water':deck.clearance>4.5?'slope':null;
 return {ok:!reason,...(reason?{reason}:{}),apcReady:deck.ready,groundM:floorM,clearanceM:deck.clearance};
}
// Share the actual 21 landing and tyre probes with the descent computer.
export function evaluateLanding(body,lat,lon,yaw=0){
 const reason=landingFailure(body,lat,lon,yaw);
 if(reason)return {ok:false,reason,apcReady:false};
 const land=createLandingGround(body,{lat,lon:wrap(lon),yaw:wrap(yaw),hasAPC:true});
 const result=landingReport(land);land.dispose();return result;
}
const xyz=(b,x,y,z)=>[0,1,2].map(i=>b.west[i]*x+b.up[i]*y+b.north[i]*z);
export function createLandingGround(body,{lat,lon,yaw,hasAPC}){
 const profile=terrainProfile(body),basis=terrainFrame(lat,lon);
 const floorM=terrainHeight(body,lat,lon),origin=terrainPoint(body,lat,lon,floorM),radius=body.radiusM+floorM;
 const deck={x:0,y:0,z:0,yaw,halfWidth:2.46,start:4.65,end:STAGE+3.1,fade:3.5,active:false};
 const cache=new Map();
 let pads=null,works=null;
 function sample(x,z){
  const key=x+':'+z,hit=cache.get(key);
  if(hit)return hit;
  const lateral=x*x+z*z;
  const radial=h=>Math.sqrt(Math.max(0,(body.radiusM+h)**2-lateral));
  let y=radial(floorM),coord,h;
  // Iterate the radial DEM intersection for this vertical line. This
  // retains curvature on small satellites as well as local slope.
  for(let i=0;i<5;i++){
   coord=terrainCoordinates(body,xyz(basis,x,y,z));h=terrainHeight(body,coord.lat,coord.lon);
   const v=radial(h),dy=Math.abs(v-y);y=v;
   if(dy<.00005)break;
  }
  const sea=profile.water&&(mapWater(body,coord.lat,coord.lon)??h<=0);
  const a={y:y-radius,lat:coord.lat,lon:coord.lon,h,sea};
  if(cache.size>=1536)cache.clear();
  cache.set(key,a);return a;
 }
 const local=(x,z)=>cargoLocalPose({x,y:0,z,yaw:0},deck);
 const elevations=[];let wetPad=false;
 for(const a of [-2,0,2])for(const b of [-7,-2,2,6,9,13,16]){
  const p=at(deck,a,0,b),q=sample(p.x,p.z);elevations.push(q.y);
  if(q.sea)wetPad=true;
 }
 deck.clearance=Math.max(...elevations)-Math.min(...elevations);
 const hatch=at(deck,-3.51,0,4.7);
 deck.sea=wetPad||sample(0,0).sea||sample(hatch.x,hatch.z).sea;
 deck.ready=hasAPC&&!deck.sea&&deck.clearance<2.8;
 // Exposed, rendered deck plates bridge small ruts at the ramp. The ship
 // rests on extended gear on rough ground. No underlying DEM is changed.
 deck.y=Math.max(0,...elevations.slice(0,4),...elevations.slice(7,11),...elevations.slice(14,18))+.045;
 if(deck.ready)deck.y=Math.max(0,...elevations)+.045;
 function deckHeight(x,z,base){
  const q=local(x,z);
  if(q.z<deck.start)return base;
  const d=Math.hypot(Math.max(0,Math.abs(q.x)-deck.halfWidth),Math.max(0,q.z-deck.end));
  const k=clamp(1-d/deck.fade,0,1);
  return Math.max(base,base+(deck.y-base)*k);
 }
 function ground(x,z){
  const p=sample(x,z);
  const y=deck.active&&x*x+z*z<500?deckHeight(x,z,p.y):p.y;
  const level=pads?pads.floor(x,z,y):y;
  return works?works.floor(x,z,level):level;
 }
 function point(x,y,z){return xyz(basis,x,y+radius,z);}
 function observe(p){
  const c=terrainCoordinates(body,point(p.x,p.y,p.z));
  const frame=terrainFrame(c.lat,c.lon),cos=Math.cos(p.pitch);
  const aim=xyz(basis,Math.sin(p.yaw)*cos,Math.sin(p.pitch),Math.cos(p.yaw)*cos);
  // Preserve the radial altitude while reporting clearance to the real
  // floor in a gallery or excavation, not the untouched planet above it.
  const floor=works?.floor(p.x,p.z,null);
  return {...c,heightM:floor==null?c.altitudeM-terrainHeight(body,c.lat,c.lon):p.y-floor,
   yaw:Math.atan2(dot(aim,frame.west),dot(aim,frame.north)),pitch:Math.asin(clamp(dot(aim,frame.up),-1,1))};
 }
 function relative(f){
  const frame=terrainFrame(f.lat,f.lon),p=terrainRelative(body,frame,origin);
  const row=(axis,t)=>[dot(axis,basis.west),dot(axis,basis.up),dot(axis,basis.north),t];
  return [...row(frame.west,p.x),...row(frame.up,p.y),...row(frame.north,p.z),0,0,0,1];
 }
 return {body,profile,basis,floorM,origin,deck,sample,ground,approach:(x,z)=>deckHeight(x,z,sample(x,z).y),local,observe,relative,point,
  wet:(x,z)=>sample(x,z).sea&&!pads?.dry(x,z),
  setFoundations(plan){pads=plan;},setGeology(plan){works=plan;},
  reserved:(x,z,r)=>!!pads?.reserved(x,z,r)||!!works?.reserved(x,z,r),
  dispose(){pads=works=null;cache.clear();}};
}
