const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const valid=b=>b&&['x','y','w','h'].every(key=>Number.isFinite(b[key]))&&b.w>0&&b.h>0;
const near=(a,b)=>Math.abs(a-b)<1e-7;

export const HUB_DECOR_CRYO_ASSETS_V194=freeze([
  {id:'furnishings-cryo-open',path:'/assets/openai/hub/fidelity-v194/furnishings-cryo-open.png',width:2172,height:724,
    bytes:829641,sha256:'10231dd3c5f3474fdb7a231cd394f5a38181e14ae76768890c2cd01e024878b8',exact:false}
]);

/** Image anchors are measured/admitted coordinates on the generated original,
 * not a claim that the source artist supplied canonical engineering dimensions.
 * The native adult-clearance target110px supplies its physical world scale. */
export const HUB_DECOR_CRYO_V194=freeze({
  schema:194,exact:false,asset:HUB_DECOR_CRYO_ASSETS_V194[0].path,
  body:{source:{x:544,y:307,w:1584,h:337},footSourceY:334,
    usefulSurfaceSource:{x:102,y:168,w:1380,h:4,kind:'mattress'},
    interiorSource:{x:102,y:75,w:1380,h:140,kind:'visible-padded-interior'},
    hoodHinge:{x:1556,y:103}},
  hood:{source:{x:56,y:135,w:339,h:501},hinge:{x:162,y:477},tip:{x:307,y:14},
    coverageOfMattress:.95,mirrored:true,opacity:.42,collidable:false,interactive:false,
    pose:'raised-about-head-hinge;orientation-and-opening-angle-reconstructed'},
  referencePages:['https://pogop.artstation.com/projects/Ze1zN'],
  sourceStatus:'Liam-Tart-Torrens-cryobeds-visible-design;frontal-open-variant-reconstruction',
  geometryPolicy:'admit-mattress-instead-of-legacy-canopy-collision-top'
});

/** Explicit expected admission delta for browser/native physics review. This
 * is one intentional prop correction, not a global claim that all geometry
 * remains unchanged. The interaction envelope can retain the legacy access
 * rectangle while its physical support becomes the actual mattress. */
export const HUB_DECOR_CRYO_BLUEPRINT_V194=freeze({
  roomId:'cryo-bay',worldCenterX:4720,visualCenterX:4718,footY:624,adultClearanceLength:110,openClearanceHeight:37.46376811594203,
  before:{renderBounds:{x:4631.920289855072,y:535.5217391304348,w:176.15942028985506,h:88.47826086956522},
    collider:{x:4631.920289855072,y:535.5217391304348,w:176.15942028985506,h:88.47826086956525},
    usefulSurface:null},
  after:{renderBounds:{x:4654.869565217391,y:597.3768115942029,w:126.26086956521738,h:26.862318840579707},
    collider:{x:4663,y:610.768115942029,w:110,h:13.231884057971001},
    mattress:{x:4663,y:610.768115942029,w:110,h:0.3188405797101449}},
  retainedInteractionBounds:{x:4583.920289855072,y:503.52173913043475,w:272.15942028985506,h:152.47826086956525},
  retained:['room-and-capsule-IDs','world-center','floor624','adult-clearance110','wake-station','native-onboarding-E-actions','save-schema52'],
  changed:['one-prop-opaque-silhouette','one-way-physical-top-from-old-canopy-to-visible-mattress','nonphysical-raised-hood-presentation'],
  exact:false
});

/** Consumed as artCell by the native placement factory ONLY for cryo-bay.
 * Source and actor-clearance fitting therefore produce a real mattress top,
 * instead of retaining the top of the obsolete large closed canopy. */
export function getHubDecorOpenCryoCellV194(){
  const b=HUB_DECOR_CRYO_V194.body;
  return freeze({id:'torrens-open-cryobed-side-v194',asset:HUB_DECOR_CRYO_V194.asset,source:{...b.source},footSourceY:b.footSourceY,
    usefulSurfaceSource:{...b.usefulSurfaceSource},interiorSource:{...b.interiorSource},
    occupiedSource:[{...b.interiorSource}],projection:'strict-side-elevation',exact:false,
    openClearanceHeight:37.46376811594203,visualCenterOffsetX:-2,retainNativeAccess:true,
    sourceStatus:HUB_DECOR_CRYO_V194.sourceStatus});
}

