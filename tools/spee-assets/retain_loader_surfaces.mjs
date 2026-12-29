// Preserve the shipped P-5000 surfaces while partitioning them onto the new rest hinges.
// First export the rig with Blender; then run:
// GLTF_TOOLS=/path/to/gltf-tools node tools/spee-assets/retain_loader_surfaces.mjs old.glb rig.glb result.glb
// Finally run pack.mjs on result.glb. Inputs are local files; the reference is never overwritten.
// Uses the same external glTF tools as pack.mjs and Three.js installed in tools/spee-preview.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Vector3,Triangle,Box3,Matrix4} from '../spee-preview/node_modules/three/build/three.module.js';

const [reference,rig,output,...extra]=process.argv.slice(2);
assert.ok(reference&&rig&&output&&!extra.length,'Usage: retain_loader_surfaces.mjs reference.glb rig.glb output.glb');
assert.notEqual(resolve(reference),resolve(output),'Keep the original reference file');
const requireTools=createRequire((process.env.GLTF_TOOLS??process.cwd())+'/x.js');
const load=name=>import(pathToFileURL(requireTools.resolve(name)).href);
const [{NodeIO},{ALL_EXTENSIONS},{MeshoptDecoder,MeshoptEncoder}]=await Promise.all([
 load('@gltf-transform/core'),load('@gltf-transform/extensions'),load('meshoptimizer')
]);
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
 'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder
});
const original=await io.read(reference),doc=await io.read(rig);
const sourceNodes=new Map(original.getRoot().listNodes().map(n=>[n.getName(),n]));
const nodes=new Map(doc.getRoot().listNodes().map(n=>[n.getName(),n]));
assert.deepEqual([...sourceNodes.keys()].sort(),['arm_l','arm_r','beacon','body']);
const partNames=['body'];
for(const side of ['l','r']){
 for(const part of ['foot','shin','thigh','knee_barrel','knee_piston','ankle_barrel_inner','ankle_piston_inner','ankle_barrel_outer','ankle_piston_outer'])partNames.push(part+'_'+side);
 for(const anchor of ['grip','bootrest'])assert.ok(nodes.get(anchor+'_'+side)?.getTranslation().some(v=>v!==0),'Missing rest anchor '+anchor+'_'+side);
}
const rigNodes=partNames.map(name=>{const n=nodes.get(name);assert.ok(n?.getMesh(),'Missing rig part '+name);return n;});
const buffer=doc.getRoot().listBuffers()[0],materials=new Map(doc.getRoot().listMaterials().map(m=>[m.getName(),m]));

function triangles(node){
 const matrix=new Matrix4().fromArray(node.getWorldMatrix()),out=[];
 for(const primitive of node.getMesh().listPrimitives()){
  const positions=primitive.getAttribute('POSITION'),indices=primitive.getIndices();assert.ok(indices);
  for(let i=0;i<indices.getCount();i+=3){
   const ids=[0,1,2].map(j=>indices.getScalar(i+j));
   const vertices=ids.map(j=>new Vector3().fromArray(positions.getElement(j,[])).applyMatrix4(matrix));
   const triangle=new Triangle(...vertices);
   out.push({triangle,normal:triangle.getNormal(new Vector3()),center:triangle.getMidpoint(new Vector3()),
    box:new Box3().setFromPoints(vertices),part:node.getName(),primitive,ids});
  }
 }
 return out;
}
function tree(tris){
 const box=new Box3();for(const t of tris)box.union(t.box);
 if(tris.length<=12)return {box,tris};
 const span=box.getSize(new Vector3()),axis=span.x>=span.y&&span.x>=span.z?'x':span.y>=span.z?'y':'z';
 tris.sort((a,b)=>a.center[axis]-b.center[axis]);const mid=tris.length>>1;
 return {box,left:tree(tris.slice(0,mid)),right:tree(tris.slice(mid))};
}
const rest=rigNodes.flatMap(triangles),index=tree(rest),point=new Vector3();
const counts={},expected={},issues=[];let maxDistance=0,ambiguous=0,matched=0;
for(const t of rest)expected[t.part]=(expected[t.part]??0)+1;
function closest(source){
 let best=Infinity,normal=-1,result=null,ties=new Set();
 function visit(node){
  if(node.box.distanceToPoint(source.center)**2>best+1e-14)return;
  if(!node.tris){
   if(node.left.box.distanceToPoint(source.center)<node.right.box.distanceToPoint(source.center)){visit(node.left);visit(node.right);}
   else{visit(node.right);visit(node.left);}return;
  }
  for(const candidate of node.tris){
   const dot=candidate.normal.dot(source.normal);
   // Degenerate source faces have no normal; retain their original surface too.
   if(dot<.1&&source.normal.lengthSq()>.5)continue;
   candidate.triangle.closestPointToPoint(source.center,point);
   const distance=point.distanceToSquared(source.center);
   if(distance<best-1e-14){best=distance;normal=dot;result=candidate;ties=new Set([candidate.part]);}
   else if(Math.abs(distance-best)<1e-14){ties.add(candidate.part);if(dot>normal){normal=dot;result=candidate;}}
  }
 }
 visit(index);
 if(ties.size>1){ambiguous++;if(issues.length<20)issues.push({point:source.center.toArray(),parts:[...ties],distance:Math.sqrt(best)});}
 // This transfers existing surfaces, rather than inventing geometry for unmatched regions.
 assert.ok(result&&best<.0001**2,`Unmatched source surface at ${source.center.toArray()} (distance ${Math.sqrt(best)} m)`);
 maxDistance=Math.max(maxDistance,Math.sqrt(best));return result.part;
}
const sourceBody=sourceNodes.get('body'),groups=new Map(rigNodes.map(n=>[n.getName(),new Map()]));
for(const t of triangles(sourceBody)){
 const part=closest(t),group=groups.get(part),ids=group.get(t.primitive)??[];
 ids.push(...t.ids);group.set(t.primitive,ids);matched++;counts[part]=(counts[part]??0)+1;
}
assert.equal(ambiguous,0,JSON.stringify(issues));
assert.deepEqual(counts,expected,'Partition must retain the triangle count of every authored part');

