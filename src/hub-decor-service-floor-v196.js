import { HUB_DECOR_SURFACE_ASSETS_V194, getHubDecorSurfaceV194 } from './hub-decor-surfaces-v194.js';

const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const rect=(x,y,w,h)=>({x,y,w,h});
const valid=b=>b&&['x','y','w','h'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.h>0;

export const HUB_DECOR_SERVICE_FLOOR_ASSETS_V196=freeze([{
  id:'service-floor',path:'/assets/openai/hub/fidelity-v196/service-floor.png',width:1774,height:887,
  bytes:2475729,sha256:'b71c16cc42531df6deaa78dbb5ab4a5ca4403850ca50c4afbe2fc743816fad5f',
  exact:false,canonExact:false,authorship:'original-Tantalus-project-materials'
}]);
const current=HUB_DECOR_SERVICE_FLOOR_ASSETS_V196[0];
const industrialAsset=HUB_DECOR_SURFACE_ASSETS_V194.find(a=>a.id==='floor-kit');
const industrialSource=getHubDecorSurfaceV194('floor-service').source;
const cell=(id,asset,source,role,authorship)=>({id,asset:asset.path,source,role,authorship,
  projection:'orthographic-top-down-material',exact:false,canonExact:false});

/** These two surfaces are project designs. Published production views informed
 * their restrained material finish; neither rubber pattern nor drain layout is
 * attributed to a named canonical prop. The industrial donor stays unchanged.
 */
export const HUB_DECOR_SERVICE_FLOOR_V196=freeze({schema:196,cells:{
  habitat:cell('habitat-rubber-service-floor',current,rect(64,72,1646,320),
    'dark-molded-rubber-non-slip-habitat-deck','original-Tantalus-project-material'),
  washable:cell('washable-drained-service-floor',current,rect(64,509,1646,320),
    'sealed-washable-non-slip-deck-with-linear-drain','original-Tantalus-project-material'),
  industrial:cell('industrial-service-floor-reused-v194',industrialAsset,{...industrialSource},
    'unmarked-gray-steel-service-deck','retained-V194-project-reconstruction')
},rooms:{
  habitat:['bridge','briefing','combat-information','cryo-bay','crew-quarters','mess','sensor-array',
    'mire-archives','cctv','durandal','frontier-civil-counter','personal-refuge','flight-control-cockpit'],
  washable:['medical','science-lab','quarantine','synthetic-bay','morgue','bioforge','animal-care',
    'galley-service','sanitary-bay','water-recycling'],
  industrial:['armory','workshop','vehicle-bay','dropship-hangar','reactor','life-support',
    'arrival-airlock','logistics','proving-ground','escape-pods','engine-room','maintenance-spine']
}});
const roomId=room=>typeof room==='string'?room:room?.id||room?.roomId;
export function getHubDecorServiceFloorCellV196(room){
  const id=roomId(room),family=Object.keys(HUB_DECOR_SERVICE_FLOOR_V196.rooms)
    .find(key=>HUB_DECOR_SERVICE_FLOOR_V196.rooms[key].includes(id));
  return family?HUB_DECOR_SERVICE_FLOOR_V196.cells[family]:null;
}

/** The caller supplies the existing spatial plan. Only its rear service-floor
 * strip is skinned: rearWallBaseY..walkY, normally566..624. This is a top-down
 * surface, never a vertical wall or a replacement for the628..720 fascia.
 * Alternating horizontal reflection joins identical source edges without
 * changing original pixels. The tile origin remains fixed in world space.
 */
export function getHubDecorServiceFloorPlanV196(room,spatialPlan,{cameraX=null,width=1280}={}){
  const id=roomId(room),c=getHubDecorServiceFloorCellV196(id),p=spatialPlan,base=p?.planes?.rearWallBaseY,
    foot=p?.planes?.walkY,mode=p?.floorMode,dx=p?.projection?.dxPerY;
  if(!c||p?.id!==id||!valid(p?.bounds)||!Number.isFinite(base)||!Number.isFinite(foot)||!(foot>base)
    ||base<p.bounds.y||foot>p.bounds.y+p.bounds.h+1e-8
    ||!['orthographic','parallel-oblique'].includes(mode))return null;
  const factor=mode==='parallel-oblique'?dx:0;
  if(!Number.isFinite(factor)||(mode==='orthographic'&&(!Number.isFinite(dx)||Math.abs(dx)>1e-8))
    ||(mode==='parallel-oblique'&&(id!=='maintenance-spine'||Math.abs(factor-19/12)>1e-8)))return null;
  const bounds=rect(p.bounds.x,base,p.bounds.w,foot-base),scale=bounds.h/c.source.h,tileWidth=c.source.w*scale;
  if(!(scale>0&&scale<=1&&tileWidth>0))return null;
  if(cameraX!==null&&(!Number.isFinite(cameraX)||!Number.isFinite(width)||!(width>0)))return null;
  const visible=cameraX===null?{...bounds}:rect(Math.max(bounds.x,cameraX),base,
    Math.min(bounds.x+bounds.w,cameraX+width)-Math.max(bounds.x,cameraX),bounds.h);
  if(!valid(visible))return null;
  const overscan=Math.abs(factor*bounds.h),first=Math.floor((visible.x-overscan-bounds.x)/tileWidth),tiles=[];
  for(let index=first;bounds.x+index*tileWidth<visible.x+visible.w+overscan-1e-7;index++){
    tiles.push({index,mirrorX:Math.abs(index%2)===1,source:{...c.source},
      target:rect(bounds.x+index*tileWidth,base,tileWidth,bounds.h)});
  }
  return{schema:196,roomId:id,family:'rear-service-floor',cellId:c.id,asset:c.asset,source:{...c.source},
    role:c.role,authorship:c.authorship,bounds,visible,scale,tiles,projection:mode,projectionDxPerY:factor,
    railY:foot,plane:'native-rear-service-floor',nativeFloorY:foot,exact:false,canonExact:false,
    patternPolicy:'world-fixed-isotropic-tiles;alternating-identical-edge-reflection',physicalGeometryChanged:false};
}

export function paintHubDecorServiceFloorV196(ctx,images,room,spatialPlan,options={}){
  const plan=getHubDecorServiceFloorPlanV196(room,spatialPlan,options);
  if(!ctx||!plan)return null;
  const descriptor=plan.asset===current.path?current:industrialAsset,image=images?.get?.(plan.asset);
  if(!image?.complete||image.naturalWidth!==descriptor.width||image.naturalHeight!==descriptor.height)return null;
  const drawable=typeof options.resolveDrawable==='function'?options.resolveDrawable(image):image;
  if(!drawable)return null;
  ctx.save();try{
    const b=plan.bounds;ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();
    if(plan.projectionDxPerY)ctx.transform(1,0,plan.projectionDxPerY,1,-plan.projectionDxPerY*plan.railY,0);
    for(const tile of plan.tiles){
      const s=tile.source,t=tile.target;
      ctx.save();try{
        if(tile.mirrorX){ctx.translate(t.x+t.w,t.y);ctx.scale(-1,1);ctx.drawImage(drawable,s.x,s.y,s.w,s.h,0,0,t.w,t.h);}
        else ctx.drawImage(drawable,s.x,s.y,s.w,s.h,t.x,t.y,t.w,t.h);
      }finally{ctx.restore();}
    }
  }finally{ctx.restore();}
  return{...plan,imageStatus:'loaded-and-painted',drawn:plan.tiles.length,
    retainedNativeParts:['floor-seams','rear-wall-kickplate','frame-posts','doors','actors','physical-floor'],
    sourceStatus:'original-project-materials-and-retained-V194-industrial-donor'};
}
