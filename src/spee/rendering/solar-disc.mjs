import {ringGLSL,moonGLSL} from './celestial-shadows.mjs';
const fields=['Centre','Axis','Prime','Source','Shadow','Lower','Upper','Measure'];
const varyings=fields.map(k=>'flat varying vec4 v'+k+';').join('\n');
export const discVertex=`
${fields.map(k=>'attribute vec4 i'+k+';').join('\n')}
${varyings}
varying vec3 vLook;
uniform float uPixel;
void main(){
 ${fields.map(k=>'v'+k+'=i'+k+';').join('\n ')}
 vec3 c=mat3(viewMatrix)*iCentre.xyz;
 float z=-c.z,r=iCentre.w*iMeasure.x;
 vec2 projection=vec2(projectionMatrix[0].x,projectionMatrix[1].y),ndc=position.xy;
 // Bounds are the two tangents to a spherical cap. A view inside its bounding
 // sphere (e.g. low above Saturn) gets a full-screen intersection test.
 if(z<=-r)ndc=vec2(2.);
 else if(z>r){
  float gap=z*z-r*r;
  vec2 slope=(c.xy*z+position.xy*r*sqrt(c.xy*c.xy+gap))/gap;
  ndc=clamp((slope+position.xy*uPixel*1.25)*projection,-1.,1.);
 }
 vLook=vec3(ndc/projection,-1.);
 gl_Position=vec4(ndc,.99999,1.);
}`;

