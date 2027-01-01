import {hiveRoomHeight} from './hive-layout.mjs';
import {installHiveArchSolids} from './hive-arch-solids.mjs';
import {installDerelictArchSolids} from './derelict-arch-solids.mjs';
// V192 — Deterministic play spaces. One format for mission interiors, open ground, the VESTA-6 decks and the player's colony:
// axis-aligned solid boxes (metres, Y up), doors, vents, props, lamps and named points. Rendering and simulation share it.
import {distanceField} from './distance-field.mjs';
import {doorSolids} from './bulkheads.mjs';
import {dispatchComplex} from './dispatch-complex.mjs';
import {installSentryTerminalEnvelope} from './sentry-terminal-envelope.mjs';
import {setDoorModes} from './devices.mjs';
import {landmarkOf,landmarkSpot} from './landmarks.mjs';
import {fittedBoxes,HANGAR_C,HANGAR_MODEL_PARTS,hangarVehicleBoxes,parkedVehicleBoxes} from './aboard-plan.mjs';
import {box} from '../core/collision.mjs';
import {getStructureProfile,GRID_UNIT_M} from '../core/citybuilder-catalog.mjs';
import {deckedShip} from './wells.mjs';
import {DERELICT_HULL_ENVELOPE,derelictHullBoxes} from './derelict-hull-envelope.mjs';
import {createPalaSite} from './pala-station.mjs';
import {createHadleyRpgSite} from './hadley-rpg-site.mjs';
import {createDerelictRpgSite} from './derelict-rpg-site.mjs';
import {installHadleyOpsArchitecture} from './hadley-ops-architecture.mjs';
import {pilotBaseLipBoxes} from './derelict-pilot-envelope.mjs';

export const CELL=10;
export const SURFACE_LANDING=Object.freeze({x:0,z:-58});
// Clear the measured deployed airframe, including prop radius and a one-metre working margin.
const LANDING_PARTS=HANGAR_MODEL_PARTS.ud4l.map(([,x0,,z0,x1,,z1])=>({minX:x0+SURFACE_LANDING.x,maxX:x1+SURFACE_LANDING.x,minZ:z0+SURFACE_LANDING.z,maxZ:z1+SURFACE_LANDING.z}));
const clearLanding=(x,z,radius)=>LANDING_PARTS.every(b=>Math.hypot(Math.max(b.minX-x,0,x-b.maxX),Math.max(b.minZ-z,0,z-b.maxZ))>radius+1);
const landingPropRadius=(kind,w,d,scale)=>kind==='tree'?3.3*scale:Math.hypot(w,d)/2;
export function rng(key){let h=2166136261;for(const c of String(key))h=Math.imul(h^c.charCodeAt(0),16777619);
 return()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;};}
const pick=(r,a)=>a[Math.floor(r()*a.length)%a.length];

const ROOM_KINDS={
 colony:['admin','habitat','mess','services','lab','storage','generator'],station:['ward','control','storage','quarters','services','lab'],
 ship:['bridge','cryo','storage','engine','mess','services'],hive:['nest','nest','generator','services'],
 ruin:['gallery','gallery','urns','orrery'],forge:['furnace','furnace','storage','quarters','services']
};
// Corner props never stand in front of a door: doors open at the middle of each wall.
const ROOM_PROPS={
 admin:['desk','locker','crt','crate'],habitat:['bunk','bunk','locker','table'],mess:['table','table','locker','counter'],services:['pipes','breaker','crate','locker'],
 lab:['tank','medbed','crt','tank'],storage:['crate','crate','barrel','crate'],generator:['generator','pipes','breaker','barrel'],ward:['medbed','medbed','locker','crt'],
 control:['desk','crt','crt','locker'],quarters:['bunk','bunk','locker','crate'],bridge:['desk','crt','crt','desk'],cryo:['cryo','cryo','cryo','crt'],
 engine:['generator','pipes','pipes','breaker'],nest:['egg','egg','resin','resin'],gallery:['column','column','column','column'],urns:['urn','urn','urn','urn'],orrery:['column','urn','column','urn'],
 furnace:['crucible','pipes','barrel','pipes'],pad:['crate','barrel','crate','light']
};
const PROP_SIZE={desk:[1.8,.9,.9],locker:[1,2,.6],crt:[1,1.5,.8],crate:[1.3,1.3,1.3],bunk:[2,1.9,1],table:[2.4,.8,1.75],rack:[2,2.2,.55],counter:[2.2,1,.8],pipes:[1.6,2.6,.6],breaker:[1,1.9,.5],
 tank:[1.1,1.785,1],medbed:[2.1,1,1],barrel:[.8,1.1,.8],generator:[2,2.2,1.6],cryo:[2.2,1.2,1],egg:[.8,.9,.8],resin:[1.6,2.4,1.4],column:[1.4,3.3,1.4],urn:[.7,1.5,.7],crucible:[2,2.2,2],
 light:[.5,3,.5],tree:[.7,8,.7],rock:[4,3,4],shelter:[6,3,6],loader:[1.6,2.6,1.6],holo:[2.4,1,2.4]};
// V199 — Working furniture. `FEATURES` stands at the middle of a wall that has no door, so a room says what it is for.
Object.assign(PROP_SIZE,{serverrack:[.75,2.3,.9],workbench:[2,1.8,.95],boiler:[1.5,2.6,1.1],shelf:[2.5,2.6,.9],basin:[.9,1.95,.5],shower:[.95,2.2,.95],vending:[1,1.9,.8],admindesk:[2.1,1.1,.9],scanner:[2,1.9,2.4],hydro:[2.55,2.1,.75],drawings:[1.9,1.1,.08],medcab:[.8,.8,.3],welder:[1,1.3,1.3],terminal:[.5,1.05,.4],
 rover:[3,3.4,5.4],truck:[3,3.3,8.3],forklift:[1.6,2.3,3.7],drill:[2.9,3,8.5],digger:[2.8,4.1,6.5],sciencerover:[2.9,3,4.6],carrier:[3.2,3,7.5],battletank:[3.8,2.8,7],launcher:[3.3,3.5,7],howitzer:[3,3.6,8.5],fueltank:[2,3.2,4.6],pump:[.85,1.95,.6],dish:[2.7,3.4,2.3]});
// Fittings of a Conestoga, as seen aboard the Sulaco.
Object.assign(PROP_SIZE,{cage:[2.5,2.5,0.5],armbench:[2.2,1.9,0.88],conn:[2.5,2.44,0.98],conseat:[0.8,1.42,1.2],bench4:[2.5,0.94,0.6],cratebay:[2.45,1.7,1.35],cryowall:[5,3.35,0.8],cryopod:[1.35,1.9,3.4],flood:[1.3,2.6,1.05],foodwall:[5,3,0.6],kiosk:[1.6,1.86,1.02],lockers5:[2.5,2.2,0.62],messcounter:[2.55,1.42,1.35],messpanels:[5,3,0.75],missilecart:[1.2,1.31,3.45],missilerack:[2.25,2.55,2.55],powercart:[1.5,1.35,0.95],showers:[2.5,2.5,1.52],wake:[2.3,1.35,0.95],bomblift:[1.35,2.1,4]});
Object.assign(PROP_SIZE,{column3:[2.9,5,2.9],exchanger:[2.5,5,1.75]});
const FEATURES={admin:['admindesk','serverrack','terminal','shelf'],habitat:['basin','drawings','shower','desk'],mess:['vending','counter','terminal','basin'],services:['workbench','boiler','shelf','welder'],lab:['medcab','serverrack','hydro','terminal'],storage:['shelf','shelf','terminal','shelf'],generator:['boiler','terminal','workbench','boiler'],ward:['medcab','basin','serverrack','medcab'],control:['serverrack','terminal','serverrack','desk'],quarters:['basin','desk','shower','drawings'],bridge:['serverrack','terminal','serverrack','terminal'],cryo:['terminal','medcab','basin','terminal'],engine:['boiler','terminal','workbench','serverrack']};
const HANGING={medcab:1.15,drawings:1.05,terminal:.75};
export const propSize=kind=>PROP_SIZE[kind]??[1,1,1];

