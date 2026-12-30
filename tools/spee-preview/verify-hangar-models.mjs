import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildApc,buildDropship,buildLoader} from '../../src/spee/rendering/figures.mjs';
import {buildMachine} from '../../src/spee/rendering/machine-models.mjs';
import {MISSIONS} from '../../src/spee/game/catalog.mjs';
import {surveyMissions} from '../../src/spee/game/survey.mjs';
import {OUTPOSTS,outpostMission} from '../../src/spee/game/outposts.mjs';
import {approachLandingPoint} from '../../src/spee/game/approach.mjs';
import {createApproach} from '../../src/spee/game/approach.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
import {createDropshipFlightView} from '../../src/spee/rendering/dropship-flight-view.mjs';
import {createSiteView} from '../../src/spee/rendering/site-view.mjs';
import {createHubSite,createMissionSite,createNav,SURFACE_LANDING} from '../../src/spee/game/site.mjs';
import {HANGAR_C,HANGAR_MODEL_PARTS,HANGAR_CARGO_APC_POSE,HANGAR_CARGO_VOIDS,parkedVehicleBoxes} from '../../src/spee/game/aboard-plan.mjs';
import {moveBody} from '../../src/spee/core/collision.mjs';

// Actual shipped machine meshes; the canvas used for material generation is a declared Node double, no pixels are rendered.
globalThis.document={createElement(type){assert.equal(type,'canvas');const c={width:1,height:1},noop=()=>{},data=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),ctx=new Proxy({canvas:c,measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:data,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});c.getContext=()=>ctx;return c;}};
initFigures(T);const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
await loadMachines(T,{urls:{m577:'m577',ud4l:'ud4l',ud4l_hold:'ud4l_hold',p5000:'p5000',sulaco_dropship_crane:'sulaco_dropship_crane'},parse:async id=>{const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}});
const models={m577:buildApc(),ud4l:buildDropship(),sulaco_dropship_crane:buildMachine('sulaco_dropship_crane')},box=o=>{o.updateMatrixWorld(true);return new T.Box3().setFromObject(o,true);};
function placed(site=createHubSite('C')){const scene=new T.Scene(),view=createSiteView(T,scene,site,{quality:0,renderer:null});scene.updateMatrixWorld(true);return {site,scene,view,models:site.deck==='C'?{m577:view.root.userData.hangarVehicles.apc,ud4l:view.root.userData.hangarVehicles.dropship,p5000:view.root.userData.hangarVehicles.loader}:{ud4l:view.root.userData.arrivalDropship}};}
function triangleBoxContacts(model,obstacles){
 const counts={},tri=new T.Triangle(),v=[tri.a,tri.b,tri.c];model.updateMatrixWorld(true);let checked=0;
 model.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,I=g.index,localBox=new T.Box3().setFromObject(o,true),near=obstacles.filter(b=>localBox.intersectsBox(b.box));if(!near.length)return;
  for(let i=0;i<(I?.count??p.count);i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,I?I.getX(i+j):i+j).applyMatrix4(o.matrixWorld);checked++;for(const b of near)if(b.box.intersectsTriangle(tri))counts[b.id]=(counts[b.id]??0)+1;}
 });return {checked,counts};
}

test('parked-machine collision parts follow the actual rest-pose GLB geometry at scale one',()=>{
 for(const [id,m] of Object.entries(models)){
  const measured=m.children.map(p=>({p,b:box(p)})).filter(q=>!q.b.isEmpty()),rows=HANGAR_MODEL_PARTS[id];assert.equal(rows.length,measured.length,`${id}: every real top-level assembly has a proxy`);assert.ok(rows.length>=(id==='sulaco_dropship_crane'?3:8));
  for(const [part,...a] of rows){const {b}=measured.find(q=>q.p.name===part)??{};assert.ok(b,`${id}/${part}`);for(let i=0;i<3;i++){assert.ok(a[i]<=b.min.getComponent(i)+.000001,`${id}/${part}: lower bound contains geometry`);assert.ok(a[i+3]>=b.max.getComponent(i)-.000001,`${id}/${part}: upper bound contains geometry`);assert.ok(Math.abs(a[i]-b.min.getComponent(i))<.00003&&Math.abs(a[i+3]-b.max.getComponent(i))<.00003,'proxy is a measured per-part envelope, not an arbitrary obstacle');}}
 }
});

