import { getHubCompartmentShellPlanV138, getHubCompartmentWallTilesV138, subtractHubShellAperturesV138 } from './hub-compartment-shell-v138.js';
import { getHubRoomIdentityPlanV137 } from './hub-room-identity-v137.js';
import { HUB_DECOR_WALLS_V194, HUB_DECOR_WALL_ASSETS_V194 } from './hub-decor-walls-v194.js';
import { HUB_DECOR_SURFACE_ASSETS_V194 } from './hub-decor-surfaces-v194.js';

export const HUB_DECOR_ENVELOPE_ASSETS_V195 = Object.freeze([Object.freeze({ id:'habitat-lining',
  path:'/assets/openai/hub/fidelity-v195/habitat-lining.png',width:1774,height:887,bytes:2404559,
  sha256:'6bd006c438b01a59451b5b461dd47774a220e74ff4922b5d57f482f82d461ca5',exact:false })]);
const habitat = (id,source,backing) => ({id,source,backing,architecturalHeight:190,
  asset:HUB_DECOR_ENVELOPE_ASSETS_V195[0],exact:false,projection:'orthographic-wall-elevation',
  sourceStatus:'Tunde-Glover-published-Torrens-lining;frontal-reconstruction'});
const brown=habitat('torrens-padded-brown',{x:32,y:46,w:832,h:800},'#473b2c');
const ivory=habitat('torrens-padded-ivory',{x:913,y:46,w:830,h:800},'#66695b');
const brownRooms=new Set(['crew-quarters','personal-refuge','frontier-civil-counter']);
const ivoryRooms=new Set(['bridge','flight-control-cockpit','mess','galley-service','animal-care']);
const serviceRooms=new Set(['dropship-hangar','proving-ground']);
export function getHubDecorEnvelopeMaterialV195(room){
  const id=typeof room==='string'?room:room?.id;
  if(brownRooms.has(id))return brown;
  if(ivoryRooms.has(id))return ivory;
  if(serviceRooms.has(id)){const cell=HUB_DECOR_WALLS_V194['sevastopol-service'];
    return {...cell,asset:HUB_DECOR_WALL_ASSETS_V194.find(a=>a.id===cell.assetId)};}
  return null;
}
export function getHubDecorEnvelopePlanV195(room,cameraX=0,options={}){
  const cell=getHubDecorEnvelopeMaterialV195(room),plan=cell&&getHubCompartmentShellPlanV138(room,cameraX,options);
  if(!plan)return null;
  const identity=getHubRoomIdentityPlanV137(room,cameraX,options);
  const apertures=[...plan.apertures,...(identity?.type==='exterior'&&identity.bounds?[identity.bounds]:[])];
  return {...plan,apertures,paintRegions:subtractHubShellAperturesV138(plan.bounds,apertures),material:cell.id,
    materialVersion:195,materialScale:cell.architecturalHeight/cell.source.h,cell,
    sourceStatus:cell.sourceStatus,exact:false};
}
export function paintHubDecorEnvelopeV195(ctx,images,room,cameraX=0,options={}){
  const plan=getHubDecorEnvelopePlanV195(room,cameraX,options),cell=plan?.cell,image=cell&&images?.get?.(cell.asset.path);
  if(!ctx||!image?.complete||image.naturalWidth!==cell.asset.width||image.naturalHeight!==cell.asset.height)return null;
  const tiles=getHubCompartmentWallTilesV138(image,cell.source,plan.wallBounds,{drift:plan.layers[0].drift,scale:plan.materialScale,holes:plan.apertures});
  ctx.save();try{
    ctx.beginPath();for(const r of plan.paintRegions)ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
    ctx.fillStyle=cell.backing;for(const r of plan.paintRegions)ctx.fillRect(r.x,r.y,r.w,r.h);
    for(const {source:s,target:t}of tiles)ctx.drawImage(image,s.x,s.y,s.w,s.h,t.x,t.y,t.w,t.h);
  }finally{ctx.restore();}
  const {cell:unused,...receipt}=plan;
  return {...receipt,handled:true,asset:cell.asset.path,nativeReady:tiles.length>0,nativeTiles:tiles,
    moduleWidth:cell.source.w*plan.materialScale,solidBacking:cell.backing,imageStatus:'loaded-and-painted',physicalGeometryChanged:false};
}

/** A material sample follows the existing structural face. No front-facing
 * door or equipment silhouette is squeezed into a transverse cross-section. */
export function paintHubDecorMetalV195(ctx,images,{bounds,polygon=null,role='steel-face'}={}){
  let b=bounds;
  if(polygon?.length){const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);b={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};}
  if(!ctx||!b||!(b.w>0&&b.h>0))return null;
  const asset=HUB_DECOR_SURFACE_ASSETS_V194.find(a=>a.id==='floor-kit'),image=images?.get?.(asset.path);
  if(!image?.complete||image.naturalWidth!==asset.width||image.naturalHeight!==asset.height)return null;
  // Unmarked central grey service plate: no false grating, doorway or label.
  const source={x:174,y:659,w:330,h:194},scale=.18,tiles=getHubCompartmentWallTilesV138(image,source,b,{scale});
  ctx.save();try{ctx.beginPath();if(polygon){polygon.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}else ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();
    for(const {source:s,target:t}of tiles)ctx.drawImage(image,s.x,s.y,s.w,s.h,t.x,t.y,t.w,t.h);
  }finally{ctx.restore();}
  return{role,bounds:{...b},polygon:polygon?.map(p=>[...p])||null,asset:asset.path,source,scale,exact:false,geometryPreserved:true};
}

/** Paint inside the opening before the native rails, controls and animated
 * leaves. The original source aperture and travel remain authoritative. */
export function paintHubDecorElevatorCabinV195(ctx,images,model){
  const b=model?.opening,cell=ivory,image=images?.get?.(cell.asset.path);
  if(!ctx||!b||!image?.complete||image.naturalWidth!==cell.asset.width||image.naturalHeight!==cell.asset.height)return null;
  const scale=110/cell.source.h,tiles=getHubCompartmentWallTilesV138(image,cell.source,b,{scale});
  ctx.save();try{ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();ctx.fillStyle=cell.backing;ctx.fillRect(b.x,b.y,b.w,b.h);
    for(const {source:s,target:t}of tiles)ctx.drawImage(image,s.x,s.y,s.w,s.h,t.x,t.y,t.w,t.h);
  }finally{ctx.restore();}
  return{role:'elevator-rear-lining',asset:cell.asset.path,bounds:{...b},scale,geometryPreserved:true,exact:false};
}
