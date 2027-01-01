// Flight, surface and railway dynamics. All input modes pass through the same bounds,
// floor, speed, fuel, collision and undercarriage checks. +Z ahead and +X to port.
import {stepRide} from './vehicles.mjs';
import {apcRide,apcFeedback} from './apc-ground.mjs';
import {M577} from '../core/motor-pool.mjs';
import {at,clamp,wrap,planar,distance,windAt,waveAt,obstruction,CARRIER} from './patrol-chart.mjs';
export const HELMS=Object.freeze(['assist','manual','auto']);
export const SYSTEMS=Object.freeze(['hull','port','starboard','gear','sensors','glass']);
const approach=(a,b,d)=>a+clamp(b-a,-d,d);
const lag=(a,b,k,d)=>a+(b-a)*(1-Math.exp(-k*d));
const yawTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const speed=v=>Math.hypot(v.vx,v.vy,v.vz);
const input=v=>clamp(Number.isFinite(v)?v:0,-1,1);
const hullOf=q=>q===M577?300:q.hull; // the campaign cargo hull uses a 300 point scale
export function unitCondition(spec,saved={}){
 const pct=n=>Number.isFinite(n)?clamp(n,0,100):100;
 return {hp:Number.isFinite(saved.hp)?clamp(saved.hp,0,hullOf(spec)):hullOf(spec),fuel:Number.isFinite(saved.fuel)?clamp(saved.fuel,0,spec.tank):spec.tank,
  systems:Object.fromEntries(SYSTEMS.map(k=>[k,pct(saved.systems?.[k])])),
  ...(spec.shape==='loader'?{cartridge:pct(saved.cartridge)}:{}),
  kits:Number.isInteger(saved.kits)?clamp(saved.kits,0,spec.kits):spec.kits,rounds:Number.isInteger(saved.rounds)?clamp(saved.rounds,0,spec.charge):spec.charge,
  wheels:Array.from({length:4},(_,i)=>pct(saved.wheels?.[i])),belts:Number.isInteger(saved.belts)?clamp(saved.belts,0,3):3};
}
export function createCraft(spec,origin,previous={}){
 return {id:spec.id,x:origin.x,y:origin.y,z:origin.z,yaw:origin.yaw??0,pitch:0,roll:0,
  pv:0,rv:0,yv:0,accel:0,slip:0,steer:0,speed:0,vx:0,vy:0,vz:0,turn:0,
  lights:spec.lights,gear:1,gearDown:true,flaps:0,door:0,doorOpen:false,on:false,lost:false,load:0,engine:100,
  altitude:0,airborne:false,moored:true,helm:'assist',gun:0,aim:0,reload:0,cool:0,firing:0,hit:0,
  burn:0,stress:0,wet:false,scan:0,heat:0,rotor:0,damaged:null,jam:false,...unitCondition(spec,previous)};
}
export function validateUnit(v,spec){
 if(!v||v.id!==spec.id||!HELMS.includes(v.helm)||!Array.isArray(v.wheels)||v.wheels.length!==4)throw Error('Unknown patrol vehicle');
 const model=createCraft(spec,{x:0,y:0,z:0});
 for(const [k,x] of Object.entries(model)){
  if(typeof x==='number'&&(!Number.isFinite(v[k])||Math.abs(v[k])>1e6)||typeof x==='boolean'&&typeof v[k]!=='boolean')throw Error('Bad vehicle channel '+k);
 }
 const c=unitCondition(spec,v);
 for(const k of ['hp','fuel','kits','rounds','belts','cartridge'])if(c[k]!==v[k])throw Error('Invalid patrol supply '+k);
 if(SYSTEMS.some(k=>c.systems[k]!==v.systems?.[k])||v.wheels.some((x,i)=>x!==c.wheels[i]))throw Error('Invalid vehicle damage');
 return v;
}
const stats=new WeakMap();
function rideSpec(q){
 if(stats.has(q))return stats.get(q);
 const [w,,l]=q.size,light=q.shape==='bike'||q.remote,leg=q.family==='exosuit';
 const mass=leg?1.4:q.heavy?15:light?.65:3.5;
 const R={id:q.id,size:[w,l],radius:w*.48,base:l*.53,lock:leg?.85:light?.68:q.heavy?.43:.52,
  pull:leg?7:Math.max(3.8,Math.sqrt(q.top)*(q.heavy?1.35:2.4)),brake:leg?12:q.heavy?8.6:11.5,
  top:q.top,back:Math.max(1.7,q.top*.39),grip:leg?12:q.heavy?6.7:8.6,soft:q.heavy?.7:1.04,mass,hull:hullOf(q)};
 stats.set(q,R);return R;
}
export function strikeCraft(v,spec,zone,amount,{security=0,tough=1}={}){
 if(!SYSTEMS.includes(zone)||!Number.isFinite(amount)||amount<=0||v.lost)return 0;
 const n=amount*(1-spec.armor*.0043)/Math.max(.4,(1+.032*security)*tough);
 v.systems[zone]=Math.max(0,v.systems[zone]-n*.82);v.hp=Math.max(0,v.hp-n*(zone==='hull'?1:.45));
 v.systems.hull=v.hp*100/hullOf(spec);
 if(zone==='gear'){const i=v.steer<0?1:0;v.wheels[i]=Math.max(0,v.wheels[i]-n);v.wheels[2+i]=Math.max(0,v.wheels[2+i]-n*.48);}
 v.hit=1;v.damaged=zone;
 if(v.hp<=0){v.on=false;v.lost=true;v.speed=v.vx=v.vz=0;}
 return n;
}
export function canPatch(v,spec){
 return v.kits>0&&!v.lost&&!v.airborne&&Math.abs(v.speed)<=.35&&
  (v.hp<hullOf(spec)||SYSTEMS.some(k=>v.systems[k]<100)||v.wheels.some(n=>n<100));
}
export function fieldPatch(v,spec,full=false){
 if(!full&&!canPatch(v,spec))return false;
 if(!full)v.kits--;else {v.lost=false;v.kits=spec.kits;v.fuel=spec.tank;v.rounds=spec.charge;v.belts=3;}
 const n=full?100:38;
 v.hp=Math.min(hullOf(spec),v.hp+hullOf(spec)*n/100);
 for(const k of SYSTEMS)v.systems[k]=Math.min(100,v.systems[k]+n);
 v.wheels=v.wheels.map(w=>Math.min(100,w+n));v.damaged=null;v.systems.hull=v.hp*100/hullOf(spec);
 return true;
}
export function tickEquipment(v,dt){
 for(const k of ['cool','firing','hit','scan'])v[k]=Math.max(0,v[k]-dt);
 v.heat=Math.max(0,v.heat-dt*(v.firing?4:14));
 if(v.heat<34)v.jam=false;
 v.door=approach(v.door,+v.doorOpen,dt*1.35);
 if(v.systems.gear>6)v.gear=approach(v.gear,+v.gearDown,dt*.63);
 v.flaps=lag(v.flaps,clamp((Math.abs(v.speed)-5)/25,0,1),2,dt);
 v.engine=.5*(v.systems.port+v.systems.starboard);
}
export function reloadMount(v,spec,dt){
 if(v.reload<=0)return false;v.reload=Math.max(0,v.reload-dt);
 if(v.reload===0&&v.belts>0){v.rounds=spec.charge;v.belts--;return true;}return false;
}
function consume(v,dt,amount){
 const k=v.on&&!v.lost&&v.fuel>0?amount*(1+.15*v.load+Math.max(0,40-v.systems.hull)*.008):0;
 v.burn=lag(v.burn,k,4,dt);v.fuel=Math.max(0,v.fuel-dt*k);
 if(!v.fuel)v.on=false;
}
const power=v=>v.on&&!v.lost&&v.fuel>0&&v.engine>6?(.31+.0069*v.engine)*Math.max(.48,1-.105*v.load):0;
export function nearStop(v){return Math.abs(v.speed)<.35&&speed(v)<.5;}
export function stopCraft(v){
 for(const k of ['speed','turn','slip','accel','vx','vy','vz','pv','rv','yv','steer','pitch','roll'])v[k]=0;
}
const hitZone=(v,b)=>b?.min&&b.min[0]>v.x?'port':b?.max&&b.max[0]<v.x?'starboard':'hull';
function landMotion(v,q,chart,i,dt,ctx){
 const base=rideSpec(q),axles=q.shape==='apc'?apcRide(v,chart,base,ctx.apc):null;
 const R=axles?.ride??base,foot=q.family==='exosuit',p=power(v);
 const forward=p?input(i.forward):0,side=input(i.side),brake=i.brake||v.door>.12||!p;
 const wet=axles?axles.surface.kind!=='dry':chart.wet(v.x,v.z),radius=R.radius,h=q.size[2]/2-radius;
 v.wet=wet;v.moored=false;
 const block=(dx,dz)=>{
  const loc={x:v.x+dx,y:v.y,z:v.z+dz,yaw:v.yaw};
  for(const z of [-h,0,h]){
   const t=at(loc,0,.2,z);
   if(Math.max(Math.abs(t.x),Math.abs(t.z))>chart.R||obstruction(chart.boxes,t,radius,q.size[1])||ctx.obstacle?.(v,t,radius))return true;
  }
  v.x=loc.x;v.z=loc.z;return false;
 };
 const before=v.fuel;
 const res=stepRide(v,{forward,side:foot?0:side,brake,wet:!axles&&wet},dt,chart.ground,block,R);
 if(foot&&p)v.yaw=wrap(v.yaw+side*dt*1.6);
 if(i.boost&&p&&!brake&&v.speed>0&&!(axles&&ctx.apc?.low))v.speed=Math.min(v.speed+dt*R.pull*.5,R.top*1.06);
 if(res.crash>5){
  const force=Math.min(122,(res.crash-4)**1.51*1.46);
  ctx.hit(v,q,Math.abs(side)>.32?'gear':'hull',force);
  if(axles&&res.crash>9){
   ctx.hit(v,q,'glass',force*.59);
   ctx.hit(v,q,'sensors',force*.31);
  }
 }
 if(axles)apcFeedback(v,dt,axles.surface,res.turn);
 v.burn=lag(v.burn,(before-v.fuel)/dt,3,dt);v.rotor+=v.speed*dt/(q===M577?.66:Math.max(.21,q.size[1]*.19));
 if(v.fuel<=0)v.on=false;
 if(q===M577){v.y+=.014925*(1-Math.exp(-dt*12));if(nearStop(v)&&Math.abs(v.y-chart.ground(v.x,v.z))<.035)v.y=chart.ground(v.x,v.z)+.014925;}
}
function railMotion(v,q,chart,i,dt,goal,ctx){
 const axis=chart.shaft?'y':'z',p=power(v),ends=chart.pads,top=q.top*p,delta=goal?goal[axis]-v[axis]:0;
 let push=goal?clamp(delta*1.24,-top,top):input(i.forward||i.vertical)*top;
 if(i.brake||v.door>.04||!p)push=0;
 const accel=chart.shaft?3.5:9;
 if(goal)push=Math.sign(delta)*Math.min(Math.abs(push),Math.sqrt(1.6*accel*Math.abs(delta)));
 v.speed=approach(v.speed,push,dt*accel);
 const a=v[axis]+v.speed*dt;
 v[axis]=clamp(a,ends[0][axis],ends.at(-1)[axis]);
 if(v[axis]!==a){if(Math.abs(v.speed)>4)ctx.hit(v,q,'hull',Math.abs(v.speed)*2);v.speed=0;}
 v.yaw=v.speed<-.3?Math.PI:v.speed>.3?0:v.yaw;
 v.rotor+=v.speed*dt;v.moored=nearStop(v)&&distance(v,chart.nearest(v))<1.6;
 consume(v,dt,.012+.11*Math.abs(v.speed)/q.top);
 return Boolean(goal&&Math.abs(goal[axis]-v[axis])<.17&&nearStop(v));
}