test('the real site view instantiates full-size APC and dropship clear of the physical architecture, furniture and ceiling',()=>{
 const f=placed();try{
  for(const [id,m] of Object.entries(f.models)){
   assert.deepEqual(m.scale.toArray(),[1,1,1]);const at=id==='m577'?HANGAR_C.apc:id==='p5000'?HANGAR_C.loader:HANGAR_C.ship;assert.ok(Math.hypot(m.position.x-at.x,m.position.z-at.z)<1e-9);assert.equal(m.rotation.y,at.yaw);
   const b=box(m);assert.ok(b.min.x>f.site.bounds.minX+.3&&b.max.x<f.site.bounds.maxX-.3);assert.ok(b.min.z>5.3&&b.max.z<44.7);assert.ok(b.max.y<f.site.height-.46,'craft clears ceiling beams and ducts');
   const obstacles=f.site.boxes.filter(b=>!b.id.startsWith(`hangar:${id}`)).map(b=>({id:b.id,box:new T.Box3(new T.Vector3(...b.min),new T.Vector3(...b.max)).expandByScalar(-.0001)}));
   for(const r of f.site.rooms)obstacles.push({id:`ceiling:${r.id}`,box:new T.Box3(new T.Vector3(r.x-5,f.site.height-.46,r.z-5),new T.Vector3(r.x+5,f.site.height+.3,r.z+5))});
   const report=triangleBoxContacts(m,obstacles);assert.deepEqual(report.counts,{},`${id}: actual transformed triangles intersect a physical solid`);console.log('HANGAR GLB',id,JSON.stringify({min:b.min.toArray(),max:b.max.toArray(),triangleCandidates:report.checked,contacts:report.counts}));
  }
 }finally{f.view.dispose();}
});

test('the real deployed wings leave reachable standing room underneath, while the actual landing feet remain solid',()=>{
 const f=placed();try{
  const craft=f.models.ud4l,nav=createNav(f.site),field=nav.field(f.site.spawn.x,f.site.spawn.z),ray=new T.Raycaster(),up=new T.Vector3(0,1,0),samples=[];
  for(const name of ['wing_l','wing_r']){
   const wing=craft.getObjectByName(name);assert.ok(wing,name);const b=box(wing);let found=null;
   for(let z=b.min.z+.15;z<b.max.z-.15&&!found;z+=.2)for(let x=b.min.x+.15;x<b.max.x-.15&&!found;x+=.2){if(!nav.free(nav.cell(x,z))||field[nav.cell(x,z)]<0)continue;ray.set(new T.Vector3(x,.05,z),up);const h=ray.intersectObject(wing,true)[0];if(!h||h.point.y<1.95)continue;const q=moveBody([x-.05,.05,z],[.1,0,0],f.site.boxes,{radius:.34,height:1.75});if(q.blocked[0])continue;found={x,z,underside:h.point.y};}
   assert.ok(found,`${name} has a real ray-hit above a reachable standing actor`);samples.push({wing:name,...found});
  }
  const feet=f.site.boxes.filter(b=>/^hangar:ud4l:gear/.test(b.id));assert.equal(feet.length,3);for(const b of feet){const x=(b.min[0]+b.max[0])/2,z=(b.min[2]+b.max[2])/2;assert.equal(nav.free(nav.cell(x,z)),false,`${b.id} is not ghost geometry`);}
  console.log('HANGAR UNDER-WING CLEARANCE',JSON.stringify(samples));
 }finally{f.view.dispose();}
});


