// V175 §3, V165–166. A single field-time sample drives sensors, actors,
// exposure and the view. Never use wall time, render rate or a combat RNG.
import {createHostileEnvironment} from '../core/field-gear.mjs';
import {stormStrength} from './motion-sweep.mjs';

const clamp=(v,max=100)=>Math.min(max,Math.max(0,v));
const horizontal=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const finished=(mission,index,stage)=>mission.objectives.slice(0,index).some(o=>o.stage===stage);
const clear=createHostileEnvironment('clear');
const stormKinds=new Set(['acid_rain','emp_storm','cryo_squall','zero_g_vacuum','abyssal_pressure','silica','spores']);
export function fieldWeatherKind(mission){
 if(mission.underwater)return 'abyssal_pressure';
 if(mission.zeroG||mission.id==='homage-renaissance')return 'zero_g_vacuum';
 if(mission.id==='homage-planet4')return 'spores';
 if(mission.id==='homage-lv223'||/silica|silice/i.test([mission.id,mission.hazard,mission.incident].join(' ')))return 'silica';
 if(/emp[-_ ]?(?:outage|storm)|\bemp\b/i.test([mission.id,mission.crisis,mission.hazard].join(' ')))return 'emp_storm';
 return stormKinds.has(mission.hazard)?mission.hazard:'clear';
}

// These missions bring a breathing rig from the start. Restoring gravity
// on a conventional wreck does not magically put the air back in it.
export function issuePressureSuit(site,mission,index){
 const kind=fieldWeatherKind(mission);
 if(kind==='zero_g_vacuum'&&!mission.zeroG){
  if(mission.id==='homage-renaissance'){
   site.airless=finished(mission,index,'rn_gravity')&&!finished(mission,index,'rn_dock');
  }else site.airless=!finished(mission,index,'restore_bus_power');
  site.zeroG=site.airless;
 }
 return kind==='silica'||kind==='zero_g_vacuum'||site.underwater;
}

// Patches of high grass. The grass is visible, the spores themselves are
// not. The same function is used by the low-poly blades and the dose meter.
export function highGrass(x,z){
 return Math.sin(x*.09+1)*Math.sin(z*.08+2)+.4*Math.sin(x*.31)*Math.sin(z*.27)>0;
}

// The safe-side radius is used for the simulation, the actual beacon
// models, the field vegetation and the bearing on the helmet.
export function surfaceShelters(site){
 if(site.indoor||!site.exit)return [];
 return [site.exit,...(site.points??[])].map(({x,z},i)=>({x,z,radius:i?8:9,cover:i?'shelter':'pad'}));
}
const ledger={exposed:0,surges:0,corrosion:0,hullDamage:0,plateDamage:0,spores:0,peakSpores:0,
              damage:0,cyclingSince:0};
function readLedger(saved,kind,time,player,tank){
 if(saved===undefined)return {...ledger};
 const valid=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max;
 if(!saved||saved.version!==1||kind==='clear'||saved.kind!==kind||!valid(saved.suit,100)||
    (tank?!valid(saved.oxygen,100):saved.oxygen!==undefined)||
    !Object.keys(ledger).every(k=>valid(saved[k],1e9))||
    saved.exposed>time+.001||saved.cyclingSince>time||!Number.isSafeInteger(saved.surges)||
    saved.peakSpores>100||saved.spores>saved.peakSpores||saved.damage>=1||
    (kind!=='spores'&&saved.peakSpores>0))throw Error('Invalid field weather');
 player.suit=saved.suit;
 if(tank)player.oxygen=saved.oxygen;
 return Object.fromEntries(Object.keys(ledger).map(key=>[key,saved[key]]));
}

