// Strictly isolated Opt-In AVP Mode (V158 / Yautja_Base commit ae297941 — 33 verified cross-franchise links).
// Hard rule: DISABLED by default; NEVER permitted inside pure Alien main campaign or standard Alien modes.

export const YAUTJA_BASE_PROVENANCE=Object.freeze({
 repo:'darknigthmare/Yautja_Base',
 verifiedCommit:'ae297941',
 verifiedCrossLinks:33,
 pureAlienContaminationAllowed:false
});

export const AVP_FACTIONS=Object.freeze(['uscm','xx121','yautja']);

export function createAvpOptInSession(checkpoint=null){
 let enabled=false;
 let mode='disabled';
 let yautjaCloaked=true;
 let honorScore=100;
 let hunterMode='stalk_armed';
 let encountersResolved=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||typeof checkpoint.enabled!=='boolean')throw Error('Invalid AVP opt-in checkpoint');
  enabled=checkpoint.enabled;mode=checkpoint.mode??(enabled?'avp_skirmish':'disabled');
  yautjaCloaked=Boolean(checkpoint.yautjaCloaked);honorScore=checkpoint.honorScore??100;
  hunterMode=checkpoint.hunterMode??'stalk_armed';encountersResolved=checkpoint.encountersResolved??0;
 }
 return {
  provenance:YAUTJA_BASE_PROVENANCE,
  get state(){return {enabled,mode,yautjaCloaked,honorScore,hunterMode,encountersResolved,factions:AVP_FACTIONS};},
  enableAvpOptIn({explicitConsent=false,campaignMode='avp_skirmish'}={}){
   if(!explicitConsent)return {ok:false,reason:'explicit_opt_in_required'};
   if(campaignMode==='main_alien_campaign'||campaignMode==='historical_alien_archive'){
    return {ok:false,reason:'pure_alien_campaign_protected'};
   }
   enabled=true;mode=campaignMode;
   return {ok:true,enabled,mode};
  },
  disableAvp(){
   enabled=false;mode='disabled';
   return {ok:true,enabled};
  },
  evaluateYautjaTarget({armed=false,hostile=false,species='human',injuredNonCombatant=false}={}){
   if(!enabled)return {allowed:false,reason:'avp_disabled'};
   // Yautja Honor Code (V158 / Yautja_Base): unarmed or injured non-combatants are strictly spared
   if(species==='human'&&(!armed||injuredNonCombatant)){
    hunterMode='spare_unarmed';
    return {allowed:true,engage:false,hunterMode,honorDelta:0};
   }
   if(species==='xx121'||(armed&&hostile)){
    hunterMode='honorable_hunt';
    return {allowed:true,engage:true,hunterMode,honorDelta:species==='xx121'?15:5};
   }
   hunterMode='observe_cloaked';
   return {allowed:true,engage:false,hunterMode,honorDelta:0};
  },
  stepThermalCloak({waterImmersion=false,empHit=false,plasmaFired=false}={}){
   if(!enabled)return {ok:false,reason:'avp_disabled'};
   if(waterImmersion||empHit||plasmaFired){yautjaCloaked=false;}
   else{yautjaCloaked=true;}
   if(plasmaFired)encountersResolved+=1;
   return {ok:true,yautjaCloaked,detectableByVisual:!yautjaCloaked};
  },
  checkpoint(){return {version:1,enabled,mode,yautjaCloaked,honorScore,hunterMode,encountersResolved};}
 };
}
