// Conservative bounds for actors whose skins intentionally bypass Three's
// rest-pose frustum test. Compute the influence envelopes once per geometry,
// then visit the current bones and the actual rigid equipment on each pose.
const skins=new WeakMap(),rigid=new WeakMap();
function startSkin(geometry){
 const {position:p,skinIndex:index,skinWeight:weight}=geometry.attributes;
 if(!p||index?.itemSize!==4||weight?.itemSize!==4||index.count!==p.count||weight.count!==p.count)return null;
 const morph=geometry.morphAttributes.position??[],relative=geometry.morphTargetsRelative;
 if(morph.some(a=>a.count!==p.count||a.itemSize!==3))return null;
 return {used:[],byIndex:[],cursor:0,p,index,weight,morph:morph.slice(),pv:p.version,iv:index.version,wv:weight.version,
  versions:morph.map(a=>a.version),relative};
}
function scanSkin(T,q,end){
 const {p,index,weight,morph,relative,byIndex,used}=q,lo=new T.Vector3(),hi=new T.Vector3();
 for(let i=q.cursor;i<end;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(!Number.isFinite(x+y+z))return null;
  let dx=0,dy=0,dz=0;
  for(const a of morph){
   dx+=Math.abs(a.getX(i)-(relative?0:x));dy+=Math.abs(a.getY(i)-(relative?0:y));dz+=Math.abs(a.getZ(i)-(relative?0:z));
  }
  // Simultaneous lid, jaw and hand poses, including negative influences.
  if(!Number.isFinite(dx+dy+dz))return null;
  lo.set(x-dx,y-dy,z-dz);hi.set(x+dx,y+dy,z+dz);
  let total=0;
  for(let k=0;k<4;k++){
   const w=weight.getComponent(i,k);if(w===0)continue;
   const bone=index.getComponent(i,k);
   if(!(w>0)||bone<0||bone>65535||!Number.isInteger(bone))return null;
   let b=byIndex[bone];
   if(!b){b=new T.Box3();byIndex[bone]=b;used.push({bone,box:b});}
   b.expandByPoint(lo);b.expandByPoint(hi);total+=w;
  }
  if(Math.abs(total-1)>.0001)return null;
 }
 q.cursor=end;
 return true;
}
function current(g,q){
 const a=g.attributes,targets=g.morphAttributes.position;
 if(q.p!==a.position||q.index!==a.skinIndex||q.weight!==a.skinWeight||
    q.pv!==q.p.version||q.iv!==q.index.version||q.wv!==q.weight.version||
    (targets?.length??0)!==q.versions.length||g.morphTargetsRelative!==q.relative)return false;
 for(let i=0;i<q.versions.length;i++)if(targets[i]!==q.morph[i]||targets[i].version!==q.versions[i])return false;
 return true;
}
export function boundedSurface(o){
 const m=o.material;
 return o.isMesh&&!o.isBatchedMesh&&!o.customDepthMaterial&&!o.customDistanceMaterial&&
  (m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshLambertMaterial||m?.isMeshPhongMaterial)&&
  !m?.displacementMap&&!m?.wireframe&&o.geometry?.attributes.position?.itemSize===3;
}

// Positive normalized skin weights keep the animated vertex in the convex
// hull of the transformed boxes. A new or unsupported skin stays visible.
// Building data competes with the frame, so bound the fresh work per pass.
export function createActorBounds(T,{budget=6144}={}){
 const tx=new T.Matrix4(),part=new T.Box3(),point=new T.Vector3();
 let remaining=budget,cast=false,failed=false,box;
 function skin(o){
  const g=o.geometry,s=o.skeleton;
  if(o.bindMode!=='attached'||!s||o.morphTargetInfluences?.some(v=>!Number.isFinite(v)||Math.abs(v)>1))return false;
  let q=skins.get(g);
  if(q===null)return false;
  if(!q||!current(g,q)){q=startSkin(g);skins.set(g,q);if(!q)return false;}
  if(q.cursor<q.p.count){
   if(!remaining)return false;
   const n=Math.min(remaining,q.p.count-q.cursor);remaining-=n;
   if(!scanSkin(T,q,q.cursor+n)){skins.set(g,null);return false;}
   if(q.cursor<q.p.count)return false;
  }
  for(const r of q.used){
   const b=s.bones[r.bone],inverse=s.boneInverses[r.bone];
   if(!b||!inverse)return false;
   // Attached binding cancels the object's model matrix. Apply the same
   // current bone, inverse rest and bind matrices as the skinning shader.
   tx.multiplyMatrices(b.matrixWorld,inverse).multiply(o.bindMatrix);
   box.union(part.copy(r.box).applyMatrix4(tx));
  }
  return true;
 }
 function solid(o){
  const g=o.geometry,p=g.attributes.position;
  if(g.morphAttributes.position?.length||o.morphTexture)return false;
  let q=rigid.get(p);
  if(!q||p.version!==q.version){q={version:p.version,cursor:0,bounds:new T.Box3()};rigid.set(p,q);}
  if(q.cursor<p.count){
   const n=Math.min(remaining,p.count-q.cursor),end=q.cursor+n;remaining-=n;
   for(;q.cursor<end;q.cursor++)q.bounds.expandByPoint(point.fromBufferAttribute(p,q.cursor));
   if(q.cursor<p.count)return false;
  }
  if(o.isInstancedMesh){
   if(o.count>192)return false;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,tx);tx.premultiply(o.matrixWorld);box.union(part.copy(q.bounds).applyMatrix4(tx));}
  }else box.union(part.copy(q.bounds).applyMatrix4(o.matrixWorld));
  return true;
 }
 function visit(o){
  if(failed||!o.visible)return;
  if(o.isMesh){
   cast||=o.castShadow;
   if(!boundedSurface(o)||!(o.isSkinnedMesh?skin(o):solid(o))){failed=true;return;}
  }else if(o.isLight||o.isLine||o.isSprite||o.isPoints||o.isLOD||o.isCamera){failed=true;return;}
  for(const child of o.children)visit(child);
 }
 return {
  reset(){remaining=budget;},
  fit(root,out){
   box=out.makeEmpty();failed=cast=false;visit(root);
   if(failed||out.isEmpty()||!Number.isFinite(out.min.lengthSq()+out.max.lengthSq()))return false;
   out.expandByScalar(.04);
   return true;
  },
  get castsShadow(){return cast;},get vertices(){return budget-remaining;}
 };
}
