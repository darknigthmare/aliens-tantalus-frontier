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

const run=(m,o={})=>{const op=createFieldOperation({mission:m,seed:2179,squad:['lindholm','zielinski'],turret:Boolean(m.sentryKit),perks:{turrets:m.sentryKit??1},...o}),bot=createAutopilot(op,{immortal:true});for(let i=0;i<30*600&&op.status==='active';i++)bot(1/30);return op;};
const graduate=c=>{for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])assert.equal(c.hubTask(s).ok,true);};
// Settles chapters from their real objectives; the walk itself is covered by the mission tests.
const settle=(c,upTo,pick={})=>{while(c.state.completed<upTo){const m=c.missions().find(e=>e.mission.kind==='main'&&e.available&&!e.done).mission,choices={};for(const o of m.objectives)if(o.type==='choice')choices[o.stage]=pick[o.stage]??o.options[0][0];c.finish({missionId:m.id,ok:true,kills:4,shots:20,hits:12,civiliansSaved:3,civiliansLost:0,choices,squadHurt:[],health:80,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});}};

test('V192 catalogue plus RPG variants: 61 missions, all kinds, known places never in the campaign',()=>{
 const v=validateGameCatalog();assert.equal(v.count,61);assert.equal(MISSIONS.filter(m=>m.referenceVariant==='rpg').length,3);
 const n=k=>MISSIONS.filter(m=>m.kind===k).length;assert.deepEqual([n('main'),n('loyalty'),n('faction'),n('expedition'),n('homage'),n('archive')],[12,7,5,21,13,3]);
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
// Declared sensor fixture: passive bodies retain their supplied measured speed while native time acquires the target.
function acquireRange(op,crouch=false){
 const samples=op.enemies.map(e=>({e,pose:{x:e.x,y:e.y,z:e.z,mid:e.mid,hp:e.hp,hidden:e.hidden,surrendered:e.surrendered,trackerSpeed:e.trackerSpeed,cloak:e.cloak}}));
 const restore=()=>samples.forEach(({e,pose})=>Object.assign(e,pose,{think:999,cool:999,visible:false,awake:false,goal:{x:pose.x,z:pose.z},goalAt:999}));
 for(let n=0;n<5;n++){restore();op.step(.05,{crouch});}restore();op.drain();return op;
}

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
 const fire=(x,speed,extra={})=>{const op=weaponRange('m56_smartgun','runner',1),e=op.enemies[0];Object.assign(e,{x,z:10,mid:1.6,surrendered:false,trackerSpeed:speed,...extra});const [shot]=rangeShot(acquireRange(op));return {op,e,shot};};
 const acquired=fire(1,2);assert.ok(acquired.e.hp<1000);assert.ok(acquired.shot.end[0]>.7);
 const idle=fire(1,0);assert.equal(idle.e.hp,1000);assert.ok(Math.abs(idle.shot.end[0])<.9);
 assert.ok(fire(0,0).e.hp<1000);assert.equal(fire(2.5,2).e.hp,1000);
 assert.equal(fire(1,2,{hidden:true}).e.hp,1000);assert.equal(fire(1,2,{surrendered:true}).e.hp,1000);
 assert.equal(fire(1,2,{cloak:1}).e.hp,1000);assert.equal(acquired.op.player.shots,1);assert.equal(acquired.op.player.hits,1);
});
test('M56 cannot acquire or hit a moving target behind a wall or a closed door',()=>{
 for(const door of [false,true]){const op=weaponRange('m56_smartgun','runner',1),e=op.enemies[0];Object.assign(e,{x:1,z:10,mid:1.6,surrendered:false,trackerSpeed:2});
  if(door)op.site.doors.push({id:'range-door',x:0,z:5,axis:'z',width:10,open:0,welded:true});else op.site.boxes.push({min:[-10,-1,5],max:[10,5,5.2]});
  const [shot]=rangeShot(acquireRange(op));assert.equal(e.hp,1000);assert.equal(shot.hit,false);assert.equal(shot.wall,true);
 }
});
test('M56 skips an obscured best alignment and acquires the next visible moving body',()=>{
 const op=weaponRange('m56_smartgun'),[blocked,visible]=op.enemies;
 Object.assign(blocked,{x:0,z:10,mid:1.6,surrendered:false,trackerSpeed:2});Object.assign(visible,{x:1,z:10,mid:1.6,surrendered:false,trackerSpeed:2});
 op.site.boxes.push({min:[-.15,-1,5],max:[.15,5,5.2]});const [shot]=rangeShot(acquireRange(op));
 assert.equal(blocked.hp,1000);assert.ok(visible.hp<1000);assert.ok(shot.end[0]>.7);
});
test('M56 acquisition uses the vertical cone from the actual standing or crouched eye',()=>{
 const fire=crouch=>{const op=weaponRange('m56_smartgun','runner',1),e=op.enemies[0];Object.assign(e,{x:.9,z:10,mid:2.2,surrendered:false,trackerSpeed:2});acquireRange(op,crouch);op.step(.01,{fire:true,crouch});return e.hp;};
 assert.ok(fire(false)<1000);assert.equal(fire(true),1000);
});