function copyPrimitive(primitive,ids,matrix){
 const unique=[...new Set(ids)],remap=new Map(unique.map((n,i)=>[n,i]));
 const material=materials.get(primitive.getMaterial().getName());assert.ok(material,'Missing source material');
 const copy=doc.createPrimitive().setMaterial(material);
 for(const semantic of primitive.listSemantics()){
  const source=primitive.getAttribute(semantic),size=source.getElementSize();
  const array=new (source.getArray().constructor)(unique.length*size);
  unique.forEach((v,i)=>{
   for(let j=0;j<size;j++)array[i*size+j]=source.getArray()[v*size+j];
   if(semantic==='POSITION')new Vector3().fromArray(array,i*size).applyMatrix4(matrix).toArray(array,i*size);
  });
  // The new hinges only rebase translations. Preserve the source normals, UVs and AO bytes.
  copy.setAttribute(semantic,doc.createAccessor().setType(source.getType()).setNormalized(source.getNormalized()).setBuffer(buffer).setArray(array));
 }
 copy.setIndices(doc.createAccessor().setType('SCALAR').setBuffer(buffer).setArray(
  unique.length<65536?new Uint16Array(ids.map(i=>remap.get(i))):new Uint32Array(ids.map(i=>remap.get(i)))
 ));return copy;
}
function relativeMatrix(target,source){
 const matrix=new Matrix4().fromArray(target.getWorldMatrix()).invert().multiply(new Matrix4().fromArray(source.getWorldMatrix()));
 const rotation=matrix.clone();rotation.setPosition(0,0,0);
 assert.ok(rotation.elements.every((v,i)=>Math.abs(v-(i%5===0?1:0))<1e-6),'Rig must retain the original rest axes');
 return matrix;
}
for(const node of rigNodes){
 const mesh=doc.createMesh(node.getName()),matrix=relativeMatrix(node,sourceBody);
 for(const [primitive,ids] of groups.get(node.getName()))mesh.addPrimitive(copyPrimitive(primitive,ids,matrix));
 node.setMesh(mesh);
}
for(const name of ['arm_l','arm_r','beacon']){
 const node=nodes.get(name),source=sourceNodes.get(name);assert.ok(node?.getMesh(),'Missing '+name);
 const mesh=doc.createMesh(name),matrix=relativeMatrix(node,source);
 for(const primitive of source.getMesh().listPrimitives())mesh.addPrimitive(copyPrimitive(primitive,Array.from(primitive.getIndices().getArray()),matrix));
 node.setMesh(mesh);
}
// pack.mjs applies the standard compression after orphaned Blender surfaces are removed.
for(const extension of doc.getRoot().listExtensionsUsed())if(extension.extensionName==='EXT_meshopt_compression')extension.dispose();
await io.write(output,doc);
console.log(JSON.stringify({reference,rig,output,matched,maxDistance,ambiguous,counts,issues},null,2));
