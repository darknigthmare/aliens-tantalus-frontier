import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCareer} from '../src/spee/game/career.mjs';
import {createColonySite,createNav,rayDistance} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {openYard,yardFacts,yardWork,createYardHand} from '../src/spee/game/colony-yard.mjs';
import {aimedFixture} from '../src/spee/game/aboard.mjs';
import {CITYBUILDER_STRUCTURES_V167 as cards,COLONY_KITS as skins,getStructureProfile} from '../src/spee/core/citybuilder-catalog.mjs';
import {FACILITIES} from '../src/spee/game/facility-catalog.mjs';
import {facilityFacts} from '../src/spee/game/facility-use.mjs';
import {stationWords} from '../tools/spee-preview/facility-words.mjs';
import {readYard} from '../src/spee/game/settlement.mjs';

const fresh=()=>{const c=createCareer({name:'Merle',seed:2002});c.foundColony();return c;};
const reload=c=>createCareer({},JSON.parse(JSON.stringify(c.save())));
const building=(profileId,instanceId='s6',gx=0,gz=0,kit='frontier')=>({profileId,instanceId,gx,gz,kit,enabled:true});
function visit(c,people=[]){
 const v=c.cityView(),site=createColonySite(v.grid,v.progress,c.yard.state),yard=openYard(site,c);
 const w=createWalker(site,{people,fixtures:yard.fixtures}),p=w.player,hand=createYardHand();
 yard.bind(w.nav,w.npcs);
 const frame=(input={},n=1)=>{for(let i=0;i<n;i++){w.step(1/30,input);yard.step(1/30,p);}};
 const face=(q,x=q.approach.x,z=q.approach.z)=>{
  Object.assign(p,{x,z,y:site.ground(x,z),yaw:Math.atan2(q.x-x,q.z-z),pitch:0});
  p.pitch=Math.atan2(q.y-1.66-p.y,Math.hypot(q.x-x,q.z-z));
  return aimedFixture(yard.fixtures,p);
 };
 return {site,c,w,p,hand,yard,frame,face};
}
const single=(id,kit='frontier',rooms=[])=>{
 const save=fresh().save();save.city.grid.structures=[building(id,'s6',0,0,kit)];
 save.city.yard.rooms=rooms;save.city.serial=7;
 return createCareer({},save);
};

function supplied(id){
 const save=fresh().save(),city=save.city;
 save.location='OR-41';save.cargo.ore=8;
 Object.assign(save.park.units[save.park.pick],{hull:60,fuel:35});
 save.injured.marceau=10;
 city.damaged=['s3'];city.grid.structures.push(building(id,'s6',2,3),building('CB-SUP-06','s7',-18,-20));
 city.serial=8;
 city.yard.helpers=[{id:'h0',kind:'drone',wear:38},{id:'h1',kind:'synth',wear:40}];
 city.yard.serial=2;
 return createCareer({},save);
}
test('All ground works reuse the 65 saved profiles for costs and footprints',()=>{
 assert.deepEqual(Object.keys(FACILITIES),cards.map(p=>p.id));
 assert.deepEqual(cards.filter(q=>!q.fpsInterior).map(q=>q.id),['CB-SUP-02','CB-IND-01','CB-DEF-01','CB-DEF-03','CB-SPA-01','CB-LOG-02','CB-LOG-03']);
 assert.equal(new Set(Object.values(FACILITIES).map(q=>q.en)).size,65);
 for(const q of cards){
  const c=supplied(q.id),facts=facilityFacts(c,'s6');
  assert.equal(facts.can,true,q.id);
  for(const en of [true,false]){
   const w=stationWords(facts,en);
   assert.ok(w.order&&w.title&&w.verb&&w.plate.lines.length===6);
   assert.ok(!JSON.stringify(w).includes('undefined'));
   assert.ok(w.style.includes(q.fpsInterior?en?'Indoor':'intérieur':en?'External':'extérieure'));
  }
 }
});

