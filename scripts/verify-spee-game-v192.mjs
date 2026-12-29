import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MISSIONS,WORLDS,missionById,validateGameCatalog,AVP_MISSION,TRAINING} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createHubSite,createColonySite,createNav,HUB_STATIONS} from '../src/spee/game/site.mjs';
import {createFieldOperation,FIRE} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createApproach} from '../src/spee/game/approach.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createCareer,saveCareer,loadCareer,listCareers,CAREER_KEY,ARMORY_OFFERS,RANKS} from '../src/spee/game/career.mjs';
import {CREW,crewLine} from '../src/spee/game/crew.mjs';
import {TEXT_PAIRS,TEXT_KEYS,t,STRUCTURE_EN,ENDINGS,WEAPON_NAMES} from '../src/spee/game/text.mjs';
import {OUTFIT_CATALOG,FINISH_CATALOG,CAMO,DEFAULT_WARDROBE,isUnlocked,readWardrobe,unlockText} from '../src/spee/game/wardrobe.mjs';
import {USCM_ARSENAL_1TO1,USCM_ALTERNATE_ARMS} from '../src/spee/core/arsenal-1to1.mjs';
import {OPHIR_EPILOGUES} from '../src/spee/core/campaign-ophir.mjs';
import {CITYBUILDER_STRUCTURES_V167} from '../src/spee/core/citybuilder-catalog.mjs';

const run=(m,o={})=>{const op=createFieldOperation({mission:m,seed:2179,squad:['lindholm','zielinski'],...o}),bot=createAutopilot(op,{immortal:true});for(let i=0;i<30*600&&op.status==='active';i++)bot(1/30);return op;};
const graduate=c=>{for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])assert.equal(c.hubTask(s).ok,true);};
// Settles chapters from their real objectives; the walk itself is covered by the mission tests.
const settle=(c,upTo,pick={})=>{while(c.state.completed<upTo){const m=c.missions().find(e=>e.mission.kind==='main'&&e.available&&!e.done).mission,choices={};for(const o of m.objectives)if(o.type==='choice')choices[o.stage]=pick[o.stage]??o.options[0][0];c.finish({missionId:m.id,ok:true,kills:4,shots:20,hits:12,civiliansSaved:3,civiliansLost:0,choices,squadHurt:[],health:80,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});}};

