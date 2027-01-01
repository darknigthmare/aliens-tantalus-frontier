import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {RECORDS,recordById,recordTime} from '../src/spee/game/recorded-sites.mjs';
import {archiveCommand as run,archiveStage as stage,archiveLoadout,readRecord} from '../src/spee/game/record-flight.mjs';
import {outposts} from '../src/spee/game/planet-outposts.mjs';
import {terrainHeight} from '../src/spee/game/planet-terrain.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {siteReadout,siteActions} from '../tools/spee-preview/planet-site-panel.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {makeOrbitalSites} from '../src/spee/game/orbital-sites.mjs';
import {atmosphereProfile} from '../src/spee/game/air-layers.mjs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {recordIssue} from '../src/spee/game/record-issue.mjs';
import {armProfile} from '../src/spee/core/armory.mjs';

const z1='zeta1-reticuli',z2='zeta2-reticuli';
const copy=q=>JSON.parse(JSON.stringify(q));
function issue(sim){
 const r=run(sim,(a,b)=>sim.command(a,b));
 assert.ok(r.ok,sim.record.id+' suspended '+r.reason);
}
function resume(sim){
 const data=copy(sim.checkpoint());
 const next=createSpaceFlight({recordId:sim.record.id},data);
 assert.equal(stage(sim).id,stage(next).id);
 assert.equal(next.s.drive.spent,sim.s.drive.spent);
 sim.dispose();return next;
}

function testApproach(sim){
 const {field,facilities}=sim.site,p=field.player;
 const {x,z}=facilities.sites.find(q=>q.marker.id===sim.record.key);
 const checkBearing=()=>{
  const {destination}=sim.site,{facility}=sim.site.nearby();
  assert.equal(destination.id,facility.id);
  assert.equal(destination.objective,facility.objective);
  assert.ok(Math.abs(destination.distance-facility.distance)<1e-4);
  assert.ok(Math.abs(destination.yaw-facility.yaw)<1e-5);
 };
 checkBearing();
 const press=()=>{checkBearing();issue(sim);for(let i=0;i<24;i++)sim.step(.1);checkBearing();};
 function walk(dx,dz){
  let j=0;for(;j<600;j++){
   const yaw=Math.atan2(x+dx-p.x,z+dz-p.z),d=Math.hypot(x+dx-p.x,z+dz-p.z);
   if(d<.19)break;
   sim.step(.05,{yaw,forward:Math.min(1,d*1.6)});
  }
  for(let i=0;i<4;i++)sim.step(.05);
  assert.ok(j<600,'Blocked on '+sim.record.id+' at '+dx+','+dz);
 }
 if(sim.record.id==='homage-lethe')walk(-1,-18); // around a boulder
 walk(-3,-8);walk(-2.95,-5.7);press();walk(.55,-5.7);press();walk(0,-5.5);walk(0,1.3);
 for(let i=0;i<8;i++){if(stage(sim).id==='ready')break;press();}
 return stage(sim).id;
}
function travel(q){
 let sim=createSpaceFlight({recordId:q.id});
 assert.equal(sim.s.stamp,recordTime(q));
 const actions=[];
 for(let j=0;j<36;j++){
  const p=stage(sim);actions.push(p.id);
  if(p.id==='ready'||p.id==='guideSurface')break;
  assert.throws(()=>archiveLoadout(sim),/Closed/);
  if(p.id==='wait'){
   for(let i=0;i<4200&&stage(sim).id==='wait';i++){
    sim.step(.1);
    if(i===41)sim=resume(sim);
   }
   assert.notEqual(stage(sim).id,'wait',q.id);
  }else{
   issue(sim);sim.step(.05);sim=resume(sim);
  }
 }
 if(!q.port){
  assert.equal(sim.s.mode,'landed');
  assert.equal(sim.site.destination.id,q.key);
  assert.equal(sim.site.field.armed,!q.mission.unarmed);
  if(q.bodyId==='lv-223'||q.bodyId==='planet-4')assert.equal(sim.site.suits,true);
  if(q.mission.unarmed){
   for(let j=0;j<10;j++)sim.step(.04,{fire:true,grenade:true});
   assert.equal(sim.site.field.player.shots,0);
   for(const action of ['fire','dropWeapon','reload','grenade']){
    assert.equal(sim.command(action).reason,'restricted');
    assert.equal(siteActions(sim.site,true).some(a=>a.id===action),false);
   }
   for(const fr of [true,false])assert.doesNotMatch(siteReadout(sim.site,fr).status,/Tir |Ammo /);
  }
  assert.equal(testApproach(sim),'ready');
 }else{
  assert.equal(sim.traffic.status().visitor.focus,'registry');
  assert.equal(sim.traffic.status().fr,q.port);
 }
 if(q.via){
  assert.ok(actions.indexOf('registry')<actions.indexOf('airlock'));
  assert.ok(actions.indexOf('airlock')<actions.indexOf('approach'));
  assert.ok(actions.includes('registry')&&actions.includes('airlock'));
 }
 return resume(sim);
}