function vector(vx,vy,vz,cap){
 const k=Math.min(1,cap/Math.max(.00001,Math.hypot(vx,vy,vz)));return [vx*k,vy*k,vz*k];
}
export function approachPath(v,goal,chart){
 const steps=[],to=(x,y,z,reach=4)=>steps.push({x,y,z,reach});
 if(chart.air){
  const home=chart.nested&&goal.id==='home',leaving=chart.isHome(v);
  if(leaving){to(CARRIER.x,CARRIER.y+3.4,CARRIER.z,1.3);to(0,CARRIER.y+3.4,CARRIER.z+78,6);}
  else if(v.y<54)to(v.x,Math.max(58,v.y+46),v.z,5);
  if(home){to(0,690,-556,23);to(0,CARRIER.y+3.4,CARRIER.z+97,6);to(0,CARRIER.y+3.4,CARRIER.z+15,2.4);to(0,CARRIER.y+2.6,CARRIER.z,.6);}
  else {
   if(leaving||v.y>440)to(goal.x*.5,365,(goal.z-480)*.68,28);
   to(goal.x,Math.max(58,goal.y+58),goal.z,4);
   to(goal.x,goal.y+11,goal.z,1.25);
  }
 }
 if(chart.ocean)to(goal.x,goal.y,goal.z,3);
 steps.push({...goal,reach:.21,final:true});return steps;
}
function desiredAuto(v,wp,chart,max){
 const dx=wp.x-v.x,dz=wp.z-v.z,dy=wp.y-v.y,d=Math.hypot(dx,dy,dz);
 const final=wp.final&&chart.air,far=d>55,cap=final?Math.min(3.2,Math.max(.42,Math.abs(dy)*.8)):Math.max(1,Math.sqrt(Math.max(0,d-.45)*22));
 const k=final?.97:far?1.4:1.55;
 const [x,y,z]=vector(k*dx,k*dy,k*dz,Math.min(max,cap));
 const yaw=final||chart.nested&&wp.z<-620?wp.yaw??0:Math.hypot(dx,dz)>2?yawTo(v,wp):v.yaw;
 return {x,y,z,yaw};
}
function airMotion(v,q,chart,i,dt,path,ctx){
 const space=chart.space,ocean=chart.ocean,air=chart.air,sub=chart.depth,manual=v.helm==='manual';
 let wp=path?.[0],distanceTo=wp?distance(v,wp):Infinity;
 while(wp&&!wp.final&&distanceTo<wp.reach){path.shift();wp=path[0];distanceTo=wp?distance(v,wp):Infinity;}
 const auto=!!wp,p=power(v),damaged=clamp((50-v.systems.sensors)/50,0,1),home=chart.isHome(v);
 const f=input(i.forward),side=input(i.side),lift=input(i.vertical),strafe=input(i.lateral),boost=i.boost&&p&&!auto;
 const desk=air&&q.shape==='drop'?ctx.dropship:null;
 const school=!auto&&desk?.profile==='school',rough=!auto&&desk?.profile==='rough';
 const wing=auto?1:desk?.wing==='hover'?.59:desk?.wing==='cruise'?1.09:1;
 const top=q.top*p*(boost?1.36:1)*wing*(school?.72:1);
 const weather=air&&!home&&v.y<650?ctx.weather*(school?.24:rough?1.52:1):0,w=windAt(v,ctx.time);
 const gust=weather*clamp((v.y-1)/42,0,1)*(manual?1:.19)*(auto?.27:1);
 const accel=(ocean?6.6:space?18:26)*p,turn=(q.family==='ship'?.48:ocean?.8:1.23)*p*(school?.82:1);
 const unbalance=(v.systems.port-v.systems.starboard)*.0018;
 let desired=null;
 if(auto&&p){
  desired=desiredAuto(v,wp,chart,top);
  v.turn=approach(v.turn,clamp(wrap(desired.yaw-v.yaw)*2,-turn,turn),dt*2);
  if(air)v.gearDown=wp.final||v.y<32||home;
 }else v.turn=lag(v.turn,side*turn+(manual?unbalance:0),3.7,dt);
 v.yaw=wrap(v.yaw+v.turn*dt);
 const c=Math.cos(v.yaw),s=Math.sin(v.yaw),going=v.vz*c+v.vx*s,across=v.vx*c-v.vz*s;
 if(!auto&&!manual&&!v.moored&&air)v.gearDown=v.y<36||chart.nested&&planar(v,CARRIER)<75&&v.y>704;
 if(!desired){
  const k=manual?1.7:1,brake=i.brake||v.door>.04;
  const x=s*f*top+c*strafe*top*.62,z=c*f*top-s*strafe*top*.62;
  desired={x:brake?0:x,y:brake?0:lift*top*(sub?.5:space?.87:.65),z:brake?0:z};
  if(manual&&!brake){
   const damp=space?.003:ocean?.31:.118;
   desired.x=v.vx*(1-damp*dt)+dt*x*k*.19;desired.z=v.vz*(1-damp*dt)+dt*z*k*.19;
   desired.y=v.vy*(1-damp*dt)+dt*lift*accel;
  }
 }
 // The attitude channel can hold a selected height while the pilot flies
 // horizontally. Manual collective overrides it, even during a descent.
 const hover=!!desk&&!auto&&desk.height!==null&&p&&!i.brake&&Math.abs(lift)<.04;
 if(hover)desired.y=clamp((desk.height-v.y)*1.62,-9,9);
 if(school&&p&&v.altitude<24&&desired.y<0)desired.y=Math.max(desired.y,-2.62-Math.max(0,v.altitude-4)*.43);
 const influence=auto||i.brake?1.25:1;
 v.vx=approach(v.vx,desired.x,dt*accel*influence);
 v.vz=approach(v.vz,desired.z,dt*accel*influence);
 v.vy=approach(v.vy,desired.y,dt*accel*1.12*influence);
 if(air){
  const gravity=9.81*clamp(1.25-v.y/575,0,1);
  if(!p||manual&&!auto&&!i.brake&&!hover)v.vy-=gravity*dt*(p?school?.08:rough?.57:.28:1);
  if(desk&&manual&&!auto&&p&&!i.brake&&!hover)v.vy+=gravity*dt*desk.trim*.07;
  if(!p)v.vy-=dt*1.2;
  v.vx+=w.x*gust*dt*9;v.vz+=w.z*gust*dt*8;v.vy+=w.y*gust*dt*6;
  if(desk&&!auto&&manual&&p&&!i.brake){
   // A bank in the airstream couples to horizontal drift. A nose-up
   // control input converts part of the forward thrust into climb.
   const bank=input(i.roll),pitch=input(i.pitch),airflow=clamp(Math.abs(going)/34,.07,1);
   const shift=bank*dt*airflow*accel*.52;
   v.vx+=shift*c;v.vz-=shift*s;
   if(!hover)v.vy-=pitch*dt*accel*airflow*.6;
  }
 }
 if(ocean&&!sub)v.vy=0;
 if(!p){v.vx*=1-dt*.17;v.vz*=1-dt*.17;if(space||ocean)v.vy*=1-dt*.14;}
 if(p)[v.vx,v.vy,v.vz]=vector(v.vx,v.vy,v.vz,Math.max(top,Math.abs(v.vy)*(manual?1:0)));
 v.speed=speed(v);v.stress=clamp(Math.abs(v.turn)*v.speed/68+Math.abs(v.vy)/95+gust*.25,0,1);
 const tilt=clamp((going*.0045-v.vy*.0055)*(ocean?.25:1)+input(i.pitch)*.32,-.52,.62);
 const bank=clamp(v.turn*v.speed*.016+across*.01+input(i.roll)*.58,-.8,.8);
 v.pitch=lag(v.pitch,tilt+w.y*gust*.08,3.8,dt);v.roll=lag(v.roll,bank+w.x*gust*.09,3.6,dt);
 v.rotor+=dt*(p?12+v.speed*.28:.3);
 const atNext={x:v.x+v.vx*dt,y:v.y+v.vy*dt,z:v.z+v.vz*dt};
 const radius=Math.min(space?100:7,q.size[0]*.37),ceil=space?2050:air?1050:2;
 const hangar=chart.nested&&atNext.z<CARRIER.z+32&&atNext.z>CARRIER.z-29&&atNext.y>CARRIER.y-8&&atNext.y<CARRIER.y+19;
 const wall=hangar&&Math.abs(atNext.x)<34&&(Math.abs(atNext.x)>12||atNext.z<CARRIER.z-12||atNext.y>CARRIER.y+8||atNext.y<CARRIER.y-1);
 const out=Math.abs(atNext.x)>chart.R||atNext.z>chart.R||atNext.z<(chart.nested?-1110:-chart.R)||atNext.y>ceil||space&&atNext.y<-ceil;
 const blocked=obstruction(chart.boxes,atNext,radius,q.size[1])||ctx.obstacle?.(v,atNext,radius);
 if(blocked||out||wall){
  if(v.hit===0&&!out&&v.speed>3)ctx.hit(v,q,wall?'glass':hitZone(v,blocked),Math.min(153,(v.speed-2)*2.46));
  v.vx*=-.26;v.vy*=-.2;v.vz*=-.26;
  if(out)ctx.signal('perimeter');
 }else Object.assign(v,atNext);
 consume(v,dt,((ocean?.026:.072)+v.speed*.003+Math.abs(v.vy)*.002+(boost?.38:0)+v.stress*.13)*(ctx.ship?.consumption??1));
 if(ocean){
  const low=chart.ground(v.x,v.z)+1,wave=waveAt(v.x,v.z,ctx.time);
  if(sub){
   if(v.y<low&&v.vy<-2)ctx.hit(v,q,'hull',-v.vy*3);
   if(v.y<=low||v.y>0)v.vy=0;
   v.y=clamp(v.y,low,0);v.altitude=-v.y;
  }else{v.y=wave;v.pitch+=wave*.004;v.roll+=Math.sin(ctx.time*1.3+v.z*.24)*dt*.12;}
  v.wet=true;
 }
 if(air){
  const level=chart.surface(v);
  v.altitude=Math.max(0,v.y-level);
  if(v.y<=level+.09&&v.vy<=.2){
   const sink=-v.vy,skid=Math.hypot(v.vx,v.vz);
   const carrier=chart.isHome(v),safe=carrier?planar(v,CARRIER)<1.2:chart.canLand(v);
   const align=!carrier||Math.abs(wrap(v.yaw-CARRIER.yaw))<.2;
   const good=v.gear>.94&&sink<4.2&&skid<3.6&&safe&&align;
   if(good&&(!auto||wp.final&&distanceTo<.82)&&v.airborne){
    stopCraft(v);v.y=level;v.airborne=false;v.moored=true;v.altitude=0;
    ctx.signal('contact');return true;
   }
   if(sink>3.9||skid>6||v.gear<.75){
    if(!v.hit)ctx.hit(v,q,v.gear<.9?'gear':sink>skid?'hull':'glass',Math.max(7,sink*3.75+skid*1.25+(v.gear<.8?22:0)));
    v.vx*=.55;v.vz*=.55;
   }
   v.y=level+(v.lost?0:.18);v.vy=v.lost?0:Math.max(.25,sink*.24);
   if(!auto&&!good)ctx.signal(!safe?'flat':!align?'align':v.gear<.94?'gear':'sink');
  }
  if(v.lost&&v.y<=level+.2){v.airborne=false;v.moored=true;stopCraft(v);}
 }
 if(!air){
  const dist=wp?(ocean&&!sub?planar(v,wp):distance(v,wp)):Infinity;
  if(wp?.final&&dist<.32&&v.speed<.8){stopCraft(v);v.moored=true;return true;}
  v.moored=nearStop(v)&&distance(v,chart.nearest(v))<Math.max(2,radius*.32);
 }
 if(auto&&damaged===1)ctx.signal('sensors');
 return false;
}