test('V192 catalogue: 56 missions, all kinds, known places never in the campaign',()=>{
 const v=validateGameCatalog();assert.equal(v.count,56);
 const n=k=>MISSIONS.filter(m=>m.kind===k).length;assert.deepEqual([n('main'),n('loyalty'),n('faction'),n('expedition'),n('homage'),n('archive')],[12,7,5,21,8,3]);
 for(const m of MISSIONS.filter(q=>q.kind==='main'))assert.ok(m.worldId.startsWith('OR-')&&!m.homageSite);
 assert.ok(!MISSIONS.includes(AVP_MISSION));
});
test('V192 sites: every objective and spot can be walked to',()=>{
 for(const m of [...MISSIONS,...TRAINING])for(const seed of [2179,77]){const s=createMissionSite(m,seed),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const p of [...s.points,...s.spots,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,`${m.id} ${seed}`);}
 for(const d of 'ABCD'){const s=createHubSite(d),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const p of [...s.stations,...s.crew])assert.ok(f[n.snap(p.x,p.z)]>=0,`${d} ${p.id}`);}
 assert.deepEqual(Object.keys(HUB_STATIONS),['A','B','C','D']);
});
for(const [i,part] of [0,1,2,3].entries())test(`V192 missions finish from start to extraction (${i+1}/4)`,()=>{
 for(const m of [...MISSIONS,...TRAINING,AVP_MISSION].filter((q,k)=>!q.hub&&k%4===part)){const op=run(m);assert.equal(op.status,'complete',`${m.id} stopped at ${op.objective?.stage}`);assert.equal(op.result().ok,true);}
});
test('V192 a mission resumes from its checkpoint with the same place and choices',()=>{
 const m=MISSIONS.find(q=>q.id==='ch02-silent-colony'),op=createFieldOperation({mission:m,seed:77}),bot=createAutopilot(op,{immortal:true});while(op.objectiveIndex<2&&op.status==='active')bot(1/30);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission:m,resume:cp});assert.equal(again.objectiveIndex,2);assert.deepEqual(again.site.points,op.site.points);
 assert.throws(()=>createFieldOperation({mission:m,resume:{...cp,missionId:'x'}}));
});
test('V192 career: first day aboard, campaign, founding, ending',()=>{
 const c=createCareer({name:'Test'});assert.equal(c.accept('ch02-silent-colony').ok,false);assert.equal(c.hubTask('armory_prep').reason,'order');graduate(c);settle(c,9);
 assert.ok(c.cityView().settlers>0);const before=c.cityView().grid.structures.length,b=c.build('CB-HAB-01','frontier',8,8);assert.equal(b.ok,true);assert.equal(c.cityView().grid.structures.length,before+1);assert.equal(c.cityView().progress[b.id],0);c.advance(b.days+1);assert.equal(c.cityView().progress[b.id],1);assert.equal(c.build('CB-HAB-01','frontier',8,8).reason,'occupied');
 settle(c,12);assert.ok(ENDINGS[c.campaign.state.epilogue.branch]);
});
test('V192 every ending can be told, and every ending has its words',()=>{assert.deepEqual(Object.keys(ENDINGS).sort(),Object.keys(OPHIR_EPILOGUES).sort());});
test('V192 frontier days do not flood the marine with requisitions',()=>{const c=createCareer({name:'Test'});graduate(c);settle(c,3);const a=c.state.wallet.req;for(let i=0;i<10;i++)c.advance(30);assert.ok(c.state.wallet.req-a<4000,`${c.state.wallet.req-a}`);});
test('V192 saves: three slots, own prefix only, broken file isolated',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},c=createCareer({name:'Test'});graduate(c);settle(c,4);saveCareer(store,'2',c);assert.deepEqual([...m.keys()],[CAREER_KEY+'2']);assert.ok(CAREER_KEY.startsWith('uscm.spee.'));
 assert.deepEqual(loadCareer(store,'2').save(),JSON.parse(JSON.stringify(c.save())));m.set(CAREER_KEY+'1','{"version":1}');assert.deepEqual(listCareers(store).map(s=>[s.empty,Boolean(s.damaged)]),[[false,true],[false,false],[true,false]]);
 assert.throws(()=>saveCareer(store,'4',c));
});
test('V192 approaches: the autopilot lands softly, no hands lands hard',()=>{for(const mode of ['descent','dock']){const a=createApproach({mode});a.setAuto();while(!a.state.done)a.step(1/30);assert.equal(a.state.result.quality,'clean');const b=createApproach({mode});while(!b.state.done)b.step(1/30);assert.equal(b.state.result.quality,'hard');}});
test('V192 walking aboard and in Solstice: stations answer, crew keep to the floor',()=>{
 const w=createWalker(createHubSite('A')),k=w.npcs.find(n=>n.id==='koury');for(let i=0;i<30*60;i++)w.step(1/30,{});for(const n of w.npcs)assert.ok(w.nav.free(w.nav.cell(n.x,n.z))||Math.hypot(n.x-n.home.x,n.z-n.home.z)<12);
 w.player.x=k.x;w.player.z=k.z-1.2;w.player.yaw=0;w.step(1/30,{yaw:0});assert.equal(w.focus()?.type,'npc');
 const c=createCareer({name:'T'});graduate(c);settle(c,9);const v=c.cityView(),s=createColonySite(v.grid,v.progress);assert.equal(s.buildings.length,v.grid.structures.length);
});
test('V192 words: French and English for every string, no workshop vocabulary',()=>{
 for(const [i,p] of TEXT_PAIRS.entries()){assert.equal(p.length,2,TEXT_KEYS[i]);assert.ok(p[0]&&p[1]);assert.ok(!/\b(TODO|debug|prototype|1TO1|placeholder|fixture)\b/i.test(p.join(' ')),TEXT_KEYS[i]);}
 for(const p of CITYBUILDER_STRUCTURES_V167)assert.ok(STRUCTURE_EN[p.id]);for(const id of Object.keys(CREW))for(let n=0;n<=12;n++)assert.ok(crewLine(id,{completed:n},'fr')&&crewLine(id,{completed:n},'en'));
 const src=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');for(const m of src.matchAll(/\bL\('([\w-]+)'\)/g))assert.notEqual(t(m[1],'fr')===m[1]&&!TEXT_KEYS.includes(m[1]),true,m[1]);
 for(const w of Object.values(WORLDS))assert.ok(w.fr&&w.en);
});

