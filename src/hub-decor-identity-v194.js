import { HUB_DECOR_WALL_ASSETS_V194 } from './hub-decor-walls-v194.js';
import { HUB_PROP_ATLAS_V136 } from './hub-prop-atlas-v136.js';
import { HUB_FURNITURE_ATLAS_V139 } from './hub-furniture-atlas-v139.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const rect = (x,y,w,h) => ({x,y,w,h});
const valid = b => b && ['x','y','w','h'].every(key=>Number.isFinite(b[key])) && b.w>0 && b.h>0;
const mainWall = HUB_DECOR_WALL_ASSETS_V194.find(a=>a.id==='torrens-walls');
const servicesWall = HUB_DECOR_WALL_ASSETS_V194.find(a=>a.id==='sevastopol-services');

/** These reuse admitted originals. A cropped complete monitor/cabinet remains
 * a physical object, never a stretched photograph used to fill the whole bay.
 * Legacy tools, dishes and hygiene keep their appropriate project prop rather
 * than acquiring an unrelated CRT or a supposed canonical medical design. */
export const HUB_DECOR_IDENTITY_ASSETS_V194 = freeze([
  {...mainWall}, {...servicesWall},
  {id:'retained-service-props',path:HUB_PROP_ATLAS_V136.asset,width:HUB_PROP_ATLAS_V136.width,
    height:HUB_PROP_ATLAS_V136.height,sha256:HUB_PROP_ATLAS_V136.sha256,exact:false},
  {id:'retained-furniture-props',path:HUB_FURNITURE_ATLAS_V139.asset,width:HUB_FURNITURE_ATLAS_V139.width,
    height:HUB_FURNITURE_ATLAS_V139.height,sha256:HUB_FURNITURE_ATLAS_V139.sha256,exact:false}
]);

export const HUB_DECOR_IDENTITY_V194 = freeze({
  schema:194,exact:false,interactive:false,collidable:false,
  cells:{
    'torrens-crt':{id:'torrens-crt',assetId:mainWall.id,source:rect(393,58,136,88),screen:rect(21,15,88,41),maximumHeight:62,
      reference:'liam-tart-cryowalls-01',sourceStatus:'production-reference-monitor-frontal-reconstruction'},
    'torrens-closed-cabinet':{id:'torrens-closed-cabinet',assetId:mainWall.id,source:rect(393,609,134,109),maximumHeight:76,
      reference:'liam-tart-cryowalls-01',sourceStatus:'production-reference-closed-cabinet-frontal-reconstruction'},
    'sevastopol-service-bay':{id:'sevastopol-service-bay',assetId:servicesWall.id,source:rect(110,243,1031,844),maximumHeight:88,
      reference:'tunde-glover-scrapbook-02',sourceStatus:'production-reference-closed-services-bay-frontal-reconstruction'},
    'retained-tool-board':{id:'retained-tool-board',assetId:'retained-service-props',source:{...HUB_PROP_ATLAS_V136.cells['tool-board'].source},maximumHeight:76,
      reference:'retained-project-service-prop-v139',sourceStatus:'retained-appropriate-project-tool-board;franchise-identity-unverified'},
    'retained-galley-rack':{id:'retained-galley-rack',assetId:'retained-service-props',source:{...HUB_PROP_ATLAS_V136.cells['galley-rack'].source},maximumHeight:68,
      reference:'retained-project-service-prop-v139',sourceStatus:'retained-appropriate-project-tableware;franchise-identity-unverified'},
    'retained-handwash':{id:'retained-handwash',assetId:'retained-furniture-props',source:{...HUB_FURNITURE_ATLAS_V139.cells['wall-handwash'].source},maximumHeight:66,
      reference:'retained-project-furniture-v139',sourceStatus:'retained-appropriate-project-wall-handwash;franchise-identity-unverified'}
  },
  types:{
    'planning-board':{cell:'torrens-crt',preferredCount:1,nativeScreen:true},
    communications:{cell:'torrens-crt',preferredCount:2,nativeScreen:true},
    diagnostics:{cell:'torrens-crt',preferredCount:2,nativeScreen:true},
    'compute-rack':{cell:'torrens-crt',preferredCount:2,nativeScreen:true},
    'sealed-observation':{cell:'torrens-crt',preferredCount:1,nativeScreen:true},
    'personal-storage':{cell:'torrens-closed-cabinet',preferredCount:2},
    'sterile-storage':{cell:'torrens-closed-cabinet',preferredCount:2},
    'sample-storage':{cell:'torrens-closed-cabinet',preferredCount:2},
    'freight-storage':{cell:'torrens-closed-cabinet',preferredCount:2},
    records:{cell:'torrens-closed-cabinet',preferredCount:2},
    'cold-storage':{cell:'torrens-closed-cabinet',preferredCount:2},
    'secured-rack':{cell:'torrens-closed-cabinet',preferredCount:2},
    manifold:{cell:'sevastopol-service-bay',preferredCount:1},
    'engine-manifold':{cell:'sevastopol-service-bay',preferredCount:1},
    'water-treatment':{cell:'sevastopol-service-bay',preferredCount:1},
    'air-filters':{cell:'sevastopol-service-bay',preferredCount:1},
    'power-bus':{cell:'sevastopol-service-bay',preferredCount:1},
    'cable-distribution':{cell:'sevastopol-service-bay',preferredCount:1},
    'serving-hatch':{cell:'retained-galley-rack',preferredCount:1},
    'tool-board':{cell:'retained-tool-board',preferredCount:1},
    'wash-station':{cell:'retained-handwash',preferredCount:2}
  }
});

