// A patrol has no finish trigger. On foot it uses the field arsenal, locomotion,
// projectiles, trauma, sentries and recoverable magazines, in this very same clearing.
import {patrolPlan} from './patrol-plans.mjs';
import {createFieldOperation} from './field-sim.mjs';
import {clearLine} from './site.mjs';
import {at,distance,planar,clamp,wrap} from './patrol-chart.mjs';
import {cargoLocalPose} from './dropship-cargo.mjs';
export const GROUND_SORTIE=Object.freeze({
 id:'patrol-surface',kind:'training',level:1,env:'surface',hazard:'clear',threat:{},stages:['patrol'],
 fr:'Patrouille de secteur',en:'Sector patrol',objectives:[{id:'patrol',type:'patrol',stage:'patrol',fr:'Exploration libre',en:'Free exploration'}]
});
export function createPatrolSurface(chart,options,resume=null){
 if(!['shuttle','sky','land'].includes(chart.env))return null;
 const land=chart.landPads,spawn=at(land[0],-5,0,9),points=land.map(p=>at(p,0,0,23));
 const lanes=land.flatMap(p=>[[-9,31,.7],[-5,36,1.15],[6,33,.52]].map(([x,z,m])=>[p.x+x,p.z+z,m]));
 const patrolSite={...chart.site,env:'surface',id:GROUND_SORTIE.id,boxes:[...chart.boxes],props:[],rooms:[],spots:points,navStep:2,
  height:8,indoor:false,zeroG:false,lanes,points,spawn,exit:{...spawn}};
 const field=createFieldOperation({mission:GROUND_SORTIE,patrolSite,seed:options.seed,arsenal:options.arsenal,medical:options.medical,
  difficulty:options.difficulty,perks:options.perks,turret:options.turret,resume:resume?.checkpoint??null});
 if(resume){
  if(!Array.isArray(resume.hp)||resume.hp.length!==lanes.length||resume.hp.some(h=>!Number.isFinite(h)||h<0||h>60))throw Error('Bad patrol targets');
  for(const e of field.enemies){e.hp=resume.hp[e.range.index];if(!e.hp)e.diedAt=0;}
  for(const k of ['shots','hits']){
   const n=resume[k]??0;
   if(!Number.isSafeInteger(n)||n<0)throw Error('Bad patrol round count');
   field.player[k]=n;
  }
 }
 return field;
}
export function stowSurface(op){
 if(!op)return null;
 const hp=op.site.lanes.map(()=>0);
 for(const e of op.enemies)if(e.range)hp[e.range.index]=e.hp;
 return {checkpoint:op.checkpoint(),hp,shots:op.player.shots,hits:op.player.hits};
}
// Vehicle and personnel use the same physical aperture and local frame.
export function aperture(q){
 const [w,,l]=q.size;
 if(q.shape==='apc')return {x:-2.34,y:0,z:.22};
 if(q.shape==='drop')return {x:-3.51,y:0,z:4.7};
 return {x:-w*.5-.85,y:0,z:l*.12};
}
export function inHull(p,v,q,r=.33){
 const a=cargoLocalPose(p,v),[w,h,l]=q.size;
 if(a.y>h+.4||a.y< -1.6)return false;
 const width=q.shape==='drop'?2.34:q.shape==='loader'?.83:w*.5,length=q.shape==='drop'?9.7:l*.5;
 return Math.abs(a.x)<width+r&&Math.abs(a.z)<length+r;
}
export function hatchOf(q,v){const d=aperture(q);return at(v,d.x,d.y,d.z,Math.PI/2);}
// The front edge of the command desk stays aft of the sliding side door.
export const APC_CONSOLE_SHIFT=-1.03;
export function compartments(q){
 const plan=patrolPlan(q);if(plan)return plan.cab;
 const [w,h,l]=q.size,drop=q.shape==='drop',apc=q.shape==='apc',ship=q.family==='ship',slim=['bike','loader','remote','probe'].includes(q.shape);
 const deck=apc?.56:drop?2.16:ship?Math.min(h*.45,6):h*.31;
 const x=apc?.64:drop?.76:slim?.14:Math.min(w*.33,3);
 const a=apc?-2.86:drop?-2.91:Math.max(-l*.29,-6),b=apc?1.77:drop?5.12:Math.min(l*.34,9);
 const door=aperture(q),entry={x:-x*.58,y:deck,z:clamp(door.z,a,b),yaw:Math.PI*.5};
 const seats=q.seats.map((s,i)=>{
  if(apc&&i<3)return [{x:.3,y:1.72,z:1.72,yaw:0},{x:0,y:3.06,z:-.68,yaw:0},{x:.02,y:1.5,z:-.55+APC_CONSOLE_SHIFT,yaw:-Math.PI/2}][i];
  if(apc){
   if(i===7)return {x:-.23,y:1.72,z:-2.85,yaw:0};
   const [x,z]=[[.87,.34],[.87,-.6],[.87,-1.62],[.87,-2.61]][i-3];
   return {x,y:1.72,z,yaw:-Math.sign(x)*Math.PI/2};
  }
  if(drop&&i<2)return {x:0,y:i?4.93:4.66,z:i?7.11:7.85,yaw:0};
  if(drop){
   const side=i%2?-1:1;
   return {x:side*.97,y:deck+1.16,z:a+.48+Math.floor((i-2)/2)*1.61,yaw:-side*Math.PI/2};
  }
  const row=Math.floor(i/2),n=Math.ceil(q.seats.length/2);
  return {x:slim?0:(i%2?-1:1)*x*.64,y:deck+(slim?.92:1.07),z:b-.15-(n===1?0:row*(b-a-.34)/(n-1)),yaw:s.role==='commander'?-1.57:0};
 });
 return {x,a,b,entry,deck,seats,slim};
}
export function sightedTarget(v,op,range=130){
 const eye=at(v,0,2.18,0),yaw=v.yaw+v.gun;
 let best=null,score=.1;
 for(const e of op?.enemies??[]){
  if(!e.range||e.hp<=0)continue;
  const d=planar(v,e),a=Math.abs(wrap(Math.atan2(e.x-v.x,e.z-v.z)-yaw));
  if(d>range||a>score+.4/Math.max(1,d)||!clearLine(op.site,eye,e,{y0:eye.y,y1:e.y+1.3}))continue;
  const s=a+.16*Math.abs(Math.atan2(e.y+1.3-eye.y,d)-v.aim);
  if(s<score){score=s;best=e;}
 }
 return best;
}
export function stepFoot(op,p,i,dt,collide){
 const o=op.player;
 Object.assign(o,{x:p.x,y:p.y,z:p.z,pitch:p.pitch,yaw:p.yaw});
 const before={x:p.x,z:p.z,y:p.y};
 op.step(dt,{...i,yaw:p.yaw,pitch:p.pitch});
 if(collide(o))Object.assign(o,before);
 for(const k of ['x','y','z','yaw','pitch','health','armor','crouch','moving','grounded','torch'])p[k]=o[k];
}
// Drills at sea, aboard an orbital platform or in transit do not expose the surface combat map.
export function watchContacts(s,chart,field){
 const src=s.seat?.unit==='apc'?s.apc:s.main;
 const cutoff=75+src.systems.sensors*.6;
 return (field?.enemies??[]).filter(e=>e.hp>0&&e.range&&distance(src,e)<cutoff&&clearLine(chart.site,src,e,{y0:src.y+2,y1:e.y+1.1}));
}
