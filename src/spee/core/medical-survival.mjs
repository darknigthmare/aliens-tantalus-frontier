// Medical Survival, 6-Zone Anatomical Trauma, Cryosleep Sickness, MedPod 720i Triage & Bio-Quarantine Interlock (V122/V186).

export const ANATOMICAL_ZONES_6=Object.freeze(['head','torso','left_arm','right_arm','left_leg','right_leg']);
export const TRAUMA_KINDS=Object.freeze(['blunt','laceration','acid_burn','fracture']);
export const QUARANTINE_STATES=Object.freeze(['clean','exposed','quarantined','cleared']);

export function createMedicalSurvivalSession(checkpoint=null){
 let zones=Object.fromEntries(ANATOMICAL_ZONES_6.map(z=>[z,{integrity:100,bleeding:false,trauma:null}]));
 let hypersleepSicknessSec=45;
 let evaOxygenPct=100;
 let co2ScrubberPct=100;
 let heartRateBpm=72;
 let quarantineStatus='clean';
 let medpodUses=0;
 let deconCycles=0;

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.zones||!QUARANTINE_STATES.includes(checkpoint.quarantineStatus))throw Error('Invalid medical survival checkpoint');
  zones=structuredClone(checkpoint.zones);
  hypersleepSicknessSec=checkpoint.hypersleepSicknessSec??0;
  evaOxygenPct=checkpoint.evaOxygenPct??100;
  co2ScrubberPct=checkpoint.co2ScrubberPct??100;
  heartRateBpm=checkpoint.heartRateBpm??72;
  quarantineStatus=checkpoint.quarantineStatus;
  medpodUses=checkpoint.medpodUses??0;
  deconCycles=checkpoint.deconCycles??0;
 }

 const computePenalties=()=>{
  const legMin=Math.min(zones.left_leg.integrity,zones.right_leg.integrity);
  const armMin=Math.min(zones.left_arm.integrity,zones.right_arm.integrity);
  const moveFactor=Math.round((0.45+0.55*(legMin/100))*(hypersleepSicknessSec>0?0.85:1)*100)/100;
  const aimFactor=Math.round((0.5+0.5*(armMin/100))*(zones.head.integrity<70?0.8:1)*100)/100;
  const critical=zones.head.integrity<=25||zones.torso.integrity<=25||evaOxygenPct<=10;
  return {moveFactor,aimFactor,critical};
 };

 return {
  zonesList:ANATOMICAL_ZONES_6,
  get state(){
   const penalties=computePenalties();
   return {
    zones:structuredClone(zones),
    hypersleepSicknessSec:Math.round(hypersleepSicknessSec*10)/10,
    evaOxygenPct:Math.round(evaOxygenPct*10)/10,
    co2ScrubberPct:Math.round(co2ScrubberPct*10)/10,
    heartRateBpm:Math.round(heartRateBpm),
    panicState:heartRateBpm>=150,
    quarantineStatus,
    cleanDeckAccessAllowed:quarantineStatus==='clean'||quarantineStatus==='cleared',
    medpodUses,
    deconCycles,
    penalties
   };
  },
  applyZoneTrauma(zone,kind='acid_burn',severity=25){
   if(!ANATOMICAL_ZONES_6.includes(zone)||!TRAUMA_KINDS.includes(kind)||!Number.isFinite(severity)||severity<=0||severity>100)throw Error('Invalid trauma parameters');
   const z=zones[zone];
   z.integrity=Math.max(0,Math.round((z.integrity-severity)*10)/10);
   z.trauma=kind;
   z.bleeding=kind==='laceration'||kind==='acid_burn'||severity>=30;
   heartRateBpm=Math.min(185,heartRateBpm+severity*0.9);
   if(kind==='acid_burn')quarantineStatus='exposed';
   return {ok:true,zone,integrity:z.integrity,bleeding:z.bleeding,quarantineStatus};
  },
  triggerCryoWake({durationYears=0.8}={}){
   if(!Number.isFinite(durationYears)||durationYears<0||durationYears>100)throw Error('Invalid cryo duration');
   hypersleepSicknessSec=Math.min(120,Math.round(30+durationYears*20));
   heartRateBpm=Math.min(140,heartRateBpm+18);
   return {ok:true,hypersleepSicknessSec,note:'Sortie cryogénie : nausée et déshydratation temporaires.'};
  },
  runMedPodTriage(){
   medpodUses+=1;
   for(const id of ANATOMICAL_ZONES_6){
    zones[id].integrity=Math.min(100,zones[id].integrity+55);
    zones[id].bleeding=false;
    if(zones[id].integrity>=90)zones[id].trauma=null;
   }
   hypersleepSicknessSec=0;
   heartRateBpm=Math.max(68,heartRateBpm-35);
   return {ok:true,medpodUses,state:this.state};
  },
  runQuarantineAirlockDecontamination(){
   if(quarantineStatus==='exposed'){
    quarantineStatus='quarantined';
    return {ok:true,quarantineStatus,cleanDeckAccessAllowed:false,note:'Sas verrouillé en quarantaine — lancer purge UV/chimique.'};
   }
   deconCycles+=1;
   quarantineStatus='cleared';
   return {ok:true,quarantineStatus,cleanDeckAccessAllowed:true,deconCycles,note:'Décontamination validée — accès Pont B/A autorisé.'};
  },
  runFieldDressing(zone){
   if(!ANATOMICAL_ZONES_6.includes(zone))throw Error('Invalid trauma zone');
   const wasBleeding=zones[zone].bleeding;zones[zone].bleeding=false;
   return {ok:true,zone,wasBleeding};
  },
  stepVitals(dt=1,{inVacuum=false,threatStress=0,resting=false,bleedRate=1.5}={}){
   if(!Number.isFinite(dt)||dt<=0||dt>10||!Number.isFinite(threatStress)||threatStress<0||threatStress>1)throw Error('Invalid vitals step');
   hypersleepSicknessSec=Math.max(0,hypersleepSicknessSec-dt*(resting?3:1));
   if(inVacuum){
    evaOxygenPct=Math.max(0,evaOxygenPct-dt*(1.4+threatStress*1.2));
    co2ScrubberPct=Math.max(0,co2ScrubberPct-dt*0.9);
   }else{
    evaOxygenPct=Math.min(100,evaOxygenPct+dt*4);
    co2ScrubberPct=Math.min(100,co2ScrubberPct+dt*3);
   }
   for(const id of ANATOMICAL_ZONES_6){
    if(zones[id].bleeding)zones[id].integrity=Math.max(0,zones[id].integrity-dt*bleedRate);
   }
   const targetBpm=resting?68:74+threatStress*95;
   heartRateBpm=heartRateBpm+(targetBpm-heartRateBpm)*Math.min(1,dt*0.35);
   return this.state;
  },
  checkpoint(){
   return {version:1,zones:structuredClone(zones),hypersleepSicknessSec,evaOxygenPct,co2ScrubberPct,heartRateBpm,quarantineStatus,medpodUses,deconCycles};
  }
 };
}
