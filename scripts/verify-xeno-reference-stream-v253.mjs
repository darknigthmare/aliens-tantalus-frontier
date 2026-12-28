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
import { getXenoTrialsSnapshotV96 as snapshot } from '../src/xeno-trials-engine-v96.js';
import { begin, step, approach } from './xeno-reference-play-v253.mjs';
import { decoded, host } from './xeno-reference-runtime-host-v253.mjs';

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

test('a restored BIOFORGE wave announces when its very first resume input can be accepted',async t=>{
  const {match,ticket}=begin(operations[0]);
  for(let i=0;i<80;i++)step(match);
  const initial=snapshot(match), [path]=sheets(match.fighters[0]), gate=Promise.withResolvers();
  const h=host(ticket.config.playerId,{config:ticket.config,resumeSnapshot:initial,
    loadImage:url=>url===path?gate.promise:decoded(url)});
  t.after(()=>h.runtime.stop());
  const starting=h.runtime.start();
  await flush();
  assert.ok(h.loaded.has(path));
  assert.equal(h.state().referenceStreamV253.initializing,true);
  assert.equal(h.state().paused,true);
  assert.equal(h.runtime.resume(),false);
  assert.equal(h.state().tick,initial.tick);
  gate.resolve(decoded(path));
  assert.equal(await starting,true);
  assert.equal(h.state().referenceStreamV253.initializing,false);
  assert.equal(h.state().paused,true);
  assert.equal(h.state().tick,initial.tick);
  assert.equal(h.runtime.resume(),true);
  h.frames(5);
  assert.ok(h.state().tick>initial.tick);
});

test('a late reinforcement can be retried in place after an outage, without replaying the wave or advancing the clock',async()=>{
  const {ticket} = begin(operations[0]);
  const crown = art('reference-v195-robot-xeno-crown').path;
  const attempts = [], retry = Promise.withResolvers();
  let requests = 0;
  const h = host(ticket.config.playerId,{config:{...ticket.config,seed:25301},loadImage(url) {
    attempts.push(url);
    const [path] = url.split('?');
    if (path !== crown) return decoded(path);
    if (++requests===1) throw new Error('test outage');
    if (requests===2) return {naturalWidth:1,naturalHeight:1};
    return retry.promise;
  }});
  await h.start();
  assert.equal(requests,1);
  assert.equal(h.state().referenceStreamV253.retryable,false,'prefetch alone cannot interrupt play');
  const held = new Set();
  // A single slow render spans several engine steps. The first unseen
  // reinforcement may spawn on any one of them.
  h.frames((6-h.state().tick%6)%6);
  for(let i=0;i<1300&&!h.state().paused;i++){
    const orders = approach(h.state());
    for(const [action,key] of Object.entries({left:'ArrowLeft',right:'ArrowRight',light:'KeyJ',heavy:'KeyK',special:'KeyL'})){
      if (orders[action]&&!held.has(key)) { h.key(key);held.add(key); }
      if (!orders[action]&&held.delete(key)) h.key(key,false);
    }
    h.frames(1,50);
  }
  for(const key of held) h.key(key,false);
  const frozen = h.state();
  assert.ok(frozen.paused && frozen.referenceStreamV253.retryable);
  assert.equal(frozen.fighters.find(f=>art(f.id).path===crown)?.spawnTickV180,frozen.tick);
  const signature = s=>[s.tick,s.hordeV180.totalKills,s.fighters.map(f=>[f.id,f.hp])];
  await flush();
  const first = attempts.length;
  assert.ok(h.runtime.resume());
  await flush();h.frames(4);
  assert.ok(h.state().paused && h.state().referenceStreamV253.retryable);
  assert.deepEqual(signature(h.state()),signature(frozen));
  h.key('KeyP');h.key('KeyP',false);
  assert.equal(h.runtime.resume(),false);
  await flush();h.frames(45);
  assert.ok(h.state().referenceStreamV253.waiting);
  assert.ok(!h.state().paused && !h.state().referenceStreamV253.retryable);
  assert.deepEqual(signature(h.state()),signature(frozen));
  assert.ok(h.labels.includes('CHARGEMENT DES RENFORTS'));
  assert.ok(!h.labels.some(s=>/visuel indisponible/i.test(s)));
  assert.equal(attempts.length-first,2);
  assert.ok(attempts.slice(first).every(url=>url.startsWith(crown+'?retry=')));
  retry.resolve(decoded(crown));
  await flush();h.frames(2);
  assert.ok(h.state().referenceStreamV253.loaded.includes(crown));
  assert.equal(h.state().referenceStreamV253.waiting,false);
  assert.ok(h.state().tick>frozen.tick && h.state().tick<=frozen.tick+2);
  h.runtime.stop();
});

test('retry never reopens a retired stream or fetches a failed optional sheet',async()=>{
  const {match}=begin(operations[0]),images=new Map(),[core,move,hit]=sheets(match.fighters[0]);
  const calls=[];
  const live=stream(protocols[0],images,path=>{calls.push(path);return path===move||path===hit?null:decoded(path)});
  live.update(match,[]);await flush();
  assert.ok(images.has(core));assert.equal(live.view().failed,2);
  assert.equal(live.retryMissing(),false);
  const count=calls.length;
  live.stop();assert.equal(live.retryMissing(),false);
  await flush();assert.equal(calls.length,count);
});
