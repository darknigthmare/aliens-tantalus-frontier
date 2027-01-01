// Exercise landed geology, ramps and earthworks in the real landing view.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-landing-geology');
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
   if(matrix&&s.apc&&Math.hypot(...[12,13,14].map((k,j)=>matrix.elements[k]-s.apc['xyz'[j]]))>.03)throw Error('APC render out of sync');
   const frame={role:s.role,station:site.turret?.active?site.turret.state.station:null,phase:site.cargo?.state.phase,
    eye:offset,weapon:site.field.arsenal.active,held:hand?.visible,
    geology:site.nearby().geology,objective:ui.siteReadout(site).objective,sheltered:!!f.sheltered,
    draws:renderer.info.render.calls,cuts:f.cutouts?.patches.length??0,gl:renderer.getContext().getError(),
    receiver:!!obj('field-receiver'),shutter:!!obj('blast-door'),pit:!!obj('cut-floor'),
    fauna:site.geology.herd?.members.filter(m=>obj('grazer-'+m.id)?.visible).length??0,
    mapped:s.survey.mapped.length,geometry:renderer.info.memory.geometries,draws:renderer.info.render.calls,
    objects:site.scatter.stats().objects,children:scene.children.length};
   return {raw,frame};
  };
  window.move=(x,z,r=.29)=>{
   const p=site.field.player;
   for(let i=0;i<320;i++){
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<=r)break;
    walk(.15,{yaw:Math.atan2(dx,dz),forward:Math.min(d/1.12,1),sprint:d>3});
   }
   if(Math.hypot(x-p.x,z-p.z)>r+.12)throw Error('Blocked at '+x+','+z);
   walk(.45);
  };
  window.start=(id='OR-17')=>{
   body=atlas.get(id).bodies[0];options={body,...outposts(body)[0].landing};
   reload(false);walk(1);click('leave');walk(.55);click('geologyMenu');
  };
  window.q=()=>site.geology.plan.rooms.find(r=>r.id===site.state.geology.target);
  window.hike=(x,z,r)=>move(q().x+x,q().z+z,r);
  window.lookAt=(b,height,dt=.35)=>{
   const p=site.field.player,dx=b.x-p.x,dz=b.z-p.z;
   walk(dt,{yaw:Math.atan2(dx,dz),pitch:Math.atan2(b.y+height-p.y-1.6,Math.hypot(dx,dz))});
  };
  start();move(site.field.player.x,6.35);move(q().x,6.35);hike(0,-19.2);lookAt(q().entry,.26);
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

 const cave=await capture('01-approach',true);assert.equal(cave.cuts,2);
 await page.evaluate(()=>{hike(0,-12.84);lookAt(q().inner,1.04);});
 const cut=await capture('02-descent',true);assert.equal(cut.sheltered,false);
 await page.evaluate(()=>{hike(0,-.17);reload();lookAt(q().traces[0],1.28);});
 const below=await capture('03-cave',true);assert.ok(below.sheltered&&below.geology.depth>=5);
 await page.evaluate(()=>{
  hike(0,6);const a=q().traces[0];move(a.x,a.z-2.11);lookAt(a,1);
  click('geologyRead');walk(.69);reload();
 });
 const lode=await capture('04-ore');assert.equal(lode.geology.working.action,'geologyRead');
 await page.evaluate(()=>{
  walk(1.02);hike(0,6.31);hike(0,-1.05);hike(0,-7.41);
  lookAt(q().entry,1.02);
 });
 const exit=await capture('05-ascent',true);assert.equal(exit.geology.done,true);
 await page.evaluate(()=>{
  hike(0,-14.74);move(q().x,6.35);click('geologyMenu');click('geologyNext');
  move(q().x,6.35);hike(0,-13.75);hike(0,-.96);lookAt({...q().inner,z:q().z+4.05},1.42);
 });
 const ruin=await capture('06-bulkhead',true);assert.ok(ruin.sheltered&&ruin.shutter);
 await page.evaluate(()=>{hike(q().side*2.88,1.53);lookAt(q().traces[0],.89);});
 const relay=await capture('07-panel');assert.equal(relay.geology.actions[0].reason,null);
 await page.evaluate(()=>{click('geologyPower');walk(1.96);reload();walk(1.2);hike(0,.64);lookAt(q().traces[1],1.57);});
 const open=await capture('08-vault');assert.equal(open.geology.gate,1);
 await page.evaluate(()=>{hike(0,6.52);hike(2.43,9.55);lookAt(q().traces[1],1);cmd('use');walk(1.67);});
 const log=await capture('09-core');assert.equal(log.geology.records,2);
 await page.evaluate(()=>{
  start();click('geologyNext');click('geologyNext');
  const a=site.scatter.objects.find(q=>q.id.endsWith('/s'));move(a.x,a.z-2.03,.08);lookAt(a,.12);
  click('sample');walk(1.42);click('geologyExtract');walk(.6);reload();
 });
 const ore=await capture('10-digging',true);assert.equal(ore.geology.working.action,'geologyExtract');
 await page.evaluate(()=>{walk(3.2);reload();lookAt(site.geology.plan.changes[0],.1);});
 const dig=await capture('11-pit',true);assert.ok(dig.pit&&dig.cuts===3);
 await page.evaluate(()=>{click('geologyMenu');click('geologyBuild');walk(4.5);reload();lookAt(site.geology.plan.changes[0],.94);});
 const rig=await capture('12-station',true);assert.ok(rig.receiver&&rig.geology.air>0);
 await page.evaluate(()=>{
  cmd('use');walk(1.4);click('geologyMenu');click('geologyRemove');walk(2.15);
  click('geologyMenu');click('geologyRestore');walk(2.6);reload();walk(.4,{pitch:-.47});
 });
 const bare=await capture('13-restored');assert.ok(!bare.pit&&!bare.receiver&&bare.cuts===2);
 await page.evaluate(()=>{
  start('OR-41');click('geologyNext');click('geologyNext');click('geologyFollow');
  const a=site.geology.herd.read();move(a.x,6.35);lookAt(site.geology.herd.read(),.86);
 });
 const herd=await capture('14-grazers',true);assert.ok(herd.fauna>=2);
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
