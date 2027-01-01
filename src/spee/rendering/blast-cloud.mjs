// A single shared program for the seven existing M40/SADAR shells. Each lobe
// carries its own clock so two explosions never restart each other's animation.
import {rayDistance} from '../game/site.mjs';
import {impactSurface} from './weapon-signatures.mjs';

const vertexShader=`
varying vec3 localPos,worldPos;
void main(){
 localPos=position;
 worldPos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(worldPos,1.);
}`;
const fragmentShader=`
varying vec3 localPos,worldPos;
uniform vec4 phase,limit;
float hash(vec3 p){
 p=fract(p*vec3(.1031,.11369,.13787));
 p+=dot(p,p.zyx+19.19);
 return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
 vec3 i=floor(p),u=fract(p),a=vec3(0.,1.,0.);u=u*u*(3.-2.*u);
 return mix(
  mix(mix(hash(i),hash(i+a.yxx),u.x),mix(hash(i+a.xyx),hash(i+a.yyx),u.x),u.y),
  mix(mix(hash(i+a.xxy),hash(i+a.yxy),u.x),mix(hash(i+a.xyy),hash(i+1.),u.x),u.y),u.z);
}
void main(){
 if(dot(limit.xyz,worldPos)<limit.w)discard;
 float age=phase.x;
 vec3 p=localPos*2.35+vec3(phase.y,-age*2.4,age);
 float base=noise3(p);
 float n=.46*base+.34*noise3(p*2.51+base*2.4)+.20*noise3(p*5.25);
 float rim=abs(dot(normalize(localPos),normalize(cameraPosition-worldPos)));
 float glow=(n*.94+rim*.36-age*.74+phase.z);
 vec3 colour=mix(vec3(.016,.012,.014),vec3(.11,.085,.064),n);
 colour=mix(colour,vec3(.77,.058,.005),smoothstep(.19,.42,glow));
 colour=mix(colour,vec3(2.04,.42,.035),smoothstep(.42,.64,glow));
 colour=mix(colour,vec3(2.32,1.58,.65),smoothstep(.64,.99,glow));
 float alpha=smoothstep(.32,.68,n+.24*rim)*smoothstep(.0,.48,rim)*(1.-age*age);
 gl_FragColor=vec4(colour*phase.w,.86*alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function createBlastClouds(T,{site,keep,later,geometry}){
 const uniforms={phase:{value:new T.Vector4()},limit:{value:new T.Vector4()}};
 const material=keep(new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false}));
 return function detonate(e,calm){
  const origin=new T.Vector3(e.x,e.y??site.ground(e.x,e.z)+.3,e.z),surface=origin.clone(),normal=new T.Vector3();
  const face=impactSurface(site,surface,normal),clip=new T.Vector4(0,0,0,-1);
  if(['metal','soil','rock'].includes(face))clip.set(normal.x,normal.y,normal.z,normal.dot(surface));
  const size=Math.max(.31,Math.min(e.radius*.23,1.6));
  for(let i=0;i<7;i++){
   const h=new T.Mesh(geometry,material),a=i*2.4+e.z;
   const direction=new T.Vector3(Math.sin(a),site.zeroG?Math.cos(i*4):.25+i*.14,Math.cos(a)).normalize();
   if(direction.dot(normal)<0)direction.reflect(normal);
   const length=rayDistance(site,origin.toArray(),direction.toArray(),size*(.35+.15*i));
   const phase=new T.Vector4(0,a,i>4?-.42:i===0?.14:-.086*i,calm?.43:1);
   h.name='blast-cloud';h.position.copy(origin);h.scale.setScalar(.23);
   h.onBeforeRender=()=>{
    uniforms.phase.value.copy(phase);uniforms.limit.value.copy(clip);
    material.uniformsNeedUpdate=true;
   };
   later(h,i>4?1.13:.46+i*.06,k=>{
    const t=1-k;phase.x=t;
    h.position.copy(origin).addScaledVector(direction,length*(1-k*k));
    const r=.18+size*(.24+.56*t)*(i>4?1.35:1);
    h.scale.set(r,r*(1+.2*t),r);
   });
  }
 };
}
