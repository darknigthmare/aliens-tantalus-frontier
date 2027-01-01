// The accepted cargo controller poses the unchanged full-scale vehicles.
// The four platform restraints are project gameplay fittings, not certified film details.
import {HANGAR_CARGO_APC_POSE} from '../game/aboard-plan.mjs';
import {animateDropship,animateApc} from './figures.mjs';

export function createDropshipCargoView(T,{dropship,apc}){
 if(!dropship?.userData.ramp||!apc)throw new TypeError('Cargo view requires the actual dropship platform and APC');
 const parent=apc.parent,root=new T.Group(),geometries=[],materials=[],clamps=[],wheels=apc.userData.wheels??[],angles=wheels.map(w=>w.rotation.x),originalScale=apc.scale.clone(),position=new T.Vector3(),rotation=new T.Quaternion(),parentRotation=new T.Quaternion(),euler=new T.Euler(0,0,0,'YXZ');
 const ramp=dropship.userData.ramp,frame=dropship.userData.frame,slope=Math.atan2(frame.openRear-frame.openFront,frame.length),closed=new T.Matrix4().compose(new T.Vector3(0,frame.closedDeck,frame.centerZ),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-slope),new T.Vector3(1,1,1)),inverse=closed.invert(),[tx,,tz]=HANGAR_CARGO_APC_POSE.translation,pitch=HANGAR_CARGO_APC_POSE.pitch;
 // This off-scene copy probes a proposed move without touching the displayed lift.
 const supportFrame=new T.Group(),supportRamp=ramp.clone(true);
 supportFrame.add(supportRamp);
 const surface=deckSurface(T,supportRamp);
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.56,metalness:.65,...extra});materials.push(m);return m;},steel=mat(0x353c3b),yellow=mat(0xb48b2d),led=mat(0x244530,{emissive:0x40de83,emissiveIntensity:.8});
 const box=(into,name,size,material,at)=>{const g=new T.BoxGeometry(...size);geometries.push(g);const m=new T.Mesh(g,material);m.name=name;m.position.set(...at);into.add(m);return m;};
 root.name='ud4l-cargo-restraints';root.userData.gameplayFitting=true;ramp.add(root);
 for(const wheel of wheels){
  const side=Math.sign(wheel.position.x)||1,z=tz+wheel.position.y*Math.sin(pitch)+wheel.position.z*Math.cos(pitch),mount=new T.Group(),jaw=new T.Group();mount.name='cargo-restraint-'+wheel.name;mount.position.copy(new T.Vector3(tx+side*1.74,frame.closedDeck+.035,z).applyMatrix4(inverse));mount.rotation.x=slope;root.add(mount);
  box(mount,'restraint-base',[.25,.07,.72],steel,[0,.035,0]);box(mount,'restraint-guide',[.12,.06,.48],yellow,[side*.04,.10,0]);
  jaw.name='restraint-jaw';mount.add(jaw);box(jaw,'restraint-pawl',[.09,.42,.38],yellow,[0,.29,0]);box(jaw,'restraint-pad',[.025,.28,.30],steel,[-side*.0325,.30,0]);
  const indicator=box(mount,'restraint-status',[.09,.025,.10],led,[side*.045,.145,.24]),rod=box(mount,'restraint-actuator',[1,.035,.035],steel,[0,.13,0]);
  clamps.push({wheel:wheel.name,mount,jaw,indicator,rod,side});
 }
 let previous=null,disposed=false;
 function reparent(target){if(apc.parent===target)return;if(target)target.add(apc);else apc.removeFromParent();apc.scale.copy(originalScale);}
 function setWorld(pose){
  reparent(parent);position.set(pose.x,pose.y,pose.z);rotation.setFromEuler(euler.set(pose.pitch??0,pose.yaw??0,0));
  if(parent){parent.updateWorldMatrix(true,false);parent.worldToLocal(position);parent.getWorldQuaternion(parentRotation);rotation.premultiply(parentRotation.invert());}
  apc.position.copy(position);apc.quaternion.copy(rotation);
 }
 return {root,clamps,
  supportCheck(payload,ground){
   const wheelData=payload?.wheels,anchor=payload?.anchor;
   if(disposed||wheelData?.length!==4||!anchor||!['x','z'].every(k=>Number.isFinite(anchor[k]))||!['y','yaw','pitch','roll'].every(k=>anchor[k]===undefined||Number.isFinite(anchor[k]))||!Number.isFinite(payload.lift))return [false,false,false,false];
   const lift=Math.max(0,Math.min(1,payload.lift));supportFrame.position.set(anchor.x,anchor.y??0,anchor.z);supportFrame.rotation.set(anchor.pitch??0,anchor.yaw??0,anchor.roll??0,'YXZ');supportRamp.position.set(0,(frame.openRear+frame.openFront)/2*(1-lift)+frame.closedDeck*lift,frame.centerZ);supportRamp.rotation.set(-slope*lift,0,0);supportFrame.updateMatrixWorld(true);surface.pose();
   return wheelData.map(w=>{
    if(!['x','y','z','radius'].every(k=>Number.isFinite(w[k]))||w.radius<=0)return false;
    // The authored deck has separate raised tread ribs. Probe a 5 cm tyre contact
    // patch rather than accepting a cached hit on a neighbouring rib from the audit.
    const tolerance=Number.isFinite(w.tolerance)?Math.max(0,w.tolerance):.015;
    return [0,-.025,.025].some(offset=>{
     const x=w.x+Math.sin(anchor.yaw??0)*offset,z=w.z+Math.cos(anchor.yaw??0)*offset;
     const y=Math.max(w.y,(anchor.y??0)+frame.closedDeck)+10;
     const floor=surface.cast(x,y,z)??ground?.(x,z);
     return Number.isFinite(floor)&&Math.abs(w.y-w.radius-floor)<=tolerance;
    });
   });
  },
  update(state){
   if(disposed||!state)return false;const pose=state.locked?state.local:state.world;if(!pose||!['x','y','z'].every(k=>Number.isFinite(pose[k]))||!Number.isFinite(state.lift))return false;
   dropship.userData.landed=1-Math.max(0,Math.min(1,state.lift));animateDropship(dropship,0);
   if(state.locked){reparent(dropship);apc.position.set(pose.x,pose.y,pose.z);apc.rotation.set(pose.pitch??0,pose.yaw??0,0,'YXZ');}
   else if(state.phase==='deployed'){if(apc.parent!==parent){apc.updateWorldMatrix(true,false);if(parent)parent.attach(apc);else apc.removeFromParent();}}
   else setWorld(pose);
   // Cargo enters with its sliding door shut and its complete turret in the audited rest pose.
   if(!['parked','deployed'].includes(state.phase)){apc.userData.doorOpen=0;animateApc(apc,0);if(apc.userData.turret)apc.userData.turret.rotation.y=0;}
   const rolling=['loading','unloading'].includes(state.phase),local=state.local;
   if(['parked','deployed'].includes(state.phase))wheels.forEach((w,i)=>angles[i]=w.rotation.x);
   if(rolling&&previous?.rolling&&local&&previous.local){const yaw=local.yaw??0,d=(local.x-previous.local.x)*Math.sin(yaw)+(local.z-previous.local.z)*Math.cos(yaw);for(let i=0;i<angles.length;i++)angles[i]+=d/(apc.userData.radius??.66);}
   wheels.forEach((w,i)=>w.rotation.x=angles[i]);previous={rolling,local:local?{...local}:null};
   const lockProgress=Number.isFinite(state.lockProgress)?Math.max(0,Math.min(1,state.lockProgress)):state.locked?1:0;
   for(const c of clamps){c.jaw.position.x=c.side*(.11-.24*lockProgress);c.rod.position.x=c.jaw.position.x/2;c.rod.scale.x=Math.max(.025,Math.abs(c.jaw.position.x));c.mount.userData.locked=Boolean(state.locked);}
   led.color.setHex(state.locked?0x244530:0x654416);led.emissive.setHex(state.locked?0x40de83:0xe89a24);root.userData.phase=state.phase;root.userData.locked=Boolean(state.locked);root.userData.lockProgress=lockProgress;root.userData.paused=Boolean(state.paused);
   apc.updateWorldMatrix(true,true);return true;
  },
  dispose(){
   if(disposed)return;disposed=true;
   // Preserve the carried model's world pose when relinquishing the attachment.
   if(apc.parent===dropship){apc.updateWorldMatrix(true,false);if(parent)parent.attach(apc);else{apc.matrixWorld.decompose(position,rotation,apc.scale);apc.removeFromParent();apc.position.copy(position);apc.quaternion.copy(rotation);}}
   root.removeFromParent();supportFrame.clear();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
  }
 };
}

