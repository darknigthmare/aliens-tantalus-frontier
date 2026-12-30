import test from 'node:test';
import assert from 'node:assert/strict';
import {createDiegeticAudioSynth} from '../src/spee/rendering/audio-synth.mjs';

function mockAudioContext(){
 const events=[];
 const param=(name)=>({value:0,setValueAtTime(v){events.push([name,'set',v]);},exponentialRampToValueAtTime(v){events.push([name,'ramp',v]);}});
 const node=(kind)=>({
  kind,type:'',
  frequency:param(kind+'.freq'),
  gain:param(kind+'.gain'),
  buffer:null,
  connect(){},
  start(){events.push([kind,'start']);},
  stop(){events.push([kind,'stop']);}
 });
 return {
  events,
  ctx:{
   state:'running',currentTime:0,sampleRate:8000,destination:{},
   createGain:()=>node('gain'),
   createBiquadFilter:()=>node('filter'),
   createOscillator:()=>node('osc'),
   createBuffer:(ch,len)=>({getChannelData:()=>new Float32Array(len)}),
   createBufferSource:()=>node('bufsrc'),
   close(){events.push(['ctx','close']);}
  }
 };
}

test('diegetic WebAudio synth stays silent when disabled and pitches M314 ping higher at close range',()=>{
 const mock=mockAudioContext();
 const synth=createDiegeticAudioSynth(()=>mock.ctx);
 assert.equal(synth.playTrackerPing(5,30).played,false);
 assert.equal(mock.events.length,0);

 synth.setEnabled(true);
 const far=synth.playTrackerPing(25,30);
 const near=synth.playTrackerPing(3,30);
 assert.equal(far.played,true);
 assert.equal(near.played,true);
 assert.ok(near.freqHz>far.freqHz);
});

test('diegetic WebAudio synth synthesizes EMP static, welder arc, flamethrower, door hydraulics, and EVA filter',()=>{
 const mock=mockAudioContext();
 const synth=createDiegeticAudioSynth(()=>mock.ctx);
 synth.setEnabled(true);
 assert.equal(synth.playEmpStatic(0.85),true);
 assert.equal(synth.playWelderArc(),true);
 assert.equal(synth.playFlamethrowerWhoosh(),true);
 assert.equal(synth.playDoorHydraulics(true),true);
 assert.equal(synth.setEvaFilter(true),true);
 assert.equal(synth.evaMode,true);
 assert.ok(mock.events.filter(e=>e[1]==='start').length>=4);
 synth.dispose();
 assert.equal(synth.enabled,false);
 assert.ok(mock.events.some(e=>e[0]==='ctx'&&e[1]==='close'));
});
