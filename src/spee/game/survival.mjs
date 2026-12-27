// V218 — What a body goes through in the field: where a blow lands, what it costs, the breath, the nerve, the cold, and the hands that mend it.
// Pure rules on top of the medical session (src/spee/core/medical-survival.mjs): no clock, no drawing, no chance of its own.
import {ANATOMICAL_ZONES_6} from '../core/medical-survival.mjs';
const f=Object.freeze,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const CARE_OF=f({laceration:'bandage',acid_burn:'gel',fracture:'splint',blunt:'injector'});
export const CARE_SECONDS=f({bandage:2.1,gel:2,splint:2.8,injector:1.1});
// One kit holds three gestures; opening it is what gives strength back.
export const KIT_USES=3,KIT_HEALTH=55,DRAG_SPEED=2.1,DRAG_REACH=1.9,EXIT_SAFE=6;
const LIMB=/_(arm|leg)$/;
// Where the blow lands: u in [0,1), low for what bites at the ground, side -1 left, 1 right, 0 facing.
export function zoneOfHit(u,{low=false,side=0,crouch=false}={}){
 const w=low?[.04,.16,.12,.68]:crouch?[.2,.4,.3,.1]:[.12,.34,.28,.26];let i=0,k=clamp(u,0,.999999);while(i<3&&k>=w[i]){k-=w[i];i++;}
 if(i<2)return i?'torso':'head';const s=side||(k/w[i]<.5?-1:1);return `${s<0?'left':'right'}_${i===2?'arm':'leg'}`;
}
// A heavy blunt blow on a limb breaks it; the same blow on the body only bruises.
export const woundOf=(kind,zone,amount)=>kind==='blunt'&&LIMB.test(zone)&&amount>=13?'fracture':kind;
export const HEAVY=f(['joe','crusher','queen','praetorian']),LOW=f(['runner','facehugger','chestburster']);

