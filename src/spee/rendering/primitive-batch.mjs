// Instance repeated rigid details in their parent's frame. Animation belongs on
// the parent or outside the batch. Materials and source geometry stay with the
// part kit, only instance buffers are owned here.
export function batchRigid(T,root,keep=()=>{}){
 root.updateWorldMatrix(true,true);
 const back=root.matrixWorld.clone().invert(),groups=new Map();
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||o.material.transparent||Array.isArray(o.material))return;
  const id=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.layers.mask].join();
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(o);
 });
 let saved=0;
 const relative=new T.Matrix4();
 for(const nodes of groups.values()){
  if(nodes.length<3)continue;
  const proto=nodes[0],mesh=new T.InstancedMesh(proto.geometry,proto.material,nodes.length);
  mesh.name=root.name+'-bank';mesh.castShadow=proto.castShadow;mesh.receiveShadow=proto.receiveShadow;mesh.layers.mask=proto.layers.mask;
  nodes.forEach((o,i)=>{mesh.setMatrixAt(i,relative.multiplyMatrices(back,o.matrixWorld));o.removeFromParent();});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();keep(mesh);root.add(mesh);saved+=nodes.length-1;
 }
 return saved;
}