test('V193 alternate arms: every one is sold, fires, reloads and survives a save; the five-weapon registry is untouched',()=>{
 assert.equal(Object.keys(USCM_ARSENAL_1TO1).length,5);
 for(const [id,s] of Object.entries(USCM_ALTERNATE_ARMS)){
  assert.ok(ARMORY_OFFERS[id]&&FIRE[id]&&WEAPON_NAMES[id]&&s.source,id);assert.ok(!(id in createCareer({name:'T'}).arsenal.checkpoint().loaded));
  const c=createCareer({name:'T'},{...createCareer({name:'T'}).save(),xp:12000});const s0=c.save();s0.spent.req=-5000;const d=createCareer({},s0);assert.equal(d.buyWeapon(id).ok,true,id);assert.equal(d.buyWeapon(id).reason,'owned');
  const e=createCareer({},JSON.parse(JSON.stringify(d.save())));assert.equal(e.arsenal.state.loaded[id],s.magCapacity);assert.equal(e.stow(id).ok,true);assert.ok(!e.arsenal.state.carriedWeapons.includes(id));assert.deepEqual(createCareer({},e.save()).rack,[id]);assert.equal(e.take(id).ok,true);
  const m=TRAINING[0],op=createFieldOperation({mission:{...m,weapons:undefined,unarmed:false},arsenal:e.arsenal.checkpoint()});op.equip(id);assert.equal(op.arsenal.state.activeWeapon,id);
  for(let i=0;i<30*6&&op.arsenal.state.loaded[id]===s.magCapacity;i++)op.step(1/30,{fire:true});assert.ok(op.arsenal.state.loaded[id]<s.magCapacity,id);const left=op.arsenal.state.reserve[id];op.step(1/30,{});op.step(1/30,{reload:true});for(let i=0;i<30*5;i++)op.step(1/30,{});assert.ok(op.arsenal.state.loaded[id]===s.magCapacity&&op.arsenal.state.reserve[id]<left,id);
 }
});
test('V193 wardrobe: earned, worn, saved, and read safely from older or damaged careers',()=>{
 const ids=OUTFIT_CATALOG.map(o=>o.id);assert.equal(new Set(ids).size,ids.length);assert.ok(ids.length>=20&&FINISH_CATALOG.length>=10);
 const none={rank:0,chapters:0,kills:0,saved:0,done:[],loyal:0,avp:false},all={rank:9,chapters:12,kills:999,saved:999,done:['training-eva','homage-hadley','homage-fiorina'],loyal:9,avp:true};
 assert.equal(isUnlocked(OUTFIT_CATALOG[0],none),true);for(const o of [...OUTFIT_CATALOG,...FINISH_CATALOG]){assert.ok(o.fr&&o.en);assert.equal(isUnlocked(o,all),true,o.id);if(Object.keys(o.unlock).length){assert.equal(isUnlocked(o,none),false,o.id);for(const lang of ['fr','en'])assert.ok(unlockText(o,{ranks:RANKS,missionName:id=>{assert.ok(missionById(id)||TRAINING.some(m=>m.id===id),id);return id;},lang}));}if(o.look.camo)assert.ok(CAMO[o.look.camo]);}
 const c=createCareer({name:'T'});assert.equal(c.wear('outfit','ophir').reason,'locked');assert.equal(c.wear('outfit','nope').ok,false);assert.equal(c.wear('outfit','m3_urban').ok,true);assert.equal(c.wear('finish','black').ok,true);assert.equal(createCareer({},c.save()).wardrobe.outfit,'m3_urban');
 const old=c.save();delete old.wardrobe;delete old.rack;assert.deepEqual(createCareer({},old).wardrobe,DEFAULT_WARDROBE);assert.deepEqual(readWardrobe({outfit:'x',squad:3,finish:null}),DEFAULT_WARDROBE);
});