import {prepareLane} from './range-course.mjs';
export function indoorSite({id,env,rooms,links,start,height=3.4,openRooms=[],seed='site'}){
 const r=rng(seed),byCell=new Map(rooms.map(m=>[m.gx+','+m.gz,m]));
 const boxes=[],doors=[],props=[],lamps=[],vents=[],half=CELL/2,T=.2;
 for(const m of rooms){m.x=m.gx*CELL;m.z=m.gz*CELL;m.open=openRooms.includes(m.id);}
 const linked=new Map(links.map(l=>[[l.a,l.b].sort().join('|'),l]));
 const wall=(x0,z0,x1,z1,y0,y1,mat='wall')=>boxes.push({...box('w'+boxes.length,[x0,y0,z0],[x1,y1,z1]),mat});
 for(const m of rooms){
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const n=byCell.get((m.gx+dx)+','+(m.gz+dz));
   if(n&&(dx<0||dz<0))continue;
   const link=n&&linked.get([m.id,n.id].sort().join('|')),mat=m.open&&(!n||n.open)?'fence':'wall';
   const gap=link?(link.gap??(link.wide?7:2.4)):0,H=mat==='fence'?2.4:height;
   if(dx){const x=m.x+dx*half;
    if(!link)wall(x-T,m.z-half-T,x+T,m.z+half+T,0,H,mat);
    else{wall(x-T,m.z-half-T,x+T,m.z-gap/2,0,H,mat);wall(x-T,m.z+gap/2,x+T,m.z+half+T,0,H,mat);if(!link.wide)wall(x-T,m.z-gap/2,x+T,m.z+gap/2,2.5,H,'lintel');}
    if(link&&!link.wide)doors.push({id:'d'+doors.length,x,z:m.z,axis:'x',width:gap,a:m.id,b:n.id,open:0,welded:false});
   }else{const z=m.z+dz*half;
    if(!link)wall(m.x-half-T,z-T,m.x+half+T,z+T,0,H,mat);
    else{wall(m.x-half-T,z-T,m.x-gap/2,z+T,0,H,mat);wall(m.x+gap/2,z-T,m.x+half+T,z+T,0,H,mat);if(!link.wide)wall(m.x-gap/2,z-T,m.x+gap/2,z+T,2.5,H,'lintel');}
    if(link&&!link.wide)doors.push({id:'d'+doors.length,x:m.x,z,axis:'z',width:gap,a:m.id,b:n.id,open:0,welded:false});
   }
  }
  // A tall room rises above the common ceiling: four more walls, from one height to the other.
  if(m.tall>height)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=m.x+dx*half,z=m.z+dz*half,a=dx?T:half+T,b=dx?half+T:T;wall(x-a,z-b,x+a,z+b,height,m.tall);}
  const kit=m.props??ROOM_PROPS[m.kind]??['crate'];
  [[-1,-1],[1,1],[1,-1],[-1,1]].forEach(([sx,sz],i)=>{const k=kit[i];if(!k)return;const [w,h,d]=propSize(k);
   const px=m.x+sx*(half-T-w/2-.25),pz=m.z+sz*(half-T-d/2-.25);
   props.push({kind:k,x:px,y:0,z:pz,yaw:sz>0?Math.PI:0,room:m.id});
   boxes.push({id:'p'+boxes.length,min:[px-w/2,0,pz-d/2],max:[px+w/2,h,pz+d/2],mat:'prop'});});
  lamps.push({x:m.x,y:(m.tall??height)-.25,z:m.z,room:m.id,flicker:r()<.22,outdoor:m.open});
  if(!m.open&&m.vent!==false)vents.push({x:m.x+(r()<.5?-2.6:2.6),z:m.z+(r()<.5?-2.6:2.6),room:m.id});
 }
 for(const m of rooms){const list=m.fit??(['colony','station','ship'].includes(env)?FEATURES[m.kind]:null);if(!list||m.open||m.bare)continue;let n=m.fit?0:(m.gx*3+m.gz*5)&3;
  for(const [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){const b=byCell.get((m.gx+dx)+','+(m.gz+dz));if(b&&linked.has([m.id,b.id].sort().join('|')))continue;const k=m.fit?list[n++]:list[n++%list.length];if(!k)continue;const [w,h,d]=propSize(k),o=half-T-d/2-.04,x=m.x+dx*o,z=m.z+dz*o,y=HANGING[k]??0,a=dx?d:w,c=dx?w:d;if(h>(m.tall??height)-.04)continue;
   props.push({kind:k,x,y:0,z,yaw:dx?-dx*Math.PI/2:dz>0?Math.PI:0,room:m.id});if(!y||k==='terminal')boxes.push({id:'f'+boxes.length,min:[x-a/2,0,z-c/2],max:[x+a/2,y+h,z+c/2],mat:'prop'});}}
 const xs=rooms.map(m=>m.x),zs=rooms.map(m=>m.z),s=rooms.find(m=>m.id===start);
 return {id,env,indoor:true,height,rooms,links,boxes,doors,props,lamps,vents,
  bounds:{minX:Math.min(...xs)-half,maxX:Math.max(...xs)+half,minZ:Math.min(...zs)-half,maxZ:Math.max(...zs)+half},
  spawn:{x:s.x,z:s.z-1.5},exit:{x:s.x,z:s.z-2.2},ground:()=>0,navStep:1};
}

function roomDepths(rooms,links,start){
 const d=new Map([[start,0]]),q=[start];
 while(q.length){const a=q.shift();for(const l of links){const b=l.a===a?l.b:l.b===a?l.a:null;if(b!==null&&!d.has(b)){d.set(b,d.get(a)+1);q.push(b);}}}
 return d;
}
function missionInterior(m,seed){
 const r=rng(m.id+':'+seed),kinds=ROOM_KINDS[m.env]??ROOM_KINDS.colony;
 const total=Math.min(22,Math.max(12,m.objectives.length*3+4)),rooms=[{id:'pad',gx:0,gz:0,kind:'pad',vent:false}],links=[];
 const used=new Map([['0,0',rooms[0]]]);
 const add=(from,gx,gz)=>{const n={id:'r'+rooms.length,gx,gz,kind:kinds[(rooms.length-1)%kinds.length]};rooms.push(n);used.set(gx+','+gz,n);links.push({a:from.id,b:n.id});return n;};
 add(rooms[0],0,1);
 for(let guard=0;rooms.length<total&&guard<900;guard++){
  // Growing mostly from recent rooms keeps a route to follow; the remaining draws open side branches.
  const from=r()<.62?rooms[rooms.length-1]:rooms[1+Math.floor(r()*(rooms.length-1))];
  if(from.id==='pad')continue;
  const [dx,dz]=pick(r,[[1,0],[-1,0],[0,1],[0,1]]),x=from.gx+dx,z=from.gz+dz;
  if(z<1||Math.abs(x)>4||used.has(x+','+z))continue;add(from,x,z);
 }
 // Loops: no dead end should decide a chase.
 for(const a of rooms)for(const [dx,dz] of [[1,0],[0,1]]){const b=used.get((a.gx+dx)+','+(a.gz+dz));
  if(!b||a.id==='pad'||b.id==='pad'||links.some(l=>(l.a===a.id&&l.b===b.id)||(l.a===b.id&&l.b===a.id)))continue;
  if(r()<.55)links.push({a:a.id,b:b.id,wide:r()<.25});}
 const outside=['colony','hive','ruin','forge'].includes(m.env);
 const depth=roomDepths(rooms,links,'pad'),order=rooms.slice(1).sort((a,b)=>depth.get(a.id)-depth.get(b.id)||a.gx-b.gx);
 const objectiveRoom=i=>order[Math.min(order.length-1,Math.round((i+1)*(order.length-1)/m.objectives.length))];
 // Keep the 4.10 m guard under the common hive clearance and preserve the original weldable doorways.
 const brood=m.id==='ch08-solstice-hive'&&m.boss==='queen'&&objectiveRoom(0);
 const height=hiveRoomHeight(m,m.big?5.2:3.4);
 if(brood)brood.tall=height;
 const site=indoorSite({id:m.id,env:m.env,rooms,links,start:'pad',openRooms:outside?['pad']:[],height,seed:m.id+seed});
 if(brood)site.broodRoom=brood.id;
 site.points=m.objectives.map((o,i)=>{const rm=objectiveRoom(i);
  return {x:rm.x+(i%2?1.4:-1.4),z:rm.z+(i%3-1)*1.2,room:rm.id};});
 site.spots=order.slice(1).map(rm=>({x:rm.x,z:rm.z,room:rm.id,depth:depth.get(rm.id)}));
 return site;
}

