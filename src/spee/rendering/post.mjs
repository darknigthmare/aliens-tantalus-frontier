// V193 — Image chain: linear HDR scene, ambient occlusion from depth, volumetric fog lit by lamps, torch and sun (with their shadows),
// emissive bloom, ACES filmic curve, grain and vignette. Each stage can be switched off by the quality setting.
import {createEdgeHistory} from './edge-history.mjs';
import {EDGE_COVERAGE} from './edge-coverage.mjs';
import {SCATTER,AIR_SCALE} from './atmosphere.mjs';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
import {CONTACT,VOLUME,GUIDE,JOINT_FILTER,lightSources} from './atmospheric-light.mjs';
// Shafts of light: only open sky near the sun feeds them, so clouds, roofs and figures cut dark lanes through the glow.
const RAYS=`varying vec2 vUv;uniform sampler2D tScene,tDepth;uniform vec2 at;uniform float aspect,time;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 st=(at-vUv)/28.;vec2 u=vUv+st*ign(gl_FragCoord.xy+mod(time*60.,8.)*5.6);vec3 a=vec3(0.);float w=1.,n=0.;
for(int i=0;i<28;i++){if(u.x>=0.&&u.x<=1.&&u.y>=0.&&u.y<=1.){float r=length((u-at)*vec2(aspect,1.));a+=step(.9999,texture2D(tDepth,u).r)*min(texture2D(tScene,u).rgb,vec3(2.5))*exp(-r*r*14.)*w;}n+=w;w*=.955;u+=st;}
gl_FragColor=vec4(a/n,1.);}`;
const MIX=`varying vec2 vUv;uniform sampler2D tScene,tAo,tFog,tDepth,tRays;uniform vec2 hp;uniform float useAo,useFog,useSky,rays;uniform mat4 invP,camW;uniform vec3 skyDir,skySun,skyFar,skyTau;${SCATTER}${GUIDE}
void main(){vec4 c=texture2D(tScene,vUv);float d=texture2D(tDepth,vUv).r;
${JOINT_FILTER}
if(useSky>0.&&d<.9999){vec4 p=invP*vec4(vec3(vUv,d)*2.-1.,1.);vec3 v=p.xyz/p.w;vec3 t=skyTau*length(v)/${AIR_SCALE}.;c.rgb=c.rgb*exp(-t)+inscatter(skyFar,t,skySun,dot(normalize(mat3(camW)*v),skyDir))*useSky;}
if(rays>0.){vec3 g=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)g+=texture2D(tRays,vUv+(vec2(float(x),float(y))-.5)*hp*1.6).rgb;// The lit air is in front of what is far, not of the weapon in hand.
vec4 p=invP*vec4(vec3(vUv,d)*2.-1.,1.);c.rgb+=g*.25*rays*(.12+.88*smoothstep(1.,30.,length(p.xyz/p.w)));}
if(useFog>0.)c.rgb=c.rgb*airFilter.a+airFilter.rgb;
gl_FragColor=vec4(c.rgb,1.);}`;
const DOWN=`varying vec2 vUv;uniform sampler2D tSrc;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(tSrc,vUv+o*px).rgb;if(first>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,1.7,l);c=min(c,vec3(9.))/(1.+max(c.r,max(c.g,c.b))*.05);}return c;}
void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(1.))+s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.)))*.125+(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`;
const UP=`varying vec2 vUv;uniform sampler2D tSrc,tAdd;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(tSrc,vUv+vec2(float(x),float(y))*px).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(tAdd,vUv).rgb+c*k,1.);}`;
const OUT=coverage=>`varying vec2 vUv;uniform sampler2D tScene,tBloom;uniform float bloom,exposure,time,hurt,heat,grain,sharpen,edgeAA;uniform vec2 px;uniform vec4 hotLine;
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c*=exposure/.6;return clamp(O*rrt(I*c),0.,1.);}
float perception(vec3 rgb){float y=dot(rgb,vec3(.2126,.7152,.0722));return y/(.18+y);}
${coverage?EDGE_COVERAGE:''}
void main(){vec2 q=vUv-.5;float v=dot(q,q);vec2 ca=q*v*.006*grain,u=vUv;
 if(heat>0.){
  vec2 rel=vUv-hotLine.xy,dir=hotLine.zw-hotLine.xy;
  float t=clamp(dot(rel,dir)/max(.0001,dot(dir,dir)),0.,1.);
  float r=length(rel-t*dir)/(.027+.132*t),h=1.-smoothstep(.42,1.,r);
  u+=heat*h*.0027*vec2(sin(vUv.y*197.+time*27.+sin(vUv.x*71.)),sin(time*37.+vUv.x*214.));
 }
 vec3 c=vec3(texture2D(tScene,u-ca).r,texture2D(tScene,u).g,texture2D(tScene,u+ca).b);if(sharpen>0.||edgeAA>0.){
  vec3 up=texture2D(tScene,u+vec2(0.,px.y)).rgb,down=texture2D(tScene,u-vec2(0.,px.y)).rgb;
  vec3 left=texture2D(tScene,u-vec2(px.x,0.)).rgb,right=texture2D(tScene,u+vec2(px.x,0.)).rgb;
  vec3 lo=min(c,min(min(up,down),min(left,right))),hi=max(c,max(max(up,down),max(left,right)));
  // Resolve diagonal staircase transitions without softening straight
  // edges, isolated stars, numerals or the centre of thin highlights.
  float mixAA=0.;
  if(edgeAA>0.){
   #ifdef EDGE_COVERAGE
   c=clamp(resolveCoverage(u,c,left,right,up,down,mixAA),lo,hi);
   #else
   vec2 slope=vec2(perception(right)-perception(left),perception(up)-perception(down));
   vec2 strength=abs(slope);
   float cutoff=min(strength.x,strength.y);
   if(cutoff>.054){
    vec2 along=vec2(slope.y,-slope.x)*px*.78/max(strength.x,strength.y);
    vec3 smoothPair=(texture2D(tScene,u+along).rgb+texture2D(tScene,u-along).rgb)*.5;
    mixAA=.73*smoothstep(.054,.23,cutoff);
    c=mix(c,clamp(smoothPair,lo,hi),mixAA);
   }
   #endif
  }
  if(sharpen>0.){
   vec3 edge=c-.25*(left+right+up+down);
   c=clamp(c+edge*sharpen*(1.-mixAA)/(1.+7.*(hi-lo)),lo,hi);
  }
 }
 c+=texture2D(tBloom,vUv).rgb*bloom;c*=1.-v*.75;c=aces(c);
float n=fract(sin(dot(gl_FragCoord.xy+mod(time,10.)*37.,vec2(12.9898,78.233)))*43758.5453)-.5;c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c))+n*.018*grain*(1.-c*.6);gl_FragColor=vec4(c,1.);}`;

