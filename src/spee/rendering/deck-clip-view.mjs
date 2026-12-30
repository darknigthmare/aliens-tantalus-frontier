// Simulation decks use separate XZ charts. Clip their shared static meshes to
// the active chart without changing cached materials used by another site.
export function createDeckClipView(T,renderer,site,own=[]){
 const enabled=Boolean(renderer&&site.deckBounds&&typeof site.deckAt==='function');
 if(!enabled)return {apply:object=>object,update:()=>null,dispose(){}};
 const previous=renderer.localClippingEnabled,clones=new Map(),originals=new Map(),bindings=new Map();
 const planes=[new T.Plane(new T.Vector3(1,0,0)),new T.Plane(new T.Vector3(-1,0,0)),new T.Plane(new T.Vector3(0,0,1)),new T.Plane(new T.Vector3(0,0,-1))];
 let disposed=false;renderer.localClippingEnabled=true;
 function material(source){
  if(!source)return source;
  if(originals.has(source))return source;
  let copy=clones.get(source);if(copy)return copy;
  copy=source.clone();
  // Material.copy does not retain compile hooks, and JSON-copying userData
  // would turn the surface shader's shared uniform values into plain objects.
  copy.userData={...source.userData};copy.onBeforeCompile=source.onBeforeCompile;copy.customProgramCacheKey=source.customProgramCacheKey;
  copy.clippingPlanes=[...(source.clippingPlanes??[]),...planes];copy.clipIntersection=false;copy.clipShadows=true;
  clones.set(source,copy);originals.set(copy,source);own.push(copy);return copy;
 }
 function apply(object,skipRoots=[]){
  if(disposed||!object)return object;
  const skip=new Set(skipRoots);
  function visit(o){
   if(skip.has(o))return;
   if(o.material){
    const binding=bindings.get(o);
    if(!binding||o.material!==binding.after){
     const current=o.material,before=Array.isArray(current)?current.map(m=>originals.get(m)??m):originals.get(current)??current,after=Array.isArray(before)?before.map(material):material(before);
     // Keep a source array's identity when it contained no view-owned copies.
     if(Array.isArray(current)&&current.every((m,i)=>m===before[i]))bindings.set(o,{before:current,after});else bindings.set(o,{before,after});
     o.material=after;
    }
   }
   for(const child of o.children??[])visit(child);
  }
  visit(object);return object;
 }
 function update(eye){
  if(disposed||!eye)return null;
  const next=site.deckAt(eye.x),bounds=site.deckBounds[next];
  if(!bounds)throw new Error(`Unknown deck chart: ${next}`);
  planes[0].constant=-bounds.minX;planes[1].constant=bounds.maxX;planes[2].constant=-bounds.minZ;planes[3].constant=bounds.maxZ;return next;
 }
 function dispose(){
  if(disposed)return;disposed=true;
  for(const [object,{before,after}] of bindings)if(object.material===after)object.material=before;
  for(const copy of clones.values()){const index=own.indexOf(copy);if(index!==-1)own.splice(index,1);copy.dispose();}
  bindings.clear();clones.clear();originals.clear();renderer.localClippingEnabled=previous;
 }
 return {apply,update,dispose};
}
