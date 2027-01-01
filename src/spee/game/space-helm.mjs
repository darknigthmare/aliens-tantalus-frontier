// UD-4L flight controls. Translational physics in SI units, orientation in
// the moving horizon frame. Wind acts on the air-relative velocity. Dynamic
// pressure, not altitude alone, determines drag and undercarriage loads.
import {V,norm,unit,add,mul,sub,bound,steering,wrap,globalDirection,localDirection,
 coast,inertial,overBody,genericRotation,spinVelocity} from './orbital-mechanics.mjs';
import {airState} from './air-layers.mjs';
import {carrierRelative,localCarrier} from './carrier-route.mjs';
import {strikeCraft,tickEquipment} from './patrol-motion.mjs';

const axis=x=>bound(Number.isFinite(x)?x:0);
const demand=(v,budget)=>norm(v)>budget?mul(unit(v),budget):v;
const ease=(a,b,x)=>a+(b-a)*bound(x,0,1);
export function flyByWire(s,dt,i){
 const yaw=Number.isFinite(i.yaw)?i.yaw:s.yaw+axis(i.turn)*dt*1.35;
 const pitch=Number.isFinite(i.pitch)?i.pitch:s.pitch+axis(i.look)*dt;
 s.yaw=wrap(yaw);s.pitch=bound(pitch,-1.543,1.543);
 s.roll=ease(s.roll,axis(i.bank)*.85+axis(i.side)*.26,3.8*dt);
}
function aerodynamics(s,f){
 const air=airState(f);
 const a=f.time*.052+f.lon,w=air.windMps;
 const wind=air.conditions?.wind??V(w*(.58+.33*Math.sin(a)),.52*air.turbulence*Math.cos(17*a),w*.52*Math.cos(2.42*a));
 const airV=sub(f.velocity,wind);
 // Ballistic coefficient in the clean configuration, gear and speed brake.
 const drag=.5*air.density*norm(airV)*(1+s.main.gear*.49+(s.brake?2.45:0))/1510;
 return {wind,drag,air};
}
export function thermalLoad(s,spec,dt,air,guided=false){
 const v=s.main,p=air.dynamicPressurePa,hot=air.heating;
 const stable=Math.exp(-dt/(hot>s.thermal?10:48));
 s.thermal=s.thermal*stable+hot*(1-stable);
 const load=Math.max(0,p/180000-1);
 const strain=Math.max(0,s.thermal-.9);
 v.stress=bound(Math.max(air.turbulence,load,.35*s.thermal),0,1);
 if(!guided){
  if(v.gear>.07&&p>46000)strikeCraft(v,spec,'gear',Math.min(50,p*.000022)*v.gear*dt);
  if(load>0)strikeCraft(v,spec,'glass',Math.min(38,load*3)*dt);
  if(strain>0||load>1)strikeCraft(v,spec,'hull',Math.min(30,18*strain+.31*load)*dt);
 }
 tickEquipment(v,dt);
}
export function flyStep(s,body,spec,dt,input){
 const main=s.main,assist=s.mode==='assist';
 const f=overBody(body,s.stamp,s.r,s.v,false),c=carrierRelative(s.carrier,s.stamp,s.r,s.v);
 f.time=s.time;f.stamp=s.stamp;
 s.brake=!!input.brake;
 const {wind,drag,air}=aerodynamics(s,f);
 const port=main.systems.port,starboard=main.systems.starboard;
 const health=main.fuel>0&&!main.lost?(port+starboard)/200:0;
 const near=c.rangeM<3200&&f.heightM>1200,orbital=f.altitudeM>Math.min(body.radiusM*.06,Math.max(8000,s.carrier.radiusM-body.radiusM)*.33);
 const forward=steering(s.yaw,s.pitch),side=steering(s.yaw-Math.PI/2);
 const x=add(mul(forward,axis(input.forward)),side,axis(input.side));
 const control=demand(add(x,V(0,axis(input.lift),0)),1);
 const localPush=globalDirection(f.axes,control);
 const d=s.cockpit;
 const profile=d?.profile;
 const rate=(input.boost?65:profile==='school'?17:24)*health;
 const constraints=(!orbital||assist&&near)?(input.boost?105:45):85;
 let thrust=mul(localPush,rate);
 if(assist||s.brake){
  // In the vicinity of the moving hangar damp *relative* speed. Elsewhere
  // preserve a free orbit until braking, or oppose weight over the ground.
  let trim=V();
  if(near){
   const ship=localCarrier(s.carrier,s.stamp);
   trim=mul(globalDirection(ship.axes,c.relative),s.brake?-1.35:-.69);
  }else if(!orbital){
   const height=bound(f.heightM/4200,0,1);
   const v=f.velocity;
   const lift=Math.max(0,body.mu/norm(s.r)**2-f.groundSpeedMps**2/norm(s.r));
   const resistance=V(v.x,v.y,v.z);
   const response=profile==='school'?1.42:profile==='rough'?.65:1;
   const damp=s.brake?1.48:response*(.47*(1-height)+.016);
   const windage=mul(wind,-drag);
   // In radar-altitude hold the trim wheel adjusts the selected clearance.
   // Velocity damping, thrust limits, damage and fuel still apply.
   const trimY=(d?.trim??0)*.24;
   const clearance=d?.height;
   const hold=assist&&clearance!=null;
   const bias=hold?bound((Math.max(1,clearance+trimY*8)-f.heightM)*.66,-13,13):assist?trimY:0;
   const pitchDamper=hold?Math.max(.5,1.52-damp):(1-height)*.46;
   const request=add(add(mul(resistance,-damp),windage),V(0,lift+bias-v.y*pitchDamper,0));
   trim=globalDirection(f.axes,request);
  }else if(s.brake)trim=mul(sub(s.v,f.drift),-.12);
  thrust=add(thrust,demand(trim,constraints*health));
 }
 // Damaged port/starboard engine pairs create an asymmetric yaw moment.
 s.yaw=wrap(s.yaw+dt*(port-starboard)*.0019*norm(control));
 const burn=norm(thrust);
 main.fuel=Math.max(0,main.fuel-dt*burn*.00191);main.burn=bound(burn/60,0,1);
 const {r,v}=coast(body,s.r,s.v,dt,thrust);
 s.stamp+=dt;
 // Backward Euler drag remains dissipative on a time-accelerated entry.
 const rotation=genericRotation(body,s.stamp);
 const drift=spinVelocity(body,rotation,localDirection(rotation,r));
 const flow=add(drift,globalDirection(f.axes,wind));
 s.r=r;s.v=add(flow,sub(v,flow),1/(1+drag*dt));
 thermalLoad(s,spec,dt,air);
 return {air,f,near};
}
export function surfaceHold(s,body,point,offset,drift=V()){
 const p=inertial(body,s.stamp,{...point,altitudeM:point.groundM+offset},drift);
 s.r=p.r;s.v=p.v;s.pitch=0;s.roll=0;s.mode='assist';s.warp=0;
}
export function touchdownRisk(s,f){
 const main=s.main,descent=Math.max(0,-f.verticalMps),speed=f.groundSpeedMps;
 const tilted=Math.max(Math.abs(s.pitch),Math.abs(s.roll))>.3;
 const legs=main.gear<.985||main.systems.gear<4;
 const amount=Math.max(0,descent-3.1)*9+Math.max(0,speed-4)*6+(tilted?34:0)+(legs?75:0);
 return {descent,speed,amount,legs,tilted,hard:amount>0,crash:descent>21||speed>31||amount>170};
}
