// V213 — The town of Solstice built by hand on its table.
import test from 'node:test';import assert from 'node:assert/strict';
import {createCareer} from '../src/spee/game/career.mjs';import {createHubSite} from '../src/spee/game/site.mjs';import {createWalker} from '../src/spee/game/walker.mjs';
import {createDesk,fixtures,factsOf,workFixture,PLOT,FAMILIES,CITY_PULLS} from '../src/spee/game/aboard.mjs';import {t} from '../src/spee/game/text.mjs';
const boot=(found=true)=>{const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);if(found)c.foundColony();const desk=createDesk(),w=createWalker(createHubSite('A'),{fixtures:fixtures('A',c,desk)}),plot=w.fixtures.find(q=>q.kind==='plot');
 const face=(cx,cz)=>{const x=plot.ox+(cx+.5)*PLOT.cell,z=plot.oz+(cz+.5)*PLOT.cell,p=w.player;Object.assign(p,{x:plot.ox,z:plot.oz-1.5});p.yaw=Math.atan2(x-p.x,z-p.z);p.pitch=Math.atan2(PLOT.y-1.66,Math.hypot(x-p.x,z-p.z));return w.focus()?.fx;},pull=k=>w.fixtures.find(q=>q.id==='town:'+k);return {c,desk,w,plot,face,pull};};
test('before the charter the table is empty and says so',()=>{const {c,face,pull}=boot(false),q=face(6,6);assert.equal(q.kind,'plot');assert.equal(factsOf(c,q).why,'c_none');assert.equal(workFixture(c,pull('day')).ok,false);});
test('the eyes choose the ground, the hand sets a building down on it and pays once',()=>{
 const {c,face,w}=boot(),q=face(8,-8);assert.deepEqual(q.at,{x:8,z:-8});const f=factsOf(c,q);assert.equal(f.state,'site');assert.ok(f.can);const n=c.cityView().grid.structures.length,m=c.state.wallet.credits;let done=null;for(let i=0;i<30;i++)done??=w.work(.05,{use:true,usePressed:!i});assert.equal(done.kind,'plot');assert.ok(workFixture(c,done).ok);
 assert.equal(c.cityView().grid.structures.length,n+1);assert.equal(c.state.wallet.credits,m-f.cost);const on=factsOf(c,face(8,-8));assert.equal(on.state,'built');assert.equal(on.can,false);
});
test('moving the eyes to other ground starts the work again',()=>{const {face,w}=boot();face(8,-8);for(let i=0;i<14;i++)assert.equal(w.work(.05,{use:true,usePressed:!i}),null);face(12,-8);let k=0;while(k<30&&!w.work(.05,{use:true}))k++;assert.ok(k>=14);});
test('crane and demolition are two tools; taken ground refuses with its reason',()=>{
 const {c,face,pull}=boot(),b=c.cityView().grid.structures[0];assert.equal(factsOf(c,face(b.gx,b.gz)).state,'built');let clash=false;for(let x=-8;x<8;x++)for(let z=-4;z<6;z++)if(factsOf(c,face(x,z)).why==="c_clash")clash=true;assert.ok(clash);
 workFixture(c,pull('tool'));assert.equal(factsOf(c,face(12,-10)).state,'bare');const q=face(b.gx,b.gz);assert.equal(factsOf(c,q).state,'raze');assert.ok(workFixture(c,q).ok);assert.ok(!c.cityView().grid.structures.some(k=>k.instanceId===b.instanceId));
});
test('handles turn families, models and makers; the crane only offers what the town may build',()=>{
 const {c,desk,pull}=boot(),seen=new Set();for(let i=0;i<FAMILIES.length;i++){const q=desk.town(c);seen.add(q.family);assert.ok(q.piece);for(let k=0;k<q.pieces;k++)workFixture(c,pull('piece'));workFixture(c,pull('family'));}assert.equal(seen.size,FAMILIES.length);const k0=desk.town(c).kit;workFixture(c,pull('kit'));assert.notEqual(desk.town(c).kit,k0);
 const d=c.state.day;assert.ok(workFixture(c,pull('day')).ok);assert.equal(Math.round(c.state.day-d),1);assert.equal(workFixture(c,pull('visit')).ok,false);for(const k of CITY_PULLS)if(k!=='tool')assert.notEqual(t('m_'+k),'m_'+k);
});
