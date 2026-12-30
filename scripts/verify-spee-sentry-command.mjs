import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {createFieldOperation,SENTRY_HANDLING} from '../src/spee/game/field-sim.mjs';

const mission={...TRAINING[0],threat:{},weapons:undefined,objectives:[{id:'qa_hold',stage:'qa_hold',type:'hold',seconds:99,enemy:'warrior',wave:0}]};
// Declared simulation fixture: flat training floor, real deployment/input/checkpoints, no hostile actors.
function fixture(resume=null,selected=mission){
 const arsenal=createUscmArsenalLoadout().checkpoint();arsenal.reserve.m56_smartgun=500;
 const op=createFieldOperation({mission:selected,seed:7,turret:true,perks:{turrets:1},arsenal,resume});
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.indoor=false;op.site.ground=()=>0;op.nav.open.fill(1);
 op.site.points[0]={x:20,z:20};op.site.exit={x:-30,z:-30};for(const e of op.enemies)e.hp=0;
 op.site.sentryConsole={id:'qa-console',x:0,y:1,z:-8,yaw:0,colliderId:'qa-console:body'};
 op.site.boxes.push({id:'qa-console:body',min:[-.4,0,-8.3],max:[.4,1.7,-7.8]});
 Object.assign(op.player,{x:0,y:0,z:-6,yaw:Math.PI,pitch:Math.atan2(-.5,2)});op.drain();return op;
}
function deployPair(op){
 for(const x of [0,8]){Object.assign(op.player,{x,y:0,z:0,yaw:0,pitch:0});op.step(.01,{turret:true});}
 assert.equal(op.turrets.length,2);Object.assign(op.player,{x:0,y:0,z:-6,yaw:Math.PI,pitch:Math.atan2(-.5,2)});op.drain();return op.turrets;
}
function json(op){return JSON.parse(JSON.stringify(op.checkpoint()));}

test('the physical command station exposes detached multi-unit telemetry without enemy information',()=>{
 const op=fixture(),units=deployPair(op),before=json(op),q=op.sentryCommandContext();
 assert.equal(op.sentryNear,null);assert.equal(q.readable,true);assert.equal(q.available,true);assert.deepEqual(q.point,{x:0,y:1,z:-8});
 assert.deepEqual(q.units.map(t=>t.id),units.map(t=>t.id));assert.ok(q.units.every(t=>t.capacity===500&&t.halfArc===SENTRY_HANDLING.halfArc));
 assert.deepEqual(Object.keys(q.units[0]).sort(),['capacity','enabled','halfArc','id','rounds','state','yaw']);
 q.units[0].rounds=0;q.units[0].enabled=false;q.point.x=100;
 assert.equal(op.turrets[0].rounds,500);assert.equal(op.turrets[0].enabled,true);assert.equal(op.sentryCommandContext().point.x,0);assert.deepEqual(json(op),before);
});

test('explicit remote commands affect exactly one ID, preserve rounds and are idempotent',()=>{
 const op=fixture(),[a,b]=deployPair(op),ammo=op.arsenal.checkpoint();
 assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:true,changed:true});assert.equal(a.enabled,false);assert.equal(b.enabled,true);assert.equal(a.firing,0);
 let events=op.drain();assert.equal(events.filter(e=>e.type==='sentryControl').length,1);assert.equal(events.filter(e=>e.type==='checkpoint').length,1);
 assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:true,changed:false});assert.deepEqual(op.drain(),[]);
 assert.deepEqual(op.commandSentry(a.id,'enable'),{ok:true,changed:true});assert.equal(a.enabled,true);assert.equal(a.state,'searching');assert.equal(a.firing,0);
 assert.deepEqual(op.turrets.map(t=>t.rounds),[500,500]);assert.deepEqual(op.arsenal.checkpoint(),ammo);assert.equal(op.player.turrets,0);
});

test('unknown IDs and local-only manipulation commands cannot mutate or transfer resources remotely',()=>{
 const op=fixture(),[a]=deployPair(op),before=json(op);
 for(const command of ['reload','recover','orient','toggle',null,{},''])assert.deepEqual(op.commandSentry(a.id,command),{ok:false,reason:'command'});
 for(const id of ['missing','__proto__','constructor','',42,null,{},'x'.repeat(65)])assert.deepEqual(op.commandSentry(id,'standby'),{ok:false,reason:'unit'});
 assert.deepEqual(json(op),before);assert.deepEqual(op.drain(),[]);
});

