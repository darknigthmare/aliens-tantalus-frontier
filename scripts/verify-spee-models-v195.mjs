import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
const dir=new URL('../tools/spee-assets/models/',import.meta.url),read=n=>readFileSync(new URL(n,dir));
const gltf=n=>{const b=read(n);assert.equal(b.toString('latin1',0,4),'glTF',n);assert.equal(b.readUInt32LE(8),b.length,n);return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
const names=g=>new Set(g.nodes.map(n=>n.name?.replace(/\.\d+$/,'')));
test('V195 figures: both bodies carry every garment, the shared skeleton and a light version for the distance',()=>{
 for(const sex of ['male','female']){const g=gltf(`human-${sex}.glb`),have=names(g);
  for(const p of ['head','arms','gloves','eyes','lashes','scalp','shirt','rolls','long','braces','trousers','jacket','coat','boots','m3','bells','greaves','belt','gear','m10'])assert.ok(have.has(p),`${sex} ${p}`);
  const rig=JSON.parse(g.nodes.find(n=>n.extras?.rig).extras.rig);for(const b of ['pelvis','spine','chest','neck','head',...['R','L'].flatMap(s=>['up','fore','twist','hand','thigh','shin','foot','bell'].map(x=>x+s))])assert.equal(rig.bones[b]?.length,16,b);
  assert.ok(rig.height>1.55&&rig.height<1.95,`${sex} height ${rig.height}`);
  const at=b=>rig.bones[b].slice(12,15),d=(a,b)=>Math.hypot(...at(a).map((v,i)=>v-at(b)[i])),arm=(d('upR','foreR')+d('foreR','handR'))/rig.height,leg=(d('thighR','shinR')+d('shinR','footR'))/rig.height;
  assert.ok(arm>.27&&arm<.36,`${sex} arm ${arm}`);assert.ok(leg>.42&&leg<.52,`${sex} leg ${leg}`);
  assert.ok(g.materials.some(m=>m.name==='face~'));for(const k of 'abn')assert.equal(read(`face-${sex}-${k}.webp`).toString('latin1',8,12),'WEBP');}
});
test('V195 machines and weapons: every file opens, is named in the loader, and the whole set stays light',()=>{
 const files=readdirSync(dir),glb=files.filter(f=>f.endsWith('.glb')&&!f.startsWith('human-')).map(f=>f.slice(0,-4)),fig=readFileSync(new URL('../src/spee/rendering/figures.mjs',import.meta.url),'utf8');
 for(const id of ['m577','ud4l','p5000','ua571c','m41a_pulse_rifle','m56_smartgun','m56_harness','m240_incinerator','m314_motion_tracker','m37a2_shotgun','vp70_pistol','m4a3_service_pistol','m83_sadar']){assert.ok(glb.includes(id),id);assert.ok(fig.includes(id),id);assert.ok(gltf(id+'.glb').meshes.length>0,id);}
 // V199: what the title waits for stays light; furniture, colony machines and ships come after it.
 const src=readFileSync(new URL('../tools/spee-preview/models.mjs',import.meta.url),'utf8'),later=new RegExp(src.match(/const later=\/(.+)\/;/)[1]),first=files.filter(f=>f.endsWith('.glb')&&!later.test('/'+f));
 assert.ok(first.reduce((n,f)=>n+read(f).length,0)<28e6);assert.ok(files.reduce((n,f)=>n+read(f).length,0)<64e6);
 for(const f of files.filter(f=>f.endsWith('.glb')))assert.ok(read(f).length<4.5e6,f);
});
