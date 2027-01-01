import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildWeapon,buildSentry} from '../../src/spee/rendering/figures.mjs';
import {SENTRY_HANDLING,sentryMuzzle} from '../../src/spee/game/field-sim.mjs';

initFigures(T);
const fallbackTracker=buildWeapon('m314_motion_tracker'),fallbackSentry=buildSentry();
const ids=['m314_motion_tracker','ua571c'],loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const docs=new Map();
await loadMachines(T,{urls:Object.fromEntries(ids.map(id=>[id,id])),parse:async id=>{
 const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));
 docs.set(id,JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))));
 return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const near=(a,b,tolerance=.00005)=>assert.ok(a.distanceTo(b)<tolerance,`${a.toArray()} differs from ${b.toArray()}`);
const vertices=g=>{let n=0;g.traverse(m=>{if(m.isMesh)n+=m.geometry.attributes.position.count;});return n;};

test('M314 fallback remains a tracker with its own screen and hand contacts',()=>{
 assert.equal(fallbackTracker.name,'m314_motion_tracker');assert.equal(fallbackTracker.userData.tracker,true);
 assert.ok(fallbackTracker.getObjectByName('monitor'));assert.ok(fallbackTracker.getObjectByName('screen'));
 assert.equal(fallbackTracker.userData.muzzle,undefined);assert.equal(fallbackTracker.userData.grip.length,3);assert.equal(fallbackTracker.userData.fore.length,3);
});
test('M314 uses the shipped compressed casing, monitor, glass and trigger at their preserved pivots',()=>{
 const g=buildWeapon('m314_motion_tracker'),doc=docs.get('m314_motion_tracker');
 assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'));assert.ok(vertices(g)>8000,'actual detailed GLB, not fallback');
 assert.equal(g.userData.tracker,true);for(const n of ['body','monitor','screen','trigger'])assert.ok(g.getObjectByName(n),n);
 near(g.getObjectByName('monitor').position,new T.Vector3(-.0535,-.08528,.1326));near(g.getObjectByName('trigger').position,new T.Vector3(0,.00312,.0234));
 near(new T.Vector3(...g.userData.handle),new T.Vector3(0,-.0416,-.0052));
 near(new T.Vector3(...g.userData.grip),new T.Vector3(-.02461,-.07497,.02391));
 near(new T.Vector3(...g.userData.fore),new T.Vector3(0,-.20436,.10816));
});
test('M314 display contract fits the real glass and faces its rearward viewing side',()=>{
 const g=buildWeapon('m314_motion_tracker'),u=g.userData.screen,glass=new T.Box3().setFromObject(g.getObjectByName('screen')),size=glass.getSize(new T.Vector3());
 assert.ok(Math.abs(size.x-u.width)<.0001);assert.ok(Math.abs(size.y-u.height)<.0001);
 assert.ok(Math.abs(u.position[0]-glass.getCenter(new T.Vector3()).x)<.0001);assert.ok(Math.abs(u.position[1]-glass.getCenter(new T.Vector3()).y)<.0001);
 assert.ok(u.position[2]<glass.min.z,'display lies in front of the curved glass toward -Z');
 const normal=new T.Vector3(0,0,1).applyEuler(new T.Euler(...u.rotation));near(normal,new T.Vector3(0,0,-1));
});
test('UA571 real yaw head carries its functional markers while the slotted stand and battery stay fixed',()=>{
 const g=buildSentry(),{head,barrelPivot,muzzle,sensor}=g.userData,stand=g.getObjectByName('stand');
 assert.ok(docs.get('ua571c').extensionsRequired.includes('EXT_meshopt_compression'));assert.ok(vertices(g)>4000,'actual GLB, not fallback');
 for(const marker of [barrelPivot,muzzle,sensor])assert.equal(marker.parent,head);
 near(head.position,new T.Vector3(0,.62,0));near(muzzle.position,new T.Vector3(-.105,.37,.54));near(barrelPivot.position,new T.Vector3(-.105,.37,.1));
 g.updateMatrixWorld(true);const standBefore=stand.matrixWorld.clone(),before=muzzle.getWorldPosition(new T.Vector3());near(before,new T.Vector3(-.105,.99,.54));
 head.rotation.y=Math.PI/2;g.updateMatrixWorld(true);assert.deepEqual(stand.matrixWorld.elements,standBefore.elements);
 assert.ok(muzzle.getWorldPosition(new T.Vector3()).distanceTo(before)>.5,'only the head traverses');
});
test('UA571 support has two physically open rear outriggers and floor contact pads',()=>{
 const g=buildSentry(),stand=g.getObjectByName('stand'),box=new T.Box3().setFromObject(stand);
 assert.ok(box.min.y>=-.0001&&box.min.y<.001,'rectangular pads contact floor');
 for(const side of [-1,1]){
  const start=new T.Vector3(side*.025,.155,.23),end=new T.Vector3(side*.34,.018,-.36),direction=end.clone().sub(start),point=start.clone().addScaledVector(direction,.28);
  const normal=new T.Vector3(direction.z,0,-direction.x).normalize(),ray=new T.Raycaster(point.clone().addScaledVector(normal,.018),normal.clone().negate(),0,.036);
  assert.equal(ray.intersectObject(stand,true).length,0,`open slot ${side}`);
  const web=start.clone().addScaledVector(direction,.425),solid=new T.Raycaster(web.clone().addScaledVector(normal,.018),normal.clone().negate(),0,.036);
  assert.ok(solid.intersectObject(stand,true).length>0,`solid crosspiece ${side}`);
 }
 for(const model of [g,fallbackSentry])model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),'finite transforms'));
});

test('UA571 renderer gimbal and simulation rays share the shipped muzzle at all checked headings and elevations',()=>{
 for(const yaw of [-2.8,0,2.8])for(const offset of [-.8,0,.8])for(const pitch of [-.5,0,.5]){
  const t={x:4,y:1.2,z:-3,yaw,aimYaw:yaw+offset,aimPitch:pitch},g=buildSentry(),head=g.userData.head;
  g.position.set(t.x,t.y,t.z);g.rotation.y=yaw;head.rotation.set(-pitch,offset,0,'YXZ');g.updateMatrixWorld(true);
  near(g.userData.muzzle.getWorldPosition(new T.Vector3()),new T.Vector3(...sentryMuzzle(t)),.000001);
  assert.equal(SENTRY_HANDLING.pivot,head.position.y>0?Math.round(head.position.y*100)/100:0);
 }
});
