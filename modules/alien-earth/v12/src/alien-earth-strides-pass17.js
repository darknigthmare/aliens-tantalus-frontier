import { earthCycleSheetV13 } from './alien-earth-cycles-pass13.js';

// Wendy has a distinct rescue outfit in chapter three. Both profiles are
// native drawings. The lift is measured from the floor in world units.
export const EARTH_STRIDE_ROOMS_V17=Object.freeze(['R09','R10','R11','R12','R37','R38']);
function strideSheet(id,box,lifts,frames){
  return Object.freeze({...earthCycleSheetV13(id,1024,1536,box,frames),lifts:Object.freeze(lifts)});
}
export const EARTH_STRIDE_SHEETS_V17=Object.freeze({
  'wendy-walk-left':strideSheet('wendy-walk-left',[27,29,894,1478],[0,0,0,0],[
    [36,26,441,708,255,730,0.168571],
    [631,25,294,711,756,732,0.173542],
    [23,793,458,718,256,1507,0.166197],
    [645,794,244,714,766,1504,0.172805]
  ]),
  'wendy-walk-right':strideSheet('wendy-walk-right',[29,16,851,1484],[0,0,0,0],[
    [38,12,445,722,257,730,0.165266],
    [639,12,221,722,763,730,0.170868],
    [25,781,474,723,258,1500,0.165035],
    [647,782,237,722,767,1500,0.170868]
  ]),
  'wendy-run-left':strideSheet('wendy-run-left',[3,36,971,1452],[7,0,6,0],[
    [8,32,595,645,284,673,0.174254],
    [616,36,352,681,800,713,0.169391],
    [0,801,600,673,282,1470,0.168421],
    [637,807,341,685,802,1488,0.16839]
  ]),
  'wendy-run-right':strideSheet('wendy-run-right',[9,52,936,1463],[6,0,11,0],[
    [5,48,494,677,264,721,0.167414],
    [618,52,312,674,753,722,0.171171],
    [14,821,554,610,253,1427,0.177741],
    [640,823,309,696,785,1515,0.165698]
  ]),
});

export function earthStrideStudiesV17(lang){
  const labels=lang==='en'?['Walk left','Walk right','Run left','Run right']:
    ['Marche vers la gauche','Marche vers la droite','Course vers la gauche','Course vers la droite'];
  return Object.keys(EARTH_STRIDE_SHEETS_V17).map((id,i)=>({id,label:labels[i]}));
}

// Only the active player's renderer owns a track. Keep a sample at rest so
// the very first step after a stop can use the actual speed, even on touch.
// Repeated draws of a paused simulation keep the same frame.
export function earthStrideMotionV17(tracks,engine,reduced){
  const p=engine.player,room=engine.room.id;
  if(engine.character.id!=='wendy'||engine.state.chapter!==2||!EARTH_STRIDE_ROOMS_V17.includes(room))return null;
  const {x,z,hp,facing}=p,seconds=engine.state.playSeconds,speed=engine.character.speed;
  const old=tracks.get(p);
  const now={x,z,seconds,room,phase:0,gait:null};
  tracks.set(p,now);
  if(!old||old.room!==room||reduced||!engine.moving||engine.hidden||engine.carrying||
     engine.crouching||hp<=0||![-1,1].includes(facing)||![x,z,hp,seconds,speed].every(Number.isFinite)||speed<=0)return null;
  const dt=seconds-old.seconds;
  if(dt===0&&x===old.x&&z===old.z){
    tracks.set(p,old);
    return old.gait?old:null;
  }
  // Undo the engine's depth compression before comparing to its walk speed.
  const travel=Math.hypot(x-old.x,(z-old.z)/.48);
  if(!(dt>0&&dt<=.051&&travel>0&&travel<=speed*dt*1.44))return null;
  now.gait=travel>speed*dt*1.2?'run':'walk';
  now.phase=(old.phase+travel/(now.gait==='run'?36:27))%4;
  return now;
}

export function selectEarthStrideV17(role,pose){
  const step=pose.stride;
  if(role!=='wendy'||!step||pose.chapter!==2||pose.initial||!pose.moving||pose.raster===false||
    pose.acting||pose.crouching||pose.lowPassage||pose.carrying||pose.weapon!=='none'||
    !EARTH_STRIDE_ROOMS_V17.includes(step.room)||![-1,1].includes(pose.facing)||
    !['run','walk'].includes(step.gait)||!Number.isFinite(step.phase)||step.phase<0||step.phase>=4)return null;
  return {id:'wendy-'+step.gait+(pose.facing===1?'-right':'-left'),frame:Math.floor(step.phase)};
}
