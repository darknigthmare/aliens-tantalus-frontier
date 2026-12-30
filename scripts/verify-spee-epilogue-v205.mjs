import test from 'node:test';import assert from 'node:assert/strict';
import {EPILOGUE_LINES,epilogueLine,epilogueCast} from '../src/spee/game/epilogue.mjs';
import {CREW} from '../src/spee/game/crew.mjs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {fixtures,factsOf,workFixture} from '../src/spee/game/aboard.mjs';
import {createColonySite,createNav} from '../src/spee/game/site.mjs';
const play=(pick={})=>{const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);let last=null;
 for(let i=0;i<20;i++){const e=c.missions().find(q=>q.mission.kind==='main'&&q.available&&!q.done);if(!e)break;const choices={};for(const o of e.mission.objectives)if(o.type==='choice')choices[o.stage]=o.options.find(q=>q[0]===pick[o.stage])?.[0]??o.options[0][0];c.accept(e.mission.id);last=c.finish({missionId:e.mission.id,ok:true,kills:1,shots:2,hits:1,civiliansSaved:0,civiliansLost:0,choices,squadHurt:[],health:90,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});}return {c,last};};
test('V205 each voice of the epilogue belongs to the crew and answers a choice the campaign really offers',()=>{
 for(const [id,e] of Object.entries(EPILOGUE_LINES)){assert.ok(CREW[id],id);for(const l of Object.values(e.lines))assert.ok(l.length===2&&l.every(t=>t.length>20)&&l[0]!==l[1]);}
 const offered=new Set(MISSIONS.flatMap(m=>m.objectives).filter(o=>o.type==='choice').flatMap(o=>o.options.map(q=>q[0])));for(const [id,e] of Object.entries(EPILOGUE_LINES))if(!e.key.startsWith('loyal'))for(const v of Object.keys(e.lines).filter(k=>k!=='open'))assert.ok(offered.has(v),id+' '+v);
 assert.notEqual(epilogueLine('lindholm',{loyalMembers:['lindholm']}),epilogueLine('lindholm',{}));assert.equal(epilogueLine('nobody'),null);assert.equal(epilogueLine('alden3',{}),EPILOGUE_LINES.alden3.lines.open);
});
test('V205 the campaign ends in a walk that is owed until it is taken, and what was chosen is what is said',()=>{
 const {c,last}=play({tactical_choice:'secure_wy_data',final_solstice_dilemma:'orbital_purge',resolve_ophir_charter:'uscm_protectorate'});assert.equal(c.state.completed,12);assert.ok(last.ending);assert.ok(c.epilogue());
 const st=c.campaign.state;assert.equal(epilogueLine('morales',st),EPILOGUE_LINES.morales.lines.secure_wy_data);assert.equal(epilogueLine('koury',st),EPILOGUE_LINES.koury.lines.orbital_purge);assert.equal(epilogueLine('marceau',st),EPILOGUE_LINES.marceau.lines.uscm_protectorate);
 const d=createCareer({},JSON.parse(JSON.stringify(c.save())));assert.ok(d.epilogue());d.epilogue('walked');assert.equal(d.epilogue(),null);assert.equal(createCareer({},d.save()).epilogue(),null);
 const v=c.cityView(),s=createColonySite(v.grid,v.progress),n=createNav(s),cast=epilogueCast(s,n);assert.equal(cast.length,Object.keys(EPILOGUE_LINES).length);const f=n.field(s.spawn.x,s.spawn.z);for(const q of cast)assert.ok(f[n.cell(q.x,q.z)]>=0,q.id);
});
test('V205 a call in flight is two levers on the bridge, gone once one of them has been pulled',()=>{
 const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);assert.equal(fixtures('A',c).filter(q=>q.act[0]==='answer').length,0);
 for(const [id,pick,mission] of [['distress','help',false],['raiders','repel',true]]){const save=c.save();save.meeting={id,seed:5,accepted:false};const d=createCareer({},save),l=fixtures('A',d).filter(q=>q.act[0]==='answer');
  assert.equal(l.length,2,id);for(const q of l){assert.ok(q.fr&&q.en&&q.hold>0);assert.equal(workFixture(d,q).journey,'answer');}const r=d.answerEncounter(pick);assert.ok(r.ok);assert.equal(Boolean(r.mission),mission);if(!mission)assert.equal(factsOf(d,l[0]).can,false);}
});
