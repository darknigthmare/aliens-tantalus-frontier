// Mechanical sounds use the existing effects and ambience buses. Keep
// pressure noise outside, with a filtered transmission through the hull.
const sat=x=>Math.max(0,Math.min(1,x));
export function flightSoundProfile(frame,sim){
 const f=frame,a=f.air,v=sim.s.main,role=f.role;
 const cabin=role!=='marine',apc=sim.site?.state.apc;
 const d=sim.site?.nearby?.().vehicle?.distance??10000;
 const heard=role==='apc'?1:role==='marine'?1/(1+d*.24):.12;
 const axle=apc?.on&&sim.site?.cargo?.state.phase==='deployed'?heard*sat(.28+Math.abs(apc.speed)/15):0;
 const bay=f.hangar;
 // The cabin hears the mechanisms through a locked cradle or a coupling.
 // No hydraulic noise follows a released shuttle into the vacuum.
 const link=bay?.moving&&bay.lift<1;
 const slide=x=>4*x*(1-x);
 const winch=link?Math.max(slide(bay.lift),slide(bay.open)*.68,slide(bay.support)*.92):0;
 const edges=!!sim.site?.cargo?.state.controlled||v.gear>.002&&v.gear<.998;
 const push=f.moored?(f.traveling?.95:.085):f.airborne?.19+.81*sat(v.burn):0;
 const atmosphere=sat(a.density*1.17);
 const structural=sat(Math.sqrt((a.dynamicPressurePa??0)/35000)*.62+(a.turbulence??0)*.43);
 const wind=(cabin?.29:1)*atmosphere*sat(a.windMps/14);
 const rain=sat(a.conditions?.precipitation??0)*atmosphere*(cabin?.34:1);
 return {axle,push,wind,rain,edges,winch,structural,pressure:atmosphere,heat:sat(sim.s.thermal),
  pulse:f.traveling?.5+.5*Math.sin(Math.PI*sim.s.plan.elapsed/sim.s.plan.durationS):0,cabin};
}
function mixer({c,fx,amb,noise}){
 const nodes=[],set=(param,value,time=.14)=>{
  const t=c.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(value,t,time);
 };
 const channel=(filter,cut,q,bus)=>{
  const src=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();
  src.buffer=noise;src.loop=true;l.type=filter;l.frequency.value=cut;l.Q.value=q;
  g.gain.value=0;src.connect(l);l.connect(g);g.connect(bus);
  src.start(0,(nodes.length*.379)%noise.duration);
  nodes.push({src,l,g});
  return (hz,gain,k)=>{set(l.frequency,hz,k);set(g.gain,gain,k);};
 };
 const rumble=channel('lowpass',98,2.4,fx),turbine=channel('bandpass',188,6,fx),motor=channel('bandpass',83,3,fx);
 const hot=channel('bandpass',610,.83,fx),flow=channel('lowpass',440,.6,amb);
 const spray=channel('highpass',6300,.86,amb),hydraulic=channel('bandpass',1300,2.1,fx);
 function apply({axle,push,wind,rain,edges,winch,structural,heat,pulse,cabin}){
  rumble(90+97*push,.47*push+.22*axle+.73*structural+(cabin?.094:0));
  turbine(140+445*push+55*pulse,.077*push+.063*pulse,.25);
  motor(90+190*axle+100*winch,.21*axle+.28*winch,.095);
  hot(330+2100*heat,.115*heat+.17*structural);
  flow(220+640*wind+510*structural,.32*wind+.093*structural);
  spray(5100-2360*rain,.036*rain);
  hydraulic(1180-480*winch,(edges?.096:0)+.123*winch,.07);
 }
 function dispose(){for(const {src,l,g} of nodes){src.stop();src.disconnect();l.disconnect();g.disconnect();}nodes.length=0;}
 return {apply,dispose};
}
export function createFlightSound(audio){
 let engine=null;
 const events={undock:'ride_door',dock:'ride_door',attached:'ride_door',gear:'ride_door',seat:'ride_door',
  cleared:'ok',landing:'thud',landed:'thud',hardLanding:'thud',collision:'thud',crash:'blast',loading:'ride_door',
  secured:'ok',deployed:'ok',mountShot:'ride_gun',landmark:'panel',retrieved:'ok',supplied:'ok',fold:'done_lever',
  transfer:'done_lever',approach:'panel',ascent:'panel',manual:'tick',assist:'tick',beacon:'ok',sample:'ok'};
 function event(e){
  const cue=events[e.key];if(cue)audio.play(cue);
 }
 function update(f,sim){
  if(!engine){const q=audio.bench?.();if(!q)return;engine=mixer(q);}
  engine.apply(flightSoundProfile(f,sim));
 }
 function dispose(){engine?.dispose();engine=null;}
 return {event,update,dispose};
}
