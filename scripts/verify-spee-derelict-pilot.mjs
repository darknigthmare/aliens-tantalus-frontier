import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {createMissionSite,clearLine} from '../src/spee/game/site.mjs';
import {missionById} from '../src/spee/game/catalog.mjs';
import {PILOT_BASE_LIPS} from '../src/spee/game/derelict-pilot-envelope.mjs';
import {moveBody} from '../src/spee/core/collision.mjs';

const bytes=readFileSync(new URL('../tools/spee-assets/models/derelict_pilot.glb',import.meta.url));
const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
scene.updateMatrixWorld(true);

test('the shipped pilot decodes as finite detailed geometry with its limited film-reference provenance',()=>{
 assert.equal(bytes.readUInt32LE(8),bytes.length);
 assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'));
 const reference=doc.nodes.find(n=>n.extras?.spee_pilot_profile_version===2)?.extras;
 assert.equal(reference?.spee_reference_sha256,'14d8b69365badc0d6d602e92f728878cfcf9ac8f92196decf5dee2fc9c0d302b');
 assert.equal(reference.spee_metric_status,'EXISTING_GAME_SCALE_UNMEASURED');
 let vertices=0;
 scene.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;vertices+=p.count;for(let i=0;i<p.count;i++)assert.ok([p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite));});
 assert.ok(vertices>10000,'actual sculpture is decoded, not an empty or fallback node');
 assert.deepEqual(doc.materials.map(m=>m.name).sort(),['carbon','fossil']);
});

test('decoded low triangles stay inside the preserved dais or the two measured lateral lips',()=>{
 const cut=(poly,axis,value,sign)=>{
  const out=[];for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],da=sign*(a[axis]-value),db=sign*(b[axis]-value);
   if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}
  }return out;
 };
 let outside=0;
 scene.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,index=o.geometry.index,n=index?.count??p.count;
  for(let i=0;i<n;i+=3){let poly=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(o.matrixWorld).toArray());
   poly=cut(cut(poly,1,0,1),1,2,-1);if(poly.length<3)continue;
   for(const v of poly)assert.ok(v[2]>=-1.8-2e-6&&v[2]<=2.6+2e-6,'low geometry retains the old longitudinal envelope');
   for(const lip of PILOT_BASE_LIPS){const sign=lip.side==='right'?1:-1,strip=cut(poly,0,sign*1.650001,sign);if(strip.length<3)continue;outside++;
    for(const v of strip)for(let k=0;k<3;k++)assert.ok(v[k]>=lip.min[k]-2e-6&&v[k]<=lip.max[k]+2e-6,'only the measured low lip extends outside the original dais');
   }
  }
 });assert.ok(outside>0,'the test exercises actual decoded overhangs');
});

test('both native sites stop the Marine at the low lips without filling the volume above them',()=>{
 for(const id of ['homage-derelict','homage-derelict-rpg']){
  const site=createMissionSite(missionById(id),2179),pose=site.decor.find(q=>q.id==='derelict_pilot');
  const lips=site.boxes.filter(b=>b.id.includes('pilot-base-lip'));assert.equal(lips.length,2);
  for(const sign of [-1,1]){
   const start=[pose.x+sign*2.2,.05,pose.z+.1],end={x:pose.x+sign*1.68,z:pose.z+.1},a={x:start[0],z:start[2]};
   const stopped=moveBody(start,[-sign*.6,0,0],site.boxes,{radius:.36,height:1.7});assert.equal(stopped.blocked[0],true);
   assert.ok(sign*(stopped.position[0]-pose.x)>=1.702+.36-2e-6);
   assert.equal(clearLine(site,a,end,{y0:.12,y1:.12}),false);
   assert.equal(clearLine(site,a,end,{y0:.4,y1:.4}),true,'the new proxy does not close the open space above the lip');
  }
 }
});

test('the revised sculpture fits both pilot rooms and leaves the real observation target outside its body envelope',()=>{
 for(const id of ['homage-derelict','homage-derelict-rpg']){
  const site=createMissionSite(missionById(id),2179),pose=site.decor.find(q=>q.id==='derelict_pilot');assert.ok(pose);
  const bounds=new T.Box3().setFromObject(scene).translate(new T.Vector3(pose.x,pose.y??0,pose.z));
  const room=site.rooms.find(q=>q.id==='pilot'||q.id==='rpg_mid_pilot');assert.ok(room);
  assert.ok(bounds.min.x>=room.x-5&&bounds.max.x<=room.x+5&&bounds.min.z>=room.z-5&&bounds.max.z<=room.z+5,'sculpture stays inside the existing room footprint');
  assert.ok(bounds.min.y>=-.01&&bounds.max.y<=(room.tall??site.height),'floor and headroom stay valid');
  const i=missionById(id).objectives.findIndex(q=>q.stage==='de_pilot'),point=site.points[i];assert.ok(point);
  assert.ok(bounds.distanceToPoint(new T.Vector3(point.x,1.6,point.z))>.34,'the native survey position retains the Marine body clearance');
 }
});
