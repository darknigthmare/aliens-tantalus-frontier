// The physical weather field is evaluated at a geographic point and a simulation
// date. No RNG state, local clock, frame integration, DOM or draw settings.
import {terrainProfile,terrainSample} from './planet-terrain.mjs';

const tau=2*Math.PI,reference=5787979200; // 2183-06-01 00:00 UTC, seconds after J2000
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const finite=(v,fallback=0)=>Number.isFinite(v)?v:fallback;
export const weatherSeconds=f=>Number.isFinite(f.stamp)?f.stamp-reference:finite(f.time);
export const noWeather=Object.freeze({kind:'clear',groundKind:'clear',phase:null,biome:'vacuum',cover:0,
 precipitation:0,storm:0,fog:0,wetness:0,frost:0,baseM:0,topM:0,groundM:0,gustMps:0,windMps:0,
 wind:Object.freeze({x:0,y:0,z:0}),cloud:0,extinction:0});

// The slow conveyor is a rotation of the sphere. The second angle evolves a
// frontal wave instead of translating a repeating 2D weather map. Mirrored by climate() in sky-scattering.
export function weatherPhase(p,t){
 const spin=t*p.wind*.72/p.radiusM;
 const front=p.seed+t*(.000059+.0000023*Math.min(36,p.wind));
 return {spin:spin%tau,front:front%tau};
}
export function broadCover(p,x,y,z,phase){
 const a=phase.spin,w=phase.front;
 const u=Math.cos(a)*x-Math.sin(a)*z,v=Math.sin(a)*x+Math.cos(a)*z;
 const curl=Math.sin(9*u+12*y-5*v+w);
 return clamp(p.cloud+.145*Math.sin(13*u-6*y+8*v+4*w)+.096*Math.cos(17*y-3*v+2*w)
  +.124*Math.sin(31*u+47*y-38*v+curl*2.35+3*w));
}

function surface(frame,p,x,y,z,c,lon){
 const body=frame.body,q=terrainProfile(body),hit={};
 const h=terrainSample(body,q,x,y,z,hit);
 const ground=finite(frame.groundM,h);
 const arid=smooth(.14,.37,Math.abs(y))*(1-smooth(.5,.71,Math.abs(y)));
 const high=smooth(.12,.43,ground/p.scaleHeightM);
 const polar=smooth(.79,.98,Math.abs(y));
 const inert=p.bands||p.trace||p.pressure<10;
 // Sample the air arriving from the west over slopes and coastlines. At a pole
 // the samples converge to the central one, independent of longitude.
 let rise=0,moisture=0;
 if(!inert){
  const wx=-Math.cos(lon),wz=Math.sin(lon),out={};
  const d=Math.min(.036,Math.max(2000,p.scaleHeightM*1.95)/p.radiusM)*c;
  let swell=0;
  for(const [k,part] of [[.27,.33],[1,.42],[3.3,.25]]){
   const cos=Math.cos(d*k),sin=Math.sin(d*k);
   const nearby=terrainSample(body,q,x*cos+wx*sin,y*cos,z*cos+wz*sin,out);
   swell+=part*nearby;
   moisture+=part*out.water;
  }
  rise=clamp((ground-swell)/Math.max(450,p.scaleHeightM*.18),-1,1)*c;
 }
 const marine=.46*hit.water+.54*moisture;
 const humid=clamp(.65+.25*marine-.35*arid+.15*rise-.26*polar-.14*high);
 const id=body.id;
 const sulfur=id==='venus'||body.climate==='soot'||(p.temperature>485&&body.atmosphere?.composition?.SO2>0);
 const biome=p.bands?'gas':id==='titan'?'methane':sulfur?'acid':
  id==='mars'||p.dust===1?'dust':q.ice||polar>.7||p.temperature<196?'ice':
  hit.water?'ocean':high>.48?'alpine':humid<.445?'arid':humid>.66?'humid':'temperate';
 return {ground,biome,marine,arid,high,rise,humid};
}

