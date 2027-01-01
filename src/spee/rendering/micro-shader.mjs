// Three r180 lighting chunks. A material may already provide an authored map, a
// camouflage layer, surface wetness or plate wear. Compose after the previous
// callback and keep its albedo, all supplied samplers and its program key.
const VARY='varying vec3 vSPEEPoint,vSPEEAxis;';
const POSITION=`
 // Measure rest-space coordinates in metres, including nonuniform instancing.
 // In contrast to world projection the knit stays with the skinned sleeve.
 mat3 speeBasis=mat3(modelMatrix);
 #ifdef USE_INSTANCING
  speeBasis=speeBasis*mat3(instanceMatrix);
 #endif
 vSPEEPoint=position*vec3(length(speeBasis[0]),length(speeBasis[1]),length(speeBasis[2]));
 vSPEEAxis=normal;
`;
const HEADER=VARY+`
uniform sampler2D uSPEENormalHeightSpec,uSPEECavityRoughMetal;
uniform vec4 uSPEEFinish,uSPEEDetail,uSPEEChannels;
uniform vec2 uSPEEActive;
uniform float uSPEERelief;
// The blue channel in the normal pack stores elevation. Project a bounded
// height offset onto the view plane for solid, near, high-quality surfaces.
void speePatch(vec2 uv,vec2 du,vec2 dv,vec2 slide,out vec4 ns,out vec4 orm){
 ns=textureGrad(uSPEENormalHeightSpec,uv,du,dv);
 #ifdef SPEE_FINE
  if(uSPEERelief>.5&&dot(slide,slide)>1e-10){
   uv+=slide*(ns.b-.5);
   ns=textureGrad(uSPEENormalHeightSpec,uv,du,dv);
  }
 #endif
 orm=textureGrad(uSPEECavityRoughMetal,uv,du,dv);
}
void speeGrain(out vec4 pack,out vec3 grad,out float spec,vec3 p,vec3 du,vec3 dv,vec3 slide){
 vec3 w=vSPEEAxis*vSPEEAxis;
 w*=w;w*=w;
 w/=max(1e-7,w.x+w.y+w.z);
 vec4 nx,ny,nz,ax,ay,az;
 #ifdef SPEE_FINE
  if(max(w.x,max(w.y,w.z))<.986&&length(vViewPosition)<5.){
  speePatch(p.zy,du.zy,dv.zy,slide.zy,nx,ax);
  speePatch(p.xz,du.xz,dv.xz,slide.xz,ny,ay);
  speePatch(p.xy,du.xy,dv.xy,slide.xy,nz,az);
  pack=ax*w.x+ay*w.y+az*w.z;
  spec=dot(w,vec3(nx.a,ny.a,nz.a));
  grad=vec3(0.,2.*nx.g-1.,2.*nx.r-1.)*w.x+
       vec3(2.*ny.r-1.,0.,2.*ny.g-1.)*w.y+
       vec3(2.*nz.r-1.,2.*nz.g-1.,0.)*w.z;
   return;
  }
 #endif
  // Dominant chart, one lookup per packed texture. Gradients are explicit
  // so chart boundaries do not feed a discontinuity into mip selection.
  if(w.x>max(w.y,w.z)){
   speePatch(p.zy,du.zy,dv.zy,slide.zy,nx,pack);
   grad=vec3(0.,2.*nx.g-1.,2.*nx.r-1.);
  }else if(w.y>w.z){
   speePatch(p.xz,du.xz,dv.xz,slide.xz,nx,pack);
   grad=vec3(2.*nx.r-1.,0.,2.*nx.g-1.);
  }else{
   speePatch(p.xy,du.xy,dv.xy,slide.xy,nx,pack);
   grad=vec3(2.*nx.r-1.,2.*nx.g-1.,0.);
  }
  spec=nx.a;
}
`;
const NORMAL=`
// Reconstruct a surface gradient in the deformed tangent plane from first
// derivatives. This also handles mirrored instances and meshes without UVs.
float speeAO=1.,speeSpec=1.;
{
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),ex=dFdx(vSPEEPoint),ey=dFdy(vSPEEPoint);
 float q=uSPEEActive.x*uSPEEActive.y*(1.-smoothstep(2.8,9.,length(vViewPosition)));
 if(q>.001){
  vec3 chart=vec3(0.);
  vec3 a=cross(dy,normal),b=cross(normal,dx);
  float det=dot(dx,a);
  float inv=clamp(sign(det)/max(1.e-13,abs(det)),-1.e12,1.e12);
  float scale=uSPEEFinish.x;
  #ifdef SPEE_FINE
   if(uSPEEDetail.z>0.&&length(vViewPosition)<2.8){
    vec3 v=normalize(vViewPosition);
    float h=(1.-smoothstep(1.45,2.8,length(vViewPosition)))*uSPEEDetail.z;
    chart=(ex*dot(a,v)+ey*dot(b,v))*inv*scale*h/max(.38,dot(normal,v));
    chart=clamp(chart,vec3(-.011),vec3(.011));
   }
  #endif
  vec4 orm;vec3 slope;float spec;
  speeGrain(orm,slope,spec,vSPEEPoint*scale,ex*scale,ey*scale,chart);
  vec3 differential=(a*dot(slope,ex)+b*dot(slope,ey))*inv;
  normal=normalize(normal+clamp(differential,vec3(-1.),vec3(1.))*uSPEEFinish.y*q*uSPEEChannels.z);
  float polish=orm.g-.5;
  roughnessFactor=clamp(roughnessFactor+polish*uSPEEFinish.z*q*uSPEEChannels.y,.045,1.);
  metalnessFactor=mix(metalnessFactor,max(.82,metalnessFactor),orm.b*uSPEEDetail.x*q*uSPEEChannels.y);
  float grey=1.+(orm.a-.5)*uSPEEFinish.w*q;
  diffuseColor.rgb*=max(.72,grey);
  speeSpec=mix(1.,clamp(uSPEEDetail.y*(.32+spec),.42,1.26),q*uSPEEChannels.w);
  speeAO=mix(1.,orm.r,uSPEEDetail.w*q*uSPEEChannels.x);
 }
}
`;
const SPEC=`
// Weight only dielectric F0. Metallic reflectance continues to use the base
// colour. The Fresnel term at grazing incidence remains a perfect reflector.
material.specularColor*=mix(speeSpec,1.,metalnessFactor);
`;
const OCCLUSION=`
reflectedLight.indirectDiffuse*=speeAO;
reflectedLight.indirectSpecular*=mix(1.,speeAO,.42+.53*material.roughness);
`;
export function insertMicroShader(s,uniforms,fine){
 if(s.fragmentShader.includes('uSPEENormalHeightSpec'))return false;
 if(!['common','begin_vertex'].every(k=>s.vertexShader.includes('#include <'+k+'>'))||
    !['common','normal_fragment_maps','lights_physical_fragment','aomap_fragment'].every(k=>s.fragmentShader.includes('#include <'+k+'>')))return false;
 Object.assign(s.uniforms,uniforms);
 if(fine)s.defines={...s.defines,SPEE_FINE:1};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VARY)
  .replace('#include <begin_vertex>','#include <begin_vertex>\n'+POSITION);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEADER)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+NORMAL)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+SPEC)
  .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+OCCLUSION);
 return true;
}