export function surfaceGround(seed){
 const r=rng('ground'+seed),w=Array.from({length:5},()=>[r()*.05+.02,r()*.05+.02,r()*6.28,r()*.7+.35]);
 return(x,z)=>{let h=0;for(const [a,b,p,k] of w)h+=Math.sin(x*a+z*b+p)*k;const d=Math.hypot(x,z+52),flat=Math.min(1,Math.max(0,(d-18)/16));return h*flat;};
}
const FLORA={'planet-4':'conifer','OR-41':'steppe'};
function missionSurface(m,seed){
 const r=rng(m.id+':'+seed),n=m.objectives.length,boxes=[],props=[],lamps=[],R=74,wild=surfaceGround(m.id+seed),points=[];
 const a0=r()*.8-.4,dir=r()<.5?1:-1;
 m.objectives.forEach((o,i)=>{const t=n===1?.5:i/(n-1),a=a0+dir*(t*2.6-1.3),d=26+18*Math.sin(t*Math.PI)+r()*8;points.push({x:Math.sin(a)*d,z:Math.cos(a)*d-6});});
 const spawn={x:0,z:-52},path=[spawn,...points,spawn];
 // The ground of a landmark is levelled, and nothing else is set down on it.
 const lm=landmarkOf(m.id),at=lm?landmarkSpot(points,spawn,R):null,level=at?wild(at.x,at.z):0,ground=at?(x,z)=>{const k=Math.min(1,Math.max(0,(Math.hypot(x-at.x,z-at.z)-lm.r)/6));return level+(wild(x,z)-level)*k*k*(3-2*k);}:wild;
 const nearPath=(x,z,k)=>path.some((p,i)=>{if(!i)return false;const q=path[i-1],vx=p.x-q.x,vz=p.z-q.z,L=vx*vx+vz*vz||1,t=Math.max(0,Math.min(1,((x-q.x)*vx+(z-q.z)*vz)/L));return Math.hypot(x-q.x-vx*t,z-q.z-vz*t)<k;});
 const solid=(kind,x,z,s=1,yaw=0)=>{const [w,h,d]=propSize(kind).map(v=>v*s),y=ground(x,z);if(!clearLanding(x,z,landingPropRadius(kind,w,d,s))||at&&Math.hypot(x-at.x,z-at.z)<lm.r+Math.max(w,d)/2)return;props.push({kind,x,y,z,yaw,scale:s});boxes.push({id:'s'+boxes.length,min:[x-w/2,y-2,z-d/2],max:[x+w/2,y+h,z+d/2],mat:'prop'});};
 for(let i=0,tries=0;i<44&&tries<500;tries++){const x=(r()*2-1)*(R-4),z=(r()*2-1)*(R-4);if(Math.hypot(x,z+52)<16||nearPath(x,z,6))continue;solid('rock',x,z,.5+r()*1.6,r()*6.28);i++;}
 const flora=FLORA[m.worldId]??null;if(flora==='conifer'){const t=rng(m.id+':trees:'+seed);for(let i=0,k=0;i<95&&k<900;k++){const x=(t()*2-1)*(R-3),z=(t()*2-1)*(R-3);if(Math.hypot(x,z+52)<15||nearPath(x,z,7.5)||boxes.some(b=>x>b.min[0]-1&&x<b.max[0]+1&&z>b.min[2]-1&&z<b.max[2]+1))continue;solid('tree',x,z,.75+t()*.6,t()*6.28);i++;}}
 points.forEach((p,i)=>{const s=i%2?1:-1;solid('shelter',p.x+s*7.5,p.z+3.2,1);solid('crate',p.x-s*3.4,p.z+2.4);solid('barrel',p.x-s*3.6,p.z-2);lamps.push({x:p.x+s*2.6,y:ground(p.x,p.z)+3,z:p.z+2.8,outdoor:true});});
 // Working machines beside the shelters: what a site does shows from the road.
 if(!m.homageSite)points.forEach((p,i)=>{const k=['rover','digger','sciencerover','truck','drill'][(i+m.id.length)%5],s=i%2?-1:1,[w,,d]=propSize(k),x=p.x+s*10,z=p.z-5;if(Math.abs(x)>R-6||nearPath(x,z,4.6)||Math.hypot(x,z+52)<14||boxes.some(b=>x+w>b.min[0]&&x-w<b.max[0]&&z+d*.7>b.min[2]&&z-d*.7<b.max[2]))return;solid(k,x,z);});
 if(at)for(const [dx,dz,w,h,d] of lm.solids)boxes.push({id:'l'+boxes.length,min:[at.x+dx-w/2,level-2,at.z+dz-d/2],max:[at.x+dx+w/2,level+h,at.z+dz+d/2],mat:'prop'});
 solid('crate',-7,-55);solid('light',7,-46);lamps.push({x:7,y:3,z:-46,outdoor:true});
 for(const [x0,z0,x1,z1] of [[-R-1,-R-1,-R,R+1],[R,-R-1,R+1,R+1],[-R-1,-R-1,R+1,-R],[-R-1,R,R+1,R+1]])boxes.push({id:'b'+boxes.length,min:[x0,-20,z0],max:[x1,30,z1],mat:'bound'});
 return {id:m.id,env:'surface',flora,indoor:false,height:60,rooms:[],links:[],boxes,doors:[],props,lamps,vents:[],bounds:{minX:-R,maxX:R,minZ:-R,maxZ:R},spawn,exit:{x:0,z:-54},
  landmark:at?{id:lm.id,x:at.x,y:level,z:at.z}:null,ground,navStep:2,points,spots:points.map((p,i)=>({x:p.x+(i%2?9:-9),z:p.z+10,depth:i+1}))};
}
// A fortified post: outer wall with a gate to the south and a breach to the west, three zones to hold inside.
function missionBase(m,seed){
 const r=rng(m.base+':base'),R=74,g0=surfaceGround(m.base),C={x:0,z:16},W=33,D=27,boxes=[],props=[],lamps=[],buildings=[];
 const ground=(x,z)=>{const d=Math.hypot(Math.max(0,Math.abs(x-C.x)-W-2),Math.max(0,Math.abs(z-C.z)-D-2));return g0(x,z)*Math.min(1,d/16);};
 const solid=(kind,x,z,s=1,yaw=0)=>{const [w,h,d]=propSize(kind).map(v=>v*s),y=ground(x,z);if(!clearLanding(x,z,landingPropRadius(kind,w,d,s)))return;props.push({kind,x,y,z,yaw,scale:s});boxes.push({id:'s'+boxes.length,min:[x-w/2,y-2,z-d/2],max:[x+w/2,y+h,z+d/2],mat:'prop'});};
 const house=(profileId,x,z,w,d)=>{const p=getStructureProfile(profileId),h=buildingHeight(p),id='b'+buildings.length;buildings.push({id,profileId,category:p.category,kit:'frontier',name:p.name,x,z,w,d,h,progress:1});boxes.push({id,min:[x-w/2,0,z-d/2],max:[x+w/2,h,z+d/2],mat:'building'});};
 const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/8)),along=Math.abs(x1-x0)>Math.abs(z1-z0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,k=L/n,id='w'+buildings.length;buildings.push({id,profileId:'CB-DEF-01',category:'defense',kit:'frontier',name:'',x,z,w:k,d:1.4,h:3,yaw:along?0:Math.PI/2,progress:1});boxes.push({id,min:along?[x-k/2,-2,z-.7]:[x-.7,-2,z-k/2],max:along?[x+k/2,3,z+.7]:[x+.7,3,z+k/2],mat:'building'});}};
 const [x0,x1,z0,z1]=[C.x-W,C.x+W,C.z-D,C.z+D];wall(x0,z0,-5,z0);wall(5,z0,x1,z0);wall(x1,z0,x1,z1);wall(x1,z1,x0,z1);wall(x0,z1,x0,C.z+6);wall(x0,C.z-2,x0,z0);
 const A={x:-18,z:2},B={x:18,z:12},K={x:0,z:27};
 house('CB-DEF-04',-25,-4,5,5);house('CB-DEF-04',26,36,5,5);house('CB-ADM-01',0,36,15,8);house('CB-LOG-01',26,14,8,14);house('CB-HAB-01',-24,22,10,9);house('CB-HAB-01',-24,35,10,9);house('CB-SUP-01',14,-3,8,7);house('CB-LOG-02',17,33,8,7);
 for(const [k,x,z] of [['crate',-14,6],['crate',-15.4,-1.6],['barrel',-21.4,5],['crate',13,9],['crate',14.4,16],['barrel',21,8],['crate',-4.6,22],['crate',4.6,22],['barrel',5,30],['crate',-6,4],['crate',5,6],['crate',-2,12],['barrel',7,-6],['crate',-9,-6]])solid(k,x,z);
 solid('carrier',-9,-19);solid('launcher',27,2);solid('fueltank',-29,10);solid('forklift',19.5,20);solid('dish',-14,38);solid('battletank',11,-18);
 for(let i=0,t=0;i<30&&t<400;t++){const x=(r()*2-1)*(R-4),z=(r()*2-1)*(R-4);if(Math.abs(x-C.x)<W+5&&Math.abs(z-C.z)<D+5||Math.hypot(x,z+52)<16||Math.abs(x)<7&&z<0)continue;solid('rock',x,z,.5+r()*1.6,r()*6.28);i++;}
 for(const [x,z] of [[-14,-7],[14,2],[-12,16],[10,24],[-6,31],[6,-8]])lamps.push({x,y:4,z,outdoor:true});solid('crate',-7,-55);lamps.push({x:7,y:3,z:-46,outdoor:true});solid('light',7,-46);
 for(const [a,b,c,d] of [[-R-1,-R-1,-R,R+1],[R,-R-1,R+1,R+1],[-R-1,-R-1,R+1,-R],[-R-1,R,R+1,R+1]])boxes.push({id:'b'+boxes.length,min:[a,-20,b],max:[c,30,d],mat:'bound'});
 const zone={op_mast:A,op_depot:B,op_command:K,op_counter:K,op_wall:{x:0,z:-5},op_retake:B,op_last:K};
 return {id:m.id,env:'surface',base:m.base,flora:null,indoor:false,height:60,rooms:[],links:[],boxes,doors:[],props,lamps,vents:[],buildings,bounds:{minX:-R,maxX:R,minZ:-R,maxZ:R},spawn:{x:0,z:-52},exit:{x:0,z:-54},ground,navStep:2,
  points:m.objectives.map(q=>zone[q.stage]),flags:m.objectives.flatMap((q,i)=>q.type==='seize'?[{...zone[q.stage],index:i}]:[]),spots:[[-28,14],[27,24],[-16,30],[11,31],[0,48],[-46,18],[46,30],[25,2]].map(([x,z],i)=>({x,z,depth:i+1}))};
}
// Hadley's Hope, LV-426: the street between the garage and the barracks, the operations centre, then the passages behind it.
// `decor` is what the street shows, `corridor` rooms are the eight-sided passages: solid either side of a 2.3 m floor.
function missionHadley(m,seed){
 const defence=m.id==='homage-hadley-sentries';
 const C='corridor',R=[['pad',0,0,'pad',[]],['st1',0,1,'street',[]],['st2',0,2,'street',[]],['lock',0,3,C],['hub',0,4,'services',['locker','breaker','pipes','locker']],['ops',0,5,'control',['crt','crt','crt','locker']],
  ['ce',1,4,C],['mess',2,4,'mess',['table','table','counter','locker']],['cm',2,5,C],['medlab',2,6,'lab',[]],['quarters',2,7,'quarters',['bunk','bunk','locker','bunk']],['cq',1,7,C],
  ['cw',-1,4,C],['habitat',-2,4,'habitat',['bunk','bunk','locker','table']],['ch',-2,5,C],['stores',-2,6,'storage',['crate','barrel','crate','rack']],['power',-2,7,'generator',['generator','breaker','pipes','barrel']],['cp',-1,7,C],
  ['cn',0,6,C],['junction',0,7,'services',['pipes','crate','breaker','barrel']],['cx',0,8,C],['processor',0,9,'generator',['terminal',null,'pipes','barrel']],['nest',0,10,'nest',['resin','egg','egg','resin']]];
 if(defence)R.push(['tunnel-a',-3,4,'services',[]],['tunnel-b',-3,5,C],['tunnel-c',-3,6,'services',[]]);
 const rooms=R.map(([id,gx,gz,kind,props])=>({id,gx,gz,kind,props:props??[],tall:id==='processor'||id==='nest'?5.3:undefined,fit:{medlab:[],processor:[],nest:[]}[id],vent:kind===C||['street','pad'].includes(kind)||id==='processor'||id==='nest'?false:undefined})),street=['pad','st1','st2'];
 const links=['pad st1','st1 st2','st2 lock','lock hub','hub ops','hub ce','ce mess','mess cm','cm medlab','medlab quarters','quarters cq','cq junction','hub cw','cw habitat','habitat ch','ch stores','stores power','power cp','cp junction','ops cn','cn junction','junction cx','cx processor','processor nest'].map(t=>{const [a,b]=t.split(' ');return street.includes(b)?{a,b,wide:true,gap:CELL}:{a,b};});
 if(defence)links.push(...[['habitat','tunnel-a'],['tunnel-a','tunnel-b'],['tunnel-b','tunnel-c'],['tunnel-c','stores']].map(([a,b])=>({a,b,wide:true,gap:2.4})));
 const site=indoorSite({id:m.id,env:m.env,rooms,links,start:'pad',openRooms:street,seed:m.id+seed}),at=id=>rooms.find(q=>q.id===id);
 for(const b of site.boxes){if(b.mat==='fence'){b.mat='bound';b.max[1]=12;}
  // The front of the operations centre stands on this line and is drawn by its own model.
  else if(Math.abs(b.min[2]-24.8)<.01&&Math.abs(b.max[2]-25.2)<.01&&Math.abs(b.min[0]+b.max[0])<=10.3&&Math.abs(b.min[0])<5.3&&Math.abs(b.max[0])<5.3||Math.abs(b.min[2]-24.8)<.01&&Math.abs(b.max[2]-35.2)<.01&&b.mat==='wall')b.mat='bound';}
 const solid=(kind,x,z,yaw=0,room=null)=>{const [w,h,d]=propSize(kind);site.props.push({kind,x,y:0,z,yaw,room});site.boxes.push({id:'p'+site.boxes.length,min:[x-w/2,0,z-d/2],max:[x+w/2,h,z+d/2],mat:'prop'});};
 site.passages=[];
 for(const q of rooms.filter(q=>q.kind===C)){const along=links.some(l=>{const n=l.a===q.id?at(l.b):l.b===q.id?at(l.a):null;return n&&n.gx===q.gx;})?'z':'x';site.passages.push({x:q.x,z:q.z,axis:along});
  for(const s of [-1,1]){const a=s<0?-4.8:1.15,b=s<0?-1.15:4.8;site.boxes.push({id:'c'+site.boxes.length,min:along==='z'?[q.x+a,0,q.z-4.8]:[q.x-4.8,0,q.z+a],max:along==='z'?[q.x+b,3.4,q.z+4.8]:[q.x+4.8,3.4,q.z+b],mat:'prop'});}
  site.lamps.find(l=>l.room===q.id).y=2.75;}
 // Aliens (1986), medlab inspection: upright tubes in a row beside a viewing aisle.
 // Film still: https://www.imdb.com/title/tt0090605/mediaviewer/rm2691218176/
 // Canister reference: https://propstore.com/product/aliens-1986/lot-14-facehugger-stasis-tube/ ; the floor cabinet is a project support.
 // The 10 m room, two representative specimens and furniture spacing adapt that arrangement to this mission; they are not a measured set plan or the film's full inventory.
 const lab=at('medlab'),labProp=(id,kind,dx,dz,yaw=0,size=propSize(kind),extra={})=>{const [w,h,d]=size,turned=Math.abs(Math.sin(yaw))>.5,x=lab.x+dx,z=lab.z+dz,a=turned?d:w,b=turned?w:d,colliderId=id+':body';
  site.props.push({id,kind,x,y:0,z,yaw,room:lab.id,...extra});site.boxes.push({id:colliderId,min:[x-a/2,0,z-b/2],max:[x+a/2,h,z+b/2],mat:'prop'});return {x,z,colliderId};};
 site.specimens=[-1.4,1.4].map((dz,i)=>{const suffix=String(i+1).padStart(2,'0'),id='hh_specimen_'+suffix,propId='hh_medlab_tank_'+suffix,yaw=Math.PI/2,{x,z,colliderId}=labProp(propId,'tank',-3.5,dz,yaw,propSize('tank'),{specimenId:id}),y=1.324;
  return {id,propId,colliderId,room:lab.id,x,y,z,yaw,approach:{x:x+1.6,z,yaw:-Math.PI/2},scan:{x,y,z,range:2.1,facing:.7}};});
 for(const [i,dz] of [-1.8,1.8].entries())labProp('hh_medlab_bed_0'+(i+1),'medbed',2.35,dz,0,[2.1,1,1]);
 labProp('hh_medlab_instruments','crt',3.8,0,-Math.PI/2);
 labProp('hh_medlab_worktop','counter',-2.9,3.8,Math.PI);
 labProp('hh_medlab_basin','basin',4.5,-3.5,-Math.PI/2);
 Object.assign(site.lamps.find(l=>l.room===lab.id),{x:lab.x,y:3.1,z:lab.z,flicker:false});
 // Sublevel of the processor: the column in the middle, exchangers down both sides, the way round it on foot.
 const pr=at('processor');solid('column3',pr.x,pr.z,0,'processor');for(const s of [-1,1])for(const o of [-1.27,1.27]){const x=pr.x+s*3.85,z=pr.z+o;site.props.push({kind:'exchanger',x,y:0,z,yaw:-s*Math.PI/2,room:'processor'});site.boxes.push({id:'p'+site.boxes.length,min:[x-.9,0,z-1.25],max:[x+.9,5,z+1.25],mat:'prop'});}
 const ops=at('ops'),holo=[2.4,1,1.7];site.props.push({kind:'holo',x:ops.x,y:0,z:ops.z+.6,yaw:0,room:'ops'});site.boxes.push({id:'opstable',min:[ops.x-holo[0]/2,0,ops.z+.6-holo[2]/2],max:[ops.x+holo[0]/2,holo[1],ops.z+.6+holo[2]/2],mat:'prop'});
 // Reuse a physical operations console. Its placement and enclosure are SPEE adaptations;
 // remote power/round counters follow the sentry command post in Aliens (1986), special edition.
 const command=site.props.find(p=>p.room==='ops'&&p.kind==='crt'&&p.yaw===0&&p.x<ops.x),body=site.boxes.find(b=>b.mat==='prop'&&Math.abs((b.min[0]+b.max[0])/2-command.x)<.001&&Math.abs((b.min[2]+b.max[2])/2-command.z)<.001);
 command.id='hh_sentry_command';command.live=true;
 site.sentryConsole={id:command.id,x:command.x,y:1.28,z:command.z+.24,yaw:command.yaw,range:2.6,colliderId:body.id,prop:{...command}};
 installSentryTerminalEnvelope(site);
 site.decor=[['hh_operations',0,30.9,Math.PI,1],['hh_garage',-11.7,14.8,Math.PI/2],['hh_module',10.2,15.9,-Math.PI/2],['hh_windbreak',-9.6,1.9,Math.PI/2],['hh_windbreak',9.6,4.5,-Math.PI/2],['hh_windbreak',9.6,-5.5,-Math.PI/2],['hh_tower',15.5,-13,Math.PI],['daihotai_tractor',2.7,9.2,2.95],['hh_sign',4.1,-4.4,2.75],['hh_trike',.45,33.9,.5],['hh_trike',-18.2,41.3,2.2]].map(([id,x,z,yaw,front])=>({id,x,z,yaw,front:Boolean(front)}));
 site.horizon={id:'atmosphere_processor',x:-190,z:-240,yaw:.67,scale:.42};
 site.boxes.push({id:'tractor',min:[.7,0,5.7],max:[4.7,4.1,12.7],mat:'prop'});solid('barrel',-4.3,4.2);solid('crate',-4,21.6);solid('crate',4,19.8);solid('barrel',4.3,21.4);
 for(const [id,x,y,z] of [['pad',-4.6,5.6,2],['st1',4.6,5.2,15.6],['st2',-4.4,5.2,17.2]])Object.assign(site.lamps.find(l=>l.room===id),{x,y,z,flicker:id==='st1'});
 const depth=roomDepths(rooms,links,'pad'),goal={hh_ops:['ops',0,-2],hh_barricade:['ops',0,-3.65],hh_medlab:['medlab',-1.9,-1.4],hh_processor:['nest',0,1.6],hh_sentry_setup:['tunnel-a',0,1.9],hh_sentry_hold:['tunnel-a',0,1.9],hh_sentry_relay:['power',0,0]},barricade=site.doors.find(d=>d.a==='hub'&&d.b==='ops'||d.a==='ops'&&d.b==='hub');
 site.points=m.objectives.map(o=>{const [id,dx,dz]=goal[o.stage],q=at(id);return {x:q.x+dx,z:q.z+dz,room:id,...(o.stage==='hh_barricade'?{doorId:barricade.id}:{})};});
 if(defence){site.specimens=[];site.sentryPositions=[{x:-30,z:41,yaw:0},{x:-30,z:43,yaw:0}];}
 installHadleyOpsArchitecture(site);
 site.spots=rooms.filter(q=>!street.includes(q.id)&&q.kind!==C&&q.id!=='ops').sort((a,b)=>depth.get(a.id)-depth.get(b.id)).map(q=>({x:q.x,z:q.z,room:q.id,depth:depth.get(q.id)}));
 return site;
}
// Alien (1979): crescent wreck, ribbed entrance, fossilised pilot, egg hold.
// Film-visible landmarks are preserved; the metric route joining them is an original SPEE connector.
function missionDerelict(m,seed){
 const R=[['pad',-3,-4,'pad'],['ridge',-3,-3,'pad'],['entry',-3,-2,'gallery'],['passage',-3,-1,'gallery'],['vestibule',-3,0,'gallery'],['pilot',-3,1,'gallery'],['throat',-3,2,'gallery'],['eggs',-3,3,'nest'],['hold',-2,3,'nest'],['bypass',-2,2,'gallery'],['gallery',-2,1,'gallery']],
  rooms=R.map(([id,gx,gz,kind])=>({id,gx,gz,kind,props:[],fit:[],vent:false,tall:id==='pilot'?8.5:['eggs','hold'].includes(id)?7:undefined})),
  links=['pad ridge','ridge entry','entry passage','passage vestibule','vestibule pilot','pilot throat','throat eggs','eggs hold','hold bypass','bypass gallery','gallery pilot'].map(t=>{const [a,b]=t.split(' ');return {a,b,wide:true,gap:['pad','ridge'].includes(a)?10:3.2};}),
  site=indoorSite({id:m.id,env:m.env,rooms,links,start:'pad',height:5.3,openRooms:['pad','ridge'],seed:m.id+seed}),at=id=>rooms.find(q=>q.id===id);
 site.look='derelict';site.derelict={hull:{x:0,z:15},pilot:{x:-30,z:10},reference:'Alien (1979), theatrical cut',metricStatus:'ORIGINAL_CONNECTOR'};
 // The old route retains its room IDs and coordinates. Surround it with walkable
 // ground at the same elevation, rather than confining the exterior to two cells.
 const hull=DERELICT_HULL_ENVELOPE.bounds,margin=12;
 site.bounds={minX:Math.floor(Math.min(site.bounds.minX,hull.min[0]-margin)),maxX:Math.ceil(Math.max(site.bounds.maxX,hull.max[0]+margin)),minZ:Math.floor(Math.min(site.bounds.minZ,hull.min[2]+15-margin)),maxZ:Math.ceil(Math.max(site.bounds.maxZ,hull.max[2]+15+margin))};
 site.boxes=site.boxes.filter(b=>b.mat!=='fence');
 site.boxes.push(...derelictHullBoxes());
 const {minX,maxX,minZ,maxZ}=site.bounds,top=Math.ceil(hull.max[1]+4);
 for(const [id,min,max] of [
  ['west',[minX-1,0,minZ-1],[minX,top,maxZ+1]],['east',[maxX,0,minZ-1],[maxX+1,top,maxZ+1]],
  ['south',[minX-1,0,minZ-1],[maxX+1,top,minZ]],['north',[minX-1,0,maxZ],[maxX+1,top,maxZ+1]]
 ])site.boxes.push({id:'derelict-perimeter:'+id,min,max,mat:'bound'});
 site.exterior={metricStatus:'ORIGINAL_CONNECTOR',groundY:0,margin};
 site.outdoorAt=(x,z)=>!rooms.some(r=>!r.open&&Math.abs(r.x-x)<=CELL/2&&Math.abs(r.z-z)<=CELL/2);
 site.doors.length=0;site.decor=[{id:'derelict_hull',x:0,z:15,yaw:0},{id:'derelict_pilot',x:-30,z:10,yaw:0}];
 // Keep the pilot's dais solid and the observation aisle clear on all four sides.
 site.boxes.push({id:'pilot-dais',min:[-31.65,0,8.2],max:[-28.35,4.6,12.6],mat:'prop'});
 site.boxes.push(...pilotBaseLipBoxes(-30,10));
 site.derelictRibs=rooms.filter(q=>['entry','passage','vestibule','throat','bypass'].includes(q.id)).map(q=>({x:q.x,z:q.z,height:q.tall??site.height}));
 for(const id of ['eggs','hold']){const q=at(id);for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3],[-1.5,3],[1.5,-3]]){const x=q.x+dx,z=q.z+dz;site.props.push({kind:'egg',x,y:0,z,yaw:(dx+dz)*.2,room:id});site.boxes.push({id:'egg'+site.boxes.length,min:[x-.4,0,z-.4],max:[x+.4,.9,z+.4],mat:'prop'});}}
 const goals={de_signal:['ridge',0,-1],de_entrance:['entry',0,-2],de_pilot:['pilot',3.1,2.7],de_eggs:['eggs',0,0],de_return:['pad',0,-1]};
 site.points=m.objectives.map(o=>{const [id,dx,dz]=goals[o.stage],q=at(id);return {x:q.x+dx,z:q.z+dz,room:id};});
 const depth=roomDepths(rooms,links,'pad');site.spots=rooms.filter(q=>['eggs','hold','bypass'].includes(q.id)).map(q=>({x:q.x,z:q.z,room:q.id,depth:depth.get(q.id)}));
 site.lamps=[];
 site.spawn={x:-30,z:-42};site.exit={x:-30,z:-43};return site;
}
// The two ships of the archives, laid out after the films instead of drawn at random.
Object.assign(PROP_SIZE,{nmess:[2.9,1,2.9],nconsole:[2.5,2.34,.9],nseat:[.78,1.4,.7],floodtall:[1.3,2.6,1.05]});
function authoredShip(m,seed,{rooms:R,links:L,goals,height,extra}){
 const rooms=R.map(([id,gx,gz,kind,props=[],o={}])=>({id,gx,gz,kind,props,fit:[],vent:false,...o})),links=L.map(([a,b,gap])=>gap?{a,b,wide:true,gap}:{a,b});
 const site=indoorSite({id:m.id,env:m.env,rooms,links,start:'pad',height,seed:m.id+seed}),at=id=>rooms.find(q=>q.id===id);
 const block=(x,z,w,d,h)=>site.boxes.push({id:'q'+site.boxes.length,min:[x-w/2,0,z-d/2],max:[x+w/2,h,z+d/2],mat:'prop'});
 const solid=(kind,x,z,yaw=0,room=null)=>{const [w,h,d]=propSize(kind),t=Math.abs(Math.sin(yaw))>.5;site.props.push({kind,x,y:0,z,yaw,room});block(x,z,t?d:w,t?w:d,h);};
 for(const l of site.lamps)l.flicker=false;site.decor=[];
 extra(site,{at,block,solid,show:(id,x,z,yaw=0)=>site.decor.push({id,x,z,yaw}),lamp:(x,y,z)=>site.lamps.push({x,y,z,flicker:false,bare:true})});
 const depth=roomDepths(rooms,links,'pad');
 site.points=m.objectives.map(o=>{const [id,dx,dz]=goals[o.stage],q=at(id);return {x:q.x+dx,z:q.z+dz,room:id};});
 site.spots=rooms.filter(q=>q.id!=='pad'&&q.kind!=='corridor'&&q.id!=='muthur').sort((a,b)=>depth.get(b.id)-depth.get(a.id)).map(q=>({x:q.x+2.6,z:q.z-3,room:q.id,depth:depth.get(q.id)}));return site;
}
// Passages: a narrow floor between solid sides.
const passage=(site,rooms,model,step)=>{site.passages=[];site.corridor={id:model,step};for(const q of rooms){const z=site.links.some(l=>[l.a,l.b].includes(q.id)&&site.rooms.some(r=>r.id!==q.id&&[l.a,l.b].includes(r.id)&&r.gx===q.gx));site.passages.push({x:q.x,z:q.z,axis:z?'z':'x'});
 for(const s of [-1,1]){const a=s<0?-4.8:1.12,b=s<0?-1.12:4.8;site.boxes.push({id:'c'+site.boxes.length,min:z?[q.x+a,0,q.z-4.8]:[q.x-4.8,0,q.z+a],max:z?[q.x+b,2.6,q.z+4.8]:[q.x+4.8,2.6,q.z+b],mat:'prop'});}const l=site.lamps.find(l=>l.room===q.id);if(l)l.y=2.3;}};
