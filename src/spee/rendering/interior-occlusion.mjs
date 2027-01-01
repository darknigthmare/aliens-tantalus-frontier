// A whole box must fit behind ONE rendered opaque slab. No joining a pair
// of walls across a gap, guessing that a door is shut, or treating glass as
// an obstacle. A wider frustum and an inset rectangle bias towards drawing.
const PAD=.055;
export function interiorWalls(T,walls){
 const slabs=[];
 for(const w of walls){
  if(w.mat!=='wall'&&w.mat!=='lintel')continue;
  const [x,y,z]=w.min,[a,b,c]=w.max;
  if(![x,y,z,a,b,c].every(Number.isFinite)||a<=x||b-y<=PAD*2||c<=z||Math.max(a-x,c-z)<=PAD*2)continue;
  const axis=a-x<c-z?'x':'z',across=axis==='x'?'z':'x';
  slabs.push({axis,across,box:new T.Box3(new T.Vector3(x,y,z),new T.Vector3(a,b,c))});
 }
 return slabs;
}

// Distance to the farthest corner of the near rectangle. Read the actual
// projection since the mirror borrows one without copying the lens fields.
function nearRadius(camera){
 const m=camera.projectionMatrix.elements;
 if(m[11]!==-1||m[15]!==0||m[2]||m[6]||!m[0]||!m[5])return Infinity;
 return PAD+Math.abs(m[14]/(m[10]-1))*Math.hypot(1,(1+Math.abs(m[8]))/m[0],(1+Math.abs(m[9]))/m[5]);
}
function whollyInside(box,planes){
 for(const p of planes){
  const {x,y,z}=p.normal,{min:a,max:b}=box;
  if(x*(x<0?b.x:a.x)+y*(y<0?b.y:a.y)+z*(z<0?b.z:a.z)+p.constant<PAD)return false;
 }
 return true;
}
export function projectWall(s,eye,near,planes=null,backFace=false){
 const {axis:d,across:t,box}=s,{min:a,max:b}=box,e=eye[d],plus=e<a[d];
 if(plus?e+near>=a[d]:e-near<=b[d])return false;
 if(planes?.length&&!whollyInside(box,planes))return false;
 const face=(plus!==backFace?a[d]:b[d])-e;
 const k=1/face,pad=backFace?PAD+Math.abs(face)*.012:PAD;
 s.plus=plus;s.back=plus?b[d]+PAD:a[d]-PAD;
 // Four planes through the eye and the edges of the front face. The sign
 // of each slope selects the worst-case depth of the target box.
 s.left=(a[t]+pad-eye[t])*k;s.right=(b[t]-pad-eye[t])*k;
 s.bottom=(a.y+pad-eye.y)*k;s.top=(b.y-pad-eye.y)*k;
 s.l=eye[t]-s.left*e;s.r=eye[t]-s.right*e;s.b=eye.y-s.bottom*e;s.t=eye.y-s.top*e;
 return true;
}
export function behindWall(s,box){
 const {min:a,max:b}=box,{axis:d,across:t}=s,x=a[d],y=b[d];
 if(s.plus?x<=s.back:y>=s.back)return false;
 return a[t]>s.l+s.left*(s.left>0?y:x)&&b[t]<s.r+s.right*(s.right<0?y:x)&&
  a.y>s.b+s.bottom*(s.bottom>0?y:x)&&b.y<s.t+s.top*(s.top<0?y:x);
}

