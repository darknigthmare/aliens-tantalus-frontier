import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openSync, readSync, closeSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GameEngine as ProductionEngine } from '../src/game-production-runtime.js';
import { ENEMIES, WORLDS, WEAPONS, LEVEL_SEEDS, CREW } from '../src/content-core-v50.js';
import { ECOSYSTEM_CAMPAIGNS_V131, buildEcosystemMissionV131, withEcosystemMissionsV131 } from '../src/ecosystem-missions-v131.js';

// Substitute browser APIs only. Production combat, geometry, saves and resource
// consumption run unchanged; PNG dimensions come from existing real files.
const Engine = withEcosystemMissionsV131(ProductionEngine);
const root = fileURLToPath(new URL('../', import.meta.url));
function imageSize(source) {
  let descriptor;
  try { descriptor = openSync(resolve(root, `.${new URL(source, 'http://fixture.invalid').pathname}`), 'r');
    const header = Buffer.alloc(24); readSync(descriptor, header, 0, 24, 0); return [header.readUInt32BE(16), header.readUInt32BE(20)];
  } catch { return [0, 0]; } finally { if (descriptor !== undefined) closeSync(descriptor); }
}
function host() {
  const events = new EventTarget();
  for (const name of ['addEventListener', 'removeEventListener']) globalThis[name] = events[name].bind(events);
  globalThis.document = Object.assign(new EventTarget(), { hidden: false, activeElement: null, hasFocus: () => true });
  globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
  globalThis.Image = class extends EventTarget {
    complete = true; naturalWidth = 0; naturalHeight = 0;
    set src(value) { this._src = value; [this.naturalWidth, this.naturalHeight] = imageSize(value);
      queueMicrotask(() => { const event = new Event(this.naturalWidth ? 'load' : 'error'); this.dispatchEvent(event); this[`on${event.type}`]?.(event); }); }
    get src() { return this._src; }
    async decode() { if (!this.naturalWidth) throw new Error('Missing fixture PNG'); }
  };
  const ctx = new Proxy({ measureText: text => ({ width: String(text).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }) }, { get: (value, key) => key in value ? value[key] : () => {} });
  const canvas = Object.assign(new EventTarget(), { width: 1280, height: 720, getContext: () => ctx,
    focus() { document.activeElement = this; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }) });
  return { canvas, ctx };
}
async function fixture(operation = 'queen-mother-song', resumeState = null, crew = [], imageFactory = null) {
  const browser = host();if(imageFactory)globalThis.Image=imageFactory(globalThis.Image);
  const events = [], engine = new Engine(browser.canvas, { onEvent: event => events.push(event) });
  const campaign = ECOSYSTEM_CAMPAIGNS_V131.find(campaign => campaign.specialOperationId === operation);
  const options = { world: WORLDS[0], campaign, weapon: WEAPONS[0], enemyCatalog: ENEMIES.slice(0, 6), equipment: [], crew,
    levelSeeds: LEVEL_SEEDS, seed: 426, resumeState };
  options.missionLevel = buildEcosystemMissionV131(options); engine.start(options);
  for (let index = 0; index < 8; index++) await Promise.resolve();
  engine.enemyAtlasLoadingPausedV65 = false; engine.userCasteLoadingV88 = false; engine.running = true; engine.paused = false;
  return { ...browser, engine, events, options };
}

import {HIVE_WORLD_GANGLION_ART_PASS8 as art, preloadHiveWorldGanglionArtPass8 as preload,
 disposeHiveWorldGanglionArtPass8 as dispose,hiveWorldGanglionArtReadyPass8 as ready,
 hiveWorldGanglionSourceReadyPass8 as sourceReady,isHiveWorldGanglionArtOwnerPass8 as owner,
 hiveWorldGanglionPresencePass8 as presence,drawHiveWorldGanglionArtPass8 as draw} from '../src/hive-world-ganglion-art-pass8.js';
import {publicHiveWorldGanglionPathAdmissionPass8 as admission,
 verifyPublicHiveWorldGanglionAdmissionsPass8 as verifyAdmission} from './public-hive-world-ganglion-admissions-pass8.mjs';
const target=e=>e.ecosystemActorV131('eco131-target-2');
function recorder() {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => {
    calls.push([key, ...args]);
    if (key === 'createRadialGradient') return { addColorStop: (...a) => calls.push(['addColorStop', ...a]) };
  } });
  return { calls, ctx };
}

