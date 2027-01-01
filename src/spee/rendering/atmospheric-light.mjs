// Half-resolution ambient occlusion doubles as a compact depth guide. The same
// guide prevents the blur from lifting fog over the hands and the text on a CRT.
export const GUIDE=`
float speeDepth(float z){return clamp(log2(1.+max(0.,z))*.11,0.,1.);}
`;
const DEPTH=`varying vec2 vUv;uniform sampler2D tDepth;uniform mat4 invP;uniform vec2 px;
vec3 viewAt(vec2 u){float d=texture2D(tDepth,u).r;vec4 p=invP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`+GUIDE;
export const CONTACT=DEPTH+`
uniform float scale,enabled;
void main(){
 vec3 P=viewAt(vUv);
 float z=speeDepth(-P.z);
 if(enabled<.5||-P.z>61.||texture2D(tDepth,vUv).r>=.9999999){gl_FragColor=vec4(1.,z,0.,1.);return;}
 vec3 r=viewAt(vUv+vec2(px.x,0.))-P,l=P-viewAt(vUv-vec2(px.x,0.));
 vec3 u=viewAt(vUv+vec2(0.,px.y))-P,b=P-viewAt(vUv-vec2(0.,px.y));
 vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(u.z)<abs(b.z)?u:b;
 vec3 N=cross(dx,dy);N*=inversesqrt(max(1.e-24,dot(N,N)));
 float R=mix(.14,.66,smoothstep(.15,2.4,-P.z));
 float a=ign(gl_FragCoord.xy)*6.2831853,o=0.;
 // Radius is defined vertically. Convert x offsets to the same number of pixels.
 float s=clamp(R*scale/max(-P.z,.01),px.y*3.,.19);
 for(int i=0;i<AO_TAPS;i++){
  float f=(float(i)+.51)/float(AO_TAPS),t=float(i)*2.399963+a;
  vec2 q=vUv+vec2(cos(t)*px.x/px.y,sin(t))*s*f;
  vec3 v=viewAt(q)-P;float m=dot(v,v);
  float fade=1.-smoothstep(.15*R*R,2.5*R*R,m);
  o+=max(0.,dot(N,v)*inversesqrt(m+1.e-6)-.095)*fade;
 }
 float ao=clamp(1.-o/float(AO_TAPS)*2.95,.16,1.);
 gl_FragColor=vec4(mix(ao,1.,smoothstep(27.,61.,-P.z)),z,0.,1.);
}`;
export const VOLUME=DEPTH+`
#include <packing>
uniform mat4 camW,prevVP;uniform vec3 eye,fogCol;
uniform float density,floorY,time,maxD,phase,history;uniform vec3 lp[8],lc[8];
uniform vec4 beam[8];uniform vec2 shape[8];uniform int count,march;
uniform sampler2D tPrev,tGuide;
uniform vec3 tp,td,tc;uniform vec2 tcone;uniform sampler2D tMap;uniform mat4 tMat;uniform float tShadow;
uniform vec3 sd,sc;uniform sampler2D sMap;uniform mat4 sMat;uniform float sShadow;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){
 vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float vis(sampler2D m,mat4 M,vec3 p){
 vec4 c=M*vec4(p,1.);if(c.w<=0.)return 0.;c.xyz/=c.w;
 if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.||c.z<0.)return 1.;
 return step(c.z-.003,unpackRGBAToDepth(texture2D(m,c.xy)));
}
void main(){
 vec3 v=viewAt(vUv),worldRay=mat3(camW)*v;
 float len=min(length(v),maxD);vec3 dir=normalize(worldRay);
 vec3 acc=vec3(0.);float tr=1.,st=len/float(march),j=ign(gl_FragCoord.xy+phase*5.6);
 float g=dot(dir,sd),ph=.25*(1.-.45)/pow(max(.04,1.45-1.34*g),1.5)*1.4;
 for(int i=0;i<STEPS;i++){
  if(i>=march||tr<.008)break;
  vec3 p=eye+dir*st*(float(i)+j);
  float n=vn(p*vec3(.55,.9,.55)+vec3(time*.13,-time*.05,time*.09));
  float de=density*(.35+1.5*n*n)*(exp(-max(0.,p.y-floorY)*.42)*1.1+.35);
  vec3 L=fogCol;
  for(int k=0;k<8;k++){
   if(k>=count)break;
   vec3 q=p-lp[k];float r2=dot(q,q);
   float cutoff=clamp(1.-r2*shape[k].y,0.,1.);
   if(cutoff>0.){
    float slope=1.,spread=1.5;
    if(beam[k].w>-.99){
     float c=dot(q,beam[k].xyz)*inversesqrt(r2+.00001);
     slope=smoothstep(beam[k].w,shape[k].x,c);
     spread=.24;
    }
    L+=lc[k]*(cutoff*cutoff*slope/(1.+r2*spread));
   }
  }
  vec3 ray=p-tp;float radius=length(ray);
  float cone=smoothstep(tcone.x,tcone.y,dot(ray/max(.001,radius),td));
  if(cone>0.&&dot(tc,tc)>0.)L+=tc*cone/(1.+radius*radius*.24)*(tShadow>0.?vis(tMap,tMat,p):1.);
  if(dot(sc,sc)>0.)L+=sc*ph*(sShadow>0.?vis(sMap,sMat,p):1.);
  float a=1.-exp(-de*st);acc+=tr*a*L;tr*=1.-a;
 }
 vec4 result=vec4(acc,tr);
 if(history>0.&&len>1.){
  vec4 q=prevVP*vec4(eye+worldRay,1.);
  if(q.w>0.){
   vec2 uv=.5+.5*q.xy/q.w;
   if(uv.x>.001&&uv.x<.999&&uv.y>.001&&uv.y<.999){
    float diff=abs(speeDepth(q.w)-texture2D(tGuide,uv).g);
    float valid=history*(1.-smoothstep(.005,.023,diff))*smoothstep(1.,2.8,len);
    vec4 old=texture2D(tPrev,uv);
    float jump=abs(old.a-tr)+length(old.rgb-acc)/max(.2,length(acc));
    valid*=1.-smoothstep(.09,.55,jump);
    vec4 width=vec4(.013+.3*acc,.085);
    result=mix(result,clamp(old,result-width,result+width),valid);
   }
  }
 }
 gl_FragColor=result;
}`;
// Shader snippet used by the HDR composition pass. Reject samples across
// discontinuities (e.g. a nearby rifle silhouette against a distant doorway).
export const JOINT_FILTER=`
vec4 airFilter=vec4(0.,0.,0.,1.);
if(useAo>0.||useFog>0.){
 vec4 cp=invP*vec4(vec3(vUv,d)*2.-1.,1.);
 float center=speeDepth(-cp.z/cp.w),sum=0.,occ=0.;
 vec4 mixFog=vec4(0.);
 vec2 at=(floor(vUv/hp)+.5)*hp;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 u=at+vec2(float(i),float(j))*hp;
  vec2 v=(u-vUv)/hp,guide=texture2D(tAo,u).rg;
  float dz=(center-guide.g)*79.;
  float w=exp2(-dot(v,v)*.69-dz*dz);
  occ+=guide.r*w;sum+=w;
  if(useFog>0.)mixFog+=texture2D(tFog,u)*w;
 }
 if(sum>.002){
  float a=occ/sum,l=dot(c.rgb,vec3(.2126,.7152,.0722));
  if(useAo>0.)c.rgb*=mix(mix(vec3(a),pow(vec3(a),vec3(.82,1.,1.08)),.5),vec3(1.),smoothstep(.6,3.,l)*.8);
  if(useFog>0.)airFilter=mixFog/sum;
 }
}`;

