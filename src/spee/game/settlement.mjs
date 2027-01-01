// V220 — Solstice on foot: rooms laid cell by cell, lines that feed the buildings, a stock that is never created from nothing, helpers that wear out.
// Pure rules over one record, `city.yard`. The table aboard and the ground read the same one.
import {produce,createEconomy} from '../core/economy.mjs';
import {getStructureProfile,GRID_UNIT_M as U} from '../core/citybuilder-catalog.mjs';
import {FACILITIES} from './facility-catalog.mjs';
import {rng} from './site.mjs';
const f=Object.freeze;
export const LINES=f({power:'energy',water:'water',air:'oxygen'}),STOCK=f(['ore','metal','panel','food']);
export const ROOMS=f({
 hall:f({fr:'Couloir',en:'Corridor',cost:2,inside:true}),lock:f({fr:'Sas',en:'Airlock',cost:3,inside:true}),
 bunk:f({fr:'Chambrée',en:'Bunk room',cost:3,inside:true,housing:2}),crop:f({fr:'Serre',en:'Greenhouse',cost:3,inside:true,food:4}),
 store:f({fr:'Réserve',en:'Store room',cost:2,inside:true,space:15}),shop:f({fr:'Atelier',en:'Workshop',cost:3,inside:true}),
 wall:f({fr:'Merlon',en:'Barrier',cost:1,defense:.15}),mast:f({fr:'Mât de garde',en:'Guard mast',cost:4,defense:.6})});
