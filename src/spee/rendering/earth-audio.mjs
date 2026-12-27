// V225 — The sound of a real town: beds that follow the place, engines that pass with their Doppler shift, horns, trains, doors, birds.
// Synthesised at run time and played through the player's own volumes (`bench` of game-audio). No sample, no recording.
const SOUND=340,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Pitch of something moving at (vx,vz) seen from the listener, itself moving at (lx,lz): above 1 when it comes, below when it leaves.
export const doppler=(dx,dz,vx,vz,lx=0,lz=0)=>{const d=Math.hypot(dx,dz)||1,away=((vx-lx)*dx+(vz-lz)*dz)/d;return SOUND/(SOUND+clamp(away,-90,90));};
// Voices: base pitch, wave, share of rolling noise and its colour, loudness, how far it carries.
export const VOICES=Object.freeze({
 pod:{f:210,wave:'triangle',hum:.10,roll:.32,tone:900,gain:.55,near:7},saloon:{f:150,wave:'triangle',hum:.12,roll:.42,tone:780,gain:.7,near:8},van:{f:112,wave:'triangle',hum:.17,roll:.46,tone:620,gain:.8,near:9},bike:{f:290,wave:'sawtooth',hum:.07,roll:.2,tone:1250,gain:.6,near:7},
 hauler:{f:56,wave:'sawtooth',hum:.24,roll:.55,tone:430,gain:1.1,near:13},bus:{f:78,wave:'triangle',hum:.24,roll:.5,tone:480,gain:1,near:12},patrol:{f:132,wave:'sawtooth',hum:.1,roll:.42,tone:760,gain:.75,near:8},
 rail:{f:92,wave:'sawtooth',hum:.12,roll:1.1,tone:520,gain:1.5,near:20},transit:{f:128,wave:'triangle',hum:.15,roll:.75,tone:700,gain:1.1,near:14},guided:{f:236,wave:'triangle',hum:.14,roll:.34,tone:820,gain:.9,near:16},
 launch:{f:64,wave:'sawtooth',hum:.2,roll:.3,tone:420,gain:.8,near:14},ferry:{f:38,wave:'sawtooth',hum:.34,roll:.4,tone:300,gain:1.2,near:24},barge:{f:31,wave:'sawtooth',hum:.4,roll:.35,tone:240,gain:1.2,near:26},
 hopper:{f:118,wave:'sawtooth',hum:.12,roll:.9,tone:680,gain:1.3,near:60},lifter:{f:58,wave:'sawtooth',hum:.2,roll:1,tone:420,gain:1.4,near:70},liner:{f:74,wave:'sawtooth',hum:.13,roll:1.2,tone:560,gain:1.5,near:80}});
