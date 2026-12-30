import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createDefaultSave } from '../src/save.js';
import { XENO_TRIALS_ACCESS_KEY_V253 as prefsKey, DEFAULT_XENO_ACCESS_V253 as defaults } from '../src/xeno-trials-access-v253.js';
import { XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as replayKey } from '../src/xeno-trials-replay-v232.js';
import { XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252 as escapes } from '../src/xeno-trials-reference-escape-v252.js';
import { checkpointXenoTrialsV186 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsThreatV253 as threat } from '../src/xeno-trials-reference-tactics-v253.js';
import { begin,playUntil,step } from './xeno-reference-play-v253.mjs';
import older from './fixtures/xeno-reference-legacy-v251.json' with {type:'json'};
import previous from './fixtures/xeno-reference-legacy-v252.json' with {type:'json'};

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = process.argv[2] || '/tmp/qa-xeno-access';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
const report = {environment:'Chromium · CDP multi-touch + simulated standard Gamepad API · no physical device',checks:[],frames:[],errors:[]};
let page;
const shot = name => page.screenshot({path:join(out,name+'.png')});
const check = (name,condition,data=null) => {
  assert.ok(condition,name+' '+JSON.stringify(data));report.checks.push({name,data}); console.log(name);
};
const xt = name => page.locator('[data-xt="'+name+'"]');
const state = () => page.evaluate(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match);
const input = async (control,yes=true) => page.waitForFunction(([key,expected])=>
  Boolean(globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.fighters[0].previousInput[key])===expected,[control,yes],{timeout:4000});