test('All 174 completed interiors have a walkable door and unobstructed physical controls. The 21 outdoor variants keep solid walls',()=>{
 const tally={halls:0,open:0};
 for(const kit of Object.keys(skins))for(const q of cards){
  const {site,w,p,yard,frame,face}=visit(single(q.id,kit)),f=yard.facilities.get('s6'),post=f.station;
  const goal=w.nav.snap(post.approach.x,post.approach.z),route=w.nav.field(site.spawn.x,site.spawn.z);
  assert.ok(goal>=0&&route[goal]>=0,q.id+' '+kit);
  assert.equal(face(post)?.id,'facility:s6',q.id);
  const old=site.boxes.some(b=>b.id==='s6');
  assert.equal(old,!q.fpsInterior);
  if(!q.fpsInterior){
   assert.equal(f.entries.length,0);assert.equal(f.doors.length,0);tally.open++;
   assert.ok(post.z<f.b.z-f.b.d/2);continue;
  }
  assert.ok(f.blocks.some(o=>o.kind==='prop'));
  const entry=f.entries[0];assert.ok(entry.dx===0&&entry.dz===-1);
  Object.assign(p,{x:entry.x,z:entry.z-3.1,yaw:0,pitch:0});
  assert.ok(rayDistance(site,[p.x,1.66,p.z],[0,0,1],9)<3.15);
  for(let j=0;j<320&&p.z<post.approach.z-.05;j++)frame({forward:1,yaw:0});
  assert.ok(p.z>=post.approach.z-.13,q.id+' '+kit);
  assert.equal(face(post,p.x,p.z)?.id,'facility:s6',q.id+' physical approach');
  assert.ok(site.boxes.some(a=>a.owner==='s6'&&a.min[1]===f.height));
  tally.halls++;
 }
 assert.deepEqual(tally,{halls:174,open:21});
});

test('65 work orders use the held action, spend on the existing ledger, survive resume and cannot be repeated',()=>{
 for(const profile of cards){
  const c=supplied(profile.id),{p,w,hand,face,yard}=visit(c),post=yard.facilities.get('s6').station;
  const fx=yard.fixtures.find(q=>q.id==='facility:s6');
  assert.equal(yardWork(c,yard,hand,fx,p).reason,'reach');
  assert.equal(face(post),fx,profile.id);assert.equal(w.focus().fx,fx);
  let picked=null;
  for(let i=0;i<80;i++){
   const h=w.work(.04,{use:true,usePressed:i===0});
   if(h){assert.equal(picked,null);picked=h;}
  }
  assert.equal(picked,fx);
  const before=c.cityView(),state=c.state,stock={...before.yard.stock},facts=yardFacts(c,yard,hand,fx,p),spec=facts.spec;
  const r=yardWork(c,yard,hand,fx,p);assert.ok(r.ok,profile.id+' '+r.reason);
  assert.equal(r.did,'operated');yard.sync();
  const after=c.cityView();
  assert.equal(after.yard.shifts.s6,profile.id);
  for(const k of Object.keys(stock)){
   const expected=stock[k]-(spec.inputs[k]??0)+(spec.outputs[k]??0)+(k==='ore'&&spec.unload?5:0);
   assert.equal(after.yard.stock[k],expected,profile.id+' '+k);
  }
  for(const [k,n] of Object.entries(spec.bonus)){
   const base=Object.hasOwn(before.budget,k)?'budget':'colony';
   const diff=base==='budget'?after.budget[k]-before.budget[k]:after[k]-before[k];
   assert.equal(diff,n,profile.id+' '+k);
  }
  if(spec.morale)assert.equal(after.morale,before.morale+spec.morale);
  if(spec.terra)assert.equal(after.yard.terra,spec.terra);
  if(spec.ride){
   const pool=c.motorPool(),unit=pool.units[pool.pick];
   assert.equal(unit[spec.ride==='fuel'?'fill':'fix'],0);
   assert.equal(state.wallet.req-c.state.wallet.req,r.price);
  }
  if(spec.helper)assert.equal(after.yard.helpers.find(q=>q.id===r.target).wear,0);
  if(spec.unload)assert.equal(state.cargo.ore-c.state.cargo.ore,5);
  if(spec.tend)assert.ok(c.state.injured.marceau<state.injured.marceau);
  if(spec.mend)assert.deepEqual(after.damaged,[]);
  if(spec.council)assert.equal(c.colonyLife().canMeet,false);
  const restored=reload(c),snapshot=restored.save();
  assert.equal(restored.workFacility('s6').reason,'worked',profile.id);
  assert.deepEqual(restored.save(),snapshot);
  assert.deepEqual(restored.cityView().yard.shifts,after.yard.shifts);
  assert.ok(restored.waitColony(24).ok);assert.equal(restored.yard.state.shifts.s6,undefined);
 }
});

