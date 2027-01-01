// An optional guide from the last *unresolved* image. No recursive feedback,
// camera jitter or velocity buffer. It is not a temporal upscaler.
export const MAX_GUIDE_PIXELS=2304000;
// Zero means the sample cannot be reused. Codes 1..255 cover 2.6..96 m
// logarithmically, keeping relative depth precision across the field.
export const EDGE_DEPTH=`float depthCode(float z){return 1./255.+log2(z/2.6)*(254./(255.*log2(96./2.6)));}`;
const PACK=`varying vec2 vUv;
uniform sampler2D tColour,tDepth;
uniform vec2 depthFactors;
${EDGE_DEPTH}
void main(){
 float d=texture2D(tDepth,vUv).r;
 float z=depthFactors.x/min(-1e-7,d*2.-1.+depthFactors.y);
 vec3 c=max(vec3(0.),texture2D(tColour,vUv).rgb);
 gl_FragColor=vec4(c/(vec3(.18)+c),z>2.6&&z<96.&&d<1.?depthCode(z):0.);
}`;

export function createEdgeHistory(T,{pass,go,rt,black}){
 const lastVP=new T.Matrix4(),lens=new T.Matrix4(),pose=new T.Matrix4();
 const a=new T.Vector3(),b=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3();
 const depthFactors=new T.Vector2();
 const copy=pass(PACK,{tColour:null,tDepth:null,depthFactors});
 const uniforms={depthFactors:{value:depthFactors},tEdgeDepth:{value:null},tLastEdge:{value:black},
  edgeMatrix:{value:new T.Matrix4()},edgeHistory:{value:0},edgeAim:{value:0}};
 let guide=null,scene=null,token=null,camera=null,lastTime=0,ready=false,writing=false;
 function reset(){
  ready=writing=false;scene=token=camera=null;
  uniforms.tLastEdge.value=black;uniforms.edgeHistory.value=0;
  copy.uniforms.tColour.value=copy.uniforms.tDepth.value=uniforms.tEdgeDepth.value=null;
  guide?.dispose();guide=null;
 }
 function prepare(world,eye,src,depth,w,h,policy){
  const {time,calm,aim,enabled,tracking,quality,foreground,heat}=policy;
  const u=uniforms,m=eye.projectionMatrix.elements;
  const perspective=eye.isPerspectiveCamera&&!eye.isArrayCamera&&!eye.reversedDepth&&eye.coordinateSystem===T.WebGLCoordinateSystem&&
   m[11]===-1&&m[15]===0&&m[2]===0&&m[6]===0&&Number.isFinite(m[14])&&m[14]<0;
  // Only perspective depth can be converted this way. For other lenses
  // allow spatial coverage without interpreting an arbitrary z as a hand.
  if(perspective)depthFactors.set(m[14],m[10]);else depthFactors.set(-400,-2);
  const reason=!enabled?'disabled':calm?'calm':aim?'aim':foreground?'foreground':heat?'flash':
   !tracking?'scene':quality>0?'budget':w*h>MAX_GUIDE_PIXELS?'size':
   !perspective||!Number.isFinite(time)?'projection':null;
  if(reason)reset();
  u.tEdgeDepth.value=depth;u.tLastEdge.value=black;
  u.edgeHistory.value=0;u.edgeAim.value=+!!aim;
  if(reason)return {reason,active:false,copy:false,bytes:0};
  const aligned=scene===world&&camera===eye&&token===policy.token&&lens.equals(eye.projectionMatrix);
  const recent=aligned&&time>lastTime&&time-lastTime<.125;
  const matrix=eye.matrixWorld;
  const distance=a.setFromMatrixPosition(matrix).distanceToSquared(b.setFromMatrixPosition(pose));
  const turn=dir.setFromMatrixColumn(matrix,2).normalize().dot(a.setFromMatrixColumn(pose,2).normalize());
  const roll=up.setFromMatrixColumn(matrix,1).normalize().dot(a.setFromMatrixColumn(pose,1).normalize());
  const continuous=recent&&turn>.999&&roll>.999&&distance<.28*.28;
  // A cut, a pause and the first motion after a stop have no valid guide.
  // Never copy a stationary image merely to keep the history alive.
  const rotation=Math.sqrt(Math.max(0,2*(2-turn-roll)));
  const pixels=(Math.sqrt(distance)/2.6+rotation)*Math.max(w,h)*Math.abs(m[5]);
  // At high DPI a small yaw can sweep the whole image beyond the
  // supported footprint. Skip the copy as well as the history read.
  const pan=Math.sqrt(Math.max(0,2-2*turn))*.5*h*Math.abs(m[5]);
  writing=continuous&&pixels>.04&&pan<4;
  const active=writing&&ready;
  ready=false;
  if(writing){
   if(!guide){guide=rt({type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});guide.setSize(w,h);}
   if(active){
    u.tLastEdge.value=guide.texture;
    u.edgeHistory.value=1;
    u.edgeMatrix.value.multiplyMatrices(lastVP,matrix).multiply(eye.projectionMatrixInverse);
   }
   copy.uniforms.tColour.value=src;copy.uniforms.tDepth.value=depth;
  }
  scene=world;camera=eye;token=policy.token;lastTime=time;
  pose.copy(matrix);lens.copy(eye.projectionMatrix);lastVP.multiplyMatrices(lens,eye.matrixWorldInverse);
  return {reason:!aligned?'cut':!recent?'clock':!continuous||pan>=4?'motion':!writing?'stationary':active?'camera':'warm',
   active,copy:writing,bytes:guide?w*h*4:0};
 }
 function commit(){
  if(!writing)return;
  writing=false;
  // Reuse a single nearest-sampled RGBA8 target only after presentation.
  uniforms.tLastEdge.value=black;
  go(copy,guide);ready=true;
 }
 return {uniforms,prepare,commit,reset,dispose(){reset();copy.dispose();}};
}
