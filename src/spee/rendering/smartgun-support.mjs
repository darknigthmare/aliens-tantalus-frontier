import {machineReady,buildMachine} from './machine-models.mjs';

// Provisional attachment lug on the alternate smartgun chassis. The original
// M56 includes its own cast socket and does not receive a second one.
export function carriage(E,g,p){
 const u=g.userData;
 if(!p.smart||u.mount)return;
 const {add,cylG,plateG,steel,dark,group}=E;
 const z=Math.min(.48,u.muzzle[2]*.49);
 const y=u.platform==='m56_smartgun'?Math.max(-.187,u.muzzle[1]-.146):u.muzzle[1]-.146;
 const lug=group(g,0,y,z);lug.name='support-clevis';
 add(lug,plateG(.061,.108,.107),steel(),0,.054);
 add(lug,cylG(.036,.036,.034,14),dark(),0,0,0);
 add(lug,cylG(.018,.021,.022,14),steel(),0,-.021,0);
 u.hip=true;u.mount=[0,y-.029,z];
}

// In the folded stop the weapon passes across the abdomen. Neither the
// assistance state nor the player's look direction is changed by the pose.
export function supportedBody(W,arm){
 const k=arm?.fold??0;
 if(k<=0)return;
 W.position.x+=(-.432-W.position.x)*k;
 W.position.y+=.132*k;
 W.position.z+=(.012-W.position.z)*k;
 const rot=W.rotation;
 rot.set(rot.x*(1-k)+(.112+arm.pitch)*k,rot.y*(1-k)+(1.083+arm.side)*k,-.168*k,'YXZ');
}

// Solve both links in camera-local space. Their original end offsets match
// the armour rig. A moving shoulder can follow the gun out for inspection.
export function createBeltSupport(T,held,u){
 if(!u.mount||!machineReady('m56_harness'))return null;
 const carrier=buildMachine('m56_harness',null,false);
 const up=carrier.getObjectByName('arm_upper'),fore=carrier.getObjectByName('arm_fore');
 const eye=new T.Group();eye.name='support-arm';eye.add(up,fore);held.add(eye);
 const q=new T.Quaternion(),turn=new T.Quaternion(),m=new T.Matrix4(),end=new T.Vector3(),chest=new T.Vector3();
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3();
 const delta=new T.Vector3(),elbow=new T.Vector3(),pole=new T.Vector3();
 const upper=.287,radius=Math.hypot(.287,.098);
 function orient(part,a,b){
  part.position.copy(a);
  z.copy(b).sub(a).normalize();x.set(0,1,0).cross(z);
  if(x.lengthSq()<1e-8)x.set(1,0,0);
  x.normalize();y.crossVectors(z,x);
  part.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z));
 }
 function pose(arm,action,aim,calm){
  const k=arm?.fold??0,move=action?Math.min(1,Math.max(0,Math.sin(Math.PI*action.progress)*3)):0;
  const sway=calm?.22:1;
  if(arm){
   held.position.x+=sway*arm.side*.196;
   held.position.y+=sway*arm.pitch*.142;
   const carry=1-move;
   held.position.z+=(.267+.064*aim)*carry;
   held.position.y+=(.04-.008*aim)*carry;
   if(k>0){
    // Use the short arc between the two mechanical stops, even when
    // the camera crosses north or an AUTO track was just interrupted.
    const tuck=k*carry;
    held.position.lerp(delta.set(.361,-.118,-.184),tuck);
    m.makeRotationY(Math.PI+1.052+arm.side*sway);
    q.setFromRotationMatrix(m);
    q.multiply(turn.setFromAxisAngle(x.set(1,0,0),.045+arm.pitch*sway));
    q.multiply(turn.setFromAxisAngle(x.set(0,0,1),-.171));
    held.quaternion.slerp(q,tuck);
   }
  }
  // Express the camera position in weapon coordinates. Link lengths are
  // rigid, including while the rear grip crosses the near plane.
  q.copy(held.quaternion).invert();
  chest.set(.035,-.338,-.16).sub(held.position).applyQuaternion(q);
  end.fromArray(u.mount);
  delta.copy(end).sub(chest);
  const dist=delta.length(),length=Math.min(upper+radius-.003,Math.max(.04,dist));
  if(dist<1e-7)delta.set(0,0,1);else delta.divideScalar(dist);
  chest.copy(end).addScaledVector(delta,-length);
  pole.set(-.83,-.5,-.05).applyQuaternion(q);
  pole.addScaledVector(delta,-pole.dot(delta));
  if(pole.lengthSq()<1e-7)pole.set(0,1,0).cross(delta);
  pole.normalize();
  const c=(upper*upper+length*length-radius*radius)/(2*upper*length);
  elbow.copy(chest).addScaledVector(delta,c*upper).addScaledVector(pole,upper*Math.sqrt(Math.max(0,1-c*c)));
  orient(up,chest,elbow);orient(fore,elbow,end);fore.rotateX(Math.atan2(.098,.287));
 }
 return {pose,up,fore,root:eye};
}
