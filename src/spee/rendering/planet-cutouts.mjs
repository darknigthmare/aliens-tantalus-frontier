// Signed rectangular cuts under foreground meshes only. vSurfaceDelta is
// the ECEF fragment position minus the camera eye, already in metres.
// The radius check also protects the antipode when the camera is inside.
import {GEO_LIMITS} from '../game/planet-earthworks.mjs';
const cap=GEO_LIMITS.patches;
export const cutoutGLSL=`
 uniform int cutCount;
 uniform vec4 cutWest,cutNorth,cutBounds[${cap}];
`;
export const cutoutTest=`
 if(cutCount>0&&dot(vSurfaceDelta,vSurfaceDelta)<65536.){
  vec2 foot=vec2(dot(cutWest.xyz,vSurfaceDelta)+cutWest.w,dot(cutNorth.xyz,vSurfaceDelta)+cutNorth.w);
  for(int i=0;i<${cap};i++){
   if(i>=cutCount)break;
   vec4 patchBox=cutBounds[i];
   if(all(lessThan(abs(foot-patchBox.xy),patchBox.zw)))discard;
  }
 }
`;
export function cutoutUniforms(T){
 return {cutCount:{value:0},cutWest:{value:new T.Vector4()},cutNorth:{value:new T.Vector4()},
  cutBounds:{value:Array.from({length:cap},()=>new T.Vector4())}};
}
export function uploadCuts(uniforms,f){
 const cuts=f.cutouts,rows=cuts?.patches;
 const n=uniforms.cutCount.value=Math.min(cap,rows?.length??0);
 if(!n)return;
 uniforms.cutWest.value.set(...cuts.west,cuts.x);
 uniforms.cutNorth.value.set(...cuts.north,cuts.z);
 for(let i=0;i<n;i++)uniforms.cutBounds.value[i].fromArray(rows[i]);
}
