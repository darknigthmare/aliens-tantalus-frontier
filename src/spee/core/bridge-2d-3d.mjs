// Transactional Dual-Game Launcher & 2D Tantalus Frontier <-> 3D USCM Save Bridge Contract (V139/V140/V151/V180).
// Hard rule: READ-ONLY inspection of 2D save metadata; NEVER mutates 2D schema-52 slots or non-uscm.spee.* keys.

export const SPEE_KEY_PREFIX='uscm.spee.';
export const BRIDGE_CODEX_KEY='uscm.spee.bridge.codex.v1';

export const DUAL_GAME_ENTRIES=Object.freeze([
 {
  gameId:'tantalus-2d',
  title:'ALIENS: Tantalus Frontier (2D Metroidvania)',
  runtime:'canvas2d',
  defaultEntry:true,
  saveSchemaVersion:52,
  storageWriteAllowedBySpee:false
 },
 {
  gameId:'uscm-3d',
  title:'USCM: The Perpetual Conquest (3D SPEE)',
  runtime:'webgl-three-es',
  defaultEntry:false,
  saveNamespace:SPEE_KEY_PREFIX,
  storageWriteAllowedBySpee:true
 }
].map(Object.freeze));

export function assertSpeeKeyNamespace(key){
 if(typeof key!=='string'||!key.startsWith(SPEE_KEY_PREFIX)){
  throw Error('Forbidden cross-game storage write outside uscm.spee.*: '+String(key));
 }
 return true;
}

export function inspectTantalus2dSnapshotReadOnly(storage,candidateKeys=['atf_sentinel_v1','atf_save_slot_1','tantalus_frontier_save']){
 if(!storage||typeof storage.getItem!=='function')throw Error('Invalid storage interface');
 const detected=[];
 for(const k of candidateKeys){
  const raw=storage.getItem(k);
  if(raw===null||raw===undefined)continue;
  let schemaHint=null;
  try{
   const parsed=JSON.parse(raw);
   if(parsed&&typeof parsed==='object'&&Number.isInteger(parsed.schemaVersion))schemaHint=parsed.schemaVersion;
  }catch{
   // Plain sentinel string (e.g. "untouched") — read-only, never touched
  }
  detected.push({key:k,byteLength:String(raw).length,schemaHint,mutated:false});
 }
 return Object.freeze({readOnly:true,detectedCount:detected.length,entries:detected});
}

export function parseTantalus2dSaveReadOnly(rawInput){
 const rawText=typeof rawInput==='string'?rawInput:JSON.stringify(rawInput);
 if(typeof rawText!=='string'||rawText.length===0||rawText.length>512*1024)throw Error('Invalid 2D save payload size');
 const parsed=JSON.parse(rawText);
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid 2D save object');
 const schemaVersion=Number.isInteger(parsed.schemaVersion)?parsed.schemaVersion:Number.isInteger(parsed.version)?parsed.version:null;
 if(schemaVersion!==52)throw Error('Unsupported 2D save schemaVersion (expected 52): '+String(schemaVersion));
 const completedMissions=Array.isArray(parsed.completedMissions)?parsed.completedMissions.filter(x=>typeof x==='string'&&x.length<=64):[];
 const unlockedMedals=Array.isArray(parsed.medals)?parsed.medals.filter(x=>typeof x==='string'&&x.length<=64):[];
 const sectorName=typeof parsed.sector==='string'?parsed.sector.slice(0,64):'Tantalus Reach';
 const codexUnlocks=['tantalus-2d-schema52',...completedMissions.slice(0,24).map(m=>'atf2d-'+m.toLowerCase().replace(/[^a-z0-9_-]/g,'-'))];
 const honorBadges=['veteran-tantalus-2d',...unlockedMedals.slice(0,16).map(m=>'medal-'+m.toLowerCase().replace(/[^a-z0-9_-]/g,'-'))];
 return Object.freeze({
  readOnly:true,
  mutated2dSource:false,
  schemaVersion,
  sectorName,
  completedMissionCount:completedMissions.length,
  medalCount:unlockedMedals.length,
  codexUnlocks:Object.freeze([...new Set(codexUnlocks)].sort()),
  honorBadges:Object.freeze([...new Set(honorBadges)].sort())
 });
}

export function createDualGameBridge(storage){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw Error('Invalid storage interface');
 const readState=()=>{
  const raw=storage.getItem(BRIDGE_CODEX_KEY);
  if(!raw)return {version:1,syncedAt:null,unlockedCodexIds:[],campaignBadges:[],last2dInspectionCount:0};
  const parsed=JSON.parse(raw);
  if(parsed?.version!==1||!Array.isArray(parsed.unlockedCodexIds)||!Array.isArray(parsed.campaignBadges))throw Error('Corrupted bridge codex');
  return parsed;
 };
 return {
  entries:DUAL_GAME_ENTRIES,
  inspect2dReadOnly(keys){
   return inspectTantalus2dSnapshotReadOnly(storage,keys);
  },
  parse2dSaveReadOnly(rawInput){
   return parseTantalus2dSaveReadOnly(rawInput);
  },
  get state(){return readState();},
  commitCodexExchange({codexIds=[],badges=[],inspectKeys}={}){
   if(!Array.isArray(codexIds)||!codexIds.every(x=>typeof x==='string'&&x.length>0&&x.length<=64))throw Error('Invalid codexIds');
   if(!Array.isArray(badges)||!badges.every(x=>typeof x==='string'&&x.length>0&&x.length<=64))throw Error('Invalid badges');
   assertSpeeKeyNamespace(BRIDGE_CODEX_KEY);
   const previousRaw=storage.getItem(BRIDGE_CODEX_KEY);
   const prev=readState();
   const inspection=inspectTantalus2dSnapshotReadOnly(storage,inspectKeys);
   const next={
    version:1,
    syncedAt:Date.now(),
    unlockedCodexIds:[...new Set([...prev.unlockedCodexIds,...codexIds])].sort(),
    campaignBadges:[...new Set([...prev.campaignBadges,...badges])].sort(),
    last2dInspectionCount:inspection.detectedCount
   };
   const serialized=JSON.stringify(next);
   if(serialized.length>256*1024)throw Error('Bridge codex exceeds quota');
   try{
    storage.setItem(BRIDGE_CODEX_KEY,serialized);
    return {committed:true,rolledBack:false,state:next,inspection2d:inspection};
   }catch(err){
    // Transactional rollback on storage failure
    try{
     if(previousRaw===null||previousRaw===undefined)storage.removeItem?.(BRIDGE_CODEX_KEY);
     else storage.setItem(BRIDGE_CODEX_KEY,previousRaw);
    }catch{}
    return {committed:false,rolledBack:true,reason:err.message};
   }
  },
  importTantalus2dProfileToCodex(rawInput,{inspectKeys}={}){
   const profile=parseTantalus2dSaveReadOnly(rawInput);
   const tx=this.commitCodexExchange({codexIds:[...profile.codexUnlocks],badges:[...profile.honorBadges],inspectKeys});
   return {...tx,profile};
  },
  writeSpeeKey(key,value){
   assertSpeeKeyNamespace(key);
   storage.setItem(key,typeof value==='string'?value:JSON.stringify(value));
   return {ok:true,key};
  }
 };
}

