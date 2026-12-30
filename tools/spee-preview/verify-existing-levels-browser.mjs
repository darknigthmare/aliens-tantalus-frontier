// Camera fixtures complement native walking tests. A render is not a traversal proof.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const out=resolve(process.argv[2]??'.qa/existing-levels'),base=process.env.BASE_URL??'http://127.0.0.1:5173/';
await mkdir(out,{recursive:true});
const baseline=process.env.BASELINE_HULL?await readFile(process.env.BASELINE_HULL):null;
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],records=[],fixtures=[
 {name:'front',x:0,z:-43,yaw:0,pitch:.16,fov:85},
 {name:'southwest',x:-55,z:-35,yaw:.833,pitch:.13,fov:78},
 {name:'west',x:-55,z:15,yaw:Math.PI/2,pitch:.14,fov:78},
 {name:'rear',x:0,z:76,yaw:Math.PI,pitch:.3,fov:90}
];
try{
 for(const before of baseline?[true,false]:[false]){
  const context=await browser.newContext({viewport:{width:960,height:640}}),page=await context.newPage();page.setDefaultTimeout(120000);
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  let baselineLoads=0;
  if(before)await page.route(/\/derelict_hull(?:-[^/?.]+)?\.glb(?:\?.*)?$/,route=>{
   if(route.request().resourceType()==='script')return route.continue();
   baselineLoads++;return route.fulfill({body:baseline,contentType:'model/gltf-binary'});
  });
  await page.addInitScript(()=>{
   localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:1,shake:false,music:0,lang:'fr'}));
   window.requestAnimationFrame=()=>0;
  });
  await page.goto(new URL('game.html?qa',base).href);
  await page.waitForFunction(()=>window.__SPEE_QA?.G.ready&&window.__SPEE_QA.F.figuresReady(),null,{polling:100});await page.waitForLoadState('networkidle');
  for(const f of fixtures){
   const result=await page.evaluate(f=>{
    const q=window.__SPEE_QA,c=q.createCareer({name:'Existing levels render fixture'}),m=c.missions().find(e=>e.mission.id==='homage-derelict').mission;
    q.setCareer(c);q.opt.quality=1;q.opt.shake=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.75);q.startField({mission:m,seed:2179,squad:[]});q.G.panel='photo';
    for(const e of q.G.op.enemies)e.hp=0;Object.assign(q.G.op.player,{x:f.x,y:0,z:f.z,yaw:f.yaw,pitch:f.pitch});
    q.G.view.update(0,{time:0,shakeOn:false,fov:f.fov});const hull=q.G.view.site.root.getObjectByName('derelict_hull');let draws=0,triangles=0;
    hull?.traverse(o=>{if(o.isMesh){o.onBeforeRender=()=>draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1);}});
    q.draw();return {image:q.renderer.domElement.toDataURL('image/jpeg',.92),visible:hull?.visible,draws,triangles,outdoor:q.G.op.site.outdoorAt(f.x,f.z),bounds:q.G.op.site.bounds};
   },f);
   assert.equal(result.outdoor,true);assert.equal(result.visible,true);assert.ok(result.draws>0);assert.ok(result.triangles>100);
   const filename=`${before?'before':'after'}-${f.name}.jpg`;await writeFile(resolve(out,filename),Buffer.from(result.image.split(',')[1],'base64'));delete result.image;records.push({filename,fixture:{...f,seed:2179,quality:1,pixelRatio:.75,shadows:false,simulationFrozen:true,neutralisedEnemies:true,cameraInjected:true},...result});
  }
  if(before)assert.ok(baselineLoads>0,'The comparison must actually load the supplied baseline hull.');
  await context.close();
 }
 assert.deepEqual(errors,[]);
 await writeFile(resolve(out,'report.json'),JSON.stringify({baselineSha256:baseline?createHash('sha256').update(baseline).digest('hex'):null,records,errors},null,2)+'\n');
 console.log(JSON.stringify({captures:records.length,errors}));
}finally{await browser.close();}
