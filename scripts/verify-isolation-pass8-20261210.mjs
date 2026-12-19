import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {validateVisualManifest} from '../dlc/alien-isolation/fidelity/adapter.js';
import {verifyAlienIsolationDlcAdmissions,compileAlienIsolationSourceAssetsManifest,
  compileAlienIsolationRuntimeManifest} from './public-alien-isolation-dlc-admissions.mjs';
const root=new URL('../',import.meta.url),base='982c2ded572e8d64decf3190c9b6442ec5317fb1';
const read=p=>readFile(new URL(p,root));
const original=p=>execFileSync('git',['show',base+':'+p],{cwd:root,maxBuffer:160*1024*1024});
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(await read('dlc/alien-isolation/fidelity/manifest.json'));
const source=JSON.parse(await read('docs/development/alien-isolation-fidelity/source-assets.json'));
const content=JSON.parse(await read('modules/alien-isolation/v0.8/src/content.json'));
const promoted=['amanda-portrait','ricardo-portrait','kuhlman-portrait','foster-portrait','locker-closed',
  'supply-case-closed','supply-case-open','torrens-cryopod','vending-hot-food'];

test('the nine admissions preserve all29 runtime predecessors and all22 source image bytes without claiming new generation',async()=>{
  const prior=JSON.parse(original('dlc/alien-isolation/fidelity/manifest.json'));
  assert.equal(prior.assets.length,29);assert.equal(manifest.assets.length,38);assert.deepEqual(manifest.assets.slice(0,29),prior.assets);
  assert.deepEqual(manifest.files.slice(0,prior.files.length),prior.files);assert.deepEqual(manifest.assets.slice(29).map(a=>a.id),promoted);
  for(const entry of prior.files)assert.deepEqual(await read('dlc/alien-isolation/'+entry.path),original('dlc/alien-isolation/'+entry.path),entry.path);
  const oldSource=JSON.parse(original('docs/development/alien-isolation-fidelity/source-assets.json'));
  for(const entry of oldSource.files)assert.deepEqual(await read('docs/development/alien-isolation-fidelity/'+entry.path),original('docs/development/alien-isolation-fidelity/'+entry.path),entry.path);
  for(const id of promoted){const archived=source.files.find(f=>f.path==='candidates/'+id+'.png');assert.equal(archived.status,'source-archive');assert.equal(archived.runtimeIntegrated,true);assert.equal(archived.exact,false);
    assert.deepEqual(await read('dlc/alien-isolation/fidelity/assets/'+id+'.png'),await read('docs/development/alien-isolation-fidelity/'+archived.path));}
  assert.equal(new Set([...prior.files.filter(f=>f.kind==='image').map(f=>f.sha256),...oldSource.files.map(f=>f.sha256)]).size,51);
});

test('four native prop roles cover exactly161 existing placements and use only already implemented opened states',()=>{
  const props=manifest.bindings.props.slice(3);assert.deepEqual(props.map(p=>p.kind),['locker','case','cryopod','vending']);
  assert.deepEqual(props.map(p=>p.propIds.length),[75,78,3,5]);
  for(const binding of props)assert.deepEqual(binding.propIds,content.rooms.flatMap(r=>r.props.filter(p=>p.kind===binding.kind).map(p=>p.id)));
  assert.equal(props[0].openedAsset,undefined);assert.equal(props[1].openedAsset,'supply-case-open');
  assert.equal(props[2].openedAsset,undefined);assert.equal(props[3].openedAsset,undefined);
  assert.equal(validateVisualManifest(manifest,content),manifest);
  const bad=structuredClone(manifest);bad.bindings.props.at(-1).propIds.push(props[0].propIds[0]);assert.throws(()=>validateVisualManifest(bad,content),/match/);
});

test('portraits bind only the four existing dossiers and no new actor, weapon, quick item or tool is admitted',async()=>{
  const before=JSON.parse(original('dlc/alien-isolation/fidelity/manifest.json'));
  assert.deepEqual(manifest.bindings.portraits.slice(0,6),before.bindings.portraits);
  assert.deepEqual(manifest.bindings.portraits.slice(6).map(p=>p.name),['Amanda Ripley','Ricardo','Dr Kuhlman','Catherine Foster']);
  for(const binding of manifest.bindings.portraits)assert.ok(content.characters.some(p=>p.name===binding.name));
  for(const key of['characters','tools','ui'])assert.deepEqual(manifest.bindings[key],before.bindings[key]);
  for(const path of['modules/alien-isolation/v0.8/src/content.json','dlc/alien-isolation/game.html','dlc/alien-isolation/fidelity/adapter.js'])assert.deepEqual(await read(path),original(path),path);
});

test('source archives require consistent status and independently pinned matching runtime metadata',async()=>{
  const result=await verifyAlienIsolationDlcAdmissions(root.pathname);
  assert.equal(result.recoveredFiles,646);assert.equal(result.runtimeFiles,42);assert.equal(result.runtimeImages,38);
  assert.equal(result.candidateImages,13);assert.equal(result.sourceArchiveImages,9);assert.equal(result.sourceImages,22);
  const encode=v=>Buffer.from(JSON.stringify(v,null,2)+'\n');
  for(const mutate of[v=>{v.files.find(f=>f.status==='candidate').runtimeIntegrated=true;},v=>{v.files.find(f=>f.status==='source-archive').runtimeIntegrated=false;},v=>{v.files[0].status='unknown';},v=>{v.files[0].exact=true;}]){
    const changed=structuredClone(source);mutate(changed);const bytes=encode(changed);assert.throws(()=>compileAlienIsolationSourceAssetsManifest(bytes,hash(bytes)));
  }
  const runtimeBytes=await read('dlc/alien-isolation/fidelity/manifest.json');assert.equal(compileAlienIsolationRuntimeManifest(runtimeBytes).assets.size,38);
});
