// Quiet grazers use seeded forage points and a bounded avoidance pass. They
// leave an approaching vehicle or a loud Marine alone, never start combat.
import {rng} from './site.mjs';
import {planar,obstruction,wrap} from './patrol-chart.mjs';
import {lineOfSight} from './planet-scatter.mjs';
import {geoCheck} from './planet-earthworks.mjs';
export function createHerd(s,chart,field,land,plan,region,geology,siteId){
 const t=geology.t,p=field.player,seed=rng(siteId+'/forage/1');
 const home=()=>{
  if(!geology.live||region.growth<.32)return null;
  for(const [x,z] of [[-19,18],[21,23],[32,-23],[-36,-16],[19,41]]){
   if(plan.reserved(x,z,6)||geology.reserved(x,z,5)||Math.max(Math.abs(x),Math.abs(z))+18>chart.R)continue;
   if([0,5,-5].some(i=>[0,5,-5].some(j=>land.wet(x+i,z+j))))continue;
   return {x,z};
  }
  return null;
 };
 const spot=home();
 if(!spot){geoCheck(!t.fauna&&!t.records.includes('fauna'));return null;}
 const count=region.growth>.54?3:2;
 function available(q){
  return !land.wet(q.x,q.z)&&!geology.contains(q.x,q.z)&&!obstruction(chart.site.boxes,q,.61,1.36);
 }
 function ground(x,z){return {x,y:chart.ground(x,z),z};}
 if(t.fauna===null){
  t.fauna=[];
  for(let i=0;i<count;i++){
   for(let j=0;j<20;j++){
    const a=ground(spot.x+12*seed()-6,spot.z+12*seed()-6);
    if(!available(a)||t.fauna.some(b=>planar(b,a)<2.13))continue;
    t.fauna.push({...a,id:t.fauna.length,yaw:seed()*Math.PI,phase:seed()*6.2,speed:0,fear:0});break;
   }
  }
 }
 const herd=t.fauna;
 geoCheck(Array.isArray(herd)&&herd.length<=count&&herd.every((m,i)=>m&&m.id===i&&
  [m.x,m.y,m.z,m.yaw,m.phase,m.speed,m.fear].every(Number.isFinite)&&planar(m,spot)<83&&
  Math.abs(m.y-chart.ground(m.x,m.z))<.055&&Math.abs(m.yaw)<=Math.PI&&m.phase>=0&&m.phase<=6.29&&
  m.speed>=0&&m.speed<=5&&m.fear>=0&&m.fear<=5));
 const title={kind:'fauna',id:'fauna',fr:'Brouteurs cuirassés',en:'Armoured grazers'};
 function read(){
  let best=null,d=Infinity;
  for(const m of herd){
   const distance=planar(m,p);
   if(distance<d){best=m;d=distance;}
  }
  if(!best)return null;
  return {...title,x:best.x,y:best.y,z:best.z,height:1.28,alert:best.fear>0,count:herd.length};
 }
 function step(dt){
  const v=s.apc;
  for(const m of herd){
   const slow=p.crouch&&p.moving<.9;
   const near=planar(m,p),car=s.role==='apc'&&v&&planar(m,v)<10;
   if(car||s.role==='marine'&&(near<(slow?2.16:4.7)||near<23&&p.firing||
    near<11&&p.torch&&Math.abs(wrap(Math.atan2(m.x-p.x,m.z-p.z)-p.yaw))<.42)&&lineOfSight(chart,p,{...m,height:1.24}))m.fear=3.25;
   else m.fear=Math.max(0,m.fear-dt);
   if(near>120){m.speed=0;continue;}
   const a=s.time*.14+m.id*2.35,away=m.fear>0&&planar(m,spot)<29;
   const to=car?v:p;
   const yaw=away?Math.atan2(m.x-to.x,m.z-to.z):
    Math.atan2(spot.x+Math.sin(a)*8-m.x,spot.z+Math.cos(a*.74)*7-m.z);
   const delta=wrap(yaw-m.yaw),turn=dt*(away?3.2:1.18);
   m.yaw=wrap(m.yaw+Math.max(-turn,Math.min(turn,delta)));
   const speed=away?3.74:Math.sin(a*2.23)<-.13?.057:.66;
   m.speed+=(speed-m.speed)*Math.min(1,dt*4.2);
   if(Math.abs(delta)>1.2&&!away)m.speed*=.19;
   const d=m.speed*dt;
   const q=ground(m.x+Math.sin(m.yaw)*d,m.z+Math.cos(m.yaw)*d);
   if(!available(q)||Math.abs(q.y-m.y)>.26||herd.some(b=>b!==m&&planar(b,q)<1.76&&planar(b,q)<planar(b,m))){
    m.speed=0;m.yaw=wrap(m.yaw+dt*2.4);continue;
   }
   Object.assign(m,q);m.phase=(m.phase+d*3.2)%(Math.PI*2);
  }
 }
 return {members:herd,read,step};
}
