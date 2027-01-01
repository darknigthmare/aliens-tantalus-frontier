import test from'node:test';import assert from'node:assert/strict';
import{createFieldOperation}from'../src/spee/game/field-sim.mjs';import{missionById}from'../src/spee/game/catalog.mjs';import{propSize}from'../src/spee/game/site.mjs';import{createCareer,saveCareer,loadCareer,CAREER_KEY}from'../src/spee/game/career.mjs';
const mission=missionById('ch08-solstice-hive'),options={mission,seed:2179,perks:{immune:true},squad:[]};
// Native reproduction: catalog mission/enemies, generated eggs and step() inputs.
// The immune perk prevents hatching; no actor, egg, obstacle or nav mutation.
const fresh=(extra={})=>createFieldOperation({...options,...extra});
function walk(op,goal,max=1200){const field=op.nav.field(goal.x,goal.z);for(let i=0;i<max&&op.status==='active';i++){
 const dx=goal.x-op.player.x,dz=goal.z-op.player.z,d=Math.hypot(dx,dz);if(d<.08){for(let j=0;j<15;j++)op.step(.05,{});return;}
 const v=op.nav.toward(field,op.player.x,op.player.z);assert.ok(v,'native route to approach');const local=v.left===0||d<1.1?{x:dx,z:dz}:v;op.step(.05,{yaw:Math.atan2(local.x,local.z),forward:Math.min(1,d/.7)});
 }assert.fail('native walk did not reach approach: '+op.status);}
