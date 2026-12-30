import test from 'node:test';
import assert from 'node:assert/strict';
import {createFront,frontMission,frontOrder,road,CONTESTED,SEATS,POWERS,FRONT_KINDS,FRONT_AFTER,GARRISON_TOP,MAX_WARS,NEWS_KEPT,ORDER_PIECES,SQUADRONS,PAIRS} from '../src/spee/game/front.mjs';
import {headline,gossip,FRONT_EVENTS,WORTH} from '../src/spee/game/front-text.mjs';
import {warFixtures,frontAt,pieceAt,orderOn,WAR_ACTS} from '../src/spee/game/war-table.mjs';
import {createDesk,fixtures,factsOf,workFixture,aimedFixture,createHold,ORDER_KINDS} from '../src/spee/game/aboard.mjs';
import {createHubSite,createMissionSite} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {readFileSync} from 'node:fs';
import {WORLDS,ROUTES} from '../src/spee/game/catalog.mjs';
import {GOODS,WORLD_OWNER,market} from '../src/spee/game/service.mjs';
import {t} from '../src/spee/game/text.mjs';

const ctx={standing:{uscm:20,weyland_yutani:0,seegson:0,upp:-10,colonists:5},wallet:{req:9999,credits:9999}},json=v=>JSON.parse(JSON.stringify(v));
const enlist=(seed=2179)=>{const c=createCareer({name:'Vega',seed});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);return c;};
const finish=(c,m,ok=true)=>{const choices={};for(const o of m.objectives)if(o.type==='choice')choices[o.stage]=o.options[0][0];return c.finish({missionId:m.id,ok,kills:3,shots:9,hits:5,civiliansSaved:2,civiliansLost:0,choices,squadHurt:[],health:90,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});};
const rest=(c,n)=>{for(let i=0;i<n;i+=5)c.rest(5);};
const story=c=>c.missions().find(q=>q.mission.kind==='main'&&q.available&&!q.done)?.mission;
const veteran=(n=FRONT_AFTER)=>{const c=enlist();while(c.state.completed<n)finish(c,story(c));return c;};
// A front with one siege on it, found by letting the days pass.
const besieged=(owner=null)=>{for(let seed=1;seed<200;seed++){const f=createFront(null,{seed});for(let d=1;d<300;d++){f.day(d,ctx);const w=CONTESTED.find(w=>f.worlds[w].closed&&f.worlds[w].closed.by!=='uscm'&&(!owner||f.owner(w)===owner));if(w)return {f,w,d};}}throw Error('no siege');};
const check=f=>{const w=f.worlds;for(const [p,s] of Object.entries(SEATS)){assert.equal(w[s].owner,p);assert.equal(w[s].closed,null);}
 for(const id of Object.keys(WORLDS)){const q=w[id];assert.ok(POWERS.includes(q.owner));assert.ok(Number.isInteger(q.garrison)&&q.garrison>=0&&q.garrison<=GARRISON_TOP);assert.ok(q.supply>=0&&q.supply<=100);for(const p of POWERS)assert.ok(q.inf[p]>=0&&q.inf[p]<=100);if(q.closed){assert.notEqual(q.closed.by,q.owner);assert.equal(SQUADRONS[q.closed.ship].by,q.closed.by);}}
 assert.ok(f.wars.length<=MAX_WARS);const all=f.wars.flat();assert.equal(new Set(all).size,all.length);for(const s of f.squadrons){assert.ok(s.force>0&&s.force<=s.top);assert.ok(WORLDS[s.place.a]&&WORLDS[s.place.b]&&s.place.t>=0&&s.place.t<=1);if(s.place.a!==s.place.b)assert.ok(ROUTES.some(r=>r.includes(s.place.a)&&r.includes(s.place.b)));}
 assert.ok(f.news.length<=NEWS_KEPT);};

