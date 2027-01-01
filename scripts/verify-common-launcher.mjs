import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {isTantalusEntry,launcherLanguage,GAME_LAUNCH_ROUTES,createLauncherGamepad} from '../src/game-launcher.js';

const url=path=>new URL(path,'https://game.example');
test('Common launcher preserves direct 2D, isolated developer entry and explicit game routes',()=>{
 for(const path of ['/tantalus','/tantalus/','/tantalus/index.html','/?game=tantalus']) assert.equal(isTantalusEntry(url(path)),true,path);
 for(const path of ['/','/uscm/game.html','/?atf-dev=other','/tantalus-unknown/']) assert.equal(isTantalusEntry(url(path)),false,path);
 assert.equal(isTantalusEntry(url('/?atf-dev=v188'),true),true);
 assert.equal(isTantalusEntry(url('/?atf-dev=v188'),false),false,'only an already isolated session bypasses the menu');
 assert.equal(GAME_LAUNCH_ROUTES.uscm,'/uscm/game.html');
 assert.equal(GAME_LAUNCH_ROUTES.tantalus,'/tantalus/');
});
test('Menu language is explicit in URL, with browser fallback and no game save reads',()=>{
 assert.equal(launcherLanguage(url('/?lang=en'),'fr'),'en');
 assert.equal(launcherLanguage(url('/#lang=fr'),'en'),'fr');
 assert.equal(launcherLanguage(url('/'),'en-GB'),'en');
 assert.equal(launcherLanguage(url('/'),'fr-FR'),'fr');
});
test('Both engine entries remain inert until a game is selected, with exact titles and preserved release anchors',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const shell=html.match(/<template id="tantalus-shell">([\s\S]*?)<\/template>/)?.[1];
 const head=html.match(/<template id="tantalus-head">([\s\S]*?)<\/template>/)?.[1];
 assert.ok(shell?.includes('<script type="module" src="/src/app.js"></script>'));
 assert.ok(head?.includes('/src/intro-boot-v188.js'));
 const active=html.replace(/<template\b[\s\S]*?<\/template>/g,'');
 assert.ok(!active.includes('/src/app.js'));
 assert.ok(!active.includes('game-main.mjs'));
 assert.ok(active.includes('ALIENS: TANTALUS FRONTIER'));
 assert.ok(active.includes('USCM : THE PERPETUAL CONQUEST'));
 assert.ok(active.includes('href="/tantalus/"'));
 assert.ok(active.includes('href="/uscm/game.html"'));
 assert.equal((html.match(/<meta name="atf-release"/g)||[]).length,1);
 const bootstrap=await readFile(new URL('../src/game-launcher.js',import.meta.url),'utf8');
 assert.ok(!/localStorage|sessionStorage|indexedDB|^import /m.test(bootstrap));
});


test('Combined bundle manifest rejects undeclared, altered and missing files',async()=>{
 const {mkdtemp,mkdir,writeFile,rm,unlink}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os'),{join}=await import('node:path'),{createHash}=await import('node:crypto');
 const {verifyCommonLauncherBundle}=await import('./build-common-launcher.mjs');
 const root=await mkdtemp(join(tmpdir(),'atf-launcher-'));
 try {
  await mkdir(join(root,'uscm/assets'),{recursive:true});
  const bytes=Buffer.from('<!doctype html><title>USCM</title>');
  const files=['game.html','index.html'].map(path=>({path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}));
  for(const file of files) await writeFile(join(root,'uscm',file.path),bytes);
  await writeFile(join(root,'uscm/release.json'),JSON.stringify({version:1,entry:'game.html',files}));
  assert.deepEqual(await verifyCommonLauncherBundle(root),{files:2});
  await writeFile(join(root,'uscm/assets/neighbor.js'),'export{}');
  await assert.rejects(verifyCommonLauncherBundle(root),/differs/);
  await unlink(join(root,'uscm/assets/neighbor.js'));
  await writeFile(join(root,'uscm/game.html'),'changed');
  await assert.rejects(verifyCommonLauncherBundle(root),/differs/);
  await writeFile(join(root,'uscm/game.html'),bytes);await unlink(join(root,'uscm/index.html'));
  await assert.rejects(verifyCommonLauncherBundle(root),/Missing/);
 } finally { await rm(root,{recursive:true,force:true}); }
});


test('Gamepad D-pad and axes repeat at a bounded rate; A confirms on a fresh press',()=>{
 const moves=[];let confirms=0;
 const step=createLauncherGamepad({move:d=>moves.push(d),confirm:()=>confirms++});
 const pad=(axis=0,keys=[])=>({connected:true,axes:[axis,0],buttons:Array.from({length:16},(_,i)=>({pressed:keys.includes(i)}))});
 step([pad(0,[0])],0);assert.equal(confirms,0,'held A on entry must not select a game');
 step([pad()],1);step([pad(0,[15])],10);step([pad(0,[15])],100);
 assert.deepEqual(moves,[1]);
 step([pad(0,[15])],410);step([pad(0,[15])],420);assert.deepEqual(moves,[1,1]);
 step([pad()],425);step([pad(-.9)],430);assert.deepEqual(moves,[1,1,-1]);
 step([pad(0,[0])],440);step([pad(0,[0])],450);assert.equal(confirms,1);
 step([pad()],460);step([pad(0,[0])],470);assert.equal(confirms,2);
 step([],480);step([pad(0,[0])],490);assert.equal(confirms,2,'reconnection also waits for release');
});


test('Minified optional member and regex are code; Windows machine paths remain private',async()=>{
 const {isPublicDistributionTextV86}=await import('./verify-public-release-v86.mjs');
 assert.equal(isPublicDistributionTextV86('const limb=/arm/.test(zone)?h.arms?.[i]?.b:/leg/.test(zone)?h.legs?.[i]?.a:null;'),true);
 const path='C:'+String.fromCharCode(47)+'Users'+String.fromCharCode(47)+'Example'+String.fromCharCode(47)+'private.txt';
 assert.equal(isPublicDistributionTextV86(JSON.stringify(path)),false);
 assert.equal(isPublicDistributionTextV86(JSON.stringify(path.replaceAll(String.fromCharCode(47),String.fromCharCode(92)))),false);
});

test('The preview and common entry share the same bilingual, engine-free scene and physical destinations',async()=>{
 const file=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
 const [main,preview,loader,css]=await Promise.all(['index.html','tools/spee-preview/launcher.html','tools/spee-preview/launcher-main.mjs','game-launcher.css'].map(file));
 const selector=h=>h.match(/<main id="game-launcher"[\s\S]*?<\/main>/)?.[0];
 const menu=selector(main);
 assert.ok(menu);assert.equal(selector(preview),menu);
 assert.ok(!/<img|<video|autoplay/.test(menu),'no speculative fetch from the shared historical entry');
 assert.ok(menu.includes('id="launcher-audio"')&&menu.includes('aria-pressed="false"'));
 assert.ok(css.includes('prefers-reduced-motion')&&css.includes('forced-colors'));
 const sources=Array.from(menu.matchAll(/data-scene="(.*?)"/g),m=>m[1]);assert.equal(sources.length,2);
 for(const path of sources){
  assert.ok(path.startsWith('/assets/openai/')&&loader.includes(path));
  const image=await readFile(new URL('..'+path,import.meta.url));
  assert.equal(image.readUInt32BE(),0x89504e47);
  assert.ok(image.readUInt32BE(16)>=1280);
 }
});
