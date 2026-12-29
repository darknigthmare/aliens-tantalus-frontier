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

export async function auditUd4lCargo(){
 const [apc,ship,interior]=await Promise.all(['m577','ud4l','ud4l_hold'].map(readModel)),ramp=ship.scene.getObjectByName('ramp'),hull=ship.scene.getObjectByName('hull'),hold=interior.scene.getObjectByName('hold');
 if(!ramp||!hull||!hold)throw Error('Missing shipped ramp/hull/hold geometry');
 const restore=[apc.scene,ship.scene,interior.scene].map(physicalSides);
 try{
  const apcRest=envelope(apc.scene),shipRest=envelope(ship.scene),holdRest=envelope(interior.scene),holdRamp=interior.scene.getObjectByName('ramp');
  // Match animateDropship's closed load platform, while retaining the GLB's imported coordinate transform.
  ramp.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.14486));ramp.position.y=.72+.97;ship.scene.updateMatrixWorld(true);
  const rampBox=box(ramp),rampMid=rampBox.getCenter(new T.Vector3()),deck=hit(ramp,new T.Vector3(.45,10,rampMid.z),new T.Vector3(0,-1,0));
  if(!deck)throw Error('No physical raised platform tread at the audit probe');
  apc.scene.position.set(0,deck.point.y-apcRest.min[1],rampMid.z-(apcRest.min[2]+apcRest.max[2])/2);apc.scene.updateMatrixWorld(true);
  const wheels=['wheel_fl','wheel_fr','wheel_rl','wheel_rr'].map(n=>{
   const w=apc.scene.getObjectByName(n);if(!w)throw Error('Missing '+n);const p=w.getWorldPosition(new T.Vector3()),q=hit(ramp,new T.Vector3(p.x,p.y+1,p.z),new T.Vector3(0,-1,0));
   return{name:n,axle:array(p),supported:Boolean(q),platformHit:q?array(q.point):null};
  });
  const carried=envelope(apc.scene),carriedHull=envelope(apc.scene.getObjectByName('hull')),widthDeficit=Math.max(0,apcRest.size[0]-rampBox.getSize(new T.Vector3()).x),lengthDeficit=Math.max(0,apcRest.size[2]-rampBox.getSize(new T.Vector3()).z);
  const cavity=[-.9,0,.98,2,2.8].map(z=>widthProbe(hull,2.05,z)),ceiling=hit(hull,new T.Vector3(0,2,.98),new T.Vector3(0,1,0));
  // This is the interior generator's authored axle/lock alignment, at full APC scale, not a claimed exterior registration.
  const treadSamples=[-1.22,1.22].flatMap(x=>[-2.15,2.15].flatMap(z=>[-.08,-.04,0,.04,.08].map(dz=>hit(holdRamp,new T.Vector3(x,1,z+dz),new T.Vector3(0,-1,0))).filter(Boolean))),interiorTread=treadSamples.sort((a,b)=>b.point.y-a.point.y)[0];if(!interiorTread)throw Error('Missing interior wheel channel');
  apc.scene.position.set(0,interiorTread.point.y-apcRest.min[1],0);apc.scene.updateMatrixWorld(true);
  const collision=contacts(apc.scene,hold),interiorProbes=[.65,.95,1.3,1.7,2.1,2.5,2.8].map(y=>widthProbe(hold,y,0));
  const blockers=[];
  if(widthDeficit>EPS)blockers.push({code:'EXTERIOR_PLATFORM_WIDTH',deficitM:round(widthDeficit)});
  if(lengthDeficit>EPS)blockers.push({code:'EXTERIOR_PLATFORM_LENGTH',deficitM:round(lengthDeficit)});
  if(wheels.some(w=>!w.supported))blockers.push({code:'UNSUPPORTED_WHEELS',wheels:wheels.filter(w=>!w.supported).map(w=>w.name)});
  const cavityWidths=cavity.filter(p=>p.width!==null).map(p=>p.width);if(cavityWidths.length&&Math.min(...cavityWidths)<apcRest.size[0])blockers.push({code:'EXTERIOR_CAVITY_WIDTH',minimumMeasuredWidthM:Math.min(...cavityWidths),apcWidthM:apcRest.size[0]});
  if(ceiling&&carried.max[1]>ceiling.point.y)blockers.push({code:'EXTERIOR_CAVITY_HEIGHT',loadedApcTopY:carried.max[1],measuredCeilingY:round(ceiling.point.y),fixedHullTopY:carriedHull.max[1],overlapM:round(carried.max[1]-ceiling.point.y)});
  if(collision.trianglePairs)blockers.push({code:'INTERIOR_GEOMETRY_INTERSECTIONS',trianglePairs:collision.trianglePairs,clusters:collision.clusters});
  return{
   status:blockers.length?'BLOCKED':'NO_BLOCKER_FOUND',cargoFitValidated:false,
   scope:'Full-scale shipped APC, closed door and deployed turret; raised exterior platform and independent interior axle alignment. No loading trajectory or turret stow is certified.',
   sources:{apc:{sha256:apc.sha256,bytes:apc.bytes},exterior:{sha256:ship.sha256,bytes:ship.bytes},interior:{sha256:interior.sha256,bytes:interior.bytes}},
   geometry:{apc:apcRest,dropship:shipRest,interior:holdRest},
   exterior:{platform:envelope(ramp),deckProbe:array(deck.point),carriedApc:carried,carriedFixedHull:carriedHull,wheels,cavityWidthProbes:cavity,ceilingY:ceiling?round(ceiling.point.y):null},
   interior:{alignment:{translation:array(apc.scene.position),scale:[1,1,1],axles:'x +/-1.22 m, z +/-2.15 m (authored lock/channel alignment)'},treadY:round(interiorTread.point.y),widthProbes:interiorProbes,contacts:collision},
   blockers,
   limits:['The standalone interior has no verified transform into the exterior cargo shell.','Absence of sampled blockers would not certify a continuous loading path.','The APC turret remains deployed; no geometry is hidden, removed or scaled to obtain a fit.','Source photographs establish transport role and relative appearance, not an authenticated cargo-volume drawing.']
  };
 }finally{restore.forEach(fn=>fn());}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const report=await auditUd4lCargo();process.stdout.write(JSON.stringify(report,null,2)+'\n');
 process.stderr.write(`UD-4L cargo capacity: ${report.status}; validated=${report.cargoFitValidated}; ${report.blockers.length} blockers\n`);
 if(process.argv.includes('--require-fit')&&(!report.cargoFitValidated||report.blockers.length))process.exitCode=2;
}
