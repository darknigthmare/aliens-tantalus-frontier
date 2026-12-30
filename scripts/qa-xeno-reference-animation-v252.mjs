// Source-only Chromium journey: unlock fixture imported through Options.
// Every selection, displacement, pause and abandonment uses native UI/input;
// runtime observations are read-only. Availability is recorded, never inferred.
import { createRequire } from 'node:module';
import { mkdir,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createDefaultSave } from '../src/save.js';
import { XENO_TRIALS_REFERENCE_VARIANTS_V251 as fighters } from '../src/enemy-reference-variants-v251.js';
import { XENO_REFERENCE_ANIMATIONS_V252 as animations } from '../src/xeno-reference-animation-v252.js';

const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/node-tools/node_modules/playwright');
const out=process.argv[2]||'/workspace/tantalus-inventory/continuation-v252/animation/browser';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1366,height:1000},serviceWorkers:'block'});
const page=await context.newPage();page.setDefaultTimeout(45000);
const report={status:'running',availableMotionAtlases:animations.length,checks:[],captures:[],pageErrors:[],httpErrors:[],
  fixture:'Default save with the22reference fighters unlocked, imported through Options in fresh isolated browser storage.',
  limitations:['Automated Chromium journey, not physical-device testing.','Four-pose generated adaptations; no artistic1:1 certification.']};
page.on('pageerror',error=>report.pageErrors.push(error.message));
page.on('response',response=>{if(response.status()>=400)report.httpErrors.push({url:response.url(),status:response.status()});});
const state=()=>page.evaluate(()=>globalThis.__ATF_XENO_TRIALS_V96__?.snapshot());
const check=(name,condition,evidence)=>{report.checks.push({name,passed:Boolean(condition),evidence});assert.ok(condition,name);};
const shot=async name=>{const path=join(out,name+'.png');await page.screenshot({path});report.captures.push(path);};
try{
  assert.ok(animations.length>0,'At least one actual atlas must be available.');
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:4722/',{waitUntil:'domcontentloaded'});
  await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
  if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
  await page.locator('#title-start').click();await page.locator('#title-options').click();
  const fixture=createDefaultSave();fixture.needsPlayerCreationV84=false;fixture.xenoTrialsV96.unlocked.push(...fighters.map(fighter=>fighter.id));
  await page.locator('#save-import').setInputFiles({name:'reference-motion-v252.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
  await page.locator('#nav [data-view="xenotrials"]').click();
  for(const [index,row] of animations.entries()){
    const fighter=fighters.find(entry=>entry.profileId===row.profileId);assert.ok(fighter);
    await page.locator('[data-xt-branch="on-demand"]').click();
    await page.locator('[data-xt="form"] [name="factionId"]').selectOption('pursuit');
    await page.locator('[data-xt="form"] [name="opponentId"]').selectOption('runner');
    await page.locator('[data-xt="confirm-target"]').click();
    await page.locator('[data-xt="search"]').fill(fighter.label);
    await page.locator(`[data-xt-fighter="${fighter.id}"]`).click();
    await page.locator('[data-xt="confirm-fighters"]').click();
    await page.locator('[data-xt="form"] [name="stageId"]').selectOption('containment-deck');
    await page.locator('[data-xt="start"]').click();
    for(let attempts=0;attempts<3;attempts++){
      await page.waitForTimeout(150);
      const skip=page.locator('[data-xt="skip-sequence"]');if(await skip.isVisible())await skip.click();
    }
    await page.waitForFunction(()=>{const m=globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match;return m&&!m.paused&&!m.presentation.blocksSimulation;});
    const initial=await state(),seen=new Set();await page.locator('[data-xt="canvas"]').focus();
    const observe=async()=>{
      const s=await state(),receipt=s.match.rigViewsV154.find(view=>view.side==='player')?.referenceMotionV252;
      if(receipt){assert.equal(receipt.path,row.path);assert.equal(receipt.profileId,row.profileId);seen.add(receipt.frameId);}
      return s;
    };
    for(const code of ['KeyD','KeyA']){
      await page.keyboard.down(code);
      try{for(let sample=0;sample<32;sample++){await page.waitForTimeout(50);await observe();}}
      finally{await page.keyboard.up(code);}
    }
    check(row.slug+': four actual cells appear through native movement or wingbeat',seen.size===4,{frames:[...seen]});
    const active=await observe();check(row.slug+': native simulation advanced',active.match.tick>initial.match.tick&&active.match.fighters[0].id===fighter.id);
    if(index===0||['quadruped','servo-quadruped','servo','biped','flight'].includes(row.kind))await shot(row.slug+'-active');
    await page.keyboard.press('KeyP');await page.waitForTimeout(80);const paused=await state();
    await page.waitForTimeout(200);const frozen=await state();
    check(row.slug+': pause freezes the actual tick and pose',paused.match.paused&&paused.match.tick===frozen.match.tick
      &&JSON.stringify(paused.match.rigViewsV154)===JSON.stringify(frozen.match.rigViewsV154));
    await page.locator('[data-xt="abandon-overlay"]').click();
    await page.waitForFunction(()=>globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match===null);
    await page.locator('[data-xt="branch-return"]').click();
  }
  check('No browser exception or missing HTTP resource',!report.pageErrors.length&&!report.httpErrors.length,{pageErrors:report.pageErrors,httpErrors:report.httpErrors});
  report.status='passed';
}catch(error){report.status='failed';report.failure=error.stack;await shot('failure').catch(()=>{});throw error;}
finally{await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
