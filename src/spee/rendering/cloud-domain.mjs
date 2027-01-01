// The planet mesh borrows the sky's texture and local climate. Only the sky
// owns the volume. Coordinates and all lengths in this program are kilometres.
export function shareCloudField(u){
 const domain={cloudEnabled:{value:false}};
 for(const k of ['uCells','uBody','uSpin','uWeather','uLocal','uRadius','uBand','uDeck','uShift','uDrift','uProfile'])
  domain[k]=u[k];
 return domain;
}

export const cloudFieldGLSL=`
vec2 filtered(vec3 p,float footprint){
 return textureLod(uCells,p,max(0.,log2(max(.001,footprint)*48.))).rg;
}
vec3 transported(vec3 n){
 return vec3(uSpin.y*n.x-uSpin.x*n.z,n.y,uSpin.x*n.x+uSpin.y*n.z);
}
float climate(vec3 n){
 if(uWeather.w<.5)return uWeather.x;
 vec3 m=transported(n);
 float x=m.x,y=m.y,z=m.z,w=uWeather.y;
 float curl=sin(9.*x+12.*y-5.*z+w);
 float air=.145*sin(13.*x-6.*y+8.*z+4.*w)+.096*cos(17.*y-3.*z+2.*w)
  +.124*sin(31.*x+47.*y-38.*z+curl*2.35+3.*w);
 // Only the nearby column ever sees the observer's terrain correction.
 float km=length(n-uBody[1])*uRadius;
 float local=uLocal.z*(1.-smoothstep(8.,84.,km));
 return mix(sat(uWeather.x+air),uLocal.x,local);
}
// The cloud bank, rolls and wisps use different orientations and a shared
// distortion field. Never repeat an unwarped short-period tile across the disc.
vec3 cyclone(vec3 p){
 return mat3(.36,.48,-.8,-.8,.60,0.,.48,.64,.60)*p;
}
float formation(vec3 p,float detail,float footprint){
 vec3 n=normalize(p);
 float spread=clamp(uBand.x*.119,.18,12.);
 vec3 km=transported(p)/spread;
 float pixel=footprint/spread;
 vec3 q=cyclone(km);
 vec2 arc=filtered(q*.00031+uShift,pixel*.00031);
 vec3 drift=vec3(arc.x-.5,arc.y-.5,.49-arc.x);
 vec2 front=filtered(km*.00079+drift*.48+uShift,pixel*.00115);
 vec3 flow=drift*.97+vec3(front.y-.5,.5-front.x,front.x-.5)*.51;
 vec2 rolls=filtered(cyclone(q)*.00329+flow+uShift,pixel*.0042);
 vec3 comb=flow*1.63+vec3(.48-rolls.x,.50-rolls.y,rolls.y-.5)*.26;
 vec2 region=filtered(q*.0117+comb+uDrift,pixel*.014);
 float shape=.15*arc.r+.275*front.x+.07*front.y+.236*rolls.x+.094*rolls.y+.137*region.x+.038*region.y;
 if(uProfile.z>.5){
  float jet=n.y*82.+(front.x-.5)*3.1+(rolls.x-.5)*.8;
  shape+=.14*sin(jet)+.062*cos(jet*2.7+.5);
 }
 if(uTier>0&&detail>.012){
  vec2 cells=filtered(km*.039+comb*2.+uDrift,pixel*.043);
  shape+=detail*(.21*(cells.r-.52)+.19*(cells.g-.50));
  if(uTier==2&&pixel<.45)shape+=detail*.13*(filtered(km*.256+uDrift*8.+uShift,pixel*.256).g-.5);
 }
 float cover=climate(n)-.57;
 return shape+.079*(region.x+rolls.y-1.)+cover*(cover>0.?.308:.37)-.525;
}
`;

export const groundCloudGLSL=`
 #ifdef PLANET_CLOUDS
 precision highp sampler3D;
 uniform vec3 surfaceSun;
 uniform int surfaceQuality;
 uniform bool cloudEnabled;
 uniform sampler3D uCells;
 uniform mat3 uBody;
 uniform vec2 uSpin;
 uniform vec4 uWeather,uLocal,uBand,uDeck,uProfile;
 uniform vec3 uShift,uDrift;
 uniform float uRadius;
 float sat(float x){return clamp(x,0.,1.);}
 // Four volume fetches into the same deck. Do not fetch fine wisps in a
 // shadow already blurred by the angular diameter of the light source.
 const int uTier=0;
 ${cloudFieldGLSL}
 float cloudLight(vec3 radial,float height,float cosine,vec3 sun,float span,int tier){
  if(!cloudEnabled||tier<1||cosine<=0.||uWeather.x<=0.||height>=uDeck.y)return 1.;
  float altitude=max(height,mix(uDeck.x,uDeck.y,.43));
  float r=uRadius+height,b=r*cosine;
  float product=(altitude-height)*(r+uRadius+altitude);
  float distanceToDeck=product/max(.001,b+sqrt(b*b+product));
  vec3 p=r*radial+distanceToDeck*(uBody*sun);
  float field=formation(p,0.,max(span,.0093*distanceToDeck));
  float density=smoothstep(-.046,.176,field-.0185);
  float transmitted=exp(-density*min(4.1,1.52/max(.22,cosine)));
  float below=1.-smoothstep(uDeck.x,uDeck.y,height);
  float shade=.47*below*uWeather.z*smoothstep(0.,.135,cosine);
  return mix(1.,transmitted,shade);
 }
 #endif
`;
export const groundCloudPass=`
 #ifdef PLANET_CLOUDS
  // The gaps between broad banks exceed the local terrain vertex spacing.
  // Interpolate direct sunlight over each tile. Filter the field over an
  // increasing span as the same vertices recede into orbit.
  vec3 radial=normalize(vSurfaceRadial);
  float cloudHeight=(length(vSurfaceRadial)-1.)*uRadius;
  float noon=dot(radial,uBody*surfaceSun);
  vBeam=cloudLight(radial,cloudHeight,noon,surfaceSun,length(position)*.000013,surfaceQuality);
 #endif
`;