test('M56 exposes the same pure pre-dispersion aim used by the shot and falls back while hands are busy',()=>{
 const op=weaponRange('m56_smartgun','runner',1,{spread:0}),e=op.enemies[0];Object.assign(e,{x:1,z:10,mid:1.6,surrendered:false,trackerSpeed:2});
 acquireRange(op);const before=op.checkpoint(),aim=op.smartgunAim();assert.deepEqual(aim,{yaw:Math.atan2(1,10),pitch:0});
 for(let i=0;i<8;i++)assert.deepEqual(op.smartgunAim(),aim);assert.deepEqual(op.checkpoint(),before);assert.deepEqual(op.drain(),[]);
 const [shot]=rangeShot(acquireRange(op));assert.ok(Math.abs(Math.atan2(shot.end[0],shot.end[2])-aim.yaw)<1e-12);assert.equal(shot.end[1],1.6);
 Object.assign(e,{x:1,z:10,mid:1.6,trackerSpeed:2});op.player.reloading=1;assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
 op.player.reloading=0;op.player.down=1;assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
 op.player.down=0;op.equip('m41a_pulse_rifle');assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
});

// Projectile range fixture: keep native steps/ammo, replace scenery with declared solids and passive mercenary proxies.
const grenadeRange=(count=0)=>{
 const op=createFieldOperation({mission:{...TRAINING[0],threat:{merc:count},weapons:undefined},seed:7});
 op.site.boxes.length=op.site.doors.length=0;op.site.indoor=false;op.site.ground=()=>0;
 Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});
 for(const [i,e] of op.enemies.entries())Object.assign(e,{x:1,y:0,z:1+i*3,mid:.99,hp:1000,hidden:false,surrendered:true});op.drain();return op;
};
const advanceGrenade=(op,seconds,dt=.05)=>{for(let n=0;n<Math.round(seconds/dt)&&op.status==='active';n++)op.step(dt,{});};
test('M41A launches one visible grenade with travel time, gravity and one ammunition charge',()=>{
 const op=grenadeRange(),before=op.arsenal.state;op.step(.05,{grenade:true});const events=op.drain(),p=op.projectiles[0];
 assert.equal(events.filter(e=>e.type==='grenadeLaunch').length,1);assert.ok(!events.some(e=>e.type==='blast'));
 assert.equal(p.kind,'m40');assert.ok(Math.abs(p.z-1.4)<1e-10);assert.ok(Math.abs(p.y-(1.45-9.81*.05**2/2))<1e-10);
 assert.equal(op.arsenal.state.grenades30mm,before.grenades30mm-1);assert.deepEqual(op.arsenal.state.loaded,before.loaded);
 op.step(.05,{grenade:true});assert.equal(op.projectiles.length,1);assert.equal(op.arsenal.state.grenades30mm,before.grenades30mm-1);
 advanceGrenade(op,1);const all=op.drain();assert.equal(op.projectiles.length,0);assert.equal(all.filter(e=>e.type==='grenadeImpact').length,1);assert.equal(all.filter(e=>e.type==='blast').length,1);
 const impact=all.find(e=>e.type==='grenadeImpact');assert.ok(impact.z>14&&impact.z<16);assert.ok(impact.y>.025&&impact.y<.06);
 advanceGrenade(op,.5);assert.ok(!op.drain().some(e=>e.type==='blast'));
});
test('M41A trajectory matches across valid step sizes and keeps straight flight with gravity off',()=>{
 const coarse=grenadeRange(),fine=grenadeRange();coarse.step(.05,{grenade:true});fine.step(.01,{grenade:true});advanceGrenade(coarse,.15);advanceGrenade(fine,.19,.01);
 for(const key of ['x','y','z','vx','vy','vz','age'])assert.ok(Math.abs(coarse.projectiles[0][key]-fine.projectiles[0][key])<1e-9,key);
 const drift=grenadeRange();drift.site.zeroG=true;drift.step(.05,{grenade:true});advanceGrenade(drift,.95);
 assert.ok(Math.abs(drift.projectiles[0].y-1.45)<1e-10);assert.ok(Math.abs(drift.projectiles[0].z-28)<1e-9);
 advanceGrenade(drift,5.1);assert.equal(drift.projectiles.length,0);assert.ok(!drift.drain().some(e=>e.type==='blast'||e.type==='grenadeImpact'));
});
test('M41A sweeps a thin wall, damages the launch side and protects targets, eggs and player behind cover',()=>{
 const op=grenadeRange(3);Object.assign(op.enemies[0],{x:1,z:1});Object.assign(op.enemies[1],{x:0,z:3.5});Object.assign(op.enemies[2],{x:1,y:8,z:1});
 op.eggs.push({id:'near',x:-1,y:0,z:1,hp:1000,state:'open'},{id:'far',x:0,y:0,z:3.5,hp:1000,state:'open'});
 op.site.boxes.push({min:[-10,-1,2.01],max:[10,10,2.015]});op.step(.05,{grenade:true});
 // Move the shooter behind the same wall before impact; the explosion must respect that cover too.
 Object.assign(op.player,{x:0,z:3.5});const hp=op.player.health;advanceGrenade(op,.05);const impact=op.drain().find(e=>e.type==='grenadeImpact');
 assert.ok(impact&&impact.z<2.01&&impact.z>1.97);assert.ok(op.enemies[0].hp<1000);assert.equal(op.enemies[1].hp,1000);assert.equal(op.enemies[2].hp,1000);
 assert.ok(op.eggs[0].hp<1000);assert.equal(op.eggs[1].hp,1000);assert.equal(op.player.health,hp);
});
test('M41A detonates against a creature proxy and a closed door, but crosses an open doorway',()=>{
 const body=grenadeRange(1);Object.assign(body.enemies[0],{x:0,z:8});body.step(.05,{grenade:true});advanceGrenade(body,.4);const bodyImpact=body.drain().find(e=>e.type==='grenadeImpact');
 assert.ok(bodyImpact&&bodyImpact.z<8&&bodyImpact.z>7);assert.ok(body.enemies[0].hp<1000);
 for(const open of [0,1]){const op=grenadeRange();op.site.doors.push({id:'range-door',x:0,z:2,axis:'z',width:10,open,welded:!open});op.step(.05,{grenade:true});advanceGrenade(op,.1);
  const impact=op.drain().find(e=>e.type==='grenadeImpact');if(open){assert.equal(impact,undefined);assert.ok(op.projectiles[0].z>4);}else assert.ok(impact&&impact.z<2);}
});
test('M41A respects closed roofs, tall-room roofs and open sky',()=>{
 for(const height of [3.4,6,Infinity]){const op=grenadeRange();op.site.indoor=true;op.site.rooms=[{x:0,z:0,open:height===Infinity,...(height===6?{tall:6}:{})}];op.player.pitch=1.3;op.step(.05,{grenade:true});advanceGrenade(op,.25);
  const impact=op.drain().find(e=>e.type==='grenadeImpact');if(height===Infinity){assert.equal(impact,undefined);assert.ok(op.projectiles.length);}else{assert.ok(impact);assert.ok(impact.y<height&&impact.y>height-.06);}}
});
test('M41A checkpoint retains active rounds and serials without refunding or relaunching',()=>{
 const op=grenadeRange();op.step(.05,{grenade:true});const cp=JSON.parse(JSON.stringify(op.checkpoint()));
 const again=createFieldOperation({mission:op.mission,resume:cp});again.site.boxes.length=again.site.doors.length=0;again.site.indoor=false;again.site.ground=()=>0;
 assert.deepEqual(again.projectiles,op.projectiles);assert.equal(again.arsenal.state.grenades30mm,op.arsenal.state.grenades30mm);assert.ok(!again.drain().some(e=>e.type==='grenadeLaunch'));
 // Projectiles stay in their world coordinates; the existing checkpoint player spawn remains an objective checkpoint.
 advanceGrenade(op,.1);advanceGrenade(again,.1);for(const key of ['x','y','z','age'])assert.ok(Math.abs(op.projectiles[0][key]-again.projectiles[0][key])<1e-10);
 cp.projectiles[0].x=999;assert.notEqual(again.projectiles[0].x,999);
 for(const mutate of [s=>s.projectiles[0].x=NaN,s=>s.projectiles[0].age=-1,s=>s.projectiles.push({...s.projectiles[0]}),s=>s.projectiles[0].kind='unknown',s=>s.projectileSerial=0,s=>s.projectiles[0].vz=1e9]){const bad=structuredClone(op.checkpoint());mutate(bad);assert.throws(()=>createFieldOperation({mission:op.mission,resume:bad}),/Invalid field projectiles/);}
 advanceGrenade(again,1);again.player.cooldown=0;again.step(.01,{grenade:true});assert.equal(again.projectiles[0].id,2);
});
test('M41A cannot launch from occupied hands, disabled mission loadouts or the wrong active weapon',()=>{
 for(const busy of ['down','loader','carry','latched','reloading']){const op=grenadeRange();op.player[busy]=busy==='latched'?{left:5,need:7,id:'none'}:1;const ammo=op.arsenal.state.grenades30mm;op.step(.01,{grenade:true});assert.equal(op.arsenal.state.grenades30mm,ammo,busy);assert.equal(op.projectiles.length,0,busy);}
 // Armed is fixed at field creation, as the other weapon guards are.
 const mission={...TRAINING[0],unarmed:true};const quiet=createFieldOperation({mission});quiet.step(.01,{grenade:true});assert.equal(quiet.projectiles.length,0);
 const wrong=grenadeRange();wrong.equip('m240_incinerator');wrong.step(.01,{grenade:true});assert.equal(wrong.projectiles.length,0);
});