test('the Sulaco stages its actual full-size dropship behind the encounter, clear of walls and working props',()=>{
 const f=placed(createMissionSite(MISSIONS.find(m=>m.id==='archive-sulaco'),77));try{
  const ship=f.models.ud4l,b=box(ship);assert.deepEqual(ship.scale.toArray(),[1,1,1]);assert.ok(b.min.x>f.site.bounds.minX+.3&&b.max.x<f.site.bounds.maxX-.3);assert.ok(b.min.z>19&&b.max.z<f.site.bounds.maxZ-.3);assert.ok(b.max.y<f.site.height-.46);
  const obstacles=f.site.boxes.filter(b=>!b.id.startsWith('sulaco:ud4l:')).map(b=>({id:b.id,box:new T.Box3(new T.Vector3(...b.min),new T.Vector3(...b.max)).expandByScalar(-.0001)}));const report=triangleBoxContacts(ship,obstacles);assert.deepEqual(report.counts,{},'transformed ship triangles stay clear of physical scenery');
  console.log('SULACO REAR APRON',JSON.stringify({shipMin:b.min.toArray(),shipMax:b.max.toArray(),checked:report.checked,contacts:report.counts,crane:f.site.crane}));
 }finally{f.view.dispose();}
});


test('collision proxies preserve a measured empty cargo opening and do not invent a solid wall around the full-scale APC',()=>{
 const ship=models.ud4l,cavities=HANGAR_CARGO_VOIDS.map((q,i)=>({id:`cargo-void:${i}`,box:new T.Box3(new T.Vector3(...q.min),new T.Vector3(...q.max)).expandByScalar(-.0001)}));
 for(const name of ['hull','ud4l_hold']){const part=ship.getObjectByName(name);assert.ok(part,name);assert.deepEqual(triangleBoxContacts(part,cavities).counts,{},'proxy subtraction may not remove any actual model triangle');}
 assert.equal(cavities.length,8);const carried=models.m577.clone();carried.position.fromArray(HANGAR_CARGO_APC_POSE.translation);carried.rotation.x=HANGAR_CARGO_APC_POSE.pitch;assert.deepEqual(carried.scale.toArray(),[1,1,1]);
 const obstacles=parkedVehicleBoxes('ud4l',{x:0,z:0,yaw:0}).map(b=>({id:b.id,box:new T.Box3(new T.Vector3(...b.min),new T.Vector3(...b.max)).expandByScalar(-.0001)}));assert.deepEqual(triangleBoxContacts(carried,obstacles).counts,{},'per-part proxies do not fill the loaded APC envelope');
});

