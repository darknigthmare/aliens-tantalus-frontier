// GAL-06. One interstellar convoy per pair of service systems and two local
// ferries per stop. Derive position from the ephemeris, never from frame count.
// None of these civil registrations represents a ship of the career fleet.
import {addressOf,skyHash,distanceLy} from '../core/cosmic-grid.mjs';
import {FTL_LY_PER_DAY} from './carrier-route.mjs';
import {EPOCH_2183,TAU,V} from './orbital-mechanics.mjs';
const DAY=86400;
export const OFFLOAD_SECONDS=132;
const phases=(time,period)=>{
 const cycle=Math.floor(time/period);
 return {cycle,elapsed:time-cycle*period};
};
function paired(atlas,point){
 if(point.id==='sol'||point.id==='OR-11')return atlas.glimpse(point.id==='sol'?'OR-11':'sol');
 if(point.source==='procedural'){
  const [x,y,z]=point.cell;
  const peer=atlas.glimpse(addressOf([x^1,y,z],point.sector));
  return peer.source==='procedural'?peer:null;
 }
 const list=atlas.named.filter(q=>q.id!=='sol'&&q.id!=='OR-11');
 const n=list.findIndex(q=>q.id===point.id);
 return n<0?null:list[n^1]??null;
}
export function serviceLane(atlas,system){
 const other=paired(atlas,system.point);
 if(!other)return null;
 const pair=[system.point,other].sort((a,b)=>a.id===b.id?0:a.id<b.id?-1:1);
 const id=pair.map(p=>p.id).join('↔');
 const distance=distanceLy(...pair),seed=skyHash('spee-convoy-1/'+id);
 const transitS=Math.max(3600,DAY*distance/FTL_LY_PER_DAY);
 const layoverS=DAY*(1+(seed%7)/8);
 const epoch=EPOCH_2183-(id==='OR-11↔sol'?layoverS+transitS+2500:seed%(2*(transitS+layoverS)));
 return Object.freeze({id,epoch,transitS,layoverS,periodS:2*(transitS+layoverS),
  code:'CV-'+String(seed%10000).padStart(4,'0'),lightYears:distance,
  a:pair[0].id,b:pair[1].id});
}
export function convoyAt(lane,stamp){
 if(!lane)return null;
 const {epoch,layoverS,transitS,periodS}=lane;
 const {elapsed,cycle}=phases(stamp-epoch,periodS);
 const half=periodS/2,atA=elapsed<half,t=elapsed-(atA?0:half);
 const from=atA?lane.a:lane.b,to=atA?lane.b:lane.a;
 const berthed=t<layoverS;
 return {...lane,cycle,from,to,at:berthed?from:null,
  phase:berthed?'transferStock':'enRoute',progress:berthed?t/layoverS:(t-layoverS)/transitS,
  dueS:berthed?layoverS-t:half-t,due:epoch+cycle*periodS+(atA?0:half)+(berthed?layoverS:half)};
}
// The last stock delivery can be evaluated directly after a jump spanning
// many cycles. Never add up deliveries into an unbounded stockpile.
export function portSupply(lane,systemId,stamp){
 if(!lane||![lane.a,lane.b].includes(systemId))return null;
 const epoch=lane.epoch+(systemId===lane.a?0:lane.periodS*.5)+OFFLOAD_SECONDS;
 const {cycle}=phases(stamp-epoch,lane.periodS);
 const last=epoch+cycle*lane.periodS,next=epoch+(cycle+1)*lane.periodS;
 return {cycle,last,next,dueS:next-stamp,unloading:stamp-last<lane.layoverS-2*OFFLOAD_SECONDS};
}
export function rescueAt(area,stamp){
 const epoch=EPOCH_2183-(area.key==='sol/earth'?170:area.seed%18600);
 const period=21600+600*(area.seed%6),window=7200;
 const {elapsed,cycle}=phases(stamp-epoch,period);
 return {serial:cycle,period,window,active:elapsed<window,
  opened:epoch+cycle*period,closes:epoch+cycle*period+window,
  next:epoch+(cycle+1)*period,seconds:elapsed<window?window-elapsed:period-elapsed};
}
// Local ferries share a circuit with opposite phase around the station.
// The convoy travels far enough outside the approach corridor for through
// movements. Both formations can be evaluated without loading another body.
export function trafficShips(area,stamp,convoy,home){
 const out=[];
 const base=area.seed%190,angle=(t,p)=>TAU*((t-EPOCH_2183+base)%p)/p;
 for(let i=0;i<2;++i){
  const period=243+base,r=area.key==='sol/earth'?366:310;
  const a=angle(stamp,period)+i*Math.PI,c=Math.cos(a),s=Math.sin(a),w=TAU/period;
  const pos=V(108+74*Math.sin(2*a),s*r,c*r);
  const velocity=V(148*w*Math.cos(2*a),c*r*w,-s*r*w);
  const id='lighter-'+i,address=area.key+'/'+id,code='LT-'+String(100+(area.seed+i)%900);
  out.push({id,address,code,kind:'barge',lane:i,skin:'barge',fr:'Allège',en:'Lighter',
   pos,velocity,hold:pos});
 }
 if(convoy?.at===area.systemId&&area.bodyId===home){
  const ramp=Math.min(1,convoy.dueS/OFFLOAD_SECONDS,convoy.progress*convoy.layoverS/OFFLOAD_SECONDS);
  const incoming=convoy.progress<.5;
  const along=(x)=>x*x*(3-2*x);
  const shift=1-along(ramp),speed=-6*ramp*(1-ramp)/OFFLOAD_SECONDS*(incoming?1:-1);
  const phase=angle(stamp,776),w=TAU/776;
  for(let i=0;i<3;i++){
   const off=i===2?-125:i===1?125:0;
   const pos=V(615+16500*shift,off+175*Math.cos(phase),off*.57+610*Math.sin(phase));
   const velocity=V(16500*speed,-175*w*Math.sin(phase),610*w*Math.cos(phase));
   const id='convoy-'+i,code=convoy.code+'-'+(i+1),address=convoy.id+'/'+id;
   out.push({id,address,code,kind:i?'escort':'fleet',skin:i?'escort':'fleet',lane:i,
    fr:i?'Vedette':'Ravitailleur',en:i?'Patrol boat':'Supply ship',pos,velocity,hold:pos});
  }
 }
 return out;
}
