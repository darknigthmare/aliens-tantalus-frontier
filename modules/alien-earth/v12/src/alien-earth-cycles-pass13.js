// Original RGBA sheets. Each tuple is [x,y,w,h,pivotX,pivotY,unitsPerPixel]
// in native source pixels. The four poses use their own foot, wing or stem
// anchor. All world-space transforms preserve aspect ratio and handedness.
export function earthCycleSheetV13(id,width,height,box,frames){
  return Object.freeze({id,path:'assets/raster-v12/'+id+'.png',width,height,kind:'cycle',exact:false,
    bounds:Object.freeze(box),source:Object.freeze([0,0,width,height]),pivot:Object.freeze([width/2,height]),
    frames:Object.freeze(frames.map(frame=>Object.freeze(frame)))});
}
export const EARTH_CYCLE_SHEETS_V13=Object.freeze({
  'cycle-bloom':earthCycleSheetV13('cycle-bloom',1024,1536,[50,26,952,1508],[
    [46,22,335,709,268,26,0.271041],
    [539,22,340,709,754,26,0.271041],
    [52,788,406,720,251,792,0.266854],
    [519,780,487,756,767,784,0.253333]
  ]),
  'cycle-crawl-left':earthCycleSheetV13('cycle-crawl-left',1774,887,[17,95,1725,707],[
    [13,114,832,249,381,359,0.13],
    [942,91,804,273,1290,360,0.13],
    [112,474,732,332,369,802,0.13],
    [895,552,847,254,1280,802,0.13]
  ]),
  'cycle-crawl-right':earthCycleSheetV13('cycle-crawl-right',1774,887,[35,73,1711,732],[
    [31,148,821,223,470,367,0.13],
    [926,69,798,301,1340,366,0.13],
    [39,532,811,277,481,805,0.13],
    [913,571,837,238,1350,805,0.13]
  ]),
  'cycle-flight-left':earthCycleSheetV13('cycle-flight-left',1774,887,[71,4,1639,849],[
    [103,0,682,439,373,221,0.139],
    [908,110,806,324,1248,221,0.139],
    [67,509,713,348,368,625,0.139],
    [946,462,726,381,1240,625,0.139]
  ]),
  'cycle-flight-right':earthCycleSheetV13('cycle-flight-right',1774,887,[121,7,1631,862],[
    [166,3,612,433,472,211,0.139],
    [926,76,830,360,1340,211,0.139],
    [117,501,700,372,451,642,0.139],
    [970,492,725,372,1350,642,0.139]
  ]),
  'cycle-host-left':earthCycleSheetV13('cycle-host-left',1103,1426,[53,17,888,1377],[
    [60,13,429,670,285,679,0.183],
    [695,13,244,669,832,678,0.183],
    [49,726,454,671,286,1393,0.183],
    [690,727,255,671,849,1394,0.183]
  ]),
  'cycle-host-right':earthCycleSheetV13('cycle-host-right',1103,1426,[58,14,884,1348],[
    [54,12,466,669,275,677,0.183],
    [685,10,251,673,807,679,0.183],
    [69,708,473,657,275,1361,0.183],
    [659,701,287,665,801,1362,0.183]
  ]),
  'cycle-observation':earthCycleSheetV13('cycle-observation',1426,1103,[53,17,1344,1046],[
    [49,13,635,501,336,510,0.142],
    [763,13,637,501,1049,510,0.142],
    [50,566,640,501,336,1063,0.142],
    [763,565,638,502,1049,1063,0.142]
  ]),
});

// Only these geometry and phase combinations have source art. The gait clock
// belongs to the renderer. Saves and the simulation never receive frame data.
export const cycleMembersV13=Object.freeze({
  facehugger:Object.freeze(['EN-08','EN-09','EN-24','EN-25','EN-36','R52-facehugger-v7','R53-facehugger-v7','R56-facehugger-v7']),
  fly:Object.freeze(['EN-12','EN-14','EN-19','EN-23','EN-29','EN-38','EN-42','EN-44']),
  orchid:Object.freeze(['EN-26','EN-45']),
  eye_caged:Object.freeze(['EN-16']),
  eye_host:Object.freeze(['EN-27'])
});

