import {buildWeapon,animateWeapon} from './figures.mjs';

// Release from the current hand socket in either camera. The destination,
// item identity and contents come exclusively from the field operation.
export function createGroundArmView(T,{actor,op,finishFor,wear}){
 const falling=new Map(),tmp=new T.Vector3(),end=new T.Vector3(),axis=new T.Vector3(1,0,0);
 const rot=new T.Quaternion(),tilt=new T.Quaternion(),angles=new T.Euler();
 const gun=op?.arsenal,site=op?.site;
 function release(item,mesh){
  if(!mesh||!item?.id)return;
  mesh.updateWorldMatrix(true,false);
  falling.set(item.id,{time:op.time,matrix:mesh.matrixWorld.clone(),orientation:mesh.getWorldQuaternion(new T.Quaternion())});
 }
 function build(q){
  const serial=q.weapon,record=gun.service(serial),w=buildWeapon(serial,finishFor(serial),record.parts);
  wear?.(w,record.wear);
  const root=new T.Group();root.name='ground-weapon-'+q.id;
  const data=root.userData;
  data.weapon=serial;data.serial=q.id;data.rounds=gun.rounds(serial);data.finish=record.finish;
  data.magazine=gun.feeds.inspect(serial)?.mounted??null;
  animateWeapon(w,Infinity,Infinity,{absent:gun.feeds.absent(serial),pairedOff:true,
   count:data.rounds,capacity:gun.capacity(serial),fraction:gun.rounds(serial)/gun.capacity(serial)});
  // Hidden magazines and the unpaired M240 have no contact with the floor.
  // Compute one precise support envelope on spawn, then reuse it at rest.
  const box=new T.Box3(),vertex=new T.Vector3();
  w.updateMatrixWorld(true);
  w.traverseVisible(mesh=>{
   const points=mesh.isMesh&&mesh.geometry.attributes.position;
   if(!points)return;
   for(let i=0;i<points.count;i++)box.expandByPoint(vertex.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld));
  });
  // The drop point denotes the centre, not the pistol grip or muzzle.
  const centre=box.getCenter(new T.Vector3());
  const flight=falling.get(q.id);
  if(flight)flight.start=w.worldToLocal(centre.clone()).applyMatrix4(flight.matrix);
  w.position.sub(centre);root.add(w);
  const slopeX=(site.ground(q.x+.12,q.z)-site.ground(q.x-.12,q.z))/.24;
  const slopeZ=(site.ground(q.x,q.z+.12)-site.ground(q.x,q.z-.12))/.24;
  const normal=tmp.set(Math.abs(slopeX)<.7?-slopeX:0,1,Math.abs(slopeZ)<.7?-slopeZ:0).normalize();
  const to=new T.Quaternion().setFromEuler(angles.set(0,q.yaw,Math.PI/2,'YXZ'));
  to.premultiply(tilt.setFromUnitVectors(new T.Vector3(0,1,0),normal));
  return {root,weapon:w,to,floor:(centre.x-box.min.x)/normal.y};
 }
 function update(){
  if(!gun?.dropCount){falling.clear();return;}
  const p=op.player;
  for(const q of gun.dropped){
   if((q.x-p.x)**2+(q.z-p.z)**2>48**2){falling.delete(q.id);continue;}
   const {root,to,floor}=actor('weapon-drop-'+q.id,()=>build(q));
   const f=falling.get(q.id);
   end.set(q.x,q.y+floor+.004,q.z);
   root.position.copy(end);root.quaternion.copy(to);
   if(!f?.start)continue;
   const age=Math.max(0,op.time-f.time),dy=Math.max(.06,f.start.y-end.y);
   const length=Math.sqrt(2*dy/9.81),t=Math.min(1,age/length);
   if(t<1){
    root.position.copy(f.start).lerp(end,t);root.position.y=f.start.y+(end.y-f.start.y)*t*t;
    root.quaternion.copy(f.orientation).slerp(to,t);
   }else if(age<length+.134){
    const bounce=Math.sin(Math.PI*(age-length)/.134);
    root.position.y+=bounce*.022;
    root.quaternion.multiply(rot.setFromAxisAngle(axis,bounce*.028));
   }else falling.delete(q.id);
  }
  for(const [id,f] of falling)if(op.time-f.time>1.3)falling.delete(id);
 }
 return {release,update};
}
