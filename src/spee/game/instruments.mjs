// DD-C06 / V161. The handheld M314, remote sensor, scout, survey probe
// and interference beacon have separate signals. A return never identifies a person.
import {scanMotionTracker} from '../core/field-gear.mjs';
import {clearLine,rayDistance} from './site.mjs';
import {physicalPoint} from './wells.mjs';
import {hasPressure} from './bulkheads.mjs';

const GEAR=[
 ['detector','Détecteur de mouvement','Motion detector',24,.45,
  'Au sol. Signale les déplacements, même derrière une cloison.',
  'On the floor. Reports movement, including behind a bulkhead.'],
 ['tecker','Drone Tecker','Tecker drone',15,1.3,
  'Envoie le drone dans l’axe du regard. Il désigne à l’escouade les menaces visibles.',
  'Sends the drone down your line of sight. It marks visible threats for your squad.'],
 ['pups','Sonde PUPS','PUPS survey probe',18,1,
  'Cartographie les reliefs et les passages dégagés. La silice perturbe sa liaison.',
  'Maps surfaces and open passages. Silica disrupts the link.'],
 ['jammer','Brouilleur de zone','Area jammer',8,1.6,
  'Au sol. Perturbe les synthétiques hostiles et le camouflage. Brouille aussi vos capteurs.',
  'On the floor. Disrupts hostile synthetics and cloaking. Also jams your sensors.']
];
const probes=[
 {id:'xray',fr:'Torche à rayons X',en:'X-ray torch',hintFr:'Cocon, œuf ou blessé',hintEn:'Cocoon, egg or casualty',reach:8,cell:'torch',cost:3},
 {id:'omni',fr:'Omniscanner',en:'Omniscanner',hintFr:'Porte, matériel ou obstacle',hintEn:'Hatch, supplies or obstacle',reach:16,cell:'m314',cost:2}
];
const equipment=GEAR.map(([id,fr,en,range,drain,hintFr,hintEn])=>({id,fr,en,range,drain,hintFr,hintEn,flying:id==='tecker'||id==='pups'}));
const permitted=(m,id)=>!m.unarmed&&!m.homageSite&&(!m.archiveIsolated||m.id==='archive-otago'&&['detector','tecker'].includes(id));
const horizontal=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y??0)-(b.y??0),a.z-b.z);
const unit=(x,z)=>{const d=Math.hypot(x,z)||1;return {x:x/d,z:z/d};};
const validPoint=q=>q&&['x','y','z'].every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<1e6);
const xyz=({x,y,z})=>({x,y,z});
const frame=q=>({id:q.id,charge:q.charge,uses:q.uses,phase:q.phase,
 ...(q.point?{point:xyz(q.point),...(q.flying?{goal:xyz(q.goal)}:{})}:{}),
 ...(q.id==='pups'&&q.survey.length?{survey:q.survey.map(xyz),sector:q.sector}:{})});

