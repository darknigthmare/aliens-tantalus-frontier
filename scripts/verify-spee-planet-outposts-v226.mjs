import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {solarBody,SOLAR_SYSTEM} from '../src/spee/game/solar-system.mjs';
import {setEarthAtlas,clearEarthAtlas,captureEarthRelief,mapRevision} from '../src/spee/game/planet-maps.mjs';
import {outposts,nearbyOutposts} from '../src/spee/game/planet-outposts.mjs';
import {createPlanetSite,evaluateLanding} from '../src/spee/game/planet-site.mjs';
import {CITIES} from '../src/spee/game/earth-data.mjs';
import {GROUNDS,surveyId} from '../src/spee/game/survey.mjs';
import {LANDMARKS} from '../src/spee/game/landmarks.mjs';
import {OUTPOSTS} from '../src/spee/game/outposts.mjs';
import {siteReadout,siteReason,siteActions} from '../tools/spee-preview/planet-site-panel.mjs';

const atlas=createStellarAtlas(),worlds=Object.keys(GROUNDS);
const get=id=>id.startsWith('OR-')?atlas.get(id).bodies[0]:solarBody(id);
const copy=o=>JSON.parse(JSON.stringify(o)),deg=Math.PI/180;
const near=(x,y,d=.00001)=>assert.ok(Math.abs(x-y)<d,x+' vs '+y);
function trial(body,marker,config={}){
 const options={body,...marker.landing,...config};
 let site=createPlanetSite(options);
 function command(id,why=null){
  const r=site.command(id);
  assert.deepEqual(r,why?{ok:false,reason:why}:{ok:true},marker.id+' '+id+' '+JSON.stringify(r));
 }
 function step(seconds,input={}){
  for(let i=0;i<Math.round(seconds*20);i++)site.step(.05,input);
  return site.drain();
 }
 function commandFromHand(id){
  const n=site.nearby();
  assert.equal(n.action,id,marker.id+' / '+JSON.stringify(n.facility));
  assert.ok(siteActions(site).some(a=>a.id===id&&a.enabled));command('use');
 }
 function place(){
  const q=site.facilities.sites.find(q=>q.marker.id===marker.id);
  assert.ok(q,marker.id);return q;
 }
 function walkTo(x,z,r=.25){
  const p=site.field.player;
  for(let i=0;i<330;i++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<=r)break;
   step(.15,{yaw:Math.atan2(dx,dz),forward:Math.min(d/1.12,1),sprint:d>3});
  }
  assert.ok(Math.hypot(x-p.x,z-p.z)<=r+.1,'Blocked at '+marker.id+' / '+[x-p.x,z-p.z]);
  step(.45);return site.nearby().facility;
 }
 function hike(x,z,r){const q=place();return walkTo(q.x+x,q.z+z,r);}
 function resume(){
  const checkpoint=copy(site.checkpoint());site.dispose();site=createPlanetSite({...options,checkpoint});
 }
 function enter(){
  command('leave');step(.45);assert.equal(site.state.role,'marine');
 }
 function power(){
  if(marker.kind==='fort')hike(0,-7.72);
  hike(-2.95,-4.35,1.42);commandFromHand('sitePower');step(1.85);
  assert.equal(place().control.powered,true);
 }
 function open(){
  hike(0,-5.27);commandFromHand('siteHatch');step(1.02);near(place().control.gate,1);
 }
 function log(){
  commandFromHand('siteLog');
  const events=step(1.52).filter(e=>e.key==='landmark');
  assert.equal(events.at(-1)?.action,'recorded');return events.at(-1);
 }
 return {get site(){return site;},step,place,walkTo,hike,command,commandFromHand,enter,power,open,log,resume};
}
function landing(id='OR-22',index=0){const body=get(id);return trial(body,outposts(body)[index]);}
test('Ophir conserve 24 lieux V204, 5 forts V196 et 6 points de service sans station orbitale au sol',()=>{
 const keys=new Set(),forts=new Set();
 assert.equal(worlds.length,6);
 for(const id of worlds){
  const body=get(id),rows=outposts(body);assert.equal(outposts(body),rows);
  assert.ok(Object.isFrozen(rows));assert.equal(rows[0].major,true);assert.ok(rows[0].missionId);
  assert.equal(rows[0].id,'ophir:'+id);
  for(const a of rows){
   assert.ok(a.bodyId===id&&a.fr&&a.en&&a.source==='ophir'&&Object.isFrozen(a));
   assert.ok(!keys.has(a.id));keys.add(a.id);
   if(a.fortId){
    const src=OUTPOSTS.find(o=>o.id===a.fortId);assert.equal(src.worldId,id);
    assert.deepEqual([a.fr,a.en],[src.fr,src.en]);forts.add(a.fortId);
   }
  }
  const sites=rows.filter(q=>q.kind==='survey');assert.equal(sites.length,4);
  for(let j=0;j<4;j++){
   const src=GROUNDS[id][j],a=sites[j];
   assert.ok(LANDMARKS[a.landmarkId]);assert.equal(a.id,surveyId(id,j));
   assert.equal(a.missionId,a.id);assert.equal(a.landmarkId,id+':'+j);
   assert.deepEqual([a.fr,a.en,a.findFr,a.findEn],[src.fr,src.en,src.findFr,src.findEn]);
  }
 }
 assert.equal(forts.size,5);assert.equal(keys.size,35);
 assert.deepEqual(outposts({...get('OR-12'),id:'OR-11',source:'ophir'}),[]);
 assert.deepEqual(outposts(SOLAR_SYSTEM.star),[]);assert.deepEqual(outposts(get('jupiter')),[]);
 assert.deepEqual(outposts({}),[]);assert.deepEqual(outposts(null),[]);
});

