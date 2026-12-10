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
function recorder(){const calls=[];return {calls,ctx:new Proxy({}, {get:(_,key)=>(...args)=>{calls.push([key,...args]);}})};}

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
 const cases={health:109,maxHealth:111,alive:false,hurtClock:.1,deathClock:.1,stunClock:.1,staggerClock:.1,windup:.1,actionPhase:1,attackWindupClock:.1,attackAnimationClock:.1,attacking:true,pendingMelee:true,supportStunV72:.1,jammedClock:.1,restrainedClock:.1,supportSlowClockV72:.1,vx:1,vy:1,dormant:true,ventTransit:true,x:2461,y:266,w:67,h:91,facing:0};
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