test('raw original and exact source/build admission, including strict directory input',async()=>{
 assert.deepEqual(await verifyAdmission(root,{strict:true}),{newOriginalPngs:1,intactPresences:1,animationsAdded:0,approved1to1:0});
 for(const path of ['assets/story/hive-world-pass8','assets/story/hive-world-pass8/ganglion-intact.png','src/hive-world-ganglion-art-pass8.js'])
  assert.equal(admission(path,{directory:!path.includes('.'),built:true}),true,path);
 for(const path of ['assets/story/hive-world-pass8/other.png','assets/story/hive-world-pass8/sub','assets/story/HIVE-WORLD-PASS8/ganglion-intact.png','assets/story/hive-world-pass8/ganglion-intact.png?v=1','../assets/story/hive-world-pass8/ganglion-intact.png','assets//story/hive-world-pass8/ganglion-intact.png'])assert.equal(admission(path),false,path);
 assert.equal(admission('docs/development/HIVE_WORLD_GANGLION_PASS8_20261210.json',{built:true}),false);
 assert.equal(admission('docs/development/HIVE_WORLD_GANGLION_PASS8_20261210.json'),true);
 assert.equal(admission('assets/story/unrelated.png'),null);
});
test('native entry loads only hive-world; exact current target is the sole illustrated actor',async()=>{
 for(const operation of ['hive-world','queen-mother-song','pangaea-second-extinction']){
  const {engine}=await fixture(operation);const actor=target(engine);
  assert.equal(ready(engine.images),operation==='hive-world');
  assert.equal(presence(engine,actor),operation==='hive-world');
  assert.equal(engine.enemies.filter(a=>presence(engine,a)).length,operation==='hive-world'?1:0);
  assert.equal(owner(engine,structuredClone(actor)),false);
  engine.stop();assert.equal(owner(engine,actor),false);
 }
});
test('campaign, operation, phase, descriptor, recorded index and current-object guards reject reused identities',async()=>{
 const {engine}=await fixture('hive-world'),actor=target(engine);
 const rejection=(object,key,value)=>{const prior=object[key];object[key]=value;assert.equal(owner(engine,actor),false,key);object[key]=prior;};
 const campaign=engine.campaign;engine.campaign={...campaign,id:'special-queen-mother-v131'};assert.equal(owner(engine,actor),false);engine.campaign=campaign;
 rejection(engine.ecosystemV131,'operationId','queen-mother-song');
 rejection(engine.ecosystemV131,'phase','nucleus-1');
 rejection(engine.ecosystemV131.targets,2,true);
 for(const[key,value]of [['targetIndex',1],['role','boss'],['id','eco131-target-1'],['x',2470],['floorY',570],['caste','sauria-stalker'],['label','CHŒUR 3']])rejection(actor.ecosystemActorV131,key,value);
 const saved=engine.ecosystemV131.actors;engine.ecosystemV131.actors=[];assert.equal(owner(engine,actor),false);engine.ecosystemV131.actors=saved;
 engine.enemies.push(structuredClone(actor));assert.equal(owner(engine,actor),false);engine.enemies.pop();
 assert.equal(owner(engine,actor),true);engine.stop();
});
test('every unsupported injury/action/death/status/motion uses native body and keeps health bar',async()=>{
 const {engine}=await fixture('hive-world'),actor=target(engine);
 const cases={health:111,maxHealth:111,alive:false,hurtClock:.1,deathClock:.1,stunClock:.1,staggerClock:.1,windup:.1,actionPhase:1,attackWindupClock:.1,attackAnimationClock:.1,attacking:true,pendingMelee:true,supportStunV72:.1,jammedClock:.1,restrainedClock:.1,supportSlowClockV72:.1,vx:1,vy:1,dormant:true,ventTransit:true,x:2461,y:266,w:67,h:91,facing:0};
 for(const[key,value]of Object.entries(cases)){
  const prior=actor[key];actor[key]=value;const r=recorder();engine.drawEnemy(r.ctx,actor);
  assert.equal(r.calls.some(c=>c[0]==='drawImage'&&c[1]?.src===art.path),false,key);
  assert.equal(r.calls.some(c=>c[0]==='ellipse'),true,key);
  assert.equal(r.calls.some(c=>c[0]==='fillText'&&c[1]==='GANGLION'),true,key);
  assert.equal(r.calls.filter(c=>c[0]==='fillRect'&&c[3]===actor.w).length>0,actor.alive,key);
  if(prior===undefined)delete actor[key];else actor[key]=prior;
 }
 assert.equal(presence(engine,actor),true);engine.stop();
});
test('native draw uses one fixed source projection while keeping HUD, RNG, clock, hitbox and complete save unchanged',async()=>{
 const {engine}=await fixture('hive-world'),actor=target(engine),before=structuredClone(engine.captureResumeState());
 const r=recorder();engine.drawEnemy(r.ctx,actor);
 const draws=r.calls.filter(c=>c[0]==='drawImage');assert.equal(draws.length,1);
 assert.deepEqual(draws[0].slice(2),[390,340,490,568,-246,-283,490,568]);
 assert.ok(r.calls.some(c=>c[0]==='fillText'&&c[1]==='GANGLION'));
 assert.equal(r.calls.filter(c=>c[0]==='fillRect').length,2);
 assert.deepEqual(engine.captureResumeState(),before);
 const image=engine.images.get(art.imageKey);engine.images.delete(art.imageKey);
 const fallback=recorder();engine.drawEnemy(fallback.ctx,actor);assert.ok(fallback.calls.some(c=>c[0]==='ellipse'));
 engine.images.set(art.imageKey,image);engine.stop();
});
test('native projectile injury rejects intact art; save/resume preserves injury and target identity',async()=>{
 const {engine}=await fixture('hive-world'),actor=target(engine);
 engine.player.x=2300;engine.camera.x=2000;
 engine.bullets.push({x:actor.x-15,y:actor.y+40,w:8,h:4,vx:1800,vy:0,life:1,damage:12,owner:engine.player,kind:'rifle',hit:false});
 engine.updateBullets(.1);assert.equal(actor.health,98);assert.equal(presence(engine,actor),false);
 const save=engine.captureResumeState();assert.ok(engine.validateEcosystemResumeV131(save).valid);
 const {engine:resumed}=await fixture('hive-world',save);assert.equal(resumed.lastResumeResult.applied,true);
 assert.equal(target(resumed).health,98);assert.equal(presence(resumed,target(resumed)),false);
 engine.stop();resumed.stop();
});
test('entry/resume succeeds without changing native save and a stale target stays rejected',async()=>{
 const {engine}=await fixture('hive-world'),old=target(engine),save=engine.captureResumeState();
 const {engine:resumed}=await fixture('hive-world',save);
 assert.equal(resumed.lastResumeResult.applied,true);assert.equal(presence(resumed,target(resumed)),true);
 assert.equal(presence(resumed,old),false);assert.equal(ready(resumed.images),true);
 engine.stop();resumed.stop();
});
test('loader owns exact same-origin source, rejects dimensions/URL aliases and cleans pending/failed callbacks',()=>{
 class PendingImage extends EventTarget{complete=false;naturalWidth=0;naturalHeight=0;set src(value){this._src=value;}get src(){return this._src;}}
 const images=new Map();let instances=0;class Counted extends PendingImage{constructor(){super();instances++;}}
 preload(images,{ImageCtor:Counted});const first=images.get(art.imageKey);assert.equal(instances,1);assert.equal(ready(images),false);
 preload(images,{ImageCtor:Counted});assert.equal(instances,1);
 dispose(images);assert.equal(images.has(art.imageKey),false);
 Object.assign(first,{complete:true,naturalWidth:1254,naturalHeight:1254});first.dispatchEvent(new Event('load'));assert.equal(sourceReady(first),false);
 preload(images,{ImageCtor:Counted});const failed=images.get(art.imageKey);failed.dispatchEvent(new Event('error'));
 Object.assign(failed,{complete:true,naturalWidth:1254,naturalHeight:1254});failed.dispatchEvent(new Event('load'));assert.equal(ready(images),false);
 preload(images,{ImageCtor:Counted});const valid=images.get(art.imageKey);Object.assign(valid,{complete:true,naturalWidth:1254,naturalHeight:1254});valid.dispatchEvent(new Event('load'));assert.equal(ready(images),true);
 for(const source of [art.path+'?v=1',art.path+'#x','https://foreign.invalid'+art.path,'https://u:p@hive-world.invalid'+art.path,'/assets/story/hive-world-pass8/../hive-world-pass8/ganglion-intact.png']){valid.src=source;assert.equal(ready(images),false,source);}
 valid.src=art.path;valid.naturalWidth=1253;assert.equal(ready(images),false);
});
test('real engine stop removes its pending source; a late load cannot settle it, and entry can load anew',async()=>{
 const hold=Base=>class extends Base{
  set src(value){if(value===art.path){this._src=value;this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}else super.src=value;}
  get src(){return this._src;}
 };
 const {engine,options}=await fixture('hive-world',null,[],hold),first=engine.images.get(art.imageKey);
 assert.ok(first);assert.equal(ready(engine.images),false);
 engine.stop();assert.equal(engine.images.has(art.imageKey),false);
 Object.assign(first,{complete:true,naturalWidth:1254,naturalHeight:1254});first.dispatchEvent(new Event('load'));
 assert.equal(sourceReady(first),false);assert.equal(engine.images.has(art.imageKey),false);
 engine.start(options);const next=engine.images.get(art.imageKey);assert.notEqual(first,next);
 Object.assign(next,{complete:true,naturalWidth:1254,naturalHeight:1254});next.dispatchEvent(new Event('load'));
 assert.equal(ready(engine.images),true);assert.equal(presence(engine,target(engine)),true);engine.stop();
});

