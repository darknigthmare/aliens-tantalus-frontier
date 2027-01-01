import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-courses');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1130,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(125000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const click=key=>page.locator(key).first().click();
 const saved=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saved();
 await click('[data-open-exercise]');
 const ready=()=>page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy&&document.querySelector('[data-bench-tab]'));
 await ready();
 const select=async id=>{
  await click('[data-bench-tab=rack]');
  await page.locator('.bench-find input').fill(id);
  await click('[data-arm="'+id+'"]');
  await click('[data-bench-tab=courses]');
 };
 await select('m42a_scope_rifle');
 assert.equal(await page.locator('[data-course]').count(),6);
 await shot('01-disciplines');
 const launched=async id=>{
  await page.waitForFunction(k=>{
   const g=window.__SPEE_QA.G;
   return g.mode==='field'&&!g.fadeBusy&&g.op.course.id===k;
  },id);
  await page.evaluate(()=>{
   const q=window.__SPEE_QA,g=q.G,o=g.op,p=o.player;
   g.panel='photo';
   function pose(yaw,pitch){
    q.look.yaw=p.yaw=yaw;q.look.pitch=p.pitch=pitch;return {yaw,pitch};
   }
   function tick(n,data={}){
    while(n>1e-8){
     const dt=Math.min(.025,n);n-=dt;
     o.step(dt,{...data,pitch:data.pitch??p.pitch,yaw:data.yaw??p.yaw});
    }
   }
   function face(x,y,z){
    return pose(Math.atan2(x-p.x,z-p.z),Math.atan2(y-p.y-1.6,Math.hypot(x-p.x,z-p.z)));
   }
   function draw(){
    for(const ev of o.drain())g.view.event(ev);
    g.view.update(.07,{third:false,time:o.time,shakeOn:false,marker:g.mark});
    q.hudNow();q.draw();
   }
   function take(){
    return {id:o.course.id,t:o.time,status:o.status,shots:p.shots,hits:p.hits,health:p.health,
     good:o.course.gold,holes:o.course.strikes,done:o.course.done,errors:o.course.errors,
     weapon:o.arsenal.active,job:o.tool?.kind,y:p.y,dark:o.site.dark};
   }
   window.run=(action,i)=>{
    if(action==='view'){
     if(o.course.id==='recovery')face(0,1.3,5);
     else{const e=o.enemies[i??0];face(e.x,e.mid,e.z);}
     tick(.22,{aim:false});draw();
    }else if(action==='charge'){
     tick(.25,{forward:1});tick(3.35);
     const e=o.enemies[0];face(e.x,e.mid,e.z);draw();
    }else if(action==='fault'){
     const e=o.enemies[1];face(e.x,e.mid,e.z);tick(.01,{fire:true,aim:true});tick(1.3);
     const t=o.enemies[2];face(t.x,t.mid,t.z);draw();
    }else if(action==='float'){
     tick(.79,{jump:true});const e=o.enemies[1];face(e.x,e.mid,e.z);draw();
    }else if(action==='fire'){
     // Use actual hit logic and let the normal gameplay frame drain the result.
     for(let k=0;k<200&&o.status==='active';k++){
      const e=o.enemies.find(t=>t.hp>0&&!t.range?.holdFire);
      if(!e)break;
      face(e.x,e.mid,e.z);
      tick(.01,{fire:true,aim:true});tick(o.course.id==='blackout'?.12:1.3,{aim:true});
     }
     q.hide();
    }else if(action==='timeout'){tick(50,{forward:1});q.hide();}
    else if(action==='tool'){
     const [slot,x,z,tx,tz,ty]=i;
     if(!slot){
      for(const [x,z] of [[0,18],[0,2],[2.8,-2.5]])walk(x,z);
      tick(14);q.hide();
     }else{
      walk(x,z);const sight=face(tx,ty-.06,tz);
      o.switchWeapon(o.availableWeapons[slot]);tick(1.3,sight);tick(.37,{...sight,fire:true});draw();
     }
    }else if(action==='finish'){
     tick(2.1,{fire:true});tick(.4);draw();
    }
    return take();
   };
   function walk(x,z){
    for(let n=0;n<480&&o.status==='active'&&Math.hypot(x-p.x,z-p.z)>.17;n++)
     tick(.025,{...pose(Math.atan2(x-p.x,z-p.z),0),forward:1});
    tick(.24);
   }
  });
 };
 const launch=async id=>{await click('[data-course="'+id+'"]');await launched(id);};
 const act=(action,i)=>page.evaluate(([action,i])=>window.run(action,i),[action,i]);
 const review=async id=>{await page.waitForSelector('[data-review="'+id+'"]');return page.locator('[data-review]').innerText();};
 const back=async()=>{await click('[data-range-back]');await ready();};
 await launch('select');results.blue=await act('view',1);await shot('02-identifier');
 results.fault=await act('fault');assert.equal(results.fault.errors,1);await shot('03-croix');
 results.select=await act('fire');assert.equal(results.select.status,'complete');
 results.notice=await review('select');assert.match(results.notice,/Cibles protégées/);
 await shot('04-analyse');await click('[data-retry]');await launched('select');
 results.timeout=await act('timeout');assert.equal(results.timeout.status,'failed');
 assert.match(await review('select'),/Temps écoulé/i);await shot('05-temps');await back();
 await launch('line');await act('view',1);await shot('06-ouvert');
 results.line=await act('fire');assert.equal(results.line.done,6);assert.ok(results.line.good>=4);
 await review('line');await shot('07-groupement');
 await click('[data-retry]');await launched('line');
 await act('fire');assert.match(await review('line'),/Meilleur score/i);await back();
 await launch('contact');results.charge=await act('charge');await shot('08-charge');
 results.contact=await act('fire');assert.equal(results.contact.done,5);await review('contact');await back();
 await launch('drift');results.jump=await act('float');assert.ok(results.jump.y>.1);
 await shot('09-derive');results.drift=await act('fire');assert.equal(results.drift.done,6);await review('drift');await back();
 await select('m41a_pulse_rifle');await launch('blackout');
 results.dark=await act('view');assert.equal(results.dark.dark,true);await shot('10-noir');
 results.blackout=await act('fire');assert.equal(results.blackout.done,4);
 await review('blackout');await back();
 await page.setViewportSize({width:390,height:844});await shot('11-portrait');
 await launch('recovery');results.entry=await act('view');await shot('12-mission');
 await page.setViewportSize({width:1130,height:695});
 const jobs=['cut','jack','contain','brace','free'];
 results.jobs=[];
 for(const [i,step] of [[1,0,3.54,0,5,1.52],[2,0,13.54,0,15,1.52],[3,-1.7,17.4,-1.72,18.65,.10],
  [4,0,23.4,0,25,1.52],[5,2.38,21.6,3.98,21.6,1.27]].entries()){
  const snap=await act('tool',step);results.jobs.push(snap);
  assert.equal(snap.job,jobs[i]);
  const prompt=await page.locator('#pr').evaluate(el=>{
   const r=el.getBoundingClientRect();
   return {text:el.innerText,key:el.querySelector('b,kbd')?.innerText,inView:r.right<=innerWidth&&r.left>=0};
  });
  assert.equal(prompt.key,'◉');assert.ok(prompt.inView);
  assert.match(prompt.text,/Maintenir le tir/);
  await shot(13+i+'-'+snap.job);
  const done=await act('finish');assert.equal(done.done,i+1);
 }
 results.recovery=await act('tool',[0]);assert.equal(results.recovery.done,6);
 await review('recovery');await shot('18-retour');await back();
 assert.deepEqual(await saved(),initial);assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'courses.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
