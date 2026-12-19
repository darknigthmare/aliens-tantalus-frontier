import { earthCycleSheetV13 } from './alien-earth-cycles-pass13.js';
import { EARTH_STRIDE_ROOMS_V17 } from './alien-earth-strides-pass17.js';

// Rectangles and ground anchors are in untouched source pixels. Feet and
// hips use separate alignment on each sheet. Neither profile is reflected.
export const EARTH_GESTURE_SHEETS_V18=Object.freeze({
  'wendy-crouch-left':earthCycleSheetV13('wendy-crouch-left',1254,1254,[21,68,1136,1148],[
    [26,64,573,534,341,594,0.161597],
    [698,70,463,526,963,592,0.169884],
    [17,698,579,522,334,1216,0.16537],
    [707,698,453,522,962,1216,0.171206]
  ]),
  'wendy-crouch-right':earthCycleSheetV13('wendy-crouch-right',1254,1254,[41,59,1163,1152],[
    [37,55,562,531,315,582,0.162524],
    [756,56,414,529,941,581,0.168906],
    [46,684,557,531,319,1211,0.162524],
    [756,684,452,529,941,1209,0.168906]
  ]),
  'sylvia-gesture-left':earthCycleSheetV13('sylvia-gesture-left',1024,1536,[72,11,785,1517],[
    [177,7,204,756,274,759,0.163102],
    [643,7,205,756,744,759,0.163102],
    [68,773,315,759,276,1528,0.16245],
    [650,773,211,759,746,1528,0.16245]
  ]),
  'sylvia-gesture-right':earthCycleSheetV13('sylvia-gesture-right',1024,1536,[165,16,678,1484],[
    [162,12,191,724,250,732,0.170391],
    [660,12,187,724,745,732,0.170391],
    [161,782,294,722,250,1500,0.170868],
    [636,786,209,718,744,1500,0.171831]
  ]),
  'arthur-gesture-left':earthCycleSheetV13('arthur-gesture-left',1024,1536,[141,12,710,1506],[
    [171,8,208,746,278,750,0.165312],
    [632,8,217,746,748,750,0.165312],
    [137,778,255,744,283,1518,0.165761],
    [583,778,272,744,749,1518,0.165761]
  ]),
  'arthur-gesture-right':earthCycleSheetV13('arthur-gesture-right',1024,1536,[144,12,705,1480],[
    [141,8,197,720,235,724,0.171348],
    [652,8,201,720,748,724,0.171348],
    [140,777,233,719,239,1492,0.171589],
    [650,777,202,719,747,1492,0.171589]
  ]),
  'curly-neverland-gesture-left':earthCycleSheetV13('curly-neverland-gesture-left',1024,1536,[140,16,706,1503],[
    [168,12,205,743,274,751,0.165986],
    [633,12,209,743,739,751,0.165986],
    [136,780,243,743,278,1519,0.165986],
    [609,780,241,743,749,1519,0.165986]
  ]),
  'curly-neverland-gesture-right':earthCycleSheetV13('curly-neverland-gesture-right',1024,1536,[171,16,682,1496],[
    [167,12,211,736,276,744,0.167582],
    [625,12,210,736,734,744,0.167582],
    [167,780,227,736,276,1512,0.167582],
    [640,782,217,734,754,1512,0.168044]
  ]),
  'boy-gesture-left':earthCycleSheetV13('boy-gesture-left',1024,1536,[80,22,811,1487],[
    [171,18,208,727,282,741,0.16968],
    [638,18,257,727,790,741,0.16968],
    [76,785,309,728,282,1509,0.169444],
    [683,787,190,726,790,1509,0.169916]
  ]),
  'boy-gesture-right':earthCycleSheetV13('boy-gesture-right',1024,1536,[159,16,726,1499],[
    [170,12,197,739,265,747,0.166895],
    [639,12,250,739,746,747,0.166895],
    [155,780,328,739,266,1515,0.166895],
    [653,781,192,738,746,1515,0.167123]
  ]),
});

// Only the four conversations with an authored interlocutor can animate a
// standing NPC. Wendy's final exchange is a monologue, not a second actor.
export const EARTH_SPEAKERS_V18=Object.freeze({
  sylvia:Object.freeze({chapter:0,room:'R01',task:'AE-01',costume:'sylvia'}),
  arthur:Object.freeze({chapter:0,room:'R04',task:'AE-04',costume:'arthur'}),
  curly:Object.freeze({chapter:5,room:'R21',task:'AE-21',costume:'curly-neverland'}),
  boy:Object.freeze({chapter:7,room:'R31',task:'AE-31',costume:'boy'})
});

