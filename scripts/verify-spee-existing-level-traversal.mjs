import test from 'node:test';
import assert from 'node:assert/strict';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {moveBody} from '../src/spee/core/collision.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {derelictHullBoxes} from '../src/spee/game/derelict-hull-envelope.mjs';

const mission=missionById('homage-derelict'),radius=.36,height=1.75,skin=.05;
const historicalRooms=[['pad',-30,-40],['ridge',-30,-30],['entry',-30,-20],['passage',-30,-10],['vestibule',-30,0],['pilot',-30,10],['throat',-30,20],['eggs',-30,30],['hold',-20,30],['bypass',-20,20],['gallery',-20,10]];
const historicalGoals=[[-30,-31,'ridge'],[-30,-22,'entry'],[-26.9,12.7,'pilot'],[-30,30,'eggs'],[-30,-41,'pad']];
// The standing FIELD body, including its vertical collision skin. Touching a face is permitted.
function clearAt(site,p){
 const eps=1e-7;
 return site.boxes.filter(b=>p.x+radius>b.min[0]+eps&&p.x-radius<b.max[0]-eps&&p.z+radius>b.min[2]+eps&&p.z-radius<b.max[2]-eps&&p.y+skin+height>b.min[1]+eps&&p.y+skin<b.max[1]-eps).map(b=>b.id);
}
function assertClear(site,p,label){assert.deepEqual(clearAt(site,p),[],`${label}: body intersects a solid at ${p.x},${p.y},${p.z}`);}
function stepFoot(op,input,label){
 const p=op.player,before={x:p.x,y:p.y,z:p.z};
 // Same declared immunity as the reference pilot; movement, ground and solids stay native.
 p.health=p.suit=p.oxygen=100;if(p.latched){p.latched.left=5;input={...input,use:true,usePressed:true};}op.step(.05,input);
 assertClear(op.site,p,label);assert.ok(Math.hypot(p.x-before.x,p.y-before.y,p.z-before.z)<.6,`${label}: discontinuous step`);
 assert.ok(Math.abs(p.y-op.site.ground(p.x,p.z))<1e-6,`${label}: physical ground contact`);
 assert.ok(p.x>op.site.bounds.minX&&p.x<op.site.bounds.maxX&&p.z>op.site.bounds.minZ&&p.z<op.site.bounds.maxZ,`${label}: outside physical perimeter`);
}
function walkTo(op,target,label){
 for(let n=0;n<3000;n++){
  const p=op.player,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d<.18)return;
  stepFoot(op,{yaw:Math.atan2(dx,dz),pitch:0,forward:Math.min(1,d/1.2),sprint:d>2},`${label}: ${n}`);
 }
 assert.fail(`${label}: blocked at ${op.player.x},${op.player.z}`);
}

test('Derelict keeps its eleven historical cells, objective anchors and flat entry/extraction floor',()=>{
 for(const seed of [7,2179]){
  const site=createMissionSite(mission,seed),nav=createNav(site);
  for(const [id,x,z] of historicalRooms){const q=site.rooms.find(q=>q.id===id);assert.ok(q,id);assert.deepEqual([q.x,q.z],[x,z],id);}
  assert.deepEqual(site.points.map(p=>[p.x,p.z,p.room]),historicalGoals);
  assert.deepEqual(site.spawn,{x:-30,z:-42});assert.deepEqual(site.exit,{x:-30,z:-43});
  for(const p of [site.spawn,site.exit,...site.points]){
   assert.equal(site.ground(p.x,p.z),0);assertClear(site,{...p,y:0},`${seed}: authored anchor`);
   const c=nav.cell(p.x,p.z);assert.ok(c>=0&&nav.free(c),`${seed}: authored anchor lies outside the actual navigation raster`);
  }
 }
});

test('Derelict native walk scans every objective and returns without clipping solids or relocating the body',()=>{
 for(const seed of [7,2179]){
  const op=createFieldOperation({mission,seed}),pilot=createAutopilot(op,{immortal:true}),stages=new Set(),resumed=new Set();
  // Declared existing reference pilot: health/suit immunity; no teleport, removed obstacle, open nav cell or altered ground.
  assertClear(op.site,op.player,`${seed}: spawn`);
  let frames=0;
  for(;frames<18000&&op.status==='active';frames++){
   const before={x:op.player.x,y:op.player.y,z:op.player.z},index=op.objectiveIndex;if(op.objective)stages.add(op.objective.stage);
   pilot(.05);const p=op.player;
   assert.ok([p.x,p.y,p.z].every(Number.isFinite));assertClear(op.site,p,`${seed}: frame ${frames}`);
   assert.ok(Math.hypot(p.x-before.x,p.y-before.y,p.z-before.z)<.6,`${seed}: discontinuous movement at frame ${frames}`);
   if(p.grounded)assert.ok(Math.abs(p.y-op.site.ground(p.x,p.z))<1e-6,`${seed}: physical ground contact`);
   if(op.objectiveIndex!==index){
    const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});
    assertClear(again.site,again.player,`${seed}: objective ${cp.objective} JSON resume`);resumed.add(cp.objective);
   }
  }
  assert.equal(op.status,'complete',`${seed}: blocked at ${op.objective?.stage} after ${frames} frames`);
  assert.deepEqual([...stages],mission.objectives.map(o=>o.stage));assert.equal(resumed.size,mission.objectives.length);
  assert.ok(Math.hypot(op.player.x-op.site.exit.x,op.player.z-op.site.exit.z)<3.4,`${seed}: real extraction reach`);
 }
});

