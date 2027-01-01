// Short-lived lights, trails, oriented waves and surface marks share a single draw.
// Positions are in the batch parent frame. A trail has two endpoints, a disc has a centre and normal.
export const SHAPE=Object.freeze({
 glow:0,flash:1,vapour:2,arc:3,web:4,
 line:5,cone:6,streak:7,
 ring:8,mark:9,film:10,crystals:11,bubbles:12,drops:13
});

const vert=`
attribute vec4 aStart, aEnd, aColour, aShape;
varying vec2 vLocal;
varying vec4 vColour, vParams;
void main(){
 float kind=aEnd.w;
 vec3 v=(modelViewMatrix*vec4(aStart.xyz,1.)).xyz;
 float width=aStart.w;
 if(kind>=5. && kind<8.){
  vec3 b=(modelViewMatrix*vec4(aEnd.xyz,1.)).xyz;
  vec3 r=cross(b-v,v);
  // A streak viewed along its axis collapses to a point. The sprite at its tip stays visible.
  float t=.5+.5*position.y;
  float cone=kind==6.?(.25+t*.75):1.;
  v=mix(v,b,t)+r*inversesqrt(max(1.e-10,dot(r,r)))*width*position.x*cone;
 }else if(kind>=8. && kind<=10.){
  vec3 n=dot(aEnd.xyz,aEnd.xyz)>.0001?normalize(aEnd.xyz):vec3(0.,1.,0.);
  vec3 right=normalize(cross(n,abs(n.y)<.98?vec3(0.,1.,0.):vec3(1.,0.,0.)));
  v+=mat3(modelViewMatrix)*(right*position.x+cross(n,right)*position.y)*width;
 }else{
  v.xy+=position.xy*width;
 }
 float s=sin(aShape.x),c=cos(aShape.x);
 vLocal=mat2(c,s,-s,c)*position.xy;
 vColour=aColour;
 vParams=vec4(kind,aShape.yzw);
 gl_Position=projectionMatrix*vec4(v,1.);
}`;

