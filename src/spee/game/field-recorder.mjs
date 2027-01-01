// The combat recorder keeps the initial conditions and the actual commands.
// No frame images, save slots, DOM events or wall clocks enter a play-through.
import {createFieldOperation} from './field-sim.mjs';

export const FIELD_HZ=60;
const STEP=1/FIELD_HZ,MAX_TICKS=FIELD_HZ*60*30,MARK=FIELD_HZ*2;
const tap=['usePressed','reload','grenade','torch','heal','drag','turret','tracker','inspect',
 'checkAmmo','holster','smartgunMode','smartgunBrace','toggleOptic','dropWeapon','flare',
 'seat','dropMag','gripL','gripR','closeL','closeR','openL','openR'];
const hold=['sprint','crouch','jump','fire','aim','use','care','grasp','secondary','hitL',
 'hitR','shove','tool','brake','boost','takeOver'];
const axes=['forward','side','pitch','yaw','liftL','liftR','instrument','sentryAction'];
const sampleKeys=[...tap,'instrument','sentryAction'];
const copy=structuredClone;
function bits(keys,input){
 let n=0;
 for(let j=0;j<keys.length;j++)if(input[keys[j]])n|=1<<j;
 return n;
}
function expand(keys,n,input){
 for(let j=0;j<keys.length;j++)if(n&(1<<j))input[keys[j]]=true;
}
function same(row,prior){
 if(!prior)return false;
 for(let n=1;n<row.length;n++)if(!Object.is(row[n],prior[n]))return false;
 return true;
}
function controls(row){
 const input={};
 expand(hold,row[1],input);expand(tap,row[2],input);
 for(let j=0;j<axes.length;j++)if(row[j+3]!==undefined)input[axes[j]]=row[j+3];
 return input;
}
// Sampling a held mouse button at 144 Hz can miss a click between simulation
// ticks. Carry it and discrete actions forward exactly once, including a cut
// magazine, a keypad action and the two independent switches of the loader.
export function createFieldClock(){
 let balance=0,pending={};
 return {
  run(dt,input,step){
   balance+=Math.min(.1,Math.max(0,Number.isFinite(dt)?dt:0));
   for(const k of sampleKeys)if(input[k])pending[k]=input[k];
   for(const k of ['fire','secondary','hitL','hitR'])if(input[k])pending[k]=true;
   let count=0;
   while(balance>=STEP-1e-10){
    const packet={...input,...pending};
    if(count)for(const k of sampleKeys)delete packet[k];
    pending={};balance=Math.max(0,balance-STEP);count++;
    if(step(packet)===false){balance=0;break;}
   }
   return count;
  },
  reset(){balance=0;pending={};}
 };
}

// These are control samples, not a reconstruction of the operation from a
// checkpoint. In particular full enemy AI, projectiles and transient actions
// evolve naturally during playback and backwards seeking.
export function fieldSample(op){
 let hash=2166136261;
 const add=v=>{
  if(typeof v==='number')hash=Math.imul(hash^(Number.isFinite(v)?Math.round(v*1e5):0x13579),16777619);
  else if(typeof v==='string'){
   hash=Math.imul(hash^v.length,16777619);
   for(let j=0;j<v.length;j++)hash=Math.imul(hash^v.charCodeAt(j),16777619);
  }else hash=Math.imul(hash^(v===true?1:v===false?0:-1),16777619);
 };
 const actor=q=>{
  add(q.id);add(q.kind);add(q.weapon);add(q.x);add(q.y);add(q.z);add(q.yaw);add(q.hp);add(q.state);
  add(q.hidden);add(q.visible);add(q.cool);add(q.rounds);add(q.anchor);add(q.anchored);
 };
 const p=op.player;
 add(op.mission.id);add(op.status);add(op.time);add(op.objectiveIndex);add(op.stage);add(op.order);
 actor(p);add(p.health);add(p.armor);add(p.pitch);add(p.shots);add(p.hits);add(p.kills);
 add(p.seat);add(p.unarmed);add(p.medkits);add(p.down);add(p.aiming);add(p.latched?.id);
 add(op.smartMount?.state);add(op.handling?.action);add(op.sight?.state);add(op.holdLeft);
 add(op.fireteam?.task?.type);add(op.access?.active?.entry);
 const gun=op.arsenal,s=gun.state;
 add(gun.active);add(s.grenades30mm);add(s.flares);add(s.m314BatteryPct);
 for(const id of s.carriedWeapons){add(id);add(s.loaded[id]);add(s.reserve[id]);}
 for(const rows of [op.enemies,op.mates,op.civilians,op.projectiles,op.turrets,op.eggs,op.cocoons,
  op.flares,op.pools,gun.dropped,gun.feeds.ground,op.site.doors]){
  add(rows?.length);
  for(const q of rows??[]){actor(q);add(q.open);add(q.welded);add(q.left);add(q.taken);}
 }
 if(op.vehicle)actor(op.vehicle);
 return hash>>>0;
}