test('M314 follows measured travel, never target knowledge or an idle animation flag',()=>{
 const op=createFieldOperation({mission:missionById('ch02-silent-colony'),seed:7}),e=op.enemies.find(q=>!q.hidden);
 for(const q of op.enemies)q.hp=0;
 Object.assign(e,{hp:100,x:op.player.x+3,z:op.player.z,y:0,surrendered:true,spot:999,moving:1});
 op.step(.05,{});assert.deepEqual(op.tracker(),[]);
 Object.assign(e,{surrendered:false,awake:true,visible:true,think:10,cool:10,attack:0});
 const was={x:e.x,y:e.y,z:e.z};op.step(.05,{});
 assert.ok(Math.hypot(e.x-was.x,e.y-was.y,e.z-was.z)>.15*.05);
 assert.deepEqual(op.tracker(),[{x:e.x-op.player.x,z:e.z-op.player.z,d:Math.hypot(e.x-op.player.x,e.y-op.player.y,e.z-op.player.z)}]);
 e.hp=0;assert.deepEqual(op.tracker(),[]);
});
test('M314 ignores an off-stage vent timer and resets its samples after a resume',()=>{
 const mission=missionById('ch02-silent-colony'),op=createFieldOperation({mission,seed:7}),e=op.enemies[0];
 for(const q of op.enemies)q.hp=0;
 Object.assign(e,{hp:100,x:op.player.x+3,z:op.player.z,y:0,hidden:true,vent:5,moving:1,spot:999});
 op.step(.05,{});assert.deepEqual(op.tracker(),[]);
 const again=createFieldOperation({mission,resume:JSON.parse(JSON.stringify(op.checkpoint()))});assert.deepEqual(again.tracker(),[]);
});
test('M314 gives the same anonymous return for a walking squad member and a hostile',()=>{
 const op=createFieldOperation({mission:missionById('ch02-silent-colony'),seed:7,squad:['lindholm']});
 for(const q of op.enemies)q.hp=0;
 const m=op.mates[0];m.x=op.player.x;m.z=op.player.z+5;m.y=0;
 op.step(.05,{});const contacts=op.tracker();assert.equal(contacts.length,1);
 assert.deepEqual(Object.keys(contacts[0]).sort(),['d','x','z']);assert.ok(contacts[0].d>4);
 m.hp=0;assert.deepEqual(op.tracker(),[]);
});

test('M41A underbarrel waits for the reload hands and leaves rifle rounds untouched',()=>{
 const op=createFieldOperation({mission:missionById('ch02-silent-colony'),seed:7});
 for(const e of op.enemies)e.hp=0;
 const before=op.arsenal.state;op.player.reloading=.5;
 op.step(.05,{grenade:true});assert.equal(op.arsenal.state.grenades30mm,before.grenades30mm);
 op.player.reloading=0;op.step(.05,{grenade:true});
 assert.equal(op.arsenal.state.grenades30mm,before.grenades30mm-1);
 assert.equal(op.arsenal.state.loaded.m41a_pulse_rifle,before.loaded.m41a_pulse_rifle);
 op.step(.05,{grenade:true});assert.equal(op.arsenal.state.grenades30mm,before.grenades30mm-1);
 op.equip('m240_incinerator');op.player.cooldown=0;op.step(.05,{grenade:true});
 assert.equal(op.arsenal.state.grenades30mm,before.grenades30mm-1);
});

