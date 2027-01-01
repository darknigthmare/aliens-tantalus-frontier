// Land patrol surface samples. The wet mask is shared by the renderer,
// wheel dynamics and sound. Depth is metres of surface water, not sea depth.
import {cargoWheelPoints,CARGO_RULES} from './dropship-cargo.mjs';
import {clamp} from './patrol-chart.mjs';

const DRY=Object.freeze({kind:'dry',depth:0,traction:1});
const MUD=Object.freeze({kind:'mud',depth:0,traction:.59});
const SEA=Object.freeze({kind:'water',depth:0,traction:0});
export function treadAt(chart,x,z){
 if(chart.ocean)return SEA;
 if(!chart.wet(x,z))return DRY;
 const standing=.48+.31*Math.sin(z*.45+x*.32)+.21*Math.cos(z*.39-x*.25);
 const depth=Math.min(.17,standing*.21-.045-Math.max(0,chart.ground(x,z))*.12);
 return depth>.05?{kind:'water',depth,traction:.77-depth}:MUD;
}

// The same four named pivots that meet the dropship ramp. The craft and
// deck remain in their original coordinate frames when suspension moves.
const pivots=cargoWheelPoints({x:0,y:0,z:0,pitch:0,yaw:0});
export function wheelContacts(v,chart){
 const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch),sr=Math.sin(v.roll),cr=Math.cos(v.roll);
 return pivots.map((a,i)=>{
  const x0=a.x*cr-a.y*sr,y0=a.y*cr+a.x*sr,z0=y0*sp+a.z*cp;
  const x=v.x+x0*cy+z0*sy,z=v.z-x0*sy+z0*cy,y=chart.ground(x,z);
  const surface=treadAt(chart,x,z),wear=1-v.wheels[i]/100;
  const radius=CARGO_RULES.wheelRadius*(1-wear*.16);
  const restY=v.y+y0*cp-a.z*sp;
  const travel=clamp((y+radius-restY)/Math.max(.4,cp*cr),-.235,.235);
  return {id:a.id,x,y,z,travel,radius,condition:v.wheels[i],...surface};
 });
}
export function axleReadings(v,chart){
 const wheels=wheelContacts(v,chart);
 const front=.5*(wheels[0].y+wheels[1].y),back=.5*(wheels[2].y+wheels[3].y);
 const left=.5*(wheels[0].y+wheels[2].y),right=.5*(wheels[1].y+wheels[3].y);
 const traction=wheels.reduce((sum,w)=>sum+w.traction/4,0);
 const grade=Math.atan2(front-back,4.3),camber=Math.atan2(left-right,2.44);
 const depth=Math.max(...wheels.map(a=>a.depth));
 return {wheels,traction,grade,camber,depth,kind:depth?'water':traction<.999?'mud':'dry'};
}

// The shared tyre solver already accounts for mass, load, damaged wheels
// and incline. Apply the per-axle ground grip exactly once on this chassis.
export function apcRide(v,chart,base,controls){
 const surface=axleReadings(v,chart),{traction}=surface;
 const low=!!controls?.low,assisted=controls?.traction!==false;
 const gain=assisted?Math.min(1,traction+.095):traction;
 const limit=low?Math.min(7.5,base.top*.5):base.top;
 const ride={...base,base:4.3,top:limit*(.6+.4*gain),back:low?Math.min(4.5,base.back):base.back*(.6+.4*gain),
  pull:base.pull*(.4+.6*gain)*(low?1.18:1),brake:base.brake*(.22+.78*traction),
  grip:base.grip*gain,lock:base.lock*(assisted?.64+.36*traction:1),soft:base.soft+(1-traction)*.26};
 return {surface,ride};
}
export function apcFeedback(v,dt,surface,turn){
 v.turn=turn;
 v.vx=Math.sin(v.yaw)*v.speed-Math.cos(v.yaw)*v.slip;
 v.vz=Math.cos(v.yaw)*v.speed+Math.sin(v.yaw)*v.slip;
 const strain=(1-surface.traction)*.65+Math.max(Math.abs(surface.grade),Math.abs(surface.camber))*.45+Math.abs(v.slip)*.08;
 const rough=clamp(strain*Math.min(1,Math.abs(v.speed)/5),0,1);
 v.stress+=(rough-v.stress)*Math.min(1,dt*4);
}