const HORNS={pod:[523,659],saloon:[415,523],van:[349,440],bike:[784,784],hauler:[139,175],bus:[233,294],patrol:[466,554]};
// What the surroundings should sound like now, 0 to 1 for each bed.
export function mixOf({cars=0,people=0,water=null,altitude=0,weather='clear',hour=12,indoor=false,shelter=false}){
 const wet=weather==='rain'?.75:weather==='storm'?1:0,night=hour<6||hour>21,out=indoor?.25:1;
 return{street:clamp(.12+cars/16,0,1)*(night?.6:1)*out,crowd:clamp(people/14,0,1)*out,water:water===null?0:clamp(1-water/60,0,1)*out,wind:clamp((altitude-500)/900,0,1)*.8*out+(weather==='storm'?.6:.1)*out,rain:wet*(indoor?.35:shelter?.7:1),gulls:water!==null&&water<60&&!night&&!wet&&altitude<200?1:0,birds:!night&&!wet&&cars<8?.6:0};
}
export function createEarthAudio(bench,zone,life,{line=()=>[],hour=12,weather='clear',voices=7}={}){
 let c=null,B=null,beds={},pool=[],clock=0,check=0,wait=4,last={},water=null;const seen=new Map(),kill=[],out={};
 const noiseSrc=()=>{const s=c.createBufferSource();s.buffer=B.noise;s.loop=true;s.loopStart=0;s.start(c.currentTime,Math.abs(Math.sin(kill.length*3.7))*1.6);kill.push(s);return s;},gain=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g;},filter=(type,f,q,to)=>{const k=c.createBiquadFilter();k.type=type;k.frequency.value=f;k.Q.value=q;k.connect(to);return k;},osc=(type,f,to)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);o.start();kill.push(o);return o;};
 const sway=(param,f,depth)=>{const g=c.createGain();g.gain.value=depth;g.connect(param);osc('sine',f,g);};
 function open(){B=bench();if(!B)return false;c=B.c;out.fx=gain(1,B.fx);out.amb=gain(1,B.amb);
  const bed=(name,build)=>{const g=gain(0,out.amb);build(g);beds[name]=g;};
  bed('street',g=>{noiseSrc().connect(filter('lowpass',210,.4,gain(.34,g)));const k=gain(.05,g);noiseSrc().connect(filter('bandpass',620,.7,k));sway(k.gain,.07,.03);osc('sine',49,gain(.03,g));});
  // A murmur: three bands of the voice, each breathing at its own pace; no word can be made out.
  bed('crowd',g=>{for(const [f,q,v,r] of [[310,3,.10,1.9],[540,4,.085,2.7],[1180,5,.035,3.4]]){const k=gain(v,g);noiseSrc().connect(filter('bandpass',f,q,k));sway(k.gain,r,v*.55);sway(k.gain,r*.37,v*.4);}});
  bed('water',g=>{const k=gain(.10,g);noiseSrc().connect(filter('lowpass',430,.6,k));sway(k.gain,.19,.07);const l=gain(.03,g);noiseSrc().connect(filter('bandpass',1500,1.2,l));sway(l.gain,.31,.028);});
  bed('wind',g=>{const k=gain(.13,g),f=filter('bandpass',330,.8,k);noiseSrc().connect(f);sway(f.frequency,.09,140);sway(k.gain,.13,.06);});
  bed('rain',g=>{noiseSrc().connect(filter('highpass',2300,.3,gain(.05,g)));noiseSrc().connect(filter('bandpass',900,.5,gain(.06,g)));});
  for(let i=0;i<voices;i++){const pan=c.createStereoPanner?c.createStereoPanner():null,to=pan??out.fx;pan?.connect(out.fx);const g=gain(0,to),lp=filter('lowpass',900,.5,g),hum=gain(0,lp),roll=gain(0,lp);const a=osc('triangle',100,hum),b=osc('triangle',150,hum);noiseSrc().connect(roll);pool.push({g,lp,hum,roll,a,b,pan,on:null,free:0});}
  return true;}
 // One short sound at a place.
 const at=(e,near,level)=>{const dx=e.x-B.pos.x,dz=e.z-B.pos.z,d=Math.hypot(dx,dz),g=c.createGain();g.gain.value=level*near/(near+d);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(-Math.sin(Math.atan2(dx,dz)-B.pos.yaw)*.85,-1,1);g.connect(p);p.connect(out.fx);}else g.connect(out.fx);return g;};
 const note=(to,f,dur,level,{type='square',delay=0,cut=1800,to2=f}={})=>{const n=c.currentTime+delay,o=c.createOscillator(),k=c.createGain(),l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.linearRampToValueAtTime(to2,n+dur);k.gain.setValueAtTime(.0001,n);k.gain.linearRampToValueAtTime(level,n+.025);k.gain.setValueAtTime(level,n+Math.max(.03,dur-.06));k.gain.linearRampToValueAtTime(.0001,n+dur);o.connect(l);l.connect(k);k.connect(to);o.start(n);o.stop(n+dur+.02);};
 const puff=(to,f,dur,level,{delay=0,end=f,q=.8}={})=>{const n=c.currentTime+delay,s=c.createBufferSource(),l=c.createBiquadFilter(),k=c.createGain();s.buffer=B.noise;l.type='bandpass';l.Q.value=q;l.frequency.setValueAtTime(f,n);l.frequency.exponentialRampToValueAtTime(end,n+dur);k.gain.setValueAtTime(.0001,n);k.gain.linearRampToValueAtTime(level,n+Math.min(.05,dur*.3));k.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(l);l.connect(k);k.connect(to);s.start(n,(n*5.1)%1.4);s.stop(n+dur+.02);};
 const rare=(id,gap)=>{if(clock-(last[id]??-99)<gap)return false;last[id]=clock;return true;};
 function event(e){
  if(e.type==='horn'&&rare('horn',.35)){const [a,b]=HORNS[e.kind]??HORNS.saloon,g=at(e,16,.16),long=e.kind==='hauler'||e.kind==='bus'?.7:.32;for(const f of [a,b])note(g,f,long,.5);if(e.kind==='patrol'||e.kind==='bike')for(const f of [a,b])note(g,f,.18,.5,{delay:.42});}
  else if(e.type==='trainHorn'&&rare('train',2)){const g=at(e,60,.2);for(const f of [277,349,415])note(g,f,1.1,.32,{type:'sawtooth',cut:1300});}
  else if(e.type==='doors'&&rare('doors',.8)){const g=at(e,18,.3);puff(g,2400,.5,.35,{end:900});puff(g,500,.9,.4,{delay:.35,end:260});note(g,880,.16,.1,{type:'sine',delay:.05});note(g,660,.22,.1,{type:'sine',delay:.24});}
  else if(e.type==='hit'){puff(at(e,8,.7),260,.25,.9,{end:90});}
 }
 const sources=()=>{const list=[];const add=(o,kind,x,y,z,v)=>{const d=Math.hypot(x-B.pos.x,z-B.pos.z,(y??0)-(B.y??y??0)),K=VOICES[kind]??VOICES.saloon;list.push({o,K,x,z,d,v,loud:K.gain*(K.near/(K.near+d))**1.35});};
  for(const q of life.cars.cars)add(q,q.type,q.x,q.y,q.z,Math.abs(q.v));for(const t of life.movers.trains){let n=null,bd=1e9;for(const q of t.cars??[t]){const d=Math.hypot(q.x-B.pos.x,q.z-B.pos.z);if(d<bd){bd=d;n=q;}}if(n)add(t,t.kind==='rail'?'rail':'transit',n.x,n.y,n.z,t.v);}
  for(const b of life.movers.ships)add(b,b.type,b.x,b.y,b.z,Math.max(2,b.v));for(const a of life.movers.air)add(a,a.type,a.x,a.y,a.z,a.v);
  line().forEach((q,i)=>{if(i%2===0)add(q,'guided',q.g.position.x,q.g.position.y,q.g.position.z,q.v);});return list.sort((a,b)=>b.loud-a.loud);};
 return{event,get ready(){return Boolean(c);},get voices(){return pool.filter(v=>v.on).length;},get beds(){return Object.fromEntries(Object.entries(beds).map(([k,g])=>[k,+g.gain.value.toFixed(3)]));},
  update(dt,player,{indoor=false}={}){
   if(!c&&!open())return;if(dt<=0)return;clock+=dt;const n=c.currentTime;B.y=player.y+1.6;for(const e of life.events)event(e);
   if((check-=dt)<=0){check=.5;water=null;for(let a=0;a<6.28;a+=.785)for(const d of [6,14,28,50])if((water===null||d<water)&&zone.wetAt(player.x+Math.sin(a)*d,player.z+Math.cos(a)*d))water=d;
    const near=life.cars.cars.reduce((s,q)=>{const d=Math.hypot(q.x-player.x,q.z-player.z);return s+(d<150?1-d/150:0);},0),folk=life.crowd.people.reduce((s,q)=>s+(Math.hypot(q.x-player.x,q.z-player.z)<32?1:0),0),m=mixOf({cars:near,people:folk,water,altitude:zone.altitude??0,weather,hour,indoor});for(const k in beds)beds[k].gain.setTargetAtTime(m[k],n,.9);out.mix=m;}
   if((wait-=dt)<=0&&out.mix){wait=3+(Math.abs(Math.sin(clock*12.9))*9);const a=clock*2.4,e={x:player.x+Math.sin(a)*40,z:player.z+Math.cos(a)*40};
    if(out.mix.gulls&&Math.sin(clock*7)>-.2){const g=at(e,30,.09);for(let i=0;i<3+Math.floor(clock)%3;i++)note(g,1500-i*60,.2,.3,{type:'triangle',delay:i*.3,to2:880,cut:3200});}
    else if(out.mix.birds>0&&out.mix.street<.5){const g=at(e,24,.05);for(let i=0;i<4;i++)note(g,2700+(i%2)*500,.07,.3,{type:'sine',delay:i*.13,to2:3300,cut:6000});}}
   // The loudest engines get a voice and keep it as long as they stay among the loudest.
   const list=sources(),keep=list.slice(0,pool.length).filter(s=>s.loud>.012),set=new Set(keep.map(s=>s.o)),lx=(player.x-(this.px??player.x))/dt,lz=(player.z-(this.pz??player.z))/dt;this.px=player.x;this.pz=player.z;
   for(const v of pool)if(v.on&&!set.has(v.on)){v.on=null;v.free=clock+.35;v.g.gain.setTargetAtTime(0,n,.08);}
   for(const s of keep){const was=seen.get(s.o),jump=was&&Math.hypot(s.x-was.x,s.z-was.z)>12;const vx=was&&!jump?(s.x-was.x)/dt:0,vz=was&&!jump?(s.z-was.z)/dt:0;let v=pool.find(q=>q.on===s.o);if(!v){v=pool.find(q=>!q.on&&q.free<=clock);if(!v)continue;v.on=s.o;v.a.type=s.K.wave;v.b.type='triangle';v.g.gain.cancelScheduledValues(n);}
    const rev=clamp(s.v/16,0,1.3),k=doppler(s.x-player.x,s.z-player.z,vx,vz,clamp(lx,-40,40),clamp(lz,-40,40)),f=s.K.f*(.62+rev*.62)*k,ang=Math.atan2(s.x-player.x,s.z-player.z)-B.pos.yaw,T=.06;
    v.a.frequency.setTargetAtTime(f,n,T);v.b.frequency.setTargetAtTime(f*1.503,n,T);v.hum.gain.setTargetAtTime(s.K.hum*(.45+rev*.5),n,T);v.roll.gain.setTargetAtTime(s.K.roll*rev*.42,n,T);v.lp.frequency.setTargetAtTime(clamp(s.K.tone*(.6+rev)*k*(18/(18+s.d*.35)),120,4000),n,T);v.g.gain.setTargetAtTime(s.loud*(indoor?.35:1)*1.1,n,.09);v.pan?.pan.setTargetAtTime(clamp(-Math.sin(ang)*Math.min(1,s.d/6)*.85,-1,1),n,T);}
   seen.clear();for(const s of list.slice(0,pool.length*3))seen.set(s.o,{x:s.x,z:s.z});},
  dispose(){if(!c)return;const n=c.currentTime;for(const g of [out.fx,out.amb])g.gain.setTargetAtTime(0,n,.12);const old=[...kill],a=out.fx,b=out.amb;setTimeout(()=>{for(const s of old)try{s.stop();s.disconnect();}catch{/* already stopped */}a.disconnect();b.disconnect();},700);c=null;pool=[];beds={};bench=()=>null;}};
}
