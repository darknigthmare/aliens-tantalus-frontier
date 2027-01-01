// The same SpaceFlight, SpaceView and drawing chain used by game.html. Dates
// select natural systems. No weather or actor state is overridden in this test.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/planet-weather');
const src=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/');
const levels=(process.env.LEVELS??'0,1,2').split(',').map(Number),wanted=process.env.SHOTS?.split(',');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:896,height:512}}),errors=[],checks={};
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
page.on('console',e=>{if(e.type()==='warning')console.warn(e.text());if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(180000);
try{
 await page.addInitScript(()=>{
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,shake:false,music:0}));
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});
 });
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.locator('[data-open-horizon]').click();
 const mounted=()=>page.waitForFunction(()=>{
  const g=window.__SPEE_QA.G;return g.mode==='space'&&g.space&&!g.fadeBusy;
 },null,{polling:100});
 await mounted();
 const live=await page.evaluate(async base=>{
  window.holdDraw=true;
  const q=window.__SPEE_QA,{scene,renderer:r,G}=q;
  const load=name=>import(/* @vite-ignore */ '/@fs/'+base.replace(/^\//,'')+name);
  const {createSpaceFlight}=await load('game/space-flight.mjs');
  const atlas=G.space.atlas;
  q.opt.adaptive=0;q.opt.temporal=false;r.info.autoReset=false;
  r.setPixelRatio(1);r.setSize(896,512,false);
  window.begin=async options=>{
   if(options){
    const fixture=createSpaceFlight({atlas,systemId:'sol',...options});
    const flight=fixture.checkpoint();fixture.dispose();
    await q.horizon.start(null,{flight});
   }
   window.sim=G.space;window.weatherView=G.view;
  };
  window.atmosphereOption=value=>{
   q.optionsScreen(q.hide);
   const fields=[...document.querySelectorAll('label.field')];
   const select=fields.find(el=>el.textContent.includes('météo planétaire'))?.querySelector('select');
   if(!select)throw Error('Missing atmospheric option');
   select.selectedIndex=value?0:1;select.dispatchEvent(new Event('change'));
   q.hide();
  };
  await begin();
  window.advance=(n,input={})=>{for(let i=0;i<n;i++)sim.step(.1,input);};
  window.command=(name,value)=>{
   const response=q.horizon.submit(name,value);
   if(!response.ok)throw Error(name+' '+response.reason);
  };
  window.drawWeather=async(level,calm=false,atmosphere=true,compare=false)=>{
   q.opt.calm=calm;q.opt.quality=level;q.budget.configure(level,1,0);r.info.reset();
   q.opt.shake=!calm;
   if(q.opt.atmosphere!==atmosphere){
    atmosphereOption(atmosphere);r.setPixelRatio(1);r.setSize(896,512,false);
   }
   G.time+=.1;
   q.horizon.display(.016,true);
   const f=weatherView.frame;
   for(let i=0;i<320&&weatherView.stats().tiles.pending;i++){
    await new Promise(resolve=>setTimeout(resolve,12));
    weatherView.stage.tiles.update(f);
   }
   q.draw();
   const sky=weatherView.stage.sky,stats=sky.stats(),gl=r.getContext();
   const picture=r.domElement.toDataURL('image/jpeg',.974).split(',')[1];
   const draws=r.info.render.calls;
   let changed=0,energy=0;
   if(compare){
    const sheet=sky.root.getObjectByName('orbital-precipitation');
    const before=new Uint8Array(896*512*4),after=new Uint8Array(before.length);
    gl.readPixels(0,0,896,512,gl.RGBA,gl.UNSIGNED_BYTE,before);
    if(sheet?.visible){
     sheet.visible=false;q.draw();
     gl.readPixels(0,0,896,512,gl.RGBA,gl.UNSIGNED_BYTE,after);sheet.visible=true;q.draw();
     for(let i=0;i<before.length;i+=4){
      const diff=Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2]);
      energy+=diff;changed+=diff>5;
     }
    }
   }
   return {picture,draws,changed,energy,sky:stats,visibilityM:f.air.visibilityM,
    mode:sim.s.mode,body:f.body.id,role:f.role,stamp:f.stamp,height:f.heightM,lat:f.lat,lon:f.lon,
    report:document.querySelector('#space-ui .factor').textContent,
    width:gl.drawingBufferWidth,heightPx:gl.drawingBufferHeight,activeFog:!!scene.fog,pending:weatherView.stats().tiles.pending,sun:f.sun.y,failures:weatherView.stats().tiles.failures,glError:gl.getError()};
  };
  return G.mode==='space'&&G.space.body.id==='earth'&&G.view.frame.body.id==='earth';
 },src);
 assert.equal(live,true);
 const run=fn=>page.evaluate(fn);
 async function shot(name,level=0,opts={}){
  const key=name+'-'+level;
  const {picture,...state}=await page.evaluate(p=>drawWeather(...p),[level,!!opts.calm,opts.atmosphere??true,!!opts.compare]);
  checks[key]=state;
  assert.equal(state.width,896);assert.equal(state.heightPx,512);
  if(level===0&&['vesta','clouds','rain-flight','wet-apc','dust-ship','snow-marine','methane-marine'].includes(name))
   await page.screenshot({path:resolve(output,key+'-hud.jpg'),quality:92,timeout:14000});
  await writeFile(resolve(output,key+'.jpg'),Buffer.from(picture,'base64'));
  console.log(key,state.mode,state.role,state.sky.conditions.kind,state.sky.drops,state.changed,Math.round(state.height));
  assert.equal(state.glError,0);assert.equal(state.pending,0);assert.equal(state.failures,0);assert.deepEqual(errors,[]);
  return state;
 }
 async function viewPoint(name,n=0){
  if(n)await page.evaluate(k=>advance(k),n);
  if(wanted&&!wanted.includes(name))return;
  let previous;
  for(const q of levels){
   const f=await shot(name,q,{calm:true});
   if(previous)assert.deepEqual(f.sky.conditions,previous.sky.conditions);
   previous=f;
  }
 }
 const cases=[
  {"bodyId":"earth","phase":"rain","lat":0.14107708603455849,"lon":2.1768146928204146,"stamp":5787993600},
  {"bodyId":"earth","phase":"snow","lat":1.019725032536302,"lon":1.3518146928204136,"stamp":5787981120},
  {"bodyId":"mars","phase":"dust","lat":0.3454101244150562,"lon":-1.9481853071795863,"stamp":5787980160},
  {"bodyId":"titan","phase":"methane","lat":0.1929574951963014,"lon":-0.8063706143591727,"stamp":5787999360}
 ];
 if(!wanted||wanted.some(x=>!cases.some(c=>c.phase===x))){
  await run(()=>begin());await viewPoint('vesta');
  await run(()=>command('undock'));await viewPoint('station',88);
  await run(()=>document.querySelector('[data-helm="primary"]').click());
  for(const [name,n] of [['orbit',30],['hot',60],['air',58],['clouds',70],['final',50],['contact',29],['landed',58]])
   await viewPoint(name,n);
  assert.equal(await run(()=>sim.s.mode),'landed');
  await run(()=>command('leave'));await viewPoint('marine',5);
 }
 for(const entry of cases){
  const {phase}=entry;
  if(wanted&&!wanted.includes(phase))continue;
  await page.evaluate(async({bodyId,stamp,lat,lon})=>{
   await begin({bodyId,stamp});command('target',{lat,lon,yaw:0});command('approach');
   for(let i=0;i<1100;i++){
    advance(1);
    const f=sim.observer({sky:false});
    if(sim.s.mode==='approach'&&f.heightM<640)return;
   }
   throw Error('Approach not found');
  },entry);
  const approach=await shot(phase+'-flight');
  assert.equal(approach.mode,'approach');
  await run(()=>{
   for(let i=0;i<800&&sim.s.mode!=='landed';i++)advance(1);
   if(sim.s.mode!=='landed')throw Error('Landing failed');
  });
  const craft=await shot(phase+'-ship',0,{compare:true});
  assert.equal(craft.role,'ship');assert.equal(craft.sky.phase,phase);
  assert.ok(craft.changed>0);assert.ok(craft.activeFog);
  const words={rain:'Pluie',snow:'Neige',dust:'Poussière',methane:'Pluie de méthane'};
  assert.ok(craft.report.includes(words[phase]),craft.report);
  if(phase==='rain')await run(()=>{command('deploy');advance(210);});
  await run(()=>{command('leave');advance(3);});
  for(const level of levels){
   const marine=await shot(phase+'-marine',level,{compare:level===0});
   assert.equal(marine.role,'marine');assert.equal(marine.sky.phase,phase);
   assert.ok(marine.sky.drops>0&&marine.sky.drops<=3480);
   if(level===0)assert.ok(marine.changed>0);
  }
  if(phase==='rain'){
   await run(()=>{__SPEE_QA.opt.lang='en';});
   const normal=await shot('wet');
   assert.ok(normal.report.includes('Rain'));
   await run(()=>{__SPEE_QA.opt.lang='fr';});
   await run(()=>{
    const q=window.__SPEE_QA;
    if(!q.horizon.save())throw Error('Weather checkpoint failed');
    q.title();document.querySelector('[data-open-horizon]').click();
    document.querySelector('[data-continue-flight]').click();
   });
   await mounted();await run(()=>begin());
   const calm=await shot('calm',0,{calm:true});
   assert.deepEqual(normal.sky.conditions,calm.sky.conditions);
   assert.ok(calm.sky.drops<normal.sky.drops);
   const off=await shot('off',0,{atmosphere:false});
   assert.equal(off.sky.drops,0);assert.equal(off.activeFog,false);
   assert.deepEqual(normal.sky.conditions,off.sky.conditions);
   await run(()=>{
    const yaw=sim.site.origin.yaw;
    advance(27,{yaw,forward:1});advance(5,{yaw});command('board');
   });
   const apc=await shot('wet-apc',0,{compare:true});
   assert.equal(apc.role,'apc');assert.ok(apc.changed>0);
  }
 }
 const end=await run(()=>{
  __SPEE_QA.title();
  const scene=__SPEE_QA.scene;
  return {fog:!!scene.fog,rain:!!scene.getObjectByName('orbital-precipitation')};
 });
 assert.deepEqual(end,{fog:false,rain:false});assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
