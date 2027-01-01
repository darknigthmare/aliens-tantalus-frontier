import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {outposts} from '../src/spee/game/planet-outposts.mjs';
import {createPlanetSite} from '../src/spee/game/planet-site.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {localBiome,mineralAt,fictionalGround} from '../src/spee/game/planet-biomes.mjs';
import {terrainHeight} from '../src/spee/game/planet-terrain.mjs';
import {heightPatch} from '../src/spee/game/planet-galleries.mjs';
import {siteReadout,siteReason,siteActions} from '../tools/spee-preview/planet-site-panel.mjs';

const atlas=createStellarAtlas();
const get=id=>id.startsWith('OR-')?atlas.get(id).bodies[0]:solarBody(id);
const copy=o=>JSON.parse(JSON.stringify(o));
const near=(x,y,d=.00001)=>assert.ok(Math.abs(x-y)<d,x+' vs '+y);
function trial(body,marker,config={},sim=null){
 const options={body,...marker.landing,...config};
 let site=sim?.site??createPlanetSite(options);
 function command(id,why=null){
  const r=(sim??site).command(id);
  assert.deepEqual(r,why?{ok:false,reason:why}:{ok:true},marker.id+' '+id+' '+JSON.stringify(r));
 }
 function step(seconds,input={}){
  for(let i=0;i<Math.round(seconds*20);i++)(sim??site).step(.05,input);
  return (sim??site).drain();
 }
 function walkTo(x,z,r=.25){
  const p=site.field.player;
  for(let i=0;i<330;i++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<=r)break;
   step(.15,{yaw:Math.atan2(dx,dz),forward:Math.min(d/1.12,1),sprint:d>3});
  }
  assert.ok(Math.hypot(x-p.x,z-p.z)<=r+.1,'Blocked at '+marker.id+' / '+[x-p.x,z-p.z]);
  step(.45);return site.nearby().facility;
 }
 function resume(){
  if(sim){
   const checkpoint=copy(sim.checkpoint());sim.dispose();
   sim=createSpaceFlight({atlas},checkpoint);site=sim.site;
  }else{
   const checkpoint=copy(site.checkpoint());site.dispose();site=createPlanetSite({...options,checkpoint});
  }
 }
 function enter(){
  command('leave');step(.45);assert.equal(site.state.role,'marine');
 }
 return {get sim(){return sim;},get site(){return site;},step,walkTo,command,enter,resume};
}

const worlds=['OR-17','OR-12','OR-22','OR-29','OR-36','OR-41'];
function expedition(id='OR-17',config={},flight=false){
 const body=get(id),marker=outposts(body)[0];
 let sim=null;
 if(flight){
  sim=createSpaceFlight({systemId:id,atlas,...config});
  assert.ok(sim.command('target',marker.landing).ok&&sim.command('approach').ok);
  for(let i=0;i<1800&&sim.s.plan;i++)sim.step(.1);
  assert.equal(sim.s.mode,'landed');
 }
 const t=trial(body,marker,config,sim),{command:c,step,walkTo:w,resume}=t;
 const n=()=>t.site.nearby().geology;
 const q=()=>t.site.geology.plan.rooms.find(a=>a.kind===n().target);
 const shift=(x,z,r)=>w(q().x+x,q().z+z,r);
 function target(which){
  if(!n().open)c('geologyMenu');
  for(let i=0;i<5&&n().target!==which;i++)c('geologyNext');
  assert.equal(n().target,which);c('geologyFollow');
 }
 function walkIn(kind='cave'){
  target(kind);w(t.site.field.player.x,6.35);w(q().x,6.35);shift(0,-14.5);shift(0,-.8);
 }
 function walkOut(){
  shift(0,6.74);shift(0,-.86);shift(0,-14.72);w(q().x,6.35);
 }
 function drill(){
  target('drill');const a=t.site.scatter.objects.find(q=>q.id.endsWith('/s'));
  w(a.x,a.z-2.04,.056);assert.equal(n().stage,'sample');c('use');step(1.47);
  assert.equal(n().stage,'fresh');return a;
 }
 function board(){
  const h=t.site.nearby().home;w(h.x,h.z,1.22);c('board');step(1.23);resume();
  assert.ok(t.site.canDepart().ok);
 }
 return {get sim(){return t.sim;},get site(){return t.site;},get p(){return t.site.field.player;},
  get g(){return t.site.geology.plan;},get state(){return t.site.state;},get data(){return t.site.state.geology;},
  c,n,w,step,shift,drill,resume,q,enter:t.enter,board,target,walkIn,walkOut,dispose(){(t.sim??t.site).dispose();}};
}
function invalid(t,change){
 const checkpoint=copy(t.site.checkpoint());
 change(checkpoint.state.geology);
 assert.throws(()=>createPlanetSite({body:t.site.body,checkpoint}),/Invalid/);
}

