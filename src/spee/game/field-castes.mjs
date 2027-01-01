// FID-06. Combat extends V175 pursuit. Wind-ups commit to a bearing and a
// distance. Once a charge starts it cannot read the target's next position.
import {XX121_CASTES_V162} from '../core/bio-lifecycle.mjs';
import {separation as dist} from './field-contact.mjs';

const facing=(a,b)=>Math.cos(Math.atan2(b.x-a.x,b.z-a.z)-a.yaw);
const live=q=>q&&q.hp>0&&!q.hidden&&!q.gone&&!q.surrendered&&!q.down&&!q.aboard&&!q.extracted;
const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const CHITIN={crusher:[.29,.72],praetorian:[.19,.56],queen:[.11,.44]};
const LEAP={
 runner:[.33,10.8,.58,.86],neomorph:[.24,11.8,.87,.91],facehugger:[.34,9.3,1.42,.61],
 prowler:[.49,11.3,.96,.96],lurker:[.52,10.3,1.02,.92]
};
const RUSH={crusher:[.83,11.8,12,.84],praetorian:[.61,9.3,8.5,.9],queen:[1.03,7.8,8,1.28]};
const attackTypes=new Set(['drone','warrior','runner','queen','crusher','praetorian','facehugger','neomorph','chestburster']);
const allyOf=(a,b)=>(a.spec?.lineage??(a.kind==='neomorph'?'mutant':'hive'))===
 (b.spec?.lineage??(b.kind==='neomorph'?'mutant':'hive'));
const style=e=>e.spec?.style??e.kind;
export const eligibleHost=(q,player,perks)=>q===player?
 !perks.immune&&!player.loader&&!player.vehicle&&!player.latched&&!player.down&&!player.grip:
 !q.synthetic&&q.id!=='alden3'&&live(q);

