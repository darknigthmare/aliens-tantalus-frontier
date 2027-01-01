// V203 — Life aboard done by hand. Every service of VESTA-6 is an object in its room: a weapon on its hook, a plate on the duty board,
// a breaker by the reactor, a pod to lie in, a star on the map table. Pure rules: where things are, what a hand does to them, and why not.
import {SOL,SOL_DAYS,GLOBE,placeAt,aimGlobe} from './sol.mjs';
import {ARMORY_OFFERS,TURRET_COST,FUEL_COST} from './career.mjs';
import {SHIP_SYSTEMS,repairCost,GOODS,HOLD_UNITS} from './service.mjs';
import {GARRISON_MAX,GARRISON_COST} from './outposts.mjs';
import {FLEET} from './fleet.mjs';
import {WORLDS} from './catalog.mjs';
import {CITYBUILDER_STRUCTURES_V167,COLONY_KITS,getStructureProfile} from '../core/citybuilder-catalog.mjs';
import {FITTED} from './aboard-plan.mjs';
import {boardFacts} from './board-ports.mjs';
import {warFixtures,warFacts,workWar} from './war-table.mjs';
import {RIDE_IDS} from './vehicles.mjs';
import {CARE_FIXTURES,careFacts,careWork,bedsOf} from './infirmary.mjs';
export {FITTED,fittedBoxes} from './aboard-plan.mjs';
const f=Object.freeze,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const GUNS=f(['m41a_pulse_rifle','m240_incinerator','m4a3_service_pistol',...Object.keys(ARMORY_OFFERS)]);
// Stations whose window these objects replace.
export const REPLACED=f(['armory-m41a','medpod-marceau','quarantine-hold','fusion-reactor','cryo-bay','ud4l-hangar','rts-console']);
export const starAt=id=>{if(id===SOL){const t=FITTED.A[0];return {x:t.x-.74,y:1.52,z:t.z-.36};}const w=WORLDS[id],t=FITTED.A[0];return {x:t.x+(w.x/15.4-.5)*1.62,y:1.24+Math.sin(w.x*1.7+w.y)*.09,z:t.z+(1.1-w.y)/3.3*.62};};
// V207 — The order cabinet of the bridge: one drawer per kind of mission, six folders to a drawer, two buttons to turn them.
export const ORDER_KINDS=f(['main','encounter','front','contract','outpost','survey','loyalty','faction','expedition','crisis','incident','homage','archive','training','avp','dispatch']),FOLDERS=6;
// V209 — The operations wall: five handles for the colony on the screen, three for an incident, one for an outpost. The hold: a bin per good.
export const COLONY_ORDERS=f(['industry','terraform','convoy','freight','fleet']),INCIDENT_ANSWERS=f(['intervene','report','bypass']),PALLET=5;
// V213 — The town of Solstice on its table: one cell of the model is five metres of ground.
export const PLOT=f({cell:.062,x:22,z:17,y:.965}),CITY_PULLS=f(['family','piece','kit','tool','day','visit']),FAMILIES=f([...new Set(CITYBUILDER_STRUCTURES_V167.map(p=>p.category))]);
const covers=(b,x,z)=>{const p=getStructureProfile(b.profileId);return x>=b.gx&&x<b.gx+p.cellsW&&z>=b.gz&&z<b.gz+p.cellsD;};
export function createDesk(){
 let kind='main',page=0,world=0,base=0,family=1,piece=0,kit=Object.keys(COLONY_KITS).length-1,crane=true;const all=c=>c.missions().filter(e=>e.available&&!e.mission.hub),of=(c,k)=>all(c).filter(e=>e.mission.kind===k).sort((a,b)=>a.done-b.done);
 return {kinds:c=>{const s=new Set(all(c).map(e=>e.mission.kind));return ORDER_KINDS.filter(k=>s.has(k));},
  view(c){const ks=this.kinds(c);if(!ks.includes(kind)){kind=ks[0]??'main';page=0;}const l=of(c,kind),pages=Math.max(1,Math.ceil(l.length/FOLDERS));page%=pages;return {kind,page,pages,kinds:ks.length,folders:l.slice(page*FOLDERS,(page+1)*FOLDERS)};},
  turn(c,what){const v=this.view(c),ks=this.kinds(c);if(what==='kind'){kind=ks[(ks.indexOf(v.kind)+1)%ks.length]??kind;page=0;}else page=(page+1)%v.pages;return this.view(c);},
  colony(c){const l=c.war.state.colonies;return l[world%l.length];},nextColony(c){world=(world+1)%c.war.state.colonies.length;},showColony(c,id){world=Math.max(0,c.war.state.colonies.findIndex(q=>q.worldId===id));},
  base(c){const l=c.outposts();return l[base%l.length];},nextBase(c){base=(base+1)%c.outposts().length;},
  // The crane holds one model at a time, among those the town has the rank to build.
  town(c){const v=c.cityView(),l=CITYBUILDER_STRUCTURES_V167.filter(p=>p.category===FAMILIES[family]),ok=l.filter(p=>p.tier<=(v?.grid.tier??1)),all=ok.length?ok:l;return {view:v,family:FAMILIES[family],piece:all[piece%all.length],pieces:all.length,kit:Object.keys(COLONY_KITS)[kit],crane};},
  turnTown(c,what){if(what==='family'){family=(family+1)%FAMILIES.length;piece=0;}else if(what==='piece')piece=(piece+1)%this.town(c).pieces;else if(what==='kit')kit=(kit+1)%Object.keys(COLONY_KITS).length;else crane=!crane;},
  plot(c,at){const t=this.town(c),p=t.piece,b=t.view?.grid.structures.find(q=>covers(q,at.x,at.z))??null;return {...t,on:b,gx:at.x-Math.floor(p.cellsW/2),gz:at.z-Math.floor(p.cellsD/2)};},
  show(k){kind=k;page=0;}};
}
const on=(kind,deck,n=0)=>FITTED[deck].filter(q=>q.kind===kind)[n];
const front=(q,dx,y,out)=>({x:q.x+Math.cos(q.yaw)*dx+Math.sin(q.yaw)*out,y,z:q.z-Math.sin(q.yaw)*dx+Math.cos(q.yaw)*out,yaw:q.yaw});
export function fixtures(deck,career,desk=null,craft=null){
 const s=career.state,list=[],put=(id,kind,at,r,hold,act,more={})=>list.push({id,kind,...at,r,hold,act,...more});
 if(deck==='A')for(const id of Object.keys(WORLDS))put('star:'+id,'star',{...starAt(id),yaw:0},.07,1.1,['course',id],{reach:3.4});
 if(deck==='A')Object.keys(FLEET).forEach((id,i)=>put('ship:'+id,'ship',front(on('shiprack','A'),(i%3-1)*.74,i<3?1.5:.95,.2),.26,FLEET[id].yard&&!career.fleet().ships.some(q=>q.id===id)?1.4:0,['ship',id]));
 if(deck==='A')(s.encounter?.options??[]).forEach(([k,fr,en],i)=>put('answer:'+k,'lever',front(on('hail','A'),(i?1:-1)*.5,1.38,.12),.3,1.2,['answer',k],{fr,en}));
 if(deck==='A'&&desk){for(let i=0;i<FOLDERS;i++)put('order:'+i,'folder',front(on('orders','A'),(i%2-.5)*.94,1.66-Math.floor(i/2)*.3,.2),.2,.6,['order',i],{desk});['kind','page'].forEach((k,i)=>put('desk:'+k,'button',front(on('orders','A'),(i-.5)*.94,.74,.2),.14,0,['desk',k],{desk}));}
 if(deck==='A'&&desk){const t=on('theatre','A'),n=on('incident','A'),p=on('posts','A');COLONY_ORDERS.forEach((k,i)=>put('colony:'+k,'pull',front(t,(i-2)*.57,1.06,.2),.17,.9,['colony',k],{desk}));put('colony:next','button',front(t,0,.62,.2),.15,0,['nextColony'],{desk});
  INCIDENT_ANSWERS.forEach((k,i)=>put('incident:'+k,'pull',front(n,(i-1)*.57,1.06,.2),.17,.9,['incident',k]));put('garrison','pull',front(p,0,1.06,.2),.17,.9,['garrison'],{desk});put('garrison:next','button',front(p,0,.62,.2),.15,0,['nextBase'],{desk});}
 if(deck==='A'&&desk){const t=on('citytable','A'),n=on('citydesk','A');list.push({id:'plot:0:0',kind:'plot',x:t.x,y:PLOT.y,z:t.z,yaw:0,ox:t.x,oz:t.z,at:{x:0,z:0},r:.3,hold:.8,act:['plot'],reach:3.4,desk});CITY_PULLS.forEach((k,i)=>put('town:'+k,'pull',front(n,(i-2.5)*.54,1.06,.2),.17,k==='day'||k==='visit'?.9:.25,['town',k],{desk,reach:3.9}));}
 if(deck==='A'&&desk)list.push(...warFixtures(career,desk));
 if(deck==='P'){
  // The berth works on the craft itself: what the hand opens fills the tank that will fly.
  put('undock','lever',front(on('console','P'),0,1.38,0),.3,1.2,['undock']);put('traffic','pull',front(on('traffic','P'),0,1.06,.2),.17,.9,['traffic'],{contacts:craft?.contacts});
  put('tank','wheel',front(on('valve','P'),0,1.12,0),.3,1.8,['tank'],{craft:craft?.player});put('patch','breaker',front(on('cabinet','P'),0,1.32,0),.32,1.5,['patch'],{craft:craft?.player});
  Object.keys(GOODS).forEach((k,i)=>{for(const [way,s] of [['load',-1],['unload',1]])put(way+':'+k,'bin',front(on('stall','P',i>>1),(i%2-.5)*1.12+s*.23,.8,.45),.12,.45,[way,k],{quay:true});});
  for(let i=0;i<FOLDERS;i++)put('order:'+i,'folder',front(on('orders','P'),(i%2-.5)*.94,1.66-Math.floor(i/2)*.3,.2),.2,.6,['order',i],{desk});put('desk:page','button',front(on('orders','P'),.47,.74,.2),.14,0,['desk','page'],{desk});
 }
 if(deck==='B'){for(const q of FITTED.B.filter(q=>['pod','podLuxe'].includes(q.kind)))put(q.kind,'pod',{x:q.x,y:.8,z:q.z,yaw:q.yaw},.55,1.05,['lie',q.kind]);[[1,-1],[5,1]].forEach(([d,k],i)=>{if(!career.nextTask()||!i)put('sleep'+d,'keypad',{...front(on('console','B',i),0,1.24,.02)},.24,1.3,['sleep',d]);});}
 if(deck==='C'){
  GUNS.forEach((g,i)=>{const r=on('gunrack','C',i<8?0:1),n=i%8;put('gun:'+g,'gun',front(r,(n-3.5)*.45,1.1,.64),.19,.35,['gun',g]);});
  put('flightDeck','keypad',front(on('ridepost','C'),0,.79,.14),.21,0,['flightDeck']);
  put('ud4l-hatch','breaker',{x:4.54,y:1.36,z:30.46,yaw:0},.26,0,['flightDeck','threshold']);
  put('stores','keypad',front(on('gunrack','C',1),.98,1.08,.64),.3,0,['stores']);
  put('ammo','ammo',{x:-7.7,y:.75,z:-2.6,yaw:0},.36,1,['ammo']);put('turret','kitcase',{x:-7.7,y:.7,z:2.6,yaw:Math.PI},.34,.7,['turret']);
  Object.keys(GOODS).forEach((k,i)=>{for(const [way,s] of [['load',-1],['unload',1]])put(way+':'+k,'bin',front(on('hold','C'),(i%3-1)*.78+s*.2,i<3?1.27:.52,.22),.12,.45,[way,k]);});
  // The illuminated heading above the names is the squad's duty terminal.
  put('squad-program','heading',front(on('board','C'),0,2.05,.065),.24,0,['program','kits']);
  career.crewIds().forEach((id,i)=>put('crew:'+id,'plate',front(on('board','C'),(i%2-.5)*.96,1.78-Math.floor(i/2)*.27,.09),.17,0,['crew',id]));
  put('launch','lever',front(on('console','C',0),0,1.38,0),.3,1.2,['launch']);
  put('sortie','lever',front(on('console','C',2),0,1.38,0),.3,1.2,['sortie']);
  put('eva','lever',front(on('console','C',3),0,1.38,0),.3,1.2,['eva']);
  RIDE_IDS.forEach((id,i)=>put('ride:'+id,'ridekey',front(on('ridepost','C'),(i-1)*.54,1.36,.12),.2,.45,['ride',id]));put('ridefuel','ridehose',front(on('ridepump','C'),0,1.02,.3),.34,1.9,['ridefuel']);put('ridefix','ridearc',front(on('ridetorch','C'),0,.98,.26),.34,2.4,['ridefix']);
  const post=career.outposts().find(p=>career.canVisitPost(p.id));if(post)put('post:'+post.id,'lever',front(on('console','C',1),0,1.38,0),.3,1.2,['post',post.id]);
 }
 if(deck==='D'){Object.keys(SHIP_SYSTEMS).forEach((k,i)=>put('system:'+k,'breaker',front(on('cabinet','D',i),0,1.32,0),.32,1.5,['repair',k]));put('fuel','wheel',front(on('valve','D',0),0,1.12,0),.3,1.8,['fuel']);put('decon','wheel',front(on('valve','D',1),0,1.12,0),.3,1.8,['wash']);}
 for(const [id,kind,n,dx,y,out,r,hold,act] of CARE_FIXTURES[deck]??[])put(id,kind==='carecart'?'drawer':kind,front(on(kind,deck,n),dx,y,out),r,hold,act);
 if(deck==='B')put('squad-recovery','keypad',front(on('scanner','B'),-.49,1.05,.14),.2,0,['program','care']);
 if(deck==='B')for(const b of bedsOf(career))put('tend:'+b.id,'drip',{x:b.drip[0],y:1.35,z:b.drip[1],yaw:b.z>0?Math.PI:0},.3,1.6,['tend',b.id]);
 if(deck==='A'&&!career.sol&&!career.nextTask())put('star:'+SOL,'star',{...starAt(SOL),yaw:0},.08,1.4,['course',SOL],{reach:3.4});
 const n='ABCD'.indexOf(deck);
 // V223 reserves the bridge controls for the globe and return lever in Sol.
 if(n>=0&&!(deck==='A'&&career.sol))for(const panel of FITTED[deck].filter(p=>p.kind==='switchboard')){
  put('circuit:'+deck+(panel.port+1),'switchboard',front(panel,0,1.42,.16),.5,.25,['circuit',n,panel.port]);
 }
 return career.sol?solFixtures(deck,list,put):list;
}
// In orbit of Earth the orders of the March are out of reach: the ship keeps its own work, the table shows the globe.
const KEPT=new Set(['circuit','flightDeck','stores','program','gun','ammo','turret','crew','repair','lie','sortie','undock','tank','patch','load','unload','front','piece','warnews','ride','ridefuel','ridefix','scan','salve','salute','wash','shower','assay','tend']);
function solFixtures(deck,list,put){
 if(deck==='A'){const t=FITTED.A[0];put('globe','globe',{x:t.x,y:GLOBE.y,z:t.z,yaw:0},GLOBE.r,1,['landing'],{reach:3.4,at:null,ox:t.x,oz:t.z});put('leave','lever',front(on('hail','A'),0,1.38,.12),.3,1.4,['leave']);}
 return list.filter(q=>['landing','leave'].includes(q.act[0])||KEPT.has(q.act[0]));
}
// What the plate beside the object must say, as facts: the words belong to the language in use.
export function factsOf(career,fx){
 const s=career.state,[what,id]=fx.act,a=career.arsenal.state;{const q=careFacts(career,fx);if(q)return q;}
 switch(what){
  case'circuit':return boardFacts(career.duty,id,fx.act[2]);
  case'flightDeck':case'stores':case'program':return {state:'counter',can:true};
  case'gun':{if(a.carriedWeapons.includes(id))return {state:'carried',can:a.carriedWeapons.length>1,loaded:a.loaded[id],reserve:a.reserve[id]??0};if(career.rack.includes(id))return {state:'racked',can:true};const o=ARMORY_OFFERS[id];if(!o)return {state:'absent',can:false};return {state:'offer',cost:o[0],rank:o[1],can:s.rank>=o[1]&&s.wallet.req>=o[0],why:s.rank<o[1]?'rank':s.wallet.req<o[0]?'funds':null};}
  case'ammo':return {state:'ammo',can:true,grenades:a.grenades30mm,flares:a.flares};
  case'turret':return {state:s.turretKit?'owned':'offer',cost:TURRET_COST,can:!s.turretKit&&s.wallet.req>=TURRET_COST,why:s.turretKit?null:s.wallet.req<TURRET_COST?'funds':null};
  case'crew':{const hurt=Math.max(s.injured[id]??0,career.program.careUntil(id));return {state:hurt?'hurt':s.squad.includes(id)?'on':'off',can:!hurt,days:hurt?Math.ceil(hurt-s.day):0};}
  case'repair':{const v=s.ship[id],cost=repairCost(v),parts=s.cargo.parts>=2;return {state:v>=100?'sound':'worn',value:Math.round(v),cost,can:v<100&&(parts||s.wallet.req>=cost),why:v<100&&!parts&&s.wallet.req<cost?'funds':null};}
  case'fuel':return {state:s.fuel>=100?'full':'open',value:Math.floor(s.fuel),can:s.fuel<100&&s.wallet.req>=FUEL_COST,why:s.fuel<100&&s.wallet.req<FUEL_COST?'funds':null};
  case'sleep':return {state:career.nextTask()==='ftl_hypersleep_jump'?'first':'sleep',days:id,can:!career.nextTask()||career.nextTask()==='ftl_hypersleep_jump'};
  case'lie':return {state:'body',can:true};
  case'landing':{const p=fx.at?placeAt(fx.at.lat,fx.at.lon,{snap:fx.snap??90}):null,was=career.sol?.site;return {state:p?.land?'land':'sea',was,place:p,here:Boolean(p&&was&&Math.abs(was.lat-p.lat)+Math.abs(was.lon-p.lon)<.01),can:Boolean(p?.land)};}
  case'leave':return {state:'ready',can:true};
  case'course':{if(id===SOL){const why=career.solWhy();return {state:'route',days:SOL_DAYS,fuel:0,light:null,can:!why,why:null};}const r=career.routeTo(id),here=id===s.location;return {state:here?'here':'route',days:r.days,fuel:r.fuel,light:r.lightYears,can:!here&&!career.nextTask()&&r.fuel<=s.fuel,why:here||career.nextTask()?null:r.fuel>s.fuel?'fuel':null};}
  case'launch':{if(!s.active)return {state:'none',can:false};const m=career.mission(s.active),there=m.worldId===s.location||Boolean(m.homageSite||m.archiveIsolated);
   if(there&&m.dispatch&&s.op?.missionId!==m.id){
    const q=career.dispatch.review();
    if(!q?.prepared||!q.can)return {state:'manifest',mission:m,can:false,why:'manifest'};
   }
   return {state:there?(s.op?.missionId===m.id?'resume':'ready'):'far',mission:m,can:there};}
  case'ship':{const v=career.fleet(),q=v.ships.find(k=>k.id===id);if(q)return {state:q.status,ship:q,can:q.status==='idle'};const [credits,req]=FLEET[id].yard;if(v.yard)return {state:v.yard.id===id?'building':'planned',days:v.yard.left,credits,req,can:false};const ok=s.wallet.credits>=credits&&s.wallet.req>=req;return {state:'planned',credits,req,can:ok,why:ok?null:'funds'};}
  case'order':{const e=fx.desk.view(career).folders[id];return !e?{state:'empty',can:false}:s.active===e.mission.id?{state:'active',mission:e.mission,can:false}:{state:e.done?'done':'ready',mission:e.mission,can:true};}
  case'desk':{const v=fx.desk.view(career),n=id==='kind'?v.kinds:v.pages;return {state:'turn',...v,can:n>1};}
  case'colony':{const w=fx.desk.colony(career),q=career.orderQuote(w.worldId,id);return {state:q.ok?'ready':q.reason,world:w.worldId,can:q.ok,why:q.ok?null:q.reason};}
  case'nextColony':case'nextBase':return {state:'turn',can:true};
  case'incident':{const i=career.incidents.state.active;return {state:i?'call':'quiet',incident:i,can:Boolean(i),why:i?null:'quiet'};}
  case'garrison':{const p=fx.desk.base(career),why=p.owner!=='uscm'?'theirs':p.garrison>=GARRISON_MAX?'full':s.wallet.req<GARRISON_COST?'funds':null;return {state:why??'ready',base:p,cost:GARRISON_COST,can:!why,why};}
  case'load':case'unload':{const m=career.market({quay:fx.quay}),g=m.goods[id],have=s.cargo[id]??0,n=what==='load'?Math.min(PALLET,HOLD_UNITS-s.hold,Math.floor(s.wallet.credits/g.buy)):Math.min(PALLET,have),why=m.embargo?'embargo':n>0?null:what==='unload'?'none':s.hold>=HOLD_UNITS?'full':'funds';return {state:why??'ready',have,units:Math.max(0,n),price:what==='load'?g.buy:g.sell,can:!why,why};}
  case'plot':{const q=fx.desk.plot(career,fx.at),v=q.view,why0=v?null:'c_none';if(!v)return {state:'none',can:false,why:why0};
   if(q.on){const cost=Math.round(getStructureProfile(q.on.profileId).costCredits*.25),hurt=v.damaged.includes(q.on.instanceId);if(q.crane&&hurt){const ok=s.wallet.credits>=cost;return {...q,state:'mend',cost,can:ok,why:ok?null:'c_funds'};}return q.crane?{...q,state:'built',done:v.progress[q.on.instanceId],can:false}:{...q,state:'raze',can:true};}
   if(!q.crane)return {...q,state:'bare',can:false};
   const p=q.piece,cost=Math.round(p.costCredits*COLONY_KITS[q.kit].costMult),clash=v.grid.structures.some(a=>{const o=getStructureProfile(a.profileId);return q.gx<a.gx+o.cellsW&&q.gx+p.cellsW>a.gx&&q.gz<a.gz+o.cellsD&&q.gz+p.cellsD>a.gz;}),land=career.yard?.why(p.cellsW,p.cellsD,q.gx,q.gz),why=p.tier>v.grid.tier?'c_rank':clash||land==='clash'?'c_clash':land?'c_'+land:s.wallet.credits<cost?'c_funds':null;return {...q,state:'site',cost,can:!why,why};}
  case'town':{const q=fx.desk.town(career),why=!q.view?'c_none':id==='visit'&&s.location!=='OR-41'?'c_far':null;return {...q,state:why??'ready',can:!why,why};}
  case'undock':case'bed':return {state:'ready',can:true};
  case'watch':return {state:fx.watch.done?'done':'open',can:!fx.watch.done};
  case'front':case'piece':case'warnews':return warFacts(career,fx);
  case'tank':case'patch':{const v=fx.craft?.[what==='tank'?'fuel':'hull']??100;return {state:v>99.5?what==='tank'?'full':'sound':'open',value:Math.floor(v),can:v<=99.5};}
  case'traffic':{const n=(fx.contacts??[]).filter(c=>!c.known).length;return {state:n?'ready':'known',count:n,can:n>0};}
  case'eva':{const why=career.evaWhy();return {state:why??'ready',can:!why,why:why&&why!=='locked'?'s_'+why:null};}
  case'sortie':{const why=career.sortieWhy();return {state:why??'ready',can:!why,why:why&&why!=='locked'?'s_'+why:null};}
  case'ride':{const q=career.motorPool(),u=q.units[id],why=s.op?'vh_down':null;return {state:q.pick===id?'on':'off',unit:u,can:q.pick!==id&&!why,why};}
  case'ridefuel':case'ridefix':{const q=career.motorPool(),u=q.units[q.pick],cost=what==='ridefuel'?u.fill:u.fix,why=s.op?'vh_down':!cost?null:s.wallet.req<cost?'funds':null;return {state:cost?'open':'sound',id:q.pick,unit:u,cost,can:Boolean(cost)&&!why,why};}
  case'answer':return {state:'call',can:Boolean(s.encounter?.options.some(o=>o[0]===id))};
  case'post':return {state:'post',can:career.canVisitPost(id)};
 }throw Error('Unknown fixture');
}
// Things the hand settles at once. Journeys (course, sleep, launch, post, lie) are handed back to the scene.
export function workFixture(career,fx){
 const q=factsOf(career,fx),[what,id]=fx.act;if(!q.can)return {ok:false,reason:q.why??q.state};{const w=careWork(career,fx);if(w)return w;}
 switch(what){
  case'circuit':return {ok:true,journey:'circuit',deck:id,port:fx.act[2]};
  case'flightDeck':return {ok:true,journey:'flightDeck'};
  case'stores':return {ok:true,journey:'stores'};
  case'program':return {ok:true,journey:'program',page:id};
  case'gun':return q.state==='carried'?{...career.stow(id),did:'stowed'}:q.state==='racked'?{...career.take(id),did:'taken'}:{...career.buyWeapon(id),did:'taken'};
  case'ride':return {...career.pickRide(id),did:'taken',ride:id};case'ridefuel':return {...career.serviceRide('fuel'),did:'fuelled'};case'ridefix':return {...career.serviceRide('fix'),did:'repaired'};
  case'ammo':return {...career.resupply(),did:'supplied'};
  case'turret':return {...career.buyTurret(),did:'taken'};
  case'crew':{const s=career.state;career.setSquad(q.state==='on'?s.squad.filter(k=>k!==id):[...s.squad,id].slice(-3));return {ok:true,did:'plate'};}
  case'landing':{const r=career.setLanding(q.place.lat,q.place.lon);return {...r,did:'plate',landing:q.place};}
  case'watch':fx.watch.done=true;return {ok:true,did:'repaired',watch:true};
  case'front':case'piece':case'warnews':return workWar(career,fx);
  case'tank':fx.craft.fuel=100;fx.craft.heat=0;fx.craft.hot=false;return {ok:true,did:'fuelled'};
  case'patch':fx.craft.hull=100;return {ok:true,did:'repaired'};
  case'traffic':for(const c of fx.contacts)c.known=true;return {ok:true,did:'pulled',traffic:q.count};
  case'repair':return {...career.repairShip(id),did:'repaired'};
  case'fuel':return {...career.refuel(),did:'fuelled'};
  case'ship':return q.state==='planned'?{...career.fleetBuild(id),did:'repaired'}:{ok:true,journey:what,id};
  case'order':return {...career.accept(q.mission.id),did:'order',mission:q.mission};
  case'desk':fx.desk.turn(career,id);return {ok:true,did:'plate'};
  case'colony':return {...career.orderColony(q.world,id),did:'pulled'};
  case'plot':{if(q.state==='site')return {...career.build(q.piece.id,q.kit,q.gx,q.gz),did:'repaired',town:'site'};if(q.state==='mend')return {...career.repair(q.on.instanceId),did:'repaired',town:'mend'};return {...career.demolish(q.on.instanceId),did:'stowed',town:'raze'};}
  case'town':if(id==='visit')return {ok:true,journey:'town',id};if(id==='day'){career.advance(1);return {ok:true,did:'pulled',town:'day'};}fx.desk.turnTown(career,id);return {ok:true,did:'plate'};
  case'nextColony':fx.desk.nextColony(career);return {ok:true,did:'plate'};
  case'nextBase':fx.desk.nextBase(career);return {ok:true,did:'plate'};
  case'incident':{const r=career.answerIncident(id);return {...r,did:r.mission?'order':'pulled',...(r.mission?{ok:career.accept(r.mission.id).ok}:{})};}
  case'garrison':return {...career.reinforceOutpost(q.base.id),did:'pulled'};
  case'load':case'unload':return {...career.trade(id,what==='load'?q.units:-q.units,{quay:fx.quay}),did:'supplied',units:q.units};
  default:return {ok:true,journey:what,id};
 }
}
// The eyes choose: the object nearest to the line of sight, measured against its own size.
export function aimedFixture(list,p,eye=1.66){
 let best=null,bs=1.6;const y0=(p.y??0)+eye,c=Math.cos(p.pitch??0),d=[Math.sin(p.yaw)*c,Math.sin(p.pitch??0),Math.cos(p.yaw)*c];
 for(const q of list){
  // The table is read where the eyes land on it: the object moves with them, one cell at a time.
  // The globe is read where the eyes meet its surface.
  if(q.kind==='globe'){const h=aimGlobe([p.x,y0,p.z],d,[q.ox,GLOBE.y,q.oz]);if(!h||h.t>q.reach){q.at=null;continue;}q.at={lat:h.lat,lon:h.lon};if(.5<bs){bs=.5;best=q;}continue;}
  if(q.kind==='plot'){if(d[1]>=-.05)continue;const t=(PLOT.y-y0)/d[1],x=p.x+d[0]*t-q.ox,z=p.z+d[2]*t-q.oz,cx=Math.floor(x/PLOT.cell),cz=Math.floor(z/PLOT.cell);if(t>q.reach||cx<-PLOT.x||cx>=PLOT.x||cz<-PLOT.z||cz>=PLOT.z)continue;q.at={x:cx,z:cz};q.x=q.ox+(cx+.5)*PLOT.cell;q.z=q.oz+(cz+.5)*PLOT.cell;q.id=`plot:${cx}:${cz}`;if(.9<bs){bs=.9;best=q;}continue;}
  const v=[q.x-p.x,q.y-y0,q.z-p.z],L=Math.hypot(...v);if(L>(q.reach??2.7)||L<.05)continue;const k=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/L;if(k<.6)continue;
  if(q.yaw!==undefined&&!['star','pod','ammo','kitcase'].includes(q.kind)&&Math.abs(wrap(Math.atan2(-v[0],-v[2])-q.yaw))>1.45)continue;
  const s=Math.tan(Math.acos(Math.min(1,k)))*L/q.r;if(s<bs&&(!q.visibleFrom||q.visibleFrom(p,y0))){bs=s;best=q;}}return best;
}
// A hand kept on one object until it gives; it must let go before it works again.
export function createHold(){let on=null,key=null,time=0,spent=false;return {get use(){return on?.hold?Math.min(1,time/on.hold):0;},
 step(fx,{held=false,pressed=false,dt=0}={}){if(fx?.id!==key){on=fx;key=fx?.id;time=0;spent=held&&!pressed;}if(!held){time=Math.max(0,time-dt*2);spent=false;if(!pressed)return null;}if(!fx||spent)return null;if(!fx.hold){if(!pressed)return null;spent=true;return fx;}time+=dt;if(time<fx.hold)return null;time=0;spent=true;return fx;}};}