function approach(op){const g=op.eggs.find(q=>q.loose);assert.equal(g.id,'g12');walk(op,{x:g.x,z:g.z-1.7});return g;}
function advance(op,g,n=35){let min=Infinity;for(let i=0;i<n;i++){assert.equal(op.status,'active');op.step(.05,{yaw:0,forward:1});min=Math.min(min,Math.hypot(op.player.x-g.x,op.player.z-g.z));}return min;}
function fireAt(op,g){op.step(.05,{fire:true,yaw:Math.atan2(g.x-op.player.x,g.z-op.player.z),pitch:Math.atan2(g.y+.45-(op.player.y+1.6),Math.hypot(g.x-op.player.x,g.z-op.player.z))});}
function destroy(op,g){for(let i=0;i<20&&g.state!=='dead';i++)fireAt(op,g);assert.equal(g.state,'dead');}
const body=(op,g)=>op.site.boxes.find(b=>b.owner==='hive-egg:'+g.id);
test('native movement stops at the generated closed loose egg instead of passing through its centre',()=>{
 const op=fresh(),g=approach(op);assert.equal(g.state,'closed');const min=advance(op,g);assert.ok(min>=.75,'clearance was '+min);assert.ok(op.player.z<g.z);assert.equal(op.player.health,100);assert.ok(op.time<10);
});
test('each live loose egg uses the existing placed-egg gabarit and blocks the native nav cell',()=>{
 const op=fresh();assert.deepEqual(propSize('egg'),[.8,.9,.8]);const loose=op.eggs.filter(g=>g.loose);assert.equal(loose.length,8);
 for(const g of loose){const b=body(op,g);assert.ok(b,g.id);assert.equal(b.queryRole,'body');assert.deepEqual(b.min,[g.x-.4,g.y,g.z-.4]);assert.deepEqual(b.max,[g.x+.4,g.y+.9,g.z+.4]);assert.equal(op.nav.free(op.nav.cell(g.x,g.z)),false,g.id);}
 assert.equal(op.site.boxes.filter(b=>b.owner?.startsWith('hive-egg:')).length,op.eggs.length);
});
test('native navigation routes around a live loose egg to the far side',()=>{
 const op=fresh(),g=op.eggs.find(q=>q.loose);walk(op,{x:g.x,z:g.z+1.35});assert.ok(op.player.z>g.z+1.2);assert.equal(g.state,'closed');assert.equal(op.status,'active');
});
test('an accepted rifle shot removes only the loose live body and reopens its route',()=>{
 const op=fresh(),g=approach(op),other=op.eggs.find(q=>q.loose&&q.id!==g.id),placed=op.eggs.find(q=>!q.loose),placedBody=structuredClone(body(op,placed));assert.ok(body(op,g));fireAt(op,g);assert.equal(op.player.shots,1);assert.equal(g.state,'opening');assert.ok(body(op,g));destroy(op,g);assert.ok(op.player.shots>=2);assert.equal(body(op,g),undefined);assert.equal(op.nav.free(op.nav.cell(g.x,g.z)),true);assert.ok(body(op,other));assert.deepEqual(body(op,placed),placedBody);
 assert.ok(advance(op,g)<.08,'the accepted death must leave the former passage open');assert.ok(op.player.z>g.z+1);
});
test('shotgun pellets and the flame reach their egg target through its own body-only proxy',()=>{
 for(const weapon of['m37a2_shotgun','m240_incinerator']){const op=fresh({mission:{...mission,weapons:[weapon]}}),g=approach(op);for(let i=0;i<40&&g.state!=='dead';i++)fireAt(op,g);assert.ok(op.player.shots>0,weapon);assert.equal(g.state,'dead',weapon);assert.equal(body(op,g),undefined,weapon);assert.equal(op.nav.free(op.nav.cell(g.x,g.z)),true,weapon);}
});
test('natural opening and hatching retain the egg body and produce one brood identity',()=>{
 const op=fresh({perks:{}}),g=op.eggs.find(q=>q.loose);walk(op,{x:g.x,z:g.z-1.7});for(let i=0;i<50&&g.state!=='open';i++)op.step(.05,{});assert.equal(g.state,'open');assert.ok(body(op,g));assert.equal(op.nav.free(op.nav.cell(g.x,g.z)),false);assert.equal(op.enemies.filter(e=>e.hiveOrigin?.source==='egg'&&e.hiveOrigin.id===g.id).length,1);assert.equal(op.status,'active');
});
function complete(c,m){c.finish({missionId:m.id,ok:true,seconds:60,kills:4,shots:20,hits:18,civiliansSaved:1,civiliansLost:0,choices:Object.fromEntries(m.objectives.filter(q=>q.type==='choice').map(q=>[q.stage,q.options[0][0]])),squadHurt:[],health:90,lowest:80,intel:0,seen:{},arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});}
let careerShell;
function roundtrip(cp){
 // Declared career-unlock fixture, then real slots, serialization and fieldOptions.
 if(!careerShell){const c=createCareer({name:'Loose egg collision QA',seed:2179});for(const s of['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(s);while(c.state.completed<7){const m=c.missions().find(q=>q.mission.kind==='main'&&q.available&&!q.done)?.mission;assert.ok(m);complete(c,m);}assert.equal(c.accept(mission.id).ok,true);careerShell=c.save();}
 const map=new Map(),reads=[],writes=[],storage={setItem(k,v){writes.push(k);map.set(k,v);},getItem(k){reads.push(k);return map.get(k)??null;}};
 const c=createCareer({},structuredClone(careerShell));c.recordCheckpoint(cp);saveCareer(storage,'3',c);const loaded=loadCareer(storage,'3');assert.deepEqual(loaded.fieldOptions().resume.hiveLife,cp.hiveLife);const exported=loaded.save(),imported=createCareer({},exported);saveCareer(storage,'2',imported);const again=loadCareer(storage,'2');assert.deepEqual(again.state.op.hiveLife,cp.hiveLife);assert.deepEqual(writes,[CAREER_KEY+'3',CAREER_KEY+'2']);assert.deepEqual(reads,[CAREER_KEY+'3',CAREER_KEY+'2']);return createFieldOperation({...again.fieldOptions(),squad:[],perks:{immune:true}});
}
test('real career/storage/export/import restores saved live and dead loose eggs without proxy duplication',()=>{
 const op=fresh(),g=approach(op);destroy(op,g);const cp=op.checkpoint(),again=roundtrip(cp);assert.equal(cp.hiveLife.version,1);assert.deepEqual(again.checkpoint().hiveLife,cp.hiveLife);assert.equal(body(again,g),undefined);assert.equal(again.nav.free(again.nav.cell(g.x,g.z)),true);
 for(const egg of again.eggs.filter(q=>q.loose&&q.state!=='dead')){assert.ok(body(again,egg));assert.deepEqual(body(again,egg).min,[egg.x-.4,egg.y,egg.z-.4]);assert.equal(again.nav.free(again.nav.cell(egg.x,egg.z)),false);assert.equal(again.site.boxes.filter(b=>b.owner==='hive-egg:'+egg.id).length,1);}
 const twice=roundtrip(again.checkpoint());assert.equal(twice.site.boxes.filter(b=>b.owner?.startsWith('hive-egg:')).length,twice.eggs.filter(q=>!q.loose||q.state!=='dead').length);
});
test('later-objective checkpoint poses and legacy checkpoints keep their existing identity contract',()=>{
 const op=fresh(),cp=op.checkpoint();
 // A later-objective checkpoint fixture: completed clear encounter, surviving eggs.
 const later=structuredClone(cp);later.objective=1;later.cleared=Object.values(mission.threat).reduce((a,b)=>a+b,0);later.hiveLife.royals=[];const resumed=roundtrip(later);
 assert.deepEqual(resumed.eggs,later.hiveLife.eggs);for(const g of resumed.eggs.filter(q=>q.loose))assert.deepEqual(body(resumed,g).min,[g.x-.4,g.y,g.z-.4]);
 const legacy=structuredClone(cp);delete legacy.hiveLife;const old=roundtrip(legacy);assert.deepEqual(old.eggs.map(g=>g.id),op.eggs.map(g=>g.id));assert.ok(old.eggs.filter(g=>g.loose).every(g=>g.state==='closed'&&body(old,g)));assert.equal(old.cocoons.length,0);
});

test('seed426 retains the pre-existing loot placement and enemy random stream',()=>{
 const op=fresh({seed:426});assert.deepEqual(op.loot.map(q=>[q.id,q.kind,q.x,q.z]),[
 ['l0','ammo',1.0377521262388156,32.38391915225471],['l1','med',-18.25269311162198,41.92533598050489],['l2','intel',-28.379821699009504,37.96652458264194],['l3','intel',-17.66256729608013,21.138599295031334]]);
 const first=op.enemies[0],queen=op.enemies.find(q=>q.kind==='queen');assert.deepEqual([first.id,first.x,first.z,first.yaw],['e1',-8.5,20.5,2.0452443162910643]);assert.deepEqual([queen.id,queen.x,queen.z,queen.yaw],['e17',-8.5,28.5,4.632529106391594]);
});