test('front face, real gaze, 3D reach and fresh context are authoritative at command time',()=>{
 const op=fixture(),[a]=deployPair(op),before=json(op);assert.equal(op.sentryCommandContext().available,true);
 for(const [pose,reason] of [
  [{z:-10,yaw:0},'facing'],[{z:-6,yaw:0},'facing'],[{z:-4,yaw:Math.PI},'range'],[{z:-6,y:4,yaw:Math.PI},'range']
 ]){
  Object.assign(op.player,{x:0,y:0,z:-6,yaw:Math.PI,pitch:Math.atan2(-.5,2)},pose);
  assert.equal(op.sentryCommandContext().reason,reason);assert.equal(op.sentryCommandContext().readable,false);assert.deepEqual(op.sentryCommandContext().units,[]);assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason});
 }
 Object.assign(op.player,{x:0,y:0,z:-4,yaw:Math.PI});op.site.sentryConsole.range=1000;assert.equal(op.sentryCommandContext().reason,'range');assert.deepEqual(json(op),before);
 // Rotating the screen rotates the admissible face; the point and solid remain the same.
 Object.assign(op.site.sentryConsole,{yaw:Math.PI/2});Object.assign(op.player,{x:2,y:0,z:-8,yaw:-Math.PI/2,pitch:Math.atan2(-.5,2)});
 assert.equal(op.sentryCommandContext().available,true);
});

test('LOS ignores only the console own collider and still respects other solids and closed doors',()=>{
 const op=fixture(),[a]=deployPair(op);assert.equal(op.sentryCommandContext().available,true);
 delete op.site.sentryConsole.colliderId;assert.equal(op.sentryCommandContext().reason,'blocked');op.site.sentryConsole.colliderId='qa-console:body';
 op.site.boxes.push({id:'qa-wall',min:[-2,0,-7.3],max:[2,3,-7.1]});assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason:'blocked'});assert.equal(a.enabled,true);op.site.boxes.pop();
 const door={id:'qa-door',x:0,z:-7,axis:'z',width:3,open:0};op.site.doors.push(door);assert.equal(op.sentryCommandContext().reason,'blocked');door.open=1;
 assert.equal(op.sentryCommandContext().available,true);assert.equal(op.commandSentry(a.id,'standby').ok,true);
});

test('hands, unavailable actors and absent stations never authorize remote changes',()=>{
 const op=fixture(),[a]=deployPair(op);
 for(const [key,value] of Object.entries({vehicle:true,loader:true,carry:'crate',climb:{},latched:{},down:1,health:0,reloading:.1,cooldown:.1,firing:true,choosing:true,tracker:true,welding:{}})){
  const before=op.player[key];op.player[key]=value;assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason:'hands'},key);assert.equal(op.sentryCommandContext().readable,true,key);assert.equal(op.sentryCommandContext().units.length,2,key);op.player[key]=before;
 }
 for(const key of ['care','drag']){const before=op.body.s[key];op.body.s[key]='busy';assert.equal(op.sentryCommandContext().reason,'hands');op.body.s[key]=before;}
 assert.equal(a.enabled,true);delete op.site.sentryConsole;assert.equal(op.sentryCommandContext(),null);assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason:'inactive'});
 const unarmed=createFieldOperation({mission:{...mission,unarmed:true}});unarmed.site.sentryConsole={id:'q',x:0,y:1,z:0,yaw:0};assert.equal(unarmed.sentryCommandContext().reason,'inactive');
});

test('physical counters stay live through a real reload while command authority remains locked',()=>{
 const op=fixture(null,{...mission,threat:{merc:1}}),[a]=deployPair(op),e=op.enemies[0];
 // Passive hostile on the actual sentry bore; no replacement fire or ammunition callback.
 Object.assign(e,{x:0,y:0,z:12,mid:.99,hp:10000,max:10000,hidden:false,surrendered:false,think:999,cool:999,visible:false,awake:false,goal:{x:0,z:12},goalAt:999,climb:0});
 op.arsenal.fireActiveWeapon(1);op.step(.01,{reload:true});assert.ok(op.player.reloading>0);
 const before=op.sentryCommandContext();assert.equal(before.readable,true);assert.equal(before.available,false);assert.equal(before.reason,'hands');
 for(let n=0;n<10;n++)op.step(.05,{});
 const after=op.sentryCommandContext();assert.equal(after.readable,true);assert.equal(after.available,false);assert.ok(after.units[0].rounds<before.units[0].rounds);
 const cp=op.checkpoint();assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason:'hands'});assert.deepEqual(op.checkpoint(),cp);
 for(const kind of ['care','tracker']){
  const other=fixture();deployPair(other);if(kind==='care')other.body.s.care='fixture';else other.player.tracker=true;
  assert.equal(other.sentryCommandContext().readable,true);assert.equal(other.sentryCommandContext().available,false);assert.equal(other.sentryCommandContext().units.length,2);
 }
});

