// A flight column in SI units. No rendering, random stream or wall clock.
import {noWeather,planetaryWeather,weatherSeconds} from './planet-weather.mjs';
const R=8.314462618,AU=149597870700;
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(lo,hi,x)=>{const u=clamp((x-lo)/(hi-lo));return u*u*(3-2*u);};
const finite=(x,d=0)=>Number.isFinite(x)?x:d;
export const AIR_LAYERS=Object.freeze(['troposphere','stratosphere','mesosphere','thermosphere','exosphere']);
const molecular={N2:28.014,O2:31.998,Ar:39.948,CO2:44.01,CH4:16.043,H2:2.016,He:4.003,CO:28.01,H2O:18.015,SO2:64.066};
const dryAir=.0289644;
const molecularMass=gases=>{
 let grams=0,n=0;
 for(const [k,q] of Object.entries(gases))if(molecular[k]&&q>0){grams+=molecular[k]*q;n+=q;}
 return n>0?grams/n*.001:dryAir;
};
function seedPhase(s){
 let code=0;
 for(const c of String(s))code=(code*131+c.charCodeAt(0))%65521;
 return code/65521*Math.PI*2;
}

// Colours are linear. Extinction coefficients are inverses of kilometres at sea level.
// The cloud decks and upper boundaries off Earth are SPEE approximations, not measured profiles.
const earth={T:288.15,mass:dryAir,bounds:[12,50,85,600],deck:[1.18,4.4],ice:[7.8,11.4],
 cloud:.57,ray:[.0058,.0135,.0331],mie:.0035,sky:[.29,.53,.98],haze:[.48,.68,.91],
 fog:5e-5,glow:1,aurora:1,moonlight:.012,wind:12,colour:[1,.986,.96]};
const dusty={...earth,T:210,mass:.04401,bounds:[35,65,100,200],deck:[9,17],ice:[52,75],
 cloud:.22,ray:[.00019,.00037,.00081],mie:.0052,sky:[.87,.49,.27],haze:[.77,.43,.28],
 fog:1.55e-5,glow:.17,aurora:0,wind:18,colour:[1,.73,.49],dust:1};
const acid={...earth,T:737,mass:.04345,bounds:[65,90,120,240],deck:[47,69],ice:[69.5,73],
 cloud:.96,ray:[.075,.125,.146],mie:.068,sky:[.98,.66,.28],haze:[.99,.65,.31],
 fog:.00062,glow:.26,aurora:0,wind:86,colour:[1,.86,.54],dust:.72};
const methane={...earth,T:94,mass:.02745,bounds:[42,310,490,1500],deck:[7,36],ice:[70,120],
 cloud:.62,ray:[.0055,.009,.013],mie:.024,sky:[.89,.51,.22],haze:[1,.65,.27],
 fog:.00016,glow:.26,aurora:0,wind:18,colour:[1,.72,.44],dust:.84};
const gas={...earth,T:165,mass:.0023,bounds:[40,300,450,1800],deck:[1.4,32],ice:[45,75],
 cloud:.93,ray:[.0017,.0034,.0061],mie:.0046,sky:[.82,.74,.58],haze:[.87,.75,.63],
 fog:.000086,glow:.64,aurora:1.2,wind:110,colour:[1,.84,.68],bands:1};
const frost={...methane,T:44,mass:.028,bounds:[5,28,90,550],deck:[.45,3.8],ice:[23,40],
 cloud:.11,ray:[.000047,.000138,.00035],mie:.000013,sky:[.26,.46,1],haze:[.42,.59,1],
 fog:.00000018,glow:.055,aurora:0,wind:4,colour:[.65,.78,1],dust:0};
