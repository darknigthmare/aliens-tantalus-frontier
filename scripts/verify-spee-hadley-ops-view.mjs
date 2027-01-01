import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createMissionSite} from '../src/spee/game/site.mjs';
import {createHadleyOpsView} from '../src/spee/rendering/hadley-ops-view.mjs';

const site=createMissionSite(MISSIONS.find(m=>m.id==='homage-hadley'),2179);
function fixture(){const own=[],view=createHadleyOpsView(T,site,own);view.root.updateMatrixWorld(true);return{own,...view};}
function dispose({root,own}){root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const o of own)o.dispose();}

test('Hadley bay GPU instances follow actual physical glass bounds and leave the central door clear',()=>{
 const f=fixture(),m=new T.Matrix4(),bounds=new T.Box3();
 assert.equal(f.glazing.count,4);assert.equal(f.glazing.material.transparent,true);assert.equal(f.glazing.material.depthWrite,false);
 for(const [i,pane]of site.opsArchitecture.windows.entries()){
  f.glazing.getMatrixAt(i,m);bounds.copy(f.glazing.geometry.boundingBox??(f.glazing.geometry.computeBoundingBox(),f.glazing.geometry.boundingBox)).applyMatrix4(m);
  for(let k=0;k<3;k++){assert.ok(Math.abs(bounds.min.getComponent(k)-pane.min[k])<2e-6);assert.ok(Math.abs(bounds.max.getComponent(k)-pane.max[k])<2e-6);}
  const x=(pane.min[0]+pane.max[0])/2,hits=new T.Raycaster(new T.Vector3(x,1.5,46),new T.Vector3(0,0,-1),0,2).intersectObject(f.root,true);
  assert.ok(hits.some(h=>h.object===f.glazing&&h.instanceId===i),'the visible pane reaches the real raycaster');
  assert.equal(hits.some(h=>h.object!==f.glazing),false,'no opaque architectural proxy closes this bay');
 }
 assert.equal(new T.Raycaster(new T.Vector3(0,1.5,46),new T.Vector3(0,0,-1),0,2).intersectObject(f.root,true).length,0);
 dispose(f);
});

test('ceiling renders at the preserved physical roof and paired covers stay inside their collision envelopes',()=>{
 const f=fixture(),hits=new T.Raycaster(new T.Vector3(.3,1.6,50.3),new T.Vector3(0,1,0),0,3).intersectObject(f.root,true);
 assert.ok(hits.some(h=>h.object.name==='ops-ceiling-panels'&&Math.abs(h.point.y-site.opsArchitecture.ceiling[0].min[1])<2e-7));
 const caps=f.root.getObjectByName('ops-paired-round-covers'),m=new T.Matrix4();caps.geometry.computeBoundingBox();assert.equal(caps.count,2);
 for(let i=0;i<caps.count;i++){
  caps.getMatrixAt(i,m);const b=caps.geometry.boundingBox.clone().applyMatrix4(m),collider=site.boxes.find(b=>b.id==='hh_ops_cover_'+i);
  for(let k=0;k<3;k++){assert.ok(b.min.getComponent(k)>=collider.min[k]-2e-6);assert.ok(b.max.getComponent(k)<=collider.max[k]+2e-6);}
 }
 dispose(f);
});

test('pressed panel rays meet a raised frame, a sloping bevel and a genuinely recessed field',()=>{
 const f=fixture(),pressed=f.root.getObjectByName('ops-pressed-wall-panels'),p=site.opsArchitecture.panels.find(p=>p.side<0),z=(p.min[2]+p.max[2])/2;
 const ray=y=>new T.Raycaster(new T.Vector3(0,y,z),new T.Vector3(-1,0,0)).intersectObject(pressed)[0];
 const rim=ray(p.min[1]+.07),slope=ray(p.min[1]+p.border+p.bevel/2),field=ray((p.min[1]+p.max[1])/2);
 assert.ok(rim&&slope&&field,'all three real surfaces face into the room');
 assert.ok(Math.abs(rim.point.x-p.max[0])<2e-6);assert.ok(Math.abs(field.point.x-(p.max[0]-p.recess))<2e-6);
 assert.ok(field.point.x<slope.point.x&&slope.point.x<rim.point.x,'the bevel slopes between the raised frame and recessed field');
 const positions=pressed.geometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const v=[positions.getX(i),positions.getY(i),positions.getZ(i)];
  assert.ok(site.opsArchitecture.panels.some(p=>v.every((n,k)=>n>=p.min[k]-2e-6&&n<=p.max[k]+2e-6)),'every visible panel vertex stays inside its physical envelope');
 }
 const lining=f.root.getObjectByName('ops-plain-side-lining'),hits=new T.Raycaster(new T.Vector3(0,2,54.78),new T.Vector3(-1,0,0)).intersectObject(lining);
 assert.ok(hits.length&&hits[0].point.x>-4.8,'the plain lining occludes the former generic wall texture');
 dispose(f);
});

