// V221 — Wrecks with several decks, joined by wells everybody uses.
import test from 'node:test';import assert from 'node:assert/strict';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';import {createFieldOperation} from '../src/spee/game/field-sim.mjs';import {createAutopilot} from '../src/spee/game/autopilot.mjs';import {encounterMission} from '../src/spee/game/service.mjs';import {MISSIONS} from '../src/spee/game/catalog.mjs';import {wreckPlan,wellToward,climbStep,CLIMB_SECONDS,twinOf,physicalPoint} from '../src/spee/game/wells.mjs';
const LIST=[...['OR-11','OR-14','OR-31'].map((w,i)=>encounterMission('derelict',w,7+i*13)),...MISSIONS.filter(m=>m.decks)];
test('every deck of every wreck can be reached, and only through a well',()=>{assert.ok(LIST.length>4);for(const m of LIST)for(let seed=1;seed<9;seed++){const s=createMissionSite(m,seed),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);assert.equal(new Set(s.rooms.map(r=>r.deck)).size,3);assert.equal(s.wells.length,4);
 for(const p of [...s.points,...s.spots,...s.wells.map(w=>w.foot)])assert.ok(f[n.snap(p.x,p.z)]>=0,m.id+seed);
 const shut=createNav({...s,wells:[]}),g=shut.field(s.spawn.x,s.spawn.z);for(const p of s.points)assert.equal(g[shut.snap(p.x,p.z)]>=0,s.deckAt(p.x)==='mid');
 for(const w of s.wells){const t=twinOf(s,w);assert.equal(t.dir,-w.dir);assert.equal(t.z,w.z);assert.equal(s.deckAt(w.x),w.deck);}
 if(s.points.length>2)assert.equal(new Set(s.points.map(p=>s.deckAt(p.x))).size,3);}
});
test('a wreck keeps its plan; another seed is another ship',()=>{assert.deepEqual(wreckPlan('x',4),wreckPlan('x',4));assert.ok(new Set(Array.from({length:12},(_,i)=>JSON.stringify(wreckPlan('x',i)))).size>4);});
test('the mark leads to the right hatch, never across the void',()=>{const s=createMissionSite(LIST[0],3);assert.equal(wellToward(s,'mid','mid'),null);assert.equal(wellToward(s,'mid','up').dir,1);assert.equal(wellToward(s,'low','up').to,'mid');assert.equal(wellToward({},'a','b'),null);});
test('the climb never jumps except from one shaft into the other',()=>{for(const dir of [1,-1]){const c={t:0,dir};let y=0,swaps=0,was=true;while(true){const r=climbStep(c,.02,3.4);if(r.half!==was){swaps++;was=r.half;assert.ok(Math.abs(Math.abs(r.y)-3.4)<.4&&Math.abs(Math.abs(y)-3.4)<.4&&r.y*y<0);}else assert.ok(Math.abs(r.y-y)<.3);y=r.y;if(r.done)break;}assert.equal(swaps,1);assert.ok(Math.abs(y)<1e-9);assert.equal(c.t,CLIMB_SECONDS);}});
test('a squad works a whole wreck and comes back together',()=>{for(const mission of [LIST[0],LIST.find(m=>m.zeroG)]){const op=createFieldOperation({mission,seed:11,squad:['lindholm','marceau']}),fly=createAutopilot(op,{immortal:true}),raw=op.drain,decks=new Set();let hatches=0;op.drain=()=>{const l=raw.call(op);hatches+=l.filter(e=>e.type==='hatch').length;return l;};for(let t=0;t<300&&op.status==='active';t+=.05){fly(.05);decks.add(op.site.deckAt(op.player.x));assert.ok(op.player.y>=-3.5&&op.player.y<=3.5);}assert.equal(op.status,'complete');assert.equal(decks.size,3);assert.ok(hatches>=8);for(const m of op.mates)if(!m.down)assert.equal(op.site.deckAt(m.x),'mid');}});
test('creatures come through the hatches after their prey',()=>{let n=0;for(let seed=1;seed<7&&!n;seed++){const op=createFieldOperation({mission:LIST[0],seed,squad:[]}),up=op.site.rooms.find(r=>r.id==='up_hall');for(const e of op.enemies){e.awake=true;e.known=true;}const deck=new Map(op.enemies.map(e=>[e.id,op.site.deckAt(e.x)]));op.player.x=up.x;op.player.z=up.z;for(let t=0;t<60;t+=.05){op.player.health=100;op.player.latched=null;op.step(.05,{yaw:0,pitch:0,fire:t<4});for(const e of op.enemies)if(!e.hidden&&deck.has(e.id)&&op.site.deckAt(e.x)!==deck.get(e.id))n++;}}assert.ok(n>0);});

