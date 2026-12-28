import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { XENO_TRIALS_ACCESS_KEY_V253 as key, DEFAULT_XENO_ACCESS_V253 as defaults, normalizeXenoAccessV253 as normalize,
  loadXenoAccessV253 as load, saveXenoAccessV253 as save, xenoTouchMapV253 as map, xenoTouchCellV253 as cell
} from '../src/xeno-trials-access-v253.js';
import { XENO_TRIALS_TOUCH_ZONES_V217 as zones } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsGamepadV186 as gamepad } from '../src/xeno-trials-gamepad-v186.js';
import { XENO_TRIALS_REFERENCE_LOANS_V252 as ids } from '../src/xeno-trials-reference-escape-v252.js';
import { createXenoLabSoundsV253 as labSounds, createXenoReferenceSoundBankV253 as soundBank, XENO_REFERENCE_SOUNDS_V253 as sounds,
  getXenoReferenceSoundPathsV253 as soundPaths,getXenoReferenceCueV253 as cue } from '../src/xeno-trials-reference-sound-v253.js';
import { getXenoTrialsFighterAssetsV223 as pack } from '../src/xeno-trials-offline-v223.js';

test('strict private control preferences survive reload and cannot pollute the campaign save',()=>{
  let raw=null;
  const store={getItem(k){assert.equal(k,key);return raw;},setItem(k,v){assert.equal(k,key);raw=v;}};
  assert.equal(load(store),defaults);
  const preference={...defaults,slots:[...defaults.slots].reverse(),layout:'large',warnings:'contrast',calm:true};
  const receipt=save(store,preference);
  assert.ok(receipt.saved);assert.deepEqual(load(store),preference);assert.ok(Object.isFrozen(receipt.profile.slots));
  assert.equal(save(null,preference).saved,false);assert.equal(load(null),defaults);
  const saved=raw;
  for(const patch of [{schema:'253'},{layout:'auto'},{calm:0},{other:null},{warnings:null},{slots:Array(16).fill(0)},
    {slots:Array(16)},{slots:[]},{slots:[-1,...defaults.slots.slice(1)]}]) {
    const value={...preference,...patch};
    assert.equal(normalize(value),null);assert.equal(save(store,value),null);assert.equal(raw,saved);
  }
  for(const broken of ['[]','{','null','x'.repeat(513)]){raw=broken;assert.equal(load(store),defaults);}
});
test('all 120 swaps retain both operation specials, and tag/assist move with their slots',()=>{
  const tag={exhibitionV232:{mode:'tag'}};
  assert.deepEqual(map({},zones,defaults),zones);
  for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){
    const slots=[...defaults.slots];[slots[i],slots[j]]=[slots[j],slots[i]];
    const p=normalize({...defaults,slots});
    const regular=map({},zones,p),team=map(tag,zones,p);
    assert.deepEqual(regular,slots.map(k=>zones[k]));
    assert.equal(regular.filter(a=>a==='special').length,2);
    assert.equal(regular[slots.indexOf(15)],'interact');
    assert.equal(team[slots.indexOf(7)],'tag');assert.equal(team[slots.indexOf(15)],'assist');
    assert.equal(team.filter(a=>a==='special').length,1);
  }
});
test('independent fingers retain a shared edge, release outside and scale down the deadband on tiny screens',()=>{
  const box={left:35,top:15,width:400,height:320};
  assert.equal(cell(box,140,26,0),0);assert.equal(cell(box,140,26,1),1);assert.equal(cell(box,143,26,0),1);
  assert.equal(cell(box,34,90,0),null);assert.equal(cell(box,435,35,3),null);assert.equal(cell(box,35,335,12),null);
  for(let i=0;i<16;i++)assert.equal(cell(box,85+100*(i%4),55+80*Math.floor(i/4)),i);
  assert.equal(cell({...box,width:80},58,18,0),1);assert.equal(cell(box,NaN,0),null);
  assert.equal(cell({...box,height:0},80,80),null);
});
test('instant device replacement on the same port is a disconnect followed by a neutral handoff',()=>{
  const reader=gamepad();
  const read=(id,stick=0,start=false)=>reader.sample([{id,index:0,mapping:'standard',connected:true,axes:[stick],buttons:{9:{pressed:start}}}],{active:true});
  assert.equal(read('A').needsNeutral,false);assert.equal(read('A',1).input.right,true);
  assert.equal(read('B',1,true).disconnected,true);const held=read('B',1,true);
  assert.ok(held.needsNeutral&&!held.pauseToggle&&!held.input.right);assert.equal(read('B').needsNeutral,false);
  assert.equal(read('B',0,true).pauseToggle,true);assert.equal(read('B',0,true).pauseToggle,false);
  assert.equal(read('B').needsNeutral,false);assert.equal(read('B',-.99).input.left,true);
});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('22 fighters share exactly six real local samples packaged with each selected duel',async()=>{
  const loaded=[],actors=ids.map(id=>({id,hp:100,side:'player',previousInput:{left:true}}));
  const buffers=new Map();
  for (const [family,path] of Object.entries(sounds)) {
    const data=await readFile(new URL('..'+path,import.meta.url));
    assert.equal(data.readUInt32LE(24),24000);assert.equal(data.readUInt16LE(22),1);
    const start=data.indexOf(Buffer.from('data'))+8, n=data.readUInt32LE(start-4);
    assert.ok(start>=44 && n===data.length-start);
    let sum=0,peak=0;
    for(let i=start;i<data.length;i+=2){const sample=data.readInt16LE(i);sum+=sample**2;peak=Math.max(peak,Math.abs(sample));}
    const rms=Math.sqrt(sum*2/n)/32768;assert.ok(peak<32767&&rms>.015&&rms<.17,family);
    buffers.set(path,data);
  }
  const bank=soundBank(async path=>{loaded.push(path);return {ok:true,arrayBuffer:async()=>buffers.get(path)};});
  const context={createBufferSource(){throw Error('warm is not playback');},decodeAudioData:async bytes=>({duration:bytes.length/48000})};
  bank.warm(context,actors);bank.warm(context,actors);await flush();
  assert.equal(loaded.length,6);assert.deepEqual(bank.view(),{loaded:6,played:{}});
  for(const actor of actors){
    const paths=soundPaths(actor.id);assert.ok(paths.length);
    assert.ok(paths.every(path=>pack(actor.id).includes(path)));
    for(const kind of ['light','heavy','special','air-dive-v252']){
      const k=cue([actor],{type:'attack',kind,side:'player'});
      assert.ok(paths.includes(sounds[k])&&bank.buffer(k).duration>0);
    }
    const travel=bank.travel([actor]);if(travel)assert.ok(paths.includes(sounds[travel]));
    assert.equal(bank.travel([{...actor,stun:1}]),null);assert.equal(bank.travel([{...actor,hp:0}]),null);
  }
  const f=(suffix,n)=>({id:ids.find(id=>id.endsWith(suffix)),instanceIdV180:n,side:'opponent'});
  const crowd=[f('xeno-obsidian','1'),f('xeno-elephant','2'),f('queen-four-wings-flying','3')];
  for(const [n,kind,want] of [['1','light','servo'],['2','special','charge'],['3','heavy','royal'],['3','air-dive-v252','dive'],['0','light',null]])
    assert.equal(cue(crowd,{type:'attack',side:'opponent',attackerInstanceV180:n,kind}),want);
  bank.stop();assert.equal(bank.view().loaded,0);assert.deepEqual(soundPaths('runner'),[]);
});
test('failure, abort, invalid duration and late decode never leave a playable sound',async()=>{
  const actors=ids.map(id=>({id})),late=Promise.withResolvers();let signal;
  const bank=soundBank(async (path,options)=>{
    signal=options.signal;
    if(path===sounds.servo)throw Error('offline');
    return {ok:path!==sounds.charge,arrayBuffer:async()=>({byteLength:path===sounds.wing?70000:6,path})};
  });
  const context={createBufferSource(){},decodeAudioData:async bytes=>bytes.path===sounds.coil?late.promise:{duration:2}};
  bank.warm(context,actors);await flush();assert.equal(bank.view().loaded,0);
  bank.stop();assert.ok(signal.aborted);late.resolve({duration:.1});await flush();
  assert.equal(bank.view().loaded,0);
});

