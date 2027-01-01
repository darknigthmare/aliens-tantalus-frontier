// The local berth frame is rigid in the port triad. A detailed exterior
// and its inhabited decks are mutually exclusive. Keep only the active
// vessel or a near fly-by in detail, no duplicated patrol simulation.
import {makeYardSet,buildMotor} from './motor-forms.mjs';
import {batchRigid} from './primitive-batch.mjs';
import {createPatrolInteriorView} from './patrol-interior.mjs';
import {fleetCrew} from './fleet-crew.mjs';
import {dutyHull} from '../game/fleet-watch.mjs';
const half=Math.PI*.5;
function outside(K,g,q,spec,detail){
 const {T,box:B,cyl:C,rod,metal:M}=K,[w,h,l]=spec.size;
 const yard=q.unit.status==='yard',stress=q.unit.hull<35||q.unit.status==='dock';
 const steel=M(0x697478,.59,.56,0x26373e,.38),dark=M(0x273337,.83,.43,0x0d1b20);
 const warning=M(0xf19c3b,.7,.14,0xc15a10,.4);
 const glow=M(0xadd7ed,.4,.16,yard||stress?0xf09a41:0x9fe5dc,1.9);
 if(!detail){
  B(g,steel,w*.49,h*.57,l*.9,0,h*.5,0);
  for(const a of [-1,1])B(g,steel,w*.235,h*.25,l*.54,a*w*.343,h*.445,-l*.17);
  B(g,glow,w*.127,h*.04,l*.07,-w*.301,h*.555,0);
  batchRigid(T,g,K.keep);
  return;
 }
 const model=buildMotor(K,spec);
 g.add(model.root);
 for(const jet of model.parts.jets)jet.visible=false;
 if(yard){
  // The aft keel grows towards the bow once per real yard shift.
  const limit=l*(q.unit.built-.41);
  for(const item of model.root.children)if(item.position.z>limit)item.visible=false;
  for(let i=0;i<9;i++){
   const z=l*(i-4)*.126;
   for(const a of [-1,1]){
    B(g,warning,w*1.082,.57,.63,0,h*(.5+a*.453),z);
    B(g,steel,.85,h*.921,.72,a*w*.537,h*.5,z);
    if(i<8&&i!==4&&i!==3)rod(g,steel,[a*w*.537,h*.08,z],[a*w*.537,h*.915,z+l*.126],.381);
    B(g,glow,1.31,.65,.67,a*w*.536,h*.957,z);
   }
  }
  for(const a of [-1,1])for(const b of [-1,1])B(g,dark,1.12,1.12,1.166*l,a*w*.54,(.5+b*.46)*h,0);
 }
 const p=-q.endM,y=h/2;
 C(g,dark,3.8,w*.41+4,p+w*.205+2.01,y,0,0,0,half);
 C(g,steel,4.27,5.23,p+3.12,y,0,0,0,half);
 C(g,dark,2.4,.85,p+.422,y,0,0,0,half);
 for(const a of [-1,1]){
  B(g,steel,6.32,.42,18.3,p+3.73,y+a*3.48,0);
  for(const b of [-1,1]){
   B(g,steel,6.32,7.31,.8,p+3.74,y,b*8.75);
   for(let j=0;j<4;j++)B(g,j%2?steel:warning,.22,.49,.9,p+.57,y+a*(1.025+j*.58),b*8.77);
   B(g,glow,.47,.47,1.23,p+.5,y+a*3.51,b*7.58);
  }
  const face=K.node(g,'service-plate',p+.94,y+a*5.26,0);
  B(face,dark,1.04,3.48,16.4,0,0,0);
  B(face,warning,1.11,.16,16.44,0,a*1.481,0);
  B(face,glow,1.16,.09,13.44,0,-a*1.51,0);
  K.stencil(face,a>0?q.unit.name.toUpperCase():spec.serialLabel,13.97,2.68,-.53,0,0,-half,0,'#e1e9cf',true);
 }
 K.mesh(g,K.keep(new T.TorusGeometry(2.395,.113,7,28)),glow,p+.041,y,0,0,half);
 for(let i=0;i<12;i++){
  const t=i*Math.PI/6;
  B(g,warning,.27,.711,.501,p+.45,y+Math.cos(t)*3.231,Math.sin(t)*3.231,t);
 }
 for(const ring of model.parts.rings)ring.visible=true;
 batchRigid(T,g,K.keep);
}
function inside(K,g,visit,lang){
 const interior=createPatrolInteriorView(K,visit,g,lang);
 const crew=fleetCrew(K,interior,visit);
 return (unit,w,h)=>{
  interior.update();
  if(w.phase){
   for(const d of interior.decks)d.group.visible=false;
   const cage=interior.car;
   cage.visible=true;
   cage.position.set(w.local.x,w.local.y+h*.5-1.61,w.local.z);
   cage.getObjectByName('cage').position.y=(w.progress*13%1)*.37;
   interior.overhead.position.copy(cage.position);interior.overhead.position.y+=2.32;
   interior.overhead.color.setHex(0xf3b24e);
  }else if(interior.decks[0].group.visible||interior.decks[2].group.visible)crew(unit,visit.s.time);
 };
}
export function createFleetView(T,parent,options){
 const nodes=new Map(),delta=new T.Vector3(),lang=options.lang??(()=>'fr');
 function drop(n){
  if(!n)return;
  n.root.removeFromParent();n.root.traverse(o=>{if(o.isLight)o.dispose();});n.K.drop();
  nodes.delete(n.id);
 }
 function update(f,offset,r){
  const u=f.traffic,seen=new Set();
  const ships=u.fleet.slice().sort((a,b)=>Number(b.id===u.active)-Number(a.id===u.active)||a.distanceM-b.distanceM);
  let budget=1+(f.quality??1);
  for(const q of ships){
   const spec=dutyHull(q.unitId),h=spec.size[1];
   seen.add(q.id);
   let n=nodes.get(q.id);
   const visit=q.id===u.active?u.walk?.military?.view:null;
   const detail=(q.id===u.active||q.distanceM<(n?.detail?1450:1220))&&budget>0;
   if(detail)--budget;
   const key=visit?'inside':detail?q.unit.status+'/'+q.unit.built+'/'+(q.unit.hull<35):'far';
   if(!n||key!==n.key||n.visit!==visit){
    drop(n);
    const K=makeYardSet(T),root=K.node(parent,'service-'+q.unitId);
    n={id:q.id,key,detail,visit,root,K};
    if(visit)n.inside=inside(K,root,visit,lang);
    else outside(K,root,q,spec,detail);
    nodes.set(q.id,n);
   }
   n.root.position.copy(q.vector).sub(offset).add(delta.set(0,-h*.5,0).applyQuaternion(r));
   n.root.quaternion.copy(r);
   n.inside?.(q.unit,u.walk.military,h);
  }
  for(const n of nodes.values())if(!seen.has(n.id))drop(n);
 }
 return {update,dispose:()=>{for(const n of nodes.values())drop(n);},
  stats:()=>({resident:nodes.size,detail:[...nodes.values()].filter(n=>n.detail).length,
   aboard:[...nodes.values()].find(n=>n.inside)?.id??null})};
}