// PASS9 uses the same production fixture, including its real PNG dimensions.
import {
  HIVE_WORLD_ORGANS_PASS9 as organs, hiveWorldOrganSpritePass9 as selectOrgan,
  drawHiveWorldArteriesPass9 as drawArteries, preloadHiveWorldOrgansPass9 as preloadOrgans,
  disposeHiveWorldOrgansPass9 as disposeOrgans, hiveWorldGuardSpritePass10 as selectGuard,
  spentNucleusReadyPass10, drawSpentNucleusPass10
} from '../src/hive-world-organs-pass9.js';
import {
  publicHiveWorldOrgansPathAdmissionPass9 as admitOrgan,
  verifyPublicHiveWorldOrgansPass9 as verifyOrgans
} from './public-hive-world-organs-pass9.mjs';

import { HIVE_WORLD_NUCLEUS_PASS10 as coreArt, HIVE_WORLD_GUARDS_PASS10 as guardArt, drawHiveProgressPass10 } from '../src/hive-world-nucleus-pass10.js';
import {
  publicHiveWorldNucleusPathAdmissionPass10 as admitCore,
  verifyPublicHiveWorldNucleusPass10 as verifyCore
} from './public-hive-world-nucleus-pass10.mjs';

const names = ['lung', 'stomach', 'ganglion', 'ventricle'];
const currentTarget = (engine, index) => engine.ecosystemActorV131('eco131-target-' + index);
function rendered(engine, actor) {
  const { ctx, calls } = recorder();
  engine.drawEnemy(ctx, actor);
  return calls;
}
const imagesDrawn = calls => calls.filter(([action]) => action === 'drawImage').map(([, image]) => image.src);
const damage = (engine, actor, amount) => engine.applyEnemyDamage(actor, amount, { owner: engine.player });

