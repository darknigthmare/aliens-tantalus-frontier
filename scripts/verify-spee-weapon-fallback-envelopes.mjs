import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {initFigures,loadHumans,buildWeapon,buildHuman,buildHeldArms,animateHuman,animateWeapon,buildSentry} from '../src/spee/rendering/figures.mjs';
import {WEAPON_FALLBACK_ENVELOPES as profiles} from '../src/spee/rendering/weapon-fallback-envelope.mjs';
import {sentryMuzzle,sentryBodyBoxes} from '../src/spee/game/field-sim.mjs';
import {createAboardView} from '../src/spee/rendering/aboard-view.mjs';
import {createGameView} from '../src/spee/rendering/game-view.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {fixtures} from '../src/spee/game/aboard.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {TRAINING} from '../src/spee/game/catalog.mjs';
globalThis.document={createElement(){const c={width:1,height:1},noop=()=>{};c.getContext=()=>new Proxy({canvas:c,measureText:s=>({width:String(s).length*8}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop});return c;}};
initFigures(T);const bytes=id=>readFileSync(new URL('../tools/spee-assets/models/'+id+'.glb',import.meta.url)),doc=id=>{const b=bytes(id);return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
// Declared rest-rig fixture, matching existing pose tests. No machine is registered:
// every runtime gun/sentry below takes the real missing-machine fallback branch.
await loadHumans(T,{urls:{male:'male',female:'female'},parse:async sex=>{const scene=new T.Group();scene.userData.rig=doc('human-'+sex).nodes.find(n=>n.extras?.rig).extras.rig;return {scene};},image:async()=>new T.Texture()});
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),controls=new Map();
for(const id of [...Object.keys(profiles),'ua571c']){const b=bytes(id);controls.set(id,(await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene);}
const box=g=>{g.updateMatrixWorld(true);return new T.Box3().setFromObject(g);},near=(a,b,t=5e-6)=>assert.ok(a.distanceTo(b)<t,`${a.toArray()} vs ${b.toArray()}`);
function surfaceDistance(g,point){g.updateMatrixWorld(true);const triangle=new T.Triangle(),p=new T.Vector3(),v=new T.Vector3(...point);let closest=Infinity;g.traverse(m=>{if(!m.isMesh)return;const a=m.geometry.attributes.position,index=m.geometry.index;for(let i=0;i<(index?.count??a.count);i+=3){for(const [k,out]of [[0,triangle.a],[1,triangle.b],[2,triangle.c]])out.fromBufferAttribute(a,index?index.getX(i+k):i+k).applyMatrix4(m.matrixWorld);closest=Math.min(closest,triangle.closestPointToPoint(v,p).distanceTo(v));}});return closest;}

for(const id of Object.keys(profiles))test(id+': missing-file fallback matches independently decoded game envelope at unit scale and keeps explicit approximation status',()=>{
 const g=buildWeapon(id),actual=box(g),control=box(controls.get(id));near(actual.min,control.min);near(actual.max,control.max);near(g.scale,new T.Vector3(1,1,1));assert.equal(g.userData.shapeStatus,'APPROXIMATE_FALLBACK');assert.equal(g.userData.envelopeSourceSha256,createHash('sha256').update(bytes(id)).digest('hex'));
 for(const name of ['grip','fore','muzzle']){const point=g.userData[name];assert.ok(point?.every(Number.isFinite));assert.ok(actual.clone().expandByScalar(.025).containsPoint(new T.Vector3(...point)),name+' stays in the authored envelope');assert.ok(surfaceDistance(g,point)<.06,name+' stays near its actual approximate surface');}
 const other=buildWeapon(id),before=box(other).clone(),first=[],second=[];g.traverse(m=>{if(m.isMesh)first.push(m.geometry);});other.traverse(m=>{if(m.isMesh)second.push(m.geometry);});assert.equal(first.length,second.length);assert.ok(first.every((geo,i)=>geo!==second[i]),'instances own their calibrated buffers');let released=0;for(const geo of new Set(first))geo.addEventListener('dispose',()=>released++);g.userData.dispose();g.userData.dispose();assert.equal(released,new Set(first).size);near(box(other).min,before.min);near(box(other).max,before.max);other.userData.dispose();
});

for(const sex of ['male','female'])for(const id of Object.keys(profiles))test(id+': '+sex+' fallback palms and barrel remain attached through FPS/TPS and pump poses without stretching arms',()=>{
 const h=buildHuman({outfit:'marine',weapon:id,sex,seed:0}),w=h.weapon,F=h.fit,palm=i=>new T.Vector3((i?-1:1)*Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(h.arms[i].hand.matrixWorld),lengths=h.arms.map(a=>[a.la,a.lb]);
 for(const aim of [0,1])for(const crouch of [false,true])for(const pitch of [-.6,0,.6])for(const age of [Infinity,.38]){for(let frame=0;frame<30;frame++)animateHuman(h,1/60,{aim,crouch,pitch,shotAge:age,grenadeAge:id==='m41a_pulse_rifle'?age:Infinity});h.root.updateMatrixWorld(true);const shift=animateWeapon(w,age,id==='m41a_pulse_rifle'?age:Infinity);
  near(palm(0),new T.Vector3(...w.userData.grip).applyMatrix4(w.matrixWorld),.001);near(palm(1),new T.Vector3(w.userData.fore[0],w.userData.fore[1],w.userData.fore[2]+shift).applyMatrix4(w.matrixWorld),.001);
  for(const [i,a]of h.arms.entries()){assert.ok(Math.abs(a.a.position.distanceTo(a.b.position)-lengths[i][0])<2e-6);assert.ok(Math.abs(a.b.position.distanceTo(a.end)-lengths[i][1])<2e-6);}h.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
 }
 const arms=buildHeldArms(w.userData,{sex}),root=new T.Group();root.add(arms);const fire=new T.Vector3(...w.userData.muzzle);assert.ok(fire.toArray().every(Number.isFinite));
 for(const shift of [0,-.075,0]){arms.userData.pump?.(shift);root.updateMatrixWorld(true);for(const [i,a]of arms.children.entries()){const hand=a.getObjectByName(i?'handL':'handR'),at=new T.Vector3((i?-1:1)*Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(hand.matrixWorld),target=new T.Vector3(...(i?w.userData.fore:w.userData.grip));if(i)target.z+=shift;near(at,target,.001);}}
 w.userData.dispose();
});

test('UA571 missing-file approximation shares native game envelope, head pivot, muzzle and body containment through aim poses',()=>{
 const g=buildSentry(),source=box(controls.get('ua571c'));near(box(g).min,source.min);near(box(g).max,source.max);assert.equal(g.userData.shapeStatus,'APPROXIMATE_FALLBACK');
 for(const yaw of [-1.4,0,2])for(const offset of [-1.2,0,1.2])for(const pitch of [-.65,0,.65]){const t={x:2,y:.1,z:4,yaw,aimYaw:yaw+offset,aimPitch:pitch};g.position.set(t.x,t.y,t.z);g.rotation.y=yaw;g.userData.head.rotation.set(-pitch,offset,0,'YXZ');g.updateMatrixWorld(true);near(g.userData.muzzle.getWorldPosition(new T.Vector3()),new T.Vector3(...sentryMuzzle(t)));const bounds=sentryBodyBoxes(t),v=new T.Vector3();g.traverse(m=>{if(!m.isMesh)return;for(let i=0;i<m.geometry.attributes.position.count;i++){v.fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld);assert.ok(bounds.some(b=>v.toArray().every((n,k)=>n>=b.min[k]-2e-6&&n<=b.max[k]+2e-6)));}});}
});

function watchGeometry(root,exclude=new Set()){const all=new Set();root.traverse(o=>{if(o.isMesh&&!exclude.has(o.geometry))all.add(o.geometry);});let disposed=0;for(const geo of all)geo.addEventListener('dispose',()=>disposed++);return {all,get disposed(){return disposed;}};}
test('real hub view disposal releases all owned fallback weapons and keeps shared material resources alive',()=>{
 const c=createCareer({name:'Lifecycle'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);const v=createAboardView(T,'C',{fixtures:fixtures('C',c),facts:()=>({state:'racked'}),plate:()=>null,quality:0}),owned=[];let materialDisposals=0;const mats=new Set();
 for(const id of Object.keys(profiles)){const g=v.root.getObjectByName(id);assert.ok(g?.userData.dispose,id);owned.push(watchGeometry(g));g.traverse(o=>{if(o.isMesh)mats.add(o.material);});}
 for(const m of mats)m.addEventListener('dispose',()=>materialDisposals++);v.dispose();for(const r of owned)assert.equal(r.disposed,r.all.size);assert.equal(materialDisposals,0,'cached weapon materials remain shared and alive');
 const again=buildWeapon('m41a_pulse_rifle');near(box(again).min,box(controls.get('m41a_pulse_rifle')).min);again.userData.dispose();
});

test('real view switches, TPS eviction and mission teardown release owned fallbacks without disposing a shared sentry cache',()=>{
 const op=createFieldOperation({mission:{...TRAINING[0],threat:{merc:1},weapons:undefined},seed:7,squad:[]});op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.indoor=false;for(const e of op.enemies)e.hp=0;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.6,.01,100);scene.add(camera);const stage={ambient:new T.AmbientLight(0xffffff,1),sun:null,air:{lights:[],sky:null},update(){},reflect(){},dispose(){}},v=createGameView(T,scene,camera,op.site,{op,stage,quality:0});
 v.update(.05,{time:0});const fps=camera.getObjectByName('player-held').getObjectByName('m41a_pulse_rifle');let ledGeometry;fps.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry')ledGeometry=o.geometry;});assert.ok(ledGeometry,'the view adds its shared live LED overlay');let ledDisposed=0;ledGeometry.addEventListener('dispose',()=>ledDisposed++);const rifle=watchGeometry(fps,new Set([ledGeometry]));assert.ok(rifle.all.size>50);op.arsenal.equipWeapon('m37a2_shotgun');v.update(.05,{time:.05});assert.equal(rifle.disposed,rifle.all.size,'native weapon change releases the old FPS geometry');assert.equal(ledDisposed,0,'live LED is reused by this view');
 v.update(.05,{time:.1,third:true});const actor=watchGeometry(scene.getObjectByName('player-body').getObjectByName('m37a2_shotgun'));v.update(.05,{time:.15,third:false});assert.equal(actor.disposed,actor.all.size,'TPS actor eviction releases its separate weapon buffers');
 op.turrets.push({id:'sentry-lifecycle',x:4,y:0,z:4,yaw:0,aimYaw:0,aimPitch:0,rounds:500,cool:0,enabled:false,firing:0});v.update(.05,{time:.2});const turretRoot=v.root.getObjectByName('ua571c'),flashGeometry=turretRoot.getObjectByName('ua571-muzzle-flash').geometry;let flashDisposed=0;flashGeometry.addEventListener('dispose',()=>flashDisposed++);const turret=watchGeometry(turretRoot,new Set([flashGeometry]));op.turrets.length=0;v.update(.05,{time:.25});assert.equal(turret.disposed,0,'UA primitive geometry belongs to the existing shared G cache');
 op.turrets.push({id:'sentry-live-teardown',x:4,y:0,z:4,yaw:0,aimYaw:0,aimPitch:0,rounds:500,cool:0,enabled:false,firing:0});v.update(.05,{time:.3,third:true});const liveActor=watchGeometry(scene.getObjectByName('player-body').getObjectByName('m37a2_shotgun'));const held=watchGeometry(camera.getObjectByName('player-held').getObjectByName('m37a2_shotgun'));v.dispose();assert.equal(liveActor.disposed,liveActor.all.size,'live TPS weapon ownership is released exactly once at mission teardown');assert.equal(held.disposed,held.all.size,'mission teardown releases the remaining FPS buffers');assert.equal(turret.disposed,0);assert.equal(ledDisposed,1,'live LED belongs to view teardown');assert.ok(flashDisposed>=1,'view-owned muzzle flash is released during teardown');const next=buildSentry(),cache=new Set();next.traverse(o=>{if(o.isMesh)cache.add(o.geometry);});assert.ok([...turret.all].every(g=>cache.has(g)),'future sentries reuse the same live shared geometry');
});