test('M41A cannot bypass a wall at the muzzle, and an empty launcher emits no launch or blast',()=>{
 const near=grenadeRange();near.site.boxes.push({min:[-2,0,.03],max:[2,3,.035]});near.step(.05,{grenade:true});const impact=near.drain().find(e=>e.type==='grenadeImpact');
 assert.ok(impact&&impact.z>=0&&impact.z<.03);assert.equal(near.projectiles.length,0);
 const source=grenadeRange(),cp=source.checkpoint();cp.arsenal.grenades30mm=0;const empty=createFieldOperation({mission:source.mission,resume:cp});empty.drain();empty.step(.05,{grenade:true});
 assert.equal(empty.projectiles.length,0);assert.ok(!empty.drain().some(e=>e.type==='grenadeLaunch'||e.type==='blast'));
});
test('SADAR retains its existing impact shot while the shared blast uses height and a safe wall-side point',()=>{
 const arsenal=createCareer({name:'Rocket range'}).arsenal.checkpoint();arsenal.activeWeapon='m83_sadar';arsenal.carriedWeapons.push('m83_sadar');arsenal.loaded.m83_sadar=1;
 const op=createFieldOperation({mission:{...TRAINING[0],threat:{merc:2},weapons:undefined},arsenal,seed:7});op.site.boxes.length=op.site.doors.length=0;op.site.indoor=false;
 Object.assign(op.player,{x:0,y:0,z:0,pitch:.6,yaw:0});for(const [i,e] of op.enemies.entries())Object.assign(e,{x:1,y:i?10:0,z:1,mid:i?10.99:.99,hp:1000,hidden:false,surrendered:true});
 op.site.boxes.push({min:[-5,0,2.01],max:[5,20,2.015]});op.drain();op.step(.01,{fire:true});const events=op.drain(),blast=events.find(e=>e.type==='blast');
 assert.ok(events.some(e=>e.type==='rocket'));assert.ok(blast&&blast.y>2.8&&blast.z<2.01);assert.ok(op.enemies[0].hp<1000);assert.equal(op.enemies[1].hp,1000);assert.equal(op.projectiles.length,0);
});