const worldAt=(p,out)=>p.getWorldPosition?p.getWorldPosition(out):out.copy(p.position);
const cone=(a,p)=>[Math.cos(a),Math.max(Math.cos(a)+.0001,Math.cos(a*(1-p)))];
// Leave empty slots unused. The caller supplies real Three lights or snapshots
// in world space, including attached lamps on a moving parent.
export function lightSources(q,air){
 let n=0,intensity=0;
 for(const l of air.lights??[]){
  if(n===8)break;
  if(!l||l.visible===false||!(l.intensity>0)||!l.position||!l.color)continue;
  const pos=worldAt(l,q.lp.value[n]),o=q.beam.value[n],p=q.shape.value[n];
  const spot=!!(l.target?.position&&l.angle>0&&l.angle<Math.PI*.98);
  const c=q.lc.value[n].copy(l.color).multiplyScalar(l.intensity*(spot?.011:.055));
  intensity+=c.r+c.g+c.b;
  if(spot){
   const vector=worldAt(l.target,q.scratch.value).sub(pos).normalize(),[a,b]=cone(l.angle,l.penumbra??.25);
   o.set(vector.x,vector.y,vector.z,a);p.x=b;
  }else{o.set(0,0,0,-1);p.x=0;}
  p.y=l.distance>0?1/(l.distance*l.distance):0;n++;
 }
 q.count.value=n;
 const torch=air.torch;
 if(torch&&torch.intensity>0&&torch.visible!==false){
  worldAt(torch,q.tp.value);worldAt(torch.target,q.td.value).sub(q.tp.value).normalize();
  const c=q.tc.value.copy(torch.color).multiplyScalar(torch.intensity*.011);
  intensity+=c.r+c.g+c.b;
  q.tcone.value.set(...cone(torch.angle,torch.penumbra??.25));
  const live=torch.castShadow&&torch.shadow?.map;
  q.tShadow.value=live?1:0;
  if(live){q.tMap.value=torch.shadow.map.texture;q.tMat.value.copy(torch.shadow.matrix);}
 }else{q.tc.value.setRGB(0,0,0);q.tShadow.value=0;}
 const s=air.sun;
 if(s&&s.visible!==false){
  worldAt(s,q.sd.value).sub(worldAt(s.target,q.scratch.value)).normalize();
  q.sc.value.copy(s.color).multiplyScalar(s.intensity*(air.sunPower??.5));
  const live=s.castShadow&&s.shadow?.map;
  q.sShadow.value=live?1:0;
  if(live){q.sMap.value=s.shadow.map.texture;q.sMat.value.copy(s.shadow.matrix);}
 }else{q.sc.value.setRGB(0,0,0);q.sShadow.value=0;}
 return intensity;
}