test('Les six sites Apollo et dix sites martiens conservent leurs coordonnées, radians Est signés',()=>{
 const moon=outposts(get('moon')),mars=outposts(get('mars'));
 assert.equal(moon.length,6);assert.equal(mars.length,10);
 assert.deepEqual(moon.map(a=>a.fr),[11,12,14,15,16,17].map(n=>'Apollo '+n));
 near(moon[0].lat,.67416*deg);near(moon[0].lon,23.47314*deg);near(moon[1].lon,-23.4219*deg);
 near(mars[8].lat,18.4457*deg);near(mars[8].lon,77.4508*deg);near(mars[4].lon,-5.5266*deg);
 for(const m of [...moon,...mars]){
  assert.equal(m.kind,'heritage');assert.ok(!m.missionId&&!m.fortId);
  assert.ok(Math.abs(m.lat)<Math.PI/2&&Math.abs(m.lon)<=Math.PI);
 }
});
test('Les 51 aires de poser contournent les fondations sur Ophir, la Lune et Mars',()=>{
 let count=0;
 for(const id of [...worlds,'moon','mars']){
  const body=get(id);
  for(const m of outposts(body)){
   const a=m.landing;count++;
   assert.ok(a&&a.distanceM>=28&&a.apcReady,m.id);assert.equal(a,m.landing);
   assert.ok(evaluateLanding(body,a.lat,a.lon,a.yaw).ok);
   assert.ok(!evaluateLanding(body,m.lat,m.lon,m.yaw).ok);
   const posts=nearbyOutposts(body,a.lat,a.lon,100);
   const q=posts.find(q=>q.marker.id===m.id);assert.ok(q);
   near(q.distance,a.distanceM,.4);near(Math.atan2(q.x,q.z),a.yaw);
  }
 }
 assert.equal(count,51);
 const b=get('moon'),m=outposts(b)[0];
 assert.equal(evaluateLanding(b,m.lat,m.lon,m.yaw).reason,'facility');
 assert.throws(()=>createPlanetSite({body:b,lat:m.lat,lon:m.lon}),/facility/);
 assert.match(siteReason('facility'),/poser/);assert.match(siteReason('facility',false),/landing/);
});
function setMap(red,land){
 const data=new Uint8ClampedArray(16*8*4);
 for(let i=0;i<data.length;i+=4)data.set([red,0,land?255:0,255],i);
 const layer={width:16,height:8,data};
 return setEarthAtlas({data:layer,day:layer,night:layer});
}
test('620 points Natural Earth et invalidation des aires à chaque changement de relief',()=>{
 const earth=get('earth'),rows=outposts(earth);assert.equal(rows.length,620);
 rows.forEach((q,i)=>{
  const [fr,en,a,b]=CITIES[i];assert.deepEqual([q.fr,q.en,q.lat,q.lon],[fr,en,a*deg,b*deg]);
  assert.equal(q.kind,'city');assert.ok(!q.missionId&&!q.fortId);
 });
 const target=rows[0],lat=target.lat,lon=target.lon;
 try{
  setMap(0,false);assert.equal(target.landing,null);const revision=mapRevision(earth);
  setMap(12,true);assert.ok(mapRevision(earth)!==revision);
  const a=target.landing;assert.ok(a&&a.apcReady);assert.equal(target.landing,a);
  setMap(33,true);const b=target.landing;assert.ok(b.groundM>a.groundM);
  assert.notEqual(a,b);assert.equal(outposts(earth),rows);
  assert.deepEqual([target.lat,target.lon],[lat,lon]);
  const t=trial(earth,target);t.enter();t.power();t.open();t.hike(0,.61);t.log();t.site.dispose();
 }finally{clearEarthAtlas();}
});
test('Les implantations lointaines demeurent rares, déterministes et limitées aux sols praticables',()=>{
 const mars=get('mars'),kinds=new Set();let count=0;
 for(let i=0;i<1600;i++){
  const body={...mars,source:'procedural',id:'outer-'+i,seed:'outer-'+i};
  const rows=outposts(body);if(!rows.length)continue;
  assert.equal(rows.length,1);count++;
  const q=rows[0];kinds.add(q.kind);assert.equal(q.source,'procedural');
  assert.deepEqual(outposts({...body}),rows);
  assert.deepEqual(outposts({...body,radiusM:11050}),[]);
  assert.deepEqual(outposts({...body,landable:false}),[]);
  assert.deepEqual(outposts({...body,kind:'gas'}),[]);
  assert.deepEqual(outposts({...body,source:'solar'}),[]);
 }
 assert.ok(count>=25&&count<86,count+' / 1600');
 assert.equal(kinds.size,3);
});


