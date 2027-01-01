// Exercise paging through the real flight loop, landing, relay view and
// WebGL2 loss/recovery. Run against an isolated build with a fresh profile.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/planet-pages-flight');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:748,height:442},deviceScaleFactor:process.env.SPEE_SOFTWARE?.65:1});
const enabled=process.env.SPEE_PAGES!=='0',errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='warning'&&/WebGL|INVALID/.test(e.text()))console.log(e.text());if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(280000);
try{
 await page.addInitScript(enabled=>{
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:2,volume:0,adaptive:0,shake:false,music:0,
   materials:enabled,temporal:false,antialias:'off',contactAO:false,volumes:false,bloom:false}));
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(function pulse(t){if(window.holdDraw)raf(pulse);else f(t);});
  const proto=WebGL2RenderingContext.prototype;
  const oldHandles=new WeakSet();
  for(const name of ['Buffer','Texture','Program','Framebuffer','Renderbuffer','VertexArray','Query']){
   const alloc=proto['create'+name],remove=proto['delete'+name];
   proto['create'+name]=function(...args){
    const handle=alloc.apply(this,args);if(!window.recovered&&handle)oldHandles.add(handle);return handle;
   };
   proto['delete'+name]=function(handle){
    if(window.recovered&&oldHandles.has(handle))console.warn('WebGL stale',name,new Error().stack);
    return remove.call(this,handle);
   };
  }
  const old=proto.texSubImage3D,alloc=proto.texStorage3D;
  window.gpu={slices:0,layers:0,largest:0,allocations:[]};
  proto.texStorage3D=function(target,mips,format,w,h,layers){
   if(target===this.TEXTURE_2D_ARRAY)gpu.allocations.push({mips,format,w,h,layers});
   return alloc.apply(this,arguments);
  };
  proto.texSubImage3D=function(target,l,x,y,z,w,h,depth){
   if(target===this.TEXTURE_2D_ARRAY){gpu.slices++;gpu.layers+=depth;gpu.largest=Math.max(depth,gpu.largest);}
   return old.apply(this,arguments);
  };
 },enabled);
 const visit=(f,a)=>page.evaluate(f,a);
 const wait=f=>page.waitForFunction(f,null,{polling:100});
 console.log('Loading game');
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await wait(()=>window.__SPEE_QA?.G.ready);
 await visit(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
 await wait(()=>!G.fadeBusy);await page.locator('[data-open-horizon]').first().click();
 await wait(()=>G.mode==='space'&&G.space&&!G.fadeBusy&&G.view.frame&&parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
 await visit(()=>{
  window.holdDraw=true;window.sim=G.space;window.v=G.view;
  window.flight=async({id,arg,steps=0,until=false,settle=false,quality,materials}={})=>{
   if(quality!=null)q.opt.quality=quality;
   if(materials!=null)q.opt.materials=materials;
   if(id){const r=q.horizon.submit(id,arg,{quiet:true});if(!r.ok)throw Error(id+' / '+r.reason);}
   for(let j=0;j<steps+(until?4800:0);j++){
    if(until&&!sim.s.plan)break;
    sim.step(.05,{});
   }
   const gl=q.renderer.getContext(),f=new Uint8Array(4),probe=()=>v.stage.tiles.stats();
   const measure=performance.now();
   q.horizon.display(.016,true);
   const elapsed=performance.now()-measure,start=probe(),prepared=gl.getError();
   if(settle)for(let k=0;k<240;k++){
    const p=probe();if(!p.pending&&!p.pages?.pending&&!p.pages?.fading)break;
    await new Promise(resolve=>setTimeout(resolve,10));
    v.stage.tiles.update(v.frame);
   }
   const begin=performance.now();
   q.draw();
   const submit=performance.now()-begin;
   gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,f);
   return {mode:sim.s.mode,body:sim.body.id,role:v.frame.role,quality:v.frame.quality,height:v.frame.heightM,
    start,tiles:probe(),gpu,elapsed,submit,drawMs:performance.now()-begin,brief:q.renderer.info.memory,
    prepared,context:gl.isContextLost(),error:gl.getError(),hint:document.querySelector('#space-ui')?.innerText?.slice(0,120)};
  };
 });
 const stage=async(label,opts)=>{
  const snap=await visit(a=>flight(a),opts);results[label]=snap;
  console.log(label,snap.mode,snap.quality,snap.tiles.pages?.resident,snap.tiles.pages?.pending,snap.gpu.slices,snap.drawMs);
  assert.equal(snap.prepared,0);assert.equal(snap.error,0);assert.ok(!snap.context);assert.deepEqual(errors,[]);
  if(enabled&&snap.quality>0&&opts?.materials!==false){
   assert.ok(snap.tiles.pages?.active);
   if(opts?.settle)assert.equal(snap.tiles.pages.pending,0);
  }
  if(!label.startsWith('_'))await page.screenshot({path:resolve(output,label+'.jpg'),quality:93,type:'jpeg',animations:'disabled'});
  return snap;
 };
 const first=await stage('01-berth',{settle:true});assert.equal(first.body,'earth');
 const descent=await stage('02-approach',{id:'approach',steps:140});
 assert.ok(['undock','approach','entry','station'].includes(descent.mode));
 const land=await stage('03-ground',{until:true,settle:true});assert.equal(land.mode,'landed');
 assert.ok(Math.abs(land.start.groundM-land.tiles.groundM)<.001);
 const mark=await visit(()=>JSON.stringify(sim.checkpoint()));
 if(enabled){
  const loss=await visit(()=>{
   const c=q.renderer.domElement,g=q.renderer.getContext().getExtension('WEBGL_lose_context');
   if(!g)return false;
   window.lost=false;window.recovered=false;
   c.addEventListener('webglcontextlost',e=>{e.preventDefault();window.lost=true;},{once:true});
   c.addEventListener('webglcontextrestored',()=>{window.recovered=true;},{once:true});window.ext=g;
   g.loseContext();return true;
  });
  assert.equal(loss,true);await wait(()=>window.lost);
  await visit(()=>ext.restoreContext());await wait(()=>window.recovered);
  const resumed=await stage('04-resume',{settle:true});
  assert.ok(resumed.tiles.pages.restores>0&&resumed.gpu.slices>land.gpu.slices);
  assert.equal(await visit(()=>JSON.stringify(sim.checkpoint())),mark);
  const off=await stage('_disable',{materials:false});assert.ok(!off.tiles.pages?.active);
  const low=await stage('05-low',{materials:true,quality:0});assert.ok(!low.tiles.pages?.active);
  const high=await stage('06-rebind',{quality:2,settle:true});
  assert.equal(high.tiles.groundM,land.tiles.groundM);
  assert.ok(high.gpu.layers>0&&high.gpu.largest===1);
 }
 assert.equal(await visit(()=>JSON.stringify(sim.checkpoint())),mark);
 assert.ok(await visit(()=>q.horizon.save()));
 console.log('Flight terrain OK');
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({enabled,results,errors},null,2));
 await browser.close();
}