export function createSurvival(saved=null,{synthetic=false}={}){
 if(saved!==null&&(typeof saved!=='object'||!Number.isFinite(saved.stamina)))throw Error('Invalid survival checkpoint');
 const only=o=>Object.fromEntries(Object.entries(o??{}).filter(([z])=>ANATOMICAL_ZONES_6.includes(z)));
 const s={stamina:clamp(saved?.stamina??100,0,100),stress:clamp(saved?.stress??0,0,100),breath:0,winded:false,panic:false,shaking:0,chill:0,squeeze:0,pack:clamp(saved?.pack??0,0,KIT_USES),dressed:only(saved?.dressed),torn:only(saved?.torn),care:null,drag:null};let rest=0,fright=0;
 const eff=(zones,z)=>{const v=zones[z].integrity;return s.dressed[z]?v+(100-v)*.5:v;};
 return {s,synthetic,
  // The wound that calls first, and what it needs.
  need(med,health=100,kits=0){
   // Strength first when it runs out: the injector is the quickest gesture of the kit.
   if(health<45&&kits>0)return {zone:'torso',kind:'injector',jab:true};
   const z=med.zones,by=(l,k)=>l.sort((a,b)=>k(a)-k(b))[0],open=ANATOMICAL_ZONES_6.filter(q=>z[q].bleeding||s.torn[q]);
   const at=by(open,q=>z[q].integrity-(s.torn[q]?100:0))??by(ANATOMICAL_ZONES_6.filter(q=>z[q].trauma&&!s.dressed[q]&&(z[q].trauma==='fracture'||z[q].integrity<82)),q=>z[q].integrity-(z[q].trauma==='fracture'?60:0));
   if(at)return {zone:at,kind:CARE_OF[z[at].trauma]??'bandage'};return health<99?{zone:'torso',kind:'injector',jab:true}:null;},
  // The hands stay on the wound as long as they are held there; what interrupts them costs a moment.
  mend(dt,held,{med,health,kits,rate=1}){
   if(!held){if(s.care){s.care.t-=dt*1.5;if(s.care.t<=0)s.care=null;}return null;}
   const n=this.need(med,health,kits);if(!n||s.pack<=0&&kits<=0){s.care=null;return null;}
   const fresh=s.pack<=0||kits>0&&(health<55||n.jab);if(s.care?.zone!==n.zone||s.care.kind!==n.kind)s.care={...n,t:0,need:CARE_SECONDS[n.kind]};s.care.t+=dt*rate;if(s.care.t<s.care.need)return null;
   s.care=null;s.pack=(fresh?KIT_USES:s.pack)-1;if(!n.jab){s.dressed[n.zone]=n.kind;delete s.torn[n.zone];}s.stress=Math.max(0,s.stress-12);return {...n,fresh};},
  jolt(){if(s.care)s.care.t=Math.max(0,s.care.t-.12);},
  hit(zone,amount,{sealed=false,kind='laceration'}={}){delete s.dressed[zone];if(sealed&&amount>=6&&kind!=='blunt')s.torn[zone]=1;if(!synthetic)s.stress=clamp(s.stress+amount*.8,0,100);this.jolt();},
  shock(n){if(!synthetic)s.stress=clamp(s.stress+n,0,100);},
  // What the wounds, the breath and the nerve leave to the legs, the hands and the eyes.
  factors(med){
   const z=med.zones,leg=Math.min(eff(z,'left_leg'),eff(z,'right_leg')),arm=Math.min(eff(z,'left_arm'),eff(z,'right_arm')),head=eff(z,'head'),broken=q=>z[q].trauma==='fracture'&&!s.dressed[q],lame=broken('left_leg')||broken('right_leg');
   return {move:(.45+.55*leg/100)*(med.hypersleepSicknessSec>0?.85:1)*(lame?.82:1),aim:(.5+.5*arm/100)*(head<70?.8:1)*(broken('left_arm')||broken('right_arm')?.85:1)*(1-.14*s.breath)*(s.panic?.86:1)*(1-.14*s.chill),
    run:!lame&&!s.winded&&!s.drag&&!s.care,limp:lame?1:clamp((70-leg)/50,0,.7),blur:clamp((72-head)/60,0,1),hurt:Object.values(z).filter(q=>q.bleeding).length};},
  step(dt,{running=false,moving=false,crouch=false,foe=Infinity,awake=false,down=0,near=0,cold=0,depth=0}={}){
   const drag=Boolean(s.drag);s.chill+=(clamp(cold,0,1)-s.chill)*Math.min(1,dt);s.squeeze+=(clamp(depth,0,1)-s.squeeze)*Math.min(1,dt);
   const cost=(running?4.2:drag&&moving?2.6:0)*(synthetic?.4:1);
   if(cost){rest=0;s.stamina=Math.max(0,s.stamina-cost*dt);if(s.stamina<=0)s.winded=true;}else{rest+=dt;if(rest>.6)s.stamina=Math.min(100,s.stamina+dt*(moving?11:16)*(1-.45*s.chill));}
   if(s.winded&&s.stamina>=35)s.winded=false;
   s.breath+=(clamp((78-s.stamina)/78*.9+(s.panic?.35:0),0,1)-s.breath)*Math.min(1,dt*1.6);
   if(synthetic){s.stress=0;s.panic=false;s.shaking=0;return;}
   const seen=foe<40,up=foe<9?5:seen?2.4:0;s.stress=clamp(s.stress+dt*(up+(down?1:0)-(seen?0:awake?2:4)-(crouch&&!moving&&!seen?5:0)-(near&&!seen?1.5:0)),0,100);
   // Panic breaks by itself: it is a bad moment, never a lost fight.
   if(!s.panic&&s.stress>=88){s.panic=true;fright=0;}if(s.panic){fright+=dt;if(fright>7||s.stress<55){s.panic=false;s.stress=Math.min(s.stress,60);}}
   s.shaking=clamp((s.stress-55)/45,0,1);},
  checkpoint(){return {stamina:Math.round(s.stamina),stress:Math.round(s.stress),pack:s.pack,dressed:{...s.dressed},torn:{...s.torn}};}
 };
}
// A mate has nerves too: they give for a few seconds, a voice brings them back.
export const SHAKEN_SECONDS=3.5;
export function stepNerve(m,dt,{foe=Infinity,down=0,near=false}={}){
 if(m.synthetic){m.nerve=0;return false;}m.shaken=Math.max(0,(m.shaken??0)-dt);m.steadied=Math.max(0,(m.steadied??0)-dt);
 m.nerve=clamp((m.nerve??0)+dt*((foe<6?5:foe<16?1.6:-4)+(down?1:0)-(near?1.2:0)),0,100);if(m.nerve<90||m.shaken>0||m.steadied>0)return false;m.shaken=SHAKEN_SECONDS;m.steadied=26;m.nerve=45;return true;
}
export const steady=(m,n=45)=>{m.nerve=Math.max(0,(m.nerve??0)-n);if(m.shaken>0){m.shaken=0;return true;}return false;};
// The rope between two bodies: the one behind follows when it goes taut.
export const haul=(p,m,len=1.1)=>{const x=p.x-m.x,z=p.z-m.z,d=Math.hypot(x,z);return d<=len||d<.01?{x:0,z:0,d}:{x:x/d*(d-len),z:z/d*(d-len),d};};
