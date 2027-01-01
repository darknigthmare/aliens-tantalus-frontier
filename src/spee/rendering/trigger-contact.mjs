// Palm centres, roll and finger flexion fitted against horizontal sections
// of the shipped meshes with both Marine skeletons. Grip is in metres.
const right=(id,grip,curl,index,...angles)=>({id,grip,curl,index,angles});
const tracker=right('tracker',[-.02461,-.07497,.02391],.555,.988,-.352,-.365,-.402);
export const TRACKER_LEFT={...tracker,left:true,grip:[-tracker.grip[0],...tracker.grip.slice(1)],
 angles:tracker.angles.map((v,i)=>i===0?v:-v)};
export const FIRING_HAND={
 m314_motion_tracker:tracker,
 m41a_pulse_rifle:right('pulse',[-0.01544,-0.06661,0.0222],0.379,0.602,0.258,-0.428,-0.108),
 m240_incinerator:right('flame',[-0.00561,-0.07296,0.03746],0.567,0.995,-0.308,-0.124,-0.156),
 m4a3_service_pistol:right('service',[-0.0072,-0.05227,0.00443],0.418,0.909,0.027,-0.392,-0.04),
 vp70_pistol:right('machine',[-0.00999,-0.0686,0.01517],0.294,0.99,0.081,-0.497,-0.018),
 m37a2_shotgun:right('pump',[-0.01136,-0.05203,0.00622],0.291,0.997,-0.107,-0.337,-0.087)
};

// Horizontal sections near the three wrapped fingers and the thumb.
// Depth along the grip, rear edge, forward edge, half-width (mm).
// Simple rounded rectangles avoid catching the fingertip on screw heads.
const SECTIONS={
 tracker:[[-7,-31,17,18.5],[21,-31,18,18.5],[38,-33,17,18.5],[57,-33,12,18.5],[78,-34,8,18.5],[97,-36,6,18.5],[111,-34,7,18.5]],
 pulse:[[9,-16,48,16],[32,-21,46,16.5],[41,-25,30,17],[52,-35,16,17],[64,-45,8,17],[90,-58,-4,17],[102,-55,-7,16],[112,-44,-10,15]],
 flame:[[12,-34,30,17],[26,-33,25,17],[39,-32,21,17],[60,-34,20,17],[90,-44,18,17],[119,-54,14,17]],
 service:[[0,-34,26,15],[16,-37,17,16],[40,-46,5,16],[61,-50,-2,16],[76,-47,-7,16],[84,-44,-10,11]],
 machine:[[1,-30,57,14],[30,-22,54,14],[40,-22,26,14],[60,-32,18,14],[86,-41,16,14],[99,-36,12,12]],
 pump:[[-10,-33,30,20],[14,-34,30,20],[30,-42,18,20],[50,-56,6,20],[80,-68,-2,20],[103,-72,-8,20]]
};
export function firingAxes(y,z,q,euler,pose){
 q.setFromEuler(euler.set(...pose.angles,'XYZ'));
 y.set(pose.left?.10:-.10,.30,-1).applyQuaternion(q).normalize();
 z.set(0,1,.22).applyQuaternion(q);
 z.addScaledVector(y,-z.dot(y)).normalize();
}

// One extra offset in the existing closed-hand morph. Work in the same
// wrist frame as the two-bone solver. Both layers (skin and glove) deform
// together and the relaxed hand remains unchanged. Called only on cache miss.
export function fitTriggerGlove(T,rig,source,geo,pose){
 const sections=SECTIONS[pose.id];
 if(!sections&&!pose.fitted)return;
 const key=pose.left?'handL':'handR',hand=source.names.indexOf(key);
 const {position,skinWeight,skinIndex}=geo.attributes,targets=geo.morphAttributes.position;
 const closed=targets[source.morph.grip],trig=targets[source.morph.trig];
 if(!closed||!trig||hand<0||!geo.morphTargetsRelative)return;
 const y=new T.Vector3(),z=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3();
 firingAxes(y,z,new T.Quaternion(),new T.Euler(),pose);
 const matrix=new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y,z),y,z);
 const [gx,gy,gz]=rig.rig.grip;
 matrix.setPosition(v.set((pose.left?-1:1)*Math.abs(gx),gy,gz).applyMatrix4(matrix).negate().add(d.fromArray(pose.grip)));
 matrix.multiply(rig.inv[key]);
 const back=new T.Matrix3().setFromMatrix4(matrix).invert();
 for(let i=0;i<position.count;i++){
  if(pose.left?position.getX(i)<0:position.getX(i)>=0)continue;
  let weight=0;
  for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===hand)weight=skinWeight.getComponent(i,k);
  if(weight<.19)continue;
  // The twist bone contributes up to 7 percent even at the fingertips.
  // Taper it out between the wrist crease and the base of the fingers.
  v.fromBufferAttribute(position,i);
  const u=Math.min(1,Math.max(0,(-d.copy(v).applyMatrix4(rig.inv[key]).y+.03)/.064));
  if(!u)continue;
  const blend=u*u*(3-2*u);
  if(weight<1){
   for(let k=0;k<4;k++){
    const w=skinWeight.getComponent(i,k);
    skinWeight.setComponent(i,k,w+(Number(skinIndex.getComponent(i,k)===hand)-w)*blend);
   }
   weight+=(1-weight)*blend;
  }
  if(!sections)continue;
  v.add(d.fromBufferAttribute(closed,i)).add(d.fromBufferAttribute(trig,i));
  v.applyMatrix4(matrix).multiplyScalar(1000);
  const h=-v.y;
  if(h<sections[0][0]-28||h>sections.at(-1)[0]+3)continue;
  let j=1;while(j<sections.length-1&&sections[j][0]<h)j++;
  const a=sections[j-1],b=sections[j],k=Math.min(1,Math.max(0,(h-a[0])/(b[0]-a[0])));
  const at=c=>a[c]+(b[c]-a[c])*k,rear=at(1),front=at(2),w=at(3);
  const side=Math.abs(v.x)-w,along=Math.max(v.z-front,rear-v.z);
  const r=7.6,dx=Math.max(0,r+side),dz=Math.max(0,r+along);
  const distance=Math.hypot(dx,dz),depth=r-distance-Math.min(0,r+Math.max(side,along));
  if(depth<=-1)continue;
  const amount=Math.min(10,depth+1)*weight*blend*.001;
  if(distance>.001)d.set(dx*Math.sign(v.x),0,dz*Math.sign(v.z-(front+rear)/2)).normalize();
  else if(side>along)d.set(Math.sign(v.x),0,0);
  else d.set(0,0,Math.sign(v.z-(front+rear)/2));
  d.multiplyScalar(amount).applyMatrix3(back).add(v.fromBufferAttribute(closed,i));
  closed.setXYZ(i,d.x,d.y,d.z);
 }
}