// Native incinerator range: declare passive proxies and replacement solids, keep acceptance, fuel and AI steps.
const flameRange=({kind='merc',count=1,fuel=100,squad=[]}={})=>{
 const arsenal=createCareer({name:'Flame range'}).arsenal.checkpoint();arsenal.activeWeapon='m240_incinerator';arsenal.loaded.m240_incinerator=fuel;arsenal.reserve.m240_incinerator=0;
 const op=createFieldOperation({mission:{...TRAINING[0],threat:{[kind]:count},weapons:undefined},arsenal,seed:7,squad});
 op.site.boxes.length=op.site.doors.length=0;op.site.indoor=false;op.site.ground=()=>0;
 Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});for(const [i,e] of op.enemies.entries())Object.assign(e,{x:i,y:.61,z:6,mid:1.6,hp:1000,hidden:false,surrendered:true});op.drain();return op;
};
const flameShot=op=>{op.step(.01,{fire:true});return op.drain().find(e=>e.type==='shot'&&e.weapon==='m240_incinerator');};
test('M240 accepted stream shares one 3D aim packet, fuel debit and cadence with damage',()=>{
 const op=flameRange({count:2});Object.assign(op.enemies[0],{x:0,y:4.73,z:4,mid:5.72});Object.assign(op.enemies[1],{x:0,y:.61,z:4,mid:1.6});op.player.pitch=.8;
 const before=op.arsenal.state,shot=flameShot(op);assert.ok(shot&&shot.hit);assert.equal(op.arsenal.state.loaded.m240_incinerator,before.loaded.m240_incinerator-1);assert.deepEqual(op.arsenal.state.reserve,before.reserve);
 assert.deepEqual(shot.from,[0,1.45,0]);assert.deepEqual(shot.direction,[0,Math.sin(.8),Math.cos(.8)]);assert.equal(shot.range,8.5);assert.equal(shot.halfAngle,.12);assert.ok(op.enemies[0].hp<1000);assert.equal(op.enemies[1].hp,1000);
 assert.deepEqual(op.flameContact.direction,shot.direction);assert.ok(Math.abs(op.enemies[0].hp-(1000-32*.42))<1e-10);assert.equal(op.player.shots,1);assert.equal(op.player.hits,1);
 assert.equal(flameShot(op),undefined);assert.equal(op.arsenal.state.loaded.m240_incinerator,before.loaded.m240_incinerator-1);
});
test('M240 downward aim reaches lower bodies and eggs while level or opposite aim does not',()=>{
 const down=flameRange({count:2});Object.assign(down.player,{y:5,grounded:false,pitch:-.95});Object.assign(down.enemies[0],{x:0,y:0,z:4,mid:.99});Object.assign(down.enemies[1],{x:0,y:5.61,z:4,mid:6.6});
 down.eggs.push({id:'low-egg',x:0,y:0,z:4,hp:100,state:'closed',left:0});flameShot(down);assert.ok(down.enemies[0].hp<1000);assert.equal(down.enemies[1].hp,1000);assert.equal(down.eggs[0].hp,94);
 const level=flameRange();level.enemies[0].y=5;level.enemies[0].mid=5.99;level.eggs.push({id:'near-low',x:0,y:0,z:1,hp:100,state:'closed',left:0});flameShot(level);assert.equal(level.enemies[0].hp,1000);assert.equal(level.eggs[0].hp,100);
});
test('M240 keeps the declared 3D cone and physical range boundaries',()=>{
 for(const angle of [.119,.121]){const op=flameRange();Object.assign(op.enemies[0],{x:Math.sin(angle)*6,y:.61,z:Math.cos(angle)*6,mid:1.6});flameShot(op);assert.equal(op.enemies[0].hp<1000,angle<.12);}
 for(const distance of [8.49,8.51]){const op=flameRange();Object.assign(op.enemies[0],{x:0,y:.61,z:distance,mid:1.6});flameShot(op);assert.equal(op.enemies[0].hp<1000,distance<8.5);}
 const behind=flameRange();behind.enemies[0].z=-3;flameShot(behind);assert.equal(behind.enemies[0].hp,1000);
});
test('M240 caps the whole stream at a centre obstruction and still checks each body and egg path',()=>{
 for(const door of [false,true]){const op=flameRange({count:2});Object.assign(op.enemies[0],{x:0,y:.61,z:6,mid:1.6});Object.assign(op.enemies[1],{x:.5,y:.61,z:6,mid:1.6});
  op.eggs.push({id:'blocked',x:0,y:.4,z:6,hp:100,state:'closed',left:0},{id:'side',x:.5,y:.4,z:6,hp:100,state:'closed',left:0});
  if(door)op.site.doors.push({id:'flame-door',x:0,z:3,axis:'z',width:.4,open:0,welded:true});else op.site.boxes.push({min:[-.2,0,3],max:[.2,4,3.2]});
  const shot=flameShot(op);assert.ok(op.enemies.every(e=>e.hp===1000));assert.ok(op.eggs.every(g=>g.hp===100));assert.ok(shot.wall&&shot.end[2]<=3);
  op.site.boxes.length=op.site.doors.length=0;op.player.cooldown=0;flameShot(op);assert.ok(op.enemies.every(e=>e.hp<1000));assert.ok(op.eggs.every(g=>g.hp===94));
 }
 const fringe=flameRange({count:2});Object.assign(fringe.enemies[0],{x:0,y:.61,z:6,mid:1.6});Object.assign(fringe.enemies[1],{x:.5,y:.61,z:6,mid:1.6});fringe.eggs.push({id:'fringe-egg',x:.5,y:.4,z:6,hp:100,state:'closed',left:0});
 fringe.site.boxes.push({min:[.2,0,3],max:[.3,4,3.2]});const freeCore=flameShot(fringe);assert.equal(freeCore.wall,false);assert.ok(fringe.enemies[0].hp<1000);assert.equal(fringe.enemies[1].hp,1000);assert.equal(fringe.eggs[0].hp,100);
 const open=flameRange();open.site.doors.push({id:'flame-open',x:0,z:3,axis:'z',width:4,open:1,welded:false});flameShot(open);assert.ok(open.enemies[0].hp<1000);
 const overlap=flameRange();overlap.site.boxes.push({min:[-.2,0,-.2],max:[.2,4,.2]});const shot=flameShot(overlap);assert.equal(overlap.enemies[0].hp,1000);assert.deepEqual(shot.end,shot.from);
});
test('M240 does not cross a terrain ridge or a closed-room roof; open and tall rooms keep their own clearance',()=>{
 const ridge=flameRange();ridge.site.ground=(x,z)=>z>=2&&z<=3?2:0;const stopped=flameShot(ridge);assert.equal(ridge.enemies[0].hp,1000);assert.ok(stopped.end[2]<2.01);
 for(const roof of [3.4,6,Infinity]){const op=flameRange();op.site.indoor=true;op.site.rooms=[{x:0,z:0,open:roof===Infinity,...(roof===6?{tall:6}:{})}];Object.assign(op.enemies[0],{x:0,y:4,z:4,mid:4.99});op.player.pitch=.7;const shot=flameShot(op);
  assert.equal(op.enemies[0].hp<1000,roof>4.99);if(roof===3.4)assert.ok(shot.wall&&shot.end[1]<3.4);}
});
test('M240 last fuel unit produces accepted heat; empty fuel, reload, other weapons and loader strikes do not invent it',()=>{
 const last=flameRange({kind:'stalker',fuel:1}),target=last.enemies[0];Object.assign(target,{x:0,y:0,z:6,mid:1.1,surrendered:false,awake:true,visible:true,think:.2,cool:10});const hp=target.hp,shot=flameShot(last);
 assert.ok(shot&&last.flameContact);assert.equal(last.arsenal.state.loaded.m240_incinerator,0);assert.equal(target.ai.adaptation.fire,0);assert.equal(target.pendingFlameHit,true);assert.equal(target.hp,hp);
 last.step(.05,{});assert.ok(last.flameContact);last.step(.05,{});last.step(.05,{});assert.equal(last.flameContact,null);last.step(.05,{});assert.equal(target.ai.adaptation.fire,1);assert.ok(target.ai.fireExposure>0);assert.equal(target.pendingFlameHit,false);
 for(const scenario of ['empty','reload','rifle','loader']){const op=flameRange({kind:'stalker',fuel:scenario==='empty'?0:100}),e=op.enemies[0];Object.assign(e,{x:0,y:0,z:6,mid:1.1,surrendered:false,awake:true,visible:true,think:0,cool:10});
  if(scenario==='reload')op.player.reloading=1;if(scenario==='rifle')op.equip('m41a_pulse_rifle');if(scenario==='loader')op.player.loader=true;
  flameShot(op);assert.equal(op.flameContact,null,scenario);assert.equal(e.ai.adaptation.fire,0,scenario);assert.equal(e.ai.fireExposure,0,scenario);}
});
test('M240 flame reaction uses the actual shooter cone and occlusion, including when a mate is nearer prey',()=>{
 for(const scenario of ['wall','off-axis','far-mate']){const op=flameRange({kind:'stalker',squad:scenario==='far-mate'?['lindholm']:[]}),e=op.enemies[0];Object.assign(e,{x:0,y:0,z:scenario==='far-mate'?20:6,mid:1.1,surrendered:false,awake:true,visible:true,think:0,cool:10});
  if(scenario==='wall')op.site.boxes.push({min:[-5,0,3],max:[5,5,3.2]});if(scenario==='off-axis')op.player.yaw=Math.PI;if(scenario==='far-mate')Object.assign(op.mates[0],{x:0,y:0,z:21,cool:10});
  flameShot(op);assert.equal(e.ai.adaptation.fire,0,scenario);assert.equal(e.ai.fireExposure,0,scenario);assert.equal(e.fled,0,scenario);}
 const valid=flameRange({kind:'stalker'}),e=valid.enemies[0];Object.assign(e,{x:0,y:0,z:6,mid:1.1,surrendered:false,awake:true,visible:true,think:0,cool:10});const hp=e.hp;flameShot(valid);for(let n=0;n<40&&!e.hidden;n++)valid.step(.01,{fire:true});
 assert.ok(e.hidden&&e.vent>0);assert.equal(e.hp,hp);assert.equal(valid.player.kills,0);assert.ok(e.ai.adaptation.fire>=1);
});
test('M240 accepted heat is ephemeral across equipment and checkpoint changes',()=>{
 const op=flameRange();flameShot(op);assert.ok(op.flameContact);op.equip('m41a_pulse_rifle');assert.equal(op.flameContact,null);op.equip('m240_incinerator');assert.equal(op.flameContact,null);
 op.player.cooldown=0;flameShot(op);assert.ok(op.flameContact);const resumed=createFieldOperation({mission:op.mission,resume:JSON.parse(JSON.stringify(op.checkpoint()))});assert.equal(resumed.flameContact,null);
});


