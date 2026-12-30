// Source-only native menu journey. The default save enters via Options; no
// fighters are unlocked or placed through an engine/debug mutation.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createDefaultSave } from '../src/save.js';
import { XENO_TRIALS_REFERENCE_VARIANTS_V251 as variants } from '../src/enemy-reference-variants-v251.js';
import { XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252 as operations } from '../src/xeno-trials-reference-escape-v252.js';
import { XENO_TRIALS_REFERENCE_ROUTES_V253 as routes, getXenoTrialsReferencePatrolV253 } from '../src/xeno-trials-reference-routes-v253.js';
import { getXenoTrialsOperationViewV188 } from '../src/xeno-trials-operations-v188.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/node-tools/node_modules/playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:4724/';
const allRoutes=process.argv[2]==='--routes';
const out=allRoutes?(process.argv[3]||'/tmp/atf-bioforge-routes-v253'):(process.argv[2]||'/workspace/tantalus-inventory/continuation-v252/qa/mission');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const report={checks:[],errors:[],httpErrors:[],fixture:'Default save imported via Options, with its ordinary three starters. The reference mission lends its specimen; no unlock or engine actor is injected.',
 victories:[],limitations:[allRoutes?'Chromium keyboard play on the eight BIOFORGE operations. One loaned specimen per mission.':'Chromium keyboard play through King Red, a Queen checkpoint and three native dive controls.','No physical controller or phone.']};
