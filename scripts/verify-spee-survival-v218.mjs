import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createSurvival,zoneOfHit,woundOf,stepNerve,steady,haul,CARE_SECONDS,KIT_USES,SHAKEN_SECONDS} from '../src/spee/game/survival.mjs';
import {createMedicalSurvivalSession} from '../src/spee/core/medical-survival.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createCareer,listCareers,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
import {createHubSite} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {fixtures,factsOf,workFixture} from '../src/spee/game/aboard.mjs';
import {sealed,woundsFor,BEDS} from '../src/spee/game/infirmary.mjs';
import {t} from '../src/spee/game/text.mjs';
const settled=(o={})=>{const c=createCareer({name:'Vega',seed:11,...o});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);return c;};
const missions=settled().missions().map(e=>e.mission),pick=id=>missions.find(m=>m.id===id);
const op1=(o={})=>{const op=createFieldOperation({mission:pick('ch02-silent-colony'),seed:7,squad:['lindholm','marceau'],...o});op.enemies.length=0;return op;};
const run=(op,s,input={})=>{for(let i=0;i<s*20&&op.status==='active';i++){op.enemies.length=0;op.step(.05,{yaw:op.player.yaw,pitch:0,...input});}};
const outcome=(c,m,o={})=>({missionId:m.id,ok:true,seconds:60,kills:1,shots:4,hits:2,civiliansSaved:0,civiliansLost:0,choices:{},squadHurt:[],health:90,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint(),...o});
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};