const pad = (buttons=[],axis=0,name='MIRE-CDP') => page.evaluate(([keys,axis,name])=>globalThis.simulatePad(keys,axis,name),[buttons,axis,name]);
const waitPlay = () => page.waitForFunction(()=>{
  const m=globalThis.__ATF_XENO_TRIALS_V96__?.snapshot()?.match;return m&&!m.paused&&!m.presentation.blocksSimulation;
});
async function open(save,storage={}) {
  const context = await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page=await context.newPage();page.setDefaultTimeout(18000);
  // A fresh profile reloads the full game's module graph. Keep input deadlines separate.
  page.setDefaultNavigationTimeout(60000);
  page.on('pageerror',err=>report.errors.push(err.stack));
  page.on('response',response=>{if(response.status()>=400)report.errors.push(response.url()+' '+response.status());});
  await page.addInitScript(data=>{
    for (const [k,v] of Object.entries(data)) localStorage.setItem(k,v);
    let simulated=null;
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>simulated?[simulated]:[]});
    globalThis.simulatePad=(keys,axis,name)=>{
      const old=simulated;
      simulated=name===null?null:{id:name,index:0,mapping:'standard',connected:true,axes:[axis,0,0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:keys.includes(i),value:+keys.includes(i)}))};
      if (!old||!simulated) window.dispatchEvent(Object.assign(new Event(simulated?'gamepadconnected':'gamepaddisconnected'),{gamepad:simulated||old}));
    };
  },storage);
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:4755/',{waitUntil:'domcontentloaded'});
  await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
  if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
  await page.locator('#title-start').click();
  await page.locator('#title-options').click();
  save.needsPlayerCreationV84=false;
  await page.locator('#save-import').setInputFiles({name:'controls.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
  await page.locator('#nav [data-view="xenotrials"]').click();
  return context;
}
async function size(width,height,name) {
  await page.setViewportSize({width,height});await page.waitForTimeout(210);
  const metrics=await page.evaluate(()=>{
    const rect=node=>{const b=node.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(n=>Math.round(n*10)/10);};
    const canvas=rect(document.querySelector('[data-xt="canvas"]')), [x,y,w,h]=canvas;
    const buttons=Array.from(document.querySelectorAll('[data-xt-touch-action]'),rect);
    const hud=rect(document.querySelector('[data-xt="combat-hud"]'));
    const match=globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match;
    const {zoom,center}=match.cameraV119;
    const figures=match.rigViewsV154.map(v=>(v.referenceActionV253||v.referenceMotionV252)?.bounds).filter(Boolean)
      .map(b=>({top:y+h*(.81+(b.top-450)*zoom/560),bottom:y+h*(.81+(b.bottom-450)*zoom/560),
        left:x+w*(.5+(b.left-center)*zoom/1000),right:x+w*(.5+(b.right-center)*zoom/1000)}));
    const clipped=figures.filter(b=>b.top<hud[1]+hud[3]-1||b.left<x-1||b.right>x+w+1||b.bottom>y+h+1);
    return {canvas,button:buttons[0],count:buttons.length,hud,figures,clipped,remaining:y+h-hud[1]-hud[3],
      overflow:buttons.filter(([l,t,a,b])=>l<0||t<0||l+a>innerWidth+.5||t+b>innerHeight+.5
        ||l<x+w-.5&&l+a>x+.5&&t<y+h-.5&&t+b>y+.5 ||a<44||b<44).length};
  });
  await shot(name+'-'+width);
  report.frames.push({name,width,height,...metrics});
  check(name+' · tous les boutons hors arène '+width,metrics.count===16&&!metrics.overflow,metrics);
  check(name+' · corps entiers sous le HUD '+width,metrics.figures.length>=2&&!metrics.clipped.length
    &&metrics.remaining>metrics.canvas[3]*.56&&metrics.hud[1]>=0,metrics);
}
async function controls() {
  const context=await open(createDefaultSave());
  const cdp=await context.newCDPSession(page);
  const send=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await page.locator('[data-xt-branch="operations"]').click();
  await xt('bioforge-filter').click();
  const count=await xt('activity-count').innerText();
  check('Filtre des huit opérations BIOFORGE',count.includes('8 OPÉRATIONS'),count);
  await shot('operations');
  await page.locator('[data-xt-activity="xto252-bioforge-escape-queen"]').click();
  await xt('search').fill('Obsidienne');
  await page.locator('[data-xt-fighter="reference-v195-robot-xeno-obsidian"]').click();
  const [intro,orders] = await page.locator('.xt-briefing-orders>p').allTextContents();
  check('Consigne affichée une seule fois',intro && orders && !orders.startsWith(intro),{intro,orders});
  const whole = await page.locator('.xt-selection-preview[data-slot="player"] .xt-specimen-identity>strong').evaluate(el=>{
    const node=el.firstChild, start=node.data.indexOf('Obsidienne');
    if (start<0) return false;
    const range=document.createRange();
    range.setStart(node,start);
    range.setEnd(node,start+'Obsidienne'.length);
    return range.getClientRects().length===1 && el.scrollWidth<=el.clientWidth+1;
  });
  check('Nom Obsidienne sans coupure',whole);
  await xt('confirm-fighters').click();await xt('start').click();await waitPlay();
  const box=await xt('canvas').boundingBox();
  const at=(rx,ry,id)=>({x:box.x+box.width*rx,y:box.y+box.height*ry,id});
  const right=at(.375,.125,1), left=at(.125,.125,1), light=at(.625,.125,2);
  await send('touchStart',[right]);await input('right');
  await send('touchStart',[right,light]);await input('light');
  let s=await state();
  check('Deux contacts dans l’arène',s.fighters[0].previousInput.right&&s.fighters[0].previousInput.light,s.fighters[0].previousInput);
  await send('touchMove',[left,light]);await input('left');
  await send('touchCancel');await input('left',false);await input('light',false);
  check('Glissement et annulation',true);
  await pad();await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.gamepadV186?.needsNeutral===false);
  await pad([],1);await input('right');
  await send('touchStart',[light]);await input('light');
  s=await state();
  check('Stick et touche de frappe ensemble',s.fighters[0].previousInput.right&&s.fighters[0].previousInput.light);
  await pad([],0,null);await xt('resume-overlay').waitFor();
  await send('touchCancel');
  const frozen=(await state()).tick;
  await pad([2],1);await page.waitForTimeout(150);
  check('Reconnexion en pression sans reprise', (await state()).tick===frozen && (await state()).gamepadV186.needsNeutral);
  await pad();await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.gamepadV186?.needsNeutral===false);
  await shot('pad-return');
  await pad([9]);await waitPlay();await pad();
  await page.waitForTimeout(120);
  s=await state();
  check('Start après retour neutre, aucun appui fantôme',s.tick>frozen&&!s.fighters[0].previousInput.light&&!s.fighters[0].previousInput.right);
  await xt('pause').tap();await xt('pause-commands').tap();
  await xt('touch-layout').selectOption('large');await xt('threat-style').selectOption('contrast');await xt('calm').check();
  await shot('settings');
  await page.locator('[data-xt-slot="2"]').tap();await page.locator('[data-xt-slot="3"]').tap();
  const pref=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefsKey);
  check('Permutation et réglages persistés',pref.slots[2]===3&&pref.slots[3]===2&&pref.layout==='large'&&pref.warnings==='contrast'&&pref.calm,pref);
  const pausedTick=(await state()).tick;
  await xt('device-start').tap();
  const panel=xt('device-test');
  await panel.getByText(/Manette · prête/).waitFor();
  await panel.locator('[data-pad-grid]').scrollIntoViewIfNeeded();
  const testBox=await panel.locator('[data-pad-grid]').boundingBox();
  const point=(i)=>({id:i+1,x:testBox.x+(i+.5)*testBox.width/4,y:testBox.y+testBox.height/8});
  await send('touchStart',[point(0),point(2)]);await pad([1]);
  await panel.getByText(/Tactile · 2.*Manette · Spéc\.$/).waitFor();
  await shot('device-check');
  const held = await panel.locator('[data-held]').allTextContents();
  check('Diagnostic simultané en pause',held.join('|')==='←|Lourd|Spéc.|Spéc.' && (await state()).tick===pausedTick,held);
  await send('touchCancel');await pad();
  await panel.getByText(/Tactile · 0.*Manette · prête/).waitFor();
  await xt('commands-back').tap();await xt('resume-overlay').tap();await waitPlay();
  check('Fermeture du diagnostic sans touche bloquée',await panel.isHidden() && !await panel.locator('[data-held]').count());
  const buttons=page.locator('[data-xt-touch-action]');
  const a=await buttons.nth(1).boundingBox(), b=await buttons.nth(8).boundingBox();
  const center=(r,id)=>({id,x:r.x+r.width*.5,y:r.y+r.height*.5});
  await send('touchStart',[center(a,1),center(b,2)]);await input('heavy');
  check('Deux grands boutons après permutation', (await state()).fighters[0].previousInput.right);
  await send('touchEnd');await input('heavy',false);
  await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.audioV189.referenceV253.played.servo>0,null,{timeout:7500});
  s=await state();
  check('Son de servomoteur décodé et joué',s.audioV189.referenceV253.played.servo>0,s.audioV189.referenceV253);
  for(const [w,h] of [[844,390],[390,844],[568,320],[320,568],[667,375],[375,667],[1024,768]])await size(w,h,'touch');
  await xt('pause').click();await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#title-start').click();await page.locator('#title-options').click();await page.locator('#nav [data-view="xenotrials"]').click();
  await xt('restart').click();await page.waitForFunction(()=>!!globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match);
  const flags=await page.locator('#xeno-trials-v96').evaluate(el=>[el.dataset.xtCalm,el.dataset.xtWarnings]);
  check('Réglages et permutation relus après rechargement',flags.join()==='true,contrast'&&await buttons.nth(8).getAttribute('data-xt-touch-action')==='heavy',flags);
  await context.close();
}
async function bosses() {
  for(const entry of escapes) {
    const {match,ticket}=begin(entry);
    playUntil(match,m=>threat(m)?.state==='warning');
    const saved=checkpointXenoTrialsV186(ticket.state,match);assert.ok(saved.applied);
    const fixture=createDefaultSave();fixture.xenoTrialsV96=saved.state;
    const context=await open(fixture,{[prefsKey]:JSON.stringify({...defaults,layout:'large',warnings:'contrast'})});
    const name=entry.id.split('-').at(-1);
    const slug=name==='king'?'king-red-xeno':'queen-four-wings-flying';
    const texture='**/assets/openai/sprites/reference-variants-v251/'+slug+'.png*';
    const gate=Promise.withResolvers();
    await page.route(texture,async route=>{await gate.promise;await route.continue();});
    try {
      await Promise.all([page.waitForRequest(texture),xt('restart').click()]);
      const held=await state();
      check(name+' · chargement du point de reprise sans bouton prématuré',
        held.referenceStreamV253.initializing && held.paused && held.tick===match.tick
        && await xt('pause').isDisabled() && await xt('resume-overlay').isHidden());
      await shot(name+'-loading');
    } finally { gate.resolve(); }
    await xt('resume-overlay').waitFor();
    const ready=await state();
    check(name+' · reprise disponible au même instant',
      ready.paused && !ready.referenceStreamV253.initializing && ready.tick===match.tick
      && await xt('resume-overlay').evaluate(el=>document.activeElement===el));
    if(name==='king') await xt('resume-overlay').tap();
    else {
      await pad();
      await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.gamepadV186?.needsNeutral===false);
      await pad([9]);
    }
    await waitPlay();
    if(name!=='king') await pad();
    await xt('threat').waitFor();
    check(name+' · phase visible', (await xt('boss-phase').innerText()).includes('/3'));
    for(const [w,h] of [[844,390],[390,844],[568,320],[320,568],[667,375],[375,667],[1024,768]])await size(w,h,name);
    await context.close();
  }
}
// Restore one native tick before the first kill. Only the image transport
// is intercepted. No health, time, spawn decision or player position is set.
async function reinforcement() {
  const {match,ticket}=begin(escapes[0]);
  let before;
  while (!match.hordeV180.totalKills && match.tick<1800) { before=structuredClone(match);step(match); }
  assert.equal(match.hordeV180.totalKills,1);
  const saved=checkpointXenoTrialsV186(ticket.state,before);assert.ok(saved.applied);
  const fixture=createDefaultSave();fixture.xenoTrialsV96=saved.state;
  const context=await open(fixture),gate=Promise.withResolvers(),requests=[];
  const path='/assets/openai/sprites/reference-variants-v251/robot-xeno-crown.png';
  const retry=xt('resume-overlay');
  const frozen=m=>[m.tick,m.hordeV180.totalKills,m.hordeV180.wave,m.fighters.map(f=>[f.id,f.x,f.y,f.hp])];
  try {
    await page.route('**'+path+'*',async route=>{
      requests.push(route.request().url());
      if(requests.length===1)return route.abort();
      if(requests.length===2)return route.fulfill({contentType:'image/png',
        path:'assets/openai/sprites/reference-variants-v251/robot-xeno-obsidian.png'});
      await gate.promise;
      return route.continue();
    });
    await xt('restart').click();
    await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match?.referenceStreamV253?.loaded.length>0);
    const start=await state();
    if(start.paused&&!start.referenceStreamV253.retryable)await retry.tap();
    const unavailable=()=>page.waitForFunction(()=>
      globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match?.referenceStreamV253?.retryable);
    await unavailable();
    const held=await state();
    check('Arrêt dès l’arrivée du renfort',held.tick===match.tick,{expected:match.tick,actual:held.tick});
    check('Renfort absent · pause et nouvelle tentative',held.paused&&held.hordeV180.totalKills===1
      &&requests.length===1&&await retry.innerText()==='RÉESSAYER LE CHARGEMENT');
    await shot('retry-unavailable');
    await retry.click();await unavailable();
    assert.deepEqual(frozen(await state()),frozen(held));
    check('Image de dimensions invalides · vague conservée',requests.length===2);
    await retry.tap();
    await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match?.referenceStreamV253?.waiting);
    await page.waitForTimeout(300);
    assert.deepEqual(frozen(await state()),frozen(held));
    check('Téléchargement retardé · temps et positions figés',new Set(requests).size===3&&requests.length===3);
    await shot('retry-loading');
    gate.resolve();
    await page.waitForFunction(t=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.tick>t+15,held.tick);
    const restored=await state();
    check('Renfort chargé · même vague et élimination conservée',restored.referenceStreamV253.loaded.includes(path)
      &&!restored.referenceStreamV253.retryable&&restored.hordeV180.wave===held.hordeV180.wave
      &&restored.hordeV180.totalKills===1&&requests.length===3);
    await xt('pause').tap();
    await retry.waitFor();assert.equal(await retry.innerText(),'REPRENDRE');
    await context.close();
  } finally { gate.resolve(); }
}
async function replay() {
  const bytes=JSON.stringify({version:232,replays:[...older.fixtures.map(x=>x.replay),previous.replay]});
  const context=await open(createDefaultSave(),{[replayKey]:bytes});
  await page.locator('[data-xt-exhibitions]').click();
  await page.locator('[data-xt-replay-id][data-compatible]').nth(3).waitFor();
  const blocked=page.locator('[data-compatible=false] [data-xt-replay-play]:disabled');
  check('Trois anciens vols bloqués, une partie compatible',await blocked.count()===3&&await page.locator('[data-compatible=true] [data-xt-replay-play]:enabled').count()===1);
  check('Prévisualisation sans écriture',await page.evaluate(k=>localStorage.getItem(k),replayKey)===bytes);
  await blocked.first().scrollIntoViewIfNeeded();await shot('replay');
  await page.locator('[data-compatible=true] [data-xt-replay-play]').click();
  await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match?.replayV232?.verified);
  check('Lecture terrestre 252 vérifiée',true);
  await context.close();
}
async function sounds() {
  const context = await open(createDefaultSave(),{});
  // Exercise the browser's real decoder and mixer without using speakers.
  const levels = await page.evaluate(async () => {
    const {createXenoReferenceSoundBankV253,XENO_REFERENCE_SOUNDS_V253} =
      await import('/src/xeno-trials-reference-sound-v253.js');
    const {XENO_TRIALS_REFERENCE_VARIANTS_V251} = await import('/src/enemy-reference-variants-v251.js');
    const keys = Object.keys(XENO_REFERENCE_SOUNDS_V253), rate = 48000;
    const audio = new OfflineAudioContext(1,rate*keys.length,rate);
    const bank = createXenoReferenceSoundBankV253();
    bank.warm(audio,XENO_TRIALS_REFERENCE_VARIANTS_V251);
    const deadline = performance.now() + 10000;
    while (bank.view().loaded < keys.length && performance.now()<deadline)
      await new Promise(requestAnimationFrame);
    keys.forEach((key,i) => {
      const source = audio.createBufferSource();
      source.buffer = bank.buffer(key);
      if (!source.buffer) throw new Error('Sample did not decode: '+key);
      source.connect(audio.destination);
      source.start(i);
    });
    const wave = (await audio.startRendering()).getChannelData(0);
    const result = keys.map((key,i) => {
      const samples = wave.subarray(i*rate,(i+1)*rate);
      const peak = samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
      return {key,ms:Math.round(bank.buffer(key).duration*1000),peak:Number(peak.toFixed(3))};
    });
    bank.stop();
    return result;
  });
  check('Six bruitages décodés et rendus par Web Audio',levels.length===6 &&
    levels.every(l=>l.peak>0.01 && l.peak<1 && l.ms>0 && l.ms<=1000),levels);
  await context.close();
}
try {
  for(const job of [controls,bosses,replay,sounds,reinforcement]) if(!process.env.SCENARIO || process.env.SCENARIO===job.name) await job();
  assert.deepEqual(report.errors,[]);
} catch(error) {
  report.failure=error.message;
  console.error(report.errors,report.frames);
  if (page&&!page.isClosed()) await shot('failure');
  throw error;
} finally {
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2));
  await browser.close();
}
