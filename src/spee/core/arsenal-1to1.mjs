// Complete 1:1 USCM Arsenal, Strict Ammo, Diegetic 2-Digit LED Counters, Encumbrance & Pont C Armory Resupply (V161/V170/V188).
// Canon notes: M41A magazine holds 99 rounds physically, field-loaded to 95 by USCM to prevent spring jams (Aliens 1986).

import {ARMORY,armProfile,canFit,mastery,modifiers,moduleById,normalizeParts} from './armory.mjs';
import {createFeeds} from './feeds.mjs';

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
const ARSENAL=Object.freeze({...Object.fromEntries(ARMORY.map(p=>[p.id,p])),...USCM_ARSENAL_1TO1,...USCM_ALTERNATE_ARMS});
export const weaponSpec=id=>typeof id==='string'&&Object.hasOwn(ARSENAL,id)?ARSENAL[id]:null;

export const MAX_USCM_CARRY_KG=34.0;
const resizable=new Set(['box','drum','cell','tank']);
// Only a detachable feed changes size. A larger housing never grants ammunition.
export function magazineCapacity(id,mods){
 const p=armProfile(id),cap=weaponSpec(id)?.magCapacity??0;
 if(!p||!p.ranged||p.kind==='sentry'||!resizable.has(p.feed)||!(mods?.capacity>1))return cap;
 return Math.round(cap*Math.min(1.65,mods.capacity));
}
const AUX_GL=new Set([202,212,227,308,310,312]);
export const AUX_BURNER_CAPACITY=60;
export const launchTube=id=>!!weaponSpec(id)?.underbarrelMax||AUX_GL.has(armProfile(id)?.base);

export function formatDiegeticLedCounter(weaponId,rounds){
 const spec=weaponSpec(weaponId);
 if(!spec)throw Error('Unknown weapon id: '+weaponId);
 if(!spec.hasLedCounter)return '--';
 const clamped=Math.max(0,Math.min(99,Math.floor(Number(rounds)||0)));
 return String(clamped).padStart(2,'0');
}

import {createGroundWeapons} from './ground-weapons.mjs';

