// Atmospheric banks, vapour on the exterior of the canopy. No copied images.
import {treadAt} from '../game/apc-ground.mjs';
import {rng} from '../game/site.mjs';
import {sat} from './patrol-signals.mjs';

const cloudVertex=`
attribute vec4 centre;
attribute vec2 extent;
uniform float time;
varying vec4 cloud;
varying vec2 world;
void main(){
 vec3 p=centre.xyz;
 p.x=mod(p.x+time*1.17+1150.,2300.)-1150.;
 vec3 view=(viewMatrix*vec4(p,1.)).xyz;
 float edge=1.-smoothstep(835.,1130.,abs(p.x));
 float above=abs(viewMatrix[1].z);
 float d=distance(cameraPosition,p);
 float fade=smoothstep(max(extent.y,.31*extent.x),max(2.6*extent.y,.78*extent.x),d)*(1.-smoothstep(800.,1700.,d));
 // Short horizontal shelves seen from below become broad banks from orbit.
 vec2 size=vec2(extent.x,mix(extent.y,extent.x*.71,above));
 vec2 up=vec2(viewMatrix[1].x,viewMatrix[1].y);
 vec2 axis=mix(vec2(0.,1.),normalize(up+vec2(.0001)),1.-smoothstep(.72,.99,above));
 view.xy+=mat2(axis.y,-axis.x,axis.x,axis.y)*(position.xy*size);
 cloud=vec4(position.xy,centre.w,fade*edge);
 world=vec2((cameraPosition.y-p.y)/135.,d);
 gl_Position=projectionMatrix*vec4(view,1.);
}`;
const cloudFragment=`
varying vec4 cloud;
varying vec2 world;
uniform sampler2D field;
uniform float time,weather,veil;
uniform vec3 horizon;
void main(){
 vec2 uv=cloud.xy;
 float r=dot(uv,uv);
 if(r>1.||cloud.w<.004)discard;
 vec2 p=uv*vec2(.43,.239)+vec2(cloud.z*.11,cloud.z*.79);
 vec2 drift=time*vec2(.00071,-.00056);
 vec3 base=texture2D(field,p+drift).rgb;
 // Deform the finer ridges with the large eddies to break up the sampling grid.
 p+=.063*(base.gr-.5);
 vec3 body=texture2D(field,p+drift).rgb;
 vec3 detail=texture2D(field,p*2.61+drift.yx).rgb;
 float billow=dot(body-.5,vec3(.67,.31,.22))+.27*(detail.r-.5)+.095*(detail.b-.5);
 float density=.62-r+billow;
 float alpha=smoothstep(-.17,.54,density)*(1.-smoothstep(.67,1.,r));
 float shade=texture2D(field,p+drift+vec2(-.013,.028)).r;
 float silver=smoothstep(.02,.24,body.r-shade+.12*detail.g);
 float sun=clamp(.374+.258*uv.y+.23*clamp(world.x,-1.,1.)+.33*silver+.23*(detail.g-.5),0.,1.);
 vec3 col=mix(vec3(.12,.183,.239),vec3(.92,.916,.849),sun);
 col*=1.-.24*weather+.11*veil+.1*(body.g-.5);
 col=mix(col,horizon,.58*smoothstep(220.,1130.,world.y));
 gl_FragColor=vec4(col,alpha*cloud.w*(.57+.26*weather));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

// A small periodic value-noise texture is shared across the entire cloud field.
function cloudNoise(T,r){
 const n=256,bytes=new Uint8Array(4*n*n).fill(255);
 const blend=t=>t*t*(3-2*t);
 const mix=(a,b,t)=>a+(b-a)*t;
 for(const [k,s] of [8,19,57].entries()){
  const f=Float32Array.from({length:s*s},r),cell=(x,y)=>f[x%s+(y%s)*s];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*s/n,y=j*s/n,a=Math.floor(x),b=Math.floor(y),u=blend(x-a),v=blend(y-b);
   const p=mix(cell(a,b),cell(a+1,b),u),q=mix(cell(a,b+1),cell(a+1,b+1),u);
   bytes[4*(j*n+i)+k]=Math.round(255*mix(p,q,v));
  }
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
function makeQuad(K,root,name,geometry,vertexShader,fragmentShader,uniforms){
 const {T,keep}=K;
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 geometry.setIndex([0,1,2,0,2,3]);
 const material=keep(new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false}));
 const mesh=new T.Mesh(keep(geometry),material);mesh.name=name;mesh.frustumCulled=false;root.add(mesh);
 return mesh;
}
export function createCloudBanks(K,root,sim,quality,sky){
 const {T,keep}=K,{chart,s}=sim,r=rng('cloud-'+chart.world);
 if(!chart.air)return null;
 const n=quality>.85?112:quality>.6?80:56;
 const geometry=new T.InstancedBufferGeometry();
 const centre=new T.InstancedBufferAttribute(new Float32Array(4*n),4);
 const extent=new T.InstancedBufferAttribute(new Float32Array(2*n),2);
 for(let i=0;i<n;i++){
  // Irregular shelves through the descent corridor and a broken layer above the outposts.
  const path=i<n/4;
  centre.setXYZW(i,(r()-.5)*(path?570:2050),path?179+127*r():111+r()*226,path?-480+660*r():580-1640*r(),r()*19);
  extent.setXY(i,102+r()*168,29+r()*54);
 }
 geometry.instanceCount=n;geometry.setAttribute('centre',centre);geometry.setAttribute('extent',extent);
 const u={field:{value:keep(cloudNoise(T,r))},time:{value:0},weather:{value:0},veil:{value:0},horizon:{value:sky}};
 const mesh=makeQuad(K,root,'atmospheric-banks',geometry,cloudVertex,cloudFragment,u);
 mesh.renderOrder=-2;
 return {mesh,update({bank,hangar}){
  mesh.visible=!hangar;u.time.value=s.time;u.weather.value=sat(s.weather);u.veil.value=bank;
 }};
}

const canopyVertex=`
varying vec2 view;
uniform vec3 eye;
void main(){
 view=position.xy;
 vec4 p=projectionMatrix*vec4(0.,0.,-1.42,1.);
 gl_Position=vec4(view*p.w,p.zw);
 if(distance(cameraPosition,eye)>.035)gl_Position.x=3.*p.w;
}`;
const canopyFragment=`
varying vec2 view;
uniform float moisture,time,rate,heat,aspect;
float noise(vec2 p){
 vec3 h=fract(p.xyx*vec3(.111,.097,.113));h+=dot(h,h.yzx+31.75);
 return fract((h.x+h.y)*h.z);
}
vec2 drops(vec2 p){
 vec2 cell=floor(p);
 float seed=noise(cell),size=.054+.113*seed*seed;
 vec2 xy=fract(p)-.5;
 xy.x+=.43*(noise(cell-2.)-.5);
 xy.y+=.19*sin(seed*15.+time*(.21+seed*.65))-.13;
 xy.x+=xy.y*view.x*.17;
 xy.y*=1.-.47*rate*seed;
 float d=length(xy)/size;
 float bead=(1.-smoothstep(.55,1.12,d))*smoothstep(.12,.77,seed);
 float sparkle=1.-smoothstep(.08,.47,length(xy/size+vec2(.32,-.34)));
 float tail=(1.-smoothstep(.0,.42,abs(xy.x)/size))*smoothstep(.0,.26,xy.y);
 return vec2(bead+tail*seed*rate*.35,sparkle*bead);
}
void main(){
 float edge=smoothstep(.31,1.16,length(view*vec2(1.,.92)));
 float mask=edge*smoothstep(-.48,.46,view.y+.61*abs(view.x));
 if(mask<.012)discard;
 vec2 p=view*vec2(aspect,1.);
 vec2 bead=drops(p*9.+.17)+.45*drops(p*24.);
 float frost=.11+.06*sin(p.x*11.+sin(p.y*4.4));
 float wet=moisture*(frost+.47*bead.x+.63*bead.y);
 float glow=heat*edge*edge*.46;
 vec3 colour=(vec3(.61,.79,.86)*frost+vec3(.095,.16,.21)*bead.x*.47+bead.y)*moisture;
 colour=(colour+glow*vec3(1.,.29,.061))/max(.02,wet+glow);
 gl_FragColor=vec4(colour,mask*min(.65,wet+glow));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function createCanopy(K,root){
 const {T}=K;
 const u={eye:{value:new T.Vector3()},moisture:{value:0},time:{value:0},rate:{value:0},heat:{value:0},aspect:{value:1}};
 const mesh=makeQuad(K,root,'canopy-condensation',new T.BufferGeometry(),canopyVertex,canopyFragment,u);
 mesh.visible=false;mesh.renderOrder=8;
 let previous=null;
 return {mesh,update(m,camera,dt,calm){
  if(previous!==m.unit){previous=m.unit;u.moisture.value=0;}
  const target=m.sky?m.bank*(.56+.44*m.weather)+sat(m.entry*.18)
   :m.water&&!m.submerged?.31+m.ratio*.48:m.ground&&m.wet?m.ratio*.73:0;
  u.moisture.value+=(target-u.moisture.value)*(1-Math.exp(-dt*(target>u.moisture.value?2.7:.34)));
  u.heat.value=m.entry*(calm?.4:1);
  mesh.visible=m.inside&&m.shape!=='loader'&&(u.moisture.value>.015||u.heat.value>.015);
  if(!mesh.visible)return;
  u.eye.value.copy(camera.position);u.aspect.value=camera.aspect;
  u.rate.value=calm?0:m.ratio;
  if(!calm)u.time.value+=dt;
 }};
}

// The same ground sample as suspension and traction feeds the normal, albedo
// and roughness of a single terrain material. No full-size transparent overlay.
function treadMap(K,chart,r,quality){
 const {T,keep}=K,n=quality>.85?1024:quality>.6?768:512;
 const data=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const sample=treadAt(chart,r*((i+.5)*2/n-1),r*((j+.5)*2/n-1));
  if(sample.kind==='dry')continue;
  const k=4*(i+n*j);
  data[k]=255;data[k+1]=Math.round(255*sat(sample.depth/.17));
  data[k+2]=sample.kind==='water'?255:0;data[k+3]=255;
 }
 const map=keep(new T.DataTexture(data,n,n,T.RGBAFormat));
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.needsUpdate=true;
 return map;
}
export function installSurfaceFilm(K,material,chart,clock,quality,r){
 const sea=chart.ocean,mask=sea?null:treadMap(K,chart,r,quality);
 material.customProgramCacheKey=()=>sea?'patrol-coast':'patrol-ground';
 material.onBeforeCompile=shader=>{
  shader.uniforms.patrolClock=clock;
  if(mask){shader.uniforms.tread={value:mask};shader.uniforms.span={value:r*2};}
  shader.vertexShader='varying vec2 worldXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nworldXZ=position.xz;');
  const film=sea?'vec3 wet=vec3(1.);':'vec3 wet=texture2D(tread,worldXZ/span+.5).rgb;';
  shader.fragmentShader='varying vec2 worldXZ; uniform float patrolClock; uniform sampler2D tread; uniform float span;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   ${film}
   float pool=smoothstep(.22,.74,wet.b);
   float darken=smoothstep(.16,.76,wet.r);
   vec2 drift=worldXZ+vec2(.31,-.23)*patrolClock;
   float nearDetail=1.-smoothstep(41.,146.,length(vViewPosition));
   float ripple=sin(drift.x*5.2+drift.y*3.4+.84*sin(worldXZ.y*1.8));
   float swell=cos(drift.y*3.2-.84*drift.x+.82*sin(worldXZ.x*4.3));
   ${sea?'diffuseColor.rgb*=.97+.052*ripple*swell*nearDetail;':`
    diffuseColor.rgb*=mix(vec3(1.),vec3(.23,.303,.317),darken);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.038,.081,.094)*(.63+wet.g*.38),pool*.83);
   `}
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,${sea?'.31':'.72-.56*pool'},darken);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+mat3(viewMatrix)*vec3(ripple,0.,swell)*nearDetail*pool*.074);
  `).replace('#include <opaque_fragment>',`
   float reflection=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=vec3(.24,.39,.45)*reflection*pool*nearDetail*${sea?'1.16':'.82'};
   #include <opaque_fragment>
  `);
 };
}