export function earthSpeakerV18(role,chapter,room,task){
  if(!Object.hasOwn(EARTH_SPEAKERS_V18,role))return null;
  const actor=EARTH_SPEAKERS_V18[role];
  return actor.chapter===chapter&&actor.room===room&&actor.task===task?actor:null;
}

export function earthGestureStudiesV18(role,lang){
  const crouch=role==='wendy',en=lang==='en';
  if(!crouch&&!Object.hasOwn(EARTH_SPEAKERS_V18,role))return [];
  const prefix=crouch?'wendy-crouch-':EARTH_SPEAKERS_V18[role].costume+'-gesture-';
  const labels=crouch?(en?['Crouch left','Crouch right']:['Pas accroupi à gauche','Pas accroupi à droite']):
    (en?['Gesture to the left','Gesture to the right']:['Geste vers la gauche','Geste vers la droite']);
  return ['left','right'].map((side,i)=>({id:prefix+side,label:labels[i]}));
}

// In the room, measure time since the actor became the current interaction.
// Only the dialogue panel can run its own visual clock while the room pauses.
export function earthGestureFrameV18(elapsed){
  if(!Number.isFinite(elapsed)||elapsed<0)return 0;
  const phase=elapsed%4.8;
  return phase<.35?0:phase<.72?1:phase<1.36?2:phase<1.82?3:0;
}

export function earthGreetingV18(tracks,engine,role,reduced){
  const p=engine.player,r=engine.room,t=r.task,seconds=engine.state.playSeconds;
  if(reduced||!earthSpeakerV18(role,engine.state.chapter,r.id,t.id)||t.kind!=='talk'||
     engine.hidden||engine.hold||engine.pending||engine.state.finished||!(p.hp>0)||!Number.isFinite(seconds)||
     engine.state.completed.includes(t.id)||Math.abs(p.x-t.x)>86||Math.abs(p.z-t.z)>31||
     engine.nearestInteraction()?.id!==t.id){
    tracks.delete(p);return null;
  }
  const facing=p.x>t.x?1:-1;
  let current=tracks.get(p);
  if(!current||current.room!==r.id||current.facing!==facing||seconds<current.start){
    current={room:r.id,facing,start:seconds};
    tracks.set(p,current);
  }
  return {facing,frame:earthGestureFrameV18(seconds-current.start)};
}

// Independent of the upright stride. The first frame is also the low rest
// pose. Crouching is imposed by the existing engine in the R51 duct.
const lowRooms=Object.freeze([...EARTH_STRIDE_ROOMS_V17,'R51']);
export function earthCrouchMotionV18(tracks,engine,reduced){
  const p=engine.player,room=engine.room.id;
  if(!lowRooms.includes(room)||engine.state.chapter!==2||engine.character.id!=='wendy')return null;
  const {x,z,hp}=p,seconds=engine.state.playSeconds,speed=engine.character.speed;
  if(!engine.crouching||engine.hidden||engine.carrying||hp<=0||![x,z,hp,seconds,speed].every(Number.isFinite)){
    tracks.delete(p);return null;
  }
  const old=tracks.get(p);
  const step={x,z,seconds,room,distance:0};
  if(engine.moving&&!reduced&&old?.room===room){
    const dt=seconds-old.seconds,travel=Math.hypot(x-old.x,(z-old.z)/.48);
    if(dt>=0&&dt<=.051&&travel<=speed*dt*.55)step.distance=(old.distance+travel)%72;
  }
  tracks.set(p,step);
  return {room,frame:Math.floor(step.distance/18)};
}

export function selectEarthGestureV18(role,pose){
  if(pose.raster===false||pose.acting||pose.carrying||pose.initial||![-1,1].includes(pose.facing))return null;
  const crouch=role==='wendy',frame=crouch?pose.lowStep?.frame:pose.gesture;
  if(!Number.isInteger(frame)||frame<0||frame>3)return null;
  const side=pose.facing===1?'right':'left';
  if(crouch){
    const room=pose.lowStep.room;
    if(!pose.crouching||pose.chapter!==2||pose.weapon!=='none'||!lowRooms.includes(room)||
        Boolean(pose.lowPassage)!==(room==='R51')||(!pose.moving&&frame!==0))return null;
    return {id:'wendy-crouch-'+side,frame,usage:'crouch:wendy'};
  }
  const actor=earthSpeakerV18(role,pose.chapter,pose.nativeRoomId,pose.nativeTaskId);
  if(!actor||pose.moving||pose.crouching||pose.lowPassage||(pose.weapon??'none')!=='none')return null;
  return {id:actor.costume+'-gesture-'+side,frame,usage:(pose.inDialogue?'dialog:':'gesture:')+role};
}