test('A measured pair of stars keeps all generated bodies and positions',()=>{
 const old=createStellarAtlas(),free=createStellarAtlas({year:2183});
 assert.equal(free.named.length,old.named.length+4);
 assert.deepEqual(free.named.slice(0,old.named.length),old.named);
 const a=free.get(z2),pair=free.get(z1);
 for(const sys of [a,pair]){
  const other=old.get(sys.id);
  for(const entry of other.bodies)assert.deepEqual(sys.pos(entry.id,1712),other.pos(entry.id,1712));
  assert.equal(sys.point.source,'astronomy');
  for(const b of sys.bodies.filter(b=>b.source==='homage')){
   assert.ok(b.estimates.includes('physical')&&b.homageSite&&!b.mainCampaignAllowed);
   const p=sys.body(b.parentId),t=8842077;
   const distance=Math.hypot(...Object.values(sys.pos(b,t)).map((v,i)=>v-Object.values(sys.pos(p,t))[i]));
   assert.ok(distance>b.orbitM*(1-b.eccentricity)-.01&&distance<b.orbitM*(1+b.eccentricity)+.01);
   assert.ok(Math.abs((b.gravity*b.radiusM**2)/b.mu-1)<1e-10);
  }
 }
 assert.equal(a.body('lv-223').parentId,'calpamos');assert.equal(a.body('lv-426').parentId,'calpamos');
 assert.equal(a.body('calpamos').landable,false);assert.equal(pair.body('kg-348').landable,false);
 assert.equal(atmosphereProfile(a.body('lv-223')).dust,1);
 assert.equal(atmosphereProfile(a.body('lv-426')).cloud,.94);
 assert.equal(makeOrbitalSites(pair,pair.body('kg-348')).get('wreck').fr,'Débris de Sevastopol');
 assert.equal(old.get(z2).has('lv-426'),false);
});
test('Cratère de 2183, périmètre intact en 2179, fonderie fermée et Auriga isolé',()=>{
 const future=createStellarAtlas({year:2381}),now=createStellarAtlas({year:2183}),past=createStellarAtlas({year:2179});
 const original=past.get(z2).body('lv-426'),b=now.get(z2).body(original.id),[a,c]=b.impactCentre;
 const y=(body,meters=0)=>terrainHeight(body,a+meters/body.radiusM,c);
 assert.equal(Math.round(y(original)-y(b)),284);
 assert.ok(y(b,1670)-y(original,1670)>81);
 assert.equal(y(original,2500),y(b,2500));
 assert.match(outposts(b)[0].fr,/cratère/);
 assert.equal(outposts(now.get('fiorina-16').home)[0].kind,'wreck');
 for(const [a,locked] of [[now,true],[future,false],[now,true],[past,true]]){
  const sys=a.get('sol'),p=makeOrbitalSites(sys,sys.home).get('port');
  assert.equal(p.fr!=='USM Auriga',locked);
 }
});
test('A free-flight or duty checkpoint can never impersonate a historical recording',()=>{
 const ordinary=createSpaceFlight(),duty=createSpaceFlight({localOnly:true,systemId:'OR-11'});
 const opts={recordId:'archive-sulaco'},locked=createSpaceFlight(opts);
 assert.equal(stage(ordinary).id,'sealed');
 assert.equal(duty.atlas.year,null);assert.equal(duty.atlas.get(z2).has('lv-426'),false);
 assert.throws(()=>createSpaceFlight({recordId:'ch01-first-watch'}));
 assert.throws(()=>createSpaceFlight({...opts,avp:true}));assert.throws(()=>createSpaceFlight({...opts,localOnly:true}));
 assert.throws(()=>createSpaceFlight(opts,ordinary.checkpoint()));
 assert.throws(()=>createSpaceFlight({},locked.checkpoint()));
 assert.throws(()=>createSpaceFlight({recordId:'homage-auriga'},locked.checkpoint()));
 assert.equal(locked.command('travel',{systemId:z2,bodyId:'lv-223'}).reason,'eraLock');
 assert.equal(locked.command('travel',{systemId:'sol',bodyId:'mars'}).reason,'eraLock');
 const data={version:1,id:opts.recordId,flight:locked.checkpoint()};
 assert.equal(readRecord(data),recordById(opts.recordId));
 assert.throws(()=>readRecord({...data,field:{missionId:'homage-hadley',objective:1}}));
 locked.s.stamp+=366*86400;assert.equal(stage(locked).id,'expired');
 assert.throws(()=>archiveLoadout(locked));
 for(const sim of [ordinary,duty,locked])sim.dispose();
});
test('The catalogue and every historical issue remain independent of AVP and the campaign',()=>{
 assert.equal(RECORDS.length,17);
 assert.equal(RECORDS.filter(q=>q.mission.originalExercise).length,1);
 for(const m of MISSIONS)assert.equal(!!recordById(m.id),!!(m.archiveIsolated||m.homageSite));
 for(const q of RECORDS){
  const kit=recordIssue(q);
  assert.ok(q.mission.archiveIsolated||q.mission.homageSite);
  assert.ok((kit.mission.weapons??[]).every(k=>!armProfile(k).avp));
  assert.equal(q.mission.reward,0);
 }
});

