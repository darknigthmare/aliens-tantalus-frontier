import {mapTexture,mapTextureNight,mapTextureLand} from '../game/planet-maps.mjs';
import {createPlanetPages,mipBytes} from './planet-pages.mjs';
import {pageGLSL,pageNormal} from './planet-pages-glsl.mjs';
import {terrainProfile} from '../game/planet-terrain.mjs';
import {cutoutGLSL,cutoutTest,cutoutUniforms,uploadCuts} from './planet-cutouts.mjs';
import {RING_PROFILES} from '../game/planet-rings.mjs';
import {ringGLSL,moonGLSL} from './celestial-shadows.mjs';
import {vehicleProjection,vehicleLightPass} from './planet-illumination.mjs';
import {groundCloudGLSL,groundCloudPass} from './cloud-domain.mjs';
import {createSea,seaFunctions,shoreline,swellNormal,seaRoughness,seaReflection} from './planet-water.mjs';

function raster(T,source,format,space){
 if(!source)return null;
 const {data,width,height}=source;
 const texture=new T.DataTexture(data,width,height,format);
 texture.wrapS=T.RepeatWrapping;texture.magFilter=T.LinearFilter;
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;
 if(space)texture.colorSpace=space;
 texture.needsUpdate=true;
 return texture;
}
// Seamless periodic height field. RG encodes its derivatives, B the strata,
// A the finer albedo variation. One mipmapped texture serves all bodies.
function surfaceNoise(T){
 const size=128,rgb=new Uint8Array(size*size*4),height=new Float32Array(size*size);
 let state=41789;
 for(let f=4;f<=size;f*=2){
  const values=new Float32Array(f*f);
  for(let i=0;i<values.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;values[i]=state/4294967296-.5;}
  const noise=(x,y)=>values[(x&(f-1))+f*(y&(f-1))],smooth=t=>t*t*(3-2*t);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const x=i*f/size,y=j*f/size,u=x|0,v=y|0,a=smooth(x-u),b=smooth(y-v);
   const h=(noise(u,v)*(1-a)+noise(u+1,v)*a)*(1-b)+(noise(u,v+1)*(1-a)+noise(u+1,v+1)*a)*b;
   height[j*size+i]+=h*.61/Math.sqrt(f/4);
   if(f===size)rgb[(j*size+i)*4+3]=Math.round(255*(h+.5));
  }
 }
 const h=(x,y)=>height[(x&(size-1))+size*(y&(size-1))],pack=x=>Math.round(Math.max(0,Math.min(255,255*(x+.5))));
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=(j*size+i)*4;
  rgb[k]=pack((h(i+1,j)-h(i-1,j))*2.8);
  rgb[k+1]=pack((h(i,j+1)-h(i,j-1))*2.8);
  rgb[k+2]=pack(h(i,j));
 }
 const tex=raster(T,{data:rgb,width:size,height:size},T.RGBAFormat);
 tex.wrapT=T.RepeatWrapping;
 return tex;
}
const varying=`
 varying vec3 vSurfaceRadial;
 varying vec3 vSurfaceDelta;
 varying vec2 vSurfaceChannels;
 #ifdef PLANET_CLOUDS
  varying float vBeam;
 #endif
`;
const declarations=`
 ${cutoutGLSL}
 ${pageGLSL}
 #ifdef PLANET_MOTORS
  ${vehicleProjection}
 #endif
 uniform vec4 surfaceCaster,solarOccultation;
 ${moonGLSL}
 #ifdef PLANET_RINGS
  ${ringGLSL}
 #endif
 uniform sampler2D planetDay,planetNight,planetLand,planetGrain;
 uniform vec3 nearOrigin,farOrigin,surfaceSun,airTint;
 uniform vec2 deposits;
 uniform mat3 surfaceBasis;
 uniform float airDensity;
 uniform bool withDay,withNight,isStar,isGas,isJupiter,isIce,hasImpact;
 uniform int planetSeed,surfaceQuality;
 uniform float inverseRadius;
 #ifdef PLANET_SEAS
  ${seaFunctions}
 #endif
 // RGB slopes in the same Earth-fixed frame as the mesh. Triplanar
 // coordinates preserve a continuous pattern on every face and at the poles.
 vec4 terrainLayer(vec3 q,vec3 w){
   vec4 a=texture2D(planetGrain,q.yz),b=texture2D(planetGrain,q.xz),c=texture2D(planetGrain,q.xy);
   vec3 slope=vec3(0.,a.rg-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.rg-.5,0.)*w.z;
   vec2 albedo=a.ba*w.x+b.ba*w.y+c.ba*w.z;
   return vec4(slope,albedo.x*.86+albedo.y*.14-.5);
 }
 // Same cell and seed as the physical crater bowl. Lighting accents
 // fade before the actual geometric slopes become resolvable.
 float grainHash(uint h){
  h=(h^(h>>16u))*0x7feb352du;h=(h^(h>>15u))*0x846ca68bu;
  return float(h^(h>>16u))/2147483648.-1.;
 }
 vec4 basinShade(vec3 p,int salt){
  ivec3 cell=ivec3(floor(p));
  uint i=uint(planetSeed)+uint(salt)+uint(cell.x)*73856093u+uint(cell.y)*19349663u+uint(cell.z)*83492791u;
  vec3 d=fract(p)-.5-.12*vec3(grainHash(i+1u),grainHash(i+2u),grainHash(i+3u));
  float r=.216+.070*grainHash(i+4u),t=length(d)/r;
  float uplift=smoothstep(.72,1.02,t)*(1.-smoothstep(1.02,1.28,t));
  float bowl=smoothstep(.37,.84,t)*(1.-smoothstep(.84,1.,t));
  return vec4(d/max(.03,length(d))*(bowl*.7-uplift*.58),.5*uplift-.29*(1.-smoothstep(.67,.96,t)));
 }
`;
const surface=`
 vec3 radial=normalize(vSurfaceRadial);
 vec3 weights=radial*radial;weights*=weights;weights/=dot(weights,vec3(1.));
 float rangeM=length(vViewPosition);
 float water=0.;
 #ifdef PLANET_SEAS
  float coastAtlas=vSurfaceChannels.x-.5;
 #endif
 float lamp=vSurfaceChannels.y;
 float film=0.;
 float noon=dot(surfaceBasis*radial,surfaceSun);
 float footprint=length(fwidth(radial));
 #ifdef PLANET_PAGES
  vec3 surveyGrad=vec3(0.);
  #ifdef PLANET_PATCH
   float surveySpan=length(fwidth(vSurfaceDelta));
  #endif
 #endif
 if(withDay){
   vec2 geo=vec2(atan(radial.x,radial.z)*.15915494309+.5,.5-asin(clamp(radial.y,-1.,1.))*.31830988618);
   vec2 gx=dFdx(geo),gy=dFdy(geo);
   gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
   diffuseColor.rgb=textureGrad(planetDay,geo,gx,gy).rgb;
   #ifdef PLANET_PAGES
    surveyDetail(diffuseColor.rgb,surveyGrad,geo,gx,gy);
   #endif
   #ifdef PLANET_SEAS
    coastAtlas=128./255.-textureGrad(planetLand,geo,gx,gy).r;
   #endif
   if(withNight)lamp=textureGrad(planetNight,geo,gx,gy).r;
 }
 #ifdef PLANET_SEAS
  ${shoreline}
 #endif
 vec3 relief=vec3(0.);
 if(!withDay){
  // Break up the sparse vertex tints between distant LOD rings with
  // planet-fixed colour and roughness down to kilometre scales.
  vec4 broad=terrainLayer(radial*1.7,weights);
  vec4 drift=surfaceQuality>0?terrainLayer(radial*6.8+vec3(broad.w*.23),weights):broad*.45;
  vec4 grain=surfaceQuality>0?terrainLayer(radial*24.+vec3(drift.w*.31),weights):vec4(0.);
  vec3 patina=vec3(broad.w,drift.w,grain.w);
  float exposed=1.-water;
  if(isGas){
   float belt=sin(radial.y*101.+broad.w*4.+drift.w*.79);
   float thread=sin(radial.y*471.+broad.w*11.+drift.w*3.1+grain.w);
   float polar=1.-smoothstep(.82,.99,abs(radial.y));
   diffuseColor.rgb*=max(.34,1.+polar*(.20*belt+.075*thread+drift.w*.38)+grain.w*.22);
   if(isJupiter&&radial.z>0.){
    vec2 gap=(radial.xy-vec2(.07,-.37))*vec2(4.5,10.);
    float vortex=length(gap)+drift.w*.17;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.13,.07)*(.91+.25*sin(20.*vortex)),1.-smoothstep(.78,1.02,vortex));
   }
  }else if(!isStar){
   diffuseColor.rgb*=max(.25,1.+dot(patina,vec3(.62,.67,.67))*mix(.26,1.,exposed));
   relief+=(broad.xyz*.14+drift.xyz*.28+grain.xyz*.41)*exposed;
   if(isIce){
    float scar=1.-smoothstep(.006,.026,abs(broad.w+.19*drift.w));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.12,.08),scar*.49);
   }
   if(hasImpact&&rangeM*inverseRadius>.0002){
    vec4 basins=basinShade(radial*22.,54)*(1.-smoothstep(.085,.35,footprint*22.));
    if(surfaceQuality>0&&footprint<.0033)basins+=basinShade(radial*108.,41)*(1.-smoothstep(.065,.32,footprint*108.));
    if(surfaceQuality==2&&footprint<.0005)basins+=basinShade(radial*667.,39)*(1.-smoothstep(.045,.31,footprint*667.));
    float strength=smoothstep(.0002,.006,rangeM*inverseRadius);
    relief+=basins.xyz*strength*.62;diffuseColor.rgb*=1.+strength*basins.w;
   }
  }
 }
 if(!isGas&&!isStar&&rangeM<180000.){
   vec3 local=vSurfaceDelta+nearOrigin;
   vec3 phase=vec3(0.);
   #ifdef PLANET_SEAS
    phase=vec3(.34,-.16,.22)*sin(seaPhase.xyz)*water;
   #endif
   // Domain bends have periods dividing the floating-origin wraps (262144
   // and 1024 m). They stay attached during flight, across tiles and wraps.
   // Fade a layer before the projected grain collapses to a screen grid.
   vec3 worldOrigin=vSurfaceDelta+farOrigin;
   vec3 broadBand=worldOrigin*(6.28318530718/8192.);
   vec3 curve=.093*sin(broadBand.yzx+broadBand.zxy)+.052*cos(broadBand-broadBand.yzx*2.);
   vec3 strata=mix(weights,vec3(1./3.),.4);
   vec4 coarse=terrainLayer(worldOrigin/2048.+curve,strata);
   float span=length(fwidth(vSurfaceDelta));
   float mediumWeight=1.-smoothstep(2.4,8.,span);
   float fineWeight=1.-smoothstep(.15,.55,span);
   vec3 grainBand=local*(6.28318530718/256.);
   vec3 bend=.116*sin(grainBand.yzx+grainBand.zxy)+.044*cos(grainBand-grainBand.yzx*2.);
   vec4 medium=terrainLayer((local+phase)/64.+bend,strata)*mediumWeight;
   vec4 fine=surfaceQuality>0?terrainLayer((local-phase*.45)/4.+bend*5.,weights)*fineWeight:medium*.43;
   float detail=(coarse.w*.67+medium.w*.66+fine.w*.58)*(1.-smoothstep(60000.,180000.,rangeM));
   diffuseColor.rgb*=max(.25,1.+detail*mix(1.,.32,water));
   relief+=coarse.xyz*.08+medium.xyz*mix(.24,.51,water)+fine.xyz*mix(.48,.16,water);
   // Surface moisture is local to the sampled weather cell. The same
   // filtered grain keeps hollows wet longer without moving the coastline.
   if(rangeM<12400.&&deposits.x+deposits.y>.001){
    float retained=(1.-water)*(1.-smoothstep(1800.,12400.,rangeM))*
     (1.-.67*smoothstep(-.24,.32,detail));
    film=deposits.x*retained;
    float frost=deposits.y*retained;
    diffuseColor.rgb*=1.-.34*film;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.78,.85)*(.9+.28*detail),frost*.84);
    relief*=1.-.32*film-.19*frost;
   }
 }
 #ifdef PLANET_SEAS
  ${swellNormal}
 #endif
`;
const lighting=`
 ${cutoutTest}
 if(isStar)outgoingLight=diffuseColor.rgb*2.7;
 else{
  // Water reflects a grazing layer of the local atmosphere. Urban light
  // uses the night raster and the actual solar terminator for this pixel.
  #ifdef PLANET_SEAS
   ${seaReflection}
  #endif
  // The terminator darkens the sky contribution. Local lamps and the torch
  // must retain their measured falloff after sunset.
  float ambientScale=mix(.27,1.,smoothstep(-.17,.09,noon));
  outgoingLight*=ambientScale;
  #ifdef PLANET_MOTORS
   if(noon<.09&&rangeM<390.)outgoingLight+=(1.-ambientScale)*(reflectedLight.directDiffuse+reflectedLight.directSpecular);
  #endif
  #ifdef PLANET_CLOUDS
   outgoingLight*=vBeam;
  #endif
  if(solarOccultation.x>0.){
   vec3 localNormal=surfaceBasis*radial;
   float transmission=moonShade(localNormal,surfaceSun,surfaceCaster,solarOccultation.y);
   #ifdef PLANET_RINGS
    transmission*=ringShadow(localNormal,surfaceBasis[1],surfaceSun,solarOccultation.y,solarOccultation.z,solarOccultation.w);
   #endif
   outgoingLight*=mix(1.,.026+.974*transmission,solarOccultation.x);
  }
  #ifdef PLANET_MOTORS
   ${vehicleLightPass}
  #endif
  outgoingLight+=vec3(1.,.55,.18)*lamp*lamp*1.18*(1.-smoothstep(-.18,.09,noon));
  outgoingLight=mix(outgoingLight,airTint,1.-exp(-rangeM*airDensity));
 }
`;