export function getHubDecorOpenCryoPresentationV194(placement){
  const cell=getHubDecorOpenCryoCellV194(),b=placement?.renderBounds,foot=placement?.opaqueFoot?.y;
  if(placement?.roomId!=='cryo-bay'||placement.cellId!==cell.id||!valid(b)||!Number.isFinite(foot)||!placement.usefulSurface)return null;
  const scale=b.w/cell.source.w;
  if(!(scale>0&&scale<=1)||!near(b.h,cell.source.h*scale)||!near(b.y+cell.footSourceY*scale,foot))return null;
  const nativeSurface=placement.usefulSurface.bounds,s=cell.usefulSurfaceSource;
  const mattress={x:b.x+s.x*scale,y:b.y+s.y*scale,w:s.w*scale,h:s.h*scale};
  if(!valid(nativeSurface)||!['x','y','w','h'].every(key=>near(mattress[key],nativeSurface[key]))||!near(placement.usefulSurface.supportY,mattress.y))return null;
  for(const collider of placement.colliders||[]){
    if(collider.collisionMode==='one-way-top'&&(!near(collider.y,mattress.y)||collider.x<mattress.x-1e-7||collider.x+collider.w>mattress.x+mattress.w+1e-7))return null;
  }
  const bodyHinge=HUB_DECOR_CRYO_V194.body.hoodHinge,h=HUB_DECOR_CRYO_V194.hood;
  const hinge={x:b.x+bodyHinge.x*scale,y:b.y+bodyHinge.y*scale};
  const sourceLength=Math.hypot(h.tip.x-h.hinge.x,h.tip.y-h.hinge.y),hoodScale=mattress.w*h.coverageOfMattress/sourceLength;
  const hoodBounds={x:hinge.x-(h.mirrored?h.source.w-h.hinge.x:h.hinge.x)*hoodScale,
    y:hinge.y-h.hinge.y*hoodScale,w:h.source.w*hoodScale,h:h.source.h*hoodScale};
  return{roomId:'cryo-bay',cellId:cell.id,asset:cell.asset,body:{source:{...cell.source},bounds:{...b},scale},
    footY:foot,mattress,interior:placement.interiorBounds&&{...placement.interiorBounds},
    hood:{source:{...h.source},bounds:hoodBounds,scale:hoodScale,hinge,sourceHinge:{...h.hinge},sourceTip:{...h.tip},
      mirrored:h.mirrored,opacity:h.opacity,collidable:false,interactive:false},
    exact:false,geometryPolicy:HUB_DECOR_CRYO_V194.geometryPolicy};
}

/** Opaque bed and translucent nonphysical hood are independent whole sprites.
 * Both remain isotropic. The hood is sized by its actual hinge-to-tip length,
 * so a generated atlas packing size cannot become an arbitrary world scale.
 * Phase allows a host to place the hood behind actors or another native stage. */
export function drawHubDecorOpenCryoV194(ctx,images,placement,{phase='all',resolveDrawable=image=>image}={}){
  const plan=getHubDecorOpenCryoPresentationV194(placement),a=HUB_DECOR_CRYO_ASSETS_V194[0],image=plan&&images?.get?.(a.path);
  if(!ctx||!plan||!image?.complete||image.naturalWidth!==a.width||image.naturalHeight!==a.height||!['all','body','hood'].includes(phase))return null;
  const paints=[];ctx.save();
  try{
    if(phase==='all'||phase==='hood'){
      const{source:s,bounds:b,mirrored,opacity}=plan.hood;
      ctx.save();try{
        ctx.globalAlpha*=opacity;
        if(mirrored){ctx.translate(b.x+b.w,b.y);ctx.scale(-1,1);ctx.drawImage(resolveDrawable(image),s.x,s.y,s.w,s.h,0,0,b.w,b.h);}
        else ctx.drawImage(resolveDrawable(image),s.x,s.y,s.w,s.h,b.x,b.y,b.w,b.h);
      }finally{ctx.restore();}
      paints.push('hood');
    }
    if(phase==='all'||phase==='body'){
      const{source:s,bounds:b}=plan.body;ctx.drawImage(resolveDrawable(image),s.x,s.y,s.w,s.h,b.x,b.y,b.w,b.h);paints.push('body');
    }
  }finally{ctx.restore();}
  return{...plan,phase,paints,status:'painted-reconstructed-open-Torrens-cryobed'};
}