const N1='nostromo_maze_panel',N2='nostromo_wall_ribbed',C0='corridor';
const missionNostromo=(m,seed)=>authoredShip(m,seed,{height:2.8,
 rooms:[['pad',0,0,'cryo',[],{lining:N1}],['a1',0,1,C0],['mess',0,2,'mess',[],{lining:N2}],['a2',-1,2,C0],['muthur',-2,2,'control'],['a3',0,3,C0],['bridge',0,4,'bridge',[],{lining:N2}],['a4',1,2,C0],['ward',2,2,'ward',['medbed',null,'crt','medbed'],{lining:N1}],['a5',2,3,C0],['stores',2,4,'storage',['crate','barrel','shelf','crate'],{lining:N2}],['a6',2,5,C0],['engine',2,6,'engine',['generator',null,'pipes','generator'],{lining:N2}],['a7',1,6,C0],['lock',0,6,'services',['locker','locker',null,null],{lining:N1}],['a8',0,5,C0],['shuttle-dock',-1,6,'dock',[],{bare:true,tall:6.4}]],
 links:[['pad','a1'],['a1','mess'],['mess','a2'],['a2','muthur'],['mess','a3'],['a3','bridge'],['mess','a4'],['a4','ward'],['ward','a5'],['a5','stores'],['stores','a6'],['a6','engine'],['engine','a7'],['a7','lock'],['bridge','a8'],['a8','lock'],['lock','shuttle-dock']],
 goals:{no_mother:['muthur',1.2,0],no_coolant:['stores',0,0],no_scuttle:['engine',0,-2.6],no_narcissus:['shuttle-dock',-2.25,0]},
 extra(site,{at,block,solid,show,lamp}){
  site.look='nostromo';passage(site,site.rooms.filter(q=>q.kind===C0),'nostromo_corridor',2.5);
  const p=at('pad');show('nostromo_cryo_hub',p.x,p.z-1);for(let i=1;i<8;i++)show('nostromo_cryopod',p.x,p.z-1,i*Math.PI/4);block(p.x,p.z-1,1.8,1.8,1.4);for(let i=1;i<8;i++){const a=i*Math.PI/4;block(p.x+Math.sin(a)*1.8,p.z-1+Math.cos(a)*1.8,1.1,1.1,1);}site.spawn={x:p.x,z:p.z+2.6};site.exit={x:p.x+3.4,z:p.z+3.2};
  const g=at('mess');solid('nmess',g.x,g.z,0,'mess');
  const u=at('muthur');Object.assign(site.lamps.find(l=>l.room==='muthur'),{x:u.x+3.6,y:2.4});show('nostromo_muthur',u.x,u.z,Math.PI/2);block(u.x-1.95,u.z,.5,4.2,2.6);for(const s of [-1,1]){block(u.x-.3,u.z+s*2,3.6,.5,2.6);}
  const b=at('bridge');for(const s of [-1,1]){show('nostromo_bridge_port',b.x+4.6*s,b.z,-s*Math.PI/2);for(const o of [-2.6,2.6])solid('nconsole',b.x+s*2.1,b.z+o,o>0?0:Math.PI,'bridge');for(const o of [-1.35,1.35])solid('nseat',b.x+s*2.1,b.z+o,o>0?0:Math.PI,'bridge');}
  const e=at('engine');solid('column3',e.x,e.z+1.2,0,'engine');
  // Original connector: a walkable embarkation threshold beside the existing exterior shuttle, not a reconstructed cabin.
  const dock=at('shuttle-dock'),door=site.doors.find(d=>[d.a,d.b].includes('shuttle-dock'));
  site.boarding={room:dock.id,doorId:door.id,at:{x:dock.x-2.25,z:dock.z},model:'narcissus'};site.exit={...site.boarding.at};
  site.shuttle={id:'narcissus',x:dock.x-13.5,y:1.83,z:dock.z,yaw:-Math.PI/2,scale:1,body:{min:[dock.x-22.5,0,dock.z-7.9],max:[dock.x-3.6,5.2,dock.z+7.9]}};
  site.boxes.push({id:'narcissus-hull',...site.shuttle.body,mat:'prop'});
  for(const b of site.boxes)if(b.mat==='wall'&&Math.abs((b.min[0]+b.max[0])/2-(dock.x-5))<.01&&b.min[2]>=dock.z-5.3&&b.max[2]<=dock.z+5.3)b.mat='bound';
  lamp(dock.x-1,5.8,dock.z);lamp(dock.x-10,6,dock.z);
 }});