test('A shift affects the real day exactly once even after a long trip. The active breaker controls its contribution',()=>{
 const c=fresh(),v=c.cityView();assert.ok(c.workFacility('s0').ok);
 assert.equal(c.cityView().budget.energy,v.budget.energy+12);assert.ok(c.cityView().budget.thermal>0);
 assert.ok(c.yard.breaker('s0').off);assert.equal(c.cityView().yard.services.energy,0);
 assert.equal(c.workFacility('s0').reason,'off');
 assert.equal(c.yard.breaker('s0').off,false);assert.equal(c.cityView().yard.services.energy,12);
 const d=reload(c);assert.equal(d.cityView().budget.energy,v.budget.energy+12);
 d.waitColony(24);assert.equal(d.cityView().budget.energy,v.budget.energy);
 const a=supplied('CB-SPA-05'),b=reload(a);assert.ok(a.workFacility('s6').ok);
 a.advance(4);b.advance(4);assert.equal(a.state.wallet.credits-b.state.wallet.credits,70);
 assert.ok(a.workFacility('s6').ok);assert.ok(a.demolish('s6').ok);
 assert.equal(a.yard.state.shifts.s6,undefined);assert.equal(a.cityView().yard.services.income,0);
});

test('No hidden fee on missing inputs, full stores, damaged facilities, bad lines or locked care',()=>{
 const failures=[
  ['CB-IND-05',s=>{s.city.yard.stock.metal=5;},'stock'],
  ['CB-IND-04',s=>{s.city.yard.stock.metal=58;},'space'],
  ['CB-AGR-01',s=>{s.city.damaged.push('s6');},'damage'],
  ['CB-SUP-08',s=>{s.city.yard.off=['s6'];},'off'],
  ['CB-SCI-02',s=>{s.injured={};},'patient'],
  ['CB-SCI-07',s=>{s.city.yard.helpers=[];},'helper'],
  ['CB-LOG-01',s=>{s.location='OR-11';},'far'],
  ['CB-ADM-01',s=>{s.spent.credits=1700;},'funds'],
  ['CB-SPA-03',s=>{s.spent.req=600;},'req']
 ];
 for(const [id,change,wanted] of failures){
  const s=supplied(id).save();change(s);
  const c=createCareer({},s),before=c.save();
  assert.equal(c.workFacility('s6').reason,wanted,id);assert.deepEqual(c.save(),before,id);
 }
 const c=fresh(),line=c.cityView().yard.lines.find(q=>q.kind==='power'&&q.b==='s1');
 c.yard.turnLine(line.id);assert.equal(c.workFacility(line.b).reason,'power');
 assert.equal(c.workFacility('s_unknown').reason,'missing');
 assert.deepEqual(readYard({shifts:{s2:'CB-ADM-22',s3:'CB-SUP-01',hello:'CB-HAB-01'}}).shifts,{s3:'CB-SUP-01'});
 const legacy=c.save();delete legacy.city.yard.shifts;
 assert.deepEqual(createCareer({},legacy).yard.state.shifts,{});
});

