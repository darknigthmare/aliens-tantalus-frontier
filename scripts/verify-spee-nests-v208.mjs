import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createNests,NEST_CEILING} from '../src/spee/game/nests.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
const sum=t=>Object.values(t).reduce((a,b)=>a+b,0),live=(n,d,w=['OR-12'])=>{const g=[];for(let i=0;i<d;i++)g.push(...n.day(w));return g;};
const infested=()=>{const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);const s=c.save();s.war.colonies.find(q=>q.worldId==='OR-12').crisis={kind:'hive_incursion',severity:2,startedTick:0};s.campaign.completedChapters=[1,2];return s;};
test('V208 a nest left alone grows by stages, within what a squad can face, and dies with its infestation',()=>{
 const n=createNests();live(n,1);const young=n.view('OR-12');assert.equal(young.stage,0);const g=live(n,60);assert.deepEqual(g.map(q=>q.stage),[1,2]);const old=n.view('OR-12');assert.ok(sum(old.threat)>sum(young.threat)&&sum(old.threat)<=14,JSON.stringify(old.threat));assert.ok(old.adults<=NEST_CEILING+2);assert.equal(old.threat.praetorian,1);
 n.day([]);assert.equal(n.has('OR-12'),false);
});
test('V208 a lost sortie still costs the nest, and a checkpoint resumes the same life',()=>{
 const n=createNests();live(n,40);const a=n.view('OR-12'),k=n.mauled('OR-12',9),b=n.view('OR-12');assert.ok(k>0&&b.adults===a.adults-k&&b.eggs<a.eggs);
 const m=createNests(JSON.parse(JSON.stringify(n.checkpoint())));live(n,9);live(m,9);assert.deepEqual(m.view('OR-12'),n.view('OR-12'));
});
test('V208 in a career: the call for help worsens with the days; old saves load',()=>{
 const s=infested(),c=createCareer({},s),mission=q=>q.missions().find(e=>e.mission.id==='crisis:OR-12:hive_incursion').mission,first=mission(c);
 delete s.nests;delete s.shelved;assert.ok(mission(createCareer({},s)));c.rest(30);const late=mission(c);assert.ok(sum(late.threat)>sum(first.threat));assert.ok(late.reward>first.reward&&late.briefFr!==first.briefFr);
 const d=createCareer({},JSON.parse(JSON.stringify(c.save())));assert.deepEqual(mission(d).threat,late.threat);
});
test('V208 training starts at the machine, without a window, and gives the order in force back',()=>{
 const c=createCareer({},infested()),id=c.missions().find(e=>e.available&&e.mission.kind==='main').mission.id;assert.ok(c.accept(id).ok);assert.ok(c.accept('training-drill').ok);assert.equal(c.state.active??c.save().active,'training-drill');
 const d=createCareer({},JSON.parse(JSON.stringify(c.save())));d.abandon();assert.equal(d.save().active,id);
 const src=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');assert.doesNotMatch(src.match(/function startTraining.*/)[0],/sheet\(/);
});
