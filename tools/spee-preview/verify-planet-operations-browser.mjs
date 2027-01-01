// Exercise optional station missions in the real landing view.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-landing-operations');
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
    eye:offset,weapon:site.field.arsenal.active,held:hand?.visible,harness:!!obj('evacuation-harness')?.visible,deck:!!obj('m577-field-deck')?.visible,samples:s.survey.samples.length,shots:p.shots,mounted:s.shots,
    status:ui.siteReadout(site).status,post:site.nearby().post,objective:ui.siteReadout(site).objective,
    models:site.field.enemies.filter(e=>obj('animal-'+e.id)?.visible).map(e=>e.kind),
    relative:site.field.enemies.map(e=>[e.id,e.hp,e.hidden,e.moving]),
    cargo:!!obj('case-first-person')?.visible,guest:!!obj('post-technician')?.visible,
    valve:!!obj('pressure-wheel'),relay:!!obj('dish'),live:!!obj('post-incident'),
    actors:s.crew.filter(m=>obj('team-member-'+m.id)?.visible).map(m=>m.id),
    signs:s.crew.filter(m=>obj('team-link-'+m.id)?.visible).map(m=>m.id),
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
  window.q=()=>site.facilities.sites[0];
  window.mission=()=>site.state.post.active;
  window.hike=(x,z,r)=>move(q().x+x,q().z+z,r);
  window.startPost=(task,id='OR-17',apc=false,team=false)=>{
   body=atlas.get(id).bodies[0];
   options={body,...outposts(body)[0].landing,crew:team?['lindholm','mensah','marceau','deshmukh'].map(id=>({id})):[]};
   reload(false);walk(1);
   if(apc){click('deploy');walk(22);}
   click('leave');walk(.6);hike(-2.95,-4.35,1.42);click('sitePower');walk(1.9);
   hike(0,-5.27);click('siteHatch');walk(1.2);hike(0,.71);click('siteLog');walk(1.55);
   click(task);click('postStart');
  };
  window.lookAt=(b,height,dt=.35)=>{
   const p=site.field.player,dx=b.x-p.x,dz=b.z-p.z;
   walk(dt,{yaw:Math.atan2(dx,dz),pitch:Math.atan2(b.y+height-p.y-1.6,Math.hypot(dx,dz))});
  };
  window.unwind=()=>{click('postAbort');click('postWithdraw');};
  startPost('postRecover');hike(0,-6.47);lookAt(mission().subject,.26);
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


 const cache=await capture('01-recorder',true);assert.equal(cache.post.interact,'postTake');assert.ok(cache.live);
 await page.evaluate(()=>{cmd('use');walk(.62);reload();walk(.66,{yaw:Math.PI,pitch:0});});
 const held=await capture('02-carry');assert.ok(held.cargo&&!held.held);
 await page.evaluate(()=>{
  const h=site.nearby().home;move(h.x,h.z,1.21);click('postStore');walk(2);walk(.55,{pitch:.07});
 });
 const stored=await capture('03-delivered');
 assert.ok(!stored.cargo&&stored.held&&!stored.live);assert.equal(stored.post.notice.action,'success');
 await page.evaluate(()=>{startPost('postEvacuate');hike(0,-6.42);lookAt(mission().subject,1.08);});
 const party=await capture('04-escort');assert.ok(party.guest&&!party.cargo);assert.equal(party.post.interact,'postGuide');
 await page.evaluate(()=>{
  cmd('use');walk(1.25);const h=site.nearby().home;move(h.x,h.z,1.3);walk(3.4);
  click('postBoard');walk(.65);reload();lookAt(h,1.3,.16);
 });
 const entry=await capture('05-seating');assert.equal(entry.post.working.action,'postBoard');
 checks.guest=await page.evaluate(()=>{walk(2);return site.state.post.guests[0];});
 assert.equal(checks.guest.unit,'main');
 await page.evaluate(()=>{startPost('postSeal');hike(0,-5.54);hike(2,-6.44);lookAt(mission().subject,.8);});
 const leaking=await capture('06-leak');assert.ok(leaking.valve);assert.equal(leaking.post.interact,'postIsolate');
 await page.evaluate(()=>{cmd('use');walk(2);reload();});
 const sealed=await capture('07-valve');assert.ok(sealed.valve);assert.equal(sealed.post.stage,'seal');
 await page.evaluate(()=>{startPost('postDefend');hike(0,-5.7);lookAt(mission().subject,1.06);});
 const tx=await capture('08-relay');assert.ok(tx.relay);assert.equal(tx.post.reserve,5);
 await page.evaluate(()=>{
  walk(8.43-mission().elapsed);reload();lookAt(mission().foes[0],.49,.14);
 });
 const mine=await capture('09-burrower');assert.deepEqual(mine.models,['burrower']);
 await page.evaluate(()=>{
  const a=mission().foes[0],p=site.field.player,dx=a.x-p.x,dz=a.z-p.z;
  walk(.05,{yaw:Math.atan2(dx,dz),pitch:Math.atan2(a.mid-p.y-1.46,Math.hypot(dx,dz)),fire:true});
 });
 const shot=await capture('10-rifle');assert.ok(shot.shots&&shot.relative[0][1]<mine.relative[0][1]);
 await page.evaluate(()=>{
  startPost('postDefend','OR-12');hike(0,-5.85);
  walk(8.12-mission().elapsed);lookAt(mission().foes[0],.55,.09);
 });
 const coast=await capture('11-crab',true);assert.deepEqual(coast.models,['levee_crab']);
 await page.evaluate(()=>{
  startPost('postDefend','OR-17',false,true);hike(0,-6.05);cmd('crewSweep');
  walk(8.4-mission().elapsed);lookAt(mission().foes[0],.5,.1);
 });
 const patrol=await capture('12-marines');assert.ok(patrol.actors.length>=2);
 await page.evaluate(()=>{
  startPost('postDefend','OR-17',true);hike(0,-6.14);const v=site.nearby().vehicle;
  move(v.x,v.z,1.51);click('board');click('turret');if(site.turret.read().safety)click('safe');
  for(let i=0;i<135;i++){
   const e=mission().foes.find(m=>m.hp>0&&!m.hidden);
   if(!e){walk(.05);continue;}
   const q=site.turret.optics().eye,dx=e.x-q.x,dz=e.z-q.z;
   walk(.05,{yaw:Math.atan2(dx,dz),pitch:Math.atan2(e.mid-q.y,Math.hypot(dx,dz)),fire:site.turret.read().kind==='wildlife'});
   if(site.state.hits)break;
  }
 });
 const turret=await capture('13-turret');
 assert.ok(turret.mounted&&turret.role==='apc'&&turret.models.length);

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