test('688 single-cell room positions on all accessible edges connect to a real workstation. No tunnel through solid outdoor equipment',()=>{
 let joins=0;
 for(const p of cards){
  const g=visit(single(p.id)),nav=g.w.nav;
  const cells=[
   ...Array.from({length:p.cellsW},(_,x)=>[{x,z:-1},{x,z:p.cellsD}]).flat(),
   ...Array.from({length:p.cellsD},(_,z)=>[{x:-1,z},{x:p.cellsW,z}]).flat()
  ];
  for(const r of cells){
   g.c.yard.state.rooms=[{...r,k:'hall'}];g.yard.sync();
   const f=g.yard.facilities.get('s6'),goal=nav.snap(f.station.approach.x,f.station.approach.z);
   assert.equal(f.links.length,p.fpsInterior?1:0);
   assert.equal(g.face(f.station)?.id,'facility:s6',p.id+' '+JSON.stringify(r));
   if(!p.fpsInterior)continue;
   const route=nav.field((r.x+.5)*5,(r.z+.5)*5);
   assert.ok(goal>=0&&route[goal]>=0,p.id+' '+JSON.stringify(r));
   assert.ok(g.yard.plan.walls.some(w=>w.link==='s6'));
   assert.ok(f.ports.every(t=>Math.hypot(f.b.servicePanel.x-t.x,f.b.servicePanel.z-t.z)>1.65));
   joins++;
  }
 }
 assert.equal(joins,688);
});

test('Chamber doors alternate, even with no power. Player walks through both, with a real pump interval',()=>{
 for(const profile of ['CB-SUP-07','CB-DEF-02']){
  const c=single(profile);c.yard.breaker('s6');
  const g=visit(c),post=g.yard.facilities.get('s6');
  assert.equal(post.doors.length,2);
  Object.assign(g.p,{x:post.b.x,z:-2.2});
  const seen=new Set();let pump=false;
  for(let i=0;i<380&&g.p.z<11;i++){
   g.frame({forward:1,yaw:0});
   for(const d of g.site.doors)if(d.open>.5)seen.add(d.z);
   if(profile==='CB-SUP-07')assert.ok(g.site.doors.filter(d=>d.open>.02).length<=1);
   pump||=g.yard.pumping();
  }
  assert.equal(pump,profile==='CB-SUP-07');assert.equal(seen.size,2);
  assert.ok(g.p.z>10.9,'an unpowered door trapped the player');
 }
});

test('The original modular airlock joins the water plant. No use through a closed metal door or a plastered wall',()=>{
 const c=fresh();
 for(const [k,z] of [['lock',-3],['hall',-2],['shop',-1]])assert.ok(c.yard.lay(k,0,z).ok);
 const g=visit(c),f=g.yard.facilities.get('s2');
 assert.equal(f.links.length,1);assert.equal(f.links[0].x,2.5);
 const join=f.links[0];
 for(const line of g.yard.lines){
  assert.ok(Math.abs(line.valve.x-join.x)>join.w/2||Math.abs(line.valve.z-join.z)>join.d/2);
  for(const [x,z,u,v] of line.runs)assert.ok(
   Math.max(x,u)<join.x-join.w/2||Math.min(x,u)>join.x+join.w/2||
   Math.max(z,v)<join.z-join.d/2||Math.min(z,v)>join.z+join.d/2,
   line.id+' should run below a connected threshold');
 }
 Object.assign(g.p,{x:2.5,z:-18});
 for(let j=0;j<320&&g.p.z<1.46;j++)g.frame({forward:1,yaw:0});
 assert.ok(g.p.z>1.3);
 const h=visit(single('CB-HAB-01')),q=h.yard.facilities.get('s6').station;
 assert.equal(h.face(q)?.id,'facility:s6');
 assert.notEqual(h.face(q,q.x+.39,.51)?.id,'facility:s6');
 assert.equal(yardWork(h.c,h.yard,h.hand,h.yard.fixtures.find(v=>v.id==='facility:s6'),h.p).reason,'reach');
});