test('M240 accepted thermal cues coalesce until normal AI batches instead of accelerating the creature clock',()=>{
 const op=flameRange({kind:'bigchap'}),e=op.enemies[0];Object.assign(e,{x:0,y:.39,z:6,mid:1.6,surrendered:false,awake:true,visible:true,think:.2,cool:10,hp:10000});
 let ai=e.ai;const updates=[];Object.defineProperty(e,'ai',{get:()=>ai,set:v=>{ai=v;updates.push(op.time);},configurable:true});
 for(let n=0;n<100;n++)op.step(.01,{fire:true});
 assert.ok(100-op.arsenal.state.loaded.m240_incinerator>=8);assert.ok(updates.length>=3&&updates.length<=5,updates.join(','));
 assert.ok(updates.slice(1).every((time,i)=>time-updates[i]>=.21));assert.ok(e.ai.adaptation.fire>0&&e.ai.adaptation.fire<=updates.length);
});


test('M240 handling origin and near barrel probes stop low cover and a narrow off-axis pole',()=>{
 const low=flameRange();low.site.boxes.push({min:[-2,0,.7],max:[2,1.5,.9]});const lowShot=flameShot(low);assert.equal(low.enemies[0].hp,1000);assert.ok(lowShot.wall&&lowShot.end[2]<=.7);
 const pole=flameRange();pole.site.boxes.push({min:[.16,1.2,.6],max:[.2,1.8,.65]});const poleShot=flameShot(pole);assert.equal(pole.enemies[0].hp,1000);assert.ok(poleShot.wall&&poleShot.end[2]<=.6);
 assert.equal(pole.flameDistance(poleShot.from,poleShot.direction,8.5),8.5,'the centre is clear; the conservative barrel side probe causes this stop');
 const crouched=flameRange();crouched.step(.01,{fire:true,crouch:true});const crouchShot=crouched.drain().find(e=>e.type==='shot'&&e.weapon==='m240_incinerator');assert.deepEqual(crouchShot.from,[0,.9,0]);
});
test('M240 narrow stream reaches a nearby torso proxy even when its centre lies below or above the axis',()=>{
 for(const kind of ['merc','queen']){const op=flameRange({kind}),e=op.enemies[0],height=kind==='queen'?4.4:1.8;Object.assign(e,{x:0,y:0,z:2,mid:height*.55});const shot=flameShot(op);
  assert.ok(Math.abs(Math.atan2(e.mid-shot.from[1],e.z))>shot.halfAngle);assert.ok(e.hp<1000,kind);assert.equal(shot.hit,true,kind);}
});


