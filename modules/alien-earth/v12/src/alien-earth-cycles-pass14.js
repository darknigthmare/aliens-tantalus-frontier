import { cycleMembersV13, earthCycleSheetV13, selectEarthCycleV13 } from './alien-earth-cycles-pass13.js';

// Native RGBA source coordinates [x,y,w,h,anchorX,anchorY,scale].
// Feet and airborne bodies have their own attachment points.
export const EARTH_CYCLE_SHEETS_V14=Object.freeze({
  'cycle-leap-left':earthCycleSheetV13('cycle-leap-left',1774,887,[20,38,1724,802],[
    [221,132,573,243,421,371,0.13],
    [935,34,769,341,1271,371,0.13],
    [16,528,859,255,355,779,0.13],
    [1000,467,748,377,1260,840,0.13]
  ]),
  'cycle-leap-right':earthCycleSheetV13('cycle-leap-right',1774,887,[29,24,1698,824],[
    [112,127,565,268,467,391,0.13],
    [925,20,794,377,1340,393,0.13],
    [25,477,849,310,478,783,0.13],
    [914,494,817,358,1356,848,0.13]
  ]),
  'cycle-maginot-left':earthCycleSheetV13('cycle-maginot-left',1448,1086,[64,34,1341,1013],[
    [60,30,625,481,274,507,0.313],
    [782,30,627,482,975,508,0.313],
    [73,565,618,485,272,1046,0.313],
    [781,565,623,486,978,1047,0.313]
  ]),
  'cycle-maginot-right':earthCycleSheetV13('cycle-maginot-right',1536,1024,[71,10,1320,968],[
    [67,16,588,444,470,456,0.329],
    [862,6,530,455,1217,457,0.329],
    [72,533,593,448,473,977,0.329],
    [835,518,560,464,1213,978,0.329]
  ]),
  'cycle-neverland-left':earthCycleSheetV13('cycle-neverland-left',1448,1086,[52,36,1353,1020],[
    [66,32,622,473,270,501,0.289],
    [795,32,614,481,974,509,0.289],
    [48,577,644,474,256,1047,0.289],
    [779,574,630,486,961,1056,0.289]
  ]),
  'cycle-neverland-right':earthCycleSheetV13('cycle-neverland-right',1536,1024,[50,20,1362,945],[
    [47,39,646,416,487,451,0.317],
    [850,16,564,441,1221,453,0.317],
    [46,541,635,427,491,964,0.317],
    [818,529,598,440,1214,965,0.317]
  ]),
  'cycle-swell-left':earthCycleSheetV13('cycle-swell-left',1774,887,[59,13,1672,847],[
    [130,9,640,418,380,220,0.144],
    [954,97,718,315,1260,223,0.144],
    [55,451,751,413,371,661,0.144],
    [890,490,845,374,1255,660,0.144]
  ]),
  'cycle-swell-right':earthCycleSheetV13('cycle-swell-right',1774,887,[88,9,1662,848],[
    [106,5,679,417,479,191,0.144],
    [978,62,763,350,1368,192,0.144],
    [84,450,721,409,478,640,0.144],
    [930,461,824,400,1367,640,0.144]
  ]),
  'cycle-tick-left':earthCycleSheetV13('cycle-tick-left',2172,724,[41,38,2077,640],[
    [37,59,997,259,474,314,0.08],
    [1225,34,893,288,1560,318,0.08],
    [86,402,949,271,472,669,0.08],
    [1150,417,972,265,1558,678,0.08]
  ]),
  'cycle-tick-right':earthCycleSheetV13('cycle-tick-right',2172,724,[56,21,2074,657],[
    [52,44,1011,272,599,312,0.08],
    [1167,17,886,293,1680,306,0.08],
    [79,394,940,288,591,678,0.08],
    [1149,393,985,281,1679,670,0.08]
  ]),
});

// Authored bodies only, including the four low passages with a tick.
// Map each to its own stride in world units per contact.
const walkingV14=Object.freeze({
  xeno_maginot:{sheet:'maginot',stride:29,ids:['EN-07','EN-10','EN-18','EN-20']},
  xeno_neverland:{sheet:'neverland',stride:24,ids:['EN-30']},
  tick:{sheet:'tick',stride:9,ids:['EN-05','EN-06','EN-13','EN-28','EN-35','EN-39','EN-46',
    'R50-tick-v7','R51-tick-v7','R54-tick-v7','R55-tick-v7']}
});

// Return only the additional views. The caller keeps the previous motion
// and still image paths available during loading or after a failed request.
export function selectEarthCycleV14(enemy,motion){
  if(!motion||!enemy||enemy.stationary||![-1,1].includes(enemy.facing)
    ||![enemy.hp,enemy.x,enemy.z,motion.seconds,motion.distance].every(Number.isFinite)
    ||enemy.hp<=0||motion.seconds<0||motion.distance<0||enemy.stun>0||enemy.arrivalGrace>0)return null;
  const {kind,id,mode,timer}=enemy,side=enemy.facing===1?'-right':'-left';
  if(Object.hasOwn(walkingV14,kind)){
    const {sheet,stride,ids}=walkingV14[kind];
    if(!ids.includes(id)||!['patrol','investigate','hunt'].includes(mode))return null;
    return {id:'cycle-'+sheet+side,frame:Math.floor(motion.distance/stride)%4};
  }
  if(!Number.isFinite(timer)||timer<=0)return null;
  // Select the coiled pose during preparation so that the sheet has time
  // to load before takeoff. Preserve the lower arc under duct ceilings.
  if(kind==='facehugger'&&cycleMembersV13.facehugger.includes(id)){
    if(mode==='windup'&&timer<=.78)return {id:'cycle-leap'+side,frame:0,rise:0};
    if(mode==='strike'){
      const leap=selectEarthCycleV13(enemy,motion);
      if(leap)return {...leap,id:'cycle-leap'+side};
    }
  }
  // Only the existing .95 second preparation and the first .4 seconds
  // after release. The precise release instant belongs to the simulation.
  if(kind==='fly'&&cycleMembersV13.fly.includes(id)){
    if(mode==='windup'&&timer<=.95){
      return {id:'cycle-swell'+side,frame:Math.min(3,Math.floor((.95-timer)*4/.95))};
    }
    if(mode==='cooldown'&&timer>.70&&timer<=1.1){
      return {id:'cycle-swell'+side,frame:Math.min(3,Math.floor((timer-.70)*10))};
    }
  }
  return null;
}

// Manual pose viewer. Only explicitly associated sheets can be selected.
// Frame and side are local to the current codex card, independent of saves.
const studiesV14=Object.freeze({
  xeno_maginot:[['maginot','Marche','Walk']],
  xeno_neverland:[['neverland','Marche','Walk']],
  tick:[['tick','Marche','Walk']],
  eye_host:[['host','Marche','Walk']],
  facehugger:[['crawl','Marche','Crawl'],['leap','Bond','Leap']],
  fly:[['flight','Vol','Flight'],['swell','Gonflement','Swelling']],
  orchid:[['bloom','Ouverture','Opening']],
  eye_caged:[['observation','Clignement','Blink']]
});

export function earthMotionStudiesV14(kind,language){
  if(!Object.hasOwn(studiesV14,kind))return [];
  const en=language==='en';
  return studiesV14[kind].flatMap(([name,frLabel,enLabel])=>{
    const id='cycle-'+name,label=en?enLabel:frLabel;
    if(name==='observation'||name==='bloom')return [{id,label}];
    return [{id:id+'-left',label:label+(en?' · left':' · gauche')},
      {id:id+'-right',label:label+(en?' · right':' · droite')}];
  });
}