test('Chaque plaque V201 est accessible à pied et reprend le constat bilingue exact de sa mission',()=>{
 let total=0;
 for(const id of worlds){
  const body=get(id);
  for(const marker of outposts(body).filter(a=>a.kind==='survey')){
   const t=trial(body,marker);
   assert.equal(t.place().boxes.length,LANDMARKS[marker.landmarkId].solids.length+1);
   t.enter();t.hike(0,-8.05,1.52);
   const archive=t.log();total++;
   assert.equal(archive.missionId,marker.missionId);
   assert.equal(siteReadout(t.site,true).objective,marker.findFr);
   assert.equal(siteReadout(t.site,false).objective,marker.findEn);
   t.commandFromHand('siteLog');
   assert.deepEqual(t.step(.2).map(e=>e.action).filter(Boolean),['reviewed']);t.resume();
   assert.ok(t.place().control.recorded);
   t.site.dispose();
  }
 }
 assert.equal(total,24);
});
test('Les marqueurs de patrimoine et les épaves se lisent depuis le sol sans quête ni butin',()=>{
 let total=0;
 const remote={...get('mars'),source:'procedural',id:'outer-65',seed:'outer-65'};
 assert.equal(outposts(remote)[0].kind,'wreck');
 for(const body of [get('mars'),get('moon'),remote]){
  for(const marker of outposts(body)){
   const t=trial(body,marker);t.enter();
   const q=t.place();t.hike(0,q.contacts[0].z-q.z,1.46);
   const event=t.log();
   assert.ok(!event.missionId&&!event.fortId);assert.equal(t.site.state.survey.samples.length,0);
   t.site.dispose();total++;
  }
 }
 assert.equal(total,17);
});
test('Les onze postes majeurs d’Ophir sont joignables à pied, à travers un vrai sas',()=>{
 let count=0;
 for(const id of worlds){
  const body=get(id);
  for(const marker of outposts(body).filter(q=>q.major)){
   const t=trial(body,marker);
   assert.ok(t.place().hall);
   t.enter();t.power();t.open();
   t.hike(0,.72);
   if(t.place().signal)for(let i=0;i<2;i++){t.commandFromHand('siteChannel');t.step(.67);}
   const e=t.log();
   assert.equal(e.id,marker.id);assert.equal(e.missionId,marker.missionId);assert.equal(e.fortId,marker.fortId);
   assert.ok(t.place().control.recorded);count++;
   t.site.dispose();
  }
 }
 assert.equal(count,11);
});

