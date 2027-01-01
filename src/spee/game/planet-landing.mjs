// The ramp remains in the landing datum. Walking and driving can carry a
// second local frame anywhere on the same planet.
import {createDatum,TRAVERSE} from './planet-datum.mjs';
import {terrainHeight} from './planet-terrain.mjs';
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
export function createLandingGround(body,{lat,lon,yaw,hasAPC}){
 const home=createDatum(body,{lat,lon}),{profile,basis,floorM,origin}=home;
 const deck={x:0,y:0,z:0,yaw,halfWidth:2.46,start:4.65,end:STAGE+3.1,fade:3.5,active:false};
 let active=home,pads=null,works=null;
 const frame=x=>active!==home&&x>TRAVERSE.offset*.5?active:home;
 const sample=(x,z)=>frame(x).sample(x,z);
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
 const point=(x,y,z)=>frame(x).point(x,y,z);
 function observe(p){
  const c=frame(p.x).lift(p);
  // Preserve the radial altitude while reporting clearance to the real
  // floor in a gallery or excavation, not the untouched planet above it.
  const floor=works?.floor(p.x,p.z,null);
  return {...c,heightM:floor==null?c.altitudeM-terrainHeight(body,c.lat,c.lon):p.y-floor};
 }
 const relative=f=>active.relative(f);
 return {body,profile,basis,floorM,origin,deck,sample,ground,approach:(x,z)=>deckHeight(x,z,sample(x,z).y),local,observe,relative,point,
  get track(){return pads?.track;},
  home,frame,get current(){return active;},get away(){return active!==home;},
  useFrame(next){if(active!==home&&active!==next)active.dispose();active=next;},
  wet:(x,z)=>sample(x,z).sea&&!pads?.dry(x,z),
  setFoundations(plan){pads=plan;},setGeology(plan){works=plan;},
  reserved:(x,z,r)=>!!pads?.reserved(x,z,r)||!!works?.reserved(x,z,r),
  homeReserved:(x,z,r)=>!!pads?.homeReserved?.(x,z,r)||!!works?.reserved(x,z,r),
  dispose(){pads=works=null;active.dispose();home.dispose();}};
}
