// Information, light, strict resources (M314 Motion Tracker, torch, welder, ammo) & hostile environments (V170/V175).
export const FIELD_GEAR_LIMITS=Object.freeze({
 trackerRangeM:30,
 trackerMinSpeed:0.15,
 maxBattery:100,
 maxWelderFuel:100,
 maxSeal:100
});

export function createFieldGear({ammoLoaded=32,ammoReserve=64,flamethrowerFuel=100,torchBattery=100,welderFuel=100,flaresCount=3,suitIntegrity=100}={}){
 for(const v of [ammoLoaded,ammoReserve,flamethrowerFuel,torchBattery,welderFuel,flaresCount,suitIntegrity]){
  if(!Number.isFinite(v)||v<0)throw Error('Invalid field gear value');
 }
 return {
  ammoLoaded:Math.floor(ammoLoaded),
  ammoReserve:Math.floor(ammoReserve),
  magSize:32,
  flamethrowerFuel:Math.min(100,flamethrowerFuel),
  torchOn:false,
  torchBattery:Math.min(FIELD_GEAR_LIMITS.maxBattery,torchBattery),
  welderFuel:Math.min(FIELD_GEAR_LIMITS.maxWelderFuel,welderFuel),
  flaresCount:Math.floor(flaresCount),
  suitIntegrity:Math.min(100,suitIntegrity),
  trackerActive:true,
  doorSeals:{}
 };
}

export function scanMotionTracker(origin,contacts,{rangeM=FIELD_GEAR_LIMITS.trackerRangeM,empInterference=0,ambientNoise=0}={}){
 if(!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)||!Array.isArray(contacts))throw Error('Invalid motion tracker input');
 if(!Number.isFinite(rangeM)||rangeM<=0||!Number.isFinite(empInterference)||empInterference<0||empInterference>1||!Number.isFinite(ambientNoise)||ambientNoise<0||ambientNoise>1)throw Error('Invalid tracker parameters');
 const effectiveRange=Math.max(4,rangeM*(1-empInterference*0.65));
 const detected=[];
 for(const c of contacts){
  if(!c||typeof c.id!=='string'||!Array.isArray(c.position)||c.position.length!==3||!c.position.every(Number.isFinite)||!Number.isFinite(c.speed)||c.speed<0)throw Error('Invalid tracker contact');
  // Motion Tracker strictly ignores stationary objects/creatures (paranoia rule V170).
  if(c.speed<=FIELD_GEAR_LIMITS.trackerMinSpeed)continue;
  const dx=c.position[0]-origin[0],dy=c.position[1]-origin[1],dz=c.position[2]-origin[2];
  const distanceM=Math.hypot(dx,dy,dz);
  if(distanceM>effectiveRange)continue;
  const jitter=empInterference>0?Math.round(empInterference*4.5*10)/10:0;
  detected.push({
   id:c.id,
   kind:c.kind||'unknown',
   distanceM:Math.round((distanceM+jitter)*10)/10,
   bearingRad:Math.atan2(dx,dz),
   falsePositive:Boolean(c.falsePositive)
  });
 }
 detected.sort((a,b)=>a.distanceM-b.distanceM);
 const nearest=detected[0]?.distanceM??null;
 const jammed=empInterference>=0.75;
 const pingIntervalMs=jammed?null:nearest===null?null:Math.round(Math.max(180,Math.min(1400,(nearest/effectiveRange)*1300)));
 return {
  rangeM:Math.round(effectiveRange*10)/10,
  empInterference,
  jammed,
  ambientNoise,
  contacts:detected,
  nearestM:nearest,
  pingIntervalMs,
  silent:detected.length===0&&!jammed
 };
}

export function stepTorch(gear,on,dt,{empInterference=0}={}){
 if(!Number.isFinite(dt)||dt<0||dt>10||!Number.isFinite(empInterference)||empInterference<0||empInterference>1)throw Error('Invalid torch step');
 const want=Boolean(on)&&gear.torchBattery>0;
 const drain=want?dt*2.4*(1+empInterference*0.5):0;
 const torchBattery=Math.max(0,gear.torchBattery-drain);
 const torchOn=want&&torchBattery>0;
 const flicker=torchOn&&(torchBattery<15||empInterference>=0.5);
 const visibilityRangeM=torchOn?(flicker?7:15):2.5;
 const stealthPenalty=torchOn?0.45:0;
 return {gear:{...gear,torchOn,torchBattery:Math.round(torchBattery*100)/100},flicker,visibilityRangeM,stealthPenalty};
}

export function consumeAmmo(gear,rounds=1){
 if(!Number.isSafeInteger(rounds)||rounds<=0)throw Error('Invalid ammo consumption');
 if(gear.ammoLoaded<rounds)return {gear,fired:false,reason:'empty'};
 return {gear:{...gear,ammoLoaded:gear.ammoLoaded-rounds},fired:true,remaining:gear.ammoLoaded-rounds};
}

