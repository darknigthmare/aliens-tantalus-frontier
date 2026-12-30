// Independent portrait QA. Halloran uses the real Options import and story UI.
// CASSIUS UI/Canvas fixtures use the real definition/run/view/move/dialog APIs;
// they are not a completed station mission. No gameplay clock or actor is set.
import assert from 'node:assert/strict';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{createHash}from'node:crypto';
import{createRequire}from'node:module';
import{resolve,join}from'node:path';
import{execFileSync}from'node:child_process';
import{createDefaultSave}from'../src/save.js';
import{CINEMATIC_IDS_V188}from'../src/story-cinematics-v188.js';

const args=process.argv.slice(2),option=(name,fallback)=>{const i=args.indexOf(name);return i<0?fallback:args[i+1];};
const root=resolve(import.meta.dirname,'..'),base=new URL(option('--base-url',process.env.BASE_URL||'http://127.0.0.1:4173/')).href;
const output=resolve(option('--output','/workspace/work/pass7-confrontation/qa/source')),built=args.includes('--built');
assert.ok(!output.startsWith(root+'/'),'QA artifacts must remain outside the repository.');
await mkdir(output,{recursive:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=['src/confrontation-portrait-art-v192.js','src/confrontation-ui-v188.js','src/confrontation-v188.js','src/confrontation-state-v188.js','src/confrontation-entries-v188.js','src/story-dossier-v188.js','src/save.js','assets/story/confrontation-v192/halloran-crt.png','assets/story/confrontation-v192/cassius-core-ring.png'];
async function identity(){
 const rows=[];for(const path of files){const local=await readFile(join(root,path)),res=await fetch(new URL(path,base));assert.equal(res.status,200,path);const served=Buffer.from(await res.arrayBuffer());assert.equal(hash(served),hash(local),path+' served/source equality');rows.push({path,bytes:local.length,sha256:hash(local)});}
 let buildInfo=null;const res=await fetch(new URL('build-info.json',base));if(res.ok){const bytes=Buffer.from(await res.arrayBuffer());try{buildInfo={...JSON.parse(bytes.toString()),sha256:hash(bytes)};}catch{assert.equal(built,false,'Built mode requires valid build-info.json');}}
 if(built){assert.ok(buildInfo);for(const[name,key]of[['--expected-source-commit','sourceCommit'],['--expected-manifest-sha256','manifestSha256'],['--expected-build-info-sha256','sha256']]){const value=option(name);assert.ok(value,name+' is required in built mode');assert.equal(buildInfo[key],value,key);}}
 return{head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),qaSha256:hash(await readFile(new URL(import.meta.url))),files:rows,build:buildInfo?{sourceCommit:buildInfo.sourceCommit,manifestSha256:buildInfo.manifestSha256,buildInfoSha256:buildInfo.sha256}:null};
}
const before=await identity();await writeFile(join(output,'identity-before.json'),JSON.stringify(before,null,2)+'\n');
const index=await(await fetch(base)).text(),styles=[...index.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)/g)].map(m=>new URL(m[1],base).href);
const report={schema:192,baseUrl:base,built,startedAt:new Date().toISOString(),checks:[],captures:[],pageErrors:[],consoleErrors:[],requestFailures:[],sourceBefore:before,scope:{halloran:'Actual Options profile import and story hearing; real keyboard/click/touch/reload.',cassius:'Declared native definition/run/view/dialog UI fixture, not an S2 mission completion.',prepared:'Pure stage draws at identical declared times, plus native dialog lifecycle. No app RAF replacement or simulation clock injection.'}};
const check=(label,condition,evidence=null)=>{report.checks.push({label,passed:Boolean(condition),evidence});assert.ok(condition,label+': '+JSON.stringify(evidence));};
let pw;try{pw=await import('playwright');}catch{pw=createRequire(join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'qa-confrontation-v192.cjs'))('playwright');}
const browser=await pw.chromium.launch({headless:true,executablePath:option('--chromium',process.env.ATF_CHROMIUM_EXECUTABLE||'/usr/bin/chromium'),args:['--no-sandbox']});
const imagePath='/assets/story/confrontation-v192/',halloran=imagePath+'halloran-crt.png',cassius=imagePath+'cassius-core-ring.png';
const onePixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aCJkAAAAASUVORK5CYII=','base64');
const probe=()=>{
 const state=globalThis.__portraitArtQA={images:[],draws:[],attempts:[],drawError:false};
 const NativeImage=globalThis.Image,descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
 function ObservedImage(...args){const image=new NativeImage(...args);Object.defineProperty(image,'src',{configurable:true,get(){return descriptor.get.call(this);},set(value){descriptor.set.call(this,value);if(String(value).includes('/assets/story/confrontation-v192/'))state.images.push(image);}});return image;}
 ObservedImage.prototype=NativeImage.prototype;Object.setPrototypeOf(ObservedImage,NativeImage);globalThis.Image=ObservedImage;
 const draw=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){const path=String(image?.currentSrc||image?.src||'');if(!path.includes('/assets/story/confrontation-v192/'))return draw.call(this,image,...args);const row={path:new URL(path,location.href).pathname,at:performance.now(),connected:this.canvas.isConnected,args,dialog:this.canvas.closest('dialog')?.dataset.confrontationV188||null};state.attempts.push(row);if(state.drawError)throw Error('Declared portrait-only Canvas draw failure');const result=draw.call(this,image,...args);state.draws.push(row);return result;};
};
async function session({width=1280,reduced=false,mode='normal',delayed=false}={}){
 const context=await browser.newContext({viewport:{width,height:900},hasTouch:true,isMobile:width<500,serviceWorkers:'block',reducedMotion:reduced?'reduce':'no-preference'});
 await context.addInitScript(probe);await context.addInitScript(()=>localStorage.setItem('atf-language-v185','fr'));
 const page=await context.newPage();page.setDefaultTimeout(15000);
 page.on('pageerror',e=>report.pageErrors.push({mode,width,error:String(e)}));page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push({mode,width,error:m.text()});});page.on('requestfailed',q=>report.requestFailures.push({mode,width,url:q.url(),error:q.failure()?.errorText}));
 let release;const gate=new Promise(r=>release=r);
 await page.route('**/assets/story/confrontation-v192/*.png',async route=>{if(mode==='unavailable')return route.abort();if(mode==='wrong-dimensions')return route.fulfill({status:200,contentType:'image/png',body:onePixel});if(delayed)await gate;return route.continue();});
 return{context,page,release};
}
const hearing=page=>page.locator('dialog[data-confrontation-v188]');
const stored=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('atf-v47-profile-1')));
const run=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('atf-v47-profile-1'))?.storyCampaignV188?.confrontationsV188?.['act5-halloran-quay']);
const artStatus=page=>page.evaluate(()=>({draws:__portraitArtQA.draws,attempts:__portraitArtQA.attempts,images:__portraitArtQA.images.map(i=>({path:new URL(i.src,location.href).pathname,complete:i.complete,width:i.naturalWidth,height:i.naturalHeight,loadHandler:i.onload!==null,errorHandler:i.onerror!==null}))}));
async function shot(page,name,target=hearing(page)){const file=join(output,name+'.png');await target.screenshot({path:file});report.captures.push({name,path:file,sha256:hash(await readFile(file))});}
async function navigate(page,view){if(await page.locator('#menu-toggle').isVisible()&&!(await page.locator('.rail').getAttribute('class')).split(/\s+/).includes('open'))await page.locator('#menu-toggle').click();await page.locator('[data-view="'+view+'"]').click();}
async function importProfile(page,save){await page.goto(new URL('/tantalus/', base).href,{waitUntil:'domcontentloaded'});await page.locator('#title-start').click({timeout:45000});await page.locator('#title-options').click();await page.locator('#save-import').setInputFiles({name:'declared-halloran-story-profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});await page.waitForFunction(()=>document.querySelector('#save-import').value==='');await navigate(page,'command');await hearing(page).waitFor({state:'visible'});}
async function fixtureUI(page,{id='station-s2-cassius',reduced=false,roundSeconds=0}={}){
 await page.goto(new URL('manifest.webmanifest',base).href);await page.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+styles.map(h=>'<link rel="stylesheet" href="'+h+'">').join('')+'<button id="open-fixture">Open declared native hearing fixture</button>');
 await page.evaluate(async({id,reduced,roundSeconds})=>{
  const {createDefaultSave}=await import('/src/save.js'),api=await import('/src/confrontation-v188.js'),ui=await import('/src/confrontation-ui-v188.js');
  const key='atf-qa-portrait-ui-v192:'+id,raw=localStorage.getItem(key),save=raw?JSON.parse(raw):createDefaultSave();api.startConfrontationV188(save,id);
  const fixture=globalThis.__nativePortraitFixture={rafRequested:0,rafFired:0,closed:0,open:false,openedAt:null,moves:[],read:()=>JSON.parse(JSON.stringify(api.confrontationStateV188(save,id))),view:()=>api.confrontationViewV188(save,id)};
  document.querySelector('#open-fixture').onclick=()=>{fixture.open=true;fixture.openedAt=performance.now();fixture.handle=ui.openConfrontationDialogV188({reducedMotion:reduced,roundSeconds,getView:()=>api.confrontationViewV188(save,id),onMove:piece=>{const move=api.playConfrontationMoveV188(save,id,piece);fixture.moves.push({at:performance.now(),piece,round:move?.round});localStorage.setItem(key,JSON.stringify(save));return move;},onClose:()=>{fixture.open=false;fixture.closed++;},requestFrame:cb=>{fixture.rafRequested++;return requestAnimationFrame(()=>{fixture.rafFired++;cb();});}});};
 },{id,reduced,roundSeconds});
 await page.locator('#open-fixture').click();await hearing(page).waitFor({state:'visible'});
}
async function preparedPixels(page,mode){return page.evaluate(async mode=>{
 const ui=await import('/src/confrontation-ui-v188.js'),art=await import('/src/confrontation-portrait-art-v192.js'),api=await import('/src/confrontation-v188.js'),{createDefaultSave}=await import('/src/save.js');
 const rows=[];__portraitArtQA.drawError=mode==='canvas-draw-error';
 const difference=(a,b,predicate=()=>true)=>{let count=0;for(let y=0;y<360;y++)for(let x=0;x<960;x++)if(predicate(x,y)){const i=(y*960+x)*4;for(let c=0;c<4;c++)if(a[i+c]!==b[i+c])count++;}return count;};
 for(const profile of art.CONFRONTATION_PORTRAITS_V192){
  const save=createDefaultSave();api.startConfrontationV188(save,profile.id);const view=api.confrontationViewV188(save,profile.id),unchanged=JSON.stringify(view);let ready=false;
  const pool=art.createConfrontationPortraitPoolV192(view,{onReady:()=>ready=true});
  const im=__portraitArtQA.images.at(-1);for(let n=0;n<200&&im.onload!==null&&im.onerror!==null;n++)await new Promise(r=>setTimeout(r,25));
  if(im.onload!==null||im.onerror!==null)throw Error('Prepared image never settled');
  const all=[];
  for(const reduced of[false,true])for(const time of[0,1.75]){const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=960;a.height=b.height=360;const opts={time,reveal:1,reducedMotion:reduced};ui.drawConfrontationStageV188(a.getContext('2d'),view,{...opts,portraits:pool});ui.drawConfrontationStageV188(b.getContext('2d'),view,opts);const aa=a.getContext('2d').getImageData(0,0,960,360).data,bb=b.getContext('2d').getImageData(0,0,960,360).data;
   const disk=radius=>(x,y)=>Math.hypot(x+.5-116,y+.5-140)<=176*radius-.75;
   all.push({reduced,time,totalDifference:difference(aa,bb),center20Difference:difference(aa,bb,disk(.20)),eye14Difference:difference(aa,bb,disk(.14)),outerDifference:difference(aa,bb,(x,y)=>x>=28&&x<204&&y>=52&&y<228&&!disk(.20)(x,y)),pixels:aa,baseline:bb});}
  const normal=all.filter(x=>!x.reduced),still=all.filter(x=>x.reduced),disk14=(x,y)=>Math.hypot(x+.5-116,y+.5-140)<=176*.14-.75;
  rows.push({id:profile.id,ready,settledImage:{complete:im.complete,width:im.naturalWidth,height:im.naturalHeight},viewUnchanged:unchanged===JSON.stringify(view),centerComparisonScope:'Pixel centers entirely inside native radius(.20/.14), inset0.75px to exclude antialiased boundary only.',frames:all.map(({pixels,baseline,...row})=>row),pulseChange:difference(normal[0].pixels,normal[1].pixels,disk14),nativePulseChange:difference(normal[0].baseline,normal[1].baseline,disk14),stillDifference:difference(still[0].pixels,still[1].pixels)});pool.dispose();
 }
 return rows;
},mode);}

function fixture({ reducedMotion = false } = {}) {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false; save.scene = 'command';
  save.worldId = 'world-05-lethe'; save.galaxy.shipWorldIdV116 = 'world-05-lethe';
  save.galaxy.completedCampaignIds = [...new Set([...save.galaxy.completedCampaignIds, 'special-narrative-qz17', 'special-archive-relay', 'special-apc-convoy', 'special-c12-horde',
    'special-black-cocoon', 'station-s1', 'station-s2', 'station-s3', 'station-s4', 'colony-a-quai', 'act5-last-run', 'act5-depot-queen', 'act5-port-walls'])];
  save.stationV188 = { schema: 188, introHeard: true, cassius: 'rewrite', scenesSeen: ['s1', 's3', 's4'] };
  save.narrativeArchives = { ...save.narrativeArchives,
    discovered: { ...save.narrativeArchives.discovered, 'qz17-pda-loading-chief': { id: 'qz17-pda-loading-chief' }, 'qz17-email-logistics-denial': { id: 'qz17-email-logistics-denial' } },
    unlockedFlags: ['qz17-maintenance-bypass'] };
  const story = save.storyCampaignV188;
  story.cinematicsSeen = [...CINEMATIC_IDS_V188]; story.debriefSeen = [...new Set([...(story.debriefSeen || []), 'special-black-cocoon', 'special-c12-horde', 'special-apc-convoy', 'special-archive-relay', 'special-narrative-qz17'])];
  story.m577Manifest = { containers: 1, colonists: 4, resolved: true };
  story.interlude = { phase: 'resolved', crisisId: 'crisis-qa', outcome: 'destroyed' };
  story.act5 = { schema: 188, phase: 'final', recommended: 'hold', decision: { option: 'hold', ending: 'living-without-proof', decidedBy: 'echo-9', dossierCount: 5, signerEstablished: false, restitution: false, recoveryAttempt: false },
    advantages: [], bridge: 'freight', bridgeTimedOut: false, standoff: null, epilogueTalked: [], lockerRead: false };
  save.settings.reducedMotion = reducedMotion;
  return save;
}


let activePage;
try{
 // The historical fixture is imported through Options; eight pieces remain listed.
 for(const[width,reduced]of[[1280,false],[390,true]]){
  const{context,page,release}=await session({width,reduced,delayed:true});activePage=page;
  await importProfile(page,fixture({reducedMotion:reduced}));const a=await run(page),pending=await artStatus(page),count=await page.locator('[data-confrontation-piece-v188]').count();
  check('native Halloran '+width+': all eight dossier entries retained',count===8,{count});check('native Halloran '+width+': pending image leaves the complete placeholder',pending.draws.length===0);
  await shot(page,'halloran-'+width+'-pending');release();await page.waitForFunction(()=>__portraitArtQA.draws.some(x=>x.path.endsWith('/halloran-crt.png')));
  const loaded=await artStatus(page);check('native Halloran '+width+': delayed image drawn without changing its run',JSON.stringify(await run(page))===JSON.stringify(a),{reduced,draw:loaded.draws[0],image:loaded.images.find(i=>i.path.endsWith('/halloran-crt.png'))});
  const fit=await hearing(page).evaluate(d=>({dialog:d.scrollWidth<=d.clientWidth+1,page:document.documentElement.scrollWidth<=innerWidth+1}));check('native Halloran '+width+': controls fit',fit.dialog&&fit.page,fit);await shot(page,'halloran-'+width+'-loaded');
  await page.keyboard.press('Escape');check('native Halloran '+width+': Escape retains the hearing',await hearing(page).isVisible());
  await page.keyboard.press('1');await page.locator('[data-confrontation-piece-v188="pda-email"]').click();const saved=await run(page);check('native Halloran '+width+': keyboard and click commit two real exchanges',saved.round===2&&saved.credibility===2&&saved.ground===2,saved);
  await page.goto(new URL('/tantalus/', base).href,{waitUntil:'domcontentloaded'});await page.locator('#title-start').click({timeout:45000});await page.locator('#title-continue').click();await hearing(page).waitFor({state:'visible'});
  check('native Halloran '+width+': reload preserves round, spent pieces and credibility',JSON.stringify(await run(page))===JSON.stringify(saved),await run(page));await page.waitForFunction(()=>__portraitArtQA.draws.some(x=>x.path.endsWith('/halloran-crt.png')));await shot(page,'halloran-'+width+'-reloaded');
  await page.locator('[data-confrontation-silence-v188]').tap();for(let n=0;n<8&&await page.locator('[data-confrontation-silence-v188]').count();n++)await page.keyboard.press('s');
  check('native Halloran '+width+': real silences conclude without granting a piece',(await run(page)).status==='lost'&&(await page.locator('[data-confrontation-piece-v188]').count())===0,await run(page));
  await page.locator('[data-confrontation-continue-v188]').click();await page.locator('dialog[data-act5-scene-v188="quay-standoff"]').waitFor({state:'visible'});check('native Halloran '+width+': existing quay outcome follows',(await stored(page)).storyCampaignV188.act5.standoff==='held');await context.close();
 }
 // A native close before the network response must detach the real image handlers.
 {
  const{context,page,release}=await session({width:390,reduced:true,delayed:true});activePage=page;await importProfile(page,fixture({reducedMotion:true}));
  for(let n=0;n<9&&await page.locator('[data-confrontation-silence-v188]').count();n++)await page.keyboard.press('s');
  await page.locator('[data-confrontation-continue-v188]').click();const closed=await artStatus(page);check('native close before load clears both handlers',closed.images.filter(i=>i.path===halloran).every(i=>!i.loadHandler&&!i.errorHandler)&&closed.draws.length===0,closed);
  release();await page.waitForFunction(()=>__portraitArtQA.images.filter(i=>i.src.endsWith('/halloran-crt.png')).every(i=>i.complete&&i.naturalWidth===1254));
  const late=await artStatus(page);check('native late decode paints no detached or subsequent canvas',late.draws.length===0&&late.images.filter(i=>i.path===halloran).every(i=>!i.loadHandler&&!i.errorHandler),late);await shot(page,'native-closed-before-decode',page.locator('dialog[data-act5-scene-v188="quay-standoff"]'));await context.close();
 }
 // Real CASSIUS dialog, entered by the explicitly declared native UI fixture.
 for(const width of[1280,390]){
  const{context,page,release}=await session({width,reduced:true,delayed:true});activePage=page;await fixtureUI(page,{reduced:true});const old=await page.evaluate(()=>__nativePortraitFixture.read());release();await page.waitForFunction(()=>__portraitArtQA.draws.some(x=>x.path.endsWith('/cassius-core-ring.png')));
  check('CASSIUS UI '+width+': image arrival redraws reduced-motion without advancing the native run',JSON.stringify(await page.evaluate(()=>__nativePortraitFixture.read()))===JSON.stringify(old));
  check('CASSIUS UI '+width+': reduced-motion loads without creating a RAF loop',await page.evaluate(()=>__nativePortraitFixture.rafRequested===0));await shot(page,'cassius-'+width+'-loaded');
  await page.locator('[data-confrontation-silence-v188]').tap();const saved=await page.evaluate(()=>__nativePortraitFixture.read());await page.reload();await fixtureUI(page,{reduced:true});check('CASSIUS UI '+width+': native move fixture survives reload without reset',JSON.stringify(await page.evaluate(()=>__nativePortraitFixture.read()))===JSON.stringify(saved),saved);
  for(let n=0;n<6&&await page.locator('[data-confrontation-silence-v188]').count();n++)await page.keyboard.press('s');await page.locator('[data-confrontation-continue-v188]').click();check('CASSIUS UI '+width+': native closure has no RAF loop',await page.evaluate(()=>__nativePortraitFixture.closed===1&&__nativePortraitFixture.rafRequested===0));await context.close();
 }
 // Separate pressure-mode UI fixture: real performance.now/RAF, never a fake
 // clock. The declared network hold is transport only; roundSeconds remains2.
 {
  const{context,page,release}=await session({width:390,reduced:true,delayed:true});activePage=page;
  await fixtureUI(page,{reduced:true,roundSeconds:2});await new Promise(r=>setTimeout(r,700));release();
  await page.waitForFunction(()=>__portraitArtQA.draws.some(x=>x.path.endsWith('/cassius-core-ring.png')));
  const loaded=await page.evaluate(()=>({open:__nativePortraitFixture.openedAt,ready:__portraitArtQA.draws.find(x=>x.path.endsWith('/cassius-core-ring.png')).at,run:__nativePortraitFixture.read()}));
  check('prepared real-time pressure: image arrives before the unchanged first deadline',loaded.run.round===0&&loaded.ready-loaded.open>=600&&loaded.ready-loaded.open<1800,loaded);
  await page.waitForFunction(()=>__nativePortraitFixture.moves.length>0);
  const timing=await page.evaluate(()=>({open:__nativePortraitFixture.openedAt,ready:__portraitArtQA.draws.find(x=>x.path.endsWith('/cassius-core-ring.png')).at,first:__nativePortraitFixture.moves[0]}));
  check('prepared real-time pressure: load did not restart the native two-second timer',timing.first.at-timing.open>=1900&&timing.first.at<timing.ready+1800,timing);
  for(let n=0;n<6&&await page.locator('[data-confrontation-silence-v188]').count();n++)await page.keyboard.press('s');await page.locator('[data-confrontation-continue-v188]').click();await context.close();
 }
 // CASSIUS also closes natively while its image is still pending. Its explicit
 // reduced-motion dialog scheduler must stay at zero after the real decode.
 {
  const{context,page,release}=await session({width:390,reduced:true,delayed:true});activePage=page;await fixtureUI(page,{reduced:true});
  for(let n=0;n<6&&await page.locator('[data-confrontation-silence-v188]').count();n++)await page.keyboard.press('s');await page.locator('[data-confrontation-continue-v188]').click();
  const closed=await artStatus(page);check('CASSIUS pending closure detaches native image handlers',closed.images.filter(i=>i.path===cassius).every(i=>!i.loadHandler&&!i.errorHandler)&&closed.draws.length===0,closed);
  release();await page.waitForFunction(()=>__portraitArtQA.images.filter(i=>i.src.endsWith('/cassius-core-ring.png')).every(i=>i.complete&&i.naturalWidth===1254));
  const late=await artStatus(page);check('CASSIUS late decode schedules no RAF or detached draw',late.draws.length===0&&await page.evaluate(()=>__nativePortraitFixture.closed===1&&__nativePortraitFixture.rafRequested===0),late);await context.close();
 }
 for(const mode of['normal','unavailable','wrong-dimensions','canvas-draw-error']){
  const{context,page,release}=await session({mode});activePage=page;release();await fixtureUI(page);const rows=await preparedPixels(page,mode);
  for(const row of rows){check('prepared '+mode+' '+row.id+': view is immutable',row.viewUnchanged);for(const frame of row.frames){if(mode==='normal'){check('prepared '+row.id+': original visibly changes the stage',frame.totalDifference>0);if(row.id==='station-s2-cassius')check('CASSIUS exact native .20 pulse aperture and .14 eye',frame.center20Difference===0&&frame.eye14Difference===0&&frame.outerDifference>0,frame);}else check('prepared '+mode+' '+row.id+': complete native fallback pixels',frame.totalDifference===0,frame);}check('prepared '+row.id+': reduced-motion stage is stable',row.stillDifference===0);if(row.id==='station-s2-cassius')check('CASSIUS native pulse keeps its actual time variation',row.pulseChange===row.nativePulseChange&&row.pulseChange>0,row);}
  await writeFile(join(output,'prepared-'+mode+'.json'),JSON.stringify({mode,rows},null,2)+'\n');await context.close();
 }
 check('only explicitly aborted portrait requests failed',report.requestFailures.every(row=>row.mode==='unavailable'&&new URL(row.url).pathname.startsWith(imagePath)),report.requestFailures);
 check('no page errors',report.pageErrors.length===0,report.pageErrors);report.ok=true;
}catch(error){report.ok=false;report.error=String(error?.stack||error);if(activePage&&!activePage.isClosed())await activePage.screenshot({path:join(output,'failure.png'),fullPage:true}).catch(()=>{});process.exitCode=1;
}finally{
 await browser.close();try{report.sourceAfter=await identity();assert.deepEqual(report.sourceAfter,before);report.sourcesStable=true;}catch(error){report.sourcesStable=false;report.identityError=String(error);report.ok=false;process.exitCode=1;}
 report.finishedAt=new Date().toISOString();await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({ok:report.ok,passed:report.checks.filter(c=>c.passed).length,checks:report.checks.length,captures:report.captures.length,report:join(output,'report.json'),sourcesStable:report.sourcesStable,error:report.error||null}));
}
