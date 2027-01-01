// Contextual work uses the issued tool and its own supply. Looking away,
// changing tools, taking a hit or releasing the trigger cancels the stroke.
import {armProfile} from '../core/armory.mjs';
import {hasPressure} from './bulkheads.mjs';
const JOBS=Object.freeze({
 cut:['Découper la soudure','Cut the weld',1.25,6,12],
 jack:['Débloquer le mécanisme','Free the mechanism',.86,1,7],
 brace:['Clouer la fermeture','Brace shut',1.15,3,14],
 breach:['Ouvrir une brèche','Breach',.64,1,25],
 free:['Libérer le captif','Free the captive',1.14,1,3],
 contain:['Isoler le danger','Contain hazard',.64,2,6]
});
const doorTools=[29,30,31,38,165];
const contactTools=[26,28,31,32];
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const point=(item,height)=>[item.x,(item.y??0)+height,item.z];
const wrappable=p=>contactTools.includes(p.base)||p.kind==='melee'&&p.trial&&/sword|blade|axe|glaive|scythe|bayonet/.test(p.id);

function doorJob(d,p,protectedDoor){
 if(d.sealed||d.pad||d.motion?.hand||hasPressure(d)||protectedDoor(d))return null;
 const stuck=d.motion?.jammed||d.mode==='crank'&&!d.jacked;
 if(p.base===29&&d.welded)return 'cut';
 if(p.base===30&&stuck&&!d.welded)return 'jack';
 if((p.base===31||p.base===165)&&(d.welded||stuck))return 'breach';
 if(p.base===38&&!d.welded&&!d.jacked&&d.mode!=='crank'&&!d.motion?.jammed)return 'brace';
 return null;
}
export function createFieldTools({mission,site,player,gun,ordnance,eggs,cocoons,pools,weldContact,clearance,intercept,
 enemies,protectedDoor,setDoorWeld,freeHost,emit,makeNoise,reload,pace}){
 let work=null,view=null,waitRelease=false;
 function choose(p){
  const blades=wrappable(p),door=doorTools.includes(p.base),spray=p.base===39||p.base===40;
  if(!door&&!blades&&!spray)return null;
  const from=point(player,player.crouch?1.05:1.66),cp=Math.cos(player.pitch);
  const forward=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp];
  let best=2.31,task=null;
  function candidate(kind,item,at,limit,cone){
   const d=len(from,at);
   if(d<.02||d>limit||d>=best)return;
   const v=at.map((a,i)=>(a-from[i])/d);
   if(cone&&forward.reduce((sum,c,j)=>sum+c*v[j],0)<Math.cos(cone))return;
   if(clearance(from,v,d)<d-.018||enemies.some(e=>intercept(e,from,v,d)<d-.02))return;
   task={kind,item,at};best=d;
  }
  if(door&&!mission.archiveNoWeld&&!mission.archiveIsolated){
   for(const d of site.doors){
    const kind=doorJob(d,p,protectedDoor);if(!kind)continue;
    const seam=weldContact(d);if(seam)candidate(kind,d,seam.at,p.base===165?2.3:1.94);
   }
  }
  if(blades)for(const k of cocoons)if(k.state==='held'){
   candidate('free',k,point(k,1.27),1.96,.5);
  }
  if(spray){
   for(const g of eggs)if(g.state==='closed'||g.state==='opening')candidate('contain',g,point(g,.48),2.3,.25);
   for(const q of pools)if(!q.blood){
    candidate('contain',q,[q.x,Math.max(q.y??-Infinity,site.ground(q.x,q.z)+.08),q.z],2.3,.35);
   }
   for(const q of ordnance.zones)if(q.kind==='acid'||q.kind==='incendiary')candidate('contain',q,[q.x,Math.max(q.y,site.ground(q.x,q.z)+.08),q.z],2.3,.35);
  }
  return task;
 }
 function finish({kind,item,at},p){
  if(kind==='free')freeHost(item);
  else if(kind==='contain'){
   ordnance.makeZone(p,...at);
   if(eggs.includes(item)){item.bound=5;item.state='closed';item.left=0;}
  }else if(kind==='brace'||item.welded)setDoorWeld(item,kind==='brace');
  else{
   if(item.mode==='crank'){item.crank=1;item.jacked=true;}
   if(item.motion){item.motion.jammed=false;item.motion.velocity=0;}
   item.held=6;
  }
  player.cooldown=kind==='breach'?.76:.33;
  player.shots++;player.reach=.36;
  emit('tool',{kind,weapon:p.id,at,done:true});
  emit('checkpoint',{reason:'tool'});
 }
 function step(dt,ready,held){
  if(!held)waitRelease=false;
  view=null;
  if(!ready||waitRelease){
   if(work&&held)waitRelease=true;
   work=null;return held&&waitRelease;
  }
  const p=armProfile(gun.active),next=choose(p);
  if(work&&(!next||next.kind!==work.kind||work.item!==next.item||p.id!==work.weapon||
    player.health<work.health||Math.hypot(player.x-work.x,player.z-work.z)>.32)){
   work=null;waitRelease=!!held;return !!held;
  }
  if(!next){work=null;return false;}
  const {kind,at,item}=next,[fr,en,seconds,cost,noise]=JOBS[kind];
  view={kind,weapon:p.id,fr,en,progress:0,at,active:false,cost:p.ranged?cost:0};
  if(!held||player.cooldown>0){work=null;return !!held;}
  if(p.ranged&&gun.rounds()<cost){
   waitRelease=true;work=null;emit('empty',{reason:'empty_mag'});reload();return true;
  }
  if(!work)work={kind,item,weapon:p.id,x:player.x,z:player.z,health:player.health,elapsed:0,nextFx:0};
  if(kind==='brace'||kind==='cut'){
   item.welding=true;
   if(item.open>.05)return true;
  }
  work.elapsed+=dt*pace;view.active=true;view.progress=Math.min(1,work.elapsed/seconds);player.reach=.35;
  if(work.elapsed>=work.nextFx){
   work.nextFx=work.elapsed+.18;
   emit('tool',{kind,weapon:p.id,at,done:false});makeNoise(player.x,player.z,noise,true);
  }
  if(view.progress>=1){
   const shot=gun.fireWeapon(p.id,cost);
   if(shot.ok)finish(next,p);else emit('weaponBlocked',{reason:shot.reason});
   waitRelease=true;work=null;
  }
  return true;
 }
 return {step,get view(){return view;}};
}

