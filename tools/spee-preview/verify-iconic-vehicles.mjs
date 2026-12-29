import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {auditUd4lCargo,trianglesIntersect,sweptContacts} from './audit-ud4l-cargo-clearance.mjs';
import {initFigures,loadMachines,buildApc,animateApc,buildDropship,animateDropship} from '../../src/spee/rendering/figures.mjs';

initFigures(T);
// Capture the real missing-file path before loading the shipped binary meshes.
const fallback={m577:buildApc(),ud4l:buildDropship()};
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),docs={};
await loadMachines(T,{urls:{m577:'m577',ud4l:'ud4l',ud4l_hold:'ud4l_hold'},parse:async id=>{
 const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));
 docs[id]=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const shipped={m577:buildApc(),ud4l:buildDropship()};
const bounds=o=>{o.updateMatrixWorld(true);return new T.Box3().setFromObject(o,true);};
const triangles=o=>{let n=0;o.traverse(m=>{if(m.isMesh)n+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});return n;};
const settle=(fn,m,state)=>{for(let i=0;i<240;i++)fn(m,1/60,state);m.updateMatrixWorld(true);};
const point=(o,p)=>o.localToWorld(new T.Vector3(...p));
function finite(m){m.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name));}

for(const [kind,models] of [['shipped',shipped],['fallback',fallback]])test(`${kind} M577: four metric wheel pivots, independent turrets and a sliding aperture`,()=>{
 const m=models.m577,u=m.userData,box=bounds(m),size=box.getSize(new T.Vector3());
 assert.ok(size.x>2.9&&size.x<3.4&&size.z>7&&size.z<7.7,`${kind} project envelope ${size.toArray()}`);
 assert.equal(u.wheels.length,4);assert.ok(u.front&&u.turret&&u.door);assert.equal(u.radius,.66);
 for(const w of u.wheels){assert.ok(Math.abs(Math.abs(w.position.x)-1.22)<.00001);assert.ok(Math.abs(w.position.y-.66)<.00001);assert.ok(Math.abs(Math.abs(w.position.z)-2.15)<.00001);const p=w.position.clone();w.rotation.x=1.2;bounds(m);assert.ok(p.distanceTo(w.position)<1e-8,'wheel spins around its axle');}
 const hull=m.getObjectByName('hull'),hullMatrix=hull?.matrixWorld.clone(),pivot=u.turret.position.clone();u.turret.rotation.y=.8;bounds(m);assert.ok(u.turret.position.distanceTo(pivot)<1e-8);if(hull)assert.ok(hull.matrixWorld.equals(hullMatrix));
 const ray=new T.Raycaster(new T.Vector3(-2,1.05,.55),new T.Vector3(1,0,0));
 settle(animateApc,m,{doorOpen:false});const closed=ray.intersectObject(m,true)[0];assert.ok(closed&&closed.distance<.6,'closed leaf covers the actual aperture');
 settle(animateApc,m,{doorOpen:true});const open=ray.intersectObject(m,true)[0];assert.ok(!open||open.distance>2.4,`open aperture ray ${open?.distance}`);assert.ok(u.door.position.z< -1.079&&u.door.rotation.y===0,'leaf translates aft without swinging');
 settle(animateApc,m,{doorOpen:false});assert.ok(Math.abs(u.door.position.z-.22)<.00001);finite(m);
});

for(const [kind,models] of [['shipped',shipped],['fallback',fallback]])test(`${kind} UD-4L: ventral platform lift, telescopic rods and three independent skids`,()=>{
 const m=models.ud4l,u=m.userData,size=bounds(m).getSize(new T.Vector3());
 assert.ok(size.x>12&&size.x<13.2&&size.z>23&&size.z<27&&size.y>6.4&&size.y<8.5,`${kind} project envelope ${size.toArray()}`);
 assert.equal(u.gear.length,3);assert.equal(u.pistons.length,4);for(const n of ['wing_l','wing_r','pod_l','pod_r'])assert.ok(m.getObjectByName(n));
 const rest=bounds(u.ramp),rodTops=u.pistons.map(p=>point(p,[0,0,0])),skidPoints=u.gear.map(p=>point(p,[0,-1.7,0]));
 assert.ok(rest.min.y<.2&&rest.max.z>3,'landed forward belly ramp');
 settle(animateDropship,m,{rampOpen:false,gearDown:false});const raised=bounds(u.ramp);
 assert.ok(raised.min.y>1.9&&raised.max.y<2.3,`raised load platform ${raised.min.y}..${raised.max.y}`);
 assert.ok(raised.max.z>4.5&&raised.min.z< -4.4,'platform remains underneath the hold');
 u.pistons.forEach((p,i)=>{assert.ok(point(p,[0,0,0]).distanceTo(rodTops[i])<1e-8,'fixed upper rod pivot');assert.ok(p.scale.y>.35&&p.scale.y<.8,'real piston remains connected to raised platform');});
 u.gear.forEach((p,i)=>{assert.ok(point(p,[0,-1.7,0]).distanceTo(skidPoints[i])>1.4,'skid moves with its articulated leg');const pad=p.getObjectByName(p.name.replace('gear','pad'));assert.ok(pad&&pad.parent===p);assert.ok(Math.abs(p.rotation.x+pad.rotation.x)<1e-8,'ankle keeps the landing pad level');assert.ok(bounds(pad).min.y>1.1,'stowed pad clears the ground');});
 settle(animateDropship,m);const restored=bounds(u.ramp);assert.ok(restored.min.distanceTo(rest.min)<.0001&&restored.max.distanceTo(rest.max)<.0001,'landed defaults restore rest pose');finite(m);
});