// Physical tube records replace the old room-centre medlab trigger.
const hadleyMedlab=()=>{const mission=missionById('homage-hadley'),first=createFieldOperation({mission,seed:2179}),cp=first.checkpoint();cp.objective=2;const op=createFieldOperation({mission,resume:cp});for(const e of op.enemies)e.hp=0;return op;};
const lookAtSpecimen=(op,q)=>{Object.assign(op.player,{...q.approach,y:0,pitch:Math.atan2(q.scan.y-1.5,Math.hypot(q.scan.x-q.approach.x,q.scan.z-q.approach.z))});};
const recordSpecimen=(op,q)=>{lookAtSpecimen(op,q);for(let i=0;i<54;i++)op.step(.05,{use:true,yaw:op.player.yaw,pitch:op.player.pitch});};
test('Hadley medlab records each real tube and keeps partial progress across a checkpoint',()=>{
 const op=hadleyMedlab(),[a,b]=op.specimens;assert.equal(op.specimens.length,2);assert.deepEqual(op.target,a.approach);assert.deepEqual(op.scanTarget,a.scan);
 recordSpecimen(op,a);assert.equal(op.objectiveIndex,2);assert.equal(a.recorded,true);assert.equal(b.recorded,false);assert.deepEqual(op.checkpoint().specimens,[a.id]);assert.deepEqual(op.target,b.approach);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission:op.mission,resume:cp});for(const e of again.enemies)e.hp=0;assert.equal(again.specimens[0].recorded,true);assert.deepEqual(again.target,b.approach);
 recordSpecimen(again,again.specimens[1]);assert.equal(again.objectiveIndex,3);assert.deepEqual(again.checkpoint().specimens,[a.id,b.id]);
 const count=again.drain().filter(e=>e.type==='specimen');assert.equal(count.length,1);assert.equal(count[0].recorded,2);
});
test('Hadley medlab requires front glass, range, aim, clear sight and free hands',()=>{
 for(const kind of ['yaw','pitch','range','back','wall','reload','fire','grenade','vehicle','carry','loader']){
  const base=hadleyMedlab(),op=kind==='vehicle'?createFieldOperation({mission:{...base.mission,vehicle:true},resume:base.checkpoint()}):base,q=op.specimens[0];for(const e of op.enemies)e.hp=0;lookAtSpecimen(op,q);const input={use:true};
  if(kind==='yaw')op.player.yaw+=Math.PI;
  if(kind==='pitch')op.player.pitch=1.2;
  if(kind==='range')op.player.x+=3;
  if(kind==='back'){op.player.x=q.x-1.6;op.player.yaw=Math.PI/2;}
  if(kind==='wall')op.site.boxes.push({id:'inspection-occluder',min:[q.x+.7,0,q.z-.5],max:[q.x+.8,3,q.z+.5]});
  if(['reload','fire','grenade'].includes(kind))input[kind]=true;
  if(['vehicle','carry','loader'].includes(kind))op.player[kind]=true;
  for(let i=0;i<54;i++)op.step(.05,{...input,yaw:op.player.yaw,pitch:op.player.pitch});
  assert.equal(q.recorded,false,kind);assert.equal(op.objectiveIndex,2,kind);
 }
 const op=hadleyMedlab(),q=op.specimens[0];lookAtSpecimen(op,q);for(let i=0;i<30;i++)op.step(.05,{use:true});assert.ok(op.player.use>1);
 op.step(.05,{use:true,yaw:0});assert.equal(op.player.use,0);assert.equal(q.recorded,false);
});
test('Hadley medlab rejects corrupt records and migrates older completed medlab saves',()=>{
 const op=hadleyMedlab(),cp=op.checkpoint(),[a,b]=op.specimens;
 for(const specimens of [[a.id,a.id],[a.id,b.id],['unknown'],null,{},[42]])assert.throws(()=>createFieldOperation({mission:op.mission,resume:{...cp,specimens}}),/specimens/);
 assert.throws(()=>createFieldOperation({mission:op.mission,resume:{...cp,objective:3,specimens:[a.id]}}),/specimens/);
 const legacy={...cp,objective:3};delete legacy.specimens;assert.deepEqual(createFieldOperation({mission:op.mission,resume:legacy}).checkpoint().specimens,[a.id,b.id]);
 const legacyActive={...cp};delete legacyActive.specimens;assert.deepEqual(createFieldOperation({mission:op.mission,resume:legacyActive}).checkpoint().specimens,[]);
});
test('Hadley squad task cannot skip unexamined specimens',()=>{
 const op=hadleyMedlab(),cp=op.checkpoint(),again=createFieldOperation({mission:op.mission,resume:cp,squad:['lindholm']});for(const e of again.enemies)e.hp=0;
 lookAtSpecimen(again,again.specimens[0]);Object.assign(again.mates[0],again.target);again.command('task');for(let i=0;i<200;i++)again.step(.05,{});
 assert.equal(again.objectiveIndex,2);assert.deepEqual(again.checkpoint().specimens,[]);
});
