// V225 — The houses that really open: a few at a time around the walker, planned when needed, let go when far. Same address, same house.
//  const houses=createHouses(zone,{solids,dark,jobs});   with `jobs` (jobs.mjs) the plans are made in small steps
//   houses.step(dt,player,others); houses.floor(x,z,y) -> metres or null; houses.use(fixture)
//  houses.live [{id,plan,door:{k,want,shut,lock},lights:[bool]}] and houses.version (rises when the set changes) are what the view draws.
import {contains} from './shapes.mjs';
import {planHouse,planSteps,mayOpen,solidsOf,floorAt,random} from './house-plan.mjs';
import {luck} from './zone.mjs';
export const LIVE=3,REACH=46,LEAVE=72;
export function createHouses(zone,{solids,dark=false,jobs=null,live:most=LIVE,reach=REACH,leave=LEAVE}={}){
 const plans=new Map(),live=[],keep=new Map();let version=0,wait=0,heard=null,seen=zone.version;
 const towers=()=>new Set((zone.century?.towers??[]).map(t=>t.b.id)),busy=b=>towers().has(b.id);
 const planOf=b=>{if(!plans.has(b.id)){if(plans.size>240)plans.clear();plans.set(b.id,busy(b)?null:planHouse(zone,b));}return plans.get(b.id);};
 const walls=h=>solids?.add('house:'+h.id,solidsOf(h.plan,h.door.k>.5));
 function open(b){const plan=planOf(b);if(!plan)return false;const r=random(luck(b.x,b.z,77)),old=keep.get(b.id),h={id:b.id,plan,b,door:{k:0,want:0,shut:0,lock:plan.swing.how==='code'},lights:old??plan.rooms.map((q,i)=>dark&&r()<(i?.45:.8))};b.open=true;solids?.remove(b.id);live.push(h);walls(h);version++;return true;}
 function close(h){live.splice(live.indexOf(h),1);keep.set(h.id,h.lights);if(keep.size>60)keep.delete(keep.keys().next().value);h.b.open=false;solids?.remove('house:'+h.id);solids?.restore(h.id);version++;}
 const away=(h,p)=>{const m=h.plan.main.wall,[x,z]=m.at(h.plan.door.t);return Math.hypot(x-p.x,z-p.z);},within=(h,p,m=.6)=>contains(h.plan.poly,p.x,p.z)||away(h,p)<m+h.plan.door.half;
 const inside=(x,z)=>live.find(h=>contains(h.plan.poly,x,z))??null;
 return {live,get version(){return version;},inside,planOf,get fixtures(){return live.flatMap(h=>h.fixtures??=h.plan.controls.map(f=>({...f,index:'house',free:true,house:h,state:()=>'next'})));},
  floor(x,z,y=Infinity){for(const h of live){const b=h.b.box;if(x<b.x0-3||x>b.x1+3||z<b.y0-3||z>b.y1+3)continue;const f=floorAt(h.plan,x,z,y);if(f!==null)return f;}return null;},
  // The word by the key while the eyes hold the thing.
  word(fx){const h=live.find(q=>q.id===fx.act[2]);switch(fx.act[1]){case'light':return h?.lights[fx.act[3]]?'eh_off':'eh_on';case'code':return 'eh_code';case'button':return 'eh_push';default:return h?.door.want?'eh_shut':'eh_open';}},
  // What the hand just did. Returns the sound and, when it fails, the word to say.
  use(fx){const h=live.find(q=>q.id===fx.act[2]);if(!h)return null;const d=h.door,at={x:fx.x,z:fx.z,y:fx.y};switch(fx.act[1]){
   case'light':{const i=fx.act[3];h.lights[i]=!h.lights[i];return {sound:'eh_click',at};}
   case'code':d.lock=false;d.free=9;return {sound:'eh_buzz',at,say:'eh_buzz'};
   case'button':d.want=1;d.shut=5;return {sound:'eh_open',at};
   default:if(d.lock&&fx.face==='o')return {sound:'eh_stuck',at,say:'eh_locked'};if(d.want&&this.stuck(h))return {sound:'eh_stuck',at};d.want=d.want?0:1;return {sound:d.want?'eh_open':'eh_shut',at};}},
  bodies:[],stuck(h){return this.bodies.some(p=>away(h,p)<h.plan.door.half+.25);},
  step(dt,player,others=[]){
   this.bodies=[player,...others];heard=null;
   for(const h of live){const d=h.door,was=d.k>.5;if(d.free>0&&(d.free-=dt)<=0&&!d.want&&h.plan.swing.how==='code')d.lock=true;
    if(d.shut>0&&d.want&&!this.stuck(h)&&(d.shut-=dt)<=0){d.want=0;heard={sound:'eh_shut',at:{x:h.plan.world(0,0)[0],z:h.plan.world(0,0)[1],y:h.plan.base+1}};}
    if(d.want<d.k&&this.stuck(h))continue;d.k+=Math.sign(d.want-d.k)*Math.min(Math.abs(d.want-d.k),dt/.85);if(was!==d.k>.5)walls(h);if(d.k===0&&d.want===0&&h.plan.swing.how==='code'&&!(d.free>0))d.lock=true;}
   if((wait-=dt)>0||!zone.buildingsNear)return heard;wait=.3;
   if(seen!==zone.version){seen=zone.version;for(const h of [...live])if(!zone.buildingsNear(h.b.x,h.b.z,2).includes(h.b))close(h);}
   for(const h of [...live])if(away(h,player)>leave&&!this.bodies.some(p=>within(h,p)))close(h);
   // One new house a turn, the nearest first; a far one gives its place up when nobody is in it.
   const gate=pl=>{const [x,z]=pl.main.wall.at(pl.door.t);return Math.hypot(x-player.x,z-player.z);},near=zone.buildingsNear(player.x,player.z,reach).filter(b=>!b.open&&plans.get(b.id)!==null&&mayOpen(b)).map(b=>({b,d:plans.has(b.id)?gate(plans.get(b.id)):Math.hypot(Math.max(b.box.x0-player.x,player.x-b.box.x1,0),Math.max(b.box.y0-player.z,player.z-b.box.y1,0))})).filter(q=>q.d<reach).sort((a,c)=>a.d-c.d).find(q=>!this.bodies.some(p=>contains(q.b.rings[0],p.x,p.z)));
   if(!near)return heard;
   // Planning takes its share of the frame like everything else that is built.
   if(jobs&&!plans.has(near.b.id)&&!busy(near.b)){const b=near.b,key='plan'+b.id;wait=.05;jobs.add(planSteps(zone,b),{key,rank:-.8,then:p=>{if(plans.size>240)plans.clear();plans.set(b.id,p);}});return heard;}const plan=planOf(near.b);if(!plan){wait=.1;return heard;}
   if(live.length>=most){const last=live.filter(h=>!this.bodies.some(p=>within(h,p,1.2))&&(h.door.k===0||away(h,player)>12)).sort((a,c)=>away(c,player)-away(a,player))[0],d=gate(plan);if(!last||away(last,player)<d+(d<7?.8:9))return heard;close(last);}
   open(near.b);return heard;},
  dispose(){for(const h of [...live])close(h);plans.clear();}
 };
}
