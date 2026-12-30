// Chromium, disposable contexts. A hub save remaps reload to T on the keyboard.
// The public QA entry opens the terminal. All subsequent actions use native
// touch or keyboard inputs. Canvas text is observed after the normal draw.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createDefaultSave } from '../src/save.js';
import { defaultKeyBindingsV188 } from '../src/accessibility-v188.js';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = process.argv[2] || '/tmp/qa-xeno-reference-lab-v253';
const specimen = 'pose-v195-robot-xeno-obsidian';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
const report = {specimen, errors:[], runs:[]};
try {
  for (const mobile of [false,true]) {
    const viewport = mobile ? {width:390,height:844} : {width:1366,height:768};
    const context = await browser.newContext({viewport,hasTouch:mobile,deviceScaleFactor:mobile ? 2 : 1,serviceWorkers:'block'});
    const page = await context.newPage();
    page.setDefaultTimeout(45000);
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)report.errors.push(r.url())});
    await page.addInitScript(()=>{
      const draw = CanvasRenderingContext2D.prototype.fillText;
      const lines = globalThis.hudV253 = new Set();
      CanvasRenderingContext2D.prototype.fillText = function(text,...args) {
        const ret = draw.call(this,text,...args);
        if(this.canvas===globalThis.__ATF_BIOFORGE_V80__?.runtime?.canvas && /MUN\.|FRAPPE/.test(text)) lines.add(text);
        return ret;
      };
    });
    const cdp = await context.newCDPSession(page);
    const shot = key=>page.screenshot({path:join(out,viewport.width+'-'+key+'.png')});
    const holdUntil = async (code, condition, target) => {
      if (mobile) {
        const box = await page.locator('[data-bioforge-key="'+code+'"]').boundingBox();
        assert.ok(box);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:box.x+box.width/2,y:box.y+box.height/2}]});
      } else {
        await page.locator('#bioforge-canvas-v80').focus();
        await page.keyboard.down(code);
      }
      try { await page.waitForFunction(condition,target); }
      finally {
        if (mobile) await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        else await page.keyboard.up(code);
      }
    };
    try {
      await page.goto(process.env.BASE_URL||'http://127.0.0.1:4755/',{waitUntil:'domcontentloaded'});
      await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
      if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
      await page.locator('#title-start').click();
      await page.locator('#title-options').click();
      const save = createDefaultSave();
      save.needsPlayerCreationV84 = false;
      save.scene = 'hub';
      Object.assign(save.hub,{deck:2,roomId:'quarantine',positionX:1500,positionY:532});
      save.settings.keyBindingsV188 = {...defaultKeyBindingsV188(),reload:'KeyT'};
      await page.locator('#save-import').setInputFiles({name:'lab.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
      await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
      for (let i=0;i<8;i++) {
        const dialog = page.locator('dialog.content-scene-v188[open]');
        if (await page.locator('.cinematic-v188').count()) await page.keyboard.press('Escape');
        else if (await dialog.count()) await dialog.locator('button').last().click();
        else break;
        await page.waitForTimeout(250);
      }
      await page.evaluate(()=>globalThis.__ATF_BIOFORGE_V80__.open());
      await page.locator('#bioforge-profile-v80').selectOption(specimen);
      await page.locator('#bioforge-start-v80').click();
      const walk = target=>holdUntil('KeyD',x=>globalThis.__ATF_BIOFORGE_V80__.runtime.player.x>=x-5,target);
      for(const x of [335,565,1065]) {
        await walk(x);
        if(mobile) await page.locator('#bioforge-interact-v80').tap();
        else await page.keyboard.press('KeyE');
        await page.waitForTimeout(180);
      }
      await walk(1330);
      await page.waitForFunction(id=>{
        const lab = globalThis.__ATF_BIOFORGE_V80__.runtime;
        return lab.getBioforgeSnapshotV80().phase==='combat' && lab.enemies.some(e=>e.profileId===id && e.alive);
      },specimen);
      await page.waitForFunction(()=>[...globalThis.hudV253].some(t=>t.includes('FRAPPE →')));
      await holdUntil('KeyF',()=>globalThis.__ATF_BIOFORGE_V80__.runtime.player.ammo===0);
      const key = mobile ? 'R' : 'T';
      await page.waitForFunction(key=>[...globalThis.hudV253].some(t=>t.includes('0/12 · '+key+' RECHARGER')),key,{timeout:5000});
      await shot('empty');
      if(mobile) await page.locator('#bioforge-reload-v80').tap();
      else await page.keyboard.press('KeyT');
      await page.waitForFunction(()=>globalThis.__ATF_BIOFORGE_V80__.runtime.player.ammo===12,null,{timeout:12000});
      await holdUntil('KeyF',()=>globalThis.__ATF_BIOFORGE_V80__.runtime.getBioforgeSnapshotV80().kills===1);
      const outcome = await page.evaluate(()=>{
        const r = globalThis.__ATF_BIOFORGE_V80__.runtime;
        const {health,shots,ammoReserve} = r.player;
        return {health,shots,ammoReserve,lines:[...globalThis.hudV253],kills:r.getBioforgeSnapshotV80().kills};
      });
      report.runs.push({viewport,key,...outcome});
      assert.ok(outcome.health>0 && outcome.kills===1 && outcome.ammoReserve===1588 && outcome.shots>12);
      assert.ok(outcome.lines.some(t=>t.includes('RECHARGE…')) && outcome.lines.some(t=>t.includes('MUN. 12/12')));
      console.log(viewport.width,key,outcome.shots,outcome.health);
    } catch (error) {
      await shot('failure');
      console.error(await page.evaluate(()=>[...globalThis.hudV253]));
      throw error;
    } finally { await context.close(); }
  }
  assert.deepEqual(report.errors,[]);
  report.passed = true;
} finally {
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2));
  await browser.close();
}
