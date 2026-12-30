import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createDesk,fixtures,factsOf,workFixture,FOLDERS} from '../src/spee/game/aboard.mjs';
import {VACUUM_LOOK} from '../src/spee/game/wardrobe.mjs';
const settled=()=>{const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);return c;};
test('V207 every mission that can be taken lies in a drawer, once, and the buttons reach them all',()=>{
 const c=settled(),d=createDesk(),seen=[],n=d.kinds(c).length;assert.ok(n>=4);
 for(let k=0;k<n;k++){const p=d.view(c).pages;for(let i=0;i<p;i++){const v=d.view(c);assert.ok(v.folders.length&&v.folders.length<=FOLDERS);seen.push(...v.folders.map(e=>e.mission.id));d.turn(c,'page');}d.turn(c,'kind');}
 const all=c.missions().filter(e=>e.available&&!e.mission.hub).map(e=>e.mission.id);assert.deepEqual([...seen].sort(),[...all].sort());
});
test('V207 an order is taken by holding its folder; the one in force and empty slots give nothing',()=>{
 const c=settled(),d=createDesk(),l=fixtures('A',c,d),fx=id=>l.find(q=>q.id===id),first=fx('order:0');assert.ok(first.hold>0);const m=factsOf(c,first).mission;assert.equal(m.kind,'main');
 const r=workFixture(c,first);assert.ok(r.ok);assert.equal(r.did,'order');assert.equal(c.state.active,m.id);assert.equal(factsOf(c,first).state,'active');assert.equal(workFixture(c,first).ok,false);
 const empty=l.filter(q=>q.kind==='folder').find(q=>factsOf(c,q).state==='empty');assert.ok(empty);assert.equal(workFixture(c,empty).ok,false);
 assert.ok(workFixture(c,fx('desk:kind')).ok);assert.notEqual(factsOf(c,first).mission?.id,m.id);assert.equal(fixtures('A',c).filter(q=>q.kind==='folder').length,0);
});
test('V207 no window accepts a mission any more; vacuum has its suit',()=>{
 const s=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');assert.ok(!/missionSheet/.test(s));assert.ok(!/L\('accept'\)/.test(s));assert.equal(VACUUM_LOOK.helmet,'sealed');assert.ok(VACUUM_LOOK.sealed);
});
test('V207 no word is written twice in the table: the second would silence the first',()=>{
 const s=readFileSync(new URL('../src/spee/game/text.mjs',import.meta.url),'utf8'),a=s.indexOf('const T='),keys=[...s.slice(a,s.indexOf('});',a)).matchAll(/(?:^|[{,\s])([A-Za-z_][\w]*|'[^'\n]+'):\[/gm)].map(m=>m[1].replace(/'/g,''));assert.ok(keys.length>300);assert.deepEqual(keys.filter((k,i)=>keys.indexOf(k)!==i),[]);
});
