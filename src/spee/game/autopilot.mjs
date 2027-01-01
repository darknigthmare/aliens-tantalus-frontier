// V192 — Reference player used by the tests: walks the real route, fights with the real weapons, holds the real keys.
import {aimedPanel,panelsOf,doorShut} from './devices.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createAutopilot(op,{immortal=false}={}){
 let field=null,key='',at=-9,still=0,round=0;
 return dt=>{
  const {player:p,nav}=op,input={forward:0,side:0,yaw:p.yaw,pitch:0};
  if(immortal){p.health=100;p.latched&&(p.latched.left=5);p.oxygen=100;p.suit=100;}
  for(const e of op.drain())if(e.type==='choice')op.choose(op.objective?.correct??e.options[0][0]);
  const pad=op.access?.active;
  if(pad){
   if(pad.mode==='entry'&&!pad.pad.lock)op.access.press(pad.pad.number[pad.entry.length]??'accept');
   return op.step(dt,input);
  }
  if(p.latched){input.use=true;input.usePressed=true;return op.step(dt,input);}
  if(p.health<45&&p.medkits>0)input.heal=true;
  // Between two fights the hands go to what bleeds, when there is something left in the bag.
  if(op.body&&(op.body.s.pack>0||p.medkits>1)&&p.health<90&&!op.enemies.some(e=>e.hp>0&&e.visible&&!e.surrendered)&&(q=>q&&!q.jab)(op.body.need(op.medical.state,p.health,p.medkits)))input.care=true;
  const o=op.objective,switchOf=o?.correct&&op.devices.find(q=>q.index===op.objectiveIndex&&q.value===o.correct);
  const t=switchOf?{x:switchOf.x+Math.sin(switchOf.yaw)*1.48,z:switchOf.z+Math.cos(switchOf.yaw)*1.48}:
   op.devices.find(q=>q.index===op.objectiveIndex&&q.doorId)??op.target,d=Math.hypot(t.x-p.x,t.z-p.z);
  const foe=op.enemies.filter(e=>e.hp>0&&!e.hidden&&!e.surrendered&&e.visible).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  // A defence starts only after the reference player has actually deployed its assigned sentry.
  if(o?.requireSentries&&d<2&&!op.turrets.some(t=>t.enabled&&t.rounds>0&&Math.hypot(t.x-op.target.x,t.z-op.target.z)<7)&&p.turrets>0){input.turret=true;input.yaw=0;return op.step(dt,input);}
  const fight=foe&&op.armed&&Math.hypot(foe.x-p.x,foe.z-p.z)<26;
  const work=o&&['use','take','scan','weld','choice'].includes(o.type)&&d<(switchOf?.65:op.scanTarget?.range?Math.min(.35,op.scanTarget.range/3):2)&&!p.vehicle,wait=['hold','seize'].includes(o?.type)&&d<4;
  if(!work&&!wait&&d>(switchOf?.54:op.scanTarget?.range ? .35 : 1.2)){
   const k=Math.round(t.x)+','+Math.round(t.z);if(k!==key||op.time-at>2){field=nav.paths(t.x,t.z);key=k;at=op.time;}
   const v=nav.toward(field,p.x,p.z);
   if(v?.well){input.yaw=Math.atan2(v.well.x-p.x,v.well.z-p.z);input.use=true;return op.step(dt,input);}
   if(v){const yaw=v.x||v.z?Math.atan2(v.x,v.z):Math.atan2(t.x-p.x,t.z-p.z);
    if(fight){const a=yaw-Math.atan2(foe.x-p.x,foe.z-p.z);input.forward=Math.cos(a);input.side=Math.sin(a);}else{input.yaw=yaw;input.forward=1;input.sprint=true;}}
  }
  if(fight){input.yaw=Math.atan2(foe.x-p.x,foe.z-p.z);const dd=Math.hypot(foe.x-p.x,foe.z-p.z);input.pitch=Math.atan2((Number.isFinite(foe.mid)?foe.mid:foe.y+.9)-(p.y+1.6),dd);input.fire=Math.abs(wrap(input.yaw-p.yaw))<.3;}
  // Eyes on the thing the hand works.
  if(work&&!fight){const dev=op.scanTarget??op.devices.find(q=>q.index===op.objectiveIndex&&(!o.correct||o.correct===q.value));if(dev){if(dev.pad)input.usePressed=true;input.yaw=Math.atan2(dev.x-p.x,dev.z-p.z);if(op.scanTarget)input.pitch=Math.atan2(dev.y-(p.y+(p.crouch?1:1.5)),Math.hypot(dev.x-p.x,dev.z-p.z));}input.use=true;}
  const door=!fight&&!work&&op.site.doors.find(q=>doorShut(q)&&!q.welded&&!(q.held>0)&&!q.jacked&&Math.hypot(q.x-p.x,q.z-p.z)<1.7);
  if(door){const s=Math.sign(door.axis==='x'?p.x-door.x:p.z-door.z)||1,k=panelsOf(door).find(q=>q.side===s);input.yaw=Math.atan2(k.x-p.x,k.z-p.z);input.forward=input.side=0;if(aimedPanel([door],{...p,yaw:input.yaw})){input.use=true;input.usePressed=true;}else input.forward=1;}
  if(!o&&op.dispatch&&d<2.8){input.use=true;input.fire=false;}
  if(o?.type==='escort'&&!op.joined&&d<4.4)input.use=true;
  // Something solid that the map does not know, such as a device: walk round it.
  still=input.forward&&!input.usePressed&&(p.moving??0)<.1?still+dt:0;if(still>.4){round=.5;still=0;}if(round>0){round-=dt;input.side=1;input.forward=.2;}
  return op.step(dt,input);
 };
}
