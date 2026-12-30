import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
// Host fixtures only: real image headers, event/focus emitters, Canvas paint
// spy and controlled RAF. Native resources, spawn, input and clocks are intact.
function emitter(extra={}) {
  const handlers=new Map();
  return Object.assign({addEventListener(type,fn){if(!handlers.has(type))handlers.set(type,new Set());handlers.get(type).add(fn);},
    removeEventListener(type,fn){handlers.get(type)?.delete(fn);},emit(type,fields={}){
      const event={type,isTrusted:true,preventDefault(){},stopPropagation(){},...fields};
      for(const fn of handlers.get(type)||[])fn(event);
    }},extra);
}
export function decoded(path) {
  const bytes=readFileSync(new URL('..'+path,import.meta.url));let naturalWidth,naturalHeight;
  if(bytes.subarray(1,4).toString()==='PNG'){naturalWidth=bytes.readUInt32BE(16);naturalHeight=bytes.readUInt32BE(20);}
  else if(bytes.toString('ascii',12,16)==='VP8X'){naturalWidth=bytes.readUIntLE(24,3)+1;naturalHeight=bytes.readUIntLE(27,3)+1;}
  else if(bytes.toString('ascii',12,16)==='VP8L'){
    const bits=bytes.readUInt32LE(21);naturalWidth=(bits&0x3fff)+1;naturalHeight=((bits>>>14)&0x3fff)+1;
  }else if(bytes.toString('ascii',12,16)==='VP8 '){naturalWidth=bytes.readUInt16LE(26)&0x3fff;naturalHeight=bytes.readUInt16LE(28)&0x3fff;}
  else throw new Error('Unsupported fixture texture: '+path);
  return{src:path,naturalWidth,naturalHeight,complete:true};
}
export function host(playerId,{failAtlas=false,failActions=false,badBody=false,reducedMotion=false,config,loadImage,resumeSnapshot}={}) {
  const window=emitter(),document=emitter({hidden:false,hasFocus:()=>true,documentElement:{classList:{contains:()=>false}}});
  const queue=new Map(),draws=[],labels=[],loaded=new Set(),stack=[];let serial=0,time=0;
  const context=new Proxy({globalAlpha:1,measureText:text=>({width:String(text).length*7}),
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    save(){stack.push(this.globalAlpha);},restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();},
    fillText(label){labels.push(label);},
    drawImage(image,...args){draws.push({path:image.src,args});}
  },{get:(target,key)=>target[key]??(()=>{})});
  const canvas=emitter({tagName:'CANVAS',width:1000,height:560,ownerDocument:document,getContext:()=>context,
    getBoundingClientRect:()=>({left:0,top:0,width:1000,height:560}),closest:()=>null,setAttribute(){},focus(){document.activeElement=this;}});
  document.activeElement=canvas;const controlsRoot=emitter({contains:target=>target===canvas});
  const requestAnimationFrame=callback=>{queue.set(++serial,callback);return serial;},cancelAnimationFrame=id=>queue.delete(id);
  Object.assign(window,{requestAnimationFrame,cancelAnimationFrame,navigator:{getGamepads:()=>[]}});
  const runtime=createXenoTrialsRuntimeV96({canvas,window,document,controlsRoot,audioEnabled:false,reducedMotion,resumeSnapshot,recordReplayV232:false,
    config:config??{playerId,opponentId:'runner',seed:252,introSeconds:0,stageId:'containment-deck',roundSeconds:180,roundsToWin:1,
      exhibitionV232:{mode:'duel',controls:'local',assists:false}},getGamepads:()=>[],requestAnimationFrame,cancelAnimationFrame,
    loadImage:async path=>{loaded.add(path);if(loadImage)return loadImage(path);if(failAtlas&&path.includes('/reference-motion-v252/')||failActions&&path.includes('/reference-actions-v253/'))throw new Error('Declared atlas failure');const image=decoded(path);if (badBody && path.endsWith('.png')) image.naturalWidth=1;return image;}});
  const state=()=>runtime.getState(),frames=(count=1,elapsed=1000/120)=>{for(let i=0;i<count;i++){
    draws.length=0;labels.length=0;time+=elapsed;const pending=[...queue.values()];queue.clear();pending.forEach(callback=>callback(time));assert.equal(stack.length,0);
  }};
  const key=(code,down=true)=>window.emit(down?'keydown':'keyup',{code,target:canvas});
  return{runtime,loaded,draws,labels,state,frames,key,async start(){
    assert.equal(await runtime.start(),true);await new Promise(resolve=>setImmediate(resolve));runtime.skipSequence();
    let budget=1800;while(state().presentation.blocksSimulation&&budget-->0)frames();assert.ok(budget>0);frames(3);
  }};
}
export const receipt=host=>host.state().rigViewsV154.find(view=>view.side==='player')?.referenceMotionV252;
export const trialId=row=>'reference-v'+row.profileId.split('-')[1].slice(1)+'-'+row.slug;
export const nativeState=host=>{
  const state=host.state(),initial=createXenoTrialsMatchV96(state.config);
  return Object.fromEntries(Object.keys(initial).map(key=>[key,state[key]]));
};
