import test from 'node:test';import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {placeDevices} from '../src/spee/game/devices.mjs';
const wrecks=MISSIONS.filter(m=>m.zeroG&&!m.archiveIsolated&&!['homage','archive','training'].includes(m.kind));
const at=(op,d)=>{const p=op.player;p.x=d.x+Math.sin(d.yaw)*1.2;p.z=d.z+Math.cos(d.yaw)*1.2;p.vx=p.vz=0;return {yaw:Math.atan2(d.x-p.x,d.z-p.z),pitch:0};};
const run=(op,s,i={})=>{for(let t=0;t<s;t+=.05)op.step(.05,i);};
test('V206 every wreck has one gravity breaker, against a wall and within reach; other places have none',()=>{
 assert.ok(wrecks.length>=4);
 for(const m of wrecks){const s=createMissionSite(m,7),l=placeDevices(s,m).filter(d=>d.gravity);assert.equal(l.length,1,m.id);const n=createNav(s),f=n.field(s.spawn.x,s.spawn.z),d=l[0];assert.ok(f[n.cell(d.x+Math.sin(d.yaw)*1.3,d.z+Math.cos(d.yaw)*1.3)]>=0,m.id);for(const p of s.points.filter(Boolean))assert.ok(Math.hypot(p.x-d.x,p.z-d.z)>2.5);}
 for(const m of MISSIONS.filter(q=>!wrecks.includes(q)).slice(0,30))assert.ok(!placeDevices(createMissionSite(m,7),m).some(d=>d.gravity),m.id);
});
test('V206 the plates wake: the marine comes down, keeps his air running, and a second pull lets go again',()=>{
 const op=createFieldOperation({mission:wrecks[0],seed:7}),d=op.devices.find(q=>q.gravity);for(const e of op.enemies)e.hp=0;const i=at(op,d);run(op,1.4,{...i,jump:true});Object.assign(op.player,{vy:0});const look=at(op,d);assert.ok(op.player.y>.3);
 run(op,.1,look);assert.equal(op.player.prompt,'gravity');run(op,2.4,{...look,use:true});assert.equal(op.site.zeroG,false);assert.ok(op.player.y<.05);assert.ok(op.drain().some(e=>e.type==='gravity'&&e.on));assert.equal(op.checkpoint().gravity,true);assert.ok(op.site.airless);
 const again=createFieldOperation({mission:wrecks[0],seed:7,resume:op.checkpoint()});assert.equal(again.site.zeroG,false);
 run(op,.2,look);at(op,d);run(op,2.2,{...look,use:true});assert.equal(op.site.zeroG,true);assert.equal(op.checkpoint().gravity,undefined);
});
test('V206 acid hangs in beads without weight, burns whoever drifts into one, and falls into pools when gravity returns',()=>{
 const op=createFieldOperation({mission:wrecks[0],seed:7}),d=op.devices.find(q=>q.gravity);for(const e of op.enemies)e.hp=0;const look=at(op,d);run(op,.1,look);
 op.pools.push({id:'gA',float:true,x:op.player.x,y:op.player.y+1,z:op.player.z,r:.2,vx:0,vy:0,vz:0,until:1e3});const h=op.player.health+op.player.armor;run(op,.1,look);assert.ok(op.player.health+op.player.armor<h);assert.ok(!op.pools.some(q=>q.id==='gA'));
 const p={id:'gB',float:true,x:op.player.x,y:2.2,z:op.player.z+1.5,r:.2,vx:.4,vy:.1,vz:0,until:1e3};op.pools.push(p);for(let k=0;k<200;k++){op.step(.05,look);assert.ok(p.y>=.29&&p.y<=op.site.height&&Number.isFinite(p.x));if(p.until===0)break;}
 const q={id:'gC',float:true,x:d.x+Math.sin(d.yaw)*2.6,y:2,z:d.z+Math.cos(d.yaw)*2.6,r:.2,vx:0,vy:0,vz:0,until:1e3};op.pools.push(q);at(op,d);run(op,2.6,{...look,use:true});assert.equal(op.site.zeroG,false);assert.equal(q.float,false);assert.ok(q.r>.4&&q.y<.1);
});
