// Incursion psychology and radio. V176 supplies the categories, gain law, speaker selection and FR copy.
import {stepSquadStress,stressCategory,triggerSquadCallout} from '../core/squad.mjs';

const EN={
 emp_jam:['Static on the M314. Use your lights and watch the corners!','Electromagnetic interference detected. My optical sensors remain online.'],
 stalker_vent:['Movement in the duct overhead! Stay clear of those grilles!','Acoustic signature in the upper duct. Move away from the grilles.'],
 door_welded:['Hatch sealed! Watch for a way round through the ducts.','Door sealed. Check the adjacent ducts.'],
 turret_bypassed:['It’s going around the sentry! Cover the side vents!','The specimen has left the UA 571-C firing arc. Fall back.'],
 extraction_countdown:['Dropship inbound! Get to the pad. Nobody gets left behind!','Petrel-1 extraction window active. Route to S6 calculated.']
};
const preferred={emp_jam:'alden3',stalker_vent:'zielinski',door_welded:'mensah',extraction_countdown:'deshmukh'};
export const onFoot=m=>m.hp>0&&!m.down&&!m.aboard&&!m.extracted;
export const logicMember=m=>({id:m.id,name:m.name,status:onFoot(m)?'active':'inactive',
 role:m.cls,synthetic:m.synthetic,vitals:{health:m.hp,stress:m.nerve}});
const limit=n=>Math.max(0,Math.min(100,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const valid=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max;

export function createCrewNerve({mates,enemies,site,player,perks,emit,clock,sees,jammed,weather,pressured,lit},saved){
 let evalTime=0,quiet=0,interference=false;
 const cooldown={},queue=[];
 if(saved!==undefined){
  if(!saved||!valid(saved.quiet,4.7)||typeof saved.interference!=='boolean'||!saved.cooldown||
     Object.entries(saved.cooldown).some(([k,v])=>!Object.hasOwn(EN,k)||!valid(v,24)))throw Error('Invalid squad radio');
  ({quiet,interference}=saved);Object.assign(cooldown,saved.cooldown);
 }
 const online=m=>!(weather()?.radioBlocked||jammed(m)||jammed(player));
 const local=m=>dist(m,player)<5.5&&Math.abs(m.y-player.y)<2.5&&sees(m,player);
 const reach=m=>online(m)||local(m);
 function say(trigger){
  if(!mates.length||!Object.hasOwn(EN,trigger)||cooldown[trigger]>0||queue.length>=3)return;
  // A line belongs to a Marine who actually heard or saw it. Silence if the link is down.
  if(!mates.some(m=>onFoot(m)&&reach(m)))return;
  cooldown[trigger]=trigger==='extraction_countdown'?24:16;
  queue.push({trigger,expires:clock()+10});
 }
 function hear(e){
  if(e.type==='door'&&e.welded)say('door_welded');
  else if(e.type==='ventIn'||e.type==='vent')say('stalker_vent');
  else if(e.type==='extract'&&pressured())say('extraction_countdown');
  else if(e.type==='turretBypassed')say('turret_bypassed');
  else if(e.type==='mateDown'){
   const m=mates.find(q=>q.id===e.id);if(!m)return;
   for(const q of mates)if(q!==m&&onFoot(q)&&dist(q,m)<16)apply(q,q.nerve+30*resilience(q));
  }else if(e.type==='mateUp'){
   const m=mates.find(q=>q.id===e.id);if(m)apply(m,m.nerve-30);
  }
 }
 function dispatch(dt){
  for(const key of Object.keys(cooldown))cooldown[key]=Math.max(0,cooldown[key]-dt);
  quiet=Math.max(0,quiet-dt);if(quiet||!queue.length)return;
  const {trigger,expires}=queue.shift();if(expires<clock())return;
  const active=mates.filter(m=>onFoot(m)&&reach(m)),special=active.find(m=>m.id===preferred[trigger]);
  const line=triggerSquadCallout({members:(special?[special]:active).map(logicMember)},trigger);if(!line)return;
  const m=active.find(q=>q.id===line.memberId);
  quiet=4.7;emit('squadCallout',{...line,en:EN[trigger][m.synthetic?1:0],local:!online(m)});
 }
 function leader(m){return mates.some(q=>onFoot(q)&&q.cls==='leader'&&q.nerve<40&&dist(q,m)<9&&reach(q));}
 const resilience=m=>(leader(m)?.65:1)*(perks.mateStress??1);
 function apply(m,stress){
  const before=m.stressState;
  m.nerve=m.synthetic?0:limit(stress);m.stressState=stressCategory(m.nerve);
  m.shaken=m.stressState==='steady'?0:1;
  if(before===m.stressState||!before)return;
  if(m.stressState==='panicked'&&reach(m))emit('mateShaken',{id:m.id,x:m.x,z:m.z});
  else if(m.stressState==='steady'&&reach(m))emit('mateSteady',{id:m.id});
 }
 function evaluate(m,dt){
  if(m.synthetic){apply(m,0);return;}
  if(!onFoot(m))return;
  let threat=0;
  for(const e of enemies)if(e.hp>0&&!e.gone&&!e.hidden&&!e.surrendered&&e.awake){
   const d=dist(m,e);if(d>=17)continue;
   if(d<5||sees(m,e))threat=Math.max(threat,d<4?.76:d<9?.36:.14);
  }
  if(mates.some(q=>q.down&&!q.safe&&dist(m,q)<10))threat+=.12;
  if(pressured())threat+=.14;
  const dark=!!site.dark&&!lit(m);
  const emp=jammed(m),safe=!threat&&!dark&&!emp;
  // Leadership must come from a calm, live leader in this element, never a distant title.
  m.leadershipBonus=leader(m);
  const member={...logicMember(m),role:'marine'};
  const delta=safe?dt*(dist(m,player)<7?.52:.22):dt*(perks.mateStress??1);
  const out=stepSquadStress({members:[member]},Math.max(.0001,delta),{
   safeZone:safe,threatLevel:Math.min(1,threat),darkness:dark,empJammed:emp,leaderPresent:m.leadershipBonus
  });
  const doc=mates.some(q=>onFoot(q)&&q.medic&&dist(q,m)<3.5&&sees(q,m));
  apply(m,out.members[0].vitals.stress-(doc&&!threat?2.5*dt:0));
 }
 return {online,reach,hear,say,
  step(dt){
   if(!mates.length)return;
   evalTime+=dt;if(evalTime>=.1-1e-8){
    const disrupted=jammed(player)||mates.some(m=>onFoot(m)&&jammed(m));
    if(disrupted&&!interference)say('emp_jam');
    interference=disrupted;
    for(const m of mates)evaluate(m,evalTime);
    evalTime=0;
   }
   dispatch(dt);
  },
  rally(m){
   if(!onFoot(m)||m.synthetic||m.steadied>0||dist(m,player)>8||!reach(m)||!m.nerve)return;
   apply(m,m.nerve-35);m.steadied=26;
  },
  checkpoint:()=>({quiet,interference,cooldown:{...cooldown}})
 };
}
