// Automated H01 audit & [À VÉRIFIER] closure harness for authorized snapshots and optional mounted darknigthmare/alien_base checkout (V173/V180).
// Never bypasses access boundaries; reports honestly when alien_base is not mounted locally.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const H01_LOTS_V164=Object.freeze([
 {id:'H01-VER-01',topic:'Chronologie & continuités multi-œuvres',doc:'SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md'},
 {id:'H01-VER-02',topic:'Factions, corporations & directives',doc:'SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md'},
 {id:'H01-VER-03',topic:'Atlas stellaire & sites hommage physiques',doc:'SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md'},
 {id:'H01-VER-04',topic:'Taxonomie biologique XX121 vs A0-3959X.91-15',doc:'SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md'},
 {id:'H01-VER-05',topic:'Vaisseaux, véhicules & plans 1:1',doc:'SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md'},
 {id:'H01-VER-06',topic:'Arsenal, EVA, détecteurs & props 1:1',doc:'SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md'},
 {id:'H01-VER-07',topic:'Bestiaire anatomique & comportemental 1:1',doc:'SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md'},
 {id:'H01-VER-08',topic:'Uniformes, personnages & synthétiques 1:1',doc:'SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md'}
].map(Object.freeze));

export function runH01Audit({repoRoot=process.cwd(),alienBaseDir=null}={}){
 const speeDir=path.join(repoRoot,'docs','spee');
 if(!fs.existsSync(speeDir))throw Error('Missing docs/spee directory');
 const files=fs.readdirSync(speeDir).filter(f=>f.endsWith('.md')).sort();
 let totalMarkers=0;
 const markersByDoc={};
 for(const f of files){
  const txt=fs.readFileSync(path.join(speeDir,f),'utf8');
  const m=txt.match(/\[À VÉRIFIER\]/g);
  if(m&&m.length){totalMarkers+=m.length;markersByDoc[f]=m.length;}
 }
 // Verify frozen JSON registries integrity (720 IDs)
 const frozenCounts={};
 for(const jf of ['SPEE_USCM_V99_REGISTRE.json','SPEE_USCM_V115_ADDENDA.json','SPEE_USCM_V135_ADDENDA.json']){
  const raw=JSON.parse(fs.readFileSync(path.join(speeDir,jf),'utf8'));
  const list=Array.isArray(raw)?raw:raw.entries??raw.items??raw.addenda??Object.values(raw).find(Array.isArray)??[];
  frozenCounts[jf]=list.length;
 }
 const frozenTotal=Object.values(frozenCounts).reduce((a,b)=>a+b,0);

 // Optional mounted authorized alien_base checkout diff
 let alienBaseMounted=false;
 let alienBaseEntityCount=0;
 let alienBaseSampleIds=[];
 if(alienBaseDir&&fs.existsSync(alienBaseDir)){
  alienBaseMounted=true;
  const candidateFiles=['entities.json','registry.json','bindings.json','data/entities.json'].map(p=>path.join(alienBaseDir,p));
  for(const cf of candidateFiles){
   if(!fs.existsSync(cf))continue;
   const parsed=JSON.parse(fs.readFileSync(cf,'utf8'));
   const arr=Array.isArray(parsed)?parsed:Array.isArray(parsed.entities)?parsed.entities:Object.values(parsed).find(Array.isArray)??[];
   alienBaseEntityCount+=arr.length;
   for(const item of arr.slice(0,10)){
    const id=item?.id??item?.slug??item?.name;
    if(typeof id==='string')alienBaseSampleIds.push(id);
   }
  }
 }
 const lots=H01_LOTS_V164.map(lot=>({
  ...lot,
  docPresent:fs.existsSync(path.join(speeDir,lot.doc)),
  openMarkers:markersByDoc[lot.doc]??0,
  status:alienBaseMounted&&alienBaseEntityCount>0?'READY_FOR_HUMAN_DIFF_REVIEW':'PARTIAL_LOCAL_SNAPSHOTS_ONLY'
 }));
 return {
  ok:frozenTotal===720&&lots.every(l=>l.docPresent),
  frozenRegistryTotal:frozenTotal,
  frozenCounts,
  totalAVerifierMarkers:totalMarkers,
  docsWithMarkers:Object.keys(markersByDoc).length,
  alienBaseMounted,
  alienBaseEntityCount,
  alienBaseSampleIds,
  verified1To1Count:0,
  lots
 };
}

export function auditAlienBaseSnapshotBundle(bundlePath,{repoRoot=process.cwd()}={}){
 if(typeof bundlePath!=='string'||!fs.existsSync(bundlePath))throw Error('Authorized alien_base bundle not found: '+bundlePath);
 const raw=JSON.parse(fs.readFileSync(bundlePath,'utf8'));
 if(!raw||typeof raw!=='object'||!Array.isArray(raw.entities)||typeof raw.sourceCommit!=='string')throw Error('Invalid alien_base export bundle schema');
 const baseAudit=runH01Audit({repoRoot});
 const byLot=Object.fromEntries(H01_LOTS_V164.map(l=>[l.id,[]]));
 for(const ent of raw.entities){
  const lotId=typeof ent?.lotId==='string'&&Object.hasOwn(byLot,ent.lotId)?ent.lotId:'H01-VER-01';
  if(typeof ent?.id==='string')byLot[lotId].push(ent.id);
 }
 return {
  ok:baseAudit.ok&&raw.entities.length>0,
  sourceCommit:raw.sourceCommit,
  bundleEntityCount:raw.entities.length,
  autoApprovedCount:0,
  humanReviewRequired:true,
  verified1To1Count:0,
  lotMatches:H01_LOTS_V164.map(l=>({
   id:l.id,
   doc:l.doc,
   openMarkers:baseAudit.lots.find(x=>x.id===l.id)?.openMarkers??0,
   matchedBundleEntities:byLot[l.id].length,
   status:byLot[l.id].length>0?'READY_FOR_HUMAN_DIFF_REVIEW':'NO_BUNDLE_ENTRIES'
  }))
 };
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const idx=process.argv.indexOf('--alien-base-dir');
 const alienBaseDir=idx!==-1?process.argv[idx+1]:null;
 const bIdx=process.argv.indexOf('--bundle');
 const bundlePath=bIdx!==-1?process.argv[bIdx+1]:null;
 const report=bundlePath?auditAlienBaseSnapshotBundle(bundlePath):runH01Audit({alienBaseDir});
 console.log(JSON.stringify(report,null,2));
 if(!report.ok)process.exit(1);
}
