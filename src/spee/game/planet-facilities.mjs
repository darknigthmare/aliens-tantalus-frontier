// Facilities retain local mechanical state and survey notes only. Quest,
// garrison and career ledgers remain owned by their original modules.
import {rng,clearLine} from './site.mjs';
import {planar} from './patrol-chart.mjs';
const ok={ok:true},deny=reason=>({ok:false,reason});
const hallSignal=kind=>kind==='relay'||kind==='observatory';
const times={sitePower:1.75,siteLog:1.42,siteChannel:.62,siteBack:.62};
const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<8;
const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const title=q=>({id:q.marker.id,fr:q.marker.fr,en:q.marker.en,kind:q.marker.kind,shore:!!q.shore});
const doorFree=(p,q)=>!p||Math.abs(p.x-q.x)>1.65||Math.abs(p.z-q.z+3.8)>.82||p.y>q.y+2.86;
const gateTarget=q=>q.control.opened?1:0;
const within=(p,q)=>q.hall&&Math.abs(p.x-q.x)<4.39&&Math.abs(p.z-q.z)<3.8;
function movePanels(q){
 for(let j=0;j<2;j++){
  const sign=j===0?-1:1,leaf=q.leaves[j];
  const x=q.x+sign*(.6+1.23*q.control.gate);
  leaf.min[0]=x-.6;leaf.max[0]=x+.6;
 }
}
export function createPlanetFacilities({s,land,field,plan,chart,emit}){
 const {sites}=plan,p=field.player;
 const r=s.facilities??={records:[],target:null,work:null};
 const registry=plan.registry??sites;
 const known=new Map(registry.map(q=>[q.marker.id,q]));
 if(!Array.isArray(r.records)||r.records.length>registry.length||r.records.some(q=>!q?.id)||new Set(r.records.map(q=>q.id)).size!==r.records.length||
   r.target!==null&&!known.has(r.target)||r.work&&(s.role!=='marine'||!known.has(r.work.id)||
   !Object.hasOwn(times,r.work.action)||!between(r.work.left,0,times[r.work.action])||s.survey.work))
   throw Error('Invalid planetary facilities');
 for(const item of r.records){
  const q=known.get(item.id);
  if(!q||!integer(item.channel)||!between(item.gate,0,1)||typeof item.powered!=='boolean'||typeof item.opened!=='boolean'||
    typeof item.recorded!=='boolean'||!q.hall&&(!item.powered||item.gate||item.opened)||
    !item.powered&&(item.gate||item.opened||item.recorded))throw Error('Invalid outpost state');
  q.control=item;
 }
 for(const q of registry){
  q.signal=hallSignal(q.marker.kind);
  if(q.inactive)continue;
  delete q.control;
  const prior=r.records.find(a=>a.id===q.marker.id);if(prior)q.control=prior;
  q.channel=Math.floor(rng('station/'+q.marker.id)()*8);
  if(!q.control){
   q.control={id:q.marker.id,powered:!q.hall,opened:false,gate:0,recorded:false,channel:(q.channel+6)%8};
   r.records.push(q.control);
  }
  if(q.signal&&q.control.recorded&&q.channel!==q.control.channel)throw Error('Invalid antenna alignment');
  if(q.hall)movePanels(q);
 }
 const routeId=s.traverse?.target?.id;
 if(routeId&&!r.work&&sites.some(a=>a.marker.id===routeId))r.target=routeId;
 if(r.target===null||known.get(r.target)?.inactive)r.target=sites[0]?.marker.id??null;
 let notice=null;
 function point(q,part,eye){
  const all=q.contacts.filter(a=>a.part===part);
  return all.length<2?all[0]:all[+(eye.z>q.z-3.8)];
 }
 function task(q){
  const c=q.control;
  if(!q.hall)return {part:'plaque',action:'siteLog'};
  if(!c.powered)return {part:'supply',action:'sitePower'};
  if(!c.opened&&!(s.role==='marine'&&within(p,q)))return {part:'gate',action:'siteHatch'};
  return {part:'terminal',action:q.signal&&c.channel!==q.channel?'siteChannel':'siteLog'};
 }
 function reachable(a){
  if(!a||s.role!=='marine'||!p.grounded||Math.abs(p.y-a.y)>1.1||planar(a,p)>2.38)return false;
  const filtered=chart.site.boxes.filter(b=>b.id!==a.id);
  if(!clearLine({boxes:filtered,doors:[]},p,a,{y0:p.y+(p.crouch?.88:1.42),y1:a.y+1.16}))return false;
  return land.ground((a.x+p.x)/2,(a.z+p.z)/2)<a.y+.66;
 }
 function gateIssue(q,moving=false){
  if(!q.control.powered)return 'power';
  if(!q.control.opened&&!moving)return null;
  if(s.role==='marine'&&!doorFree(p,q)||s.crew.some(m=>!m.aboard&&!doorFree(m,q))||s.survey.beacons.some(b=>!doorFree(b,q))||
   s.post?.active?.task==='evacuate'&&s.post.active.stage!=='transit'&&!doorFree(s.post.active.subject,q)||
   field.enemies.some(e=>e.post&&e.hp>0&&!e.hidden&&!doorFree(e,q))||
   field.instrumentRig.items.some(a=>!doorFree(a.point,q))||field.arsenal.dropped.some(d=>!doorFree(d,q)))return 'threshold';
  return null;
 }
 function contact(){
  if(s.role!=='marine')return null;
  let best=null,near=Infinity;
  for(const q of sites){
   if(planar(q,p)>q.r+3)continue;
   const c=q.control;
   for(const a of q.contacts){
    const d=planar(p,a);
    if(d>=near||a.part==='supply'&&c.powered||!reachable(a))continue;
    let action='siteLog';
    if(a.part==='supply')action='sitePower';
    if(a.part==='gate')action='siteHatch';
    if(a.part==='terminal'&&q.signal&&c.channel!==q.channel)action='siteChannel';
    near=d;best={q,a,action,d};
   }
  }
  return best;
 }
 // While on foot the last metres lead to the switch, hatch or terminal.
 // Keep the map marker fixed and the saved address independent of the current task.
 function guide(target,actor){
  const q=known.get(target.id);
  if(s.role!=='marine'||!q||q.inactive||!q.control||!sites.includes(q))return null;
  // A landing pad may carry the same place id. An explicit point stays a point.
  const d=target.lon-q.marker.lon;
  if(Math.abs(target.lat-q.marker.lat)>1e-10||Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>1e-10)return null;
  const {part,action}=task(q),a=point(q,part,actor);
  return a?{point:a,action}:null;
 }
 function read(actor){
  const hit=contact(),q=hit?.q??known.get(r.target);
  if(!q)return null;
  const c=q.control,t=task(q),a=point(q,t.part,actor);
  const recent=s.role==='marine'&&notice&&s.time<notice.until?known.get(notice.id):null;
  return {...title(q),powered:c.powered,gate:c.gate,opened:c.opened,recorded:c.recorded,
   action:hit?.action??null,reason:hit?.action==='siteHatch'?gateIssue(q):null,objective:t.action,active:hit?.a.part??null,channel:q.signal?c.channel:null,
   expected:q.signal?q.channel:null,signal:q.signal,work:r.work?.action??null,left:r.work?.left??0,
   x:a.x,y:a.y,z:a.z,distance:planar(a,actor),yaw:Math.atan2(a.x-actor.x,a.z-actor.z),
   note:recent?{fr:recent.marker.findFr??recent.marker.fr,en:recent.marker.findEn??recent.marker.en}:null};
 }
 function message(q,action){
  const m=q.marker;
  emit({key:'landmark',action,...title(q),lat:m.lat,lon:m.lon,
   ...(m.missionId?{missionId:m.missionId}:{}),...(m.fortId?{fortId:m.fortId}:{})});
 }
 function record(q){
  const isNew=!q.control.recorded;
  q.control.recorded=true;notice={id:q.marker.id,until:s.time+10};message(q,isNew?'recorded':'reviewed');
 }
 function command(id){
  if(!sites.length)return deny('unknown');
  if(r.work||s.survey.work||s.rescue)return deny('busy');
  if(id==='siteNext'){
   const i=sites.findIndex(q=>q.marker.id===r.target);r.target=sites[(i+1)%sites.length].marker.id;return ok;
  }
  if(s.role!=='marine')return deny('foot');
  if(p.down||p.latched||p.reloading||field.handling)return deny('busy');
  const hit=contact();if(!hit)return deny('siteRange');
  const {q,a}=hit,c=q.control;
  if(id!=='sitePower'&&!c.powered)return deny('power');
  if(id==='siteHatch'&&a.part==='gate'){
   const issue=gateIssue(q);if(issue)return deny(issue);
   c.opened=!c.opened;message(q,c.opened?'opening':'closing');return ok;
  }
  if(id==='siteLog'&&hit.action==='siteChannel')return deny('tune');
  if(id!==hit.action&&!(id==='siteBack'&&hit.action==='siteChannel'))return deny('siteRange');
  if(id==='siteLog'&&c.recorded){record(q);return ok;}
  r.target=q.marker.id;
  r.work={id:q.marker.id,part:a.part,action:id,left:times[id]};
  message(q,'working');return ok;
 }
 function cancel(){if(r.work)message(known.get(r.work.id),'cancelled');r.work=null;}
 function step(dt,interrupt){
  for(const q of sites){
   const c=q.control;if(!q.hall||c.gate===gateTarget(q))continue;
   if(!c.opened&&gateIssue(q,true)){c.opened=true;message(q,'blocked');}
   c.gate=Math.min(1,Math.max(0,c.gate+(c.opened?1:-1)*dt/.96));movePanels(q);
  }
  const job=r.work;if(!job)return;
  const q=known.get(job.id),c=q.control,a=point(q,job.part,p);
  if(interrupt||p.down||p.health<=0||!reachable(a)){cancel();return;}
  job.left-=dt;if(job.left>1e-8)return;
  r.work=null;
  if(job.action==='sitePower'){c.powered=true;message(q,'online');}
  else if(job.action==='siteChannel'||job.action==='siteBack'){
   c.channel=(c.channel+(job.action==='siteChannel'?1:7))%8;
   message(q,c.channel===q.channel?'linked':'tuning');
  }else if(job.action==='siteLog')record(q);
 }
 // Cap jumps against the physical roof, including in lunar gravity.
 function contain(previousY){
  for(const q of sites){
   if(!within(p,q))continue;
   if(previousY>=q.y+3.52){
    if(p.y<q.y+3.55){p.y=q.y+3.55;p.vy=0;p.grounded=true;}
   }else{
    const top=q.y+3.31-(p.crouch?1.13:1.8);
    if(p.y>top){p.y=top;p.vy=Math.min(0,p.vy);}
   }
  }
 }
 if(r.work){
  const q=known.get(r.work.id),w=r.work;
  if(!point(q,w.part,p)||w.part!==task(q).part||w.action!==task(q).action&&
    !(w.action==='siteBack'&&task(q).action==='siteChannel'))throw Error('Invalid facility task');
 }
 return {sites,registry,read,guide,contact,command,step,cancel,contain,get busy(){return !!r.work;},
  get sheltered(){return s.role==='marine'&&sites.some(q=>within(p,q)&&p.y<q.y+3.52);}};
}