const missionSulaco=(m,seed)=>{const W='sulaco_hangar_wall',H={lining:W,pit:true};return authoredShip(m,seed,{height:8.2,
 rooms:[['pad',0,0,'hangar',[],H],['h2',1,0,'hangar',[],H],['h3',0,1,'hangar',[],H],['h4',1,1,'hangar',[],H],['h5',0,2,'hangar',[],H],['h6',1,2,'hangar',[],H],['h7',0,3,'hangar',[],H],['h8',1,3,'hangar',[],H],['h9',0,4,'hangar',[],H],['h10',1,4,'hangar',[],H]],
 links:[['pad','h2',CELL],['pad','h3',CELL],['h2','h4',CELL],['h3','h4',CELL],['h3','h5',CELL],['h4','h6',CELL],['h5','h6',CELL],['h5','h7',CELL],['h6','h8',CELL],['h7','h8',CELL],['h7','h9',CELL],['h8','h10',CELL],['h9','h10',CELL]],
 goals:{su_loader:['pad',2.4,-2.2],su_queen:['h4',0,0],su_airlock:['h3',3.9,2.4]},
 extra(site,{at,block,solid,show,lamp}){
  // The added rear work apron is a project adaptation; the encounter's six original rooms and goals stay in place.
  site.boxes=site.boxes.filter(b=>b.mat!=='wall'||b.min[0]<-4.79||b.max[0]>14.79||b.min[2]<-4.79||b.max[2]>44.79);
  site.look='vesta6';for(const q of site.rooms)for(const a of [-2.5,2.5])for(const b of [-2.5,2.5])if(!(q.id==='h3'&&a<0&&b>0))show('sulaco_hangar_floor',q.x+a,q.z+b);
  site.airlock={x:-2.5,z:12.5,depth:4,open:0,eject:0,loader:'parked'};
  // The archive stages the grapple over this well; the player stays on its rim until ladder traversal exists.
  block(-2.5,12.5,3.4,4.4,1);
  solid('loader',2.4,-3.9,0,'pad');site.parkedLoaderCollider=site.boxes.at(-1).id;
  solid('missilerack',-3.1,-.6,0,'pad');solid('missilecart',13,-2.6,.0,'h2');solid('powercart',6.2,-4,0,'h2');solid('cratebay',-3.4,3,Math.PI/2,'pad');solid('cratebay',13.4,28,-Math.PI/2,'h8');solid('bomblift',-3.6,30,0,'h7');solid('kiosk',8.2,-3.9,0,'h2');
  site.ship={x:5,z:34,yaw:0,full:true};site.crane={x:-1.5,z:22,yaw:0};site.boxes.push(...parkedVehicleBoxes('ud4l',site.ship,'sulaco'),...parkedVehicleBoxes('sulaco_dropship_crane',site.crane,'sulaco'));show('sulaco_dropship_crane',site.crane.x,site.crane.z);
  for(const [x,z] of [[-3.6,6.5],[3.6,26.5],[13.6,8]]){solid('flood',x,z,x<5?Math.PI/2:-Math.PI/2);lamp(x+(x<5?1:-1),2.5,z);}
  for(const z of [2.5,7.5,22.5])show('sulaco_catwalk',14.75,z,-Math.PI/2);show('sulaco_bay_door',-4.7,17.5,Math.PI/2);show('sulaco_chain_hoist',4,14);
 }});};
