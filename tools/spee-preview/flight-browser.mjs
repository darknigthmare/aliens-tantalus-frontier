// The same SpaceFlight, SpaceView and drawing chain used by game.html. Dates
// select natural systems. No weather or actor state is overridden in this test.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export async function flightBrowser(suite,route){
 const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
 const output=resolve(process.argv[2]??'.qa/'+suite);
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
    window.sim=G.space;window.flightView=G.view;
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
   window.drawFlight=async(level,calm=false,atmosphere=true,compare=false,probe=null)=>{
    q.opt.calm=calm;q.opt.quality=level;q.budget.configure(level,1,0);r.info.reset();
    q.opt.shake=!calm;
    if(q.opt.atmosphere!==atmosphere){
     atmosphereOption(atmosphere);r.setPixelRatio(1);r.setSize(896,512,false);
    }
    G.time+=.1;
    q.horizon.display(.016,true);
    const f=flightView.frame;
    for(let i=0;i<320&&flightView.stats().tiles.pending;i++){
     await new Promise(resolve=>setTimeout(resolve,12));
     flightView.stage.tiles.update(f);
    }
    q.draw();
    const sky=flightView.stage.sky,stats=sky.stats(),gl=r.getContext();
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
    let optics;
    if(probe){
     const lens=flightView.stage.illumination,shadow=lens.surface.castWeight.value;
     const daylight=flightView.stage.sky.cloudDomain.cloudEnabled;
     const before=new Uint8Array(896*512*4),after=new Uint8Array(before.length);
     gl.readPixels(0,0,896,512,gl.RGBA,gl.UNSIGNED_BYTE,before);
     let sum=0,sand=0,sea=0,foam=0;
     for(let i=0;i<before.length;i+=4){
      const x=before[i],y=before[i+1],z=before[i+2];
      sum+=x+2*y+z;
      if(i<before.length*.53){
       sand+=x>z+24&&x>89;sea+=z>x+15&&z>65;foam+=z>176&&y>178&&x>163;
      }
     }
     const compareTo=()=>{
      q.draw();gl.readPixels(0,0,896,512,gl.RGBA,gl.UNSIGNED_BYTE,after);
      let changed=0,energy=0,nonzero=0,max=0;
      for(let i=0;i<before.length;i+=4){
       const diff=Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2]);
       energy+=diff;changed+=diff>10;nonzero+=diff>0;max=Math.max(max,diff);
      }
      return {changed,energy,nonzero,max};
     };
     optics={...lens.stats(),luma:sum/before.length,sand,sea,foam,
      heading:f.yaw,tier:f.quality,cloud:daylight.value,lights:f.lights,drive:sim.site?.state.apc?.lights};
     // Diagnostic ablation of a single optical contribution in the exact
     // displayed frame. Restore all uniforms immediately, without a sim step.
     if(probe==='shadows'){
      const saved=shadow.clone();
      shadow.set(0,0,0);optics.difference=compareTo();shadow.copy(saved);q.draw();
     }else if(probe==='clouds'){
      const saved=daylight.value;
      daylight.value=false;optics.difference=compareTo();daylight.value=saved;q.draw();
     }
    }
    return {picture,draws,changed,energy,optics,sky:stats,visibilityM:f.air.visibilityM,
     mode:sim.s.mode,body:f.body.id,role:f.role,stamp:f.stamp,height:f.heightM,lat:f.lat,lon:f.lon,
     report:document.querySelector('#space-ui .factor').textContent,
     width:gl.drawingBufferWidth,heightPx:gl.drawingBufferHeight,activeFog:!!scene.fog,pending:flightView.stats().tiles.pending,sun:f.sun.y,failures:flightView.stats().tiles.failures,glError:gl.getError()};
   };
   return G.mode==='space'&&G.space.body.id==='earth'&&G.view.frame.body.id==='earth';
  },src);
  assert.equal(live,true);
  const run=fn=>page.evaluate(fn);
  async function shot(name,level=0,opts={}){
   const key=name+'-'+level;
   const {picture,...state}=await page.evaluate(p=>drawFlight(...p),[level,!!opts.calm,opts.atmosphere??true,!!opts.compare,opts.probe]);
   checks[key]=state;
   assert.equal(state.width,896);assert.equal(state.heightPx,512);
   if(level===0&&(opts.hud||['vesta','clouds','rain-flight','wet-apc','dust-ship','snow-marine','methane-marine'].includes(name)))
    await page.screenshot({path:resolve(output,key+'-hud.jpg'),quality:92,timeout:14000});
   await writeFile(resolve(output,key+'.jpg'),Buffer.from(picture,'base64'));
   console.log(key,state.mode,state.role,state.sky.conditions.kind,JSON.stringify(state.optics??[state.sky.drops,state.changed,Math.round(state.height)]));
   assert.equal(state.glError,0);assert.equal(state.pending,0);assert.equal(state.failures,0);assert.deepEqual(errors,[]);
   return state;
  }
  await route({run,mounted,shot,levels,wanted,page,checks});
  assert.deepEqual(errors,[]);
 }finally{
  await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
  await browser.close();
 }
}
