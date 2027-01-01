import {RING_PROFILES} from '../game/planet-rings.mjs';

// Optical bands are shared with the CPU's eclipse calculation. Integrate each
// intersection over the pixel footprint so the finest rings fade without aliasing.
const scalar=x=>Number(x).toExponential(9);
function tint(hex){
 const channel=x=>{x=(x&255)/255;return scalar(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);};
 return 'vec3('+[channel(hex>>>16),channel(hex>>>8),channel(hex)].join(',')+')';
}
const bands=Object.values(RING_PROFILES).map(p=>`
 if(index<${p.index}.5){
  colour=${tint(p.tint)};
  if(km+halfWidth<${scalar(p.bands[0][0])}||km-halfWidth>${scalar(p.outerKm)})return value;
  ${p.bands.map(([a,b,tau,tone])=>'value+=band(lo,hi,'+[a,b,tau,tone].map(scalar).join(',')+');').join('\n  ')}
  return value;
 }`).join('\n');

export const ringGLSL=`
vec2 band(float lo,float hi,float a,float b,float tau,float tone){
 float width=max(0.,min(hi,b)-max(lo,a));
 return vec2(tau,tau*tone)*width/max(.0001,hi-lo);
}
vec2 rings(float index,float km,float halfWidth,out vec3 colour){
 float lo=km-halfWidth,hi=km+halfWidth;
 vec2 value=vec2(0.);
 colour=vec3(0.);
 if(index<.5)return value;
 ${bands}
 return value;
}
// Geometric opacity of rings projected onto an illuminated planet.
float ringShadow(vec3 n,vec3 axis,vec3 light,float sourceSize,float radiusKm,float profile){
 float den=dot(axis,light);
 if(abs(den)<1e-6)return 1.;
 float t=-dot(n,axis)/den;
 if(t<=0.)return 1.;
 float km=length(n+t*light)*radiusKm;
 float w=max(.025,max(.5*fwidth(km),sourceSize*t*radiusKm/abs(den)));
 vec3 dust;
 float tau=rings(profile,km,w,dust).x;
 return exp(-tau/abs(den));
}
`;
export const moonGLSL=`
float moonShade(vec3 n,vec3 light,vec4 caster,float sourceSize){
 if(caster.w<=0.)return 1.;
 vec3 p=caster.xyz-n;
 float depth=dot(p,light);
 if(depth<=0.)return 1.;
 float edge=max(.00001,depth*sourceSize),cover=min(1.,caster.w/edge);
 float umbra=abs(caster.w-edge),penumbra=caster.w+edge;
 return 1.-cover*cover*(1.-smoothstep(umbra,penumbra,length(cross(p,light))));
}
`;