// The deck is rigid. Index its actual triangles in ramp space once, and transform each
// vertical probe into that frame. Both faces participate even on the thin tread ribs.
export function deckSurface(T,root){
 const ray=new T.Ray(),hit=new T.Vector3(),inverse=new T.Matrix4(),faces=[];
 root.updateWorldMatrix(true,true);
 inverse.copy(root.matrixWorld).invert();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {attributes:{position:p},index,drawRange}=o.geometry;
  const local=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
  const pts=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(local));
  const point=i=>pts[index?index.getX(i):i],end=Math.min(index?.count??p.count,drawRange.start+drawRange.count);
  for(let i=drawRange.start;i+2<end;i+=3){
   const a=point(i),b=point(i+1),c=point(i+2);
   faces.push({a,b,c,mid:new T.Vector3().copy(a).add(b).add(c).multiplyScalar(1/3)});
  }
 });
 function partition(xs){
  const box=new T.Box3(),centres=new T.Box3();
  for(const f of xs){box.expandByPoint(f.a).expandByPoint(f.b).expandByPoint(f.c);centres.expandByPoint(f.mid);}
  box.expandByScalar(1e-8);
  if(xs.length<=12)return {box,faces:xs};
  const {x,y,z}=centres.getSize(new T.Vector3()),axis=x>z&&x>y?'x':y>z?'y':'z';
  xs.sort((a,b)=>a.mid[axis]-b.mid[axis]);
  const n=xs.length>>1;
  return {box,left:partition(xs.slice(0,n)),right:partition(xs.slice(n))};
 }
 const tree=partition(faces);
 let yMax;
 function probe(node){
  if(!ray.intersectBox(node.box,hit))return;
  if(node.faces){
   for(const f of node.faces)if(ray.intersectTriangle(f.a,f.b,f.c,false,hit)){
    hit.applyMatrix4(root.matrixWorld);if(hit.y>yMax)yMax=hit.y;
   }
  }else{probe(node.left);probe(node.right);}
 }
 return {
  pose(){inverse.copy(root.matrixWorld).invert();},
  cast(x,y,z){
   ray.origin.set(x,y,z).applyMatrix4(inverse);ray.direction.set(0,-1,0).transformDirection(inverse);
   yMax=-Infinity;probe(tree);return Number.isFinite(yMax)?yMax:undefined;
  }
 };
}