// Nothing on the collision or AI side participates. Only the merged wall
// geometry emitted by site-view can supply occluders.
export function createInteriorFrustum(T,scene,walls,structure){
 const slabs=interiorWalls(T,walls),active=[],shadows=[],eye=new T.Vector3();
 const frustum=new T.Frustum(),inner=new T.Frustum(),vp=new T.Matrix4(),identity=new T.Matrix4();
 let keepCasters=false,shadowCount=0,camera=null,opaque=false;
 function collect(o){
  if(!o.isLight||!o.castShadow||!o.layers.test(camera.layers))return;
  // A point light or an unusual shadow projection keeps every caster. Torch
  // and sun use the same r180 frusta as WebGLShadowMap, before draw-list creation.
  const sh=o.shadow;
  if(!(o.isSpotLight||o.isDirectionalLight)||!sh?.getFrustum||!sh.updateMatrices){keepCasters=true;return;}
  if(!sh.autoUpdate&&!sh.needsUpdate)return;
  sh.updateMatrices(o);
  const light=shadows[shadowCount++]??={clip:new T.Frustum(),eye:new T.Vector3(),slabs:interiorWalls(T,walls),active:[]};
  const {clip}=light;
  clip.copy(sh.getFrustum());for(const p of clip.planes)p.constant+=PAD;
  light.active.length=0;
  // PCF renders the back faces of a standard front-sided caster. Even a
  // hidden actor remains a caster unless its full projection falls behind
  // the solid back face as seen by the torch too.
  const m=structure?.material;
  if(opaque&&o.isSpotLight&&structure.castShadow&&m.side===T.FrontSide&&m.shadowSide===null&&
      !structure.customDepthMaterial&&Math.min(sh.mapSize.x,sh.mapSize.y)>=256){
   const near=nearRadius(sh.camera);
   light.eye.setFromMatrixPosition(sh.camera.matrixWorld);
   for(const s of light.slabs)if(clip.intersectsBox(s.box)&&projectWall(s,light.eye,near,m.clippingPlanes,true))light.active.push(s);
  }
 }
 function prepare(cam,renderer){
  active.length=shadowCount=0;keepCasters=false;camera=cam;
  if(!cam?.isPerspectiveCamera||cam.isArrayCamera||cam.reversedDepth||cam.coordinateSystem!==T.WebGLCoordinateSystem)return false;
  const near=nearRadius(cam);
  if(!Number.isFinite(near))return false;
  eye.setFromMatrixPosition(cam.matrixWorld);
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const p of frustum.planes)p.constant+=.1;
  // Keep the outer 5% on each edge. Multisample rasterization at the edge
  // of the viewport can change individual samples when an occluded desk
  // straddles the clip plane. Apply this guard before rejecting a sector.
  for(let i=0;i<16;i+=4){vp.elements[i]/=.9;vp.elements[i+1]/=.9;}
  inner.setFromProjectionMatrix(vp);
  const m=structure?.material;
  opaque=structure?.visible&&structure.matrixWorld.equals(identity)&&structure.layers.test(cam.layers)&&
    m?.isMeshStandardMaterial&&m.visible&&!m.transparent&&m.opacity===1&&m.depthWrite&&m.depthTest&&!m.wireframe&&
    m.side!==T.BackSide&&!m.alphaTest&&!m.alphaMap&&!m.alphaHash&&!m.displacementMap&&!m.stencilWrite&&
    !m.polygonOffset&&!m.clipIntersection&&!renderer.clippingPlanes?.length;
  const sm=renderer.shadowMap;
  if(sm?.enabled&&(sm.autoUpdate||sm.needsUpdate)){
   if(sm.type===T.VSMShadowMap)return false;
   scene.traverseVisible(collect);
  }
  if(opaque){
   for(const s of slabs)if(frustum.intersectsBox(s.box)&&projectWall(s,eye,near,m.clippingPlanes))active.push(s);
  }
  return true;
 }
 function hidden(box,cast){
  if(cast){
   if(keepCasters)return 0;
   for(let i=0;i<shadowCount;i++){
    const s=shadows[i];
    if(!s.clip.intersectsBox(box))continue;
    let blocked=false;
    for(let j=0;j<s.active.length;j++)if(behindWall(s.active[j],box)){blocked=true;break;}
    if(!blocked)return 0;
   }
  }
  if(!frustum.intersectsBox(box))return 1;
  if(whollyInside(box,inner.planes)){
   for(let i=0;i<active.length;i++)if(behindWall(active[i],box))return 2;
  }
  return 0;
 }
 return {prepare,hidden,get surfaces(){return active.length;},get shadowCount(){return shadowCount;},get shadowPass(){return keepCasters||shadowCount>0;},eye};
}
