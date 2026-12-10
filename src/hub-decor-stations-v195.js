const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const valid=b=>b&&['x','y','w','h'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.h>0;
const rect=(x,y,w,h)=>({x,y,w,h});
const prefix='/assets/openai/hub/fidelity-v195/';

export const HUB_DECOR_STATION_ASSETS_V195=freeze([
  {id:'stations-command',path:prefix+'stations-command.png',width:1536,height:1024,bytes:2198184,sha256:'6f9c46a28eec9f2dfa9362bc6a6615dfbc27ff470e6cdac41737ae779642e23b',exact:false},
  {id:'stations-clinical',path:prefix+'stations-clinical.png',width:1536,height:1024,bytes:1403283,sha256:'eb35c84eb9ac047ecfc664d7d3229a9059e49a1ec23fcdd12c88ed0a0a7a5690',exact:false},
  {id:'stations-systems',path:prefix+'stations-systems.png',width:1905,height:825,bytes:2171819,sha256:'7d89ddd95b7a13406e4b3e24941029ac302e994918c9cef8a97f8296b8637138',exact:false},
  {id:'stations-autopsy',path:prefix+'stations-autopsy.png',width:1536,height:1024,bytes:1488737,sha256:'8d2cc7aadf751b473d67c97fb315d524349ea257a852b440dad1e8b7f6dfb894',exact:false}
]);

const cell=(roomId,assetId,source,footSourceY,collisionTopSource,role,reference,extra={})=>({
  id:roomId+'-station-v195',roomId,asset:HUB_DECOR_STATION_ASSETS_V195.find(a=>a.id===assetId).path,
  assetId,source,footSourceY,collisionTopSource,role,reference,projection:'strict-side-elevation',exact:false,
  sourceStatus:'published-production-design-donor;orthographic-role-specific-Tantalus-assembly',
  collisionPolicy:'measured-solid-cap-top;native-one-way-support',...extra
});

/** These eleven pieces are role-specific assemblies of inspected production
 * designs. They are new source cells, not colors painted over the old atlas.
 * Full-height cabinets keep a real rigid upper cap. The forensic table has a
 * human-length mattress and a waist-height lift pedestal, not a cryobed.
 */
export const HUB_DECOR_STATIONS_V195=freeze({schema:195,exact:false,cells:{
  'arrival-airlock':cell('arrival-airlock','stations-systems',rect(60,127,1036,686),683,{x:6,y:7,w:1024},
    'pressure-decontamination-control','Tunde-Glover-engineering-kit',
    {screenRects:[rect(678,130,144,107)]}),
  logistics:cell('logistics','stations-command',rect(39,50,443,443),440,{x:15,y:7,w:414},
    'stock-control-and-physical-cargo-drawers','Liam-Tart-Torrens-console+Tunde-Glover-HQ',
    {screenRects:[rect(111,107,99,81),rect(248,107,99,81)]}),
  'mire-archives':cell('mire-archives','stations-command',rect(547,50,441,443),440,{x:14,y:7,w:412},
    'physical-record-drawers-and-terminal','Liam-Tart-Torrens-console+Tunde-Glover-HQ',
    {screenRects:[rect(146,105,82,82)]}),
  'synthetic-bay':cell('synthetic-bay','stations-clinical',rect(543,17,452,314),310,{x:11,y:6,w:430},
    'synthetic-diagnostics-and-test-connectors','Brad-Wright-android-autopsy-concept',
    {screenRects:[rect(60,68,99,63)]}),
  cctv:cell('cctv','stations-command',rect(1053,50,443,443),440,{x:14,y:7,w:413},
    'four-screen-security-recording-bank','Liam-Tart-Torrens-console+Tunde-Glover-HQ',
    {screenRects:[rect(100,77,64,52),rect(207,77,64,52),rect(100,172,64,52),rect(207,172,64,52)]}),
  'proving-ground':cell('proving-ground','stations-command',rect(42,537,440,453),450,{x:14,y:6,w:411},
    'range-safety-control-with-protected-stop','Liam-Tart-Torrens-console+Tunde-Glover-HQ',
    {screenRects:[rect(130,100,81,91)]}),
  morgue:cell('morgue','stations-autopsy',rect(68,62,1404,901),898,{x:47,y:420,w:1198},
    'empty-forensic-autopsy-table-and-monitor','Brad-Wright-android-autopsy-concept',
    {collisionPolicy:'measured-flat-mattress-top',usefulSurfaceSource:{x:47,y:420,w:1198,h:4,kind:'mattress'},
      capacity:'lying-adult',minimumUsableLength:110,openClearanceHeight:37.46376811594203,
      screenRects:[rect(1203,21,166,108)]}),
  'escape-pods':cell('escape-pods','stations-command',rect(547,537,442,453),450,{x:14,y:7,w:413},
    'evacuation-interlocks-and-communications','Liam-Tart-Torrens-console+Tunde-Glover-HQ',
    {screenRects:[rect(178,106,65,84)]}),
  durandal:cell('durandal','stations-systems',rect(1359,17,501,796),793,{x:5,y:8,w:490},
    'processor-cassette-service-rack','Tunde-Glover-HQ-cassette-modules+engineering-kit',
    {screenRects:[rect(193,295,99,88)]}),
  bioforge:cell('bioforge','stations-clinical',rect(497,737,543,269),266,{x:7,y:7,w:529},
    'sealed-biological-service-cabinet','Brad-Wright-hospital-ward+android-autopsy-concepts',
    {screenRects:[rect(351,61,73,53)]}),
  'sensor-array':cell('sensor-array','stations-command',rect(1051,537,445,453),450,{x:17,y:282,w:411},
    'signal-analysis-three-CRT-console','Liam-Tart-Torrens-three-CRT-console',
    {usefulSurfaceSource:{x:17,y:282,w:411,h:4,kind:'console'},occupiedSource:[{x:17,y:282,w:411,h:4}],
      workHeight:40,stationSupportV142:'opaque-foot-and-native40px-worktop',
      screenRects:[rect(62,121,58,51),rect(162,93,76,88),rect(316,121,58,51)]})
}});

export function getHubDecorStationCellV195(id){
  if(Object.hasOwn(HUB_DECOR_STATIONS_V195.cells,id))return HUB_DECOR_STATIONS_V195.cells[id];
  return Object.values(HUB_DECOR_STATIONS_V195.cells).find(c=>c.id===id)||null;
}

/** Pure authoring projection for annex geometry admission. A host must apply
 * the resulting source, physical top and interaction prop together. It may
 * retain the old interaction envelope; it cannot retain an invisible old top.
 */
export function getHubDecorStationPlacementV195(id,{bounds,footY=624,interactionBounds=null}={}){
  const c=getHubDecorStationCellV195(id);
  if(!c||!valid(bounds)||!Number.isFinite(footY))return null;
  const scale=c.workHeight&&c.usefulSurfaceSource?c.workHeight/(c.footSourceY-c.usefulSurfaceSource.y)
    :Math.min(1,bounds.w/c.source.w,bounds.h/c.source.h);
  if(!(scale>0&&scale<=1))return null;
  const renderBounds={x:bounds.x+(bounds.w-c.source.w*scale)/2,y:footY-c.footSourceY*scale,w:c.source.w*scale,h:c.source.h*scale};
  const map=b=>rect(renderBounds.x+b.x*scale,renderBounds.y+b.y*scale,b.w*scale,b.h*scale);
  const top=c.collisionTopSource,physicalTop=map({...top,h:1});
  const physicalBounds=rect(physicalTop.x,physicalTop.y,physicalTop.w,footY-physicalTop.y);
  const surface=c.usefulSurfaceSource,usefulBounds=surface&&map(surface);
  if(c.minimumUsableLength&&(!usefulBounds||usefulBounds.w+1e-8<c.minimumUsableLength))return null;
  const usefulSurface=usefulBounds?{id:id+'-useful-surface',kind:surface.kind,bounds:usefulBounds,supportY:usefulBounds.y,
    side:'visible-front',source:{...surface},occupied:(c.occupiedSource||[]).map(map)}:null;
  const access=interactionBounds&&valid(interactionBounds)?{...interactionBounds}:
    rect(renderBounds.x-72,renderBounds.y-34,renderBounds.w+144,renderBounds.h+62);
  return{schema:195,roomId:id,cellId:c.id,asset:c.asset,source:{...c.source},renderBounds,scale,footSourceY:c.footSourceY,
    physicalBounds,colliders:[{...physicalBounds,collisionMode:'one-way-top',physicalPlane:'rear'}],
    usefulSurface,usefulSurfaces:usefulSurface?[usefulSurface]:[],interactionBounds:access,
    opaqueFoot:{x0:renderBounds.x,x1:renderBounds.x+renderBounds.w,y:footY,sourceY:c.footSourceY},
    capacity:c.capacity||null,...(usefulSurface&&c.openClearanceHeight?{
      interiorBounds:rect(usefulBounds.x,usefulBounds.y-c.openClearanceHeight,usefulBounds.w,c.openClearanceHeight)}:{}),
    view:'strict-side',artProjection:'strict-side-elevation',exact:false,sourceStatus:c.sourceStatus};
}

export function drawHubDecorStationV195(ctx,images,placement,{paintScreen=null,resolveDrawable=image=>image}={}){
  const c=getHubDecorStationCellV195(placement?.roomId||placement?.cellId),b=placement?.renderBounds;
  if(!ctx||!c||placement.cellId!==c.id||placement.asset!==c.asset||!valid(b))return null;
  const a=HUB_DECOR_STATION_ASSETS_V195.find(a=>a.id===c.assetId),image=images?.get?.(a.path);
  if(!image?.complete||image.naturalWidth!==a.width||image.naturalHeight!==a.height)return null;
  const scale=b.w/c.source.w,foot=placement.opaqueFoot?.y;
  if(!(scale>0&&scale<=1)||Math.abs(b.h/c.source.h-scale)>1e-8||!Number.isFinite(foot)||Math.abs(b.y+c.footSourceY*scale-foot)>1e-7)return null;
  const screens=(c.screenRects||[]).map((s,index)=>({index,source:{...s},bounds:rect(b.x+s.x*scale,b.y+s.y*scale,s.w*scale,s.h*scale)}));
  ctx.save();try{
    const s=c.source;ctx.drawImage(resolveDrawable(image),s.x,s.y,s.w,s.h,b.x,b.y,b.w,b.h);
    for(const screen of screens)if(typeof paintScreen==='function'){
      ctx.save();try{const t=screen.bounds;ctx.beginPath();ctx.rect(t.x,t.y,t.w,t.h);ctx.clip();paintScreen(ctx,screen,placement);}finally{ctx.restore();}
    }
  }finally{ctx.restore();}
  return{roomId:c.roomId,cellId:c.id,asset:c.asset,source:{...c.source},bounds:{...b},scale,footY:foot,screens,
    physicalTop:placement.physicalBounds&&{...placement.physicalBounds},role:c.role,reference:c.reference,
    exact:false,painterChangesPhysics:false,status:'painted-reference-guided-specialized-station'};
}
