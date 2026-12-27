import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {opticalDepth,airMass,rayleigh,mie} from '../src/spee/rendering/atmosphere.mjs';
import {ring,flight,createSpray,SPRAYS} from '../src/spee/rendering/spray.mjs';
import {ALBEDO} from '../src/spee/rendering/surface-maps.mjs';
const read=f=>readFileSync(new URL('../src/spee/rendering/'+f,import.meta.url),'utf8');

test('V200 atmosphere: one optical depth per channel meets the zenith and the horizon of each world',()=>{
 const top=[.05,.11,.21],low=[.57,.44,.28],tau=opticalDepth(top,low),L=m=>low.map((j,i)=>j*(1-Math.exp(-tau[i]*m)));
 L(1).forEach((v,i)=>assert.ok(Math.abs(v-top[i])<1e-6));
 L(airMass(0)).forEach((v,i)=>assert.ok(v>low[i]*.9&&v<=low[i]));
 assert.ok(tau.every(v=>Number.isFinite(v)&&v>0));assert.ok(opticalDepth([0,1,2],[0,0,.1]).every(v=>Number.isFinite(v)&&v>0));
 assert.ok(Math.abs(airMass(1)-1)<.01&&airMass(0)>35&&airMass(0)<40);
});
test('V200 phase functions keep the energy they are given',()=>{
 for(const f of [rayleigh,mie]){let s=0;const n=20000;for(let i=0;i<n;i++)s+=f(-1+2*(i+.5)/n);assert.ok(Math.abs(s/n-1)<.01);}
 assert.ok(mie(1)>mie(0)*20);
});
test('V200 spray: ring of slots, flight with drag and gravity',()=>{
 const r=ring(5);assert.deepEqual(r.take(3),[0,1,2]);assert.deepEqual(r.take(3),[3,4,0]);assert.equal(r.take(99).length,5);
 // The closed form agrees with a small-step integration.
 let p=[0,0,0],v=[4,6,-2];const k=1.4,g=9.8,h=1e-4;for(let i=0;i<6000;i++){v=[v[0]-k*v[0]*h,v[1]-(k*v[1]+g)*h,v[2]-k*v[2]*h];p=p.map((q,j)=>q+v[j]*h);}
 flight([4,6,-2],k,g,.6).forEach((q,j)=>assert.ok(Math.abs(q-p[j])<.005,`${q} ${p[j]}`));
 for(const s of Object.values(SPRAYS))assert.ok(s.drag>0&&s.life<2&&s.n<=60);
});
test('V200 spray is one instanced draw that hides itself when nothing flies',async()=>{
 const T=await import('../tools/spee-preview/node_modules/three/build/three.module.js').catch(()=>null);if(!T)return;
 const s=createSpray(T,{capacity:100});assert.equal(s.mesh.visible,false);assert.equal(s.emit('spark',[0,1,0],[0,0,1]),SPRAYS.spark.n);assert.equal(s.emit('none',[0,0,0]),0);
 assert.ok(s.mesh.geometry.isInstancedBufferGeometry&&s.mesh.visible);s.update(3);assert.equal(s.mesh.visible,false);s.dispose();
});
test('V200 light chain: same sun for sky, shadows and shafts; physical albedo; filmic curve kept',()=>{
 const site=read('site-view.mjs'),post=read('post.mjs');assert.equal(site.match(/\.\.\.SUN\)/g).length,2);assert.match(site,/eye\.x\+SUN\[0\]/);
 assert.match(post,/const RAYS=/);assert.match(post,/vec3 aces\(/);assert.ok(Number(ALBEDO[0])>0&&Number(ALBEDO[1])<.9);
});
