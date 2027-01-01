// Context-local PBR detail for the game, including skinned and instanced meshes.
// No GLB, authored material factor or UV channel is edited. World-scale planets
// and menus with their own shaders keep their separate level-of-detail policy.
import {FINES,bakeMicrostructure} from './microstructure.mjs';
import {insertMicroShader} from './micro-shader.mjs';
import {ROOM_LIGHTS} from './clustered-material.mjs';

const SLOT=Symbol('surface-layers');
const secondary=Object.freeze({
 cloth:'canvas',camo:'canvas',suit:'webbing',skin:'skin',face:'skin',joeface:'polymer',joe:'polymer',armorcamo:'painted',paint:'painted',
 station:'hull',vehicle:'painted',tyre:'rubber',building:'concrete',floor:'machined',panel:'painted',ground:'grit',hull:'hull',
 resin:'resin',flesh:'resin',chitin:'resin',dome:'resin'
});
function objectName(o){
 let tag='';
 for(let i=0;o&&i<4;i++,o=o.parent)if(o.name)tag+=' '+o.name;
 return tag.toLowerCase();
}
export function finishFor(m,o){
 if(!m?.isMeshStandardMaterial||m.transparent||m.wireframe||!m.visible||m.side===1||
    m.depthWrite===false||m.opacity<.995||m.toneMapped===false||m.userData.noDetail||
    m.emissiveMap||m.transmission>0||m.emissiveIntensity>.15&&m.emissive?.getHex()||
    m.map?.isVideoTexture||m.map?.isRenderTargetTexture||m.map?.isCanvasTexture&&(!m.roughnessMap&&!m.normalMap))return null;
 const n=m.userData.kind;
 if(n==='world'||n==='strand'||n==='hair'||n==='lock')return null;
 const direct=m.userData.microstructure;
 if(direct&&Object.hasOwn(FINES,direct))return direct;
 const name=objectName(o);
 if(/(cornea|pupil|lens|lashes|eyeball|eyepiece|canopy|glass|window|placard|label|hologram|hud-|sight-reticle|counter-digit|patch-name|flare|iris-|decal|mouth|teeth|screen|marker-light|starfield|terrain-tile)/.test(name))return null;
 if(/(glove|boot|leather|gauntlet|holster)/.test(name))return 'leather';
 if(/(cable|hose|wheel|tyre|tire-|rubber)/.test(name)||n==='tyre')return 'rubber';
 if(/(webbing|strap|sling|pack-fabric|pouch|belt-gear)/.test(name))return 'webbing';
 if(n==='arms'||/(weapon|magazine|ammo|rifle|pistol|foregrip|arm-socket|socket-|muzzle|trigger|grenade|chamber|buttstock)/.test(name)){
  return m.metalness>.63?'machined':m.metalness>.28?'anodised':m.roughness>.62?'polymer':'painted';
 }
 if(Object.hasOwn(secondary,n))return secondary[n];
 if(/(sweater|shirt|sleeve|pants|trouser|jacket|bedding)/.test(name))return 'canvas';
 if(/(rock|dirt|gravel|regolith|soil|ground|sand)/.test(name))return 'grit';
 if(/(concrete|plaster|brick|masonry|pillar)/.test(name))return 'concrete';
 if(/(resin|stalker|husk|xeno|carapace)/.test(name))return 'resin';
 if(/(ud4l|m577|cargo|loader|bulkhead|airlock|hull|carrier|exterior|hangar|panel)/.test(name))return 'hull';
 if(m.metalness>.55)return 'machined';
 if(m.metalness>.3)return 'anodised';
 if(m.metalness>.14)return 'painted';
 if(m.roughness<.25)return null;
 return m.roughness>.88?'concrete':'polymer';
}

