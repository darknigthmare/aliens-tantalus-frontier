// Procedural optical depth in a local tangent frame. The camera, clip planes and simulation use metres.
// Intersections and gradients use kilometres internally. All atmosphere and noise terms are generated here.
import {moonGLSL,ringGLSL} from './celestial-shadows.mjs';
export const skyVertex=`
varying vec3 vLook;
varying vec2 vScreen;
void main(){
 vScreen=position.xy;
 vLook=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
 gl_Position=vec4(position.xy,1.,1.);
}`;

export const skyFragment=`
precision highp sampler3D;
varying vec3 vLook;
varying vec2 vScreen;
uniform sampler3D uCells;
uniform mat3 uView,uBody;
uniform vec3 uRay,uSky,uCloudTint,uShift,uDrift,uPath;
uniform vec4 uSun,uBand,uDeck,uWeather,uProfile,uLocal,uMist;
uniform vec2 uSpin;
uniform vec4 uCover[4];
uniform int uCoverCount;
uniform vec4 uShadow,uCaster;
uniform vec3 uTint;
${moonGLSL}
#ifdef PLANET_RINGS
 ${ringGLSL}
#endif
uniform float uExposure,uDiscFlux;
uniform vec2 uClip;
uniform float uRadius,uHeight,uFloor,uHaze,uHeat,uFlux,uClock,uCalm,uPixel;
// uTier is specialised at compile time. The low tier does not execute the 3D fine-noise or shadow branches.

float sat(float v){return clamp(v,0.,1.);}
float peak(float v){return exp(-v*v);}
float largest(vec3 v){return max(v.x,max(v.y,v.z));}
float smallest(vec3 v){return min(v.x,min(v.y,v.z));}
vec2 noise3d(vec3 p){return textureLod(uCells,p,0.).rg;}
vec2 filtered(vec3 p,float footprint){
 return textureLod(uCells,p,max(0.,log2(max(.001,footprint)*48.))).rg;
}

vec3 ray,sun;
float origin,b,stopAt,grazing;
bool terrain;
// The product of the roots avoids subtracting two radii to find an intersection near the eye.
vec2 interval(float h){
 float c=(uHeight-h)*(2.*uRadius+uHeight+h);
 float disc=b*b-c;
 if(disc<=0.)return vec2(-1.);
 float q=-b-(b>0.?sqrt(disc):-sqrt(disc)),r=c/q;
 return vec2(min(q,r),max(q,r));
}
vec2 band(float lo,float hi){
 vec2 a=interval(lo),z=interval(hi);
 float from=max(0.,z.x),to=min(stopAt,z.y);
 if(a.x>from)to=min(to,a.x);
 else if(a.y>from)from=a.y;
 return vec2(from,to);
}
float altitude(float s){
 float delta=uHeight*(uHeight+2.*uRadius)+s*(s+2.*b);
 return delta/(sqrt(max(0.,delta+uRadius*uRadius))+uRadius);
}
vec3 world(float d){return vec3(0.,origin,0.)+ray*d;}
float solarLift(float h){return sqrt(max(0.,h*(2.*uRadius+h)))/(uRadius+max(h,0.));}
float daylight(vec3 n,float h){return smoothstep(-.031,.02,dot(n,sun)+solarLift(h));}

// Integrate the front and back slopes of a tangent chord, with smaller segments near the densest point.
float knot(float t,float closest){
 float side=t<closest?-max(.001,closest):max(.001,1.-closest);
 float x=(t-closest)/side;
 return closest+side*x*(.19+.81*x);
}
vec3 scatter(vec2 path,out vec3 transmit){
 transmit=vec3(1.);
 if(path.y<=path.x)return vec3(0.);
 float mu=dot(ray,sun),l=path.y-path.x,nearest=sat((-b-path.x)/l);
 float phase=.64*(1.+mu*mu);
 float g=.72,forward=.196*(1.-g*g)/pow(max(.004,1.+g*g-2.*g*mu),1.5);
 float hm=uBand.x*mix(.19,.62,uProfile.w);
 vec3 mieTint=mix(vec3(1.),uCloudTint,uProfile.w);
 int steps=uTier==0?3:uTier==1?5:9;
 vec3 light=vec3(0.);
 float start=path.x;
 for(int i=0;i<9;i++){
  if(i>=steps)break;
  float end=path.x+l*knot(float(i+1)/float(steps),nearest);
  float d=mix(start,end,.5),h=max(0.,altitude(d));
  vec3 n=world(d)/(uRadius+h);
  float dr=exp(-h/uBand.x),dm=exp(-h/hm);
  vec3 r=dr*uRay,m=vec3(dm*uHaze);
  float blue=peak((h-.52*uBand.z)/(.145*uBand.z));
  vec3 ozone=vec3(.00043,.00104,.000055)*blue*uProfile.x;
  vec3 optical=max(vec3(.0000001),r+1.07*m+ozone);
  float cosSun=dot(n,sun),lift=solarLift(h);
  float day=smoothstep(-.036,.025,cosSun+lift);
  float slope=max(0.,cosSun+.42*lift);
  vec3 toSun=(r*uBand.x+m*hm+ozone*min(8.,uBand.x))/sqrt(slope*slope+1.37*uBand.x/uRadius);
  vec3 incident=day*exp(-toSun);
  vec3 loss=exp(-optical*(end-start));
  vec3 energy=(r*phase+m*forward*mieTint)/optical;
  vec3 bounce=(.046+.044*max(cosSun,0.))*uSky*smoothstep(-.21,.06,cosSun+lift*.61);
  light+=transmit*(1.-loss)*(energy*incident+bounce+.00054*uSky);
  transmit*=loss;
  start=end;
 }
 return light*uFlux;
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
float columnCloud(float s,float detail){
 float h=(altitude(s)-uDeck.x)/(uDeck.y-uDeck.x);
 float profile=smoothstep(0.,.16,h)*(1.-smoothstep(.48,1.,h));
 float present=formation(uBody*world(s),detail,s*uPixel);
 return profile*smoothstep(-.046,.176,present-.043*h);
}
vec4 clouds(vec2 path,out float front){
 front=1.e16;
 if(path.y<=path.x||uWeather.x<=0.)return vec4(0.);
 float size=uDeck.y-uDeck.x;
 float span=path.y-path.x;
 // Inside the deck a ray tangent to its base can suddenly extend dozens of
 // kilometres. Integrate the nearby bank first at every quality level.
 float within=1.-smoothstep(.0,4.*size,uHeight-uDeck.y);
 span=mix(span,min(span,7.8*size),within);
 float detail=1.-smoothstep(.19,1.9,path.x*uPixel*8.4/uBand.x);
 // A narrow deck viewed from orbit has no resolvable fine cells. Keep full sampling near the tangent.
 bool thinDeck=path.x*uPixel>size*1.6&&span<9.*size;
 int steps=uTier==0?1:uTier==1?4:thinDeck?4:9;
 float stepSize=span/float(steps);
 float density=0.,shadow=0.;
 vec3 colour=vec3(0.);
 for(int i=0;i<9;i++){
  if(i>=steps||density>.993)break;
  float d=path.x+(float(i)+.5)*stepSize;
  float weight=columnCloud(d,detail);
  if(weight<.003)continue;
  if(front>1.e15)front=d;
  float hit=1.-exp(-weight*min(2.78,stepSize/size*(uTier==0?2.34:3.17)));
  float h=altitude(d);
  vec3 p=world(d),n=normalize(p);
  float day=daylight(n,h),elevation=dot(n,sun),face=sat(dot(ray,sun));
  float level=sat((h-uDeck.x)/size);
  shadow=(1.-level)*weight;
  if(uTier==2&&detail>.01&&level<.96){
   float above=formation(uBody*(p+sun*(size*.245)),detail*.84,d*uPixel);
   float dark=smoothstep(-.04,.088,above-.048)*(1.-smoothstep(.58,.93,level));
   shadow=mix(shadow,dark,smoothstep(.01,.74,detail)*(1.-smoothstep(.88,.96,level)));
  }
  float lit=(.128+.63*smoothstep(-.08,.71,elevation))*(.22+.78*level);
  float slice=(1.-density)*hit;
  vec3 tint=mix(vec3(1.,.34,.09),uCloudTint,smoothstep(-.055,.23,elevation));
  vec3 beam=tint*(lit*(1.-.58*shadow)+.25*pow(face,24.)*(1.-weight*.77));
  vec3 fill=(.045+.104*level)*uSky*smoothstep(-.11,.22,elevation+solarLift(h));
  vec3 albedo=beam*day+fill+.0037*uSky;
  colour+=slice*albedo*uFlux;
  density+=slice;
 }
 colour*=1.-uLocal.z*(.33*uLocal.y+.21*uLocal.w)*(1.-smoothstep(12.,97.,path.x));
 return vec4(colour,density)*uWeather.z;
}

vec4 cirrus(vec2 path){
 if(path.y<=path.x||uWeather.x<=0.)return vec4(0.);
 float d=.5*(path.x+path.y),h=altitude(d);
 vec3 m=world(d),n=normalize(m),p=uBody*m;
 vec3 q=p*(.0075/uBand.x)+uShift;
 float footprint=d*uPixel*.0075/uBand.x;
 vec2 gust=filtered(q,footprint);
 vec2 curls=filtered(q*vec3(3.,16.,7.)+vec3(gust.x*.64,gust.y*.19,0.),footprint*8.);
 float t=smoothstep(.57,.84,.59*gust.r+.28*curls.r+.13*curls.g)*.43;
 t*=smoothstep(.2,.8,climate(normalize(p)));
 float sunHeight=dot(n,sun);
 vec3 colour=mix(vec3(1.,.51,.19),uCloudTint,smoothstep(-.09,.24,sunHeight));
 return vec4(colour*(.41+.38*sat(sunHeight))*daylight(n,h)*uFlux*t,t)*sqrt(uWeather.z);
}
vec3 highCloud(vec2 path){
 if(path.y<=path.x||uProfile.x<=0.)return vec3(0.);
 float s=mix(path.x,path.y,.5),h=altitude(s);
 vec3 m=world(s),n=normalize(m);
 float slant=dot(n,sun);
 float twilight=(1.-smoothstep(-.09,-.014,slant))*daylight(n,h);
 if(twilight<=0.)return vec3(0.);
 vec3 p=uBody*m*.00064+uShift;
 vec2 ripple=noise3d(p*vec3(1.,7.,3.)+noise3d(p).y*.55);
 float veil=smoothstep(.51,.89,ripple.x*.59+ripple.y*.41);
 return vec3(.12,.28,.52)*twilight*veil*uProfile.x*uWeather.z*.58;
}
// Airglow peaks in two thin shells. Broadening near a tangent follows the distance through each sheet.
vec3 airglow(float z,float width,vec3 colour){
 vec2 path=band(z-width,z+width);
 if(path.y<=path.x)return vec3(0.);
 vec3 n=normalize(world((path.x+path.y)*.5));
 float night=1.-smoothstep(-.32,.08,dot(n,sun));
 return colour*uProfile.x*sat((path.y-path.x)/(width*68.))*(night+.033);
}
vec3 curtains(vec2 path){
 if(path.y<=path.x||uProfile.y<=0.)return vec3(0.);
 vec3 light=vec3(0.);
 int steps=uTier==0?2:uTier==1?4:8;
 // Test the whole chord before sampling it. A linear projection attains its extrema at the ends.
 vec2 sunlight=origin*sun.y+path*dot(ray,sun);
 if(min(sunlight.x,sunlight.y)>.012*(uRadius+3.12*uBand.w))return vec3(0.);
 vec3 pole=normalize(vec3(-.14,.988,.046));
 vec3 axis=pole*uBody;
 vec2 possible=abs(origin*axis.y+path*dot(ray,axis));
 if(max(possible.x,possible.y)<.78*uRadius)return vec3(0.);
 float dz=(path.y-path.x)/float(steps);
 for(int i=0;i<8;i++){
  if(i>=steps)break;
  float d=path.x+(float(i)+.5)*dz;
  vec3 n=normalize(world(d)),p=uBody*n;
  float night=1.-smoothstep(-.33,.012,dot(n,sun));
  float polar=abs(dot(p,pole));
  if(night<.002||polar<.78)continue;
  vec2 ribbon=noise3d(p*1.78+uShift*.16+vec3(0.,0.,uClock*.00042));
  float zone=polar-.926+(ribbon.x-.5)*.11+.009*sin(73.*p.z+uClock*.074);
  float raylets=.35+.65*noise3d(p*vec3(31.,3.,41.)+uShift*.15).g;
  float fold=peak(zone*142.)+.41*peak((zone-.018)*94.)+.1*peak(zone*42.);
  float k=sat((altitude(d)/uBand.w-100./85.)/(165./85.));
  vec3 tint=mix(vec3(.055,.91,.39),vec3(.39,.047,.179),smoothstep(.16,.71,k));
  float energy=night*fold*raylets*min(1.6,dz/(uBand.w*.67))*smoothstep(.0,.08,k)*(1.-smoothstep(.28,1.,k));
  light+=tint*energy;
 }
 return light*uProfile.y*.66;
}
// The visible shock layer is tied to velocity direction. A still frame never adds a time-based kick.
vec4 arc(){
 if(uHeat<=.0001)return vec4(0.);
 vec2 uv=vScreen;
 vec3 v=uPath*uView;
 uv-=v.xy*.24;
 float edge=pow(abs(uv.x),2.6)+pow(abs(uv.y),3.7);
 float glow=smoothstep(.3,1.5,edge);
 float face=smoothstep(-.73,.24,dot(ray,uPath));
 float r=length(uv),t=uClock*mix(1.,.28,uCalm);
 vec2 axis=uv/max(.01,r);
 vec2 sheet=noise3d(vec3(axis*1.26,r*.7-t*.27));
 vec2 streak=noise3d(vec3(axis*5.2+sheet.r*.28,r*.68-t*.41));
 float strength=glow*uHeat*(.38+.62*face)*mix(1.,.26,uCalm);
 float wave=.18+1.14*smoothstep(.24,.87,sheet.r*.45+streak.r*.55);
 vec3 ink=mix(vec3(.86,.053,.008),vec3(1.,.32,.045),sat(wave*wave-.12));
 ink+=vec3(.62,.75,1.)*pow(sat(streak.g+.08),7.)*wave;
 return vec4(ink*strength*wave*.84,strength*.48);
}

void main(){
 vec3 look=normalize(vLook);
 ray=normalize(uView*look);sun=uSun.xyz;
 origin=uRadius+uHeight;
 b=origin*ray.y;
 vec2 hit=interval(uFloor);
 terrain=ray.y<0.&&hit.x>=0.;
 stopAt=terrain?hit.x:1.e16;
 grazing=terrain?sat((hit.y-hit.x)*.5/(uRadius+uFloor)):0.;
 // Near the ground the terrain already applies the entire surface haze term.
 if(terrain&&uHeight<min(uDeck.x,.09*uBand.x)&&grazing>.096&&uHeat<=.0001)discard;
 float bound=3.12*uBand.w;
 vec2 limit=interval(bound);
 if((limit.y<=0.||stopAt<limit.x)&&uHeat<=.0001)discard;
 vec2 lower=band(uFloor,uBand.w);
 vec3 through;
 vec3 light=scatter(lower,through);
 float alpha=0.;
 // Mountains can project above the nominal horizon. From orbit the gas in front still contributes.
 float nearAt=uHeight>uBand.w&&lower.y>lower.x?max(.04,lower.x):1.e16;
 float thin=smallest(through);
 float local=smoothstep(.09*uBand.x,2.4*uBand.x,max(0.,uHeight));
 float blendGround=terrain?local*(.21+.79*(1.-smoothstep(.01,.44,grazing))):1.;
 float solarDisc=0.;
 if(terrain){
  alpha=(1.-through.g)*blendGround;
  light*=blendGround;
  nearAt=stopAt*.86;
 }else{
  // Preserve the stellar disc at its supplied angular diameter as the rest of the sky obscures the stars.
  float limb=smoothstep(-.24,.014,dot(sun,normalize(world(max(0.,lower.x))))+solarLift(max(0.,uHeight)));
  float dust=uProfile.w*exp(-max(0.,uHeight)/uBand.x)*smoothstep(-.14,.18,sun.y);
  float veil=(.102+.179*(1.-smoothstep(-.04,.74,ray.y)))*(1.-.56*pow(sat(dot(ray,sun)),10.));
  light+=uSky*veil*dust*uFlux;
  alpha=max(dust,max(1.-through.g,sat((1.-thin)*6.7*limb)));
  float sunD=length(ray-sun),w=max(.00001,fwidth(sunD));
  float aperture=1.;
  // Sky opacity replaces the background disc. Retain the same holes during an eclipse.
  for(int i=0;i<4;i++){
   if(i>=uCoverCount)break;
   vec4 other=uCover[i];
   aperture*=smoothstep(other.w-w,other.w+w,length(ray-other.xyz));
  }
  solarDisc=(1.-smoothstep(uSun.w-w,uSun.w+w,sunD))*alpha*aperture;
  light+=through*(solarDisc*3.4*uDiscFlux+exp(-sunD*19.)*alpha*.18*uFlux);
  if(uCoverCount>0&&uExposure<.35){
   float total=1.-smoothstep(0.,.35,uExposure);
   float radii=sunD/max(.000001,uSun.w);
   float fringe=exp(-max(0.,radii-1.)*4.8)*aperture*smoothstep(.35,2.,uSun.w/w);
   light+=total*alpha*limb*(uSky*.013+through*vec3(.21,.22,.24)*fringe*uDiscFlux);
  }
 }
 float front;
 vec2 cloudPath=band(uDeck.x,uDeck.y);
 vec4 deck=clouds(cloudPath,front);
 vec2 icePath=band(uDeck.z,uDeck.w);
 vec4 wisps=uTier>0?cirrus(icePath):vec4(0.);
 if(wisps.a>.001){
  if(icePath.x<front){deck=wisps+(1.-wisps.a)*deck;front=icePath.x;}
  else deck+=(1.-deck.a)*wisps;
 }
 if(deck.a>.0001){
  float airAhead=sat((front-max(0.,lower.x))/max(.05,lower.y-lower.x));
  if(uHeight<uDeck.x)airAhead=sat(front/(front+11.6*uBand.x));
  else if(uHeight>uDeck.y)airAhead*=.44;
  vec3 shade=mix(vec3(1.),through,airAhead*.76);
  light=deck.rgb*shade+light*(1.-deck.a*(1.-airAhead));
  alpha=deck.a+alpha*(1.-deck.a);
  nearAt=min(nearAt,max(.04,front));
 }
 light*=uTint;
 // From orbit the cloud deck and diffuse air follow the same projected
 // eclipse as the surface. Airglow, aurora and re-entry heat remain emissive.
 if(terrain&&uShadow.x>0.){
  vec3 radial=normalize(world(stopAt));
  float shade=moonShade(radial,sun,uCaster,uShadow.y);
  #ifdef PLANET_RINGS
   vec3 pole=vec3(0.,1.,0.)*uBody;
   shade*=ringShadow(radial,pole,sun,uShadow.y,uRadius,uShadow.z);
  #endif
  light*=mix(1.,.026+.974*shade,uShadow.x);
 }
 if(uProfile.x>.001||uProfile.y>.001){
  float z=uBand.w/85.;
  if(!terrain&&b<0.){
   float tangent=origin*length(ray.xz)-uRadius;
   vec3 tangentNormal=normalize(world(-b));
   float blue=peak((tangent-.52*uBand.z)/(.22*uBand.z));
   light+=vec3(.0009,.025,.165)*blue*daylight(tangentNormal,tangent)*local*uProfile.x*uExposure;
  }
  vec3 glow=airglow(z*96.,z*3.,vec3(.026,.092,.032))+
            airglow(z*250.,z*11.,vec3(.052,.006,.003));
  if(uTier>0)glow+=highCloud(band(z*81.4,z*84.6));
  glow+=curtains(band(z*100.,z*265.));
  float before=smoothstep(uDeck.y,uBand.w,uHeight);
  light+=glow*mix(through*(1.-deck.a),vec3(1.),before);
 }
 vec4 heat=arc();
 if(heat.a>.001){light+=heat.rgb;alpha=max(alpha,heat.a);nearAt=min(.04,nearAt);}
 // The final terrain samples and the first sky samples share one asymptotic
 // colour. Composite the whole column, avoiding a second additive haze layer.
 float veil=0.;
 if(uHeight<1.6*uBand.x){
  float range=terrain?grazing:max(0.,ray.y+solarLift(max(0.,uHeight-uFloor)));
  float localAir=1.-smoothstep(.31,1.6,uHeight/uBand.x);
  veil=1.-smoothstep(.014,terrain?.096:.168,range);
  if(!terrain)veil=max(veil,.79*(1.-exp(-uMist.w*.67/max(.23,ray.y))));
  veil*=localAir*smoothstep(.0001,.004,uMist.w);
  if(terrain)veil*=smoothstep(.15,1.88,stopAt*uMist.w);
  if(veil>.001)nearAt=min(nearAt,max(1.04,.87/max(.001,uMist.w)));
 }
 if(largest(light)<.000003&&alpha<.0004&&veil<.0001)discard;
 float zView=min(uClip.y,max(uClip.x,nearAt*1000.*-look.z));
 #ifdef USE_LOGDEPTHBUF
  gl_FragDepth=log2(1.+zView)/log2(1.+uClip.y);
 #else
  gl_FragDepth=(1.-uClip.x/zView)/(1.-uClip.x/uClip.y);
 #endif
 // Emission is already integrated over each volume. Keep its RGB premultiplied through the transparent pass.
 // Unpremultiply before display conversion. A small additive budget preserves the nocturnal emissions.
 float restore=terrain?max(.006,max(alpha,sat(largest(light)*1.08))):1.;
 #ifdef TONE_MAPPING
  // Direct-to-canvas rendering blends in display space. Keep the low-energy
  // air integrated during the transfer function, especially over dark seas.
  if(terrain)restore=mix(restore,1.,smoothstep(.45,2.,uHeight/uBand.x));
 #endif
 gl_FragColor=vec4(max(vec3(0.),light/restore),sat(alpha));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb*=restore;
 // Evaluate the terminal colour through the same transfer function as the
 // terrain. Tone mapping a partly transparent RGB would brighten the seam.
 if(veil>.0001){
  vec3 horizon=uMist.rgb;
  #ifdef TONE_MAPPING
   horizon=toneMapping(horizon);
  #endif
  gl_FragColor=mix(gl_FragColor,linearToOutputTexel(vec4(horizon,1.)),veil);
 }
}`;