test('TR-0: exact public artwork and code, private evidence, no siblings or URL aliases', async () => {
  assert.deepEqual(await verifyOrgans(root, { strict: true }),
    { newOriginalPngs: 8, intactOrgans: 3, depletedOrgans: 4, nucleus: 1, approved1to1: 0 });
  for (const { path } of Object.values(organs)) {
    assert.equal(admitOrgan(path.slice(1), { built: true }), true);
    for (const invalid of [path, path.slice(1).toUpperCase(), path.slice(1) + '?v=1', path.slice(1).replace('/story/', '/story//')])
      assert.equal(admitOrgan(invalid), false);
  }
  assert.equal(admitOrgan('assets/story/hive-world-pass9', { directory: true }), true);
  assert.equal(admitOrgan('assets/story/hive-world-pass9/other.png'), false);
  assert.equal(admitOrgan('assets/story/hive-world-pass9/sub', { directory: true }), false);
  assert.equal(admitOrgan('assets/story/hive-world-pass8/ganglion-intact.png'), null);
  const proof = 'docs/development/HIVE_WORLD_ORGANS_PASS9_20261212.json';
  assert.equal(admitOrgan(proof), true);
  assert.equal(admitOrgan(proof, { built: true }), false);
});

test('TR-0: four distinct intact organs, four depleted bodies after actual damage, save/resume and fallback', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  const actors = names.map((_, i) => currentTarget(engine, i));
  assert.equal(engine.campaign.artworkStatus, 'hive-world-local-organs-and-nucleus-illustrated');
  for (const [index, actor] of actors.entries()) {
    const id = names[index], before = structuredClone(engine.captureResumeState());
    const intact = index === 2 ? art : organs[id + '-intact'];
    const calls = rendered(engine, actor);
    assert.deepEqual(imagesDrawn(calls), [intact.path]);
    assert.ok(calls.some(([type, text]) => type === 'fillText' && text === actor.name));
    assert.deepEqual(calls.find(([type]) => type === 'translate'), ['translate', actor.x + 33, actor.y + 46.8]);
    assert.deepEqual(engine.captureResumeState(), before);
    assert.equal(damage(engine, actor, 1 + index), 1 + index);
    assert.equal(actor.health, 109 - index);
    const depleted = organs[id + '-depleted'], after = rendered(engine, actor);
    assert.deepEqual(imagesDrawn(after), [depleted.path]);
    assert.equal(after.filter(([kind]) => kind === 'fillRect').length, 2);
    assert.equal(selectOrgan(engine, { ...actor }), null);
    const image = engine.images.get(depleted.imageKey);
    for (const source of [depleted.path + '?v=1', 'https://other.invalid' + depleted.path, intact.path]) {
      image._src = source;
      const fallback = rendered(engine, actor);
      assert.deepEqual(imagesDrawn(fallback), []);
      assert.ok(fallback.some(([kind]) => kind === 'ellipse'));
    }
    image._src = depleted.path;
    assert.deepEqual(imagesDrawn(rendered(engine, actor)), [depleted.path]);
  }
  const save = engine.captureResumeState();
  assert.ok(engine.validateEcosystemResumeV131(save).valid);
  assert.equal(engine.applyResumeState(save).applied, true);
  for (const [index, old] of actors.entries()) {
    assert.equal(selectOrgan(engine, old), null);
    const actor = currentTarget(engine, index);
    assert.equal(actor.health, 109 - index);
    assert.deepEqual(imagesDrawn(rendered(engine, actor)), [organs[names[index] + '-depleted'].path]);
    damage(engine, actor, 500);
    assert.equal(actor.alive, false);
    assert.deepEqual(imagesDrawn(rendered(engine, actor)), []);
  }
  assert.equal(engine.ecosystemV131.phase, 'nucleus-1');
});

