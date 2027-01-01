// High Roads is an original game station: these tests bind its existing panels,
// not a claimed movie metre reference. Native orbital body remains a 3.2m sphere.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {kit} from '../src/spee/rendering/orbit-view.mjs';
import {HAVEN_RADIATOR_TEMPLATES as templates,HAVEN_RADIATOR_LAYOUT as layout,HAVEN_RADIATOR_NAV as nav,havenRadiatorContact as contact,havenRadiatorSweepSurfaces as surfaces} from '../src/spee/game/haven-radiator-geometry.mjs';
import {createOrbit,orbitPilot,shellsOf,ACTIONS} from '../src/spee/game/orbit.mjs';
import {SOL} from '../src/spee/game/sol.mjs';
import{HAVEN_TOWER_LAYOUT}from'../src/spee/game/haven-tower-geometry.mjs';
import{HAVEN_ARC_NAV}from'../src/spee/game/haven-arc-geometry.mjs';
import{HAVEN_CORE_NAV}from'../src/spee/game/haven-core-geometry.mjs';
const R=3.2,close=(a,b,e=2e-6)=>assert.ok(Math.abs(a-b)<=e,`${a} != ${b}`),vclose=(a,b,e)=>a.forEach((v,i)=>close(v,b[i],e));
const frame=(yaw=-.9)=>({id:'port',kind:'port',skin:'haven',yaw,pos:[430,70,640],vel:[0,0,0]});
const world=(c,p)=>{const a=Math.cos(c.yaw),b=Math.sin(c.yaw);return[c.pos[0]+p[0]*a+p[2]*b,c.pos[1]+p[1],c.pos[2]-p[0]*b+p[2]*a];};
const vector=(c,p)=>world({...c,pos:[0,0,0]},p);
const fixture=yaw=>{const o=createOrbit({worldId:SOL}),c=o.contacts.find(q=>q.id==='port');if(yaw!==undefined)c.yaw=yaw;for(const q of o.contacts)if(q!==c)q.stowed=true;o.rocks.splice(0);o.player.fuel=0;o.player.assist=false;return{o,c,p:o.player};};
const triangleKeys=(v,I)=>Array.from({length:I.length/3},(_,n)=>[0,1,2].map(k=>v.slice(I[n*3+k]*3,I[n*3+k]*3+3).map(x=>x===0?0:x).join(',')).sort().join(';')).sort();
const {slab}=kit(T),renderTemplates=templates.map(t=>{const g=slab(...t.size),p=g.attributes.position,I=g.index?Array.from(g.index.array):Array.from({length:p.count},(_,i)=>i);return{g,p,v:Array.from(p.array),I};});
function unsignedRadiatorDistance(p){let best=Infinity;const q=new T.Vector3(),tri=new T.Triangle(),hit=new T.Vector3();for(const at of layout)for(const[name,j]of[['panel',0],['strip',1]]){const m=renderTemplates[j];q.set(...p.map((v,k)=>v-at[name].at[k]));for(let i=0;i<m.I.length;i+=3){for(let k=0;k<3;k++)tri[['a','b','c'][k]].fromBufferAttribute(m.p,m.I[i+k]);tri.closestPointToPoint(q,hit);best=Math.min(best,q.distanceTo(hit));}}return best;}

test('all 36 physical solids bind every actual bevelled renderer triangle, with original layout',()=>{assert.equal(layout.length,18);assert.equal(surfaces(frame()).length,36);for(const[t,j]of templates.map((q,i)=>[q,i])){const m=renderTemplates[j];assert.equal(createHash('sha256').update(Buffer.from(m.p.array.buffer,m.p.array.byteOffset,m.p.array.byteLength)).digest('hex'),t.sourcePositionSha256);assert.deepEqual(triangleKeys(t.vertices,t.index),triangleKeys(m.v,m.I));}assert.deepEqual(layout,Array.from({length:9},(_,i)=>[-1,1].map(s=>({panel:{size:[34,.5,5],at:[s*25,-62-i*7.4,0]},strip:{size:[34,.2,.5],at:[s*25,-62-i*7.4,2.9]}}))).flat());});

