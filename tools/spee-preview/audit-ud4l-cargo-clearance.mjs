// Real GLB geometry audit. A successful audit process is not a successful cargo fit.
// --require-fit exits 2 whenever any of the independent fit requirements is blocked.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const ROOT=new URL('../spee-assets/models/',import.meta.url),EPS=1e-6;
const round=x=>Math.round(x*1e6)/1e6;
const array=v=>v.toArray().map(round);
const box=o=>{o.updateMatrixWorld(true);return new T.Box3().setFromObject(o,true);};
const envelope=o=>{const b=box(o);return{min:array(b.min),max:array(b.max),size:array(b.getSize(new T.Vector3()))};};
async function readModel(id){
 const bytes=readFileSync(new URL(id+'.glb',ROOT)),doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),{scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.updateMatrixWorld(true);return{scene,doc,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length};
}
function physicalSides(root){const saved=new Map();root.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(!saved.has(m)){saved.set(m,m.side);m.side=T.DoubleSide;}});return()=>{for(const[m,s]of saved)m.side=s;};}
function hit(root,origin,dir,far=100){return new T.Raycaster(origin,dir,0,far).intersectObject(root,true)[0];}
function widthProbe(root,y,z){
 const origin=new T.Vector3(0,y,z),left=hit(root,origin,new T.Vector3(-1,0,0),6),right=hit(root,origin,new T.Vector3(1,0,0),6);
 return{at:[0,y,z],left:left?round(left.point.x):null,right:right?round(right.point.x):null,width:left&&right?round(right.point.x-left.point.x):null,slots:[left?.object.material.name??null,right?.object.material.name??null]};
}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function triData(points,slot='',part=''){
 const edges=[sub(points[1],points[0]),sub(points[2],points[1]),sub(points[0],points[2])],normal=cross(edges[0],edges[1]);
 return{points,edges,normal,slot,part,min:[0,1,2].map(i=>Math.min(...points.map(p=>p[i]))),max:[0,1,2].map(i=>Math.max(...points.map(p=>p[i])))};
}
// Separating axes include in-plane edge normals, so coplanar triangles are handled as well.
export function trianglesIntersect(a,b){
 a=a.points?a:triData(a);b=b.points?b:triData(b);
 for(let i=0;i<3;i++)if(a.max[i]<b.min[i]-EPS||b.max[i]<a.min[i]-EPS)return false;
 const axes=[a.normal,b.normal,...a.edges.flatMap(e=>b.edges.map(f=>cross(e,f))),...a.edges.map(e=>cross(a.normal,e)),...b.edges.map(e=>cross(b.normal,e))];
 for(const axis of axes){if(dot(axis,axis)<1e-18)continue;const ap=a.points.map(p=>dot(p,axis)),bp=b.points.map(p=>dot(p,axis)),tol=EPS*Math.sqrt(dot(axis,axis));if(Math.max(...ap)<Math.min(...bp)-tol||Math.max(...bp)<Math.min(...ap)-tol)return false;}
 return true;
}
function triangles(root){
 const out=[],v=new T.Vector3();root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,I=g.index,slot=o.material.name;
  for(let i=0;i<(I?.count??p.count);i+=3){const pts=[];for(let j=0;j<3;j++){v.fromBufferAttribute(p,I?I.getX(i+j):i+j).applyMatrix4(o.matrixWorld);pts.push(v.toArray());}if(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])).some(n=>Math.abs(n)>1e-10))out.push(triData(pts,slot,o.parent?.name??o.name));}
 });return out;
}
function contacts(vehicle,fixed,{cell=.25,maxExamples=24}={}){
 const A=triangles(vehicle),B=triangles(fixed),cells=new Map(),key=(x,y,z)=>`${x},${y},${z}`;
 const visit=(t,fn)=>{const lo=t.min.map(x=>Math.floor((x-EPS)/cell)),hi=t.max.map(x=>Math.floor((x+EPS)/cell));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)fn(key(x,y,z));};
 B.forEach((t,i)=>visit(t,k=>{let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(i);}));
 let trianglePairs=0,testedPairs=0;const clusters=new Map(),seen=new Set(),byVehiclePart={},byHoldSlot={};
 for(const a of A){seen.clear();visit(a,k=>{for(const j of cells.get(k)??[]){if(seen.has(j))continue;seen.add(j);const b=B[j];if([0,1,2].some(q=>a.max[q]<b.min[q]-EPS||b.max[q]<a.min[q]-EPS))continue;
   testedPairs++;if(!trianglesIntersect(a,b))continue;trianglePairs++;byVehiclePart[a.part]=(byVehiclePart[a.part]??0)+1;byHoldSlot[b.slot]=(byHoldSlot[b.slot]??0)+1;const center=[0,1,2].map(i=>(Math.max(a.min[i],b.min[i])+Math.min(a.max[i],b.max[i]))/2),ck=b.slot+':'+center.map(x=>Math.round(x/.2)).join(',');
   if(!clusters.has(ck))clusters.set(ck,{vehiclePart:a.part,holdSlot:b.slot,overlapBoxCenter:center.map(round)});
  }});
 }
 return{contactToleranceM:EPS,trianglePairs,testedPairs,byVehiclePart,byHoldSlot,clusters:clusters.size,examples:[...clusters.values()].slice(0,maxExamples)};
}

