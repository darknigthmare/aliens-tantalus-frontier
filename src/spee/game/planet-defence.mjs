// Two original local animals, each confined to an authorised incident.
// The mine motor sends vibrations through the apron. The levee crabs can
// see the people defending it, but are repelled by a directly aimed lamp.
import {stepCreature} from '../core/xeno-ai.mjs';
import {clearLine} from './site.mjs';
import {planar,wrap,at} from './patrol-chart.mjs';
import {createSurfaceRoutes} from './planet-team-route.mjs';
import {band,validPost,wildlife} from './planet-dispatch.mjs';

export const POST_WILDLIFE=Object.freeze({
 burrower:Object.freeze({family:'local',height:1.04,speed:3.18,hp:79,damage:13,reach:1.59,blind:true}),
 levee_crab:Object.freeze({family:'local',height:1.26,speed:3.87,hp:91,damage:11,reach:1.82,blind:false})
});
const wake=[6,10,17,25,31];
const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const point=q=>[q.x,q.y,q.z];
const same=(q,u)=>q.length===u.length&&q.every((n,i)=>n===u[i]);
const tag=(a,i)=>'post-'+a.serial+'-'+i;
const valid=validPost;
const body=e=>e.mid-e.y;

export function createPostDefence({s,t,chart,field,team,motors,emit}){
 const p=field.player,nav=createSurfaceRoutes(chart);
 chart.site.friends=()=>s.crew;
 function open(a,b,h,k){
  if(!clearLine(chart.site,a,b,{y0:a.y+h,y1:b.y+k}))return false;
  const steps=Math.ceil(planar(a,b)/.8);
  for(let i=1;i<steps;i++){
   const u=i/steps,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
   if(chart.ground(x,z)>a.y+h+(b.y+k-a.y-h)*u)return false;
  }
  return true;
 }
 function init(a,q){
  const kind=wildlife(q),profile=POST_WILDLIFE[kind];
  if(!profile)return false;
  for(let i=0;i<wake.length;i++){
   const side=i%2?-1:1,goal=a.subject;
   let pos=null;
   // All five animals have a unique origin before the mission starts.
   for(const shift of [0,5,-4,9,-9]){
    const x=goal.x+side*(4.4+i*1.6)+shift,z=goal.z-12.5-i*1.12;
    const c=nav.slot({x,z},3.5);
    if(!c||s.crew.some(m=>!m.aboard&&planar(m,c)<1.4)||a.foes.some(e=>planar(c,e)<1.2))continue;
    pos=c;break;
   }
   if(!pos)return false;
   const hp=profile.hp;
   a.foes.push({...pos,id:tag(a,i),kind,post:true,yaw:bearing(pos,goal),mid:pos.y+profile.height*.55,
    hp,max:hp,cool:.84,awake:false,visible:false,hidden:true,wake:wake[i],attack:0,think:0,climb:0,moving:0,
    ai:{mode:'patrol',memory:null,age:0},avoid:0,fear:0,trackerSpeed:0,cloak:0});
  }
  return true;
 }
 function bind(a,q){
  const kind=wildlife(q),profile=POST_WILDLIFE[kind],limit=chart.R;
  valid(profile&&a.foes.length===wake.length);
  for(const [i,e] of a.foes.entries()){
   valid(e&&e.id===tag(a,i)&&e.kind===kind&&e.post===true&&e.wake===wake[i]&&e.max===profile.hp&&
    band(e.hp,0,e.max)&&band(e.x,-limit,limit)&&band(e.z,-limit,limit)&&band(e.y,-1e5,1e5)&&
    band(e.yaw,-Math.PI,Math.PI)&&band(e.mid,e.y,e.y+profile.height)&&band(e.attack,0,1)&&band(e.moving,0,12)&&
    band(e.cool,-60,5)&&band(e.avoid,0,7)&&typeof e.hidden==='boolean'&&typeof e.awake==='boolean'&&
    !e.gone&&!e.stalker&&!e.range&&!e.surrendered&&!e.climb&&!e.crouch&&
    (e.hidden?e.hp===e.max&&a.elapsed<=e.wake+.051:a.elapsed>=e.wake-.051));
   const u=e.ai;
   valid(u&&band(u.age,0,55)&&['patrol','investigate','search','pursue','engage'].includes(u.mode)&&
    (u.memory===null||Array.isArray(u.memory)&&u.memory.length===3&&u.memory.every(n=>band(n,-1e5,1e5))));
   for(const k of ['stun','net','ion','chill','fear','brittle','hurtAt','diedAt','marked','salvo','trackerSpeed','stride'])
    if(e[k]!==undefined)valid(band(e[k],-1,1e9+1000));
   if(e.burn)valid(band(e.burn.time,0,60)&&band(e.burn.rate,0,1e4));
  }
  // Shared references keep the real projectile, sentry, tracker and save
  // paths in agreement, including a burn or restraint already in progress.
  for(const e of a.foes)if(!field.enemies.includes(e))field.enemies.push(e);
 }
 function unbind(){
  for(let i=field.enemies.length-1;i>=0;i--)if(field.enemies[i].post)field.enemies.splice(i,1);
 }
 function retreat(e,source,dt,profile){
  const yaw=bearing(source,e),length=6.7;
  const point=nav.slot({x:e.x+Math.sin(yaw)*length,z:e.z+Math.cos(yaw)*length},2);
  if(point)nav.advance(e,point,dt,s.time,profile.speed*1.12);
 }
 const forces=()=>[...(s.role==='marine'&&p.health>0?[p]:[]),...s.crew.filter(m=>!m.aboard&&!m.down&&!m.crossing)];
 function perception(a,e,profile,noise){
  let target=a.subject,distance=planar(e,target),seen=false;
  // The generator is a local acoustic source. Actual gunfire or feet
  // within earshot can attract a burrower away from it.
  for(const q of forces()){
   const d=planar(e,q);
   if(d>Math.min(14,distance+2.25))continue;
   const moving=q.moving>.8||q.firing>0||q===p&&noise?.shot&&noise.until>field.time;
   if(d>2.2&&(profile.blind&&!moving||!moving&&q.crouch&&d>5))continue;
   if(!open(e,q,body(e),q.crouch?.65:1.2))continue;
   target=q;distance=d;seen=!profile.blind||d<=2.2;
  }
  if(target===a.subject)seen=distance<2.2&&open(e,target,body(e),.8);
  return {target,distance,seen};
 }
 chart.site.trackWildlife=(e,dt,noise)=>{
  const a=t.active,profile=POST_WILDLIFE[e.kind];
  if(chart.domain.parked(e)||chart.domain.parked(a.subject))return;
  e.stride=((e.stride??0)+e.moving*dt*3.54)%(Math.PI*2);e.moving=0;
  if(e.hidden){
   if(a.elapsed<e.wake)return;
   e.hidden=false;e.awake=true;e.cool=.77;
   emit({key:'wildlife',action:'rise',id:e.id,kind:e.kind,...xyz(e)});
  }
  const lamp=!profile.blind&&s.role==='marine'&&p.torch&&planar(e,p)<13&&
   Math.abs(wrap(bearing(p,e)-p.yaw))<.42&&open(p,e,1.42,body(e));
  e.avoid=Math.max(0,e.avoid-dt);
  if(lamp)e.avoid=.84;
  if(e.avoid||e.fear>field.time){
   e.visible=false;retreat(e,p,dt,profile);return;
  }
  const {target,distance,seen}=perception(a,e,profile,noise),close=distance<=profile.reach;
  const heard=point(target),lure=noise&&noise.until>field.time&&noise.shot&&
   Math.hypot(e.x-noise.x,e.z-noise.z)<Math.min(10,noise.range);
  const decoy=lure?[noise.x,chart.ground(noise.x,noise.z),noise.z]:heard;
  // Reuse the game's sensor-memory state machine. No camera data or
  // omniscient route to a player hiding behind a wall is supplied.
  e.ai=stepCreature(e.ai,dt,{visibleTarget:seen?heard:null,audibleTarget:seen?null:decoy,nearTarget:close});
  e.visible=seen;e.yaw=bearing(e,target);
  if(seen&&close&&same(e.ai.memory,heard)){
   if(e.cool<=0){
    e.attack=.62;e.cool=1.86;
    if(target===p)field.postCombat.harm(profile.damage,'laceration',e);
    else if(target===a.subject)a.hp=Math.max(0,a.hp-9);
    else team.hurt(target,profile.damage,'wildlife');
    emit({key:'wildlife',action:'strike',id:e.id,kind:e.kind,...xyz(e)});
   }
   return;
  }
  if(e.attack>.16)return;
  const [x,y,z]=e.ai.memory;
  nav.advance(e,{x,y,z},dt,s.time,profile.speed);
  nav.separate(e,a.foes.filter(o=>o.hp>0&&!o.hidden),dt);
 };
 const xyz=q=>({x:q.x,y:q.y,z:q.z});
 function cover(m,a){
  if(m.down||m.aboard||m.crossing||m.aid||m.firing||m.order==='evac'||m.order==='rally'||s.team.work?.id===m.id)return;
  const rifle=m.rifle;
  if(!rifle.rounds||rifle.reloading)return;
  const guarding=m.order==='cover',scouting=m.order==='sweep';
  let best=guarding?32:scouting?23:14,hit=null;
  for(const e of a.foes){
   if(e.hp<=0||e.hidden)continue;
   const d=planar(m,e);
   if(d>=best||d<.12||guarding&&d>9&&Math.abs(wrap(bearing(m,e)-m.yaw))>1.32||!open(m,e,1.42,body(e)))continue;
   const dx=e.x-m.x,dy=e.mid-m.y-1.42,dz=e.z-m.z,L=Math.hypot(dx,dy,dz);
   if(field.postCombat.blocked([m.x,m.y+1.42,m.z],[dx/L,dy/L,dz/L],L,m))continue;
   best=d;hit=e;
  }
  if(!hit)return;
  m.firing=.85;m.yaw=bearing(m,hit);rifle.rounds--;
  if(!rifle.rounds&&rifle.reserve)rifle.reloading=2.4;
  const muzzle=at(m,0,1.42,.51);
  emit({type:'allyShot',id:m.id,source:'marine',weapon:'m41a_pulse_rifle',
   from:point(muzzle),to:[hit.x,hit.mid,hit.z],hit:true});
  field.postCombat.strike(hit,guarding?13:9,'ally','ballistic');
 }
 function step(a){
  if(motors.present()&&Math.abs(s.apc.speed)>4.5){
   for(const e of a.foes)if(!e.hidden&&e.hp>0&&planar(e,s.apc)<2.13&&Math.abs(e.y-s.apc.y)<1.75)
    field.postCombat.strike(e,Math.abs(s.apc.speed)*3,'vehicle','impact');
  }
  for(const m of s.crew)cover(m,a);
  return a.foes.every(e=>e.hp===0);
 }
 return {init,bind,unbind,step};
}