export function earthCycleMotionV13(tracks,enemy,seconds){
  if(!Number.isFinite(seconds)||seconds<0)return null;
  if(!['facehugger','eye_host','xeno_maginot','xeno_neverland','tick'].includes(enemy.kind))return {seconds,distance:0};
  const previous=tracks.get(enemy),{x,z}=enemy;
  let distance=0;
  if(previous&&seconds>=previous.seconds&&seconds-previous.seconds<.3){
    const travel=Math.hypot(x-previous.x,(z-previous.z)*3.2);
    // Sector changes, teleports and paused previews cannot generate steps.
    if(travel<48)distance=previous.distance+(seconds>previous.seconds?travel:0);
  }
  tracks.set(enemy,{x,z,distance,seconds});
  return {seconds,distance};
}

export function selectEarthCycleV13(enemy,motion){
  if(!motion||!enemy||!Object.hasOwn(cycleMembersV13,enemy.kind)
    ||!cycleMembersV13[enemy.kind].includes(enemy.id)
    ||![enemy.hp,enemy.x,enemy.z,motion.seconds,motion.distance].every(Number.isFinite)
    ||enemy.hp<=0||motion.seconds<0||motion.distance<0||enemy.stun>0||enemy.arrivalGrace>0)return null;
  const {kind,mode,timer}=enemy,{seconds,distance}=motion;
  if(kind==='eye_caged'){
    if(!enemy.stationary||mode!=='observing')return null;
    const phase=seconds%2.8;
    return {id:'cycle-observation',frame:phase<2.44?0:phase<2.55?1:phase<2.66?2:3};
  }
  if(kind==='orchid'){
    if(!Number.isFinite(timer)||timer<=0)return null;
    // The fully open still takes over during the last .6 s of windup.
    if(mode==='windup'&&timer>.6&&timer<=1.1)return {id:'cycle-bloom',frame:Math.min(3,Math.floor((1.1-timer)/.125))};
    if(mode==='cooldown'&&timer<=1.6)return {id:'cycle-bloom',frame:Math.min(3,Math.floor(timer/.21))};
    return null;
  }
  if(![-1,1].includes(enemy.facing)||enemy.stationary)return null;
  const side=enemy.facing===1?'right':'left';
  if(kind==='fly'&&['patrol','investigate','hunt','windup'].includes(mode)){
    return {id:'cycle-flight-'+side,frame:Math.floor(seconds*16)%4};
  }
  if(kind==='facehugger'&&mode==='strike'&&Number.isFinite(timer)&&timer>0&&timer<=.52){
    // Vertical arc over the engine's existing horizontal trajectory.
    const u=1-timer/.52,height=enemy.id.startsWith('EN-')?41:22;
    return {id:'cycle-crawl-'+side,frame:Math.min(3,Math.floor(u*4)),rise:4*height*u*(1-u)};
  }
  if(!['patrol','investigate','hunt'].includes(mode))return null;
  if(kind==='facehugger')return {id:'cycle-crawl-'+side,frame:Math.floor(distance/10)%4};
  if(kind==='eye_host')return {id:'cycle-host-'+side,frame:Math.floor(distance/24)%4};
  return null;
}

export function earthCyclePlacementV13(asset,frame,x,y,scale){
  if(!Number.isInteger(frame)||frame<0||frame>=asset.frames.length||![x,y,scale].every(Number.isFinite)||scale<=0)return null;
  const [sourceX,sourceY,sourceWidth,sourceHeight,pivotX,pivotY,unit]=asset.frames[frame],factor=scale*unit;
  const width=sourceWidth*factor,height=sourceHeight*factor;
  return {id:asset.id,path:asset.path,x,y,facing:1,frame,sourceX,sourceY,sourceWidth,sourceHeight,
    offsetX:(sourceX-pivotX)*factor,offsetY:(sourceY-pivotY)*factor,width,height,
    visibleWidth:width,visibleHeight:height,pivotX,pivotY,factor};
}
