import {createInteriorFrustum} from './interior-occlusion.mjs';
import {boundedSurface,createActorBounds} from './interior-bounds.mjs';

// Each child of a buildMany group holds one surface of all copies. A slot
// covers *all* its surfaces, including transparent ones. Keep material order,
// geometry and the original bounding sphere used by Three's transparent sort.
function copies(T,node){
 const parts=node.children,count=parts[0]?.count;
 if(!count||!parts.every(o=>o.isInstancedMesh&&o.count===count&&boundedSurface(o)&&
   !o.instanceColor&&!o.morphTexture&&!o.geometry.morphAttributes.position?.length&&
   !Object.values(o.geometry.attributes).some(a=>a.isInstancedBufferAttribute)))return null;
 const members=parts.map(o=>({o,g:o.geometry,attr:o.instanceMatrix,version:-1,transform:new T.Matrix4(),scratch:null}));
 const rows=Array.from({length:count},()=>({box:new T.Box3(),cast:false,reason:0}));
 const part=new T.Box3(),mx=new T.Matrix4();
 function refresh(){
  let changed=false;
  for(const q of members){
   const {o,attr,g}=q;
   if(o.parent!==node||o.geometry!==g||o.instanceMatrix!==attr||o.count!==count||o.instanceColor||o.morphTexture||
    attr.updateRanges.length||!boundedSurface(o)||parts.length!==members.length)return -1;
   changed||=q.version!==attr.version||q.pv!==g.attributes.position.version||
    !q.transform.equals(o.matrixWorld)||q.cast!==o.castShadow;
  }
  if(!changed)return 0;
  for(const row of rows){row.box.makeEmpty();row.cast=false;}
  for(const q of members){
   const {o,attr,g}=q;
   q.transform.copy(o.matrixWorld);q.cast=o.castShadow;q.version=attr.version;
   if(q.pv!==g.attributes.position.version){q.pv=g.attributes.position.version;g.computeBoundingBox();}
   for(let i=0;i<count;i++){
    o.getMatrixAt(i,mx);mx.premultiply(q.transform);
    rows[i].box.union(part.copy(g.boundingBox).applyMatrix4(mx));rows[i].cast||=q.cast;
   }
  }
  for(const r of rows)r.box.expandByScalar(.045);
  return 1;
 }
 function compact(left,log){
  for(const q of members){
   const input=q.attr.array;
   if(!q.scratch){q.scratch=new Float32Array(input.length);log.bytes+=q.scratch.byteLength;}
   let j=0;
   for(let i=0;i<count;i++)if(rows[i].reason!==1){
    for(let k=i*16;k<i*16+16;k++)q.scratch[j++]=input[k];
   }
   q.input=input;q.attr.array=q.scratch;q.attr.needsUpdate=true;q.o.count=left;
  }
 }
 function restore(){
  for(const q of members){
   q.attr.array=q.input;q.attr.needsUpdate=true;q.version=q.attr.version;q.o.count=count;
  }
 }
 return {node,rows,members,refresh,compact,restore};
}

// Only unanimated furnishings are passed as rigid. The moving door leaves
// are instanced and refitted from their current instanceMatrix instead.
function fixed(T,node){
 let ok=true,cast=false;
 node.traverse(o=>{
  if(o.isLight||o.isCamera||o.isLOD||o.isLine||o.isSprite||o.isPoints||o.isSkinnedMesh||
     o.isMesh&&(!boundedSurface(o)||o.geometry.morphAttributes.position?.length))ok=false;
  cast||=o.castShadow;
 });
 if(!ok)return null;
 const box=new T.Box3().setFromObject(node);if(box.isEmpty())return null;
 const transform=node.matrixWorld.clone();
 return {node,rows:[{box:box.expandByScalar(.03),cast,reason:0}],refresh:()=>transform.equals(node.matrixWorld)?0:-1};
}
function partition(T,groups){
 const cells=new Map();
 for(const group of groups)for(const r of group.rows){
  const {min:a,max:b}=r.box;
  const x=Math.floor((a.x+b.x)/10),z=Math.floor((a.z+b.z)/10),key=x+'/'+z;
  let c=cells.get(key);
  if(!c){c={box:new T.Box3(),items:[],cast:false};cells.set(key,c);}
  c.items.push(r);r.cell=c;c.box.union(r.box);c.cast||=r.cast;
 }
 return [...cells.values()];
}