test('physical distances follow actual triangle bevels and world yaw; empty intervals stay empty',()=>{for(const yaw of[0,.73,-.9]){const c=frame(yaw);for(let i=0;i<35;i++){const p=[(i%2?-1:1)*(8+(i*7.193)%37),-57-(i*3.721)%71,-4+(i*1.193)%10],actual=unsignedRadiatorDistance(p),hit=contact(c,world(c,p));close(Math.abs(hit.distance),actual,1e-8);close(Math.hypot(...hit.normal),1,1e-8);}for(const p of[[25,-65.7,0],[25,-65.7,-8],[0,-65.7,0],[50,-62,0]])assert.ok(contact(c,world(c,p)).distance>R);for(const p of[[25,-62,0],[-25,-62,0],[25,-121.2,0],[25,-62,2.9]])assert.ok(contact(c,world(c,p)).distance<0);}});

test('native static penetrations leave panels, strip corners and lower rows with no free damage',()=>{for(const yaw of[0,.73,-.9])for(const point of[[25,-61,0],[-25,-63,0],[25,-62,0],[25,-61,3.5],[25,-62,5],[25,-120.2,0]]){const{o,c,p}=fixture(yaw);p.pos=world(c,point);p.vel=[0,0,0];assert.ok(contact(c,p.pos).distance<R);o.step(.05,{});assert.ok(contact(c,p.pos).distance>=R-2e-6,JSON.stringify({point,after:p.pos,d:contact(c,p.pos).distance}));assert.equal(p.hull,100);assert.equal(p.fuel,0);assert.equal(o.time,.05);assert.deepEqual(o.drain(),[]);}});

test('native BOOST-sized .1s segments cannot cross the real thin panel with both endpoints clear',()=>{for(const yaw of[0,.73,-.9])for(const sign of[-1,1]){const{o,c,p}=fixture(yaw),start=[25,sign<0?-50.7:-132.5,0],velocity=[0,sign*150,0];p.pos=world(c,start);p.vel=vector(c,velocity);const end=p.pos.map((v,i)=>v+p.vel[i]*.1);assert.ok(contact(c,p.pos).distance>R);assert.ok(contact(c,end).distance>R);o.step(.1,{});assert.ok(contact(c,p.pos).distance>=R-2e-6);vclose(p.vel,vector(c,[0,-sign*52.5,0]));assert.equal(p.hull,40);assert.equal(p.fuel,0);assert.equal(o.time,.1);assert.deepEqual(o.drain().map(q=>q.type),['bump','hit']);}});

test('native free gaps and side voids keep position, hull and fuel',()=>{for(const point of[[25,-65.7,0],[-25,-65.7,0],[25,-65.7,-8],[50,-62,0]]){const{o,c,p}=fixture();p.pos=world(c,point);p.vel=[0,0,0];const before=[...p.pos];assert.ok(contact(c,p.pos).distance>R);o.step(.1,{});vclose(p.pos,before);assert.equal(p.hull,100);assert.equal(p.fuel,0);assert.equal(o.time,.1);assert.deepEqual(o.drain(),[]);}});

test('navigation bounds include the 36 existing solids but are not solid spheres',()=>{assert.equal(nav.length,18);const c=frame();assert.equal(shellsOf(c).length,27+18+48+HAVEN_TOWER_LAYOUT.length+HAVEN_ARC_NAV.length+HAVEN_CORE_NAV.length);for(let i=0;i<layout.length;i++)for(const[name,j]of[['panel',0],['strip',1]])for(let k=0;k<templates[j].vertices.length;k+=3){const p=templates[j].vertices.slice(k,k+3).map((v,n)=>v+layout[i][name].at[n]);assert.ok(Math.hypot(...p.map((v,n)=>v-nav[i][n]))<=nav[i][3]+1e-10);}const{o,c:port,p}=fixture();p.pos=world(port,[25,-62,-8]);p.vel=[0,0,0];const before=[...p.pos];assert.ok(Math.hypot(...[25,-62,-8].map((v,k)=>v-nav[1][k]))<nav[1][3]+R);assert.ok(contact(port,p.pos).distance>R);o.step(.1,{});vclose(p.pos,before);assert.equal(p.hull,100);});

test('real SOL sortie docks nose-on and returns home on native inputs without damage',()=>{const o=createOrbit({worldId:SOL});for(const goal of['port','home']){const pilot=orbitPilot(o,goal);let reached=false;for(let i=0;i<3200&&!reached&&o.status==='flying';i++){pilot(.05);reached=o.drain().some(q=>q.type===(goal==='port'?'docked':'landed'));}if(goal==='port')assert.ok(reached,'native input docking');else assert.equal(o.result()?.how,'home');assert.equal(o.player.hull,100);}assert.deepEqual(ACTIONS.port,{near:14,slow:4,hold:1.5});assert.ok(o.player.fuel>0);});
