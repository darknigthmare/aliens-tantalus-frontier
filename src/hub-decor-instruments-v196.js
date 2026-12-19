const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const valid=b=>b&&['x','y','w','h'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.h>0;

export const HUB_DECOR_INSTRUMENT_ASSETS_V196=freeze([{
  id:'instrument-housings',path:'/assets/openai/hub/fidelity-v196/instrument-housings.png',
  width:2172,height:724,bytes:1603516,sha256:'ac547a8ddf34e7b1f2bb4c440d7e49190743205e01f8afc6c0571b3c4ca60025',
  exact:false,canonExact:false,authorship:'original-Tantalus-project-instrument-housings'
}]);
const asset=HUB_DECOR_INSTRUMENT_ASSETS_V196[0];

/** Each true circular overlay fits inside the measured pale inner face. The
 * generated rim is retained, including its slight handmade shape variation.
 * No generated needles or fabricated live clock state enter the source PNG.
 */
export const HUB_DECOR_INSTRUMENTS_V196=freeze({schema:196,asset:asset.path,exact:false,canonExact:false,cells:{
  clock:{id:'single-wall-clock-housing',kind:'clock',source:{x:60,y:117,w:487,h:496},
    dials:[{cx:241,cy:247,r:148}]},
  chronometers:{id:'triple-chronometer-housing',kind:'chronometers',source:{x:707,y:145,w:1406,h:457},
    dials:[{cx:280,cy:203,r:110},{cx:697,cy:203,r:110},{cx:1116,cy:203,r:110}]}
},roles:{
  bridge:{'navigation-reference':'chronometers'},briefing:{'meeting-wall':'clock'},
  'combat-information':{'tactical-reference':'chronometers'},'crew-quarters':{'personal-effects':'clock'},
  mess:{'mess-equipment':'clock'},'sensor-array':{'array-calibration':'chronometers'},
  'mire-archives':{'archive-services':'clock'},cctv:{'recording-storage':'chronometers','security-records':'chronometers'},
  'animal-care':{'animal-care-services':'clock'},'flight-control-cockpit':{'flight-navigation-time-reference':'chronometers'}
}});

export function getHubDecorInstrumentPlacementV196(entry,{roomId}={}){
  const roles=Object.hasOwn(HUB_DECOR_INSTRUMENTS_V196.roles,roomId)?HUB_DECOR_INSTRUMENTS_V196.roles[roomId]:null;
  const kind=roles&&Object.hasOwn(roles,entry?.role)?roles[entry.role]:null;
  const c=kind&&HUB_DECOR_INSTRUMENTS_V196.cells[kind];
  if(!c||entry.kind!==kind||!valid(entry)||entry.support!=='rear-wall'||entry.projectionDxPerY!==0)return null;
  const s=c.source,scale=Math.min(1,entry.w/s.w,entry.h/s.h);
  if(!(scale>0))return null;
  const bounds={x:entry.x+(entry.w-s.w*scale)/2,y:entry.y+(entry.h-s.h*scale)/2,w:s.w*scale,h:s.h*scale};
  const dials=c.dials.map((dial,index)=>({index,cx:bounds.x+dial.cx*scale,cy:bounds.y+dial.cy*scale,r:dial.r*scale,
    source:{...dial},bounds:{x:bounds.x+(dial.cx-dial.r)*scale,y:bounds.y+(dial.cy-dial.r)*scale,w:dial.r*2*scale,h:dial.r*2*scale}}));
  return{schema:196,roomId,role:entry.role,kind,cellId:c.id,asset:asset.path,source:{...s},bounds,
    nativeBounds:{x:entry.x,y:entry.y,w:entry.w,h:entry.h},scale,dials,projection:'strict-frontal-orthographic',
    plane:'native-rear-wall',exact:false,canonExact:false,physicalGeometryChanged:false};
}

/** A native glyph callback is mandatory. A caller without the original face
 * renderer keeps its complete native fallback instead of displaying empty
 * generated discs. The source housing is sampled once at a uniform scale.
 */
export function drawHubDecorInstrumentV196(ctx,images,entry,options={}){
  if(!ctx||typeof options.paintFace!=='function')return null;
  const plan=getHubDecorInstrumentPlacementV196(entry,options),image=plan&&images?.get?.(asset.path);
  if(!plan||!image?.complete||image.naturalWidth!==asset.width||image.naturalHeight!==asset.height)return null;
  const drawable=typeof options.resolveDrawable==='function'?options.resolveDrawable(image):image;
  if(!drawable)return null;
  ctx.save();try{
    const s=plan.source,b=plan.bounds;ctx.drawImage(drawable,s.x,s.y,s.w,s.h,b.x,b.y,b.w,b.h);
    for(const dial of plan.dials){
      ctx.save();try{ctx.beginPath();ctx.arc(dial.cx,dial.cy,dial.r,0,Math.PI*2);ctx.clip();
        options.paintFace(ctx,{...dial,kind:plan.kind,roomId:plan.roomId,role:plan.role});
      }finally{ctx.restore();}
    }
  }finally{ctx.restore();}
  return{...plan,imageStatus:'loaded-and-painted',nativeFacesPainted:plan.dials.length,
    facePolicy:'original-native-face-and-static-hand-glyph-callback',sourceStatus:'original-Tantalus-project-housing',
    retainedNativeParts:['native-circle-palette','native-static-hand-glyph','room-role','reservation','interaction-policy']};
}