// A scene render invokes these hooks after world matrices have been updated,
// before WebGLRenderer builds the camera and shadow lists. Restore promptly:
// reflections, helmet feeds and the player never share a visibility mask.
export function createInteriorVisibility(T,scene,root,{walls,structure,props}){
 if(!scene?.isScene||!structure||!walls?.length)return null;
 root.updateWorldMatrix(true,true);
 const groups=[];
 for(const node of new Set(props)){
  if(!node.isMesh&&!node.children.length)continue;
  const group=copies(T,node)??(!node.children.some(o=>o.isInstancedMesh)?fixed(T,node):null);
  if(group&&group.refresh()>=0)groups.push(group);
 }
 const clip=createInteriorFrustum(T,scene,walls,structure),rig=createActorBounds(T),probe=new T.Box3();
 const cells=partition(T,groups),masked=[],reduced=[],center=new T.Vector3(),identity=new T.Matrix4();
 const before=scene.onBeforeRender,after=scene.onAfterRender;
 const log={passes:0,sectors:cells.length,items:groups.reduce((n,g)=>n+g.rows.length,0),batches:groups.length,bytes:0};
 let actors=null,enabled=true,disposed=false,lastShadowFrame=-1;
 function restore(){
  for(const o of masked)o.visible=true;
  for(const g of reduced)g.restore();
  masked.length=reduced.length=0;
 }
 function conceal(node){node.visible=false;masked.push(node);}
 function fit(allowCompact){
  for(const g of groups){
   const changed=g.refresh();g.valid=changed>=0;
   if(changed>0)for(const r of g.rows)r.cell.dirty=true;
  }
  for(const c of cells){
   if(c.dirty){
    c.box.makeEmpty();c.cast=false;c.dirty=false;
    for(const r of c.items){c.box.union(r.box);c.cast||=r.cast;}
   }
   const all=clip.hidden(c.box,c.cast);
   if(all)log.rejectedSectors++;
   for(const r of c.items)r.reason=all||clip.hidden(r.box,r.cast);
  }
  for(const g of groups){
   if(!g.valid||!g.node.visible)continue;
   let behind=0,outside=0;
   for(const r of g.rows){
    if(r.reason===2)behind++;
    else if(r.reason===1)outside++;
   }
   if(behind+outside===g.rows.length){
    conceal(g.node);log.rejectedBatches++;log.behind+=behind;log.outside+=outside;
   }else if(allowCompact&&outside){
    // For a partially visible batch keep every instance in the camera or
    // shadow frustum. Dropping wall-covered copies from a mixed draw changed
    // individual edge samples in the direct WebGL path on SwiftShader.
    reduced.push(g);g.compact(g.rows.length-outside,log);log.compacted++;log.outside+=outside;
   }
  }
 }
 function moving(){
  if(!actors)return;
  rig.reset();
  for(const a of actors.values()){
   const node=a.root;if(!node?.visible)continue;
   log.actors++;
   center.setFromMatrixPosition(node.matrixWorld);
   if(center.distanceToSquared(clip.eye)<4)continue;
   // An early positive retains the figure. A negative must be confirmed on
   // every animated and rigid part, especially a gun sticking through a door.
   center.y+=.88;probe.min.copy(center);probe.max.copy(center);
   if(!clip.hidden(probe,false))continue;
   if(!rig.fit(node,probe)){log.unbounded++;continue;}
   const reason=clip.hidden(probe,rig.castsShadow);
   if(reason){conceal(node);log.hiddenActors++;if(reason===2)log.actorsBehind++;}
  }
  log.warmed=rig.vertices;
 }
 function prepare(renderer,world,camera,target){
  restore();before.call(this,renderer,world,camera,target);
  if(!enabled||disposed||!root.visible||root.parent!==scene||world!==scene||world.overrideMaterial||
     !root.matrixWorld.equals(identity)||!clip.prepare(camera,renderer))return;
  log.passes++;log.surfaces=clip.surfaces;log.shadowCount=clip.shadowCount;
  log.rejectedSectors=log.rejectedBatches=log.compacted=log.outside=log.behind=0;
  log.actors=log.unbounded=log.hiddenActors=log.actorsBehind=log.warmed=0;
  // Three r180 uploads instance buffers once per render-frame identifier.
  // A direct shadow pass can share that identifier with the next camera.
  // Retain full arrays there; HDR post passes advance it independently.
  const frame=renderer.info?.render.frame;
  const allowCompact=frame===undefined||frame!==lastShadowFrame&&(!clip.shadowPass||Boolean(target?.depthTexture));
  if(clip.shadowPass&&frame!==undefined)lastShadowFrame=frame+1;
  try{fit(allowCompact);moving();}catch(e){restore();throw e;}
 }
 function done(renderer,world,camera){restore();after.call(this,renderer,world,camera);}
 scene.onBeforeRender=prepare;scene.onAfterRender=done;
 return {
  follow(map){actors=map;},
  get enabled(){return enabled&&!disposed;},
  set enabled(v){restore();enabled=Boolean(v);},
  stats:()=>({...log}),restore,
  dispose(){
   disposed=true;restore();actors=null;
   if(scene.onBeforeRender===prepare)scene.onBeforeRender=before;
   if(scene.onAfterRender===done)scene.onAfterRender=after;
  }
 };
}