export function reloadAmmo(gear){
 const need=gear.magSize-gear.ammoLoaded;
 if(need<=0||gear.ammoReserve<=0)return {gear,reloaded:0};
 const moved=Math.min(need,gear.ammoReserve);
 return {gear:{...gear,ammoLoaded:gear.ammoLoaded+moved,ammoReserve:gear.ammoReserve-moved},reloaded:moved};
}

export function useFlamethrower(gear,dt){
 if(!Number.isFinite(dt)||dt<=0||dt>5)throw Error('Invalid flamethrower step');
 const cost=dt*16;
 if(gear.flamethrowerFuel<cost)return {gear,active:false,reason:'no_fuel'};
 return {gear:{...gear,flamethrowerFuel:Math.round((gear.flamethrowerFuel-cost)*100)/100},active:true,heatIntensity:0.95};
}

export function weldDoor(gear,portalId,dt){
 if(typeof portalId!=='string'||!portalId||!Number.isFinite(dt)||dt<=0||dt>10)throw Error('Invalid weld operation');
 const current=gear.doorSeals[portalId]??0;
 if(current>=FIELD_GEAR_LIMITS.maxSeal)return {gear,sealed:true,integrity:current,noiseEmitted:false};
 const fuelCost=dt*8;
 if(gear.welderFuel<fuelCost)return {gear,sealed:current>0,integrity:current,noiseEmitted:false,reason:'no_fuel'};
 const nextIntegrity=Math.min(FIELD_GEAR_LIMITS.maxSeal,Math.round((current+dt*34)*100)/100);
 return {
  gear:{...gear,welderFuel:Math.round((gear.welderFuel-fuelCost)*100)/100,doorSeals:{...gear.doorSeals,[portalId]:nextIntegrity}},
  sealed:nextIntegrity>=25,
  integrity:nextIntegrity,
  noiseEmitted:true
 };
}

export function cutWeld(gear,portalId,dt){
 if(typeof portalId!=='string'||!portalId||!Number.isFinite(dt)||dt<=0||dt>10)throw Error('Invalid cut operation');
 const current=gear.doorSeals[portalId]??0;
 if(current<=0)return {gear,cleared:true,integrity:0,noiseEmitted:false};
 const fuelCost=dt*6;
 if(gear.welderFuel<fuelCost)return {gear,cleared:false,integrity:current,noiseEmitted:false,reason:'no_fuel'};
 const nextIntegrity=Math.max(0,Math.round((current-dt*40)*100)/100);
 const seals={...gear.doorSeals};
 if(nextIntegrity===0)delete seals[portalId];else seals[portalId]=nextIntegrity;
 return {
  gear:{...gear,welderFuel:Math.round((gear.welderFuel-fuelCost)*100)/100,doorSeals:seals},
  cleared:nextIntegrity===0,
  integrity:nextIntegrity,
  noiseEmitted:true
 };
}

export function createHostileEnvironment(kind='clear',intensity=0){
 if(!['clear','acid_rain','emp_storm'].includes(kind)||!Number.isFinite(intensity)||intensity<0||intensity>1)throw Error('Invalid hostile environment');
 const k=kind==='clear'?0:Math.max(0.2,intensity);
 return {
  kind,
  intensity:k,
  visibilityFactor:kind==='acid_rain'?Math.round((1-k*0.6)*100)/100:kind==='emp_storm'?Math.round((1-k*0.25)*100)/100:1,
  empInterference:kind==='emp_storm'?k:0,
  ambientNoise:kind==='acid_rain'?Math.round(k*0.75*100)/100:kind==='emp_storm'?Math.round(k*0.35*100)/100:0.05,
  suitCorrosionPerSec:kind==='acid_rain'?Math.round(k*1.8*100)/100:0,
  turretsDisrupted:kind==='emp_storm'&&k>=0.5,
  synthDisrupted:kind==='emp_storm'&&k>=0.45
 };
}

export function stepHostileEnvironment(env,gear,dt,{sheltered=false}={}){
 if(!env||!Number.isFinite(dt)||dt<0||dt>10)throw Error('Invalid environment step');
 const corrosion=!sheltered&&env.kind==='acid_rain'?env.suitCorrosionPerSec*dt:0;
 const suitIntegrity=Math.max(0,Math.round((gear.suitIntegrity-corrosion)*100)/100);
 return {
  gear:{...gear,suitIntegrity},
  corrosionApplied:Math.round(corrosion*100)/100,
  empInterference:env.empInterference,
  turretsDisrupted:env.turretsDisrupted,
  synthDisrupted:env.synthDisrupted,
  visibilityFactor:sheltered?1:env.visibilityFactor
 };
}
