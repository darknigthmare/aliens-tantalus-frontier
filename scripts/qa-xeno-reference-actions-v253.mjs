import { createRequire } from 'node:module';
import { mkdir,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createDefaultSave } from '../src/save.js';
import { XENO_TRIALS_REFERENCE_VARIANTS_V251 as fighters } from '../src/enemy-reference-variants-v251.js';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = process.argv[2] || '/tmp/qa-xeno-actions';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
const page = await browser.newPage({viewport:{width:1366,height:900},serviceWorkers:'block'});
page.setDefaultTimeout(20000);
const errors = [], report = {errors,subjects:[],layouts:[]};
page.on('pageerror',e => errors.push(e.message));
page.on('response',r => { if (r.status()>=400) errors.push(r.url()+' '+r.status()); });
const shot = name => page.screenshot({path:join(out,name+'.png')});
try {
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:4755/',{waitUntil:'domcontentloaded'});
  await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
  if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
  await page.locator('#title-start').click();
  await page.locator('#title-options').click();
  const fixture = createDefaultSave(); fixture.needsPlayerCreationV84 = false;
  fixture.xenoTrialsV96.unlocked.push(...fighters.map(f => f.id));
  await page.locator('#save-import').setInputFiles({name:'inspection.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();
  await page.locator('#nav [data-view="xenotrials"]').click();
  await page.locator('[data-xt-branch="on-demand"]').click();
  await page.locator('[data-xt="form"] [name="factionId"]').selectOption('pursuit');
  await page.locator('[data-xt="form"] [name="opponentId"]').selectOption('runner');
  await page.locator('[data-xt="confirm-target"]').click();
  const first = fighters.find(f => f.id.endsWith('king-red-xeno'));
  await page.locator('[data-xt="search"]').fill(first.label);
  await page.locator('[data-xt-fighter="'+first.id+'"]').click();
  const article = page.locator('figure[data-slot=player]');
  await article.locator('summary').click();
  await article.locator('[data-xt-compare]').click();
  const dialog = page.locator('dialog.xt-inspection-v253');
  await dialog.waitFor();
  assert.equal(await dialog.locator('[data-subject] option').count(),22);
  for (const f of fighters) {
    await dialog.locator('[data-subject]').selectOption(f.profileId);
    await page.waitForFunction(() => {
      const t = document.querySelector('.xt-inspection-v253 [role=status]')?.textContent;
      return t && !/Lecture|Loading/.test(t);
    });
    const data = await dialog.evaluate(async (node,id) => {
      const {XENO_REFERENCE_ACTIONS_V253:sheets} = await import('/src/xeno-reference-actions-v253.js');
      const sheet = sheets.find(s => s.profileId === id);
      const canvas = node.querySelectorAll('canvas')[1], scan = canvas.getContext('2d',{willReadFrequently:true});
      const box = (arr,w,h) => {
        let left=w,top=h,right=0,bottom=0,pixels=0;
        for (let i=3;i<arr.length;i+=4) if (arr[i]) {
          const j=i>>2, x=j%w, y=Math.floor(j/w);
          left=Math.min(x,left);top=Math.min(y,top);right=Math.max(x+1,right);bottom=Math.max(y+1,bottom);pixels++;
        }
        return {pad:[left,top,w-right,h-bottom],pixels};
      };
      const img = new Image();img.src=sheet.path;await img.decode();
      const raw=document.createElement('canvas');raw.width=img.width;raw.height=img.height;
      const ctx=raw.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
      const cells=[];
      for (const frame of sheet.frames) {
        const [x,y,w,h]=frame.rect,rgba=ctx.getImageData(x,y,w,h).data;
        const hash=await crypto.subtle.digest('SHA-256',rgba);
        cells.push({id:frame.id,...box(rgba,w,h),hash:Array.from(new Uint8Array(hash)).join('-')});
      }
      const views=[];
      for(let i=0;i<16;i++){
        views.push(box(scan.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height));
        node.querySelector('[data-next]').click();
      }
      const {ENEMY_REFERENCE_VARIANTS_V251:profiles}=await import('/src/enemy-reference-variants-v251.js');
      const {XENO_REFERENCE_ANIMATIONS_V252:motion}=await import('/src/xeno-reference-animation-v252.js');
      const art=profiles.find(p=>p.id===id),walk=motion.find(m=>m.profileId===id);
      const native=node.querySelector('[data-pixels]'),base=node.querySelector('canvas');
      native.click();
      const matches=async (target,resource,rect)=>{
        if(img.getAttribute('src')!==resource.path){
          img.src=resource.path;await img.decode();
          raw.width=img.width;raw.height=img.height;ctx.drawImage(img,0,0);
        }
        const [x,y,w,h]=rect;
        if(target.width!==w||target.height!==h||target.clientWidth!==w||target.clientHeight!==h)return false;
        const actual=target.getContext('2d').getImageData(0,0,w,h).data,expected=ctx.getImageData(x,y,w,h).data;
        return actual.every((byte,i)=>byte===expected[i]);
      };
      const exact=[await matches(base,art,[0,0,art.sourceWidth,art.sourceHeight])];
      for(let i=0;i<16;i++){
        const n=Number(node.querySelector('output').textContent.split('/')[0])-1;
        const src=n<4?walk:sheet;
        exact.push(await matches(canvas,src,src.frames[n<4?n:n-4].rect));
        node.querySelector('[data-next]').click();
      }
      native.click();
      const titles=Array.from(node.querySelectorAll('h3'),e=>e.textContent);
      return {id,status:node.querySelector('[role=status]').textContent,cells,views,titles,nativeMatches:exact.filter(Boolean).length};
    },f.profileId);
    report.subjects.push(data);
    assert.ok(!/indisponible|unavailable/i.test(data.status),data.id);
    assert.equal(data.nativeMatches,17,data.id);
    assert.deepEqual(data.titles,['Pose de base','Attaque · 3/4']);
    assert.ok(data.views.every(v=>v.pixels>1500 && Math.min(...v.pad)>=4),data.id+' clipped on inspection');
    assert.equal(new Set(data.cells.map(c=>c.hash)).size,12,data.id);
    assert.ok(data.cells.every(c=>c.pixels>3500 && c.pad.every(n=>n>=4 && n<=6)),data.id+' alpha boundary');
    if (/queen-four|amethyst|xeno-hri|king-red|flying-crown|albino|xeno-elephant/.test(f.id)) await shot(f.id);
  }
  for(const [width,height] of [[390,844],[844,390],[1024,768]]) {
    await page.setViewportSize({width,height});
    await dialog.locator('input').focus(); await page.keyboard.press('End');
    const layout = await dialog.evaluate(node => ({w:node.clientWidth,scroll:node.scrollWidth,
      zoom:node.querySelector('input').value, overflow:[...node.querySelectorAll('canvas')].every(c=>c.width>0 && c.clientWidth>c.parentElement.clientWidth*2)}));
    report.layouts.push({width,height,...layout});
    await shot('zoom-'+width);
    assert.ok(layout.w+2>=layout.scroll && layout.zoom==='3' && layout.overflow,JSON.stringify(layout));
    await dialog.locator('canvas').first().evaluate(c=>c.parentElement.scrollTo(40,30));
    await page.waitForFunction(()=>[...document.querySelectorAll('.xt-inspection-v253 canvas')].every(c=>
      c.parentElement.scrollLeft===40 && c.parentElement.scrollTop===30));
    if(width===390) {
      await dialog.locator('[data-pixels]').click();await shot('native-'+width);
      await dialog.locator('[data-pixels]').click();await dialog.locator('input').focus();
    }
    await page.keyboard.press('Home');
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.equal(await page.locator('[data-xt-compare]:focus').count(),1);
  assert.deepEqual(errors,[]);
  report.pass = true;
  console.log('Checked',report.subjects.length,'subjects,',report.subjects.length*12,'action frames and',report.layouts.length,'zoom layouts');
} catch (e) { await shot('failure'); throw e; }
finally { await writeFile(join(out,'actions.json'),JSON.stringify(report,null,2)+'\n'); await browser.close(); }