test('Geology follows a continuous world direction across both poles, longitude wrapping and altitude transitions',()=>{
 let exposed=false;
 for(const id of [...worlds,'earth','moon','mars','mercury']){
  const b=get(id);
  for(const [a,d] of [[[.52,-Math.PI],[.52,Math.PI]],[[Math.PI*.5,.1],[Math.PI*.5,2.1]],[[-Math.PI*.5,0],[-Math.PI*.5,-1.7]]]){
   const u=localBiome(b,...a),v=localBiome(b,...d);
   for(const k of ['temperatureK','heightM','moisture','growth','impactM'])near(u[k],v[k],.00012);
   assert.equal(u.biome,v.biome);assert.equal(u.dominant,v.dominant);
  }
  for(let i=0;i<100;i++){
   const lat=Math.asin(i/50-1),lon=i*.15;
   const a=localBiome(b,lat,lon),c=localBiome(b,lat,lon+1e-10);
   near(a.heightM,terrainHeight(b,lat,lon));near(a.growth,c.growth,.003);
   assert.ok(a.growth>=0&&a.growth<=1&&a.moisture>=0&&a.moisture<=1);
   if(a.pressure<10)assert.equal(a.growth,0);
   if(Math.abs(a.impactM)>1)exposed=true;
   const mix=Object.values(a.proportions);near(mix.reduce((u,v)=>u+v,0),1);
   for(const k of [0,.16,.37,.87])assert.ok(Object.hasOwn(a.proportions,mineralAt(a.proportions,k)));
  }
 }
 assert.ok(exposed);
 const body=get('OR-41'),at=(b,lat)=>localBiome(b,lat,.5);
 assert.ok(at(body,0).temperatureK>at(body,1.58-.02).temperatureK);
 assert.notEqual(at(body,.5).heightM,at({...body,seed:body.seed+'b'},.5).heightM);
});

test('Local terrain uses the same triangle on either side of the b-c diagonal',()=>{
 const q=heightPatch(0,0,2,2,1,1,(x,z)=>x*z);
 near(q.floor(-1,-1),1);near(q.floor(.1,-.1),-1);
 near(q.floor(.5,.3),-.2);near(q.floor(-.5,-.3),-.2);
 assert.equal(q.inside(1,1),true);assert.equal(q.inside(1.01,1),false);
});

test('Atlas and historical surfaces are protected. A legacy site preserves its old terrain and beacons',()=>{
 for(const id of ['moon','mars']){
  const t=expedition(id);t.enter();t.target('drill');
  assert.equal(t.n().protected,true);t.c('geologyExtract','geoProtected');
  assert.equal(t.g.rooms.length,0);assert.equal(t.site.observer().cutouts,null);
  assert.ok(siteReadout(t.site,false).objective.includes('survey'));t.dispose();
 }
 assert.equal(fictionalGround(get('earth')),false);
 assert.equal(fictionalGround({...get('OR-12'),source:'exoplanet'}),false);
 const a=expedition();a.enter();a.c('beacon');
 const old=copy(a.site.checkpoint());delete old.state.geology;
 const b=createPlanetSite({body:a.site.body,checkpoint:old});
 assert.equal(b.state.geology.legacy,true);assert.equal(b.observer().cutouts,null);
 assert.deepEqual(b.state.survey.beacons,old.state.survey.beacons);b.dispose();a.dispose();
});

