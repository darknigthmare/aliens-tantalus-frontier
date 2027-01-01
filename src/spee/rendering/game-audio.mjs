import {armProfile} from '../core/armory.mjs';
import {createFieldWeatherAudio} from './field-weather-audio.mjs';
import {createWeaponAudio} from './weapon-audio.mjs';
// V192 — Sound of the 3D game, synthesised at run time. No sample, no recording.
export function createGameAudio(make=()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?new C():null;}){
 let c=null,out=null,busF=null,busA=null,busM=null,mix={fx:1,amb:1,music:.6},score=null,muffle=null,noise=null,volume=.7,bed=null,pos={x:0,z:0,yaw:0},last={};
 const ready=()=>c&&c.state!=='closed',score0={id:null,g:null,o:[]};
 function unlock(){if(!c){c=make();if(!c)return false;out=c.createGain();[busF,busA,busM]=[mix.fx,mix.amb,mix.music].map(v=>{const g=c.createGain();g.gain.value=v;g.connect(out);return g;});muffle=c.createBiquadFilter();muffle.type='lowpass';muffle.frequency.value=16000;const k=c.createDynamicsCompressor();out.connect(muffle);muffle.connect(k);k.connect(c.destination);out.gain.value=volume;const n=c.sampleRate*2;noise=c.createBuffer(1,n,c.sampleRate);const d=noise.getChannelData(0);let s=9177;for(let i=0;i<n;i++){s=(Math.imul(s,1103515245)+12345)>>>0;d[i]=s/2147483648-1;}}if(c.state==='suspended'&&!c.startRendering)c.resume();return true;}
 function route(at){if(!at)return busF;const dx=at.x-pos.x,dz=at.z-pos.z,d=Math.hypot(dx,dz),g=c.createGain();g.gain.value=1/(1+d*.16);let e=g;if(c.createStereoPanner){const p=c.createStereoPanner(),a=Math.atan2(dx,dz)-pos.yaw;p.pan.value=Math.max(-1,Math.min(1,-Math.sin(a)*.85));g.connect(p);e=p;}e.connect(busF);return g;}
 const tone=(f0,f1,dur,g,{type='sine',at=null,delay=0}={})=>{if(!ready())return;const n=c.currentTime+delay,o=c.createOscillator(),k=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+dur);k.gain.setValueAtTime(.0001,n);k.gain.linearRampToValueAtTime(g,n+.006);k.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(k);k.connect(route(at));o.start(n);o.stop(n+dur+.02);};
 const hiss=(freq,dur,g,{type='bandpass',q=1,to=freq,at=null,delay=0}={})=>{if(!ready())return;const n=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),k=c.createGain();s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,n);f.frequency.exponentialRampToValueAtTime(Math.max(30,to),n+dur);k.gain.setValueAtTime(g,n);k.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(f);f.connect(k);k.connect(route(at));s.start(n,(n*7.3)%1.5);s.stop(n+dur+.02);};
 const once=(id,gap,fn)=>{if(!ready())return;const n=c.currentTime;if(n-(last[id]??-9)<gap)return;last[id]=n;fn();};
 const bench=()=>ready()?{c,out,fx:busF,amb:busA,noise,get pos(){return pos;}}:null;
 return {
  unlock,weapons:createWeaponAudio(bench),weather:createFieldWeatherAudio(bench),get running(){return ready();},
  // For a place that makes its own sounds: the context, the two volumes of the player and the head.
  bench,setVolume(v){volume=v;if(out)out.gain.value=v;},setMix(m){mix={...mix,...m};if(busF){busF.gain.value=mix.fx;busA.gain.value=mix.amb;busM.gain.value=mix.music;}},
  // Score: a low bed that tightens with danger, and rare notes a semitone apart. Nothing is recorded; it is played as you play.
  tension(level){if(!ready()||mix.music<=0)return;const n=c.currentTime;if(!score){const g=c.createGain(),l=c.createBiquadFilter();g.gain.value=0;l.type='lowpass';l.frequency.value=160;l.connect(g);g.connect(busM);for(const [f,d] of [[36.7,0],[55,3],[55.4,-4],[73.4,2]]){const o=c.createOscillator(),k=c.createGain();o.type=f<40?'sine':'sawtooth';o.frequency.value=f;o.detune.value=d;k.gain.value=f<40?.5:.16;o.connect(k);k.connect(l);o.start();}score={g,l,next:n+2,level:0};}
   score.level+=(level-score.level)*.04;const v=score.level;score.g.gain.setTargetAtTime(level<0?0:.05+v*.13,n,.8);score.l.frequency.setTargetAtTime(120+v*v*760,n,.6);
   if(level>=0&&n>score.next){score.next=n+(v>.6?1.1:v>.25?3.2:7)+Math.random()*(v>.6?.5:5);const base=[146.8,155.6,220,233.1,293.7,311.1][Math.floor(Math.random()*6)]*(v>.6?.5:1),o=c.createOscillator(),k=c.createGain(),dur=v>.6?.5:3.4;o.type=v>.6?'triangle':'sine';o.frequency.value=base;o.frequency.setTargetAtTime(base*(v>.6?.97:1.004),n,1);k.gain.setValueAtTime(.0001,n);k.gain.linearRampToValueAtTime(v>.6?.14:.045,n+(v>.6?.02:.9));k.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(k);k.connect(busM);o.start(n);o.stop(n+dur+.1);}},listener(x,z,yaw){pos={x,z,yaw};},setMuffle(on){if(muffle)muffle.frequency.value=on?620:16000;},
  // Continuous bed: ventilation, wind or rain, reactor hum.
  ambience(kind){bed?.forEach(n=>{try{n.stop();}catch{/* already stopped */}});bed=null;if(!ready()||!kind)return;const b=[],loop=(f,q,g,type='bandpass')=>{const s=c.createBufferSource(),k=c.createGain(),l=c.createBiquadFilter();s.buffer=noise;s.loop=true;l.type=type;l.frequency.value=f;l.Q.value=q;k.gain.value=g;s.connect(l);l.connect(k);k.connect(busA);s.start();b.push(s);},hum=(f,g)=>{const o=c.createOscillator(),k=c.createGain();o.frequency.value=f;k.gain.value=g;o.connect(k);k.connect(busA);o.start();b.push(o);};
   if(kind==='ship'){hum(48,.05);hum(96.7,.018);loop(320,.6,.022);}else if(kind==='rain'){loop(2600,.4,.07);loop(260,.7,.05);}else if(kind==='wind'){loop(240,.8,.09);loop(700,1.6,.025);}else if(kind==='space'){hum(41,.045);}else{hum(39,.05);loop(180,.7,.035);}bed=b;},
  // V217 — One motor at a time, held as long as it turns: revolutions 0..1, load 0..1, `at` when it is heard from outside.
  motor(id,rev=0,load=0,at=null){if(!ready())return;const n=c.currentTime,m=score0;if(m.id!==id){if(m.g){m.g.gain.setTargetAtTime(0,n,.18);const old=m.o;setTimeout(()=>old.forEach(o=>{try{o.stop();}catch{/* already stopped */}}),900);}m.id=id;m.g=null;if(!id)return;m.g=c.createGain();m.g.gain.value=0;m.f=c.createBiquadFilter();m.f.type='lowpass';m.f.connect(m.g);m.g.connect(busF);const k=id==='skerry'?[['triangle',92],['sawtooth',184.6],['sine',553]]:id==='cairn'?[['sawtooth',36],['square',54.3],['sawtooth',72.4]]:[['sawtooth',26],['square',39.4],['sawtooth',51.7]];m.o=k.map(([t,f],i)=>{const o=c.createOscillator(),q=c.createGain();o.type=t;o.frequency.value=f;o.base=f;q.gain.value=[.5,.26,.12][i];o.connect(q);q.connect(m.f);o.start();return o;});const s=c.createBufferSource(),q=c.createGain();s.buffer=noise;s.loop=true;q.gain.value=.1;s.connect(q);q.connect(m.f);s.start();m.o.push(s);}
   if(!m.g)return;const d=at?1/(1+Math.hypot(at.x-pos.x,at.z-pos.z)*.16):.8;for(const o of m.o)if(o.base)o.frequency.setTargetAtTime(o.base*(1+rev*1.5),n,.12);m.f.frequency.setTargetAtTime((at?300:420)+rev*900+load*500,n,.12);m.g.gain.setTargetAtTime(d*(.1+rev*.09+load*.05),n,.1);},
  play(e,arg){
   const profile=armProfile(e);
   if(profile&&(!profile.legacy||arg?.noise<1)){
    const k=arg?.noise??1;
    if(profile.kind==='stream')return hiss(600,.19,.31*k,{to:350});
    if(['melee','shield','disc','arrow'].includes(profile.kind))return hiss(860,.14,.22,{to:175});
    if(profile.thermal||profile.family==='electric'||profile.base===318){
     tone(2100,180,.14,.18,{type:'sawtooth'});hiss(3800,.07,.18);return;
    }
    const length=profile.sniper?.31:profile.heavy?.18:.095;
    hiss(profile.short?1900:1200,length,.33*k,{to:350});tone(profile.short?310:174,52,length,.23*k,{type:'square'});return;
   }
   switch(e){
   case'magOut':case'magIn':case'magSeated':case'cycle':case'handle':{
    const p=armProfile(arg?.weapon),m=p?.feed==='tank'?.64:p?.short?1.32:p?.heavy?.78:1;
    const k=arg?.quiet?.42:1;
    hiss((e==='magSeated'?2400:e==='magOut'?1750:1300)*m,.065,.09*k,{to:480});
    tone(170*m,80*m,.035,.075*k);
    if(e==='magOut'&&arg?.drop){
     const t=Math.sqrt(2*(arg.height??1.13)/9.81);
     hiss(1900*m,.076,.125,{delay:t,at:arg});
     tone(320*m,100*m,.08,.102,{delay:t,at:arg});
     tone(460*m,172*m,.033,.036,{delay:t+.132,at:arg});
    }
    break;
   }
   case'ride_gun':hiss(820,.1,.42,{to:240});tone(170,58,.08,.32,{type:'square'});hiss(2600,.03,.12,{delay:.05});break;case'ride_door':hiss(520,.2,.26,{type:'lowpass',to:140,at:arg});tone(150,92,.12,.2,{type:'square',at:arg,delay:.16});hiss(1500,.05,.2,{at:arg,delay:.85});tone(110,60,.14,.26,{at:arg,delay:.86});break;case'ride_skid':once('skid',.2,()=>hiss(900,.26,.16,{to:500,q:2}));break;case'ride_pour':once('pour',.3,()=>{hiss(620,.34,.12,{q:3,to:900});tone(230,310,.2,.04);});break;case'ride_wrench':once('wrench',.34,()=>{for(let i=0;i<3;i++)hiss(2600,.018,.16,{delay:i*.06});tone(640,520,.04,.05,{type:'square',delay:.18});});break;case'ride_winch':once('winch',.22,()=>{tone(96,102,.24,.1,{type:'sawtooth'});hiss(1300,.2,.07,{q:3});});break;case'ride_can':hiss(1700,.04,.22,{at:arg});tone(240,170,.12,.16,{type:'triangle',at:arg});break;case'ride_crash':hiss(1400,.4,.4,{to:200});for(let i=0;i<4;i++)tone(900-i*130,500-i*60,.07,.1,{type:'square',delay:.05+i*.07});break;case'ride_hit':once('rhit',.08,()=>{hiss(1900,.06,.24,{to:700,at:arg});tone(520,210,.08,.14,{type:'square',at:arg});});break;
   case'm41a_pulse_rifle':hiss(1500,.09,.34,{to:420});tone(310,92,.07,.24,{type:'square'});tone(1180,520,.045,.1,{type:'sawtooth'});break;
   case'm56_smartgun':hiss(1100,.08,.36,{to:300});tone(220,70,.07,.28,{type:'square'});break;
   case'm37a2_shotgun':hiss(900,.32,.6,{type:'lowpass',to:160});tone(120,44,.22,.5);hiss(2400,.05,.16,{delay:.42});hiss(1800,.05,.16,{delay:.56});break;
   case'm240_incinerator':once('fire',.09,()=>hiss(520,.32,.26,{type:'lowpass',to:260}));break;
   case'm4a3_service_pistol':hiss(1700,.13,.36,{to:500});tone(240,80,.08,.26,{type:'square'});break;
   case'ally':once('ally',.05,()=>{hiss(1300,.08,.2,{to:420,at:arg});tone(290,90,.06,.12,{type:'square',at:arg});});break;
   case'enemyShot':hiss(1000,.1,.3,{to:300,at:arg});break;
   case'empty':tone(1900,1500,.025,.1,{type:'square'});break;
   case'armDrop':
    hiss(1980,.118,.089,{to:350});hiss(330,.12,.19,{type:'lowpass',to:188,delay:.39});
    hiss(1600,.054,.084,{to:970,delay:.425});break;
   case'brace':
    hiss(arg?.tight?940:580,.126,.094,{to:arg?.tight?405:1180});
    hiss(198,.052,.109,{type:'lowpass',to:87,delay:.135});break;
   case'reload':if(arg?.weapon){
    // Longer actions receive their sounds from the simulation markers. An
    // interrupted reload must not play an insertion from a delayed timer.
    hiss(1460,.095,arg.quiet?.035:.078,{to:510});
    if(armProfile(arg.weapon)?.feed==='belt')hiss(190,.17,.138,{type:'lowpass'});
    break;
   }
    hiss(2200,.05,.2);tone(700,300,.05,.12,{type:'square',delay:.1});hiss(1600,.06,.24,{delay:.9});tone(420,900,.05,.12,{type:'square',delay:1});break;
   case'm41ae2_heavy_rifle':hiss(1250,.1,.38,{to:340});tone(260,78,.08,.28,{type:'square'});tone(980,430,.045,.1,{type:'sawtooth'});break;
   case'm4ra_battle_rifle':hiss(1900,.16,.46,{to:420});tone(200,60,.1,.34,{type:'square'});break;
   case'm42a_scope_rifle':hiss(2300,.42,.62,{type:'lowpass',to:190});tone(150,38,.2,.5);hiss(1500,.06,.14,{delay:.5});break;
   case'm39_submachine_gun':hiss(2100,.06,.28,{to:700});tone(360,130,.05,.18,{type:'square'});break;
   case'nsg23_assault_rifle':hiss(1700,.08,.34,{to:460});tone(290,96,.06,.24,{type:'square'});break;
   case'vp70_pistol':hiss(1900,.1,.32,{to:620});tone(270,95,.07,.22,{type:'square'});break;
   case'dv303_bolt_gun':hiss(700,.14,.5,{type:'lowpass',to:120});tone(1400,180,.05,.2,{type:'square'});hiss(3200,.2,.14,{delay:.06});break;
   case'm83_sadar':case'rocket':hiss(600,.9,.7,{type:'lowpass',to:140});tone(110,40,.3,.45);hiss(2600,.5,.2,{delay:.05,to:700});break;
   case'grenadeLaunch':hiss(650,.13,.2,{type:'lowpass',to:160,at:arg});tone(140,46,.12,.32,{at:arg});break;
   case'blast':hiss(420,1.1,.9,{type:'lowpass',to:50,at:arg});tone(90,26,.8,.7,{at:arg});break;
   case'trackerPing':{
    const k=arg.interference??0;
    if(k)once('static',.28,()=>hiss(3700,.21,.115*k,{to:830}));
    if(arg.interval){
     const u=Math.min(1,Math.max(0,1-arg.interval/1300));
     const g=.148*(1-.5*k);
     tone(940+1150*u,895+1010*u,.076,g,{type:'triangle'});
     tone(560,185,.026,g*.44);
    }
    break;
   }
   case'fixtureSound':
    if(arg.mist)hiss(2100,.75,.115,{to:460,at:arg});
    else{tone(1480,750,.047,.069,{at:arg});hiss(1650,.081,.075,{at:arg});}
    break;
   case'ping':tone(1080+arg*900,1040+arg*860,.07,.16,{type:'triangle'});break;
   case'radio':hiss(1900,.064,.045,{to:1100});break;
   case'tick':tone(410,400,.03,.045,{type:'triangle'});break;
   case'step':hiss(420+(arg?180:0),.07,.09,{type:'lowpass',to:150});if(arg)tone(520,330,.05,.018,{type:'triangle'});break;
   case'door':hiss(900,.34,.13,{to:380,at:arg});tone(130,86,.3,.06,{type:'sawtooth',at:arg});break;
   case'lift':tone(70,96,1.2,.12,{type:'sawtooth'});break;
   case'liftMotor':once('lm',.17,()=>{const v=Math.min(1,Math.abs(arg)/3.6);tone(45+v*37,46+v*37,.28,.05+.055*v,{type:'triangle'});hiss(338+v*130,.28,.025+.018*v,{q:1.6});});break;
   case'liftStop':hiss(175,.43,.12,{type:'lowpass',to:62});tone(83,38,.22,.11,{type:'triangle'});break;
   case'liftChime':tone(829,829,.21,.067,{type:'sine'});tone(554,554,.46,.066,{type:'sine',delay:.13});break;
   case'screech':once('scr',.5,()=>{tone(1500,2600,.28,.12,{type:'sawtooth',at:arg});tone(2100,780,.5,.12,{type:'sawtooth',at:arg,delay:.1});hiss(3100,.5,.14,{to:1400,at:arg});});break;
   case'intercept':hiss(1580,.096,.082,{to:2310,q:2});hiss(1490,.05,.052,{delay:.17});break;
   case'suitCall':hiss(1600,.13,.06,{to:660,at:arg});break;
   case'flashCharge':hiss(2350,.13,.19,{to:900,at:arg});hiss(5300,.34,.036,{to:2750,at:arg});break;
   case'smokeCharge':hiss(2460,.16,.12,{to:970,at:arg});hiss(1280,1.27,.064,{to:500,at:arg,delay:.06});break;
   case'hissing':once('his',2.2,()=>hiss(4200,.7,.1,{to:2400,at:arg}));break;
   case'vent':hiss(620,.5,.24,{q:4,to:260,at:arg});tone(170,96,.4,.1,{type:'triangle',at:arg});break;
   case'hurt':tone(150,60,.18,.3);hiss(700,.12,.18);break;
   case'weld':once('weld',.12,()=>hiss(3200,.16,.13,{type:'highpass'}));break;
   case'flare':hiss(2600,.8,.15,{to:1500});break;
   case'panel':tone(1240,1240,.05,.09,{type:'square',at:arg});tone(1660,1660,.07,.08,{type:'square',at:arg,delay:.08});hiss(320,.12,.2,{type:'lowpass',to:120,at:arg,delay:.12});break;
   case'crank':once('crank',.16,()=>{hiss(2100,.03,.2,{at:arg});tone(210,150,.05,.12,{type:'square',at:arg});});break;
   case'jacked':tone(96,48,.4,.4,{at:arg});hiss(700,.4,.3,{to:160,at:arg});break;
   // Houses of the Earth: latch and hinge, leaf meeting its frame, rocker switch, door release, a handle that will not turn.
   case'eh_open':hiss(2300,.03,.18,{at:arg});tone(420,250,.05,.07,{type:'square',at:arg});tone(212,330,.42,.02,{type:'sawtooth',at:arg,delay:.12});tone(318,262,.34,.012,{type:'sawtooth',at:arg,delay:.3});hiss(480,.5,.05,{type:'lowpass',to:260,at:arg,delay:.1});break;
   case'eh_shut':tone(262,205,.36,.016,{type:'sawtooth',at:arg});tone(96,52,.16,.34,{at:arg,delay:.62});hiss(700,.12,.26,{type:'lowpass',to:160,at:arg,delay:.62});hiss(2500,.025,.18,{at:arg,delay:.7});break;
   case'eh_click':hiss(3100,.018,.2,{at:arg});tone(980,520,.025,.07,{type:'square',at:arg,delay:.008});break;
   case'eh_buzz':for(let i=0;i<3;i++)tone(1480,1480,.04,.05,{type:'square',at:arg,delay:i*.09});tone(118,116,.75,.09,{type:'sawtooth',at:arg,delay:.34});tone(236,232,.75,.035,{type:'square',at:arg,delay:.34});hiss(2100,.03,.2,{at:arg,delay:.36});break;
   case'eh_stuck':for(const q of [0,.13]){hiss(1900,.03,.16,{at:arg,delay:q});tone(180,120,.05,.12,{type:'square',at:arg,delay:q});}break;
   case'plate':hiss(1900,.03,.22,{at:arg});tone(330,210,.05,.12,{type:'square',at:arg,delay:.05});break;
   case'refuse':tone(190,170,.14,.12,{type:'square',at:arg});tone(150,140,.18,.12,{type:'square',at:arg,delay:.16});break;
   case'pod':tone(70,52,1.4,.16,{type:'sawtooth',at:arg});hiss(900,1.2,.16,{to:260,at:arg});for(let i=0;i<4;i++)tone(980,980,.06,.05,{at:arg,delay:1.3+i*.42});break;
   case'work_terminal':case'work_keypad':once('keys',.11,()=>{hiss(2700,.02,.12);tone(e==='work_keypad'?1480:900,e==='work_keypad'?1480:700,.03,.04,{type:'square'});});break;
   case'work_breaker':case'work_lever':once('pull',.3,()=>{tone(120,150,.26,.07,{type:'sawtooth'});hiss(1500,.05,.05);});break;
   case'work_wheel':once('turn',.42,()=>{tone(420,560,.36,.05,{type:'sawtooth'});hiss(2600,.4,.07,{to:1700});});break;
   case'work_case':once('latch',.36,()=>{hiss(2300,.03,.2);tone(560,300,.05,.09,{type:'square'});});break;
   case'work_probe':once('sweep',.5,()=>tone(700,1500,.42,.05,{type:'triangle'}));break;
   case'done_breaker':case'done_lever':tone(88,34,.35,.5,{at:arg});hiss(1300,.09,.4,{to:300,at:arg});tone(50,100,1.1,.1,{type:'sawtooth',at:arg,delay:.15});break;
   case'done_wheel':hiss(1900,1.1,.2,{to:420,at:arg});tone(140,70,.2,.2,{at:arg});break;
   case'done_case':hiss(1800,.08,.24,{at:arg});tone(300,170,.08,.16,{type:'square',at:arg});break;
   case'done_terminal':case'done_keypad':case'done_probe':for(let i=0;i<3;i++)tone(880+i*330,880+i*330,.06,.08,{type:'square',at:arg,delay:i*.08});break;
   case'done_seam':hiss(3400,.7,.16,{type:'highpass',at:arg});break;
   case'pant':hiss(900,.3,.03+.05*(arg??.5),{q:1.1,to:1500});hiss(700,.36,.03+.045*(arg??.5),{q:1.1,to:360,delay:.36});break;
   case'kit':hiss(2600,.16,.13,{to:900});tone(420,260,.04,.08,{type:'square',delay:.1});break;
   case'care_bandage':once('care',.42,()=>hiss(1700,.3,.07,{q:.8,to:900}));break;case'care_splint':once('care',.6,()=>{hiss(2100,.05,.14);tone(300,190,.05,.07,{type:'square',delay:.12});});break;case'care_gel':once('care',.2,()=>hiss(4200,.24,.08,{type:'highpass'}));break;case'care_injector':once('care',.5,()=>tone(1500,1500,.04,.04,{type:'square'}));break;
   case'jab':hiss(3400,.22,.2,{type:'highpass'});tone(210,90,.09,.18);tone(1320,1320,.08,.06,{delay:.3,type:'square'});break;case'buckle':hiss(2400,.03,.2);tone(620,300,.05,.1,{type:'square'});hiss(1800,.12,.1,{delay:.07});break;
   case'drag':once('drag',.55,()=>hiss(340,.5,.12,{type:'lowpass',to:190}));break;case'shower':hiss(2600,3,.16,{to:2100});hiss(700,3.2,.1,{type:'lowpass',to:400});break;
   case'ok':tone(660,660,.06,.09,{type:'triangle'});tone(990,990,.1,.09,{type:'triangle',delay:.07});break;
   case'ui':tone(540,520,.03,.06,{type:'triangle'});break;
   case'alarm':for(let i=0;i<3;i++){tone(520,520,.22,.09,{type:'square',delay:i*.5});tone(390,390,.22,.09,{type:'square',delay:i*.5+.24});}break;
   case'jet':once('jet',.16,()=>hiss(1900,.22,.05,{type:'highpass'}));break;
   case'breath':once('breath',arg?1.7:3.1,()=>{hiss(620,.85,.045,{q:1.2,to:980});setTimeout(()=>hiss(760,1,.036,{q:1.1,to:380}),arg?800:1400);});break;
   case'heart':once('heart',.85,()=>{tone(62,40,.12,.3);tone(56,36,.12,.22,{delay:.2});});break;
   case'egg':hiss(900,.7,.22,{q:3,to:300,at:arg});tone(120,64,.6,.12,{type:'sawtooth',at:arg});break;
   case'jump':tone(46,190,1.5,.4,{type:'sawtooth'});hiss(180,1.7,.5,{type:'lowpass',to:2600});tone(60,24,1.4,.6,{delay:1.5});hiss(900,1.2,.5,{type:'lowpass',to:60,delay:1.5});break;
   case'thud':tone(74,28,.5,.6);hiss(300,.5,.4,{type:'lowpass',to:70});break;
   case'engine':once('eng',.24,()=>hiss(260,.34,.2*(arg??1),{type:'lowpass',to:220}));break;
   default:}}
 };
}
