import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-restored');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:754,height:530}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='warning')console.warn(e.text());if(e.type()==='error'){errors.push(e.text());console.error(e.text());};});
page.setDefaultTimeout(200000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{if(!window.still)f(t);});});
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const run=await page.evaluate(async()=>{
  window.still=true;
  const q=window.__SPEE_QA,{T,renderer:r}=q,gl=r.getContext();
  const scene=new T.Scene(),eye=new T.OrthographicCamera(-1.2,1.2,.75,-.75,.015,8);
  eye.position.z=3;scene.background=new T.Color(0);
  const slab=new T.PlaneGeometry(1.75,.032),white=new T.MeshBasicMaterial({color:0xffffff});
  const bar=(x,y,r)=>{const a=new T.Mesh(slab,white);a.position.set(x,y,0);a.rotation.z=r;scene.add(a);};
  bar(0,.54,0);bar(0,-.52,0);bar(0,0,.4);bar(.21,.02,.168);
  const old=q.G.studio;q.G.studio={scene,camera:eye};
  Object.assign(q.opt,{quality:1,materials:false,calm:true,contactAO:false,volumes:false,bloom:false});
  const w=384,h=240;
  r.setPixelRatio(1);r.setSize(w,h,false);
  const grab=()=>{
   q.draw();
   const bytes=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   return {bytes,stats:q.imageStats().passes,url:r.domElement.toDataURL('image/png')};
  };
  q.opt.antialias='off';const a=grab();
  q.opt.antialias='edge';const b=grab();
  const sampled={changed:0,straight:0,blank:0};
  for(let i=0;i<w*h;i++){
   const y=Math.floor(i/w),k=i*4;
   if(Math.abs(a.bytes[k]-b.bytes[k])>4){
    sampled.changed++;
    if(y<48||y>192)sampled.straight++;
   }
   if(a.bytes[k]<3&&b.bytes[k]>20)sampled.blank++;
  }
  q.G.studio=old;slab.dispose();white.dispose();
  const stages={sample:gl.getError()};
  const ext=gl.getExtension('WEBGL_lose_context'),canvas=r.domElement;
  let restored=false,elapsed=0,painted=0;
  if(ext){
   const event=name=>new Promise(resolve=>canvas.addEventListener(name,resolve,{once:true}));
   const lost=event('webglcontextlost'),start=performance.now();
   ext.loseContext();await lost;
   const active=event('webglcontextrestored');await new Promise(r=>setTimeout(r,150));ext.restoreContext();await active;
   elapsed=performance.now()-start;restored=!gl.isContextLost();stages.restore=gl.getError();
   q.draw();stages.render=gl.getError();
   const bytes=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   painted=bytes.filter((v,k)=>k%4!==3&&v>6).length;
  }
  return {stages,canRestore:!!ext,restored,elapsed,painted,shots:[a.url,b.url],before:a.stats,after:b.stats,sampled,gl:gl.getError(),final:q.imageStats()};
 });
 const {shots,...data}=run;
 for(const [k,url] of shots.entries())await writeFile(resolve(output,'resolve-'+k+'.png'),Buffer.from(url.split(',')[1],'base64'));
 Object.assign(results,data);
 console.log(data.sampled,data.restored,data.painted,data.gl);
 assert.equal(data.before.edgeAA,false);assert.equal(data.after.edgeAA,true);
 assert.ok(data.sampled.changed>95&&data.sampled.blank>55&&data.sampled.straight<10);
 if(data.canRestore)assert.ok(data.restored&&data.painted>100&&data.final.passes?.edgeAA);
 assert.equal(data.gl,0);assert.ok(Object.values(data.stages).every(n=>!n),JSON.stringify(data.stages));
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
