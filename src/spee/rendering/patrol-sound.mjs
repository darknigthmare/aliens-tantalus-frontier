// Continuous mechanical voices in the game's existing Web Audio mixer.
// No asset, second AudioContext or music bus. Levels follow the live machinery.
import {clamp} from '../game/patrol-chart.mjs';
import {sampleMotor,sat} from './patrol-signals.mjs';

const near=(x,y)=>Math.abs(x-y)<.00001;
const smooth=(parameter,value,time,tau=.065)=>{
 parameter.cancelScheduledValues(time);
 parameter.setTargetAtTime(value,time,tau);
};
function sourceType(m){
 if(m.sky)return m.shape==='drop'?'vectored':m.shape==='probe'?'drone':'turbine';
 if(m.ship)return 'drive';
 if(m.water)return m.family==='submersible'?'sub':'screw';
 if(m.rail||m.shape==='loader'||m.shape==='bike'||m.shape==='hover')return m.shape;
 return m.tracked?'tracks':m.spec.heavy?'heavy':'road';
}
// Crank / impeller base, pitch range, shaft ratio, compressor noise centre.
const timbres={
 vectored:[39,36,3.8,880],turbine:[48,53,4.6,1190],drone:[76,113,3.8,1720],
 drive:[28,28,2.7,470],sub:[36,35,3.2,470],screw:[46,60,2.2,1080],
 maglev:[63,86,3.1,1560],lift:[52,17,2.35,658],tram:[49,65,2.7,930],
 loader:[42,19,3.3,794],bike:[65,126,2.1,1470],hover:[59,72,3.6,1250],
 tracks:[33,42,2.05,667],heavy:[36,41,2.07,785],road:[46,72,2.11,1020]
};