test('V219 the front is bounded, repeatable, and never wipes a power off the table',()=>{
 const seen=new Set();for(let seed=1;seed<=16;seed++){const f=createFront(null,{seed}),g=createFront(null,{seed});for(let d=1;d<=900;d++){const a=f.day(d,ctx);assert.deepEqual(a,g.day(d,ctx));for(const e of a)seen.add(e.k);if(d%9===0)check(f);}assert.deepEqual(f.checkpoint(),g.checkpoint());}
 for(const k of ['incident','war','truce','ended','closed','clash','assault','lifted','fell'])assert.ok(seen.has(k),k);
});
test('V219 a restored front goes on exactly as the one that never stopped; a damaged one is made sound',()=>{
 for(const cut of [40,133,260]){const f=createFront(null,{seed:5});for(let d=1;d<=cut;d++)f.day(d,ctx);const g=createFront(json(f.checkpoint()),{seed:5});assert.deepEqual(g.checkpoint(),f.checkpoint());for(let d=cut+1;d<cut+160;d++)assert.deepEqual(g.day(d,ctx),f.day(d,ctx));}
 const {f}=besieged(),bad=json(f.checkpoint());bad.worlds['OR-11'].owner='upp';bad.worlds['OR-12'].garrison=99;bad.worlds['OR-14'].owner='nobody';bad.ships.garde={at:'nowhere',way:['OR-41'],force:-4};bad.news=[null,{k:3}];bad.convoys=[{to:'x'}];bad.ties={};check(createFront(bad));
 assert.throws(()=>createFront({version:7}));assert.throws(()=>createFront({}));
});
test('V219 every loss, siege and truce can say what caused it, in both languages',()=>{
 let traced=0;for(let seed=1;seed<=6;seed++){const f=createFront(null,{seed});for(let d=1;d<=400;d++)for(const e of f.day(d,ctx)){assert.ok(FRONT_EVENTS.includes(e.k),e.k);const h=headline(e);assert.ok(h[0]&&h[1]&&!/undefined|null|NaN/.test(h.join()));if(['fell','closed','war'].includes(e.k)){const c=f.chain(e);assert.ok(c.length||e.k==='war'||!e.c||!f.news.some(n=>n.n===e.c));traced+=c.length>0;for(const q of c)assert.ok(q.n<e.n);}for(const job of ['docker','merchant','clerk','pilot',undefined]){const g=gossip(e,job);if(g)assert.ok(g[0]!==g[1]);}}}
 assert.ok(traced>20);assert.ok(WORTH.every(k=>FRONT_EVENTS.includes(k)));
});
test('V219 a siege offers orders, and each one weighs on the front the way it says',()=>{
 for(const type of ['hold','relieve','run','evac']){const {f,w,d}=besieged(),q=f.worlds[w],c=q.closed,m=frontMission(type,w,c.by,q.owner,c.since),s=f.squadrons.find(x=>x.id===c.ship).force,e=f.settle(m.id,true,d),a=f.worlds[w];assert.ok(e);
  if(type==='hold'){assert.ok(a.garrison>=q.garrison);assert.ok(f.squadrons.find(x=>x.id===c.ship).force<s);}if(type==='relieve'){assert.equal(a.closed,null);assert.equal(a.owner,q.owner);}if(type==='run')assert.ok(a.supply>=Math.min(100,q.supply+20));if(type==='evac')assert.ok(a.closed.evac);
  assert.ok(a.inf.uscm>q.inf.uscm);check(f);const u=besieged(),v=u.f.worlds[u.w];u.f.settle(frontMission(type,u.w,v.closed.by,v.owner,v.closed.since).id,false,u.d);check(u.f);assert.ok(u.f.worlds[u.w].garrison<v.garrison||u.f.worlds[u.w].supply<v.supply||v.garrison===1);}
 let back=0;for(let seed=1;seed<60&&back<4;seed++){const f=createFront(null,{seed});for(let d=1;d<500;d++){f.day(d,ctx);const m=f.missions(ctx.standing).find(m=>m.front.type==='retake');if(!m)continue;assert.equal(f.settle(m.id,true,d).k,'retaken');assert.equal(f.owner(m.worldId),m.front.holder);check(f);back++;break;}}assert.equal(back,4);
 const {f,w,d}=besieged(),q=f.worlds[w];assert.equal(f.settle(frontMission('hold',w,q.closed.by,q.owner,q.closed.since+1).id,true,d),null);assert.equal(frontOrder('front:hold:OR-11:upp:uscm:3'),null);assert.equal(frontOrder('front:x'),null);
});
test('V219 pieces laid by hand: garrison, convoy, squadron, white flag, and a broken word',()=>{
 const f=createFront(null,{seed:3}),own=CONTESTED.find(w=>f.owner(w)==='uscm'),g=f.worlds[own].garrison;assert.ok(f.order('garrison',own,1,ctx).ok);assert.equal(f.worlds[own].garrison,g+1);assert.equal(f.quote('garrison','OR-12',ctx).reason,'theirs');
 const cp=f.checkpoint();cp.worlds['OR-12'].supply=20;const h=createFront(cp,{seed:3});assert.ok(h.order('convoy','OR-12',1,ctx).ok);assert.equal(h.quote('convoy','OR-12',ctx).reason,'sent');for(let d=2;d<8;d++)h.day(d,ctx);assert.ok(h.worlds['OR-12'].supply>=55);assert.ok(h.news.some(e=>e.k==='fed'));
 const far=h.order('wing','OR-29',8,ctx);assert.ok(far.ok&&far.days>3);assert.equal(h.quote('wing','OR-12',ctx).reason,'sailing');
 const p=createFront(null,{seed:3}),kind={...ctx,standing:{...ctx.standing,seegson:40}};assert.equal(p.quote('flag','OR-17',ctx).reason,'deaf');assert.ok(p.order('flag','OR-17',1,kind).ok);assert.equal(p.tie('uscm','seegson').state,'pact');assert.ok(p.price('OR-17').ore<1);assert.equal(p.quote('flag','OR-17',kind).reason,'signed');assert.ok(p.breach('seegson',2));assert.equal(p.tie('uscm','seegson').state,'peace');
 const u=besieged(),c=u.f.worlds[u.w].closed,warm={...ctx,standing:Object.fromEntries(POWERS.map(k=>[k,20]))},r=u.f.order('flag',u.w,u.d,warm);assert.ok(r.ok);assert.equal(u.f.worlds[u.w].closed,null);assert.equal(u.f.tie(...r.pair).state,'truce');assert.ok(r.pair.includes(c.by));
 assert.equal(u.f.quote('convoy',u.w,{...warm,wallet:{req:0,credits:0}}).reason,'funds');
});
test('V219 prices follow the front and never open a money machine',()=>{
 let dear=0;for(let seed=1;seed<=8;seed++){const f=createFront(null,{seed});for(let d=1;d<=300;d++){f.day(d,ctx);if(d%6)continue;for(const w of Object.keys(WORLDS)){const k=f.price(w);for(const quay of [false,true]){const m=market(w,d,ctx.standing,seed,quay,{owner:f.owner(w),k}),n=market(w,d,ctx.standing,seed,quay);for(const g of Object.keys(GOODS)){assert.ok(m.goods[g].sell<m.goods[g].buy);assert.ok(m.goods[g].sell>=0);}if(f.worlds[w].closed&&m.goods.food.buy>n.goods.food.buy)dear++;}}}}assert.ok(dear>10);
 const {f,w}=besieged();assert.equal(f.premium(w),1.5);
});
test('V219 every order of the front can be built, walked and won in the field',()=>{
 for(const w of CONTESTED)for(const type of FRONT_KINDS)for(const by of POWERS){const holder=POWERS.find(p=>p!==by),m=frontMission(type,w,by,holder,12);assert.deepEqual(frontOrder(m.id),m);assert.equal(createMissionSite(m,7).points.length,m.objectives.length);}
 let i=0;for(const type of FRONT_KINDS)for(const w of ['OR-12','OR-14']){const op=createFieldOperation({mission:frontMission(type,w,['upp','seegson'][i%2],'colonists',12),squad:['lindholm','zielinski','mensah'],seed:77+i++}),bot=createAutopilot(op,{immortal:true});for(let k=0;k<30*600&&op.status==='active';k++)bot(1/30);assert.equal(op.status,'complete',type+' '+w+' '+op.objectiveIndex);}
});
test('V219 the campaign always ends: long careers, idle or busy, winning or losing at the front',()=>{
 // Every rhythm a player may keep: the war never closes a chapter, a road, a refuel or a market for good.
 let folded=0;for(let seed=1;seed<=24;seed++){const [idle,plays]=[[0,0],[25,0],[60,1],[18,2],[7,1],[90,2]][seed%6],name='career '+seed;
  const c=enlist(seed*131);let turn=0;const chapters=[];
  for(let guard=0;guard<80;guard++){
   for(let d=0;d<idle;d+=5)c.rest(5);
   if(plays)for(const e of c.missions().filter(e=>e.mission.kind==='front'&&e.available).slice(0,3)){const go=c.travel(e.mission.worldId);if(!go.ok&&c.state.location!==e.mission.worldId)continue;finish(c,e.mission,plays===1||turn++%2===0);}
   check(c.front);const m=story(c);if(!m)break;assert.ok(c.missions().find(e=>e.mission.id===m.id).available);
   for(let k=0;k<30&&c.state.location!==m.worldId&&!m.archiveIsolated;k++){const r=c.travel(m.worldId);if(!r.ok){c.refuel?.();c.rest(5);if(k>28)assert.fail(name+' '+m.id+' '+r.reason);}}
   const r=c.accept(m.id);assert.ok(r.ok,name+' '+m.id+' '+r.reason);finish(c,m);chapters.push(m.id);
  }
  assert.equal(story(c),undefined);assert.ok(chapters.length>=10,name+' '+chapters.length);assert.equal(c.missions().filter(e=>e.mission.kind==='main'&&!e.done).length,0,name);folded+=Object.entries(c.front.worlds).some(([w,q])=>q.owner!==WORLD_OWNER[w]);
 }
 assert.ok(folded>=6,'worlds did change hands: '+folded);
});

