// Against a locally built game. No synthetic enemies or damage injected by the test.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-encounter');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results={};
const run=async mobile=>{
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1040,height:670},hasTouch:mobile});
 page.setDefaultTimeout(155000);
 page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,320));});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.addInitScript(()=>{
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,shake:false,music:0,adaptive:false}));
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
  window.pad=pad;Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 });
 const shot=async label=>{
  await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
  await page.screenshot({path:resolve(output,label+'.jpg'),quality:92,timeout:155000,animations:'disabled'});
 };
 await page.goto(new URL('game.html?qa&lang='+(mobile?'en':'fr'),process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 if(process.env.SPEE_SOFTWARE)await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.72);
 });
 const tap=key=>mobile?page.locator(key).first().tap():page.locator(key).first().click();
 const saved=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saved();
 const ready=()=>page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy&&document.querySelector('[data-bench-tab]'));
 await tap('[data-open-exercise]');await ready();
 await tap('[data-bench-tab=courses]');
 assert.equal(await page.locator('[data-course]').count(),6);
 if(!mobile){
  await page.focus('[data-chamber=contacts]');
  await page.evaluate(()=>{window.pad.buttons[0].pressed=true;});
  await page.waitForSelector('[data-contact=warrior]');
  await page.evaluate(()=>{window.pad.buttons[0].pressed=false;});
 }else await tap('[data-chamber=contacts]');
 const prep=async(group,id)=>{
  await tap('[data-contact-group="'+group+'"]');
  if(mobile&&group==='machine')await shot('08-touch-families');
  const box=page.locator('[data-contact="'+id+'"]');
  await box.scrollIntoViewIfNeeded();
  const fit=await box.evaluate(el=>{
   const rect=el.getBoundingClientRect();
   return rect.left>=0&&rect.right<=innerWidth+.1&&el.scrollWidth<=el.clientWidth+1;
  });assert.ok(fit,id);
 };
 async function launch(id,replay=false){
  console.log(replay?'retry':'launch',id);
  await tap(replay?'[data-retry]':'[data-contact="'+id+'"]');
  await page.waitForFunction(k=>{
   const g=window.__SPEE_QA.G;
   if(g.mode!=='field'||g.fadeBusy||g.op?.course?.id!=='contact-'+k)return false;
   g.panel='photo';return true;
  },id);
  await page.evaluate(()=>{
   const q=window.__SPEE_QA,g=q.G,o=g.op,p=o.player;
   const commands=[];
   function tick(n,data={}){
    for(let i=0;i<n&&o.status==='active';i++){
     const enemies=o.enemies.filter(e=>e.hp>0&&!e.hidden&&!e.surrendered);
     const e=data.fire?enemies.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]:enemies[0];
     if(e){
      q.look.yaw=p.yaw=Math.atan2(e.x-p.x,e.z-p.z);
      q.look.pitch=p.pitch=Math.atan2(e.mid-p.y-1.6,Math.hypot(e.x-p.x,e.z-p.z));
     }
     o.step(.025,{yaw:p.yaw,pitch:p.pitch,...data,reload:!o.arsenal.rounds()&&!p.reloading,usePressed:!!p.latched&&i%2===0});
     // Preserve the terminal event for game-main's actual debrief handler.
     if(!data.fire&&o.status==='active'){
      for(const event of o.drain()){
       commands.push([event.type,event.move??event.line]);g.view.event(event);
      }
     }
    }
   }
   function draw(){
    for(let i=0;i<5;i++)g.view.update(.035,{third:false,time:o.time,shakeOn:false,marker:g.mark});
    q.hudNow();q.draw();
   }
   const modelCheck=()=>{
    const foe=o.enemies[0],root=g.view.root.getObjectByName('exercise-'+foe?.kind);
    if(!root||!foe?.hp)return null;
    const V=q.T.Vector3,soles=[];
    root.traverse(n=>{if(n.name==='foot')soles.push(n.localToWorld(new V(0,-.027,.041)).y);});
    const sole=Math.min(...soles)-root.getWorldPosition(new V()).y;
    const barrel=root.getObjectByName('emitter'),a=foe.casteAction;
    let offset=null;
    if(barrel?.userData.muzzle&&a?.start&&a?.end){
     const peak=barrel.localToWorld(new V().fromArray(barrel.userData.muzzle)),from=new V().fromArray(a.start);
     offset=peak.sub(from).cross(new V().fromArray(a.end).sub(from).normalize()).length();
    }
    return {sole,offset};
   };
   const snap=()=>({
    model:modelCheck(),id:o.course.id,t:o.time,status:o.status,shots:p.shots,hits:p.hits,health:p.health,done:o.course.done,goal:o.course.goal,
    weapon:o.arsenal.active,events:[...new Set(commands.flatMap(v=>v[1]??[]))],
    effects:o.chamber.shots.length,contacts:o.enemies.map(t=>[t.kind,t.casteAction?.move,t.casteAction?.phase]),
    models:o.enemies.filter(t=>g.view.root.getObjectByName('exercise-'+t.kind)).length
   });
   window.simStep=(action,mode)=>{
    if(action==='ready'){
     for(let i=0;i<225&&o.status==='active';i++){
      const e=o.enemies[0],a=e.casteAction;
      if(mode==='spit'&&o.chamber.shots.length&&o.chamber.shots[0].point[2]<4.6)break;
      if(mode==='charge'&&a?.move===mode&&a.phase==='active'&&e.z-p.z<6.2)break;
      if(mode==='beam'&&a?.move===mode&&a.phase==='windup'&&a.left<.65)break;
      if(mode==='torch'&&a?.move===mode&&a.phase==='active'&&a.left<.77)break;
      if(mode==='profile'&&e.z-p.z<5.7)break;
      tick(1,{forward:mode==='beam'||mode==='profile'?1:0});
     }
     draw();
    }
    if(action==='fire'){tick(1000,{aim:true,fire:true});q.hide();}
    if(action==='lose'){tick(1300);q.hide();}
    return snap();
   };
  });
 }
 const act=(action,mode)=>page.evaluate(([a,m])=>window.simStep(a,m),[action,mode]);
 const batch=mobile?[['machine','burner','torch'],['hive','hunter3','profile']]:
  [['hive','splitSpit','spit'],['machine','marksman','beam'],['field','crusher','charge'],['hive','tower','charge']];
 const selected=process.env.SPEE_CONTACTS?.split(',');
 for(const [i,[group,id,mode]] of batch.filter(([,id])=>!selected||selected.includes(id)).entries()){
  await prep(group,id);
  if(!i)await shot(mobile?'08-touch-contacts':'01-fiches');
  await launch(id);
  if(mobile&&!i&&process.env.SPEE_RETRY){
   const loss=await act('lose');
   assert.equal(loss.status,'failed');
   await page.waitForSelector('[data-review="contact-'+id+'"]');
   assert.match(await page.locator('[data-review]').innerText(),/failed/i);
   assert.deepEqual(await saved(),initial);
   results.retry={loss};
   await shot('08-touch-failure');
   await launch(id,true);
  }
  const a=await act('ready',mode);
  if(group!=='field'){
   assert.ok(a.models>0&&a.model&&Math.abs(a.model.sole)<.001,JSON.stringify(a));
   if(mode==='beam'||mode==='torch')assert.ok(a.model.offset!==null&&a.model.offset<.035,JSON.stringify(a));
  }
  if(mode==='spit')assert.equal(a.effects,3);
  if(mode==='beam'||mode==='charge'||mode==='torch')assert.ok(a.events.includes(mode),JSON.stringify(a));
  results[id]={active:a};await shot((mobile?'09':'02')+'-'+id);
  const b=await act('fire');results[id].end=b;
  await page.waitForSelector('[data-review="contact-'+id+'"]');
  if(!i){
   await page.waitForFunction(()=>{const n=document.querySelector('[data-review]')?.closest('.sheet');return !n||Number(getComputedStyle(n).opacity)>.98;});
   await shot(mobile?'10-touch-review':'06-bilan');
  }
  const panel=await page.locator('[data-review]').innerText();
  assert.match(panel,mobile?/Dodged/i : /Esquives/);
  assert.equal(b.status,'complete');assert.equal(b.done,b.goal);
  await tap('[data-range-back]');await ready();await page.waitForSelector('[data-contact="'+id+'"]');
  assert.equal(await page.locator('[data-contact="'+id+'"] .encounter-best').count(),1);
  assert.deepEqual(await saved(),initial);
 }
 await shot(mobile?'11-touch-armory':'07-retour');
 assert.deepEqual(errors,[]);
 await page.close();
};
try{await run(false);await run(true);}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
