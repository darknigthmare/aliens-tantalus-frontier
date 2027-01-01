// V175 · physical sentries, independent security teams and competing hostile factions.
import {stepEnemyUnit} from '../core/xeno-ai.mjs';
import {clearLine} from './site.mjs';
import {separation as dist} from './field-contact.mjs';

const soldier=e=>e.kind==='pirate'||e.kind==='merc'||e.spec?.lineage==='human';
const organism=e=>e.ai?.tier&&['drone','warrior','runner','praetorian','neomorph','bigchap'].includes(e.kind);
const active=e=>e.hp>0&&!e.gone&&!e.hidden&&!e.surrendered&&!e.range;
const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const facing=(a,b)=>Math.cos(bearing(a,b)-a.yaw);
const cap=v=>Math.max(0,Math.min(1,v));
const weapon=e=>e.kind==='merc'?'m41a_pulse_rifle':'m37a2_shotgun';
const round=n=>Math.round(n*100)/100;
const duck=e=>e.crouch?.34:0;
const point=e=>({x:e.x,y:e.mid??(e.y??0)+1.16-duck(e),z:e.z});
const eye=e=>(e.y??0)+1.46-duck(e);
const upp=e=>e.unit==='upp';
const commando=e=>upp(e)||e.kind==='merc'||!!e.spec?.rifle;
const anchor=(a,b,p)=>{
 const x=b.x-a.x,z=b.z-a.z;
 return cap(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1));
};
function across(a,b,p,width){
 const k=anchor(a,b,p);
 return k>.01&&k<.99&&Math.hypot(a.x+(b.x-a.x)*k-p.x,a.z+(b.z-a.z)*k-p.z)<width;
}