export function createUscmArsenalLoadout(checkpoint=null){
 let activeWeapon='m41a_pulse_rifle';
 let carriedWeapons=['m41a_pulse_rifle','m240_incinerator','m4a3_service_pistol'];
 let loaded={m41a_pulse_rifle:95,m56_smartgun:0,m37a2_shotgun:0,m240_incinerator:100,m4a3_service_pistol:12};
 let reserve={m41a_pulse_rifle:285,m56_smartgun:0,m37a2_shotgun:16,m240_incinerator:100,m4a3_service_pistol:24};
 let grenades30mm=4,burnerFuel=checkpoint?.burnerFuel??AUX_BURNER_CAPACITY;
 if(!Number.isSafeInteger(burnerFuel)||burnerFuel<0||burnerFuel>AUX_BURNER_CAPACITY)throw Error('Invalid auxiliary burner fuel');
 let flares=4;
 let torchBatteryPct=100;
 let m314BatteryPct=100;
 let welderCartridges=2;
 let welderFuelPct=100;
 let armoryResupplyCount=0;

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!weaponSpec(checkpoint.activeWeapon)||!Array.isArray(checkpoint.carriedWeapons))throw Error('Invalid arsenal-1to1 checkpoint');
  activeWeapon=checkpoint.activeWeapon;
  carriedWeapons=[...new Set(checkpoint.carriedWeapons.filter(id=>weaponSpec(id)))];
  loaded={...loaded,...(checkpoint.loaded??{})};
  reserve={...reserve,...(checkpoint.reserve??{})};
  grenades30mm=Math.max(0,Math.floor(checkpoint.grenades30mm??4));
  flares=Math.max(0,Math.floor(checkpoint.flares??4));
  torchBatteryPct=Math.max(0,Math.min(100,Number(checkpoint.torchBatteryPct??100)));
  if(!Number.isFinite(torchBatteryPct))throw Error('Invalid torch battery');
  m314BatteryPct=Math.max(0,Math.min(100,Number(checkpoint.m314BatteryPct??100)));
  if(!Number.isFinite(m314BatteryPct))throw Error('Invalid tracker battery');
  welderCartridges=Math.max(0,Math.floor(checkpoint.welderCartridges??2));
  welderFuelPct=Math.max(0,Math.min(100,Number(checkpoint.welderFuelPct??100)));
  armoryResupplyCount=Math.max(0,Math.floor(checkpoint.armoryResupplyCount??0));
 }

 const configs=new Map(),tuning=new Map(),plain=modifiers();
 const bounded=(n,cap)=>Number.isFinite(n)?Math.min(cap,Math.max(0,n)):0;
 function settings(id){
  if(!configs.has(id))configs.set(id,{parts:{},owned:[],xp:0,wear:0,heat:0,hot:false,finish:null});
  return configs.get(id);
 }
 for(const [id,s] of Object.entries(checkpoint?.service??{})){
  if(!armProfile(id)||!s)continue;
  const c=settings(id);
  c.owned=Array.isArray(s.owned)?[...new Set(s.owned.filter(k=>moduleById(k)?.when(armProfile(id))))]:[];
  c.parts=normalizeParts(id,s.parts);
  for(const [slot,k] of Object.entries(c.parts))if(moduleById(k).cost&&!c.owned.includes(k))delete c.parts[slot];
  c.xp=bounded(s.xp,1e6);c.wear=bounded(s.wear,100);c.heat=bounded(s.heat,100);c.hot=Boolean(s.hot)&&c.heat>30;
  c.finish=typeof s.finish==='string'&&/^[a-z0-9_]{1,32}$/.test(s.finish)?s.finish:null;
  tuning.set(id,modifiers(c.parts));
 }
 const capacity=(id=activeWeapon)=>magazineCapacity(id,tuning.get(id));
 const led=(id,n=loaded[id])=>weaponSpec(id).hasLedCounter&&n>99&&capacity(id)>99?
  String(n):formatDiegeticLedCounter(id,n);
 for(const stock of [loaded,reserve])for(const [id,n] of Object.entries(stock)){
  if(!weaponSpec(id)){delete stock[id];continue;}
  if(!Number.isSafeInteger(n)||n<0||n>1e7||stock===loaded&&n>capacity(id))throw Error('Invalid ammunition count');
 }
 for(const id of carriedWeapons)loaded[id]??=0;
 const ground=createGroundWeapons(checkpoint?.groundWeapons,weaponSpec,carriedWeapons,loaded);
 // The last serial stays selected when empty-handed. No action may draw
 // it from a distance. An archive can also leave non-period gear packed.
 if(!carriedWeapons.includes(activeWeapon)&&!ground.has(activeWeapon))throw Error('Missing active weapon');
 const feeds=createFeeds(checkpoint?.feeds,armProfile,weaponSpec,loaded,reserve,capacity);
 let shotNo=Number.isSafeInteger(checkpoint?.shotNo)&&checkpoint.shotNo>=0?checkpoint.shotNo:0,uncredited=null;
 const computeWeightKg=()=>{
  let kg=4.2; // M3 armor + helmet + M314 tracker + maintenance welder base
  for(const w of carriedWeapons){
   kg+=ARSENAL[w].weightKg+(tuning.get(w)?.weight??0);
   if(!armProfile(w).legacy)kg+=Math.ceil((reserve[w]??0)/ARSENAL[w].magCapacity)*Math.min(1.9,ARSENAL[w].weightKg*.11);
  }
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
  feeds,capacity,
  get equipped(){return !ground.has(activeWeapon);},
  get locationRevision(){return ground.generation;},
  projectGround:ground.project,
  get dropped(){return ground.list;},
  get droppedIds(){return ground.ids;},
  get dropCount(){return ground.size;},
  isDropped(id){return ground.has(id);},
  dropWeapon(point,allowed=carriedWeapons){
   const item=ground.place(activeWeapon,point);
   if(!item)return null;
   // Prefer an issued sidearm. The fold-out rack never creates a new gun.
   const backup=carriedWeapons.filter(id=>allowed.includes(id));
   activeWeapon=backup.find(id=>['Pistol','Revolver'].includes(armProfile(id)?.role))??backup[0]??activeWeapon;
   return item;
  },
  recoverWeapon(id){
   const item=ground.pick(id);
   if(item)activeWeapon=id;
   return item;
  },
  rounds(id=activeWeapon){return loaded[id]??0;},
  stock(id=activeWeapon){return reserve[id]??0;},
  get torchCharge(){return torchBatteryPct;},
  get trackerCharge(){return m314BatteryPct;},
  rechargeTacticalCells(){torchBatteryPct=100;m314BatteryPct=100;},
  get activeLed(){return led(activeWeapon);},
  get active(){return activeWeapon;},
  get mods(){return tuning.get(activeWeapon)??plain;},
  modFor(id){return tuning.get(id)??plain;},
  get wear(){return configs.get(activeWeapon)?.wear??0;},
  get heat(){return configs.get(activeWeapon)?.heat??0;},
  get hot(){return configs.get(activeWeapon)?.hot??false;},
  service(id=activeWeapon){
   if(!armProfile(id))return null;
   const c=configs.get(id)??{parts:{},owned:[],xp:0,heat:0,hot:false,wear:0,finish:null};
   return {...c,parts:{...c.parts},owned:[...c.owned],...mastery(c.xp)};
  },
  install(id,moduleId,{trial=false,pay=()=>false}={}){
   if(ground.has(id))return {ok:false,reason:'ground'};
   if(!armProfile(id)||!Object.hasOwn(loaded,id))return {ok:false,reason:'unknown'};
   const old=this.service(id),check=canFit(id,old.parts,moduleId);if(!check.ok)return check;
   const m=moduleById(moduleId),remove=old.parts[m.slot]===moduleId,first=!old.owned.includes(moduleId);
   if(!remove&&!trial&&old.level<m.level)return {ok:false,reason:'level'};
   if(!remove&&first&&m.cost&&!trial&&!pay(m.cost))return {ok:false,reason:'funds'};
   const c=settings(id);
   if(remove)delete c.parts[m.slot];
   else{if(first)c.owned.push(moduleId);c.parts[m.slot]=moduleId;}
   tuning.set(id,modifiers(c.parts));feeds.resize(id);return {ok:true,remove};
  },
  paint(id,finish){if(ground.has(id)||!armProfile(id)||!Object.hasOwn(loaded,id))return false;settings(id).finish=finish;return true;},
  repair(id){if(ground.has(id)||!armProfile(id))return false;settings(id).wear=0;return true;},
  cool(dt){
   for(const [id,c] of configs)if(c.heat>0){
    c.heat=Math.max(0,c.heat-dt*14*this.modFor(id).cooldown);
    if(c.heat<=30)c.hot=false;
   }
  },
  creditHit(receipt){
   if(!uncredited||uncredited.serial!==receipt)return false;
   this.confirmImpact(uncredited.id);uncredited=null;return true;
  },
  confirmImpact(id){
   if(!armProfile(id)||!Object.hasOwn(loaded,id))return;
   const c=settings(id);c.xp=Math.min(1e6,c.xp+12);
  },
  supply(id,n){if(!weaponSpec(id)||!Number.isSafeInteger(n)||n<0)throw Error('Invalid ammunition grant');reserve[id]=(reserve[id]??0)+n;},
  fill(id,mags){
   const spec=weaponSpec(id);if(!spec||!Number.isSafeInteger(mags)||mags<0)throw Error('Invalid resupply');
   if(ground.has(id)||!armProfile(id).ranged)return;
   loaded[id]=capacity(id);reserve[id]=Math.max(reserve[id]??0,spec.magCapacity*mags);feeds.fill(id);
  },
  get state(){
   const enc=encumbranceInfo();
   return {
    activeWeapon,
    activeLed:led(activeWeapon),
    m41aLed:led('m41a_pulse_rifle'),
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
  equipWeapon(weaponId,{fromRack=false}={}){
   const spec=weaponSpec(weaponId);
   if(!spec)throw Error('Unknown weapon id: '+weaponId);
   if(ground.has(weaponId))return {ok:false,reason:'ground'};
   if(!carriedWeapons.includes(weaponId)){
    carriedWeapons.push(weaponId);
    if(!fromRack&&!loaded[weaponId]&&!feeds.inspect(weaponId))loaded[weaponId]=capacity(weaponId);
    loaded[weaponId]??=0;
   }
   activeWeapon=weaponId;
   return {ok:true,activeWeapon,led:led(weaponId),...encumbranceInfo()};
  },
  takeMagazine(id){
   if(!carriedWeapons.includes(id)||!loaded[id])return 0;
   const n=loaded[id];loaded[id]=0;feeds.fired(id);return n;
  },
  returnMagazine(id,n){
   if(!(carriedWeapons.includes(id)||ground.has(id))||!Number.isSafeInteger(n)||n<0||n>capacity(id))return false;
   if(loaded[id]||ground.has(id))this.supply(id,n);else{loaded[id]=n;feeds.fill(id);}
   return true;
  },
  fireActiveWeapon(rounds=1){return this.fireWeapon(activeWeapon,rounds);},
  fireWeapon(id,rounds=1){
   if(!Number.isSafeInteger(rounds)||rounds<=0)throw Error('Invalid fire rounds');
   const spec=weaponSpec(id),p=armProfile(id);
   if(!spec||!carriedWeapons.includes(id))return {ok:false,reason:'not_carried'};
   if(this.modFor(id).selector==='fc-safe')return {ok:false,reason:'safe'};
   if(configs.get(id)?.hot)return {ok:false,reason:'hot'};
   if(p.ranged&&loaded[id]<rounds)return {ok:false,reason:'empty_mag',led:led(id)};
   if(p.ranged){loaded[id]-=rounds;feeds.fired(id);}
   const c=settings(id);
   c.wear=Math.min(100,c.wear+rounds*(p.heavy?.06:.035));
   if(p.thermal){c.heat=Math.min(100,c.heat+rounds*(p.base===316?13:8));if(c.heat>=100)c.hot=true;}
   uncredited={id,serial:++shotNo};
   return {ok:true,weaponId:id,receipt:shotNo,fired:rounds,remaining:loaded[id],led:led(id),
    damage:spec.damagePerRound*rounds,noiseLevel:p.kind==='stream'?.72:.95};
  },
  get burnerFuel(){return burnerFuel;},
  fireBurner(){
   if(armProfile(activeWeapon).base!==313||this.mods.selector==='fc-safe'||!carriedWeapons.includes(activeWeapon))return {ok:false,reason:'no_burner'};
   if(!burnerFuel)return {ok:false,reason:'empty_burner',burnerFuel};
   burnerFuel--;
   return {ok:true,burnerFuel};
  },
  fireUnderbarrelGrenade(){
   if(!launchTube(activeWeapon)||!carriedWeapons.includes(activeWeapon)||this.mods.paired||this.mods.selector==='fc-safe')return {ok:false,reason:'no_underbarrel'};
   if(grenades30mm<=0)return {ok:false,reason:'empty_grenades'};
   grenades30mm-=1;
   return {ok:true,grenades30mm,blastDamage:110,noiseLevel:1.0};
  },
  reloadActiveWeapon(limit=Infinity){
   if(ground.has(activeWeapon))return {ok:false,reason:'ground',reloaded:0};
   const need=capacity()-loaded[activeWeapon];
   if(need<=0||!(reserve[activeWeapon]>0))return {ok:false,reloaded:0,led:led(activeWeapon)};
   const moved=Math.min(need,reserve[activeWeapon],limit);
   if(!(moved>0)||!Number.isInteger(moved))throw Error('Invalid reload amount');
   feeds.consume(activeWeapon,moved);
   loaded[activeWeapon]+=moved;
   reserve[activeWeapon]-=moved;feeds.fill(activeWeapon);
   return {ok:true,reloaded:moved,loaded:loaded[activeWeapon],reserve:reserve[activeWeapon],led:led(activeWeapon)};
  },
  takeReserve(weaponId,rounds){
   if(!weaponSpec(weaponId)||!Number.isSafeInteger(rounds)||rounds<=0)throw Error('Invalid reserve transfer');
   const available=reserve[weaponId]??0;if(!Number.isSafeInteger(available)||available<0)throw Error('Invalid reserve balance');
   const moved=Math.min(rounds,available);feeds.consume(weaponId,moved);reserve[weaponId]=available-moved;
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
    if(!armProfile(id).ranged||ground.has(id))return false;
    const standard=id==='m37a2_shotgun'||Object.hasOwn(USCM_ALTERNATE_ARMS,id);
    const spare=id==='m41a_pulse_rifle'?285:id==='m56_smartgun'?500:id==='m240_incinerator'?100:
     id==='m4a3_service_pistol'?0:ARSENAL[id].magCapacity*(standard?1:3);
    return loaded[id]<capacity(id)||(reserve[id]??0)<spare;
   });
  },
  resupplyFromArmory({source='vesta6_deck_c',requisitionsAvailable=200}={}){
   const cost=Math.min(requisitionsAvailable,45);
   if(requisitionsAvailable<15)return {ok:false,reason:'insufficient_requisitions',requisitionsRemaining:requisitionsAvailable};
   if(!ground.has('m41a_pulse_rifle'))loaded.m41a_pulse_rifle=capacity('m41a_pulse_rifle');
   reserve.m41a_pulse_rifle=Math.max(reserve.m41a_pulse_rifle,285);
   if(!ground.has('m240_incinerator'))loaded.m240_incinerator=capacity('m240_incinerator');
   reserve.m240_incinerator=Math.max(reserve.m240_incinerator,100);
   if(!ground.has('m4a3_service_pistol'))loaded.m4a3_service_pistol=capacity('m4a3_service_pistol');
   for(const id of ['m41a_pulse_rifle','m240_incinerator','m4a3_service_pistol'])if(!ground.has(id))feeds.fill(id);
   if(carriedWeapons.includes('m56_smartgun'))this.fill('m56_smartgun',1);
   grenades30mm=Math.max(grenades30mm,4);
   burnerFuel=AUX_BURNER_CAPACITY;
   flares=Math.max(flares,4);
   torchBatteryPct=100;
   m314BatteryPct=100;
   welderCartridges=Math.max(welderCartridges,2);
   welderFuelPct=100;
   for(const id of carriedWeapons){
    if(id==='m37a2_shotgun'||Object.hasOwn(USCM_ALTERNATE_ARMS,id))this.fill(id,1);
    else if(!USCM_ARSENAL_1TO1[id])this.fill(id,3);
   }
   armoryResupplyCount+=1;
   return {
    ok:true,source,cost,requisitionsRemaining:requisitionsAvailable-cost,
    armoryResupplyCount,m41aLed:led('m41a_pulse_rifle')
   };
  },
  checkpoint({leaveGround=false}={}){
   const records=feeds.checkpoint({leaveGround});
   // The extraction team returns abandoned serials to the ship. The report
   // separates these from what the Marine carried out. Loose drops stay lost.
   const pack=leaveGround?[...carriedWeapons,...ground.ids]:[...carriedWeapons];
   return {
    ...(!leaveGround&&ground.size?{groundWeapons:ground.checkpoint()}:{}),
    ...(records?{feeds:records}:{}),...(configs.size?{service:structuredClone(Object.fromEntries(configs))}:{}),...(shotNo?{shotNo}:{}),
    version:1,activeWeapon,carriedWeapons:pack,
    loaded:{...loaded},reserve:{...reserve},grenades30mm,flares,...(burnerFuel===AUX_BURNER_CAPACITY?{}:{burnerFuel}),
    torchBatteryPct,m314BatteryPct,welderCartridges,welderFuelPct,armoryResupplyCount
   };
  }
 };
}
