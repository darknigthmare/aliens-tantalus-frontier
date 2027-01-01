import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-textures');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:740,height:460}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(200000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{if(!window.still)f(t);});});
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 // Keep camera, lights, exposure and animation strictly identical. The sample
 // scene uses the same library as the live view, including the module worker.
 const report=await page.evaluate(async()=>{
  window.still=true;
  const {T,renderer:r,visuals:a}=window.__SPEE_QA;
  const w=744,h=410,sc=new T.Scene(),eye=new T.PerspectiveCamera(36,w/h,.008,4);
  const pl=new T.DirectionalLight(0xffddbc,3.8);
  pl.position.set(.9,.43,.33);
  sc.background=new T.Color(0x151b1c);eye.position.set(0,0,.524);
  sc.add(pl,new T.HemisphereLight(0xc8e8ff,0xd4ac84,1.35));
  const names=['machined','painted','anodised','rubber','webbing','canvas','skin','resin'];
  const rgb=[0x99a3ab,0xb99544,0x32594e,0x3e4543,0x8c8063,0xb1a475,0xcd9583,0x5c7582];
  const geometry=new T.SphereGeometry(.067,84,48);geometry.deleteAttribute('uv');
  for(const [i,name] of names.entries()){
   const m=new T.MeshStandardMaterial({roughness:[.37,.46,.39,.69,.79,.87,.49,.25][i],metalness:[.68,.22,.59,.08,0,0,0,.11][i],color:rgb[i]});
   m.userData.microstructure=name;
   const o=new T.Mesh(geometry,m);
   o.position.set((i%4-1.5)*.151,(i<4?1:-1)*.077,0);sc.add(o);
  }
  const target=new T.WebGLRenderTarget(w,h);target.texture.colorSpace=T.SRGBColorSpace;
  function paint(){
   const data=new Uint8Array(w*h*4);
   r.setRenderTarget(target);r.render(sc,eye);
   r.readRenderTargetPixels(target,0,0,w,h,data);r.setRenderTarget(null);
   return data;
  }
  function png(bytes){
   const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),d=ctx.createImageData(w,h);
   for(let j=0;j<h;j++)d.data.set(bytes.subarray((h-j-1)*w*4,(h-j)*w*4),j*w*4);
   ctx.putImageData(d,0,0);return c.toDataURL('image/png').split(',')[1];
  }
  function compare(A,B){
   let count=0,sum=0,peak=0;
   for(let j=0;j<A.length;j+=4){
    const d=Math.max(Math.abs(A[j]-B[j]),Math.abs(A[j+1]-B[j+1]),Math.abs(A[j+2]-B[j+2]));
    if(d>0)count++;peak=Math.max(d,peak);sum+=d;
   }
   return {count,peak,mean:sum/(w*h)};
  }
  const baseline=paint(),initial=r.info.memory.textures;
  const rows=[],shots={native:png(baseline)};
  for(const level of [1,2,0,1,2,0]){
   a.prepare(sc,{level,force:true});await a.settle();
   const full=paint(),stats=a.stats(),memory={...r.info.memory};
   shots['tier-'+level]=png(full);
   const toggles={};
   if(level){
    for(const [i,k] of ['occlusion','roughnessAndMetal','normal','specular'].entries()){
     a.channels.setComponent(i,0);toggles[k]=compare(full,paint());a.channels.setComponent(i,1);
    }
    a.relief.value=0;toggles.height=compare(full,paint());a.relief.value=1;
    a.setStrength(0);toggles.disabled=compare(baseline,paint());a.setStrength(1);
   }
   const repeat=compare(full,paint());
   rows.push({level,stats,memory,error:r.getContext().getError(),all:compare(full,baseline),repeat,toggles});
  }
  target.dispose();geometry.dispose();for(const o of sc.children)o.material?.dispose();
  return {rows,initial,shots};
 });
 for(const [k,v] of Object.entries(report.shots))await writeFile(resolve(output,k+'.png'),Buffer.from(v,'base64'));
 delete report.shots;Object.assign(results,report);
 for(const {level,stats,memory,error,all,repeat,toggles} of report.rows){
  assert.equal(error,0);
  console.log(level,stats.ready,stats.gpuMipBytes,JSON.stringify({all,repeat,toggles}));
  assert.equal(repeat.count,0);
  if(level>0){
   assert.equal(stats.ready,8);assert.ok(stats.worker);assert.equal(stats.pending,0);assert.equal(stats.misses,0);
   assert.ok(stats.gpuMipBytes<6*1024*1024);assert.ok(all.count>10000);
   for(const k of ['occlusion','roughnessAndMetal','normal','specular'])assert.ok(toggles[k].count>500,k+' '+level);
   assert.equal(toggles.disabled.count,0);
   if(level===2)assert.ok(toggles.height.count>200);else assert.equal(toggles.height.count,0);
  }else{
   assert.equal(stats.gpuMipBytes,0);assert.equal(all.count,0);assert.ok(memory.textures<=report.initial);
  }
 }
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
