// Effects are consumers of accepted field events. No aiming, damage, ammunition or save state here.
import {armProfile} from '../core/armory.mjs';
import {rayDistance} from '../game/site.mjs';
import {SHAPE as S,createEffectBatch} from './effect-batch.mjs';
import {SIGNATURES,signatureOf,impactSurface,tipColour,BLAST_COLOUR} from './weapon-signatures.mjs';
import {createOrdnanceView} from './ordnance-view.mjs';

const triggers=new Set(['shot','boltImpact','arc','grenadeLaunch','grenadeBounce','blast','tool','guard','mineSet','turret','boltRecovered','allyShot']);
const scaleOf=(p,mod)=>mod?.flash??(p?.muzzle==='muzzle-suppressor'?.5:1);
const TAU=Math.PI*2;
const valid=v=>v?.length===3&&v.every(Number.isFinite);
const muted=(kind)=>kind==='spark'||kind==='ember'||kind==='weldspark';
function smooth(t){
 t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);
}
export function toolGesture(task,p){
 if(!task?.active||!p||task.weapon!==p.id||!valid(task.at))return null;
 const n=task.kind==='brace'?3:task.kind==='jack'?2:task.kind==='free'?3:1;
 const stroke=Math.sin(task.progress*Math.PI*n);
 return {id:p.id,kind:task.kind,at:task.at,stroke,power:Math.sin(task.progress*Math.PI),close:p.kind==='melee'};
}
const lightOf=type=>type==='emp'||type==='shock'||type==='pulse';
export function createWeaponFX(T,{op,site,camera,quality=1,weapon,plate,actor,keep,flash,burst,bloodOf}){
 const n=quality>.8?1:quality>.45?.69:.4;
 const batch=createEffectBatch(T,Math.round(560*n)),{draw}=batch;
 const ordnance=createOrdnanceView(T,{actor,keep,site,quality,draw,plume});
 const pending=[],v=()=>new T.Vector3(),up=v().set(0,1,0),right=v().set(1,0,0),zero=v();
 const point=v(),to=v(),normal=v(),axis=v(),a=v(),b=v(),c=v(),eye=v();
 const basisA=v(),basisB=v(),start=v(),finish=v(),front=v().set(0,0,1);
 const pool=Array.from({length:Math.round(180*n)},()=>({at:v(),end:v(),life:0}));
 const marks=Array.from({length:Math.round(52*n)},()=>({at:v(),end:v(),life:0}));
 const frame={accepted:0,impacts:0,emissions:0,last:null};
 let clock=0,calm=false,gore=true,serial=0,mark=0,seed=0x2183,peak=0;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function effect(type,p,q,life,ink,radius,alpha=1,variant='',source=null){
  const item=type==='mark'?marks[mark++%marks.length]:pool[serial++%pool.length];
  item.at.copy(p);item.end.copy(q??zero);
  item.born=clock;item.life=life;item.type=type;
  item.ink=ink;item.radius=radius;item.alpha=alpha;item.variant=variant;
  item.seed=random()*TAU;item.source=source;
  return item;
 }
 function shower(point,type,normal,k=1){
  if(calm&&muted(type)||site.airless&&['dust','soot'].includes(type))return;
  burst(point.toArray(),type,normal.toArray(),k);
 }
 function spark(point,normal,ink,r,k=1){
  effect('spark',point,normal,.144,ink,r,k);
 }
 function wave(point,normal,ink,r,k=1,life=.23){
  effect('wave',point,normal,life,ink,r,k);
 }
 function plume(point,ink,radius,amount=.49,life=.59){
  if(site.airless)return;
  effect('smoke',point,up,life,ink,radius,amount);
 }
 function light(p,ink,gain){
  if(!flash||peak>gain)return;
  peak=gain;
  flash.color.set(ink);flash.position.copy(p);
  flash.intensity=gain*(calm?.14:1);
 }
 function visible(p,range=48){
  return p.distanceToSquared(camera.position)<range*range&&(!site.deckAt||site.deckAt(p.x)===site.deckAt(op.player.x));
 }
 function nozzleFor(w,id,secondary,target){
  if(!w||!w.visible||w.name!==id)return false;
  const muzzle=secondary?w.userData.glMuzzle??w.userData.muzzle:w.userData.muzzle;
  if(!muzzle)return false;
  w.localToWorld(target.fromArray(muzzle));
  return true;
 }
 function clear(from,end){
  const span=axis.subVectors(end,from).length();
  return span<.02||rayDistance(site,from.toArray(),axis.normalize().toArray(),span)>=span-.015;
 }
 function across(unitDir){
  basisA.crossVectors(unitDir,Math.abs(unitDir.y)<.96?up:right).normalize();
  basisB.crossVectors(unitDir,basisA).normalize();
 }
 function discharge(from,to,ink,gain,phase){
  const length=axis.subVectors(to,from).length();if(length<.012)return;
  across(axis.normalize());
  const steps=Math.max(4,Math.min(Math.round(26*n),Math.ceil(length*5)));
  const size=Math.min(.18,length*.089),j=Math.floor(phase*31);
  a.copy(from);
  for(let i=1;i<=steps;i++){
   const k=i/steps,s=Math.sin(Math.PI*k)*size;
   b.lerpVectors(from,to,k).addScaledVector(basisA,s*Math.sin(i*17+j))
    .addScaledVector(basisB,s*Math.cos(i*9.1-j*.7));
   draw(S.line,a,b,.016,ink,gain);
   if(i%4===0&&i!==steps&&n>.5){
    c.copy(b).addScaledVector(basisB,-s*1.6).addScaledVector(axis,-s*.7);
    draw(S.streak,c,b,.016,ink,gain*.68);
   }
   a.copy(b);
  }
 }
 function plateMark(e,wet,ink){
  if(!plate)return;
  // The range uses separate target pivots for the carriage and the falling face.
  const id=e.targetId??op.enemies?.find(q=>q.range&&Math.hypot(q.x-point.x,q.z-point.z)<.43)?.id;
  const face=plate(id);if(!face?.parent)return;
  face.parent.worldToLocal(a.copy(point));a.y-=face.position.y;
  const r=wet?.087:.032;
  const extent=a.y>1.283?.177:.294;
  a.x=Math.min(extent-r,Math.max(-extent+r,a.x));a.y=Math.min(1.48-r,Math.max(.369+r,a.y));a.z=.04;
  effect('mark',a,front,18,wet?ink:0x261d1a,r,wet?.79:1,wet?'wet':'hole',face);
 }
 // The spray starts on the visible side of the contacted surface. Stamps
 // on moving plates follow their local face, including during recoil and reset.
 function contact(e,from,style,ink,k=1){
  if(!valid(e.end)||!e.hit&&!e.wall&&!e.target)return;
  point.fromArray(e.end);
  if(!visible(point,113))return;
  frame.impacts++;
  normal.subVectors(from,point).normalize();if(normal.lengthSq()<.5)normal.copy(up);
  const surface=e.target?'plate':e.hit?'actor':impactSurface(site,point,normal);
  if(surface==='boundary')return;
  if(style==='sonic'&&e.type==='shot'){wave(point,normal,ink,.96,.59,.22);return;}
  const spec=SIGNATURES[style],energy=spec.muzzle==='lens'||style==='stun';
  const spray=spec.muzzle==='mist',weld=style==='torch';
  if(surface==='plate')plateMark(e,spray||energy,ink);
  if(surface==='actor'){
   if(gore&&e.kind)shower(point,bloodOf(e.kind),normal,k);
   if(!energy&&!spray&&!weld)return;
  }else if(surface==='resin'){
   if(gore)shower(point,'blood',normal,k*.48);
   else shower(point,'grit',normal,k*.62);
  }else if(surface==='water'||site.underwater){
   shower(point,'splash',normal,k*2);
  }else if(!spray){
   if(surface!=='soil'&&surface!=='rock')shower(point,weld?'weldspark':'spark',normal,k*(weld?2:energy?.46:.69));
   if(surface!=='plate'&&!weld){
    shower(point,'grit',normal,k*(energy?.5:1));shower(point,'dust',normal,k*.61);
   }
  }
  if(energy||weld){
   spark(point,normal,ink,.182*k);
   if(style==='electric'||style==='directed'||style==='stun'){
    const end=to.copy(point).addScaledVector(normal,.11).addScaledVector(up,.17);
    effect('arc',point,end,.21,ink,.016,.88);
   }
   plume(point,weld?0xa4a4b7:0x798298,.172,.34,.57);
  }else if(spray){
   plume(point,ink,.29,.69,.8);
   wave(point,normal,ink,.31,.52,.33);
  }else if(surface==='plate'||surface==='metal')spark(point,normal,0xffd791,.122*k,.59);
  if(surface==='metal'||surface==='rock'||surface==='soil'){
   const size=(energy?.112:spray?.21:spec.trail==='pellet'?.057:.077)*(.93+random()*.2);
   effect('mark',point,normal,spray?4:24,spray?ink:0x291e17,size,spray?.7:.94,spray?'wet':'hole');
  }
 }
 function trigger(e){
  const p=armProfile(e.weapon),w=weapon(),secondary=e.type==='grenadeLaunch'&&p?.kind!=='explosive';
  const style=secondary?'launcher':signatureOf(p);
  if(!style||style==='flame'||e.secondary===313)return;
  const spec=SIGNATURES[style],mod=op.arsenal?.modFor?.(e.weapon)??op.arsenal?.mods;
  const player=op.player;
  if(valid(e.from))eye.fromArray(e.from);
  else eye.set(player.x,(player.y??0)+(player.crouch?1.05:1.6),player.z);
  const actual=nozzleFor(w,e.weapon,secondary,start);
  if(!actual)start.copy(eye);
  const blocked=actual&&!clear(eye,start);
  if(valid(e.end))finish.fromArray(e.end);
  else if(valid(e.direction))finish.fromArray(e.direction).add(start);
  else finish.copy(start).addScaledVector(up,.12);
  const ink=tipColour(mod?.tip,spec.colour);
  frame.accepted++;frame.last=style;
  const magnitude=scaleOf(w?.userData.parts,mod);
  if(!blocked&&actual&&spec.muzzle!=='throw'&&spec.muzzle!=='spring'){
   frame.emissions++;
   const item=effect('fire',start,finish,spec.life,ink,spec.radius*Math.sqrt(magnitude),magnitude,style,e.weapon);
   item.secondary=secondary;
   if(spec.muzzle==='swing'){
    item.sweep??=Array.from({length:6},()=>({p:v(),at:-Infinity}));
    for(const s of item.sweep)s.at=-Infinity;
    item.cursor=0;
   }
   if(spec.muzzle==='powder'){
    plume(start,style==='pulse'?0x9caab5:0xb1a798,spec.radius*1.49,.47*magnitude,.47);
    if(!secondary)light(start,ink,(p.short?1.12:p.smart?2.36:27*spec.radius)*magnitude);
   }else if(spec.muzzle==='lens'||spec.muzzle==='torch')light(start,ink,p.short||spec.muzzle==='torch'?.92:3.64);
  }
  if(e.type==='grenadeLaunch'||e.flight){
   if(actual&&!blocked)ordnance.launch(op,e,start);
   return;
  }
  const list=e.pellets??[e];
  for(const hit of list){
   if(!valid(hit.end))continue;
   finish.fromArray(hit.end);
   const length=start.distanceTo(finish);
   if(!blocked&&actual&&spec.muzzle!=='swing'&&spec.muzzle!=='throw'&&length>.055&&clear(start,finish)){
    const long=spec.trail==='rocket'||spec.trail==='shell'||spec.trail==='gel';
    const life=long?.18:Math.max(.063,spec.life);
    const strength=list.length>1?.61:1;
    effect('trail',start,finish,life,ink,length,strength,spec.trail);
    if(long)for(let i=1;i<=5;i++)plume(point.lerpVectors(start,finish,i/6),0xaba7a0,.25+i*.037,.67,.67+i*.046);
   }
   // Detonation carries its own contact position and material response.
   if(p.kind==='explosive')continue;
   if(hit.impacts?.length){
    for(const crossing of hit.impacts)contact(crossing,start,style,ink);
   }else contact(hit,start,style,ink,list.length>1?.47:1);
  }
 }
 function accept(e){
  if(e.type==='shot'||e.type==='grenadeLaunch'){trigger(e);return;}
  if(e.type==='boltImpact'){
   const style=signatureOf(armProfile(e.weapon));
   if(!style||!valid(e.end))return;
   if(valid(e.from))start.fromArray(e.from);else start.copy(camera.position);
   const ink=tipColour(e.tip??op.arsenal?.modFor?.(e.weapon)?.tip,SIGNATURES[style].colour);
   contact(e,start,style,ink);
   if(e.hit||e.wall){
    const type=SIGNATURES[style].trail;
    point.fromArray(e.end);
    normal.subVectors(start,point).normalize();
    if(type==='sound'||type==='plasma')wave(point,normal,ink,type==='sound'?1.5:.53,.77);
    if(type==='net')effect('web',point,normal,.32,ink,.53);
   }
   return;
  }
  if(e.type==='allyShot'){
   const sentry=op.turrets?.find(t=>t.id===e.id);
   if(!sentry||!valid(e.from)||!valid(e.to))return;
   const sig=SIGNATURES[signatureOf(armProfile(sentry.issue))]??SIGNATURES.sentry;
   point.fromArray(e.from);to.fromArray(e.to);
   effect('trail',point,to,sig.life,sig.colour,point.distanceTo(to),.89,sig.trail);
   spark(point,up,sig.colour,sig.radius,.71);
   light(point,sig.colour,8);return;
  }
  if(e.type==='arc'&&valid(e.from)&&valid(e.to)){
   point.fromArray(e.from);to.fromArray(e.to);
   const ink=armProfile(e.weapon)?.base===318?0xba99ff:0x84e8ff;
   effect('arc',point,to,.238,ink,.016,.97);
   spark(to,up,ink,.189);light(to,ink,9);return;
  }
  if(e.type==='blast'){
   const kind=e.effect??'blast',ink=BLAST_COLOUR[kind]??BLAST_COLOUR.blast;
   point.set(e.x,e.y??site.ground(e.x,e.z)+.3,e.z);
   const r=e.radius??3;
   wave(point,up,ink,r,.66,.33);
   normal.subVectors(camera.position,point).normalize();
   if(normal.lengthSq()>.1)wave(point,normal,ink,r*.69,.51,.36);
   spark(point,normal,ink,Math.min(1.42,r*.46),.83);
   if(lightOf(kind))for(let i=0;i<5;i++){
    const t=i*.4*Math.PI;
    to.set(Math.sin(t),.27,Math.cos(t)).multiplyScalar(r*.42).add(point);
    if(clear(point,to))effect('arc',point,to,.21+random()*.13,ink,.012,.67);
   }
   if(kind==='sonic')for(let i=1;i<=3;i++)wave(point,normal,ink,r*(.43+.16*i),.4,.31+i*.107);
   if(kind==='incendiary'&&!site.underwater)shower(point,'ember',up,1.3);
   if(kind==='blast'||kind==='incendiary'){
    if(site.underwater)shower(point,'splash',up,2.4);
    else{
     const face=impactSurface(site,a.copy(point),normal);
     if(['metal','rock','soil'].includes(face)){
      effect('mark',a,normal,23,0x211c18,Math.min(.88,r*.15),.75,'scorch');
      shower(a,'soot',normal,.8);
     }
    }
   }
   if(kind==='flash')effect('glow',point,up,.24,ink,r*.41,.58);
   light(point,ink,kind==='blast'?140:36);return;
  }
  if(e.type==='guard'){
   if(valid(e.at))point.fromArray(e.at);else if(!nozzleFor(weapon(),e.weapon,false,point))return;
   if(valid(e.from))normal.fromArray(e.from).sub(point).normalize();else normal.copy(up);
   if(normal.lengthSq()<.5)normal.copy(up);
   wave(point,normal,0x68fbff,.45,.87);spark(point,normal,0x9fffff,.141);
   shower(point,'spark',normal,.38);return;
  }
  if(e.type==='grenadeBounce'&&valid(e.at)){
   point.fromArray(e.at);normal.copy(up);
   if(valid(e.normal))normal.fromArray(e.normal);
   shower(point,'spark',normal,.44);shower(point,'grit',normal,.54);return;
  }
  if(e.type==='mineSet'||e.type==='turret'){
   const list=e.type==='turret'?op.turrets:op.projectiles;
   const m=list?.find(o=>o.id===e.id);if(!m)return;
   point.set(m.x,(m.y??0)+.057,m.z);
   if(valid(m.normal))normal.fromArray(m.normal);else normal.copy(up);
   wave(point,normal,0x83ffc8,e.type==='turret'?.67:.29,.65);
   shower(point,'dust',normal,.51);return;
  }
  if(e.type==='tool'&&valid(e.at)){
   point.fromArray(e.at);normal.subVectors(camera.position,point).normalize();
   if(e.kind==='contain')plume(point,armProfile(e.weapon)?.base===39?0xa9dceb:0xd9b7ff,.25,.6,.51);
   if(e.kind==='cut')spark(point,normal,0x80e3ff,.13,.81);
   if(e.kind==='brace'||e.kind==='jack')shower(point,'weldspark',normal,.68);
   if(e.kind==='free')shower(point,'dust',normal,.34);
   if(e.kind==='breach'&&e.done){
    shower(point,'grit',normal,1.8);shower(point,'spark',normal,.68);
    if(armProfile(e.weapon)?.base===165&&nozzleFor(weapon(),e.weapon,false,start)){
     effect('fire',start,point,.086,0xffac61,.17,1,'shotgun',e.weapon).secondary=false;
     plume(start,0xa89b88,.24,.46,.39);light(start,0xffac61,2.8);
    }
   }
   if(e.done)wave(point,normal,0x9bf2cc,.26,.61);return;
  }
  if(e.type==='boltRecovered'){
   point.set(e.x,e.y,e.z);effect('glow',point,up,.137,0x9fe0c6,.068,.62);
  }
 }
 function paintMuzzle(item,k,gain,w){
  const {at,end,variant:style,ink,radius:r,seed}=item;
  const spec=SIGNATURES[style];
  if(!nozzleFor(w,item.source,item.secondary,point))return;
  if(point.distanceToSquared(at)>.74)point.copy(at);
  if(spec.muzzle==='swing'){
   // A narrow reflection follows recent positions of the actual tip. It
   // cannot describe a stroke if the weapon has not moved.
   const history=item.sweep;
   if(style==='shield'){
    w.localToWorld(point.set(.172,.201,.096));
    w.localToWorld(to.set(-.164,.201,.096));
    draw(S.streak,to,point,.011,ink,.36*gain);
   }
   const index=item.cursor%history.length;
   history[index].p.copy(point);history[index].at=clock;item.cursor++;
   for(let j=1;j<history.length;j++){
    const prev=history[(index+history.length-j)%history.length],age=(clock-prev.at)/.095;
    const next=history[(index+history.length-j+1)%history.length];
    if(age>=1||next.p.distanceToSquared(prev.p)>.38)break;
    draw(S.line,prev.p,next.p,r*.121,ink,gain*(1-age)*.51);
   }
   draw(S.glow,point,null,.043,ink,gain*.67);
   if(style==='stun')discharge(point,to.copy(point).addScaledVector(up,.091),ink,.82*gain,clock);
   return;
  }
  if(spec.muzzle==='mist'){
   draw(S.vapour,point,null,r*(1+k),ink,.63*gain,seed,seed,k);
   return;
  }
  axis.subVectors(end,at).normalize();
  if(axis.lengthSq()<.5)return;
  if(spec.muzzle==='powder'){
   const size=r*(1-.59*k)*(style==='smart'?1.28:1),f=1-(k*.51);
   to.copy(point).addScaledVector(axis,r*(style==='shotgun'?2.7:2.1)*f);
   draw(S.cone,point,to,size*.81,ink,.81*gain,0,seed+k*4,k);
   draw(S.flash,point,null,size*1.16,ink,.91*gain,seed+k*.49,seed,k);
   draw(S.glow,point,null,size*1.43,ink,.4*gain);
   if(style==='revolver'||style==='smart'||style==='rotary'||style==='shotgun'){
    across(axis);
    const count=style==='rotary'?6:style==='revolver'?2:3;
    for(let i=0;i<count;i++){
     const angle=i*TAU/count+(style==='rotary'?clock*12:seed*.09);
     b.copy(point).addScaledVector(axis,r*.54).addScaledVector(basisA,Math.cos(angle)*size*.9)
      .addScaledVector(basisB,Math.sin(angle)*size*.9);
     draw(S.cone,point,b,size*.29,ink,.72*gain,0,seed+i,k);
    }
   }
  }else if(spec.muzzle==='wave'){
   draw(S.ring,point,axis,r*(1+2*k),ink,gain);
  }else{
   draw(S.glow,point,null,r*1.65,ink,gain);
   draw(S.glow,point,null,r*.42,0xf5ffff,gain);
   if(style==='zvezda'||style==='directed'||style==='caster'||style==='rail'){
    draw(S.ring,point,axis,r*(.62+1.17*k),ink,.84*gain);
   }
  }
 }
 function paintTrail(q,k,gain){
  const {at,end,ink,variant:type,radius:length,seed}=q;
  if(type==='lightning'||type==='force'){
   discharge(at,end,ink,gain,clock+seed);
   if(type==='lightning')return;
  }
  if(type==='sound'||type==='force'){
   axis.subVectors(end,at).normalize();
   for(let i=0;i<4;i++){
    const t=Math.max(0,Math.min(1,(k*1.45-i*.12)));
    if(t===0||t===1)continue;
    a.lerpVectors(at,end,t);
    draw(S.ring,a,axis,.047+t*.48,ink,gain*.81);
   }
   if(type==='sound')return;
  }
  if(type==='laser'||type==='rail'||type==='force'||type==='torch'){
   draw(S.line,at,end,type==='torch'?.037:.021,ink,gain);
   draw(S.line,at,end,type==='laser'?.068:.046,ink,gain*.29);
   if(type==='rail'){
    axis.subVectors(end,at).normalize();across(axis);
    for(let i=0;i<11;i++){
     a.lerpVectors(at,end,i/11).addScaledVector(basisA,Math.sin(i+k*7)*.053)
      .addScaledVector(basisB,Math.cos(i+k*7)*.053);
     if(i)draw(S.line,b,a,.009,ink,gain*.68);
     b.copy(a);
    }
   }
   return;
  }
  if(type==='rocket'||type==='shell'||type==='gel'||type==='plasma'||type==='disc'||type==='net'||type==='acid'||type==='frost'||type==='foam'){
   const t=Math.min(1,.15+k*1.27);
   a.lerpVectors(at,end,Math.max(0,t-.17));b.lerpVectors(at,end,t);
   draw(S.streak,a,b,.071,ink,gain);
   draw(type==='disc'?S.arc:type==='net'?S.web:S.glow,b,null,.17,ink,gain,seed+k*5);
   return;
  }
  if(type==='smart'||type==='rotary'){
   draw(S.line,at,end,.014,ink,gain*.47);
   const t=Math.min(1,.38+k*1.6);
   draw(S.streak,a.lerpVectors(at,end,Math.max(0,t-.35)),b.lerpVectors(at,end,t),.022,0xffdb9c,gain*.96);
   return;
  }
  if(type==='pellet'||type==='dart'){
   const t=Math.min(1,(.47+k*1.68)*(.64+.36*Math.sin(seed)));
   draw(S.streak,a.lerpVectors(at,end,Math.max(0,t-.19)),b.lerpVectors(at,end,t),.009,ink,.58*gain);
   return;
  }
  // Brass and caseless bullets have a short pressure streak, no continuous beam.
  const span=type==='precision'?2.6:type==='pulse'?1.63:1.04;
  const t=Math.min(1,span/length);
  a.lerpVectors(at,end,t*k);b.lerpVectors(at,end,t);
  draw(S.streak,a,b,.011,ink,.37*gain);
 }
 function paint(item,w){
  if(item.life<=0)return;
  const k=(clock-item.born)/item.life;
  if(k>=1){item.life=0;item.source=null;return;}
  const {type,at,end,ink,radius:r,seed}=item;
  const gain=item.alpha*(1-k)*(calm?.4:1);
  switch(type){
   case 'fire':paintMuzzle(item,k,gain,w);break;
   case 'trail':paintTrail(item,k,gain);break;
   case 'arc':discharge(at,end,ink,gain,clock+seed);break;
   case 'web':draw(S.web,at,null,r*(.27+k),ink,gain,k*1.25);break;
   case 'wave':draw(S.ring,at,end,r*(.09+.91*k),ink,gain);break;
   case 'glow':draw(S.glow,at,null,r,ink,gain);break;
   case 'spark':
    draw(S.glow,at,null,r*(1.12-.54*k),ink,gain);
    draw(S.flash,at,null,r*.69,ink,gain,seed,seed,k);
    break;
   case 'smoke':
    point.copy(at).addScaledVector(end,(site.zeroG?.03:.34)*k);
    point.x+=Math.sin(seed+k)*k*.11;
    draw(S.vapour,point,null,r*(.36+k),ink,item.alpha*(1-k),seed+k,seed,k);
    break;
   case 'mark':
    point.copy(at);normal.copy(end);
    if(item.source){
     const face=item.source;
     if(!face.parent?.parent){item.life=0;item.source=null;break;}
     face.localToWorld(point);normal.transformDirection(face.matrixWorld);
    }
    if(visible(point,53))draw(item.variant==='wet'?S.film:S.mark,point,normal,r,ink,item.alpha*Math.min(1,(1-k)*3),seed,seed);
    break;
  }
 }
 function paintStatus(time){
  for(const q of op.enemies??[]){
   if(!(q.hp>0)||q.hidden||q.gone||!(q.net>0||q.stun>0||q.ion>0||q.chill>0||q.burn?.time>0))continue;
   point.set(q.x,q.mid,q.z);
   if(!visible(point,36)||!Number.isFinite(q.mid))continue;
   const body=Math.max(.31,Math.min(1,q.mid-(q.y??0)));
   if(q.net>0)draw(S.web,point,null,body*.94,0xacc5d4,.75,-.43);
   if(q.stun>0||q.ion>0){
    to.copy(point);point.y-=body*.58;point.x-=.22;
    to.y+=body*.44;to.x+=.22;
    discharge(point,to,q.ion>0?0xc1acff:0x96caff,calm?.26:.64,time);
    point.set(q.x,q.mid,q.z);
   }
   if(q.chill>0)draw(S.vapour,point,null,body*1.24,0xbceffa,.58,.31,time*.32,0);
   if(q.burn?.time>0){
    const fire=q.burn.kind==='fire';
    point.y-=body*.6;
    if(fire){
     const top=point.y+body*(.83+.14*Math.sin(time*8));
     for(const side of [-1,0,1]){
      to.set(q.x+side*.21+.087*Math.sin(time*5+side),top,q.z);
      draw(S.cone,point,to,.173,0xff6821,calm?.32:.68,0,time*4+side,0);
     }
    }else draw(S.vapour,point,null,body*.87,0x99b943,.54,0,time,0);
   }
  }
  for(const q of op.flares??[]){
   if(q.until<=time)continue;
   point.set(q.x,site.ground(q.x,q.z)+.094,q.z);if(!visible(point,42))continue;
   draw(S.glow,point,null,.352,0xff3021,calm?.22:.51);
   if(site.airless)continue;
   for(let i=0;i<3;i++){
    const t=(time*.67+i/3)%1;
    to.copy(point).addScaledVector(up,t);to.x+=.12*Math.sin(time+t);
    draw(S.vapour,to,null,.14+.33*t,0xee847a,.47*(1-t),i+t,q.x,t);
   }
  }
 }
 function paintTool(tool,w,time){
  if(!valid(tool?.at)||tool.weapon&&tool.weapon!==w?.name)return;
  point.fromArray(tool.at);
  if(!visible(point,9))return;
  const kind=tool.kind,base=armProfile(tool.weapon)?.base;
  const phase=tool.progress??0,k=calm?.45:1;
  if(kind==='jack'||kind==='free'||kind==='breach'){
   if(kind==='breach'&&base===165)return;
   const stroke=Math.sin(Math.PI*phase*(kind==='jack'?4:kind==='free'?6:1));
   if(kind==='jack'){
    to.copy(point);to.y+=.076+.037*stroke;
    draw(S.streak,point,to,.014,0xffc882,k*.55);
   }else{
    draw(S.arc,point,null,kind==='free'?.11:.19,0xe2ddd3,k*.55*Math.abs(stroke),
     (kind==='free'?1.1:-1)*stroke);
   }
   return;
  }
  if(kind==='brace'){
   // Three strokes on the fastening tool. Each nail has a short flight
   // from the active muzzle before the final weld is accepted by the field.
   const t=(phase*3)%1;
   if(t<.32&&nozzleFor(w,w?.name,false,start)&&clear(start,point)){
    a.lerpVectors(start,point,t/.32);b.lerpVectors(start,point,Math.max(0,t/.32-.28));
    draw(S.streak,b,a,.018,0xffc582,k*.68);
   }else if(t<.62)draw(S.glow,point,null,.071,0xffcc89,k*.51);
   return;
  }
  const mist=kind==='contain',ice=base===39,ink=mist?(ice?0x97e9ff:0xd9b7ff):0x8ddcff;
  draw(S.glow,point,null,.137,ink,k*.64);
  if(nozzleFor(w,w?.name,false,start)&&clear(start,point)){
   if(mist){
    for(let i=0;i<5;i++){
     const t=(time*2.7+.2*i)%1;
     to.lerpVectors(start,point,t);to.y+=.047*Math.sin(Math.PI*t);
     draw(S.vapour,to,null,.042+.139*t,ink,.74,t*2,i,t);
     if(i%2===0)draw(ice?S.crystals:S.bubbles,to,null,.063+.12*t,ink,.72,0,i,t);
    }
   }else{
    draw(S.line,start,point,.024,ink,k*.77);
    draw(S.cone,start,point,.037,ink,k*.49,0,time*3);
   }
  }
  if(mist)draw(S.vapour,point,null,.26,ink,.68,0,time*2);
  if(!mist&&tool!==op.player.welding&&clock-lastSpark>.071){
   lastSpark=clock;normal.subVectors(camera.position,point).normalize();
   shower(point,'weldspark',normal,1.3);
   light(point,ink,1.6);
  }
 }
 let lastSpark=-1,castId=null,castAt=-Infinity,returnedId=null,returnedAt=-Infinity;
 function cast(p){
  if(p?.kind!=='disc'&&p?.mode!=='grenade')return null;
  const disc=p.kind==='disc';
  const elapsed=castId===p.id?op.time-castAt:Infinity;
  const caught=returnedId===p.id?op.time-returnedAt:Infinity;
  // A recoverable disc remains absent for its entire outward and return
  // journey, even when the view is restored or the weapon has been switched.
  const spent=disc?op.ordnance?.out?.(p.id):op.arsenal.rounds(p.id)<=0;
  const readyAt=disc?.24:Math.min(1.46,Math.max(.32,elapsed+Math.max(0,op.player.cooldown??0)-.19));
  const hidden=!!spent||elapsed<readyAt;
  const extend=1-smooth(elapsed/.29);
  const reach=smooth((elapsed-.04)/.27);
  const draw=hidden?0:smooth(Math.min(elapsed-readyAt,caught)/.19);
  const lower=reach*(1-draw);
  const open=hidden?.94-.23*reach:.71*(1-draw);
  return {id:p.id,disc,extend,lower,hidden,open};
 }
 const mechanisms=new WeakMap();
 let rotor=0,rpm=0;
 function movingParts(w,p,dt){
  let link=mechanisms.get(w);
  if(!link){
   link={rotor:w.getObjectByName('rotary-barrels'),arrow:w.getObjectByName('nocked-bolt')};
   mechanisms.set(w,link);
  }
  if(link.rotor){
   // Secondary pre-spin and primary fire share the rate from the simulation.
   const spin=p.base===235?op.altFire:null;
   rpm=spin?.kind==='spin'?spin.count/100:Math.min(1,Math.max(0,rpm+dt*(op.player.firing?2:-3)));
   rotor=(rotor+rpm*dt*14)%TAU;
   link.rotor.rotation.z=rotor;
  }
  if(link.arrow){
   link.arrow.visible=op.arsenal.rounds(p.id)>0&&op.player.reloading<=0&&op.player.cooldown<=.04;
   link.arrow.position.z=-.136*(op.weaponFocus??0);
  }
 }
 function paintReceiver(w,time,dt){
  if(!w)return;
  const gun=op.arsenal,p=armProfile(w.name);
  if(!p||gun.active!==w.name)return;
  if(p.kind==='rotary'||p.kind==='arrow'||p.role==='Harpoon')movingParts(w,p,dt);
  if(op.player.reloading>0)return;
  const pilot=p.base===313&&gun.burnerFuel>0?w.userData.flameMuzzle:
   p.kind==='stream'&&gun.rounds(p.id)>0?w.userData.muzzle:null;
  if(pilot){
   const [x,y,z]=pilot;
   w.localToWorld(point.set(x,y+.022,z+.003));
   w.localToWorld(to.set(x,y+.019,z+.041+.007*Math.sin(time*11)));
   draw(S.line,point,to,.013,0x5baaff,calm?.34:.69);
   draw(S.glow,point,null,.034,0x396fff,.41);
  }
  const focus=op.weaponFocus;
  if(focus>0&&[166,271,323].includes(p.base)&&nozzleFor(w,p.id,false,point)){
   const ink=SIGNATURES[signatureOf(p)].colour;
   draw(S.glow,point,null,.028+.055*focus,ink,focus*(calm?.32:.61));
   draw(S.arc,point,null,.023+.029*focus,ink,focus*(calm?.29:.46),time*5);
  }
  if(!p.thermal||!(gun.heat>42))return;
  const k=Math.min(1,(gun.heat-42)/58);
  const c=gun.hot?0xff4716:0xff9a46;
  if(!nozzleFor(w,p.id,false,point))return;
  draw(S.glow,point,null,.111,c,k*(calm?.24:.56));
  if(gun.hot&&!site.airless){
   for(let i=0;i<3;i++){
    const age=(time*1.2+i/3)%1;
    to.copy(point).addScaledVector(up,age*.17);
    to.x+=.057*Math.sin(i+time);
    draw(S.vapour,to,null,.064+.091*age,0xada99f,.49*(1-age),i+age,i,age);
   }
  }
 }
 return {
  mesh:batch.mesh,capacity:batch.capacity,frame,cast,
  event(e){
   if(e.type==='reel'){ordnance.reel(e,op.time,site.zeroG);return;}
   if(!triggers.has(e.type)||e.type==='allyShot'&&e.source!=='sentry')return;
   if(e.type==='grenadeLaunch'||e.type==='shot'&&e.flight){
    castId=e.weapon;castAt=op.time;
   }else if(e.type==='boltRecovered'){
    returnedId=e.weapon;returnedAt=op.time;
   }
   if(pending.length>=96)pending.shift();
   pending.push(e);
  },
  update(dt,soft,blood){
   calm=soft;gore=blood;clock+=dt;
   peak=0;batch.begin();
   for(const event of pending)accept(event);
   pending.length=0;
   const w=weapon(),time=op.time??clock;
   paintReceiver(w,time,dt);
   paintTool(op.player.welding,w,time);
   const tool=op.tool;
   if(tool?.active||tool?.progress>0)paintTool(tool,w,time);
   for(const item of pool)paint(item,w);
   ordnance.update(op,time,camera.position,calm,w);
   paintStatus(time);
   for(const item of marks)paint(item,w);
   batch.end();
  },
  dispose(){batch.dispose();pending.length=0;}
 };
}