test('M314 sensor frames align shared shafts and preserve local distances without changing the simulation plans',()=>{
 for(const mission of LIST)for(const seed of [1,3,7]){const site=createMissionSite(mission,seed),W=deck=>site.rooms.find(q=>q.id===deck+'_well');
  for(const w of site.wells){const a=physicalPoint(site,w),b=physicalPoint(site,twinOf(site,w));assert.ok(Math.abs(a.x-b.x)<1e-10);assert.ok(Math.abs(a.z-b.z)<1e-10);assert.equal(b.y-a.y,w.dir*site.height*2);}
  for(const deck of ['mid','up','low']){const a={x:W(deck).x+2,y:.6,z:W(deck).z+3},b={x:a.x-4,y:1.2,z:a.z+5},p=physicalPoint(site,a),q=physicalPoint(site,b);
   assert.ok(Math.abs((p.x-q.x)-(a.x-b.x))<1e-10);assert.ok(Math.abs((p.y-q.y)-(a.y-b.y))<1e-10);assert.equal(p.z-q.z,a.z-b.z);}
  assert.ok(Math.abs(W('up').x-W('mid').x)>90);assert.equal(site.deckFrames.up.y,site.height*2);
 }
 assert.deepEqual(physicalPoint({}, {x:2,z:5}),{x:2,y:0,z:5});
});
test('M314 physical frame remains continuous through both halves of every ladder climb',()=>{
 const site=createMissionSite(LIST[0],3);
 for(const w of site.wells){const twin=twinOf(site,w),c={t:0,dir:w.dir},start=physicalPoint(site,w),end=physicalPoint(site,twin);let previous=start;
  while(c.t<CLIMB_SECONDS){const k=climbStep(c,.02,site.height),at=k.half?w:twin,p=physicalPoint(site,{x:at.x,y:k.y,z:at.z});
   assert.ok(Math.abs(p.x-start.x)<1e-10);assert.ok(Math.abs(p.z-start.z)<1e-10);assert.ok((p.y-previous.y)*w.dir>=-1e-9);assert.ok(Math.abs(p.y-previous.y)<.3);previous=p;}
  assert.ok(Math.abs(previous.y-end.y)<1e-9);
 }
});
// Actual squad movement supplies the tracker samples; actor positions are explicit test fixtures on the existing decks.
const trackedMate=(from,to)=>{
 const op=createFieldOperation({mission:LIST[0],seed:11,squad:['lindholm']});for(const e of op.enemies)e.hp=0;
 const W=deck=>op.site.rooms.find(q=>q.id===deck+'_well'),m=op.mates[0];Object.assign(op.player,{x:W(from).x+1,z:W(from).z+2});Object.assign(m,{x:W(to).x+3,z:W(to).z+2});
 op.command('regroup');op.step(.05,{});return {op,m};
};
test('M314 measures same-deck and interdeck motion at physical range and bearing, retaining anonymous returns',()=>{
 for(const [from,to] of [['mid','mid'],['mid','up'],['mid','low'],['low','up']]){const {op,m}=trackedMate(from,to),p=physicalPoint(op.site,op.player),q=physicalPoint(op.site,m),x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,q.y-p.y,z);
  assert.ok(m.trackerSpeed>.15);const contacts=op.tracker(30);assert.equal(contacts.length,1);assert.deepEqual(contacts,[{x,z,d}]);assert.deepEqual(Object.keys(contacts[0]).sort(),['d','x','z']);
  assert.equal(op.tracker(d-.001).length,0);assert.equal(op.tracker(d+.001).length,1);assert.ok(d<15);
  if(from!==to)assert.ok(Math.hypot(m.x-op.player.x,m.z-op.player.z)>90);
  m.down=1;op.step(.05,{});assert.deepEqual(op.tracker(),[]);
 }
});
test('M314 does not turn a completed interdeck transfer into measured motion',()=>{
 const op=createFieldOperation({mission:LIST[0],seed:11,squad:['lindholm']});for(const e of op.enemies)e.hp=0;
 const w=op.site.wells.find(w=>w.deck==='mid'&&w.to==='up'),t=twinOf(op.site,w),m=op.mates[0];Object.assign(op.player,{x:t.x+1,z:t.z+3});Object.assign(m,w.foot);
 let transferred=false;for(let i=0;i<100;i++){op.step(.05,{});if(op.site.deckAt(m.x)==='up'){transferred=true;assert.equal(m.trackerSpeed,0);assert.deepEqual(op.tracker(),[]);break;}}
 assert.equal(transferred,true);op.command('regroup');op.step(.05,{});assert.ok(m.trackerSpeed>.15);assert.equal(op.tracker().length,1);
 const resumed=createFieldOperation({mission:LIST[0],resume:JSON.parse(JSON.stringify(op.checkpoint())),squad:['lindholm']});assert.deepEqual(resumed.tracker(),[]);
});