// New hive saves preserve the route and exposure timer of a freed host.
// Existing saves without this block retain the previous mission population.
const check=ok=>{if(!ok)throw Error('Invalid field host');};
export function writeHosts(cocoons,civilians){
 return cocoons.map(({id,state,near,left,infected})=>{
  const c=civilians.find(c=>c.id==='r'+id);
  const q={id,state,near:!!near,left:Math.max(0,left),infected};
  if(c)q.civilian={x:c.x,y:c.y,z:c.z,hp:c.hp,left:Math.max(0,c.left),safe:c.safe};
  return q;
 });
}
export function readHosts(cocoons,civilians,saved){
 check(Array.isArray(saved)&&saved.length===cocoons.length);
 for(let i=0;i<cocoons.length;i++){
  const k=cocoons[i],q=saved[i];
  check(q&&q.id===k.id&&['dead','held','free'].includes(q.state)&&typeof q.near==='boolean'&&
   typeof q.infected==='boolean'&&Number.isFinite(q.left)&&q.left>=0&&q.left<=150);
  Object.assign(k,{state:q.state,near:q.near,left:q.left,infected:q.infected});
  const c=q.civilian;
  if(k.state!=='free'){check(!c);continue;}
  check(c&&['x','y','z','left','hp'].every(key=>Number.isFinite(c[key])&&Math.abs(c[key])<1e6)&&
   c.hp>=0&&c.hp<=55&&c.left>=0&&c.left<=225&&typeof c.safe==='boolean');
  civilians.push({id:'r'+k.id,x:c.x,y:c.y,z:c.z,yaw:k.yaw,hp:c.hp,follow:c.hp>0,moving:0,
   look:k.look,safe:c.safe,rescued:true,infected:k.infected,left:c.left});
 }
}
