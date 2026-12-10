const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const finite=Number.isFinite;
const near=(a,b)=>Math.abs(a-b)<1e-6;
export const HUB_DECOR_SMALL_FURNITURE_ASSETS_V195=freeze([
  {id:'small-furniture',path:'/assets/openai/hub/fidelity-v195/small-furniture.png',width:2172,height:724,
    bytes:1005635,sha256:'8afc0bf0f1fc5ab8320745557403ae6027d70589856a8f074b9f032eb859d336',exact:false,canonExact:false}
]);

/** These are original Tantalus designs. Only material language is informed by
 * the published references; no named film/game prop identity is asserted.
 * Fractional source padding preserves an exact native width without changing
 * the source aspect. It is transparent gutter, not a rescaled physical part. */
function makeCell(id,roomId,role,width,centerX,sourceTop,sourceHeight,footPixelY,surfacePixelY){
  const gap=footPixelY-surfacePixelY,scale=22/gap,sourceWidth=width/scale;
  const source={x:centerX-sourceWidth/2,y:sourceTop,w:sourceWidth,h:sourceHeight};
  return{id,roomId,role,width,rawHeight:32,physicalHeight:22,source,footSourceY:footPixelY-sourceTop,
    globalFootPixelY:footPixelY,globalSurfacePixelY:surfacePixelY,
    surface:{x:3/scale,y:surfacePixelY-sourceTop,w:(width-6)/scale,h:1},
    projection:'strict-side-elevation',exact:false,canonExact:false,sourceStatus:'original-Tantalus-small-furniture;material-reference-only'};
}
export const HUB_DECOR_SMALL_FURNITURE_V195=freeze({schema:195,exact:false,canonExact:false,cells:{
  'crew-bedside-table':makeCell('crew-bedside-table','crew-quarters','crew-bedside-table',28,296,194,387,578,200),
  'private-reading-table':makeCell('private-reading-table','personal-refuge','private-reading-table',42,1086,82,526,603,91),
  'personal-stories':makeCell('personal-stories','personal-refuge','personal-stories',25.358490566037734,1878,197,384,578,201)
}});

export function getHubDecorSmallFurnitureCellV195(role){
  return Object.hasOwn(HUB_DECOR_SMALL_FURNITURE_V195.cells,role)?HUB_DECOR_SMALL_FURNITURE_V195.cells[role]:null;
}
export function getHubDecorSmallFurniturePlacementV195(entry,{roomId=null}={}){
  const c=getHubDecorSmallFurnitureCellV195(entry?.role);
  if(!c||entry.kind!=='stool'||roomId&&roomId!==c.roomId||entry.support!=='rear-floor'||entry.projectionDxPerY>0)return null;
  const {x,y,w,h}=entry;
  if(![x,y,w,h].every(finite)||!near(w,c.width)||!near(h,c.rawHeight))return null;
  const foot=entry.contactYV139??y+h,surfaceY=y+10;
  if(!near(foot,y+h)||!near(foot-surfaceY,22))return null;
  const scale=(foot-surfaceY)/(c.footSourceY-c.surface.y);
  if(!(scale>0&&scale<=1)||!near(c.source.w*scale,w))return null;
  const bounds={x,y:foot-c.footSourceY*scale,w,h:c.source.h*scale};
  const surface={x:x+c.surface.x*scale,y:bounds.y+c.surface.y*scale,w:c.surface.w*scale,h:c.surface.h*scale};
  if(!near(surface.y,surfaceY)||!near(surface.x,x+3)||!near(surface.w,w-6))return null;
  return{cellId:c.id,roomId:c.roomId,role:c.role,source:{...c.source},bounds,scale,footY:foot,surface,
    nativeBounds:{x,y,w,h},exact:false,canonExact:false,sourceStatus:c.sourceStatus,collidable:false,interactive:false};
}

export function drawHubDecorSmallFurnitureV195(ctx,images,entry,options={}){
  const p=getHubDecorSmallFurniturePlacementV195(entry,options),a=HUB_DECOR_SMALL_FURNITURE_ASSETS_V195[0],image=p&&images?.get?.(a.path);
  if(!ctx||!p||!image?.complete||image.naturalWidth!==a.width||image.naturalHeight!==a.height)return null;
  const s=p.source,b=p.bounds;ctx.save();
  try{
    const raw=p.nativeBounds;ctx.beginPath();ctx.rect(raw.x,raw.y,raw.w,raw.h);ctx.clip();
    ctx.drawImage(options.resolveDrawable?options.resolveDrawable(image):image,s.x,s.y,s.w,s.h,b.x,b.y,b.w,b.h);
  }finally{ctx.restore();}
  return{...p,asset:a.path,status:'painted-original-small-furniture-with-native-602-surface'};
}
