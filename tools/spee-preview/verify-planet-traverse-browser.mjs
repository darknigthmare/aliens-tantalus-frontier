// Cross 15 km under power, render a remote terminal and reload the carrier in the real landing view.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-landing-traverse');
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
  const {createStellarAtlas}=await load('game/stellar-atlas.mjs'),atlas=createStellarAtlas();
  const {outposts}=await load('game/planet-outposts.mjs');
  let body=atlas.get('OR-17').bodies[0],options={};
  window.click=id=>{
   const a=ui.siteActions(site).find(a=>a.id===id);
   if(!a?.enabled)throw Error(id+' / '+(a?.reason??'unavailable'));
   return cmd(id);
  };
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
   if(matrix&&s.apc&&site.motors.present()&&Math.hypot(...[12,13,14].map((k,j)=>matrix.elements[k]-s.apc['xyz'[j]]))>.03)throw Error('APC render out of sync');
   const frame={role:s.role,station:site.turret?.active?site.turret.state.station:null,phase:site.cargo?.state.phase,
    eye:offset,weapon:site.field.arsenal.active,held:hand?.visible,
    health:s.apc.hp,fuel:s.apc.fuel,shifts:s.traverse.shift,metres:s.traverse.metres,crew:s.crew.map(m=>m.mount),
    offBase:site.land.away,hull:!!view.main?.root.visible,gl:renderer.getContext().getError(),
    approach:!!obj('ophir-service-track')?.visible,reflectors:obj('road-reflectors')?.count??0,
    grooves:obj('wheel-grooves')?.count??0,terminal:site.facilities.sites.length,route:site.destination,
    geometry:renderer.info.memory.geometries,draws:renderer.info.render.calls,
    objects:site.scatter.stats().objects,children:scene.children.length};
   return {raw,frame};
  };
  const {moveSurface}=await load('game/flight-corridor.mjs');
  const {testDrive}=await import('/planet-traverse-driver.mjs');
  const goal=outposts(body)[0],start=moveSurface(goal.landing,Math.PI,7500/body.radiusM);
  options={body,...start,yaw:0,perks:{airless:true},crew:[{id:'deshmukh'},{id:'mensah'}]};
  reload(false);
  window.controls=testDrive({active:()=>site,resume:()=>reload(),command:cmd,step:walk});
  site.navigate({...goal.landing,fr:goal.fr,en:goal.en,id:goal.id});
  return {body:body.id,role:site.state.role};
 },base);
 async function capture(name,refine=false){
  const {raw,frame}=await page.evaluate(refine=>shot(refine),refine);
  const data=Buffer.from(raw,'base64');
  assert.ok(data.length>9000,name+' has no discernible view');assert.equal(frame.gl,0);
  checks.shots.push({name,...frame,bytes:data.length});await writeFile(resolve(output,name+'.png'),data);
  console.log(name,frame.role,frame.phase,frame.draws,data.length);
  return frame;
 }

 const first=await capture('01-approach',true);
 assert.ok(first.approach&&first.reflectors>16&&first.grooves>24);
 await page.evaluate(()=>{controls.deploy();controls.drive(false,7110);});
 const ride=await capture('02-on-track',true);
 assert.equal(ride.role,'apc');assert.equal(ride.crew[0].unit,'apc');
 await page.evaluate(()=>controls.drive(false,6700));
 const shifted=await capture('03-moving-origin',true);
 assert.ok(shifted.offBase&&shifted.shifts===1&&!shifted.hull);
 await page.evaluate(()=>controls.drive(false,950));
 const outskirts=await capture('04-cendres',true);
 assert.ok(outskirts.terminal>0&&outskirts.reflectors>28);
 await page.evaluate(()=>{controls.drive();reload();});
 const end=await capture('05-arrival',true);
 assert.ok(end.route.arrived&&end.metres>7460&&end.health===300&&end.shifts===9);
 await page.evaluate(()=>{click('leave');walk(.55,{pitch:-.24});click('routeMenu');click('routeFollow');});
 const foot=await capture('06-dismounted',true);
 assert.ok(foot.route.distance>7460&&foot.held);
 await page.evaluate(()=>{cmd('board');walk(.45);controls.turn();controls.drive(true,700);});
 const back=await capture('07-return',true);assert.ok(back.route.distance>6500);
 await page.evaluate(()=>controls.drive(true,6902));
 const last=await capture('08-last-shift',true);assert.ok(last.offBase);
 await page.evaluate(()=>controls.drive(true));
 const south=await capture('09-dropship',true);assert.ok(!south.offBase&&south.hull);
 await page.evaluate(()=>controls.park());
 const aligned=await capture('10-aligned',true);
 assert.equal(aligned.shifts,18);
 await page.evaluate(()=>{cmd('load');walk(4);reload();});
 await capture('11-loading');
 await page.evaluate(()=>{walk(18);reload();controls.board();});
 const locked=await capture('12-secured',true);
 assert.equal(locked.phase,'secured');assert.equal(locked.role,'ship');
 assert.ok(locked.metres>15000&&locked.fuel>0&&locked.fuel<end.fuel&&locked.health===300);
 assert.deepEqual(locked.crew,ride.crew);
 checks.result=await page.evaluate(()=>{
  const end=site.departure();return {ok:end.ok,lost:end.lostAPC,seats:end.crew?.map(m=>m.mount)};
 });
 assert.ok(checks.result.ok&&!checks.result.lost);
 assert.deepEqual(checks.result.seats,ride.crew);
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
