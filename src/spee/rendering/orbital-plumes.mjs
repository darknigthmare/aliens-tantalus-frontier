import {nearbyLimit} from './nearby-air.mjs';

// Each instance is a local box with a unit-length axis. The fragment program integrates the
// segment between the two intersections. Only material expelled by a vent or nozzle emits light.
const vertexShader=`
attribute vec4 gas;
varying vec3 localEye,exitPoint;
varying vec4 phaseColour;
varying float aspect,depth;
void main(){
 mat4 frame=modelMatrix*instanceMatrix;
 vec3 x=frame[0].xyz,y=frame[1].xyz,z=frame[2].xyz;
 vec3 d=cameraPosition-frame[3].xyz;
 localEye=vec3(dot(d,x)/dot(x,x),dot(d,y)/dot(y,y),dot(d,z)/dot(z,z));
 aspect=length(z)/length(x);
 exitPoint=position;
 phaseColour=gas;
 vec4 view=viewMatrix*frame*vec4(position,1.);
 depth=-view.z;
 gl_Position=projectionMatrix*view;
}`;

const fragmentShader=`
uniform mat4 projectionMatrix;
uniform float time;
uniform int samples;
varying vec3 localEye,exitPoint;
varying vec4 phaseColour;
varying float aspect,depth;
void main(){
 vec3 ray=exitPoint-localEye;
 vec3 inv=1./mix(min(ray,vec3(-.000001)),max(ray,vec3(.000001)),step(vec3(0.),ray));
 vec3 front=min((vec3(-1.,-1.,0.)-localEye)*inv,(vec3(1.)-localEye)*inv);
 float start=max(0.,max(front.x,max(front.y,front.z)));
 if(start>=1.)discard;
 float stepSize=(1.-start)/float(samples);
 float chord=length(ray*vec3(1.,1.,aspect))*stepSize;
 bool leak=phaseColour.w<0.;
 float clock=time*(leak?1.84:3.3)+abs(phaseColour.w);
 float transmittance=1.,first=1.;
 vec3 colour=vec3(0.);
 for(int i=0;i<8;i++){
  if(i>=samples)break;
  float t=start+(float(i)+.5)*stepSize;
  vec3 p=localEye+ray*t;
  float z=p.z;
  float k=13.*z-clock;
  float twist=sin(1.7*k+3.*p.y)*cos(k-.8*p.x);
  float size=leak?.083+.84*z:.62+.29*z;
  vec2 bend=vec2(sin(k+twist),cos(.52*k))*z*(leak?.109:.049);
  float r=length(p.xy+bend)/size;
  if(r>=1.)continue;
  float core=(1.-r*r)*(1.-r*r);
  float base=smoothstep(.0,.034,z)*(1.-smoothstep(.26,1.,z));
  float cloud=.61+.31*twist+.08*sin(35.*z-4.*clock+3.*p.x);
  float rings=.69+.31*sin(34.*z/(1.+.71*z)-clock+twist);
  float den=base*core*(leak?cloud*.56:rings*1.14);
  if(den<.002)continue;
  first=min(first,t);
  float a=1.-exp(-den*min(2.4,chord));
  vec3 hue=phaseColour.rgb;
  if(!leak)hue=mix(hue,vec3(1.1,1.3,1.5)*max(hue.r,hue.b),core*(1.-z)*.68);
  colour+=hue*a*transmittance;
  transmittance*=1.-a;
 }
 if(transmittance>.999)discard;
 // Depth test at the first occupied sample. An opaque hull hides a jet on the far side.
 float d=max(.001,first*depth);
 gl_FragDepth=clamp(.5*(1.-projectionMatrix[2].z+projectionMatrix[3].z/d),0.,1.);
 gl_FragColor=vec4(colour,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

const sat=x=>Math.min(1,Math.max(0,x));
const limitFor=q=>q>.85?8:q>.6?5:0;

export function createGasPlumes(T,root,quality=1){
 const pose=new T.Object3D(),axis=new T.Vector3(0,0,1),eye=new T.Vector3(),forward=new T.Vector3();
 const local=new T.Vector3(),tint=new T.Color(),origin=new T.Vector3(),direction=new T.Vector3();
 const lamps={time:{value:0},samples:{value:quality>.85?8:5}};
 let mesh=null,gas=null,limit=limitFor(quality),calm=false,count=0,dead=false;
 const scores=new Float32Array(8);
 function allocate(){
  const shape=new T.BoxGeometry(2,2,1).translate(0,0,.5);
  gas=new T.InstancedBufferAttribute(new Float32Array(32),4).setUsage(T.DynamicDrawUsage);
  shape.setAttribute('gas',gas);
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:lamps,
   blending:T.AdditiveBlending,side:T.BackSide,transparent:true,depthWrite:false,depthTest:true});
  mesh=new T.InstancedMesh(shape,material,8);
  mesh.name='local-gas';mesh.frustumCulled=false;mesh.visible=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;root.add(mesh);
 }
 function volumeLevel(level,pressure=0,reduce=false){
  limit=nearbyLimit(level,pressure);
  lamps.samples.value=limit>=7?8:limit>=4?5:3;
  calm=!!reduce;
  if(mesh){
   mesh.count=Math.min(mesh.count,limit);
   mesh.visible=mesh.count>0;
  }
 }
 function begin(camera,time){
  count=0;
  if(mesh)mesh.visible=false;
  if(!limit||dead)return false;
  lamps.time.value=(time%8192)*(calm?.21:1);
  camera.getWorldPosition(eye);camera.getWorldDirection(forward);
  return true;
 }
 function send(p,n,radius,length,colour,power,leak=false,seed=1){
  if(dead||!limit||!(power>.005&&length>.01&&radius>.002))return;
  local.copy(p).sub(eye);
  const d2=local.lengthSq();
  if(!Number.isFinite(d2+power+length+radius)||d2>(length*170)**2||local.dot(forward)<-(length+radius))return;
  const score=power*radius*length/(1+d2);
  let i=count;
  if(i===limit){
   i=0;for(let j=1;j<limit;j++)if(scores[j]<scores[i])i=j;
   if(scores[i]>=score)return;
  }
  if(!mesh)allocate();
  if(i===count)count++;
  pose.position.copy(p);pose.scale.set(radius,radius,length);
  pose.quaternion.setFromUnitVectors(axis,n);pose.updateMatrix();
  mesh.setMatrixAt(i,pose.matrix);
  tint.set(colour).multiplyScalar(power);
  gas.setXYZW(i,tint.r,tint.g,tint.b,(leak?-1:1)*(.5+seed));
  scores[i]=score;
 }
 function nozzles(items,push,colour,extent=10){
  if(!items?.length||push<.02)return;
  for(let i=0;i<items.length;i++){
   const o=items[i],size=o.geometry.parameters;
   o.getWorldPosition(origin);
   const scale=local.setFromMatrixColumn(o.matrixWorld,0).length();
   const r=size.radiusBottom*scale;
   direction.set(0,-1,0).transformDirection(o.matrixWorld);
   origin.addScaledVector(direction,size.height*.48*scale);
   send(origin,direction,r*1.51,r*extent*(.21+.79*push),colour,push*1.34,false,i*.369);
  }
 }
 function end(){
  if(!mesh)return;
  mesh.visible=!!count;mesh.count=count;
  if(count){mesh.instanceMatrix.needsUpdate=true;gas.needsUpdate=true;}
 }
 function dispose(){
  if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();}
  mesh=null;gas=null;dead=true;
 }
 return {get mesh(){return mesh;},get calm(){return calm;},get enabled(){return limit>0&&!dead;},
  begin,end,send,nozzles,dispose,volumeLevel};
}


// The first valve isolates a circuit. Hull seams, in contrast, seal independently.
export const openVent=(site,step)=>!site.done&&!step.done&&
 (site.id==='hull'?step.kind==='seam':(site.id==='life'||site.id==='engines')&&step.kind==='valve'&&step.stage===0);

export function createSuitGas(T,root,quality){
 const plumes=createGasPlumes(T,root,quality);
 const origin=new T.Vector3(),normal=new T.Vector3(),lampAt=new T.Vector3(),beam=new T.Vector3(),offset=new T.Vector3();
 function update(camera,time,eva,lamp,work){
  if(!plumes.begin(camera,time))return;
  lamp.getWorldPosition(lampAt);lamp.target.getWorldPosition(beam).sub(lampAt).normalize();
  let i=0;
  for(const site of eva.sites){
   normal.fromArray(site.n);
   for(const step of site.steps){
    if(!openVent(site,step))continue;
    origin.fromArray(step.pos);
    offset.copy(origin).sub(lampAt);
    const d2=offset.lengthSq();
    if(d2>70*70)continue;
    const seam=step.kind==='seam',closing=work===step?sat(eva.player.use/eva.player.useNeed):0;
    const aim=sat((beam.dot(offset.normalize())-Math.cos(lamp.angle))/.095);
    const lit=lamp.visible?aim*sat(lamp.intensity/(2+d2)):0;
    const power=(.19+.45*lit+.35*closing)*(1-.91*closing);
    plumes.send(origin,normal,seam?.44:.75,(seam?3.4:5.7)*(1-.81*closing),0xa4cdff,power,true,++i);
   }
  }
  plumes.end();
 }
 return {get mesh(){return plumes.mesh;},get calm(){return plumes.calm;},
  update,dispose:plumes.dispose,volumeLevel:plumes.volumeLevel};
}

export function approachJets(plumes,contacts,models){
 for(const c of contacts){
  const g=models.get(c.id);
  if(!g?.visible||!g.userData.nozzles)continue;
  const hostile=c.kind==='raider',barge=c.kind==='barge';
  const power=sat(Math.hypot(...c.vel)/(hostile?74:barge?22:5.8));
  plumes.nozzles(g.userData.nozzles,power,hostile?0xff742e:barge?0x759cff:0x74deff,hostile?9:7);
 }
}

// Reuse the fallback cones in the lowest tier and when the optional image chain is absent.
export function createCruiseGas(T,root,ship,cones){
 const plumes=createGasPlumes(T,root);
 let push=0;
 const legacy=()=>{
  const visible=push>.02&&!plumes.mesh?.visible;
  for(const cone of cones)cone.visible=visible;
 };
 return {get mesh(){return plumes.mesh;},get calm(){return plumes.calm;},
  update(camera,time,power){
   push=power;
   if(plumes.begin(camera,time)){
    if(ship.visible)plumes.nozzles(ship.userData.eng,push,0x5386ff,21);
    plumes.end();
   }
   legacy();
  },
  volumeLevel(...args){plumes.volumeLevel(...args);legacy();},
  dispose:plumes.dispose};
}
