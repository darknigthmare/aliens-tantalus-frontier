// Complete 1:1 USCM Arsenal, Strict Ammo, Diegetic 2-Digit LED Counters, Encumbrance & Pont C Armory Resupply (V161/V170/V188).
// Canon notes: M41A magazine holds 99 rounds physically, field-loaded to 95 by USCM to prevent spring jams (Aliens 1986).

export const USCM_ARSENAL_1TO1=Object.freeze({
 m41a_pulse_rifle:Object.freeze({
  id:'m41a_pulse_rifle',name:'M41A Pulse Rifle (10×24 mm Caseless)',caliber:'10x24mm_caseless',
  magCapacity:95,physicalCapacity:99,hasLedCounter:true,weightKg:4.9,underbarrelMax:4,damagePerRound:18,
  glbAssetId:'m41a-pulse-rifle',fidelity:'1TO1_DERIVED'
 }),
 m56_smartgun:Object.freeze({
  id:'m56_smartgun',name:'M56 Smartgun (10×28 mm Caseless)',caliber:'10x28mm_caseless',
  magCapacity:500,physicalCapacity:500,hasLedCounter:false,weightKg:17.8,underbarrelMax:0,damagePerRound:26,
  glbAssetId:'m56-smartgun',fidelity:'1TO1_DERIVED'
 }),
 m37a2_shotgun:Object.freeze({
  id:'m37a2_shotgun',name:'M37A2 Stakeout (12-Gauge)',caliber:'12_gauge',
  magCapacity:8,physicalCapacity:8,hasLedCounter:false,weightKg:3.6,underbarrelMax:0,damagePerRound:54,
  glbAssetId:'m37a2-shotgun',fidelity:'1TO1_DERIVED'
 }),
 m240_incinerator:Object.freeze({
  id:'m240_incinerator',name:'M240 Incinerator Unit (Napalm)',caliber:'napalm_gel',
  magCapacity:100,physicalCapacity:100,hasLedCounter:false,weightKg:6.1,underbarrelMax:0,damagePerRound:32,
  glbAssetId:'m240-incinerator',fidelity:'1TO1_DERIVED'
 }),
 m4a3_service_pistol:Object.freeze({
  id:'m4a3_service_pistol',name:'M4A3 Service Pistol (9 mm)',caliber:'9mm',
  magCapacity:12,physicalCapacity:12,hasLedCounter:false,weightKg:1.1,underbarrelMax:0,damagePerRound:14,
  glbAssetId:null,fidelity:'NEAR_1TO1'
 })
});

// Alternate arms, kept outside the five-weapon registry above. Names come from the sources quoted; magazine sizes, weights and damage
// that no source gives are game values. A checkpoint only mentions an alternate arm once it has been drawn.
const alternate=(id,name,caliber,magCapacity,weightKg,damagePerRound,source)=>Object.freeze({id,name,caliber,magCapacity,physicalCapacity:magCapacity,hasLedCounter:false,weightKg,underbarrelMax:0,damagePerRound,glbAssetId:null,fidelity:'ADAPTED',source});
export const USCM_ALTERNATE_ARMS=Object.freeze({
 m41ae2_heavy_rifle:alternate('m41ae2_heavy_rifle','M41AE2 Heavy Pulse Rifle','10x24mm_caseless',300,8.6,19,'Colonial Marines Technical Manual (1995)'),
 m4ra_battle_rifle:alternate('m4ra_battle_rifle','M4RA Battle Rifle','10x24mm_caseless',15,4.4,46,'Aliens: Colonial Marines (2013)'),
 m42a_scope_rifle:alternate('m42a_scope_rifle','M42A Scope Rifle','10x28mm_caseless',15,6.2,120,'Colonial Marines Technical Manual (1995)'),
 m39_submachine_gun:alternate('m39_submachine_gun','M39 Submachine Gun','10x20mm_caseless',48,2.7,13,'Aliens: Colonial Marines (2013)'),
 nsg23_assault_rifle:alternate('nsg23_assault_rifle','NSG 23 Assault Rifle','10x24mm_caseless',30,3.9,27,'Aliens: Colonial Marines (2013)'),
 vp70_pistol:alternate('vp70_pistol','VP70 Pistol','9mm',18,.9,12,'Aliens (1986), Heckler & Koch VP70'),
 dv303_bolt_gun:alternate('dv303_bolt_gun','DV-303 Bolt Gun','construction_bolt',1,5.4,170,'Alien: Isolation (2014)'),
 m83_sadar:alternate('m83_sadar','M83 SADAR','84mm_rocket',1,7.8,260,'Colonial Marines Technical Manual (1995)')
});
const ARSENAL=Object.freeze({...USCM_ARSENAL_1TO1,...USCM_ALTERNATE_ARMS});
export const weaponSpec=id=>ARSENAL[id]??null;

