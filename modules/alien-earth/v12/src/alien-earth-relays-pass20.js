import { EarthEngine, ROOM_BY_ID, advanceBody, clamp, near } from './alien-earth-core.js';
import { EARTH_DATA } from './alien-earth-data.js';
import { EARTH_FIELD_RECORDS_V12 } from './alien-earth-records-pass12.js';

// Training routes use the actual room geometry but a separate play session.
// The archive index is a location reference, never a claim of authorship.
export const EARTH_RELAY_KEY_V20='earth.field-relays.20';
const pairs=[
  ['R11','joe'],['R37','wendy'],['R01','sylvia'],['R04','arthur'],
  ['R21','curly-neverland'],['R29','boy'],
  ...EARTH_FIELD_RECORDS_V12.map(({room,role})=>[room,role])
];
export const EARTH_RELAYS_V20=Object.freeze(pairs.map(([room,costume],i)=>{
  const role=costume==='curly-neverland'?'curly':costume;
  const name=EARTH_DATA.referenceCast.find(person=>person.id===role).name;
  const site=ROOM_BY_ID[room],archive=site.archive.id,z=site.mode==='SIDE'?125:184;
  // Project the archive onto the clear front lane. In aft rooms the two
  // receivers are to its left. The lettering changes from one room to the next.
  const x=site.archive.x,sign=x>1000?-1:1;
  const mark=(code,d)=>Object.freeze({code,x:x+sign*d,z});
  const marks=Object.freeze([mark(archive,0),mark(i%2?'B':'A',374),mark(i%2?'A':'B',606)]);
  const sheets=costume==='wendy'?['wendy-walk-left','wendy-walk-right']:[costume+'-relay'];
  return Object.freeze({role,name,costume,room,archive,sheets:Object.freeze(sheets),marks,
    receiver:i%3===1?1:2,spawn:x+sign*286,sign,z,index:i});
}));

const byCostume=new Map(EARTH_RELAYS_V20.map(r=>[r.costume,r]));
const limits=r=>[Math.min(r.marks[0].x,r.marks[2].x)-32,Math.max(r.marks[0].x,r.marks[2].x)+32];

// Never deserialize room IDs, score, archive text or geometry from storage.
export function readEarthRelayV20(state){
  const fresh={done:[],current:null};
  if(!Array.isArray(state?.done)||state.done.length>byCostume.size||
     new Set(state.done).size!==state.done.length||!state.done.every(k=>byCostume.has(k)))return fresh;
  const done=[...state.done],p=state.current,r=byCostume.get(p?.costume);
  if(!r)return {done,current:null};
  const [min,max]=limits(r);
  if(!Number.isFinite(p.x)||p.x<min||p.x>max||![-1,1].includes(p.facing)||typeof p.loaded!=='boolean')return {done,current:null};
  return {done,current:{costume:r.costume,x:p.x,facing:p.facing,loaded:p.loaded}};
}

export class EarthRelayEngineV20 extends EarthEngine{
  constructor(costume,state){
    super();
    const r=byCostume.get(costume);
    if(!r)throw new RangeError('Unknown field relay');
    this.relay=r;
    this.state.chapter=EARTH_DATA.chapters.findIndex(c=>c.id===ROOM_BY_ID[r.room].chapter);
    this.loadRoom(r.room);
    this.enemies=[];this.hazards=[];this.lures=[];
    const {done,current}=readEarthRelayV20(state),resume=current?.costume===costume?current:null;
    Object.assign(this.player,{x:resume?.x??r.spawn,z:r.z,facing:resume?.facing??-r.sign});
    this.done=done;this.loaded=resume?.loaded??false;this.arrived=false;
    this.distance=0;this.moving=false;
  }
  get target(){return this.relay.marks[this.loaded?this.relay.receiver:0];}
  get inReach(){return near(this.player,this.target,48,10);}
  relayProgress(){
    const {x,facing}=this.player;
    return {done:[...this.done],current:this.arrived?null:{costume:this.relay.costume,x,facing,loaded:this.loaded}};
  }
  update(dt,input={}){
    if(this.arrived)return;
    const elapsed=clamp(Number(dt)||0,0,.05),p=this.player,from=p.x;
    this.time+=elapsed;this.state.playSeconds+=elapsed;
    const dx=clamp(Number(input.x)||0,-1,1)*214*elapsed;
    advanceBody(this.room,p,clamp(from+dx,...limits(this.relay))-from,0);
    this.moving=Math.abs(p.x-from)>.01;
    if(this.moving){this.distance+=Math.abs(p.x-from);p.facing=Math.sign(p.x-from);}
  }
  interact(){
    if(this.arrived)return 'complete';
    if(!this.inReach)return this.relay.marks.some(mark=>near(this.player,mark,48,10))?'wrong':'far';
    if(!this.loaded){this.loaded=true;return 'collected';}
    this.arrived=true;this.moving=false;
    if(!this.done.includes(this.relay.costume))this.done.push(this.relay.costume);
    return 'delivered';
  }
}

// A companion can continue moving after the player has stopped. Sample Joe's
// own world position, resetting at doors, teleports and missing time steps.
export function earthEscortStrideV20(memory,engine){
  const a=engine.escortActor;
  if(!a||!engine.state.escort||engine.room.duct)return null;
  const prior=memory.get(a),{x,z}=a,t=engine.state.playSeconds;
  if(prior&&prior.t===t&&prior.x===x&&prior.z===z)return prior;
  const next={x,z,t,facing:prior?.facing||engine.player.facing,distance:0,moving:false};
  if(prior&&t>prior.t&&t-prior.t<=.051){
    const d=Math.hypot(x-prior.x,(z-prior.z)/.48);
    if(d>.01&&d<22){
      next.moving=true;
      next.distance=prior.distance+d;
      if(Math.abs(x-prior.x)>.01)next.facing=Math.sign(x-prior.x);
    }
  }
  memory.set(a,next);
  return next;
}
