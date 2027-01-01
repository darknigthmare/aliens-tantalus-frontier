import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {createMissionSite,createNav,rayDistance,clearLine} from '../src/spee/game/site.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {missionById} from '../src/spee/game/catalog.mjs';
import {moveBody} from '../src/spee/core/collision.mjs';
import {DERELICT_ARCH_PHYSICS} from '../src/spee/game/derelict-arch-solids.mjs';
import {DERELICT_ARCH_COLLISION_DATA as data} from '../src/spee/game/derelict-arch-collision-data.mjs';
const ids=['homage-derelict','homage-derelict-rpg'],bytes=readFileSync(new URL('../tools/spee-assets/models/derelict_arch.glb',import.meta.url));
const {scene:source}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
source.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide;});source.updateMatrixWorld(true);
function actualArches(site){const group=new T.Group();for(const q of site.derelictRibs)for(const dz of [-3,0,3]){const g=source.clone(true);g.position.set(q.x,0,q.z+dz);g.scale.set(1,q.height/5.3,1);group.add(g);}group.updateMatrixWorld(true);return group;}
function visibleDistance(group,origin,direction,max){const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),1e-6,max),hits=ray.intersectObject(group,true);return hits[0]?.distance??max;}
const clear=(s,p,r=.36,h=1.75)=>!s.boxes.some(b=>p[0]+r>b.min[0]+1e-8&&p[0]-r<b.max[0]-1e-8&&p[2]+r>b.min[2]+1e-8&&p[2]-r<b.max[2]-1e-8&&p[1]+h>b.min[1]+1e-8&&p[1]<b.max[1]-1e-8);
function walk(site,nav,field,a,b,limit){let p=[a.x,.05,a.z];assert.ok(clear(site,p),'clear start');
 for(let i=0;i<6000&&Math.hypot(p[0]-b.x,p[2]-b.z)>.22;i++){
  let d=nav.toward(field,p[0],p[2]);assert.ok(d&&!d.well,'a same-chart link needs an ordinary physical route');
  if(d.left===0){const dx=b.x-p[0],dz=b.z-p[2],length=Math.hypot(dx,dz);d={x:dx/length,z:dz/length};}
  const remain=Math.hypot(p[0]-b.x,p[2]-b.z),step=Math.min(.09,remain),result=moveBody(p,[d.x*step,0,d.z*step],site.boxes,{radius:.36,height:1.75});
  assert.ok(clear(site,result.position),'physical route intersects no new or existing solid');
  assert.ok(result.position[0]>=limit.minX&&result.position[0]<=limit.maxX&&result.position[2]>=limit.minZ&&result.position[2]<=limit.maxZ,'the route crosses this portal instead of using another room loop');
  assert.ok(Math.hypot(result.position[0]-p[0],result.position[2]-p[2])>.00001,'route must make real progress '+JSON.stringify({p,b,d}));p=result.position;
 }
 assert.ok(Math.hypot(p[0]-b.x,p[2]-b.z)<=.22,'route reaches its exact supported target');
}
test('arch data derives from the unchanged decoded GLB and contains only bounded technical proxies',()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'f2c8201468a8d547de650d64b20df38cf0503fae69339101270e22f8db82f9e1');
 assert.equal(data.source.sha256,DERELICT_ARCH_PHYSICS.sourceSha256);assert.equal(data.source.triangles,3148);
 assert.equal(createHash('sha256').update(readFileSync(new URL('../tools/spee-assets/build_derelict_arch_collision.mjs',import.meta.url))).digest('hex'),data.generatorSha256);
 assert.ok(Object.isFrozen(data)&&Object.isFrozen(data.proxies)&&Object.isFrozen(data.proxies[0].min));
 assert.equal(data.rayPolicy,'DECODED_TRIANGLES_DOUBLE_SIDED_BVH');assert.equal(data.bodyPolicy,'CONSERVATIVE_Y_BAND_AABBS_TECHNICAL_ADAPTATION');
 assert.ok(data.proxies.length<50);for(const b of data.proxies)assert.ok(b.min.every((v,k)=>Number.isFinite(v)&&v<b.max[k]));
 for(const id of ['homage-hadley','homage-hadley-rpg','archive-nostromo']){const s=createMissionSite(missionById(id));assert.equal(s.derelictArchSolids,undefined);const hive=id==='homage-hadley';assert.equal(Boolean(s.hiveArchSolids?.instances.length),hive);assert.equal(typeof s.solidRayDistance,hive?'function':'undefined');assert.ok(s.boxes.every(b=>b.owner!=='derelict-arch'&&!b.id?.startsWith('derelict-arch:')));}
});
test('conservative body bands cover decoded surfaces and stop a standing body within six centimetres of mesh contact',()=>{
 const triangles=[];let samples=0;source.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,index=o.geometry.index;
  for(let i=0;i<(index?.count??p.count);i+=3){const t=new T.Triangle(...[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(o.matrixWorld)));triangles.push(t);
   for(const v of [t.a,t.b,t.c,t.getMidpoint(new T.Vector3())]){assert.ok(data.proxies.some(b=>v.toArray().every((n,k)=>n>=b.min[k]-1e-5&&n<=b.max[k]+1e-5)));samples++;}
  }
 });assert.ok(samples>12000);
 const s=createMissionSite(missionById('homage-derelict')),q=s.derelictRibs[0],box=new T.Box3();
 for(const sign of [-1,1]){
  const touches=x=>{box.min.set(sign*x-.36,.05,-.36);box.max.set(sign*x+.36,1.8,.36);return triangles.some(t=>box.intersectsTriangle(t));};
  let lo=0,hi=3.5;assert.equal(touches(lo),false);assert.equal(touches(hi),true);
  for(let i=0;i<30;i++){const middle=(lo+hi)/2;if(touches(middle))hi=middle;else lo=middle;}
  const stopped=moveBody([q.x,.05,q.z],[sign*4,0,0],s.boxes,{radius:.36,height:1.75}),distance=Math.abs(stopped.position[0]-q.x);
  assert.ok(hi-distance>=0&&hi-distance<.06,'band contact stays conservatively near the independently decoded mesh');
 }
});
for(const id of ids){
 test(id+': solid rays and vision follow independent decoded triangles including every Y scale and arch offset',()=>{
  const s=createMissionSite(missionById(id)),control=actualArches(s);let compared=0,hit=0;
  for(const q of s.derelictRibs)for(const dz of [-3,0,3])for(const y of [.2,.7,1.6,2.4,3.8,4.7])for(const sign of [-1,1]){
   const o=[q.x,y*q.height/5.3,q.z+dz],d=[sign,0,0],max=8,mesh=visibleDistance(control,o,d,max);
   const backing=rayDistance({...s,solidRayDistance:null,boxes:s.boxes.filter(b=>b.queryRole!=='body')},o,d,max),expected=Math.min(mesh,backing),actual=rayDistance(s,o,d,max);
   assert.ok(Math.abs(actual-expected)<.0001,`${id}: decoded distance ${mesh}, native ${actual}`);compared++;hit+=mesh<backing;
  }
  assert.ok(compared>=180&&hit>60);
  const q=s.derelictRibs[0];assert.ok(Math.abs(rayDistance(s,[q.x,1.6,q.z],[1,0,0],8)-3.2654404722900523)<.0001);
  assert.equal(clearLine(s,{x:q.x,z:q.z},{x:q.x+4,z:q.z},{y0:1.6,y1:1.6}),false);
  assert.equal(clearLine(s,{x:q.x,z:q.z-4},{x:q.x,z:q.z+4},{y0:1.6,y1:1.6}),true,'central bore remains open');
 });
 test(id+': real body steps stop at either jamb while the central corridor stays open',()=>{
  const s=createMissionSite(missionById(id)),q=s.derelictRibs[0];
  for(const sign of [-1,1]){let p=[q.x,.05,q.z];assert.ok(clear(s,p));let stopped=false;
   for(let i=0;i<50;i++){const result=moveBody(p,[sign*.1,0,0],s.boxes,{radius:.36,height:1.75});assert.ok(clear(s,result.position));p=result.position;if(result.blocked[0]){stopped=true;break;}}
   assert.ok(stopped);assert.ok(sign*(p[0]-q.x)>2.4&&sign*(p[0]-q.x)<3.1,'the visible jamb replaces the distant backing wall as contact');
  }
  let p=[q.x,.05,q.z-4];assert.ok(clear(s,p));for(let i=0;i<80;i++){const r=moveBody(p,[0,0,.1],s.boxes,{radius:.36,height:1.75});assert.equal(r.blocked[2],false);assert.ok(clear(s,r.position));p=r.position;}
  assert.ok(Math.abs(p[2]-(q.z+4))<1e-8);
 });
 test(id+': native accepted fire spends one round and terminates on the decoded arch rather than the backing wall',()=>{
  const op=createFieldOperation({mission:missionById(id),seed:7,squad:[]}),q=op.site.derelictRibs[0],control=actualArches(op.site);
  // Declared fire-position fixture only; real arsenal, spread, fire command and collision queries remain active.
  Object.assign(op.player,{x:q.x,y:0,z:q.z,yaw:Math.PI/2,pitch:0});assert.ok(clear(op.site,[q.x,.05,q.z]));
  const weapon=op.arsenal.state.activeWeapon,loaded=op.arsenal.state.loaded[weapon];op.drain();op.step(.01,{fire:true,yaw:Math.PI/2,pitch:0});
  const shots=op.drain().filter(e=>e.type==='shot');assert.equal(shots.length,1);assert.equal(op.arsenal.state.loaded[weapon],loaded-1);
  const shot=shots[0],origin=[q.x,1.6,q.z],delta=shot.end.map((v,k)=>v-origin[k]),length=Math.hypot(...delta),direction=delta.map(v=>v/length);
  assert.equal(shot.wall,true);assert.equal(shot.hit,false);assert.ok(length<3.4);assert.ok(Math.abs(visibleDistance(control,origin,direction,10)-length)<.0001);
 });
 test(id+': every existing same-chart room link remains physically walkable in both directions',()=>{
  const s=createMissionSite(missionById(id)),nav=createNav(s);let checked=0;
  for(const link of s.links){const a=s.rooms.find(q=>q.id===link.a),b=s.rooms.find(q=>q.id===link.b);if(!a||!b||a.deck!==b.deck)continue;
   const landing=room=>s.points.find(p=>p.room===room.id)??nav.center(nav.snap(room.x,room.z));
   for(const [from,to]of [[landing(a),landing(b)],[landing(b),landing(a)]]){const field=nav.field(to.x,to.z);assert.ok(field[nav.snap(from.x,from.z)]>=0,link.a+'→'+link.b);walk(s,nav,field,from,to,{minX:Math.min(a.x,b.x)-4.5,maxX:Math.max(a.x,b.x)+4.5,minZ:Math.min(a.z,b.z)-4.5,maxZ:Math.max(a.z,b.z)+4.5});checked++;}
  }assert.ok(checked>15);
 });
}
