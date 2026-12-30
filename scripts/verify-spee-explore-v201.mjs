import test from 'node:test';import assert from 'node:assert/strict';
import {GROUNDS,SURVEY_TOTAL,SURVEY_AFTER,surveyMissions,surveyMission,surveyId,groundOf} from '../src/spee/game/survey.mjs';
import {WORLDS} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createPostSite,createNav} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {OUTPOSTS,outpostMission} from '../src/spee/game/outposts.mjs';
import {nextControl,createRepeat} from '../src/spee/game/menu-pad.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {t} from '../src/spee/game/text.mjs';
import {POST_LINES} from '../src/spee/game/crew.mjs';

test('V201 landing grounds: solid worlds of the March only, both languages, no find twice',()=>{
 const all=Object.values(GROUNDS).flat();assert.equal(all.length,SURVEY_TOTAL);assert.equal(new Set(all.map(g=>g.findFr)).size,SURVEY_TOTAL);
 for(const w of Object.keys(GROUNDS)){assert.match(w,/^OR-/);assert.ok(!['space','gas'].includes(WORLDS[w].sky));assert.equal(GROUNDS[w].length,4);}
 for(const g of all)for(const k of ['fr','en','findFr','findEn'])assert.ok(g[k].length>4);
 assert.equal(groundOf('survey:OR-12:9'),null);assert.equal(groundOf('contract:OR-12:1'),null);assert.throws(()=>surveyMission('survey:OR-11:0'));
});
test('V201 every landing ground can be walked from the ramp to each point and back',()=>{
 for(const m of surveyMissions()){const s=createMissionSite(m,2179),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);assert.equal(s.points.length,3);for(const p of [...s.points,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,m.id);}
});
test('V201 a survey is played, paid once, written in the journal and kept by the save',()=>{
 const base=createCareer({name:'Vega'}).save(),c=createCareer({},base),id=surveyId('OR-41',0),e=()=>c.missions().find(q=>q.mission.id===id);
 assert.equal(e().available,false);assert.equal(c.accept(id).ok,false);
 const m=c.mission(id),op=createFieldOperation({mission:m,seed:7,squad:[],difficulty:1}),auto=createAutopilot(op,{immortal:true});for(let i=0;i<60000&&op.status==='active';i++)auto(.05);
 assert.equal(op.status,'complete');const before=c.state.wallet.credits,out=c.finish(op.result());assert.ok(out.first);assert.equal(out.find.fr,GROUNDS['OR-41'][0].findFr);assert.equal(c.state.wallet.credits-before,m.reward);assert.equal(c.state.stats.surveys,1);assert.ok(c.state.log.some(l=>l.fr===out.find.fr));
 const again=createCareer({},structuredClone(c.save()));assert.ok(again.missions().find(q=>q.mission.id===id).done);assert.ok(m.after===SURVEY_AFTER);
});
test('V201 a held post is visited only from its own world and in quiet times',()=>{
 const c=createCareer({name:'Vega'}),p=OUTPOSTS[0];assert.equal(c.canVisitPost(p.id),false);
 const cp=structuredClone(c.save());cp.outposts[p.id]={owner:'uscm',garrison:2,attack:null,since:1};assert.equal(createCareer({},cp).canVisitPost(p.id),false);
 cp.location=p.worldId;assert.equal(createCareer({},cp).canVisitPost(p.id),true);cp.outposts[p.id].attack=9;assert.equal(createCareer({},cp).canVisitPost(p.id),false);
 for(const q of OUTPOSTS){const s=createPostSite(outpostMission(q.id,'take')),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const st of s.stations)assert.ok(f[n.snap(st.x,st.z)]>=0,q.id+' '+st.id);const w=createWalker(s,{people:[{id:'pst3',x:s.lamps[0].x,z:s.lamps[0].z}]});for(let i=0;i<200;i++)w.step(.05,{forward:1,yaw:0});assert.ok(w.player.z>s.spawn.z+5);}
});
test('V201 menus with a gamepad: nearest control in the direction pushed, steady repeat',()=>{
 const b=[{x:0,y:0,w:100,h:20},{x:120,y:0,w:100,h:20},{x:0,y:30,w:220,h:20},{x:0,y:60,w:100,h:20}];
 assert.equal(nextControl(b,0,1,0),1);assert.equal(nextControl(b,1,0,1),2);assert.equal(nextControl(b,2,0,1),3);assert.equal(nextControl(b,3,0,-1),2);assert.equal(nextControl(b,0,-1,0),0);assert.equal(nextControl(b,-1,0,1),0);assert.equal(nextControl([],-1,0,1),-1);
 const r=createRepeat();assert.equal(r(0,1,.016),true);let n=0;for(let i=0;i<60;i++)if(r(0,1,1/60))n++;assert.ok(n>=4&&n<=6);assert.equal(r(0,0,.016),false);assert.equal(r(0,1,.016),true);
});
test('V201 words exist in French and in English',()=>{for(const k of ['survey','visitPost'])assert.notEqual(t(k,'fr'),k);for(const l of Object.values(POST_LINES))for(const p of l)assert.equal(p.length,2);});
