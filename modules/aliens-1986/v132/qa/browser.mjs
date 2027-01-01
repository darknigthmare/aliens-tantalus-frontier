/* Real derived game UI. Prepared image cases use declared zero-time animation
 * frames; the final keyboard round trip uses the unmodified native clock. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,sep} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {renderAliens1986RasterV116,parseAliens1986RegistryV116} from '../../../../scripts/derive-aliens1986-raster-v116.mjs';
import {FRAME_ASSETS_V132} from '../frame-assets-v132.mjs';
import * as O from '../../v114/src/operation-v114.mjs';
import {ROOMS,exitsFor} from '../../v114/src/operation-scenes-v114.mjs';
import {hatchBox} from '../../v114/src/contact-v114.mjs';
import {canStand} from '../../v114/src/spatial-core-v108.mjs';
import * as N from '../../v114/src/engineering-v114.mjs';
import {nativeDoorReadyV129,advanceDoorFixtureV129} from '../../v129/qa/door-frame-fixtures-v129.mjs';

const root=resolve(import.meta.dirname,'../../../..');
const output=resolve(process.argv[2]||'/workspace/tantalus-uscm-review/aliens-v132');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
let pw;
try{pw=await import('playwright');}
catch{pw=createRequire(join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'aliens-v132.cjs'))('playwright');}
await mkdir(output,{recursive:true});
const derived=await renderAliens1986RasterV116({root});
const {registry,start,end}=parseAliens1986RegistryV116(derived.html);
const baseline=structuredClone(registry),renderer=baseline['preview/renderer.mjs'];
const install=/^installFramesV132\(Renderer,[^\n]*\);\n/m;
assert.ok(install.test(renderer.source));
renderer.source=renderer.source.replace(install,'').replace('    this.rasterInternalFrameV132(d,world);\n','');
renderer.sha256=sha(renderer.source);
const before=derived.html.slice(0,start)+JSON.stringify(baseline).replace(/<\//g,'<\\/')+derived.html.slice(end);
const server=createServer(async(req,res)=>{
 try{
  let path=new URL(req.url,'http://fixture.invalid').pathname;
  if(path==='/before/dlc/aliens-1986/game.html'||path==='/after/dlc/aliens-1986/game.html'){
   res.setHeader('content-type','text/html');return res.end(path.startsWith('/before/')?before:derived.html);
  }
  path=path.replace(/^\/(?:before|after)\//,'/');
  if(path==='/favicon.ico'){res.statusCode=204;return res.end();}
  const file=resolve(root,'.'+decodeURIComponent(path));
  if(!file.startsWith(root+sep)||!path.startsWith('/assets/'))throw Error('Unreviewed request');
  res.setHeader('content-type','image/png');res.end(await readFile(file));
 }catch{res.statusCode=404;res.end('not found');}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port;
const browser=await pw.chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
const report={ok:false,gameSha256:derived.sha256,assetRevision:derived.assetRevision,assetCount:derived.assets.length,
 browser:browser.version(),cases:[],native:null,errors:[],fixtures:[
  'Real canonical derived game and public JSON-import control, not a gallery renderer.',
  'Prepared frame cases declare closed initial links and clear team/enemy observation positions. Native timed strikes and bracing produce structural finishes; image comparisons use zero-time native frames.',
  'Before uses the identical derived game with only V132 installation and its internal-door draw hook omitted.',
  'Blocked-image cases deliberately abort the nine V132 PNGs; no game state, collider or native drawing is replaced.',
  'The keyboard journey begins with the existing declared V129 team/enemy positions, then uses real-time native controls.'
 ]};
function spec(id){
 const rail=id.startsWith('rail'),front=id==='frame-breached',roomId=rail||front?'v106-hadley':'v107-operations';
 const session=nativeDoorReadyV129({stock:id.endsWith('reinforced')});
 session.roomId=roomId;if(!session.visitedRooms.includes(roomId))session.visitedRooms.push(roomId);
 const exit=exitsFor(roomId).find(e=>e.id===(rail?'hadley-to-ops':front?'hadley-to-mess':'ops-to-logistics'));
 const h=session.engineering.links[exit.linkId],link=session.contacts.links[exit.linkId];
 for(const gate of Object.values(session.contacts.links)){gate.open=false;gate.changedAt=session.elapsed;}
 const player=O.player(session);
 const world=O.currentWorld(session);
 const approach=N.approach(world,player,exit);assert.ok(approach,id+' control approach');Object.assign(player,approach,{roomId});
 for(const actor of session.team.filter(a=>a.recruited&&a.roomId!==roomId)){
  let point;
  for(let dz=0;dz<160&&!point;dz+=32)for(let dx=0;dx<320&&!point;dx+=32){
   const candidate={x:player.x+dx,z:Math.min(340,player.z+dz)};
   if(canStand(world,candidate,actor.radius))point=candidate;
  }
  assert.ok(point,'A clear declared team start is required');Object.assign(actor,point,{roomId});
 }
 O.assemble(session);
 if(id.endsWith('reinforced')){
  const action=N.begin(session,'brace');assert.equal(action.ok,true,action.reason);
  advanceDoorFixtureV129(session,N.RULES.braceTime+.05);assert.equal(h.brace,N.RULES.brace);
 }else if(id.endsWith('damaged')||id.endsWith('breached')){
  const source=Object.values(session.worlds).find(w=>w.actors.some(a=>a.id==='warrior-a'));
  const actor=source.actors.find(a=>a.id==='warrior-a'),peerWorld=session.worlds[exit.to.room];
  const peer=exitsFor(peerWorld.scene.id).find(e=>e.linkId===exit.linkId);
  source.actors=source.actors.filter(a=>a!==actor);peerWorld.actors.push(actor);
  const point=N.approach(peerWorld,actor,peer);assert.ok(point,id+' striking approach');
  Object.assign(actor,point,{route:[],phase:'idle',clock:0});
  Object.assign(session.contacts.brains[actor.id],{mode:'investigate',stimulus:{roomId,x:player.x,z:player.z,at:session.elapsed,expires:session.elapsed+24,kind:'trail'}});
  for(let t=0;t<12&&(id.endsWith('damaged')?h.hp===100:!h.breached);t+=.025){
   N.tryBreach(session,peerWorld,actor,.025);advanceDoorFixtureV129(session,.025);
  }
  assert.ok(h.hits>0,id+' native hit');assert.equal(h.breached,id.endsWith('breached'));
 }
 player.x=rail?1240:front?750:190;
 O.assemble(session);const state=O.exportSession(session),restored=O.importSession(state);assert.equal(restored.ok,true,id+': '+restored.reason);
 const box=hatchBox(exit),camera=Math.max(0,Math.min(O.currentWorld(session).scene.width-1280,player.x-550));
 return{id,roomId,exitId:exit.id,state,aperture:[box.x-camera-1,265+box.z*.86-box.h-1,box.w+2,box.h+box.d*.86+2]};
}
async function exportState(page){
 if(!await page.locator('#pause-panel').isVisible())await page.keyboard.press('Escape');
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
 return JSON.parse(await readFile(await download.path(),'utf8'));
}
async function prepared(kind,spec,blocked=false){
 const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>{errors.push(String(e));console.error(kind,spec.id,String(e));});
 if(blocked)await page.route('**/assets/story/aliens1986-pass16/*.png',route=>route.abort());
 await page.addInitScript(()=>{
  const queue=[],raf=window.requestAnimationFrame.bind(window);let time=0;window.qaFrame=()=>queue.shift()?.(time);
  window.requestAnimationFrame=fn=>fn.name==='frame'?(queue.push(fn),queue.length):raf(fn);
  window.qaFrameDraws=[];window.qaPending=0;window.qaRequested=0;
  const NativeImage=window.Image;
  window.Image=class extends NativeImage{
   constructor(){super();this.addEventListener('load',()=>window.qaPending--,{once:true});this.addEventListener('error',()=>window.qaPending--,{once:true});}
   set src(url){window.qaPending++;window.qaRequested++;super.src=url;}get src(){return super.src;}
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==='scene'&&image.src?.includes('/assets/story/aliens1986-pass16/'))window.qaFrameDraws.push(image.src.split('/').at(-1));
   return draw.call(this,image,...args);
  };
 });
 await page.goto(base+'/'+kind+'/dlc/aliens-1986/game.html');
 await page.waitForFunction(()=>typeof document.querySelector('#import-file').onchange==='function');
 await page.locator('#import-file').setInputFiles({name:'declared-v132-'+spec.id+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(spec.state))});
 await page.locator('#pause-panel').waitFor({state:'visible'});await page.locator('#pause-panel button.primary[data-close]').click();
 let stable=0,lastRequested=-1;
 for(let n=0;n<240;n++){
  await page.evaluate(()=>window.qaFrame());await page.waitForTimeout(100);
  const state=await page.evaluate(()=>({pending:window.qaPending,requested:window.qaRequested}));
  stable=state.pending===0&&state.requested===lastRequested?stable+1:0;lastRequested=state.requested;
  if(stable>=2)break;
 }
 await page.evaluate(()=>{window.qaFrameDraws=[];window.qaFrame();});
 const frame=await page.evaluate(async aperture=>{
  const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');
  const hash=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const [x,y,w,h]=aperture,l=Math.max(0,Math.ceil(x)),t=Math.max(0,Math.ceil(y)),r=Math.min(canvas.width,Math.floor(x+w)),b=Math.min(canvas.height,Math.floor(y+h));
  return{png:canvas.toDataURL('image/png').split(',')[1],pixels:await hash(ctx.getImageData(0,0,canvas.width,canvas.height).data),
   aperture:await hash(ctx.getImageData(l,t,r-l,b-t).data),draws:window.qaFrameDraws,pending:window.qaPending};
 },spec.aperture);
 const saved=await exportState(page);
 const capture=kind+'-'+spec.id+(blocked?'-blocked':'')+'.png';
 await writeFile(join(output,capture),Buffer.from(frame.png,'base64'));delete frame.png;
 const result={id:spec.id,kind,blocked,roomId:spec.roomId,exitId:spec.exitId,capture,...frame};
 assert.deepEqual(errors,[],spec.id);assert.equal(result.pending,0,spec.id);
 await context.close();return{result,saved};
}
try{
 for(const asset of FRAME_ASSETS_V132){
  const s=spec(asset.id),a=await prepared('before',s),b=await prepared('after',s);
  assert.deepEqual(b.saved,a.saved,asset.id+' real game exports');
  assert.equal(a.result.draws.length,0);assert.ok(b.result.draws.includes(asset.id+'.png'),asset.id);
  assert.notEqual(a.result.pixels,b.result.pixels,asset.id+' visible change');
  assert.equal(a.result.aperture,b.result.aperture,asset.id+' native aperture pixels');
  report.cases.push({before:a.result,after:b.result,stateEqual:true,apertureEqual:true});
  if(['rail-intact','frame-breached','frame-reverse'].includes(asset.id)){
   const fallback=await prepared('after',s,true);assert.deepEqual(fallback.saved,a.saved);
   assert.equal(fallback.result.draws.length,0);assert.equal(fallback.result.pixels,a.result.pixels);
   report.cases.push({before:a.result,after:fallback.result,stateEqual:true,exactFallbackPixels:true});
  }
  console.log(asset.id+' rendered in native game');
 }
 const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',dialog=>dialog.accept());
 await page.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==='scene'&&/\/ripley-(idle|walk|interact)-right\.png$/.test(image.src||''))window.qaPlayerX=this.getTransform().e;
   return draw.call(this,image,...args);
  };
 });
 await page.goto(base+'/after/dlc/aliens-1986/game.html');
 await page.waitForFunction(()=>typeof document.querySelector('#import-file').onchange==='function');
 const initial=O.exportSession(nativeDoorReadyV129());
 await page.locator('#import-file').setInputFiles({name:'declared-native-start.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(initial))});
 await page.locator('#pause-panel button.primary[data-close]').click();await page.keyboard.press('r');
 await page.waitForFunction(()=>document.querySelector('#hatch-status').textContent.includes('FERMÉ'));
 await page.keyboard.press('e');assert.ok((await page.locator('#room-title').textContent()).includes('Hadley'));
 await page.keyboard.press('r');await page.waitForFunction(()=>document.querySelector('#hatch-status').textContent.includes(' · OUVERT · '));
 await page.keyboard.press('e');await page.waitForTimeout(350);const arrived=await exportState(page);
 assert.equal(arrived.roomId,'v114-colony-mess');assert.equal(arrived.transitions,initial.transitions+1);
 await page.locator('#pause-panel button.primary[data-close]').click();await page.locator('#scene').focus();
 await page.keyboard.down('ArrowLeft');try{await page.waitForFunction(()=>window.qaPlayerX<112,{timeout:10000});}finally{await page.keyboard.up('ArrowLeft');}
 await page.keyboard.press('e');await page.waitForTimeout(350);const returned=await exportState(page);
 assert.equal(returned.roomId,initial.roomId);assert.equal(returned.transitions,initial.transitions+2);assert.equal(returned.step,initial.step);
 assert.ok(returned.team.filter(a=>a.recruited).every(a=>a.roomId===returned.roomId));
 await page.locator('#save').click();await page.locator('#back-menu').click();await page.reload();
 await page.waitForFunction(()=>typeof document.querySelector('#load-menu').onclick==='function');await page.locator('#load-menu').click();
 const restored=await exportState(page);assert.deepEqual(restored,returned);assert.deepEqual(errors,[]);
 report.native={keyboard:true,closedPassageRefused:true,openedNatively:true,teamRoundTrip:true,transitions:2,chapterUnchanged:true,saveReloadEqual:true,errors};
 await context.close();report.ok=true;
}catch(error){report.errors.push(String(error.stack||error));throw error;}
finally{
 await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
 await browser.close();await new Promise(done=>server.close(done));
}
console.log(JSON.stringify({ok:report.ok,preparedComparisons:report.cases.length,native:report.native,output}));