test('laboratory warnings follow a fresh windup, the unlocked effects bus and the session lifetime',async()=>{
  const played=[],fetched=[],voices=[],stopped=[];
  const audio={enabled:false,master:{},volumes:{master:1,effects:.7},trackEffect(src){voices.push(src);},
    context:{state:'running',decodeAudioData:async b=>({path:b.path,duration:.4}),
      createBufferSource:()=>({connect(bus){this.bus=bus;},start(){played.push(this.buffer.path);},
        addEventListener(type,fn){this.end=fn;},stop(){stopped.push(this);this.end();}})}};
  const bank=labSounds(audio,async path=>{
    fetched.push(path);
    return {ok:true,arrayBuffer:async()=>({byteLength:32,path})};
  });
  const actors=ids.map(id=>({profileId:id.replace('reference-','pose-'),alive:true,attackWindupClock:.22}));
  bank.observe(actors[0],false,0);audio.enabled=true;
  bank.observe({profileId:'runner',alive:true},false,0);
  assert.equal(fetched.length,0);
  for(const a of actors)bank.observe(a,false,0);
  await flush();assert.equal(fetched.length,6);assert.deepEqual(played,[]);
  for(const [index,a] of actors.entries()){
    const time=index+1;
    bank.observe(a,true,time);
    assert.equal(played.length,index);
    bank.observe(a,false,time);
    assert.equal(played.at(-1),sounds[cue([{id:ids[index],side:'player'}],{side:'player',type:'attack'})]);
    assert.equal(voices.at(-1).bus,audio.master);
    bank.observe(actors[0],false,time+.01);
    voices.at(-1).end();
  }
  assert.equal(played.length,22);
  for(let i=0;i<5;i++)bank.observe(actors[0],false,30+i*.2);
  assert.equal(played.length,25);
  bank.pause();assert.equal(stopped.length,3);
  audio.volumes.effects=0;bank.observe(actors[0],false,33);
  audio.volumes.effects=1;audio.context.state='suspended';bank.observe(actors[0],false,34);
  assert.equal(played.length,25);
  audio.context.state='running';bank.observe(actors[0],false,35);
  bank.stop();bank.observe(actors[0],false,36);
  assert.equal(played.length,26);assert.equal(stopped.length,4);
});