test('Le terminal de Borealis respecte les distances, le disjoncteur, le sas, les deux sens et les reprises',()=>{
 const t=landing();
 t.command('sitePower','foot');const first=t.site.nearby().facility;
 t.command('siteNext');assert.notEqual(first.id,t.site.nearby().facility.id);
 assert.equal(t.site.observer().sheltered,false);
 t.enter();t.command('siteLog','siteRange');assert.equal(t.site.observer().sheltered,false);
 t.hike(0,-5.24);t.command('use','power');
 assert.equal(siteActions(t.site).find(q=>q.id==='siteHatch').enabled,false);
 t.step(1.7,{yaw:0,forward:1,sprint:true});
 assert.ok(t.site.field.player.z<=t.place().z-4,'hatch not solid');
 t.hike(-2.95,-4.35,1.42);t.commandFromHand('sitePower');
 t.command('siteNext','busy');t.command('reload','busy');t.step(.57);t.resume();
 assert.ok(t.site.facilities.busy);t.step(1.3);
 assert.equal(t.place().control.powered,true);assert.equal(t.site.nearby().facility.id,first.id);
 t.hike(0,-5.4);t.commandFromHand('siteHatch');t.step(.4);t.resume();
 let q=t.place();near(q.control.gate,.4/.96);
 near(q.leaves[0].max[0],q.x-q.control.gate*1.23);near(q.leaves[1].min[0],q.x+q.control.gate*1.23);
 t.step(.8);near(q.control.gate,1);
 t.hike(0,-3.78);t.command('siteHatch','threshold');
 t.hike(0,.7);t.command('siteLog','tune');assert.ok(t.site.observer().sheltered);
 assert.ok(siteActions(t.site).some(a=>a.id==='siteBack'&&a.enabled));
 const start=q.control.channel;t.command('siteBack');t.step(.38);t.resume();t.step(.36);
 q=t.place();assert.equal(q.control.channel,(start+7)%8);
 for(let i=0;i<3;i++){t.commandFromHand('siteChannel');t.step(.64);}
 assert.equal(q.control.channel,q.channel);
 assert.match(siteReadout(t.site).action,/Consigner/);assert.match(siteReadout(t.site,false).action,/Record/);
 t.commandFromHand('siteLog');t.step(.75);t.resume();
 assert.ok(!t.place().control.recorded);const events=t.step(.8);
 assert.deepEqual(events.filter(e=>e.key==='landmark').map(e=>e.action),['recorded']);
 assert.ok(t.place().control.recorded);
 assert.match(siteReadout(t.site).action,/Relire/);assert.match(siteReadout(t.site,false).action,/Review/);
 assert.equal(t.site.facilities.sheltered,true);
 t.hike(0,-5.27);assert.equal(t.site.observer().sheltered,false);
 t.site.dispose();
});
test('Un travail peut être abandonné sans inscrire une mesure en cours',()=>{
 const t=landing('moon');t.enter();t.hike(0,-3.58,1.56);
 for(const input of [{fire:true},{sprint:true},{reload:true},{jump:true}]){
  t.commandFromHand('siteLog');const events=t.step(.4,input);
  assert.ok(!t.place().control.recorded&&!t.site.facilities.busy);
  assert.ok(events.some(e=>e.action==='cancelled'));t.step(6);
 }
 t.commandFromHand('siteLog');t.command('cancel');t.step(2);
 assert.ok(!t.place().control.recorded&&!t.site.facilities.busy);
 t.commandFromHand('siteLog');t.step(1,{yaw:Math.PI,forward:1});
 assert.ok(!t.place().control.recorded&&!t.site.facilities.busy);t.site.dispose();
});
test('Départ, retour et relecture ne réinitialisent pas la mesure ni les ressources',()=>{
 const body=get('OR-12'),marker=outposts(body)[0],t=trial(body,marker);
 t.enter();t.power();t.open();t.hike(0,.6);t.log();
 t.hike(0,-7.2);
 const door=t.site.nearby().home;t.walkTo(door.x,door.z,1.4);t.command('board');
 const dep=t.site.departure();assert.ok(dep.ok&&dep.journal.journal);t.site.dispose();
 const t2=trial(body,marker,{checkpoint:copy(dep.journal),arsenal:dep.arsenal,medical:dep.medical});
 assert.ok(t2.place().control.recorded&&t2.place().control.powered&&t2.place().control.opened);
 t2.enter();t2.hike(0,.7);t2.commandFromHand('siteLog');
 assert.deepEqual(t2.step(.1).filter(e=>e.key==='landmark').map(e=>e.action),['reviewed']);
 assert.deepEqual(t2.site.state.survey.samples,[]);
 assert.deepEqual(t2.site.field.result().arsenal,dep.arsenal);t2.site.dispose();
});
test('Des points de contrôle altérés ne peuvent injecter de commande extérieure ou de double archive',()=>{
 const body=get('OR-22'),t=landing();t.enter();t.hike(-2.95,-4.35,1.42);t.commandFromHand('sitePower');t.step(.3);
 function reject(fn){
  const cp=copy(t.site.checkpoint());fn(cp.state.facilities,cp.state.facilities.records[0]);
  assert.throws(()=>createPlanetSite({body,checkpoint:cp}),/Invalid/);
 }
 reject(r=>r.records.push(copy(r.records[0])));reject(r=>r.target='unlisted');
 reject((_,c)=>c.channel=8);reject((_,c)=>c.gate=1.1);reject((_,c)=>c.recorded=true);
 reject(r=>r.work.part='gate');reject(r=>r.work.id='unlisted');reject(r=>r.work.left=55);
 reject(r=>r.work.action='reload');reject(r=>r.work.action='siteLog');t.site.dispose();
});