// Controlled firing range: use the real field step, ammunition and hit rules; remove scenery and place passive targets.
const weaponRange=(weapon,kind='runner',count=2,perks={})=>{
 const arsenal=createCareer({name:'Range'}).arsenal.checkpoint();arsenal.activeWeapon=weapon;arsenal.carriedWeapons.push(weapon);arsenal.loaded[weapon]=USCM_ARSENAL_1TO1[weapon].magCapacity;
 const op=createFieldOperation({mission:{...TRAINING[0],threat:{[kind]:count},weapons:undefined},arsenal,seed:2179,perks});
 op.site.boxes.length=0;op.site.doors.length=0;Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});
 op.enemies.forEach((e,i)=>Object.assign(e,{x:(i?1:-1)*.44,y:.94,z:10,mid:1.6,hp:1000,hidden:false,surrendered:true}));op.drain();return op;
};
const rangeShot=op=>{op.step(.01,{fire:true});return op.drain().filter(e=>e.type==='shot');};
test('M37A2 distributes one cartridge across eight physical pellets and two nearby bodies',()=>{
 const op=weaponRange('m37a2_shotgun'),before=op.arsenal.state.loaded.m37a2_shotgun,shots=rangeShot(op);
 assert.equal(shots.length,1);const shot=shots[0];assert.equal(shot.pellets.length,8);assert.ok(op.enemies.every(e=>e.hp<1000));
 assert.ok(op.enemies.reduce((sum,e)=>sum+1000-e.hp,0)<=54*1.4);assert.equal(op.arsenal.state.loaded.m37a2_shotgun,before-1);
 assert.equal(op.player.shots,1);assert.equal(op.player.hits,1);assert.equal(new Set(shot.pellets.map(p=>JSON.stringify(p.end))).size,8);
 const again=weaponRange('m37a2_shotgun');assert.deepEqual(rangeShot(again),shots);
 assert.equal(rangeShot(op).length,0);assert.equal(op.arsenal.state.loaded.m37a2_shotgun,before-1);
});
test('M37A2 traces each pellet against its own obstruction and preserves targets behind it',()=>{
 const op=weaponRange('m37a2_shotgun');op.site.boxes.push({min:[-10,-1,5],max:[0,5,5.2]});
 const [shot]=rangeShot(op);assert.equal(op.enemies[0].hp,1000);assert.ok(op.enemies[1].hp<1000);
 const stopped=shot.pellets.filter(p=>p.wall);assert.ok(stopped.length>0&&stopped.length<8);
 assert.ok(stopped.every(p=>Math.abs(p.end[2]-5)<1e-8));
});
test('M37A2 pellets damage an egg but cannot reach it through a solid wall',()=>{
 const fire=blocked=>{const op=weaponRange('m37a2_shotgun');for(const e of op.enemies)e.hp=0;
  op.eggs.length=0;op.eggs.push({id:'range-egg',x:0,y:1.15,z:5,state:'closed',hp:100,left:0});
  if(blocked)op.site.boxes.push({min:[-10,-1,2],max:[10,5,2.2]});const [shot]=rangeShot(op);return {op,shot};};
 assert.ok(fire(false).op.eggs[0].hp<100);const blocked=fire(true);assert.equal(blocked.op.eggs[0].hp,100);
 assert.ok(blocked.shot.pellets.every(p=>p.wall));assert.equal(blocked.op.player.hits,0);
});
test('M56 steers toward a moving visible target without enlarging the body; idle targets remain manual shots',()=>{
 const fire=(x,speed,extra={})=>{const op=weaponRange('m56_smartgun','runner',1),e=op.enemies[0];Object.assign(e,{x,z:10,mid:1.6,surrendered:false,trackerSpeed:speed,...extra});const [shot]=rangeShot(op);return {op,e,shot};};
 const acquired=fire(1,2);assert.ok(acquired.e.hp<1000);assert.ok(acquired.shot.end[0]>.7);
 const idle=fire(1,0);assert.equal(idle.e.hp,1000);assert.ok(Math.abs(idle.shot.end[0])<.9);
 assert.ok(fire(0,0).e.hp<1000);assert.equal(fire(2.5,2).e.hp,1000);
 assert.equal(fire(1,2,{hidden:true}).e.hp,1000);assert.equal(fire(1,2,{surrendered:true}).e.hp,1000);
 assert.equal(fire(1,2,{cloak:1}).e.hp,1000);assert.equal(acquired.op.player.shots,1);assert.equal(acquired.op.player.hits,1);
});
test('M56 cannot acquire or hit a moving target behind a wall or a closed door',()=>{
 for(const door of [false,true]){const op=weaponRange('m56_smartgun','runner',1),e=op.enemies[0];Object.assign(e,{x:1,z:10,mid:1.6,surrendered:false,trackerSpeed:2});
  if(door)op.site.doors.push({id:'range-door',x:0,z:5,axis:'z',width:10,open:0,welded:true});else op.site.boxes.push({min:[-10,-1,5],max:[10,5,5.2]});
  const [shot]=rangeShot(op);assert.equal(e.hp,1000);assert.equal(shot.hit,false);assert.equal(shot.wall,true);
 }
});
test('M56 skips an obscured best alignment and acquires the next visible moving body',()=>{
 const op=weaponRange('m56_smartgun'),[blocked,visible]=op.enemies;
 Object.assign(blocked,{x:0,z:10,mid:1.6,surrendered:false,trackerSpeed:2});Object.assign(visible,{x:1,z:10,mid:1.6,surrendered:false,trackerSpeed:2});
 op.site.boxes.push({min:[-.15,-1,5],max:[.15,5,5.2]});const [shot]=rangeShot(op);
 assert.equal(blocked.hp,1000);assert.ok(visible.hp<1000);assert.ok(shot.end[0]>.7);
});
test('M56 acquisition uses the vertical cone from the actual standing or crouched eye',()=>{
 const fire=crouch=>{const op=weaponRange('m56_smartgun','runner',1),e=op.enemies[0];Object.assign(e,{x:.9,z:10,mid:2.2,surrendered:false,trackerSpeed:2});op.step(.01,{fire:true,crouch});return e.hp;};
 assert.ok(fire(false)<1000);assert.equal(fire(true),1000);
});

test('M56 exposes the same pure pre-dispersion aim used by the shot and falls back while hands are busy',()=>{
 const op=weaponRange('m56_smartgun','runner',1,{spread:0}),e=op.enemies[0];Object.assign(e,{x:1,z:10,mid:1.6,surrendered:false,trackerSpeed:2});
 const before=op.checkpoint(),aim=op.smartgunAim();assert.deepEqual(aim,{yaw:Math.atan2(1,10),pitch:0});
 for(let i=0;i<8;i++)assert.deepEqual(op.smartgunAim(),aim);assert.deepEqual(op.checkpoint(),before);assert.deepEqual(op.drain(),[]);
 const [shot]=rangeShot(op);assert.ok(Math.abs(Math.atan2(shot.end[0],shot.end[2])-aim.yaw)<1e-12);assert.equal(shot.end[1],1.6);
 Object.assign(e,{x:1,z:10,mid:1.6,trackerSpeed:2});op.player.reloading=1;assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
 op.player.reloading=0;op.player.down=1;assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
 op.player.down=0;op.equip('m41a_pulse_rifle');assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
});
