// First check the actual game's audio and input, then render the source
// mixer into a local OfflineAudioContext at known positions and intervals.
import {build} from 'vite';
import {fileURLToPath} from 'node:url';
import {SAMPLE_RATE,makeCue} from '../../src/spee/rendering/weapon-timbres.mjs';

async function probe(){
 const root=fileURLToPath(new URL('../..',import.meta.url));
 const files=[
  ['createGameAudio','src/spee/rendering/game-audio.mjs'],
  ['shotAudio','tools/spee-preview/field-readings.mjs'],
  ['createFieldOperation','src/spee/game/field-sim.mjs'],
  ['rangeOptions,loanGun','src/spee/game/firing-range.mjs'],
  ['ARMORY','src/spee/core/armory.mjs'],
  ['signatureOf','src/spee/rendering/weapon-signatures.mjs']
 ];
 const exports=files.map(([names,path])=>'export {'+names+'} from '+JSON.stringify(resolve(root,path))).join(';\n');
 const bundle=await build({configFile:false,publicDir:false,root,logLevel:'error',plugins:[{
  name:'audio-fixture',resolveId:id=>id.endsWith('virtual:fixture')?'\0fixture':null,
  load:id=>id==='\0fixture'?exports:null
 }],build:{write:false,target:'es2022',minify:false,lib:{entry:'virtual:fixture',formats:['iife'],name:'Fixture'}}});
 return (Array.isArray(bundle)?bundle[0]:bundle).output.find(e=>e.type==='chunk').code;
}
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-weapon-audio');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:636}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(245000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,calm:false})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});});
 // Observe Web Audio sources from the game build, without altering playback.
 await page.addInitScript(()=>{
  window.measured=[];
  const old=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b?.sampleRate===32000&&this.context instanceof AudioContext){
    let energy=0;for(const x of b.getChannelData(0))energy+=x*x;
    window.measured.push({length:b.length,rms:Math.sqrt(energy/b.length)});
   }
   return old.apply(this,args);
  };
 });
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('.bench-find input').fill('M41A Pulse Rifle');
 await page.locator('[data-arm="m41a_pulse_rifle"]').click();
 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);

 await page.evaluate(()=>{
  const {G}=window.__SPEE_QA,view=G.view,update=view.update.bind(view);
  const old=G.op.arsenal.rounds();
  view.update=(...args)=>{
   const value=update(...args),fx=view.weaponFX;
   if(fx.frame.accepted){
    window.mouseShot={rounds:G.op.arsenal.rounds(),old,kind:fx.frame.last,n:fx.mesh.geometry.instanceCount,measured:window.measured.slice(-6)};
    window.holdDraw=true;
   }
   return value;
  };
 });
 await page.mouse.move(512,318);
 await page.mouse.down();
 await page.waitForFunction(()=>window.mouseShot,null,{polling:25,timeout:40000});
 await page.mouse.up();
 results.mouse=await page.evaluate(()=>window.mouseShot);
 console.log('Mouse',results.mouse);
 assert.equal(results.mouse.kind,'pulse');
 assert.ok(results.mouse.rounds<results.mouse.old&&results.mouse.n>0);

 assert.equal(SAMPLE_RATE,32000);
 assert.ok(results.mouse.measured.some(s=>s.length===makeCue('fire.pulse').length&&s.rms>.05));
 await page.addScriptTag({content:await probe()});

 const result=await page.evaluate(async()=>{
  const {createGameAudio,shotAudio,createFieldOperation,loanGun,rangeOptions,ARMORY,signatureOf}=window.Fixture;
  const id=n=>ARMORY.find(p=>p.n===n).id;
  const range=(weapon,parts={})=>createFieldOperation(rangeOptions(loanGun(weapon,{parts},{crossover:true}),{}));
  const blank=()=>({site:{doors:[],boxes:[],ground:()=>0},player:{x:0,y:0,z:0,yaw:0},time:0});
  const shot=(n=1,extra={})=>({type:'shot',weapon:id(n),...extra});
  const bufferRate=32000,profiles=[],mix={},clips=new Map();
  function measure(b){
   const l=b.getChannelData(0),r=b.getChannelData(1);
   let l2=0,r2=0,delta=0,peak=0,onset=null,tail=0,late=0,mid=0;
   for(let i=0;i<l.length;i++){
    const a=l[i],b=r[i],amp=Math.max(Math.abs(a),Math.abs(b));
    l2+=a*a;r2+=b*b;peak=Math.max(peak,amp);
    if(amp>.00006){onset??=i;tail=i;}
    if(i>bufferRate*.5)late+=a*a+b*b;
    if(i>bufferRate*.17&&i<bufferRate*.31)mid+=a*a+b*b;
    if(i>0)delta+=(a-l[i-1])**2+(b-r[i-1])**2;
   }
   const rms=Math.sqrt((l2+r2)*.5/l.length);
   if(!Number.isFinite(rms))throw Error('Non-finite samples');
   return {peak,rms,left:Math.sqrt(l2/l.length),right:Math.sqrt(r2/r.length),
    detail:Math.sqrt(delta/Math.max(1e-10,l2+r2)),mid:Math.sqrt(mid/(.28*bufferRate)),
    late:Math.sqrt(late/Math.max(1,l.length*2-bufferRate)),
    onset:onset==null?null:Math.round(onset*1000/bufferRate),tail:Math.round(tail*1000/bufferRate)};
  }
  async function render(op,{events,options,key,duration=.82,frames=1,input,mute=false,record}={}){
   const ctx=new OfflineAudioContext(2,Math.round(duration*bufferRate),bufferRate);
   const sound=createGameAudio(()=>ctx);
   sound.setMix({fx:mute?0:1,amb:0,music:0});
   sound.unlock();sound.setMuffle(op.site.airless||op.site.underwater);
   const log=[];
   const frame=i=>{
    const dt=.04;
    if(!events)op.step(dt,input?.(i)??{fire:true});
    const actions=events?(i?[]:events):op.drain();
    log.push(...actions.map(e=>e.type));
    shotAudio(sound,op,actions,options);
   };
   frame(0);
   const pending=[];
   for(let i=1;i<frames;i++)pending.push(ctx.suspend(.04*i).then(()=>{frame(i);return ctx.resume();}));
   const out=await ctx.startRendering();await Promise.all(pending);
   const r=measure(out);
   if(record)clips.set(record,out);
   if(key)mix[key]={...r,events:log};
   sound.weapons.reset();
   return r;
  }
  for(const p of ARMORY){
   const op=range(p.id),sig=signatureOf(p);
   const record=[3,7,11,166,168,271].includes(p.n)?sig:null;
   const r=await render(op,{duration:record?1.39:.66,record});
   profiles.push({weapon:p.id,base:p.base,sig,...r});
  }
  for(const [key,parts] of [['bare',{}],['baffle',{muzzle:'sound-suppressed'}],['suppressed',{muzzle:'muzzle-suppressor'}]])
   await render(range(id(3),parts),{key,record:key});
  for(const [key,at,options] of [
   ['open',null],['sealed',null,{sealed:true}],['space',null],['submerged',null],
   ['near',[0,1.6,2]],['left',[5,1.6,0]],['right',[-5,1.6,0]],['far',[0,1.6,32]],
   ['blocked',[0,1.6,2]],['cabin',[0,1.6,2],{cabin:true}],['outsideVacuum',[0,1.6,2]],
   ['corridor',null],['hangar',null],['muted',null]
  ]){
   const op=blank();
   if(key==='space'||key==='outsideVacuum')op.site.airless=true;
   if(key==='submerged')op.site.underwater=true;
   if(key==='blocked')op.site.doors.push({axis:'z',width:4,x:0,z:1,open:0});
   if(key==='corridor'||key==='hangar'){op.site.indoor=true;op.site.ray=()=>key==='corridor'?2:16;}
   const e=at?{type:'allyShot',weapon:id(1),from:at}:shot();
   await render(op,{events:[e],key,record:key,options,mute:key==='muted'});
  }
  for(const [key,n] of [['pulse',1],['smart',5],['fuel',6],['spin',235],['focus',166]]){
   const input=i=>i>17?{}:key==='spin'?{secondary:true}:key==='focus'?{aim:true}:{fire:true};
   await render(range(id(n)),{key,record:key,input,frames:25,duration:1.76});
  }
  for(const [key,e] of [
   ['empty',{type:'empty',weapon:id(1)}],['guard',{type:'guard',weapon:id(33),at:[.42,1.1,.54]}],
   ['cut',{type:'tool',weapon:id(29),kind:'cut',at:[.14,1.43,1.33]}],
   ['jack',{type:'tool',weapon:id(30),kind:'jack',at:[.14,1.43,1.33]}],
   ['brace',{type:'tool',weapon:id(38),kind:'brace',at:[.14,1.43,1.33]}],
   ['drop',{type:'weaponDrop',weapon:id(5),x:1,y:0,z:.6}],
   ['blast',{type:'blast',x:0,y:1,z:2}],
   ['emp',{type:'blast',effect:'emp',x:0,y:1,z:2}],
   ['m40',{type:'grenadeLaunch',weapon:id(1)}],
   ['armour',{type:'hurt',impact:{before:14,after:0,absorb:5,channel:'front',damage:'ballistic'}}],
   ['roof',{type:'mountShot',turret:'roof',barrel:0}],
   ['nose',{type:'mountShot',turret:'nose',barrel:1}]
  ])await render(blank(),{events:[e],key,record:key});
  window.clips=keys=>{
   const channel=[];
   for(const key of keys){
    const b=clips.get(key),l=b.getChannelData(0),r=b.getChannelData(1);
    // Keep room decays and any gap between a drop and the impact.
    const length=Math.min(l.length,Math.round((measure(b).tail+62)*bufferRate/1000));
    const data=new Int16Array((length+6400)*2);
    for(let i=0;i<length;i++)for(let j=0;j<2;j++)
     data[i*2+j]=Math.round(32767*Math.max(-1,Math.min(1,j?r[i]:l[i])));
    const bytes=new Uint8Array(data.buffer);
    for(let i=0;i<bytes.length;i+=16384)channel.push(String.fromCharCode(...bytes.subarray(i,i+16384)));
   }
   return btoa(channel.join(''));
  };
  return {profiles,mix};
 });
 Object.assign(results,result);
 console.table(Object.entries(result.mix).map(([key,r])=>({key,peak:r.peak.toFixed(5),rms:r.rms.toFixed(6),detail:r.detail.toFixed(2),onset:r.onset,tail:r.tail})));
 const groups={
  mechanisms:['pulse','smart','fuel','pistol','shotgun','spin','rocket'],
  space:['open','corridor','hangar','sealed','space','submerged','near','far','left','right','blocked'],
  equipment:['bare','baffle','suppressed','empty','drop','m40','guard','jack','brace','cut'],
  energy:['hel','zvezda','rail','focus','blast','emp'],
  armour:['armour','roof','nose']
 };
 for(const [group,keys] of Object.entries(groups)){
  const samples=Buffer.from(await page.evaluate(keys=>window.clips(keys),keys),'base64');
  const h=Buffer.alloc(44);
  h.write('RIFF',0);h.writeUInt32LE(samples.length+36,4);h.write('WAVEfmt ',8);
  h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);
  h.writeUInt32LE(SAMPLE_RATE,24);h.writeUInt32LE(SAMPLE_RATE*4,28);
  h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(samples.length,40);
  await writeFile(resolve(output,group+'.wav'),Buffer.concat([h,samples]));
 }
 results.groups=groups;
 const {profiles,mix:m}=results;
 assert.equal(profiles.length,342);assert.equal(new Set(profiles.map(p=>p.sig)).size,40);
 for(const p of profiles){
  assert.ok(p.peak<.98,p.weapon);
  assert.ok(p.base===298?p.peak===0:p.rms>.00015,p.weapon);
 }
 assert.equal(m.muted.peak,0);assert.equal(m.outsideVacuum.peak,0);
 assert.ok(m.space.rms>0&&m.space.rms<m.open.rms*.16);
 assert.ok(m.submerged.rms<m.open.rms);
 assert.ok(m.sealed.detail<m.open.detail);
 assert.ok(m.left.left>m.left.right*3&&m.right.right>m.right.left*3);
 assert.ok(m.near.rms>m.far.rms*2&&m.near.onset<m.far.onset-65);
 assert.ok(m.blocked.rms<m.near.rms*.4&&m.cabin.rms<m.near.rms);
 assert.ok(m.hangar.tail>m.corridor.tail&&m.corridor.tail>m.open.tail);
 assert.ok(m.roof.left>m.roof.right&&m.nose.left<m.nose.right&&m.armour.rms>0);
 assert.ok(m.bare.rms>m.baffle.rms&&m.baffle.rms>m.suppressed.rms);
 assert.ok(m.drop.late>0&&m.empty.rms>0&&m.spin.rms>0&&m.focus.rms>0);
 for(const key of ['pulse','smart','fuel'])assert.ok(m[key].events.filter(k=>k==='shot').length>=3,key);
 assert.ok(!m.spin.events.includes('shot')&&!m.focus.events.includes('shot'));
 for(const [key,r] of Object.entries(m))assert.ok(r.peak<.98,key);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'weapon-audio.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
