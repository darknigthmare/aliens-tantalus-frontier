// Main-branch Integration Readiness & Historical SHA-256 Pin Reconciliation Diagnostic (V188).
// Read-only audit: never modifies legacy hash-pinning tests, never merges, never bypasses alien_base HTTP 403.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {runH01Audit} from './audit-spee-h01-alien-base-v180.mjs';

export const LEGACY_HASH_PINNED_FILES=Object.freeze([
 'scripts/verify-public-release-v86.mjs',
 'scripts/build-asset-filter.mjs',
 'scripts/public-release-admissions-v123.mjs'
]);

export const HISTORICAL_HASH_PIN_TESTS=Object.freeze([
 'scripts/verify-audit-continuation-v163.mjs',
 'scripts/verify-bibles-continuation-20261202.mjs',
 'scripts/verify-bibles-continuation-pass2-20261202.mjs',
 'scripts/verify-bibles-continuation-pass3-20261202.mjs',
 'scripts/verify-bibles-continuation-pass4-20261203.mjs',
 'scripts/verify-bibles-continuation-pass5-20261203.mjs',
 'scripts/verify-bibles-continuation-pass6-20261203.mjs',
 'scripts/verify-bibles-continuation-pass7-20261203.mjs',
 'scripts/verify-confrontation-art-v192.mjs'
]);

export function sha256File(filePath){
 return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

export function classifyBranchDiffPaths(paths){
 const speeIsolated=[],legacyReleasePlumbing=[],unexpectedLegacyRuntime=[];
 for(const p of paths){
  if(!p)continue;
  if(p.startsWith('docs/spee/')||p.startsWith('src/spee/')||p.startsWith('tools/spee-preview/')||p==='.github/workflows/spee-validation.yml'||/^scripts\/(?:verify|audit|generate|export|compose)-spee-/.test(p)){
   speeIsolated.push(p);
  }else if(LEGACY_HASH_PINNED_FILES.includes(p)||p==='.gitignore'){
   legacyReleasePlumbing.push(p);
  }else{
   unexpectedLegacyRuntime.push(p);
  }
 }
 return {speeIsolated,legacyReleasePlumbing,unexpectedLegacyRuntime};
}

export function runMainIntegrationReadinessAudit({repoRoot=process.cwd(),baseRef='main',alienBaseDir=null}={}){
 let changedPaths=[];
 let diffBaseUsed=baseRef;
 try{
  const raw=execSync(`git diff --name-only ${baseRef}...HEAD`,{cwd:repoRoot,encoding:'utf8'}).trim();
  changedPaths=raw?raw.split('\n').filter(Boolean):[];
 }catch{
  try{
   const raw=execSync('git diff --name-only origin/main...HEAD',{cwd:repoRoot,encoding:'utf8'}).trim();
   changedPaths=raw?raw.split('\n').filter(Boolean):[];
   diffBaseUsed='origin/main';
  }catch{
   changedPaths=[];
   diffBaseUsed='unavailable';
  }
 }
 const classified=classifyBranchDiffPaths(changedPaths);
 const currentHashes={};
 for(const rel of LEGACY_HASH_PINNED_FILES){
  const abs=path.join(repoRoot,rel);
  if(fs.existsSync(abs))currentHashes[rel]=sha256File(abs);
 }
 const h01=runH01Audit({repoRoot,alienBaseDir});
 const pinTestsPresent=HISTORICAL_HASH_PIN_TESTS.filter(f=>fs.existsSync(path.join(repoRoot,f)));
 return {
  ok:h01.ok&&classified.unexpectedLegacyRuntime.length===0,
  diffBaseUsed,
  totalChangedFiles:changedPaths.length,
  speeIsolatedCount:classified.speeIsolated.length,
  legacyReleasePlumbing:classified.legacyReleasePlumbing,
  unexpectedLegacyRuntime:classified.unexpectedLegacyRuntime,
  currentHashes,
  historicalHashPinTestCount:pinTestsPresent.length,
  reconciliationRequiredOnMainMerge:classified.legacyReleasePlumbing.length>0,
  h01Summary:{
   frozenRegistryTotal:h01.frozenRegistryTotal,
   totalAVerifierMarkers:h01.totalAVerifierMarkers,
   alienBaseMounted:h01.alienBaseMounted,
   alienBaseEntityCount:h01.alienBaseEntityCount,
   verified1To1Count:h01.verified1To1Count
  }
 };
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const idx=process.argv.indexOf('--alien-base-dir');
 const alienBaseDir=idx!==-1?process.argv[idx+1]:null;
 const report=runMainIntegrationReadinessAudit({alienBaseDir});
 console.log(JSON.stringify(report,null,2));
 if(!report.ok)process.exit(1);
}
