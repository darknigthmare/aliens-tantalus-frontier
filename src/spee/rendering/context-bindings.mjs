// Three r180 subscribes each live renderer to resource disposal. Keeping old
// subscriptions past a lost context can later delete buffers or vertex arrays
// on the wrong GL device. Detach while the old context is still lost. Do not
// call model dispose() methods: they can erase skeletons and instance data.
export function releaseContextBindings(renderer,...scenes){
 if(!renderer?.getContext?.()?.isContextLost?.())return 0;
 const attached=new Set(),materials=new Set(),resources=new Set();
 const texture=t=>{
  if(t?.isTexture)resources.add(t.renderTarget??t);
  else if(t?.isWebGLRenderTarget)resources.add(t);
 };
 const uniforms=table=>{
  if(!table)return;
  for(const name in table){
   const value=table[name]?.value;
   if(Array.isArray(value))value.forEach(texture);else texture(value);
  }
 };
 function material(m){
  if(Array.isArray(m)){m.forEach(material);return;}
  if(!m?.isMaterial||materials.has(m))return;
  materials.add(m);
  for(const name in m)texture(m[name]);
  for(const group of m.uniformsGroups??[])resources.add(group);
  uniforms(m.uniforms);
  // Standard materials can receive additional atlas or mirror samplers in
  // onBeforeCompile. Only consult already created Three program records.
  if(renderer.properties?.has?.(m))uniforms(renderer.properties.get(m)?.uniforms);
 }
 function visit(o){
  if(o.geometry?.isBufferGeometry)attached.add(o.geometry);
  if(o.isInstancedMesh)attached.add(o);
  material(o.material);material(o.customDepthMaterial);material(o.customDistanceMaterial);
  texture(o.skeleton?.boneTexture);texture(o.morphTexture);
  texture(o.shadow?.map);texture(o.shadow?.mapPass);
  if(o.isScene){
   texture(o.environment);texture(o.background);material(o.overrideMaterial);
  }
 }
 for(const root of scenes)root?.traverse?.(visit); // include hidden meshes and the paused world
 for(const list of [attached,materials,resources]){
  for(const o of list)o?.dispatchEvent?.({type:'dispose'});
 }
 return attached.size+materials.size+resources.size;
}