test('occupied hands never expose telemetry through range, face or LOS failures',()=>{
 const op=fixture(),[a]=deployPair(op);op.player.tracker=true;
 for(const [pose,reason] of [[{z:-3},'range'],[{z:-6,yaw:0},'facing']]){
  Object.assign(op.player,pose);const q=op.sentryCommandContext();assert.equal(q.readable,false);assert.equal(q.reason,reason);assert.deepEqual(q.units,[]);assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason});
 }
 Object.assign(op.player,{z:-6,yaw:Math.PI});op.site.boxes.push({id:'opaque',min:[-2,0,-7.3],max:[2,3,-7.1]});
 const q=op.sentryCommandContext();assert.equal(q.reason,'blocked');assert.equal(q.readable,false);assert.deepEqual(q.units,[]);
});

test('remote command states, IDs, empty bands and headings survive JSON without duplicating kits',()=>{
 const op=fixture(),[a,b]=deployPair(op);a.rounds=0;b.rounds=173;b.yaw=.6;b.aimYaw=.6;
 assert.equal(op.commandSentry(a.id,'standby').ok,true);const cp=json(op),again=fixture(cp),q=again.sentryCommandContext();
 assert.equal(q.available,true);assert.deepEqual(q.units.map(t=>[t.id,t.rounds,t.enabled,t.yaw]),[[a.id,0,false,0],[b.id,173,true,.6]]);
 assert.equal(again.player.turrets,0);assert.deepEqual(again.checkpoint().sentryInventory,[]);assert.deepEqual(again.commandSentry(a.id,'standby'),{ok:true,changed:false});
 assert.deepEqual(again.commandSentry(a.id,'enable'),{ok:true,changed:true});assert.equal(again.sentryCommandContext().units[0].state,'empty');assert.equal(again.turrets[0].rounds,0);
});

test('local sentry work locks the station command without spending its pending reload',()=>{
 const op=fixture(),[a]=deployPair(op);a.rounds=200;
 Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});op.step(.01,{sentryAction:'reload'});assert.equal(op.sentryWork.kind,'reload');
 Object.assign(op.player,{x:0,y:0,z:-6,yaw:Math.PI,pitch:Math.atan2(-.5,2)});const ammo=op.arsenal.checkpoint();
 assert.deepEqual(op.commandSentry(a.id,'standby'),{ok:false,reason:'hands'});assert.equal(a.rounds,200);assert.deepEqual(op.arsenal.checkpoint(),ammo);
});

test('a consumed field crate stays empty after JSON and emits its resource checkpoint once',()=>{
 const op=fixture();op.site.exit={x:0,z:0};Object.assign(op.player,{x:0,y:0,z:0,health:80});
 assert.equal(op.checkpoint().supply,1);op.step(.01,{usePressed:true});let events=op.drain();assert.equal(events.filter(e=>e.type==='supply').length,1);assert.equal(events.filter(e=>e.type==='checkpoint'&&e.reason==='supply').length,1);
 assert.equal(op.checkpoint().supply,0);const cp=json(op),again=fixture(cp);again.site.exit={x:0,z:0};Object.assign(again.player,{x:0,y:0,z:0,health:80});
 again.arsenal.takeReserve('m41a_pulse_rifle',285);const before=again.arsenal.checkpoint();again.step(.01,{usePressed:true});
 assert.equal(again.checkpoint().supply,0);assert.deepEqual(again.arsenal.checkpoint(),before);assert.equal(again.drain().some(e=>e.type==='supply'),false);
});

test('field supply accepts only 0 or 1 and legacy omission does not refill an existing arsenal',()=>{
 const cp=json(fixture());for(const supply of [null,false,true,-1,2,.5,'0',{},[],NaN,Infinity])assert.throws(()=>createFieldOperation({mission,resume:{...cp,supply}}),/Invalid field supply/);
 delete cp.supply;const old=fixture(cp);assert.equal(old.checkpoint().supply,1);assert.deepEqual(old.arsenal.checkpoint(),cp.arsenal);
 const empty=fixture({...cp,supply:0});assert.equal(empty.checkpoint().supply,0);assert.deepEqual(empty.arsenal.checkpoint(),cp.arsenal);
});
