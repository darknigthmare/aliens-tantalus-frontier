// Native menu/input QA. Only a default save is imported through Options.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createDefaultSave } from '../src/save.js';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const out = process.argv[2] || '/workspace/tantalus-inventory/continuation-v252/qa/camera';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
const context = await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'});
const page = await context.newPage();page.setDefaultTimeout(45000);
const report = {checks:[],errors:[],httpErrors:[],fixture:'Default save imported through Options; the actual operation lends the Queen. Native ascent and L input only; no actor, camera or result injection.'};
const check = (name,condition,evidence) => {report.checks.push({name,passed:Boolean(condition),evidence});assert.ok(condition,name);};
page.on('pageerror',error=>report.errors.push(error.message));
page.on('response',response=>{if(response.status()>=400)report.httpErrors.push({url:response.url(),status:response.status()});});
try {
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:4724/',{waitUntil:'domcontentloaded'});
  await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
  if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
  await page.locator('#title-start').click();await page.locator('#title-options').click();
  const save = createDefaultSave();save.needsPlayerCreationV84 = false;
  await page.locator('#save-import').setInputFiles({name:'operation-camera-v252.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
  await page.locator('#nav [data-view="xenotrials"]').click();
  await page.locator('[data-xt-branch="operations"]').click();
  await page.locator('[data-xt-activity="xto252-bioforge-escape-king"]').click();
  await page.locator('[data-xt="search"]').fill('Queen volante');
  await page.locator('[data-xt-fighter="reference-v195-queen-four-wings-flying"]').click();
  await page.locator('[data-xt="confirm-fighters"]').click();await page.locator('[data-xt="start"]').click();
  await page.waitForFunction(()=>{const m=globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match;
    return m&&!m.paused&&!m.presentation.blocksSimulation&&m.fighters.filter(f=>f.hp>0).length===3;});
  await page.locator('[data-xt="canvas"]').focus();
  await page.keyboard.down('Space');await page.waitForTimeout(1000);await page.keyboard.up('Space');
  await page.waitForTimeout(50);await page.keyboard.press('KeyL',{delay:30});
  await page.waitForFunction(()=>{const f=globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.fighters[0];
    return f.attack?.kind==='air-dive-v252'&&f.attack.age>=.48&&f.attack.age<.82;},null,{polling:'raf',timeout:5000});
  const evidence = await page.evaluate(async () => {
    const snapshot=globalThis.__ATF_XENO_TRIALS_V96__.snapshot(),m=snapshot.match;
    const canvas=document.querySelector('[data-xt="canvas"]'),rect=canvas.getBoundingClientRect();
    const hud=canvas.parentElement.querySelector('[data-xt="combat-hud"]').getBoundingClientRect();
    const {getXenoTrialsVisualEnvelopeV119}=await import('/src/xeno-trials-scale-v110.js');
    const {measureXenoTrialsHudTopInsetV252}=await import('/src/xeno-trials-runtime-v96.js');
    const zoom=m.cameraV119.zoom,translateX=500-m.cameraV119.center*zoom,floor=560*.81;
    return {tick:m.tick,attack:m.fighters[0].attack,hudBottom:hud.bottom,inset:measureXenoTrialsHudTopInsetV252(canvas),
      canvas:{left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom},
      actors:m.fighters.filter(f=>f.hp>0).map(f=>{
        const envelope=getXenoTrialsVisualEnvelopeV119(f);
        return {id:f.id,left:rect.left+(envelope.left*zoom+translateX)/1000*rect.width,
          right:rect.left+(envelope.right*zoom+translateX)/1000*rect.width,
          top:rect.top+(floor-envelope.top*zoom)/560*rect.height,
          bottom:rect.top+(floor-envelope.bottom*zoom)/560*rect.height};
      })};
  });
  check('The real Queen is executing the native dive with both mission contacts alive',evidence.attack.kind==='air-dive-v252'&&evidence.actors.length===3,evidence);
  for (const actor of evidence.actors) check(`${actor.id}: complete visual union is visible below the actual HTML HUD`,
    actor.top>=evidence.hudBottom+3&&actor.bottom<=evidence.canvas.bottom+.5
    &&actor.left>=evidence.canvas.left-.5&&actor.right<=evidence.canvas.right+.5,actor);
  await page.screenshot({path:join(out,'queen-high-dive-safe-area.png')});
  check('No browser exception or missing resource',!report.errors.length&&!report.httpErrors.length,{errors:report.errors,httpErrors:report.httpErrors});
  report.status='passed';
} catch(error) {
  report.status='failed';report.failure=error.stack;await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw error;
} finally {
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();
}