test('The scatter window retires and rebuilds stable strata without consuming the entire site',()=>{
 for(const id of ['OR-17','OR-41']){
  const t=expedition(id),s=t.site.scatter,l=t.site.land;
  const checkpoint={x:0,z:0};
  const move=p=>{for(let i=0;i<40;i++)s.update(p);};
  move(checkpoint);const original=copy(s.objects).sort((a,b)=>a.id.localeCompare(b.id));
  const shrub=original.filter(a=>a.kind==='shrub').length;
  assert.equal(shrub>0,id==='OR-41');assert.ok(s.stats().objects<=16*81);
  const a=original.find(q=>q.id.endsWith('/s'));assert.ok(a);
  move({x:800,z:-510});assert.equal(s.resources.has(a.id),false);
  assert.deepEqual(copy(s.resolve(a.id)),a);assert.ok(s.stats().cells<=81);
  move(checkpoint);
  assert.deepEqual(copy(s.objects).sort((a,b)=>a.id.localeCompare(b.id)),original);
  for(const item of original){
   assert.ok(!t.g.contains(item.x,item.z));assert.equal(l.wet(item.x,item.z),false);
  }
  t.dispose();
 }
});

for(const id of worlds)test(id+' • two physical descents, interruption at the breaker, ore records and journal',()=>{
 const t=expedition(id);t.enter();
 assert.equal(t.site.observer().cutouts.patches.length,2);
 for(const kind of ['cave','ruin']){
  t.walkIn(kind);const q=t.q();
  assert.equal(t.site.observer().sheltered,true);
  assert.ok(t.n().depth>5);near(t.p.y,q.y,.03);near(t.site.observer().heightM,1.60,.07);
  t.step(.05,{jump:true});t.step(.25);
  assert.ok(t.p.y<=q.y+1.46);t.step(2.1);
  t.resume();near(t.p.y,q.y,.03);
  if(kind==='ruin'){
   t.c('geologyRead','geoRange');
   t.step(2,{yaw:0,forward:1,sprint:true});assert.ok(t.p.z<q.z+4.01);
   t.shift(0,-.8);t.shift(q.side*2.99,1.48);
   t.c('use');t.step(.37);t.c('cancel');assert.equal(t.data.powered,false);
   t.c('use');t.step(1.96);assert.ok(t.data.powered&&t.data.gate<1&&t.data.gate>0);
   t.resume();t.step(1.1);assert.equal(t.data.gate,1);
   t.shift(0,1.42);
  }
  t.shift(0,6.6);
  const a=q.traces.at(-1);t.w(a.x,a.z-1.96);
  assert.equal(t.site.nearby().action,'geologyRead');t.c('use');
  t.step(.7);assert.ok(t.data.work.left>0);t.resume();
  const events=t.step(1.1).filter(e=>e.key==='geology');
  assert.equal(events.length,1);const e=events[0],source=t.site.land.sample(a.x,a.z);
  assert.equal(e.action,'survey');assert.equal(e.kind,kind);assert.ok(e.fr&&e.en);
  near(e.lat,source.lat,1e-10);near(e.lon,source.lon,1e-10);
  assert.equal(t.n().done,true);t.c('geologyRead','geoRange');
  t.walkOut();assert.equal(t.site.observer().sheltered,false);
 }
 t.c('geologyBack');t.w(-3.51,6.35);t.board();
 const result=t.site.departure(),journal=copy(result.journal);
 assert.deepEqual(result.geology,{surveys:2,extractions:0,structures:0});
 assert.deepEqual(journal.geology.records,['cave','ruin']);
 assert.equal(journal.geology.gate,1);assert.ok(!journal.geology.tally);
 const arrived=createPlanetSite({body:t.site.body,checkpoint:journal});
 assert.deepEqual(arrived.geology.result(),{surveys:0,extractions:0,structures:0});
 assert.equal(arrived.state.geology.gate,1);assert.deepEqual(arrived.state.geology.records,journal.geology.records);
 arrived.dispose();t.dispose();
});

