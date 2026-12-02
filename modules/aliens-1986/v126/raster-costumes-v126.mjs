/* Two static costume states. Room identity, native actor identity and the real
 * arsenal remain authoritative; this module never changes simulation state. */
const HIVE_ROOMS=new Set(['v114-processor-gallery','v114-hive-cocoons','v114-queen-nursery']);
export function costumeSelectionV126(actor,world,session,{moving=false}={}) {
  if(!actor || !session || session.worlds?.[session.roomId]!==world ||
    world?.scene?.id!==session.roomId || !world.actors?.includes(actor) ||
    !session.team?.includes(actor) || actor.roomId!==session.roomId ||
    actor.alive!==true || actor.hp!==100 || actor.recruited!==true ||
    actor.phase!=='idle' || actor.clock>0 || actor.hurt>0 || actor.invulnerable>0 ||
    actor.reload>0 || actor.reloading || actor.aim || actor.walking ||
    actor.route?.length || moving || session.action || session.transition ||
    actor.order==='cover' || session.tactics?.posts?.[actor.id]) return null;
  if(actor.id==='newt' && (actor.appearanceId||actor.id)==='newt' &&
    actor.kind==='escort' && actor.role==='child' && session.roomId==='v114-colony-drain')
    return 'newt-drain';
  if(actor===session.team[0] && actor.id==='ripley' &&
    (actor.appearanceId||actor.id)==='ripley' && actor.kind==='player' &&
    session.mode==='inspection' && HIVE_ROOMS.has(session.roomId) &&
    session.arsenal?.selected?.[actor.id]==='pulse')
    return 'ripley-hive-pulse-idle-right';
  return null;
}
export function installRasterCostumesV126(Renderer) {
  if(Renderer.prototype.rasterVersionV126===126)return Renderer;
  const inherited=Renderer.prototype.rasterHumanAssetIdV126;
  Object.defineProperty(Renderer.prototype,'rasterVersionV126',{value:126});
  Renderer.prototype.rasterHumanAssetIdV126=function(actor,world,store,options){
    const id=costumeSelectionV126(actor,world,this.session,options);
    // Request through the same bounded V116 cache. A pending, missing, failed or
    // dimension-invalid PNG delegates to the original human selection.
    return id && store.get(id)?id:inherited?.call(this,actor,world,store,options)||null;
  };
  return Renderer;
}
