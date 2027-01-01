import {PAGE,SLOPE,EDGE,RIM} from './planet-pages-source.mjs';

// RG and BA in the page table hold L0 and L1. Each pair is a physical
// slice plus its confidence. One integer lookup selects the slice. A
// filtered lookup closes edges next to pending or evicted neighbours.
export const pageGLSL=`
 #ifdef PLANET_PAGES
  uniform highp sampler2DArray surveyColour,surveySlope;
  uniform sampler2D surveyTable;
  #ifdef PLANET_PATCH
   uniform sampler2D surveyLocal;
   uniform vec4 localEast,localSouth;
  #endif
  void surveyRead(inout vec3 rgb,inout vec3 relief,vec2 cell,float slot,float weight){
   if(weight<=0.||slot<.001)return;
   vec2 f=fract(cell);
   float layer=floor(slot*255.+.5)-1.;
   vec3 colour=textureLod(surveyColour,vec3((f*${PAGE}.+1.)/${EDGE}.,layer),0.).rgb;
   vec2 slope=textureLod(surveySlope,vec3((f*${SLOPE}.+1.)/${RIM}.,layer),0.).rg;
   rgb=mix(rgb,colour,weight);
   relief=mix(relief,vec3((slope*255.-128.)/512.,1.),weight);
  }
  void surveyDetail(inout vec3 rgb,inout vec3 relief,vec2 geo,vec2 gx,vec2 gy){
   vec2 grid=vec2(textureSize(surveyTable,0));
   vec2 extent=grid*(${PAGE}./4.);
   vec2 px=gx*extent,py=gy*extent;
   float mip=.5*log2(max(1.,max(dot(px,px),dot(py,py))));
   if(mip>=2.)return;
   vec2 uv=vec2(fract(geo.x),clamp(geo.y,0.,.99999994));
   vec2 cell=uv*grid;
   vec2 slots=texelFetch(surveyTable,ivec2(cell),0).rb;
   // A missing physical page contributes at least one quarter of the
   // confidence footprint everywhere inside that logical page.
   vec2 cover=smoothstep(vec2(.751),vec2(1.),textureLod(surveyTable,uv,0.).ga);
   surveyRead(rgb,relief,cell*.125,slots.y,cover.y*min(1.,2.-mip));
   surveyRead(rgb,relief,cell*.25,slots.x,cover.x*max(0.,1.-mip));
  }
 #endif
`;
export const pageNormal=`
 #ifdef PLANET_PAGES
  // The mesh already carries geometric slopes. Blend toward the measured
  // normal instead of adding it twice. Close contacts keep the mesh normal.
  vec3 slopes=surveyGrad;
  slopes.z*=smoothstep(6000.,48000.,rangeM)*(1.-smoothstep(.97,.999,abs(radial.y)));
  #ifdef PLANET_PATCH
   vec2 uvLocal=vec2(dot(localEast.xyz,vSurfaceDelta)+localEast.w,dot(localSouth.xyz,vSurfaceDelta)+localSouth.w);
   float reach=max(abs(uvLocal.x-.5),abs(uvLocal.y-.5));
   if(rangeM<65000.&&reach<.5){
    vec2 h=(textureLod(surveyLocal,uvLocal,0.).rg*255.-128.)/64.;
    float blend=smoothstep(.15,.83,surveySpan)*(1.-smoothstep(8.,28.,surveySpan))*(1.-smoothstep(.37,.49,reach));
    slopes=mix(slopes,vec3(h,1.),blend);
   }
  #endif
  if(slopes.z>.0001&&water<.999){
   vec3 e=vec3(radial.z,0.,-radial.x)/max(.001,length(radial.xz));
   vec3 dn=normalize(radial-e*slopes.x-cross(radial,e)*slopes.y);
   normal=normalize(mix(normal,mat3(viewMatrix)*surfaceBasis*dn,.69*slopes.z*(1.-water)));
  }
 #endif
`;