test('The displayed waypoint follows the entry route and reverses at the far end of the cave',()=>{
 const t=expedition();t.enter();t.target('cave');
 assert.equal(t.n().step.part,'entrance');
 const panel=()=>siteReadout(t.site,true);
 assert.match(panel().objective,/Galerie/i);t.walkIn();assert.equal(t.n().step.part,'seam');
 t.shift(0,6.6);const a=t.q().traces[0];t.w(a.x,a.z-1.98);
 t.c('use');t.step(.31);t.step(.68,{forward:-1,yaw:0,sprint:true});
 assert.equal(t.data.work,null);assert.equal(t.n().records,0);
 t.w(a.x,a.z-1.98);t.c('use');t.step(1.81);
 assert.equal(t.n().step.part,'hall');
 t.shift(0,6.6);t.shift(0,-.94);assert.equal(t.n().step.part,'entrance');t.dispose();
});

function haul(t){
 const h=t.site.nearby().home;t.w(h.x,h.z,1.22);t.c('store');t.step(1.05);t.board();
}
function work(t,id){
 t.c(id);t.step(.68);t.resume();assert.ok(t.data.work.left>0);
 const events=t.step(4.2);t.resume();assert.equal(t.data.work,null);
 return events;
}
for(const id of worlds)test(id+' • one sample and one reversible, colliding telemetry station',()=>{
 const t=expedition(id);t.enter();const q=t.drill();
 const y=()=>t.site.chart.ground(q.x,q.z),y0=y(),z=q.z;
 const owns=k=>t.site.chart.site.boxes.some(b=>b.id===k),sensor='survey-rig/'+q.id;
 const inventory=(f,b)=>{assert.equal(t.n().inventory.frame,f);assert.equal(t.n().inventory.backfill,b);};
 const done=(cmd,event)=>{
  const changes=work(t,cmd).filter(e=>e.key==='geology');assert.equal(changes.length,1);
  assert.equal(changes[0].action,event);assert.equal(t.site.survey.pack().length,1);
 };
 t.c('geologyBuild','geoRange');t.c('geologyExtract');t.step(.9);t.c('cancel');
 assert.equal(t.data.deltas.length,0);assert.ok(owns(q.id));near(y(),y0);inventory(0,0);
 done('geologyExtract','extract');inventory(1,1);
 near(y(),y0-.61);assert.ok(!owns(q.id)&&!owns(sensor));assert.equal(t.g.changes.length,1);
 assert.equal(t.site.observer().cutouts.patches.length,3);t.c('geologyExtract','geoRange');
 for(const d of [1.34,-1.34])near(t.site.chart.ground(q.x+d,z),t.site.land.sample(q.x+d,z).y,.001);
 done('geologyBuild','build');inventory(0,1);near(y(),y0+.135);assert.ok(!owns(q.id)&&owns(sensor));
 assert.equal(t.n().air,90);
 const initial=t.state.survey.oxygen;
 const supply=work(t,'geologySupply').find(e=>e.action==='station');
 assert.ok(supply&&supply.oxygen<=90&&supply.oxygen>=0);
 assert.ok(t.state.survey.oxygen>=initial-6);assert.equal(t.n().air,0);t.c('geologySupply','geoSpent');
 t.step(.8,{forward:1,yaw:0,sprint:true});assert.ok(t.p.z<z-.65);t.w(q.x,z-2.04,.1);
 done('geologyRemove','restore');inventory(1,1);near(y(),y0-.61);assert.ok(!owns(sensor));
 t.c('geologyBuild','geoRange');done('geologyRestore','restore');inventory(0,0);near(y(),y0);
 assert.equal(t.g.changes.length,0);assert.ok(owns(q.id));assert.ok(t.site.survey.used.has(q.id));
 assert.equal(t.data.deltas[0].stage,'restored');t.c('geologyExtract','geoRange');
 assert.ok(!t.site.survey.reports(3).some(a=>a.id===q.id));
 haul(t);const result=t.site.departure();assert.deepEqual(result.geology,{surveys:0,extractions:1,structures:1});
 assert.deepEqual(result.journal.geology.deltas,[{id:q.id,stage:'restored',air:0}]);
 assert.equal(result.journal.survey.samples[0].place,'ship');t.dispose();
});

test('Inside the cut, the Marine or a deployed beacon prevents accidental burial',()=>{
 const t=expedition();t.enter();const q=t.drill();work(t,'geologyExtract');
 t.w(q.x,q.z,.065);near(t.p.y,t.site.chart.ground(t.p.x,t.p.z),.05);
 t.c('geologyBuild','geoStep');t.c('geologyRestore','geoStep');
 t.w(q.x,q.z-2.14,.045);t.step(.12,{yaw:0});t.c('beacon');t.resume();
 t.c('geologyBuild','geoBusy');t.c('geologyRestore','geoBusy');
 t.c('beacon');work(t,'geologyRestore');
 assert.ok(!t.g.changes.length);assert.equal(t.g.inventory.economy.stocks.frame,0);
 t.dispose();
});