export function createFieldEnemies({mission,player,site,enemies,mates,civilians,nav,state,gear,
 now,floor,sees,walk,disrupted,interference,audible,hurtAny,receiver,emit,cast,random,makeNoise}){
 const canFight=!mission.archiveIsolated&&!mission.avp&&!mission.course&&!site.lanes;
 const obscurants=[],canisters=[];
 let radioAt=-1,maskAt=-1,throwAt=-1,serial=0,wrestle=null,action=null;
 const unit=e=>soldier(e)?mission.id.endsWith(':upp_raider')&&e.kind==='pirate'?'upp':e.kind==='merc'||e.spec?.lineage==='human'?'wy':'security':e.kind==='joe'?'joe':e.spec?.machine?'machine':null;
 // The occupied M577 is the target itself. Use the nearest exposed plate, never the driver behind its solids.
 function hull(e,t){
  if(!site.m577Cargo||t!==player||!player.vehicle)return null;
  let best=Infinity,at=null;
  for(let i=site.boxes.length;i--;){
   const b=site.boxes[i];
   if(b.owner!=='cargo-apc')continue;
   const near=(k,v)=>Math.max(b.min[k],Math.min(b.max[k],v));
   const x=near(0,e.x),z=near(2,e.z),mid=near(1,eye(e)),d=Math.hypot(e.x-x,e.z-z,eye(e)-mid);
   if(d>=best)continue;
   const k=Math.min(1,.03/(d||1));
   best=d;
   at={x:x+(e.x-x)*k,z:z+(e.z-z)*k,mid:mid+(eye(e)-mid)*k};
  }
  return at;
 }
 const inEarshot=(e,d)=>dist(player,e)<audible(d)*(clearLine(site,e,player)?1:.46);
 const nearby=(e,n)=>enemies.filter(q=>q!==e&&active(q)&&q.unit===e.unit&&dist(q,e)<n);
 const talks=e=>commando(e)&&!disrupted(e)&&!interference().radioBlocked;
 function signal(e,line,urgent=false){
  if(now()<radioAt&&!urgent)return;
  const radio=talks(e)&&!disrupted(player)&&dist(player,e)<27&&(player.tracker||receiver());
  if(!radio&&!inEarshot(e,14)&&!urgent)return;
  e.talkingAt=now();
  emit('enemyCall',{id:e.id,x:e.x,z:e.z,unit:e.unit,line,radio});
  radioAt=now()+2.85;
 }
 function obscured(a,b){
  if(!obscurants.length||dist(a,b)<1.9)return false;
  return obscurants.some(p=>{
   const k=anchor(a,b,p),n=(a.y??0)+((b.y??0)-(a.y??0))*k;
   return Math.abs(n-p.y)<2.1&&Math.hypot(a.x+(b.x-a.x)*k-p.x,a.z+(b.z-a.z)*k-p.z)<p.radius;
  });
 }
 // Test perception on candidates, prioritising the closest visible threat rather than an unseen bystander.
 function choose(e,targets,previous,range){
  if(!canFight||e.range||!soldier(e)&&!organism(e)&&e.kind!=='joe'&&!e.spec?.machine)return null;
  if(e.think>0){
   if(!e.focus)return previous;
   const t=e.focus==='player'?(targets.includes(player)?player:null):targets.find(q=>q.id===e.focus)??enemies.find(q=>q.id===e.focus&&active(q));
   if(!t)e.visible=false;
   return t??previous;
  }
  let best=null,score=Infinity;
  function consider(q,weight){
   const d=dist(q,e),r=range*(q.crouch?.55:1)*(q===player&&!q.torch&&site.env!=='surface'?.74:1);
   if(d>r||d*weight>=score||(!e.awake&&d>7&&facing(e,q)<.08)||!sees(e,q))return;
   best=q;score=d*weight;
  }
  if(!(e.blinded>now())){
   for(const q of targets)consider(q,q===player?1:1.15);
   if(e.kind!=='joe')for(const q of enemies)if(q!==e&&active(q)&&
     (soldier(e)&&organism(q)||organism(e)&&soldier(q)))consider(q,soldier(e)?.68:.94);
  }
  e.focus=best===player?'player':best?.id??null;
  return best??previous;
 }
 function warn(e,t){
  if(!talks(e))return;
  for(const other of nearby(e,18)){
   if(!talks(other)||other.visible)continue;
   other.awake=true;
   other.memory={x:t.x,z:t.z,until:now()+5};
  }
 }
 function lower(e,reason){
  if(!active(e))return;
  Object.assign(e,{surrendered:true,awake:false,visible:false,attack:0,crouch:false,focus:null,
   throwing:null,cover:null,pullback:null,burst:0,moving:0,pace:0,net:0,stun:0,blinded:0,granted:reason==='truce'});
  e.ai={...e.ai,mode:'retreat_surrender',inCover:false};
  if(e.granted)state.truce++;else state.spared++;
  emit('surrender',{id:e.id,reason,x:e.x,z:e.z,unit:e.unit});
 }
 // Retain the core armour and gas model. A head hit must be measured from the real projectile.
 function wound(e,amount,by,kind,height){
  const u=e.ai,joe=e.kind==='joe',head=joe&&kind==='ballistic'&&height>=e.y+1.54&&height<=e.y+1.9;
  if(joe&&kind==='fire'&&amount<12)return;
  if(e.spec?.machine){
   const casing=kind==='ballistic'&&!e.shed?1-u.ballisticArmor:1;
   const impact=kind==='electric'?1.38:kind==='gas'?0:kind==='fire'?.67:casing;
   e.hp=u.hp=Math.max(0,e.hp-amount*impact);return;
  }
  const bullet=kind==='ballistic'&&!head;
  const profile=stepEnemyUnit({...u,hp:e.hp,maxHp:e.max},.05,{
   incomingDamage:amount*(head?1.38:1),damageKind:bullet?'ballistic':kind==='gas'?'gas':'thermal',
   visibleTarget:e.visible,coverAvailable:!!e.cover});
  e.hp=profile.hp;
  if(head){e.headAt=now();emit('synthHit',{id:e.id,x:e.x,z:e.z});}
  if(!soldier(e)||!canFight){e.ai=profile;return;}
  if(upp(e))profile.morale=round((u.morale*2+profile.morale)/3);
  e.ai=profile;
  if(e.surrendered)e.awake=false;
  if(e.hp<=0){
   if(e.surrendered){
    const counted=e.granted?'truce':'spared';
    state[counted]=Math.max(0,state[counted]-1);
   }
   if(upp(e)&&['player','squad','turret'].includes(by))state.uppLoss++;
   for(const q of nearby(e,10))if(sees(q,e))q.ai.morale=cap(q.ai.morale-(upp(q)?.09:q.kind==='merc'?.2:.4));
  }else if(by==='player')e.lastStrike=now();
 }
 function pressure(from,d,length){
  if(!canFight||length<.45)return;
  for(const e of enemies){
   if(!active(e)||!soldier(e))continue;
   const x=e.x-from[0],y=e.mid-from[1],z=e.z-from[2],at=x*d[0]+y*d[1]+z*d[2];
   if(at<=0||at>length+.06||Math.hypot(x-d[0]*at,y-d[1]*at,z-d[2]*at)>1.25)continue;
   e.pinnedFire=(e.pressured>now()?e.pinnedFire:0)+1;e.pressured=now()+1.6;
   if(e.pinnedFire>1)e.ai.morale=cap(e.ai.morale-(upp(e)?.018:commando(e)?.045:.1));
  }
 }
 function coverPoint(e,t){
  const boxes=[];
  for(const b of site.boxes){
   if(b.max[1]<e.y+1.12||b.min[1]>e.y+.65)continue;
   const x=Math.min(b.max[0],Math.max(b.min[0],e.x)),z=Math.min(b.max[2],Math.max(b.min[2],e.z));
   const d=Math.hypot(e.x-x,e.z-z);
   if(d<5)boxes.push({b,d});
  }
  boxes.sort((a,b)=>a.d-b.d);
  const cell=p=>{const i=nav.snap(p.x,p.z);return i<0?null:nav.center(i);};
  const exposed=(q,y)=>clearLine(site,t,q,{y0:eye(t),y1:e.y+y});
  for(const {b} of boxes.slice(0,7)){
   for(const [a,s] of [[0,2],[2,0]]){
    const axis=a?'z':'x',cross=s?'z':'x';
    const far=t[axis]<(b.min[a]+b.max[a])*.5?b.max[a]+.65:b.min[a]-.65;
    for(const dir of [-1,1]){
     const edge=dir<0?b.min[s]:b.max[s],hide=cell({[axis]:far,[cross]:edge-dir*.48});
     if(!hide||dist(e,hide)>5.5||dist(t,hide)<3||!clearLine(site,e,hide,{y0:e.y+.67,y1:e.y+.67})||exposed(hide,.98))continue;
     const peek=exposed(hide,1.43)?hide:cell({[axis]:far,[cross]:edge+dir*.94});
     if(!peek||dist(hide,peek)>2.6||!exposed(peek,1.43)||!clearLine(site,hide,peek))continue;
     return {hide,peek,until:now()+5.2};
    }
   }
  }
  return null;
 }
 function routeAway(e,t){
  let q=null,best=Infinity;
  const dir=bearing(t,e);
  for(const turn of [0,.75,-.75,1.18,-1.18]){
   const i=nav.snap(e.x+Math.sin(dir+turn)*4.7,e.z+Math.cos(dir+turn)*4.7);
   if(i<0)continue;
   const v=nav.center(i),d=dist(e,v);
   if(d<1||d>=best||!clearLine(site,e,v)||dist(t,v)<dist(e,t)+1.5)continue;
   q=v;best=d;
  }
  return q;
 }
 function think(e,t,td,heard){
  const clock=now(),seen=e.visible&&!!t,human=soldier(e);
  if(seen||heard)e.memory={x:seen?t.x:heard[0],z:seen?t.z:heard[2],until:clock+14};
  if(e.spec?.machine){e.ai.mode=seen?'advance_relentless':'patrol';return;}
  const isolated=human&&seen&&!nearby(e,8).some(q=>sees(e,q));
  const threat=seen&&t===player&&player.aiming&&facing(player,e)>.956&&td<7.5;
  const periphery=threat&&mates.some(m=>m.hp>0&&!m.down&&!m.aboard&&!m.extracted&&dist(m,e)<9&&sees(m,e));
  const pressed=e.pressured>clock&&e.pinnedFire>1;
  let ai=stepEnemyUnit({...e.ai,hp:e.hp,maxHp:e.max},.25,{visibleTarget:seen,
   outnumbered:periphery&&isolated&&!upp(e),coverAvailable:!!e.cover});
  e.ai=ai;
  if(!canFight||e.kind==='yautja')return;
  if(!human){
   if(e.kind==='joe'&&seen&&(e.warningAt??0)<=clock){
    signal(e,td<4?'stop':'compliance');e.warningAt=clock+12;
   }
   return;
  }
  if(!seen){e.contactAt=null;return;}
  if((e.warnAt??0)<=clock){
   warn(e,t);signal(e,organism(t)?'hostile':upp(e)?'standDown':'contact');
   e.warnAt=clock+8;
  }
  const dark=site.dark&&!player.torch,shocked=organism(t)&&td<10;
  if(dark||shocked||threat&&isolated){
   const stress=(dark?.055:0)+(shocked?.112:0)+(threat&&isolated?.041:0);
   ai.morale=round(cap(ai.morale-stress*(upp(e)?.24:commando(e)?.6:1)));
  }
  if(ai.morale<=.19&&threat&&(!commando(e)||isolated||periphery)){
   lower(e,'fear');return;
  }
  if(!e.pullback&&clock>(e.rallyAt??0)&&
    (ai.morale<=.27||!commando(e)&&(shocked||dark&&ai.morale<.72))){
   const to=routeAway(e,t);
   if(to){
    e.pullback={...to,until:clock+2.25};e.rallyAt=clock+6;e.cover=null;
    ai.mode='retreat_surrender';signal(e,'fallBack');return;
   }
  }
  if(!e.cover&&!e.pullback&&clock>(e.coverAt??0)&&td>3.5&&
     (pressed||clock-(e.hurtAt??-5)<.8||ai.hp<ai.maxHp*.62||commando(e)&&td>7)){
   e.cover=coverPoint(e,t);e.coverAt=clock+(e.cover?7:2);
   if(e.cover){ai.mode='take_cover';signal(e,'cover');}
  }
  // One canister per soldier. The team shares a cooldown, allowing a route out and time to turn away.
  if(e.kind==='merc'&&!(e.thrown>0)&&!e.throwing&&clock>throwAt&&td>5.5&&td<14&&
    !e.pullback&&!site.zeroG&&!site.underwater&&!site.airless&&t===player){
   e.contactAt??=clock;
   if(clock-e.contactAt<1.6||e.crouch||e.attack>.1)return;
   const kind=pressed||e.hp<e.max*.76||Number(e.id.slice(1))%2===0?'smoke':'flash';
   e.throwing={kind,x:t.x,z:t.z,at:clock+.62};throwAt=clock+12;
   signal(e,kind,true);
  }
 }
 function launch(e){
  const q=e.throwing;
  e.throwing=null;e.thrown=1;e.cool=.72;e.attack=.32;
  const span=q.kind==='smoke'?1.32:1.04;
  const p={id:'hostile'+serial++,kind:q.kind,x:e.x,y:e.y+1.42,z:e.z,vx:(q.x-e.x)/span,
   vz:(q.z-e.z)/span,vy:2.55,life:.97};
  canisters.push(p);
  emit('enemyThrow',{id:e.id,kind:q.kind,x:e.x,z:e.z});
 }
 function detonate(q){
  const x=q.x,z=q.z,y=q.y;
  let glare=0;
  if(q.kind==='smoke'){
   if(obscurants.length>=3)obscurants.shift();
   obscurants.push({x,y,z,at:now(),radius:.16,life:6.7,id:q.id});
  }else{
   const strength=t=>{
    const d=dist(q,t);
    if(d>=7||!clearLine(site,q,t,{y0:y+.17,y1:eye(t)}))return 0;
    return cap(1-d/7)*(.17+.83*cap((facing(t,q)+.3)*.95));
   };
   glare=strength(player)*(gear.eyes==='goggles'?.5:1);
   player.dazzle=Math.max(player.dazzle??0,glare);
   for(const e of enemies)if(active(e)&&e.kind!=='joe'&&!e.spec?.machine){
    const n=strength(e);
    if(n>.2){e.blinded=now()+n*1.6;e.visible=false;e.cool=Math.max(e.cool,n);}
   }
  }
  emit('enemyCanister',{x,y,z,id:q.id,kind:q.kind,glare});
  makeNoise(x,z,q.kind==='flash'?27:8);
 }
 function step(dt){
  if(player.dazzle>0)player.dazzle=Math.max(0,player.dazzle-dt*.72);
  for(let i=obscurants.length;i--;){
   const q=obscurants[i];
   q.life-=dt;q.radius=2.65*cap((now()-q.at)*1.5)*cap(q.life);
   if(q.life<=0)obscurants.splice(i,1);
  }
  for(let i=canisters.length;i--;){
   const q=canisters[i];q.life-=dt;
   if(!q.rest){
    const from=[q.x,q.y,q.z],delta=[q.vx*dt,(q.vy-dt*4.9)*dt,q.vz*dt],length=Math.hypot(...delta);
    const dir=delta.map(a=>a/length),limit=cast(from,dir,length+.045);
    const travel=Math.max(0,Math.min(limit-.045,length));
    q.x+=dir[0]*travel;q.y+=dir[1]*travel;q.z+=dir[2]*travel;q.vy-=9.8*dt;
    if(limit<length+.044){
     if(dir[1]<-.1&&q.y<floor(q.x,q.z)+.16)q.rest=true;
     else{q.vx*=-.2;q.vz*=-.2;q.vy=Math.min(0,q.vy);}
    }
   }
   if(q.life<=0){detonate(q);canisters.splice(i,1);}
  }
  if(wrestle){
   const e=wrestle.e;
   if(!active(e)||player.health<=0||player.latched||player.down||e.net>0||e.stun>0||
      disrupted(e)||e.blinded>now()||dist(e,player)>1.9||player.vehicle||!sees(e,player,false))release(false);
   else if(now()>=wrestle.until){hurtAny(player,19,e);release(false);}
  }
 }
 function release(escaped){
  const e=wrestle.e;e.grabbing=false;e.cool=2.8;
  if(escaped){e.stun=Math.max(e.stun??0,1.26);emit('breakFree',{x:e.x,z:e.z});}
  player.grabbedBy=null;wrestle=null;action=null;player.use=0;
  if(player.prompt==='escapeHold')player.prompt=null;
 }
 function seize(e,t){
  if(!canFight||e.kind!=='joe'||t!==player||wrestle||player.vehicle||player.loader||player.grip||player.carry||
     player.climb||player.latched||player.down||player.choosing||e.nextHold>now())return false;
  wrestle={e,until:now()+2.85};
  e.nextHold=now()+9;e.grabbing=true;e.cool=3;player.grabbedBy=e.id;
  signal(e,'hold',true);
  return true;
 }
 function advance(e,dt,sp){
  if(!canFight||!e.unit)return false;
  const clock=now(),t=e.focus==='player'?player:enemies.find(q=>q.id===e.focus);
  if(e.grabbing){if(dist(e,player)>.79)walk(e,'grip'+e.id,player.x,player.z,1.9,dt);else e.moving=e.pace=0;e.yaw=bearing(e,player);return true;}
  if(!soldier(e))return false;
  if(e.throwing){
   if(clock>=e.throwing.at)launch(e);
   e.moving=e.pace=0;return true;
  }
  if(upp(e)&&action?.kind==='parley'&&player.holstered&&
    (e===action.e||dist(e,action.e)<11&&(talks(e)&&talks(action.e)||sees(e,action.e)))){
   e.parleyUntil=clock+.12;e.attack=e.pace=e.moving=0;return true;
  }
  if(e.pullback){
   if(clock>e.pullback.until||dist(e,e.pullback)<.7)e.pullback=null;
   else{
    walk(e,'egress'+e.id,e.pullback.x,e.pullback.z,sp*1.32,dt);e.ai.mode='retreat_surrender';return true;
   }
  }
  if(e.cover){
   const c=e.cover,wait=(c.arrival??clock)+1.2;
   if(clock>c.until||e.visible&&t&&dist(e,t)<2.8){e.cover=null;e.crouch=false;}
   else{
    const hiding=clock<wait;
    const goal=hiding?c.hide:c.peek;
    e.crouch=hiding&&dist(e,c.hide)<1;
    e.ai.mode=hiding?'take_cover':'suppress';
    e.ai.inCover=e.crouch;
    if(dist(e,goal)>.36){walk(e,'shield'+e.id+(hiding?'hide':'peek'),goal.x,goal.z,sp*1.36,dt);return true;}
    c.arrival??=clock;e.pace=e.moving=0;
    if(hiding||!e.visible)return true;
   }
  }
  if(upp(e)&&!e.visible&&!e.memory){
   const leader=enemies.find(q=>upp(q)&&active(q));
   if(leader&&leader!==e){
    const n=Number(e.id.slice(1)),yaw=leader.yaw+Math.PI+(n%2?.62:-.62);
    const x=leader.x+Math.sin(yaw)*(n%3+1.45),z=leader.z+Math.cos(yaw)*(n%3+1.45);
    if(Math.hypot(x-e.x,z-e.z)>.94)walk(e,'pair'+e.id,x,z,1.45,dt);
    else e.moving=e.pace=0;
    return true;
   }
  }
  return false;
 }
 function shoot(e,t,p){
  const d=dist(e,t),rifle=commando(e);
  const from=[e.x,e.y+1.41-duck(e),e.z],at=point(hull(e,t)??t);
  const dx=at.x-e.x,dy=at.y-from[1],dz=at.z-e.z,L=Math.hypot(dx,dy,dz);
  // A stale sighting cannot produce a bullet through a closing hatch, a teammate or a prisoner.
  if(L<.001||cast(from,[dx/L,dy/L,dz/L],L)<L-.001||obscured(e,t))return;
  for(const q of [...enemies,...civilians])if(e!==q&&t!==q&&q.hp>0&&!q.hidden&&
    (q.surrendered||q.unit===e.unit||q.look!==undefined)&&across(e,t,q,.43))return;
  const chance=cap(.78-d*(rifle?.018:.028)-(t.crouch?.17:0)-(t.moving>.6?.13:0)-(e.pressured>now()?.18:0));
  const hit=random()<Math.max(.09,chance);e.pitch=Math.atan2(dy,d);
  e.burst=rifle?(e.burst??0)+1:0;
  if(e.burst>=3)e.burst=0;
  e.cool=e.burst?.128:rifle?1.46+random()*.72:1.04+random()*.66;
  e.attack=.35;e.firedAt=now();
  const to=[at.x,at.y,at.z];
  if(!hit){
   const angle=bearing(e,t),drift=(random()<.5?1:-1)*(.38+random()*.46);
   to[0]+=Math.cos(angle)*drift;to[2]-=Math.sin(angle)*drift;to[1]+=.14;
   const v=to.map((a,i)=>a-from[i]),len=Math.hypot(...v),direction=v.map(x=>x/len);
   const max=cast(from,direction,len);
   for(let i=0;i<3;i++)to[i]=from[i]+direction[i]*max;
   if(t===player&&now()>maskAt){player.pinnedUntil=now()+.72;maskAt=now()+1.2;}
  }
  emit('enemyShot',{id:e.id,from,to,hit,kind:e.kind,weapon:rifle?'m41a_pulse_rifle':weapon(e)});
  if(hit)hurtAny(t,p.damage*(rifle?.53:1)*(1+random()*.4),e);
 }
 function interact(dt,input,free){
  if(!canFight)return false;
  let e=wrestle?.e,kind='escapeHold',seconds=gear.strap==='knife'?.58:.93;
  if(!e&&free&&!player.vehicle&&!player.loader&&!player.carry&&Math.abs(player.pitch)<.69){
   let best=Infinity;
   for(const q of enemies){
    if(!soldier(q)||!active(q)||facing(player,q)<.97)continue;
    const d=dist(q,player);
    if(d>=best||d>9||!sees(player,q))continue;
    if(d<2.1&&(q.net>0||q.stun>0)){kind='takePrisoner';seconds=.78;}
    else if(upp(q)&&player.holstered&&now()-(q.lastStrike??-9)>4){kind='parley';seconds=1.64;}
    else if(player.aiming&&d<6.2&&!upp(q)&&q.ai.morale<(commando(q)?.47:.8)){
     kind='standDown';seconds=commando(q)?1.32:.78;
    }else continue;
    best=d;e=q;
   }
  }
  if(!e){action=null;return false;}
  if(!action||action.e!==e||action.kind!==kind)action={e,kind,progress:0};
  const held=input.use&&!input.fire;
  action.progress=cap(action.progress+(held?dt:-dt*2)/seconds);
  player.useNeed=seconds;player.use=action.progress*seconds;player.prompt=kind;
  if(!wrestle)player.point={x:e.x,y:e.mid,z:e.z};
  if(action.progress>=1){
   if(wrestle)release(true);
   else{
    lower(e,kind==='parley'?'truce':kind);
    if(kind==='parley')for(const q of nearby(e,11))if(talks(e)&&talks(q)||sees(e,q))lower(q,'truce');
    emit('checkpoint',{reason:'prisoner'});action=null;player.use=0;player.prompt=null;
   }
  }
  return true;
 }
 return {canFight,hull,choose,unit,wound,think,pressure,advance,shoot,seize,interact,step,obscured,canisters,obscurants};
}