export function createCasteCombat({mission,site,enemies,player,perks,profiles,floor,roofAt,sees,slide,walk,
 hurtAny,strike,emit,now,reachTo,hull,targets,tools}){
 const enabled=!mission.archiveIsolated&&!mission.avp&&!mission.course&&!site.planetary&&!site.lanes;
 const core=site.broodRoom&&site.rooms.find(m=>m.id===site.broodRoom);
 const applies=e=>enabled&&!e.stalker&&!e.range&&!e.archiveQueen&&(attackTypes.has(e.kind)||e.spec);
 const observed=(e,limit=24)=>dist(e,player)<limit&&sees(e,player);
 const stats={avoided:0,broken:0,stopped:0,interrupted:0};
 let cueAt=0;
 function cue(e,line){
  if(e.hidden||!observed(e)||cueAt>now()&&line!=='shed'&&line!=='release')return;
  cueAt=now()+.68;
  emit('casteCue',{id:e.id,line,x:e.x,z:e.z,machine:!!e.spec?.machine||e.spec?.lineage==='human'});
 }
 function pulse(e,n=11){
  if(e.packAt>now())return;
  e.packAt=now()+4.4;
  for(const q of enemies){
   if(q===e||!live(q)||!q.ai?.tier||!allyOf(e,q)||q.stalker||q.range||dist(q,e)>n||!sees(q,e))continue;
   q.awake=true;
   // Neighbours can commit to the caller's position, never a hidden victim.
   if(!q.visible)q.alert={x:e.x,z:e.z,until:now()+1};
   if(q.rushAt>now())continue;
   q.urge=now()+.92;q.rushAt=now()+4.4;
  }
 }
 function initialise(e){
  if(!applies(e))return;
  const type=style(e),plate=CHITIN[type];
  if(plate)e.shell=e.shellMax=Math.round(e.max*plate[0]);
  if(type==='queen')e.roars=0;
  if(core&&e.kind==='queen'&&e.tag==='obj0'){
   const point=site.points[0];
   // Keep the seeded nest pose only inside the protected central part of
   // the royal chamber. A remote patrol spawn must never put her under a lintel.
   e.anchored=true;
   if(Math.max(Math.abs(e.x-core.x),Math.abs(e.z-core.z))>2||
    site.boxes.some(b=>b.min[0]<e.x+1.12&&b.max[0]>e.x-1.12&&b.min[2]<e.z+1.12&&b.max[2]>e.z-1.12&&b.min[1]<e.y+profiles.queen.height&&b.max[1]>e.y))
    Object.assign(e,{x:core.x,z:core.z,y:floor(core.x,core.z),yaw:Math.atan2(point.x-core.x,point.z-core.z)});
  }
  if(e.spec?.ability==='shed')e.shell=e.shellMax=Math.round(e.max*.09);
 }
 // Only a frontal high shot can hit the crest. Ambiguous blast rays and DOTs
 // have no direction: they never test against the Marine's location by proxy.
 function damage(e,amount,by,kind,height,source){
  if(!applies(e))return amount*(kind==='fire'?1.3:1);
  const type=style(e),clock=now();
  if(type==='warrior'&&e.spec?.ability!=='alarm'&&amount>0)pulse(e);
  if(kind==='fire')return amount*1.3*(e.spec?.flame??XX121_CASTES_V162[e.kind]?.fireSensitivity??1);
  if(kind!=='ballistic'||amount<=0||!source||!(e.shell>0))return amount;
  const front=facing(e,source);
  if(front<.58||!Number.isFinite(height)||height<e.y+profiles[e.kind].height*.34)return amount;
  const blocked=Math.min(e.shell,amount*(CHITIN[type]?.[1]??.36));
  e.shell-=blocked;e.deflectAt=clock;
  if(!e.shell){
   e.crackAt=clock;
   if(by==='player'){stats.broken++;cue(e,'crest');}
  }
  return amount-blocked;
 }
 function stop(e,wait,rest=.19){
  const a=e.casteAction;
  if(!a)return;
  if(a.lift){e.y=floor(e.x,e.z);a.lift=0;}
  e.cool=Math.max(wait,e.cool);
  e.pace=e.moving=0;
  a.phase='recover';a.left=a.span=rest;
 }
 function interrupt(e,why='stun'){
  const a=e.casteAction;
  if(!a)return;
  if(a.phase!=='recover'){
   if(why==='stun')stats.interrupted++;
   stop(e,.71);
   emit('casteStop',{id:e.id,move:a.move,why,x:e.x,z:e.z});
  }
  e.casteAction=null;
 }
 function begin(e,t,move,delay,range=0,speed=0,extra={}){
  const q=hull(e,t)??t,yaw=Math.atan2(q.x-e.x,q.z-e.z);
  e.yaw=yaw;e.pace=e.moving=e.attack=0;
  e.casteAction={move,phase:'windup',left:delay,span:delay,range,speed,yaw,
   target:t===player?'player':t.id,dx:Math.sin(yaw),dz:Math.cos(yaw),travel:0,lift:0,...extra};
  emit('casteStart',{id:e.id,move,x:e.x,z:e.z});
  if(move!=='rake'&&move!=='juke')cue(e,move);
  return true;
 }
 // Once the guard has fallen or the chamber is breached the anchor tears
 // permanently. A checkpoint discards the wind-up, never reinstalls the anchor.
 function guard(e,t,td,dt){
  if(e.anchored){
   e.moving=e.pace=0;
   const safe=e.hp===e.max&&!(t&&td<11.5&&e.visible&&sees(e,t));
   if(safe&&enemies.some(q=>q!==e&&q.tag===e.tag&&live(q)))return true;
   e.anchored=false;e.awake=true;
   return begin(e,e.visible&&t?t:site.points[0],'release',1.04);
  }
  if(t&&(e.visible&&sees(e,t)||td<3.6))return false;
  // A 4.4 m capsule cannot enter the adjacent 2.5 m passages. Do not send it
  // on a path through their lintels or turn it towards an unseen target.
  if(dist(e,core)>.65)walk(e,'brood',core.x,core.z,profiles[e.kind].speed*.65,dt);
  else e.moving=e.pace=0;
  return true;
 }
 function findTarget(a){
  const q=a.target==='player'?player:targets().find(t=>t.id===a.target)??enemies.find(t=>t.id===a.target);
  return q===player?player.down||player.health<=0?null:q:live(q)?q:null;
 }
 function shove(e,q,power){
  if(!power||q.vehicle||q.loader||q.grip||q.climb||q===player&&player.down||q.down||q.hp<=0)return;
  const n=dist(q,e);
  if(n<.005)return;
  const dx=(q.x-e.x)/n,dz=(q.z-e.z)/n;
  // Same capsule solver as movement, in short steps up to a wall or a hatch.
  for(let d=0;d<power;d+=.14){
   const h=Math.min(.14,power-d),x=q.x,z=q.z;
   if(Math.abs(floor(x+h*dx,z+h*dz)-floor(x,z))>.32)break;
   slide(q,h*dx,h*dz);
   if(Math.hypot(q.x-x,q.z-z)<h*.7)break;
  }
 }
 function contact(e,q,a,multiplier=1,force=0){
  if(!q||!sees(e,q,false)||q===player&&player.down)return false;
  const p=profiles[e.kind];
  if(p.latch){
   if(!eligibleHost(q,player,perks))return false;
   strike(e,q,p);
  }else{
   hurtAny(q,p.damage*multiplier,e);
   shove(e,q,force);
   if(style(e)==='warrior'&&e.spec?.ability!=='alarm')pulse(e);
  }
  e.attack=.41;
  emit('casteHit',{id:e.id,target:q===player?'player':q.id,move:a.move,x:e.x,z:e.z});
  return true;
 }
 function miss(e,a,wall){
  if(a.target==='player'&&a.move!=='juke'){
   if(wall)stats.stopped++;else stats.avoided++;
  }
  emit('casteStop',{id:e.id,move:a.move,why:wall?'wall':'miss',x:e.x,z:e.z});
  stop(e,wall?1.38:1.04,wall?.96:.61);
 }
 function advance(e,dt){
  const a=e.casteAction;
  if(!a)return false;
  const p=profiles[e.kind],type=style(e),heavy=a.move==='charge';
  if(a.phase==='recover'){
   a.left-=dt;if(a.left<=0)e.casteAction=null;
   return true;
  }
  e.yaw=a.yaw;
  if(a.phase==='windup'){
   a.left-=dt;
   if(a.left>0)return true;
   const q=findTarget(a);
   if(a.move==='call'||a.move==='release'){
    pulse(e,20);
    if(a.move==='call')e.roars++;
    e.attack=.43;
    emit('hiveCry',{id:e.id,x:e.x,z:e.z});
    stop(e,a.move==='call'?.85:.47,a.move==='call'?.58:.41);return true;
   }
   if(a.move==='sweep'){
    let hit=false;
    const set=targets();
    if(q?.ai&&!set.includes(q))set.push(q);
    for(const t of set){
     const surface=hull(e,t)??t;
     if(reachTo(e,t)>p.reach+.49||facing(e,surface)<-.4||Math.abs((t.y??0)-e.y)>2)continue;
     hit=contact(e,t,a,t===q?1:.64,.74)||hit;
    }
    if(!hit)miss(e,a,false);else stop(e,1.42,.49);
    e.attack=.43;return true;
   }
   if(a.move==='rake'){
    e.attack=.43;
    const mounted=q?.vehicle||q?.loader;
    if(q&&reachTo(e,q)<=p.reach+.24&&(mounted||facing(e,q)>.18)&&contact(e,q,a))stop(e,.94);
    else miss(e,a,false);
    return true;
   }
   a.phase='active';a.left=a.span=a.speed>0?a.range/a.speed:0;
   if(tools?.release(e,a,q))return true;
   emit('casteMove',{id:e.id,move:a.move,x:e.x,z:e.z});
  }
  if(a.phase!=='active')return true;
  if(tools?.ongoing(e,a,dt))return true;
  const length=Math.min(a.range-a.travel,dt*a.speed);
  const radius=heavy?(type==='queen'?.66:.51):p.latch?.14:.32;
  const h=Math.max(radius*2,Math.min(2.42,p.height*.92));
  const leap=a.move==='leap'||a.move==='latch';
  const victim=findTarget(a);
  for(let d=0;d<length-1e-8;d+=.15){
   const step=Math.min(.15,length-d),x=e.x,z=e.z;
   const k=cap((a.travel+step)/a.range,0,1),base=floor(x,z),next=floor(x+step*a.dx,z+step*a.dz);
   a.lift=leap?4*k*(1-k)*a.arc:0;
   const top=roofAt(x+step*a.dx,z+step*a.dz);
   if(Math.abs(next-base)>.35||a.lift>0&&next+a.lift+h>=top-.04){miss(e,a,true);return true;}
   e.y=base+a.lift;
   slide(e,step*a.dx,step*a.dz,radius,h);
   const along=(e.x-x)*a.dx+(e.z-z)*a.dz;
   a.travel+=step;
   e.y=floor(e.x,e.z)+a.lift;
   a.left=(a.range-a.travel)/a.speed;
   if(a.move!=='juke'){
    // A Marine who steps in the way takes the impact. No turn towards the
    // target after launch and no transfer through a closing door.
    const candidates=victim?.ai?[...targets(),victim]:targets();
    for(const t of candidates){
     const body=hull(e,t)??t,D=reachTo(e,t);
     if(D>(a.width??.8)||(D>.16&&facing(e,body)<-.2)||Math.abs((t.y??0)-base)>1.1&&!t.vehicle||
        p.latch&&(k<.42||!eligibleHost(t,player,perks)))continue;
     if(contact(e,t,a,heavy?1.07:1,heavy?1.08:a.force??0)){stop(e,heavy?1.58:a.chain?.36:1.18,heavy?.75:a.chain?.16:.46);return true;}
    }
   }
   if(along<step*.76){miss(e,a,true);return true;}
  }
  e.pace=a.speed;e.moving=1;
  if(a.travel>=a.range-.00001){
   if(a.move==='juke')stop(e,.24,.14);
   else miss(e,a,false);
  }
  return true;
 }

 function choose(e,t,td,dt){
  if(!applies(e)||!t||e.climb>.02||e.hidden)return false;
  const type=style(e),p=profiles[e.kind],clock=now();
  // A frightened, wounded queen can cry for help while disengaging.
  // Never trade a direct hit on a vehicle or a break in sight for this cue.
  const call=type==='queen'&&e.cool<=0&&td<16&&e.roars<(e.hp<=.32*e.max?2:e.hp<=.67*e.max?1:0);
  if(e.fear>clock&&!call)return false;
  // At point blank an existing grip against an occupied vehicle is already
  // resolved by the plate simulation. It must not be delayed by a charge.
  if(t===player&&(player.vehicle||player.loader)&&td<=p.reach)return false;
  // When the two bodies are already touching, the ordinary claw resolves at
  // contact. A leap or a new charged swing would have to start inside the victim.
  if(!p.latch&&!p.ranged&&!e.spec&&(td<.56||t.ai&&td<=p.reach))return false;
  const seen=e.visible||td<2.4;
  if(type==='praetorian'&&(!seen||td>6.2)&&e.awake){
   const royal=enemies.find(q=>style(q)==='queen'&&live(q)&&allyOf(e,q)&&dist(e,q)<17);
   if(royal&&dist(e,royal)>5&&(!seen||dist(t,royal)>6)){
    walk(e,'guard'+royal.id,royal.x,royal.z,p.speed,dt);return true;
   }
  }
  if(!seen||!sees(e,t))return false;
  if(e.spec&&tools?.choose(e,t,td,dt,{begin,stop,cue,pulse}))return true;
  if(type==='queen'&&e.cool<=0){
   if(call)return begin(e,t,'call',.73);
   if(td<=p.reach+.18)return begin(e,t,'sweep',e.roars===2?.55:.72);
  }
  const watched=t===player&&facing(t,e)>.94&&player.torch;
  if(type==='drone'&&watched&&player.aiming&&!player.firing&&td>4&&td<9.5&&
     !(clock-e.hurtAt<.85)&&!(e.regroup>clock)&&!(e.urge>clock)&&!(e.feintAt>clock)){
   const yaw=Math.atan2(t.x-e.x,t.z-e.z),flank=yaw+(Number(e.id.slice(1))%2?1.95:-1.95);
   e.feintAt=clock+5.4;
   return begin(e,t,'juke',.04,1.35,4.35,{dx:Math.sin(flank),dz:Math.cos(flank)});
  }
  if(e.cool>0||e.attack>.02)return false;
  if(RUSH[type]&&!(e.chargeAt>clock)&&td>p.reach+.55&&td<RUSH[type][2]+.16){
   const [delay,speed,limit,width]=RUSH[type];
   e.chargeAt=clock+(type==='queen'?7:5.7);
   return begin(e,t,'charge',delay,Math.min(limit,td+1.68),speed,{width});
  }
  if(LEAP[type]&&e.spec?.ability!=='repeat'&&!site.zeroG&&!site.underwater&&!(e.leapAt>clock)){
   const latch=p.latch,range=latch?3.9:type==='runner'?5.3:6.4;
   if(latch&&!eligibleHost(t,player,perks))return true;
   if(td<=range&&(td>.8||latch)){
    if(type==='runner'&&watched&&td>3.1&&!(e.feintAt>clock)){
     const yaw=Math.atan2(t.x-e.x,t.z-e.z)+(Number(e.id.slice(1))%2?1.47:-1.47);
     e.feintAt=clock+4;
     return begin(e,t,'juke',.06,1.32,5.6,{dx:Math.sin(yaw),dz:Math.cos(yaw)});
    }
    const [delay,speed,arc,width]=LEAP[type];
    e.leapAt=clock+(latch?2.45:type==='neomorph'?2.9:4.2);
    return begin(e,t,latch?'latch':'leap',delay,Math.max(latch?.4:1,td+(latch?.09:.47)),speed,{arc,width});
   }
  }
  if(td<=p.reach+(t.look!==undefined?.2:0)&&!p.ranged&&!p.latch)
   return begin(e,t,'rake',RUSH[type]?.34:type==='neomorph'?.14:.21);
  return false;
 }
 function lintel(e){
  if(!enabled||e.kind!=='praetorian'||mission.id!=='ch12-long-frontier')return;
  let d=Infinity;
  for(const hatch of site.doors)d=Math.min(d,dist(e,hatch));
  e.bow=cap((3.55-d)/1.34,0,1);
  e.crouch=e.bow>.5;
 }
 function pace(e){
  if(!applies(e))return 1;
  return (e.urge>now()?1.28:e.shed?1.18:1)*(e.roars===2?1.19:e.roars===1?1.09:1);
 }
 return {initialise,damage,advance,guard,choose,interrupt,pace,stats,stop,pulse,cue,lintel};
}
