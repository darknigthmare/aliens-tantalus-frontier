// Source-only native UI QA. The declared unlock fixture enters via Options;
// menu and key input drive combat, and runtime inspection stays read-only.
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createDefaultSave} from '../src/save.js';
import {XENO_TRIALS_REFERENCE_VARIANTS_V251 as variants} from '../src/enemy-reference-variants-v251.js';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/node-tools/node_modules/playwright');
const out=process.argv[2]||'/workspace/tantalus-inventory/continuation-v251/qa/trials';
const baseUrl=process.env.BASE_URL||'http://127.0.0.1:4722/';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1366,height:1000},serviceWorkers:'block'});
const page=await context.newPage(); page.setDefaultTimeout(45000);
const report={fixture:'Default save with 22 restored fighters unlocked, imported through Options. Combat uses native menu and key input; runtime observations are read-only.',checks:[],errors:[],httpErrors:[],limitations:['Local Chromium native menu/input journey; no physical controller or exhaustive campaign walkthrough.','Static reconstructed sprites; no complete animation or 1:1 image certification.']};
page.on('pageerror',error=>report.errors.push(error.message));
page.on('response',response=>{if(response.status()>=400)report.httpErrors.push({url:response.url(),status:response.status()});});
const state=()=>page.evaluate(()=>globalThis.__ATF_XENO_TRIALS_V96__?.snapshot());
const check=(name,condition,evidence)=>{report.checks.push({name,passed:Boolean(condition),evidence});assert.ok(condition,name);};
try{
 await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
 await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
 if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
 await page.locator('#title-start').click(); await page.locator('#title-options').click();
 const fixture=createDefaultSave();fixture.needsPlayerCreationV84=false;
 fixture.xenoTrialsV96.unlocked.push(...variants.map(v=>v.id));
 await page.locator('#save-import').setInputFiles({name:'restored-xeno-v251.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
 await page.locator('#nav [data-view="xenotrials"]').click();
 await page.locator('[data-xt-branch="on-demand"]').click();
 await page.locator('[data-xt="form"] [name="factionId"]').selectOption('pursuit');
 await page.locator('[data-xt="form"] [name="opponentId"]').selectOption('runner');
 await page.locator('[data-xt="confirm-target"]').click();
 for(const variant of variants){
  await page.locator('[data-xt="search"]').fill(variant.label);
  check(`Native roster search exposes ${variant.id}`,await page.locator(`[data-xt-fighter="${variant.id}"]`).count()===1);
 }
 await page.locator('[data-xt="search"]').fill('Queen volante');
 await page.screenshot({path:out+'/selection.png'});
 await page.locator('[data-xt-fighter="reference-v195-queen-four-wings-flying"]').click();
 await page.locator('[data-xt="confirm-fighters"]').click();
 await page.locator('[data-xt="form"] [name="stageId"]').selectOption('containment-deck');
 await page.locator('[data-xt="start"]').click();
 await page.waitForFunction(()=>{const m=globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match;return m&&!m.paused&&!m.presentation.blocksSimulation;},null,{timeout:45000});
 await page.locator('[data-xt="canvas"]').focus();
 const before=await state();
 check('The selected four-wing figure enters the actual simulation',before.match.fighters[0].id==='reference-v195-queen-four-wings-flying',before.match.fighters[0]);
 await page.keyboard.down('Space');await page.waitForTimeout(600);await page.keyboard.up('Space');
 const raised=await state();
 check('Native held ascend raises the winged fighter',raised.match.fighters[0].y>before.match.fighters[0].y+40,{before:before.match.fighters[0].y,after:raised.match.fighters[0].y});
 await page.screenshot({path:out+'/queen-airborne.png'});
 await page.keyboard.press('KeyP');await page.waitForTimeout(120);
 const paused=await state();await page.waitForTimeout(250);const frozen=await state();
 check('Native pause freezes the airborne simulation',paused.match.paused&&paused.match.tick===frozen.match.tick);
 await page.screenshot({path:out+'/queen-airborne-paused.png'});
 await page.locator('[data-xt="resume-overlay"]').click();await page.locator('[data-xt="canvas"]').focus();
 await page.keyboard.down('KeyS');await page.waitForTimeout(600);await page.keyboard.up('KeyS');
 const lowered=await state();
 check('Native held descend lowers the flyer',lowered.match.fighters[0].y<raised.match.fighters[0].y-40,{before:raised.match.fighters[0].y,after:lowered.match.fighters[0].y});
 await page.screenshot({path:out+'/queen-low-flight-active.png'});
 await page.keyboard.press('KeyP'); await page.screenshot({path:out+'/queen-low-flight.png'});
 check('No browser exception or HTTP resource failure',!report.errors.length&&!report.httpErrors.length,{errors:report.errors,httpErrors:report.httpErrors});
 report.status='passed';
}catch(error){report.status='failed';report.failure=error.stack;await page.screenshot({path:out+'/failure.png'}).catch(()=>{});throw error;}
finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');await browser.close();}