const threaded=()=>new Worker(new URL('./micro-worker.mjs',import.meta.url),{type:'module',name:'spee-materials'});
const bytesOf=t=>Math.ceil(t.image.data.byteLength*4/3);
function texture(T,data,size,label,anisotropy){
 const t=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType);
 t.name=label;t.generateMipmaps=true;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
 t.colorSpace=T.NoColorSpace;t.anisotropy=anisotropy;t.needsUpdate=true;
 return t;
}
export function createMaterialLayers(T,renderer,{makeWorker=threaded}={}){
 const max=renderer?.capabilities?.maxTextures??16;
 const aniso=Math.max(1,Math.min(4,renderer?.capabilities?.getMaxAnisotropy?.()??1));
 // A branch change must invalidate the uniforms of a material even when
 // it was hidden, in the holster or in a different scene at switch time.
 // Do not keep retired figures alive merely to restore their hooks later.
 const tracked=new Set(),weak=typeof WeakRef==='function';
 const textures=new Map(),channels={value:new T.Vector4(1,1,1,1)},relief={value:1};
 let worker=null,dead=false,running=false,offline=!makeWorker,serial=0,stamp=-1,revision=null,lastLevel=-1,initial=0;
 let readyCount=0,misses=0,compiled=0,bytes=0,workerJobs=0,mainJobs=0,summary={};
 let queue=[],neutral=null,timer=null,activeGrid=null;
 // Neutral and cached maps can disappear from all live uniforms before
 // context loss. Detach their old GL handles while the context is lost.
 // CPU sources remain available for the next upload.
 function detachTextures(){
  neutral?.dispatchEvent({type:'dispose'});
  for(const s of textures.values())if(s.ready){
   s.unit.n.value.dispatchEvent({type:'dispose'});
   s.unit.o.value.dispatchEvent({type:'dispose'});
  }
 }
 renderer?.domElement?.addEventListener?.('webglcontextlost',detachTextures);
 // At most one transfer in flight. A tier change cancels pending builds.
 function fallback(){
  if(offline||dead)return;
  offline=true;worker?.terminate();worker=null;running=false;dispatch();
 }
 function install(result,epoch){
  if(epoch!==serial||dead)return;
  const {size,profile,normal,orm}=result,slot=textures.get(profile);
  if(!slot||slot.ready||slot.size!==size)return;
  const a=texture(T,normal,size,'SPEE '+profile+' · tangent XY / height / specular',aniso);
  const b=texture(T,orm,size,'SPEE '+profile+' · occlusion / roughness / metal / albedo',aniso);
  slot.unit.n.value=a;slot.unit.o.value=b;slot.unit.live.value.y=1;
  slot.ready=true;bytes+=bytesOf(a)+bytesOf(b);readyCount++;
  queue.shift();running=false;dispatch();
 }
 function dispatch(){
  if(!queue.length||running||dead)return;
  const epoch=serial,item=queue[0];
  running=true;
  if(!offline){
   try{
    if(!worker){
     worker=makeWorker();
     worker.onmessage=e=>install(e.data,epoch);
     worker.onerror=e=>{e.preventDefault?.();if(epoch===serial)fallback();};
     worker.onmessageerror=()=>{if(epoch===serial)fallback();};
    }
    worker.postMessage(item);workerJobs++;return;
   }catch{fallback();return;}
  }
  // Platforms which cannot instantiate a same-origin module worker still
  // receive the same maps. Yield between tiles to preserve input processing.
  timer=setTimeout(()=>{
   if(epoch!==serial||dead)return;
   mainJobs++;install(bakeMicrostructure(item.profile,item.size),epoch);
  },0);
 }
 function request(profile,level){
  let slot=textures.get(profile);if(slot)return slot;
  neutral??=texture(T,new Uint8Array([128,128,128,255]),1,'SPEE · pending',1);
  const size=level===2?256:128;
  const unit={n:{value:neutral},o:{value:neutral},live:{value:new T.Vector2(1,0)}};
  slot={unit,ready:false,size,profile};textures.set(profile,slot);
  queue.push({profile,size});dispatch();return slot;
 }
 function clear(){
  activeGrid?.enable(false);activeGrid=null;
  for(const entry of tracked){
   const m=weak?entry.deref():entry;
   if(m?.[SLOT]?.manager===textures)restore(m);
  }
  tracked.clear();
  serial++;clearTimeout(timer);running=false;queue=[];worker?.terminate();worker=null;
  for(const s of textures.values()){
   const {n,o,live}=s.unit;
   live.value.set(0,0);
   if(s.ready){n.value.dispose();o.value.dispose();}
   n.value=o.value=null;
  }
  textures.clear();neutral?.dispose();neutral=null;readyCount=bytes=0;
 }
 function retireProgram(m){
  // Three r180 caches multiple program keys but a single uniform table
  // per material. Reusing an old key after replacing onBeforeCompile
  // would bind stale (or absent) samplers. Release the GL binding only.
  if(renderer?.properties?.has?.(m)&&renderer.properties.get(m).programs)m.dispose();
 }
 function restore(m){
  // Deck clipping can copy the source's hooks while leaving symbol properties
  // on the source. Never retain a copied grid binding or cache key on a clone.
  const before=m[SLOT]??m.onBeforeCompile?.[SLOT];if(!before)return;
  if(m.onBeforeCompile===before.patch)m.onBeforeCompile=before.compile;
  if(m.customProgramCacheKey===before.key)m.customProgramCacheKey=before.original;
  tracked.delete(before.entry);
  delete m[SLOT];delete m.userData.surfaceProfile;
  retireProgram(m);m.needsUpdate=true;
 }
 function decorate(m,o,level,grid){
  const previous=m[SLOT];
  if(previous?.epoch===serial&&previous.manager===textures&&previous.grid===grid&&m.onBeforeCompile===previous.patch)return previous.profile;
  if(previous||m.onBeforeCompile?.[SLOT])restore(m);
  const profile=level&&m.isMeshStandardMaterial?finishFor(m,o):null;
  if(!profile&&!grid)return null;
  let args=null;
  if(profile){
   const def=FINES[profile],slot=request(profile,level),{n,o:orm,live}=slot.unit;
   const finish={value:new T.Vector4(1/def.size,def.slope*(m.normalMap?.35:1),
    def.rough*(m.roughnessMap?.43:1),def.light*(m.map?.48:1))};
   const coefficients={value:new T.Vector4(m.metalnessMap?0:1,m.specularIntensityMap?1:def.f0,
    m.normalMap||m.displacementMap||m.bumpMap?0:def.height,m.aoMap?.29:.85)};
   args={uSPEENormalHeightSpec:n,uSPEECavityRoughMetal:orm,uSPEEFinish:finish,uSPEEDetail:coefficients,
    uSPEEActive:live,uSPEEChannels:channels,uSPEERelief:relief};
  }
  const compile=m.onBeforeCompile,original=m.customProgramCacheKey;
  // Default Material.customProgramCacheKey calls this.onBeforeCompile, which
  // will be replaced below. Retain the original string in that case.
  const baseKey=original===T.Material.prototype.customProgramCacheKey?compile.toString():null;
  const suffix=(profile?':spee-detail-1/'+level:'')+(grid?':spee-cells-v1':'');
  const key=()=>(baseKey??original.call(m))+suffix;
  function patch(shader,r){
   compile.call(this,shader,r);
   grid?.patch(shader);
   if(!args||shader.fragmentShader.includes('uSPEENormalHeightSpec')&&shader.uniforms.uSPEEActive===args.uSPEEActive)return;
   if(insertMicroShader(shader,args,level>1))compiled++;
   else if(shader.fragmentShader.includes('uSPEENormalHeightSpec'))Object.assign(shader.uniforms,args);
   else misses++;
  }
  retireProgram(m);
  const entry=weak?new WeakRef(m):m;
  tracked.add(entry);
  patch[SLOT]={patch,compile,key,original};
  m[SLOT]={manager:textures,epoch:serial,profile,grid,patch,compile,key,original,entry};
  if(profile)m.userData.surfaceProfile=profile;
  m.onBeforeCompile=patch;m.customProgramCacheKey=key;m.needsUpdate=true;
  return profile;
 }
 function prepare(scene,{level=1,token=scene,time=0,force=false,foreground=null,extended=false}={}){
  if(dead)return;
  const l=max<14?0:Math.min(2,Math.max(0,level|0)),changed=lastLevel!==l;
  if(changed){clear();lastLevel=l;}
  const candidate=extended&&!foreground?scene[ROOM_LIGHTS]:null;
  let grid=candidate?.available()?candidate:null;
  // New actors, visor swaps and temporary door materials must all see the
  // same set of lights on their very first draw. Keep the old scan interval
  // when no room grid is active.
  if(!grid&&!activeGrid&&!force&&!changed&&token===revision&&time>=stamp&&time-stamp<.36)return;
  if(token!==revision&&weak)for(const entry of tracked)if(!entry.deref())tracked.delete(entry);
  revision=token;stamp=time;
  const mats=new Map(),counts={};let meshes=0,custom=0;
  const visit=o=>{
   if(!o.isMesh||!grid&&(!o.geometry?.attributes?.normal||o.userData.noDetail))return;
   meshes++;
   const take=m=>{
    if(!m||mats.has(m))return;
    if(grid&&m.isShaderMaterial&&m.lights)grid=null;
    if(!o.geometry?.attributes?.normal)return;
    if(m.isMeshStandardMaterial||grid&&(m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshToonMaterial)){
     if(grid&&!grid.fits(m))grid=null;
     mats.set(m,o);
    }
   };
   if(Array.isArray(o.material))o.material.forEach(take);else take(o.material);
  };
  if(l>0||changed||initial>0||grid){scene.traverseVisible(visit);foreground?.scene?.traverseVisible(visit);}
  if(activeGrid!==grid){
   if(activeGrid){
    activeGrid.enable(false);
    for(const entry of tracked){
     const m=weak?entry.deref():entry;
     if(m?.[SLOT]?.grid===activeGrid)restore(m);
    }
   }
   grid?.enable(true);activeGrid=grid;
  }
  for(const [m,o] of mats){
   if(!grid&&l===0){restore(m);continue;}
   const name=decorate(m,o,o.userData.noDetail?0:l,grid);if(name){counts[name]=(counts[name]??0)+1;custom++;}
  }
  initial=l;
  summary={meshes,standard:mats.size,affected:custom,counts};
 }
 function settle(){
  return new Promise(resolve=>{const check=()=>{if(dead||!queue.length)resolve();else setTimeout(check,15);};check();});
 }
 function stats(){
  return {level:lastLevel,worker:!!worker,workerJobs,mainJobs,profiles:[...textures.keys()],pending:queue.length,ready:readyCount,
   gpuMipBytes:bytes,compiled,misses,capable:max>=14,...summary};
 }
 function dispose(scene){
  if(dead)return;
  renderer?.domElement?.removeEventListener?.('webglcontextlost',detachTextures);
  dead=true;clear();
  scene?.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)restore(m);});
 }
 return {prepare,stats,settle,dispose,channels:channels.value,relief,inspect:name=>textures.get(name)?.unit,
  setStrength(x){for(const slot of textures.values())slot.unit.live.value.x=Math.max(0,Math.min(1,x));}};
}
