import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildWeapon,buildSentry} from '../../src/spee/rendering/figures.mjs';
import {SENTRY_HANDLING,sentryMuzzle} from '../../src/spee/game/field-sim.mjs';
import {createSentryCommandView} from '../../src/spee/rendering/sentry-command-view.mjs';
import {machineParts} from '../../src/spee/rendering/machine-models.mjs';

initFigures(T);
const fallbackTracker=buildWeapon('m314_motion_tracker'),fallbackSentry=buildSentry();
const ids=['m314_motion_tracker','ua571c','hh_sentry_terminal'],loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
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

function terminalHost(prop={x:0,y:0,z:0,yaw:0}){
 const before=globalThis.document,draws=[],fills=[],context={fillRect(x,y,w,h){fills.push({x,y,w,h,color:this.fillStyle});},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fillText(text,x,y){draws.push({text,x,y,color:this.fillStyle});}};
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>context})};
 try{const own=[],view=createSentryCommandView(T,{id:'terminal-test',prop},own);return {own,view,draws,fills};}
 finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
}
test('sentry terminal loads a single hinged panel and maps one full raster at the preserved physical anchor',()=>{
 const doc=docs.get('hh_sentry_terminal');assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'));
 assert.deepEqual(doc.nodes.map(n=>n.name).sort(),['keyboard','portable_case','single_display','support_adapter']);
 const {view,own}=terminalHost({x:2,y:0,z:3,yaw:Math.PI/2});assert.equal(view.root.userData.model,'hh_sentry_terminal');
 const faces=[];view.root.traverse(m=>{if(m.isMesh&&m.material.name==='sentry-film-configuration')faces.push(m);});assert.equal(faces.length,1);
 view.root.traverse(m=>{if(m.isMesh&&m.material.name!=='sentry-film-configuration'){assert.ok(m.geometry.attributes.color,'packed construction retains authored shading');assert.equal(m.material.vertexColors,true,'construction uses its authored vertex shading');}});
 const face=faces[0],uv=face.geometry.attributes.uv,map=face.material.map;map.updateMatrix();
 const u=[],v=[];for(let i=0;i<uv.count;i++){const p=map.transformUv(new T.Vector2(uv.getX(i),uv.getY(i)));u.push(p.x);v.push(p.y);}
 assert.ok(Math.abs(Math.min(...u))<.00001&&Math.abs(Math.max(...u)-1)<.00001,'one full horizontal image, not a repeated or half screen');
 assert.ok(Math.abs(Math.min(...v))<.00001&&Math.abs(Math.max(...v)-1)<.00001);
 face.geometry.computeBoundingBox();const b=face.geometry.boundingBox,s=b.getSize(new T.Vector3());assert.ok(Math.abs(s.x/Math.hypot(s.y,s.z)-2)<.01,'observed 2:1 raster');
 assert.ok(b.min.y<1.28&&b.max.y>1.28,'the existing interaction height remains inside the raised visible raster');
 const matrix=new T.Matrix4();face.getMatrixAt(0,matrix);near(new T.Vector3().setFromMatrixPosition(matrix),new T.Vector3(2,0,3));
 own.forEach(o=>o.dispose());
});
test('terminal export retains a deep lid and enclosed full-width lower liaison',()=>{
 const part=machineParts('hh_sentry_terminal').find(p=>p.name==='portable_case'),surfaces=part.meshes.filter(m=>m.slot==='casing'),upper=[];
 for(const {geo} of surfaces){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i).add(part.pos);if(v.y>1.2)upper.push(v);}}
 assert.ok(Math.max(...upper.map(v=>v.x))-Math.min(...upper.map(v=>v.x))>.8,'wide visible surround, rather than a thin plate around the image');
 const normal=new T.Vector3(0,.28,1).normalize(),depths=upper.map(v=>v.dot(normal));
 assert.ok(Math.max(...depths)-Math.min(...depths)>.17,'upper case has a deep enclosure and recessed front surround');
 const ray=new T.Raycaster(new T.Vector3(0,1.08,.5),new T.Vector3(0,0,-1),0,1),material=new T.MeshBasicMaterial({side:T.DoubleSide}),hits=[];
 for(const {geo} of surfaces){const m=new T.Mesh(geo,material);m.position.copy(part.pos);m.updateMatrixWorld();hits.push(...ray.intersectObject(m));}material.dispose();
 assert.ok(hits.some(h=>h.point.z>-.07&&h.point.z<0),'the centre beneath the screen is enclosed by the broad carter');
 const display=machineParts('hh_sentry_terminal').find(p=>p.name==='single_display'),raster=new T.Box3();
 for(const {geo}of display.meshes){geo.computeBoundingBox();raster.union(geo.boundingBox.clone().translate(display.pos));}
 const normals=[],sampleHeights=[],probeMaterial=new T.MeshBasicMaterial({side:T.DoubleSide});
 for(let i=1;i<=12;i++){
  const y=raster.min.y-i*(raster.max.y-raster.min.y)/36,probe=new T.Raycaster(new T.Vector3(0,y,.5),new T.Vector3(0,0,-1),0,1),intersections=[];
  for(const {geo}of surfaces){const m=new T.Mesh(geo,probeMaterial);m.position.copy(part.pos);m.updateMatrixWorld();intersections.push(...probe.intersectObject(m));}
  intersections.sort((a,b)=>a.distance-b.distance);if(intersections[0]){sampleHeights.push(y);normals.push(intersections[0].face.normal.clone());}
 }
 probeMaterial.dispose();assert.ok(sampleHeights.length>=9,'a broad physical lower frame and face are visible below the raster');
 assert.ok(normals.some(a=>normals.some(b=>a.angleTo(b)>.25)),'the lower bevel and inclined face are distinct physical planes');
});
test('terminal reference raster keeps SEARCH and TEST ROUTINE reverse graphics as read-only labels',()=>{
 const {view,own,draws,fills}=terminalHost();
 for(const [text,x,y]of [['SEARCH',575,181],['TEST',872,104],['ROUTINE',872,132]])assert.ok(draws.some(d=>d.text===text&&d.x===x&&d.y===y&&d.color==='#080a04'),text+' reverse graphic');
 assert.ok(fills.some(f=>f.x===721&&f.y===84&&f.w===301&&f.h===72&&f.color==='#b7bc18'),'full TEST ROUTINE header background');
 assert.ok(fills.some(f=>f.x===432&&f.y===167&&f.w===286&&f.h===28&&f.color==='#b7bc18'),'SEARCH band spans its column');
 assert.equal(view.root.userData.displayedUnitId,null);assert.deepEqual(view.root.userData.units,[]);
 assert.ok(!draws.some(d=>['SAFE','ARMED'].includes(d.text)&&d.color==='#080a04'),'static reference graphics do not manufacture accepted weapon state');
 own.forEach(o=>o.dispose());
});
test('sentry terminal displays only accepted weapon state and keeps all four exact units while hands are busy',()=>{
 const {view,own,draws}=terminalHost(),units=[{id:'one',rounds:500,capacity:500,enabled:true,state:'searching'},{id:'two',rounds:179,capacity:500,enabled:true,state:'firing'},{id:'three',rounds:0,capacity:500,enabled:true,state:'empty'},{id:'four',rounds:48,capacity:500,enabled:false,state:'hold'}],bytes=JSON.stringify(units);
 view.update({readable:true,available:false,reason:'hands',units});assert.equal(view.root.userData.readable,true);assert.equal(view.root.userData.displayedUnitId,'one');
 assert.deepEqual(view.root.userData.units,units.map(({id,rounds,enabled,state})=>({id,rounds,enabled,state})));assert.equal(JSON.stringify(units),bytes);
 for(const label of ['REMOTE SENTRY WEAPON SYSTEM','MAN-OVERRIDE','SEMI-AUTO','IFF','TEST','SPECTRAL PROFILE'])assert.ok(draws.some(d=>d.text===label),label);
 assert.ok(draws.some(d=>d.text==='ARMED'&&d.color==='#080a04'),'the actual enabled value is highlighted');
 draws.length=0;view.update({readable:true,available:true,units:[{...units[0],enabled:false,state:'hold'}]});assert.ok(draws.some(d=>d.text==='SAFE'&&d.color==='#080a04'));
 draws.length=0;view.update({readable:false,available:false,reason:'range',units});assert.deepEqual(view.root.userData.units,[]);assert.equal(view.root.userData.displayedUnitId,null);assert.ok(!draws.some(d=>['SAFE','ARMED'].includes(d.text)&&d.color==='#080a04'),'no unaccepted state is highlighted');
 own.forEach(o=>o.dispose());
});