export function createSurfaceMaterial(T,body,cloudDomain,motors,options){
 const profile=terrainProfile(body),grain=surfaceNoise(T);
 const image=mapTexture(body),pages=createPlanetPages(T,body,image,options);
 const day=raster(T,pages.fallback??image,T.RGBAFormat,T.SRGBColorSpace),night=raster(T,mapTextureNight(body),T.RedFormat);
 const land=raster(T,mapTextureLand(body),T.RedFormat);
 const material=new T.MeshStandardMaterial({roughness:.85,vertexColors:true,metalness:0,fog:false});
 material.name='SPEE · relief';
 if(pages.active)material.defines.PLANET_PAGES=1;
 if(pages.patch)material.defines.PLANET_PATCH=1;
 const ring=RING_PROFILES[body.id];
 if(ring)material.defines.PLANET_RINGS=1;
 const sea=profile.water&&!profile.gas&&!profile.star?createSea(T,body):null;
 if(sea)material.defines.PLANET_SEAS=1;
 const clouds=cloudDomain&&profile.air&&!profile.gas&&!profile.star?cloudDomain:null;
 if(clouds)material.defines.PLANET_CLOUDS=1;
 const local=motors&&!profile.gas&&!profile.star?motors:null;
 if(local)material.defines.PLANET_MOTORS=1;
 const uniforms={
  ...cutoutUniforms(T),...pages.uniforms,
  ...local,...clouds,...sea?.uniforms,
  deposits:{value:new T.Vector2()},surfaceEye:{value:new T.Vector3()},inverseRadius:{value:1/body.radiusM},
  surfaceCaster:{value:new T.Vector4()},solarOccultation:{value:new T.Vector4()},
  nearOrigin:{value:new T.Vector3()},farOrigin:{value:new T.Vector3()},surfaceBasis:{value:new T.Matrix3()},
  surfaceSun:{value:new T.Vector3()},airTint:{value:new T.Vector3()},airDensity:{value:0},
  planetDay:{value:day},planetNight:{value:night},planetLand:{value:land},planetGrain:{value:grain},
  surfaceQuality:{value:1},planetSeed:{value:profile.hash},hasImpact:{value:profile.impact},isIce:{value:profile.ice},isJupiter:{value:body.id==='jupiter'},
  withDay:{value:!!day},withNight:{value:!!night},isGas:{value:profile.gas},isStar:{value:profile.star}
 };
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=varying+groundCloudGLSL+'uniform vec3 surfaceEye; uniform float inverseRadius; attribute vec2 surfaceChannels;\n'+shader.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    vSurfaceDelta=position;
    vSurfaceRadial=surfaceEye+position*inverseRadius;
    vSurfaceChannels=surfaceChannels;
    ${groundCloudPass}`);
  shader.fragmentShader=varying+declarations+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(mix(roughnessFactor,.29,film),.21,water);\n#ifdef PLANET_SEAS\n'+seaRoughness+'\n#endif')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+pageNormal+'\n normal=normalize(normal-mat3(viewMatrix)*surfaceBasis*relief*mix(.18,1.,smoothstep(-.08,.22,noon)));')
   .replace('#include <opaque_fragment>',lighting+'\n#include <opaque_fragment>');
 };
 function update(f,eye,basis,packets){
  pages.update?.(f,eye,packets);
  uploadCuts(uniforms,f);
  const u=uniforms,air=f.terrainLighting;
  sea?.update(f);
  const c=f.atmosphere===false||f.weather?.enabled===false?null:f.air?.conditions;
  const frost=c?.frost??0;
  u.deposits.value.set(Math.max(0,(c?.wetness??0)-frost),frost);
  u.surfaceEye.value.fromArray(eye).multiplyScalar(1/body.radiusM);
  u.surfaceBasis.value.set(...basis.west,...basis.up,...basis.north);
  u.nearOrigin.value.set(eye[0]%1024,eye[1]%1024,eye[2]%1024);
  u.farOrigin.value.set(eye[0]%262144,eye[1]%262144,eye[2]%262144);
  const shadow=f.surfaceShadow,caster=shadow?.caster;
  u.solarOccultation.value.set(shadow?.weight??0,shadow?.sourceSize??0,body.radiusM*.001,ring?.index??0);
  if(caster)u.surfaceCaster.value.set(caster.x,caster.y,caster.z,caster.w);
  else u.surfaceCaster.value.set(0,0,0,0);
  u.surfaceSun.value.copy(shadow?.light??f.sun??{x:0,y:1,z:0}).normalize();
  u.surfaceQuality.value=f.quality??1;
  u.airDensity.value=air?.density||0;u.airTint.value.fromArray(air?.hazeColor??[.13,.21,.33]);
 }
 function dispose(){pages.dispose();material.dispose();grain.dispose();day?.dispose();night?.dispose();land?.dispose();}
 const textureBytes=[day,night,land,grain].reduce((sum,t)=>sum+(t?.image.data?.byteLength||0),0);
 const textureGpuBytes=[day,night,land,grain].reduce((sum,t)=>sum+mipBytes(t),pages.bytes??0);
 return {material,update,dispose,textureBytes:textureBytes+(pages.bytes??0),textureGpuBytes,pages:pages.stats};
}
