// A single instanced pass for tapered exhaust, condensation trails, tread prints
// and surface wakes. Each print has four terrain contacts. No projected decals.
export const RIBBON=Object.freeze({jet:0,vortex:1,tyre:2,tread:3,foam:4,skid:5,light:6,fire:7});
const vertex=`
attribute vec4 startPoint,endPoint,ink,kind;
attribute vec4 span,level;
varying vec4 a,b,tint,mode;
varying vec3 ray;
varying vec2 coord;
void main(){
 float s=.5+.5*position.y;
 a=vec4((viewMatrix*vec4(startPoint.xyz,1.)).xyz,startPoint.w);
 b=vec4((viewMatrix*vec4(endPoint.xyz,1.)).xyz,endPoint.w);
 vec3 p;
 if(kind.x>=2.&&kind.x<=5.){
  p=mix(startPoint.xyz,endPoint.xyz,s);
  p.xz+=position.x*mix(span.xy,span.zw,s);
  vec2 h=mix(level.xy,level.zw,s);
  p.y=mix(h.x,h.y,.5+.5*position.x);
  p=(viewMatrix*vec4(p,1.)).xyz;
 }else{
  p=mix(a.xyz,b.xyz,s);
  float r=mix(a.w,b.w,s);
  vec2 line=b.xy/max(.02,-b.z)-a.xy/max(.02,-a.z);
  vec2 forward=length(line)>.00001?normalize(line):vec2(0.,1.);
  // Preserve a round footprint when looking directly into a nozzle.
  vec2 side=vec2(forward.y,-forward.x);
  float extend=kind.x==1.?0.:1.;
  p.xy+=r*(position.x*side+position.y*forward*extend);
 }
 tint=ink;mode=kind;ray=p;coord=position.xy;
 gl_Position=projectionMatrix*vec4(p,1.);
}`;
const fragment=`
varying vec4 a,b,tint,mode;
varying vec3 ray;
varying vec2 coord;
float hash(vec2 p){
 vec3 t=fract(vec3(p.xyx)*vec3(.107,.103,.119));
 t+=dot(t,t.zxy+33.33);
 return fract((t.x+t.y)*t.z);
}
float noise(vec2 p){
 vec2 cell=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),u.x),mix(hash(cell+vec2(0.,1.)),hash(cell+1.),u.x),u.y);
}
void main(){
 float type=floor(mode.x+.5),d=abs(coord.x),seed=mode.w;
 float t=.5+.5*coord.y;
 float u=mix(mode.y,mode.z,t);
 vec3 rgb=tint.rgb;
 float opacity=1.,cover=0.;
 if(type==0.||type>=6.){
  // Closest point of this perspective ray to a tapered, finite centreline.
  vec3 v=normalize(ray),axis=b.xyz-a.xyz;
  vec3 projected=axis-v*dot(v,axis);
  t=clamp(-dot(a.xyz,projected)/max(.000001,dot(projected,projected)),0.,1.);
  vec4 q=mix(a,b,t);
  d=length(cross(q.xyz,v))/q.w;
  if(d>1.)discard;
  if(type==6.){
   opacity=pow(1.-d,1.35)*(1.-smoothstep(.05,1.,t));
  }else{
   float n=noise(vec2(coord.x*3.,t*5.-seed));
   float r=d+.29*t*(.5-n);
   float fall=1.-smoothstep(.02,1.,r);
   float core=1.-smoothstep(.01,.56,r);
   float fade=1.-smoothstep(.12,1.,t);
   if(type==7.){
    opacity=fall*fade*(.56+.83*n);
    rgb=mix(vec3(.94,.068,.011),rgb,core*fade+n*.18);
   }else{
    float lobe=pow(max(0.,cos((t+.03)*23.+.35*n)),3.);
    opacity=fall*fade*(.42+.48*core+.33*lobe+.28*n);
    rgb=mix(rgb,vec3(1.,.992,.847),core*fade*(.56+.42*lobe));
   }
  }
 }else if(type==1.){
  float n=noise(vec2(coord.x*3.+seed,u*1.35));
  opacity=(1.-smoothstep(.02,.98,d))*(.34+.87*n);cover=.89;
 }else if(type==4.){
  vec2 uv=vec2(coord.x,u);
  float wash=noise(uv*vec2(2.,1.35)+seed);
  float bubbles=noise(uv*vec2(14.,6.)-seed);
  opacity=(1.-smoothstep(.16,1.,d))*(.15+.77*wash+.47*smoothstep(.57,.84,bubbles));
  opacity*=smoothstep(0.,2.8,u);
  rgb*=.68+.46*bubbles;cover=.83;
 }else{
  float g=noise(vec2(coord.x*9.,u*21.));
  float rim=1.-smoothstep(.83,1.,d+.13*g);
  float rut=1.-smoothstep(.012,.065,abs(d-.81));
  float rib=abs(fract(u*(type==3.?3.7:5.1)+d*.43)-.5);
  float block=1.-smoothstep(.24,.36,rib);
  if(type==3.)block=1.-smoothstep(.22,.37,abs(fract(u*4.)-.5));
  if(type==2.)block*=smoothstep(.03,.11,abs(d-.5));
  if(type==5.)block=1.;
  opacity=rim*(.25+.41*block+.3*g+.2*rut);
  rgb*=.82+.24*g;cover=1.;
 }
 float alpha=clamp(opacity*tint.a,0.,1.);
 if(alpha<.005)discard;
 gl_FragColor=vec4(rgb,alpha*cover);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb*=alpha;
}`;

