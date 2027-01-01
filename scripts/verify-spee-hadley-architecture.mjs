import test from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createMissionSite,clearLine,rayDistance} from '../src/spee/game/site.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';

const film=MISSIONS.find(m=>m.id==='homage-hadley');
const site=createMissionSite(film,2179);
const advance=(op,seconds,input={})=>{for(let left=seconds;left>1e-8;left-=.05)op.step(Math.min(.05,left),input);};
// Declared actor fixture: real Hadley site, passive unit at a real bay, native movement/perception/fire.
function actors({northWall=false,squad=[],kind='merc'}={}){
 const op=createFieldOperation({mission:{...film,threat:{[kind]:1}},seed:2179,squad,perks:{spread:0}});
 for(const e of op.enemies)e.hp=0;
 const e=op.enemies[0],x=-2.2,pz=northWall?53.6:46.4,ez=northWall?56.4:43.6;
 Object.assign(op.player,{x,y:0,z:pz,yaw:northWall?0:Math.PI,pitch:0});
 Object.assign(e,{x,y:0,z:ez,mid:.99,hp:10000,max:10000,hidden:false,surrendered:false,think:0,cool:999,visible:false,awake:false,goal:{x,z:ez},goalAt:999,climb:0,yaw:northWall?Math.PI:0});
 op.drain();return {op,e};
}

test('Hadley film bays replace opaque wall faces while door anchors and RPG rooms remain distinct',()=>{
 assert.deepEqual(site.points.map(p=>[p.room,p.x,p.z]),[['ops',0,48],['ops',0,46.35],['medlab',18.1,58.6],['nest',0,101.6]]);
 assert.deepEqual(site.doors.filter(d=>d.a==='ops'||d.b==='ops').map(d=>[d.id,d.x,d.z,d.width]),[['d3',0,45,2.4],['d4',0,55,2.4]]);
 assert.equal(site.opsArchitecture.windows.length,4);assert.equal(site.opsArchitecture.vents.length,2);
 assert.equal(site.opsArchitecture.dimensionStatus,'SPEE_FIT_NOT_MEASURED_SET');
 assert.equal(site.opsArchitecture.plenumStatus,'UNRESOLVED_NO_ADDED_ACCESS');
 for(const id of ['homage-hadley-rpg','homage-hadley-sentries-rpg'])assert.equal(createMissionSite(MISSIONS.find(m=>m.id===id),2179).opsArchitecture,undefined);
 for(const pane of site.opsArchitecture.windows){
  const x=(pane.min[0]+pane.max[0])/2,a={x,z:44.7},b={x,z:45.3};
  assert.equal(clearLine(site,a,b),false,'physical line stops at the pane');
  assert.equal(clearLine(site,a,b,{vision:true}),true,'no hidden opaque proxy remains in its opening');
  assert.ok(Math.abs(rayDistance(site,[x,1.5,45.3],[0,0,-1],.6)-.235)<1e-8);
 }
 assert.equal(clearLine(site,{x:-2.2,z:53.6},{x:-2.2,z:56.4},{vision:true}),false,'the original north wall is still opaque');
});

test('native FIELD perception sees through bay glass and remains occluded by an original opaque wall',()=>{
 const {op,e}=actors();op.step(.05);assert.equal(e.visible,true);assert.equal(e.awake,true);
 const opaque=actors({northWall:true});opaque.op.step(.05);assert.equal(opaque.e.visible,false);assert.equal(opaque.e.awake,false);
});

test('native player rounds and body stop at the visible pane despite optical perception',()=>{
 const {op,e}=actors(),loaded=op.arsenal.state.loaded.m41a_pulse_rifle;
 op.step(.01,{fire:true,yaw:Math.PI});const shot=op.drain().find(q=>q.type==='shot');
 assert.ok(shot);assert.equal(op.arsenal.state.loaded.m41a_pulse_rifle,loaded-1);assert.equal(e.hp,10000);
 assert.ok(Math.abs(shot.end[2]-45.065)<1e-7,'the accepted shot terminates at the physical glass surface');
 e.hp=0;advance(op,1.6,{forward:1,yaw:Math.PI});assert.ok(op.player.z>=45.42&&op.player.z<46.4);
 advance(op,.4,{forward:1,yaw:Math.PI,jump:true});assert.ok(op.player.z>=45.42,'jumping cannot pass the glazing');
});

test('native allied rounds and hostile rounds cannot use a transparent visual line as a firing line',()=>{
 const {op,e}=actors({squad:['lindholm']}),m=op.mates[0];
 Object.assign(m,{x:-2.2,y:0,z:46.5,yaw:Math.PI,cool:0});op.command('hold');
 e.cool=0;advance(op,.5);assert.equal(e.visible,true);assert.equal(e.hp,10000);assert.equal(op.player.health,100);
 assert.equal(op.drain().some(q=>q.type==='allyShot'||q.type==='enemyShot'),false);
});

test('native loader claws and a nearby xenomorph strike remain blocked by a visually transparent pane',()=>{
 const {op,e}=actors();op.player.loader=true;op.step(.01,{fire:true,yaw:Math.PI});
 assert.ok(op.drain().some(q=>q.type==='punch'));assert.equal(e.hp,10000);
 const melee=actors({kind:'drone'});Object.assign(melee.op.player,{z:45.7});Object.assign(melee.e,{z:44.3,cool:0});
 const before=[melee.op.player.health,melee.op.player.armor];melee.op.step(.01);
 assert.equal(melee.e.visible,true);assert.equal(melee.e.attack,0);assert.deepEqual([melee.op.player.health,melee.op.player.armor],before);
});

test('the film entry, objectives, JSON resume and physical return loop still complete',()=>{
 let op=createFieldOperation({mission:film,seed:2179}),bot=createAutopilot(op,{immortal:true}),resumed=false;
 for(let i=0;i<10000&&op.status==='active';i++){
  for(const e of op.enemies)e.hp=0;bot(.05);
  if(!resumed&&op.objectiveIndex===2){
   const saved=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(saved.welds.find(d=>d.id==='d3')?.welded,true);
   op=createFieldOperation({mission:film,resume:saved});bot=createAutopilot(op,{immortal:true});resumed=true;
  }
 }
 assert.equal(resumed,true);assert.equal(op.status,'complete');assert.equal(op.site.doors.find(d=>d.id==='d3').welded,true);
});