// V201 — A held post in quiet times: the same ground as the assault, with somebody to talk to and a way back.
export function createPostSite(mission,seed=2179){
 const site=createMissionSite(mission,seed);site.id=mission.base+':visit';site.stations=[{id:'leave-post',x:site.spawn.x,z:site.spawn.z-2.5},{id:'post-desk',x:0,z:30}];return site;
}
function firingLane(m,seed){
 const rooms=Array.from({length:5},(_,i)=>({id:'lane'+i,kind:i?'corridor':'workshop',gx:0,gz:i,props:i?[]:['locker',null,'crate'],bare:true,vent:false}));
 const links=rooms.slice(1).map((q,i)=>({a:rooms[i].id,b:q.id,...(m.course==='recovery'&&i<3?{}:{wide:true,gap:9})}));
 const site=indoorSite({id:m.id,env:'station',rooms,links,start:'lane0',height:4.5,seed});
 site.exit={x:2.9,z:-2.7};site.points=[{x:0,z:13,room:'lane1'}];
 site.spots=rooms.slice(1).map(({x,z,id},depth)=>({x,z,room:id,depth:depth+1}));
 site.lanes=m.course==='blackout'||m.course==='recovery'?null:[[-2,3,0],[0,6,0],[2.5,10,.65],[-2,16,.85],[.7,27,1.8],[-1.2,38,2.1]];
 return site;
}
export function createMissionSite(mission,seed=2179){
 if(!Number.isSafeInteger(seed)||seed<0)throw Error('Invalid site seed');
 const site=mission.id==='record-katanga'?createPalaSite(mission,seed,indoorSite,roomDepths):
  mission.dispatch?dispatchComplex(mission,seed,indoorSite,rng):mission.id==='training-arsenal'?firingLane(mission,seed):['homage-hadley-rpg','homage-hadley-sentries-rpg'].includes(mission.id)?createHadleyRpgSite(mission,seed):mission.id==='homage-derelict-rpg'?createDerelictRpgSite(mission,seed,{indoorSite,roomDepths,hullBoxes:derelictHullBoxes}):['homage-hadley','homage-hadley-sentries'].includes(mission.id)?missionHadley(mission,seed):mission.id==='homage-derelict'?missionDerelict(mission,seed):mission.id==='archive-nostromo'?missionNostromo(mission,seed):mission.id==='archive-sulaco'?missionSulaco(mission,seed):mission.base?missionBase(mission,seed):mission.decks?deckedShip(mission,seed,{indoorSite,roomDepths}):mission.env==='surface'?missionSurface(mission,seed):missionInterior(mission,seed);
 installDerelictArchSolids(site);
 installHiveArchSolids(site);
 setDoorModes(site,mission);
 if(mission.id==='training-arsenal'&&mission.course)prepareLane(site,mission.course);
 site.seed=seed;site.zeroG=site.airless=Boolean(mission.zeroG);site.underwater=Boolean(mission.underwater);
 return site;
}

