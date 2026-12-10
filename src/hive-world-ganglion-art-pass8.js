// One original project design for the existing, intact GANGLION target.
// Unspecified anatomy and every combat/reaction/death pose remain unclaimed.
export const HIVE_WORLD_GANGLION_ART_PASS8 = Object.freeze({
  path:'/assets/story/hive-world-pass8/ganglion-intact.png',imageKey:'hive-world-ganglion-pass8',
  width:1254,height:1254,sha256:'816f00651909915f3e3b90a50b4d68370cd4b9b022eea5a03bce60fb17cd9032',
  sourceRect:Object.freeze([390,340,490,568]),pivot:Object.freeze([246,283]),
  // The >=128-alpha body is 466 by 544 px. One fixed uniform scale puts its
  // 70.2 px height at the native ellipse's centre; no actor geometry changes.
  scale:70.2/544,canonExact:false,animationStatus:'missing',
  fidelity:'original-project-design-not-certified-1:1'
});
const pending=new WeakMap(),states=new WeakMap();
function ownsSource(image) {
  const source=image?.currentSrc || image?.src,path=HIVE_WORLD_GANGLION_ART_PASS8.path;
  if(typeof source!=='string' || source.includes('\\')) return false;
  try {
    const declared=globalThis.location?.origin;
    const origin=declared && declared!=='null' ? declared : 'https://hive-world.invalid';
    const expected=new URL(path,`${origin}/`),url=new URL(source,`${origin}/`);
    return (source===path || source===expected.href) && ['http:','https:'].includes(url.protocol)
      && url.origin===expected.origin && url.pathname===path && !url.search && !url.hash
      && !url.username && !url.password;
  } catch { return false; }
}
export function hiveWorldGanglionSourceReadyPass8(image) {
  const art=HIVE_WORLD_GANGLION_ART_PASS8;
  return Boolean(image && !['error','disposed'].includes(states.get(image)) && image.complete
    && image.naturalWidth===art.width && image.naturalHeight===art.height && ownsSource(image));
}
export function hiveWorldGanglionArtReadyPass8(images) {
  return images instanceof Map && hiveWorldGanglionSourceReadyPass8(images.get(HIVE_WORLD_GANGLION_ART_PASS8.imageKey));
}
/** Called on entry/resume only. Loading never pauses or mutates simulation. */
export function preloadHiveWorldGanglionArtPass8(images,{ImageCtor=globalThis.Image}={}) {
  if(!(images instanceof Map) || typeof ImageCtor!=='function') return;
  if(hiveWorldGanglionArtReadyPass8(images) || pending.has(images)) return;
  const art=HIVE_WORLD_GANGLION_ART_PASS8;
  let image;try { image=new ImageCtor(); } catch { return; }
  images.set(art.imageKey,image);states.set(image,'loading');image.decoding='async';
  const cleanup=()=>{
    image.removeEventListener?.('load',loaded);image.removeEventListener?.('error',failed);
    if(!image.addEventListener) { image.onload=null;image.onerror=null; }
    if(pending.get(images)?.image===image) pending.delete(images);
  };
  const finish=status=>{if(states.get(image)!=='loading')return;states.set(image,status);cleanup();};
  const loaded=()=>finish(hiveWorldGanglionSourceReadyPass8(image)?'ready':'error');
  const failed=()=>finish('error');
  pending.set(images,{image,cancel:()=>finish('disposed')});
  if(image.addEventListener) {image.addEventListener('load',loaded);image.addEventListener('error',failed);}
  else {image.onload=loaded;image.onerror=failed;}
  try {image.src=art.path;} catch {failed();}
  if(hiveWorldGanglionSourceReadyPass8(image)) loaded();
}
/** Remove our pending callbacks on stop/re-entry; late events have no owner. */
export function disposeHiveWorldGanglionArtPass8(images) {
  if(!(images instanceof Map)) return;
  const record=pending.get(images);if(!record)return;
  record.cancel();
  if(images.get(HIVE_WORLD_GANGLION_ART_PASS8.imageKey)===record.image)
    images.delete(HIVE_WORLD_GANGLION_ART_PASS8.imageKey);
}
export function isHiveWorldGanglionArtOwnerPass8(engine,actor) {
  const state=engine?.ecosystemV131,d=actor?.ecosystemActorV131,id='eco131-target-2';
  if(engine?.running!==true || !engine.ecosystemActiveV131 || engine.campaign?.id!=='special-hive-world-v131'
    || state?.operationId!=='hive-world' || state.phase!=='organs' || state.targets?.[2]!==false
    || actor?.id!==id || actor.name!=='GANGLION' || d?.id!==id || d.role!=='target' || d.targetIndex!==2
    || d.label!=='GANGLION' || d.caste!=null || d.x!==2460 || d.floorY!==355
    || !Array.isArray(engine.enemies) || engine.enemies.filter(entry=>entry?.id===id).length!==1
    || !engine.enemies.includes(actor) || engine.ecosystemActorV131?.(id)!==actor) return false;
  const records=state.actors?.filter(record=>record.id===id);
  return records?.length===1 && records[0].role==='target' && records[0].targetIndex===2
    && records[0].caste==null && records[0].x===2460 && records[0].floorY===355;
}
export function hiveWorldGanglionPresencePass8(engine,actor) {
  if(!isHiveWorldGanglionArtOwnerPass8(engine,actor) || actor.alive!==true
    || actor.health!==110 || actor.maxHealth!==110 || actor.x!==2460 || actor.y!==265
    || actor.w!==66 || actor.h!==90 || ![-1,1].includes(actor.facing)
    || actor.windup!==0 || actor.actionPhase!==0 || actor.attacking || actor.pendingMelee
    || actor.dormant || actor.ventTransit) return false;
  return ['hurtClock','deathClock','stunClock','staggerClock','attackWindupClock','attackAnimationClock',
    'supportStunV72','jammedClock','restrainedClock','supportSlowClockV72','vx','vy']
    .every(key=>(actor[key]??0)===0);
}
/** A fixed source window removes only remote near-transparent generator
 * speckles at read time. Raw source bytes remain unchanged. No animation,
 * fit-to-hitbox, new effect, mutation, RNG, timer or load happens here. */
export function drawHiveWorldGanglionArtPass8(ctx,images,engine,actor) {
  if(!hiveWorldGanglionPresencePass8(engine,actor) || !hiveWorldGanglionArtReadyPass8(images))return false;
  const art=HIVE_WORLD_GANGLION_ART_PASS8;
  ctx.save();
  try {
    ctx.translate(actor.x+actor.w/2,actor.y+actor.h*.52);
    ctx.rotate(actor.facing<0?-.18:.18);ctx.scale(art.scale,art.scale);
    ctx.drawImage(images.get(art.imageKey),...art.sourceRect,-art.pivot[0],-art.pivot[1],art.sourceRect[2],art.sourceRect[3]);
  } finally {ctx.restore();}
  return true;
}
