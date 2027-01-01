// Original field ambience. Only filtered noise, using the existing mixer
// and its in-memory noise buffer. No file loads, notes or persistent timers.
const sat=n=>Math.min(1,Math.max(0,n));
const pulse=t=>.5+.5*Math.sin(t*.49+1);
const flutter=t=>.5+.5*Math.sin(t*7.7+Math.sin(t*12));

export function createFieldWeatherAudio(bench){
 let bus=null,op=null,loops=[],last=-1,next=0;
 const shots=new Set();
 function connect(source,hz,Q,destination,pan){
  const c=bus.c,filter=c.createBiquadFilter(),gain=c.createGain();
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=Q;
  source.connect(filter);filter.connect(gain);gain.gain.value=0;
  let end=gain;
  if(pan&&c.createStereoPanner){
   end=c.createStereoPanner();end.pan.value=pan;gain.connect(end);
  }
  end.connect(destination);
  const channel={source,filter,gain,drop(){
   source.disconnect();filter.disconnect();gain.disconnect();if(end!==gain)end.disconnect();
  }};
  return channel;
 }
 function emitter(){
  const source=bus.c.createBufferSource();
  source.buffer=bus.noise;return source;
 }
 function build(){
  for(const [hz,q,pan,gear] of [[225,.76,0],[1500,.73,-.37],[2850,1.1,.39],[1280,.92,0,true]]){
   const source=emitter();
   const layer=connect(source,hz,q,gear?bus.fx:bus.amb,pan);
   source.loop=true;
   source.playbackRate.value=.83+loops.length*.084;
   source.start(0,loops.length*.247);loops.push(layer);
  }
 }
 function tune(i,hz,level,lag=.14){
  const {filter,gain}=loops[i],at=bus.c.currentTime;
  filter.frequency.setTargetAtTime(hz,at,lag);
  gain.gain.setTargetAtTime(level,at,lag);
 }
 function burst(hz,to,level,duration,q,pan=0,local=false){
  if(shots.size>=12||level<.001)return;
  const source=emitter(),item=connect(source,hz,q,local?bus.fx:bus.amb,pan),t=bus.c.currentTime;
  shots.add(item);
  item.filter.frequency.setValueAtTime(hz,t);
  item.filter.frequency.exponentialRampToValueAtTime(to,t+duration);
  item.gain.gain.setValueAtTime(0,t);
  item.gain.gain.linearRampToValueAtTime(level,t+Math.min(.016,.14*duration));
  item.gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
  source.onended=()=>{shots.delete(item);item.drop();};
  source.start(t,flutter(t)*.43);source.stop(t+duration+.01);
 }
 function reset(){
  for(const q of [...loops,...shots]){
   q.source.onended=null;q.source.stop();q.drop();
  }
  loops=[];shots.clear();bus=op=null;last=-1;next=0;
 }
 function update(field,events=[],{calm=false}={}){
  const e=field?.environment,ready=e&&e.kind!=='clear'?bench():null;
  if(!ready&&!op)return;
  if(op!==field||bus?.c!==ready?.c)reset();
  if(!ready)return;
  if(!op){op=field;bus=ready;build();}
  const t=op.time,k=e.intensity,p=op.player,wet=op.site.underwater;
  const exposed=!e.sheltered,open=e.cover!=='inside',loud=calm?.62:1;
  for(const a of events)if(a.type==='weather'){
   if(a.phase==='depressurize')burst(2800,160,.28*loud,.91,.9,0,true);
   if(a.phase==='pressurize')burst(190,1380,.2*loud,.7,.83,0,true);
   if(a.phase==='leak')burst(4700,850,.17*loud,.44,1.4,0,true);
   if(a.phase==='contamination'||a.phase==='lowAir'||a.phase==='lowSuit')
    burst(3150,1370,.14*loud,.11,9,0,true);
   if(e.kind==='emp_storm'&&a.phase==='surge')
    burst(5200,110,.25*loud*e.empInterference,.34,.86,.24);
   if(e.kind==='emp_storm'&&a.phase==='calm')
    burst(310,1250,.12*loud,.17,3,-.25);
  }
  if(t>=last&&t-last<.065)return;
  last=t;
  const gust=pulse(t),mod=flutter(t),movement=sat(p.moving??0);
  const pan=.81*Math.sin(t*27.43+mod);
  const intensity=exposed?1:e.cover==='vehicle'?.32:.17;
  let bass=0,high=0,air=0,b=185,h=900,a=2600;
  if(wet){
   bass=.18;b=120;high=.058;h=430;air=.024+movement*.022;a=1170;
   if(t>next){next=t+.42+mod*.76;burst(350,1240,.045,.18,4,pan);}
  }else if(op.site.airless){
   // A sealed regulator and a breach are carried by the suit, not the
   // exterior atmosphere. The environmental channels stay silent.
  }else if(e.kind==='emp_storm'){
   const spike=e.empInterference;
   bass=.059;b=141;high=spike*(.017+.067*mod)*loud;h=870+mod*2150;air=spike*.031*loud;a=4400;
   if(k>.3&&t>=next){
    next=t+.13+.31*mod;
    burst(7100,470,.28*loud*spike,.074,.76,pan);
    burst(1190,5700,.19*loud*spike,.035,3,-pan);
   }
  }else if(!open||e.pressurized){
   bass=.043;b=158;high=.013;h=340;
  }else if(e.kind==='acid_rain'||e.kind==='spores'){
   const acid=e.kind==='acid_rain',level=(acid?k:.71)*intensity;
   const baffle=acid&&e.kit==='shutters'?.67:e.sealed?.73:1;
   bass=.095*level;b=280;high=.049*level*baffle;h=acid?1860:1210;
   air=(acid?.045:.032)*level*baffle;a=acid?3860:3100;
   if(t>=next){
    next=t+.066+mod*.146;
    burst(4100+pan*1600,410,.14*level*baffle*loud,.083,2.4,pan);
    burst(530+mod*270,380,.21*level*baffle*loud,.126,4,pan);
    if(acid&&mod<.4)burst(1470,4800,.075*level*baffle,.34,.68,pan);
   }
   if(e.grass&&movement>.12){air+=.058*movement*(.47+mod);a=3750;}
  }else{
   const silica=e.kind==='silica';
   bass=(.12+gust*.09)*intensity;b=178+gust*55;
   high=(silica?.09:.061)*intensity;h=480+gust*540+61*mod;
   air=(silica?.05:.024)*intensity;a=silica?3950:2210;
   if(silica&&t>=next){
    next=t+.092+mod*.16;
    burst(6900,1310,.21*intensity*loud,.054,3.8,pan);
   }
  }
  tune(0,b,bass);tune(1,h,high);tune(2,a,air);
  const breathing=e.tank&&!e.synthetic?.026*(.8+Math.sin(t*1.77)**3*.69):0;
  tune(3,e.leak?2440:842,breathing+(e.leak?.083*loud:0),.09);
 }
 return {update,reset,get active(){return loops.length+shots.size;}};
}