function localWeather(p,x,y,z,time,land,forced){
 const phase=weatherPhase(p,time),front=broadCover(p,x,y,z,phase);
 // A second system crosses a surface site over minutes. Its ECEF arguments
 // are continuous across both longitude seam and poles.
 const curl=Math.sin(142*x-83*y+89*z+phase.front*4);
 const line=.12*Math.sin(281*x-153*y-241*z+curl*1.68+phase.front*11);
 const wet=land.biome==='methane'?.49:land.humid;
 const cloud=p.bands?front+.12*line:front+line+.23*(wet-.64)+.132*land.rise-.084*land.arid;
 const cover=clamp(finite(forced?.cover,cloud)+.24*finite(forced?.storm));
 const storm=clamp(finite(forced?.storm,smooth(.74,.97,cover+.31*line+.091*land.rise)));
 const shower=smooth(.59,.87,cover+.22*(wet-.62)+.047*land.rise);
 const precipitation=clamp(finite(forced?.precipitation,shower*(.64+.36*storm)));
 return {front,cover,storm,precipitation};
}
export function planetaryWeather(frame,p){
 if(!p||p.trace)return noWeather;
 const latitude=clamp(finite(frame.lat),-Math.PI/2,Math.PI/2),lon=finite(frame.lon);
 const c=Math.abs(latitude)===Math.PI/2?0:Math.cos(latitude);
 const x=c*Math.sin(lon),y=Math.sin(latitude),z=c*Math.cos(lon);
 const t=weatherSeconds(frame),h=finite(frame.altitudeM,finite(frame.heightM));
 const relief=surface(frame,p,x,y,z,c,lon),{ground,biome,rise,humid,high}=relief;
 const local=localWeather(p,x,y,z,t,relief,frame.weather);
 const {cover,front}=local;
 const dry=biome==='dust',acid=biome==='acid',liquid=biome==='methane',cold=biome==='ice';
 const fixed=Number.isFinite(frame.weather?.cover)||p.bands||acid||dry;
 const above=Math.max(0,h-ground);
 const daily=frame.body.id==='earth'?86400:Math.abs(frame.body.rotationS??86400);
 const daylight=-Math.cos(lon+tau*t/daily)*c;
 const temperatureK=p.temperature+(liquid||acid||p.bands?0:11-35*y*y+4*daylight-6.1*ground*.001);
 const water=!dry&&!acid&&!liquid&&!p.bands&&p.pressure>18000&&temperatureK<355;
 // An idealised acid veil evaporates aloft on Venus. A dry CO2 world raises
 // dust, and Titan has hydrocarbon showers. No liquid precipitation in vacuum.
 const phase=dry?'dust':acid?'acid':liquid?'methane':water?(cold||temperatureK<274?'snow':'rain'):null;
 const dustFront=dry?clamp(finite(frame.weather?.storm,
  smooth(.36,.67,front+.16*Math.sin(183*x-122*y+153*z+p.seed+t*.0007)))):0;
 const storm=Math.max(local.storm,dustFront);
 const baseM=fixed?p.deck[0]:p.deck[0]*(1.39-.79*cover)+Math.max(0,ground)*.29;
 const topM=fixed?p.deck[1]:Math.max(baseM+p.scaleHeightM*.12,p.deck[1]*(.77+.32*cover+.28*storm));
 const depth=topM-baseM;
 const cloud=p.opacity*cover*smooth(baseM,baseM+depth*.22,h)*(1-smooth(topM-depth*.37,topM,h));
 const precipitationGround=phase==='dust'?dustFront:!phase||acid?0:local.precipitation;
 const shower=acid?local.precipitation*smooth(.65*baseM,.94*baseM,h):precipitationGround;
 const precipitation=shower*(1-smooth(baseM,baseM+.57*depth,h));
 // The surface remains wet after a front has passed. Integrating a handful of
 // previous dates makes a cold reload or a time jump independent of frame rate.
 let wetness=0;
 if(water||liquid){
  wetness=.46*precipitationGround;
  for(const [seconds,part] of [[420,.26],[1170,.18],[2700,.10]])
   wetness+=part*localWeather(p,x,y,z,t-seconds,relief,frame.weather).precipitation;
 }
 const frost=water?wetness*(cold?1:1-smooth(271,276,temperatureK)):0;
 const valley=clamp(.62-.58*rise-.31*high);
 const dew=clamp((1-daylight)*.55)*humid*valley;
 const groundFog=clamp(finite(frame.weather?.fog,
  dry?.84*dustFront:acid?.35:liquid?.29+cover*.18:water?
   .62*smooth(.23,.56,dew)*smooth(.29,.83,cover+.26*wetness)+.38*precipitationGround:0));
 const fog=groundFog*Math.exp(-above/Math.max(38,(dry?.28:acid?.63:.04)*p.scaleHeightM))*
  (1-smooth(baseM,topM,h));
 const windFade=1-smooth(p.bounds[1],p.bounds[2],h);
 const gust=.5+.3*Math.sin(t*.19+2*p.seed+73*x+42*z)+.2*Math.sin(t*.67+12*y-31*x);
 const zonal=1-.31*high-.18*rise+.16*relief.marine;
 const wind=p.wind*(.37+.49*cover+.63*storm)*(.48+.52*smooth(0,p.deck[0],h))*windFade;
 const speed=wind*(.82+.36*gust)*clamp(zonal,.57,1.3);
 const right=.49*Math.sin(13*y+7*x-21*z+p.seed+t*.00042)+.11*Math.sin(t*.011+19*z);
 const air={x:-Math.cos(right)*speed,y:clamp(rise,-.43,.57)*speed*.42,z:Math.sin(right)*speed};
 const windMps=Math.hypot(air.x,air.y,air.z);
 const gustMps=Math.max(windMps,wind*(1.17+.54*storm)*zonal);
 const cloudLayer=h<topM?cover:0;
 const kind=precipitation>.032?phase:storm>.62&&h<topM?'storm':fog>.23?'fog':cloudLayer>.45?'cloud':'clear';
 const groundKind=precipitationGround>.032?phase:storm>.62?'storm':groundFog>.23?'fog':cover>.45?'cloud':'clear';
 const extinction=3.912*(fog*fog/(dry?160:196)+precipitation**1.5/(dry?400:phase==='snow'?740:1590));
 return {kind,groundKind,phase,biome,cover,front,storm,precipitation,fog,wetness,frost,wind:air,windMps,gustMps,
  cloud,extinction,groundM:ground,baseM,topM,temperatureK};
}
