// Chromium QA in a disposable profile. A mouse press exercises the actual game loop.
// The following fixtures step the same operation, drain and view at chosen instants.
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {SIGNATURES,signatureOf} from '../../src/spee/rendering/weapon-signatures.mjs';
import {SHAPE} from '../../src/spee/rendering/effect-batch.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-weapon-fx');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:636}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());};});
page.setDefaultTimeout(160000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,calm:false})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});});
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
    window.mouseShot={rounds:G.op.arsenal.rounds(),old,kind:fx.frame.last,n:fx.mesh.geometry.instanceCount};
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
 await page.evaluate(S=>{
  const q=window.__SPEE_QA,{G,T,renderer}=q,mission=G.op.mission;
  G.panel='photo';
  // Count actual changed pixels as well as draw callbacks. Neither the lights
  // nor any material outside the effect batch are disabled for the comparison.
  const pixels=()=>{
   const gl=renderer.getContext(),{width,height}=renderer.domElement;
   const data=new Uint8Array(width*height*4);
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data;
  };
  window.fieldShot=({arsenal,third=false,wait=0,aim=false,secondary=false,calm=false,quality=0,compare=false,contact=false})=>{
   const id=arsenal.activeWeapon;
   q.opt.third=third;q.opt.quality=quality;
   q.startField({mission,seed:2179,squad:[],arsenal,perks:{hms:true}});
   const {op,view}=G,{player:p}=op,{weaponFX:fx}=view,{mesh}=fx,events=[];
   G.panel='photo';
   const tick=(dt,input={})=>{
    op.step(dt,input);
    for(const e of op.drain()){view.event(e);events.push(e.type);}
    view.update(dt,{time:op.time,aim:!!input.aim,shakeOn:false,third,calmOn:calm});
   };
   tick(.02);const e=op.enemies[0];
   p.yaw=Math.atan2(e.x-p.x,e.z-p.z);
   p.pitch=Math.atan2(e.mid-p.y-1.6,Math.hypot(e.x-p.x,e.z-p.z));
   if(contact){
    // Isolate the normal containment action around an injected egg.
    op.eggs.push({id:'fx-egg',state:'closed',hp:6,x:p.x,y:0,z:p.z+1.6});
    p.yaw=0;p.pitch=-.62;
   }
   tick(.02);
   if(aim)for(let i=0;i<20;i++)tick(.03,{aim});
   tick(.02,{fire:!secondary,grenade:secondary,secondary,aim});
   for(let d=wait;d>.0001;d-=.016)tick(Math.min(d,.016),{fire:contact});
   const {attributes:a,instanceCount:n}=mesh.geometry;
   const actor=third?view.root.getObjectByName('player-body'):q.camera;
   const gun=actor?.getObjectByName(id),outlet=secondary?gun?.userData.glMuzzle:gun?.userData.muzzle;
   const socket=outlet&&gun.localToWorld(new T.Vector3(...outlet));
   const shapes={};let muzzleDelta=null,calls=0;
   for(let i=0;i<n;i++){
    const shape=a.aEnd.getW(i),name=Object.keys(S).find(k=>S[k]===shape);
    shapes[name]=(shapes[name]??0)+1;
    if(socket&&shape===S.flash&&a.aStart.getW(i)>.055){
     const dist=socket.distanceTo(new T.Vector3().fromBufferAttribute(a.aStart,i));
     if(muzzleDelta===null||dist<muzzleDelta)muzzleDelta=dist;
    }
   }
   let muted=null,changed=null;
   if(compare){
    const visible=mesh.visible;mesh.visible=false;
    q.draw();muted=pixels();mesh.visible=visible;
   }
   mesh.onBeforeRender=()=>calls++;
   q.draw();
   if(compare){
    const active=pixels();changed=0;
    for(let i=0;i<active.length;i+=4){
     if(Math.abs(active[i]-muted[i])+Math.abs(active[i+1]-muted[i+1])+Math.abs(active[i+2]-muted[i+2])>13)changed++;
    }
   }
   const image=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
   const jet=view.root.getObjectByName('m240-flame-jet');
   return {id,third,events,frame:{...fx.frame},muzzleDelta,shapes,n,calls,changed,image,
    draws:renderer.info.render.calls,budget:fx.capacity,quality,held:gun?.visible,
    nocked:gun?.getObjectByName('nocked-bolt')?.visible,jet:jet?.visible,
    device:!!view.root.getObjectByName('thrown-device'),mine:!!view.root.getObjectByName('field-mine')};
  };
 },SHAPE);
 const frames=results.frames={};
 async function run(label,p,{parts,...options}={}){
  const {arsenal}=rangeOptions(loanGun(p.id,{parts},{crossover:true}),{});
  const {image,...r}=await page.evaluate(args=>window.fieldShot(args),{arsenal,...options});
  frames[label]=r;
  console.log(label,r.n,r.calls,r.changed,r.frame.last,r.muzzleDelta);
  await writeFile(resolve(output,label+'.jpg'),Buffer.from(image,'base64'));
  assert.ok(r.n>=0&&r.n<=r.budget,label);
  if(!r.quality)assert.equal(r.calls,r.n?1:0,label);
  if(options.compare)assert.ok(r.changed>15,label+' — no visible change in the principal view');
  return r;
 }
 const representative=n=>ARMORY.find(p=>p.n===n);
 const choose={sonic:298,rotary:235},flight=new Set(['arrow','harpoon','net','disc','mine','thrown','zvezda','caster']);
 for(const [style,sig] of Object.entries(SIGNATURES)){
  const p=choose[style]?representative(choose[style]):ARMORY.find(q=>signatureOf(q)===style);
  const wait=style==='mine'?.7:['melee','shield','stun'].includes(style)?.092:
   ['acid','cryo','chemical'].includes(style)?.55:flight.has(style)?.052:0;
  const r=await run(style,p,{wait,compare:['pulse','laser','directed','cryo','smart','electric'].includes(style)});
  if(style==='flame'){assert.equal(r.jet,true);continue;}
  if(style==='sentry'){assert.ok(r.events.includes('turret'));continue;}
  assert.equal(r.frame.last,style);
  if(sig.muzzle==='powder')assert.ok(r.muzzleDelta!==null&&r.muzzleDelta<.00002,style);
  if(style==='arrow'||style==='harpoon')assert.equal(r.nocked,false,style);
  if(style==='mine'){assert.ok(r.mine);assert.equal(r.held,false);}
  if(style==='thrown'){assert.ok(r.device);assert.equal(r.held,false);}
  if(style==='disc')assert.equal(r.held,false);
  if(style==='sonic'){assert.ok(r.shapes.ring);assert.ok(!r.shapes.flash);}
  if(style==='cryo')assert.ok(r.shapes.crystals);
  if(style==='chemical')assert.ok(r.shapes.bubbles);
  if(style==='acid')assert.ok(r.shapes.drops);
 }
 for(const n of [1,5,7]){
  const r=await run('tps-'+n,representative(n),{third:true,compare:true});
  assert.ok(r.muzzleDelta!==null&&r.muzzleDelta<.00002,'TPS '+n);
 }
 const t=await run('tps-disc',representative(27),{third:true,wait:.078});
 assert.equal(t.held,false);
 const grenade=await run('underbarrel',representative(1),{secondary:true,compare:true});
 assert.ok(grenade.muzzleDelta!==null&&grenade.muzzleDelta<.00002);
 const burner=await run('burner',representative(313),{secondary:true});
 assert.equal(burner.jet,true);
 const safe=await run('safe',representative(1),{parts:{fire_control:'fc-safe'}});
 assert.equal(safe.frame.accepted,0);assert.equal(safe.n,0);
 const burst=await run('blast',representative(11),{wait:.132});
 assert.ok(burst.events.includes('blast')&&burst.shapes.ring);
 const job=await run('contain',representative(40),{contact:true,wait:.35,compare:true});
 assert.ok(job.events.includes('tool')&&!job.events.includes('shot')&&job.shapes.bubbles);
 const post=await run('post',representative(318),{quality:1,calm:true,compare:true});
 assert.ok(post.calls>0);
 assert.deepEqual(errors,[]);
 console.log('Validated',Object.keys(frames).length,'frames');
}finally{
 await writeFile(resolve(output,'weapon-fx.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
