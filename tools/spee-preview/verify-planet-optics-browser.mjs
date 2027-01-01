import assert from 'node:assert/strict';
import {flightBrowser} from './flight-browser.mjs';

// The same flight controls, timed approach, saved coordinates and atmosphere
// used in the real menu. The aircraft lands on the dry side of the coastline.
await flightBrowser('planet-optics',async({run,shot,levels,wanted,page,checks})=>{
 const coast={lat:.7417649320975901,lon:.1510802430140584,yaw:Math.PI*.5};
 const cases=[
  {id:'day',stamp:5788027800},
  {id:'dusk',stamp:5788041300},
  {id:'front',stamp:5788173120},
  {id:'night',stamp:5788060200}
 ];
 const enabled=id=>!wanted||wanted.includes(id);
 const pick=async(name,probe='read',hud=false,calm=false)=>{
  const all=[];
  for(const q of levels){
   const f=await shot(name,q,{probe,hud,calm});
   assert.equal(f.optics.tier,q);assert.ok(f.optics.sceneLights<=2);
   if(q===0)assert.equal(f.optics.coneBatch,0);
   if(probe==='shadows')assert.ok(f.optics.difference.changed>60,name+' shadow');
   if(all.length){
    const first=all[0];assert.equal(f.stamp,first.stamp);
    assert.deepEqual(f.sky.conditions,first.sky.conditions);
    assert.equal(f.height,first.height);assert.equal(f.role,first.role);
   }
   all.push(f);
  }
  return all;
 };
 if(enabled('orbit')){
  await run(()=>begin());
  const views=await pick('cloud-shadow','clouds');
  for(const f of views){
   assert.equal(f.optics.sceneLights,0);
   const pixels=f.optics.difference.nonzero;
   if(f.optics.tier>0)assert.ok(pixels>2000,'cloud shadow '+pixels);
   else assert.equal(pixels,0);
  }
 }
 for(const {id,stamp} of cases){
  const airborne=id==='night'&&wanted?.includes('flight');
  if(!enabled(id)&&!airborne)continue;
  const view=(name,probe,hud)=>pick(id+'-'+name,probe,hud);
  await page.evaluate(async({stamp,coast})=>{
   await begin({bodyId:'earth',stamp});command('target',coast);command('approach');
   window.until=height=>{
    for(let i=0;i<1100;i++){
     advance(1);const f=sim.observer({sky:false});
     if(sim.s.mode==='approach'&&f.heightM<height)return;
    }
    throw Error('Approach not found '+height);
   };
   until(6000);
  },{stamp,coast});
  if(id==='day')await view('6000','clouds');
  await run(()=>{until(44);command('camera',1);});
  if(id==='day')await view('cockpit','read',true);
  await run(()=>command('camera',2));
  if(id==='night'){
   await run(()=>{if(sim.s.main.lights)command('lights');});
   const off=await view('unlit');
   for(const f of off)assert.equal(f.optics.sceneLights,0);
   await run(()=>command('lights'));
  }
  if(id!=='dusk'&&id!=='front'){
   const air=await view('flight');
   for(const f of air){
    assert.equal(f.mode,'approach');assert.equal(f.optics.lamp,'dropship');
    assert.equal(f.optics.sceneLights,1);assert.equal(f.optics.apcShadow,0);
    if(id==='night'){
     const off=checks['night-unlit-'+f.optics.tier];
     assert.ok(f.optics.luma>off.optics.luma+1);
     if(f.optics.tier>0)assert.equal(f.optics.coneBatch,2);
    }else assert.ok(f.optics.shipShadow>0);
   }
  }
  if(airborne&&!enabled(id))continue;
  await run(()=>{
   for(let i=0;i<800&&sim.s.mode!=='landed';i++)advance(1);
   if(sim.s.mode!=='landed')throw Error('Landing failed');
  });
  const craft=await view('ship',id==='dusk'||id==='front'?'clouds':'read',id!=='day');
  for(const f of craft){
   assert.equal(f.role,'ship');assert.equal(f.optics.sceneLights,1);
   assert.ok(Math.abs(f.lat-coast.lat)<.00001&&Math.abs(f.lon-coast.lon)<.000012);
   if(id==='day'){
    assert.ok(f.optics.sand>45000);assert.ok(f.optics.sea>8500);assert.ok(f.optics.foam>200);
   }
  }
  if(id==='front'){
   for(const f of craft){
    const diff=f.optics.difference;
    if(f.optics.tier>0)assert.ok(diff.changed>5000,'shore shadow '+diff.changed);
    else assert.equal(diff.nonzero,0);
   }
  }else if(id==='night'){
   await run(()=>command('lights'));
   const off=await view('dark');
   for(const f of off){
    assert.equal(f.optics.sceneLights,0);assert.equal(f.optics.coneBatch,0);
    assert.ok(checks['night-ship-'+f.optics.tier].optics.luma>f.optics.luma+6);
   }
   await run(()=>{command('lights');command('deploy');advance(210);command('leave');advance(3);});
   await view('walk');
   await run(()=>{
    const yaw=sim.site.origin.yaw;
    advance(27,{yaw,forward:1});advance(5,{yaw});command('board');
    if(sim.site.state.apc.lights)command('lights');
   });
   const single=await view('apc-unlit');
   for(const f of single){
    assert.equal(f.role,'apc');assert.equal(f.optics.sceneLights,1);
    assert.equal(f.optics.lamp,'dropship');
   }
   await run(()=>command('lights'));
   const dual=await view('apc','read',true);
   for(const f of dual){
    assert.equal(f.optics.sceneLights,2);
    assert.equal(f.optics.lamp,'apc');assert.equal(f.optics.second,'dropship');
    if(f.optics.tier>0)assert.equal(f.optics.coneBatch,4);
    const off=checks['night-apc-unlit-'+f.optics.tier];
    assert.ok(f.optics.luma>off.optics.luma+.1);
   }
   await run(()=>{const yaw=sim.site.origin.yaw;advance(13,{yaw,forward:1});advance(3,{yaw});});
   await view('roll');
  }else if(id==='day'){
   await run(()=>{
    command('leave');advance(3);
    const yaw=sim.site.origin.yaw;
    advance(47,{yaw,forward:1});advance(5,{yaw,pitch:-.08});
   });
   await view('marine');
   await run(()=>{
    const yaw=sim.site.origin.yaw;
    advance(44,{yaw,side:1});advance(4,{yaw});
    const p=sim.site.field.player;
    advance(3,{yaw:Math.atan2(-p.x,-p.z),pitch:-.04});
   });
   await view('hull','shadows');
  }else{
   await run(()=>{command('launch');advance(80);});
   const ascent=await view('out');
   for(const f of ascent){
    assert.ok(f.height>205);
    assert.equal(f.optics.sceneLights+f.optics.coneBatch+f.optics.shipShadow,0);
   }
  }
 }
 const clear=await run(()=>{
  const q=__SPEE_QA;
  q.title();
  return q.scene.children.every(o=>!o.name.startsWith('surface-headlight')&&o.name!=='surface-lamp-scatter');
 });
 assert.ok(clear);
});
