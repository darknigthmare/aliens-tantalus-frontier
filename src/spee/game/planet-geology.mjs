// The survey, sites and dig stations all use the same physical Marine,
// sampled mineral identifiers, collision list and oxygen cylinder.
import {planar} from './patrol-chart.mjs';
import {lineOfSight} from './planet-scatter.mjs';
import {SURVEY_RULES} from './planet-survey.mjs';
import {GALLERY} from './planet-galleries.mjs';
import {localBiome} from './planet-biomes.mjs';
import {duration,geoCheck,GEO_LIMITS} from './planet-earthworks.mjs';
import {createHerd} from './planet-ecology.mjs';

const ok={ok:true},deny=reason=>({ok:false,reason});
const names={
 excavation:['Fouille','Excavation'],station:['Sonde de terrain','Field sensor'],
 drill:['Gisement','Deposit'],surface:['Surface','Surface']
};
const distance=(q,p)=>({x:q.x,y:q.y,z:q.z,yaw:Math.atan2(q.x-p.x,q.z-p.z),distance:planar(q,p)});
const stationKey=(q,kind)=>({id:kind+'/'+q.id,kind,fr:names[kind][0],en:names[kind][1],x:q.x,z:q.z});
const edits={geologyExtract:'open',geologyBuild:'built',geologyRemove:'stripped',geologyRestore:'restored'};

