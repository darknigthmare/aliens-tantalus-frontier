// BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-field-weather-browser.mjs /tmp/field-weather
import {build} from 'vite';
import {fileURLToPath} from 'node:url';
async function installAudio(page){
 const root=fileURLToPath(new URL('../..',import.meta.url));
 const module=await build({configFile:false,publicDir:false,root,logLevel:'error',build:{
  write:false,target:'es2022',minify:false,lib:{entry:resolve(root,'src/spee/rendering/game-audio.mjs'),
   name:'FieldMixer',formats:['iife']}}});
 const content=(Array.isArray(module)?module[0]:module).output.find(a=>a.type==='chunk').code;
 await page.addScriptTag({content});
 await page.evaluate(()=>{
  window.captureWeatherAudio=async (fx=1,amb=1)=>{
   const q=window.__SPEE_QA,o=q.G.op,ctx=new OfflineAudioContext(2,24000,32000);
   const sound=window.FieldMixer.createGameAudio(()=>ctx);
   sound.setMix({fx,amb,music:0});sound.unlock();sound.setMuffle(o.site.airless||o.site.underwater);
   const audio=sound.weather;
   const listener={environment:o.environment,site:o.site,player:o.player,time:o.time};
   audio.update(listener,[],{calm:q.opt.calm});
   let voices=audio.active;
   const pending=Array.from({length:9},(_,i)=>
    ctx.suspend(.075*(i+1)).then(()=>{
     listener.time=o.time+ctx.currentTime;
     audio.update(listener,[],{calm:q.opt.calm});voices=Math.max(voices,audio.active);
     return ctx.resume();
    }));
   const buffer=await ctx.startRendering();
   await Promise.all(pending);
   audio.reset();if(audio.active)throw Error('Weather source left connected');
   const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
   let rms=0,peak=0;const mono=[];
   for(let i=0;i<left.length;i++){
    const l=left[i],r=right[i];
    rms+=l*l+r*r;peak=Math.max(peak,Math.abs(l),Math.abs(r));
    mono.push(Math.round(16383*(l+r)));
   }
   return {voices,peak,rms:Math.sqrt(rms/(left.length*2)),mono};
  };
 });
}
function clip(samples){
 const h=Buffer.alloc(44+samples.length*2);
 h.write('RIFF');h.writeUInt32LE(h.length-8,4);h.write('WAVEfmt ',8);
 h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);
 h.writeUInt32LE(32000,24);h.writeUInt32LE(64000,28);h.writeUInt16LE(2,32);
 h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(h.length-44,40);
 for(let i=0;i<samples.length;i++)h.writeInt16LE(samples[i],44+i*2);
 return h;
}
import {missionById} from '../../src/spee/game/catalog.mjs';
import {equipmentIssue} from '../../src/spee/game/ballistic-plates.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-weather');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:636}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());};});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(160000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,calm:false})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});});
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  window.holdDraw=true;
  const q=window.__SPEE_QA,{G,opt,scene,renderer}=q;

  const pixels=()=>{
   const gl=renderer.getContext(),{width,height}=renderer.domElement;
   const data=new Uint8Array(width*height*4);
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data;
  };
  window.fieldWeather=({mission,equipment,label,lang='fr',quality=0,third=false,calm=false,compare=false})=>{
   Object.assign(opt,{lang,third,calm,quality});G.exercise=null;
   q.startField({mission,seed:79,squad:[],perks:{equipment}});
   const {op,view}=G,{site,player:p,environment:e}=op,{weatherFX:fx}=view;
   G.say=null;
   if(e.kind==='emp_storm'){
    const joe=op.enemies.find(a=>a.kind==='joe');
    if(joe){Object.assign(joe,{x:p.x+.48,z:p.z+3.1,y:p.y,hidden:false,yaw:Math.PI});op.enemies.splice(0,op.enemies.length,joe);}
   }else op.enemies.length=0;
   const place=(x,z)=>Object.assign(p,{x,z,y:site.ground(x,z),vx:0,vz:0,vy:0});
   if(!site.indoor&&label!=='shelter')place(0,-25);
   if(label==='pyramid'){
    const room=site.rooms.find(m=>!m.open);place(room.x,room.z);
   }
   if(e.kind==='zero_g_vacuum'||site.underwater){
    const room=site.rooms.find(r=>Math.hypot(r.x-site.exit.x,r.z-site.exit.z)>6&&
     site.points.every(t=>Math.hypot(t.x-r.x,t.z-r.z)>5));
    place(room.x,room.z);p.oxygen=20;op.body.s.torn.head=1;
   }
   if(label==='frost')p.suit=31;
   if(e.kind==='emp_storm')op.step(.03,{tracker:true});
   const steps=label==='spores'?280:label==='relay'?90:19;
   const yaw=label==='shelter'||!site.indoor?0:site.indoor&&!site.rooms[0]?.open?0:
    Math.atan2(site.rooms[1].x-p.x,site.rooms[1].z-p.z);
   for(let i=0;i<steps;i++){
    op.step(.05,{yaw,pitch:-.12});
    for(const ev of op.drain())view.event(ev);
    if(i>=steps-19)view.update(.05,{time:op.time,third,calmOn:calm,shakeOn:false});
   }
   q.hudNow();
   let changed=null,muted=null,calls=0;
   if(compare){fx.root.visible=false;q.draw();muted=pixels();fx.root.visible=true;}
   fx.visor.onBeforeRender=()=>calls++;
   q.draw();
   if(compare){
    const wet=pixels();changed=0;
    for(let i=0;i<wet.length;i+=4){
     if(Math.abs(wet[i]-muted[i])+Math.abs(wet[i+1]-muted[i+1])+Math.abs(wet[i+2]-muted[i+2])>12)changed++;
    }
   }
   return {label,mission:mission.id,lang,quality,third,calm,cover:e.cover,warning:e.warning,
    jammed:op.sensor.jammed,sealed:view.sealed,surge:e.surge,kit:e.kit,count:fx.count,range:scene.fog.far,
    calls,changed,visor:fx.visor.visible,shutter:!!view.root.getObjectByName('player-body'),
    hud:document.querySelector('[data-weather]')?.innerText,draws:renderer.info.render.calls};
  };
 });
 await installAudio(page);
 const samples=[];
 const capture=async (label,id,opts={})=>{
  const mission=missionById(id),equipment=equipmentIssue({parts:opts.parts??{}});
  const result=await page.evaluate(a=>window.fieldWeather(a),{label,mission,equipment,...opts});
  await shot(label);results[label]=result;
  console.log(label,result.count,result.cover,result.range,result.calls,result.changed);
  assert.ok(result.draws>0&&result.hud);
  const {mono,...levels}=await page.evaluate(()=>window.captureWeatherAudio());
  result.audio=levels;
  assert.ok(levels.rms>0&&levels.peak<.95&&levels.voices<=16);
  samples.push(...mono);
  assert.equal(result.visor,result.calls>0);
  if(opts.compare)assert.ok(result.changed>65);
  return result;
 };
 const acid=await capture('rain','E03',{compare:true});
 assert.ok(acid.visor&&acid.range<32&&acid.count>0);
 const quiet=await capture('rain-calm','E03',{calm:true,lang:'en',parts:{environment:'shutters'}});
 assert.ok(quiet.count<acid.count);
 const rest=await capture('shelter','E03');assert.equal(rest.cover,'pad');
 const frost=await capture('frost','E16',{quality:1});assert.ok(frost.visor);
 const dust=await capture('silica','homage-lv223',{compare:true});
 const cave=await capture('pyramid','homage-lv223');
 assert.ok(dust.jammed&&!cave.jammed&&dust.range<6&&cave.range>25);
 const emp=await capture('emp','E10',{compare:true});
 const shield=await capture('shield','E10',{parts:{environment:'shield'}});
 assert.ok(emp.jammed&&!shield.jammed);
 const p4=await capture('spores','homage-planet4',{parts:{head:'none'}});
 const sealed=await capture('sealed','homage-planet4',{third:true});
 assert.ok(!p4.sealed&&sealed.sealed&&!sealed.visor&&sealed.shutter);
 const water=await capture('depth','E15',{lang:'en'});assert.equal(water.warning,'lowAir');
 const vacuum=await capture('vacuum','E06');assert.equal(vacuum.warning,'lowAir');
 const vacuumOutside=await page.evaluate(()=>window.captureWeatherAudio(0,1));
 assert.equal(vacuumOutside.peak,0);
 assert.ok(acid.audio.rms>rest.audio.rms*2&&dust.audio.rms>cave.audio.rms);
 assert.ok(shield.audio.rms<emp.audio.rms&&quiet.audio.rms<acid.audio.rms);
 assert.match(acid.hud,/Pluie acide.*Abri.* m/);assert.match(quiet.hud,/WY shutters/);
 assert.match(water.hud,/Low O₂/);assert.match(vacuum.hud,/O₂ bas/);
 assert.deepEqual(errors,[]);
 await writeFile(resolve(output,'weather.wav'),clip(samples));
 await writeFile(resolve(output,'summary.json'),JSON.stringify(results,null,2));
}finally{await browser.close();}
