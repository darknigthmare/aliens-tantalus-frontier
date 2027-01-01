// Four tapered light volumes in one draw. The rasterized front surface
// handles nearby occluders. Each eye ray is intersected with the analytic
// cone and its cap before integrating the suspended particles.
const vertex=`
 attribute vec4 coneEye;
 attribute vec3 coneTint;
 varying vec3 vLocal,vEye,vTint;
 void main(){
  vLocal=position;vEye=coneEye.xyz;vTint=coneTint*coneEye.w;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`;
const fragment=`
 varying vec3 vLocal,vEye,vTint;
 void main(){
  vec3 ray=normalize(vLocal-vEye);
  float a=dot(ray.xy,ray.xy)-ray.z*ray.z;
  float b=dot(vLocal.xy,ray.xy)-vLocal.z*ray.z;
  float c=dot(vLocal.xy,vLocal.xy)-vLocal.z*vLocal.z;
  float root=sqrt(max(0.,b*b-a*c));
  float cap=ray.z>0.?(1.-vLocal.z)/max(.0001,ray.z):-vLocal.z/min(-.0001,ray.z);
  float edge=a>.0001?(-b+root)/a:1.e4;
  float end=min(cap,edge);
  if(end<=0.)discard;
  float column=0.;
  for(int j=0;j<4;j++){
   vec3 p=vLocal+ray*end*((float(j)+.5)*.25);
   float t=clamp(p.z,0.,1.);
   float radius2=dot(p.xy,p.xy)/max(.0001,t*t);
   float core=1.-smoothstep(.0,.97,radius2);
   column+=core*(1.-smoothstep(.08,.99,t))*(1.-.77*t);
  }
  float energy=.25*column*min(1.25,end*1.6);
  gl_FragColor=vec4(vTint*energy,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;

export function createLandingBeams(T,scene){
 const geometry=new T.ConeGeometry(1,1,16,1,false);
 geometry.translate(0,-.5,0).rotateX(-Math.PI*.5);
 const material=new T.ShaderMaterial({name:'landing-lamp-scatter',transparent:true,
  vertexShader:vertex,fragmentShader:fragment,depthWrite:false,blending:T.AdditiveBlending});
 const eye=new T.InstancedBufferAttribute(new Float32Array(16),4).setUsage(T.DynamicDrawUsage);
 const colour=new T.InstancedBufferAttribute(new Float32Array(12),3);
 geometry.setAttribute('coneEye',eye);geometry.setAttribute('coneTint',colour);
 const mesh=new T.InstancedMesh(geometry,material,4);
 mesh.name='surface-lamp-scatter';mesh.count=0;mesh.visible=false;
 mesh.frustumCulled=false;mesh.renderOrder=3;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const axis=new T.Vector3(),position=new T.Vector3(),localEye=new T.Vector3(),size=new T.Vector3(),forward=new T.Vector3(0,0,1);
 const matrix=new T.Matrix4(),inverse=new T.Matrix4(),rotation=new T.Quaternion(),tint=new T.Color();
 scene.add(mesh);
 function add(f,light,scatter){
  if(!light.active||scatter<.001)return;
  const {spec,side}=light;
  const d=light.position.distanceTo(f.camera.position);
  if(d>87||d<1.6)return;
  const gain=scatter*Math.min(1,(87-d)/38),length=spec.reach*.176;
  const radius=length*(spec.name==='apc'?.147:.181);
  tint.set(spec.colour);
  for(const sign of [-1,1]){
   position.copy(light.position).addScaledVector(side,spec.lateral*sign);
   axis.copy(light.axis).addScaledVector(side,sign*.044).normalize();
   rotation.setFromUnitVectors(forward,axis);
   matrix.compose(position,rotation,size.set(radius,radius,length));
   localEye.copy(f.camera.position).applyMatrix4(inverse.copy(matrix).invert());
   if(localEye.z>=0&&localEye.z<1&&Math.hypot(localEye.x,localEye.y)<localEye.z)continue;
   const i=mesh.count++;
   mesh.setMatrixAt(i,matrix);
   eye.setXYZW(i,localEye.x,localEye.y,localEye.z,gain);
   colour.setXYZ(i,tint.r,tint.g,tint.b);
  }
 }
 function update(f,main,apc,scatter){
  mesh.count=0;add(f,main,scatter);add(f,apc,scatter);
  mesh.visible=mesh.count>0;
  if(mesh.visible)mesh.instanceMatrix.needsUpdate=eye.needsUpdate=colour.needsUpdate=true;
 }
 function dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose();}
 return {mesh,update,dispose};
}
