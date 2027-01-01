import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {Vector3} from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {createMissionSite,createNav,rayDistance} from '../src/spee/game/site.mjs';
import {missionById} from '../src/spee/game/catalog.mjs';
import {moveBody} from '../src/spee/core/collision.mjs';

const b=readFileSync(new URL('../tools/spee-assets/models/server_rack.glb',import.meta.url));
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
scene.updateMatrixWorld(true);
for(const id of ['homage-hadley-rpg','homage-hadley-sentries-rpg']){
 test(id+': the E2 Mainframe is supported, reachable and physically covers the decoded cabinet',()=>{
  const s=createMissionSite(missionById(id)),q=s.mainframe,p=s.props.find(p=>p.id===q.id),body=s.boxes.find(v=>v.id===q.colliderId);
  assert.ok(p&&body);assert.equal(p.kind,'serverrack');assert.equal(q.locationStatus,'PLAN_MAINFRAME_ICON_RASTER_READING');
  assert.equal(q.shapeStatus,'EXISTING_SERVER_RACK_ADAPTATION');assert.equal(q.gameplayStatus,'SCENERY_NO_DOCUMENTED_RPG_RULE');
  assert.equal(s.props.filter(p=>p.id===q.id).length,1);assert.equal(s.ceilingAt(p.x,p.z),3.4);
  let count=0;scene.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i++){const v=new Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);v.x+=p.x;v.z+=p.z;
    assert.ok(v.toArray().every((n,k)=>n>=body.min[k]-2e-6&&n<=body.max[k]+2e-6));count++;}
  });assert.ok(count>1000);
  assert.ok(rayDistance(s,[q.x,1.5,q.z+2],[0,0,-1],3)<2,'standing projectile stops on the cabinet');
  const n=createNav(s),field=n.field(q.approach.x,q.approach.z);assert.ok(field[n.snap(s.spawn.x,s.spawn.z)]>=0,'existing entrance reaches the cabinet approach');
  const start=[q.approach.x,0,q.approach.z],overlaps=b=>b.min[1]<1.75&&b.max[1]>0&&start[0]+.36>b.min[0]&&start[0]-.36<b.max[0]&&start[2]+.36>b.min[2]&&start[2]-.36<b.max[2];
  const closedDoors=s.doors.filter(d=>d.open<.5).map(d=>{const [x,z]=d.axis==='x'?[.15,d.width/2]:[d.width/2,.15];return{min:[d.x-x,0,d.z-z],max:[d.x+x,2.5,d.z+z]};});
  assert.equal([...s.boxes,...closedDoors].some(overlaps),false,'strict standing body clearance, including closed doors');
  for(const dx of [-.36,.36])for(const dz of [-.36,.36])assert.ok(s.floorRects.some(r=>start[0]+dx>=r.minX&&start[0]+dx<=r.maxX&&start[2]+dz>=r.minZ&&start[2]+dz<=r.maxZ),'each foot-envelope corner has source-plan floor support');
  const toward=moveBody(start,[0,0,-1.4],s.boxes,{radius:.36,height:1.75});assert.ok(toward.position[2]>=body.max[2]+.35,'walking stops before the cabinet');
  for(const point of [...s.points,s.exit])assert.ok(field[n.snap(point.x,point.z)]>=0,'objectives and extraction stay connected');
 });
}
test('Mainframe placement is absent from both film variants and Derelict',()=>{
 for(const id of ['homage-hadley','homage-hadley-sentries','homage-derelict','homage-derelict-rpg']){
  const s=createMissionSite(missionById(id));assert.equal(s.mainframe,undefined);assert.ok(s.props.every(p=>p.id!=='hh-rpg:mainframe'));
 }
});