export function createFieldWeather({mission,site,player,protection,body,perks,flares,emit,hurtPlayer,roomAt,
                                  index,now,ride,gravity},saved){
 const kind=fieldWeatherKind(mission),active=kind!=='clear',k=Number.isFinite(mission.hazardIntensity)?
   clamp(mission.hazardIntensity,1):1;
 const emp=kind==='emp_storm',silica=kind==='silica',bio=kind==='spores',acid=kind==='acid_rain',
   cold=kind==='cryo_squall',vacuum=kind==='zero_g_vacuum',water=!!site.underwater,
   romulus=mission.id==='homage-renaissance',tank=vacuum||silica||water;
 const gear=protection?.parts??{},kit=gear.environment??'none',synthetic=!!perks.airless;
 const hasHelmet=bio&&['m10','m10_guard','m10_shell'].includes(gear.head);
 const log=readLedger(saved,kind,now(),player,tank);
 // Cargo and motor-pool units already persist their hull in their own
 // manifests. The mission's loaner has no manifest.
 const loaner=acid&&mission.vehicle&&!site.m577Cargo?ride().v:null;
 if(saved?.loanerHull!==undefined){
  if(!loaner||!Number.isFinite(saved.loanerHull)||saved.loanerHull<0||saved.loanerHull>300)throw Error('Invalid weathered hull');
  loaner.hp=saved.loanerHull;
 }
 const stations=active?surfaceShelters(site):[];
 const state={...clear,kind,kit,stations,intensity:active?k:0,radioBlocked:false,sheltered:false,surge:false,warning:null,
  sightRange:Infinity,sealed:false,tank:false,exposed:log.exposed,spores:log.spores,hasHelmet,
  pressureRig:tank,synthetic,corrodingVehicle:false,gravityIn:null,lightsOut:false};
 let patched=finished(mission,index(),'patch_eva_suit'),relay=finished(mission,index(),'p4_relay');
 if(romulus&&site.airless)site.zeroG=(now()-log.cyclingSince)%22<14;
 const transition=phase=>emit('weather',{kind,phase});
 function outside(p){
  if(!site.indoor)return true;
  return !!(site.outdoorAt?site.outdoorAt(p.x,p.z):roomAt(p.x,p.z)?.open);
 }
 function canopy(p){
  if(!outside(p))return 'inside';
  for(const station of stations)if(horizontal(p,station)<station.radius)return station.cover;
  return null;
 }
 function refill(p){
  return horizontal(p,site.exit)<6||site.points.some(q=>horizontal(p,q)<4);
 }
 function sealedCabin(){
  if(!player.vehicle)return false;
  const {v,rig}=ride();
  return !rig||(!rig.spec.open&&v.glass>=20);
 }
 function sample(time,boot=false){
  if(!active)return;
  const lastSurge=state.surge,lastCover=state.sheltered,lastLeak=state.leak;
  // Pulses follow the original tracker phase, including the first
  // interruption at the distribution board. Spatial jammers are separate.
  const wave=emp?stormStrength(site,time,true):0;
  const squall=.5+.5*Math.sin(time*.49+1);
  let profile=clear;
  if(emp&&wave)profile=createHostileEnvironment('emp_storm',clamp(.70+wave*(.2+.12*k),1));
  if(acid)profile=createHostileEnvironment('acid_rain',clamp(k*(.87+.42*squall),1));
  const vacuumBreath=vacuum&&site.airless||water;
  const cover=sealedCabin()?'vehicle':vacuumBreath?(refill(player)?'air':null):vacuum?'inside':canopy(player);
  const exposed=!cover;
  state.cover=cover;
  state.sheltered=!!cover;
  state.warm=cold&&exposed&&flares.some(q=>q.until>time&&horizontal(q,player)<3.2);
  state.radioBlocked=emp&&profile.empInterference>=.75||silica&&outside(player)||bio&&!relay;
  // An EMP crest interrupts the handshake with the extraction beacon.
  state.awaitingLink=emp&&state.radioBlocked&&index()>=mission.objectives.length&&
    horizontal(player,site.exit)<(player.vehicle?6:3.4);
  state.surge=emp?wave>0:silica&&exposed||bio&&!relay||(acid||cold)&&exposed&&squall>.68;
  state.intensity=emp?profile.empInterference:acid?profile.intensity:k;
  state.empInterference=profile.empInterference*(kit==='shield'?.3:1);
  state.turretsDisrupted=profile.turretsDisrupted;
  // The socket samples the last completed update, like the handheld cell.
  state.gridInterference=!boot&&profile.turretsDisrupted;
  state.synthDisrupted=profile.synthDisrupted;
  state.lightsOut=emp&&wave>.55;
  state.static=state.radioBlocked&&(bio||silica);
  state.tank=vacuumBreath||silica&&exposed;
  state.pressurized=vacuum&&!site.airless;
  state.gravityIn=romulus&&site.airless?(site.zeroG?14:22)-(time-log.cyclingSince)%22:null;
  state.leak=!synthetic&&(state.tank||hasHelmet)&&Object.keys(body.s.torn).length>0;
  state.sealed=synthetic||!state.leak&&(tank||hasHelmet&&protection.hp('head')>0);
  state.grass=bio&&exposed&&highGrass(player.x,player.z);
  state.relay=relay;
  state.visibilityFactor=emp?profile.visibilityFactor:water?.56:!outside(player)?1:
   silica?.035+.05*(1-squall):acid?Math.min(.49,profile.visibilityFactor):cold?1-k*(.46+.33*squall):bio?.46:1;
  state.sightRange=state.visibilityFactor===1?Infinity:Math.max(4.5,62*state.visibilityFactor);
  state.ambientNoise=emp?profile.ambientNoise:!exposed?.05:silica?.94:cold?.65*k:bio?.36:profile.ambientNoise;
  state.suitCorrosionPerSec=acid&&exposed?profile.suitCorrosionPerSec:0;
  if(!boot){
   if(lastSurge!==state.surge){
    if(state.surge)log.surges++;
    transition(state.surge?'surge':'calm');
   }
   if(lastCover!==state.sheltered)transition(exposed?'exposed':'shelter');
   if(state.leak&&!lastLeak)transition('leak');
  }else if(!saved&&state.surge)log.surges++;
 }
 // Integrate in full precision. Plates are worn by a fixed accumulated
 // exposure, not one rounded particle hit per frame.
 const exposedZones=['head','torso','left_arm','right_arm','left_leg','right_leg','torso'];
 function rain(dt){
  const {v,rig}=ride();
  state.corrodingVehicle=!!(v&&v.hp>0&&!v.lost&&!canopy(v));
  if(state.corrodingVehicle){
   const loss=Math.min(v.hp,state.intensity*.32*dt);
   v.hp-=loss;log.hullDamage+=loss;
   if(v.hp<=0){
    if(rig)rig.hurt(0);
    else if(player.vehicle)hurtPlayer(0,'blunt');
   }
  }
  if(state.sheltered||synthetic)return;
  const intact=(id,slot,location)=>gear[slot]===id&&protection.hp(location)>0;
  const resin=(intact('m10_shell','head','head')?.14:0)+(intact('m3_shell','body','front')?.28:0)+
   (intact('greaves_shell','shins','left_leg')?.10:0);
  const old=log.corrosion,loss=state.suitCorrosionPerSec*dt*(1-resin)*(kit==='shutters'?.4:1);
  log.corrosion+=loss;
  player.suit=clamp(player.suit-loss);
  if(!protection||Math.floor(old/3)===Math.floor(log.corrosion/3))return;
  const i=Math.floor(old/3)%exposedZones.length;
  const impact=protection.absorb(.92,exposedZones[i],'acid',{rear:i===6});
  log.plateDamage+=impact.before-impact.after;player.armor=protection.score();
  if(impact.changed)emit('plate',impact);
 }
 function step(dt,sprinting){
  if(!active)return;
  const suit=player.suit,air=player.oxygen,spores=log.spores;
  if(!state.sheltered||state.surge&&emp)log.exposed+=dt;
  if(acid)rain(dt);
  if(synthetic)player.oxygen=player.suit=100;
  else if(state.tank){
   const rate=.42*(sprinting?1.4:1)+(state.leak?.3:0);
   player.oxygen=clamp(air+dt*(state.sheltered?9:-rate));
  }else if(acid||cold||kind==='abyssal_pressure'){
   if(state.sheltered)player.suit=clamp(suit+dt*8);
   else if(state.warm)player.suit=clamp(suit+dt*5);
   else if(!acid){
    const resistance=cold?(patched?.68:1)*(kit==='thermal'?.35:1):1;
    player.suit=clamp(suit-dt*k*1.1*resistance);
   }
  }else if(bio){
   if(['shelter','pad','inside'].includes(state.cover))log.spores=clamp(spores-7*dt);
   else if(!state.sheltered&&!state.sealed){
    log.spores=clamp(spores+dt*(state.grass?4.5:1.45)*(kit==='filter'?.25:1));
    log.peakSpores=Math.max(log.peakSpores,log.spores);
   }
  }
  if(air>25&&player.oxygen<=25)transition('lowAir');
  if(suit>25&&player.suit<=25)transition('lowSuit');
  if(spores<25&&log.spores>=25)transition('contamination');
  state.warning=state.tank&&player.oxygen<=25?'lowAir':state.leak?'leak':
   log.spores>=25?'contamination':player.suit<=25?'lowSuit':null;
  // Do not inflict one micro-wound and play a hit sound every frame.
  const rate=synthetic?0:state.tank&&player.oxygen<=0?7:
   !state.sheltered&&player.suit<=0?4:bio&&log.spores>=75&&!state.sheltered&&!state.sealed?2:0;
  if(rate){
   log.damage+=rate*dt;
   if(log.damage>=1){
    const hit=Math.floor(log.damage);log.damage-=hit;
    hurtPlayer(hit,acid?'acid_burn':'blunt');
   }
  }
  state.exposed=log.exposed;state.spores=log.spores;
 }
 // Only the Romulus generator alternates. Restoring the bus on E08
 // or reaching the escape dock ends the environmental loss for good.
 function completed(stage){
  if(stage==='patch_eva_suit')patched=true;
  if(stage==='p4_relay')relay=true;
  if(romulus&&stage==='rn_gravity'){
   log.cyclingSince=now();site.airless=true;gravity(false);transition('depressurize');
  }
  if((romulus&&stage==='rn_dock')||(vacuum&&stage==='restore_bus_power')){
   site.airless=false;gravity(true);transition('pressurize');
  }
 }
 function advance(){
  if(romulus&&site.airless){
   const floating=(now()-log.cyclingSince)%22<14;
   if(site.zeroG!==floating)gravity(!floating);
  }
  sample(now());
 }
 function disrupted(p){
  if(emp)return p===player?state.empInterference>=.75:state.synthDisrupted;
  return silica&&outside(p);
 }
 function audibility(range){
  if(!active||state.ambientNoise<=.05||emp)return range;
  return range*(1-state.ambientNoise*(range<18?.8:range<33?.43:.15));
 }
 function checkpoint(){
  return active?{environment:{version:1,kind,...log,suit:player.suit,...(tank?{oxygen:player.oxygen}:{}),...(loaner?{loanerHull:loaner.hp}:{})}}:{};
 }
 function report(){
  return active?{environment:{kind,kit,seconds:Math.round(log.exposed),surges:log.surges,
   corrosion:Math.round(log.corrosion),plateDamage:Math.round(log.plateDamage),hullDamage:Math.round(log.hullDamage),
   spores:Math.round(log.spores),peakSpores:Math.ceil(log.peakSpores),suit:Math.ceil(player.suit),
   oxygen:tank?Math.ceil(player.oxygen):null,pressureRig:tank,sealed:state.sealed}}:{};
 }
 sample(now(),true);
 return {state,advance,step,completed,disrupted,audibility,report,checkpoint};
}
