import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {rangeOptions,loanGun} from '../src/spee/game/firing-range.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createInstruments} from '../src/spee/game/instruments.mjs';

const roundtrip=s=>JSON.parse(JSON.stringify(s));
const run=(o,t,i={})=>{for(;t>1e-8;t-=.04)o.step(Math.min(t,.04),i);};
const item=(op,id)=>op.instruments.items.find(t=>t.id===id);
const place=(op,instrument)=>op.step(.02,{instrument});
const bay=resume=>createFieldOperation({...rangeOptions(loanGun('m41a_pulse_rifle'),createCareer({}).wardrobe),resume});
function bench(){
 const mission={...TRAINING[0],threat:{joe:3},objectives:[{id:'aim',type:'use',stage:'aim',fr:'Essai',en:'Trial'}]};
 const op=createFieldOperation({mission,seed:4});
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.ground=()=>0;op.nav.open.fill(1);
 op.site.points[0]={x:-22,z:20};op.site.exit={x:-19,z:-11};
 Object.assign(op.player,{x:0,y:0,z:0,pitch:0,yaw:0});
 for(const [i,e] of op.enemies.entries())Object.assign(e,{x:i*3,y:0,z:5+i,mid:.92,surrendered:true});
 op.drain();return op;
}

test('Issued equipment deploys in lane C-02, reaches a live state, returns, retains its battery and saves once',()=>{
 for(const id of ['detector','tecker','pups','jammer']){
  const op=bay();
  assert.equal(op.checkpoint().instruments,undefined);
  place(op,id);run(op,4);
  const a=item(op,id);
  assert.equal(a.state,'active',id);assert.equal(a.uses,1);assert.ok(a.charge<100);
  if(id==='pups')assert.equal(a.hits,36);
  if(id==='tecker')assert.ok(a.hits>0);
  assert.equal(op.instruments.signal,id!=='jammer');
  const save=roundtrip(op.checkpoint()),before=structuredClone(save);
  const resume=bay(save);assert.deepEqual(resume.checkpoint().instruments,before.instruments);
  save.instruments[0].point.x=432;assert.ok(item(resume,id).distance<17);
  place(resume,id);run(resume,5);
  const b=item(resume,id);assert.equal(b.state,'ready');assert.ok(b.charge<=a.charge);assert.equal(b.distance,null);
  place(resume,id);const c=item(resume,id);assert.equal(c.uses,2);assert.ok(c.charge<b.charge);
 }
});