const surfaceMissions=[...MISSIONS.filter(m=>m.env==='surface'&&!m.decks&&m.id!=='homage-hadley'),...surveyMissions(),...OUTPOSTS.flatMap(q=>['take','defend'].map(mode=>outpostMission(q.id,mode)))];
test('an accepted off-axis landing keeps the real exterior pose through field rendering and checkpoint reconstruction',()=>{
 const mission=MISSIONS.find(m=>m.id==='ch09-solstice-outpost');
 for(const x of [-10,10]){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),cockpit=new T.Group(),site=createMissionSite(mission,2179),sim=createApproach({wind:0}),flight=createDropshipFlightView(T,scene,camera,cockpit,approachLandingPoint(site));
  Object.assign(sim.state,{range:.05,speed:4,x,vx:0});sim.step(.05);assert.equal(sim.state.result.quality,'clean');flight.update(.05,sim.state,{third:true});const expected=flight.root.position.clone(),landingPose={x:expected.x,y:expected.y,z:expected.z},op=createFieldOperation({mission,seed:2179,landingPose});
  for(const field of [op,createFieldOperation({mission,resume:op.checkpoint()})]){const rendered=placed(field.site);try{const exterior=rendered.view.root.userData.arrivalDropship;assert.ok(exterior);assert.ok(exterior.position.distanceTo(expected)<1e-8,'the parked GLB must not jump to the nominal pad');assert.deepEqual(exterior.scale.toArray(),[1,1,1]);}finally{rendered.view.dispose();}}
  flight.dispose();
 }
});
test('all generated surface and fortified-post arrivals contain the actual airframe, support every real landing pad and keep props clear',()=>{
 const ship=models.ud4l.clone();ship.position.set(SURFACE_LANDING.x,0,SURFACE_LANDING.z);const bounds=box(ship),feet=['pad_l','pad_r','pad_rear'].map(n=>{const p=ship.getObjectByName(n);assert.ok(p,n);return box(p);});let cases=0;
 for(const m of surfaceMissions)for(const seed of [1,77,2179]){
  const site=createMissionSite(m,seed),at=approachLandingPoint(site);assert.deepEqual([at.x,at.z],[SURFACE_LANDING.x,SURFACE_LANDING.z]);assert.ok(Math.abs(at.y)<1e-8);assert.ok(bounds.min.x>site.bounds.minX+.5&&bounds.max.x<site.bounds.maxX-.5&&bounds.min.z>site.bounds.minZ+.5&&bounds.max.z<site.bounds.maxZ-.5,`${m.id}/${seed}: the real full-size craft fits within the mission`);
  for(const foot of feet){assert.ok(Math.abs(foot.min.y)<.001);for(const x of [foot.min.x,foot.max.x])for(const z of [foot.min.z,foot.max.z])assert.ok(Math.abs(site.ground(x,z))<1e-8,`${m.id}/${seed}: every pad corner lies on the level support`);}
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2;assert.ok(Math.abs(site.ground(site.spawn.x+Math.sin(a)*18,site.spawn.z+Math.cos(a)*18))<1e-8,'the eighteen-metre landing clearing remains level');}
  const obstacles=site.boxes.map(b=>({id:b.id,box:new T.Box3(new T.Vector3(...b.min),new T.Vector3(...b.max)).expandByScalar(-.0001)}));assert.deepEqual(triangleBoxContacts(ship,obstacles).counts,{},`${m.id}/${seed}: actual airframe triangles meet no generated prop or boundary`);cases++;
 }
 console.log('SURFACE LANDING',JSON.stringify({cases,anchor:SURFACE_LANDING,airframeMin:bounds.min.toArray(),airframeMax:bounds.max.toArray(),padGroundTolerance:.001}));
});

test('the actual Planet 4 site view shares the new landing pose and keeps rendered conifer crowns out of the airframe',()=>{
 const site=createMissionSite(MISSIONS.find(m=>m.id==='homage-planet4'),77),f=placed(site);try{
  const ship=f.models.ud4l;assert.deepEqual(ship.position.toArray(),[SURFACE_LANDING.x,0,SURFACE_LANDING.z]);assert.deepEqual(ship.scale.toArray(),[1,1,1]);const parts=ship.children.map(box).filter(b=>!b.isEmpty()),trees=site.props.filter(p=>p.kind==='tree').length;assert.ok(trees>30);const matrices=new T.Matrix4(),instance=new T.Matrix4();let checked=0;
  f.view.root.traverse(o=>{if(!o.isInstancedMesh||o.count!==trees)return;o.geometry.computeBoundingBox();for(let i=0;i<o.count;i++){o.getMatrixAt(i,instance);matrices.multiplyMatrices(o.matrixWorld,instance);const envelope=o.geometry.boundingBox.clone().applyMatrix4(matrices).expandByScalar(.2);assert.ok(parts.every(b=>!b.intersectsBox(envelope)),'actual instanced tree crown/trunk, including sway allowance, stays clear');checked++;}});assert.equal(checked,trees*2);
 }finally{f.view.dispose();}
});