export const discFragment=`
${varyings}
varying vec3 vLook;
uniform highp sampler3D uNoise;
uniform sampler2D uDay,uNight,uData;
uniform int uEarth,uTier;
uniform float uPixel;
uniform vec2 uDrift;
uniform vec3 uTint;
#ifdef PRIMARY_RING
 uniform mat4 projectionMatrix;
 #ifdef USE_LOGDEPTHBUF
  uniform float logDepthBufFC;
 #endif
#endif
float sat(float x){return clamp(x,0.,1.);}
${ringGLSL}
vec4 ringLight(vec3 ray,vec3 centre,vec3 axis,vec3 light,float s,float hit,out float distanceRatio){
 float den=dot(axis,ray),height=dot(centre,axis);
 float t=height/(abs(den)>1e-8?den:1e-8);
 distanceRatio=t;
 vec3 p=(t*ray-centre)/s;
 float km=length(p)*vMeasure.y;
 float w=max(.025,.5*fwidth(km));
 if(abs(den)<1e-8||abs(height)<1e-8||t<=0.||t>=hit||km>vMeasure.y*vMeasure.x+w)return vec4(0.);
 vec3 dust;
 vec2 sampleBand=rings(vUpper.w,km,w,dust);
 if(sampleBand.x<=0.)return vec4(0.);
 float tau=sampleBand.x,tone=sampleBand.y/tau;
 float alpha=1.-exp(-tau/max(.015,abs(den)));
 // Fine structure vanishes below a pixel. The wide physical divisions remain.
 float lines=sin(km*.0057)+.63*sin(km*.008)+.24*sin(km*.066);
 float textureFactor=1.+.065*lines*(1.-smoothstep(80.,315.,w));
 float behind=-dot(p,light),edge=max(.0006,behind*vSource.w);
 float shade=behind<=0.?1.:smoothstep(1.-edge,1.+edge,length(cross(p,light)));
 float tilt=dot(axis,light);
 float face=smoothstep(-.02,.02,-tilt*den);
 float scatter=mix(.17+.16*exp(-tau),.78,face)*(.39+.61*sqrt(abs(tilt)));
 vec3 colour=dust*tone*textureFactor*(.008+uTint*shade*scatter);
 return vec4(colour,alpha);
}
#ifndef PRIMARY_RING
${moonGLSL}
vec3 stellar(vec3 n,float mu,float area){
 vec2 cell=texture(uNoise,n*2.).rg;
 float granules=(cell.y-.5)*.09*smoothstep(55.,220.,area);
 float limb=.42+.58*mu;
 return vLower.rgb*mix(3.35,1.35,smoothstep(10.,150.,area))*(limb+granules);
}
vec2 sampleCell(vec3 p){return texture(uNoise,p+vPrime.w*7.).rg;}
float crater(vec3 p){
 vec3 cell=floor(p);
 vec3 h=fract(cell*vec3(.1031,.103,.0973));
 h+=dot(h,h.yzx+33.33);
 vec3 q=fract((h.xxy+h.yzz)*h.zyx);
 float d=length(fract(p)-.5-(q-.5)*.19)/(.16+q.y*.11);
 return smoothstep(.5,.91,d)-1.+.52*smoothstep(.72,.91,d)*(1.-smoothstep(1.,1.28,d));
}
vec3 belts(float style,vec3 p,vec2 coarse,vec2 micro){
 float edge=p.y+.021*(coarse.r-.5)+.011*(micro.y-.5);
 float tilt=style<7.5?.24:.08;
 float bar=sin(edge*27.+.23)+.53*sin(edge*71.)+.24*sin(edge*156.);
 float base=.62+tilt*bar+(coarse.y+micro.y-1.)*.32;
 vec3 albedo=mix(vLower.rgb,vUpper.rgb,sat(base));
 if(style<6.5){
  float spot=length((p.xy-vec2(.07,-.37))*vec2(4.5,10.))+.23*(micro.r-.5);
  albedo=mix(albedo,vec3(.59,.19,.076)*(1.+.28*sin(spot*17.)),smoothstep(.2,.52,p.z)*(1.-smoothstep(.82,1.,spot)));
 }else if(style>8.5){
  albedo+=vec3(.46,.51,.65)*smoothstep(.72,.875,coarse.g+.12*micro.g);
 }
 return albedo;
}
vec3 ocean(float style,vec3 p,vec2 coarse,vec2 micro,float day,out float water,out vec3 cities){
 vec3 soil=mix(vLower.rgb,vUpper.rgb,sat(micro.x*1.6-.28));
 float land=smoothstep(.54,.56,coarse.x+.075*(micro.y-.5));
 vec3 base=mix(vec3(.006,.044,.11),soil,land);
 if(style<10.5&&uEarth==1){
  vec2 uv=vec2(.5+atan(p.x,p.z)*.15915494,.5+asin(clamp(p.y,-1.,1.))*.31830989);
  vec2 x=dFdx(uv),y=dFdy(uv);
  x.x-=floor(x.x+.5);y.x-=floor(y.x+.5);
  base=textureGrad(uDay,uv,x,y).rgb;
  land=textureGrad(uData,uv,x,y).b;
  float lamp=textureGrad(uNight,uv,x,y).r;
  cities=vec3(1.46,.86,.37)*lamp*lamp*(1.-smoothstep(-.16,.06,day));
 }else{
  cities=vec3(0.);
  base=mix(base,vec3(.75,.85,.89),smoothstep(.88,.96,abs(p.y)+.07*(micro.y-.5)));
 }
 vec2 a=sampleCell(p*1.58+vec3(uDrift,0.));
 vec2 b=uTier>0?sampleCell(p*5.25+vec3(uDrift,0.)+a.x*.37):a;
 float cover=smoothstep(.48,.69,a.r*.62+a.g*.19+b.r*.19+(b.g-.5)*.24);
 water=(1.-land)*(1.-cover);
 cities*=1.-cover*.88;
 return mix(base,vec3(.82,.85,.88)*(.77+.35*b.g),cover*.92);
}
vec3 world(vec3 ray,vec3 n,float mu,float size){
 vec3 light=vSource.xyz,axis=vAxis.xyz;
 float style=vAxis.w,air=vLower.w;
 vec3 p=vec3(dot(n,cross(axis,vPrime.xyz)),dot(n,axis),dot(n,vPrime.xyz));
 float day=dot(light,n),water=0.;
 vec3 colour,cities=vec3(0.);
 vec2 coarse=sampleCell(p*.93),micro=uTier>0?sampleCell(p*4.12):coarse;
 if(style>9.5)colour=ocean(style,p,coarse,micro,day,water,cities);
 else if(style>5.5)colour=belts(style,p,coarse,micro);
 else{
  float a=coarse.x+.34*(coarse.y-.5)+.46*(micro.x-.5)+.25*(micro.y-.5);
  if(style>3.5)a=.69+.28*(a-.5)+.085*sin(p.y*26.+coarse.x*4.);
  colour=mix(vLower.rgb,vUpper.rgb,sat(a));
  if(style>2.5&&style<3.5)colour=mix(colour,vec3(.81,.8,.77),smoothstep(.91,.97,abs(p.y)+.1*(micro.x-.5)));
  if(style<3.5&&uTier>0){
   float pits=crater(p*5.+vPrime.w)*smoothstep(10.,34.,size);
   if(uTier==2)pits+=.52*crater(p*21.+vPrime.w)*smoothstep(40.,130.,size);
   colour*=1.+pits*.57;
  }
 }
 float exposure=moonShade(n,light,vShadow,vSource.w);
 if(vUpper.w>.5)exposure*=ringShadow(n,axis,light,vSource.w,vMeasure.y,vUpper.w);
 float glow=smoothstep(-.08,.24,day);
 float diffuse=mix(max(0.,day),sqrt(max(0.,day))*.86+glow*.14,.58);
 vec3 halfVector=light-ray;
 halfVector*=inversesqrt(max(1.e-14,dot(halfVector,halfVector)));
 float glint=pow(max(0.,dot(n,halfVector)),94.)*water*glow;
 float rim=pow(sat(1.-mu),3.)*air;
 vec3 haze=style>9.5?vec3(.18,.44,.91):mix(vUpper.rgb,vec3(.7,.74,.87),.13);
 vec3 lit=colour*(diffuse*1.07+.013*glow)+vec3(1.,.91,.73)*glint+.62*haze*rim*smoothstep(-.18,.27,day);
 return lit*exposure*uTint+colour*.0025+cities;
}
#endif
void main(){
 vec3 view=normalize(vLook),ray=view*mat3(viewMatrix);
 vec3 centre=vCentre.xyz,axis=vAxis.xyz;
 float s=vCentre.w,cosine=dot(centre,ray);
 vec3 perp=cross(cross(ray,centre),ray);
 float impact=length(perp);
 float root=sqrt(max(0.,(s-impact)*(s+impact)));
 float hit=cosine>0.&&impact<s?cosine-root:1e12;
 float ratio=0.;
 vec4 result=vec4(0.);
 #ifdef PRIMARY_RING
  // Local rings can cross both the near terrain and the horizon. Resolve the
  // intersection before the atmosphere, with the flight camera's true depth.
  result=ringLight(ray,centre,axis,vSource.xyz,s,hit,ratio);
  if(result.a<.0001)discard;
  float z=max(.00001,-view.z*ratio*vMeasure.z);
  #ifdef USE_LOGDEPTHBUF
   gl_FragDepth=clamp(log2(1.+z)*logDepthBufFC*.5,0.,1.);
  #else
   gl_FragDepth=clamp(.5*(1.-projectionMatrix[2].z+projectionMatrix[3].z/z),0.,1.);
  #endif
 #else
  float px=max(1e-10,uPixel*(-view.z)*sqrt(-view.z)),size=s/px;
  float coverage=1.-smoothstep(s-.57*px,s+.57*px,impact);
  // A subpixel disc keeps its angular area. Spread its energy over neighbouring
  // samples without quantising its physical radius to a full display pixel.
  if(size<1.){
   float area=3.14159265*size*size;
   float tiny=min(1.,area*1.12*exp(-3.52*impact*impact/(px*px)));
   coverage=mix(tiny,coverage,smoothstep(.33,1.,size));
  }
  if(cosine>0.&&coverage>.00001){
   vec3 n=-normalize(perp+ray*root);
   if(size<1.)n=normalize(mix(-centre,n,smoothstep(.33,1.,size)));
   float mu=max(0.,-dot(ray,n));
   result=vec4(vAxis.w<.5?stellar(n,mu,size):world(ray,n,mu,size),coverage);
  }
  if(cosine>0.&&vAxis.w<.5){
   float halo=.14*exp(-max(0.,impact/s-1.)*7.)*(1.-coverage)*smoothstep(.2,1.3,size);
   float weight=halo+coverage;
   result=vec4((result.rgb*coverage+vLower.rgb*halo)/max(.000001,weight),weight);
  }else if(cosine>0.&&vLower.w>0.&&impact>=s&&impact<s*1.035&&size>15.){
   float day=dot(-perp/impact,vSource.xyz);
   float fringe=exp(-(impact/s-1.)*132.)*.51*smoothstep(-.11,.21,day)*vLower.w*(1.-coverage);
   vec3 haze=vAxis.w>9.5?vec3(.18,.43,.98):vUpper.rgb;
   float weight=coverage+fringe;
   result=vec4((result.rgb*coverage+haze*uTint*fringe)/max(.000001,weight),weight);
  }
  if(vUpper.w>.5){
   vec4 dust=ringLight(ray,centre,axis,vSource.xyz,s,hit,ratio);
   float base=result.a*(1.-dust.a),weight=base+dust.a;
   result=vec4((dust.rgb*dust.a+result.rgb*base)/max(.000001,weight),weight);
  }
  if(result.a<.00001)discard;
 #endif
 gl_FragColor=result;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