export function sweptContacts(fixed,bounds,padding=0){
 const volume=bounds.clone().expandByScalar(padding),triangle=new T.Triangle(),hits=[];let candidates=0;
 for(const t of fixed){if([0,1,2].some(i=>t.max[i]<volume.min.getComponent(i)||t.min[i]>volume.max.getComponent(i)))continue;candidates++;triangle.set(...t.points.map(p=>new T.Vector3(...p)));if(volume.intersectsTriangle(triangle)){if(hits.length<16)hits.push({part:t.part,slot:t.slot,center:[0,1,2].map(i=>round(t.points.reduce((sum,p)=>sum+p[i],0)/3))});}}
 return{blocked:hits.length>0,candidates,hits};
}
function platformPose(ramp,frame,closed,rest){
 const slope=Math.atan2(frame.openRear-frame.openFront,frame.length),open=(frame.openRear+frame.openFront)/2;
 ramp.position.y=open*(1-closed)+frame.closedDeck*closed;ramp.quaternion.copy(rest).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-slope*closed));ramp.updateMatrixWorld(true);
}
function wheelPose(apc,ramp,z){
 const names=['wheel_fl','wheel_fr','wheel_rl','wheel_rr'];apc.position.set(0,0,z);apc.rotation.x=0;apc.updateMatrixWorld(true);const radius=Math.max(...names.map(n=>{const w=apc.getObjectByName(n);return w.getWorldPosition(new T.Vector3()).y-box(w).min.y;}));let supports=[];
 for(let iteration=0;iteration<5;iteration++){
  apc.updateMatrixWorld(true);supports=names.map(name=>{const p=apc.getObjectByName(name).getWorldPosition(new T.Vector3()),q=hit(ramp,new T.Vector3(p.x,10,p.z),new T.Vector3(0,-1,0));return{name,at:p,deck:q&&q.point.y>=-.02?q.point.y:0,kind:q&&q.point.y>=-.02?'platform':'ground'};});
  const front=(supports[0].deck+supports[1].deck)/2,rear=(supports[2].deck+supports[3].deck)/2,pitch=Math.asin(Math.max(-1,Math.min(1,(rear-front)/4.3)));
  apc.rotation.x=pitch;apc.position.y=(front+rear)/2+radius-.66*Math.cos(pitch)+.003;
 }
 apc.updateMatrixWorld(true);return supports.map(q=>{const p=apc.getObjectByName(q.name).getWorldPosition(new T.Vector3());const gap=box(apc.getObjectByName(q.name)).min.y-q.deck;return{name:q.name,axle:array(p),surface:q.kind,supported:Math.abs(gap)<.015,gapM:round(gap),platformHit:q.kind==='platform'?[round(p.x),round(q.deck),round(p.z)]:null};});
}