test('the cover column has a separate local vertical grille and a projecting top lip',()=>{
 const f=fixture(),g=site.opsArchitecture.grille,recess=g.find(p=>p.slot==='dark'),lip=g.find(p=>p.slot==='lip'),ribs=g.filter(p=>p.slot==='rib');
 assert.ok(recess&&lip&&ribs.length>1);assert.ok(lip.min[1]>=recess.max[1]);assert.ok(lip.max[0]>Math.max(...ribs.map(p=>p.max[0])),'the lip physically projects beyond the grille');
 for(const r of ribs)assert.ok(r.max[1]-r.min[1]>10*(r.max[2]-r.min[2]),'the local grille slats are vertical');
 const column=site.opsArchitecture.details.find(p=>p.id==='round-cover-column'),upper=site.opsArchitecture.vents.at(-1),lower=site.opsArchitecture.vents[0],diameter=2*upper.r;
 assert.ok((column.max[1]-upper.y-upper.r)/diameter<.3,'the upper cover starts near the column top');
 assert.ok((lower.y-lower.r-lip.max[1])/diameter<1.3,'the local grille sits below the pair, separately from the wall plinth');
 assert.ok(f.root.getObjectByName('ops-local-grille-dark'));assert.ok(f.root.getObjectByName('ops-local-grille-rib'));assert.ok(f.root.getObjectByName('ops-local-grille-lip'));
 dispose(f);
});

test('the upper crossbar has a round section and stays within the actual collision envelope',()=>{
 const f=fixture(),bars=f.root.getObjectByName('ops-round-horizontal-crossbars'),m=new T.Matrix4();
 assert.ok(bars?.isInstancedMesh);assert.equal(bars.count,site.opsArchitecture.crossbars.length);bars.geometry.computeBoundingBox();
 for(const [i,b]of site.opsArchitecture.crossbars.entries()){
  bars.getMatrixAt(i,m);const bounds=bars.geometry.boundingBox.clone().applyMatrix4(m),body=site.boxes.find(q=>q.id==='hh_ops_crossbar_'+i);
  for(let k=0;k<3;k++){assert.ok(bounds.min.getComponent(k)>=body.min[k]-2e-6);assert.ok(bounds.max.getComponent(k)<=body.max[k]+2e-6);}
  if(b.x<0){const hit=y=>new T.Raycaster(new T.Vector3(0,y,(b.z0+b.z1)/2),new T.Vector3(-1,0,0)).intersectObject(bars)[0];
   const centre=hit(b.y),above=hit(b.y+b.r*.7);assert.ok(centre&&above);assert.ok(above.point.x<centre.point.x-.01,'off-centre rays meet the curved section, not a flat replacement');
  }
 }
 const west=site.opsArchitecture.crossbars.filter(b=>b.x<0);assert.equal(west.length,2);assert.ok(west[0].z1<west[1].z0,'the cover column interrupts the crossbar');
 dispose(f);
});

test('the panel and recessed field retain the local film aspect ratios under the declared wall camera',()=>{
 const f=fixture(),geometry=f.root.getObjectByName('ops-pressed-wall-panels').geometry,positions=geometry.attributes.position;
 // Source crop: outer frame approximately 228x169 px, field 188x116 px. Absolute film dimensions remain unknown.
 // Known native review camera; actual triangle vertices are projected, rather than a second copy of the construction formula.
 const camera=new T.PerspectiveCamera(76,720/480,.03,900);camera.position.set(1.7,1.66,48.6);camera.quaternion.set(.01767582816329799,.7068858218260864,-.017675828163297987,.7068858218260865);camera.updateMatrixWorld(true);
 const project=indices=>indices.map(i=>new T.Vector3(positions.getX(i),positions.getY(i),positions.getZ(i)).project(camera));
 const ratio=points=>(Math.max(...points.map(p=>p.x))-Math.min(...points.map(p=>p.x)))*720/((Math.max(...points.map(p=>p.y))-Math.min(...points.map(p=>p.y)))*480);
 const outer=ratio(project([0,1,4,5,8,9,12,13])),inner=ratio(project([48,49,50,51]));
 assert.ok(Math.abs(outer-228/169)<.05,'outer frame is no longer a horizontal strip');
 assert.ok(Math.abs(inner-188/116)<.05,'the thick multilevel frame preserves the less elongated source field');
 dispose(f);
});

