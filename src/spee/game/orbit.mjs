// V211 — Flying by hand round a world. The craft leaves the hangar of VESTA-6, drifts, burns fuel, shoots, tows and docks.
// Pure rules in metres and seconds. Every contact is one entity: what the radar shows is what is boarded or towed home.
import {rng} from './site.mjs';
import {SOL} from './sol.mjs';
import {RING_PORT_SHELLS,ringPortContact,ringPortSweepSurfaces} from './orbital-port-geometry.mjs';
import {VESTA_BAY,VESTA_HOME_BAY,vestaHullContact,vestaSweepSurfaces} from './vesta-bay-geometry.mjs';
import {sweepOrbitalBody} from './orbital-surface-sweep.mjs';
import {HAVEN_RADIATOR_NAV,havenRadiatorContact,havenRadiatorSweepSurfaces} from './haven-radiator-geometry.mjs';
import {HAVEN_MAST_NAV,havenMastContact,havenMastSweepSurfaces} from './haven-mast-geometry.mjs';
import {HAVEN_TOWER_NAV,havenTowerContact,havenTowerSweepSurfaces} from './haven-tower-geometry.mjs';
import {HAVEN_ARC_NAV,havenArcContact,havenArcNearContact,havenArcSweepSurfaces} from './haven-arc-geometry.mjs';
import {HAVEN_CORE_NAV,havenCoreContact,havenCoreNearContact,havenCoreSweepSurfaces} from './haven-core-geometry.mjs';
import {WORLDS} from './catalog.mjs';
import {encounterById} from './service.mjs';
const f=Object.freeze,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=v=>Math.hypot(v[0],v[1],v[2]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const RANGE=1700,SCAN_RANGE=650,CRUISE=70,BOOST=150,HOME_BAY=VESTA_HOME_BAY;
// What a hand can do with each kind: how close, how slow, how long.
export const ACTIONS=f({home:f({near:45,slow:9,hold:1.2}),port:f({near:14,slow:4,hold:1.5}),barge:f({near:0,slow:0,hold:1}),corridor:f({near:45,slow:90,hold:1.2}),yard:f({near:22,slow:5,hold:5}),wreck:f({near:32,slow:5,hold:2.5}),relay:f({near:30,slow:5,hold:4}),pod:f({near:26,slow:7,hold:1}),moon:f({near:420,slow:60,hold:3}),distress:f({near:28,slow:5,hold:2.5}),derelict:f({near:34,slow:5,hold:2.5})});
// Hull spheres in the frame of each contact: enough to bump into, never to snag on.
const line=(n,step,r,axis=2)=>f(Array.from({length:n},(_,i)=>{const c=[0,0,0,r];c[axis]=(i-(n-1)/2)*step;return f(c);}));
export const SHELLS=f({home:line(7,26,15),port:RING_PORT_SHELLS,barge:line(2,9,5),yard:f([...line(4,13,6.5),...[-1,1].flatMap(x=>[-1,1].flatMap(y=>[-44,-22,0,22,44].map(z=>f([x*22,y*17,z,2.4]))))]),corridor:f([f([-26,0,0,1.6]),f([26,0,0,1.6])]),wreck:line(4,17,9),derelict:line(5,18,10),relay:line(1,0,5),pod:line(1,0,2.4),moon:line(1,0,90),distress:line(2,7,4),raider:line(1,0,4),fleet:line(3,18,9),rock:line(1,0,1)});
export const POD_AIR=150;
const COLLAR=53,DOWN=f([-.619,-.404,.673]);
function lane(c,port,t){const a=c.lane*TAU/3+t*.045,R=port.skin?265:205,w=.045*R;c.pos=[port.pos[0]+Math.sin(a)*R,port.pos[1]+Math.sin(a*2)*26,port.pos[2]+Math.cos(a)*R];c.vel=[Math.cos(a)*w,Math.cos(a*2)*52*.045,-Math.sin(a)*w];c.yaw=Math.atan2(c.vel[0],c.vel[2]);}
// Over Earth: the great station, its lighters, the way down. The station is long: its shell follows the arc and the mast.
const HAVEN=f([...line(5,20,17,0).map(s=>f([s[0],s[1],s[2],s[0]?10:17])),...line(7,42,13,1),...Array.from({length:15},(_,i)=>{const a=-1.95+i*3.9/14;return f([0,Math.sin(a)*150,-Math.cos(a)*150,16]);})]);
const HAVEN_NAV=f([...HAVEN,...HAVEN_RADIATOR_NAV,...HAVEN_MAST_NAV,...HAVEN_TOWER_NAV,...HAVEN_ARC_NAV,...HAVEN_CORE_NAV]);
// The original Haven spheres remain route bounds, not invisible hulls.
const HAVEN_PHYSICAL=f([]);
const HAVEN_CONTACT_PASSES=16;
export const shellsOf=c=>c.skin==='haven'?HAVEN_NAV:SHELLS[c.kind];
const physicalShells=c=>c.skin==='haven'?HAVEN_PHYSICAL:shellsOf(c);
function solContacts(){const port={id:'port',kind:'port',skin:'haven',pos:[430,70,640],vel:[0,0,0],yaw:-.9,known:true,done:false},list=[{id:'home',kind:'home',pos:[0,0,0],vel:[0,0,0],yaw:0,known:true,done:false},{id:'corridor',kind:'corridor',pos:DOWN.map(v=>v*1050),vel:[0,0,0],yaw:Math.atan2(DOWN[0],DOWN[2]),known:true,done:false},port];for(let i=0;i<3;i++){const c={id:'barge'+i,kind:'barge',pos:[0,0,0],vel:[0,0,0],yaw:0,known:true,done:false,lane:i};lane(c,port,0);list.push(c);}return list;}
export function orbitContacts(worldId,{done=[],meeting=null,fleet=[],day=0,yard=null}={}){
 if(worldId===SOL)return solContacts();if(!WORLDS[worldId])throw Error('Unknown world');
 const r=rng('orbit:'+worldId),list=[],at=(d,spread=.4)=>{const a=r()*TAU,y=(r()-.5)*spread*d,q=Math.sqrt(Math.max(1,d*d-y*y));return [Math.sin(a)*q,y,Math.cos(a)*q];},put=(id,kind,pos,more={})=>list.push({id,kind,pos,vel:[0,0,0],yaw:r()*TAU,known:false,done:done.includes(id),...more});
 put('home','home',[0,0,0],{known:true,yaw:0});
 // Two buoys mark where the air is entered, on the side of the world below.
 put('corridor','corridor',DOWN.map(v=>v*1050),{known:true,yaw:Math.atan2(DOWN[0],DOWN[2])});
 // The large bodies keep their distance from one another.
 const apart=(d,k)=>{let p=at(d,k);for(let i=0;i<40&&list.some(c=>len(sub(c.pos,p))<420);i++)p=at(d,k);return p;};
 put('port','port',apart(760,.3),{known:true});put('wreck','wreck',apart(1080));put('relay','relay',apart(880));put('moon','moon',apart(1320,.5));
 for(let i=0;i<3;i++){const p=at(420+i*210);put('pod'+i,'pod',p,{vel:[(r()-.5)*1.6,(r()-.5)*.8,(r()-.5)*1.6]});}
 // Lighters circle the port, one behind the other; nobody works on them, nobody rams them for free.
 for(let i=0;i<3;i++)put('barge'+i,'barge',[0,0,0],{known:true,lane:i});for(const c of list)if(c.kind==='barge')lane(c,list.find(q=>q.kind==='port'),0);
 // The dry dock, with the hull as far along as the days have brought it.
 if(yard){const id=`yard:${yard.id}:${Math.floor(day)}`;list.push({id,kind:'yard',ship:yard.id,built:yard.built,pos:[-430,90,-560],vel:[0,0,0],yaw:.5,known:true,done:done.includes(id)});}
 fleet.forEach((id,i)=>list.push({id:'fleet:'+id,kind:'fleet',ship:id,beat:i,post:[(i%2?-1:1)*(150+i*30),20-i*14,-60-i*85],pos:[(i%2?-1:1)*(150+i*30),20-i*14,-60-i*85],vel:[0,0,0],yaw:.2*i,known:true,done:false}));
 const q=rng('orbit-call:'+worldId+(meeting?.seed??0)+Math.floor(day)),far=()=>{const a=q()*TAU;return [Math.sin(a)*820,(q()-.5)*260,Math.cos(a)*820];};
 if(meeting&&!meeting.accepted){
  if(meeting.id==='raiders')for(let i=0;i<2;i++){const p=far();list.push({id:'raider'+i,kind:'raider',pos:p,vel:[0,0,0],yaw:Math.atan2(-p[0],-p[2]),pitch:0,known:true,done:false,hp:60,cool:2+i,run:0,turn:i?1:-1});}
  if(meeting.id==='distress')list.push({id:'distress',kind:'distress',pos:far(),vel:[.6,0,.4],yaw:1,known:true,done:false});
  if(meeting.id==='derelict')list.push({id:'derelict',kind:'derelict',pos:far(),vel:[0,0,0],yaw:2,known:true,done:false});
 }
 return list;
}
export function orbitRocks(worldId){if(worldId===SOL)return [];const r=rng('rocks:'+worldId),n=['OR-14','OR-31'].includes(worldId)?90:34,c=r()*TAU;return Array.from({length:n},()=>{const a=c+(r()-.5)*1.9,d=560+r()*900,s=4+Math.pow(r(),3)*34;return {pos:[Math.sin(a)*d,(r()-.5)*220,Math.cos(a)*d],r:s,spin:r()*TAU};});}
export const facing=(yaw,pitch)=>{const c=Math.cos(pitch);return [Math.sin(yaw)*c,Math.sin(pitch),Math.cos(yaw)*c];};
export function createOrbit({worldId,done=[],meeting=null,fleet=[],day=0,perks={},ground=false,yard=null}={}){
 const contacts=orbitContacts(worldId,{done,meeting,fleet,day,yard}),rocks=orbitRocks(worldId).filter(q=>contacts.every(c=>len(sub(q.pos,c.pos))>q.r+130)),events=[],emit=(type,more={})=>events.push({type,...more}),home=contacts[0],tough=perks.vehicle??1;
 // The hangar opens under the keel, facing the bow.
 const p={pos:[...VESTA_BAY.departure],vel:[0,0,14],yaw:0,pitch:0,roll:0,fuel:100,hull:100,heat:0,hot:false,assist:true,tow:null,use:0,useNeed:0,target:null,cool:0,shake:0,lamp:true};
 const shots=[],got={built:[],repaired:[],towed:[],surveyed:[],rescued:false,raiders:0},hostile=()=>contacts.filter(c=>c.kind==='raider'&&!c.done);let time=0,status='flying',result=null,used=false,warned=0,dry=0;
 const finish=(how,more={})=>{status='over';result={worldId,how,hull:Math.round(p.hull),fuel:Math.round(p.fuel),...structuredClone(got),...more};emit('over',{how});};
 const hurt=(n,from)=>{if(status!=='flying')return;p.hull=Math.max(0,p.hull-n/tough);p.shake=1;emit('hit',{amount:n,from});if(p.hull<=0){if(p.pod)finish('lost');else eject();}};
 // The seat leaves the craft with the pilot in it: no gun, little thrust, and only so much air.
 const eject=()=>{p.pod=true;p.air=POD_AIR;p.hull=60;p.fuel=60;p.heat=0;p.hot=false;p.assist=true;p.use=0;p.target=null;if(p.tow){contacts.find(q=>q.id===p.tow).vel=[...p.vel];p.tow=null;}p.wreck=[...p.pos];const u=facing(p.yaw,p.pitch);p.vel=p.vel.map((v,n)=>v*.3-u[n]*16+(n===1?9:0));for(const b of shots)if(b.foe)b.life=0;emit('ejected',{pos:[...p.wreck]});};
 const actionOf=c=>{
  if(!c)return null;if(p.pod)return c.kind==='home'?'land':c.kind==='port'?'dock':null;if(c.kind==='home')return p.tow?'deliver':'land';if(c.done)return null;if(!c.known)return 'identify';
  return {port:'dock',wreck:'board',derelict:'board',relay:'mend',yard:'weld',pod:p.tow?null:'hook',moon:'survey',distress:'rescue',corridor:'descend'}[c.kind]??null;};
 const need=c=>{const a=actionOf(c);return a==='identify'?{near:SCAN_RANGE,slow:999,hold:1.2}:ACTIONS[c.kind];};
 const gap=c=>{const surface=vestaHullContact(c,p.pos)??ringPortContact(c,p.pos,time);if(surface)return surface.distance;let d=1e9;for(const s of physicalShells(c)){const o=place(c,s);d=Math.min(d,len(sub(o,p.pos))-s[3]);}for(const surface of[havenRadiatorContact(c,p.pos),havenMastContact(c,p.pos),havenTowerContact(c,p.pos),havenArcContact(c,p.pos),havenCoreContact(c,p.pos)])if(surface)d=Math.min(d,surface.distance);return d;};
 function place(c,s){const k=Math.cos(c.yaw),n=Math.sin(c.yaw);return [c.pos[0]+s[0]*k+s[2]*n,c.pos[1]+s[1],c.pos[2]-s[0]*n+s[2]*k];}
 // Why the hand cannot act yet: too far, or closing too fast.
 // The port takes a craft by one of its two collars, at the ends of the axle, nose on.
 const collar=c=>[-1,1].map(s=>place(c,[s*COLLAR,0,0])).sort((a,b)=>len(sub(a,p.pos))-len(sub(b,p.pos)))[0],aimAt=c=>c.kind==='port'?collar(c):c.kind==='home'?place(c,HOME_BAY):c.pos;
 function check(c){const a=actionOf(c);if(!a)return null;const n=need(c),moor=a==='dock'?sub(collar(c),p.pos):null,d=moor?Math.max(0,len(moor)-3):c.kind==='home'?Math.max(0,len(sub(aimAt(c),p.pos))-3):gap(c),v=len(sub(p.vel,c.vel)),skew=moor&&dot(facing(p.yaw,p.pitch),sub(c.pos,p.pos))/(len(sub(c.pos,p.pos))||1)<.9;return {act:a,range:d,speed:v,why:a==='descend'&&!ground?'noground':(a==='board'||a==='descend')&&hostile().length?'hostile':d>n.near?'far':v>n.slow?'fast':skew?'align':null,need:n};}
 function act(c,a){
  if(a==='identify'){c.known=true;emit('known',{id:c.id,kind:c.kind});return;}
  if(p.pod){finish('pod',{port:a==='dock'});return;}
  if(a==='weld'){c.done=true;got.built.push(c.id);emit('welded',{id:c.id});return;}
  if(a==='land'){if(hostile().length){emit('refused',{why:'hostile'});return;}finish('home');return;}
  if(a==='deliver'){const t=contacts.find(k=>k.id===p.tow);t.done=true;t.stowed=true;got.towed.push(t.id);p.tow=null;emit('delivered',{id:t.id});return;}
  if(a==='dock'){if(hostile().length){emit('refused',{why:'hostile'});return;}p.vel=[0,0,0];emit('docked');return;}
  if(a==='hook'){p.tow=c.id;emit('hooked',{id:c.id});return;}
  if(a==='mend'){c.done=true;got.repaired.push(c.id);emit('mended',{id:c.id});return;}
  if(a==='survey'){c.done=true;got.surveyed.push(c.id);emit('surveyed',{id:c.id});return;}
  if(a==='rescue'){c.done=true;c.stowed=true;got.rescued=true;emit('rescued');return;}
  if(a==='descend'){finish('descend');return;}
  if(a==='board')finish('board',{board:c.id});
 }
 function raider(c,dt){
  const to=sub(p.pos,c.pos),d=len(to)||1;c.run=Math.max(0,c.run-dt);if(p.pod)c.run=1;if(d<95&&!c.run)c.run=3.4;
  // Head for where the craft will be; after a pass, break away and come round.
  const lead=d/520,aim=c.run?[c.pos[0]-to[0]+to[2]*c.turn,c.pos[1]-to[1]+60*c.turn,c.pos[2]-to[2]-to[0]*c.turn]:[p.pos[0]+(p.vel[0]-c.vel[0])*lead,p.pos[1]+(p.vel[1]-c.vel[1])*lead,p.pos[2]+(p.vel[2]-c.vel[2])*lead],w=sub(aim,c.pos),L=len(w)||1;
  const wy=Math.atan2(w[0],w[2]),dy=Math.atan2(Math.sin(wy-c.yaw),Math.cos(wy-c.yaw)),wp=Math.asin(clamp(w[1]/L,-1,1)),k=dt*.95;c.yaw+=clamp(dy,-k,k);c.pitch+=clamp(wp-c.pitch,-k,k);c.bank=clamp(-dy,-1,1);
  const dir=facing(c.yaw,c.pitch),sp=c.run?74:d>420?66:48;for(let i=0;i<3;i++){c.vel[i]+=(dir[i]*sp-c.vel[i])*Math.min(1,dt*1.1);c.pos[i]+=c.vel[i]*dt;}
  c.cool-=dt;if(!c.run&&d<520&&dot(dir,to)/d>.985&&c.cool<=0){c.salvo=(c.salvo??0)+1;c.cool=c.salvo%5?.16:2.6;const j=(i)=>Math.sin(time*37+i*11+c.turn)*.016;shots.push({pos:[...c.pos],vel:dir.map((v,i)=>(v+j(i))*520+c.vel[i]),life:1.4,foe:true});emit('foeShot',{pos:[...c.pos]});}
 }
 return {
  worldId,contacts,rocks,shots,player:p,get status(){return status;},get time(){return time;},get got(){return got;},result:()=>result,drain:()=>events.splice(0),check,gap,place,aimAt,setGround(v){ground=Boolean(v);},
  recall(){if(status==='flying')finish('towed');},
  step(dt,i={}){
   if(status!=='flying')return;if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error('Invalid orbit step');time+=dt;if(p.pod){p.air=Math.max(0,p.air-dt);if(p.air<=0){finish('lost');return;}}p.shake=Math.max(0,p.shake-dt*2.5);
   const ty=i.yaw??p.yaw,tp=clamp(i.pitch??p.pitch,-1.4,1.4),dy=Math.atan2(Math.sin(ty-p.yaw),Math.cos(ty-p.yaw)),k=1-Math.exp(-dt*(p.tow?3:5.5));p.yaw+=dy*k;p.pitch+=(tp-p.pitch)*k;p.roll+=(clamp(dy*.9+(i.side??0)*.18,-.55,.55)-p.roll)*Math.min(1,dt*4);
   if(i.torch)p.assist=!p.assist;
   // Thrust. With assist the thrusters hold the speed the hands ask for; without it nothing ever stops the craft but another burn.
   const fw=facing(p.yaw,p.pitch),rt=[Math.cos(p.yaw),0,-Math.sin(p.yaw)],up=[-Math.sin(p.yaw)*Math.sin(p.pitch),Math.cos(p.pitch),-Math.cos(p.yaw)*Math.sin(p.pitch)],lift=(i.jump?1:0)-(i.crouch?1:0),cmd=[0,1,2].map(n=>fw[n]*(i.forward??0)+rt[n]*(i.side??0)*.6+up[n]*lift*.6),boost=i.sprint&&(i.forward??0)>0,top=(boost?BOOST:CRUISE)*(p.tow||p.pod?.55:1),power=(boost?46:30)*(p.tow||p.pod?.5:1);
   let a=[0,0,0];if(p.fuel>0){if(p.assist){a=[0,1,2].map(n=>(cmd[n]*top-p.vel[n])*1.6);const m=len(a);if(m>power)a=a.map(v=>v*power/m);}else a=cmd.map(v=>v*power);}
   const burn=len(a);p.burn=burn/46;p.fuel=Math.max(0,p.fuel-burn*dt*.0125);for(let n=0;n<3;n++)p.vel[n]+=a[n]*dt;
   // The guard orbit ends here: the autopilot brings the nose back, gently and for free.
   const R=len(p.pos);if(R>RANGE){const q=Math.min(30,(R-RANGE)*.12);for(let n=0;n<3;n++)p.vel[n]-=p.pos[n]/R*q*dt;if(time-warned>9){warned=time;emit('edge');}}
   const flightFrom=[...p.pos];for(let n=0;n<3;n++)p.pos[n]+=p.vel[n]*dt;
   if(p.fuel<=0){dry+=dt;if(dry>6){dry=-1e9;emit('dry');}}
   for(const c of contacts){if(c.kind==='raider'){if(!c.done)raider(c,dt);}else if(c.kind==='barge')lane(c,contacts.find(q=>q.id==='port'),time);else if(c.kind==='fleet'){const w=.05,a=time*w+c.beat;c.pos=[c.post[0],c.post[1],c.post[2]+Math.sin(a)*34-Math.sin(c.beat)*34];c.vel=[0,0,Math.cos(a)*34*w];}else if(c.id!==p.tow&&!c.stowed)for(let n=0;n<3;n++)c.pos[n]+=c.vel[n]*dt;if(c.kind==='pod'&&len(c.pos)>1250)c.vel=c.vel.map(v=>-v);}
   if(p.tow){const c=contacts.find(q=>q.id===p.tow),v=sub(c.pos,p.pos),d=len(v)||1;if(d>17)for(let n=0;n<3;n++)c.pos[n]=p.pos[n]+v[n]/d*(17+(d-17)*Math.exp(-dt*5));c.vel=[...p.vel];}
   // Home/port thin surfaces are swept over the whole admitted step. Thrust,
   // fuel and simulation time were integrated once above, unchanged.
   const flightSurfaces=contacts.filter(c=>!c.stowed&&c.id!==p.tow).flatMap(c=>[...vestaSweepSurfaces(c),...ringPortSweepSurfaces(c),...havenRadiatorSweepSurfaces(c),...havenMastSweepSurfaces(c),...havenTowerSweepSurfaces(c),...havenArcSweepSurfaces(c),...havenCoreSweepSurfaces(c)].map(q=>({...q,velocity:c.vel})));
   const swept=sweepOrbitalBody(flightFrom,p.vel,dt,time-dt,flightSurfaces,hit=>{p.pos=[...hit.position];p.vel=[...hit.velocity];if(hit.relativeNormalSpeed<-6){emit('bump');hurt(Math.min(60,(-hit.relativeNormalSpeed-6)*.9),'bump');}return{velocity:p.vel,stop:status!=='flying'};});p.pos=swept.position;p.vel=swept.velocity;
   // Contact with a hull or a rock: pushed out, and paid for by the speed of the blow.
   const bump=(o,r,vel)=>{const v=sub(p.pos,o),d=len(v)||1,q=r+3.2-d;if(q<=0)return;const nrm=v.map(x=>x/d),rel=dot(sub(p.vel,vel),nrm);for(let n=0;n<3;n++){p.pos[n]+=nrm[n]*q;if(rel<0)p.vel[n]-=nrm[n]*rel*1.35;}if(rel<-6){emit('bump');hurt(Math.min(60,(-rel-6)*.9),'bump');}};
   for(const c of contacts)if(!c.stowed&&c.id!==p.tow&&!(c.kind==='raider'&&c.done)){
    const surface=vestaHullContact(c,p.pos)??ringPortContact(c,p.pos,time);
    if(surface){const depth=3.2-surface.distance;if(depth>0){const normal=surface.normal,rel=dot(sub(p.vel,c.vel),normal);for(let n=0;n<3;n++){p.pos[n]+=normal[n]*depth;if(rel<0)p.vel[n]-=normal[n]*rel*1.35;}if(rel<-6){emit('bump');hurt(Math.min(60,(-rel-6)*.9),'bump');}}}
    else for(const s of physicalShells(c))bump(place(c,s),s[3],c.vel);
    // Exact radiator/mast/tower/arc/core contacts remain separate from conservative route bounds.
    // Compound panel/strip edges may need more than one bounded projection.
    for(let n=0;n<HAVEN_CONTACT_PASSES;n++){const hit=[havenRadiatorContact(c,p.pos),havenMastContact(c,p.pos),havenTowerContact(c,p.pos),havenArcNearContact(c,p.pos),havenCoreNearContact(c,p.pos)].filter(Boolean).sort((a,b)=>a.distance-b.distance)[0];if(!hit||hit.distance>=3.2)break;const depth=3.2-hit.distance,normal=hit.normal,rel=dot(sub(p.vel,c.vel),normal);for(let k=0;k<3;k++){p.pos[k]+=normal[k]*depth;if(rel<0)p.vel[k]-=normal[k]*rel*1.35;}if(rel<-6){emit('bump');hurt(Math.min(60,(-rel-6)*.9),'bump');}}
   }for(const q of rocks)bump(q.pos,q.r*.92,[0,0,0]);
   if(status!=='flying')return;
   // The nose gun: heat is the only magazine.
   p.cool-=dt;p.heat=Math.max(0,p.heat-dt*(p.hot?.42:.3));if(p.hot&&p.heat<.25)p.hot=false;
   if(i.fire&&!p.pod&&!p.hot&&p.cool<=0){p.cool=.09;p.heat+=.055;if(p.heat>=1){p.hot=true;emit('hot');}const side=(p.barrel=-(p.barrel??1));shots.push({pos:[0,1,2].map(n=>p.pos[n]+fw[n]*4+rt[n]*side*1.3-up[n]*1.1),vel:[0,1,2].map(n=>fw[n]*760+p.vel[n]),life:1.5});emit('shot');}
   for(let s=shots.length-1;s>=0;s--){const b=shots[s],a0=[...b.pos];b.life-=dt;for(let n=0;n<3;n++)b.pos[n]+=b.vel[n]*dt;const seg=sub(b.pos,a0),L2=dot(seg,seg)||1,near=(o,r)=>{const t=clamp(dot(sub(o,a0),seg)/L2,0,1);return len([0,1,2].map(n=>a0[n]+seg[n]*t-o[n]))<r;};let gone=b.life<=0;
    if(!gone&&b.foe&&near(p.pos,3.2)){gone=true;hurt(3,'gun');if(status!=='flying')return;}
    if(!gone&&!b.foe)for(const c of contacts)if(c.kind==='raider'&&!c.done&&near(c.pos,6.5)){gone=true;c.hp-=6;emit('strike',{pos:[...c.pos]});if(c.hp<=0){c.done=true;got.raiders++;emit('kill',{pos:[...c.pos]});if(!hostile().length)emit('clear');}break;}
    if(!gone)for(const q of rocks)if(near(q.pos,q.r)){gone=true;emit('spark',{pos:[...b.pos]});break;}
    if(gone)shots.splice(s,1);}
   // The eyes choose the contact; the hand holds until the work is done.
   let best=null,bs=.3;for(const c of contacts){if(c.kind==='barge'||p.pod&&!actionOf(c)||c.stowed||c.id===p.tow||(c.done&&c.kind!=='home'))continue;const v=sub(aimAt(c),p.pos),d=len(v)||1,an=Math.max(0,Math.acos(clamp(dot(v,fw)/d,-1,1))-Math.atan2(shellsOf(c)[0][3]*1.6,d));if(an<bs-(c===p.target?.0:.02)){bs=an;best=c;}}
   if(!best&&gap(home)<ACTIONS.home.near)best=home;if(best!==p.target){p.target=best;p.use=0;}
   const q=best?check(best):null;p.useNeed=q?.need.hold??0;if(!i.use)used=false;if(q&&!q.why&&i.use&&!used){p.use+=dt;if(p.use>=p.useNeed){p.use=0;used=true;act(best,q.act);}}else p.use=Math.max(0,p.use-dt*2);
  }
 };
}
export const contactCall=(c,meeting)=>c.kind==='distress'||c.kind==='derelict'?encounterById(c.kind):null;
// A pilot for tests and checks: flies to a contact, matches speed and works on it.
export function orbitPilot(o,goal){let n=0;
 return dt=>{n++;const p=o.player,c=o.contacts.find(q=>q.id===goal);if(!c)return;const foe=c.kind==='raider',lead=foe?len(sub(c.pos,p.pos))/760:0,at=o.aimAt(c),out=c.kind==='port'?sub(at,c.pos).map(v=>v/COLLAR):c.kind==='home'?[Math.sin(c.yaw),0,Math.cos(c.yaw)]:null,wide=out&&len(sub(at,p.pos))>9&&dot(sub(p.pos,at),out)<len(sub(p.pos,at))*.93,to=[0,1,2].map(n=>at[n]+(out?out[n]*(wide?70:7):0)+(foe?(c.vel[n]-p.vel[n])*lead:0)-p.pos[n]);
  // Something large on the way: aim beside it.
  let block=null,D=len(to)||1;const u=to.map(v=>v/D);for(const k of [...o.contacts.filter(k=>(k!==c||c.kind==='home'&&wide)&&!k.stowed&&k.id!==p.tow&&k.kind!=='raider').flatMap(k=>shellsOf(k).map(s=>({pos:o.place(k,s),r:s[3]}))),...o.rocks]){const v=sub(k.pos,p.pos),t=dot(v,u);if(t<0||t>Math.min(D-20,260))continue;const w=[0,1,2].map(n=>u[n]*t-v[n]),m=len(w);if(m<k.r+14&&(!block||t<block.t))block={t,k,w,m};}
  if(block){const n=block.m>.5?block.w.map(v=>v/block.m):[0,1,0],q=block.k.r+30;for(let i=0;i<3;i++)to[i]=block.k.pos[i]+n[i]*q-p.pos[i];}
  const d=len(to)||1,q=o.check(c),yaw=Math.atan2(to[0],to[2]),pitch=Math.asin(clamp(to[1]/d,-1,1)),moor=out&&!wide&&len(sub(at,p.pos))<13,near=wide?d-8:block?120:foe?d-160:q?q.range-(q.need.near*.55):0,v=dot(p.vel,to)/d,want=near>0?Math.min(68,near*.35):0,on=dot(facing(p.yaw,p.pitch),to)/d;
  if(moor){const w=sub(c.pos,p.pos),L=len(w)||1;o.step(dt,{yaw:Math.atan2(w[0],w[2]),pitch:Math.asin(clamp(w[1]/L,-1,1)),forward:0,use:n%70>0&&!q?.why});return;}
  o.step(dt,{yaw,pitch,forward:on>.9?clamp(want/CRUISE,0,1):0,use:n%70>0&&!foe&&q&&!q.why&&v<4,fire:foe&&on>.998&&d<700});};
}
// One full crossing between two worlds, seen from outside: the burn, the jump, the dark, the arrival.
export const VOYAGE=f([f({id:'burn',time:4.2}),f({id:'jump',time:1.6}),f({id:'dark',time:2.6}),f({id:'arrive',time:4.4})]);
export function createVoyage({days=1}={}){
 if(!Number.isFinite(days)||days<=0)throw Error('Invalid voyage');let time=0,skip=false;const total=VOYAGE.reduce((a,q)=>a+q.time,0);
 return {total,step(dt){if(!Number.isFinite(dt)||dt<=0)throw Error('Invalid voyage step');time=Math.min(total,time+dt);},skip(){skip=true;},get done(){return skip||time>=total;},
  get at(){let t=time;for(const q of VOYAGE){if(t<q.time||q===VOYAGE.at(-1))return {id:q.id,k:Math.min(1,t/q.time),passed:q.id==='burn'?0:q.id==='jump'?0:q.id==='dark'?days*t/q.time:days};t-=q.time;}}};
}