test('V161 detector sees only motion, Tecker requires line of sight, jammer suppresses local units and sensors',()=>{
 const op=bench(),[e,a,b]=op.enemies;
 const sensor=op.instrumentRig.items[0];e.surrendered=false;e.stun=2.2;
 place(op,'detector');assert.equal(item(op,'detector').hits,0);
 const wall={min:[-10,0,2.2],max:[10,5,2.4]};op.site.boxes.push(wall);
 e.trackerSpeed=.6;a.trackerSpeed=.14;b.trackerSpeed=1;b.hidden=true;
 sensor.timer=0;op.instrumentRig.step(.02);
 assert.deepEqual(op.instruments.contacts,[{x:0,y:0,z:5,kind:'motion',device:'detector',d:5}]);
 place(op,'tecker');run(op,1.7);
 assert.equal(item(op,'tecker').hits,0);assert.ok(item(op,'tecker').location.z<2.2);
 op.site.boxes.length=0;run(op,.38);
 assert.ok(item(op,'tecker').hits>0);
 assert.ok(op.instrumentRig.marked(e));
 op.player.yaw=Math.PI/2;place(op,'jammer');run(op,.1);
 assert.ok(e.stun>0);assert.equal(item(op,'tecker').state,'offline');assert.equal(op.instruments.signal,false);
 assert.equal(op.instruments.contacts.length,0);assert.equal(op.tracker().length,0);
 place(op,'jammer');run(op,.5);
 assert.equal(op.instruments.signal,true);assert.ok(e.stun<=0);
});
test('Depleted sensors can be collected once, equipment cannot be sent through solids or into locked archives',()=>{
 const op=bench();const wall={min:[-8,0,.25],max:[8,2,.53]};op.site.boxes.push(wall);
 for(const id of ['tecker','jammer','detector','pups']){place(op,id);assert.equal(item(op,id).uses,0);}
 op.site.boxes.length=0;place(op,'detector');
 op.instrumentRig.items[0].charge=.001;run(op,.05);
 assert.equal(item(op,'detector').state,'lost');
 op.player.x=10;place(op,'detector');assert.equal(item(op,'detector').state,'lost');
 op.player.x=0;place(op,'detector');place(op,'detector');
 assert.equal(item(op,'detector').state,'empty');assert.equal(item(op,'detector').uses,1);
 for(const m of [{unarmed:true},{homageSite:'lv426'},{archiveIsolated:true,year:2122}]){
  const rig=createInstruments({mission:m,site:op.site,player:op.player,emit(){}});
  for(const q of rig.items){rig.command(q.id,false);assert.equal(q.uses,0);}
 }
 const otago=createInstruments({mission:{archiveIsolated:true,id:'archive-otago'}});
 assert.deepEqual(otago.items.filter(o=>o.allowed).map(o=>o.id),['detector','tecker']);
});
test('A recall does not cross a shut door. A silica squall breaks the PUPS link',()=>{
 const op=bay();place(op,'pups');run(op,2.3);
 const probe=op.instrumentRig.items[2];
 op.site.boxes.push({min:[-32,0,2.6],max:[32,5,2.8]});
 place(op,'pups');run(op,4);
 assert.ok(probe.point.z>2.8);assert.notEqual(probe.phase,'ready');
 const rig=createInstruments({mission:{hazard:'silica_squall'},site:{...op.site,indoor:false},nav:op.nav,player:op.player,
  enemies:[],mates:[],civilians:[],emit(){},makeNoise(){}});
 rig.command('pups',false);rig.step(.04);
 assert.equal(rig.read().items[2].state,'offline');assert.equal(rig.read().items[2].hits,0);
});
test('M314 returns sound at the source, drains only after raising and never emits a stationary return',()=>{
 const op=bench(),[e]=op.enemies;
 const ping=[];
 const rig=createInstruments({mission:op.mission,site:op.site,player:op.player,enemies:op.enemies,mates:[],civilians:[],gun:op.arsenal,
  emit(){},makeNoise(...a){ping.push(a);}});
 op.player.tracker=true;const original=op.arsenal.checkpoint();
 rig.step(.02);assert.deepEqual(op.arsenal.checkpoint(),original);
 run(rig,.5);assert.equal(ping.length,0);
 e.trackerSpeed=2;run(rig,.6);
 assert.ok(ping.length>0);assert.deepEqual(ping[0],[0,0,5.75]);
 assert.ok(op.arsenal.state.m314BatteryPct<100);assert.equal(op.arsenal.state.loaded.m41a_pulse_rifle,95);
});
test('Malformed instrument saves and forged probes are rejected',()=>{
 const op=bay();place(op,'pups');run(op,.5);const saved=roundtrip(op.checkpoint());
 for(const mutate of [s=>s.push(s[0]),s=>s[0].phase='gone',s=>s[0].point.y=Infinity,s=>s[0].charge=-1,
  s=>s[0].goal=null,s=>s[0].uses=0,s=>s[0].survey=null,s=>s[0].survey[0].z=NaN,s=>s[0].sector=-1,s=>s[0].id='__proto__']){
  const cp=structuredClone(saved);mutate(cp.instruments);assert.throws(()=>bay(cp),/instrument/i);
 }
});

test('EQ71-09 handheld probes measure only reachable surfaces and spend the indicated tactical cells',()=>{
 const op=bench();
 assert.deepEqual(op.instruments.probes.map(q=>q.id),['xray','omni']);
 op.cocoons.push({id:'c',x:0,y:0,z:3,state:'held',left:90,infected:true});
 place(op,'xray');assert.equal(op.instruments.note.why,'analysis');assert.match(op.instruments.note.en,/Parasite detected/);
 assert.equal(op.arsenal.state.torchBatteryPct,97);assert.equal(op.arsenal.state.m314BatteryPct,100);
 assert.ok(op.instrumentRig.scan);run(op,1.5);assert.equal(op.instrumentRig.scan,null);
 op.site.boxes.push({min:[-3,0,1.95],max:[3,3,2.1]});
 place(op,'xray');assert.match(op.instruments.note.en,/No biological signal/);
 place(op,'omni');assert.match(op.instruments.note.en,/Obstacle/);assert.equal(op.arsenal.state.m314BatteryPct,98);
 op.site.boxes.length=0;op.site.doors.push({id:'gate',x:0,z:2,width:2.4,axis:'z',open:0,welded:true,mode:'auto'});
 place(op,'omni');assert.match(op.instruments.note.en,/Cut weld/);
 op.site.doors[0].interlocked=true;place(op,'omni');assert.match(op.instruments.note.en,/Sealed airlock/);
 op.site.doors.length=0;place(op,'jammer');const stock=op.arsenal.state.torchBatteryPct;place(op,'xray');
 assert.equal(op.instruments.note.why,'link');assert.equal(op.arsenal.state.torchBatteryPct,stock);
});
