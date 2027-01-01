// A world-anchored patch of local weather. ECEF residuals are formed in doubles
// before upload. The eye never drags the field along during a view change.
import {weatherSeconds} from '../game/planet-weather.mjs';

const modes={
 rain:{id:0,velocity:9.6,diameter:.007,tint:0xb8ccdf},
 snow:{id:1,velocity:1.55,diameter:.036,tint:0xe6edf2},
 dust:{id:2,velocity:.09,diameter:.051,tint:0xe4b883},
 methane:{id:0,velocity:1.7,diameter:.014,tint:0xeecf9e},
 acid:{id:0,velocity:4.7,diameter:.011,tint:0xd9da95}
};
const wrap=x=>x-Math.floor(x);
const clamp=x=>Math.max(0,Math.min(1,x));
const limit=[896,1856,3480];
const vertex=`
attribute vec4 seed;
uniform mat3 toBody;
uniform vec3 anchor,wind,craft;
uniform vec4 fall,rate;
uniform float pixel;
varying vec3 wxUV;
void main(){
 float span=fall.x,opacity=fall.y,mode=fall.z,calm=fall.w;
 float age=fract(seed.w+rate.x),phase=6.283185*age+seed.y*7.;
 vec3 velocity=wind*(.82+.36*seed.w);
 vec3 drift=velocity*(age-.5)*rate.w;
 if(mode>.5){
  drift.xz+=vec2(sin(phase),cos(phase*2.))*(.22+.24*seed.y)*(1.-.7*calm);
 }
 // The nearest periodic copy is entirely faded out before the cell wraps.
 vec3 p=(fract(seed.xyz-anchor+toBody*drift/span+.5)-.5)*span*toBody;
 float distanceM=length(p);
 float fade=(1.-smoothstep(.31,.49,distanceM/span))*smoothstep(.9,2.4,distanceM);
 fade*=smoothstep(0.,.135,age)*(1.-smoothstep(.83,1.,age));
 vec3 v=mat3(viewMatrix)*p;
 float height=p.y+rate.y;
 if(fade<.003||v.z>-.12||height<-.1){
  wxUV=vec3(0.);gl_Position=vec4(3.,3.,3.,1.);return;
 }
 vec3 motion=mat3(viewMatrix)*(velocity-craft);
 vec2 slope=motion.xy-motion.z*v.xy/v.z;
 float speed=length(slope);
 vec2 axis=speed>.001?slope/speed:vec2(0.,1.);
 vec2 side=vec2(axis.y,-axis.x);
 float diameter=rate.z*(.7+.61*seed.w);
 float radius=max(diameter*.5,pixel*(-v.z)*.73);
 float blur=mode<.5?.012:.0033;
 float trail=radius+min(speed*blur*(1.-calm*.68),distanceM*.048);
 v.xy+=position.x*side*radius+position.y*axis*trail;
 wxUV=vec3(position.xy,opacity*fade*(.68+.32*seed.w)*smoothstep(-.1,.07,height));
 gl_Position=projectionMatrix*vec4(v,1.);
}`;
const fragment=`
varying vec3 wxUV;
uniform vec3 tint;
uniform vec4 fall;
void main(){
 float alpha=(1.-smoothstep(.12,1.,dot(wxUV.xy,wxUV.xy)))*wxUV.z;
 if(alpha<.005)discard;
 gl_FragColor=vec4(tint,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

const slot=value=>({value});
function field(T,root){
 let rng=48799;
 const rand=()=>{rng=(1664525*rng+1013904223)>>>0;return rng/4294967296;};
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:limit[2]*4},rand),4));
 const u={toBody:slot(new T.Matrix3()),anchor:slot(new T.Vector3()),wind:slot(new T.Vector3()),craft:slot(new T.Vector3()),
  fall:slot(new T.Vector4()),rate:slot(new T.Vector4()),pixel:slot(.002),tint:slot(new T.Color())};
 const m=new T.ShaderMaterial({name:'orbital-precipitation',uniforms:u,vertexShader:vertex,fragmentShader:fragment,
  depthTest:true,depthWrite:false,transparent:true});
 const mesh=new T.Mesh(g,m),viewport=new T.Vector2();
 mesh.name='orbital-precipitation';mesh.frustumCulled=false;mesh.renderOrder=-58;
 mesh.onBeforeRender=(renderer,_scene,camera)=>{
  const height=renderer.getRenderTarget()?.height??renderer.getDrawingBufferSize(viewport).y;
  u.pixel.value=2/(camera.projectionMatrix.elements[5]*Math.max(1,height));
 };
 root.add(mesh);
 return {mesh,g,m,u};
}
export function createPlanetPrecipitation(T,root,scene){
 let data=null,closed=false,phase=null;
 const groundFog=new T.FogExp2(0x9eaabe,0);
 function hide(){
  phase=null;
  if(data){data.mesh.visible=false;data.g.instanceCount=0;}
  if(scene.fog===groundFog)scene.fog=null;
 }
 function update(f,c,basis,tier,visibilityM=f.air?.visibilityM){
  if(closed)return;
  if(!root.visible||!c||f.weather?.enabled===false){hide();return;}
  if(f.airborne===false&&(!scene.fog||scene.fog===groundFog)){
   groundFog.color.fromArray(f.terrainLighting?.hazeColor??[.14,.20,.27]);
   groundFog.density=Math.sqrt(3.912)/Math.max(1,visibilityM??Infinity);
   scene.fog=groundFog;
  }else if(scene.fog===groundFog)scene.fog=null;
  const mode=modes[c.phase],amount=c.precipitation;
  phase=null;
  if(!mode||amount<.012||f.sheltered){
   if(data){data.mesh.visible=false;data.g.instanceCount=0;}
   return;
  }
  data??=field(T,root);
  const {mesh,g,u}=data;
  mesh.visible=true;phase=c.phase;
  const calm=f.calm?1:0,speed=calm?.61:1;
  g.instanceCount=Math.floor(limit[tier]*(.34+.66*amount)*(1-.32*calm));
  const span=f.airborne?(phase==='acid'?940:phase==='dust'||phase==='methane'?164:72):32;
  // The planet-relative camera changes its tangent origin constantly. Use
  // only the remainder of the absolute position in the particle domain.
  u.toBody.value.copy(basis);
  const shift=u.anchor.value.copy(f.camera.position);
  shift.y+=f.body.radiusM;
  shift.applyMatrix3(basis).multiplyScalar(1/span);
  shift.set(wrap(shift.x),wrap(shift.y),wrap(shift.z));
  const lifetime=(mode.id===0?1.13:2.45)/speed;
  const clock=wrap(weatherSeconds(f)/lifetime);
  const surfaceM=f.camera.position.y-c.groundM;
  const gain=(mode.id===1?.85:mode.id===2?.41:.61)*Math.sqrt(amount)*(1-.36*calm);
  u.fall.value.set(span,gain,mode.id,calm);
  u.rate.value.set(clock,surfaceM,mode.diameter,lifetime);
  const wind=u.wind.value.copy(c.wind);
  wind.y-=mode.velocity;wind.multiplyScalar(speed);
  if(f.velocity)u.craft.value.copy(f.velocity);
  else{
   const yaw=f.yaw??0,v=f.speedMps??0;
   u.craft.value.set(Math.sin(yaw)*v,f.verticalMps??0,Math.cos(yaw)*v);
  }
  const day=clamp(((f.sun?.y??.5)+.19)*2.4)*clamp(f.sunFlux??1);
  u.tint.value.setHex(mode.tint).multiplyScalar(.115+.89*day);
 }
 function dispose(){
  if(closed)return;
  closed=true;hide();
  if(data){data.mesh.removeFromParent();data.g.dispose();data.m.dispose();data=null;}
 }
 function stats(){return {phase,drops:data?.g.instanceCount??0,siteFog:scene.fog===groundFog};}
 return {update,hide,dispose,stats};
}
