// The reviewed HMS has a right optic and left radio/boom. Its separate lead reaches the collar.
export function createSmartgunHms(T,h,root){
 const face=h.f??h.head;face.add(root);root.name='m56_hms';
 // Keep the microphone supplied by an actually worn helmet/headset; do not draw a second boom.
 const microphone=root.getObjectByName('microphone_left');if(microphone&&h.headgearMicrophone)microphone.visible=false;
 const count=13,sides=6,positions=new Float32Array(count*sides*3),normals=new Float32Array(positions.length),indices=[];
 for(let i=0;i<count-1;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides,c=a+sides,d=b+sides;indices.push(a,b,c,b,d,c);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));geometry.setIndex(indices);
 const cable=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x191b18,roughness:.95,metalness:0}));cable.name='m56-hms-cable';cable.castShadow=true;cable.receiveShadow=true;cable.frustumCulled=false;h.body.add(cable);
 const a=new T.Vector3(),b=new T.Vector3(),control=new T.Vector3(),point=new T.Vector3(),tangent=new T.Vector3(),side=new T.Vector3(),normal=new T.Vector3(),radial=new T.Vector3(),inverse=new T.Matrix4();
 function update(){
  face.updateWorldMatrix(true,false);h.chest.updateWorldMatrix(true,false);h.body.updateWorldMatrix(true,false);inverse.copy(h.body.matrixWorld).invert();
  a.set(.119,.004,-.006).applyMatrix4(face.matrixWorld).applyMatrix4(inverse);
  b.set(h.fit.sh.x*.72,h.fit.sh.y-.1,h.fit.sh.z-.04).applyMatrix4(h.chest.matrixWorld).applyMatrix4(inverse);
  control.copy(a).lerp(b,.5);control.x+=.035;control.z-=.025;
  for(let i=0;i<count;i++){
   const t=i/(count-1),u=1-t;point.copy(a).multiplyScalar(u*u).addScaledVector(control,2*u*t).addScaledVector(b,t*t);
   tangent.copy(control).sub(a).multiplyScalar(u).addScaledVector(normal.copy(b).sub(control),t).normalize();side.set(Math.abs(tangent.y)>.9?1:0,Math.abs(tangent.y)>.9?0:1,0).cross(tangent).normalize();normal.crossVectors(tangent,side);
   for(let j=0;j<sides;j++){const angle=j/sides*Math.PI*2,k=(i*sides+j)*3;radial.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(normal,Math.sin(angle));positions[k]=point.x+radial.x*.0018;positions[k+1]=point.y+radial.y*.0018;positions[k+2]=point.z+radial.z*.0018;normals[k]=radial.x;normals[k+1]=radial.y;normals[k+2]=radial.z;}
  }
  geometry.attributes.position.needsUpdate=true;geometry.attributes.normal.needsUpdate=true;
 }
 update();return {root,cable,update,dispose(){geometry.dispose();cable.material.dispose();}};
}