export function getHubDecorIdentityPlanV194(model) {
  // Exterior is deliberately not in the type map: apertures, parallax and sky
  // have a separate exact native path and may not turn into a black monitor.
  const definition=model&&HUB_DECOR_IDENTITY_V194.types[model.type],b=model?.bounds;
  if(!definition||!valid(b))return null;
  const cell=HUB_DECOR_IDENTITY_V194.cells[definition.cell];
  const height=Math.min(cell.maximumHeight,b.h-12),gap=12;
  if(!(height>0))return null;
  let scale=Math.min(1,height/cell.source.h,(b.w-12)/cell.source.w);
  let count=Math.min(definition.preferredCount,Math.max(1,Math.floor((b.w-12+gap)/(cell.source.w*scale+gap))));
  if(count<1)return null;
  const w=cell.source.w*scale,h=cell.source.h*scale,total=count*w+(count-1)*gap;
  const x=b.x+(b.w-total)/2,y=b.y+(b.h-h)/2;
  const units=Array.from({length:count},(_,index)=>{
    const target=rect(x+index*(w+gap),y,w,h),screen=cell.screen;
    return{source:{...cell.source},target,scale,
      ...(definition.nativeScreen?{contentBounds:rect(target.x+screen.x*scale,target.y+screen.y*scale,screen.w*scale,screen.h*scale)}:{})};
  });
  const asset=HUB_DECOR_IDENTITY_ASSETS_V194.find(a=>a.id===cell.assetId);
  return{roomId:model.roomId,type:model.type,system:model.system,cellId:cell.id,asset:{...asset},reference:cell.reference,
    sourceStatus:cell.sourceStatus,units,nativeBounds:{...b},nativeFrame:model.frame&&{...model.frame},
    contentBounds:units.filter(u=>u.contentBounds).map(u=>({...u.contentBounds})),
    exact:false,interactive:false,collidable:false,physicalGeometryChanged:false};
}

/** The host paints native live controls after this housing, clipped into its
 * measured screen. A missing original returns null before any mutation or
 * paint, so the complete historical frame/content remains available. */
export function paintHubDecorIdentityV194(ctx,images,model,{resolveDrawable=image=>image}={}) {
  const plan=getHubDecorIdentityPlanV194(model),image=plan&&images?.get?.(plan.asset.path);
  if(!ctx||!plan||!image?.complete||image.naturalWidth!==plan.asset.width||image.naturalHeight!==plan.asset.height)return null;
  ctx.save();
  try{
    ctx.beginPath();const b=plan.nativeBounds;ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();
    for(const unit of plan.units){const s=unit.source,t=unit.target;ctx.drawImage(resolveDrawable(image),s.x,s.y,s.w,s.h,t.x,t.y,t.w,t.h);}
  }finally{ctx.restore();}
  return{...plan,handled:true,status:'painted-reference-housing;native-model-and-signs-preserved'};
}
