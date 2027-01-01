// Accepted approach state drives the actual exterior, its landing gear and both cameras.
import {buildDropship,animateDropship} from './figures.mjs';
import {machineParts} from './machine-models.mjs';

export function dropshipCockpitFrame(){
 const marker=machineParts('ud4l').find(p=>p.name==='cockpit_frame'),meta=marker?.meta??{},valid=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
 return {eye:marker?marker.pos.toArray():[0,4.66,7.85],scale:valid(meta.cockpitScale)&&meta.cockpitScale.every(x=>x>0&&x<=2)?[...meta.cockpitScale]:[1,1,1],sourceEye:valid(meta.cockpitSourceEye)?[...meta.cockpitSourceEye]:[0,3.16,5.3]};
}

export function createDropshipFlightView(T,scene,camera,cockpit,landing={x:0,y:0,z:0}){
 const root=buildDropship(),lightFrame=new T.Group(),frame=dropshipCockpitFrame(),offset=new T.Vector3(...frame.eye),halfTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),euler=new T.Euler(0,0,0,'YXZ'),forward=new T.Vector3(),center=new T.Vector3(),eye=new T.Vector3(),rotated=new T.Vector3(),initialFar=camera.far;
 root.name='approach-ud4l';lightFrame.name='approach-ud4l-lights';root.userData.landed=0;root.userData.gearDown=0;animateDropship(root,0,{rampOpen:false,gearDown:false});scene.add(root,lightFrame);
 const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),localCenter=box.getCenter(new T.Vector3()),back=Math.max(24,size.z*1.35),height=Math.max(8,size.y*1.6);const dockEye=landing.z-(box.max.z-frame.eye[2]);
 return {root,lightFrame,frame,
  update(dt,s,{third=false,jitter=0}={}){
   const range=Math.max(0,s.range),dock=s.mode==='dock',pitch=dock?0:Math.atan2(range,range*.62+16)*.86,roll=-s.vx*.006*Math.min(1,range/60);
   root.quaternion.setFromEuler(euler.set(pitch,0,roll));
   if(dock){eye.set(landing.x-s.x,landing.y+s.y,-range+dockEye);root.position.copy(eye).sub(rotated.copy(offset).applyQuaternion(root.quaternion));}
   else root.position.set(landing.x-s.x,landing.y+range,landing.z-range*.62);
   animateDropship(root,dt,{rampOpen:!dock&&s.done===true,gearDown:!dock&&range<180});root.updateMatrixWorld(true);
   // The airframe is hidden in first person; its lights keep the same visible world frame.
   lightFrame.position.copy(root.position);lightFrame.quaternion.copy(root.quaternion);lightFrame.updateMatrixWorld(true);
   root.visible=third;cockpit.visible=!third;
   if(third){center.copy(localCenter).applyMatrix4(root.matrixWorld);forward.set(0,0,1).applyQuaternion(root.quaternion);camera.position.copy(center).addScaledVector(forward,-back);camera.position.y+=height;camera.lookAt(center.addScaledVector(forward,size.z*.12));}
   else {camera.position.copy(offset).applyMatrix4(root.matrixWorld);camera.position.y+=jitter;camera.quaternion.copy(root.quaternion).multiply(halfTurn);}
   const far=Math.max(initialFar,Math.hypot(range,range*.62)+300);if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix();}camera.updateMatrixWorld(true);
  },
  dispose(){scene.remove(root,lightFrame);camera.far=initialFar;camera.updateProjectionMatrix();}
 };
}

export function disposeApproachGeometry(group){
 if(!group)return;const shared=new Set(),done=new Set();group.userData.capitalShip?.traverse(o=>{if(o.geometry)shared.add(o.geometry);});
 group.traverse(o=>{if(o.geometry&&!shared.has(o.geometry)&&!done.has(o.geometry)){done.add(o.geometry);o.geometry.dispose();}if(o.isLight)o.dispose?.();});group.removeFromParent();
}
