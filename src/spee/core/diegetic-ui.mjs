// Unified Diegetic CRT Mission Journal, Gamepad API Input Mapper & Accessibility Layer (V123/V168/V170/V186).

export const CRT_JOURNAL_TABS=Object.freeze([
 {id:'main_story',label:'Fil rouge (Ch. 01–12)'},
 {id:'loyalty_factions',label:'Loyautés (7) & Factions (5)'},
 {id:'expeditions_21',label:'Expéditions USCM (21)'},
 {id:'physical_homages',label:'Hommages Physiques (8)'},
 {id:'historical_archives',label:'Archives d\'époque (3)'},
 {id:'avp_optin',label:'AVP Opt-In (OFF défaut)'}
].map(Object.freeze));

export const INPUT_PROFILES=Object.freeze(['azerty','qwerty','gamepad']);
export const ACCESSIBILITY_TEXT_SCALES=Object.freeze([1,1.25,1.5]);

export function mapGamepadSnapshot(pad,{deadzone=0.18}={}){
 if(!pad||!Array.isArray(pad.axes)||!Array.isArray(pad.buttons)){
  return {connected:false,forward:0,side:0,turn:0,interact:false,torch:false,weld:false,fire:false,sprint:false,jump:false};
 }
 const axis=i=>{
  const v=Number(pad.axes[i]??0);
  return Math.abs(v)<deadzone?0:Math.max(-1,Math.min(1,Math.round(v*100)/100));
 };
 const btn=i=>{
  const b=pad.buttons[i];
  return Boolean(typeof b==='object'&&b!==null?(b.pressed||b.value>0.5):b);
 };
 const nz=v=>v===0?0:v;
 // Standard Gamepad mapping: left stick (0,1) move, right stick X (2) turn, A(0) jump, X(2) interact, Y(3) torch, LB(4) weld, RT(7) fire, L3(10) sprint
 return {
  connected:true,
  forward:nz(-axis(1)),
  side:nz(axis(0)),
  turn:nz(-axis(2)),
  jump:btn(0),
  interact:btn(2),
  torch:btn(3),
  weld:btn(4),
  fire:btn(7),
  sprint:btn(10)
 };
}

export function formatDiegeticAudioSubtitle(eventKind,{distanceM=null,sector='',jammed=false}={}){
 if(eventKind==='m314_jammed'||jammed)return '[M314] Parasites EMP — télémétrie radar brouillée';
 if(eventKind==='m314_ping'){
  const dist=Number.isFinite(distanceM)?`${distanceM.toFixed(1)} m`:'portée active';
  return `[M314] Bip mouvement détecté (${dist}${sector?' · '+sector:''})`;
 }
 if(eventKind==='vent_scrape')return `[CONDUIT] Grincement métallique au plafond${sector?' ('+sector+')':''}`;
 if(eventKind==='welder_arc')return '[SOUDEUSE] Arc électrique de scellement de sas';
 if(eventKind==='flamethrower')return '[M240] Jet d\'incinérateur — recul thermique hostile';
 if(eventKind==='eva_vacuum')return '[EVA] Vide spatial — conduction sonore étouffée';
 if(eventKind==='medpod_triage')return '[MEDPOD 720i] Stabilisation traumatologique terminée';
 return '[AUDIO] Signal diégétique actif';
}

export function createDiegeticUiController(checkpoint=null){
 let activeTab='main_story';
 let inputProfile='azerty';
 let highContrast=false;
 let diegeticSubtitles=true;
 let textScale=1;
 let lastSubtitle='[CRT] Terminal USCM prêt — aucun signal en cours';

 if(checkpoint!==null){
  if(checkpoint?.version!==1)throw Error('Invalid diegetic UI checkpoint');
  if(CRT_JOURNAL_TABS.some(t=>t.id===checkpoint.activeTab))activeTab=checkpoint.activeTab;
  if(INPUT_PROFILES.includes(checkpoint.inputProfile))inputProfile=checkpoint.inputProfile;
  highContrast=Boolean(checkpoint.highContrast);
  diegeticSubtitles=checkpoint.diegeticSubtitles!==false;
  if(ACCESSIBILITY_TEXT_SCALES.includes(checkpoint.textScale))textScale=checkpoint.textScale;
  if(typeof checkpoint.lastSubtitle==='string')lastSubtitle=checkpoint.lastSubtitle;
 }

 return {
  tabs:CRT_JOURNAL_TABS,
  get state(){
   return {activeTab,inputProfile,highContrast,diegeticSubtitles,textScale,lastSubtitle};
  },
  setTab(tabId){
   if(!CRT_JOURNAL_TABS.some(t=>t.id===tabId))throw Error('Unknown CRT journal tab: '+tabId);
   activeTab=tabId;
   return activeTab;
  },
  setInputProfile(profile){
   if(!INPUT_PROFILES.includes(profile))throw Error('Invalid input profile: '+profile);
   inputProfile=profile;
   return inputProfile;
  },
  setHighContrast(on){highContrast=Boolean(on);return highContrast;},
  setDiegeticSubtitles(on){diegeticSubtitles=Boolean(on);return diegeticSubtitles;},
  setTextScale(scale){
   if(!ACCESSIBILITY_TEXT_SCALES.includes(scale))throw Error('Invalid text scale: '+scale);
   textScale=scale;
   return textScale;
  },
  pushAudioSubtitle(eventKind,params={}){
   const text=formatDiegeticAudioSubtitle(eventKind,params);
   if(diegeticSubtitles)lastSubtitle=text;
   return {displayed:diegeticSubtitles,text:diegeticSubtitles?text:''};
  },
  checkpoint(){
   return {version:1,activeTab,inputProfile,highContrast,diegeticSubtitles,textScale,lastSubtitle};
  }
 };
}
