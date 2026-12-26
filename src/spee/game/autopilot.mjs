// V192 — Reference player used by the tests: walks the real route, fights with the real weapons, holds the real keys.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createAutopilot(op,{immortal=false}={}){
 let field=null,key='',at=-9;
 return dt=>{
  const {player:p,nav}=op,input={forward:0,side:0,yaw:p.yaw,pitch:0};
  if(immortal){p.health=100;p.latched&&(p.latched.left=5);p.oxygen=100;p.suit=100;}
  for(const e of op.drain())if(e.type==='choice')op.choose(e.options[0][0]);
  if(p.latched){input.use=true;input.usePressed=true;return op.step(dt,input);}
  if(p.health<45&&p.medkits>0)input.heal=true;
  const o=op.objective,t=op.target,d=Math.hypot(t.x-p.x,t.z-p.z);
  const foe=op.enemies.filter(e=>e.hp>0&&!e.hidden&&!e.surrendered&&e.visible).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  const fight=foe&&op.armed&&Math.hypot(foe.x-p.x,foe.z-p.z)<26;
  const work=o&&['use','take','scan','weld','choice'].includes(o.type)&&d<2&&!p.vehicle,wait=['hold','seize'].includes(o?.type)&&d<4;
  if(!work&&!wait&&d>1.2){
   const k=Math.round(t.x)+','+Math.round(t.z);if(k!==key||op.time-at>2){field=nav.field(t.x,t.z);key=k;at=op.time;}
   const v=nav.toward(field,p.x,p.z);
   if(v){const yaw=v.x||v.z?Math.atan2(v.x,v.z):Math.atan2(t.x-p.x,t.z-p.z);
    if(fight){const a=yaw-Math.atan2(foe.x-p.x,foe.z-p.z);input.forward=Math.cos(a);input.side=Math.sin(a);}else{input.yaw=yaw;input.forward=1;input.sprint=true;}}
  }
  if(fight){input.yaw=Math.atan2(foe.x-p.x,foe.z-p.z);const dd=Math.hypot(foe.x-p.x,foe.z-p.z);input.pitch=Math.atan2((foe.climb>.05?foe.mid:foe.y+.9)-(p.y+1.6),dd);input.fire=Math.abs(wrap(input.yaw-p.yaw))<.3;}
  if(work&&!fight)input.use=true;
  if(o?.type==='escort'&&!op.joined&&d<4.4)input.use=true;
  return op.step(dt,input);
 };
}