export const MAX_USCM_CARRY_KG=34.0;

export function formatDiegeticLedCounter(weaponId,rounds){
 const spec=ARSENAL[weaponId];
 if(!spec)throw Error('Unknown weapon id: '+weaponId);
 if(!spec.hasLedCounter)return '--';
 const clamped=Math.max(0,Math.min(99,Math.floor(Number(rounds)||0)));
 return String(clamped).padStart(2,'0');
}

export function createUscmArsenalLoadout(checkpoint=null){
 let activeWeapon='m41a_pulse_rifle';
 let carriedWeapons=['m41a_pulse_rifle','m240_incinerator','m4a3_service_pistol'];
 let loaded={m41a_pulse_rifle:95,m56_smartgun:0,m37a2_shotgun:0,m240_incinerator:100,m4a3_service_pistol:12};
 let reserve={m41a_pulse_rifle:285,m56_smartgun:0,m37a2_shotgun:16,m240_incinerator:100,m4a3_service_pistol:24};
 let grenades30mm=4;
 let flares=4;
 let torchBatteryPct=100;
 let m314BatteryPct=100;
 let welderCartridges=2;
 let welderFuelPct=100;
 let armoryResupplyCount=0;

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!ARSENAL[checkpoint.activeWeapon]||!Array.isArray(checkpoint.carriedWeapons))throw Error('Invalid arsenal-1to1 checkpoint');
  activeWeapon=checkpoint.activeWeapon;
  carriedWeapons=checkpoint.carriedWeapons.filter(id=>Boolean(ARSENAL[id]));
  loaded={...loaded,...(checkpoint.loaded??{})};
  reserve={...reserve,...(checkpoint.reserve??{})};
  grenades30mm=Math.max(0,Math.floor(checkpoint.grenades30mm??4));
  flares=Math.max(0,Math.floor(checkpoint.flares??4));
  torchBatteryPct=Math.max(0,Math.min(100,Number(checkpoint.torchBatteryPct??100)));
  m314BatteryPct=Math.max(0,Math.min(100,Number(checkpoint.m314BatteryPct??100)));
  welderCartridges=Math.max(0,Math.floor(checkpoint.welderCartridges??2));
  welderFuelPct=Math.max(0,Math.min(100,Number(checkpoint.welderFuelPct??100)));
  armoryResupplyCount=Math.max(0,Math.floor(checkpoint.armoryResupplyCount??0));
 }

 const computeWeightKg=()=>{
  let kg=4.2; // M3 armor + helmet + M314 tracker + maintenance welder base
  for(const w of carriedWeapons)kg+=ARSENAL[w].weightKg;
  kg+=Math.ceil((reserve.m41a_pulse_rifle??0)/95)*0.65;
  kg+=Math.ceil((reserve.m56_smartgun??0)/500)*3.8;
  kg+=Math.ceil((reserve.m240_incinerator??0)/100)*1.9;
  kg+=grenades30mm*0.28+flares*0.22+welderCartridges*0.95;
  return Math.round(kg*10)/10;
 };

 const encumbranceInfo=()=>{
  const weightKg=computeWeightKg();
  if(weightKg>MAX_USCM_CARRY_KG)return {weightKg,tier:'overloaded',moveSpeedFactor:0.72};
  if(weightKg>22)return {weightKg,tier:'combat',moveSpeedFactor:0.9};
  return {weightKg,tier:'light',moveSpeedFactor:1.0};
 };

 return {
  catalog:USCM_ARSENAL_1TO1,
  get state(){
   const enc=encumbranceInfo();
   return {
    activeWeapon,
    activeLed:formatDiegeticLedCounter(activeWeapon,loaded[activeWeapon]),
    m41aLed:formatDiegeticLedCounter('m41a_pulse_rifle',loaded.m41a_pulse_rifle),
    carriedWeapons:[...carriedWeapons],
    loaded:{...loaded},
    reserve:{...reserve},
    grenades30mm,
    flares,
    torchBatteryPct:Math.round(torchBatteryPct*10)/10,
    m314BatteryPct:Math.round(m314BatteryPct*10)/10,
    welderCartridges,
    welderFuelPct:Math.round(welderFuelPct*10)/10,
    armoryResupplyCount,
    weightKg:enc.weightKg,
    maxCarryKg:MAX_USCM_CARRY_KG,
    encumbranceTier:enc.tier,
    moveSpeedFactor:enc.moveSpeedFactor
   };
  },
  equipWeapon(weaponId){
   const spec=ARSENAL[weaponId];
   if(!spec)throw Error('Unknown weapon id: '+weaponId);
   if(!carriedWeapons.includes(weaponId)){
    carriedWeapons.push(weaponId);
    if(!loaded[weaponId])loaded[weaponId]=spec.magCapacity;
   }
   activeWeapon=weaponId;
   return {ok:true,activeWeapon,led:formatDiegeticLedCounter(weaponId,loaded[weaponId]),...encumbranceInfo()};
  },
  fireActiveWeapon(rounds=1){
   if(!Number.isSafeInteger(rounds)||rounds<=0)throw Error('Invalid fire rounds');
   const spec=ARSENAL[activeWeapon];
   if(loaded[activeWeapon]<rounds)return {ok:false,reason:'empty_mag',led:formatDiegeticLedCounter(activeWeapon,loaded[activeWeapon])};
   loaded[activeWeapon]-=rounds;
   return {
    ok:true,
    weaponId:activeWeapon,
    fired:rounds,
    remaining:loaded[activeWeapon],
    led:formatDiegeticLedCounter(activeWeapon,loaded[activeWeapon]),
    damage:spec.damagePerRound*rounds,
    noiseLevel:activeWeapon==='m240_incinerator'?0.72:0.95
   };
  },
  fireUnderbarrelGrenade(){
   if(activeWeapon!=='m41a_pulse_rifle')return {ok:false,reason:'no_underbarrel'};
   if(grenades30mm<=0)return {ok:false,reason:'empty_grenades'};
   grenades30mm-=1;
   return {ok:true,grenades30mm,blastDamage:110,noiseLevel:1.0};
  },
  reloadActiveWeapon(){
   const spec=ARSENAL[activeWeapon];
   const need=spec.magCapacity-loaded[activeWeapon];
   if(need<=0||!(reserve[activeWeapon]>0))return {ok:false,reloaded:0,led:formatDiegeticLedCounter(activeWeapon,loaded[activeWeapon])};
   const moved=Math.min(need,reserve[activeWeapon]);
   loaded[activeWeapon]+=moved;
   reserve[activeWeapon]-=moved;
   return {ok:true,reloaded:moved,loaded:loaded[activeWeapon],reserve:reserve[activeWeapon],led:formatDiegeticLedCounter(activeWeapon,loaded[activeWeapon])};
  },
  takeReserve(weaponId,rounds){
   if(!ARSENAL[weaponId]||!Number.isSafeInteger(rounds)||rounds<=0)throw Error('Invalid reserve transfer');
   const available=reserve[weaponId]??0;if(!Number.isSafeInteger(available)||available<0)throw Error('Invalid reserve balance');
   const moved=Math.min(rounds,available);reserve[weaponId]=available-moved;
   return moved;
  },
  throwFlare(){
   if(flares<=0)return {ok:false,reason:'no_flares'};
   flares-=1;
   return {ok:true,flaresRemaining:flares,burnDurationSec:60,lightRadiusM:14,batteryCost:0};
  },
  drainTacticalBattery(kind,amountPct){
   if(!Number.isFinite(amountPct)||amountPct<0)throw Error('Invalid battery drain');
   if(kind==='m314'){
    m314BatteryPct=Math.max(0,m314BatteryPct-amountPct);
    return {ok:m314BatteryPct>0,m314BatteryPct:Math.round(m314BatteryPct*10)/10};
   }
   if(kind==='torch'){
    torchBatteryPct=Math.max(0,torchBatteryPct-amountPct);
    return {ok:torchBatteryPct>0,torchBatteryPct:Math.round(torchBatteryPct*10)/10};
   }
   if(kind==='welder'){
    welderFuelPct=Math.max(0,welderFuelPct-amountPct);
    if(welderFuelPct===0&&welderCartridges>0){welderCartridges-=1;welderFuelPct=100;}
    return {ok:welderFuelPct>0,welderFuelPct:Math.round(welderFuelPct*10)/10,welderCartridges};
   }
   throw Error('Unknown battery/consumable kind: '+kind);
  },
  needsArmoryAmmunition(){
   if(carriedWeapons.includes('m41a_pulse_rifle')&&grenades30mm<4)return true;
   return carriedWeapons.some(id=>{
    const capacity=ARSENAL[id].magCapacity;
    const minimumReserve=id==='m41a_pulse_rifle'?285:id==='m56_smartgun'?500:id==='m240_incinerator'?100:id==='m4a3_service_pistol'?0:capacity;
    return loaded[id]<capacity||(reserve[id]??0)<minimumReserve;
   });
  },
  resupplyFromArmory({source='vesta6_deck_c',requisitionsAvailable=200}={}){
   const cost=Math.min(requisitionsAvailable,45);
   if(requisitionsAvailable<15)return {ok:false,reason:'insufficient_requisitions',requisitionsRemaining:requisitionsAvailable};
   loaded.m41a_pulse_rifle=95;
   reserve.m41a_pulse_rifle=Math.max(reserve.m41a_pulse_rifle,285);
   loaded.m240_incinerator=100;
   reserve.m240_incinerator=Math.max(reserve.m240_incinerator,100);
   loaded.m4a3_service_pistol=12;
   if(carriedWeapons.includes('m56_smartgun')){loaded.m56_smartgun=500;reserve.m56_smartgun=Math.max(reserve.m56_smartgun,500);}
   // Game supply policy for carried non-standard arms: a full load and at least one spare magazine.
   for(const id of carriedWeapons){
    if(id!=='m37a2_shotgun'&&!Object.hasOwn(USCM_ALTERNATE_ARMS,id))continue;
    const capacity=ARSENAL[id].magCapacity;loaded[id]=capacity;reserve[id]=Math.max(reserve[id]??0,capacity);
   }
   grenades30mm=Math.max(grenades30mm,4);
   flares=Math.max(flares,4);
   torchBatteryPct=100;
   m314BatteryPct=100;
   welderCartridges=Math.max(welderCartridges,2);
   welderFuelPct=100;
   armoryResupplyCount+=1;
   return {
    ok:true,source,cost,requisitionsRemaining:requisitionsAvailable-cost,
    armoryResupplyCount,m41aLed:formatDiegeticLedCounter('m41a_pulse_rifle',loaded.m41a_pulse_rifle)
   };
  },
  checkpoint(){
   return {
    version:1,activeWeapon,carriedWeapons:[...carriedWeapons],
    loaded:{...loaded},reserve:{...reserve},grenades30mm,flares,
    torchBatteryPct,m314BatteryPct,welderCartridges,welderFuelPct,armoryResupplyCount
   };
  }
 };
}