export function createGeology({s,land,chart,field,plan,siteId,scatter,survey,blueprint,emit,refresh}){
 const g=blueprint,t=g.t,p=field.player,origin=land.sample(0,0);
 const start=localBiome(land.body,origin.lat,origin.lon);
 const herd=createHerd(s,chart,field,land,plan,start,g,siteId);
 const fauna=!!herd?.members.length;
 const goals=[...g.rooms.map(q=>q.kind),...(fauna?['fauna']:[]),'drill'];
 let notice=null,previous={x:0,z:0,value:start};
 const foot=()=>s.role==='marine'&&p.grounded&&!p.down&&!p.latched&&p.health>0;
 const tracked=()=>g.rooms.find(q=>q.kind===t.target);
 geoCheck(!t.target||goals.includes(t.target));
 function region(q){
  if(planar(previous,q)<8)return previous.value;
  const {lat,lon}=land.sample(q.x,q.z);
  previous={x:q.x,z:q.z,value:localBiome(land.body,lat,lon)};
  return previous.value;
 }
 function log(a,action){
  const {lat,lon}=land.sample(a.x,a.z),{id,kind,fr,en}=a;
  const e={key:'geology',action,id,kind,fr,en,lat,lon};
  emit(e);notice={...e,until:s.time+6};
 }
 function occupied(q){
  const r=GEO_LIMITS.footprint/2;
  const inside=(a,w=0)=>a&&Math.abs(q.x-a.x)<r+w&&Math.abs(q.z-a.z)<r+w;
  if(inside(p,.36))return 'geoStep';
  if(s.crew.some(m=>!m.aboard&&inside(m,.42))||s.survey.beacons.some(a=>inside(a,.27))||
   herd?.members.some(m=>inside(m,.91))||field.arsenal.dropped.some(d=>inside(d,.54))||
   field.instrumentRig.items.some(a=>inside(a.point,.47))||field.turrets?.some(a=>inside(a,.68))||
   s.post?.active&&inside(s.post.active.subject,.75)||
   field.enemies.some(e=>e.hp>0&&!e.hidden&&inside(e,.64)))return 'geoBusy';
  if(g.changes.some(a=>a.id!==q.id&&a.patch.inside(q.x,q.z,r+.03)))return 'geoBusy';
  for(const b of chart.site.boxes){
   if(b.id===q.id||b.id==='survey-rig/'+q.id||b.mat==='lintel')continue;
   if(q.x+r>b.min[0]&&q.x-r<b.max[0]&&q.z+r>b.min[2]&&q.z-r<b.max[2])return 'geoBusy';
  }
  return null;
 }
 function terrainIssue(q){
  if(!g.checkSample(q))return 'geoReserved';
  let min=Infinity,max=-Infinity;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=q.x+1.49*i,z=q.z+1.49*j;
   if(land.wet(x,z)||plan.sites.some(a=>Math.max(Math.abs(x-a.x),Math.abs(z-a.z))<a.extent+.25))return 'geoReserved';
   const y=land.sample(x,z).y;
   min=Math.min(min,y);max=Math.max(max,y);
  }
  return max-min>.53?'slope':null;
 }
 function mine(){
  // Never send the operator back to a distant dig while standing at
  // another outcrop. Keep an existing dig or sample if both are in reach.
  const nearest=records=>records.reduce((a,b)=>a&&planar(a,p)<=planar(b,p)?a:b,null);
  const dec=nearest(g.changes);
  const source=nearest(s.survey.samples.filter(a=>a.place!=='lost'&&!g.row(a.id))
   .map(a=>scatter.resources.get(a.id)).filter(Boolean));
  const open=dec&&planar(dec,p)<=GEO_LIMITS.range;
  const sampled=source&&planar(source,p)<=GEO_LIMITS.range;
  const next=(!open&&!sampled)?survey.reports(36)[0]:null;
  if((open||sampled)||((source||dec)&&(!next||next.distance>2.3))){
   const q=open?dec:sampled?source:nearest([dec,source].filter(Boolean));
   const deposit=scatter.resources.get(q.id)??q;
   return {deposit,stage:g.row(q.id)?.stage??'fresh',at:q};
  }
  const q=next;
  const deposit=q?scatter.resources.get(q.id):null;
  return deposit?{deposit,stage:'sample',at:deposit}:null;
 }
 function active(){
  if(!t.target)return null;
  if(t.target==='drill'){
   if(!g.live)return {kind:'surveyOnly',actions:[]};
   const dig=mine();
   if(!dig)return {kind:'empty',actions:[]};
   const {stage,at,deposit:q}=dig;
   const label=stationKey(q,stage==='built'?'station':stage==='sample'?'drill':'excavation');
   const actions=stage==='sample'?['sample']:stage==='fresh'?['geologyExtract']:
    stage==='open'?['geologyBuild','geologyRestore']:stage==='built'?['geologySupply','geologyRemove']:['geologyRestore'];
   return {...label,...dig,actions,point:{x:at.x,y:at.y,z:at.z,height:stage==='built'?1.31:.58,
    id:stage==='built'?'survey-rig/'+at.id:at.id}};
  }
  const room=tracked(),done=t.records.includes(t.target);
  if(room){
   const breaker=room.kind==='ruin'&&!t.powered;
   const point=breaker?room.traces[0]:room.traces.at(-1);
   return {...room,point,done,actions:done?[]:[breaker?'geologyPower':'geologyRead']};
  }
  const wildlife=herd?.read();
  return wildlife?{...wildlife,point:wildlife,done,actions:done?[]:['geologyRead']}:null;
 }
 function reason(a,id){
  if(!g.live)return 'geoProtected';
  if(!a?.actions.includes(id))return 'geoRange';
  if(!foot())return 'foot';
  const d=planar(p,a.point);
  if(d>(a.kind==='fauna'?14:a.deposit?GEO_LIMITS.range:2.46))return 'geoRange';
  // A beacon or survey instrument in the cut can also block the ray to
  // its floor. Tell the operator what has to be retrieved first.
  if(a.deposit&&edits[id]){
   const blocked=occupied(a.deposit);
   if(blocked)return blocked;
  }
  if(!lineOfSight(chart,p,a.point))return 'geoRange';
  if(a.kind==='fauna'&&a.alert)return 'geoQuiet';
  if(a.kind==='ruin'&&t.powered&&t.gate<1)return 'geoPower';
  if(id==='sample')return survey.pack().length>=SURVEY_RULES.caseSlots?'full':
   survey.reports(2.3)[0]?.id===a.deposit.id?null:'geoRange';
  if(id==='geologySupply'){
   const stored=g.row(a.deposit.id);
   return stored?.air>0?null:'geoSpent';
  }
  if(id==='geologyExtract'){
   if(g.pending>=GEO_LIMITS.pits)return 'geoLimit';
   return terrainIssue(a.deposit);
  }
  return null;
 }
 function context(){
  const a=active(),id=a?.actions[0];
  return id&&!reason(a,id)&&!['geologyRestore','geologyRemove'].includes(id)?id:null;
 }
 function command(id){
  if(id==='geologyBack'){t.open=false;t.target=null;return ok;}
  if(id==='geologyMenu'||id==='geologyNext'){
   if(id==='geologyMenu')t.open=!t.open;
   else t.open=true;
   if(!t.target||id==='geologyNext')t.target=goals[(goals.indexOf(t.target)+1)%goals.length];
   return ok;
  }
  if(id==='geologyFollow'){if(!t.target)return deny('geoRange');t.open=false;return ok;}
  if(!Object.hasOwn(duration,id))return deny('unknown');
  const a=active(),why=reason(a,id);if(why)return deny(why);
  if(p.reloading||field.handling||s.team?.carry||s.post?.active?.stage==='held')return deny('busy');
  t.open=false;t.work={action:id,id:a.id,left:duration[id]};
  return ok;
 }
 function cancel(){t.work=null;}
 function complete(a,id){
  if(id==='geologyPower'){t.powered=true;return;}
  if(id==='geologyRead'){
   t.records.push(a.id);t.tally.surveys++;
   log({...a,x:a.point.x,z:a.point.z},'survey');return;
  }
  const q=a.deposit;
  if(id==='geologySupply'){
   const row=g.row(q.id);
   const transfer=Math.min(SURVEY_RULES.tank-s.survey.oxygen,row.air);
   s.survey.oxygen+=transfer;row.air=0;
   // The field sensor uses the same visibility and mapping rules as a scout.
   const count=survey.scout({x:q.x,z:q.z,y:a.at.y+1.17,id:a.id},34);
   emit({key:'survey',action:'station',count,oxygen:transfer});
   return;
  }
  g.commit(scatter,q,edits[id]);refresh();
  const extracted=id==='geologyExtract',built=id==='geologyBuild';
  if(extracted)t.tally.extractions++;
  if(built)t.tally.structures++;
  log(stationKey(q,built||id==='geologyRemove'?'station':'excavation'),extracted?'extract':built?'build':'restore');
 }
 function step(dt,interrupt){
  herd?.step(dt);
  if(t.powered&&t.gate<1){
   t.gate=Math.min(1,t.gate+dt*.88);
   g.doors(t.gate);
  }
  const w=t.work;
  if(!w)return;
  const a=active();
  if(interrupt||!a||a.id!==w.id||reason(a,w.action)){cancel();return;}
  w.left=Math.max(0,w.left-dt);
  if(w.left<1e-8){cancel();complete(a,w.action);}
 }
 function guide(a,actor){
  if(!a?.point)return null;
  if(!a.patch)return a.point;
  const x=actor.x-a.x,z=actor.z-a.z;
  if(a.done){
   if(a.kind==='ruin'&&z>GALLERY.gate-.74)return {...a.inner,z:a.z+GALLERY.gate-.9,part:'arch'};
   if(z>-.33)return a.inner;
   return a.entry;
  }
  if(!a.patch.inside(actor.x,actor.z)||z< -12&&Math.abs(x)>1.21)return a.entry;
  if(z< -2.13)return a.inner;
  if(a.kind==='ruin'&&t.powered&&z<GALLERY.gate+.4)return {...a.inner,z:a.z+GALLERY.gate+.78,part:'arch'};
  return a.point;
 }
 function read(actor){
  if(!t.target&&!t.work)return {open:false};
  const a=active(),next=guide(a,actor),q=a?.deposit;
  const actions=(a?.actions??[]).map(id=>({id,reason:reason(a,id)}));
  const visible=q&&(survey.known.has(q.id)||survey.used.has(q.id));
  const inside=!!g.contains(p.x,p.z);
  const target=next?{...distance(next,actor),part:next.part}:null;
  if(target&&land.away&&(a.patch||a.kind==='fauna'))Object.assign(target,chart.domain.vector(actor,next));
  return {open:t.open,target:t.target,choices:goals.length,region:region(actor),active:g.live,
   protected:!g.live&&!t.legacy,legacy:t.legacy,kind:a?.kind,fr:a?.fr,en:a?.en,step:target,
   working:t.work,actions,stage:a?.stage,inside,known:visible? q.mineral:null,alert:a?.alert,count:a?.count,
   done:a?.done,gate:t.gate,powered:t.powered,depth:inside?Math.max(0,land.sample(p.x,p.z).y-p.y):0,
   notice:s.time<notice?.until?notice:null,records:t.records.length,
   air:q?g.row(q.id)?.air??0:0,inventory:g.inventory.economy.stocks,changes:g.pending};
 }
 if(t.work!==null){
  const w=t.work;
  geoCheck(w&&Object.hasOwn(duration,w.action)&&Number.isFinite(w.left)&&w.left>0&&w.left<=duration[w.action]&&
   !t.open&&t.target&&s.role==='marine'&&!s.survey.work&&!s.facilities?.work&&!s.rescue&&
   !s.team?.work&&!s.team?.carry&&!s.post?.active?.work&&s.post?.active?.stage!=='held');
  const a=active();
  geoCheck(a&&a.id===w.id&&a.actions.includes(w.action)&&!reason(a,w.action));
 }
 const result=()=>({...t.tally});
 return {plan:g,herd,region,read,command,context,step,cancel,result,removed:g.removed,cutouts:g.cutouts,
  journal:g.journal,contain:previous=>g.contain(p,previous),get busy(){return !!t.work;},
  get sheltered(){return s.role==='marine'&&g.sheltered(p);}};
}
