// Live interactions across the spherical stage, field colliders and original V204 models.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-outposts');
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
  const [{createStellarAtlas},{outposts}]=await Promise.all([load('game/stellar-atlas.mjs'),load('game/planet-outposts.mjs')]);
  const atlas=createStellarAtlas();
  let body,options;
  window.enterSite=async (id,index=0)=>{
   const planet=id=>l.SOLAR_SYSTEM.bodies.find(b=>b.id===id);
   if(id==='earth'){
    const {EARTH}=await import('/models.mjs');
    const {prepareEarthMaps,loadEarth}=await load('rendering/solar-maps.mjs');
    const loader=new T.TextureLoader();
    await loadEarth(T,url=>loader.loadAsync(url),EARTH);
    if(!await prepareEarthMaps({quality:2}))throw Error('Missing Earth maps');
   }
   body=id.startsWith('OR-')?atlas.get(id).bodies[0]:id.startsWith('outer-')?
    {...planet('mars'),source:'procedural',id,seed:id}:planet(id);
   const m=outposts(body)[index];if(!m?.landing)throw Error('Missing landing area for '+id);
   options={body,...m.landing};
   reload(false);walk(1);cmd('leave');walk(.45);
   window.local=()=>site.facilities.sites.find(q=>q.marker.id===m.id);
   if(!local())throw Error('Missing local post for '+m.id);
   return {id:m.id,body:body.id,role:site.state.role,shore:!!local().shore};
  };
  window.hike=(x,z,remain=.25,yaw=0,pitch=0)=>{
   const a=local(),p=site.field.player;
   let d;
   for(let j=0;j<390;j++){
    const dx=x+a.x-p.x,dz=z+a.z-p.z;
    d=Math.hypot(dx,dz);
    if(d<=remain)break;
    walk(.15,{yaw:Math.atan2(dx,dz),forward:Math.min(d/1.12,1),sprint:d>3});
   }
   if(d>remain+.1)throw Error('Blocked at '+a.marker.id+' '+[p.x-a.x,p.z-a.z].join(','));
   walk(.45,{yaw,pitch});return site.nearby().facility;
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
   f.sun.set(-.42,.65,-.55).normalize();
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
    status:ui.siteReadout(site).status,facility:site.nearby().facility,note:ui.siteReadout(site).objective,
    panel:!!obj('field-console-'+(local().hall?'terminal':'plaque')),legacy:!!obj('origin-'+local().marker.landmarkId),
    texture:renderer.info.memory.textures,geometry:renderer.info.memory.geometries,draws:renderer.info.render.calls,
    objects:site.scatter.stats().objects,children:scene.children.length};
   return {raw,frame};
  };
  return enterSite('OR-22');
 },base);
 async function capture(name,refine=false){
  const {raw,frame}=await page.evaluate(refine=>shot(refine),refine);
  const data=Buffer.from(raw,'base64');
  assert.ok(data.length>9000,name+' has no discernible view');
  checks.shots.push({name,...frame,bytes:data.length});await writeFile(resolve(output,name+'.png'),data);
  console.log(name,frame.role,frame.phase,frame.draws,data.length);
  return frame;
 }

 assert.equal(checks.init.id,'ophir:OR-22');
 await page.evaluate(()=>hike(.2,-18,.4,0,.129));
 assert.equal((await capture('01-relay',true)).panel,true);
 assert.equal(await page.evaluate(()=>hike(-2.95,-4.35,1.42,0,-.047).action),'sitePower');
 await page.evaluate(()=>{cmd('use');walk(.7);reload();});
 assert.equal((await capture('02-breaker')).facility.work,'sitePower');
 assert.equal(await page.evaluate(()=>{walk(1.2);return hike(0,-5.51,.19,0,-.045).action;}),'siteHatch');
 await page.evaluate(()=>{cmd('use');walk(.45);reload();});
 const midway=await capture('03-opening');
 assert.ok(Math.abs(midway.facility.gate-.45/.96)<1e-5);
 assert.equal(await page.evaluate(()=>{walk(.6);return hike(0,.72,.25,0,.122).action;}),'siteChannel');
 await page.evaluate(()=>{cmd('use');walk(.8);});
 const room=await capture('04-azimuth');
 assert.equal((room.facility.channel+1)%8,room.facility.expected);
 checks.log=await page.evaluate(()=>{
  cmd('use');walk(.8);cmd('use');
  const events=walk(1.7).filter(e=>e.key==='landmark');
  cmd('use');return [...events,...site.drain().filter(e=>e.key==='landmark')].map(e=>e.action);
 });
 assert.deepEqual(checks.log,['working','recorded','reviewed']);
 assert.ok((await capture('05-log')).facility.recorded);
 const points=[
  ['OR-12',2,'06-antennas',-16,.037],['OR-12',5,'07-yard',-19,.155],
  ['OR-17',1,'08-fort',-24,.071],['OR-29',5,'09-light',-18,.152],['OR-36',0,'10-observatory',-21,.112],
  ['OR-41',0,'11-farm',-21,.071],['moon',0,'12-apollo',-8,-.028],
  ['mars',8,'13-perseverance',-8,-.016],['outer-65',0,'14-wreck',-11,-.016],['earth',0,'15-tokyo',-26,.151]
 ];
 for(const [id,index,name,z,pitch] of points){
  const target=await page.evaluate(async ([id,index,z,pitch])=>{
   const t=await enterSite(id,index);hike(0,z,.3,0,pitch);return t;
  },[id,index,z,pitch]);
  const f=await capture(name,true);
  assert.equal(f.panel,true);assert.equal(f.facility.id,target.id);
  if(f.facility.kind==='survey')assert.ok(f.legacy);
  if(id==='OR-12'&&index===2){
   const note=await page.evaluate(()=>{
    hike(0,-8.05,1.77,0,-.126);cmd('use');walk(1.66);return site.nearby().facility.note;
   });
   assert.ok(note.fr&&note.en);
   assert.ok((await capture('06b-survey')).facility.recorded);
  }
 }

 // Survey every published city with the actual V223 masks. A missing
 // island stays unavailable until a higher-resolution measurement arrives.
 checks.earth=await page.evaluate(async base=>{
  const load=id=>import('/@fs/'+base+'game/'+id+'.mjs');
  const [{createLandingGround},{createFoundations},{outposts},{evaluateLanding}]=await Promise.all([
   load('planet-landing'),load('planet-foundations'),load('planet-outposts'),load('planet-site')
  ]);
  const body=site.body,rows=outposts(body);
  const report={cities:rows.length,usable:0,shore:[],unavailable:[],unsafe:[],missing:[],blocked:[]};
  for(const m of rows){
   const a=m.landing;
   if(!a){report.unavailable.push(m.fr);continue;}
   if(!evaluateLanding(body,a.lat,a.lon,a.yaw).ok){report.unsafe.push(m.fr);continue;}
   const land=createLandingGround(body,{...a,hasAPC:true});
   const plan=createFoundations(land,a,6000);land.setFoundations(plan);
   const post=plan.sites.find(q=>q.marker.id===m.id);
   if(!post){report.missing.push(m.fr);land.dispose();continue;}
   if(post.shore)report.shore.push(m.fr);
   const n=Math.ceil(Math.hypot(post.x,post.z));
   for(let j=0;j<n;j++){
    if(land.wet(post.x*j/n,post.z*j/n)){report.blocked.push(m.fr);break;}
   }
   report.usable++;land.dispose();
  }
  return report;
 },base);
 const e=checks.earth;
 assert.equal(e.cities,620);assert.ok(e.usable>=600);
 assert.equal(e.usable+e.unavailable.length,e.cities);
 assert.deepEqual([...e.unsafe,...e.blocked,...e.missing],[]);
 console.log('Earth',e.usable,e.shore.length,e.unavailable.length);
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