test('TR-0: wrong phase, duplicate, stale actor, unsupported motion or altered record never owns a sprite', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  const actor = currentTarget(engine, 0), state = engine.ecosystemV131;
  assert.equal(selectOrgan(engine, actor), organs['lung-intact']);
  function reject(object, key, value) {
    const prior = object[key]; object[key] = value;
    assert.equal(selectOrgan(engine, actor), null, key);
    object[key] = prior;
  }
  for (const [key, value] of Object.entries({ name: 'CHŒUR 1', health: 0, alive: false, x: 951, y: 266, w: 60,
    facing: 0, actionPhase: 1, windup: .1, attacking: true, dormant: true, vx: 4, deathClock: .1, jammedClock: .2 }))
    reject(actor, key, value);
  reject(state, 'phase', 'nucleus-1'); reject(state.targets, 0, true);
  reject(state.actors[0], 'label', 'ESTOMAC');
  reject(actor.ecosystemActorV131, 'targetIndex', '0');
  reject(engine, 'enemies', [...engine.enemies, { ...actor }]);
  reject(state, 'actors', [...state.actors, { ...state.actors[0] }]);
  assert.equal(selectOrgan(engine, actor), organs['lung-intact']);
  engine.stop();
  assert.equal(selectOrgan(engine, actor), null);
});

test('TR-0: only this mission requests the local kit; pending sources cancel without affecting ready siblings', async t => {
  for (const operation of ['queen-mother-song', 'pangaea-second-extinction']) {
    const { engine } = await fixture(operation);
    t.after(() => engine.stop());
    for (const item of [...Object.values(organs), ...Object.values(coreArt), ...Object.values(guardArt)]) assert.equal(engine.images.has(item.imageKey), false);
    for (const actor of engine.enemies) {
      assert.equal(selectOrgan(engine, actor), null);
      assert.equal(selectGuard(engine, actor), null);
    }
  }
  let count = 0;
  class Deferred extends EventTarget {
    constructor() { super(); count++; }
    complete = false;
    settle(spec) {
      this.complete = true; this.naturalWidth = spec.width; this.naturalHeight = spec.height;
      this.dispatchEvent(new Event('load'));
    }
  }
  const images = new Map(), load = () => preloadOrgans(images, { ImageCtor: Deferred });
  load(); load(); assert.equal(count, 14);
  const lung = organs['lung-intact'], good = images.get(lung.imageKey);
  const old = images.get(organs.nucleus.imageKey);
  good.settle(lung); disposeOrgans(images);
  assert.equal(images.size, 1); assert.equal(images.get(lung.imageKey), good);
  old.settle(organs.nucleus);
  assert.equal(images.has(organs.nucleus.imageKey), false);
  load(); assert.equal(count, 27);
  const failed = images.get(organs.nucleus.imageKey);
  failed.dispatchEvent(new Event('error')); failed.settle(organs.nucleus);
  load(); assert.equal(count, 28);
  assert.notEqual(images.get(organs.nucleus.imageKey), failed);
  disposeOrgans(images);
});

test('TR-0: grounded nucleus keeps its native warning and three phases, then yields to the escape clock', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  const core = engine.ecosystemActorV131('eco131-boss');
  assert.equal(damage(engine, core, 500), 0);
  assert.deepEqual(imagesDrawn(rendered(engine, core)), [organs.nucleus.path]);
  for (let i = 0; i < 4; i++) damage(engine, currentTarget(engine, i), 500);
  for (let phase = 1; phase <= 3; phase++) {
    assert.equal(engine.ecosystemV131.phase, 'nucleus-' + phase);
    // Presentation fixture only, independent of phase transitions.
    core.windup = .2;
    const before = structuredClone(engine.captureResumeState()), calls = rendered(engine, core);
    const expected = phase === 1 ? organs.nucleus : coreArt['nucleus-' + phase];
    assert.deepEqual(imagesDrawn(calls), [expected.path]);
    assert.deepEqual(calls.find(([type]) => type === 'translate'), ['translate', 3865, 570]);
    assert.equal(calls.filter(([kind]) => kind === 'stroke').length, 8);
    assert.equal(calls.filter(([kind]) => kind === 'fillRect').length, 2);
    assert.deepEqual(engine.captureResumeState(), before);
    core.windup = 0;
    damage(engine, core, 999);
  }
  assert.equal(engine.ecosystemV131.phase, 'collapse');
  assert.deepEqual(imagesDrawn(rendered(engine, core)), []);
  assert.equal(engine.ecosystemV131.collapseRemaining, 100);
});