// Fictional weather for the physical homage sites. Composition, density
// and terrain stay available to the flight instruments and to the EVA team.
const ash={...earth,sky:[.21,.32,.49],haze:[.48,.46,.48],cloud:.94,mie:.011,wind:39,fog:.00014};
const soot={...earth,sky:[.32,.19,.11],haze:[.46,.34,.24],cloud:.96,mie:.019,wind:20,fog:.00024,dust:.66};
const worlds={
 earth,mars:dusty,venus:acid,titan:methane,jupiter:gas,
 'lv-426':ash,lethe:ash,'fiorina-161':soot,'lv-410':soot,
 'lv-223':{...earth,dust:1,wind:58,sky:[.41,.4,.4],haze:[.5,.4,.34],cloud:.44,mie:.017,fog:.00028},
 'planet-4':{...earth,sky:[.37,.54,.73],haze:[.72,.8,.71],cloud:.82,fog:.0002},
 saturn:{...gas,T:134,wind:320,colour:[1,.9,.7],cloud:.84},
 uranus:{...gas,T:76,wind:160,colour:[.46,.92,.99],haze:[.38,.85,.96],sky:[.22,.71,.95]},
 neptune:{...gas,T:72,wind:340,colour:[.35,.61,1],haze:[.24,.42,.9],sky:[.16,.33,.79]},
 triton:frost,pluto:frost
};
const table=new WeakMap();
export function atmosphereProfile(body){
 if(!body||body.kind==='star')return null;
 const a=body.atmosphere;
 const pressure=finite(body.pressurePa,finite(a?.pressurePa));
 if(!(pressure>0&&body.radiusM>0))return null;
 if(table.has(body))return table.get(body);
 const known=Object.hasOwn(worlds,body.id);
 const pick=known?worlds[body.id]:body.kind==='gas'?gas:pressure<10?frost:
  a?.composition?.CO2>.7?(pressure<40000?dusty:acid):earth;
 const temperature=Math.max(16,finite(a?.temperatureK,pick.T));
 const mass=a?.molarMassKgMol>0?a.molarMassKgMol:a?.composition?molecularMass(a.composition):pick.mass;
 const g=body.gravity>0?body.gravity:9.80665;
 const scaleHeightM=a?.scaleHeightM>0?a.scaleHeightM:R*temperature/(mass*g);
 const stretch=known?1:clamp(scaleHeightM/8434,.18,4);
 const bands=q=>q.map(v=>v*stretch*1000);
 const correction=known?1:clamp(pressure/101325,.00025,3)/stretch;
 const trace=pressure<.01;
 const profile={...pick,trace,pressure,temperature,mass,g,scaleHeightM,radiusM:body.radiusM,
  opacity:trace?0:Math.min(1,Math.sqrt(pressure/80000)),
  seed:seedPhase(body.seed??body.id),bounds:bands(pick.bounds),deck:bands(pick.deck),ice:bands(pick.ice),
  ray:pick.ray.map(c=>c*correction),mie:pick.mie*correction,fog:pick.fog*correction,
  glow:pick.glow*Math.min(1,correction),aurora:pick.aurora*Math.min(1,correction),
  gamma:a?.composition?.CO2>.7?1.295:pick.bands?1.42:1.4};
 if(Object.isFrozen(body))table.set(body,profile);
 return profile;
}

// Piecewise hydrostatics. Lower Earth uses geopotential metres and the standard lapse rates.
// Temperatures aloft and on other worlds provide continuity for gameplay without a live weather feed.
const lapse=[[11000,-.0065],[20000,0],[32000,.001],[47000,.0028],[51000,0],[71000,-.0028],[84852,-.002]];
const high=[[86000,.3734,186.9,.02896],[100000,.032,195,.0284],[120000,.00254,360,.026],
 [150000,.000455,630,.023],[200000,.000084,850,.021],[250000,.0000255,942,.0191],
 [300000,.0000088,976,.0177],[400000,.00000145,996,.0163],[500000,.000000302,1000,.0144],
 [600000,8.2e-8,1000,.0116],[800000,1.2e-8,1000,.0063],[1000000,4e-9,1000,.004]];
