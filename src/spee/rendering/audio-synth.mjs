// Pure WebAudio diegetic synthesizer (V170): M314 ping, EMP static, welder arc, M240 flamethrower, door hydraulics & EVA helmet filter. Zero ripped audio.
export function createDiegeticAudioSynth(createContext=null){
 let ctx=null,masterGain=null,evaFilter=null,enabled=false,evaMode=false;
 const defaultFactory=()=>{
  const Ctor=globalThis.AudioContext||globalThis.webkitAudioContext;
  return Ctor?new Ctor():null;
 };
 function ensureCtx(){
  if(!enabled)return null;
  if(!ctx){
   const factory=createContext||defaultFactory;
   ctx=factory();
   if(!ctx)return null;
   masterGain=ctx.createGain();
   masterGain.gain.value=0.3;
   evaFilter=ctx.createBiquadFilter();
   evaFilter.type='lowpass';
   evaFilter.frequency.value=evaMode?420:18000;
   masterGain.connect(evaFilter);
   evaFilter.connect(ctx.destination);
  }
  if(ctx.state==='suspended'&&typeof ctx.resume==='function')ctx.resume();
  return ctx;
 }
 function playTone({freqStart,freqEnd=freqStart,duration=0.09,type='sine',gain=0.25}){
  const c=ensureCtx();
  if(!c)return false;
  const now=c.currentTime??0;
  const osc=c.createOscillator(),g=c.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(freqStart,now);
  if(freqEnd!==freqStart)osc.frequency.exponentialRampToValueAtTime(Math.max(20,freqEnd),now+duration);
  g.gain.setValueAtTime(gain,now);
  g.gain.exponentialRampToValueAtTime(0.0001,now+duration);
  osc.connect(g);g.connect(masterGain);
  osc.start(now);osc.stop(now+duration);
  return true;
 }
 function playNoise({duration=0.14,filterFreq=1400,filterType='bandpass',gain=0.22}){
  const c=ensureCtx();
  if(!c)return false;
  const now=c.currentTime??0;
  const sr=c.sampleRate||44100;
  const len=Math.max(1,Math.floor(sr*duration));
  const buf=c.createBuffer(1,len,sr);
  const data=buf.getChannelData(0);
  // Deterministic pseudo-noise for reproducible synthesis
  let seed=1337;
  for(let i=0;i<len;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648)-1;}
  const src=c.createBufferSource();src.buffer=buf;
  const f=c.createBiquadFilter();f.type=filterType;f.frequency.setValueAtTime(filterFreq,now);
  const g=c.createGain();g.gain.setValueAtTime(gain,now);g.gain.exponentialRampToValueAtTime(0.0001,now+duration);
  src.connect(f);f.connect(g);g.connect(masterGain);
  src.start(now);src.stop(now+duration);
  return true;
 }
 return {
  get enabled(){return enabled;},
  get evaMode(){return evaMode;},
  setEnabled(on){enabled=Boolean(on);if(enabled)ensureCtx();return enabled;},
  setEvaFilter(on){
   evaMode=Boolean(on);
   if(evaFilter)evaFilter.frequency.value=evaMode?420:18000;
   return evaMode;
  },
  playTrackerPing(distanceM,rangeM=30){
   if(!Number.isFinite(distanceM)||distanceM<0||!Number.isFinite(rangeM)||rangeM<=0)throw Error('Invalid tracker ping distance');
   const closeness=Math.max(0,Math.min(1,1-distanceM/rangeM));
   const freq=Math.round(920+closeness*980);
   return playTone({freqStart:freq,freqEnd:freq*0.96,duration:0.065,type:'triangle',gain:0.28})?{played:true,freqHz:freq}:{played:false,freqHz:freq};
  },
  playEmpStatic(intensity=0.8){
   return playNoise({duration:0.18,filterFreq:1800,filterType:'bandpass',gain:Math.min(0.35,0.12+intensity*0.2)});
  },
  playWelderArc(){
   return playNoise({duration:0.22,filterFreq:2600,filterType:'highpass',gain:0.22});
  },
  playFlamethrowerWhoosh(){
   return playNoise({duration:0.32,filterFreq:380,filterType:'lowpass',gain:0.32});
  },
  playDoorHydraulics(open=true){
   return playTone({freqStart:open?140:210,freqEnd:open?240:115,duration:0.16,type:'sawtooth',gain:0.18});
  },
  dispose(){
   if(ctx&&typeof ctx.close==='function')ctx.close();
   ctx=null;masterGain=null;evaFilter=null;enabled=false;
  }
 };
}
