import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createHubSite,createNav} from '../src/spee/game/site.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {DOOR_MODES,DEVICE_KINDS,panelsOf,placeDevices,deviceKind,aimedDeck,LIFT_DECKS,LIFT_TOP,LIFT_STEP,CRANK_SECONDS} from '../src/spee/game/devices.mjs';
import {t} from '../src/spee/game/text.mjs';
const WORKED=['use','take','scan','weld','choice'],own=MISSIONS.filter(m=>!m.archiveIsolated&&!['homage','archive'].includes(m.kind));
const calm=op=>{for(const e of op.enemies)e.hp=0;return op;};
test('V202 every worked objective has its device, reachable and clear of the furniture',()=>{
 const seen=new Set();for(const m of own){const s=createMissionSite(m,2179),list=placeDevices(s,m),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);
  m.objectives.forEach((o,i)=>{const mine=list.filter(q=>q.index===i);if(!WORKED.includes(o.type))return assert.equal(mine.length,0);assert.equal(mine.length,o.type==='choice'?o.options.length:1,m.id+' '+o.stage);
   for(const d of mine){seen.add(d.kind);assert.ok(DEVICE_KINDS.includes(d.kind));assert.ok(f[n.snap(d.x,d.z)]>=0,m.id+' '+o.stage);assert.ok(!s.boxes.some(b=>b.min[1]<1.2&&b.max[1]>.3&&d.x>b.min[0]&&d.x<b.max[0]&&d.z>b.min[2]&&d.z<b.max[2]),m.id+' '+o.stage+' in a wall');}});}
 assert.deepEqual([...seen].sort(),[...DEVICE_KINDS].sort());
});
test('V202 switches stand clear on both faces, and every kind of door exists',()=>{
 const modes=new Set();for(const m of own){const s=createMissionSite(m,2179);for(const d of s.doors){modes.add(d.mode);if(d.mode==='auto')continue;for(const p of panelsOf(d))assert.ok(!s.boxes.some(b=>b.mat==='prop'&&p.x>b.min[0]&&p.x<b.max[0]&&p.z>b.min[2]&&p.z<b.max[2]),m.id+' '+d.id);}}
 assert.deepEqual([...modes].sort(),[...DOOR_MODES].sort());
});
const atDoor=mode=>{for(const m of own){const op=calm(createFieldOperation({mission:m,squad:[],seed:3})),d=op.site.doors.find(q=>q.mode===mode);if(d&&!op.site.zeroG&&!op.site.underwater){const p=op.player,s=d.axis==='x'?{x:d.x-1.3,z:d.z}:{x:d.x,z:d.z-1.3};p.x=s.x;p.z=s.z;return {op,p,d,ahead:d.axis==='x'?Math.PI/2:0,panel:panelsOf(d)[0]};}}};
test('V202 a door with a switch is solid until it is pressed, lets through, and shuts again',()=>{
 const {op,p,d,ahead,panel}=atDoor('panel'),go=(n,i)=>{for(let k=0;k<n;k++){calm(op);op.step(1/30,i);}},along=()=>d.axis==='x'?p.x-d.x:p.z-d.z;
 go(60,{yaw:ahead,forward:1});assert.ok(along()<-.3);assert.equal(d.open,0);go(8,{yaw:ahead,forward:-1});
 const yaw=Math.atan2(panel.x-p.x,panel.z-p.z);op.step(1/30,{yaw});assert.equal(p.prompt,'openDoor');op.step(1/30,{yaw,use:true,usePressed:true});go(20,{yaw:ahead});assert.ok(d.open>.9);
 go(60,{yaw:ahead,forward:1});assert.ok(along()>.6);go(240,{yaw:ahead});assert.equal(d.open,0);
});
test('V202 a dead door is cranked by hand and stays open',()=>{
 const {op,p,d,ahead,panel}=atDoor('crank'),yaw=Math.atan2(panel.x-p.x,panel.z-p.z);for(let k=0;k<20;k++){calm(op);op.step(1/30,{yaw,use:true,usePressed:!k});}assert.equal(d.jacked,false);assert.equal(d.open,0);
 for(let k=0;k<CRANK_SECONDS*30;k++){calm(op);op.step(1/30,{yaw,use:true});}assert.ok(d.jacked);for(let k=0;k<400;k++){calm(op);op.step(1/30,{yaw:ahead});}assert.equal(d.open,1);
});
test('V202 a decision is the lever that is pulled, and only when it is faced',()=>{
 const m=own.find(q=>q.objectives.some(o=>o.type==='choice'&&o.options.length===2)&&q.env!=='surface'),i=m.objectives.findIndex(o=>o.type==='choice');
 for(const side of [0,1]){const op=calm(createFieldOperation({mission:m,squad:[],seed:3,resume:{version:1,missionId:m.id,seed:3,objective:i}})),p=op.player,l=op.devices.filter(q=>q.index===i)[side];p.x=l.x+Math.sin(l.yaw)*1.2;p.z=l.z+Math.cos(l.yaw)*1.2;const yaw=l.yaw+Math.PI;
  for(let k=0;k<60;k++){calm(op);op.step(1/30,{yaw:yaw+2.4,use:true});}assert.equal(op.objectiveIndex,i);for(let k=0;k<45&&op.objectiveIndex===i;k++){calm(op);op.step(1/30,{yaw,use:true});}
  assert.equal(op.objectiveIndex,i+1);assert.ok(l.picked);assert.ok(!op.drain().some(e=>e.type==='choice'));}
});
test('V202 missions with switches and cranks are finished on foot',()=>{
 const list=own.filter(m=>createMissionSite(m,7).doors.some(d=>d.mode!=='auto')).filter((_,i)=>i%4===0).slice(0,8);assert.ok(list.length>=5);
 for(const m of list){const op=createFieldOperation({mission:m,squad:['lindholm','mensah'],seed:7}),bot=createAutopilot(op,{immortal:true});for(let i=0;i<24000&&op.status==='active';i++)bot(.05);assert.equal(op.status,'complete',m.id+' stuck at '+op.objective?.stage);}
});
test('V202 the lift is a panel with four buttons, sealed decks have switches',()=>{
 const at={x:0,z:-3,y:0,yaw:Math.PI,pitch:0},panel={x:0,z:-4.72};LIFT_DECKS.forEach((k,i)=>assert.equal(aimedDeck(panel,{...at,pitch:Math.atan((LIFT_TOP-i*LIFT_STEP-1.66)/1.72)}),k));assert.equal(aimedDeck(panel,{...at,yaw:0}),null);
 const s=createHubSite('D'),w=createWalker(s),d=s.doors.find(q=>q.mode==='panel');assert.ok(d);const p=panelsOf(d)[0];w.player.x=d.axis==='x'?d.x-1.3:d.x;w.player.z=d.axis==='x'?d.z:d.z-1.3;w.player.yaw=Math.atan2(p.x-w.player.x,p.z-w.player.z);assert.equal(w.focus().type,'door');assert.equal(w.press(),'pressed');for(let i=0;i<20;i++)w.step(.05,{});assert.ok(d.open>.9);
});
test('V202 no window stands in for an action, and every gesture has its words',()=>{
 const src=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');assert.ok(!src.includes("sheet(L('lift')"));
 for(const k of [...DEVICE_KINDS.filter(k=>k!=='lever').map(k=>'w_'+k),'p_openDoor','p_shutDoor','p_crankDoor','sameDeck'])assert.notEqual(t(k,'fr'),k);assert.equal(deviceKind({type:'clear'}),null);
});