test('TR-0: pulses and collapse dust are deterministic, respect reduced motion and do not write to the save', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  function frame() {
    const calls = [];
    const ctx = new Proxy({}, { get: (_, key) => (...args) => {
      calls.push([key, ...args]); if (key === 'createRadialGradient') return { addColorStop() {} };
    } });
    drawArteries(ctx, engine);
    return calls;
  }
  const before = structuredClone(engine.captureResumeState());
  const first = frame();
  assert.equal(first.filter(([k]) => k === 'createRadialGradient').length, 7);
  assert.deepEqual(frame(), first);
  assert.deepEqual(engine.captureResumeState(), before);
  engine.reducedMotion = true;
  const still = frame(); engine.animationTime += .5;
  assert.deepEqual(frame(), still);
  assert.equal(still.some(([k]) => k === 'createRadialGradient'), false);
  for (let i = 0; i < 4; i++) damage(engine, currentTarget(engine, i), 500);
  for (let i = 0; i < 3; i++) damage(engine, engine.ecosystemActorV131('eco131-boss'), 999);
  const dust = frame();
  assert.equal(dust.filter(([k]) => k === 'fillRect').length, 96);
  assert.equal(dust.some(([k]) => k === 'createRadialGradient'), false);
  engine.ecosystemV131.collapseRemaining = 98;
  assert.deepEqual(frame(), dust);
  engine.reducedMotion = false;
  assert.notDeepEqual(frame(), dust);
  engine.stop(); assert.deepEqual(frame(), []);
});

test('TR-0: exact phase, shell and guard PNGs, contact line, strict distribution and private proof', async () => {
  assert.deepEqual(await verifyCore(root, { strict: true }),
    { newOriginalPngs: 5, livePhasesAdded: 2, spentShells: 1, guardVariants: 2, approved1to1: 0 });
  for (const [id, item] of Object.entries({ ...coreArt, ...guardArt })) {
    const path = item.path.slice(1);
    assert.equal(admitCore(path, { built: true }), true);
    for (const bad of [item.path, path + '?2', path.toUpperCase(), path.replace('/story/', '/story/../story/'),
      path.replace(id, 'nucleus'), path.replace(id, 'unexpected')]) assert.equal(admitCore(bad), false, bad);
    assert.equal(item.sourceRect[3] - item.pivot[1], 12);
    const height = (item.sourceRect[3] - 24) * item.scale;
    if (id === 'nucleus-spent') assert.ok(height > 100 && height < 110);
    else assert.ok(Math.abs(height - (guardArt[id] ? 60.9 : 205.8)) < .001);
  }
  assert.equal(admitCore('assets/story/hive-world-pass10', { directory: true }), true);
  assert.equal(admitCore('assets/story/hive-world-pass10/nested', { directory: true }), false);
  assert.equal(admitCore('assets/story/hive-world-pass9/nucleus.png'), null);
  const proof = 'docs/development/HIVE_WORLD_ART_PASS10_20261212.json';
  assert.equal(admitCore(proof), true); assert.equal(admitCore(proof, { built: true }), false);
});

const coreActor = engine => engine.ecosystemActorV131('eco131-boss');
function unlockCore(engine) {
  for (let i = 0; i < 4; i++) damage(engine, currentTarget(engine, i), 500);
}
function shellFrame(engine) {
  const { ctx, calls } = recorder();
  drawSpentNucleusPass10(ctx, engine);
  return calls;
}