// Only the published simulation commands that can be issued between steps.
// The same call may fan out internally. Record it only at the outer boundary.
const commands=[
 ['choose'],['command'],['equip'],['switchWeapon'],['dropWeapon'],['commandSentry'],['withdraw'],
 ['access','press'],['fireteam','issue'],['fireteam','cancel'],['fireteam','rearm'],
 ['fireteam','skills','use'],['instrumentRig','command']
];
function endpoint(op,path){
 let obj=op;
 for(let i=0;i<path.length-1;i++)obj=obj?.[path[i]];
 return [obj,path.at(-1)];
}
function startState(o,health){
 const op=createFieldOperation(copy(o));
 op.player.health=health;
 return op;
}
const localClips=new WeakSet();
export function recordField(op,options,{limit=MAX_TICKS}={}){
 // A landed dropship with an external cargo kernel, the seamless planetary
 // walker and its streamed tiles have clocks of their own.
 if(options.patrolSite||options.m577Cargo||options.resume?.m577Cargo)return null;
 // Some mission hosts also supply a live callback. A recording is optional.
 let initial;
 try{initial=copy(options);}catch(e){if(e.name==='DataCloneError')return null;throw e;}
 const health=op.player.health,max=Math.max(1,Math.min(MAX_TICKS,Math.floor(limit)));
 const rows=[],actions=[],marks=[],undo=[],cues=[];
 let seenShots=op.player.shots,lastShot=-Infinity;
 let tick=0,busy=false,closed=false,truncated=false,last,previous;
 const clock=createFieldClock();
 function end(){
  if(closed)return;
  closed=true;
  for(const detach of undo)detach();
 }
 function cut(){truncated=true;end();}
 function capture(){
  if(closed&&last)return last;
  const clip={initial,health,cues:cues.slice(),rows:rows.slice(),actions:actions.slice(),marks:marks.slice(),length:tick,
   truncated,finish:fieldSample(op),mission:op.mission.id};
  localClips.add(clip);
  if(closed)last=clip;
  return clip;
 }
 function full(){cut();capture();}
 for(let code=0;code<commands.length;code++){
  const [obj,k]=endpoint(op,commands[code]);
  const fn=obj?.[k];
  if(typeof fn!=='function')continue;
  const wrapper=function(...args){
   if(busy||closed||k==='rearm'&&args[1]===false)return fn.apply(this,args);
   if(actions.length>=8192){full();return fn.apply(this,args);}
   let row;
   try{row=[tick,code,copy(args)];}catch(e){
    if(e.name!=='DataCloneError')throw e;
    full();return fn.apply(this,args);
   }
   busy=true;
   try{const out=fn.apply(this,args);actions.push(row);return out;}
   finally{busy=false;}
  };
  obj[k]=wrapper;
  undo.push(()=>{if(obj[k]===wrapper)obj[k]=fn;});
 }
 function advance(input){
  if(op.status!=='active'||op.player.choosing)return false;
  if(closed){op.step(STEP,input);return true;}
  const row=[tick,bits(hold,input),bits(tap,input)];
  for(const key of axes)row.push(input[key]);
  if(!same(row,previous)){rows.push(row);previous=row;}
  busy=true;
  try{op.step(STEP,input);}finally{busy=false;}
  tick++;
  if(op.player.shots!==seenShots){
   if(tick-lastShot>FIELD_HZ*.4&&cues.length<300)cues.push(tick);
   lastShot=tick;seenShots=op.player.shots;
  }
  if(tick%MARK===0)marks.push(fieldSample(op));
  if(tick===max)full();
  return op.status==='active'&&!op.player.choosing;
 }
 return {
  get length(){return tick;},get full(){return truncated;},
  tick:advance,step:(elapsed,input)=>clock.run(elapsed,input,advance),
  snapshot:capture,finish(){end();return capture();}
 };
}

// Playback always gets a new operation. Neither career.finish nor the supply,
// persistence, mission and audio handlers receive its events.
export function replayField(clip){
 if(!localClips.has(clip))throw Error('Unknown field recording');
 let op,tick,offset,action,packet,error;
 function between(){
  while(action<clip.actions.length&&clip.actions[action][0]===tick){
   const [,code,args]=clip.actions[action++];
   const [obj,k]=endpoint(op,commands[code]);
   obj[k](...copy(args));
  }
  if(tick===clip.length&&fieldSample(op)!==clip.finish)error=tick;
 }
 function rewind(){
  tick=offset=action=0;packet=error=null;
  op=startState(clip.initial,clip.health);between();
 }
 function advance(count,events=null){
  const end=Math.min(clip.length,tick+Math.max(0,Math.floor(count)));
  while(tick<end&&error===null){
   if(op.status!=='active'||op.player.choosing){error=tick;break;}
   const row=clip.rows[offset];
   if(row?.[0]===tick){offset++;packet=controls(row);}
   op.step(STEP,packet);tick++;
   if(tick%MARK===0&&fieldSample(op)!==clip.marks[tick/MARK-1])error=tick;
   between();
   const batch=op.drain();
   if(events&&batch.length)events(batch);
  }
  return tick;
 }
 rewind();
 return {
  get op(){return op;},get tick(){return tick;},get aim(){return !!packet?.aim;},
  get error(){return error;},get verified(){return error===null&&tick===clip.length;},
  advance,rewind,
  seek(target,budget=Infinity){
   const at=Math.min(clip.length,Math.max(0,Math.round(target)));
   if(at<tick||error!==null&&at<=error)rewind();
   return advance(Math.min(at-tick,budget));
  }
 };
}
