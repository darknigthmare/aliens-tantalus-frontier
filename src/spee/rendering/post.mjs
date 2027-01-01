// V193 — Image chain: linear HDR scene, ambient occlusion from depth, volumetric fog lit by lamps, torch and sun (with their shadows),
// emissive bloom, ACES filmic curve, grain and vignette. Each stage can be switched off by the quality setting.
import {SCATTER,AIR_SCALE} from './atmosphere.mjs';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH=`varying vec2 vUv;uniform sampler2D tDepth;uniform mat4 invP;uniform vec2 px;
vec3 viewAt(vec2 u){float d=texture2D(tDepth,u).r;vec4 p=invP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
const AO=`${DEPTH}
uniform float scale;void main(){float d=texture2D(tDepth,vUv).r;if(d>=.9999){gl_FragColor=vec4(1.);return;}vec3 P=viewAt(vUv);
vec3 r=viewAt(vUv+vec2(px.x,0.))-P,l=P-viewAt(vUv-vec2(px.x,0.)),u=viewAt(vUv+vec2(0.,px.y))-P,b=P-viewAt(vUv-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(u.z)<abs(b.z)?u:b,N=normalize(cross(dx,dy));
float R=.55,a=ign(gl_FragCoord.xy)*6.2832,o=0.;float s=clamp(R*scale/-P.z,px.x*3.,.16);
for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=float(i)*2.39996+a;vec2 q=vUv+vec2(cos(t),sin(t)*px.y/px.x)*f*s;vec3 v=viewAt(q)-P;float m=dot(v,v);o+=max(0.,dot(N,v)/sqrt(m+1e-5)-.09)*smoothstep(R*R*2.6,0.,m);}
gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.7,0.,1.)),1.);}`;
const FOG=`${DEPTH}
#include <packing>
uniform mat4 camW;uniform vec3 eye,fogCol;uniform float density,floorY,time,maxD;uniform vec3 lp[8],lc[8];
uniform vec3 tp,td,tc;uniform vec2 tcone;uniform sampler2D tMap;uniform mat4 tMat;uniform float tShadow;
uniform vec3 sd,sc;uniform sampler2D sMap;uniform mat4 sMat;uniform float sShadow;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vis(sampler2D m,mat4 M,vec3 p){vec4 c=M*vec4(p,1.);c.xyz/=c.w;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;return step(c.z-.003,unpackRGBAToDepth(texture2D(m,c.xy)));}
void main(){vec3 v=viewAt(vUv);float len=min(length(v),maxD);vec3 dir=normalize(mat3(camW)*v);vec3 acc=vec3(0.);float T=1.,st=len/float(STEPS),j=ign(gl_FragCoord.xy+mod(time*60.,8.)*5.6);
float g=dot(dir,sd),ph=.25*(1.-.45)/pow(1.45-1.34*g,1.5)*1.4;
for(int i=0;i<STEPS;i++){vec3 p=eye+dir*st*(float(i)+j);float n=vn(p*vec3(.55,.9,.55)+vec3(time*.13,-time*.05,time*.09));float de=density*(.35+1.5*n*n)*(exp(-max(0.,p.y-floorY)*.42)*1.1+.35);
 vec3 L=fogCol;for(int k=0;k<8;k++){vec3 q=lp[k]-p;L+=lc[k]/(1.+dot(q,q)*1.5);}
 vec3 q=p-tp;float d=length(q);float c=smoothstep(tcone.x,tcone.y,dot(q/d,td));if(c>0.&&dot(tc,tc)>0.)L+=tc*c/(1.+d*d*.24)*(tShadow>0.?vis(tMap,tMat,p):1.);
 if(dot(sc,sc)>0.)L+=sc*ph*(sShadow>0.?vis(sMap,sMat,p):1.);
 float a=1.-exp(-de*st);acc+=T*a*L;T*=1.-a;}
gl_FragColor=vec4(acc,T);}`;
// Shafts of light: only open sky near the sun feeds them, so clouds, roofs and figures cut dark lanes through the glow.
const RAYS=`varying vec2 vUv;uniform sampler2D tScene,tDepth;uniform vec2 at;uniform float aspect,time;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 st=(at-vUv)/28.;vec2 u=vUv+st*ign(gl_FragCoord.xy+mod(time*60.,8.)*5.6);vec3 a=vec3(0.);float w=1.,n=0.;
for(int i=0;i<28;i++){if(u.x>=0.&&u.x<=1.&&u.y>=0.&&u.y<=1.){float r=length((u-at)*vec2(aspect,1.));a+=step(.9999,texture2D(tDepth,u).r)*min(texture2D(tScene,u).rgb,vec3(2.5))*exp(-r*r*14.)*w;}n+=w;w*=.955;u+=st;}
gl_FragColor=vec4(a/n,1.);}`;
const MIX=`varying vec2 vUv;uniform sampler2D tScene,tAo,tFog,tDepth,tRays;uniform vec2 hp;uniform float useAo,useFog,useSky,rays;uniform mat4 invP,camW;uniform vec3 skyDir,skySun,skyFar,skyTau;${SCATTER}
void main(){vec4 c=texture2D(tScene,vUv);float d=texture2D(tDepth,vUv).r;
if(useAo>0.){float a=0.;for(int x=0;x<4;x++)for(int y=0;y<4;y++)a+=texture2D(tAo,vUv+(vec2(float(x),float(y))-1.5)*hp).r;a/=16.;float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb*=mix(mix(vec3(a),pow(vec3(a),vec3(.82,1.,1.08)),.5),vec3(1.),smoothstep(.6,3.,l)*.8);}
if(useSky>0.&&d<.9999){vec4 p=invP*vec4(vec3(vUv,d)*2.-1.,1.);vec3 v=p.xyz/p.w;vec3 t=skyTau*length(v)/${AIR_SCALE}.;c.rgb=c.rgb*exp(-t)+inscatter(skyFar,t,skySun,dot(normalize(mat3(camW)*v),skyDir))*useSky;}
if(rays>0.){vec3 g=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)g+=texture2D(tRays,vUv+(vec2(float(x),float(y))-.5)*hp*1.6).rgb;// The lit air is in front of what is far, not of the weapon in hand.
vec4 p=invP*vec4(vec3(vUv,d)*2.-1.,1.);c.rgb+=g*.25*rays*(.12+.88*smoothstep(1.,30.,length(p.xyz/p.w)));}
if(useFog>0.){vec4 f=vec4(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)f+=texture2D(tFog,vUv+(vec2(float(x),float(y))-.5)*hp*1.6);f*=.25;c.rgb=c.rgb*f.a+f.rgb;}
gl_FragColor=vec4(c.rgb,1.);}`;
const DOWN=`varying vec2 vUv;uniform sampler2D tSrc;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(tSrc,vUv+o*px).rgb;if(first>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,1.7,l);c=min(c,vec3(9.))/(1.+max(c.r,max(c.g,c.b))*.05);}return c;}
void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(1.))+s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.)))*.125+(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`;
const UP=`varying vec2 vUv;uniform sampler2D tSrc,tAdd;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(tSrc,vUv+vec2(float(x),float(y))*px).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(tAdd,vUv).rgb+c*k,1.);}`;
const OUT=`varying vec2 vUv;uniform sampler2D tScene,tBloom;uniform float bloom,exposure,time,hurt,heat;uniform vec2 px;uniform vec4 hotLine;
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c*=exposure/.6;return clamp(O*rrt(I*c),0.,1.);}
void main(){vec2 q=vUv-.5;float v=dot(q,q);vec2 ca=q*v*.006,u=vUv;
 if(heat>0.){
  vec2 rel=vUv-hotLine.xy,dir=hotLine.zw-hotLine.xy;
  float t=clamp(dot(rel,dir)/max(.0001,dot(dir,dir)),0.,1.);
  float r=length(rel-t*dir)/(.027+.132*t),h=1.-smoothstep(.42,1.,r);
  u+=heat*h*.0027*vec2(sin(vUv.y*197.+time*27.+sin(vUv.x*71.)),sin(time*37.+vUv.x*214.));
 }
 vec3 c=vec3(texture2D(tScene,u-ca).r,texture2D(tScene,u).g,texture2D(tScene,u+ca).b);c+=texture2D(tBloom,vUv).rgb*bloom;c*=1.-v*.75;c=aces(c);
float n=fract(sin(dot(gl_FragCoord.xy+mod(time,10.)*37.,vec2(12.9898,78.233)))*43758.5453)-.5;c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c))+n*.018*(1.-c*.6);gl_FragColor=vec4(c,1.);}`;

export function createImageChain(T,renderer,{ao=true,fog=true,bloom=true,samples=4,steps=14}={}){
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();tri.frustumCulled=false;sc.add(tri);
 const u=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}])),pass=(fs,un,extra={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u(un),depthTest:false,depthWrite:false,toneMapped:false,...extra});
 const M4=()=>new T.Matrix4(),V=()=>new T.Vector3(),black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
 const mAo=pass(AO,{tDepth:null,invP:M4(),px:new T.Vector2(),scale:1}),mFog=pass(FOG,{tDepth:null,invP:M4(),px:new T.Vector2(),camW:M4(),eye:V(),fogCol:new T.Color(),density:.03,floorY:0,time:0,maxD:40,lp:Array.from({length:8},V),lc:Array.from({length:8},()=>new T.Color(0)),tp:V(),td:V(),tc:new T.Color(0),tcone:new T.Vector2(.8,.95),tMap:black,tMat:M4(),tShadow:0,sd:V(),sc:new T.Color(0),sMap:black,sMat:M4(),sShadow:0},{defines:{STEPS:steps}});
 const mMix=pass(MIX,{tScene:null,tAo:black,tFog:black,tDepth:null,hp:new T.Vector2(),useAo:0,useFog:0,useSky:0,rays:0,tRays:black,invP:M4(),camW:M4(),skyDir:V(),skySun:new T.Color(0),skyFar:new T.Color(0),skyTau:V()}),mRays=pass(RAYS,{tScene:null,tDepth:null,at:new T.Vector2(),aspect:1,time:0}),sunAt=V(),ahead=V(),mDown=pass(DOWN,{tSrc:null,px:new T.Vector2(),first:0}),mUp=pass(UP,{tSrc:null,tAdd:null,px:new T.Vector2(),k:1}),mOut=pass(OUT,{tScene:null,tBloom:black,bloom:0,exposure:1,time:0,hurt:0,px:new T.Vector2(),hotLine:new T.Vector4(),heat:0});
 const rt=(o={})=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false,...o});
 const main=rt({depthBuffer:true,samples});main.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);const tAo=rt({type:T.UnsignedByteType}),tFog=rt(),tRays=rt(),tMix=rt(),down=Array.from({length:5},()=>rt()),up=Array.from({length:4},()=>rt());
 let W=2,H=2;const go=(m,t)=>{tri.material=m;renderer.setRenderTarget(t);renderer.render(sc,cam);};
 return {
  target:main,
  setSize(w,h){w=Math.max(2,Math.floor(w));h=Math.max(2,Math.floor(h));if(w===W&&h===H)return;W=w;H=h;main.setSize(w,h);tMix.setSize(w,h);const a=w>>1,b=h>>1;tAo.setSize(a,b);tFog.setSize(a,b);tRays.setSize(a,b);down.forEach((t,i)=>t.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));up.forEach((t,i)=>t.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));},
  // air: {colour, density, floorY, maxD, lights:[PointLight], torch, sun, sunPower}
  render(scene,camera,{exposure=1,time=0,air=null}={}){
   const old=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(main);renderer.clear();renderer.render(scene,camera);const auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
   const d=main.depthTexture;let src=main.texture;
   if(ao){const q=mAo.uniforms;q.tDepth.value=d;q.invP.value.copy(camera.projectionMatrixInverse);q.px.value.set(1/W,1/H);q.scale.value=camera.projectionMatrix.elements[5]*.5;go(mAo,tAo);}
   const f=fog&&air;
   if(f){const q=mFog.uniforms;q.tDepth.value=d;q.invP.value.copy(camera.projectionMatrixInverse);q.camW.value.copy(camera.matrixWorld);q.eye.value.setFromMatrixPosition(camera.matrixWorld);q.fogCol.value.copy(air.colour);q.density.value=air.density;q.floorY.value=air.floorY??0;q.maxD.value=air.maxD??40;q.time.value=time;
    for(let i=0;i<8;i++){const l=air.lights[i];if(l){q.lp.value[i].copy(l.position);q.lc.value[i].copy(l.color).multiplyScalar(l.intensity*.055);}else q.lc.value[i].setRGB(0,0,0);}
    const t=air.torch;if(t&&t.intensity>0){q.tp.value.copy(t.position);q.td.value.copy(t.target.position).sub(t.position).normalize();q.tc.value.copy(t.color).multiplyScalar(t.intensity*.011);q.tcone.value.set(Math.cos(t.angle),Math.cos(t.angle*(1-t.penumbra)));const on=t.castShadow&&t.shadow.map;q.tShadow.value=on?1:0;if(on){q.tMap.value=t.shadow.map.texture;q.tMat.value.copy(t.shadow.matrix);}}else q.tc.value.setRGB(0,0,0);
    const s=air.sun;if(s){q.sd.value.copy(s.position).sub(s.target.position).normalize();q.sc.value.copy(s.color).multiplyScalar(s.intensity*(air.sunPower??.5));const on=s.castShadow&&s.shadow.map;q.sShadow.value=on?1:0;if(on){q.sMap.value=s.shadow.map.texture;q.sMat.value.copy(s.shadow.matrix);}}else q.sc.value.setRGB(0,0,0);go(mFog,tFog);}
   // Sun shafts fade out before the sun leaves the frame, so nothing pops.
   const sky=fog&&air?.sky?.open?air.sky:null;let shafts=0;
   if(sky){camera.getWorldDirection(ahead);const face=ahead.dot(sky.dir);if(face>.05){sunAt.setFromMatrixPosition(camera.matrixWorld).addScaledVector(sky.dir,300).project(camera);const x=sunAt.x*.5+.5,y=sunAt.y*.5+.5,off=Math.max(0,-x,x-1,-y,y-1);shafts=Math.max(0,1-off/.35)*Math.min(1,(face-.05)*4)*sky.power*.55;
     if(shafts>.01){const q=mRays.uniforms;q.tScene.value=main.texture;q.tDepth.value=d;q.at.value.set(x,y);q.aspect.value=W/H;q.time.value=time;go(mRays,tRays);}else shafts=0;}}
   if(ao||f||sky){const q=mMix.uniforms;q.useSky.value=sky?1:0;q.rays.value=shafts;q.tRays.value=shafts?tRays.texture:black;if(sky){q.invP.value.copy(camera.projectionMatrixInverse);q.camW.value.copy(camera.matrixWorld);q.skyDir.value.copy(sky.dir);q.skySun.value.copy(sky.colour).multiplyScalar(sky.power);q.skyFar.value.copy(sky.far);q.skyTau.value.copy(sky.tau);}q.tScene.value=src;q.tDepth.value=d;q.tAo.value=ao?tAo.texture:black;q.tFog.value=f?tFog.texture:black;q.useAo.value=ao?1:0;q.useFog.value=f?1:0;q.hp.value.set(2/W,2/H);go(mMix,tMix);src=tMix.texture;}
   if(bloom){let s=src,w=W,h=H;down.forEach((t,i)=>{const q=mDown.uniforms;q.tSrc.value=s;q.px.value.set(1/w,1/h);q.first.value=i?0:1;go(mDown,t);s=t.texture;w=t.width;h=t.height;});for(let i=3;i>=0;i--){const q=mUp.uniforms;q.tSrc.value=i===3?down[4].texture:up[i+1].texture;q.tAdd.value=down[i].texture;q.px.value.set(1/down[i+1].width,1/down[i+1].height);q.k.value=1.05;go(mUp,up[i]);}}
   const q=mOut.uniforms;q.heat.value=0;
   if(air?.heated?.amount>0){
    const a=air.heated.a.clone().project(camera),b=air.heated.b.clone().project(camera);
    if(Math.abs(a.z)<1&&Math.abs(b.z)<1){q.heat.value=air.heated.amount;q.hotLine.value.set(.5+.5*a.x,.5+.5*a.y,.5+.5*b.x,.5+.5*b.y);}
   }
   q.tScene.value=src;q.tBloom.value=bloom?up[0].texture:black;q.bloom.value=bloom?.16:0;q.exposure.value=exposure;q.time.value=time;go(mOut,null);renderer.toneMapping=old;renderer.shadowMap.autoUpdate=auto;
  },
  dispose(){for(const t of [main,tAo,tFog,tRays,tMix,...down,...up])t.dispose();main.depthTexture.dispose();for(const m of [mAo,mFog,mRays,mMix,mDown,mUp,mOut])m.dispose();tri.geometry.dispose();black.dispose();}
 };
}