function lowerEarth(p,h){
 let y=0,T=p.temperature,P=p.pressure;
 const top=Math.max(-5000,h)*p.radiusM/(p.radiusM+Math.max(-5000,h));
 for(const [end,rate] of lapse){
  const step=Math.min(end,top)-y,t=T+rate*step;
  P*=rate?Math.pow(T/t,p.g*p.mass/(R*rate)):Math.exp(-p.g*p.mass*step/(R*T));
  y=end;T=t;
  if(end>=top)break;
 }
 return [P,T,p.mass];
}
function column(p,h,id){
 if(id==='earth'){
  if(h<86000)return lowerEarth(p,h);
  const surface=lowerEarth(p,86000)[0];
  let prev=high[0];
  for(let i=1;i<high.length;i++){
   const next=high[i];
   if(h<=next[0]){
    const f=(h-prev[0])/(next[0]-prev[0]);
    return [surface*prev[1]/high[0][1]*Math.pow(next[1]/prev[1],f),mix(prev[2],next[2],f),mix(prev[3],next[3],f)];
   }
   prev=next;
  }
  return [surface*prev[1]/high[0][1]*Math.exp(-(h-prev[0])/280000),prev[2],prev[3]];
 }
 const h0=Math.max(-p.scaleHeightM,h),top=p.bounds[0],T=p.temperature;
 const drop=id==='venus'?.666:id==='titan'?.25:id==='mars'?.28:p.bands?.245:.195;
 const ratio=1-drop*Math.min(1,h0/top);
 const P=p.pressure*Math.pow(ratio,top/(p.scaleHeightM*drop));
 const delta=Math.max(0,h0-top),upper=Math.max(0,h0-p.bounds[2]);
 const expansion=1+2*ease(p.bounds[2],p.bounds[3],h0);
 const pressure=P*Math.exp(-(delta-upper+upper/Math.sqrt(expansion))/(p.scaleHeightM*ratio));
 return [pressure,T*ratio*expansion,p.mass];
}

const space={conditions:noWeather,layer:'vacuum',layerIndex:-1,density:0,pressurePa:0,temperatureK:0,windMps:0,
 mach:0,soundMps:0,heating:0,turbulence:0,dynamicPressurePa:0,cloud:0,weather:0,visibilityM:Infinity};
export function skyWeather(frame,p=atmosphereProfile(frame.body)){
 return planetaryWeather(frame,p).cover;
}
export function airState(frame){
 const {body}=frame,p=atmosphereProfile(body);
 if(!p)return {...space};
 const h=finite(frame.altitudeM,finite(frame.heightM)),s=Math.max(0,finite(frame.speedMps));
 const H=p.bounds,layerIndex=p.trace?4:h<H[0]?0:h<H[1]?1:h<H[2]?2:h<H[3]?3:4;
 const [pressurePa,temperatureK,mass]=column(p,h,body.id);
 const density=pressurePa*mass/(R*temperatureK),soundMps=Math.sqrt(p.gamma*R*temperatureK/mass);
 const conditions=planetaryWeather(frame,p);
 const {cover:weather,windMps,cloud}=conditions;
 const load=Math.sqrt(density/.00052)*(s/7200)**3*ease(900,2800,s);
 const heating=p.trace?0:ease(H[1]*.32,H[1]*.62,h)*(1-ease(H[2]*1.01,H[2]*(105/85),h))*(1-Math.exp(-1.17*load));
 const pressureScale=clamp(Math.sqrt(density/.85)),moving=ease(0,85,s+windMps);
 const wave=.5+.5*Math.sin(weatherSeconds(frame)*1.75+p.seed+h*.00098);
 const turbulence=clamp(pressureScale*(moving*(.028+weather*.086+cloud*.53+conditions.storm*.14)+.14*ease(50,280,Math.abs(finite(frame.verticalMps))))*(.7+.3*wave)+heating*.7);
 const fog=p.trace?0:p.fog*Math.exp(-Math.max(0,h)/(p.scaleHeightM*.7))*(.52+weather*.22+cloud*4.32*ease(.62,.95,weather))+conditions.extinction;
 return {conditions,layer:AIR_LAYERS[layerIndex],layerIndex,density,temperatureK,pressurePa,soundMps,
  mach:s/soundMps,dynamicPressurePa:.5*density*s*s,heating,turbulence,windMps,cloud,weather,
  visibilityM:fog>1e-10?3.912/fog:Infinity};
}