function machine(bench,m,sources){
 const {c,fx,amb,noise}=bench,kind=sourceType(m),[base,range,harmonic,band]=timbres[kind];
 const start=c.currentTime,low=c.createBiquadFilter(),main=c.createGain(),weather=c.createGain();
 const pan=c.createStereoPanner?.();
 main.gain.value=weather.gain.value=0;
 low.type='lowpass';low.frequency.value=1410;low.Q.value=.47;
 low.connect(main);if(pan){main.connect(pan);pan.connect(fx);}else main.connect(fx);
 weather.connect(amb);
 const lines=[],bursts=new Set();
 const route=(src,filter,gain,output)=>{
  src.connect(filter);filter.connect(gain);gain.connect(output);sources.add(src);
  src.onended=()=>{
   src.disconnect();filter.disconnect();gain.disconnect();
   sources.delete(src);bursts.delete(src);
  };
 };
 function voice(type,q,to=low){
  const tone=type==='triangle'||type==='sawtooth'||type==='sine';
  const src=tone?c.createOscillator():c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();
  if(tone){src.type=type;f.type='lowpass';f.frequency.value=q;f.Q.value=.4;}
  else{
   src.buffer=noise;src.loop=true;src.playbackRate.value=.87+lines.length*.053;
   f.type=type;f.Q.value=q;
  }
  g.gain.value=0;route(src,f,g,to);lines.push(src);
  if(tone)src.start(start);else src.start(start,(lines.length*.213)%1.9);
  return (frequency,level,time,delay=.064)=>{
   smooth(tone?src.frequency:f.frequency,frequency,time,delay);
   smooth(g.gain,level,time,delay);
  };
 }
 const smoothDrive=['sub','drive','maglev','hover'].includes(kind);
 const crank=voice(smoothDrive?'sine':m.ground?'sawtooth':'triangle',smoothDrive?278:440);
 const impeller=voice(smoothDrive?'triangle':'sine',919);
 const manifold=voice('lowpass',.7),whine=voice('bandpass',m.sky||m.ship?7.4:3.4);
 const valve=voice('bandpass',2.4),contact=voice('bandpass',1.14);
 const air=voice('lowpass',.6,weather),spray=voice('bandpass',.81,weather);

 // One-shots are short filtered pressure transients with an optional low body.
 function strike(hz,gain,life,lowBody=false,delay=0){
  if(bursts.size>=10)return;
  const time=c.currentTime+delay,src=lowBody?c.createOscillator():c.createBufferSource();
  const g=c.createGain(),f=c.createBiquadFilter();
  if(lowBody){src.type='triangle';f.type='lowpass';f.frequency.value=340;}
  else{src.buffer=noise;f.type='bandpass';f.Q.value=.84;}
  const frequency=lowBody?src.frequency:f.frequency;
  frequency.setValueAtTime(hz,time);frequency.exponentialRampToValueAtTime(Math.max(19,hz*.34),time+life);
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(gain,time+.006);
  g.gain.exponentialRampToValueAtTime(.0001,time+life);
  route(src,f,g,low);bursts.add(src);
  if(lowBody)src.start(time);else src.start(time,(time*2.7)%1.35);
  src.stop(time+life+.018);
 }
 function latch(gain){
  strike(2460,.31*gain,.098);strike(149,.29*gain,.155,true);
  strike(1190,.24*gain,.13,false,.103);strike(87,.17*gain,.19,true,.109);
 }
 function event(e){
  if(e.key==='contact'){strike(93,.56,.67,true);strike(367,.42,.41);latch(.69);}
  else if(e.key==='ignition'){strike(420,.43,.88);strike(74,.29,.69,true,.15);}
  else if(e.key==='flight'){strike(186,.33,.79);strike(115,.31,.43,true);}
  else if(e.key==='impact'||e.key==='lost'){strike(1850,.29,.22);strike(115,.32,.38,true);}
  else if(e.key==='checks')strike(1320,.18,.41);
  else if(['secured','released','returned'].includes(e.key))latch(1);
 }
 let previous=null,lastClack=-1;
 function update(signal,sim,camera){
  const {s,cargo}=sim;
  const {v,unit,inside,pilot,launch,on,ratio,output,gear,thrust,wet,submerged,ground,water,sky,ship,rail,bank,entry,turbulence,hangar}=signal;
  const now=c.currentTime,cam=camera?.position??(s.seat?sim.body():s.player),width=signal.spec.size[2];
  const dx=v.x-cam.x,dz=v.z-cam.z,d=Math.hypot(dx,v.y-cam.y,dz);
  const rangeGain=inside?1:1/(1+Math.max(0,d-width*.53)/(6+width*.91));
  const vacuum=signal.air<.06&&!hangar;
  const carried=cargo?.state,transfer=unit==='main'&&carried?.controlled&&!carried.paused&&!carried.blocked;
  const moving=transfer&&previous&&(!near(previous.progress,carried.progress)||!near(previous.lock,carried.lockProgress));
  const door=v.door>.0001&&v.door<.9999;
  const ambient=sim.active()===unit;
  // Simulated observer is at the active chassis in chase view, and at the Marine when walking.
  const isolation=inside?.71:vacuum&&!pilot?.035:pilot?.91:1;
  smooth(main.gain,isolation*rangeGain,now);
  smooth(weather.gain,ambient?inside?.53:1:0,now);
  // A paused modal stops stepping. Release sustained voices without a timer or a new context.
  main.gain.setTargetAtTime(0,now+.255,.11);weather.gain.setTargetAtTime(0,now+.255,.13);
  smooth(low.frequency,submerged?834:inside?1290:4220,now);
  if(pan){
   const yaw=s.seat?sim.body().yaw:s.player.yaw;
   const side=(dz*Math.sin(yaw)-dx*Math.cos(yaw))/Math.max(1,d);
   const failing=(v.systems.port-v.systems.starboard)*.0042;
   smooth(pan.pan,clamp((pilot?0:side*.86)+failing,-.9,.9),now);
  }

  const rpm=sat(ratio*.67+output*.52+launch*.43);
  const fault=signal.damage,beat=Math.sin(s.time*(18+22*rpm))*fault;
  const hz=(base+range*rpm)*(1+beat*.041+Math.sin(s.time*3.13)*.005);
  const push=on?(.35+.65*thrust)*(1-.32*fault+.13*beat):0;
  crank(hz,(m.ground?.179:.141)*push,now,.095);
  impeller(hz*harmonic*(1+.013*Math.sin(s.time*2.7)),push*(m.sky?.039:.027),now,.107);
  manifold(143+rpm*293+entry*114,push*(sky?.54:.38)+entry*.19,now);
  whine(band*(.52+rpm*.97)+launch*165,push*(sky?.43:.19)+fault*push*.16,now,.1);

  const hydraulics=moving?.244:gear?.18:door?.13:0;
  const jack=moving?carried.lift:gear?v.gear:v.door;
  const torch=!!sim.loader?.jet;
  valve(torch?2300:747+jack*678,hydraulics+(torch?.29:0)+(on?fault*.061:0),now,.037);
  const rolling=signal.rolling?sat(.15+ratio):0;
  const drag=rail?.23:water?.31:ground?wet?.29:.15:0;
  const contactHz=rail?kind==='maglev'?1510:340:wet?640+signal.puddle*1470:441;
  contact(contactHz*(.69+.67*ratio),rolling*drag+signal.slip*.19,now);
  const pressure=hangar?.29:sky?(.114+.38*ratio+.42*turbulence)*signal.air
   :water?submerged?.41:.25:rail?.18:ship?.081:.14+.19*signal.weather;
  air(submerged?133:hangar?276:182+ratio*320+bank*240,pressure+entry*.17,now);
  spray(submerged?546:1080+ratio*1160,submerged?.071:hangar?.014:signal.air*(.019+bank*.11+entry*.106+(wet?.044+.14*signal.puddle:0)*rolling),now);

  const beatIndex=m.shape==='loader'?Math.floor(Math.abs(v.rotor)*1.6):Math.floor(v.z/3.36);
  if(previous){
   if(previous.gear&&!gear&&v.systems.gear>6)latch(.82);
   if(previous.door&&!door)latch(.42);
   if(previous.on&&!on&&!v.lost)strike(727,.19,.53);
   if((kind==='tram'||kind==='loader')&&signal.rolling&&previous.beatIndex!==beatIndex&&now-lastClack>.083){
    lastClack=now;strike(791,.21,.128);strike(kind==='tram'?101:71,.22,.21,true);
   }
   if(!previous.wet&&wet&&ratio>.15)strike(submerged?421:signal.puddle?1820:545,.28,.41);
   if(previous.wet&&!previous.puddle&&signal.puddle&&ratio>.19)strike(2010,.23,.33);
   if(!previous.fault&&fault>.56)strike(2740,.17,.27);
  }
  previous={gear,door,on,wet,puddle:signal.puddle,fault:fault>.56,beatIndex,progress:carried?.progress,lock:carried?.lockProgress};
 }
 function dispose(){
  for(const src of [...lines,...bursts]){src.stop();src.disconnect();src.onended=null;sources.delete(src);}
  main.disconnect();weather.disconnect();low.disconnect();pan?.disconnect();lines.length=0;bursts.clear();
 }
 return {update,event,dispose};
}

export function createPatrolSound(audio,sim){
 const units=new Map(),sources=new Set();
 let disposed=false;
 const update=camera=>{
  if(disposed)return;
  const bench=audio.bench?.();
  if(!bench)return;
  for(const unit of ['main','apc']){
   if(!sim.s[unit])continue;
   const signal=sampleMotor(sim,unit);
   if(signal.held){units.get(unit)?.dispose();units.delete(unit);continue;}
   if(!units.has(unit))units.set(unit,machine(bench,signal,sources));
   units.get(unit).update(signal,sim,camera);
  }
 };
 return {update,event(e){
   if(disposed)return;
   units.get(e.unit??sim.active())?.event(e);
  },
  get voices(){return sources.size;},
  dispose(){disposed=true;for(const m of units.values())m.dispose();units.clear();sources.clear();}
 };
}
