import test from 'node:test';import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {placeDevices,GRID_CIRCUITS,FORCE_SECONDS} from '../src/spee/game/devices.mjs';
const own=MISSIONS.filter(m=>!m.archiveIsolated&&!['homage','archive'].includes(m.kind)),wired=own.filter(m=>placeDevices(createMissionSite(m,7),m).some(d=>d.circuit));
const face=(op,d)=>{const p=op.player;p.x=d.x+Math.sin(d.yaw)*1.1;p.z=d.z+Math.cos(d.yaw)*1.1;p.vx=p.vz=0;return {yaw:d.yaw+Math.PI,pitch:0};};
const flip=(op,c)=>{const d=op.devices.find(q=>q.circuit===c),i=face(op,d);op.step(.05,i);face(op,d);op.step(.05,{...i,usePressed:true});op.step(.05,i);return op.drain().filter(e=>e.type==='grid').at(-1);};
const calm=op=>{for(const e of op.enemies)e.hp=0;return op;};
test('V207 the board hangs on a reachable wall, four switches side by side, in built places only',()=>{
 assert.ok(wired.length>=12,String(wired.length));for(const m of wired){assert.ok(!m.zeroG&&!m.underwater);const s=createMissionSite(m,7),l=placeDevices(s,m).filter(d=>d.circuit),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);assert.deepEqual(l.map(d=>d.circuit),[...GRID_CIRCUITS]);for(const d of l)assert.ok(f[n.cell(d.x+Math.sin(d.yaw)*1.2,d.z+Math.cos(d.yaw)*1.2)]>=0,m.id);}
});
test('V207 current for two: a third switch refuses until one is cut, and the state is kept',()=>{
 const m=wired[0],op=calm(createFieldOperation({mission:m,seed:7}));assert.deepEqual(op.grid.circuits,{lights:true,cameras:false,door_locks:false,air_purification:false});assert.ok(flip(op,'cameras').ok);assert.equal(flip(op,'door_locks').ok,false);
 const cut=flip(op,'lights');assert.ok(cut.ok&&!cut.on);assert.equal(op.site.dark,true);assert.ok(flip(op,'door_locks').ok);
 const again=createFieldOperation({mission:m,seed:7,resume:JSON.parse(JSON.stringify(op.checkpoint()))});assert.deepEqual(again.grid.circuits,op.grid.circuits);assert.equal(again.site.dark,true);
});
test('V207 camera power stays separate from motion returns; locks hold a door for a while',()=>{
 const m=wired.find(q=>Object.keys(q.threat??{}).length)??wired[0],op=createFieldOperation({mission:m,seed:7}),e=op.enemies.find(q=>!q.hidden);assert.ok(e);for(const q of op.enemies)if(q!==e)q.hp=0;
 const d0=op.devices.find(q=>q.circuit==='cameras');face(op,d0);Object.assign(e,{moving:1,surrendered:true,spot:999,x:op.player.x+3,z:op.player.z});op.step(.05,{});assert.deepEqual(op.tracker(),[]);flip(op,'cameras');assert.equal(op.grid.circuits.cameras,true);assert.deepEqual(op.tracker(60),[]);
 flip(op,'cameras');flip(op,'door_locks');assert.ok(op.grid.circuits.door_locks);e.surrendered=false;
 for(const q of op.mates)q.down=true;const far=op.site.doors.filter(q=>q.mode!=='crank').sort((a,b)=>Math.hypot(b.x-op.player.x,b.z-op.player.z)-Math.hypot(a.x-op.player.x,a.z-op.player.z))[0];far.open=0;far.held=0;far.jacked=false;
 let opened=0;for(let t=0;t<FORCE_SECONDS+1.5;t+=.05){e.awake=true;e.x=far.x+(far.axis==='x'?.9:0);e.z=far.z+(far.axis==='x'?0:.9);op.step(.05,{});if(far.open>0&&!opened)opened=t;}assert.ok(opened>=FORCE_SECONDS-.2&&opened<FORCE_SECONDS+1,String(opened));
});