export async function auditUd4lCargo(){
 const [apc,ship,interior]=await Promise.all(['m577','ud4l','ud4l_hold'].map(readModel)),ramp=ship.scene.getObjectByName('ramp'),hull=ship.scene.getObjectByName('hull'),hold=interior.scene.getObjectByName('hold'),frame=hull?.userData.cargo;
 if(!ramp||!hull||!hold||!frame)throw Error('Missing shipped cargo geometry/frame');
 const restore=[apc.scene,ship.scene,interior.scene].map(physicalSides),fixed=new T.Group();
 for(const p of ship.scene.children)if(p!==ramp&&p.isObject3D)fixed.add(p.clone(true));fixed.add(hold.clone(true));fixed.updateMatrixWorld(true);
 try{
  const apcRest=envelope(apc.scene),shipRest=envelope(ship.scene),holdRest=envelope(interior.scene),rest=ramp.quaternion.clone(),rampOpen=envelope(ramp),allFixed=triangles(fixed),path=[],blockers=[],zFinal=frame.centerZ-(apcRest.min[2]+apcRest.max[2])/2;
  let previous=null,previousPitch=0;const movable=apc.scene.children.filter(o=>o.isObject3D);let previousParts=null;const rotationRadius=triangles(apc.scene).reduce((max,t)=>Math.max(max,...t.points.map(p=>Math.hypot(...p))),0);
  const probe=(phase,z,closed)=>{
   platformPose(ramp,frame,closed,rest);const wheels=wheelPose(apc.scene,ramp,z),bounds=box(apc.scene),pitch=apc.scene.rotation.x,angle=previous?Math.abs(pitch-previousPitch):0,padding=rotationRadius*(1-Math.cos(angle/2))+.00001,swept=previous?previous.clone().union(bounds):bounds;
   const currentParts=movable.map(o=>box(o)),checks=currentParts.map((b,i)=>sweptContacts(allFixed,previousParts?previousParts[i].clone().union(b):b,padding)),contact={blocked:checks.some(c=>c.blocked),candidates:checks.reduce((n,c)=>n+c.candidates,0),hits:checks.flatMap((c,i)=>c.hits.map(h=>({...h,vehiclePart:movable[i].name}))).slice(0,24)};previousParts=currentParts;path.push({phase,z:round(z),closed,translation:array(apc.scene.position),pitch:round(pitch),wheels,clear:!contact.blocked,angularPaddingM:round(padding),candidates:contact.candidates,hits:contact.hits});previous=bounds.clone();previousPitch=pitch;
  };
  // Piecewise linear translation / pitch interpolation, with conservative rotational sagitta padding.
  const entrySteps=Math.ceil((14-zFinal)/.35);for(let i=0;i<=entrySteps;i++)probe('entry',14+(zFinal-14)*i/entrySteps,0);
  for(let i=1;i<=12;i++)probe('lift',zFinal,i/12);
  const closedWheels=path.at(-1).wheels,loaded=envelope(apc.scene),collision=contacts(apc.scene,hold),fixedCollision=contacts(apc.scene,fixed),rampBox=box(ramp),cavity=[-3.5,-1.7,.15,2.,4.0].map(z=>widthProbe(hull,3.8,z)),ceiling=hit(hull,new T.Vector3(0,3.8,.15),new T.Vector3(0,1,0));
  if(rampBox.getSize(new T.Vector3()).x<apcRest.size[0])blockers.push({code:'EXTERIOR_PLATFORM_WIDTH'});
  if(rampBox.getSize(new T.Vector3()).z<apcRest.size[2])blockers.push({code:'EXTERIOR_PLATFORM_LENGTH'});
  if(closedWheels.some(w=>!w.supported||w.surface!=='platform'))blockers.push({code:'UNSUPPORTED_LOADED_WHEELS'});
  if(collision.trianglePairs)blockers.push({code:'INTERIOR_GEOMETRY_INTERSECTIONS',trianglePairs:collision.trianglePairs});
  if(fixedCollision.trianglePairs)blockers.push({code:'EXTERIOR_GEOMETRY_INTERSECTIONS',trianglePairs:fixedCollision.trianglePairs});
  const obstructed=path.filter(p=>!p.clear),unsupported=path.filter(p=>p.wheels.some(w=>!w.supported));
  if(obstructed.length)blockers.push({code:'SWEPT_PATH_OBSTRUCTION',intervals:obstructed.length,first:obstructed[0]});
  if(unsupported.length)blockers.push({code:'PATH_WHEEL_SUPPORT',poses:unsupported.length,first:unsupported[0]});
  // Reverse is the same geometric path. No inference about powered vehicle dynamics is made.
  const cargoFitValidated=blockers.length===0;
  return{status:cargoFitValidated?'GEOMETRY_CLEAR':'BLOCKED',cargoFitValidated,
   scope:'Unchanged full-scale M577 with door closed and turret deployed. Common-frame exterior/liner/platform. Conservative swept-body obstruction test and sampled real wheel supports over reversible entry/lift path.',
   sources:{apc:{sha256:apc.sha256,bytes:apc.bytes},exterior:{sha256:ship.sha256,bytes:ship.bytes},interior:{sha256:interior.sha256,bytes:interior.bytes}},geometry:{apc:apcRest,dropship:shipRest,interior:holdRest},frame,
   exterior:{openPlatform:rampOpen,platform:envelope(ramp),carriedApc:loaded,wheels:closedWheels,cavityWidthProbes:cavity,ceilingY:ceiling?round(ceiling.point.y):null,contacts:fixedCollision},
   interior:{alignment:{translation:[0,0,0],scale:[1,1,1],frame:'Same authored +Z/Y-up exterior frame; no fitting translation or interior scale'},treadY:round(apc.scene.position.y),contacts:collision},
   path:{entrySteps,liftSteps:12,poses:path,sweptIntervals:path.length-1,obstructedIntervals:obstructed.length,unsupportedPoses:unsupported.length,supportToleranceM:.015,rotationRadiusM:rotationRadius,method:'Per-part endpoint bounds union, enlarged by r*(1-cos(deltaPitch/2)) plus 10 micrometres; against actual fixed triangles. World-ground plane and exact platform ray supports. Reverse reuses the same path.'},blockers,
   limits:['Project reconstruction guided by licensed views, not an authenticated cargo-volume drawing.','Geometric clearance does not supply a playable loading controller, suspension dynamics, restraint locks or flight certification.','Wheel support is sampled within 15 mm; obstruction sweeps are conservative and can report a false positive instead of accepting an uncertain passage.','The APC, turret and wheels are never hidden, removed or reduced.']};
 }finally{restore.forEach(fn=>fn());}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const report=await auditUd4lCargo();process.stdout.write(JSON.stringify(report,null,2)+'\n');
 process.stderr.write(`UD-4L cargo capacity: ${report.status}; validated=${report.cargoFitValidated}; ${report.blockers.length} blockers\n`);
 if(process.argv.includes('--require-fit')&&(!report.cargoFitValidated||report.blockers.length))process.exitCode=2;
}
