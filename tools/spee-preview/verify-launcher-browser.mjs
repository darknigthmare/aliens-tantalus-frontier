// Point BASE_URL at the root of the common build (not /uscm/).
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/launcher');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({locale:'fr-FR',hasTouch:true,viewport:{width:1440,height:900}});
const errors=[],requests=[],results={};
const origin=process.env.BASE_URL||'http://127.0.0.1:4173/';
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('request',r=>requests.push(new URL(r.url()).pathname));
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:92});console.log(label);};
page.setDefaultTimeout(95000);
try{
 await page.addInitScript(()=>{
  const gp={mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  window.push=n=>gp.buttons[n].pressed=true;window.lift=n=>gp.buttons[n].pressed=false;
  Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
  window.audioStates=[];
  const base=window.AudioContext;
  if(base)window.AudioContext=class extends base{
   constructor(...args){super(...args);window.audioStates.push(this);}
  };
  if(location.pathname==='/')localStorage.setItem('test-isolation','A');
 });
 const drawn=()=>page.waitForFunction(()=>document.querySelectorAll('.launcher-art img.is-ready').length===2&&
  [...document.querySelectorAll('.launcher-art img')].every(i=>i.naturalWidth>1000&&getComputedStyle(i).opacity==='1'));
 await page.goto(new URL('/?lang=fr',origin).href);
 await drawn();
 assert.ok(!requests.some(r=>/game-main|game\.html|app\.js|intro-boot|\.glb|[Tt]hree\./.test(r)));
 const initial=await page.evaluate(()=>Object.entries(localStorage));
 await shot('01-entree');
 await page.keyboard.press('ArrowRight');await page.waitForSelector('#launch-uscm:focus');
 await page.keyboard.press('Home');await page.waitForSelector('#launch-tantalus:focus');
 await page.keyboard.press('End');
 await page.waitForSelector('#launch-uscm:focus-visible');await shot('02-clavier');
 await page.locator('#launcher-audio').tap();
 await page.waitForFunction(()=>window.audioStates.length===1&&window.audioStates[0].state==='running');
 await page.locator('#launcher-audio').tap();
 await page.waitForFunction(()=>window.audioStates[0].state==='suspended');
 await page.selectOption('#launcher-language','en');
 await page.reload();await drawn();
 assert.equal(await page.getAttribute('html','lang'),'en');
 assert.equal(new URL(page.url()).searchParams.get('lang'),'en');
 await page.mouse.move(110,125);await page.waitForSelector('#launch-tantalus.is-selected');
 await shot('03-souris-en');
 await page.mouse.move(3,3);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.reload();await drawn();
 await page.waitForFunction(()=>document.querySelector('.launcher-art canvas')===null);
 for(const [width,height] of [[1366,768],[1024,768],[768,1024],[820,1180],[854,393],[412,915],[360,640],[320,518],[512,512],[1680,720]]){
  await page.setViewportSize({width,height});
  const data=await page.evaluate(()=>{
   const root=document.documentElement;
   const targets=[...document.querySelectorAll('.launcher-game')].map(a=>{
    const rect=a.querySelector('.launcher-action').getBoundingClientRect();
    return {link:a.getAttribute('href'),top:rect.top,bottom:rect.bottom,
     click:a.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))};
   });
   return {w:root.scrollWidth,h:root.scrollHeight,targets};
  });
  assert.equal(data.targets.length,2);
  assert.ok(data.w<=width&&data.h<=height,JSON.stringify({width,height,...data}));
  assert.ok(data.targets.every(t=>t.click&&t.top>=0&&t.bottom<=height));
  results[width]=data;
  if([1366,768,854,360,320].includes(width))await shot('04-'+width);
 }
 assert.deepEqual(initial,await page.evaluate(()=>Object.entries(localStorage)));
 await page.setViewportSize({width:1024,height:690});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>window.push(15));await page.waitForSelector('#launch-uscm:focus');await page.evaluate(()=>window.lift(15));
 await page.evaluate(()=>window.push(0));await page.waitForURL(/\/uscm\/game\.html\?lang=en/);
 await page.waitForSelector('[data-radio-start],[data-open-pool]');
 if(await page.locator('[data-radio-start]').count())await page.locator('[data-radio-skip]').click();
 await page.waitForSelector('[data-open-pool]');await shot('05-uscm');
 await page.locator('[data-game-launcher-return]').click();
 await page.waitForURL(/\/\?lang=en/);await drawn();
 assert.equal(await page.getAttribute('html','lang'),'en');
 await page.selectOption('#launcher-language','fr');
 const after=requests.length;
 await page.locator('#launch-tantalus').tap();await page.waitForURL(/\/tantalus\/#lang=fr/);
 await page.waitForSelector('#intro-v188',{state:'attached'});
 await page.waitForFunction(()=>[...document.scripts].some(s=>s.src.endsWith('/src/app.js')));
 // Since the title menu owns the link, finish the intro and enter the
 // menu once, following the same route as the standalone Tantalus test.
 await page.waitForSelector('#intro-v188',{state:'detached'});
 await page.waitForFunction(()=>window.__ATF_V61__?.snapshot().state==='idle'||window.__ATF_V61__?.snapshot().state==='menu');
 if(await page.evaluate(()=>window.__ATF_V61__.snapshot().state==='idle'))await page.keyboard.press('Enter');
 await page.waitForSelector('#title-menu [data-game-launcher-return]');
 assert.equal(await page.locator('[data-game-launcher-return]').count(),1);
 assert.equal(await page.locator('#game-launcher').count(),0);
 assert.ok(!requests.slice(after).some(r=>/game-main|game\.html|\.glb/.test(r)));
 await shot('06-tantalus');
 await page.locator('[data-game-launcher-return]').click();
 await page.waitForURL(/\/\?lang=fr/);await drawn();
 assert.equal(await page.evaluate(()=>localStorage.getItem('test-isolation')),'A');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'launcher.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
