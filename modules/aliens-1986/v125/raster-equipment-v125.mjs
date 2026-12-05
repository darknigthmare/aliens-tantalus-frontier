/* Existing native PNGs, attached only to admitted V114 engineering gestures
 * and real deployed-beacon records. No new inventory or simulation state. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';
import {checkExecution} from '../v114/src/engineering-v114.mjs';
import {RULES as BEACON_RULES} from '../v114/src/beacons-v114.mjs';

const ENGINEERING = new Set(['brace','cut-brace','repair-hatch']);
const finite = value => typeof value === 'number' && Number.isFinite(value);
export const WELDER_ANCHORS_V125 = Object.freeze({
  personAssetId:'ripley-interact-right', hand:Object.freeze([884,302]),
  grip:Object.freeze([500,900]), nozzle:Object.freeze([475,335]), height:21,
  sourceFacing:-1
});

export function engineeringToolSelectionV125(actor,world,session) {
  if (!session || session.status!=='active' || session.roomId!==world?.scene?.id
    || session.worlds?.[session.roomId]!==world || session.team?.[0]!==actor
    || actor.kind!=='player' || actor.id!=='ripley' || (actor.appearanceId||actor.id)!=='ripley'
    || !actor.alive || !ENGINEERING.has(session.action?.kind)) return null;
  try {if (!checkExecution(session,session.action).ok) return null;} catch {return null;}
  return WELDER_ANCHORS_V125;
}

export function placedBeaconSelectionV125(beacon,world,session) {
  if (!session || session.worlds?.[session.roomId]!==world || world?.scene?.id!==session.roomId
    || !session.beacons?.markers?.includes(beacon) || beacon.roomId!==session.roomId
    || !/^beacon-[1-9]\d*$/.test(beacon.id||'')
    || ![beacon.x,beacon.z,beacon.litAt,beacon.expiresAt,session.elapsed].every(finite)
    || beacon.litAt>session.elapsed
    || Math.abs(beacon.expiresAt-beacon.litAt-BEACON_RULES.lifetime)>1e-7) return null;
  return {id:'beacon',height:28,alpha:beacon.expiresAt>session.elapsed?1:.45};
}

export function installRasterEquipmentV125(Renderer,entries) {
  if (Renderer.prototype.rasterVersionV125===125) return Renderer;
  Object.defineProperty(Renderer.prototype,'rasterVersionV125',{value:125});
  const previousActor=Renderer.prototype.actor,stores=new WeakMap();
  const sprites=renderer=>{
    if(!stores.has(renderer))stores.set(renderer,createSpriteStoreV116(entries.filter(a=>['welder','beacon'].includes(a.id))));
    return stores.get(renderer);
  };
  function welder(renderer,actor,world,session) {
    const anchors=engineeringToolSelectionV125(actor,world,session);
    if(!anchors)return null;
    const person=renderer.rasterSpritesV116?.get(anchors.personAssetId);
    if(!person)return null; // Never attach a PNG to an unavailable character pose.
    const store=sprites(renderer),record=store.get('welder');
    if(!record)return null;
    const p=renderer.project(actor),base=person.asset,sign=(actor.facing||1)<0?-1:1;
    const personScale=101/(base.bbox[3]-base.bbox[1]);
    const hand={x:p.x+sign*(anchors.hand[0]-base.pivot[0])*personScale,
      y:p.y+(anchors.hand[1]-base.pivot[1])*personScale};
    const flip=sign!==anchors.sourceFacing,toolScale=anchors.height/(record.asset.bbox[3]-record.asset.bbox[1]);
    const nozzle={x:hand.x+(flip?-1:1)*(anchors.nozzle[0]-anchors.grip[0])*toolScale,
      y:hand.y+(anchors.nozzle[1]-anchors.grip[1])*toolScale};
    return {store,anchors,hand,flip,nozzle};
  }
  Renderer.prototype.actor=function(actor,world) {
    const result=previousActor.call(this,actor,world),tool=welder(this,actor,world,this.session);
    if(tool)tool.store.draw(this.c,'welder',{x:tool.hand.x,y:tool.hand.y,
      height:tool.anchors.height,pivot:tool.anchors.grip,flip:tool.flip});
    return result;
  };
  Renderer.prototype.rasterEngineeringOriginV125=function(actor,world,session) {
    return welder(this,actor,world,session)?.nozzle||null;
  };
  Renderer.prototype.rasterBeaconBodyV125=function(beacon,world,session) {
    const selection=placedBeaconSelectionV125(beacon,world,session);
    if(!selection)return false;
    const p=this.project(beacon);
    return sprites(this).draw(this.c,selection.id,{x:p.x,y:p.y,height:selection.height,alpha:selection.alpha});
  };
  Renderer.prototype.rasterEquipmentStatusV125=function(){return sprites(this).status();};
  return Renderer;
}
