// V221 — Wrecks with several decks. The decks lie side by side on one plan, far apart, and round wells join them:
// a hatch in the ceiling, a hatch in the floor, a ladder between. Marines, crew and creatures all use the same ones.
import {rng} from './site.mjs';
export const WELL_SECONDS=1.1,CLIMB_SECONDS=1.7,DECK_GAP=100;
export const DECK_NAMES=Object.freeze({up:['Passerelle','Bridge deck'],mid:['Soutes','Holds'],low:['Machines','Engine deck']});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Three decks grown from one seed: the lock and the holds in the middle, command above, machines below.
export function wreckPlan(id,seed){
 const r=rng('wreck'+id+seed),s=r()<.5?-1:1,o=Math.round(DECK_GAP/10),rooms=[],links=[];
 const put=(deck,k,gx,gz,kind)=>{rooms.push({id:deck+'_'+k,gx:gx*s+{mid:0,up:o,low:-o}[deck],gz,kind,deck,vent:!['pad','well'].includes(k),...(k==='well'?{props:[],bare:true}:{})});},tie=(deck,...p)=>{for(const [a,b,wide] of p)links.push({a:deck+'_'+a,b:deck+'_'+b,...(wide?{wide:true}:{})});};
 put('mid','pad',0,0,'pad');put('mid','hold',0,1,'storage');put('mid','well',0,2,'corridor');put('mid','hold2',1,1,'storage');put('mid','hold3',1,2,'storage');put('mid','shop',-1,2,'services');
 tie('mid',['pad','hold'],['hold','well'],['hold','hold2',1],['hold2','hold3',1],['well','shop']);if(r()<.6)tie('mid',['well','hold3']);
 put('up','well',0,2,'corridor');put('up','bridge',0,4,'bridge');put('up','hall',0,3,'control');put('up','cabins',1,2,'quarters');put('up','mess',-1,2,'mess');put('up','sleep',-1,3,'cryo');
 tie('up',['well','hall'],['hall','bridge'],['well','cabins'],['well','mess'],['mess','sleep']);if(r()<.6)tie('up',['sleep','hall']);
 put('low','well',0,2,'corridor');put('low','engine',0,3,'engine');put('low','engine2',1,3,'engine');put('low','tanks',1,2,'services');put('low','pumps',0,1,'generator');put('low','store',-1,2,'storage');
 tie('low',['well','engine'],['engine','engine2',1],['well','pumps'],['well','store'],['tanks','engine2']);if(r()<.6)tie('low',['well','tanks']);
 return {rooms,links};
}
export function deckedShip(m,seed,{indoorSite,roomDepths}){
 const {rooms,links}=wreckPlan(m.id,seed),site=indoorSite({id:m.id,env:m.env,rooms,links,start:'mid_pad',height:3.4,seed:m.id+seed}),of=id=>rooms.find(q=>q.id===id),W=k=>of(k+'_well');
 site.wells=[];const join=(a,b,dx)=>{const A={id:a+'>'+b,x:W(a).x+dx,z:W(a).z,deck:a,dir:1,to:b},B={id:b+'>'+a,x:W(b).x+dx,z:W(b).z,deck:b,dir:-1,to:a};A.twin=B.id;B.twin=A.id;site.wells.push(A,B);};
 // The same upright serves both decks: it stands at the same place on each.
 join('mid','up',-2.3);join('low','mid',2.3);
 for(const w of site.wells){w.foot={x:w.x,z:w.z+1.35};for(const [dx,dz] of [[-.66,0],[.66,0],[0,-.66]])site.boxes.push({id:'q'+site.boxes.length,min:[w.x+dx-(dz?.66:.07),0,w.z+dz-(dz?.07:.66)],max:[w.x+dx+(dz?.66:.07),site.height,w.z+dz+(dz?.07:.66)],mat:'prop'});}
 site.deckAt=x=>rooms.reduce((a,q)=>Math.abs(q.x-x)<Math.abs(a.x-x)?q:a).deck;
 // Sensor space only: the plans share aligned shafts; each climb spans H above departure and H below arrival.
 // A 2H floor separation is a project dimension, not a measured franchise ship interior.
 site.deckFrames=Object.fromEntries([['mid',0],['up',1],['low',-1]].map(([deck,level])=>[deck,{x:W(deck).x-W('mid').x,y:level*site.height*2,z:W(deck).z-W('mid').z}]));
 const all=[...links,...[['mid_well','up_well'],['mid_well','low_well']].map(([a,b])=>({a,b}))],depth=roomDepths(rooms,all,'mid_pad'),order=rooms.filter(q=>q.id!=='mid_pad').sort((a,b)=>depth.get(a.id)-depth.get(b.id)||a.gx-b.gx);
 // The work leads through the whole ship: the holds, then the bridge, then the machines, and round again.
 const goals={mid:['mid_hold','mid_hold3','mid_shop'],up:['up_bridge','up_sleep','up_cabins'],low:['low_engine2','low_tanks','low_pumps']},turn=['mid','up','low'],n={mid:0,up:0,low:0};
 site.points=m.objectives.map((o,i)=>{const d=turn[i%3],q=of(goals[d][n[d]++%3]);return {x:q.x+(i%2?1.4:-1.4),z:q.z+(i%3-1)*1.2,room:q.id};});
 site.spots=order.filter(q=>!q.id.endsWith('_well')&&q.id!=='mid_hold').map(q=>({x:q.x,z:q.z,room:q.id,depth:depth.get(q.id)}));
 return site;
}
// Unfold the detached simulation plans into one sensor space; their headings already share the same axes.
export function physicalPoint(site,p){const frame=site.deckFrames?.[site.deckAt(p.x)];return {x:p.x-(frame?.x??0),y:(p.y??0)+(frame?.y??0),z:p.z-(frame?.z??0)};}
// The well a hand can reach: close, and in front of the eyes.
export function aimedWell(site,p){let best=null,d=2;for(const w of site.wells??[]){const k=Math.hypot(w.x-p.x,w.z-p.z);if(k<d&&Math.abs(wrap(Math.atan2(w.x-p.x,w.z-p.z)-p.yaw))<.9){best=w;d=k;}}return best;}
export const twinOf=(site,w)=>site.wells.find(q=>q.id===w.twin);
// Select the first real shaft on a route, including plans whose levels are L1/L2/S1.
export function wellToward(site,from,to){
 if(!site.wells||from===to)return null;
 const queue=[{deck:from,first:null}],seen=new Set([from]);
 for(let i=0;i<queue.length;i++)for(const w of site.wells){
  if(w.deck!==queue[i].deck||seen.has(w.to))continue;
  const first=queue[i].first??w;if(w.to===to)return first;
  seen.add(w.to);queue.push({deck:w.to,first});
 }
 return null;
}
// Up the ladder: the height above the deck of departure, then below the deck of arrival.
export function climbStep(c,dt,height){c.t=Math.min(CLIMB_SECONDS,c.t+dt);const k=c.t/CLIMB_SECONDS,half=k<.5;return {half,done:k>=1,y:half?c.dir*height*Math.pow(k*2,1.5):-c.dir*height*Math.pow(2-k*2,1.5)};}