test('each panel crown has solid oblique shoulders, a narrowed trapezoid top and a recessed face',()=>{
 const f=fixture(),mesh=f.root.getObjectByName('ops-panel-crowns'),c=site.opsArchitecture.crowns.find(c=>c.side<0),mid=(c.min[2]+c.max[2])/2;
 assert.equal(site.opsArchitecture.crowns.length,site.opsArchitecture.panels.length);
 const hit=(y,z)=>new T.Raycaster(new T.Vector3(0,y,z),new T.Vector3(-1,0,0)).intersectObject(mesh)[0];
 assert.ok(hit(c.min[1]+.03,c.min[2]+.025),'the low shoulder is real geometry');
 assert.equal(hit(c.max[1]-.025,c.min[2]+.025),undefined,'the same outer strip clears above the oblique shoulder');
 const centre=hit(c.max[1]-.025,mid);assert.ok(centre);assert.ok(Math.abs(centre.point.x-(c.max[0]-c.innerDepth))<2e-6,'the front face is recessed behind the rim');
 const p=mesh.geometry.attributes.position,top=[];
 for(let i=0;i<40;i++)if(Math.abs(p.getY(i)-c.max[1])<2e-6)top.push([p.getX(i),p.getZ(i)]);
 const span=x=>{const z=top.filter(q=>Math.abs(q[0]-x)<2e-6).map(q=>q[1]);return Math.max(...z)-Math.min(...z);};
 assert.ok(span(c.min[0])>span(c.max[0]-c.frontDepth),'the horizontal top face narrows toward its front edge');
 for(let i=0;i<p.count;i++){
  const v=[p.getX(i),p.getY(i),p.getZ(i)];assert.ok(site.opsArchitecture.crowns.some(c=>v.every((n,k)=>n>=c.min[k]-2e-6&&n<=c.max[k]+2e-6)));
 }
 dispose(f);
});

test('every crown carries a real horizontal raised bead inside its physical envelope',()=>{
 const f=fixture(),beads=f.root.getObjectByName('ops-crown-horizontal-beads'),m=new T.Matrix4();assert.equal(beads.count,site.opsArchitecture.crowns.length);beads.geometry.computeBoundingBox();
 for(const [i,c]of site.opsArchitecture.crowns.entries()){
  beads.getMatrixAt(i,m);const b=beads.geometry.boundingBox.clone().applyMatrix4(m),body=site.boxes.find(q=>q.id==='hh_ops_crown_'+i);
  for(let k=0;k<3;k++){assert.ok(b.min.getComponent(k)>=body.min[k]-2e-6);assert.ok(b.max.getComponent(k)<=body.max[k]+2e-6);}
  if(c.side<0){const v=c.bead,h=new T.Raycaster(new T.Vector3(0,v.y,(v.z0+v.z1)/2),new T.Vector3(-1,0,0)).intersectObject(beads)[0];assert.ok(h&&h.point.x>c.max[0]-c.innerDepth+.009,'the horizontal line protrudes beyond the crown face');}
 }
 dispose(f);
});

test('the helper owns each shared GPU resource once and has no effect on another variant',()=>{
 const f=fixture();assert.equal(new Set(f.own).size,f.own.length);
 f.root.traverse(o=>{if(o.geometry){assert.equal(o.geometry.type,'BufferGeometry');assert.ok(f.own.includes(o.geometry));assert.ok(f.own.includes(o.material));}});
 const disposed=new Map(f.own.map(o=>[o,0]));for(const o of f.own)o.addEventListener('dispose',()=>disposed.set(o,disposed.get(o)+1));
 dispose(f);for(const n of disposed.values())assert.equal(n,1);
 const other=createMissionSite(MISSIONS.find(m=>m.id==='homage-hadley-rpg'),2179),own=[];assert.equal(createHadleyOpsView(T,other,own),null);assert.deepEqual(own,[]);
});
