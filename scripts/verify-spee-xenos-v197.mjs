import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root));
const gltf=n=>{const b=read(`tools/spee-assets/models/${n}.glb`);assert.equal(b.toString('latin1',0,4),'glTF',n);assert.equal(b.readUInt32LE(8),b.length,n);return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
const rig=g=>JSON.parse(g.nodes.find(n=>n.extras?.rig).extras.rig),seq=(n,k)=>Array.from({length:k},(_,i)=>n+i),RL=a=>['R','L'].flatMap(q=>a.map(n=>n+q));
const joints=g=>new Set(g.skins[0].joints.map(i=>g.nodes[i].name));
test('V197 castes: each adult carries every joint the animation moves, plus a lighter skin',()=>{
 for(const k of ['drone','warrior','runner','praetorian','queen']){const g=gltf('xeno-'+k),r=rig(g),want=['hip','chest','head','jaw','tongue',...seq('belly',4),...seq('neck',3),...seq('tail',13),...RL(['up','fore','thigh','shin','meta','foot'])],have=joints(g);
  for(const b of want){assert.equal(r.bones[b]?.length,16,`${k} ${b}`);assert.ok(have.has(b),`${k} ${b}`);}
  const at=b=>r.bones[b].slice(12,15),d=(a,b)=>Math.hypot(...at(a).map((v,i)=>v-at(b)[i]));for(const q of 'RL'){assert.ok(Math.abs(d('up'+q,'fore'+q)-r.arm[0])<.01,k);assert.ok(Math.abs(d('thigh'+q,'shin'+q)-r.leg[0])<.01,k);}
  assert.ok(at('upR')[0]<0&&at('upL')[0]>0,k);assert.ok(g.materials.some(m=>m.name.endsWith('~')),k);}
});
test('V197 brood: parasite, newborn and egg match the joints of their animation',()=>{
 for(const [n,want] of [['facehugger',['body',...seq('leg',8),...seq('tail',9)]],['chestburster',['head',...seq('seg',11)]],['ovomorph',['body',...seq('petal',4)]]]){const have=joints(gltf('xeno-'+n));for(const b of want)assert.ok(have.has(b),`${n} ${b}`);}
});
test('V197 rendering keeps the built-in shapes as a fallback and imports no 3D library',()=>{
 const x=read('src/spee/rendering/xeno-models.mjs').toString(),f=read('src/spee/rendering/figures.mjs').toString();assert.ok(!/from ['"]three/.test(x));for(const s of ["xenoReady(kind)","xenoReady('facehugger')","xenoReady('chestburster')","xenoReady('ovomorph')"])assert.ok(f.includes(s),s);
});

// Film bodies must not inherit the extended, raised hock used by the game-derived castes.
test('film Big Chap and Warrior use low ankles and short metatarsals in their exported rest pose',()=>{
 for(const k of ['bigchap','warrior']){
  const r=rig(gltf('xeno-'+k));assert.equal(r.foot,'plantigrade',k);
  assert.equal(r.leg[2],.13,k);
  const at=n=>r.bones[n].slice(12,15),dist=(a,b)=>Math.hypot(...at(a).map((v,i)=>v-at(b)[i]));
  for(const q of 'RL'){
   assert.ok(Math.abs(at('meta'+q)[1]-.065)<.001,`${k}: low ankle ${q}`);
   assert.ok(Math.abs(at('foot'+q)[1]-.012)<.001,`${k}: grounded foot ${q}`);
   assert.ok(dist('meta'+q,'foot'+q)<.13,`${k}: short heel-to-foot span ${q}`);
   assert.ok(Math.abs(dist('thigh'+q,'shin'+q)-r.leg[0])<.001,`${k}: thigh ${q}`);
   assert.ok(Math.abs(dist('shin'+q,'meta'+q)-r.leg[1])<.001,`${k}: shin ${q}`);
  }
 }
 const runner=rig(gltf('xeno-runner'));assert.ok(runner.bones.metaR[13]>.15,'Runner retains its raised hock');
});
