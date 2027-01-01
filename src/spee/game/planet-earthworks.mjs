// Only compact, reversible site deltas go to the log. Regenerate each
// footprint from the original deposit, never from untrusted saved vertices.
import {createEconomy,produce} from '../core/economy.mjs';
import {createBase,placeBuilding,removeBuilding,powerBudget} from '../core/construction.mjs';
import {planar} from './patrol-chart.mjs';
import {createGalleries,heightPatch} from './planet-galleries.mjs';
import {GEOSURVEY_VERSION} from './planet-biomes.mjs';

export const GEO_LIMITS=Object.freeze({pits:5,patches:7,air:90,footprint:2.68,range:2.88});
export const geoCheck=x=>{if(!x)throw Error('Invalid geological survey');};
export const duration=Object.freeze({
 geologyRead:1.55,geologyPower:1.78,geologyExtract:3.26,geologyBuild:4.08,geologySupply:1.23,
 geologyRemove:1.84,geologyRestore:2.43
});
const stage=['open','built','stripped','restored'];
const check=geoCheck,fin=Number.isFinite,copy=structuredClone;
const station={id:'surface-sonde',width:23,height:23,power:4,cost:{frame:1}};
const limit=GEO_LIMITS;
function profile(land,a,stage){
 const x=a.x,z=a.z,d=limit.footprint,unit=d/2;
 const level=land.sample(x,z).y+.135;
 const rig=stage==='built';
 const patch=heightPatch(x,z,d,d,16,16,(u,v)=>{
  const raw=land.sample(u,v).y;
  const r=Math.max(Math.abs(u-x),Math.abs(v-z))/unit;
  // A cut exposes the lower layer. Backfill the compacted base before
  // installing the receiver. Both shapes meet the exact survey at the rim.
  const blend=Math.max(0,Math.min(1,(1-r)/(rig?.46:.81)));
  return rig?raw+(level-raw)*blend:raw-.61*blend*blend*(3-2*blend);
 });
 const collider=rig?{id:'survey-rig/'+a.id,mat:'alloy',owner:'geology',
  min:[x-.63,level-.12,z-.63],max:[x+.63,level+2.18,z+.63]}:null;
 return {id:a.id,x,z,y:patch.floor(x,z),mineral:a.mineral,patch,collider};
}
function root(id,deltas,lookup,land){
 let base=createBase(id,createEconomy({frame:0,backfill:0}));
 const work=[],removed=new Set(),boxes=[];let pending=0;
 for(const a of deltas){
  const q=lookup(a.id);
  check(q);
  base.economy=produce(base.economy,{outputs:{frame:1,backfill:1}});
  if(a.stage!=='open'){
   // Inactive plots still pay their full construction cost. Reserve a
   // disjoint inventory slot without inventing a terrain mesh for them.
   const where=q.offWindow?{x:100000+100*pending,y:0}:{x:Math.round(10*q.x)-11,y:Math.round(10*q.z)-11};
   base=placeBuilding(base,station,{id:a.id,...where});
   if(a.stage!=='built'){
    base=removeBuilding(base,a.id);
    base.economy=produce(base.economy,{outputs:{frame:1}});
   }
  }
  if(a.stage==='restored'){
   base.economy=produce(base.economy,{inputs:{frame:1,backfill:1}});
   continue;
  }
  pending++;
  if(q.offWindow)continue;
  check(work.every(k=>!k.patch.inside(q.x,q.z,limit.footprint*.5+.02)));
  const item=profile(land,q,a.stage);
  if(item.collider)boxes.push(item.collider);
  work.push(item);removed.add(a.id);
 }
 check(pending<=limit.pits&&powerBudget(base).adequate);
 return {work,removed,boxes,base,pending};
}
function initial(s,source){
 if(s.geology)return s.geology;
 const record=source?.journal?source.geology:null;
 // Do not insert a new wall through a saved Marine or a previously placed
 // beacon when restoring a landing that predates the gallery generator.
 const empty={version:GEOSURVEY_VERSION,legacy:!!source,powered:false,gate:0,records:[],deltas:[]};
 return s.geology={...copy(record??empty),open:false,target:null,work:null,fauna:null,
  tally:{surveys:0,extractions:0,structures:0}};
}
export function geologyPlan({s,source,land,plan,siteId,R}){
 const t=initial(s,source),k=t.tally,validLoad=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 check(t.version===GEOSURVEY_VERSION&&typeof t.legacy==='boolean'&&typeof t.open==='boolean'&&
  (t.target===null||['cave','ruin','drill','fauna'].includes(t.target))&&(!t.open||t.target)&&
  typeof t.powered==='boolean'&&fin(t.gate)&&t.gate>=0&&t.gate<=1&&(t.powered||!t.gate)&&
  Array.isArray(t.records)&&t.records.length<=3&&new Set(t.records).size===t.records.length&&
  Array.isArray(t.deltas)&&t.deltas.length<=96&&k&&validLoad(k.surveys,t.records.length)&&
  validLoad(k.extractions,t.deltas.length)&&validLoad(k.structures,t.deltas.length));
 const chambers=createGalleries(land,plan,siteId,R,t.legacy);
 check(!t.powered||chambers.ruin);
 check(t.records.every(id=>id==='fauna'||chambers.rooms.some(q=>q.id===id)));
 check(!t.records.includes('ruin')||t.powered&&t.gate===1);
 check(!t.deltas.length||chambers.live);
 const ore=new Map();
 let layout=root(siteId,[],id=>ore.get(id),land),revision=0;
 const physical=id=>layout.work.find(q=>q.id===id);
 const row=id=>t.deltas.find(a=>a.id===id);
 function floor(x,z,base){
  const q=chambers.contains(x,z)??layout.work.find(q=>q.patch.inside(x,z));
  return q?q.patch.floor(x,z):base;
 }
 function journal(){
  const {version,legacy,powered,gate,records,deltas}=t;
  return copy({version,legacy,powered,gate,records,deltas});
 }
 function checkSample(q,restored=false){
  if(!q||q.offWindow&&!restored)return false;
  if(!q.offWindow){
   if(Math.max(Math.abs(q.x),Math.abs(q.z))>R-2||land.wet(q.x,q.z)||chambers.reserved(q.x,q.z,1.48)&&q.id.split('/')[1]!=='s')return false;
   const v=land.local(q.x,q.z);
   if(Math.abs(v.x)<4.87&&v.z>-12&&v.z<20)return false;
  }
  const a=s.survey.samples.find(k=>k.id===q.id);
  if(!a||a.mineral!==q.mineral||a.place==='lost'&&!restored)return false;
  const b=q.geo??land.sample(q.x,q.z);
  return Math.abs(a.lat-b.lat)<1e-7&&Math.abs(a.lon-b.lon)<1e-7&&Math.abs(a.heightM-b.h)<.001;
 }
 function resolve(scatter){
  check(Array.isArray(s.survey.samples));ore.clear();
  for(const a of t.deltas){
   check(a&&typeof a.id==='string'&&!ore.has(a.id)&&stage.includes(a.stage)&&fin(a.air)&&a.air>=0&&a.air<=limit.air);
   check(a.stage==='built'||a.air===0);
   const sample=scatter.resolve(a.id);
   check(checkSample(sample,true));ore.set(a.id,sample);
  }
  layout=root(siteId,t.deltas,id=>ore.get(id),land);
  chambers.doors(t.gate);revision++;
 }
 // Rebuild an immutable candidate before touching visible state. Closing a
 // pit spends its own backfill and never issues a second specimen ticket.
 function commit(scatter,q,next){
  const deltas=copy(t.deltas);
  const a=deltas.find(b=>b.id===q.id);
  if(a){
   check(a.stage==='open'&&['built','restored'].includes(next)||a.stage==='built'&&next==='stripped'||a.stage==='stripped'&&next==='restored');
   a.stage=next;a.air=next==='built'?limit.air:0;
  }else{
   check(next==='open'&&checkSample(q));deltas.push({id:q.id,stage:next,air:0});
  }
  const candidate=root(siteId,deltas,id=>id===q.id?q:ore.get(id),land);
  t.deltas=deltas;layout=candidate;ore.set(q.id,q);revision++;scatter.rebuild();
 }
 function cutouts(actor){
  if(!chambers.live)return null;
  const patches=[];
  for(const item of [...chambers.rooms,...layout.work]){
   const p=item.patch;
   if(planar(p,actor)<212)patches.push([p.x,p.z,p.w*.5-.006,p.d*.5-.006]);
  }
  if(!patches.length)return null;
  const {basis}=land.frame(actor.x);
  return {x:actor.x,z:actor.z,west:basis.west,north:basis.north,patches};
 }
 const object={...chambers,resolve,checkSample,t,commit,physical,row,journal,floor,cutouts,
  removed:id=>layout.removed.has(id),get revision(){return revision;},
  get pending(){return layout.pending;},get changes(){return layout.work;},get inventory(){return layout.base;},
  get solids(){return [...chambers.boxes,...layout.boxes];}};
 land.setGeology(object);
 return object;
}