export function createRibbons(K,root,stage,quality){
 const {keep,T}=K,capacity=quality>.85?480:quality>.6?320:196;
 const g=keep(new T.InstancedBufferGeometry()),colours=new Map();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;
 const attributes=['startPoint','endPoint','ink','kind','span','level'].map(name=>{
  const attr=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4);
  g.setAttribute(name,attr.setUsage(T.DynamicDrawUsage));return attr;
 });
 const [start,end,ink,mode,span,level]=attributes;
 const m=keep(new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
 const mesh=new T.Mesh(g,m);
 mesh.frustumCulled=mesh.visible=false;mesh.renderOrder=4;mesh.name='propulsion-and-tracks';root.add(mesh);
 const chains=new Map(),history=[],R=RIBBON;
 let t=0,frame=0,count=0,cursor=0;
 const send=(kind,a,b,w,h,hex,amount,d0=0,d1=1,seed=0)=>{
  if(count===capacity||amount<.005||w<=0||h<=0)return;
  let c=colours.get(hex);if(!c)colours.set(hex,c=new T.Color(hex));
  start.setXYZW(count,a.x,a.y,a.z,w);end.setXYZW(count,b.x,b.y,b.z,h);
  ink.setXYZW(count,c.r,c.g,c.b,amount);mode.setXYZW(count++,kind,d0,d1,seed);
 };
 function begin(time){
  if(time<t){chains.clear();history.length=cursor=0;}
  t=time;frame++;count=0;
 }
 function trace(id,kind,p,yaw,width,hex,alpha,{spacing=.61,life=8,spread=0,x=0,y=0,z=0}={}){
  const prev=chains.get(id),dx=Math.cos(yaw),dz=-Math.sin(yaw);
  const point={x:p.x,y:p.y,z:p.z,dx,dz,time:t,frame,d:0};
  if(!prev||prev.frame<frame-1||prev.kind!==kind||t-prev.time>1.8){
   point.kind=kind;chains.set(id,point);return;
  }
  prev.frame=frame;
  const length=Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z);
  if(length<spacing)return;
  point.kind=kind;chains.set(id,point);
  if(length>Math.max(spacing*9,13)||prev.dx*dx+prev.dz*dz<.2)return;
  point.d=prev.d+length;
  const part=history[cursor]??={};
  cursor=(cursor+1)%capacity;
  Object.assign(part,{a:prev,b:point,kind,width,hex,alpha,life,spread,x,y,z});
 }
 const a=new T.Vector3(),b=new T.Vector3();
 function historyDraw(o){
  const {kind,width,life,hex,spread,x,y,z}=o,age=t-o.b.time;
  if(age>=life)return;
  const opacity=o.alpha*(1-Math.pow(age/life,.85));
  const tail=Math.min(t-o.a.time,life);
  const w=width+tail*spread,h=width+age*spread;
  a.set(o.a.x+x*tail,o.a.y+y*tail,o.a.z+z*tail);
  b.set(o.b.x+x*age,o.b.y+y*age,o.b.z+z*age);
  if(kind!==R.vortex){
   const dx0=o.a.dx*w,dz0=o.a.dz*w,dx1=o.b.dx*h,dz1=o.b.dz*h;
   const lift=kind===R.foam?.046:.022;
   const height=stage.surfaceHeight;
   span.setXYZW(count,dx0,dz0,dx1,dz1);
   level.setXYZW(count,height(a.x-dx0,a.z-dz0)+lift,height(a.x+dx0,a.z+dz0)+lift,
    height(b.x-dx1,b.z-dz1)+lift,height(b.x+dx1,b.z+dz1)+lift);
  }
  send(kind,a,b,w,h,hex,opacity,o.a.d,o.b.d,kind===R.foam?t:0);
 }
 function endFrame(){
  for(let i=1;i<=history.length&&count<capacity;i++)historyDraw(history[(cursor-i+capacity)%capacity]);
  mesh.visible=count>0;g.instanceCount=count;
  if(count)for(const attr of attributes){
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*4);attr.needsUpdate=true;
  }
 }
 return {mesh,capacity,begin,send,trace,end:endFrame,get count(){return count;},
  dispose(){mesh.removeFromParent();chains.clear();history.length=0;colours.clear();}};
}
