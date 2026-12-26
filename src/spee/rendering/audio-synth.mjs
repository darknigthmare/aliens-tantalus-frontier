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
 function connectWithSpatialPanner(c,node,sourcePos){
  if(sourcePos&&typeof c.createPanner==='function'){
   const panner=c.createPanner();
   panner.panningModel='HRTF';
   panner.distanceModel='inverse';
   panner.refDistance=2;
   panner.maxDistance=32;
   if(typeof panner.setPosition==='function')panner.setPosition(sourcePos[0],sourcePos[1],sourcePos[2]);
   else{
    if(panner.positionX)panner.positionX.value=sourcePos[0];
    if(panner.positionY)panner.positionY.value=sourcePos[1];
    if(panner.positionZ)panner.positionZ.value=sourcePos[2];
   }
   node.connect(panner);
   panner.connect(masterGain);
   return true;
  }
  node.connect(masterGain);
  return false;
 }
 function playTone({freqStart,freqEnd=freqStart,duration=0.09,type='sine',gain=0.25,sourcePos=null}){
  const c=ensureCtx();
  if(!c)return {played:false,spatialized:false};
  const now=c.currentTime??0;
  const osc=c.createOscillator(),g=c.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(freqStart,now);
  if(freqEnd!==freqStart)osc.frequency.exponentialRampToValueAtTime(Math.max(20,freqEnd),now+duration);
  g.gain.setValueAtTime(gain,now);
  g.gain.exponentialRampToValueAtTime(0.0001,now+duration);
  osc.connect(g);
  const spatialized=connectWithSpatialPanner(c,g,sourcePos);
  osc.start(now);osc.stop(now+duration);
  return {played:true,spatialized};
 }
 function playNoise({duration=0.14,filterFreq=1400,filterType='bandpass',gain=0.22,sourcePos=null}){
  const c=ensureCtx();
  if(!c)return {played:false,spatialized:false};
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
  src.connect(f);f.connect(g);
  const spatialized=connectWithSpatialPanner(c,g,sourcePos);
  src.start(now);src.stop(now+duration);
  return {played:true,spatialized};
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
  setEvaVacuumMuffle(on){
   evaMode=Boolean(on);
   if(evaFilter)evaFilter.frequency.value=evaMode?260:18000;
   return evaMode;
  },
  updateListenerPose(pos=[0,0,0],yaw=0){
   const c=ensureCtx();
   if(!c||!c.listener)return false;
   if(typeof c.listener.setPosition==='function')c.listener.setPosition(pos[0],pos[1],pos[2]);
   if(typeof c.listener.setOrientation==='function')c.listener.setOrientation(Math.sin(yaw),0,Math.cos(yaw),0,1,0);
   return true;
  },
  playTrackerPing(distanceM,rangeM=30){
   if(!Number.isFinite(distanceM)||distanceM<0||!Number.isFinite(rangeM)||rangeM<=0)throw Error('Invalid tracker ping distance');
   const closeness=Math.max(0,Math.min(1,1-distanceM/rangeM));
   const freq=Math.round(920+closeness*980);
   const r=playTone({freqStart:freq,freqEnd:freq*0.96,duration:0.065,type:'triangle',gain:0.28});
   return {played:r.played,freqHz:freq};
  },
  playSpatialMotionPing(sourcePos,listenerPos=[0,0,0],{rangeM=30,listenerYaw=0}={}){
   if(!Array.isArray(sourcePos)||sourcePos.length!==3||!Array.isArray(listenerPos)||listenerPos.length!==3)throw Error('Invalid 3D positions');
   this.updateListenerPose(listenerPos,listenerYaw);
   const dist=Math.hypot(sourcePos[0]-listenerPos[0],sourcePos[1]-listenerPos[1],sourcePos[2]-listenerPos[2]);
   const closeness=Math.max(0,Math.min(1,1-dist/rangeM));
   const freq=Math.round(920+closeness*980);
   const r=playTone({freqStart:freq,freqEnd:freq*0.95,duration:0.07,type:'triangle',gain:0.28,sourcePos});
   return {played:r.played,spatialized:r.spatialized,distanceM:Math.round(dist*10)/10,freqHz:freq};
  },
  playSpatialVentCreak(sourcePos,listenerPos=[0,0,0]){
   if(!Array.isArray(sourcePos)||sourcePos.length!==3)throw Error('Invalid vent position');
   this.updateListenerPose(listenerPos,0);
   return playNoise({duration:0.24,filterFreq:680,filterType:'bandpass',gain:0.2,sourcePos});
  },
  playEmpStatic(intensity=0.8){
   return playNoise({duration:0.18,filterFreq:1800,filterType:'bandpass',gain:Math.min(0.35,0.12+intensity*0.2)}).played;
  },
  playWelderArc(){
   return playNoise({duration:0.22,filterFreq:2600,filterType:'highpass',gain:0.22}).played;
  },
  playFlamethrowerWhoosh(){
   return playNoise({duration:0.32,filterFreq:380,filterType:'lowpass',gain:0.32}).played;
  },
  playDoorHydraulics(open=true){
   return playTone({freqStart:open?140:210,freqEnd:open?240:115,duration:0.16,type:'sawtooth',gain:0.18}).played;
  },
  dispose(){
   if(ctx&&typeof ctx.close==='function')ctx.close();
   ctx=null;masterGain=null;evaFilter=null;enabled=false;
  }
 };
}

