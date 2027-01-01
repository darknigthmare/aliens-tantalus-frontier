// A reversible path through the actual hatch and cabin. Rebuilt from the bill,
// the reserved place and the carrier's home pose on resume, never from render state.
import {at,distance,planar,clamp,wrap} from './patrol-chart.mjs';
import {patrolGround} from './apc-route.mjs';
import {hatchOf} from './patrol-surface.mjs';
import {poseOf,onBoard,placeOf} from './patrol-manifest.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t),yaw:wrap(a.yaw+wrap(b.yaw-a.yaw)*t)});
const bearing=(a,b)=>planar(a,b)>.018?Math.atan2(b.x-a.x,b.z-a.z):b.yaw;
const lift=(p,h)=>({...p,y:p.y+h});
const behind=p=>poseOf(at(p,0,0,-.52));
const ease=t=>t*t*(3-2*t);
const holdHeight=.83;

export function planHaul(ctx,lot,job){
 const {s,spec,chart,deck,cargo}=ctx,{to,agent}=job;
 const passenger=!lot.units,origin=placeOf(ctx,lot),manual=agent?.id==='player';
 const source=onBoard(lot.location)?lot.location:null,target=onBoard(to.location)?to.location:null;
 const units=[...new Set([source,target,agent?.seat?.unit].filter(Boolean))];
 const finish=placeOf(ctx,{...lot,...to,mount:target&&!lot.units?{unit:target,index:to.slot}:null});
 if(!origin||!finish)return null;
 const dock=chart.space||chart.rail||chart.ocean;
 const bodies=[[s.main,spec('main')]];
 if(cargo?.ready||cargo?.state.phase==='parked')bodies.push([s.apc,spec('apc')]);
 const terrain=patrolGround(chart.isHome(origin)?{...chart,ground:()=>chart.pads[0].y,R:1000}:chart,bodies);
 const edge=u=>poseOf(hatchOf(spec(u),s[u]));
 const floor=(p,yaw=p.yaw)=>({x:p.x,y:dock?p.y:chart.surface(p),z:p.z,yaw});
 const door=u=>floor(passenger?edge(u):at(edge(u),0,0,-.54),s[u].yaw+Math.PI*.5);

 function cabin(u,last){
  const v=s[u],q=spec(u),cab=deck.cabs[u],p=edge(u),step=at(v,(cab.entry.x+(p.x-v.x)*Math.cos(v.yaw)-(p.z-v.z)*Math.sin(v.yaw))*.5,cab.deck*.51,cab.entry.z,Math.PI*.5);
  const entry=at(v,cab.entry.x,cab.deck,cab.entry.z,Math.PI*.5);
  const end=at(v,0,cab.deck,(last.x-v.x)*Math.sin(v.yaw)+(last.z-v.z)*Math.cos(v.yaw));
  return q.remote?[door(u),last]:[door(u),poseOf(step),poseOf(entry),poseOf(end),last];
 }
 const phases=[];
 let time=0,pose=origin,actor=agent?agent.home:null,locked=lot.secured?1:0,coupled=0;
 function add(kind,duration,point=pose,worker=actor,seal=locked,grip=coupled){
  if(duration<.001)return;
  phases.push({kind,start:time,duration,a:pose,b:point,from:actor,to:worker,sealed:[locked,seal],grip:[coupled,grip]});
  time+=duration;pose=point;actor=worker;locked=seal;coupled=grip;
 }
 function walk(points,kind){
  for(const p of points){
   const d=distance(actor,p);
   if(d>.003)add(kind,d/2.95,pose,{...p,yaw:bearing(actor,p)});
  }
 }
 function corridor(path,reversing=false){
  if(reversing)path=path.slice().reverse();
  return path.slice(1).map((p,i)=>({...p,yaw:bearing(path[i],p)}));
 }
 function route(a,b){
  if(distance(a,b)<.012)return [];
  if(dock)return [b];
  const turns=terrain.route(a,b);if(!turns)return null;
  return corridor([a,...turns,b]);
 }
 function handover(u,back){
  const end=back?origin:finish,pts=cabin(u,end);
  if(back)pts.reverse();
  for(let i=1;i<pts.length;i++){
   const p=pts[i],root={...p,yaw:bearing(pts[i-1],p)};
   if(passenger)add('board',Math.max(.15,distance(pose,p)/1.9),root);
   else{
    // At a narrow door the bearer hands the box to the sliding rack. It enters
    // the aisle first, then the numbered tie-down, leaving the bench unobstructed.
    const dest=i===pts.length-1&&!back?end:lift(back&&i===pts.length-1&&actor?{...p,yaw:actor.yaw}:p,holdHeight);
    add('rack',Math.max(.12,distance(pose,dest)/2.58),dest,actor,locked,back?i/(pts.length-1):1-i/(pts.length-1));
   }
  }
 }
 function carry(path){
  for(const p of path){
   const point=lift(p,passenger?0:holdHeight);
   if(!passenger&&actor){
    const face={...pose,y:actor.y,yaw:p.yaw};
    const turn=Math.abs(wrap(actor.yaw-p.yaw));
    if(turn>.12)add('turn',turn/4.7,{...pose,yaw:p.yaw},behind(face));
   }
   const duration=distance(pose,point)/(passenger?1.86:agent?.id?2.16:2.7);
   add(passenger?'walk':'carry',duration,point,actor?behind(p):null);
  }
 }
 const access=units.length>0&&!job.fastener;
 if(access)add('open',.8);
 if(lot.secured)add('release',.81,pose,actor,0);
 if(job.fastener){
  if(to.secured)add('secure',1.06,pose,actor,1);
 }else if(manual){
  if(source)handover(source,true);
  const dest=target?lift(door(target),holdHeight):finish;
  add(to.location==='hands'?'lift':'place',Math.max(.65,distance(pose,dest)*.59),dest,actor,0,target||to.location==='hands'?1:0);
  if(target)handover(target,false);
 }else{
  const a=source?door(source):origin,b=target?door(target):finish;
  const path=route(a,b);if(!path)return null;
  if(agent){
   if(agent.seat)walk(corridor(cabin(agent.seat.unit,agent.home),true),'exit');
   const start={...a,yaw:path[0]?.yaw??bearing(a,b)};
   const walkTo=route(actor,behind(start));if(!walkTo)return null;
   walk(walkTo,'approach');add('turn',.32,pose,behind(start));
  }
  if(source)handover(source,true);
  else if(!passenger)add('lift',.76,lift({...a,yaw:path[0]?.yaw??a.yaw},holdHeight),actor,0,1);
  carry(path);
  if(target)handover(target,false);
  else add(passenger?'safe':'place',passenger?.38:.73,finish,actor,0,0);
  if(agent){
   const back=agent.seat?door(agent.seat.unit):agent.home;
   const walkBack=route(actor,back);
   if(!walkBack)return null;
   walk(walkBack,'return');
   if(agent.seat)walk(corridor(cabin(agent.seat.unit,agent.home)),'return');
  }
 }
 if(!job.fastener&&target&&to.secured)add('secure',1.06,pose,actor,1);
 if(access)add('close',.8);
 if(!time||!Number.isFinite(time))return null;
 function sample(t){
  const i=phases.findIndex(p=>p.start+p.duration>t),q=phases[i<0?phases.length-1:i];
  const raw=clamp((t-q.start)/q.duration,0,1);
  const f=['carry','walk','approach','return','exit','board','rack'].includes(q.kind)?raw:ease(raw);
  const item=lerp(q.a,q.b,f);
  const bearer=actor?lerp(q.from,q.to,f):null;
  if(bearer)bearer.moving=planar(q.from,q.to)/q.duration;
  return {phase:q.kind,item,actor:bearer,seal:mix(...q.sealed,f),grip:mix(...q.grip,f),
   speed:planar(q.a,q.b)/q.duration,progress:t/time,duration:time,open:!!(access&&(job.direction>0?t>.001&&t<time-.79:t>.79&&t<time-.001))};
 }
 return {units,duration:time,sample};
}
