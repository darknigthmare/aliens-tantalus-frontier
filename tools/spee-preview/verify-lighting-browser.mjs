import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-lighting');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:754,height:530}}),errors=[],results={};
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

 await page.getByRole('button',{name:'Options',exact:true}).click();
 await page.locator('label').filter({hasText:'Fréquence visée'}).locator('select').selectOption({index:0});
 await page.locator('label').filter({hasText:'Qualité d’image'}).or(page.locator('label').filter({hasText:"Qualité d'image"})).locator('select').selectOption({index:2});
 await page.locator('.graphic-options summary').click();
 await page.locator('label').filter({hasText:'Détails des matériaux'}).locator('select').selectOption({index:1});
 await shot('01-reglages');
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('uscm.spee.options.v1')));
 assert.equal(stored.adaptive,0);assert.equal(stored.materials,false);assert.equal(stored.quality,2);
 const run=await page.evaluate(async()=>{
  window.still=true;
  const q=window.__SPEE_QA,{T,renderer:r}=q,gl=r.getContext();
  q.draw();const chain=q.chain;if(!chain)throw Error('Missing HDR chain');
  const w=384,h=216,scene=new T.Scene(),eye=new T.PerspectiveCamera(56,w/h,.05,60);
  r.setPixelRatio(1);r.setSize(w,h,false);chain.setSize(w,h);
  eye.position.set(0,0,4);scene.background=new T.Color(0x030403);
  const object=new T.Mesh(new T.BoxGeometry(.78,1.58,.1),new T.MeshBasicMaterial({color:0x1d201e}));
  object.position.set(0,0,2.1);scene.add(object);
  const spot=new T.SpotLight(0xffc35e,1740,10,.222,.45);
  const bracket=new T.Group();bracket.add(spot,spot.target);scene.add(bracket);
  spot.position.set(-2.2,.7,.41);spot.target.position.set(1,-.38,-1.7);
  const air={density:.125,colour:new T.Color(0x11151e),lights:[spot],maxD:9};
  let time=0;const shots={},frames=[];
  function render(label,options={}){
   const b=new Uint8Array(w*h*4);
   time+=1/60;chain.render(scene,eye,{air,time,calm:true,...options});
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);
   frames.push({label,...chain.stats(),error:gl.getError()});
   if(label)shots[label]=r.domElement.toDataURL('image/png').split(',')[1];
   return b;
  }
  function count(a,b,region=()=>true){
   let pixels=0,peak=0;
   for(let i=0;i<a.length;i+=4){
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
    if(region(i/4%w,Math.floor(i/4/w))){peak=Math.max(peak,d);if(d>4)pixels++;}
   }
   return {pixels,peak};
  }
  spot.visible=false;
  const flat=render('02-off');
  spot.visible=true;chain.reset();
  const day=render('03-beam');const temporal=render(null);
  bracket.position.y=-1.24;chain.reset();
  const turn=render('04-moved');eye.position.x=5;render(null);
  eye.position.x=0;chain.setSize(w-2,h-2);render(null);chain.setSize(w,h);
  render(null,{quality:4});render(null,{air:null});
  const impact=count(flat,day),front=count(flat,day,(x,y)=>Math.abs(x-w/2)<25&&Math.abs(y-h/2)<50);
  q.opt.quality=0;window.dispatchEvent(new Event('resize'));q.draw();
  return {impact,front,temporal:count(day,temporal),swing:count(turn,day),frames,shots,state:q.imageStats()};
 });
 for(const [k,v] of Object.entries(run.shots))await writeFile(resolve(output,k+'.png'),Buffer.from(v,'base64'));
 delete run.shots;Object.assign(results,run);console.log(JSON.stringify(run).slice(0,520));
 assert.ok(run.impact.pixels>400);assert.ok(run.swing.pixels>400);assert.equal(run.front.pixels,0);
 assert.equal(run.frames[1].beams,1);assert.equal(run.frames[1].temporal,false);assert.equal(run.frames[2].temporal,true);
 assert.equal(run.frames[4].temporal,false);assert.equal(run.frames[5].temporal,false);
 assert.equal(run.frames[6].bloom,false);assert.equal(run.frames[7].fog,false);
 assert.ok(run.frames.every(f=>f.error===0));
 assert.equal(run.state.passes,null);assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
