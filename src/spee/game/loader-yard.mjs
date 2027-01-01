// A work lane at Haven. The same props can be inspected on foot. Their
// positions, collision bounds and mass are authoritative in this simulation.
import {SIDES,ARM,createLoaderArms,reachFor,sense} from './loader-arms.mjs';
import {cargoLocalPose} from './dropship-cargo.mjs';
import {at,planar,clamp,obstruction,overlaps} from './patrol-chart.mjs';
import {rayDistance} from './site.mjs';

export const LUG=1.41;
export const WORK_STEPS=Object.freeze(['twins','heavy','gate','arena','complete']);
const box=(id,x,y,z,w,h,d)=>({id,min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]});
const hull=(q,p=q)=>{
 const c=Math.abs(Math.cos(p.yaw)),s=Math.abs(Math.sin(p.yaw));
 return box(q.id,p.x,p.y,p.z,q.w*c+q.d*s,q.height,q.d*c+q.w*s);
};
const valid=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const check=q=>{if(!q)throw Error('Invalid loading yard');};
const length=(x,z)=>Math.hypot(x,z);
const approach=(x,to,by)=>x+clamp(to-x,-by,by);
const stamp=(k,x,z,mass,w,d)=>({id:k,x,y:0,z,yaw:0,mass,w,d,height:LUG+.105,pair:w>1.3,
 hp:100,vx:0,vy:0,vz:0,held:null,stun:0,done:false,shock:0,timer:1.55});