test('TR-0: live phase selection survives a native round trip, rejects false owners and falls back by tier', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  assert.equal(rendered(engine, coreActor(engine)).some(([key]) => key === 'createRadialGradient'), false);
  unlockCore(engine);
  const first = organs.nucleus;
  for (const art of [first, coreArt['nucleus-2'], coreArt['nucleus-3']]) {
    const old = coreActor(engine);
    assert.equal(selectOrgan(engine, old), art);
    assert.equal(spentNucleusReadyPass10(engine, old), false);
    assert.deepEqual(shellFrame(engine), []);
    const snapshot = engine.captureResumeState();
    assert.equal(engine.applyResumeState(snapshot).applied, true);
    assert.equal(selectOrgan(engine, old), null);
    const actor = coreActor(engine);
    const before = structuredClone(engine.captureResumeState());
    const live = rendered(engine, actor);
    assert.deepEqual(imagesDrawn(live), [art.path]);
    assert.ok(live.some(([key]) => key === 'createRadialGradient'));
    engine.paused = true;
    engine.update(.1);
    assert.deepEqual(rendered(engine, actor), live);
    engine.paused = false;
    assert.deepEqual(engine.captureResumeState(), before);
    engine.reducedMotion = true;
    const quiet = rendered(engine, actor);
    assert.equal(quiet.some(([key]) => key === 'createRadialGradient'), false);
    assert.deepEqual(imagesDrawn(quiet), [art.path]);
    engine.reducedMotion = false;
    engine.updateEnemy(actor, .1);
    assert.notDeepEqual(rendered(engine, actor), live);
    if (art !== first) {
      const current = engine.images.get(art.imageKey), original = engine.images.get(first.imageKey);
      current._src = first.path;
      assert.deepEqual(imagesDrawn(rendered(engine, actor)), [first.path]);
      engine.images.delete(first.imageKey);
      const native = rendered(engine, actor);
      assert.deepEqual(imagesDrawn(native), []);
      assert.ok(native.some(([key]) => key === 'ellipse'));
      engine.images.set(first.imageKey, original); current._src = art.path;
      const health = actor.health;
      actor.health = 540;
      assert.equal(selectOrgan(engine, actor), null);
      actor.health = health;
    }
    damage(engine, actor, 999);
  }
});

test('TR-0: the spent shell is world scenery, not a lingering actor, and fragments use only the saved countdown', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  unlockCore(engine);
  const actor = coreActor(engine), spent = coreArt['nucleus-spent'];
  for (let i = 0; i < 3; i++) damage(engine, actor, 999);
  assert.equal(spentNucleusReadyPass10(engine, actor), true);
  assert.deepEqual(rendered(engine, actor), []);
  assert.deepEqual(shellFrame(engine), []); // Camera still at the airlock.
  for (let i = 0; i < 6; i++) engine.update(.1);
  engine.camera.x = 3400;
  assert.ok(engine.ecosystemV131.collapseRemaining < 99.5);
  const save = structuredClone(engine.captureResumeState());
  const frame = shellFrame(engine);
  assert.deepEqual(imagesDrawn(frame), [spent.path]);
  assert.ok(frame.some(([key]) => key === 'rotate'));
  assert.equal(frame.filter(([k]) => k === 'save').length, frame.filter(([k]) => k === 'restore').length);
  assert.deepEqual(engine.captureResumeState(), save);
  engine.paused = true; engine.update(.1); engine.animationTime += .2;
  assert.deepEqual(shellFrame(engine), frame);
  engine.paused = false;
  engine.reducedMotion = true;
  const still = shellFrame(engine);
  assert.deepEqual(imagesDrawn(still), [spent.path]);
  assert.equal(still.some(([k]) => ['rotate', 'createRadialGradient'].includes(k)), false);
  engine.reducedMotion = false;
  assert.equal(engine.applyResumeState(save).applied, true);
  assert.equal(spentNucleusReadyPass10(engine, actor), false);
  engine.camera.x = 3400;
  assert.deepEqual(shellFrame(engine), frame);
  const restored = coreActor(engine);
  restored.deathClock = 0;
  engine.ecosystemV131.collapseRemaining = 60;
  assert.deepEqual(shellFrame(engine), still);
  const descriptor = engine.ecosystemV131.actors.find(a => a.id === restored.id);
  descriptor.x++;
  assert.equal(spentNucleusReadyPass10(engine, restored), false);
  descriptor.x--;
  const sprite = engine.images.get(spent.imageKey);
  sprite._src = spent.path + '#tampered';
  assert.deepEqual(shellFrame(engine), []);
  assert.ok(rendered(engine, restored).some(([k]) => k === 'ellipse'));
  sprite._src = spent.path;
  engine.stop();
  assert.deepEqual(shellFrame(engine), []);
});