for(const q of RECORDS)test('Flight, terminal, field and independent resume · '+q.id,()=>{
 const sim=travel(q);
 assert.equal(stage(sim).id,'ready');
 const options=archiveLoadout(sim),op=createFieldOperation(options);
 op.step(.03);const cp=copy(op.checkpoint());
 const second=createFieldOperation(archiveLoadout(sim,cp));
 assert.equal(second.mission.id,q.id);assert.equal(op.armed,!q.mission.unarmed);
 assert.equal(second.player.shots,op.player.shots);
 assert.throws(()=>archiveLoadout(sim,{...cp,missionId:'other'}));
 assert.throws(()=>archiveLoadout(sim,{...cp,arsenal:{...cp.arsenal,activeWeapon:'intruder'}}));
 if(q.id==='homage-sevastopol'){
  assert.equal(op.mates.length,0);
  assert.deepEqual(op.availableWeapons.map(k=>armProfile(k).n),[30,29,21,33,196]);
  assert.equal(op.arsenal.state.grenades30mm,0);
 }
 if(q.id==='archive-nostromo')assert.deepEqual(op.availableWeapons.map(k=>armProfile(k).n),[197,198]);
 if(q.id==='homage-auriga')assert.deepEqual(op.availableWeapons.map(k=>armProfile(k).n),[201,206,203]);
 if(q.via){
  const auto=createAutopilot(second,{immortal:true});
  for(let j=0;j<30*300&&second.status==='active';j++)auto(1/30);
  assert.ok(second.result().ok);
  assert.equal(second.result().civiliansSaved,2);
 }
 sim.dispose();
});