function make(training){
 // Ordinary patrols keep the central road. Selecting the workbench places
 // the practice lane straight ahead of the same disembarkation apron.
 const x=training?0:12,z=training?0:-14;
 const items=[
  stamp('A',x+.66,z+1.72,260,.96,.78),stamp('B',x-.66,z+1.72,390,.96,.78),
  stamp('C',x,z+8.45,1720,2.13,.91),stamp('D',x+5.25,z+8.45,2410,2.13,.91),
  ...[0,1,2].map((i)=>({...stamp('T'+(i+1),x+[0,-3,3][i],z+[20,24,24][i],510,1.02,1.04),
    hp:125,drone:true,height:1.77,timer:2.2+i*.35}))
 ];
 return {version:1,training,x,z,items,gate:0,unlocked:false,seconds:0,completed:null,damage:0,
  pressure:0,gas:100,heat:0,hot:false,log:[],swings:0,hits:0,pushes:0,streak:0};
}
function revive(saved){
 const s=make(saved.training);check(saved.version===1&&typeof saved.training==='boolean'&&typeof saved.unlocked==='boolean'&&
  typeof saved.hot==='boolean'&&saved.x===s.x&&saved.z===s.z&&Array.isArray(saved.items)&&s.items.length===saved.items.length);
 for(const [i,t] of s.items.entries()){
  const a=saved.items[i];
  for(const key of ['id','w','d','height','mass','drone','pair'])check(t[key]===a?.[key]);
  for(const key of ['x','z'])check(valid(a[key],-450,450));
  for(const key of ['vx','vy','vz'])check(valid(a[key],-32,32));
  check(valid(a.y,-5,90)&&Number.isFinite(a.yaw)&&valid(a.hp,0,t.drone?125:100)&&valid(a.shock,0,1)&&valid(a.stun,0,8)&&valid(a.timer,-.1,10));
  check((a.held===null||SIDES.includes(a.held))&&typeof a.done==='boolean'&&!(a.held&&a.done));
 }
 for(const k of ['gate','pressure'])check(valid(saved[k],0,1));
 for(const k of ['gas','heat'])check(valid(saved[k],0,100));
 for(const k of ['swings','hits','pushes','streak','seconds','damage'])check(valid(saved[k],0,1e9));
 check(saved.completed===null||valid(saved.completed,0,saved.seconds));
 check(Array.isArray(saved.log)&&saved.log.length<=8&&saved.log.every(e=>typeof e.key==='string'&&valid(e.t,0,saved.seconds)));
 return structuredClone(saved);
}
const gap=(.21-ARM.clearance)/(ARM.gap-ARM.clearance);
export function createLoaderYard({q,v,chart,field,fit,training=false,hit=()=>{},emit=()=>{},crew=[]},saved=null){
 const s=saved?revive(saved.yard):make(training),{x,z,items}=s;
 const by=id=>items.find(q=>q.id===id);
 const station={x,z},gate={x,y:1.69,z:z+15.3,yaw:0};
 const pads=[['A',.66,5.25],['B',-.66,5.25],['C',0,12.1],['D',5.25,12.1]].map(([id,a,b])=>({id,x:x+a,y:0,z:z+b}));
 const frame=[
  ...[-1,1].map(side=>box('pillar'+side,x+side*2.3,0,gate.z,.5,4.8,1)),
  box('beam',x,4.22,gate.z,4.4,.58,1)
 ];
 const gateBox=box('shutter',x,0,gate.z,4.1,4.22,.39),solids=[...frame,gateBox];
 const bounds=items.map(t=>hull(t));
 const geo=field?.site??{boxes:[...chart.boxes],doors:[]};
 geo.boxes.push(...solids,...bounds);
 let jet=null,automatic=false,active=false;
 const visible=t=>!t.done&&(!t.drone||t.hp>0);
 const delivered=()=>items.filter(t=>!t.drone&&t.done).map(t=>t.id);
 const workStep=()=>!by('A').done||!by('B').done?'twins':!by('C').done?'heavy':s.gate<1?'gate':items.some(t=>t.drone&&visible(t))?'arena':'complete';
 function refresh(){
  gateBox.min[1]=s.gate*4.23;gateBox.max[1]=gateBox.min[1]+4.22;
  for(const [i,q] of items.entries()){
   const b=bounds[i];
   if(visible(q))Object.assign(b,hull(q));
   else{b.min[1]=-30;b.max[1]=-29;}
  }
 }
 function dispatch(key,data={}){
  if(key==='punch'){s.swings++;s.streak=Math.max(s.streak,data.combo);}
  if(key==='impact')s.hits++;
  if(key==='released'&&data.impulse>0)s.pushes++;
  const last=s.log.at(-1);
  if(last?.key===key&&last.side===data.side&&last.id===data.id&&s.seconds-last.t<.14)return;
  s.log.push({t:s.seconds,key,...data});if(s.log.length>8)s.log.shift();
  emit('loader',{action:key,...data});
 }
 function free(q,p){
  const b=hull(q,p);
  if(Math.abs(p.x)>chart.R-1||Math.abs(p.z)>chart.R-1||p.y<chart.ground(p.x,p.z)-.02)return false;
  if(chart.boxes.some(a=>overlaps(b,a))||solids.some(a=>overlaps(b,a)))return false;
  if(bounds.some(a=>a.id!==q.id&&overlaps(b,a)))return false;
  if(crew.some(m=>!m.aboard&&overlaps(b,box('team',m.x,m.y,m.z,.56,1.75,.56))))return false;
  if(!active&&field&&overlaps(b,box('foot',field.player.x,field.player.y,field.player.z,.64,1.8,.64)))return false;
  return true;
 }
 function lug(t,side){
  return at(t,t.pair?sense(side)*ARM.x:0,LUG,0);
 }
 function poseOf(t,side,pose,vessel=v){
  // Preserve the angle of approach. Both lugs stay on their individual
  // wrists, even on a pick slightly off-centre or oblique to the aisle.
  const turn=arms.s[side].job?.turn??0,offset=t.pair?sense(side)*ARM.x:0;
  return at(vessel,pose.x-offset*Math.cos(turn),pose.y-LUG,pose.z+offset*Math.sin(turn),turn);
 }
 function offer(side){
  if(Math.abs(v.speed)>.28)return null;
  let best=null,score=Infinity;
  for(const t of items){
   if(!visible(t)||t.held||planar(v,t)>2.7||t.drone&&(!s.unlocked||!t.stun&&t.timer<.52)||Math.abs(t.vy)>.3)continue;
   const p=cargoLocalPose(lug(t,side),v);
   if(t.pair&&Math.abs(Math.sin(p.yaw))>.125)continue;
   const reach=reachFor(side,p);if(!reach||p.z<1.225)continue;
   const err=Math.abs(reach.slide)+Math.abs(reach.extension);
   if(err>=score)continue;
   const id=t.id,pair=t.pair,mass=t.mass;
   best={id,pair,mass,gap,turn:p.yaw,...reach};score=err;
  }
  return best;
 }
 function held(id,side){
  const t=by(id);
  if(!t||!visible(t)||t.held||offer(side)?.id!==id)return false;
  if(!free(t,poseOf(t,side,arms.pose(side))))return false;
  t.held=side;t.vx=t.vy=t.vz=0;return true;
 }
 function drop(id,impulse,side){
  const q=by(id);if(!q?.held)return;
  q.held=null;const m=impulse+v.speed,turn=v.turn??0;
  q.vx=Math.sin(v.yaw)*m+Math.cos(v.yaw)*turn;
  q.vz=Math.cos(v.yaw)*m-Math.sin(v.yaw)*turn;
  q.vy=impulse>0?1.38:clamp(arms.s[side].velocity*.58,-.6,.6);
  if(q.drone){
   q.stun=arms.stats.stun+(impulse?1.6:.6);
   if(impulse>0)damage(q,42*arms.stats.impact);
  }
 }
 function obstruct(side,p,old,h){
  const wall=wallAt(v,p);
  if(wall&&(!wallAt(v,old)||p.tip>old.tip+.0002)){
   if(wall.id==='shutter'&&h.attack&&['push','press'].includes(h.attack.kind)&&!s.unlocked&&workStep()==='gate'){
    const g=cargoLocalPose(gate,v);
    if(Math.abs(g.x)<.61&&Math.cos(g.yaw)>.86&&g.z>1.32&&g.z<=p.tip+.3){
     s.unlocked=true;dispatch('shutter');h.contact=.27;
    }
   }
   return wall.id;
  }
  const t=h.locked?by(h.job.id):null;
  if(t&&!free(t,poseOf(t,side,p)))return 'load';
  return null;
 }
 function wallAt(vessel,p){
  const r=.155,h=.27+p.gap;
  for(const z of [p.wrist,p.z,p.tip-.08]){
   const a=at(vessel,p.x,p.y-h*.5,z);
   const b=obstruction(solids,a,r,h)||obstruction(chart.boxes,a,r,h);
   if(b)return b;
  }
  return null;
 }
 function damage(t,n){
  if(!t.drone||t.hp<=0)return;
  t.shock=.27;t.hp=Math.max(0,t.hp-n);
  if(!t.hp){
   if(t.held)arms.release(t.held,0,'target');
   t.done=true;dispatch('down',{id:t.id});
  }
 }
 function strike(side,a,h,power){
  const contacts=[],p=arms.pose(side);
  const pos=at(v,p.x,p.y,p.z);
  for(const t of items){
   if(!visible(t)||t.held||a.hits.includes(t.id)||!t.drone&&a.kind!=='push')continue;
   const rel=cargoLocalPose(t,v);
   if(rel.z<.3||rel.z>p.tip+t.d*.5+.15||Math.abs(rel.x-p.x)>t.w*.5+.24||p.y<rel.y||p.y>rel.y+t.height+.58)continue;
   const wall={boxes:[...solids,...chart.boxes],doors:[]};
   if(wallAt(v,p)||rayDistance(wall,[v.x,v.y+1.5,v.z],[Math.sin(v.yaw),0,Math.cos(v.yaw)],rel.z)<rel.z-.02)continue;
   const impulse=(a.kind==='push'?5.8:1.85)*arms.stats.torque*a.strength*(.74+.26*power)*Math.min(1,780/t.mass);
   t.vx+=Math.sin(v.yaw)*impulse+(t.x-pos.x)*.42;t.vz+=Math.cos(v.yaw)*impulse;
   if(t.drone){t.stun=arms.stats.stun;damage(t,39*a.strength);}
   contacts.push(t.id);
  }
  return contacts;
 }
 function rebound(side,a){
  if(s.unlocked&&s.gate<1&&['push','press'].includes(a.kind))return;
  const amount=4*arms.stats.resist;
  s.damage+=amount;hit(v,q,side==='l'?'port':'starboard',amount);
 }
 const world={offer,attach:held,drop,obstruct,hit:strike,rebound,reachable:(id,k)=>{const job=offer(k);return job?.id===id?job:false;}};
 const arms=createLoaderArms({base:q.base,fit,emit:dispatch,world},saved?.arms);
 if(saved){
  check(saved.version===1&&saved.base===q.base&&saved.arms);
  for(const k of SIDES){
   const h=arms.s[k];
   if(!h.job)continue;
   const t=by(h.job.id);check(t&&visible(t)&&t.mass===h.job.mass&&t.pair===h.job.pair&&!!t.held===h.locked);
  }
  for(const t of items)if(t.held)check(arms.s[t.held].locked&&arms.s[t.held].job.id===t.id);
 }
 if(!saved)s.gas=v.cartridge;
 check(s.gas===v.cartridge);
 refresh();

 function occupied(t){
  if(obstruction(solids,t,.89,3.22))return true;
  return items.some((q,i)=>!q.held&&visible(q)&&obstruction([bounds[i]],t,.83,3.05));
 }
 function safeAt(candidate){
  for(const k of SIDES){
   const h=arms.s[k],p=arms.pose(k);
   if(wallAt(candidate,p))return false;
   if(h.locked){
    const t=by(h.job.id),a=poseOf(t,k,p,candidate);
    if(!free(t,a))return false;
   }
  }
  return true;
 }
 function motion(i,control){
  if(!control||v.lost)return i;
  const load=arms.mass()/(2*arms.stats.capacity);
  const approach=SIDES.some(k=>arms.s[k].job&&!arms.s[k].locked);
  const locked=approach||arms.s.l.wind>.18&&arms.s.r.wind>.18;
  return {...i,forward:locked?0:(i.forward||0)*arms.stats.pace/(1+load*.79),
   side:locked?0:clamp((i.side||0)+(i.helm||0),-1,1)/(1+load*.65),boost:false,brake:locked||i.brake};
 }
 function defend(t,dt){
  if(!t.drone||s.gate<1||t.stun>0||v.lost||!active||planar(v,station)>38)return;
  const d=planar(v,t)||.01,yaw=Math.atan2(v.x-t.x,v.z-t.z);
  t.yaw=yaw;
  if(d>2.08){
   t.vx=approach(t.vx,Math.sin(yaw)*1.32,dt*3);
   t.vz=approach(t.vz,Math.cos(yaw)*1.32,dt*3);
  }else{
   t.timer-=dt;
   if(t.timer<=0){
    const k=cargoLocalPose(t,v);
    const zone=Math.abs(k.x)<.49?'sensors':k.x>0?'port':'starboard';
    const amount=(zone==='sensors'?arms.stats.cover:arms.stats.resist)*10;
    t.timer=3.1;t.vx=-Math.sin(yaw)*2.1;t.vz=-Math.cos(yaw)*2.1;
    s.damage+=amount;hit(v,q,zone,amount);
    dispatch('rammed',{id:t.id,zone});
   }
  }
 }
 function drift(t,dt){
  if(t.held){
   const to=poseOf(t,t.held,arms.pose(t.held));Object.assign(t,to);
   return;
  }
  const grounded=t.y<=chart.ground(t.x,t.z)+.004;
  const drag=grounded?(t.drone?1.6:4):.25;
  t.vy-=9.81*dt;
  for(const k of ['x','z']){
   const key='v'+k,step=t[key]*dt;
   if(Math.abs(step)<.00001){t[key]=0;continue;}
   const next={...t,[k]:t[k]+step};
   next.y=Math.max(next.y,chart.ground(next.x,next.z));
   const b=hull(t,next);
   if(free(t,next)&&!obstruction([b],v,.84,3.12)){
    t[k]=next[k];t[key]=approach(t[key],0,drag*dt);
   }else{
    if(t.drone&&t.stun&&Math.abs(t[key])>2.4)damage(t,25);
    t[key]*=-.23;
   }
  }
  const floor=chart.ground(t.x,t.z);t.y+=t.vy*dt;
  if(t.y<=floor){
   if(t.vy< -2.95){
    if(t.drone)damage(t,36);
    else{t.hp=Math.max(1,t.hp+Math.round(t.vy*3));t.shock=.5;}
    dispatch('drop',{id:t.id});
   }
   t.vy=0;t.y=floor;
  }
  if(t.drone||t.y>floor+.025||length(t.vx,t.vz)>.26)return;
  const pad=pads.find(q=>q.id===t.id);
  if(planar(t,pad)>(t.pair?.82:.61))return;
  t.done=true;t.shock=.94;dispatch('delivered',{id:t.id});
 }
 function pulse(dt,on){
  if(s.hot&&s.heat<32)s.hot=false;
  const use=on&&arms.stats.flame&&s.gas>0&&!s.hot&&v.systems.starboard>7&&!arms.busy&&v.fuel>0;
  s.pressure=approach(s.pressure,use?1:0,dt*5);
  s.heat=clamp(s.heat+dt*(use?29:-17),0,100);
  jet=null;
  if(!use)return;
  if(s.heat>=100){s.hot=true;dispatch('overheat');}
  const dtFuel=Math.min(dt,s.gas/5.5);s.gas=Math.max(0,s.gas-dtFuel*5.5);
  const mount=at(v,-.89,1.97,.91),pitch=-.11-v.pitch,c=Math.cos(pitch);
  const direction=[Math.sin(v.yaw)*c,Math.sin(pitch),Math.cos(v.yaw)*c],from=[mount.x,mount.y,mount.z];
  const range=2.1+s.pressure*6;
  const wall={boxes:[...solids,...chart.boxes,...bounds.filter((b,i)=>!items[i].drone)],doors:[]};
  const reach=rayDistance(wall,from,direction,range);
  jet={from,direction,range,halfAngle:.15,end:from.map((x,i)=>x+reach*direction[i]),wall:reach+.001<range};
  for(const t of items){
   if(!t.drone||!visible(t)||!s.unlocked)continue;
   const p=cargoLocalPose(t,mount);
   if(p.z<0||p.z>reach||Math.abs(p.x)>.52+p.z*.15)continue;
   damage(t,43*s.pressure*dtFuel);t.stun=.16;
  }
 }
 function step(dt,i,piloting,previous=null,auto=false){
  active=!!piloting;automatic=auto;
  if(previous&&!safeAt(v)&&safeAt(previous)){
   Object.assign(v,previous);v.speed=0;v.vx=v.vz=0;v.turn=0;
   dispatch('braced');
  }
  if(active)s.seconds+=dt;
  if(s.unlocked)s.gate=Math.min(1,s.gate+dt*.54);
  const power={l:v.systems.port,r:v.systems.starboard,lost:v.lost||v.fuel<=0};
  if((!active||automatic)&&arms.busy)arms.interrupt('disembark');
  const input=active&&!automatic?i:{};
  arms.step(dt,input,power);
  pulse(dt,!!input.tool&&!power.lost);v.cartridge=s.gas;
  for(const t of items){
   t.shock=Math.max(0,t.shock-dt);
   if(!visible(t))continue;
   t.stun=Math.max(0,t.stun-dt);
   if(!t.held)defend(t,dt);
   drift(t,dt);
  }
  refresh();
  if(s.completed===null&&workStep()==='complete'){
   s.completed=s.seconds;dispatch('complete');
  }
 }
 function sensor(){
  const online=v.systems.sensors>7&&v.fuel>0&&!v.lost;
  const readings=SIDES.map(side=>{
   const h=arms.s[side],p=arms.pose(side),target=offer(side);
   let closest=null;
   if(online&&arms.stats.proximity&&!h.job){
    const cur=at(v,p.x,p.y,p.z);
    const best=items.filter(t=>visible(t)&&!t.held&&!t.drone).map(t=>({t,at:lug(t,side)}))
     .sort((a,b)=>planar(a.at,cur)-planar(b.at,cur))[0];
    if(best&&planar(best.at,cur)<7){
     const d=cargoLocalPose(best.at,cur);
     closest={id:best.t.id,across:d.x,along:d.z,up:d.y};
    }
   }
   return {side,pose:p,opening:h.jaw,locked:h.locked,closing:!!h.job&&!h.locked,job:h.job?.id??null,
    target:target?.id??null,closest,shut:h.shut,fault:h.fault,blocked:h.blocked,attack:h.attack?.kind??null,
    hp:v.systems[side==='l'?'port':'starboard'],mass:h.locked?h.job.mass/(h.job.pair?2:1):0};
  });
  const targets=items.filter(t=>t.drone&&visible(t)&&s.gate===1);
  const radar=online&&arms.stats.radar?targets.map(t=>({...cargoLocalPose(t,v),hp:t.hp})):null;
  return {readings,radar,online,step:workStep(),targets:targets.length,mass:arms.mass()};
 }
 function restart(){
  if(arms.busy||Math.abs(v.speed)>.28)return 'stop';
  const base=make(s.training);
  if(base.items.some(t=>obstruction([hull(t)],v,.82,3.05)))return 'blocked';
  if(obstruction([box('shutter',x,0,gate.z,4.1,4.22,.39)],v,.97,3.1))return 'blocked';
  Object.assign(s,{unlocked:false,gate:0,completed:null,seconds:0,swings:0,hits:0,pushes:0,streak:0,log:[]});
  // Keep the individual objects shared with the physical view and collision callbacks.
  for(const [i,t] of items.entries())Object.assign(t,base.items[i]);
  refresh();
  return null;
 }
 return {s,arms,station,pads,gate,solids,occupied,safeAt,motion,step,sensor,restart,workStep,delivered,
  get jet(){return jet;},get occupiedByPilot(){return active;},
  get light(){return v.lights&&v.fuel>0&&!v.lost&&v.systems.sensors>7?arms.stats.light:null;},
  replenish(){v.cartridge=s.gas=100;s.heat=0;s.hot=false;},
  report:()=>({delivered:delivered(),swings:s.swings,seconds:s.seconds,hits:s.hits,streak:s.streak,done:s.completed!==null}),
  checkpoint:()=>({version:1,base:q.base,yard:structuredClone(s),arms:arms.checkpoint(),fit:arms.fit})
 };
}
