/* Existing PNGs, real field-care action and the existing motion-detector HUD.
 * No held-weapon pose, telemetry, inventory item or simulation state is added. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';
import {checkExecution,RULES} from '../v114/src/logistics-v114.mjs';
import {OPERATION_ROOMS} from '../v114/src/operation-scenes-v114.mjs';
import * as S from '../v114/src/spatial-core-v108.mjs';
function nativeOperator(world,session){
 const p=session?.team?.[0];
 return session?.mode==='operation'&&session.status==='active'&&session.paused===false&&
  OPERATION_ROOMS.includes(session.roomId)&&session.worlds?.[session.roomId]===world&&
  world?.scene?.id===session.roomId&&world.actors.includes(p)&&p?.id==='ripley'&&
  (p.appearanceId||p.id)==='ripley'&&p.kind==='player'&&p.alive===true&&p.hp>0&&p.roomId===session.roomId?p:null;
}
export function medicalKitSelectionV128(world,session){
 const p=nativeOperator(world,session),a=session?.action;
 if(!p||a?.kind!=='medical')return null;
 try{if(!checkExecution(session,a).ok)return null;}catch{return null;}
 const target=world.actors.find(t=>t.id===a.targetId);
 if(!target||!session.team.includes(target))return null;
 const mid={x:(p.x+target.x)/2,z:(p.z+target.z)/2};
 const anchors=p===target?[{x:p.x+40,z:p.z+32},{x:p.x-40,z:p.z+32}]:
  [{x:mid.x,z:Math.max(p.z,target.z)+32},{x:p.x+40,z:p.z+32},
   {x:p.x-40,z:p.z+32},{x:mid.x,z:Math.min(p.z,target.z)-32}];
 const point=anchors.find(q=>S.canStand(world,q,16)&&S.visible(world,p,q)&&S.distance(p,q)<=RULES.fieldReach&&
  world.actors.filter(t=>t.alive).every(t=>S.distance(t,q)>t.radius+16));
 return point?{id:'medical-kit',point,height:30,targetId:target.id}:null;
}
export function trackerHudSelectionV128(world,session){
 if(!nativeOperator(world,session))return null;
 const t=session.contacts?.tracker;
 if(session.contacts?.schema!==108||!t||!Number.isInteger(t.pulses)||t.pulses<0||
  !Number.isFinite(t.age)||t.age<0||t.age>20||!Number.isFinite(t.cooldown)||t.cooldown<0||t.cooldown>2.4||
  !Array.isArray(t.samples))return null;
 return {id:'m314-tracker'};
}
export function installRasterFieldEquipmentV128(Renderer,entries){
 if(Renderer.prototype.rasterVersionV128===128)return Renderer;
 Object.defineProperty(Renderer.prototype,'rasterVersionV128',{value:128});
 const stores=new WeakMap(),images=new WeakMap(),failedImages=new WeakSet(),previousPanel=Renderer.prototype.rasterDefeatPanelV127;
 const store=r=>{if(!stores.has(r))stores.set(r,createSpriteStoreV116(entries.filter(a=>['medical-kit','m314-tracker'].includes(a.id))));return stores.get(r);};
 Renderer.prototype.rasterFieldEquipmentStatusV128=function(){return store(this).status();};
 Renderer.prototype.rasterMedicalItemsV128=function(world,session){
  if(this.session!==session)return [];
  const selection=medicalKitSelectionV128(world,session),sprites=store(this);
  if(!selection||!sprites.get(selection.id))return [];
  return [{z:selection.point.z,fn:()=>{const p=this.project(selection.point);sprites.draw(this.c,selection.id,{x:p.x,y:p.y,height:selection.height});}}];
 };
 Renderer.prototype.rasterTrackerV128=function(canvas,session){
  const doc=globalThis.document,world=session?.worlds?.[session.roomId];
  const admitted=doc&&canvas&&this.session===session&&canvas===doc.getElementById('tracker')&&
    canvas?.parentElement===doc.getElementById('contactbar')&&trackerHudSelectionV128(world,session);
  let image=images.get(this);
  if(!admitted){if(image)image.hidden=true;return false;}
  if(image&&failedImages.has(image)){image.hidden=true;return false;}
  const record=store(this).get('m314-tracker');
  if(!record){if(image)image.hidden=true;return false;}
  if(!image){
   image=doc.createElement('img');image.id='tracker-device-v128';image.alt='Détecteur de mouvement M314';
   image.width=44;image.height=44;image.style.cssText='width:44px;height:44px;flex:0 0 44px;object-fit:contain';
   image.onerror=()=>{failedImages.add(image);image.hidden=true;};
   image.onload=()=>{if(image.naturalWidth!==record.asset.width||image.naturalHeight!==record.asset.height)failedImages.add(image);image.hidden=failedImages.has(image)||!trackerHudSelectionV128(this.session?.worlds?.[this.session?.roomId],this.session);};
   image.src=record.image.src;canvas.parentElement.insertBefore(image,canvas);images.set(this,image);
  }
  image.hidden=!(image.complete&&image.naturalWidth===record.asset.width&&image.naturalHeight===record.asset.height&&!failedImages.has(image));return !image.hidden;
 };
 Renderer.prototype.rasterDefeatPanelV127=function(name,session){
  const result=previousPanel?.call(this,name,session);
  if(name&&images.has(this))images.get(this).hidden=true;
  return result;
 };
 return Renderer;
}