test('the pilot dais blocks swept standing bodies from both the side and the observation approach',()=>{
 const site=createMissionSite(mission,2179),dais=site.boxes.find(b=>b.id==='pilot-dais');assert.ok(dais);
 for(const [position,delta,axis,bound] of [
  [[dais.min[0]-radius-.4,skin,10],[5,0,0],0,dais.min[0]-radius],
  [[-30,skin,dais.min[2]-radius-.4],[0,0,5],2,dais.min[2]-radius]
 ]){
  assertClear(site,{x:position[0],y:position[1]-skin,z:position[2]},'sweep start');
  const result=moveBody(position,delta,site.boxes,{radius,height});assert.equal(result.blocked[axis],true);
  assert.ok(result.position[axis]<=bound+1e-7);assertClear(site,{x:result.position[0],y:result.position[1]-skin,z:result.position[2]},'sweep stop');
 }
});

test('Derelict walks the opened exterior in both directions, meets the hull and enters the unchanged archive route',()=>{
 for(const clockwise of [true,false]){
  const op=createFieldOperation({mission,seed:2179}),site=op.site,b=site.bounds;
  assert.deepEqual(site.boxes.filter(q=>q.id.startsWith('derelict-hull:')),derelictHullBoxes());
  assert.equal(site.boxes.filter(q=>q.id.startsWith('derelict-perimeter:')).length,4);
  const left=b.minX+6,right=b.maxX-6,south=b.minZ+6,north=b.maxZ-6,approach=b.minZ+1.5;
  const ring=[{x:left,z:south},{x:left,z:north},{x:right,z:north},{x:right,z:south}];
  walkTo(op,{x:site.spawn.x,z:approach},'south approach');walkTo(op,{x:left,z:approach},'leave old pad');walkTo(op,ring[0],'join exterior ring');
  for(const [i,p] of (clockwise?[...ring.slice(1),ring[0]]:[...ring.slice(1).reverse(),ring[0]]).entries()){
   assert.equal(site.outdoorAt(p.x,p.z),true);assertClear(site,{...p,y:0},'exterior waypoint');
   assert.ok(op.nav.free(op.nav.cell(p.x,p.z)),'exterior waypoint has a real open navigation cell');
   walkTo(op,p,`${clockwise?'clockwise':'counterclockwise'} exterior ${i}`);
   if(i===0){
    // Historical FIELD checkpoints keep the objective anchor, not the current exterior position.
    const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});
    assert.deepEqual([again.player.x,again.player.z],[site.spawn.x,site.spawn.z]);assertClear(again.site,again.player,'safe objective-anchor JSON resume');
    walkTo(again,{x:site.spawn.x,z:approach},'resumed south approach');walkTo(again,{x:left,z:approach},'resumed open exterior');walkTo(again,ring[0],'resumed ring access');
    assert.equal(again.site.outdoorAt(again.player.x,again.player.z),true);
   }
  }
  // Approach the lowest western hull face from the walked ring, then keep pressing into its real solid.
  const wall=derelictHullBoxes().filter(q=>q.min[1]<skin+height&&q.max[1]>skin).sort((a,b)=>a.min[0]-b.min[0])[0],z=(wall.min[2]+wall.max[2])/2;
  walkTo(op,{x:left,z},'western ring probe');walkTo(op,{x:wall.min[0]-radius-.8,z},'approach physical hull');
  const before=op.player.x;for(let n=0;n<40;n++)stepFoot(op,{yaw:Math.PI/2,forward:1,sprint:true},'press into physical hull');
  assert.ok(op.player.x>before+.3);assert.ok(op.player.x<=wall.min[0]-radius+1e-7,'native body cannot cross the hull');
  walkTo(op,{x:left,z},'withdraw from hull');walkTo(op,{x:left,z:approach},'return along western ring');walkTo(op,{x:site.spawn.x,z:approach},'return to old pad');walkTo(op,site.spawn,'rejoin archive entrance');
  const pilot=createAutopilot(op,{immortal:true});let entered=false;
  for(let n=0;n<18000&&op.status==='active';n++){pilot(.05);assertClear(site,op.player,'entry, objectives and return');entered ||= op.objectiveIndex>=2;}
  assert.ok(entered);assert.equal(op.status,'complete');assert.ok(Math.hypot(op.player.x-site.exit.x,op.player.z-site.exit.z)<3.4);
 }
});
