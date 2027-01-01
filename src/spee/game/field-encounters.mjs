// Physical demonstrators for the C-02 chamber. All salvos, drops and warning
// beams use the same clipping query as the Marine's flame and the hostile rifle.
import {separation as dist} from './field-contact.mjs';
const cap=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const ally=q=>q.hp>0&&!q.hidden&&!q.surrendered&&!q.down;
const offset=(p,h)=>[p.x,p.y+h,p.z];
const lines=new Set(['beam','burst','link','torch','control','arc']);
const missiles=new Set(['spit','bomb','mist']);
const nozzle=(e,p)=>offset(e,p.spec.muzzleY);
const dot2=(a,b)=>a.dx*(b.x-a.x)+a.dz*(b.z-a.z);

export function createDrillActions({player,enemies,profiles,hostiles,cast,floor,now,emit,walk,hurtPlayer,castes,sees,pools}){
 const shots=[],impacts=[];
 let serial=0;
 function clip(from,to){
  const v=to.map((x,i)=>x-from[i]),max=Math.hypot(...v),u=v.map(x=>x/(max||1));
  const len=cast(from,u,max);
  return {point:from.map((x,i)=>x+u[i]*len),wall:len<max-.0005,len};
 }
 function impact(move,at,power=.5){
  const [x,y,z]=at;
  impacts.push({move,x,y,z,power,at:now()});
  if(impacts.length>32)impacts.shift();
  emit('simImpact',{move,x,y,z});
 }
 function blast(q,at){
  const [x,y,z]=at,p=profiles[q.kind],s=p.spec;
  const r=s.blast??1.1,D=Math.hypot(x-player.x,z-player.z),safe=Math.max(floor(x,z)+.18,y);
  impact(q.move,at,r);
  if(q.move==='mist'){
   if(hostiles.obscurants.length>=3)hostiles.obscurants.shift();
   hostiles.obscurants.push({id:'labMist'+serial++,x,y:safe,z,at:now(),radius:.16,life:5,tick:0,simMist:true});
   return;
  }
  if(s.pool&&y<floor(x,z)+1.55)
   pools.push({x,z,r:s.pool,until:now()+5.2,simPool:true});
  if(D>r||clip([x,safe,z],offset(player,player.crouch?.65:1)).wall)return;
  const injury=s.lineage==='hive'?'acid_burn':q.move==='spit'?'laceration':'blunt';
  hurtPlayer(p.damage*cap(1-D/r*.79,.19,1)*(q.weaken??1),injury,{x,y,z,kind:q.kind});
 }
 function rupture(e){
  if(e.spec?.ruptures&&!e.discharged){
   e.discharged=true;
   blast({kind:e.kind,move:'detonate',weaken:.68},offset(e,.56));
  }
 }
 function toss(e,a){
  const p=profiles[e.kind],s=p.spec,from=nozzle(e,p),n=s.fan??1;
  for(let i=0;i<n;i++){
   const yaw=a.yaw+(i-(n-1)/2)*.128;
   const length=cap(a.distance,.1,27),span=Math.max(.16,length/s.speedMps);
   const id=++serial,to=[from[0]+Math.sin(yaw)*length,a.height,from[2]+Math.cos(yaw)*length];
   if(shots.length>=26)shots.shift();
   shots.push({id,move:a.move,kind:e.kind,at:now(),from,to,span,loft:s.loft??.45,point:from,previous:from});
  }
 }
 function step(dt){
  for(let i=impacts.length;i--;)if(now()-impacts[i].at>.57)impacts.splice(i,1);
  for(let i=shots.length;i--;){
   const q=shots[i],k=cap((now()-q.at)/q.span),end=q.from.map((v,j)=>v+(q.to[j]-v)*k);
   end[1]+=4*q.loft*k*(1-k);
   const d=clip(q.point,end),[x,y,z]=d.point;
   const onBody=Math.hypot(x-player.x,z-player.z)<.44&&y>player.y&&y<player.y+(player.crouch?1.22:1.9);
   q.previous=q.point;q.point=d.point;
   if(d.wall||k>=1||onBody){
    // Put the effect just outside the last free face. Splashes cannot reach
    // through the solid that interrupted the projectile.
    if(d.wall&&d.len>0)q.point=q.point.map((v,j)=>v+(q.previous[j]-v)*Math.min(1,.03/d.len));
    blast(q,q.point);shots.splice(i,1);
   }
  }
  for(const cloud of hostiles.obscurants)if(cloud.simMist){
   cloud.tick-=dt;
   if(cloud.tick>0||dist(player,cloud)>cloud.radius||clip([cloud.x,cloud.y,cloud.z],offset(player,.79)).wall)continue;
   cloud.tick=.79;
   hurtPlayer(4,'blunt',cloud);player.dazzle=Math.max(player.dazzle??0,.28);
  }
  for(const e of enemies){
   const s=e.spec;
   if(!s||!ally(e))continue;
   if(s.ability==='shed'&&e.hp<e.max*.5&&!e.shed){
    e.shed=true;e.urge=now()+5;e.shell=0;e.stun=.38;castes.cue(e,'shed');
   }
   if(e.stun>0||e.net>0||e.casteAction||e.grabbing||!e.awake)continue;
   if(s.ability==='rally'&&!(e.rallyNext>now())){
    const pals=enemies.filter(q=>q!==e&&ally(q)&&q.spec?.lineage==='human'&&q.ai.morale<.92&&dist(e,q)<9&&sees(e,q));
    if(pals.length){
     for(const q of pals){q.ai.morale=cap(q.ai.morale+.27);q.pullback=null;}
     e.rallyNext=now()+6.4;e.linkUntil=now()+1.3;castes.cue(e,'rally');
     emit('simSupport',{id:e.id,move:'rally',count:pals.length});
    }
   }
  }
 }
 function tool(e,move,duration,t,begin,extras={}){
  const dx=t.x-e.x,dz=t.z-e.z,d=Math.hypot(dx,dz),surface=profiles[e.kind];
  const elevation=(t.y??0)+(missiles.has(move)?.08:t.crouch?.8:1.18);
  const fields={distance:d,height:elevation,...extras};
  begin(e,t,move,duration,0,0,fields);
  if(lines.has(move)){
   e.pitch=Math.atan2(elevation-nozzle(e,surface)[1],d);
   aim(e,e.casteAction);
  }
  return true;
 }
 function choose(e,t,d,dt,{begin}){
  const p=profiles[e.kind],s=p.spec,key=s.ability,clock=now();
  const ready=e.cool<=0;
  if(key==='wait'&&!e.revealed){
   if(d>(s.ambush??6.2)&&clock-(e.hurtAt??-10)>.56){e.moving=e.pace=0;e.still=true;return true;}
   e.revealed=true;e.still=false;
  }
  if(key==='repeat'&&ready&&!(e.combinationAt>clock)&&d<8.5){
   e.combo=(e.combo??0)+1;
   if(e.combo===3){e.combinationAt=clock+5;e.combo=0;}
   return begin(e,t,'leap',e.combo===1?.46:.23,Math.max(.69,d+.56),12,{width:.83,arc:.76,chain:!!e.combo});
  }
  if(key==='alarm'&&ready&&d<14&&!(e.callNext>clock)){
   e.callNext=clock+7.7;return tool(e,'alarm',.92,t,begin);
  }
  if(key==='stomp'&&d<s.blast-.3&&ready&&!(e.shockNext>clock)){
   e.shockNext=clock+6.6;return tool(e,'stomp',1.09,t,begin);
  }
  if(key==='repair'&&e.stock>0&&!(e.serviceAt>clock)){
   const patient=enemies.find(q=>q!==e&&ally(q)&&q.spec?.machine&&q.hp<q.max-.1&&dist(q,e)<15&&sees(e,q));
   if(patient){
    if(dist(e,patient)>2.43){walk(e,'fix'+patient.id,patient.x,patient.z,p.speed*1.25,dt);return true;}
    if(ready)return tool(e,'repair',.57,patient,begin,{patient:patient.id});
   }
  }
  if(key==='detonate'){
   if(d<=p.reach&&ready)return tool(e,key,.66,t,begin);
   if(d>p.reach*.8)walk(e,'contact'+e.id,t.x,t.z,p.speed,dt);else e.moving=e.pace=0;
   return true;
  }
  if(key==='control'&&d<=p.reach&&ready)return tool(e,key,.59,t,begin);
  if(missiles.has(key)){
   const max=key==='bomb'?26:19;
   if(d>=3.3&&d<max&&ready&&!(e.nextLob>clock)){
    e.nextLob=clock+(key==='mist'?5.4:key==='bomb'?4.2:3.3);
    return tool(e,key,key==='bomb'?.94:.67,t,begin);
   }
   if(s.style!=='queen'&&d<max&&d>2.65){
    if(d<6.2){
     const x=e.x+4*(e.x-t.x)/d,z=e.z+4*(e.z-t.z)/d;
     walk(e,'space'+e.id,x,z,p.speed*.73,dt);
    }else e.pace=e.moving=0;
    e.yaw=Math.atan2(t.x-e.x,t.z-e.z);
    return true;
   }
   if(d<=2.65&&p.ranged&&ready)return tool(e,'control',.45,t,begin);
  }
  if(lines.has(key)&&key!=='control'){
   if(d>p.reach){walk(e,'contact'+e.id,t.x,t.z,p.speed,dt);return true;}
   if(ready)return tool(e,key,key==='beam'?1.27:key==='arc'?1.03:key==='torch'?.59:.46,t,begin);
   e.moving=e.pace=0;return true;
  }
  return false;
 }
 function aim(e,a){
  const p=profiles[e.kind],start=nozzle(e,p),D=a.distance||1;
  const h=(a.height-start[1])/D,side=(a.salvo??0)%3-1;
  const yaw=a.yaw+(a.move==='burst'?side*.029:0);
  const end=[start[0]+Math.sin(yaw)*p.reach,start[1]+h*p.reach,start[2]+Math.cos(yaw)*p.reach];
  const beam=clip(start,end);a.start=start;a.end=beam.point;
  const k=cap(dot2({x:e.x,z:e.z,dx:Math.sin(yaw),dz:Math.cos(yaw)},player),0,p.reach);
  const off=Math.hypot(e.x+Math.sin(yaw)*k-player.x,e.z+Math.cos(yaw)*k-player.z);
  const py=start[1]+h*k-player.y;
  return Math.hypot(k,h*k)<beam.len+.01&&off<(a.move==='torch'?.28+k*.114:.37)&&
   py>0&&py<(player.crouch?1.18:1.86)&&!clip(start,offset(player,py)).wall;
 }
 function shoot(e,a){
  const p=profiles[e.kind],hit=aim(e,a);
  const burst=a.move==='burst'||a.move==='link',hot=a.move==='torch';
  e.firedAt=now();e.attack=.35;
  if(hit){
   const power=a.move==='arc'?1.1:burst?.73:1;
   // Training heat is an impact on the suit. It cannot create an acid injury.
   hurtPlayer(p.damage*power,hot?'blunt':'laceration',e);
   if(a.move==='arc')player.dazzle=Math.max(player.dazzle??0,.91);
  }
  if(!hot&&a.move!=='arc'){
   const to=hit?offset(player,player.crouch?.75:1.17):a.end;
   emit('enemyShot',{id:e.id,kind:e.kind,weapon:burst?'m41a_pulse_rifle':'m42a_scope_rifle',from:a.start,to,hit});
  }
  emit('simShot',{id:e.id,move:a.move,hit});
  a.salvo=(a.salvo??0)+1;
 }
 function release(e,a,q){
  const p=profiles[e.kind],s=e.spec,key=a.move;
  if(!s)return false;
  const active=duration=>{a.span=a.left=duration;a.next=0;};
  if(missiles.has(key)){
   toss(e,a);e.attack=.42;castes.stop(e,1.27,.41);return true;
  }
  if(key==='alarm'){
   castes.pulse(e,20);
   emit('hiveCry',{id:e.id,x:e.x,z:e.z});castes.stop(e,1.25,.45);return true;
  }
  if(key==='detonate'||key==='stomp'){
   e.discharged=true;blast({kind:e.kind,move:key},offset(e,.32));
   castes.stop(e,1.9,.8);
   if(key==='detonate'){
    e.hp=0;e.diedAt=now();e.visible=false;e.casteAction=null;
    emit('kill',{kind:e.kind,x:e.x,z:e.z,by:'self'});
   }
   return true;
  }
  if(key==='control'){
   e.attack=.45;
   const hit=q&&dist(e,q)<=Math.min(p.reach+.18,2.7)&&dot2({...a,x:e.x,z:e.z},q)>dist(e,q)*.62&&sees(e,q);
   if(hit){
    const restrain=s.style==='restraint';
    hurtPlayer(p.damage,'blunt',e);
    player.pinnedUntil=now()+(restrain?1.88:.77);
    if(restrain)player.dazzle=Math.max(player.dazzle??0,.68);
    else{player.vx+=a.dx*3.9;player.vz+=a.dz*3.9;}
   }
   emit('simShot',{id:e.id,move:key,hit:!!hit});castes.stop(e,1.37,.52);return true;
  }
  if(key==='repair'){active(1.37);return true;}
  if(!lines.has(key))return false;
  if(key==='link')for(const other of enemies)
   if(other!==e&&ally(other)&&other.spec?.machine&&dist(e,other)<12&&sees(e,other)){
    other.linkUntil=e.linkUntil=now()+2.55;other.urge=now()+2.55;
    emit('simSupport',{id:e.id,move:'link',target:other.id});
   }
  active(key==='torch'?1.06:key==='burst'?(s.burst??3)*.153:.27);
  shoot(e,a);a.next=.15;
  return true;
 }
 function ongoing(e,a,dt){
  if(!e.spec)return false;
  const key=a.move;
  if(!lines.has(key)&&key!=='repair')return false;
  a.left-=dt;a.next-=dt;
  if(key==='repair'){
   const other=enemies.find(q=>q.id===a.patient&&ally(q));
   if(!other||dist(e,other)>2.76||!sees(e,other)){castes.stop(e,.94);return true;}
   const n=Math.min(e.stock,dt*44,other.max-other.hp);
   if(n>0){
    other.hp+=n;other.ai.hp=other.hp;e.stock-=n;a.start=nozzle(e,profiles[e.kind]);a.end=offset(other,1.2);
    emit('simSupport',{id:e.id,move:'repair',target:other.id,amount:n});
   }
   if(e.stock<=0||other.hp>=other.max)a.left=0;
  }
  if(a.next<=0&&a.left>0&&
   (key==='burst'&&a.salvo<(e.spec.burst??3)||key==='torch'&&a.salvo<5)){
   shoot(e,a);a.next=key==='torch'?.22:.15;
  }
  if(a.left<=0){
   if(key==='repair')e.serviceAt=now()+4.4;
   castes.stop(e,key==='beam'?2.74:key==='arc'?2.1:e.linkUntil>now()?.79:1.61,.39);
  }
  return true;
 }
 return {choose,step,release,ongoing,rupture,shots,impacts};
}
