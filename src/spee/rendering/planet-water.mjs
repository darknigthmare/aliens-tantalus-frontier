// Optical surface only. No displacement, changes to dry terrain, hidden ocean
// underneath a height field, nor modifications to the collision samples.
const tau=2*Math.PI;
const swell=[[22,11,14],[-71,-22,64],[118,-208,204],[-681,492,340]];
const waveNumbers=swell.map(v=>Math.hypot(...v)*tau/1024);
const clamp=x=>Math.max(0,Math.min(1,x));

export function createSea(T,body){
 const phase=new T.Vector4(),sky=new T.Vector4();
 const uniforms={seaPhase:{value:phase},seaSky:{value:sky}};
 const rates=waveNumbers.map(k=>Math.sqrt(Math.max(.01,body.gravity||9.80665)*k));
 function update(f){
  // Reduce the time modulo each wave in doubles before handing it to the GPU.
  const t=f.calm?0:Number.isFinite(f.stamp)?f.stamp-5787979200:f.time??0;
  for(let i=0;i<4;i++)phase.setComponent(i,(rates[i]*t)%tau);
  const a=f.air,c=a?.conditions;
  const wind=clamp(.06+(a?.windMps??4)*.058+(c?.storm??0)*.32);
  const [r,g,b]=f.terrainLighting?.hazeColor??[.14,.24,.39];
  const grey=(c?.cover??.36)*.39+(c?.precipitation??0)*.14;
  sky.set(r*(.34+grey),g*(.58+.57*grey),b*(1.09-.38*grey),wind);
 }
 return {uniforms,update};
}

// Integer wave directions mean that shifts of the 1024 m floating origin
// are complete revolutions. Radial projection keeps this valid at the poles.
const mode=i=>'vec3('+swell[i].map(n=>n+'.').join(',')+')';
export const seaFunctions=`
 uniform vec4 seaPhase,seaSky;
 vec4 wave(vec3 n,vec3 p,vec3 up,float phase,float span){
  float k=length(n)*.00613592315;
  float amplitude=1.-smoothstep(.76,2.4,k*span);
  float q=dot(n,p)*.00613592315-phase;
  vec3 direction=normalize(n);
  return vec4(cos(q)*(direction-dot(direction,up)*up),sin(q))*amplitude;
 }
`;

// The nearby mask keeps the exact dry/wet samples including regional height
// overrides. Past the detailed rings fade to the mipmapped global atlas.
export const shoreline=`
 vec3 shoreX=dFdx(vSurfaceDelta),shoreY=dFdy(vSurfaceDelta);
 float beam=max(length(shoreX),length(shoreY));
 float measured=127.5*(vSurfaceChannels.x-.5);
 float nearShore=1.-smoothstep(2200.,10400.,rangeM);
 float seaEdge=withDay?mix(1220.*coastAtlas,measured,nearShore):measured;
 float filterWidth=max(.33,.68*fwidth(seaEdge));
 water=smoothstep(-filterWidth,filterWidth,seaEdge);
 float shore=max(0.,seaEdge);
 float foam=0.;
 float localSea=1.-smoothstep(18000.,88000.,rangeM);
 float breeze=seaSky.w;
 // A coarse daylight raster may still show blue hundreds of metres inland
 // where the actual land mask is dry. Tint only the affected coastal pixels.
 if(withDay&&water<1.&&rangeM<88000.){
  float blue=smoothstep(.002,.047,diffuseColor.b-diffuseColor.r);
  float exposed=(1.-smoothstep(.0,.32,abs(coastAtlas)));
  float band=1.-smoothstep(4.,62.,-seaEdge);
  vec3 bank=mix(vec3(.106,.111,.063),vec3(.317,.248,.142),band);
  float shoreTint=max(.67*band*nearShore,blue*exposed);
  diffuseColor.rgb=mix(diffuseColor.rgb,bank,shoreTint*(1.-water)*localSea);
 }
`;

// The normal slopes, foam fronts and shallow colour use the same local water
// sample. High-frequency bands disappear before they alias against the pixel.
export const swellNormal=`
 if(water>.001){
  float coast=smoothstep(0.,62.,shore);
  float depth=.33+(withDay?coast*14.+shore*.067:shore*.25);
  vec3 transmission=exp(-depth*vec3(.385,.197,.09));
  vec3 shelf=mix(vec3(.006,.057,.118),vec3(.227,.427,.256),transmission);
  float localWater=water*localSea;
  diffuseColor.rgb=mix(diffuseColor.rgb,shelf,localWater*.94);
  if(localWater>.001){
   vec3 grid=vSurfaceDelta+nearOrigin;
   // Refract the crests with longer crossing waves. Integer multiples of
   // the wrapped grid stay continuous when the floating origin changes.
   vec3 under=grid*.0245436926;
   grid+=5.82*sin(under+under.zxy*2.)+1.47*cos(under.yzx*9.-under);
   grid+=1.03*sin(under.xzy*13.+under.zxy*4.);
   vec4 height=wave(${mode(0)},grid,radial,seaPhase.x,beam)*.57+
               wave(${mode(1)},grid,radial,seaPhase.y,beam)*.42;
   if(surfaceQuality>0&&beam<1.6)
    height+=wave(${mode(2)},grid,radial,seaPhase.z,beam)*.31;
   if(surfaceQuality==2&&beam<.5)
    height+=wave(${mode(3)},grid,radial,seaPhase.w,beam)*.22;
   float fine=1.-smoothstep(.4,2.8,beam);
   float lift=.053+.184*breeze;
   vec3 detail=relief-radial*dot(radial,relief);
   relief=mix(relief,height.xyz*lift+detail*(.27+.54*breeze),localWater);
   float roll=sin(shore*.88-seaPhase.y+height.w*3.1+detail.y*4.);
   float swash=(1.-smoothstep(.45,4.+10.*breeze,shore))*smoothstep(-.34,.88,roll+.33*height.w);
   float edge=1.-smoothstep(.12,.95+2.*breeze,shore);
   float breaker=smoothstep(.72,1.2,height.w)*smoothstep(.58,1.,breeze);
   foam=localWater*fine*clamp(.83*swash+.64*edge+.7*breaker,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.86,.92),foam);
  }
 }
`;
export const seaRoughness=`
 roughnessFactor=mix(roughnessFactor,mix(mix(.105,.265,breeze),.72,foam),water);
`;
export const seaReflection=`
 if(water>.001){
  vec3 gaze=normalize(vViewPosition);
  vec3 direction=reflect(-gaze,normal)*mat3(viewMatrix);
  float lift=clamp(dot(direction,surfaceBasis*radial),0.,1.);
  vec3 sky=mix(airTint,seaSky.rgb,smoothstep(.015,.66,lift));
  float fresnel=.02037+.97963*pow(1.-clamp(dot(normal,gaze),0.,1.),5.);
  float daySea=smoothstep(-.14,.1,noon);
  float amount=water*(1.-foam)*daySea;
  float lobe=clamp(dot(direction,surfaceSun),0.,1.);
  float gleam=pow(lobe,mix(1150.,178.,breeze))*(1.-.52*breeze);
  outgoingLight=mix(outgoingLight,sky,fresnel*amount*(.22+.74*localSea));
  outgoingLight+=vec3(1.,.844,.63)*gleam*amount*.65*localSea*clamp(airTint.b*3.,.0,1.);
 }
`;
