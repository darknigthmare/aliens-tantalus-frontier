// Dev-only WebGL2 probes. The simulation tests use the same stage without GL.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-landing');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks={shots:[]};
const page=await browser.newPage({viewport:{width:940,height:544}});
page.setDefaultTimeout(220000);
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('planet-lab.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 checks.init=await page.evaluate(async base=>{
  const {planetLab}=await import('/planet-lab.mjs');
  const channels={base,tiles:'rendering/planet-tiles.mjs',terrain:'game/planet-terrain.mjs',solar:'game/solar-system.mjs',
   sky:'rendering/sky-shells.mjs',layers:'game/air-layers.mjs'};
  const load=id=>import('/@fs/'+base+id);
  const [{createPlanetSite},{createPlanetSiteView},ui,l]=await Promise.all([
   load('game/planet-site.mjs'),load('rendering/planet-site-view.mjs'),import('/planet-site-panel.mjs'),planetLab(channels)
  ]);
  window.lab=l;
  const {T,scene,renderer,stage,camera,f}=l;
  window.view=createPlanetSiteView(T,scene,{renderer});
  const body=l.SOLAR_SYSTEM.bodies.find(b=>b.id==='moon');
  const options={body,lat:0,lon:0,yaw:0};
  window.reload=(resume=true)=>{
   const checkpoint=resume?JSON.parse(JSON.stringify(site.checkpoint())):null;
   window.site?.dispose();window.site=createPlanetSite({...options,checkpoint});
   return checkpoint?.state.role;
  };
  window.cmd=id=>{
   const r=site.command(id);if(!r.ok)throw Error(id+' / '+r.reason);return r;
  };
  window.walk=(seconds,input={})=>{
   for(let j=0;j<Math.round(seconds*20);j++)site.step(.05,input);
   return site.drain();
  };
  window.draw=async(refine=false)=>{
   const o=site.observer();
   Object.assign(f,o,{body,time:site.state.time,quality:1,calm:false});
   f.sun.set(-.35,.64,.14).normalize();
   camera.position.set(0,f.altitudeM,0);camera.rotation.set(f.pitch,Math.PI+f.yaw,0,'YXZ');
   camera.fov=f.fov;camera.updateProjectionMatrix();stage.update(f);
   if(refine)for(let i=0;i<120&&stage.tiles.stats().pending;i++){
    await new Promise(resolve=>setTimeout(resolve,12));stage.update(f);
   }
   view.update(f,site);renderer.render(scene,camera);
  };
  window.shot=async refine=>{
   await draw(refine);
   const p=site.field.player,s=site.state;
   const obj=name=>view.root.getObjectByName(name);
   const raw=renderer.domElement.toDataURL('image/png').split(',')[1];
   const q=new T.Vector3(),hand=obj('player-held'),apc=view.apc?.root;
   let offset=null;
   if(obj('lane-C-02'))throw Error('Range markers outside the firing range');
   if(s.role==='marine'){
    hand.parent.getWorldPosition(q);offset=q.distanceTo(camera.position);
    if(!(offset<.0005))throw Error('Observer and weapon axes diverge');
   }
   const matrix=apc?.matrixWorld.clone().premultiply(view.root.matrixWorld.clone().invert());
   if(matrix&&s.apc&&Math.hypot(...[12,13,14].map((k,j)=>matrix.elements[k]-s.apc['xyz'[j]]))>.03)throw Error('APC render out of sync');
   const frame={role:s.role,station:site.turret?.active?site.turret.state.station:null,phase:site.cargo?.state.phase,
    eye:offset,weapon:site.field.arsenal.active,held:hand?.visible,deck:!!obj('m577-field-deck')?.visible,samples:s.survey.samples.length,shots:p.shots,mounted:s.shots,
    status:ui.siteReadout(site).status,geometry:renderer.info.memory.geometries,draws:renderer.info.render.calls,
    objects:site.scatter.stats().objects,children:scene.children.length};
   return {raw,frame};
  };
  reload(false);walk(1.7);
  return {body:body.id,role:site.state.role};
 },base);
 async function capture(name,refine=false){
  const {raw,frame}=await page.evaluate(refine=>shot(refine),refine);
  const data=Buffer.from(raw,'base64');
  assert.ok(data.length>9000,name+' has no discernible view');
  checks.shots.push({name,...frame,bytes:data.length});await writeFile(resolve(output,name+'.png'),data);
  console.log(name,frame.role,frame.phase,frame.draws,data.length);
  return frame;
 }
 await capture('01-lander',true);
 await page.evaluate(()=>{cmd('deploy');walk(8.35);cmd('leave');walk(.1,{yaw:1.55,pitch:.1});});
 await capture('02-ramp',true);
 await page.evaluate(()=>{walk(12);walk(.25,{yaw:-.594,pitch:-.241});cmd('scan');walk(.26,{yaw:-.594,pitch:-.241});});
 const scan=await capture('03-scan');assert.equal(scan.role,'marine');assert.ok(scan.held&&scan.deck);
 await page.evaluate(()=>{cmd('probe');walk(2.6,{yaw:-.38,pitch:-.197});});
 await capture('04-pups');
 await page.evaluate(()=>{walk(.1,{yaw:-.595,pitch:-.244,fire:true});});
 assert.ok((await capture('05-field')).shots>0);
 await page.evaluate(()=>{walk(.66,{yaw:-.19,pitch:-.114});cmd('beacon');walk(.1,{yaw:-.19,pitch:-.094});});
 await capture('06-beacon');
 await page.evaluate(()=>{
  cmd('beacon');cmd('probe');walk(2.2);const q=site.nearby().deposits[0];
  walk(1.3,{forward:1,yaw:q.yaw,pitch:-.49});walk(.5);cmd('sample');walk(.45);reload();walk(.3);
 });
 await capture('06b-sample',true);
 await page.evaluate(()=>{
  walk(1);const q=site.nearby().vehicle;
  walk((q.distance-1.42)/2.69,{forward:1,yaw:q.yaw,pitch:-.07});walk(.4);
  cmd('store');walk(1);cmd('board');walk(.2);
 });
 const driver=await capture('07-driver',true);assert.equal(driver.role,'apc');assert.equal(driver.samples,1);
 await page.evaluate(()=>{cmd('turret');walk(.24,{yaw:0,pitch:-.055});walk(.05,{fire:true});});
 const roof=await capture('08-roof');assert.equal(roof.station,'roof');assert.ok(roof.mounted>0);
 await page.evaluate(()=>{walk(.3);cmd('mount');walk(.76,{yaw:.12,pitch:-.09});walk(.05,{fire:true});});
 const nose=await capture('09-nose');assert.equal(nose.station,'nose');assert.ok(nose.mounted>roof.mounted);
 await page.evaluate(()=>{walk(.36);cmd('turret');walk(1,{forward:1});walk(1,{brake:true});});
 await capture('09b-rut',true);
 await page.evaluate(()=>{walk(1.6,{forward:-1});walk(1.65,{brake:true});cmd('load');walk(4);reload();walk(.2,{yaw:2.79,pitch:.154});});
 await capture('10-return',true);
 await page.evaluate(()=>{walk(17,{yaw:2.9,pitch:.1});});
 const end=await capture('11-secured');assert.ok(!end.deck&&end.phase==='secured');
 checks.departure=await page.evaluate(()=>{
  walk(2.7,{forward:1,yaw:site.nearby().home.yaw,pitch:0});walk(.5);cmd('board');
  const r=site.departure();return {ok:r.ok,bay:r.cargo?.phase,rounds:r.apc?.rounds,samples:r.journal?.survey.samples.map(q=>q.place)};
 });
 assert.ok(checks.departure.ok);assert.equal(checks.departure.bay,'transit');
 assert.equal(checks.departure.rounds,48-nose.mounted);assert.deepEqual(checks.departure.samples,['ship']);
 checks.cleanup=await page.evaluate(()=>{
  view.dispose();view.dispose();site.dispose();
  const left=lab.scene.getObjectByName('planet-away-party')?.name;
  lab.dispose();return {left:left??null};
 });
 assert.equal(checks.cleanup.left,null);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({...checks,errors},null,2));
 await browser.close();
}