test('A corrupted survey cannot materialise an extra rig, a second ore ticket or a restored power source',()=>{
 const t=expedition();t.enter();t.drill();work(t,'geologyExtract');
 invalid(t,g=>g.deltas.push(copy(g.deltas[0])));
 invalid(t,g=>g.deltas[0].id='9999,9999/4');invalid(t,g=>g.deltas[0].air=22);
 invalid(t,g=>g.deltas[0].stage='free');invalid(t,g=>g.records.push('ruin'));
 invalid(t,g=>g.tally.surveys=1);invalid(t,g=>g.gate=.4);
 invalid(t,g=>g.work={action:'geologyRead',left:.8,id:'ruin'});
 work(t,'geologyBuild');invalid(t,g=>g.deltas[0].air=91);
 const serialized=copy(t.site.checkpoint());serialized.state.survey.samples[0].heightM+=1;
 assert.throws(()=>createPlanetSite({body:t.site.body,checkpoint:serialized}),/Invalid/);t.dispose();
});

test('Direct light and approach startle grazers. They calm down, can be observed once and never trigger a combat operation',()=>{
 const t=expedition('OR-41');t.enter();t.target('fauna');const a=t.site.geology.herd.read();
 assert.ok(a.count>=2);t.w(a.x,6.35);const b=t.site.geology.herd.read();
 if(t.n().step.distance>8.5)t.w(b.x,b.z-8,.36);
 t.c('torch');t.step(.1,{yaw:t.n().step.yaw});assert.ok(t.n().alert);t.c('geologyRead','geoQuiet');
 const fleeing=copy(t.data.fauna);t.resume();assert.deepEqual(t.data.fauna,fleeing);
 t.c('torch');t.step(5.5);assert.equal(t.n().alert,false);
 const observed=work(t,'geologyRead').filter(e=>e.key==='geology');
 assert.equal(observed.length,1);assert.equal(observed[0].kind,'fauna');
 assert.equal(t.site.field.enemies.length,0);assert.equal(t.data.records[0],'fauna');
 t.c('geologyRead','geoRange');invalid(t,g=>g.fauna[0].speed=7);t.dispose();
});

test('Flight checkpoint reopens the same excavation. The departure credits it only once and keeps the physical rig',()=>{
 const t=expedition('OR-17',{},true);t.enter();const q=t.drill();
 const y=t.site.chart.ground(q.x,q.z),origin=t.site.origin;
 work(t,'geologyExtract');work(t,'geologyBuild');work(t,'geologySupply');
 const counts={surveys:0,extractions:1,structures:1};assert.deepEqual(t.sim.summary().geology,counts);
 haul(t);assert.equal(t.site.departure().geology.extractions,1);t.c('launch');t.sim.step(.1);
 assert.deepEqual(t.sim.summary().geology,counts);
 const history=t.sim.log.book.log.filter(e=>e.geology);
 assert.equal(history.length,2);
 for(const e of history){
  assert.ok(e.geology.id.endsWith(q.id));near(e.landing.lat,origin.lat);near(e.landing.lon,origin.lon);
  assert.notEqual(e.lat,e.landing.lat);
 }
 const book=copy(t.sim.log.book.sites[0]);assert.equal(book.data.geology.deltas[0].air,0);
 const revisit=createPlanetSite({body:get('OR-17'),checkpoint:book.data});
 assert.equal(revisit.geology.result().extractions,0);
 assert.equal(revisit.geology.plan.changes.length,1);near(revisit.chart.ground(q.x,q.z),y+.135);
 assert.ok(revisit.chart.site.boxes.find(b=>b.id==='survey-rig/'+q.id));
 assert.ok(!revisit.chart.site.boxes.find(b=>b.id===q.id));
 revisit.dispose();t.dispose();
});