// Premultiplied soot and bright additive cores coexist in one blend mode.
// Sources are geometric noise and analytic falloff only. No image atlas or depth readback.
const frag=`
varying vec2 vLocal;
varying vec4 vColour, vParams;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);
}
void main(){
 vec2 uv=vLocal;
 // The same tag still receives perspective interpolation along a long quad.
 float kind=floor(vParams.x+.5), phase=vParams.y, age=vParams.z;
 float r=length(uv),alpha=1.,cover=0.;
 vec3 rgb=vColour.rgb;
 if(kind==5.||kind==7.){
  float w=abs(uv.x);
  float core=1.-smoothstep(.0,.28,w);
  alpha=(.28*(1.-smoothstep(.0,1.,w))+.88*core);
  if(kind==7.)alpha*=pow((uv.y+1.)*.5,2.);
  rgb+=vec3(core*.25);
 }else if(kind==6.){
  float d=abs(uv.x),y=.5+.5*uv.y;
  float t=noise(uv*vec2(4.,1.5)+phase);
  float edge=d+.83*y*y-.26*t;
  alpha=1.-smoothstep(.03,.94,edge);
  alpha*=1.-smoothstep(.78,1.,y);
  rgb=mix(rgb,vec3(1.,.96,.81),1.-smoothstep(.0,.52,d+y));
 }else if(kind==0.){
  float x=max(0.,1.-r);
  alpha=x*x*(1.+.4*x);
 }else if(kind==1.){
  float a=atan(uv.y,uv.x+.00001);
  float teeth=pow(max(0.,.5+.5*cos(a*7.+phase)),5.);
  float flicker=noise(uv*6.+phase);
  float edge=r*(2.5-.86*teeth-.59*flicker-.3*cos(a*3.));
  alpha=(1.-smoothstep(.06,.97,edge))+.26*(1.-smoothstep(.0,.96,r));
  rgb=mix(rgb,vec3(1.,.92,.74),1.-smoothstep(.0,.41,edge));
 }else if(kind==2.){
  float t=noise(uv*3.4+vec2(phase,age*1.6));
  t+=.55*noise(uv*7.+vec2(phase*3.,age*2.7));
  alpha=(1.-smoothstep(.14,.98,r))*smoothstep(.38,1.19,t);
  cover=1.;
 }else if(kind==3.){
  float tail=smoothstep(-.86,.45,uv.y);
  alpha=(1.-smoothstep(.0,.17,abs(r-.76)))*tail;
 }else if(kind==4.){
  vec2 grid=abs(fract(uv*4.+.16*uv.yx*uv.yx)-.5);
  alpha=.94*(1.-smoothstep(.015,.104,min(grid.x,grid.y)))*(1.-smoothstep(.71,.96,r));
  cover=.74;
  alpha+=.9*(1.-smoothstep(.018,.04,abs(r-.8)));
 }else if(kind>=11.){
  // Separate flecks within a single card. Crystal facets, soap film and
  // falling droplets remain distinguishable without relying on hue alone.
  vec2 cells=uv*vec2(2.4,2.1);
  vec2 random=vec2(hash(floor(cells)+phase),hash(floor(cells)+phase+16.44));
  vec2 p=fract(cells)-.5+.43*(random-.5);
  float mask=(1.-smoothstep(.48,1.,r))*smoothstep(.16,.27,random.x);
  float size=.13+.63*random.y;
  if(kind==11.){
   p.x+=.39*p.y;
   float d=(abs(p.x)*4.5+abs(p.y)*2.)/size;
   alpha=mask*(1.-smoothstep(.72,1.3,d));
   rgb*=p.x>0.?1.5:.72;
   cover=.55;
  }else if(kind==12.){
   float d=length(p)*3.1/size;
   float rim=smoothstep(.57,.93,d);
   alpha=mask*(.46+.47*rim)*(1.-smoothstep(.94,1.18,d));
   rgb*=.51+.65*rim+.26*smoothstep(-.03,.22,p.y-p.x);
   cover=.78;
  }else{
   p.x*=2.6;p.y*=1.-.52*p.y;
   float d=length(p)*2.5/size;
   alpha=mask*(1.-smoothstep(.37,1.18,d));
   rgb*=1.24-.66*d;
   cover=.79;
  }
 }else if(kind==8.){
  alpha=1.-smoothstep(.003,.073,abs(r-.87));
  alpha+=.15*(1.-smoothstep(.0,.3,abs(r-.79)));
 }else{
  float a=atan(uv.y,uv.x+.00001);
  float t=noise(uv*7.+phase);
  float rim=r+.06*sin(a*7.+phase)+.055*cos(a*17.)+.23*(t-.5);
  if(kind==9.){
   alpha=(1.-smoothstep(.19,.89,rim))*(.82+.18*t);
   rgb*=.18+.82*smoothstep(.12,.28,rim);
   rgb+=vec3(.26)*(1.-smoothstep(.02,.07,abs(rim-.29)))*t;
  }else{
   alpha=(1.-smoothstep(.68,.92,rim))*(.62+.38*t);
   rgb*=.68+.46*t+.65*(1.-smoothstep(.015,.05,abs(rim-.69)));
  }
  cover=.86;
 }
 float k=clamp(alpha*vColour.a,0.,1.);
 if(k<.004)discard;
 gl_FragColor=vec4(rgb,cover*k);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb*=k;
}`;

export function createEffectBatch(T,capacity){
 const geo=new T.InstancedBufferGeometry();
 const attr=name=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  geo.setAttribute(name,a.setUsage(T.DynamicDrawUsage));
  return a;
 };
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 geo.setIndex([0,1,2,0,2,3]);geo.instanceCount=0;
 const start=attr('aStart'),end=attr('aEnd'),colour=attr('aColour'),shape=attr('aShape');
 const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,transparent:true,side:T.DoubleSide,
  depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geo,mat),inks=new Map();
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='weapon-effects';
 let count=0;
 return {
  mesh,capacity,get count(){return count;},
  begin(){count=0;},
  draw(type,p,q,width,hex,alpha=1,angle=0,phase=0,age=0){
   if(count===capacity||alpha<.004||width<=0)return;
   let c=inks.get(hex);
   if(!c)inks.set(hex,c=new T.Color(hex));
   start.setXYZW(count,p.x,p.y,p.z,width);
   end.setXYZW(count,q?.x??0,q?.y??0,q?.z??0,type);
   colour.setXYZW(count,c.r,c.g,c.b,alpha);
   shape.setXYZW(count++,angle,phase,age,0);
  },
  end(){
   geo.instanceCount=count;mesh.visible=count>0;
   if(mesh.visible)for(const a of [start,end,colour,shape]){
    a.clearUpdateRanges();a.addUpdateRange(0,count*4);a.needsUpdate=true;
   }
  },
  dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();inks.clear();}
 };
}