export const HELPERS=f({drone:f({fr:'Drone de service',en:'Service drone',credits:300,stock:f({metal:4}),max:3}),synth:f({fr:'Manœuvre synthétique',en:'Synthetic hand',credits:900,stock:f({panel:6}),max:2})});
export const PRESS=f({inputs:f({metal:2}),outputs:f({panel:1})}),REFINE=f({inputs:f({ore:2}),outputs:f({metal:1})});
const DIG={'CB-IND-01':6,'CB-IND-02':12},SMELT={'CB-IND-03':4,'CB-IND-04':8},FORM={'CB-IND-05':4,'CB-IND-06':1};
export const TERRA_MAX=40,WEAR_DAY=8,CREW_REPAIR_DAYS=3,MEND_PANELS=2,SLOPE_MAX=.45;
export const palletsOf=p=>Math.min(6,1+p.tier+Math.floor(p.costCredits/600));
export const cellKey=(x,z)=>`${x}:${z}`;
// --- The ground of Solstice: low rises and outcrops, always the same ones. ------------------------------------------------------
const MOUNDS=(()=>{const l=[[-36,20,9,1.7],[39,-9,8,1.4],[10,38,10,2],[-14,33,7,1.2],[33,27,7,1.3]],r=rng('solstice-land');for(let i=0;i<34;i++){const a=r()*6.283,d=72+r()*105;l.push([Math.cos(a)*d,Math.sin(a)*d,7+r()*7,1+r()*1.6]);}return f(l.map(f));})();
export const ROCKS=(()=>{const l=[[-33,-7,2.6],[23,37,2.3],[46,14,2.8],[-22,20,2],[-41,37,3]],r=rng('solstice-rocks');for(let i=0;i<30;i++){const a=r()*6.283,d=68+r()*110;l.push([Math.cos(a)*d,Math.sin(a)*d,1.8+r()*2]);}return f(l.map(([x,z,s],i)=>f({id:'rock'+i,x,z,r:s})));})();
const footOf=b=>{const p=getStructureProfile(b.profileId);return [b.gx*U,b.gz*U,(b.gx+p.cellsW)*U,(b.gz+p.cellsD)*U];};
export function flatsOf(structures,yard){return [...structures.map(footOf),...yard.rooms.map(q=>[q.x*U,q.z*U,(q.x+1)*U,(q.z+1)*U]),...yard.graded.map(k=>{const [x,z]=k.split(':').map(Number);return [x*U,z*U,(x+1)*U,(z+1)*U];})];}
// A built or levelled plot lies flat and the slope starts again past its edge.
export function landAt(x,z,flats=[]){
 let h=0;for(const [mx,mz,r,t] of MOUNDS){const d=((x-mx)**2+(z-mz)**2)/(r*r);if(d<1)h+=t*(1-d)*(1-d);}if(h<=0)return 0;
 let k=1;for(const [a,b,c,d] of flats){const e=Math.hypot(Math.max(a-x,x-c,0),Math.max(b-z,z-d,0));if(e<4)k=Math.min(k,e/4);if(!k)return 0;}return h*k*k*(3-2*k);
}
export function groundWhy(w,d,gx,gz,flats=[]){
 const x0=gx*U,z0=gz*U,x1=x0+w*U,z1=z0+d*U;for(const q of ROCKS)if(Math.hypot(Math.max(x0-q.x,q.x-x1,0),Math.max(z0-q.z,q.z-z1,0))<q.r*.8)return 'rock';
 let lo=1e9,hi=-1e9;for(let i=0;i<=w*2;i++)for(let j=0;j<=d*2;j++){const h=landAt(x0+i*U/2,z0+j*U/2,flats);lo=Math.min(lo,h);hi=Math.max(hi,h);}return hi-lo>SLOPE_MAX?'slope':null;
}
const rockOn=(q,flats)=>flats.some(([a,b,c,d])=>Math.hypot(Math.max(a-q.x,q.x-c,0),Math.max(b-q.z,q.z-d,0))<q.r*.8);
export const rocksLeft=flats=>ROCKS.filter(q=>!rockOn(q,flats));
// --- The record ------------------------------------------------------------------------------------------------------------------
const whole=(v,d)=>Number.isSafeInteger(v)&&v>=0?v:d,INT=/^-?\d+:-?\d+$/;
export function readYard(s){
 const y=s&&typeof s==='object'?s:{},rooms=[],seen=new Set();for(const q of Array.isArray(y.rooms)?y.rooms:[])if(ROOMS[q?.k]&&Number.isSafeInteger(q.x)&&Number.isSafeInteger(q.z)&&!seen.has(cellKey(q.x,q.z))){seen.add(cellKey(q.x,q.z));rooms.push({x:q.x,z:q.z,k:q.k});}
 const first={ore:10,metal:12,panel:16,food:10},strings=l=>Array.isArray(l)?[...new Set(l.filter(v=>typeof v==='string'))]:[];
 const shifts=Object.fromEntries(Object.entries(y.shifts??{}).filter(([k,id])=>/^s\d+$/.test(k)&&typeof id==='string'&&Object.hasOwn(FACILITIES,id)));
 return {version:1,shifts,stock:Object.fromEntries(STOCK.map(k=>[k,whole(y.stock?.[k],first[k])])),rooms,graded:strings(y.graded).filter(k=>INT.test(k)),shut:strings(y.shut),off:strings(y.off),
  faults:Object.fromEntries(Object.entries(y.faults??{}).filter(([,v])=>Number.isFinite(v))),tended:Object.fromEntries(Object.entries(y.tended??{}).filter(([k,v])=>INT.test(k)&&Number.isFinite(v))),
  helpers:(Array.isArray(y.helpers)?y.helpers:[]).filter(h=>HELPERS[h?.kind]&&typeof h.id==='string').map(h=>({id:h.id,kind:h.kind,wear:Math.max(0,Math.min(100,Number(h.wear)||0))})),terra:Math.max(0,Math.min(TERRA_MAX,Number(y.terra)||0)),serial:whole(y.serial,0)};
}
// --- Lines: each trade has one tree, laid from its largest source to the nearest building still without it. ------------------------
let lastKey='',lastTree=[];
export function linesOf(structures){
 const key=structures.map(b=>b.instanceId+b.profileId+b.gx+','+b.gz).join();if(key===lastKey)return lastTree;const out=[];
 for(const [kind,flow] of Object.entries(LINES)){
  const l=structures.map(b=>{const p=getStructureProfile(b.profileId);return {id:b.instanceId,v:p.flows[flow],x:b.gx+p.cellsW/2,z:b.gz+p.cellsD/2};}).filter(q=>q.v!==0);if(!l.some(q=>q.v>0))continue;
  const root=l.reduce((a,b)=>b.v>a.v?b:a),inn=[root],rest=new Set(l.filter(q=>q!==root));
  while(rest.size){let best=null,bd=1e9;for(const a of inn)for(const b of rest){const d=Math.abs(a.x-b.x)+Math.abs(a.z-b.z);if(d<bd-1e-9){bd=d;best=[a,b];}}const [a,b]=best;rest.delete(b);inn.push(b);out.push(f({id:`${kind}:${a.id}:${b.id}`,kind,a:a.id,b:b.id}));}
 }
 lastKey=key;return lastTree=f(out);
}
// Which buildings a closed valve or a broken line leaves without a source.
export function cutOff(structures,yard){
 const lines=linesOf(structures),out=new Map();
 for(const [kind,flow] of Object.entries(LINES)){const mine=lines.filter(l=>l.kind===kind);if(!mine.length)continue;const up=new Map(),root=k=>{while(up.get(k)!==k)k=up.get(k);return k;},v=id=>getStructureProfile(structures.find(b=>b.instanceId===id).profileId).flows[flow];
  for(const l of mine)for(const k of [l.a,l.b])if(!up.has(k))up.set(k,k);for(const l of mine)if(!yard.shut.includes(l.id)&&yard.faults[l.id]===undefined)up.set(root(l.a),root(l.b));
  const fed=new Set([...up.keys()].filter(k=>v(k)>0&&!yard.off.includes(k)&&structures.find(b=>b.instanceId===k)?.enabled!==false).map(root));for(const k of up.keys())if(v(k)<0&&!fed.has(root(k)))out.set(k,kind);}
 return out;
}
const SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
// Rooms that touch make one body. It holds air once it has a lock and leans on a working building.
export function bodiesOf(structures,yard){
 const at=new Map(yard.rooms.filter(q=>ROOMS[q.k].inside).map(q=>[cellKey(q.x,q.z),q])),own=new Map();for(const b of structures){const p=getStructureProfile(b.profileId);for(let i=0;i<p.cellsW;i++)for(let j=0;j<p.cellsD;j++)own.set(cellKey(b.gx+i,b.gz+j),b);}
 const seen=new Set(),out=[];for(const [k,q] of at){if(seen.has(k))continue;const cells=[],touch=new Set(),todo=[q];seen.add(k);while(todo.length){const c=todo.pop();cells.push(c);for(const [dx,dz] of SIDES){const n=cellKey(c.x+dx,c.z+dz),r=at.get(n);if(r&&!seen.has(n)){seen.add(n);todo.push(r);}const b=own.get(n);if(b?.enabled)touch.add(b.instanceId);}}out.push({cells,touch:[...touch],sealed:cells.some(c=>c.k==='lock')&&touch.size>0});}
 return out;
}
// What the ground adds to the colony's own figures.
export function yardView(structures,yard){
 const bodies=bodiesOf(structures,yard),live=bodies.filter(b=>b.sealed).flatMap(b=>b.cells),sum=(l,k)=>l.reduce((a,q)=>a+(ROOMS[q.k][k]??0),0),lines=linesOf(structures.filter(b=>b.done!==false));
 return {...yard,bodies,lines,housing:sum(live,'housing'),food:sum(live,'food')+Math.floor(yard.terra/10)*2,defense:sum(yard.rooms,'defense'),linked:new Set(bodies.filter(b=>b.sealed&&b.touch.length>1).flatMap(b=>b.touch)).size,
  space:60+60*structures.filter(b=>b.enabled&&b.profileId==='CB-LOG-01').length+sum(yard.rooms,'space')};
}
// host: city() the colony record, view() its figures, day(), wallet(), spend(credits), hold(good,units) from the ship, note(fr,en).
export function createSettlement(host){
 const own=()=>{const c=host.city();return c?c.yard??=readYard(null):null;},no=reason=>({ok:false,reason});
 const run=(y,recipe,n,space)=>{let done=0;while(done<n){const out=Object.entries(recipe.outputs)[0];if(space!==undefined&&y.stock[out[0]]+out[1]>space)break;try{y.stock=produce(createEconomy(y.stock),recipe).stocks;}catch{break;}done++;}return done;};
 const fill=(y,k,n,space)=>{const v=Math.max(0,Math.min(n,space-y.stock[k]));y.stock[k]+=v;return v;},paid=(y,cost)=>{try{y.stock=produce(createEconomy(y.stock),{inputs:cost}).stocks;return true;}catch{return false;}};
 const lineAt=id=>host.view().yard.lines.find(l=>l.id===id),strike=id=>host.city().grid.structures.find(b=>b.instanceId===id),toggle=(l,id)=>{const i=l.indexOf(id);if(i<0)l.push(id);else l.splice(i,1);return i<0;};
 const flats=()=>flatsOf(host.city().grid.structures,own());
 const taken=(w,d,x,z)=>host.city().grid.structures.some(a=>{const o=getStructureProfile(a.profileId);return x<a.gx+o.cellsW&&x+w>a.gx&&z<a.gz+o.cellsD&&z+d>a.gz;})||own().rooms.some(q=>q.x>=x&&q.x<x+w&&q.z>=z&&q.z<z+d);
 const pallets=id=>{const c=host.city(),b=strike(id);if(!b)return null;const p=getStructureProfile(b.profileId),need=palletsOf(p),pr=host.view().progress[id],w=c.works[id],loose=w?.loose??0;return pr>=1?null:{need,loose,progress:pr,left:Math.max(0,Math.ceil((1-pr)*need-1e-6)-loose)};};
 const api={
  get state(){return own();},pallets,
  // Why a plot cannot take a footprint: the same answer aboard and on the ground.
  why(w,d,x,z){if(!own())return 'none';return taken(w,d,x,z)?'clash':groundWhy(w,d,x,z,flats());},
  lay(k,x,z){const y=own();if(!y||!ROOMS[k])return no('unknown');if(Math.abs(x)>30||Math.abs(z)>30)return no('bounds');const why=api.why(1,1,x,z);if(why)return no(why);if(!paid(y,{panel:ROOMS[k].cost}))return no('stock');y.rooms.push({x,z,k});return {ok:true};},
  // Half of a room comes back, rounded up; a finished building also gives back panels beside its credits.
  strip(x,z){const y=own(),i=y.rooms.findIndex(q=>q.x===x&&q.z===z);if(i<0)return no('bare');const [q]=y.rooms.splice(i,1),back=Math.ceil(ROOMS[q.k].cost/2);delete y.tended[cellKey(x,z)];y.stock.panel+=back;return {ok:true,panels:back};},
  level(x,z){const y=own(),k=cellKey(x,z);if(Math.abs(x)>30||Math.abs(z)>30)return no('bounds');if(y.graded.includes(k))return no('flat');const l=flats(),why=groundWhy(1,1,x,z,l);let h=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++)h=Math.max(h,landAt((x+i/4)*U,(z+j/4)*U,l));if(why==='rock')return no('rock');if(h<.04)return no('flat');y.graded.push(k);return {ok:true};},
  // One hand on a line: shut it, mend it while it is shut, open it again.
  lineState(id){const y=own(),bad=y.faults[id]!==undefined,shut=y.shut.includes(id);return bad?shut?'mend':'broken':shut?'shut':'open';},
  turnLine(id){const y=own();if(!lineAt(id))return no('unknown');return {ok:true,shut:toggle(y.shut,id)};},
  patch(id){const s=api.lineState(id);if(s!=='mend')return no(s==='broken'?'live':'sound');delete own().faults[id];return {ok:true};},
  breaker(id){const y=own();if(!strike(id)||host.view().progress[id]<1)return no('unknown');return {ok:true,off:toggle(y.off,id)};},
  mend(id){const c=host.city();if(!c.damaged.includes(id))return no('sound');if(!paid(own(),{panel:MEND_PANELS}))return no('stock');c.damaged=c.damaged.filter(q=>q!==id);return {ok:true};},
  // A pallet set down is loose until somebody bolts it in; each one bolted takes its share off the days left.
  drop(id){const p=pallets(id);if(!p||!p.left)return no('full');const w=host.city().works[id];w.loose=(w.loose??0)+1;return {ok:true};},
  bolt(id){const p=pallets(id);if(!p?.loose)return no('none');const w=host.city().works[id];w.loose--;w.from=Math.round((w.from-w.days/p.need)*1e4)/1e4;return {ok:true,done:host.view().progress[id]>=1};},
  press(){const y=own();if(y.stock.panel>=host.view().yard.space)return no('space');return run(y,PRESS,1)?{ok:true}:no('stock');},
  // Five units from the ship's own hold, the first of the goods the colony can use.
  unload(){const y=own(),space=host.view().yard.space;for(const [good,k] of [['alloy','metal'],['ore','ore'],['food','food']]){const room=space-y.stock[k];if(room<=0)continue;const n=host.hold(good,Math.min(5,room));if(n>0){y.stock[k]+=n;return {ok:true,good,units:n};}}return no('hold');},
  tend(x,z){const y=own(),k=cellKey(x,z),d=Math.floor(host.day());if(!y.rooms.some(q=>q.x===x&&q.z===z&&q.k==='crop'))return no('unknown');if((y.tended[k]??-1)>=d)return no('tended');if(!fill(y,'food',2,host.view().yard.space))return no('space');y.tended[k]=d;return {ok:true};},
  hire(kind){const y=own(),h=HELPERS[kind];if(y.helpers.filter(q=>q.kind===kind).length>=h.max)return no('many');if(host.wallet()<h.credits)return no('funds');if(!paid(y,h.stock))return no('stock');host.spend(h.credits);y.helpers.push({id:'h'+y.serial++,kind,wear:0});return {ok:true};},
  service(id){const y=own(),h=y.helpers.find(q=>q.id===id);if(!h)return no('unknown');if(h.wear<5)return no('sound');if(!paid(y,{metal:1}))return no('stock');h.wear=0;return {ok:true};},
  // Meals the fields did not give come out of the stock, or nobody eats.
  feed(n){const y=own();if(n<=0)return true;if(y.stock.food<n)return false;y.stock.food-=n;return true;},
  dayPassed(d,seed){
   const y=own();if(!y)return;const v=host.view(),up=v.grid.structures.filter(b=>b.enabled),space=v.yard.space,per=t=>up.reduce((a,b)=>a+(t[b.profileId]??0),0),r=rng('yard'+seed+d);
   // Dug, then smelted, then formed: nothing is formed from what was not dug, bought or taken down.
   fill(y,'ore',per(DIG),space);run(y,REFINE,per(SMELT),space);const shops=v.yard.bodies.filter(b=>b.sealed).flatMap(b=>b.cells).filter(q=>q.k==='shop').length;let form=per(FORM)+shops;
   const fit=h=>h.wear<100,work=h=>{h.wear=Math.min(100,h.wear+WEAR_DAY);};
   for(const h of y.helpers.filter(h=>h.kind==='synth'&&fit(h))){const id=Object.keys(v.progress).find(k=>(pallets(k)?.left??0)+(pallets(k)?.loose??0)>0);if(id){if(!pallets(id).loose)api.drop(id);api.bolt(id);work(h);}else if(y.stock.metal>=2){form++;work(h);}}
   run(y,PRESS,form,space);if(v.food>v.settlers)fill(y,'food',Math.floor((v.food-v.settlers)/4),space);
   y.shifts={};
   const known=new Set(v.yard.lines.map(l=>l.id));for(const k of Object.keys(y.faults))if(!known.has(k))delete y.faults[k];y.shut=y.shut.filter(k=>known.has(k));y.off=y.off.filter(k=>v.progress[k]!==undefined);
   for(const h of y.helpers.filter(h=>h.kind==='drone'&&fit(h))){const k=Object.keys(y.faults).sort((a,b)=>y.faults[a]-y.faults[b]).find(k=>d-y.faults[k]>=1);if(k){delete y.faults[k];y.shut=y.shut.filter(q=>q!==k);work(h);}}
   for(const k of Object.keys(y.faults))if(d-y.faults[k]>=CREW_REPAIR_DAYS){delete y.faults[k];y.shut=y.shut.filter(q=>q!==k);}
   // Extra telemetry and heat tracing prevent some new faults on this shift.
   // Keep the untreated settlement's seed and failure curve intact.
   const extra=v.yard.services,prevention=Math.min(.5,(extra?.network??0)*.025+(extra?.thermal??0)*.015);
   const lines=v.yard.lines.filter(l=>y.faults[l.id]===undefined);if(lines.length>2&&Object.keys(y.faults).length<2&&r()<Math.min(.16,.04+lines.length*.003)*(1-prevention)){const l=lines[Math.floor(r()*lines.length)];y.faults[l.id]=d;host.note(...({power:['Ligne électrique rompue à Solstice','Power line down on Solstice'],water:['Fuite d\'eau à Solstice','Water leak on Solstice'],air:['Fuite d\'air à Solstice','Air leak on Solstice']}[l.kind]));}
   const green=up.reduce((a,b)=>a+(b.profileId==='CB-SUP-06'?.15:getStructureProfile(b.profileId).category==='agriculture'?.02:0),0);y.terra=Math.min(TERRA_MAX,Math.round((y.terra+green)*100)/100);
  }
 };
 return api;
}
