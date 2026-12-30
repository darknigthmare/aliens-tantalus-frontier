import test from 'node:test';import assert from 'node:assert/strict';
import {createOutposts,OUTPOSTS,outpostMission,RELIEF_DAYS,GARRISON_MAX} from '../src/spee/game/outposts.mjs';
import {createMissionSite} from '../src/spee/game/site.mjs';import {createFieldOperation} from '../src/spee/game/field-sim.mjs';import {createAutopilot} from '../src/spee/game/autopilot.mjs';import {createCareer} from '../src/spee/game/career.mjs';
test('V196 every post: gate, zones and extraction are reachable on foot',()=>{
 for(const p of OUTPOSTS)for(const mode of ['take','defend']){const m=outpostMission(p.id,mode),op=createFieldOperation({mission:m}),s=op.site;assert.equal(s.points.length,m.objectives.length);
  for(const q of [...s.points,s.exit]){assert.ok(op.nav.free(op.nav.cell(q.x,q.z)),`${m.id} ${q.x},${q.z}`);let x=s.spawn.x,z=s.spawn.z;const f=op.nav.field(q.x,q.z);for(let i=0;i<900&&Math.hypot(x-q.x,z-q.z)>2.5;i++){const v=op.nav.toward(f,x,z);assert.ok(v,`${m.id} no way`);x+=v.x*.5;z+=v.z*.5;}assert.ok(Math.hypot(x-q.x,z-q.z)<=2.5,`${m.id} to ${q.x},${q.z}`);}}
});
for(const [i,mode] of ['take','defend'].entries())test(`V196 the reference player can ${mode} a post, zone by zone`,()=>{
 const op=createFieldOperation({mission:outpostMission(OUTPOSTS[i].id,mode),squad:['lindholm','zielinski','mensah'],seed:77}),step=createAutopilot(op,{immortal:true});let best=0;
 for(let t=0;t<30*600&&op.status==='active';t++){step(1/30);best=Math.max(best,op.seized);assert.ok(op.seized>=0&&op.seized<=100);}
 assert.equal(op.status,'complete',`${op.objective?.stage} seized ${op.seized}`);assert.ok(best>90);
});
test('V196 a zone does not change hands from afar',()=>{const op=createFieldOperation({mission:outpostMission('depot-6','take')});for(let t=0;t<300;t++)op.step(1/30,{});assert.equal(op.seized,0);assert.equal(op.objectiveIndex,0);});
test('V196 held posts pay, attract attacks, can be reinforced and lost; damaged saves fall back safely',()=>{
 const o=createOutposts();assert.equal(o.held(),0);assert.equal(o.missions().length,OUTPOSTS.length);assert.equal(o.settle('outpost:depot-6:take',true,10),'taken');assert.equal(o.held(),1);
 let paid=0,at=null,d=11;for(;d<400&&!at;d++){const t=o.day(5,d);paid+=t.income;at=t.events.find(e=>e.kind==='attacked')??null;}assert.ok(paid>0&&at);assert.ok(o.missions().some(m=>m.id==='outpost:depot-6:defend'));
 const p=createOutposts(JSON.parse(JSON.stringify(o.checkpoint())));assert.deepEqual(p.view(),o.view());
 for(let k=0;k<RELIEF_DAYS+1;k++)assert.equal(p.day(5,d+k,'outpost:depot-6:defend').events.length,0);assert.equal(p.settle('outpost:depot-6:defend',false,d),'lost');assert.equal(p.held(),0);
 assert.equal(o.reinforce('fort-cinabre').ok,false);for(let i=1;i<GARRISON_MAX;i++)assert.equal(o.reinforce('depot-6').ok,true);assert.equal(o.reinforce('depot-6').reason,'full');
 assert.equal(createOutposts({'depot-6':{owner:'uscm',garrison:'x',attack:'y'},zz:1}).view()[0].garrison,0);
});
test('V196 career: posts are listed, saved, paid once, and older careers simply start without them',()=>{
 const c=createCareer({name:'T'});assert.equal(c.missions().filter(e=>e.mission.kind==='outpost').length,OUTPOSTS.length);assert.ok(c.missions().filter(e=>e.mission.kind==='outpost').every(e=>!e.available));
 const m=outpostMission('depot-6','take'),before=c.state.wallet.req,r=c.finish({missionId:m.id,ok:true,kills:4,shots:9,hits:5,civiliansSaved:0,civiliansLost:0,choices:{},squadHurt:[],health:90,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});
 assert.equal(r.reward,m.reward);assert.ok(c.state.wallet.req>=before+m.reward);assert.equal(c.outposts()[0].owner,'uscm');const s=JSON.parse(JSON.stringify(c.save()));assert.equal(createCareer({},s).outposts()[0].owner,'uscm');delete s.outposts;assert.equal(createCareer({},s).outposts()[0].owner,'enemy');
});
test('V196 M577: three seats, a crewed turret, a command bay that sends the squad out',()=>{
 const op=createFieldOperation({mission:outpostMission('depot-6','take'),squad:['lindholm','zielinski','mensah'],seed:4}),v=op.vehicle,p=op.player,run=(n,i={})=>{for(let k=0;k<n;k++)op.step(1/30,i);};assert.ok(v);
 op.step(1/30,{seat:true});assert.equal(p.seat,'turret','no seat change on foot');
 p.x=v.x-2.5;p.z=v.z;op.mates.forEach(m=>{m.x=v.x-3;m.z=v.z-3;});op.step(1/30,{usePressed:true});assert.ok(p.vehicle);run(5);assert.ok(op.mates.every(m=>m.aboard));
 op.step(1/30,{seat:true});assert.equal(p.seat,'drive');const z=v.z;run(30,{forward:1});assert.ok(Math.hypot(v.x-9,v.z-z)>1,'the driver drives');
 op.step(1/30,{seat:true});assert.equal(p.seat,'command');const at=[v.x,v.z];run(30,{forward:1});assert.deepEqual([v.x,v.z],at,'the bay cannot drive');assert.ok(op.mates.every(m=>!m.aboard));
 op.command('advance',{x:v.x,z:v.z+12});run(120);assert.ok(op.mates.some(m=>Math.hypot(m.x-v.x,m.z-v.z)>5),'the squad works outside');
 op.step(1/30,{seat:true});assert.equal(p.seat,'turret');op.command('regroup');run(240);assert.ok(op.mates.filter(m=>!m.down).every(m=>m.aboard),'they climb back in');
 op.step(1/30,{usePressed:true});assert.equal(p.vehicle,false);assert.ok(op.mates.every(m=>!m.aboard));
});