test('Le sas repart en ouverture devant un Marine, une balise posée empêche sa fermeture',()=>{
 const t=landing();t.enter();t.power();t.open();
 t.hike(0,-5.27,.1);t.commandFromHand('siteHatch');
 const events=t.step(.32,{yaw:0,forward:1,sprint:true});
 assert.ok(events.some(e=>e.action==='blocked'));
 t.step(.8);near(t.place().control.gate,1);
 t.hike(0,-5.27,.1);t.step(.35,{yaw:0});t.command('beacon');
 t.command('siteHatch','threshold');
 const button=siteActions(t.site).find(q=>q.id==='siteHatch');assert.equal(button.reason,'threshold');
 assert.match(siteReason(button.reason),/sas/);assert.match(siteReason(button.reason,false),/doorway/);
 t.command('beacon');t.commandFromHand('siteHatch');t.step(1.05);near(t.place().control.gate,0);
 t.site.dispose();
});
test('Les balles et les roues du M577 rencontrent les vraies parois du relais',()=>{
 const t=landing();t.command('deploy');t.step(22);t.enter();
 t.step(2.7,{yaw:0,forward:1});t.step(.5);t.command('board');assert.equal(t.site.state.role,'apc');
 const v=t.site.state.apc,health=v.hp,q=t.place();
 t.step(4.5,{forward:1});
 assert.ok(v.hp<health&&!v.lost);assert.ok(v.z<q.z-7&&v.z>q.z-10);
 t.step(1.5,{brake:true});t.command('leave');
 t.hike(-2.95,-4.35,1.66);t.step(.45,{yaw:0,pitch:0});
 const hit=t.step(.15,{yaw:0,pitch:0,fire:true}).find(e=>e.type==='shot');
 assert.ok(hit?.wall);near(hit.end[2],q.z-3.96,.002);t.site.dispose();
});
test('Le relief local peut révéler une île sans déplacer sa ville ni garder un ancien refus',()=>{
 const body=get('earth'),m=outposts(body)[135],lat=m.lat,lon=m.lon;
 try{
  setMap(0,false);assert.equal(m.landing,null);
  assert.ok(captureEarthRelief({lat:lat/deg,lon:lon/deg,patch(x,y,step,n,grid){grid.fill(8);}},{radius:1000,n:33}));
  const pad=m.landing;assert.ok(pad&&pad.apcReady&&pad.distanceM===54);
  assert.deepEqual([m.lat,m.lon],[lat,lon]);
  const t=trial(body,m);assert.equal(t.place().marker.id,m.id);assert.ok(!t.place().shore);
  t.enter();t.power();t.open();t.hike(0,.61);t.log();t.site.dispose();
 }finally{clearEarthAtlas();}
});
