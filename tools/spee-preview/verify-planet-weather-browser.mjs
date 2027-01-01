import assert from 'node:assert/strict';
import {flightBrowser} from './flight-browser.mjs';

await flightBrowser('planet-weather',async({run,mounted,shot,levels,wanted,page})=>{
 async function viewPoint(name,n=0){
  if(n)await page.evaluate(k=>advance(k),n);
  if(wanted&&!wanted.includes(name))return;
  let previous;
  for(const q of levels){
   const f=await shot(name,q,{calm:true});
   if(previous)assert.deepEqual(f.sky.conditions,previous.sky.conditions);
   previous=f;
  }
 }
 const cases=[
  {"bodyId":"earth","phase":"rain","lat":0.14107708603455849,"lon":2.1768146928204146,"stamp":5787993600},
  {"bodyId":"earth","phase":"snow","lat":1.019725032536302,"lon":1.3518146928204136,"stamp":5787981120},
  {"bodyId":"mars","phase":"dust","lat":0.3454101244150562,"lon":-1.9481853071795863,"stamp":5787980160},
  {"bodyId":"titan","phase":"methane","lat":0.1929574951963014,"lon":-0.8063706143591727,"stamp":5787999360}
 ];
 if(!wanted||wanted.some(x=>!cases.some(c=>c.phase===x))){
  await run(()=>begin());await viewPoint('vesta');
  await run(()=>command('undock'));await viewPoint('station',88);
  await run(()=>document.querySelector('[data-helm="primary"]').click());
  for(const [name,n] of [['orbit',30],['hot',60],['air',58],['clouds',70],['final',50],['contact',29],['landed',58]])
   await viewPoint(name,n);
  assert.equal(await run(()=>sim.s.mode),'landed');
  await run(()=>command('leave'));await viewPoint('marine',5);
 }
 for(const entry of cases){
  const {phase}=entry;
  if(wanted&&!wanted.includes(phase))continue;
  await page.evaluate(async({bodyId,stamp,lat,lon})=>{
   await begin({bodyId,stamp});command('target',{lat,lon,yaw:0});command('approach');
   for(let i=0;i<1100;i++){
    advance(1);
    const f=sim.observer({sky:false});
    if(sim.s.mode==='approach'&&f.heightM<640)return;
   }
   throw Error('Approach not found');
  },entry);
  const approach=await shot(phase+'-flight');
  assert.equal(approach.mode,'approach');
  await run(()=>{
   for(let i=0;i<800&&sim.s.mode!=='landed';i++)advance(1);
   if(sim.s.mode!=='landed')throw Error('Landing failed');
  });
  const craft=await shot(phase+'-ship',0,{compare:true});
  assert.equal(craft.role,'ship');assert.equal(craft.sky.phase,phase);
  assert.ok(craft.changed>0);assert.ok(craft.activeFog);
  const words={rain:'Pluie',snow:'Neige',dust:'Poussière',methane:'Pluie de méthane'};
  assert.ok(craft.report.includes(words[phase]),craft.report);
  if(phase==='rain')await run(()=>{command('deploy');advance(210);});
  await run(()=>{command('leave');advance(3);});
  for(const level of levels){
   const marine=await shot(phase+'-marine',level,{compare:level===0});
   assert.equal(marine.role,'marine');assert.equal(marine.sky.phase,phase);
   assert.ok(marine.sky.drops>0&&marine.sky.drops<=3480);
   if(level===0)assert.ok(marine.changed>0);
  }
  if(phase==='rain'){
   await run(()=>{__SPEE_QA.opt.lang='en';});
   const normal=await shot('wet');
   assert.ok(normal.report.includes('Rain'));
   await run(()=>{__SPEE_QA.opt.lang='fr';});
   await run(()=>{
    const q=window.__SPEE_QA;
    if(!q.horizon.save())throw Error('Weather checkpoint failed');
    q.title();document.querySelector('[data-open-horizon]').click();
    document.querySelector('[data-continue-flight]').click();
   });
   await mounted();await run(()=>begin());
   const calm=await shot('calm',0,{calm:true});
   assert.deepEqual(normal.sky.conditions,calm.sky.conditions);
   assert.ok(calm.sky.drops<normal.sky.drops);
   const off=await shot('off',0,{atmosphere:false});
   assert.equal(off.sky.drops,0);assert.equal(off.activeFog,false);
   assert.deepEqual(normal.sky.conditions,off.sky.conditions);
   await run(()=>{
    const yaw=sim.site.origin.yaw;
    advance(27,{yaw,forward:1});advance(5,{yaw});command('board');
   });
   const apc=await shot('wet-apc',0,{compare:true});
   assert.equal(apc.role,'apc');assert.ok(apc.changed>0);
  }
 }
 const end=await run(()=>{
  __SPEE_QA.title();
  const scene=__SPEE_QA.scene;
  return {fog:!!scene.fog,rain:!!scene.getObjectByName('orbital-precipitation')};
 });
 assert.deepEqual(end,{fog:false,rain:false});
});