function fillItem(spec,saved,mission){
 const q={...spec,allowed:permitted(mission,spec.id),charge:100,uses:0,phase:'ready',point:null,goal:null,
  detected:[],timer:0,survey:[],sector:0,offline:false,wait:0};
 if(!saved)return q;
 const {phase,point,goal,charge,uses,survey=[],sector=0}=saved;
 const placed=phase==='active'||phase==='returning';
 if(!q.allowed||!Number.isSafeInteger(uses)||uses<1||uses>1e6||!Number.isFinite(charge)||charge<0||charge>100||
  !placed&&phase!=='ready'||placed!==!!point||placed&&!validPoint(point)||phase==='returning'&&(!q.flying||!charge)||
  !!goal!==(placed&&q.flying)||goal&&!validPoint(goal)||
  !Array.isArray(survey)||survey.length>RAYS||!survey.every(validPoint)||survey.length&&(!placed||q.id!=='pups')||
  !Number.isInteger(sector)||sector<0||sector>=RAYS||survey.length<RAYS&&sector!==survey.length)throw Error('Invalid instrument state');
 return Object.assign(q,{phase,point:point?xyz(point):null,goal:goal?xyz(goal):null,charge,uses,survey:survey.map(xyz),sector});
}
const RAYS=36;
const FAILURES={
 restricted:['Matériel non attribué','Equipment not issued'],busy:['Libérez les mains','Free your hands first'],
 blocked:['Dégagez la zone de pose','Clear the deployment area'],out:['Rapprochez-vous pour reprendre le matériel','Move closer to collect the device'],
 empty:['Batterie vide','Battery depleted'],link:['Liaison interrompue','Signal lost'],returning:['Rappel en cours','Returning'],
 launched:['Appareil en service','Unit deployed'],recovered:['Appareil récupéré','Unit collected'],stalled:['Retour bloqué · récupérez le drone','Return blocked · collect the drone']
};
// Transit is stricter than a site checkpoint. A deployed item always stays
// in the local frame until its owner or the rescue party recovers it.
export function packedInstruments(saved=[]){
 if(!Array.isArray(saved)||saved.length>equipment.length||new Set(saved.map(a=>a?.id)).size!==saved.length)
  throw Error('Invalid instrument case');
 return saved.map(q=>{
  const spec=equipment.find(a=>a.id===q?.id);
  if(!spec||q.phase!=='ready'||q.point||q.goal)throw Error('Invalid instrument case');
  return frame(fillItem(spec,q,{}));
 });
}
export function createInstruments({mission,site,nav,player,enemies,mates,civilians,gun,emit,makeNoise,
 eggs=[],cocoons=[],turrets=[],loot=[],pools=[],pulse=null,emp=()=>false,radioBlocked=null,roof=()=>Infinity,
 clearance=(o,d,k)=>rayDistance(site,o,d,k)},saved){
 if(saved!==undefined&&(!Array.isArray(saved)||saved.length>equipment.length||
  saved.some(q=>!equipment.some(s=>s.id===q?.id))||new Set(saved.map(q=>q.id)).size!==saved.length))throw Error('Invalid instruments');
 const items=equipment.map(spec=>fillItem(spec,saved?.find(q=>q.id===spec.id),mission));
 const [,scout,,beacon]=items;
 let note=null,handTimer=.36,returnField=null,returnCell=null;
 const staticStorm=/silica|silice/i.test(mission.hazard??'');
 const at=q=>physicalPoint(site,q);
 function pulseNear(p){
  return beacon.point&&beacon.charge>0&&!emp(beacon.point)&&distance(at(beacon.point),at(p))<=beacon.range;
 }
 const disrupted=p=>Boolean(emp(p)||pulseNear(p));
 const radio=q=>!!q.point&&(distance(at(q.point),at(player))>54||
  (q.id!=='jammer'&&(disrupted(q.point)||disrupted(player)))||
  (q.id==='jammer'&&emp(q.point))||(radioBlocked?radioBlocked():q.id==='pups'&&staticStorm&&!site.indoor));
 const humanPoint=()=>({x:player.x,y:player.y+(player.crouch?.84:1.26),z:player.z});
 function notify(q,why){
  const [fr,en]=FAILURES[why];note={id:q.id,why,fr,en,left:2.7};
  emit('instrument',{id:q.id,why});
 }
 function collect(q){
  q.phase='ready';q.detected.length=0;q.point=null;q.goal=null;q.offline=false;
  q.survey.length=0;q.sector=q.timer=q.wait=0;notify(q,'recovered');emit('checkpoint',{reason:'instrument'});
 }
 const clear=(a,b)=>clearLine(site,a,b,{y0:a.y,y1:b.y});
 const canCollect=q=>q.point&&horizontal(player,q.point)<=2.15&&Math.abs(player.y+.83-q.point.y)<1.9&&clear(humanPoint(),q.point);
 // A probe reports one surface in the aim cone, never an unexplored room
 // or an AI contact on the other side. Results belong to the time of the scan.
 function handheld(){
  if(!gun||!permitted(mission,'omni'))return [];
  const battery=gun.state;
  return probes.map(q=>{
   const charge=q.cell==='torch'?battery.torchBatteryPct:battery.m314BatteryPct;
   return {...q,available:permitted(mission,q.id)&&charge>q.cost,charge};
  });
 }
 function inspect(probe,busy){
  if(!gun||!permitted(mission,probe.id))return notify(probe,'restricted');
  if(busy)return notify(probe,'busy');
  if(disrupted(player))return notify(probe,'link');
  if(!gun.drainTacticalBattery(probe.cell,probe.cost).ok)return notify(probe,'empty');
  const eye=player.y+(player.crouch?1.05:1.6),origin=[player.x,eye,player.z],cp=Math.cos(player.pitch);
  const forward=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp];
  const limit=clearance(origin,forward,probe.reach);
  let nearest=probe.reach,at=origin.map((v,j)=>v+limit*forward[j]),label=null;
  function candidate(q,height,radius,info){
   const x=q.x-player.x,z=q.z-player.z,y=height-eye,d=Math.hypot(x,y,z);
   if(d<.1||d>nearest)return;
   const along=x*forward[0]+y*forward[1]+z*forward[2];
   if(along<0||Math.hypot(x-along*forward[0],y-along*forward[1],z-along*forward[2])>radius+.075*d)return;
   if(clearance(origin,[x/d,y/d,z/d],d)<d-.025)return;
   nearest=d;at=[q.x,height,q.z];label=info;
  }
  if(probe.id==='xray'){
   const captive=q=>q.infected?['Présence parasite','Parasite detected']:['Aucun parasite détecté','No parasite detected'];
   for(const k of cocoons)if(k.state==='held')candidate(k,k.y+1.2,.52,captive(k));
   for(const c of civilians)if(c.hp>0&&!c.safe&&!c.aboard)candidate(c,c.y+1.2,.52,captive(c));
   for(const m of mates)if(!m.aboard&&!m.safe)candidate(m,m.y+(m.down?.42:1.25),.57,m.down?
    ['Blessé à évacuer','Casualty awaiting evacuation']:[m.name+' · '+Math.ceil(m.hp)+' PV',m.name+' · '+Math.ceil(m.hp)+' HP']);
   for(const g of eggs)if(g.state!=='dead')candidate(g,g.y+.45,.5,g.bound>0?['Œuf isolé','Egg contained']:
    g.state==='opening'?['Éclosion imminente','Hatching imminent']:g.state==='closed'?['Œuf viable','Viable egg']:['Coque vide','Empty shell']);
   for(const e of enemies)if(e.hp>0&&!e.gone&&!e.hidden&&e.cloak<.6)candidate(e,e.mid,.61,
    e.range?['Plaque inerte','Inert plate']:e.spec?.lineage==='automaton'?['Automate','Automaton']:
     e.kind==='joe'||e.spec?.machine?['Synthétique','Synthetic']:['Activité biologique','Biological activity']);
  }else{
   for(const d of site.doors){
    const x=d.axis==='x',sign=Math.sign(x?player.x-d.x:player.z-d.z)||1;
    candidate({x:d.x+(x?.16*sign:0),z:d.z+(x?0:.16*sign)},1.4,d.width*.47,
     d.sealed||hasPressure(d)?['Sas isolé','Sealed airlock']:d.pad?['Clavier de sécurité','Security keypad']:
     d.welded?['Soudure à découper','Cut weld']:d.motion?.jammed?['Battant coincé','Jammed leaf']:
     d.mode==='crank'&&!d.jacked?['Manivelle ou clé de maintenance','Crank or maintenance jack']:['Passage standard','Standard passage']);
   }
   for(const q of loot)if(!q.taken)candidate(q,q.y+.24,.49,q.kind==='ammo'?['Munitions','Ammunition']:
    q.kind==='med'?['Soins','Dressings']:['Renseignements','Intelligence']);
   for(const t of turrets)candidate(t,t.y+.81,.5,['Sentinelle · '+t.rounds+' coups','Sentry · '+t.rounds+' rounds']);
   for(const q of pools)if(!q.blood)candidate(q,q.y??site.ground(q.x,q.z)+.09,q.r,['Acide au sol','Acid spill']);
  }
  const span=label?nearest:limit,range=' · '+span.toFixed(1)+' m';
  if(!label)label=probe.id==='xray'?['Aucun signal biologique','No biological signal']:
   span<probe.reach?['Obstacle','Obstacle']:['Voie libre','Line clear'];
  note={id:probe.id,why:'analysis',fr:label[0]+range,en:label[1]+range,left:4,at};
  makeNoise(player.x,player.z,3);
  emit('instrument',{id:probe.id,why:'analysis',at});emit('checkpoint',{reason:'instrument'});
 }
 function command(id,busy){
  const probe=probes.find(p=>p.id===id);
  if(probe)return inspect(probe,busy);
  const q=items.find(i=>i.id===id);if(!q)return;
  if(!q.allowed)return notify(q,'restricted');
  if(busy)return notify(q,'busy');
  if(q.point){
   if(canCollect(q))return collect(q);
   if(!q.flying||!q.charge)return notify(q,'out');
   if(radio(q))return notify(q,'link');
   q.phase='returning';q.wait=0;notify(q,'returning');emit('checkpoint',{reason:'instrument'});return;
  }
  if(!q.charge||q.uses>=1e6)return notify(q,'empty');
  const dx=Math.sin(player.yaw),dz=Math.cos(player.yaw),origin=humanPoint();
  const point=length=>{
   const x=player.x+length*dx,z=player.z+length*dz;
   const floor=site.ground(x,z),y=q.flying?Math.max(floor+.47,Math.min(roof(x,z)-.35,origin.y)):floor+.18;
   return {x,y,z};
  };
  const a=point(q.flying?.79:1.29);
  if(!validPoint(a)||!clear(origin,a)||!q.flying&&(!player.grounded||site.zeroG||Math.abs(a.y-.18-player.y)>.4||
    !nav.free(nav.cell(a.x,a.z))||site.doors.some(d=>horizontal(d,a)<1)||items.some(o=>o.point&&horizontal(a,o.point)<.48)))return notify(q,'blocked');
  q.point=a;
  if(q.flying){
   const length=rayDistance(site,[origin.x,origin.y,origin.z],[dx,0,dz],q.id==='pups'?8:13);
   let k=Math.max(.79,length-.35),b=point(k);
   while(k>1&&(!validPoint(b)||!clear(a,b)))b=point(k-=.5);
   q.goal=validPoint(b)&&clear(a,b)?b:xyz(a);
  }
  q.phase='active';q.uses++;q.timer=0;q.offline=radio(q);
  makeNoise(a.x,a.z,q.flying?7:4);
  notify(q,'launched');emit('checkpoint',{reason:'instrument'});
 }
 function fly(q,dt){
  const a=q.point,back=q.phase==='returning',target=back?humanPoint():q.goal;
  if(back&&distance(a,target)<.84&&canCollect(q)){collect(q);return;}
  if(distance(a,target)<.02)return;
  let d=unit(target.x-a.x,target.z-a.z);
  // A recall follows open cells around corners. A sealed hatch or a change
  // of deck cannot teleport the drone into the player's pocket.
  if(back&&!clear(a,target)){
   const cell=nav.cell(player.x,player.z);
   if(!returnField||cell!==returnCell){returnField=nav.paths(player.x,player.z);returnCell=cell;}
   const step=nav.toward(returnField,a.x,a.z);
   if(step&&!step.well&&step.left>0)d=step;
  }
  const stride=Math.min(dt*(back?6:3.75),horizontal(target,a));
  const x=a.x+d.x*stride,z=a.z+d.z*stride;
  const y=Math.max(site.ground(x,z)+.48,Math.min(roof(x,z)-.36,a.y+Math.max(-2*dt,Math.min(2*dt,target.y-a.y))));
  const b={x,y,z};
  if(validPoint(b)&&clear(a,b)&&distance(a,b)<dt*8+.015){
   a.x=x;a.y=y;a.z=z;q.wait=0;
  }else if(!back)q.goal=xyz(a);
  else{
   q.wait+=dt;
   if(q.wait>1){q.phase='active';q.goal=xyz(a);q.wait=0;returnField=null;notify(q,'stalled');}
  }
 }
 function sweep(q){
  // One bearing per step. No through-wall projection or entity labels.
  const a=q.point,angle=q.sector*(Math.PI*2/RAYS),dx=Math.sin(angle),dz=Math.cos(angle);
  const reach=rayDistance(site,[a.x,a.y,a.z],[dx,0,dz],q.range);
  const x=a.x+dx*reach,z=a.z+dz*reach,y=site.ground(x,z);
  q.survey[q.sector]={x,y:Number.isFinite(y)?y:a.y,z};
  q.sector=(q.sector+1)%RAYS;
 }
 const movers=()=>[...enemies,...mates,...civilians].filter(e=>e.hp>0&&!e.hidden&&!e.gone&&!e.aboard);
 const motion=(source,range)=>{
  const o=at(source);
  const contacts=movers().map((e,i)=>{const p=at(e);return {id:String(i),position:[p.x,p.y,p.z],speed:e.trackerSpeed??0,ref:e};});
  const result=scanMotionTracker([o.x,o.y,o.z],contacts,{rangeM:range});
  return {list:result.contacts.map(c=>contacts[Number(c.id)].ref),ping:result.pingIntervalMs};
 };
 function tickHand(dt){
  if(!player.tracker){handTimer=.36;return;}
  handTimer-=dt;
  if(handTimer>0)return;
  if(!gun.drainTacticalBattery('m314',.065).ok){player.tracker=false;notify({id:'m314'},'empty');return;}
  const reading=pulse?.();
  const ping=reading?reading.pingIntervalMs:disrupted(player)?null:motion(player,30).ping;
  if(ping&&!site.airless)makeNoise(player.x,player.z,5.75);
  if(reading&&(ping||reading.interference))emit('trackerPing',{
   interval:ping,bearing:reading.bearing,interference:reading.interference
  });
  handTimer=ping?ping*.001:.65;
 }
 function step(dt){
  if(note&&(note.left-=dt)<=0)note=null;
  tickHand(dt);
  for(const q of items){
   if(!q.point||!q.charge)continue;
   q.charge=Math.max(0,q.charge-dt*q.drain);
   q.offline=radio(q);
   if(!q.charge){q.phase='active';q.detected.length=0;notify(q,'empty');continue;}
   if(q.offline){q.detected.length=0;continue;}
   if(q.flying)fly(q,dt);
   if(!q.point)continue;
   q.timer-=dt;if(q.timer>0)continue;
   q.timer=q.id==='pups'?.08:q.id==='detector'?.44:.25;
   if(q.id==='pups')sweep(q);
   else if(q.id==='tecker'){
    q.detected=enemies.filter(e=>e.hp>0&&!e.surrendered&&!e.hidden&&!e.gone&&!(e.cloak>.6)&&horizontal(q.point,e)<q.range&&
     clearLine(site,q.point,e,{y0:q.point.y,y1:e.mid}));
    if(q.detected.length)makeNoise(q.point.x,q.point.z,4);
   }else if(q.id==='detector'){
    const report=motion(q.point,q.range);q.detected=report.list;
    if(report.ping){q.timer=report.ping*.001;makeNoise(q.point.x,q.point.z,8);}
   }
  }
 }
 function readItem(q){
  const range=q.point?distance(at(q.point),at(player)):null;
  const state=!q.allowed?'restricted':q.point&&!q.charge?'lost':!q.charge?'empty':q.offline?'offline':q.phase;
  const source=q.point&&at(q.point),p=at(player);
  return {location:source?{x:source.x-p.x,y:source.y-p.y,z:source.z-p.z}:null,id:q.id,fr:q.fr,en:q.en,hintFr:q.hintFr,hintEn:q.hintEn,state,
   available:q.allowed&&(!!q.point||q.charge>0),flying:q.flying,canCollect:canCollect(q),
   range:q.range,distance:range,uses:q.uses,charge:q.charge,hits:q.id==='pups'?q.survey.length:q.detected.length};
 }
 function read(){
  const p=at(player),contacts=[];
  for(const q of items)if(q.point&&q.charge&&!q.offline){
   const list=q.id==='pups'?q.survey:q.detected;
   for(const e of list){
    if(e.hidden||e.gone||e.hp<=0||e.aboard)continue;
    const c=at(e);
    contacts.push({x:c.x-p.x,y:c.y-p.y,z:c.z-p.z,kind:q.id==='detector'?'motion':q.id==='pups'?'route':'scan',device:q.id,d:distance(p,c)});
   }
  }
  return {items:items.map(readItem),probes:handheld(),contacts,signal:!disrupted(player),note:note?{...note}:null};
 }
 return {items,step,command,read,disrupted,
  ...(site?.planetary?{extractDevices(){
   for(const q of items)if(q.point)collect(q);
  }}:{}),
  get scan(){return note?.at&&note.left>=2.7?note:null;},
  get visible(){return !!note||items.some(q=>q.point);},
  marked:e=>!!scout.point&&!scout.offline&&scout.detected.includes(e)&&!e.hidden&&e.hp>0,
  checkpoint:()=>items.filter(q=>q.uses).map(frame)};
}