test('V218 a blow lands where it comes from: low bites the legs, the left side is the left side, a heavy one breaks',()=>{
 const count=o=>{const n={};for(let i=0;i<1000;i++){const z=zoneOfHit(i/1000,o);n[z]=(n[z]??0)+1;}return n;};
 const low=count({low:true}),up=count();assert.ok(low.left_leg+low.right_leg>600);assert.ok(up.torso>up.head);assert.equal(Object.keys(up).length,6);const left=count({side:-1});assert.ok(!left.right_arm&&!left.right_leg);
 assert.equal(woundOf('blunt','left_leg',20),'fracture');assert.equal(woundOf('blunt','torso',20),'blunt');assert.equal(woundOf('laceration','left_leg',20),'laceration');
});
test('V218 breath: a run empties the lungs, a walk fills them, nobody is nailed to the ground',()=>{
 const b=createSurvival(),m=createMedicalSurvivalSession().state;let s=0;while(!b.s.winded&&s<60){b.step(.05,{running:true,moving:true});s+=.05;}assert.ok(s>18&&s<32,String(s));assert.equal(b.factors(m).run,false);assert.ok(b.s.breath>.5);s=0;while(b.s.winded&&s<20){b.step(.05,{moving:true});s+=.05;}assert.ok(s<6,String(s));assert.equal(b.factors(m).run,true);
 const syn=createSurvival(null,{synthetic:true});for(let i=0;i<400;i++)syn.step(.05,{running:true,moving:true,foe:2});assert.ok(syn.s.stamina>50);assert.equal(syn.s.stress,0);
});
test('V218 nerve: fear rises near the enemy, panic ends by itself, calm and a crouch bring it down',()=>{
 const b=createSurvival();let panicked=0,longest=0,now=0;for(let i=0;i<20*90;i++){b.step(.05,{foe:4});now=b.s.panic?now+.05:0;longest=Math.max(longest,now);if(b.s.panic)panicked++;}assert.ok(panicked>0);assert.ok(longest<7.3,String(longest));
 const c=createSurvival({stamina:100,stress:80}),d=createSurvival({stamina:100,stress:80});for(let i=0;i<100;i++){c.step(.05,{crouch:true});d.step(.05,{moving:true});}assert.ok(c.s.stress<d.s.stress);
 const m={};let n=0;for(let i=0;i<20*60;i++)if(stepNerve(m,.05,{foe:3}))n++;assert.ok(n>=1&&n<=3,String(n));m.shaken=SHAKEN_SECONDS;assert.equal(steady(m),true);assert.equal(m.shaken,0);assert.equal(stepNerve({synthetic:true},.05,{foe:1}),false);
});
test('V218 care is a held gesture on one wound: the kind follows the wound, a kit holds three, letting go undoes it',()=>{
 const op=op1(),p=op.player;p.health=60;op.medical.applyZoneTrauma('left_arm','laceration',20);run(op,1,{care:true});assert.equal(op.body.s.care.kind,'bandage');assert.equal(op.body.s.care.zone,'left_arm');assert.equal(p.medkits,3);run(op,2,{});assert.equal(op.body.s.care,null);assert.ok(op.medical.state.zones.left_arm.bleeding);
 const before=p.health;run(op,CARE_SECONDS.bandage+.2,{care:true});assert.equal(p.medkits,2);assert.ok(p.health>before+40);assert.equal(op.medical.state.zones.left_arm.bleeding,false);assert.equal(op.body.s.dressed.left_arm,'bandage');assert.equal(op.body.s.pack,KIT_USES-1);
 op.medical.applyZoneTrauma('right_leg','fracture',20);assert.equal(op.body.factors(op.medical.state).run,false);run(op,CARE_SECONDS.splint+.3,{care:true});assert.equal(p.medkits,2,'same kit');assert.equal(op.body.s.dressed.right_leg,'splint');assert.equal(op.body.factors(op.medical.state).run,true);
 op.medical.applyZoneTrauma('torso','acid_burn',20);assert.equal(op.body.need(op.medical.state,p.health,2).kind,'gel');
});
test('V218 hands on a wound cannot fire, and strength comes first when it runs out',()=>{
 const op=op1({squad:[]}),p=op.player;p.health=30;op.medical.applyZoneTrauma('left_leg','laceration',20);run(op,.5,{care:true,fire:true});assert.equal(p.shots,0);assert.equal(op.body.s.care.kind,'injector');run(op,1.2,{care:true});assert.ok(p.health>60);assert.equal(op.medical.state.zones.left_leg.bleeding,true);
});
test('V218 an open wound costs strength but never kills by itself',()=>{
 const op=op1();for(const z of op.medical.zonesList)op.medical.applyZoneTrauma(z,'laceration',10);op.player.health=60;run(op,240);assert.equal(op.status,'active');assert.ok(op.player.health>=44.9&&op.player.health<60);
});
test('V218 wounds are felt: legs slow, arms and head spoil the aim, a dressing gives half of it back',()=>{
 const m=createMedicalSurvivalSession({...createMedicalSurvivalSession().checkpoint(),hypersleepSicknessSec:0}),b=createSurvival(),f0=b.factors(m.state);m.applyZoneTrauma('left_leg','laceration',40);m.applyZoneTrauma('head','laceration',50);const f1=b.factors(m.state);assert.ok(f1.move<f0.move&&f1.aim<f0.aim&&f1.blur>0&&f1.limp>0);b.s.dressed.left_leg='bandage';b.s.dressed.head='bandage';const f2=b.factors(m.state);assert.ok(f2.move>f1.move&&f2.blur<f1.blur);
});
test('V218 a downed mate is dragged by the harness, slowly, to the way out',()=>{
 const op=op1(),p=op.player,m=op.mates[0];op.command('hold');Object.assign(m,{hp:0,down:1,x:p.x,z:p.z-1});op.mates[1].x=p.x+40;run(op,.05,{drag:true});assert.equal(op.body.s.drag,m.id);const x=p.x,z=p.z,s=op.body.s.stamina;const go=op.site.exit,nav=op.nav,f=nav.field(go.x+1,go.z+1);
 for(let i=0;i<20*60&&!m.safe;i++){const v=nav.toward(f,p.x,p.z);op.enemies.length=0;op.step(.05,{yaw:v&&(v.x||v.z)?Math.atan2(v.x,v.z):p.yaw,pitch:0,forward:1,sprint:true});assert.ok(Math.hypot(m.x-p.x,m.z-p.z)<2.6);}
 assert.equal(m.safe,true);assert.ok(op.result().evacuated.includes(m.id)&&op.result().squadHurt.includes(m.id));run(op,.05,{drag:true});assert.equal(op.body.s.drag,null);assert.ok(haul({x:0,z:0},{x:0,z:.5}).x===0);assert.ok(Number.isFinite(x+z+s));
});
test('V218 the squad does not walk past its wounded when told to leave',()=>{
 const op=op1(),[a,b]=op.mates,p=op.player,c=op.nav.center(op.nav.snap(op.site.points[0].x,op.site.points[0].z));Object.assign(p,{x:c.x,z:c.z});Object.assign(a,{x:c.x+1,z:c.z,hp:0,down:1});Object.assign(b,{x:c.x-1,z:c.z,medic:false});op.command('evacuate');const d0=Math.hypot(a.x-op.site.exit.x,a.z-op.site.exit.z);run(op,60);assert.ok(a.safe||Math.hypot(a.x-op.site.exit.x,a.z-op.site.exit.z)<d0-8);
});
test('V218 a torn suit leaks until it is patched; a flare warms in the cold',()=>{
 const wet=missions.find(m=>m.hazard==='abyssal_pressure'),op=createFieldOperation({mission:wet,seed:3});if(op.site.underwater||op.site.airless){const q=op.nav.center(op.nav.snap(op.site.points[1].x+7,op.site.points[1].z));Object.assign(op.player,q);const lose=torn=>{op.player.oxygen=80;op.body.s.torn=torn;run(op,2);return 80-op.player.oxygen;};assert.ok(lose({torso:1})>lose({}));}
 const cold=missions.find(m=>m.hazard==='cryo_squall'&&!createFieldOperation({mission:m,seed:3}).site.indoor),o=createFieldOperation({mission:cold,seed:3});assert.equal(o.site.indoor,false);o.flares.push({x:o.player.x,z:o.player.z+60,until:1e4});Object.assign(o.player,{x:o.site.points[0].x+14,z:o.site.points[0].z+14,suit:50});const s0=o.player.suit;run(o,2);assert.ok(o.player.suit<s0);assert.ok(o.body.s.chill>0);o.flares.push({x:o.player.x,z:o.player.z,until:1e4});const s1=o.player.suit;run(o,2);assert.ok(o.player.suit>s1);
});
test('V218 a field save keeps the body; an older one starts a sound one; a broken one is refused',()=>{
 const op=op1();op.body.s.stamina=40;op.body.s.dressed.torso='bandage';op.body.s.pack=2;const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission:op.mission,resume:cp});assert.deepEqual([again.body.s.stamina,again.body.s.dressed.torso,again.body.s.pack],[40,'bandage',2]);delete cp.survival;assert.equal(createFieldOperation({mission:op.mission,resume:cp}).body.s.stamina,100);assert.throws(()=>createFieldOperation({mission:op.mission,resume:{...cp,survival:{stamina:'x'}}}));
});
test('V218 the infirmary by hand: scanner, drawers, bedside; the day does not pass for it',()=>{
 const c=settled();c.medical.applyZoneTrauma('left_arm','laceration',50);c.medical.applyZoneTrauma('torso','acid_burn',20);const by=id=>fixtures('B',c).find(q=>q.id===id),day=c.state.day;
 assert.equal(workFixture(c,by('salve:bandage')).reason,'sv_blind');assert.equal(workFixture(c,by('scan')).found,2);assert.equal(workFixture(c,by('salve:splint')).reason,'sv_none');const r=workFixture(c,by('salve:bandage'));assert.equal(r.zone,'left_arm');assert.equal(c.medical.state.zones.left_arm.integrity,85);assert.equal(c.medical.state.zones.left_arm.bleeding,false);assert.equal(workFixture(c,by('salve:bandage')).ok,false,'one gesture a wound');assert.ok(workFixture(c,by('salve:gel')).ok);assert.equal(c.state.day,day);assert.equal(woundsFor(c).length,0);
 const m=c.missions().find(e=>e.available&&e.mission.kind==='main').mission;c.finish(outcome(c,m,{ok:false,squadHurt:['lindholm']}));const f=fixtures('B',c).find(q=>q.id==='tend:lindholm'),d=c.state.injured.lindholm;assert.ok(workFixture(c,f).ok);assert.ok(c.state.injured.lindholm<d);assert.equal(workFixture(c,f).reason,'sv_seen');
 const w=createWalker(createHubSite('B'),{people:[{id:'lindholm',...BEDS[0],bed:.86}]}),n=w.npcs.find(q=>q.id==='lindholm');for(let i=0;i<900;i++)w.step(.05,{});assert.deepEqual([n.x,n.z],[BEDS[0].x,BEDS[0].z]);
});
test('V218 contact shuts the deck until the shower and the test; a splash of acid does not',()=>{
 const c=settled(),m=c.missions().find(e=>e.available&&e.mission.kind==='main').mission,med=createMedicalSurvivalSession();med.applyZoneTrauma('torso','acid_burn',10);c.finish(outcome(c,m,{ok:false,medical:med.checkpoint()}));assert.equal(sealed(c),false);c.finish(outcome(c,m,{ok:false,contact:true}));assert.equal(sealed(c),true);
 const by=id=>fixtures('D',c).find(q=>q.id===id);assert.equal(workFixture(c,by('assay')).reason,'sv_wash');assert.equal(workFixture(c,by('decon')).did,'washed');assert.equal(sealed(c),true);assert.equal(workFixture(c,by('decon')).ok,false);assert.equal(workFixture(c,by('assay')).did,'assayed');assert.equal(sealed(c),false);
});
test('V218 the wall keeps the names; those brought back live more often than those left',()=>{
 const lost=evacuated=>{let n=0;for(let seed=1;seed<=60;seed++){const c=settled({seed}),id=c.state.roster[0].id,m=c.missions().find(e=>e.available&&e.mission.kind==='main').mission,r=c.finish(outcome(c,m,{ok:false,squadHurt:[id],evacuated:evacuated?[id]:[]}));n+=r.lost.length;}return n;},left=lost(false),back=lost(true);assert.ok(back<left/2,`${back} ${left}`);
 const c=settled({seed:3}),wall=()=>fixtures('B',c).find(q=>q.id==='salute');assert.equal(factsOf(c,wall()).why,'sv_bare');for(let i=0;i<30&&!c.state.fallen.length;i++){const m=c.missions().find(e=>e.available&&e.mission.kind==='main').mission;c.finish(outcome(c,m,{ok:false,squadHurt:[c.state.roster[0].id]}));c.advance?.(1);c.rest(1);}
 assert.ok(c.state.fallen.length>0);assert.equal(factsOf(c,wall()).names.length,Math.min(12,c.state.fallen.length));assert.equal(workFixture(c,wall()).did,'saluted');assert.equal(workFixture(c,wall()).ok,false);const again=createCareer({},JSON.parse(JSON.stringify(c.save())));assert.deepEqual(again.state.fallen,c.state.fallen);assert.equal(factsOf(again,wall()).why,'sv_said');
});
test('V218 one life only for whoever asked for it; an old career never ends',()=>{
 const m=c=>c.missions().find(e=>e.available&&e.mission.kind==='main').mission,c=settled(),r=outcome(c,m(c),{ok:false,reason:'killed'});c.finish(r);assert.equal(c.end(r),false);assert.equal(c.profile.permadeath,undefined);
 const d=settled({permadeath:true}),q=outcome(d,m(d),{ok:false,reason:'killed'});assert.equal(d.end({...q,ok:true}),false);d.finish(q);assert.equal(d.end(q),true);const s=memory();saveCareer(s,'1',d);assert.equal(listCareers(s)[0].ended.reason,'killed');assert.equal(loadCareer(s,'1').care.ended.day,Math.floor(d.state.day));
 const old=JSON.parse(JSON.stringify(settled().save()));delete old.care;const back=createCareer({},old);assert.equal(back.care.ended,null);assert.equal(back.state.day,settled().state.day);
});
test('V218 missions still end: the reference player, wounds on',()=>{
 let ok=0,n=0;for(const m of missions.filter(q=>q.kind==='main'&&!q.unarmed&&q.id!=='ch08-solstice-hive').slice(0,8)){const op=createFieldOperation({mission:m,seed:7,squad:['lindholm','zielinski','marceau']}),bot=createAutopilot(op);for(let i=0;i<12000&&op.status==='active';i++)bot(.05);n++;if(op.result().ok)ok++;}assert.ok(ok>=n-1,`${ok}/${n}`);
});
test('V218 words in both languages, and the setting that softens the picture',()=>{
 const src=readFileSync(new URL('../src/spee/game/text.mjs',import.meta.url),'utf8'),keys=[...src.matchAll(/\b(sv_[A-Za-z]+|kDrag):\['/g)].map(q=>q[1]);assert.ok(keys.length>40);for(const k of keys)for(const l of ['fr','en'])assert.ok(t(k,l)&&t(k,l)!==k,k);
 const main=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8'),mode=readFileSync(new URL('../tools/spee-preview/survival-mode.mjs',import.meta.url),'utf8');for(const k of [...(main+mode).matchAll(/L\('(sv_[A-Za-z]+)'\)/g)].map(q=>q[1]))assert.ok(keys.includes(k),k);assert.match(main,/sel\('body','sv_optBody'/);assert.match(mode,/\[1,\.42,0\]/);
});
