// Fixed room lights are injected before indirect lighting. This intentionally
// calls the active material's RE_Direct, including SPEE's wrapped skin/resin
// response, physical clearcoat and direct specular. No global shader changes.
import {LAMP_RANGE,ATLAS_WIDTH,MAX_GROUPS,MAX_LAMPS} from './lamp-cells.mjs';

export const ROOM_LIGHTS=Symbol('SPEE room lights');
const anchor='#include <lights_fragment_begin>';
const declarations=`
uniform highp sampler2D uSPEELampAtlas;
uniform vec4 uSPEELampDrive[${MAX_LAMPS/4}];
uniform vec4 uSPEELampOrigin;
uniform vec3 uSPEELampDims,uSPEELampTone,uSPEELampAlarm;
`;
// Reconstruct the fragment in the fixed scene frame from the view-space
// position already computed by Three. No varying or camera-specific rebuild.
const accumulate=`
#if defined( RE_Direct )
{
 vec3 speePoint=geometryPosition*mat3(viewMatrix)+cameraPosition;
 vec3 speeBin=(speePoint-uSPEELampOrigin.xyz)*uSPEELampOrigin.w;
 if(uSPEELampOrigin.w>0.0&&all(greaterThanEqual(speeBin,vec3(0.0)))&&all(lessThan(speeBin,uSPEELampDims))){
  ivec3 cell=ivec3(speeBin),dims=ivec3(uSPEELampDims);
  int address=${ATLAS_WIDTH}+cell.x+dims.x*(cell.y+dims.y*cell.z);
  for(int group=0;group<${MAX_GROUPS};group++){
   vec4 packet=texelFetch(uSPEELampAtlas,ivec2(address%${ATLAS_WIDTH},address/${ATLAS_WIDTH}),0);
   for(int lane=0;lane<3;lane++){
    int lamp=int(packet[lane])-1;
    if(lamp<0)break;
    float power=uSPEELampDrive[lamp/4][lamp%4];
    if(power==0.0)continue;
    vec3 offset=texelFetch(uSPEELampAtlas,ivec2(lamp+1,0),0).xyz-speePoint;
    float d2=dot(offset,offset);
    if(d2>=${LAMP_RANGE**2}.0)continue;
    directLight.visible=true;
    directLight.direction=mat3(viewMatrix)*offset*inversesqrt(max(d2,1.e-10));
    directLight.color=(power>0.0?uSPEELampTone:uSPEELampAlarm)*abs(power)*getDistanceAttenuation(sqrt(d2),${LAMP_RANGE}.0,1.7);
    RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
   }
   address=int(packet.w);
   if(address==0)break;
  }
 }
}
#endif
`;
export function insertLampShader(shader,uniforms){
 const source=shader.fragmentShader;
 if(!source.includes('uSPEELampDrive')){
  if(!source.includes(anchor))return false;
  shader.fragmentShader=declarations+source.replace(anchor,anchor+accumulate);
 }
 // Clip-plane variants may have inherited the source hook. Bind the current
 // scene's atlas in that case as well, without adding another lighting loop.
 Object.assign(shader.uniforms,uniforms);
 return true;
}