// VESTA-6: four decks, every room a real function of the ship.
const DECKS={
 A:{rooms:[['lift',0,0,'corridor',[]],['bridge',0,1,'bridge',['crt',null,'locker','crt']],['ops',1,0,'control',['holo','crt','locker','crt']],['core',-1,0,'control',['breaker','crt','locker','pipes']],['colony',1,1,'control',['desk','crt','crt','locker']],['war',-1,1,'control',['crt',null,null,'locker']]],
  links:[['lift','bridge'],['lift','ops'],['lift','core'],['ops','colony'],['bridge','colony'],['core','war'],['bridge','war']],
  stations:[['bridge-map','bridge',0,2.6],['vesta6-core','core',-2.4,0],['rts-console','colony',0,2.6],['archive-terminal','core',0,2.6],['ops-board','ops',2.4,0]],
  crew:[['koury','bridge',-2,.6],['deshmukh','ops',.4,1.6]]},
 B:{rooms:[['lift',0,0,'corridor',[]],['cryo',0,1,'cryo',['wake',null,'wake',null]],['infirmary',1,0,'ward',['medbed','crt','locker','medbed']],['mess',-1,0,'mess',['table','table','messcounter','table']],['quarters',-1,1,'quarters',['bunk','bunk','locker','bunk']]],
  links:[['lift','cryo'],['lift','infirmary'],['lift','mess'],['mess','quarters'],['cryo','quarters']],
  stations:[['cryo-bay','cryo',0,-.4],['medpod-marceau','infirmary',2.4,0],['mess-hall','mess',-2.4,0],['quarters-locker','quarters',0,2.4]],
  crew:[['marceau','infirmary',1.2,1.8],['alden3','cryo',-2.2,.4],['morales','mess',.6,-1.8]]},
 C:{rooms:[['lift',0,0,'corridor',[]],['armory',-1,0,'storage',['rack','rack','kiosk','crate']],['briefing',1,0,'control',['table','crt','locker','table']],['hangar',0,1,'hangar',['cratebay','powercart','flood','loader']],['hangar2',1,1,'hangar',['missilecart',null,'cratebay','powercart']],['hangar3',0,2,'hangar',[null,'cratebay','flood',null]],['hangar4',1,2,'hangar',['barrel','crate',null,'crate']]],
  links:[['lift','armory'],['lift','briefing'],['lift','hangar'],['briefing','hangar2'],['hangar','hangar2',1],['hangar','hangar3',1],['hangar2','hangar4',1],['hangar3','hangar4',1]],
  stations:[['armory-m41a','armory',-2.4,0],['ud4l-hangar','hangar',1.6,3],['power-loader-bay','hangar',-2.8,1.6],['briefing-room','briefing',2.4,0]],
  crew:[['lindholm','armory',3.9,1.4],['zielinski','hangar',2.6,1.2]]},
 D:{rooms:[['lift',0,0,'corridor',[]],['reactor',0,1,'engine',['generator','generator','pipes','breaker']],['workshop',1,0,'services',['breaker','crate','locker','table']],['eva',-1,0,'services',['locker','locker','pipes','crate']],['quarantine',-1,1,'lab',['tank','medbed','tank','crt']]],
  links:[['lift','reactor'],['lift','workshop'],['lift','eva'],['eva','quarantine'],['reactor','quarantine']],
  stations:[['fusion-reactor','reactor',0,2.6],['mensah-workshop','workshop',2.4,0],['eva-airlock','eva',-2.4,0],['quarantine-hold','quarantine',0,2.6]],
  crew:[['mensah','workshop',.4,1.8]]}
};
// What stands against each wall that has no door, in the order north, east, west, south.
const FITTINGS={bridge:['conn','conn'],cryo:['cryowall','cryowall','cryowall'],mess:['messpanels','foodwall'],quarters:['showers','lockers5'],armory:['cage','armbench','lockers5'],briefing:['bench4','lockers5'],infirmary:['medcab','serverrack','basin'],workshop:['workbench','shelf','welder'],eva:['lockers5','lockers5'],hangar:['lockers5'],hangar3:['missilerack','lockers5'],hangar4:['cratebay'],core:['serverrack','serverrack','terminal'],reactor:['boiler','boiler']};
export const HUB_STATIONS=Object.freeze(Object.fromEntries(Object.entries(DECKS).map(([k,d])=>[k,d.stations.map(s=>s[0])])));
export function createHubSite(deck){
 const d=DECKS[deck];if(!d)throw Error('Unknown VESTA-6 deck');
 const rooms=d.rooms.map(([id,gx,gz,kind,props])=>({id,gx,gz,kind,props,fit:FITTINGS[id]??[],vent:false})),links=d.links.map(([a,b,wide])=>({a,b,wide:Boolean(wide)}));
 if(deck==='C'){
  // One continuous working volume; the old four bay identifiers keep their stations.
  for(let gz=1;gz<=4;gz++)for(let gx=-1;gx<=2;gx++){
   let room=rooms.find(q=>q.gx===gx&&q.gz===gz);
   if(!room){room={id:`hangar-c-${gx}-${gz}`,gx,gz,kind:'hangar',vent:false};rooms.push(room);}
   room.props=[];room.fit=[];
  }
  const bays=rooms.filter(q=>q.kind==='hangar');
  for(const a of bays)for(const b of bays)if(b.gx===a.gx+1&&b.gz===a.gz||b.gz===a.gz+1&&b.gx===a.gx){let link=links.find(l=>l.a===a.id&&l.b===b.id||l.a===b.id&&l.b===a.id);if(!link){link={a:a.id,b:b.id};links.push(link);}link.wide=true;link.gap=CELL;}
 }
 const site=indoorSite({id:'vesta6-'+deck,env:'vesta6',rooms,links,start:'lift',height:deck==='C'?HANGAR_C.height:3.4,seed:'vesta6'+deck});
 if(deck==='C')site.boxes=site.boxes.filter(b=>b.mat!=='wall'||b.min[0]<-14.79||b.max[0]>24.79||b.min[2]<5.21||b.max[2]>44.79);
 const at=(room,dx,dz)=>{const m=rooms.find(q=>q.id===room);return{x:m.x+dx,z:m.z+dz,room};};
 // Sleepers lie side by side, heads to the machinery; officers sit at their consoles.
 const seats={A:[['conseat',-.75,12.6,0],['conseat',.75,12.6,0],['conseat',-2.6,9.35,-Math.PI/2],['conseat',-2.6,10.7,-Math.PI/2]],B:[-3.7,-1.85,0,1.85,3.7].map(x=>['cryopod',x,12.15,Math.PI])}[deck]??[];
 for(const [kind,x,z,yaw] of seats){const [w,h,l]=propSize(kind),t=Math.abs(Math.sin(yaw))>.5,a=t?l:w,b=t?w:l;site.props.push({kind,x,y:0,z,yaw,room:deck==='A'?'bridge':'cryo'});site.boxes.push({id:'s'+site.boxes.length,min:[x-a/2,0,z-b/2],max:[x+a/2,h,z+b/2],mat:'prop'});}
 site.boxes.push(...fittedBoxes(deck));site.deck=deck;for(const l of site.lamps)l.flicker=false;
 if(deck==='C')site.decor=[[14.78,7.5],[14.78,12.5],[14.78,37.5],[14.78,42.5]].map(([x,z])=>({id:'sulaco_catwalk',x,z,yaw:-Math.PI/2}));
 // The dropship rests across the two rear bays; its hull is solid, its wings are walked under.
 if(deck==='C'){site.cargoStaging={x:20,z:28,yaw:Math.PI/2};site.cargoPanel={x:18.3,y:1.2,z:23.2,yaw:0};site.ship={...HANGAR_C.ship};site.apc={...HANGAR_C.apc};site.loader={...HANGAR_C.loader};site.boxes.push(...hangarVehicleBoxes());}
 site.stations=[...d.stations.map(([id,room,dx,dz])=>({id,...at(room,dx,dz)})),{id:'lift',...at('lift',0,-3)}];
 site.crew=d.crew.map(([id,room,dx,dz])=>({id,...at(room,dx,dz)}));
 site.stations.at(-1).panel={x:0,z:-4.72,yaw:0};setDoorModes(site);
 site.spawn={...at('lift',0,-1.4)};site.points=[];site.spots=[];return site;
}

// The very colony built on the console: same instances, same positions, walkable at eye level.
export function createColonySite(colony,progress={},yard=null){
 const structures=colony.structures.map(s=>({...s,profile:getStructureProfile(s.profileId)})),rooms=yard?.rooms??[];
 const xs=[...structures.flatMap(s=>[s.gx,s.gx+s.profile.cellsW]),...rooms.flatMap(q=>[q.x,q.x+1])],zs=[...structures.flatMap(s=>[s.gz,s.gz+s.profile.cellsD]),...rooms.flatMap(q=>[q.z,q.z+1])];
 const minX=Math.min(-4,...xs)*GRID_UNIT_M-20,maxX=Math.max(6,...xs)*GRID_UNIT_M+20,minZ=Math.min(-4,...zs)*GRID_UNIT_M-24,maxZ=Math.max(6,...zs)*GRID_UNIT_M+20;
 const {boxes,buildings,lamps}=colonyMasses(colony,progress);
 for(const [a,b,c,d] of [[minX-1,minZ,minX,maxZ],[maxX,minZ,maxX+1,maxZ],[minX,minZ-1,maxX,minZ],[minX,maxZ,maxX,maxZ+1]])boxes.push({id:'b'+boxes.length,min:[a,-5,b],max:[c,30,d],mat:'bound'});
 if(!yard)boxes.push({id:'post',min:[-4.6,0,minZ+14.4],max:[-2.6,2.4,minZ+15.2],mat:'building'});
 boxes.push({id:'m577',min:[5,0,minZ+9.6],max:[9,2.6,minZ+16.4],mat:'building'});
 // The way in always starts on clear ground, south of the first row.
 const site={id:colony.id,env:'surface',colony:true,indoor:false,height:60,rooms:[],links:[],boxes,doors:[],props:[],lamps,vents:[],buildings,bounds:{minX,maxX,minZ,maxZ},spawn:{x:0,z:minZ+8},exit:{x:0,z:minZ+5},ground:(x,z)=>site.land?.(x,z)??0,yard:Boolean(yard),flats:[],rocks:[],navStep:2,points:[],spots:[],stations:[{id:'leave-colony',x:0,z:minZ+5},...(yard?[]:[{id:'colony-post',x:-3.6,z:minZ+14}])],crew:[]};return site;
}
export function colonyMasses(colony,progress={}){
 const boxes=[],buildings=[],lamps=[];
 for(const s of colony.structures.map(s=>({...s,profile:getStructureProfile(s.profileId)}))){
  const pr=progress[s.instanceId]??1,h=buildingHeight(s.profile),x0=s.gx*GRID_UNIT_M+.7,z0=s.gz*GRID_UNIT_M+.7,x1=(s.gx+s.profile.cellsW)*GRID_UNIT_M-.7,z1=(s.gz+s.profile.cellsD)*GRID_UNIT_M-.7;
  buildings.push({id:s.instanceId,profileId:s.profileId,category:s.profile.category,kit:s.kit,name:s.profile.name,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,h,progress:pr});
  boxes.push({id:s.instanceId,min:[x0,0,z0],max:[x1,Math.max(.6,h*pr),z1],mat:'building'});
  lamps.push({x:(x0+x1)/2+Math.min(3.2,(x1-x0)*.36),y:Math.min(4,h)+.4,z:z0-.9,outdoor:true});
 }
 return {boxes,buildings,lamps};
}
export function buildingHeight(p){return p.id==='CB-SUP-06'?34:p.id==='CB-DEF-01'?3:p.id==='CB-DEF-04'?11:p.id==='CB-SPA-01'?.4:p.category==='habitat'?4+p.tier*1.4:3.4+p.tier*.9;}