const check=(name,condition,evidence)=>{report.checks.push({name,passed:Boolean(condition),evidence});assert.ok(condition,name);};
let activePage=null;
async function heldDirection(page,held,wanted){
 if(held===wanted)return held;
 if(held)await page.keyboard.up(held);
 if(wanted)await page.keyboard.down(wanted);
 return wanted;
}
async function completeMission(page,entry,finale){
 const targets=[];
 const state=()=>page.evaluate(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot());
 let s=await state(),held='',interacting=false,attack=0,lastAttack=-1000;
 await page.locator('[data-xt="canvas"]').focus();
 if(s.match.paused){await page.keyboard.press('KeyP');await page.waitForTimeout(100);}
 const deadline=Date.now()+Math.max(180000,entry.roundSeconds*2000);
 while(Date.now()<deadline){
  s=await state();const m=s.match;
  if(m?.result)break;
  if(!m||m.paused||m.presentation?.blocksSimulation){await page.waitForTimeout(80);continue;}
  const own=m.fighters[0],body=getXenoTrialsBodyBoundsV105(own);
  const living=m.fighters.slice(1).filter(f=>f.hp>0).sort((a,b)=>Math.abs(a.x-own.x)-Math.abs(b.x-own.x));
  if(living.length){
   if(interacting){await page.keyboard.up('KeyE');interacting=false;}
   const target=living[0],enemy=getXenoTrialsBodyBoundsV105(target),direction=enemy.center>=body.center?1:-1;
   const gap=Math.max(0,getXenoTrialsBodyGapV105(own,target,direction));
   held=await heldDirection(page,held,gap>12?(direction>0?'ArrowRight':'ArrowLeft'):'');
   if(!own.attack&&own.stun<=0&&own.stamina>16&&gap<145&&m.tick-lastAttack>=22){
    const key=target.y>0?'KeyU':['KeyK','KeyJ','KeyL','KeyJ'][attack++%4];
    await page.keyboard.press(key==='KeyL'&&own.specialCooldown>0?'KeyJ':key,{delay:36});lastAttack=m.tick;
   }
  }else{
   // Follow moving capsules and the current delivery point as well as fixed terminals.
   const objective=getXenoTrialsOperationViewV188(m)?.target;
   if(objective&&targets.at(-1)?.label!==objective.label)targets.push({tick:m.tick,label:objective.label});
   held=await heldDirection(page,held,objective&&Math.abs(body.center-objective.x)>Math.min(38,objective.radius/2)?(objective.x>body.center?'ArrowRight':'ArrowLeft'):'');
   if(Boolean(objective)!==interacting){interacting=Boolean(objective);await page.keyboard[interacting?'down':'up']('KeyE');}
  }
  await page.waitForTimeout(27);
 }
 if(held)await page.keyboard.up(held);if(interacting)await page.keyboard.up('KeyE');
 s=await state();check(`${finale}: keyboard combat and physical objectives complete the mission`,s.match?.result?.winner==='player'
  &&s.match.result.reason==='operation-complete'&&s.match.operationV188.completed.every(Boolean),s.match?.result);
 const victory={id:entry.id,tick:s.match.tick,hp:s.match.fighters[0].hp,targets,reward:entry.reward};
 await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().progress.pending===null);
 s=await state();check(`${finale}: native settlement records the mission and its one reward`,s.progress.modesV119.operationsCleared.includes(entry.id)
  &&s.progress.ledger.length===1&&s.progress.ledger[0].modeReward.bonus===entry.reward&&s.progress.unlocked.length===3,s.progress.ledger[0]);
 await page.screenshot({path:join(out,`${finale}-completed.png`)});
 const credits=s.progress.credits;
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#title-start').click();await page.locator('#title-options').click();await page.locator('#nav [data-view="xenotrials"]').click();
 s=await state();check(`${finale}: a real reload preserves the paid result without paying twice`,s.progress.credits===credits&&s.progress.ledger.length===1&&s.progress.pending===null);
 report.victories.push(victory);
 console.log(entry.id,victory.tick,'ticks,',victory.hp,'HP');
}
try{
 for(const entry of allRoutes?[...routes,...operations]:operations){
  const finale=entry.id.replace(/^xto25[23]-bioforge-(?:escape-)?/,'');
  const context=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'}),page=await context.newPage();activePage=page;
  page.setDefaultTimeout(45000);page.on('pageerror',error=>report.errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400)report.httpErrors.push({url:response.url(),status:response.status()});});
  const state=()=>page.evaluate(()=>globalThis.__ATF_XENO_TRIALS_V96__?.snapshot());
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
  if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
  await page.locator('#title-start').click();await page.locator('#title-options').click();
  const save=createDefaultSave();save.needsPlayerCreationV84=false;
  await page.locator('#save-import').setInputFiles({name:'reference-escape-v252.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
  await page.locator('#nav [data-view="xenotrials"]').click();
  await page.locator('[data-xt-branch="operations"]').click();
  if(allRoutes){
   await page.locator('[data-xt="bioforge-filter"]').click();
   check(`${finale}: BIOFORGE menu contains exactly eight operations`,await page.locator('[data-xt-activity^="xto"]').count()===8);
  }
  check(`${finale}: both mission cards are native operations`,await page.locator('[data-xt-activity^="xto252-bioforge-escape-"]').count()===2);
  await page.locator(`[data-xt-activity="${entry.id}"]`).click();
  if(finale==='king')for(const variant of variants){
   await page.locator('[data-xt="search"]').fill(variant.label);
   const loan=page.locator('article.xt-fighter').filter({has:page.locator(`[data-xt-fighter="${variant.id}"]`)});
   check(`${variant.id}: real menu offers the authored loan`,(await loan.innerText()).includes('PRÊT MIRE'));
  }
  await page.locator('[data-xt="search"]').fill('Obsidienne');
  const card=page.locator('article.xt-fighter').filter({has:page.locator('[data-xt-fighter="reference-v195-robot-xeno-obsidian"]')});
  check(`${finale}: locked specimen has its explicit temporary-loan badge`,(await card.innerText()).includes('PRÊT MIRE'));
  await page.locator('[data-xt-fighter="reference-v195-robot-xeno-obsidian"]').click();
  await page.locator('[data-xt="confirm-fighters"]').click();await page.locator('[data-xt="start"]').click();
  await page.waitForFunction(()=>{const s=globalThis.__ATF_XENO_TRIALS_V96__?.snapshot();return s?.match&&!s.match.presentation.blocksSimulation&&s.match.tick>=120;},null,{timeout:45000});
  let s=await state();
  const patrol=getXenoTrialsReferencePatrolV253(entry.hordeProtocolId);
  check(`${finale}: correct specimen, physical operation and enemies entered the real simulation`,s.match.fighters[0].id==='reference-v195-robot-xeno-obsidian'
   &&s.match.operationV188.operationId===entry.id&&s.match.fighters.length>1
   &&s.match.fighters.slice(1).every(f=>patrol?patrol.waves[0].opponentIds.includes(f.id):f.id.includes('robot-xeno-')),s.match.fighters.map(f=>({id:f.id,x:f.x,hp:f.hp})));
  check(`${finale}: the save still owns only its normal starters`,s.progress.unlocked.length===3&&s.progress.credits===150);
  const orders=await page.locator('[data-xt="operation-instruction"]').innerText();
  check(`${finale}: mission HUD displays its orders`,patrol?orders.trim().length>0:orders.includes('NEUTRALISEZ LES CONTACTS'),orders);
  await page.screenshot({path:join(out,`${finale}-native-mission.png`)});
  await page.locator('[data-xt="canvas"]').focus();await page.keyboard.press('KeyP');
  await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.paused);
  s=await state();const frozen=s.match.tick;await page.waitForTimeout(200);
  check(`${finale}: native pause freezes the actual operation`,(await state()).match.tick===frozen);
  const pending=s.progress.pending,checkpoint=pending?.checkpointV186;
  check(`${finale}: the native session produced a real persisted checkpoint`,Boolean(checkpoint&&checkpoint.tick>0),checkpoint&&{tick:checkpoint.tick,operation:checkpoint.snapshot.operationV188.operationId});
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#title-start').click();await page.locator('#title-options').click();await page.locator('#nav [data-view="xenotrials"]').click();
  s=await state();check(`${finale}: reload preserves loan ticket and mission checkpoint`,s.progress.pending?.config.playerId==='reference-v195-robot-xeno-obsidian'
   &&s.progress.pending.checkpointV186.snapshot.operationV188.operationId===entry.id&&s.progress.unlocked.length===3);
  await page.locator('[data-xt="restart"]').click();
  await page.waitForFunction(()=>Boolean(globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match));
  s=await state();check(`${finale}: native resume restores the same authored operation`,s.match.operationV188.operationId===entry.id&&s.match.tick>=checkpoint.tick);
  await page.screenshot({path:join(out,`${finale}-resumed-mission.png`)});
  if(allRoutes||finale==='king')await completeMission(page,entry,finale);
  await context.close();
 }
 if(allRoutes)check('one keyboard victory per route',report.victories.length===8&&new Set(report.victories.map(v=>v.id)).size===8);
 else for(const variant of variants.filter(entry=>entry.locomotion==='flying')){
  const context=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'}),page=await context.newPage();activePage=page;page.setDefaultTimeout(45000);
  page.on('pageerror',error=>report.errors.push(error.message));page.on('response',response=>{if(response.status()>=400)report.httpErrors.push({url:response.url(),status:response.status()});});
  const state=()=>page.evaluate(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot());
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
  if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
  await page.locator('#title-start').click();await page.locator('#title-options').click();
  const save=createDefaultSave();save.needsPlayerCreationV84=false;
  await page.locator('#save-import').setInputFiles({name:'reference-dive-v252.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();await page.locator('#nav [data-view="xenotrials"]').click();
  await page.locator('[data-xt-branch="operations"]').click();await page.locator('[data-xt-activity="xto252-bioforge-escape-king"]').click();
  await page.locator('[data-xt="search"]').fill(variant.label);await page.locator(`[data-xt-fighter="${variant.id}"]`).click();
  await page.locator('[data-xt="confirm-fighters"]').click();await page.locator('[data-xt="start"]').click();
  await page.waitForFunction(()=>{const m=globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match;return m&&!m.presentation.blocksSimulation&&!m.paused;});
  await page.locator('[data-xt="canvas"]').focus();let held='',s=await state();
  const deadline=Date.now()+15000;
  while(Date.now()<deadline){
   s=await state();const own=s.match.fighters[0],target=s.match.fighters.slice(1).filter(f=>f.hp>0).sort((a,b)=>Math.abs(a.x-own.x)-Math.abs(b.x-own.x))[0];
   assert.ok(target);const direction=target.x>=own.x?1:-1,gap=Math.max(0,getXenoTrialsBodyGapV105(own,target,direction));
   // Start the pause trial outside the coordinated robots' strike range.
   // Their actual blows interrupt dives, including between two browser reads.
   if(gap<220)break;
   held=await heldDirection(page,held,direction>0?'ArrowRight':'ArrowLeft');await page.waitForTimeout(45);
  }
  held=await heldDirection(page,held,'');await page.keyboard.press('Space',{delay:200});await page.waitForTimeout(40);
  await page.waitForFunction(()=>{const f=globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.fighters[0];return f.stun===0&&!f.attack;});
  const before=await state();await page.keyboard.press('KeyL',{delay:30});
  await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.fighters[0].attack?.kind==='air-dive-v252',null,{timeout:3000});
  await page.keyboard.press('KeyP');await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.paused);
  s=await state();const dive=s.match.fighters[0].attack;
  check(`${variant.id}: native L starts its authored dive`,s.match.fighters[0].stats.specials===before.match.fighters[0].stats.specials+1,{attack:dive,stamina:s.match.fighters[0].stamina,cooldown:s.match.fighters[0].specialCooldown});
  const paused=s;await page.waitForTimeout(180);s=await state();check(`${variant.id}: pause freezes a real dive`,paused.match.fighters[0].attack?.kind==='air-dive-v252'
   &&s.match.tick===paused.match.tick&&s.match.fighters[0].attack?.age===paused.match.fighters[0].attack?.age,{kind:paused.match.fighters[0].attack?.kind,age:paused.match.fighters[0].attack?.age,tick:paused.match.tick});
  await page.locator('[data-xt="resume-overlay"]').click();await page.screenshot({path:join(out,`${variant.id}-dive.png`)});await page.waitForTimeout(2100);s=await state();
  check(`${variant.id}: dive recovers and leaves the ordinary unlocks intact`,s.match.fighters[0].attack?.kind!=='air-dive-v252'&&s.progress.unlocked.length===3);
  await context.close();
 }
 check('no page exception or missing HTTP resource',!report.errors.length&&!report.httpErrors.length,{errors:report.errors,httpErrors:report.httpErrors});
 report.status='passed';
}catch(error){report.status='failed';report.failure=error.stack;await activePage?.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw error;}
finally{await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
