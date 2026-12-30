import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MISSIONS,WORLDS,TRAINING} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createNav,createColonySite} from '../src/spee/game/site.mjs';
import {createFieldOperation,SQUAD_ORDERS,ENEMIES} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {t,TEXT_KEYS} from '../src/spee/game/text.mjs';
import * as V from '../src/spee/game/service.mjs';
const by=id=>MISSIONS.find(m=>m.id===id),hive=by('ch08-solstice-hive'),colony=by('ch02-silent-colony');
const settle=(c,n)=>{for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(s);while(c.state.completed<n){const m=c.missions().find(e=>e.mission.kind==='main'&&e.available&&!e.done).mission;c.finish(outcome(c,m));}};
const outcome=(c,m,o={})=>({missionId:m.id,ok:true,seconds:60,kills:4,shots:20,hits:18,civiliansSaved:1,civiliansLost:0,choices:Object.fromEntries(m.objectives.filter(q=>q.type==='choice').map(q=>[q.stage,q.options[0][0]])),squadHurt:[],health:90,lowest:80,intel:0,seen:{},arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint(),...o});
const calm=op=>{op.enemies.length=0;return op;};

test('V194 contracts: every kind, on every world, can be walked and finished',()=>{
 for(const type of V.CONTRACT_KINDS)for(const [i,worldId] of Object.keys(WORLDS).entries()){
  const m=V.contractMission({type,worldId,seed:100+i,tier:i%5});assert.ok(m.fr&&m.en&&m.briefFr&&m.briefEn&&m.reward>0&&V.FACTIONS[m.faction],m.id);
  const s=createMissionSite(m,2179),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const p of [...s.points,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,m.id);
 }
 for(const type of V.CONTRACT_KINDS){const op=createFieldOperation({mission:V.contractMission({type,worldId:'OR-17',seed:5,tier:2}),squad:['lindholm','rec1'],roster:{rec1:{name:'Varga',aim:.5,hp:120}}}),bot=createAutopilot(op,{immortal:true});for(let i=0;i<30*400&&op.status==='active';i++)bot(1/30);assert.equal(op.status,'complete',type);}
});
test('V194 board: same day same board, five days later another; an embargo closes the faction',()=>{
 const base={seed:7,chapters:6,standing:V.freshStanding(),location:'OR-22'},a=V.contractBoard({...base,day:11}),b=V.contractBoard({...base,day:14}),c=V.contractBoard({...base,day:16});
 assert.equal(a.length,V.BOARD_SIZE);assert.deepEqual(a.map(m=>m.id),b.map(m=>m.id));assert.notDeepEqual(a.map(m=>m.id),c.map(m=>m.id));
 for(let d=0;d<200;d+=5)for(const m of V.contractBoard({...base,day:d,standing:{...base.standing,weyland_yutani:-60}}))assert.notEqual(m.faction,'weyland_yutani');
 assert.equal(V.market('OR-27',3,{...base.standing,weyland_yutani:-60}).embargo,true);for(const w of Object.keys(WORLDS))for(const g of Object.values(V.market(w,9,base.standing).goods))assert.ok(g.sell<g.buy||g.buy<=9,`${w}`);
});
test('V194 nest: eggs open on footsteps, a crouched step gets closer, fire closes the question',()=>{
 const op=calm(createFieldOperation({mission:hive}));assert.ok(op.eggs.length>=6&&op.cocoons.length>=2);const g=op.eggs.find(q=>q.loose)??op.eggs[0],stand=(d,crouch)=>{op.player.x=g.x+d;op.player.z=g.z;op.step(1/30,{crouch});};
 stand(2.4,true);assert.equal(g.state,'closed');stand(2.4,false);assert.equal(g.state,'opening');for(let i=0;i<60;i++){op.player.health=100;op.step(1/30,{});}assert.equal(g.state,'open');assert.ok(op.enemies.some(e=>e.kind==='facehugger')||op.player.latched);
});
test('V194 the missing: cut out in time they walk home; left too long, something else leaves',()=>{
 const op=calm(createFieldOperation({mission:hive})),[a,b]=op.cocoons;a.infected=false;op.eggs.length=0;op.player.x=a.x+Math.sin(a.yaw);op.player.z=a.z+Math.cos(a.yaw);for(let i=0;i<100&&a.state==='held';i++){op.enemies.length=0;op.step(1/30,{use:true});}assert.equal(a.state,'free');assert.ok(op.civilians.some(c=>c.rescued&&c.follow));
 b.infected=true;b.near=true;b.left=.1;for(let i=0;i<10;i++)op.step(1/30,{});assert.equal(b.state,'dead');const e=op.enemies.find(q=>q.kind==='chestburster');assert.ok(e);let grown=false;for(let i=0;i<30*70&&!grown;i++){op.player.health=100;op.step(1/30,{});grown=op.enemies.some(q=>q.kind==='drone');}assert.ok(grown||e.hp<=0);
});
test('V194 ceilings: they climb when they have room, never on the open pad, and can be shot there',()=>{
 const op=createFieldOperation({mission:colony}),bot=createAutopilot(op,{immortal:true});let top=0,open=0;for(let i=0;i<30*300&&op.status==='active';i++){bot(1/30);for(const e of op.enemies)if(e.climb>top)top=e.climb;const pad=op.site.rooms[0];if(op.enemies.some(e=>e.climb>.99&&Math.abs(e.x-pad.x)<4.5&&Math.abs(e.z-pad.z)<4.5))open++;}
 assert.ok(top>.9);assert.equal(open,0);assert.equal(op.status,'complete');for(const e of op.enemies)assert.ok(Number.isFinite(e.mid));
});
test('V194 orders: six of them; the squad does the work, falls back, and nobody stands inside anybody',()=>{
 assert.equal(SQUAD_ORDERS.length,6);for(const o of SQUAD_ORDERS)assert.notEqual(t(o),o);
 const op=calm(createFieldOperation({mission:colony,squad:['lindholm','mensah']}));op.command('task');for(let i=0;i<30*120&&op.objectiveIndex===0;i++){op.enemies.length=0;op.step(1/30,{});}assert.equal(op.objectiveIndex,1);assert.equal(op.order,'follow');
 op.command('evacuate');for(let i=0;i<30*60;i++){op.enemies.length=0;op.step(1/30,{});}for(const m of op.mates)assert.ok(Math.hypot(m.x-op.site.exit.x,m.z-op.site.exit.z)<5);
 const [a,b]=op.mates;a.x=b.x;a.z=b.z;for(let i=0;i<40;i++){op.enemies.length=0;op.step(1/30,{});}assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.7);
});
test('V194 specialities change the mission, not the ending',()=>{
 assert.equal(Object.keys(V.SPECIALTIES).length,8);const at=id=>createFieldOperation({mission:colony,perks:V.perksOf(id)});
 assert.equal(at('medic').player.medkits,5);assert.equal(at('technician').player.turrets,1);assert.equal(at('rifleman').player.turrets,0);
 const eva=createFieldOperation({mission:TRAINING.find(m=>m.zeroG),perks:V.perksOf('synthetic')});eva.player.oxygen=50;eva.step(1/30,{});assert.equal(eva.player.oxygen,100);
 const c=createCareer({name:'T',specialty:'scout'});assert.equal(c.state.specialty,'scout');assert.equal(c.setSpecialty('synthetic').ok,false);assert.equal(c.setSpecialty('medic').ok,true);const s=createCareer({name:'T',specialty:'synthetic'});assert.equal(s.setSpecialty('medic').ok,false);
});
test('V194 recruits can die and are replaced; named crew are only wounded; the memorial remembers',()=>{
 const c=createCareer({name:'T',seed:11});settle(c,2);const job=()=>{const m=c.missions().find(e=>e.mission.kind==='contract'&&e.available).mission;assert.equal(c.accept(m.id).ok,true);return m;};let dead=0,gone=null;for(let k=0;k<12&&!dead;k++){const id=c.state.roster.find(q=>!c.state.injured[q.id])?.id;if(!id){c.advance(10);continue;}c.setSquad(['lindholm',id]);c.finish(outcome(c,job(),{squadHurt:['lindholm',id]}));dead=c.state.fallen.length;if(dead){gone=id;assert.ok(!c.crewIds().includes(id));}assert.ok(c.crewIds().includes('lindholm'));c.advance(9);}
 assert.ok(dead>0);const f=c.state.fallen[0];assert.ok(f.name&&f.day>0&&f.fr&&f.en);assert.ok(!c.state.roster.some(q=>q.id===gone));for(let i=0;i<4;i++)c.advance(12);assert.equal(c.state.roster.length,V.RECRUIT_PLACES);
 c.setSquad(['lindholm']);c.finish(outcome(c,job()));const tired=c.mate('lindholm');assert.ok(tired.fatigue>0&&tired.stress>0);c.rest(5);assert.ok(c.mate('lindholm').fatigue<tired.fatigue&&c.mate('lindholm').aim>=tired.aim);
});
test('V194 VESTA-6 wears with distance, slows when worn, and is repaired',()=>{
 const c=createCareer({name:'T',seed:3});settle(c,3);const fresh=c.routeTo('OR-22').days;c.travel('OR-22');c.answerEncounter('log');const s=c.state.ship;assert.ok(s.engines<100);
 const save=c.save();save.ship={hull:100,reactor:30,engines:30,life:100,sensors:100};const d=createCareer({},save);assert.ok(d.routeTo('OR-11').days>fresh);assert.ok(d.routeTo('OR-11').fuel>c.routeTo('OR-11').fuel);save.spent.req-=500;const e=createCareer({},save);assert.equal(e.repairShip('engines').ok,true);assert.equal(e.state.ship.engines,100);assert.equal(e.repairShip('engines').ok,false);
});
test('V194 encounters: each choice resolves, a boarding is a mission, losing it costs the ship',()=>{
 for(const q of V.ENCOUNTERS)for(const [k] of q.options){const base=createCareer({name:'T'});settle(base,3);const save=base.save();save.meeting={id:q.id,seed:4};const c=createCareer({},save);assert.equal(c.state.encounter.id,q.id);const r=c.answerEncounter(k);assert.equal(r.ok,true);
  if(r.mission){assert.equal(c.state.active,r.mission.id);assert.equal(c.fieldOptions().mission.id,r.mission.id);const hull=c.state.ship.hull;c.finish(outcome(c,r.mission,{ok:false,choices:{}}));assert.ok(c.state.ship.hull<hull);}else assert.ok(r.fr&&r.en);assert.equal(c.state.encounter,null);assert.equal(c.state.active,null);}
});
test('V194 trade, standing, contracts and decorations live in the save',()=>{
 const c=createCareer({name:'T',seed:5});settle(c,4);const s=c.save();s.spent.credits-=3000;const d=createCareer({},s);assert.equal(d.trade('water',5).ok,true);assert.equal(d.state.hold,5);assert.equal(d.trade('water',99).reason,'hold');assert.equal(d.trade('water',-5).ok,true);assert.equal(d.trade('ore',-1).reason,'none');
 const m=d.missions().find(e=>e.mission.kind==='contract').mission;assert.equal(d.accept(m.id).ok,true);const again=createCareer({},JSON.parse(JSON.stringify(d.save())));assert.equal(again.mission(m.id).id,m.id);const w=again.state.wallet,key=m.currency==='uscm_req'?'req':'credits',before=again.state.standing[m.faction];again.finish(outcome(again,m));assert.ok(again.state.wallet[key]>=w[key]+m.reward-60);assert.ok(again.state.standing[m.faction]>before);assert.equal(again.state.stats.contracts,1);assert.ok(!again.missions().some(e=>e.mission.id===m.id));
 assert.ok(again.state.medals.some(q=>q.id==='campaign'));assert.deepEqual(createCareer({},again.save()).save(),JSON.parse(JSON.stringify(again.save())));
 const old=again.save();for(const k of ['ship','standing','roster','fallen','condition','medals','cargo','seen','read','paid','conduct','serial'])delete old[k];const o=createCareer({},old);assert.equal(o.state.ship.hull,100);assert.equal(o.state.roster.length,V.RECRUIT_PLACES);
});
test('V194 free patrol: leave when you like, paid for what was done',()=>{
 const m=V.contractMission({type:'patrol',worldId:'OR-17',seed:9,tier:0}),op=calm(createFieldOperation({mission:m})),bot=createAutopilot(op,{immortal:true});while(op.objectiveIndex<2)bot(1/30);op.player.vehicle=false;op.player.x=op.site.exit.x;op.player.z=op.site.exit.z;op.enemies.length=0;op.step(1/30,{});assert.equal(op.player.prompt,'leaveNow');op.step(1/30,{usePressed:true});assert.equal(op.status,'complete');assert.equal(op.result().partial,2/5);
});
test('V194 words: both languages everywhere, codex opened by what was met',()=>{
 for(const e of [...V.CODEX])assert.ok(e.fr&&e.en&&e.tFr&&e.tEn);for(const d of V.DECORATIONS)assert.ok(d.fr&&d.en&&d.whyFr&&d.whyEn);for(const s of Object.values(V.SPECIALTIES))assert.ok(s.fr&&s.en&&s.dFr&&s.dEn);
 const none={seen:{},done:[],chapters:0,hives:0},all={seen:Object.fromEntries([...Object.keys(ENEMIES),'egg'].map(k=>[k,3])),done:['homage-hadley','archive-nostromo','homage-lv223'],chapters:12,hives:3};assert.ok(V.codexOpen(none).length<6);assert.equal(V.codexOpen(all).length,V.CODEX.length);
 for(const k of ['p_cocoon','p_loot_ammo','p_loot_med','p_loot_intel','p_leaveNow'])assert.ok(TEXT_KEYS.includes(k));
 const src=readFileSync(new URL('../src/spee/game/service.mjs',import.meta.url),'utf8');assert.ok(!/localStorage|document\.|window\./.test(src));
});
test('V194 colony: hours pass, the council calms or angers, a strike stops the income',()=>{
 const c=createCareer({name:'T',seed:8});settle(c,9);c.foundColony();const h0=c.colonyLife().hour,day=c.state.day;c.waitColony(6);assert.equal(c.colonyLife().hour,(h0+6)%24);for(let i=0;i<3;i++)c.waitColony(6);assert.equal(c.colonyLife().hour,h0);assert.ok(c.state.day>day);
 const kid=c.colonyLife().citizens.find(q=>q.isChild);assert.ok(kid.nonCombatant);assert.notEqual(kid.routine,'work_shift');
 for(let i=0;i<4&&!c.colonyLife().strike;i++){assert.equal(c.council('enforce_quota').ok,true);assert.equal(c.council('fair_shares').ok,false);c.advance(3);}assert.equal(c.colonyLife().strike,true);
 assert.equal(c.council('fair_shares').ok,true);assert.equal(createCareer({},c.save()).colonyLife().grievance,c.colonyLife().grievance);
 for(const q of c.colonyLife().citizens)assert.ok(TEXT_KEYS.includes('j_'+q.role));
 const site=createColonySite(c.cityView().grid,c.cityView().progress),n=createNav(site),f=n.field(site.spawn.x,site.spawn.z);for(const s of site.stations)assert.ok(f[n.snap(s.x,s.z)]>=0,s.id);
});