// Navigation raster shared by creatures, squad and tests.
export function createNav(site,radius=.42){
 const step=site.navStep,{minX,maxX,minZ,maxZ}=site.bounds,w=Math.round((maxX-minX)/step),h=Math.round((maxZ-minZ)/step),open=new Uint8Array(w*h).fill(1);
 const mark=(b,v)=>{const x0=Math.max(0,Math.floor((b.min[0]-radius-minX)/step-.5+1e-6)+0),x1=Math.min(w-1,Math.ceil((b.max[0]+radius-minX)/step-.5)),z0=Math.max(0,Math.floor((b.min[2]-radius-minZ)/step-.5)),z1=Math.min(h-1,Math.ceil((b.max[2]+radius-minZ)/step-.5));
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const cx=minX+(i+.5)*step,cz=minZ+(j+.5)*step;if(cx>b.min[0]-radius&&cx<b.max[0]+radius&&cz>b.min[2]-radius&&cz<b.max[2]+radius)open[j*w+i]=v;}};
 for(const b of site.boxes)if(b.min[1]<1.6&&b.mat!=='lintel')mark(b,0);
 const cell=(x,z)=>{const i=Math.floor((x-minX)/step),j=Math.floor((z-minZ)/step);return i<0||j<0||i>=w||j>=h?-1:j*w+i;};
 const blocked=new Uint8Array(w*h);
 const free=c=>c>=0&&open[c]===1&&!blocked[c];
 // Nearest open cell to a point, so actors pressed against a wall still get a route.
 const snap=(x,z)=>{const c=cell(x,z);if(free(c))return c;let best=-1,bd=1e9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const k=cell(x+i*step,z+j*step);if(free(k)){const d=i*i+j*j;if(d<bd){bd=d;best=k;}}}return best;};
 // A well is one step long, however far apart its two feet are drawn.
 const gate=new Map();for(const a of site.wells??[]){const b=site.wells.find(q=>q.id===a.twin);gate.set(snap(a.foot.x,a.foot.z),{to:snap(b.foot.x,b.foot.z),well:a});}
 const links=new Array(h),grid={w,h,open,blocked,links};
 for(const [a,{to}] of gate)if(a>=0&&to>=0){const j=Math.floor(a/w);(links[j]??=new Int32Array(w))[a-j*w]=to+1;}
 // A squad may ask for alternating goals under the same tactical order.
 // Share up to four exact goal cells without conflating the order's own timers.
 const recent=new Map();
 let revision=0,requests=0,hits=0;
 function invalidate(){revision++;recent.clear();}
 function pathsTo(goal){
  requests++;
  let f=recent.get(goal);
  if(f){hits++;recent.delete(goal);}
  else f=distanceField(grid,goal);
  recent.set(goal,f);
  if(recent.size>4)recent.delete(recent.keys().next().value);
  return f;
 }
 const nav={w,h,step,minX,minZ,open,cell,free,snap,invalidate,
  pathStats:()=>({revision,requests,hits,retained:recent.size}),
  center:c=>({x:minX+(c%w+.5)*step,z:minZ+(Math.floor(c/w)+.5)*step}),
  setDoor(d,shut){invalidate();const [ax,az]=d.axis==='x'?[.35,d.width/2]:[d.width/2,.35];for(let z=d.z-az;z<=d.z+az+.01;z+=step/2)for(let x=d.x-ax;x<=d.x+ax+.01;x+=step/2){const c=cell(x,z);if(c>=0)blocked[c]=shut?1:0;}
   // The threshold line itself must close, whichever side of the raster the wall falls on.
   for(const s of [-.5,.5]){const x=d.axis==='x'?d.x+s:d.x,z=d.axis==='x'?d.z:d.z+s;for(let t=-d.width/2;t<=d.width/2;t+=step/2){const c=d.axis==='x'?cell(x,z+t):cell(x+t,z);if(c>=0)blocked[c]=shut?1:0;}}},
  // All consumers enter here so diagnostic counters see each route request.
  // Editors retain independent arrays. Movers can defer cells until queried.
  paths(x,z){return nav.field(x,z,{lazy:true});},
  field(x,z,{lazy=false}={}){
   if(!lazy)return distanceField(grid,snap(x,z)).all();
   let version=revision,search=pathsTo(snap(x,z));
   function current(){
    if(version!==revision){search=pathsTo(snap(x,z));version=revision;}
    return search;
   }
   return {get goal(){return current().goal;},known:c=>current().known(c),
    distance:(c,limit)=>current().distance(c,limit),stats:()=>current().stats()};
  },
  distance:(field,c,limit)=>field.distance?field.distance(c,limit):field[c],
  // Follow an already computed spatial distance field to its first usable shaft.
  // A deck name alone cannot distinguish detached components on the same plan.
  firstWell(field,x,z){
   let c=snap(x,z);if(c<0||nav.distance(field,c)<0)return null;const at=field.known??(i=>field[i]);
   for(let left=at(c)+1;at(c)>0&&left-->0;){
    const g=gate.get(c);if(g&&free(g.to)&&at(g.to)>=0&&at(g.to)<at(c))return g.well;
    const i=c%w,j=(c-i)/w;let next=c;
    for(const k of [i>0?c-1:-1,i<w-1?c+1:-1,j>0?c-w:-1,j<h-1?c+w:-1])if(free(k)&&at(k)>=0&&at(k)<at(next))next=k;
    if(next===c)return null;c=next;
   }
   return null;
  },
  // Direction to walk from (x,z) down a field; null when there is no route.
  toward(field,x,z){const c=snap(x,z);if(c<0||nav.distance(field,c)<0)return null;const at=field.known??(i=>field[i]);if(at(c)===0)return {x:0,z:0,left:0};{const g=gate.get(c);if(g&&at(g.to)>=0&&at(g.to)<at(c))return {x:0,z:0,left:at(c)*step,well:g.well};}let best=c;const i=c%w,j=(c-i)/w;
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=w||nj>=h)continue;const k=nj*w+ni;if(at(k)<0||!free(k))continue;if(di&&dj&&(!free(c+di)||!free(c+dj*w)))continue;if(at(k)<at(best))best=k;}
   const t=nav.center(best),dx=t.x-x,dz=t.z-z,L=Math.hypot(dx,dz)||1;return {x:dx/L,z:dz/L,left:at(c)*step};}
 };
 return nav;
}
// Straight segment against solid boxes and shut doors.
export function clearLine(site,a,b,{y0=1.4,y1=1.4,vision=false}={}){
 const dx=b.x-a.x,dz=b.z-a.z,dy=y1-y0;
 // Check the three slabs with no temporary arrays in the obstacle loop.
 // Direction components almost parallel to the slab use the original origin.
 const loX=Math.min(a.x,b.x)-1e-8,hiX=Math.max(a.x,b.x)+1e-8;
 const loZ=Math.min(a.z,b.z)-1e-8,hiZ=Math.max(a.z,b.z)+1e-8;
 const origin=[a.x,y0,a.z],delta=[dx,dy,dz];
 function hit(min,max){
  if(min[0]>hiX||max[0]<loX||min[2]>hiZ||max[2]<loZ)return false;
  let t0=0,t1=1;
  for(let i=0;i<3;i++){
   const o=origin[i],d=delta[i];
   if(Math.abs(d)<1e-9){
    if(o<min[i]||o>max[i])return false;
   }else{
    const p=(min[i]-o)/d,q=(max[i]-o)/d;
    t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));
    if(t0>t1)return false;
   }
  }
  return true;
 }
 if(site.solidRayDistance){const length=Math.hypot(dx,dy,dz);if(length>1e-9&&site.solidRayDistance([a.x,y0,a.z],[dx/length,dy/length,dz/length],length)<length)return false;}
 for(const k of site.boxes)if(k.queryRole!=='body'&&!(vision&&k.mat==='glass')&&hit(k.min,k.max))return false;
 for(const d of site.doors)if(d.motion&&(d.pad||d.motion.jammed||d.motion.swing||d.motion.hand)){for(const b of doorSolids(d))if(hit(b.min,b.max))return false;}else if(d.open<.5){const [ax,az]=d.axis==='x'?[.1,d.width/2]:[d.width/2,.1];if(hit([d.x-ax,0,d.z-az],[d.x+ax,2.5,d.z+az]))return false;}
 return true;
}
// First solid along a ray, for shots and the view model.
export function rayDistance(site,o,dir,max){
 if(site.ray)return site.ray(o,dir,max);
 let best=site.solidRayDistance?site.solidRayDistance(o,dir,max):max;const test=(min,max3)=>{let t0=0,t1=best;for(let i=0;i<3;i++){const d=dir[i];if(Math.abs(d)<1e-9){if(o[i]<min[i]||o[i]>max3[i])return;}else{let p=(min[i]-o[i])/d,q=(max3[i]-o[i])/d;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return;}}if(t0>.01)best=Math.min(best,t0);};
 for(const k of site.boxes)if(k.queryRole!=='body')test(k.min,k.max);
 for(const d of site.doors)if(d.motion&&(d.pad||d.motion.jammed||d.motion.swing||d.motion.hand)){for(const b of doorSolids(d))test(b.min,b.max);}else if(d.open<.5){const [ax,az]=d.axis==='x'?[.1,d.width/2]:[d.width/2,.1];test([d.x-ax,0,d.z-az],[d.x+ax,2.5,d.z+az]);}
 return best;
}
