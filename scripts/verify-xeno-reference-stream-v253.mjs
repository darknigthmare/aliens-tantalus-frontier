import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_REFERENCE_ESCAPE_PROTOCOLS_V252 as protocols,
  XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252 as operations } from '../src/xeno-trials-reference-escape-v252.js';
import { XENO_TRIALS_REFERENCE_PATROLS_V253 as patrols,
  XENO_TRIALS_REFERENCE_ROUTES_V253 as routes } from '../src/xeno-trials-reference-routes-v253.js';
import { createXenoTrialsStreamV253 as stream } from '../src/xeno-trials-stream-v253.js';
import { getXenoTrialsArtV96 as art } from '../src/xeno-trials-data-v96.js';
import { getXenoReferenceAnimationV252 as walk } from '../src/xeno-reference-animation-v252.js';
import { getXenoReferenceActionsV253 as cycle } from '../src/xeno-reference-actions-v253.js';
import { begin, step } from './xeno-reference-play-v253.mjs';
import { decoded } from './xeno-reference-runtime-host-v253.mjs';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
const sheets=f=>{const a=art(f.id,f.variant);return [a,walk(a),cycle(a)].map(asset=>asset.path);};
const emptyProtocol={waves:[]};
test('streaming only applies to the eight BIOFORGE operations',()=>{
  assert.equal(stream(emptyProtocol,new Map(),decoded),null);
  assert.equal(stream(null,new Map(),decoded),null);
});
for (const [i,entry] of [...operations,...routes].entries())test(entry.id+' · real waves keep only active bodies, the next contact or the opening group',async()=>{
  const protocol=[...protocols,...patrols][i];
  const {match}=begin(entry);
  assert.equal(match.hordeV180.protocolId,protocol.id);
  const images=new Map([['/unrelated-stage',true]]), fetched=new Set();
  const live=stream(protocol,images,path=>{fetched.add(path);return decoded(path);});
  let maximum=0,waits=0,previous='';
  while(!match.result&&match.tick<match.config.roundSeconds*120+120) {
    const s=match.hordeV180, state=[s.serial,s.totalKills,s.phase,s.wave,match.phase].join('/');
    live.update(match,[]);
    if(previous!==state) {
      previous=state;
      if(live.waiting())waits++;
      await flush();
      assert.equal(live.waiting(),false);assert.deepEqual(live.missing(),[]);
      const wave=protocol.waves[s.wave-(s.phase==='intermission'?0:1)];
      const start=s.phase==='intermission'?0:s.waveSpawned;
      const next=wave?.enemySlotsV186.slice(start,start+(s.phase==='intermission'?wave.concurrent:1))||[];
      const visible=new Set([...match.fighters,...next.map(row=>({id:row.fighterId}))].flatMap(sheets));
      assert.deepEqual(new Set(live.view().loaded),visible);
      assert.equal(images.size,visible.size+1);
      maximum=Math.max(maximum,visible.size);
    }
    step(match);
  }
  assert.equal(match.result?.winner,'player',entry.id);
  assert.equal(waits,1,'no simulation stall after the initial load');
  assert.ok(maximum<=3*(2+Math.max(...protocol.waves.map(w=>w.concurrent))));
  for(const id of protocol.opponentIds)for(const path of sheets({id}))assert.ok(fetched.has(path),path);
  live.stop();assert.deepEqual([...images.keys()],['/unrelated-stage']);
});
test('retired actors retain their own sheets for the collapse, then release them',async()=>{
  const {match}=begin(operations[0]),images=new Map(), live=stream(protocols[0],images,decoded);
  const ghost={fighter:{id:'reference-v194-xeno-serpentine'}};
  live.update(match,[ghost]);await flush();
  assert.ok(sheets(ghost.fighter).every(p=>images.has(p)));
  live.update(match,[]);await flush();
  assert.ok(sheets(ghost.fighter).every(p=>!images.has(p)));live.stop();
});
test('pending, failed, malformed and retired decodes cannot silently advance or refill a stopped runtime',async()=>{
  const {match}=begin(operations[0]),images=new Map(),[core,move,hit]=sheets(match.fighters[0]);
  const promises=new Map();
  const live=stream(protocols[0],images,path=>{const pair=Promise.withResolvers();promises.set(path,pair);return pair.promise;});
  live.update(match,[]);await flush();assert.equal(live.waiting(),true);
  const requests=promises.size;live.update(match,[]);await flush();assert.equal(promises.size,requests);
  for(const [path,pair] of promises) {
    if(path===core)pair.resolve({naturalWidth:1,naturalHeight:1});
    else if(path===move||path===hit)pair.reject(new Error('optional failure'));
    else if(sheets(match.fighters[2]).includes(path))pair.resolve(decoded(path));
  }
  await flush();assert.equal(live.waiting(),false);assert.deepEqual(new Set(live.missing()),new Set([core]));
  assert.equal(live.view().failed,3);assert.ok(live.view().pending>0);
  live.stop();for(const [path,pair] of promises)pair.resolve(decoded(path));await flush();live.update(match,[]);await flush();
  assert.equal(images.size,0);assert.deepEqual(live.view(),{waiting:false,pending:0,failed:0,loaded:[]});
});
test('a late optional action or missing gait does not stall any live neutral',async()=>{
  const {match}=begin(operations[1]),images=new Map(),deferred=Promise.withResolvers();
  const live=stream(protocols[1],images,path=>path.includes('actions-v253')?deferred.promise:
    path.includes('motion-v252')?null:decoded(path));
  live.update(match,[]);await flush();
  assert.equal(live.waiting(),false);assert.ok(live.view().pending>0);assert.deepEqual(live.missing(),[]);
  live.stop();deferred.resolve(null);await flush();
});
