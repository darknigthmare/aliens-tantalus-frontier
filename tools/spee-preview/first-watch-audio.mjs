// French speech is cut from three approved fictional performances. Decode
// only after a gesture and go on with the captions if the file is absent.
import {LINES,HAIL,ROUSE} from '../../src/spee/game/first-watch.mjs';
export const RECORDINGS=Object.freeze({
 koury:new URL('../spee-assets/watch-koury.mp3',import.meta.url).href,
 deshmukh:new URL('../spee-assets/watch-deshmukh.mp3',import.meta.url).href,
 alden3:new URL('../spee-assets/watch-alden3.mp3',import.meta.url).href
});
export function createDispatch(audio,opt,read=async url=>{
 const response=await fetch(url);
 if(!response.ok)throw Error('Missing recording');
 return response.arrayBuffer();
}){
 const cache=new Map();
 const tracks=new Set();
 let sequence=0;
 const available=()=>opt.voice>0&&opt.volume>0&&audio.bench();
 function load(role){
  const bus=available();
  if(!bus||!RECORDINGS[role])return Promise.resolve(null);
  if(!cache.has(role)){
   const pending=read(RECORDINGS[role]).then(data=>bus.c.decodeAudioData(data))
    .catch(()=>null);
   cache.set(role,pending);
  }
  return cache.get(role);
 }
 function prepare(){return Promise.all(Object.keys(RECORDINGS).map(load));}
 function stop(){
  ++sequence;
  for(const {source,gain,c} of tracks){
   const t=c.currentTime;
   gain.gain.cancelScheduledValues(t);
   gain.gain.setTargetAtTime(0,t,.009);
   source.stop(t+.044);
  }
  tracks.clear();
 }
 function schedule(bus,key,time,radio){
  const entry=LINES[key],{c}=bus,token=sequence;
  if(!entry||time+entry.length<c.currentTime)return;
  load(entry.speaker).then(buffer=>{
   const offset=Math.max(0,c.currentTime-time);
   if(!buffer||sequence!==token||offset>entry.length-.06||!available())return;
   const source=c.createBufferSource(),gain=c.createGain();
   source.buffer=buffer;
   let end=source;
   const filter=(type,hz)=>{
    const f=c.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=.62;
    end.connect(f);end=f;
   };
   if(radio){filter('highpass',220);filter('lowpass',3900);}
   else if(entry.speaker==='alden3')filter('lowpass',8300);
   end.connect(gain);gain.connect(bus.out);
   gain.gain.value=0;
   const start=Math.max(c.currentTime,time);
   gain.gain.setTargetAtTime(Math.min(opt.voice,1)*(radio?1.34:1.04),start,.007);
   const item={source,gain,c,key,time};
   source.onended=()=>{source.disconnect();gain.disconnect();tracks.delete(item);};
   source.start(start,entry.offset+offset,entry.length-offset);
   tracks.add(item);
  }).catch(()=>{/* Keep the scene running with captions. */});
 }
 function current(){
  for(const item of tracks){
   const {c,key,time}=item;
   if(c.state==='running'&&c.currentTime>=time&&c.currentTime<time+LINES[key].length)return item;
  }
  return null;
 }
 return {stop,prepare,
  speak(key,elapsed=0,radio=false){
   stop();
   const bus=available();
   if(bus)schedule(bus,key,bus.c.currentTime-elapsed,radio);
  },
  get current(){return current()?.key??null;},
  get elapsed(){const q=current();return q?q.c.currentTime-q.time:null;},
  // Queue the takes on the audio thread, including future replies. A slow
  // graphics frame must never replay a syllable or swallow a short reply.
  program(frame){
   stop();
   const bus=available(),score=frame.kind==='hail'?HAIL:frame.kind==='wake'?ROUSE:null;
   if(!bus||!score||bus.c.state!=='running')return null;
   const zero=bus.c.currentTime-frame.at;
   for(const [key,t] of Object.entries(score))schedule(bus,key,zero+t,LINES[key].speaker!=='alden3');
   return ()=>bus.c.state==='running'?bus.c.currentTime-zero:null;
  }
 };
}
