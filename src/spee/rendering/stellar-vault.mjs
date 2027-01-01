// A pick is a catalogue entry, not a random pixel in a sky texture. The
// block iterator supplies coarse distant representatives without expanding
// their planetary systems. All renderer uploads are relative to one star.
import {skyHash,vectorLy} from '../core/cosmic-grid.mjs';
import {LIGHT_YEAR} from '../core/spatial.mjs';
import {V,sub,unit,dot,norm,mul,globalDirection,localDirection} from '../game/orbital-mechanics.mjs';
const COLOUR=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`;
const DUST=`
 varying vec2 ndc;
 uniform mat3 inertial;
 uniform mat4 invP,camW;
 uniform float visibleBand;
 // Low-frequency directional dust only. All pinpoints are catalogued.
 float volume(vec3 w){
  float n=sin(21.*w.x+8.*sin(4.5*w.y+2.*w.z))*.5;
  n+=.32*sin(44.*w.z+3.*w.y+sin(103.*w.y)+w.x*19.);
  n+=.11*sin(197.*w.x+w.z*104.+7.*n);
  return n;
 }
 void main(){
  vec3 ray=normalize(inertial*mat3(camW)*(invP*vec4(ndc,.5,1.)).xyz);
  vec3 pole=vec3(.00035,.4971,-.8677),centre=vec3(-.9949,-.097,-.055);
  float q=volume(ray),k=dot(pole,ray)+.022*q,l=dot(ray,centre);
  float plane=.08/(.047+6.*k*k),core=pow(max(0.,l),4.);
  float dark=exp(-abs(k)*66.)*(.54+.32*sin(26.*ray.y+4.*q));
  float dusty=plane*(.57+core)*(.85+.34*q-dark);
  vec3 haze=mix(vec3(.0026,.0048,.0086),vec3(.013,.009,.006),core);
  gl_FragColor=vec4((vec3(.00054,.0013,.0021)+dusty*haze)*visibleBand,1.);
  ${COLOUR}
 }`;
const STAR=`
 uniform mat3 local;
 uniform vec3 eye;
 uniform float scale,gain;
 attribute vec3 tint;
 attribute float power;
 varying vec3 colour;
 varying float radius;
 void main(){
  vec3 ray=normalize(local*(position-eye));
  vec3 view=mat3(viewMatrix)*ray;
  vec4 clip=projectionMatrix*vec4(view,1.);
  gl_Position=vec4(clip.xy,clip.w*.99999,clip.w);
  radius=max(1.,scale*(1.3+power*3.2));
  gl_PointSize=radius;
  colour=tint*gain*(.1+power*1.63);
 }`;
const HALO=`
 varying vec3 colour;
 varying float radius;
 void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float r=dot(q,q);
  if(r>1.)discard;
  float fall=exp(-r*mix(2.,6.,smoothstep(1.,5.,radius)));
  gl_FragColor=vec4(colour*fall,1.);
  ${COLOUR}
 }`;
const tint=k=>k<3250?[1,.46,.23]:k<4450?[1,.66,.43]:k<5550?[1,.84,.69]:k<6850?[1,.96,.91]:k<8800?[.78,.86,1]:[.57,.72,1];

export function createStellarVault(T,scene,atlas,{now=()=>performance.now()}={}){
 // 8 levels × 9³ maximum plus the local measured and authored contacts.
 const max=8*9**3+atlas.named.length+atlas.landmarks.length;
 const g=new T.BufferGeometry(),shared=T.DynamicDrawUsage;
 function buffer(name,width){
  const a=new T.BufferAttribute(new Float32Array(max*width),width).setUsage(shared);
  g.setAttribute(name,a);return a;
 }
 const vec=buffer('position',3),col=buffer('tint',3),power=buffer('power',1);
 const u={local:{value:new T.Matrix3()},eye:{value:new T.Vector3()},scale:{value:1},gain:{value:1}};
 const points=new T.Points(g,new T.ShaderMaterial({vertexShader:STAR,fragmentShader:HALO,
  uniforms:u,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}));
 points.renderOrder=-9000;points.name='stellar-catalogue';points.frustumCulled=false;
 const screen=new T.BufferGeometry();
 screen.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const sky={inertial:{value:new T.Matrix3()},invP:{value:new T.Matrix4()},camW:{value:new T.Matrix4()},visibleBand:{value:1}};
 const band=new T.Mesh(screen,new T.ShaderMaterial({uniforms:sky,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 ndc;void main(){ndc=position.xy;gl_Position=vec4(ndc,.99999,1.);}',fragmentShader:DUST}));
 band.renderOrder=-9100;band.frustumCulled=false;band.name='galactic-dust';
 const dims=new T.Vector2();
 points.onBeforeRender=(renderer,_scene,camera)=>{
  const height=renderer.getRenderTarget()?.height??renderer.getDrawingBufferSize(dims).y;
  u.scale.value=Math.max(.56,Math.min(2,height/690*Math.sqrt(Math.min(3,camera.projectionMatrix.elements[5]*.73))));
 };
 scene.add(band,points);g.setDrawRange(0,0);
 let source=null,generator=null,quality=-1,closed=false,frame=null,eye=V(),worst=0;
 const records=[],levels=Array(9).fill(0);
 function emit({point,level}){
  const i=records.length;
  if(i>=max)throw Error('Star window exceeded');
  const relative=V(...vectorLy(source,point)),distance=norm(relative);
  if(distance<1e-14)return;
  records.push({point,relative,level});
  const real=point.source==='astronomy',random=(skyHash(point.id)&65535)/65535;
  // Faint detections get a visibility floor. The input flux is compressed for
  // a monitor, stars are selectable even if their true disc is sub-pixel.
  const flux=Math.min(1,Math.sqrt(Math.max(.001,point.star.luminosity))/distance*8);
  const energy=real?.13+.86*flux:(.09+.56*random**4+.37*flux)*(1-level*.047);
  levels[level]++;vec.setXYZ(i,relative.x,relative.y,relative.z);col.setXYZ(i,...tint(point.star.temperatureK));power.setX(i,energy);
 }
 function stream(count,ms){
  if(!generator||closed)return;
  const start=now(),before=records.length;
  for(let i=0;i<count;i++){
   const k=generator.next();if(k.done){generator=null;break;}
   emit(k.value);
   if(i%12===11&&now()-start>=ms)break;
  }
  const n=records.length-before;
  if(!n)return;
  for(const a of [vec,col,power]){
   a.addUpdateRange(before*a.itemSize,n*a.itemSize);
   a.needsUpdate=true;
  }
  g.setDrawRange(0,records.length);worst=Math.max(worst,now()-start);
 }
 function update(f){
  if(closed)return;
  frame=f;
  const {system,camera,axes,quality:level=1}=f;
  if(system.id!==source?.id||quality!==level){
   source=system.point;quality=level;records.length=0;levels.fill(0);
   generator=atlas.visible(source.id,level);g.setDrawRange(0,0);
   for(const a of [vec,col,power])a.clearUpdateRanges();
  }
  stream([125,210,270][quality]??210,[1.15,1.65,2.1][quality]??1.65);
  const {x,y,z}=axes;
  u.local.value.set(x.x,x.y,x.z,y.x,y.y,y.z,z.x,z.y,z.z);
  sky.inertial.value.copy(u.local.value).transpose();
  sky.invP.value.copy(camera.projectionMatrixInverse);sky.camW.value.copy(camera.matrixWorld);
  const star=f.objects[0].vector;
  eye=mul(globalDirection(axes,star),-1/LIGHT_YEAR);u.eye.value.copy(eye);
  const scattering=f.air.pressurePa/5400*Math.max(0,f.sun.y+.18)*(f.sunFlux??1);
  u.gain.value=(quality===0?1.26:1)/(1+160*scattering);
  sky.visibleBand.value=1/(1+38*scattering);
  points.visible=u.gain.value>.003;
  band.visible=level>0&&sky.visibleBand.value>.008;
 }
 function closest(view,maxRadians=.28){
  if(!frame||closed||!points.visible)return null;
  const {camera,axes,objects}=frame;
  const local=view??camera.getWorldDirection(new T.Vector3());
  const ray=unit(globalDirection(axes,local));
  let limit=Math.cos(maxRadians),best=null;
  for(const q of records){
   const line=sub(q.relative,eye),dir=unit(line),score=dot(dir,ray);
   if(score<limit)continue;
   const apparent=localDirection(axes,dir);
   // The planet or star in front must not be selectable through its disc.
   if(objects.some(o=>dot(apparent,o.vector)>Math.sqrt(Math.max(0,o.distanceM**2-o.body.radiusM**2))))continue;
   best={point:q.point,distanceLy:norm(line),angle:Math.acos(Math.min(1,score)),dir:apparent};
   limit=score;
  }
  return best;
 }
 function dispose(){
  closed=true;generator=frame=null;records.length=0;scene.remove(points,band);
  g.dispose();points.material.dispose();band.material.dispose();screen.dispose();
 }
 return {update,closest,dispose,stream,points,
  stats:()=>({source:source?.id,stored:records.length,capacity:max,uploaded:g.drawRange.count,layers:levels.slice(),
   pending:!!generator,quality,maxSliceMs:worst,bufferBytes:max*7*4,closed})};
}