function driveLane(v,q,chart,dt,path,ctx){
 // Automatic fine alignment uses the deck tractors' crab drive only at walking pace.
 const goal=path[0],d=planar(v,goal),delta=wrap(yawTo(v,goal)-v.yaw),reverse=Math.abs(delta)>Math.PI*.56;
 const axles=q.shape==='apc'?apcRide(v,chart,rideSpec(q),ctx.apc):null;
 const grip=axles?.surface.traction??1;
 const k=power(v),travel=Math.min((axles?.ride.top??q.top)*k*.7,Math.sqrt(Math.max(0,d-.02)*8*grip),d*1.35);
 if(!k||v.door>.05){v.speed=approach(v.speed,0,dt*6.2);if(axles)apcFeedback(v,dt,axles.surface,0);return false;}
 const end=goal.final&&d<5;
 const heading=end?goal.yaw:wrap(yawTo(v,goal)+(reverse?Math.PI:0));
 v.turn=clamp(wrap(heading-v.yaw)*2.8,-1.16,1.16);v.yaw=wrap(v.yaw+dt*v.turn);v.steer=v.turn*.4;
 const nextSpeed=Math.min(end?2.45:travel,travel)*Math.max(.06,end?1:Math.cos(heading-v.yaw));
 const dir=reverse?-1:1;
 const before=v.speed;
 v.speed=approach(v.speed,nextSpeed*dir,dt*6.4*grip);
 const steer=end||d<1.6?yawTo(v,goal):v.yaw+(reverse?Math.PI:0),run=Math.min(d,Math.abs(v.speed)*dt);
 const p=at({...v,yaw:steer},0,0,run);p.yaw=v.yaw;
 const radius=q.size[0]*.49,h=Math.max(0,q.size[2]/2-radius);
 for(const z of [-h,0,h]){
  const t=at(p,0,.2,z);
  if(obstruction(chart.boxes,t,radius,q.size[1])||ctx.obstacle?.(v,t,radius)){
   ctx.signal('blocked');v.speed=0;if(axles)apcFeedback(v,dt,axles.surface,0);return false;
  }
 }
 v.x=p.x;v.z=p.z;v.rotor+=run*dir/Math.max(.22,q.size[1]*.24);v.wet=chart.wet(p.x,p.z);
 const ahead=at(v,0,0,1.8),behind=at(v,0,0,-1.8);
 v.pitch=lag(v.pitch,-Math.atan2(chart.ground(ahead.x,ahead.z)-chart.ground(behind.x,behind.z),3.6),7,dt);
 v.roll=lag(v.roll,(axles?.surface.camber??0)+v.turn*v.speed*.014,6,dt);
 if(axles){
  v.wet=axles.surface.kind!=='dry';v.accel=lag(v.accel,(v.speed-before)/dt,8,dt);
  apcFeedback(v,dt,axles.surface,v.turn);
 }
 v.y=chart.ground(v.x,v.z)+(q===M577?.014925:0);
 consume(v,dt,.015+.07*Math.abs(v.speed)/q.top);
 if(!goal.final&&d<1.3){path.shift();return false;}
 if(d<.09&&Math.abs(wrap(v.yaw-goal.yaw))<.035){v.moored=true;stopCraft(v);return true;}
 v.moored=false;return false;
}
// Route the assistant round the same solids as the controller. An explicit goal behind
// the pilot is valid: the APC reverses to the rally line instead of turning on the lift.
export function roadPath(v,goal,chart,spec,obstacle){
 const cell=4,pad=spec.size[0]*.5+.72;
 const loc=(x,z)=>({x,y:chart.ground(x,z),z,yaw:0});
 function valid(a,b){
  const n=Math.max(1,Math.ceil(planar(a,b)/2));
  for(let k=1;k<=n;k++){const p=loc(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);
   if(obstruction(chart.boxes,p,pad,spec.size[1])||obstacle?.(v,p,pad))return false;
  }
  return true;
 }
 const end={...goal,final:true};
 if(valid(v,goal))return [end];
 const encode=p=>Math.round(p.x/cell)*2048+Math.round(p.z/cell);
 const first={...v,from:null,cost:0},todo=[first],seen=new Set([encode(first)]);
 let last;
 for(let visits=0;todo.length&&visits<4000;visits++){
  const item=todo.pop();
  if(planar(item,goal)<24&&valid(item,goal)){last=item;break;}
  for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0],[-1,1],[1,-1],[-1,-1],[1,1]]){
   const q=loc(item.x+cell*a,item.z+cell*b),id=encode(q);
   if(seen.has(id)||Math.max(Math.abs(q.x),Math.abs(q.z))>chart.R-3||!valid(item,q))continue;
   seen.add(id);q.from=item;q.cost=item.cost+Math.hypot(a,b)*cell;q.score=q.cost+planar(q,goal)*1.12;todo.push(q);
  }
  todo.sort((a,b)=>b.score-a.score);
 }
 if(!last)return [];
 const route=[end];let aim=goal;
 for(let k=last;k?.from;k=k.from)if(!valid(k.from,aim)){aim=loc(k.x,k.z);route.unshift(aim);}
 return route;
}
export function stepMotion(v,q,chart,input,dt,path,ctx){
 if(!(dt>0&&dt<=.05))throw Error('Patrol step out of bounds');
 const automatic=!!path?.length&&v.helm==='auto',p=automatic?path:null;
 if(v.lost&&!v.airborne)return false;
 if(q.envelope==='land'){
  const arrived=automatic?driveLane(v,q,chart,dt,path,ctx):false;
  if(!automatic)landMotion(v,q,chart,input,dt,ctx);
  // A walking chassis keeps its cargo level. Its animated legs take the
  // stride instead of the spring response used on wheeled vehicles.
  if(q.shape==='loader')v.pitch=v.roll=v.pv=v.rv=0;
  return arrived;
 }
 if(chart.rail)return railMotion(v,q,chart,input,dt,p?.[0],ctx);
 return airMotion(v,q,chart,input,dt,p,ctx);
}