test('V219 a career without the front loads, waits for its third chapter, and keeps the front in its save',()=>{
 const c=enlist();rest(c,40);assert.equal(c.front.news.length,0);assert.equal(c.frontQuote('convoy','OR-12').reason,'early');assert.ok(!c.missions().some(e=>e.mission.kind==='front'));
 const v=veteran(),old=json(v.save());delete old.front;const o=createCareer({},old);assert.equal(o.state.completed,v.state.completed);assert.equal(o.front.news.length,0);rest(o,30);check(o.front);
 rest(v,120);const w=createCareer({},json(v.save()));assert.deepEqual(w.front.checkpoint(),v.front.checkpoint());rest(v,60);rest(w,60);assert.deepEqual(w.front.checkpoint(),v.front.checkpoint());
});
// A career brought to a day when the front asks for help, with the means to answer.
const called=()=>{for(let seed=1;seed<60;seed++){const c=createCareer({},(()=>{const v=enlist(seed*17);while(v.state.completed<FRONT_AFTER)finish(v,story(v));return json(v.save());})());c.give?.(2000,'uscm_req');for(let d=0;d<200;d++){c.rest(1);const e=c.missions().find(e=>e.mission.kind==='front'&&e.available);if(e)return {c,m:e.mission};}}throw Error('no call');};
test('V219 in a career: an order is taken, waits for its marine, pays, moves the world and never repeats',()=>{
 const {c,m}=called(),before=c.state.wallet.req;assert.ok(c.accept(m.id).ok);const s=createCareer({},json(c.save()));assert.equal(s.state.active,m.id);assert.equal(s.mission(m.id).id,m.id);
 const r=finish(c,m);assert.equal(r.reward,m.reward);assert.ok(c.state.wallet.req>=before+m.reward);assert.ok(['ran','held','relieved','evac','lifted'].some(k=>c.front.news.some(e=>e.k===k)));assert.ok(!c.missions().some(e=>e.mission.id===m.id));
 // An order the war has overtaken is taken off the board instead of holding the marine.
 const {c:l,m:n}=called();l.accept(n.id);rest(l,200);assert.notEqual(l.state.active,n.id);assert.ok(story(l));
});
test('V219 the war table: everything on it within reach, pieces laid by hand, orders taken from the map',()=>{
 const {c,m}=called(),desk=createDesk(),list=fixtures('A',c,desk),war=list.filter(q=>WAR_ACTS.includes(q.act[0]));assert.equal(war.length,Object.keys(WORLDS).length+ORDER_PIECES.length+1);assert.ok(ORDER_KINDS.includes('front'));
 const w=createWalker(createHubSite('A'),{fixtures:list}),n=w.nav,f=n.field(0,2);
 for(const q of war){let ok=false;for(let a=0;a<72&&!ok;a++)for(const r of [1,1.4,1.9,2.3,2.8]){const p={x:q.x+Math.sin(a/36*Math.PI)*r,z:q.z+Math.cos(a/36*Math.PI)*r},k=n.cell(p.x,p.z);if(k<0||f[k]<0||!Number.isFinite(f[k]))continue;const L=Math.hypot(q.x-p.x,q.z-p.z);p.yaw=Math.atan2(q.x-p.x,q.z-p.z);p.pitch=Math.atan2(q.y-1.66,L);if(aimedFixture(list,p)?.id===q.id){ok=true;break;}}assert.ok(ok,q.id);}
 const fx=id=>war.find(q=>q.id===id),at=fx('front:'+m.worldId);assert.equal(factsOf(c,at).state,'order');const t=workFixture(c,at);assert.equal(t.did,'order');assert.equal(c.state.active,t.mission.id);assert.equal(factsOf(c,at).can,false);
 const calm=Object.keys(WORLDS).find(k=>c.frontQuote('convoy',k).ok);assert.ok(calm);assert.equal(workFixture(c,fx('piece:convoy')).did,'taken');assert.equal(factsOf(c,fx('piece:convoy')).state,'held');const had=c.state.wallet.req,k=workFixture(c,fx('front:'+calm));assert.ok(k.ok);assert.equal(c.state.wallet.req,had-40);assert.equal(desk.war.hand,null);assert.equal(c.front.convoys.length,1);
 workFixture(c,fx('piece:garrison'));const no=workFixture(c,fx('front:OR-36'));assert.equal(no.ok,false);assert.equal(no.reason,'wr_no_theirs');assert.equal(desk.war.hand,'garrison');assert.equal(workFixture(c,fx('piece:garrison')).war,'back');
 if(c.front.news.length>1){workFixture(c,fx('warnews:page'));assert.equal(desk.war.page,1);}
});
test('V219 all words exist in both languages, and the front stays out of the franchise',()=>{
 for(const k of ['theirs','full','closed','refused','sent','busy','fed','sailing','here','hurt','ours','signed','deaf','funds','early'])assert.notEqual(t('wr_no_'+k,'fr'),t('wr_no_'+k,'en'));
 for(const f of ['front','front-text','war-table'])assert.doesNotMatch(readFileSync(new URL(`../src/spee/game/${f}.mjs`,import.meta.url),'utf8'),/LV-?\d|Hadley|Acheron|Sulaco|Predator|Yautja|TODO|VERIFIED/i);
 for(const id of Object.keys(WORLDS)){const p=frontAt(id);assert.ok(Math.abs(p.x+10)<1.4&&Math.abs(p.z-10)<1.1);}assert.ok(ORDER_PIECES.every(k=>pieceAt(k).z<9.2));assert.equal(road('OR-11','OR-41').way.at(-1),'OR-41');assert.equal(PAIRS.length,10);
});