const encode=c=>Math.round(255*clamp(c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055));
const rgb=([r,g,b])=>encode(r)*65536+encode(g)*256+encode(b);
const white=[1,.977,.936];
const shade=(color,frame)=>frame.eclipse?.tint?color.map((x,i)=>x*frame.eclipse.tint[i]):color;
export const orbitLight=frame=>{
 const body=frame.body,power=frame.eclipse?.irradiance;
 if(power>0)return clamp(power**.265,.22,1.35);
 const distance=body?.solarDistanceM??(body?.parentId==='sun'?body?.orbitM:null);
 return distance>0?clamp((AU/distance)**.53,.22,1.35):1;
};
// The directional lamp follows the eye near the ground. In orbit the surface
// shader projects the eclipse onto its own fragments, independently of the eye.
export function surfaceExposure(frame){
 return mix(clamp(frame.sunFlux??1),1,clamp(frame.surfaceShadow?.weight??0));
}
export function terrainLighting(frame){
 const a=frame.air?.conditions&&!frame.weather?frame.air:airState(frame),p=atmosphereProfile(frame.body);
 if(!p||p.trace)return {sunColor:shade([...white],frame),hazeColor:[0,0,0],density:0};
 const h=Math.max(0,finite(frame.altitudeM)),cos=clamp(frame.sun?.y??.6,-1,1);
 const daylight=ease(-.15,.22,cos),air=Math.exp(-h/p.scaleHeightM);
 const warm=(1-ease(.015,.42,cos))*air,red=p.dust??0;
 const exposure=Math.sqrt(surfaceExposure(frame));
 const c=a.conditions,dust=c.phase==='dust'?c.precipitation:0;
 const hazeColor=p.haze.map((v,i)=>mix(mix(v,[1,.358,.142][i],warm*.79),[.82,.38,.155][i],dust*.76)*
  (.009+.485*daylight*exposure)*(1-.29*c.storm));
 const sunColor=white.map((v,i)=>mix(v,[1,.91-red*.324,.81-red*.47][i],air*.5)*mix(1,[1,.45,.185][i],warm));
 return {sunColor:shade(sunColor,frame),hazeColor:shade(hazeColor,frame),density:3.912/a.visibilityM};
}
export function skyLighting(frame){
 const p=atmosphereProfile(frame.body),exposure=surfaceExposure(frame),flux=orbitLight(frame)*exposure;
 if(!p||p.trace)return {sunColor:rgb(shade(white,frame)),sunPower:3.7*flux,skyColor:0x738399,groundColor:0x524a44,ambient:.031+.044*exposure};
 const h=Math.max(0,finite(frame.altitudeM)),cos=clamp(frame.sun?.y??.6,-1,1);
 const day=ease(-.11,.16,cos),distant=ease(p.bounds[0],p.bounds[2]*2,h);
 const {sunColor}=terrainLighting(frame);
 const c=frame.air?.conditions&&!frame.weather?frame.air.conditions:planetaryWeather(frame,p);
 const cloud=p.opacity*c.cover*(1-ease(c.baseM,c.topM,h));
 const direct=clamp(1-.48*cloud-.27*c.precipitation-.23*c.fog,.08,1);
 const strength=mix(day*direct,1,distant);
 // In overcast conditions the direct beam is weaker but the whole sky
 // contributes a softer fill. Keep shadow detail on the craft and nearby actors.
 const ambient=(.024+(.78+.76*cloud-.06*c.precipitation)*day*Math.sqrt(exposure))*(1-.91*distant)+.034;
 const sky=p.sky.map((v,i)=>mix(v,p.colour[i],.53*cloud));
 return {sunColor:rgb(sunColor),sunPower:3.85*flux*strength,
  skyColor:rgb(shade(sky,frame)),groundColor:rgb(shade(p.colour.map((v,i)=>v*[.54,.48,.41][i]),frame)),ambient};
}
