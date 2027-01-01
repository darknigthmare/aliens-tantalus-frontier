// A field case contains three sealed slots. A deposited sample stays in its
// receiving vehicle until physically returned to the dropship.
import {at,distance,planar,obstruction} from './patrol-chart.mjs';
import {lineOfSight} from './planet-scatter.mjs';

export const SURVEY_RULES=Object.freeze({caseSlots:3,hold:96,beacons:3,tank:480,apcAir:720,beaconLife:1800});
const L=SURVEY_RULES,ok={ok:true},deny=reason=>({ok:false,reason});
const finite=Number.isFinite;
export const MINERALS=Object.freeze({
 basalt:['Basalte','Basalt'],oxide:['Oxyde de fer','Iron oxide'],silicate:['Silicate','Silicate'],
 frost:['Glace','Ice'],carbon:['Composé carboné','Carbon compound'],sulfur:['Soufre','Sulfur']
});
export function createSurveyState(){
 return {samples:[],mapped:[],beacons:[],stock:Array(L.beacons).fill(L.beaconLife),serial:0,work:null,oxygen:L.tank,reserve:L.apcAir};
}
export function createPlanetSurvey({s,land,chart,field,scatter,emit,atAccess}){
 const r=s.survey,p=field.player;
 const validId=v=>typeof v==='string'&&/^-?\d{1,5},-?\d{1,5}\/(?:s|\d{1,2})$/.test(v);
 const inRange=(x,min,max)=>finite(x)&&x>=min&&x<=max;
 if(!r||!Array.isArray(r.samples)||!Array.isArray(r.beacons)||!Array.isArray(r.mapped)||
  !Array.isArray(r.stock)||r.stock.length+r.beacons.length!==L.beacons||!r.stock.every(n=>inRange(n,0,L.beaconLife))||
  r.samples.length>L.hold||r.mapped.length>256||r.beacons.length>L.beacons||!Number.isSafeInteger(r.serial)||r.serial<0||
  !inRange(r.oxygen,0,L.tank)||!inRange(r.reserve,0,L.apcAir)||
  !r.mapped.every(validId)||new Set(r.mapped).size!==r.mapped.length||
  !r.samples.every(q=>q&&validId(q.id)&&Object.hasOwn(MINERALS,q.mineral)&&inRange(q.lat,-Math.PI/2,Math.PI/2)&&
   inRange(q.lon,-Math.PI,Math.PI)&&finite(q.heightM)&&['pack','apc','ship','lost'].includes(q.place))||
  r.samples.filter(q=>q.place==='pack').length>L.caseSlots||new Set(r.samples.map(a=>a.id)).size!==r.samples.length||
  !r.beacons.every(b=>b&&inRange(b.x,-chart.R,chart.R)&&inRange(b.z,-chart.R,chart.R)&&finite(b.y)&&
   inRange(b.charge,0,L.beaconLife)&&Number.isSafeInteger(b.id)&&b.id>0&&b.id<=r.serial)||
  new Set(r.beacons.map(b=>b.id)).size!==r.beacons.length||
  r.work&&(!['sample','store'].includes(r.work.kind)||!inRange(r.work.time,0,1.3)||s.role!=='marine'||
   (r.work.kind==='sample'?!validId(r.work.id):!['ship','apc'].includes(r.work.id))))throw Error('Invalid planetary survey');
 const used=new Set(r.samples.map(q=>q.id)),known=new Set(r.mapped);
 let revision=0,previousSector=-1;
 const pups=()=>field.instrumentRig.items.find(a=>a.id==='pups');
 const pack=()=>r.samples.filter(q=>q.place==='pack');
 const closeBeacon=()=>r.beacons.find(b=>distance(b,p)<2.13);
 function reveal(q){
  if(known.has(q.id)||used.has(q.id))return false;
  if(r.mapped.length>=256)known.delete(r.mapped.shift());
  r.mapped.push(q.id);known.add(q.id);revision++;return true;
 }
 function reports(range=18){
  return scatter.visibleDeposits(p,chart,used,range).map(({a,distance:d})=>({
   id:a.id,distance:d,known:known.has(a.id),mineral:known.has(a.id)?a.mineral:null,
   yaw:Math.atan2(a.x-p.x,a.z-p.z),x:a.x,y:a.y,z:a.z
  }));
 }
 function scout(m,range){
  let count=0;
  for(const {a} of scatter.visibleDeposits(m,chart,used,range)){
   if(reveal(a)){count++;emit({key:'survey',action:'mapped',id:a.id,marine:m.id});}
  }
  return count;
 }
 function access(){
  const q=atAccess();return q&&q.kind!=='moving'?q.kind:null;
 }
 function deployBeacon(){
  const existing=closeBeacon();
  if(existing){
   r.beacons.splice(r.beacons.indexOf(existing),1);r.stock.push(existing.charge);revision++;
   emit({key:'beacon',action:'recover',id:existing.id});return ok;
  }
  if(r.beacons.length>=L.beacons)return deny('limit');
  const slot=r.stock.findIndex(n=>n>0);if(slot<0)return deny('empty');
  const q=at(p,0,0,1.5);q.y=chart.ground(q.x,q.z);
  if(!p.grounded||Math.abs(q.y-p.y)>.6||Math.max(Math.abs(q.x),Math.abs(q.z))>chart.R||
    land.wet(q.x,q.z)||obstruction(chart.site.boxes,q,.28,1.65)||
    !lineOfSight(chart,p,{...q,height:1.55}))return deny('blocked');
  const c=land.local(q.x,q.z);
  if(Math.abs(c.x)<2.9&&c.z>4&&c.z<17)return deny('ramp');
  const beacon={id:++r.serial,x:q.x,y:q.y,z:q.z,charge:r.stock.splice(slot,1)[0]};
  r.beacons.push(beacon);revision++;emit({key:'beacon',action:'place',id:beacon.id});return ok;
 }
 function command(id){
  if(s.role!=='marine')return deny('foot');
  if(r.work||p.reloading||field.handling||p.down||p.latched)return deny('busy');
  if(id==='beacon')return deployBeacon();
  if(id==='probe'||id==='scan'){
   field.instrumentRig.command(id==='probe'?'pups':'omni',false);
   const answer=field.instruments.note?.why;
   if(!['launched','returning','recovered','analysis'].includes(answer))return deny(answer??'blocked');
   if(id==='scan'){
    let count=0;
    for(const a of reports(16))if(Math.cos(a.yaw-p.yaw)>.7&&reveal(a))count++;
    emit({key:'survey',action:'scan',count});
   }
   return ok;
  }
  if(id==='sample'){
   if(!p.grounded)return deny('ground');
   if(pack().length>=L.caseSlots||r.samples.length>=L.hold)return deny('full');
   const target=reports(2.3)[0];if(!target)return deny('far');
   r.work={kind:id,id:target.id,time:1.3};
  }else if(id==='store'){
   const where=access();
   if(!where)return deny('hatch');
   if(!pack().length)return deny('emptyCase');
   r.work={kind:id,id:where,time:.85};
  }else return deny('unknown');
  return ok;
 }
 function step(dt,cancel){
  for(const a of r.beacons)a.charge=Math.max(0,a.charge-dt);
  const probe=pups();
  if(probe.point&&probe.charge&&!probe.offline&&probe.sector!==previousSector){
   previousSector=probe.sector;
   const q=probe.survey[probe.sector-1]??probe.survey.at(-1);
   if(q)for(const obj of scatter.resources.values()){
    const yaw=Math.atan2(obj.x-probe.point.x,obj.z-probe.point.z)-Math.atan2(q.x-probe.point.x,q.z-probe.point.z);
    const d=planar(probe.point,obj);
    if(Math.cos(yaw)>.994&&d<Math.min(18,planar(q,probe.point)+obj.radius)&&
       lineOfSight(chart,probe.point,obj,0)&&reveal(obj))emit({key:'survey',action:'mapped',id:obj.id});
   }
  }
  const task=r.work;if(!task)return;
  const obj=task.kind==='sample'?scatter.resources.get(task.id):null;
  if(cancel||s.role!=='marine'||!p.grounded||p.down||
   (task.kind==='sample'?!obj||used.has(task.id)||planar(p,obj)>2.35||!lineOfSight(chart,p,obj):task.id!==access())){
   r.work=null;emit({key:'survey',action:'cancelled'});return;
  }
  task.time=Math.max(0,task.time-dt);if(task.time>1e-8)return;
  r.work=null;
  if(obj){
   if(pack().length>=L.caseSlots||r.samples.length>=L.hold)return;
   const {lat,lon,h}=land.sample(obj.x,obj.z);reveal(obj);used.add(obj.id);revision++;
   r.samples.push({id:obj.id,mineral:obj.mineral,lat,lon,heightM:h,place:'pack'});
  }else for(const item of pack())item.place=task.id;
  emit({key:'survey',action:task.kind,id:task.id,mineral:obj?.mineral});
 }
 function stowVehicle(){
  for(const q of r.samples)if(q.place==='apc')q.place='ship';
 }
 function lose(place){for(const q of r.samples)if(q.place===place)q.place='lost';}
 return {step,command,pups,reports,scout,pack,closeBeacon,used,known,stowVehicle,lose,get revision(){return revision;}};
}