test('TR-0: six guards retain their floor and direction. Missing art or an invalid owner uses the native shape', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  const guard = i => engine.ecosystemActorV131('eco131-guard-' + i);
  for (let i = 0; i < 6; i++) {
    const actor = guard(i);
    actor.facing = i % 2 ? 1 : -1;
    actor.x += i * 27;
    actor.windup = .15;
    const before = structuredClone(engine.captureResumeState());
    const frame = rendered(engine, actor);
    assert.deepEqual(imagesDrawn(frame), [guardArt.guard.path]);
    assert.deepEqual(frame.find(([key]) => key === 'translate'), ['translate', actor.x + 29, i % 2 ? 355 : 570]);
    assert.deepEqual(frame.find(([key]) => key === 'scale'), ['scale', -actor.facing * guardArt.guard.scale, guardArt.guard.scale]);
    assert.equal(frame.filter(([key]) => key === 'stroke').length, 1);
    assert.deepEqual(engine.captureResumeState(), before);
  }
  const actor = guard(0);
  assert.equal(selectGuard(engine, { ...actor }), null);
  for (const [obj, key, value] of [[actor, 'w', 63], [actor, 'actionPhase', 1], [actor, 'stunClock', 1],
    [actor, 'alive', false], [actor, 'y', 501], [actor.ecosystemActorV131, 'x', 801],
    [actor.ecosystemActorV131, 'role', 'target'], [actor.ecosystemActorV131, 'caste', 'sentinel']]) {
    const old = obj[key];
    obj[key] = value;
    assert.equal(selectGuard(engine, actor), null, key);
    obj[key] = old;
  }
  assert.equal(selectGuard(engine, actor), guardArt.guard);
  engine.images.delete(guardArt.guard.imageKey);
  const fallback = rendered(engine, actor);
  assert.deepEqual(imagesDrawn(fallback), []);
  assert.ok(fallback.some(([key]) => key === 'ellipse'));
});

test('TR-0: both reinforcement waves survive a restart, stack labels when crowded and require the journal', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  unlockCore(engine);
  const wave = () => engine.enemies.filter(actor => actor.id.startsWith('eco131-wave-'));
  for (let phase = 2; phase <= 3; phase++) {
    damage(engine, coreActor(engine), 999);
    assert.equal(wave().length, (phase - 1) * 2);
    for (const actor of wave()) assert.equal(selectGuard(engine, actor), guardArt.reinforcement);
  }
  const save = structuredClone(engine.captureResumeState()), old = wave()[0];
  assert.ok(engine.applyResumeState(save).applied);
  assert.equal(selectGuard(engine, old), null);
  const labels = new Set(), bars = new Set();
  for (const [i, actor] of wave().entries()) {
    const frame = rendered(engine, actor);
    assert.deepEqual(imagesDrawn(frame), [guardArt.reinforcement.path]);
    const [, label, x, y] = frame.find(([key]) => key === 'fillText');
    assert.equal(label, 'GARDE ' + (i + 1));
    labels.add([x, y].join(','));
    bars.add(frame.find(([key]) => key === 'fillRect').slice(1, 3).join(','));
  }
  assert.equal(labels.size, 4);
  assert.equal(bars.size, 4);
  for (const actor of wave()) actor.x = 3710;
  assert.equal(new Set(wave().map(actor => rendered(engine, actor).find(([key]) => key === 'fillText')[3])).size, 4);
  engine.ecosystemV131.journal = engine.ecosystemV131.journal.filter(event => event !== 'wave-boss-phase-3');
  assert.equal(selectGuard(engine, wave()[2]), null);
  assert.equal(selectGuard(engine, wave()[0]), guardArt.reinforcement);
  engine.images.delete(guardArt.reinforcement.imageKey);
  assert.ok(rendered(engine, wave()[0]).some(([key]) => key === 'ellipse'));
});

test('TR-0: shifted reinforcement origins near the player and survivors during escape keep their art', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  unlockCore(engine);
  engine.player.x = 3531;
  for (let i = 0; i < 3; i++) damage(engine, coreActor(engine), 999);
  assert.equal(engine.ecosystemV131.phase, 'collapse');
  for (const actor of engine.enemies.filter(a => a.id.startsWith('eco131-wave-'))) {
    assert.ok([3870, 3945].includes(actor.ecosystemActorV131.x));
    assert.deepEqual(imagesDrawn(rendered(engine, actor)), [guardArt.reinforcement.path]);
  }
});

test('TR-0: the strip below the minimap follows organs, all three health segments and the escape clock', async t => {
  const { engine } = await fixture('hive-world');
  t.after(() => engine.stop());
  const core = coreActor(engine);
  const check = (text, width) => {
    const { ctx, calls } = recorder();
    const snapshot = engine.captureResumeState();
    drawHiveProgressPass10(ctx, engine.ecosystemV131, core, label => label.toLowerCase());
    assert.equal(calls.find(([key]) => key === 'fillText')[1], text);
    const fills = calls.filter(([key, x, y]) => key === 'fillRect' && x === 618 && y === 101);
    assert.ok(Math.abs(fills.at(-1)[3] - width) < .001);
    assert.deepEqual(engine.captureResumeState(), snapshot);
  };
  check('organes 0/4', 0);
  for (let i = 0; i < 4; i++) {
    damage(engine, currentTarget(engine, i), 500);
    if (i < 3) check('organes ' + (i + 1) + '/4', (i + 1) * 45);
  }
  for (const health of [540, 360, 180]) {
    check('noyau ' + health + '/540', health / 3);
    damage(engine, core, 999);
  }
  check('effondrement 100 S', 180);
  engine.ecosystemV131.collapseRemaining = 12.15;
  check('effondrement 13 S', 21.87);
});