test('Console commands, explanations and a safe exit are available in French and English',()=>{
 const t=expedition();t.enter();
 for(const fr of [true,false]){
  assert.ok(siteActions(t.site,fr).some(a=>a.id==='geologyMenu'&&a.enabled));t.c('geologyMenu');
  for(const id of ['geologyNext','geologyBack','geologyFollow'])assert.ok(siteActions(t.site,fr).some(a=>a.id===id&&a.enabled));
  for(const code of ['geoBusy','geoQuiet','geoReserved','geoLimit','geoRange','geoSpent','geoProtected','geoStep']){
   const why=siteReason(code,fr);assert.ok(why&&why!==code);
  }
  t.c('geologyBack');assert.equal(t.n().open,false);
 }
 t.dispose();
});

test('All 35 authored Ophir locations retain their provenance, clear paths and colony footprints',()=>{
 let locations=0;
 for(const id of worlds){
  const body=get(id);
  for(const marker of outposts(body)){
   const site=createPlanetSite({body,...marker.landing});
   const source=site.facilities.sites.find(a=>a.marker.id===marker.id);
   assert.ok(source);assert.equal(source.marker.source,marker.source);
   const {plan,herd}=site.geology;
   assert.equal(plan.rooms.length,2);
   for(const room of plan.rooms){
    assert.ok(!room.patch.inside(source.x,source.z,source.extent));
    assert.ok(!room.patch.inside(0,0,9));
    const a=room.entry;
    near(site.chart.ground(a.x,a.z),site.land.sample(a.x,a.z).y,.0002);
   }
   assert.ok((herd?.members.length??0)<=3);
   assert.ok(site.scatter.objects.some(q=>q.id.endsWith('/s')));
   site.dispose();locations++;
  }
 }
 assert.equal(locations,35);
});

test('Original remote worlds support natural galleries, with no manufactured record of a human settlement',()=>{
 const system=atlas.get('8002-8000-8000');
 for(const body of system.bodies.slice(0,2)){
  const site=createPlanetSite({body,lat:0,lon:0,yaw:.5});
  const region=site.geology.region(site.field.player);
  assert.equal(region.provenance,'procedural');assert.equal(region.biome,'vacuum');
  assert.deepEqual(site.geology.plan.rooms.map(a=>a.kind),['cave']);
  assert.equal(site.geology.herd,null);assert.equal(site.geology.plan.live,true);
  site.dispose();
 }
});

test('The cutout budget and surface economy survive a remote site revisit with five simultaneous works',()=>{
 const t=expedition();t.enter();
 for(let i=0;i<42;i++)t.site.scatter.update(t.p);
 const sites=[...t.site.scatter.resources.values()].filter(q=>Math.min(Math.abs(q.x),Math.abs(q.z))>16);
 const records=[];
 for(const a of sites){
  if(t.g.reserved(a.x,a.z,1.52)||records.some(b=>Math.hypot(a.x-b.x,a.z-b.z)<5))continue;
  const {h:heightM,lat,lon}=t.site.land.sample(a.x,a.z);
  const item={id:a.id,lat,lon,heightM,mineral:a.mineral,place:'ship'};
  t.state.survey.samples.push(item);
  if(!t.g.checkSample(a)){t.state.survey.samples.pop();continue;}
  records.push(a);
  t.g.commit(t.site.scatter,a,'open');
  if(records.length%2)t.g.commit(t.site.scatter,a,'built');
  if(records.length===5)break;
 }
 assert.equal(records.length,5);const inventory=copy(t.g.inventory.economy.stocks);
 const moved=t.site.scatter;for(let i=0;i<40;i++)moved.update({x:-750,z:550});
 assert.equal(moved.resources.has(records[0].id),false);
 t.resume();assert.deepEqual(copy(t.g.inventory.economy.stocks),inventory);
 assert.equal(t.site.observer().cutouts.patches.length,7);
 assert.equal(t.g.changes.filter(a=>a.collider).length,3);
 assert.equal(t.g.changes.length,5);
 for(const a of records){
  const change=t.g.physical(a.id);
  assert.ok(change);
  near(t.site.chart.ground(a.x,a.z),a.y+(change.collider?.135:-.61));
 }
 const q=t.drill();assert.ok(q);t.c('geologyExtract','geoLimit');t.dispose();
});
