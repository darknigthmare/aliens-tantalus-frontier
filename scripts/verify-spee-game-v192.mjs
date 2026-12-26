import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MISSIONS,WORLDS,validateGameCatalog,AVP_MISSION,TRAINING} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createHubSite,createColonySite,createNav,HUB_STATIONS} from '../src/spee/game/site.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createApproach} from '../src/spee/game/approach.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createCareer,saveCareer,loadCareer,listCareers,CAREER_KEY} from '../src/spee/game/career.mjs';
import {CREW,crewLine} from '../src/spee/game/crew.mjs';
import {TEXT_PAIRS,TEXT_KEYS,t,STRUCTURE_EN,ENDINGS} from '../src/spee/game/text.mjs';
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
