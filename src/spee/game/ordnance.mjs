// V130/V131/V188 field adaptations. Lengths, radii, cadence and status
// effects below are local balancing values for the game.
import {armProfile} from '../core/armory.mjs';
import {clearLine,rayDistance} from './site.mjs';
import {doorSolids} from './bulkheads.mjs';

export const isMine=p=>[260,290,293].includes(p?.base)||p?.id==='proposed-predator-remote-mines';
export const isMissile=p=>[10,11,12,149,258,268,295,301,304,324].includes(p?.base);
export const ballisticFlight=p=>p?.kind==='explosive'&&p.id!=='m83_sadar';
export const burnCharge=p=>[171,286,288].includes(p?.base)||p?.family==='flame'||p?.kind==='torch';
export const stunCharge=p=>[198,285,290,295,318].includes(p?.base)||p?.family==='electric';
export const tethered=p=>p?.base===24||p?.base===287;
export const fused=p=>({251:1.7,285:1.3,289:1.6,291:1.1,325:1.5,326:4})[p?.base]??0;
export function blastProfile(p){
 const b=p?.base;
 const effect=burnCharge(p)?'incendiary':b===290?'emp':b===291?'flash':b===326?'pulse':
  stunCharge(p)?'shock':b===258?'sonic':'blast';
 const radius=({13:4.7,14:5.5,154:3.3,171:4,175:3.1,258:3.7,260:4.4,285:4.2,286:5.4,288:3.9,289:4.7,290:5.9,
  291:7,293:6,295:4.5,301:3.5,307:2.4,325:7.3,326:8.5})[b]??(isMissile(p)?6.5:5.5);
 return {radius,effect};
}
export function mineSees(p,e){
 const base=armProfile(p.weapon)?.base;
 if(![260,290,293].includes(base)||e.hp<=0||e.surrendered||e.hidden||e.gone)return false;
 const dx=e.x-p.x,dz=e.z-p.z,dy=e.mid-p.y;
 const range=base===293?2.5:base===290?3:3.5;
 if(Math.hypot(dx,dz,Math.max(0,Math.abs(dy)-1))>range)return false;
 return base!==260||Math.sin(p.yaw??0)*dx+Math.cos(p.yaw??0)*dz>=Math.hypot(dx,dz)*Math.cos(.64);
}
export const projectileSpeed=(p,speed)=>isMine(p)?7:isMissile(p)?51:p?.mode==='grenade'?15:speed;
export function copyProjectile(q){
 const {id,kind,x,y,z,vx,vy,vz,age,weapon,planted,normal,yaw,resting,bounced}=q;
 return {id,kind,x,y,z,vx,vy,vz,age,...(kind==='ordnance'?{weapon}:{}),...(planted?{planted:true}:{}),
  ...(normal?{normal:normal.slice()}:{}),...(yaw===undefined?{}:{yaw}),...(resting?{resting:true}:{}),...(bounced?{bounced:true}:{})};
}
export function readProjectiles(list,serial,issued,rules){
 const bad=q=>{
  if(!q||!validObject(q)||!Number.isSafeInteger(q.id)||q.id<=0||q.id>serial||!validVector(vel(q))||
    !Number.isFinite(q.age)||q.age<0||q.age>=rules.life)return true;
  const p=q.kind==='ordnance'&&armProfile(q.weapon),speed=Math.hypot(...vel(q));
  if(q.kind!=='m40'&&(!p||!issued(q.weapon)||!ballisticFlight(p)))return true;
  if(speed>projectileSpeed(p,rules.speed)+(isMissile(p)?0:rules.gravity*rules.life)+.001)return true;
  if(q.planted!==undefined&&(!isMine(p)||q.planted!==true||speed>0||q.age>1))return true;
  if(q.yaw!==undefined&&(!isMine(p)||!Number.isFinite(q.yaw)||Math.abs(q.yaw)>Math.PI+.001))return true;
  if(q.normal!==undefined&&(!(q.resting||q.planted)||!validVector(q.normal)||Math.abs(Math.hypot(...q.normal)-1)>.0001))return true;
  if(q.resting!==undefined&&(q.resting!==true||!fused(p)||speed>0)||fused(p)>0&&q.age>=fused(p))return true;
  if(q.bounced!==undefined&&(q.bounced!==true||![251,324].includes(p?.base)))return true;
  return q.remote!==undefined;
 };
 if(!Number.isSafeInteger(serial)||serial<0||serial>=Number.MAX_SAFE_INTEGER||!Array.isArray(list)||list.length>16||
  list.some(bad)||new Set(list.map(q=>q.id)).size!==list.length)throw Error('Invalid field projectiles');
 return list.map(copyProjectile);
}
const ZONES=Object.freeze({
 acid:[1.55,4.2],frost:[1.95,4.5],foam:[2.15,5],incendiary:[2.75,4.8],emp:[5.9,4]
});
const BOLTS=Object.freeze({
 arrow:[39,9.81,2.1],harpoon:[46,4.8,1.76],nail:[71,2.4,1.11],disc:[26,0,1.02],
 net:[27,3,1.25],plasma:[64,0,1.25],fluid:[19,5.6,.89]
});
export function boltKind(p){
 if(!p)return null;
 if(p.kind==='arrow')return p.role==='Harpoon'?'harpoon':'arrow';
 if(p.base===38)return 'nail';
 if(tethered(p)||p.base===34)return 'harpoon';
 if(p.kind==='disc')return 'disc';
 if(p.kind==='stun'||p.base===297)return 'net';
 if(p.kind==='plasma'&&p.base!==166&&p.base!==323)return 'plasma';
 return p.kind==='fluid'?'fluid':null;
}
const canRecover=p=>p.kind==='arrow'||p.kind==='disc'||tethered(p);
const validObject=q=>q&&['x','y','z'].every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<=1e6);
const validVector=(a,len=3)=>Array.isArray(a)&&a.length===len&&a.every(Number.isFinite);
const check=v=>{if(!v)throw Error('Invalid field ordnance');};
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y??0)-(b.y??0),a.z-b.z);
const point=q=>[q.x,q.y,q.z];
const vel=q=>[q.vx,q.vy,q.vz];
const xyz=({id,weapon,kind,x,y,z})=>({id,weapon,kind,x,y,z});
const moving=q=>({...xyz(q),vx:q.vx,vy:q.vy,vz:q.vz});
const copyBolt=q=>({...moving(q),age:q.age,charge:q.charge,returning:q.returning,credited:q.credited,pierced:q.pierced.slice()});
const copyAnchor=q=>({...moving(q),tether:q.tether,...(q.rescue?{rescue:q.rescue}:{})});
const copyZone=q=>({...xyz(q),radius:q.radius,life:q.life,ttl:q.ttl,tick:q.tick});
function zoneKind(p){
 if(p.family==='acid')return 'acid';
 if(p.family==='cryo')return 'frost';
 if(p.family==='chemical')return 'foam';
 if(burnCharge(p))return 'incendiary';
 if(p.base===290||p.base===326)return 'emp';
 return null;
}
const MAX_BOLTS=48,MAX_ANCHORS=48,MAX_ZONES=24;

