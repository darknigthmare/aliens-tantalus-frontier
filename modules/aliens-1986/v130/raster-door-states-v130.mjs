/* Two project-specific structural frame states, on the same seven admitted
 * north-wall faces. Native doors, damage, reinforcement and saves remain V114. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';
import {DOOR_FRAME_CONSUMERS_V129,doorFrameGeometryV129} from '../v129/raster-door-frames-v129.mjs';
import {exitsFor} from '../v114/src/operation-scenes-v114.mjs';
import {hatchBox} from '../v114/src/contact-v114.mjs';

export const DOOR_STATE_IDS_V130=Object.freeze(['door-frame-damaged','door-frame-reinforced']);
export function doorStateSelectionV130(box,state,world,session){
 if(session?.mode!=='operation'||!['active','failed','complete'].includes(session.status)||
  session.worlds?.[session.roomId]!==world||world?.scene?.id!==session.roomId||
  session.contacts?.schema!==108||session.engineering?.schema!==110)return null;
 const row=DOOR_FRAME_CONSUMERS_V129.find(([room,id])=>room===session.roomId&&box?.id==='hatch:'+id);
 if(!row)return null;
 const exit=exitsFor(session.roomId).find(e=>e.id===row[1]),canonical=exit&&hatchBox(exit);
 if(!canonical||Object.keys(box).length!==Object.keys(canonical).length||
  Object.keys(canonical).some(k=>box[k]!==canonical[k]))return null;
 const structure=session.engineering.links[exit.linkId],link=session.contacts.links?.[exit.linkId];
 const opening=session.action?.kind==='link-open'&&session.action.id===exit.id;
 if(!structure||structure.breached!==false||!Number.isInteger(structure.hp)||structure.hp<=0||structure.hp>100||
  !Number.isInteger(structure.brace)||structure.brace<0||structure.brace>72||
  typeof link?.open!=='boolean'||state?.structural!==structure||
  state.linkOpen!==link.open||state.opening!==opening)return null;
 const id=structure.brace>0&&structure.hp===100?'door-frame-reinforced':
  structure.brace===0&&structure.hp<100?'door-frame-damaged':null;
 return id?{id,exitId:exit.id,linkId:exit.linkId,box:canonical}:null;
}
export function doorStateGeometryV130(asset,box,project){
 if(!DOOR_STATE_IDS_V130.includes(asset?.id))return null;
 // Both new originals retain the V129 source canvas and measured opening.
 // Only metadata is adapted to the established projection; no pixels change.
 return doorFrameGeometryV129({...asset,id:'door-frame'},box,project);
}
export function installRasterDoorStatesV130(Renderer,entries){
 if(Renderer.prototype.rasterVersionV130===130)return Renderer;
 const inherited=Renderer.prototype.rasterHatchSurfaceV116,stores=new WeakMap(),draws=new WeakMap(),failures=new WeakSet();
 Object.defineProperty(Renderer.prototype,'rasterVersionV130',{value:130});
 const store=r=>{if(!stores.has(r))stores.set(r,createSpriteStoreV116(entries.filter(a=>DOOR_STATE_IDS_V130.includes(a.id))));return stores.get(r);};
 Renderer.prototype.rasterDoorStateStatusV130=function(){return{...store(this).status(),draws:{...(draws.get(this)||{})},frameDrawFailed:failures.has(this)};};
 Renderer.prototype.rasterHatchSurfaceV116=function(box,state){
  const result=inherited.call(this,box,state),session=this.session,world=session?.worlds?.[session.roomId];
  const selection=doorStateSelectionV130(box,state,world,session);
  if(!selection||failures.has(this))return result;
  const sprites=store(this),record=sprites.get(selection.id);
  if(!record)return result;
  const g=doorStateGeometryV130(record.asset,box,p=>this.project(p));
  if(!g)return result;
  const c=this.c,b=g.bounds,a=g.aperture;
  c.save();
  try{
   c.beginPath();c.rect(b.x,b.y,b.width,b.height);c.rect(a.x,a.y,a.width,a.height);c.clip('evenodd');
   const[l,t,r,floor]=record.asset.bbox;
   c.drawImage(record.image,l,t,r-l,floor-t,b.x,b.y,b.width,b.height);
   const counts=draws.get(this)||{};counts[selection.id]=(counts[selection.id]||0)+1;draws.set(this,counts);
  }catch{failures.add(this);}finally{c.restore();}
  return result;
 };
 return Renderer;
}
