import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createHubSite,createNav} from '../src/spee/game/site.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createDesk,FITTED,REPLACED,GUNS,fixtures,factsOf,workFixture,aimedFixture,createHold} from '../src/spee/game/aboard.mjs';
import {WORLDS} from '../src/spee/game/catalog.mjs';
import {t} from '../src/spee/game/text.mjs';
const settled=()=>{const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);return c;};
const by=(c,d,id)=>fixtures(d,c).find(q=>q.id===id);
test('V203 furniture stands clear: rooms, crew, stations and doors stay within reach',()=>{
 for(const d of 'ABCD'){const s=createHubSite(d),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const q of [...s.stations,...s.crew,...s.doors])assert.ok(f[n.snap(q.x,q.z)]>=0,d+' '+q.id);
  const boxes=s.boxes.filter(b=>b.id[0]==='a'),rest=s.boxes.filter(b=>b.mat==='prop'&&b.id[0]!=='a');for(const a of boxes)for(const b of rest)assert.ok(a.min[0]>=b.max[0]||a.max[0]<=b.min[0]||a.min[2]>=b.max[2]||a.max[2]<=b.min[2],d+' '+a.id+' in '+b.id);assert.equal(boxes.length,FITTED[d].length);}
});
test('V203 every object can be aimed at by somebody standing on open floor',()=>{
 const c=settled();for(const d of 'ABCD'){const s=createHubSite(d),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z),list=fixtures(d,c,createDesk());assert.equal(new Set(list.map(q=>q.id)).size,list.length);
  for(const q of list){let ok=false;for(let a=0;a<48&&!ok;a++)for(const r of [1,1.3,1.6,1.9,2.3]){const p={x:q.x+Math.sin(a/24*Math.PI)*r,z:q.z+Math.cos(a/24*Math.PI)*r},k=n.cell(p.x,p.z);if(k<0||f[k]<0)continue;const L=Math.hypot(q.x-p.x,q.z-p.z);p.yaw=Math.atan2(q.x-p.x,q.z-p.z);p.pitch=Math.atan2(q.y-1.66,L);if(aimedFixture(list,p)?.id===q.id){ok=true;break;}}assert.ok(ok,d+' '+q.id);}}
});
test('V203 the gun rack: hang up, take back, never the last one, ranks and requisitions hold',()=>{
 const c=settled(),g=by(c,'C','gun:m4a3_service_pistol');assert.equal(factsOf(c,g).state,'carried');assert.equal(workFixture(c,g).did,'stowed');assert.equal(factsOf(c,g).state,'racked');assert.equal(workFixture(c,g).did,'taken');
 for(const id of ['m4a3_service_pistol','m240_incinerator'])workFixture(c,by(c,'C','gun:'+id));assert.equal(workFixture(c,by(c,'C','gun:m41a_pulse_rifle')).ok,false);
 const s=by(c,'C','gun:m83_sadar');assert.equal(factsOf(c,s).why,'rank');assert.equal(workFixture(c,s).ok,false);assert.equal(GUNS.length,13);
 const v=by(c,'C','gun:vp70_pistol'),before=c.state.wallet.req,q=factsOf(c,v);if(q.can){assert.ok(workFixture(c,v).ok);assert.equal(before-c.state.wallet.req,q.cost);}
});
test('V203 duty board, breakers, valve and stars do what their windows did',()=>{
 const save=structuredClone(settled().save());save.ship={...(save.ship??{}),hull:60,reactor:100,engines:100,life:100,sensors:100};const c=createCareer({},save);
 const on=c.state.squad[0],q=by(c,'C','crew:'+on);assert.equal(factsOf(c,q).state,'on');workFixture(c,q);assert.ok(!c.state.squad.includes(on));workFixture(c,q);assert.ok(c.state.squad.includes(on));
 const hull=by(c,'D','system:hull');assert.equal(factsOf(c,hull).state,'worn');const r=workFixture(c,hull);assert.equal(r.did,'repaired');assert.equal(c.state.ship.hull,100);assert.equal(workFixture(c,hull).ok,false);
 const here=by(c,'A','star:'+c.state.location);assert.equal(workFixture(c,here).ok,false);const far=fixtures('A',c).find(k=>factsOf(c,k).can);assert.deepEqual([workFixture(c,far).journey,c.state.location],['course',here.act[1]]);assert.equal(fixtures('A',c).filter(k=>k.kind==='star'&&k.act[1]!=='SOL').length,Object.keys(WORLDS).length);
 assert.equal(workFixture(c,by(c,'C','launch')).ok,false);assert.equal(fixtures('C',c).some(k=>k.id.startsWith('post:')),false);
});
test('V203 a hand must stay, and must let go before it works again',()=>{
 const h=createHold(),a={id:'a',hold:1},b={id:'b',hold:0};let n=0;for(let i=0;i<30;i++)if(h.step(a,{held:true,pressed:!i,dt:.1}))n++;assert.equal(n,1);h.step(a,{});for(let i=0;i<12;i++)if(h.step(a,{held:true,pressed:!i,dt:.1}))n++;assert.equal(n,2);
 assert.equal(h.step(b,{held:true,dt:.1}),null);h.step(b,{});assert.equal(h.step(b,{held:true,pressed:true,dt:.1}),b);
});
test('V203 walking aboard: the rack answers to the eyes, the old windows are gone',()=>{
 const c=settled(),s=createHubSite('C'),list=fixtures('C',c),w=createWalker(s,{fixtures:list}),g=list.find(q=>q.id==='gun:m41a_pulse_rifle');Object.assign(w.player,{x:g.x,z:g.z-1.4});w.player.yaw=Math.atan2(g.x-w.player.x,g.z-w.player.z);w.player.pitch=Math.atan2(g.y-1.66,1.4);
 assert.equal(w.focus().fx.id,g.id);let done=null;for(let i=0;i<20;i++)done??=w.work(.05,{use:true,usePressed:!i});assert.equal(done?.id,g.id);
 const src=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');for(const k of ['armoryScreen','medScreen','reactorScreen','cryoScreen','launchScreen'])assert.ok(!src.includes('function '+k),k);assert.equal(REPLACED.length,7);
 for(const k of ['goTable','postLever','reportOk','reportKo','healed','worn','whyRank','whyFunds','v_take','v_draw','v_hang','v_last','v_on','v_off','v_fix','v_fuel','v_lie','v_decon'])assert.notEqual(t(k,'fr'),k);
});
