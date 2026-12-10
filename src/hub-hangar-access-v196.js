import { DROPSHIP_HANGAR_ART_V55 } from './hub-art-runtime-v55.js';
import { getHubDecorMachineryPlanV195 } from './hub-decor-machinery-v195.js';
/** The control cabin stands on the real upper catwalk316. Its historical
 * floor-height E rectangle was a remote trigger with no visible console.
 * Keep actor/action/horizontal approach; bound its height to the real cabin.
 */
export function getHubHangarBoothAccessV196(room,actor){
  if(room?.id!=='dropship-hangar'||actor?.id!==DROPSHIP_HANGAR_ART_V55.controlBooth.id)return null;
  if(![actor.renderBounds,actor.interactionBounds].every(b=>b&&['x','y','w','h'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.h>0))return null;
  const xStart=Number.isFinite(room.xStart)?room.xStart:0,b={...actor.renderBounds,x:xStart+actor.renderBounds.x};
  const art=getHubDecorMachineryPlanV195(actor,{kind:'booth',bounds:b,supportY:316});
  if(!art)return null;
  const old=actor.interactionBounds,interactionBounds={x:xStart+old.x,y:art.target.y-12,w:old.w,h:316+16-(art.target.y-12)};
  return{schema:196,actorId:actor.id,roomId:room.id,action:actor.action,renderBounds:{...art.target},interactionBounds,
    supportId:'hangar-observation',supportY:316,access:'native-upper-catwalk',colliders:[],collisionSegments:[],
    projection:'strict-side',savedFieldsChanged:false,sourceStatus:'native-control-cabin-access-bound-to-real-support'};
}

/** Cabin controls require an actor actually supported by its operating deck.
 * A jump beneath the cabin or a ladder pose must not act as a remote control.
 * Native depth and NPC priorities remain with their existing controllers. */
export function canUseHubHangarBoothV196(room,actor,player){
  const access=getHubHangarBoothAccessV196(room,actor);
  return Boolean(access&&player?.grounded&&!player.climbing&&Number.isFinite(player.y)&&Number.isFinite(player.h)
    &&Math.abs(player.y+player.h-access.supportY)<=2);
}
