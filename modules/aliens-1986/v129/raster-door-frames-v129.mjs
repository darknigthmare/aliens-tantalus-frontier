/* Existing Hadley frame, on north-wall native link apertures only.
 * No door, collision, action, actor, route, timing or save state is changed. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';
import {exitsFor} from '../v114/src/operation-scenes-v114.mjs';
import {hatchBox} from '../v114/src/contact-v114.mjs';
export const DOOR_FRAME_CONSUMERS_V129=Object.freeze([
 ['v106-hadley','hadley-to-mess'],['v106-medlab','medlab-to-service'],
 ['v106-medlab','medlab-to-conduit'],['v107-operations','ops-to-service'],
 ['v107-operations','ops-to-optics'],['v107-service','service-to-reserve'],
 ['v109-reserve','reserve-to-service']
].map(row=>Object.freeze(row)));
// Measured from the unchanged1024x1536 source. Alpha in this inset is0..2.
// A native aperture clip also protects every pixel of the actual passage.
export const FRAME_APERTURE_V129=Object.freeze([280,320,744,1440]);
export function doorFrameSelectionV129(box,state,world,session){
 if(!['operation','inspection'].includes(session?.mode)||!['active','failed','complete'].includes(session.status)||
  session.worlds?.[session.roomId]!==world||world?.scene?.id!==session.roomId||session.contacts?.schema!==108)return null;
 const row=DOOR_FRAME_CONSUMERS_V129.find(([room,id])=>room===session.roomId&&box?.id==='hatch:'+id);
 if(!row)return null;
 const exit=exitsFor(session.roomId).find(e=>e.id===row[1]),canonical=exit&&hatchBox(exit);
 if(!canonical||exit.x<100||exit.x>1340||exit.z>=100||Object.keys(box).length!==Object.keys(canonical).length||
  Object.keys(canonical).some(k=>box[k]!==canonical[k]))return null;
 const structure=session.engineering?.links?.[exit.linkId],link=session.contacts.links?.[exit.linkId];
 const opening=session.action?.kind==='link-open'&&session.action.id===exit.id;
 if(!structure||structure.hp!==100||structure.brace!==0||structure.breached!==false||
  typeof link?.open!=='boolean'||state?.structural!==structure||state.linkOpen!==link.open||state.opening!==opening)return null;
 return {id:'door-frame',exitId:exit.id,linkId:exit.linkId,box:canonical};
}
export function doorFrameGeometryV129(asset,box,project){
 if(asset?.id!=='door-frame'||asset.width!==1024||asset.height!==1536||!box||typeof project!=='function')return null;
 const a=project(box),b=project({x:box.x+box.w,z:box.z+box.d}),top=a.y-box.h;
 if(![a.x,a.y,b.x,b.y,top].every(Number.isFinite)||b.x<=a.x||b.y<=top)return null;
 const [l,t,r,floor]=FRAME_APERTURE_V129,scale=Math.max((b.x-a.x)/(r-l),(b.y-top)/(floor-t));
 const origin={x:(a.x+b.x)/2-(l+r)/2*scale,y:b.y-floor*scale},[bl,bt,br,bb]=asset.bbox;
 return {scale,position:{x:origin.x+asset.pivot[0]*scale,y:origin.y+asset.pivot[1]*scale},
  height:(bb-bt)*scale,bounds:{x:origin.x+bl*scale,y:origin.y+bt*scale,width:(br-bl)*scale,height:(bb-bt)*scale},
  aperture:{x:a.x-1,y:top-1,width:b.x-a.x+2,height:b.y-top+2}};
}
export function installRasterDoorFramesV129(Renderer,entries){
 if(Renderer.prototype.rasterVersionV129===129)return Renderer;
 const inherited=Renderer.prototype.rasterHatchSurfaceV116,stores=new WeakMap(),draws=new WeakMap(),drawFailures=new WeakSet();
 Object.defineProperty(Renderer.prototype,'rasterVersionV129',{value:129});
 const store=r=>{if(!stores.has(r))stores.set(r,createSpriteStoreV116(entries.filter(a=>a.id==='door-frame')));return stores.get(r);};
 Renderer.prototype.rasterDoorFrameStatusV129=function(){return {...store(this).status(),frameDraws:draws.get(this)||0,frameDrawFailed:drawFailures.has(this)};};
 Renderer.prototype.rasterHatchSurfaceV116=function(box,state){
  const result=inherited.call(this,box,state),session=this.session,world=session?.worlds?.[session.roomId];
  const selection=doorFrameSelectionV129(box,state,world,session);
  if(!selection||drawFailures.has(this))return result;
  const sprites=store(this),record=sprites.get(selection.id);
  if(!record)return result;
  const g=doorFrameGeometryV129(record.asset,box,p=>this.project(p));
  if(!g)return result;
  const c=this.c,b=g.bounds,a=g.aperture;
  c.save();
  try{
   c.beginPath();c.rect(b.x,b.y,b.width,b.height);c.rect(a.x,a.y,a.width,a.height);c.clip('evenodd');
   const [l,t,r,floor]=record.asset.bbox;
   c.drawImage(record.image,l,t,r-l,floor-t,b.x,b.y,b.width,b.height);
   draws.set(this,(draws.get(this)||0)+1);
  }catch{drawFailures.add(this);}finally{c.restore();}
  return result;
 };
 return Renderer;
}