test('shipped vehicle files are decoded compressed GLBs with substantial moving geometry',()=>{
 for(const id of ['m577','ud4l']){assert.ok(docs[id].extensionsRequired.includes('EXT_meshopt_compression'));assert.ok(triangles(shipped[id])>40000);}
 for(const x of [-1,1]){const hit=new T.Raycaster(new T.Vector3(x*2.925,4.53,.8),new T.Vector3(0,0,1)).intersectObject(shipped.ud4l,true)[0];assert.ok(hit&&hit.point.z>1.3&&hit.point.z<1.46,'nacelle exhaust has a recessed open throat');}
 assert.ok(triangles(shipped.m577.userData.door)>100);
 for(const p of shipped.ud4l.userData.gear)assert.ok(triangles(p)>500);
 for(const p of shipped.ud4l.userData.pistons)assert.ok(triangles(p)>20);
});


test('cargo collision audit separates coplanar triangles despite overlapping bounding boxes',()=>{
 const a=[[0,0,0],[2,0,0],[0,2,0]];
 assert.equal(trianglesIntersect(a,[[1.5,1.5,0],[3,1.5,0],[1.5,3,0]]),false);
 assert.equal(trianglesIntersect(a,[[.25,.25,0],[1,.25,0],[.25,1,0]]),true);
 assert.equal(trianglesIntersect(a,[[.25,.25,.01],[1,.25,.01],[.25,1,.01]]),false);
});
test('cargo collision audit detects crossing triangles and boundary contact',()=>{
 const a=[[0,0,0],[2,0,0],[0,2,0]];
 assert.equal(trianglesIntersect(a,[[.5,.5,-1],[.5,.5,1],[1,.5,0]]),true);
 assert.equal(trianglesIntersect(a,[[2,0,0],[3,0,0],[2,-1,0]]),true);
 assert.equal(trianglesIntersect(a,[[2.01,0,0],[3,0,0],[2.01,-1,0]]),false);
});
test('cargo report measures full-scale delivered meshes and explicitly distinguishes audit success from cargo capacity',async t=>{
 const r=await auditUd4lCargo();
 assert.ok(r.geometry.apc.size[0]>3.18&&r.geometry.apc.size[2]>7.42);
 assert.deepEqual(r.interior.alignment.scale,[1,1,1]);assert.equal(r.exterior.wheels.length,4);assert.equal(r.exterior.cavityWidthProbes.length,5);
 assert.equal(r.interior.contacts.trianglePairs,0);assert.equal(r.exterior.contacts.trianglePairs,0);assert.equal(r.cargoFitValidated,true,'the full-scale body and turret pass the conservative reversible path');assert.equal(r.path.obstructedIntervals,0);assert.equal(r.path.unsupportedPoses,0);assert.ok(r.path.sweptIntervals>50);assert.ok(r.exterior.wheels.every(w=>w.supported&&w.surface==='platform'));assert.ok(r.exterior.cavityWidthProbes.every(p=>p.width>4));assert.deepEqual(r.interior.alignment.translation,[0,0,0]);
 assert.equal(r.status,r.blockers.length?'BLOCKED':'GEOMETRY_CLEAR');
 if(r.blockers.length){assert.ok(r.blockers.every(b=>typeof b.code==='string'));t.diagnostic(`CARGO CAPACITY ${r.status}: ${r.blockers.map(b=>b.code).join(', ')}`);}
});


test('conservative cargo sweep detects a thin obstruction between clear endpoint poses',()=>{
 const t={points:[[-2,0,0],[2,0,0],[0,2,0]],min:[-2,0,0],max:[2,2,0],part:'declared-plane',slot:'steel'},a=new T.Box3(new T.Vector3(-.2,.2,-2),new T.Vector3(.2,.8,-1)),b=new T.Box3(new T.Vector3(-.2,.2,1),new T.Vector3(.2,.8,2));
 assert.equal(sweptContacts([t],a).blocked,false);assert.equal(sweptContacts([t],b).blocked,false);assert.equal(sweptContacts([t],a.clone().union(b)).blocked,true);assert.equal(sweptContacts([t],a.clone().translate(new T.Vector3(5,0,0)).union(b.clone().translate(new T.Vector3(5,0,0)))).blocked,false);
});

test('shipped UD-4L includes its full-scale registered liner without a duplicate platform',()=>{const m=shipped.ud4l,h=m.getObjectByName('ud4l_hold');assert.ok(h&&h.getObjectByName('hold'));assert.deepEqual(h.scale.toArray(),[1,1,1]);assert.deepEqual(h.position.toArray(),[0,0,0]);assert.equal(h.getObjectByName('ramp'),undefined);assert.equal(m.getObjectByName('cockpit_frame').userData.cockpitScale.join(), '1,1,1');});