// The camera ray ignores the first centimetre. During repeated sweeps that
// tolerance could let a projectile cross a thin wall between two substeps.
export function sweepDistance(site,o,d,limit){
 const close=Math.min(limit,.011),a={x:o[0],z:o[2]};
 const free=t=>clearLine(site,a,{x:a.x+d[0]*t,z:a.z+d[2]*t},{y0:o[1],y1:o[1]+d[1]*t});
 if(free(close))return rayDistance(site,o,d,limit);
 if(!free(0))return 0;
 let lo=0,hi=close;
 for(let j=0;j<12;j++){const m=(lo+hi)*.5;if(free(m))lo=m;else hi=m;}
 return lo;
}
// Estimate the contact face from the same boxes as the sweep. The projectile
// rests just shy of the surface, never on a second guessed tile.
export function contactNormal(site,q,roof){
 const ground=site.ground(q.x,q.z),top=roof(q.x,q.z);
 let score=Math.abs(q.y-ground),normal=[0,1,0];
 if(Math.abs(q.y-top)<score){score=Math.abs(q.y-top);normal=[0,-1,0];}
 const pos=point(q),v=vel(q);
 const test=b=>{
  for(let k=0;k<3;k++)if(pos[k]<b.min[k]-.09||pos[k]>b.max[k]+.09)return;
  for(let k=0;k<3;k++)if(v[k]){
   const gap=Math.abs(pos[k]-(v[k]>0?b.min[k]:b.max[k]));
   if(gap<score){score=gap;normal=[0,0,0];normal[k]=-Math.sign(v[k]);}
  }
 };
 for(const b of site.boxes)test(b);
 for(const d of site.doors)for(const b of doorSolids(d))test(b);
 if(score>.16){
  const n=Math.hypot(...v);if(n>.001)normal=v.map(a=>-a/n);
 }
 return normal;
}
function validatedPayload(s,issued,mates){
 const {serial,bolts,anchors,zones}=s;
 check(Number.isSafeInteger(serial)&&serial>=0&&serial<=Number.MAX_SAFE_INTEGER-5);
 check(Array.isArray(bolts)&&bolts.length<=MAX_BOLTS&&Array.isArray(anchors)&&anchors.length<=MAX_ANCHORS&&
  Array.isArray(zones)&&zones.length<=MAX_ZONES);
 const ids=new Set(),discs=new Set(),ropes=new Set();
 for(const arr of [bolts,anchors,zones])for(const q of arr){
  check(validObject(q)&&Number.isSafeInteger(q.id)&&q.id>0&&q.id<=serial&&!ids.has(q.id));ids.add(q.id);
  const p=armProfile(q.weapon);check(p&&issued(q.weapon));
  if(arr===zones){
   check(q.kind===zoneKind(p)&&ZONES[q.kind]&&q.radius===ZONES[q.kind][0]&&q.life===ZONES[q.kind][1]&&
    Number.isFinite(q.ttl)&&q.ttl>0&&q.ttl<=q.life&&Number.isFinite(q.tick)&&q.tick>=0&&q.tick<=.25);
   continue;
  }
  check(q.kind===boltKind(p)&&BOLTS[q.kind]&&validVector(vel(q))&&Math.hypot(...vel(q))<=111);
  if(q.kind==='disc'){check(!discs.has(q.weapon));discs.add(q.weapon);}
  if(arr===anchors){
   check(canRecover(p)&&typeof q.tether==='boolean'&&(!q.tether||tethered(p)&&!ropes.has(q.weapon)));
   if(q.tether)ropes.add(q.weapon);
   if(q.rescue!==undefined)check(q.tether&&mates.some(m=>m.id===q.rescue));
  }else{
   check(Number.isFinite(q.age)&&q.age>=0&&q.age<=4&&Number.isFinite(q.charge)&&q.charge>=0&&q.charge<=1&&
    typeof q.returning==='boolean'&&(!q.returning||q.kind==='disc')&&typeof q.credited==='boolean'&&
    Array.isArray(q.pierced)&&q.pierced.length<=16&&q.pierced.every(id=>typeof id==='string'&&id.length>0&&id.length<80)&&
    new Set(q.pierced).size===q.pierced.length&&(!q.pierced.length||q.kind==='disc'));
  }
 }
 return {serial,bolts:bolts.map(copyBolt),anchors:anchors.map(copyAnchor),zones:zones.map(copyZone)};
}
export function createOrdnance({site,player,gun,issued,enemies,mates,eggs,pools,turrets,roof,slide,emit,inflict,hitEnemy,
 crackEgg,hurtPlayer,heights,capsuleHit},saved){
 const state=saved===undefined?{serial:0,bolts:[],anchors:[],zones:[]}:
  validatedPayload(saved??{},issued,mates);
 const {bolts,anchors,zones}=state;
 const linked=id=>anchors.find(q=>q.weapon===id&&q.tether);
 const out=id=>bolts.some(q=>q.weapon===id)||anchors.some(q=>q.weapon===id);
 const ready=p=>bolts.length<MAX_BOLTS&&state.serial<Number.MAX_SAFE_INTEGER-9&&
  (p.kind!=='disc'||!out(p.id))&&(!canRecover(p)||anchors.length+bolts.filter(q=>canRecover(armProfile(q.weapon))).length<MAX_ANCHORS);
 const eye=()=>({x:player.x,y:player.y+(player.crouch?.94:1.39),z:player.z});
 const clear=(q,b,y=b.y)=>clearLine(site,q,b,{y0:q.y,y1:y});
 function launch(p,o,direction,charge){
  const kind=boltKind(p);
  const speed=BOLTS[kind][0]*(kind==='arrow'?.76+.24*charge:p.base===34?1.18:1);
  const v=direction.map(d=>d*speed);
  const q={id:++state.serial,weapon:p.id,kind,x:o[0],y:o[1],z:o[2],vx:v[0],vy:v[1],vz:v[2],age:0,charge,
   returning:false,credited:false,pierced:[]};
  const old=linked(p.id);if(old){old.tether=false;delete old.rescue;}
  bolts.push(q);
  const end=o.map((x,j)=>x+direction[j]*Math.min(3,speed*.08));
  emit('shot',{id:q.id,weapon:p.id,from:o,direction,end,flight:true,hit:false,wall:false});
 }
 function makeZone(p,x,y,z){
  const kind=zoneKind(p);
  if(!kind||!Number.isFinite(x+y+z)||state.serial>=Number.MAX_SAFE_INTEGER-6)return;
  if((kind==='incendiary'||kind==='frost'||kind==='acid')&&(site.underwater&&kind==='incendiary'||site.zeroG&&y-site.ground(x,z)>1.9))return;
  const [radius,life]=ZONES[kind],origin={x,y,z};
  // Mist suppresses burning gel. A second jet refreshes the same puddle.
  for(let i=zones.length;i--;){
   const q=zones[i],d=dist(q,origin);if(d>radius||!clear(q,origin))continue;
   if(kind===q.kind&&d<radius*.56){q.ttl=q.life;return;}
   if((kind==='frost'||kind==='foam')&&(q.kind==='incendiary'||q.kind==='acid'))zones.splice(i,1);
   if(kind==='incendiary'&&q.kind==='frost'){zones.splice(i,1);return;}
  }
  if(zones.length>=MAX_ZONES)zones.shift();
  zones.push({id:++state.serial,kind,weapon:p.id,x,y,z,radius,life,ttl:life,tick:0});
 }
 const inside=(q,b,y=(b.y??0)+.55)=>Math.hypot(q.x-b.x,q.y-y,q.z-b.z)<q.radius&&clear(q,b,y);
 const emp=p=>zones.some(q=>q.kind==='emp'&&inside(q,p,p.mid??(p.y??0)+.42));
 function stepZones(dt){
  for(let i=zones.length;i--;){
   const q=zones[i];q.ttl-=dt;
   if(q.ttl<=0){zones.splice(i,1);continue;}
   q.tick=Math.max(0,q.tick-dt);if(q.tick>1e-8)continue;
   q.tick=.25;
   const fire=q.kind==='incendiary',freeze=q.kind==='frost',foam=q.kind==='foam',arc=q.kind==='emp';
   if(freeze||foam)for(let k=pools.length;k--;){
    const pool=pools[k];if(!pool.blood&&inside(q,pool,pool.y??site.ground(pool.x,pool.z)+.05))pools.splice(k,1);
   }
   for(const e of enemies){
    if(e.hp<=0||e.hidden||e.gone||e.archiveQueen||!inside(q,e,e.mid))continue;
    if(fire){e.pendingFlameHit=true;hitEnemy(e,4,'player','fire');}
    else if(freeze){e.burn=null;e.chill=Math.max(1.75,e.chill??0);}
    else if(foam){e.burn=null;e.chill=Math.max(.56,e.chill??0);}
    else if(!arc)hitEnemy(e,3,'player','corrosion');
   }
   if(!arc)for(const egg of eggs)if(egg.state!=='dead'&&inside(q,egg,egg.y+.45)){
    if(fire)crackEgg(egg,6);else if(freeze||foam)egg.bound=1.35;
   }
   if(!player.vehicle&&(fire||q.kind==='acid')&&inside(q,player))hurtPlayer(fire?2.5:2,fire?'burn':'acid_burn',q);
   if(arc)for(const t of turrets)if(inside(q,t))t.firing=0;
  }
 }
 function restore(q){
  if(q.kind!=='disc')gun.supply(q.weapon,1);
  emit('boltRecovered',{id:q.id,weapon:q.weapon,x:q.x,y:q.y,z:q.z,kind:q.kind});
 }
 function pickable(){
  if(!anchors.length||player.vehicle||player.carry||player.loader||player.reloading>0||player.welding)return null;
  let best=2.2,choice=null;
  for(const q of anchors){
   if(q.rescue||!issued(q.weapon)||gun.isDropped(q.weapon))continue;
   const d=dist(q,eye());if(d>best||(q.x-player.x)*Math.sin(player.yaw)+(q.z-player.z)*Math.cos(player.yaw)<-.15||!clear(q,eye()))continue;
   best=d;choice=q;
  }
  return choice;
 }
 function recover(){
  const q=pickable();if(!q)return false;
  anchors.splice(anchors.indexOf(q),1);restore(q);emit('checkpoint',{reason:'bolt'});return true;
 }
 function detach(q){q.tether=false;delete q.rescue;}
 function reel(id,dt){
  const q=linked(id);if(!q)return false;
  const a=eye(),m=q.rescue&&mates.find(m=>m.id===q.rescue);
  if(q.rescue&&!m?.down||dist(a,q)>80||!clear(a,q)){detach(q);return false;}
  const dx=q.x-a.x,dy=q.y-a.y,dz=q.z-a.z,L=Math.hypot(dx,dy,dz);
  if(L<1.32||!site.zeroG&&Math.hypot(dx,dz)<.84){
   anchors.splice(anchors.indexOf(q),1);restore(q);return false;
  }
  const stride=dt*(m?2.65:site.zeroG?5:3.6)/L;
  if(m){
   slide(m,-dx*stride,-dz*stride,.33,.6);
   m.y=site.zeroG?Math.max(0,m.y-dy*stride):site.ground(m.x,m.z);
  }else{
   slide(player,dx*stride,dz*stride,.39,player.crouch?1.1:1.75);
   const ground=site.ground(player.x,player.z);
   if(site.zeroG){
    player.y=Math.max(ground,Math.min(roof(player.x,player.z)-1.9,site.height-1.9,player.y+dy*stride));
    player.vy=0;
   }else if(player.grounded)player.y=ground;
   player.vx=player.vz=0;
  }
  emit('reel',{weapon:id,id:q.id,rescue:!!m});
  return true;
 }
 function anchor(q,rescue=null,surface=true){
  if(!canRecover(armProfile(q.weapon)))return;
  const tether=tethered(armProfile(q.weapon))&&(surface||!!rescue)&&!linked(q.weapon);
  const a={...moving(q),tether};
  if(rescue&&tether)a.rescue=rescue.id;
  anchors.push(a);
 }
 function strike(q,hit,egg,rescue,surface){
  const p=armProfile(q.weapon),kind=q.kind;
  emit('boltImpact',{weapon:q.weapon,id:q.id,end:point(q),hit:!!hit,kind:hit?.kind,target:!!hit?.range,targetId:hit?.range?hit.id:undefined,wall:surface});
  if(hit){
   const before=hit.hp;
   const scale=kind==='arrow'?.72+.28*q.charge:[223,259,273,303].includes(p.base)?.62+.38*q.charge:1;
   inflict(hit,p.damagePerRound*scale,p,gun.modFor(q.weapon));
   if(!q.credited&&hit.hp<before){q.credited=true;gun.confirmImpact(q.weapon);player.hits++;}
  }else if(egg)crackEgg(egg,p.damagePerRound);
  if(kind==='fluid')makeZone(p,q.x,q.y,q.z);
  if(kind==='disc'){
   if(hit||egg)q.pierced.push(String((hit??egg).id));
   if(q.pierced.length<16&&!surface)return false;
   if(!q.returning){q.returning=true;return false;}
  }
  anchor(q,rescue,surface);return true;
 }
 function stepBolt(q,dt){
  const p=armProfile(q.weapon),kind=q.kind;
  const [,g,life]=BOLTS[kind],gravity=site.zeroG||p.base===34?0:site.gravityMps2?g*site.gravityMps2/9.81:g;
  if(kind==='disc'&&q.age>=life)q.returning=true;
  if(q.returning){
   const a=eye(),L=dist(a,q);
   if(L<.001||L<.55&&clear(q,a)){restore(q);return true;}
   q.vx=(a.x-q.x)*28/L;q.vy=(a.y-q.y)*28/L;q.vz=(a.z-q.z)*28/L;
  }
  const o=point(q),delta=[q.vx*dt,q.vy*dt-gravity*dt*dt/2,q.vz*dt],L=Math.hypot(...delta);
  if(L<1e-8){q.age+=dt;return q.age>=life;}
  const d=delta.map(v=>v/L);
  let stop=sweepDistance(site,o,d,L+.003),hit=null,egg=null,rescue=null;
  const free=t=>{
   const x=o[0]+delta[0]*t,y=o[1]+delta[1]*t,z=o[2]+delta[2]*t;
   return y>site.ground(x,z)+.026&&y<roof(x,z)-.026;
  };
  if(!free(0))stop=0;
  else if(!free(1)){
   let left=0,right=1;
   for(let j=0;j<14;j++){const m=(left+right)*.5;if(free(m))left=m;else right=m;}
   stop=Math.min(stop,L*right);
  }
  for(const e of enemies){
   if(e.hp<=0||e.hidden||e.gone||q.pierced.includes(String(e.id)))continue;
   const h=e.range?1.12:heights[e.kind].height,t=capsuleHit(o,d,stop,e,h,e.range?.286:Math.min(h*.5,.28+h*.13));
   if(t<stop){hit=e;stop=t;}
  }
  for(const g of eggs)if(g.state!=='dead'&&!q.pierced.includes(String(g.id))){
   const t=capsuleHit(o,d,stop,{...g,mid:g.y+.45},.9,.45);
   if(t<stop){hit=null;egg=g;stop=t;}
  }
  if(tethered(p))for(const m of mates)if(m.down&&!m.aboard){
   const t=capsuleHit(o,d,stop,{...m,mid:m.y+.48},.96,.41);
   if(t<stop){hit=egg=null;rescue=m;stop=t;}
  }
  const touch=stop<=L,step=touch?Math.max(0,stop-.025):L;
  q.x+=d[0]*step;q.y+=d[1]*step;q.z+=d[2]*step;q.vy-=gravity*dt;q.age+=dt;
  if(touch&&strike(q,hit,egg,rescue,!hit&&!egg&&!rescue))return true;
  if(q.age>=(kind==='disc'?3.6:life)){
   if(kind==='disc')anchor(q,null,false);
   return true;
  }
  return false;
 }
 function step(dt){
  for(let i=bolts.length;i--;){
   const steps=Math.ceil(90*dt),h=dt/steps;
   for(let j=0;j<steps;j++)if(stepBolt(bolts[i],h)){bolts.splice(i,1);break;}
  }
  for(const q of anchors)if(q.rescue){
   const mate=mates.find(m=>m.id===q.rescue);
   if(!mate?.down||mate.aboard){detach(q);continue;}
   q.x=mate.x;q.y=mate.y+.4;q.z=mate.z;
  }
  stepZones(dt);
 }
 return {bolts,anchors,zones,launch,makeZone,ready,linked,out,emp,reel,recover,pickable,step,
  checkpoint(){return state.serial?{serial:state.serial,bolts:bolts.map(copyBolt),anchors:anchors.map(copyAnchor),zones:zones.map(copyZone)}:undefined;}};
}
