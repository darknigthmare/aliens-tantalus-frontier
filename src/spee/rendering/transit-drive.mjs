// A metric, ship-local volume for the fictional relay drive. These short
// filaments mark the field, not stars. The navigable sky stays independent.
import {localCarrier} from '../game/carrier-route.mjs';
import {localDirection,unit,V,sub,cross,bound} from '../game/orbital-mechanics.mjs';
const eased=x=>{const t=bound(x,0,1);return t*t*(3-2*t);};
export function transitCradle(T){
 const z0=new T.Vector3(),y0=new T.Vector3(),x0=new T.Vector3(),m=new T.Matrix4(),a=new T.Quaternion(),b=new T.Quaternion();
 const matrix=axes=>m.makeBasis(x0.copy(axes.x),y0.copy(axes.y),z0.copy(axes.z));
 return function axes(f,g){
  const fold=g.type==='fold',z=unit(fold?g.line:sub(g.end,g.start));
  const x=unit(cross(Math.abs(z.y)>.99?V(0,0,1):V(0,1,0),z));
  const progress=g.elapsed/g.durationS,second=progress>=.5,edge=second?1-progress:progress;
  // Match the parked orientation at both ends. Freeze its angular sweep
  // smoothly over a small part of an orbit, even with days per second.
  const orbit=second?g.endOrbit:g.orbit,u0=second?-1:1;
  const dt=u0*.32*Math.tanh(g.durationS*edge*orbit.rate/.32)/orbit.rate;
  const initial=localCarrier(orbit,orbit.epoch+dt).axes;
  const blend=eased(edge/(fold?.09:.075));
  a.setFromRotationMatrix(matrix(initial));
  b.setFromRotationMatrix(matrix({x,y:cross(z,x),z}));
  a.slerp(b,blend);
  m.makeRotationFromQuaternion(a).extractBasis(x0,y0,z0);
  const rotate=k=>localDirection(f.axes,k);
  return {x:rotate(x0),y:rotate(y0),z:rotate(z0)};
 };
}
const VERTEX=`
 attribute vec4 jet;
 uniform float phase,boost,motion;
 varying float shade;
 varying vec2 uvw;
 void main(){
  float t=fract(jet.z+phase*(.68+.54*jet.w));
  float d=mix(760.,-680.,t);
  float span=(16.+136.*jet.w)*boost;
  float z=d+span*position.y;
  vec2 dir=vec2(cos(jet.x),sin(jet.x));
  float r=jet.y+8.*sin(z*.008+jet.x*3.)+z*z*.000065;
  vec4 p=modelViewMatrix*vec4(dir*r,z,1.);
  vec3 axis=normalize(mat3(modelViewMatrix)*vec3(0.,0.,1.));
  vec3 side=cross(normalize(-p.xyz),axis);
  p.xyz+=normalize(side+vec3(.0001))*position.x*(.33+.003*abs(p.z))*(.6+.5*jet.w);
  uvw=position.xy;shade=(.17+.77*jet.w)*boost*(.54+.46*motion)
    *smoothstep(.0,.11,t)*(1.-smoothstep(.77,1.,t))*smoothstep(20.,90.,-p.z);
  gl_Position=projectionMatrix*p;
 }`;
const FRAGMENT=`
 varying vec2 uvw;
 varying float shade;
 void main(){
  float w=exp(-5.*uvw.x*uvw.x)*(1.-uvw.y*uvw.y);
  vec3 colour=mix(vec3(.045,.23,.58),vec3(.62,.95,1.),.5+.5*uvw.y);
  gl_FragColor=vec4(colour,.78*shade*w);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
const LIMIT=640;
export function createTransitDrive(T,carrier){
 const jet=new Float32Array(LIMIT*4),geometry=new T.InstancedBufferGeometry();
 let seed=2179;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<LIMIT;i++)jet.set([rand()*2*Math.PI,92+rand()**1.5*405,rand(),rand()],i*4);
 geometry.setAttribute('jet',new T.InstancedBufferAttribute(jet,4));
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 geometry.setIndex([0,1,2,0,2,3]);
 const uniforms={phase:{value:0},boost:{value:0},motion:{value:0}};
 const material=new T.ShaderMaterial({vertexShader:VERTEX,fragmentShader:FRAGMENT,uniforms,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 material.forceSinglePass=true;
 const layer=new T.Mesh(geometry,material);
 layer.name='vesta-relay-field';layer.frustumCulled=false;layer.visible=false;
 carrier.add(layer);
 function update(f,plan){
  const u=f.mode==='fold'?plan.elapsed/plan.durationS:0;
  const amount=eased(Math.min(u,1-u)/.15);
  layer.visible=amount>.001;
  if(!layer.visible)return;
  geometry.instanceCount=[112,300,LIMIT][f.quality]??300;
  uniforms.phase.value=f.calm?0:4*u;
  uniforms.motion.value=f.calm?0:1;uniforms.boost.value=amount;
 }
 function dispose(){carrier.remove(layer);material.dispose();geometry.dispose();}
 return {update,dispose,layer};
}