// A flight deck has a second depth interval measured in real metres. Draw
// its colour into the same HDR target and start a fresh depth buffer so far
// geometry cannot erase switches a few centimetres from the observer.
export function renderLayers(renderer,scene,camera,near=null){
 renderer.render(scene,camera);
 if(!near)return camera;
 const auto=renderer.autoClear;
 try{
  renderer.autoClear=false;renderer.clearDepth();renderer.render(near.scene,near.camera);
 }finally{renderer.autoClear=auto;}
 return near.camera;
}

export function createImageChain(T,renderer,{ao=true,fog=true,bloom=true,samples=4,steps=14,temporal=true,fine=steps>=15,coverage=false}={}){
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();tri.frustumCulled=false;sc.add(tri);
 const u=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}])),pass=(fs,un,extra={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u(un),depthTest:false,depthWrite:false,toneMapped:false,...extra});
 const M4=()=>new T.Matrix4(),V=()=>new T.Vector3(),black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
 const mAo=pass(CONTACT,{tDepth:null,invP:M4(),px:new T.Vector2(),scale:1,enabled:+ao},{defines:{AO_TAPS:fine?16:10}}),mFog=pass(VOLUME,{
  count:0,march:steps,phase:0,history:0,scratch:V(),prevVP:M4(),tPrev:black,tGuide:black,
  beam:Array.from({length:8},()=>new T.Vector4()),shape:Array.from({length:8},()=>new T.Vector2()),
  tDepth:null,invP:M4(),px:new T.Vector2(),camW:M4(),eye:V(),fogCol:new T.Color(),density:.03,floorY:0,time:0,maxD:40,lp:Array.from({length:8},V),lc:Array.from({length:8},()=>new T.Color(0)),tp:V(),td:V(),tc:new T.Color(0),tcone:new T.Vector2(.8,.95),tMap:black,tMat:M4(),tShadow:0,sd:V(),sc:new T.Color(0),sMap:black,sMat:M4(),sShadow:0},{defines:{STEPS:steps}});
 const mMix=pass(MIX,{tScene:null,tAo:black,tFog:black,tDepth:null,hp:new T.Vector2(),useAo:0,useFog:0,useSky:0,rays:0,tRays:black,invP:M4(),camW:M4(),skyDir:V(),skySun:new T.Color(0),skyFar:new T.Color(0),skyTau:V()}),mRays=pass(RAYS,{tScene:null,tDepth:null,at:new T.Vector2(),aspect:1,time:0}),sunAt=V(),ahead=V(),mDown=pass(DOWN,{tSrc:null,px:new T.Vector2(),first:0}),mUp=pass(UP,{tSrc:null,tAdd:null,px:new T.Vector2(),k:1}),mOut=pass(OUT(coverage),{tScene:null,tBloom:black,bloom:0,exposure:1,time:0,hurt:0,px:new T.Vector2(),hotLine:new T.Vector4(),heat:0,sharpen:0,grain:1,edgeAA:0});
 const rt=(o={})=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false,...o});
 const main=rt({depthBuffer:true,samples});main.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);const guide=()=>rt({type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const planes=Array.from({length:temporal&&fog?2:1},()=>({depth:guide(),volume:rt()})),tRays=rt(),tMix=rt(),down=Array.from({length:5},()=>rt()),up=Array.from({length:4},()=>rt());
 const prior={eye:V(),direction:V(),vp:M4(),scene:null,token:null,local:0,time:0},forward=V();
 let W=2,H=2,index=0,frame=0,current=null;
 const go=(m,t)=>{tri.material=m;renderer.setRenderTarget(t);renderer.render(sc,cam);};
 const edge=coverage?createEdgeHistory(T,{pass,go,rt,black}):null;
 if(edge){mOut.defines.EDGE_COVERAGE=1;Object.assign(mOut.uniforms,edge.uniforms);}
 return {
  target:main,
  reset(){prior.scene=null;edge?.reset();},
  stats:()=>current,
  setSize(w,h){w=Math.max(2,Math.floor(w));h=Math.max(2,Math.floor(h));if(w===W&&h===H)return;edge?.reset();W=w;H=h;main.setSize(w,h);tMix.setSize(w,h);const a=w>>1,b=h>>1;prior.scene=null;for(const p of planes){p.depth.setSize(a,b);p.volume.setSize(a,b);}tRays.setSize(a,b);down.forEach((t,i)=>t.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));up.forEach((t,i)=>t.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));},
  // air: {colour, density, floorY, maxD, lights:[PointLight], torch, sun, sunPower}
  render(scene,camera,{exposure=1,time=0,air=null,quality=0,token=scene,calm=false,sharpness=0,skipAO=false,edgeAA=false,foreground=null,trackEdges=false,aim=false}={}){
   const prev=planes[1-index],out=planes[index],tAo=out.depth,tFog=out.volume;
   const occlusion=ao&&!skipAO&&quality<4;
   const f=fog&&air&&air.density>0&&air.colour?air:null;
   const old=renderer.toneMapping,auto=renderer.shadowMap.autoUpdate;
   const march=Math.max(4,Math.round(steps*[1,.72,.54,.42,.3][Math.min(4,Math.max(0,quality|0))]));
   current={frame:++frame,ao:occlusion,fog:!!f,steps:f?march:0,beams:0,temporal:false,history:0,bloom:!!bloom&&quality<4,samples,edgeAA:!samples&&!!edgeAA};
   try{
   renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(main);renderer.clear();camera=renderLayers(renderer,scene,camera,foreground);renderer.shadowMap.autoUpdate=false;
   const d=main.depthTexture;let src=main.texture;
   if(occlusion||f){
    const q=mAo.uniforms;q.tDepth.value=d;q.invP.value.copy(camera.projectionMatrixInverse);
    q.px.value.set(1/W,1/H);q.scale.value=camera.projectionMatrix.elements[5]*.5;
    q.enabled.value=+occlusion;go(mAo,tAo);
   }
   if(f){
    const q=mFog.uniforms;q.tDepth.value=d;q.invP.value.copy(camera.projectionMatrixInverse);
    q.camW.value.copy(camera.matrixWorld);q.eye.value.setFromMatrixPosition(camera.matrixWorld);
    q.fogCol.value.copy(air.colour);q.density.value=air.density;q.floorY.value=air.floorY??0;
    q.maxD.value=air.maxD??40;q.time.value=time;q.march.value=march;
    const local=lightSources(q,air);camera.getWorldDirection(forward);
    const stable=prev&&prior.scene===scene&&prior.token===token&&camera.isPerspectiveCamera&&
     time>=prior.time&&time-prior.time<.21&&prior.eye.distanceToSquared(q.eye.value)<9&&forward.dot(prior.direction)>.977;
    const history=stable&&!air.heated?.amount?Math.max(0,.63-Math.min(.63,Math.abs(local-prior.local)*.062)):0;
    q.history.value=history;q.phase.value=calm?0:frame%8;q.prevVP.value.copy(prior.vp);
    q.tPrev.value=history>0?prev.volume.texture:black;q.tGuide.value=history>0?prev.depth.texture:black;
    current.history=history;current.temporal=history>0;current.lights=q.count.value;
    for(let i=0;i<q.count.value;i++)if(q.beam.value[i].w>-.99)current.beams++;
    go(mFog,tFog);
    prior.scene=scene;prior.token=token;prior.time=time;prior.eye.copy(q.eye.value);
    prior.direction.copy(forward);prior.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    prior.local=local;if(prev)index=1-index;
   }else prior.scene=null;
   // Sun shafts fade out before the sun leaves the frame, so nothing pops.
   const sky=fog&&air?.sky?.open?air.sky:null;let shafts=0;
   if(sky&&quality<2){camera.getWorldDirection(ahead);const face=ahead.dot(sky.dir);if(face>.05){sunAt.setFromMatrixPosition(camera.matrixWorld).addScaledVector(sky.dir,300).project(camera);const x=sunAt.x*.5+.5,y=sunAt.y*.5+.5,off=Math.max(0,-x,x-1,-y,y-1);shafts=Math.max(0,1-off/.35)*Math.min(1,(face-.05)*4)*sky.power*.55;
     if(shafts>.01){const q=mRays.uniforms;q.tScene.value=main.texture;q.tDepth.value=d;q.at.value.set(x,y);q.aspect.value=W/H;q.time.value=calm?0:time;go(mRays,tRays);}else shafts=0;}}
   if(occlusion||f||sky){const q=mMix.uniforms;q.invP.value.copy(camera.projectionMatrixInverse);q.useSky.value=sky?1:0;q.rays.value=shafts;q.tRays.value=shafts?tRays.texture:black;if(sky){q.invP.value.copy(camera.projectionMatrixInverse);q.camW.value.copy(camera.matrixWorld);q.skyDir.value.copy(sky.dir);q.skySun.value.copy(sky.colour).multiplyScalar(sky.power);q.skyFar.value.copy(sky.far);q.skyTau.value.copy(sky.tau);}q.tScene.value=src;q.tDepth.value=d;q.tAo.value=occlusion||f?tAo.texture:black;q.tFog.value=f?tFog.texture:black;q.useAo.value=occlusion?1:0;q.useFog.value=f?1:0;q.hp.value.set(1/tAo.width,1/tAo.height);go(mMix,tMix);src=tMix.texture;}
   if(current.bloom){let s=src,w=W,h=H;down.forEach((t,i)=>{const q=mDown.uniforms;q.tSrc.value=s;q.px.value.set(1/w,1/h);q.first.value=i?0:1;go(mDown,t);s=t.texture;w=t.width;h=t.height;});for(let i=3;i>=0;i--){const q=mUp.uniforms;q.tSrc.value=i===3?down[4].texture:up[i+1].texture;q.tAdd.value=down[i].texture;q.px.value.set(1/down[i+1].width,1/down[i+1].height);q.k.value=1.05;go(mUp,up[i]);}}
   const q=mOut.uniforms;q.heat.value=0;
   if(!calm&&air?.heated?.amount>0){
    const a=air.heated.a.clone().project(camera),b=air.heated.b.clone().project(camera);
    if(Math.abs(a.z)<1&&Math.abs(b.z)<1){q.heat.value=air.heated.amount;q.hotLine.value.set(.5+.5*a.x,.5+.5*a.y,.5+.5*b.x,.5+.5*b.y);}
   }
   q.tScene.value=src;q.tBloom.value=current.bloom?up[0].texture:black;q.bloom.value=current.bloom?.16:0;
   q.exposure.value=exposure;q.time.value=time;q.grain.value=calm?0:1;q.sharpen.value=sharpness;q.edgeAA.value=+current.edgeAA;q.px.value.set(1/W,1/H);
   if(edge)current.coverage=edge.prepare(scene,camera,src,d,W,H,{
    enabled:current.edgeAA,time,calm,aim,quality,foreground,token,tracking:trackEdges,heat:air?.heated?.amount>0
   });
   go(mOut,null);edge?.commit();
   }catch(error){edge?.reset();throw error;}
   finally{renderer.toneMapping=old;renderer.shadowMap.autoUpdate=auto;renderer.setRenderTarget(null);}
  },
  dispose(){edge?.dispose();for(const t of [main,...planes.flatMap(p=>[p.depth,p.volume]),tRays,tMix,...down,...up])t.dispose();main.depthTexture?.dispose();prior.scene=prior.token=null;for(const m of [mAo,mFog,mRays,mMix,mDown,mUp,mOut])m.dispose();tri.geometry.dispose();black.dispose();}
 };
}