test('A pallet opens the real doorway. Dropping the last shell from inside is refused and demolition retires the workstation',()=>{
 const s=fresh().save();s.city.settlers=22;
 const c=createCareer({},s),r=c.build('CB-HAB-02','frontier',0,3);assert.ok(r.ok);
 const g=visit(c);
 assert.equal(g.yard.facilities.has(r.id),false);
 assert.equal(c.workFacility(r.id).reason,'building');
 while(c.yard.pallets(r.id)){assert.ok(c.yard.drop(r.id).ok);assert.ok(c.yard.bolt(r.id).ok);}
 g.yard.sync();const f=g.yard.facilities.get(r.id);assert.ok(f);
 assert.ok(g.site.doors.some(d=>d.facility===r.id));assert.equal(g.face(f.station)?.id,'facility:'+r.id);
 Object.assign(g.hand,{tool:'cutter'});Object.assign(g.yard.spot,{cx:0,cz:3});
 assert.equal(yardWork(c,g.yard,g.hand,g.yard.spot,g.p).reason,'within');
 g.p.z=6;assert.ok(yardWork(c,g.yard,g.hand,g.yard.spot,g.p).ok);
 g.yard.sync();assert.equal(g.yard.facilities.has(r.id),false);
 assert.ok(g.site.doors.every(d=>d.facility!==r.id));assert.ok(g.site.boxes.every(b=>b.owner!==r.id));
});

test('All six protected residents reach their posts and the child stays in a safe area, without moving the cast',()=>{
 const c=fresh(),life=c.colonyLife();
 const residents=life.citizens.map((q,i)=>({id:q.id,job:q.role,routine:q.routine,child:q.isChild,x:-16+i*7,z:-9}));
 const g=visit(c,[...residents,{id:'koury',x:3,z:-18}]),seen=new Set();
 const cast=g.w.npcs.at(-1);cast.wait=1e9;
 for(let i=0;i<1600;i++){
  g.frame();
  for(const p of g.w.npcs){
   if(p===cast)continue;
   const {b}=g.yard.facilities.get(p.shift.station);
   const entered=Math.abs(p.x-b.x)<b.w/2-.5&&Math.abs(p.z-b.z)<b.d/2-.5;
   if(p.child)assert.ok(entered&&['habitat','social','science_medical'].includes(b.category));
   if(entered)seen.add(p.id);
  }
 }
 assert.equal(seen.size,6);assert.deepEqual([cast.x,cast.z,cast.shift],[3,-18,undefined]);
});

test('Children assemble in the protected strip during a complete outage and return to housing afterwards',()=>{
 const c=fresh(),g=visit(c,[{id:'resident',job:'child_family',child:true,x:-2,z:5}]);
 const child=g.w.npcs[0];
 assert.ok(child.shift);
 for(const id of ['s3','s4'])c.yard.breaker(id);
 g.yard.sync();g.frame({},130);
 assert.equal(child.shift,undefined);
 assert.ok(Math.hypot(child.x-g.yard.props.board.x,child.z-g.yard.props.board.z)<3);
 c.yard.breaker('s3');g.yard.sync();
 assert.equal(child.shift.station,'s3');
 assert.equal(child.x,child.shift.x);assert.equal(child.z,child.shift.z);
});

test('The same day, seed and supply graph suffer a break until active thermal and telemetry support prevent it',()=>{
 const c=createCareer({name:'Merle',seed:50});c.foundColony();
 const s=c.save();s.city.grid.structures.push(building('CB-ADM-05','s6',1,4));s.city.serial=7;
 const a=createCareer({},s),b=createCareer({},s);
 for(const game of [a,b])assert.ok(game.workFacility('s0').ok);
 assert.ok(a.workFacility('s6').ok);
 assert.equal(a.cityView().yard.services.network,8);
 a.advance(1);b.advance(1);
 assert.deepEqual(b.yard.state.faults,{'water:s2:s3':2});
 assert.deepEqual(a.yard.state.faults,{});
 assert.equal(a.cityView().yard.services.network,0);
});
