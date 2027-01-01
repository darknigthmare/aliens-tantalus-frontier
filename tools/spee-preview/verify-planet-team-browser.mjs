// Follow real crew figures through the shared UD-4L and M577 surface operation.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-landing-team');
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
  const body=atlas.get('OR-12').bodies[0];
  const options={body,...outposts(body)[0].landing,
   crew:['lindholm','marceau','mensah','alden3'].map((id,i)=>({id,...(i===2?{mount:{unit:'apc',index:3}}:{})})),
   crewSeats:[{unit:'main',index:11},{unit:'apc',index:6}]};
  window.casualty=()=>{
   options.crew=[{id:'lindholm',hp:6}];options.perks={medkits:0};
   reload(false);cmd('crewFollow');walk(8.7);cmd('crewHold');walk(479);
   if(!site.state.crew[0].down)throw Error('Missing low-air casualty');
   cmd('leave');walk(.6);
  };
  window.toward=(q,reach=1.38)=>{
   const p=site.field.player;
   for(let j=0;j<90;j++){
    const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
    if(d<=reach)break;
    walk(.15,{yaw:Math.atan2(dx,dz),forward:1});
   }
   walk(.5,{yaw:Math.atan2(q.x-p.x,q.z-p.z),pitch:-.49});
  };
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
    status:ui.siteReadout(site).status,team:site.nearby().team,roster:ui.siteReadout(site).lines,
    actors:s.crew.filter(m=>obj('team-member-'+m.id)?.visible).map(m=>m.id),
    signs:s.crew.filter(m=>obj('team-link-'+m.id)?.visible).map(m=>m.id),
    mapped:s.survey.mapped.length,geometry:renderer.info.memory.geometries,draws:renderer.info.render.calls,
    objects:site.scatter.stats().objects,children:scene.children.length};
   return {raw,frame};
  };
  reload(false);walk(1.7);click('deploy');walk(21);click('leave');walk(1.5,{yaw:-Math.PI/2,forward:1});walk(.6,{yaw:Math.PI/2});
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

 await page.evaluate(()=>{click('crewMenu');click('crewFollow');walk(1.35);reload();});
 const doors=await capture('01-doors',true);
 assert.equal(doors.team.members.filter(m=>m.travel==='crossing').length,2);
 assert.equal(doors.actors.length,2);
 await page.evaluate(()=>{walk(10);walk(.55,{yaw:0});click('crewSweep');walk(8.7);});
 const scout=await capture('02-sweep');
 assert.ok(scout.mapped>0);assert.equal(scout.actors.length,4);assert.equal(scout.signs.length,4);
 await page.evaluate(()=>{click('crewNext');click('crewHold');click('crewMenu');});
 const leader=await capture('03-leader');
 assert.deepEqual(leader.signs,['lindholm']);assert.equal(leader.team.members[0].order,'hold');
 await page.evaluate(()=>{
  click('crewMenu');for(let i=0;i<4;i++)click('crewNext');
  click('crewCover');walk(9);walk(.58,{yaw:.73});
 });
 const cover=await capture('04-cover');assert.ok(cover.team.members.every(m=>m.order==='cover'));
 checks.crossing=await page.evaluate(()=>{
  click('crewAPC');walk(.4,{yaw:.65});let n=0;
  while(n++<110&&!site.state.crew.some(m=>m.crossing))walk(.1);
  walk(.25);reload();return site.state.crew.filter(m=>m.crossing).length;
 });
 assert.equal(checks.crossing,1);
 await capture('05-boarding');
 await page.evaluate(()=>walk(13));
 const seated=await capture('06-seated');
 assert.equal(seated.actors.length,0);assert.equal(seated.team.aboard,4);
 assert.ok(seated.team.members.every(m=>m.unit==='apc'&&m.seat!==6));
 checks.result=await page.evaluate(()=>{
  click('crewRecall');walk(19);click('crewMenu');
  const p=site.field.player,d=site.nearby().home;
  walk(d.distance/3.74,{yaw:d.yaw,forward:1});walk(.6);click('board');click('load');walk(22);
  const a=site.departure();return {ok:a.ok,reason:a.reason,seats:a.crew?.map(m=>m.mount)};
 });
 assert.ok(checks.result.ok);assert.ok(checks.result.seats.every(q=>q.unit==='main'&&q.index!==11));
 const end=await capture('07-return');assert.equal(end.actors.length,0);assert.equal(end.phase,'secured');
 // Standalone rendering can run without imported vehicle models. Check
 // the nose mount is in the same local datum as the canopy in that case.
 checks.nose=await page.evaluate(()=>{
  const q=view.main.root.getObjectByName('nose_unit');
  return q?{position:q.position.toArray(),items:q.children.length}:null;
 });
 if(checks.nose)assert.ok(checks.nose.items>=6);
 await page.evaluate(()=>{casualty();toward(site.state.crew[0],1.91);walk(.52,{pitch:-.82});});
 const down=await capture('08-casualty');assert.equal(down.team.down,1);
 assert.ok(await page.evaluate(()=>view.root.getObjectByName('team-member-lindholm')?.children.some(o=>o.rotation.x< -1.35)));
 await page.evaluate(()=>{cmd('use');walk(.75);reload();walk(.68,{pitch:0});});
 const drag=await capture('09-harness');
 assert.equal(drag.team.carry,'lindholm');assert.ok(drag.harness&&!drag.held);
 checks.evac=await page.evaluate(()=>{
  toward(site.nearby().home);cmd('use');walk(.71);reload();walk(1.84);cmd('board');
  const dep=site.departure();return {ok:dep.ok,member:dep.crew?.[0],medkits:dep.medkits};
 });
 assert.ok(checks.evac.ok&&checks.evac.member.down&&checks.evac.member.aboard);
 assert.equal(checks.evac.medkits,0);assert.notEqual(checks.evac.member.mount.index,11);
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
