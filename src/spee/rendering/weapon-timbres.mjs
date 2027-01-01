// Original pressure, metal and fluid transients for the Web Audio mixer.
// One mono buffer per material or mechanism. A finish inherits the same body.
export const SAMPLE_RATE=32000;
const ms=SAMPLE_RATE/1000,TAU=Math.PI*2;
const low=hz=>1-Math.exp(-TAU*Math.min(14100,hz)/SAMPLE_RATE);

// Pressure peak, useful tail in ms, initial noise band, upper partial.
const reports={
 pulse:[324,115,4750,.64],rifle:[226,163,3620,.37],heavy:[156,224,2940,.52],
 pistol:[353,96,5770,.32],revolver:[196,215,5660,.23],smg:[392,78,4500,.49],
 burst:[287,108,3920,.38],sniper:[139,316,6320,.2],shotgun:[118,287,3890,.16],
 flechette:[418,124,6830,.23],smart:[163,149,3130,.72],rotary:[196,115,2740,.82],
 sentry:[234,123,3380,.56]
};

// All times below are milliseconds. Pressures fall with frequency, separate
// coloured-noise grains provide a crack, air movement or metal chatter.
function synth(key){
 const data=new Float32Array(SAMPLE_RATE);
 let size=0,seed=3519;
 for(const ch of key)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
 function layer(start,life,attack,fn,decay=6.9){
  const at=Math.max(0,Math.round(start*ms)),len=Math.min(Math.round(ms*life),data.length-at);
  const up=1/Math.max(1,attack*ms),release=Math.exp(-decay/len);
  let v=1;
  for(let i=0;i<len;i++){
   data[at+i]+=fn()*v*Math.min(1,i*up,(len-i)/32);
   v*=release;
  }
  size=Math.max(size,at+len);
 }
 function hit(t,hz,end,life,g,edge=.12){
  let angle=0,step=TAU*hz/SAMPLE_RATE;
  const drop=Math.pow(end/hz,1/(ms*life));
  layer(t,life,.45,()=>{
   angle+=step;step*=drop;
   return g*(Math.sin(angle)+edge*Math.sin(angle*2.71));
  },5.2);
 }
 function air(t,hz,end,life,g,attack=.43){
  let a=low(hz),b=low(hz*.16),x=0,y=0;
  const step=Math.pow(low(end)/a,1/(ms*life)),slow=Math.pow(low(end*.16)/b,1/(ms*life));
  layer(t,life,attack,()=>{
   x+=a*(random()-x);y+=b*(x-y);a*=step;b*=slow;
   return g*(x-y);
  },4.97);
 }
 function tick(t,hz=2100,g=.3){
  air(t,hz*2.16,hz*.51,30,g);
  hit(t,hz,hz*.63,26,g*.45,.45);
  hit(t+.72,hz*.22,hz*.13,49,g*.6);
 }
 function grains(t,n,space,hz,g){
  for(let j=0;j<n;j++)tick(t+(j+.21*random())*space+2,hz*(1+.36*random()),g*(1-j/(n+1)));
 }
 return {air,hit,tick,grains,random,data,finish(){
  const out=data.subarray(0,size);
  for(let i=0;i<size;i++)out[i]=Math.tanh(out[i]*1.18)*.89;
  return out;
 }};
}

function report(key,{air,hit,tick,grains}){
 const [body,tail,crack,edge]=reports[key];
 const low=key==='smart'||key==='heavy'||key==='shotgun';
 air(0,crack,1710,35,1.18);
 air(2,low?1650:2250,180,tail*1.35,1.8);
 hit(.24,body,body*.21,tail,key==='pulse'?.54:.74,edge);
 hit(1.7,body*.61,39,tail*1.38,.49);
 tick(tail*.39,1930,.16);
 switch(key){
  case 'pulse':
   hit(0,1710,663,73,.51,.61);hit(7,918,287,88,.43,.42);
   air(9,4620,1460,97,.77);
   tick(31,2260,.26);break;
  case 'smart':
   hit(2,103,41,187,.68,.46);air(13,884,147,172,1.67);
   tick(18,1190,.38);tick(44,1760,.34);grains(44,3,14,1380,.2);break;
  case 'shotgun':air(4,6180,470,158,1.24);grains(16,6,9,1470,.32);break;
  case 'sniper':hit(1,932,105,159,.29);air(33,1390,95,388,1.06,5);break;
  case 'flechette':grains(2,4,5,2970,.32);hit(13,2950,386,98,.24);break;
  case 'rotary':grains(12,3,14,804,.44);break;
  case 'sentry':hit(0,735,140,109,.44,.55);break;
  case 'revolver':tick(3,2560,.39);air(22,2700,610,174,.87);break;
  case 'burst':hit(2,930,277,49,.31);break;
 }
}

function launch(key,s){
 const {air,hit,tick,grains}=s;
 if(reports[key])return report(key,s);
 switch(key){
  case 'roof':
   report('heavy',s);hit(0,118,30,313,.91,.33);air(4,1560,155,350,2.1);
   tick(55,711,.51);tick(119,1340,.32);break;
  case 'nose':
   report('sentry',s);hit(0,147,67,161,.41,.38);air(8,2670,561,195,1.08);tick(58,856,.36);break;
  case 'rocket':
   hit(0,127,33,401,.9);air(0,2540,480,400,1.65);air(23,920,191,687,2.4,22);break;
  case 'launcher':hit(0,178,42,225,.93,.29);air(2,1840,260,184,1.34);tick(65,1110,.34);break;
  case 'gel':hit(0,313,72,177,.58);air(4,2810,380,302,1.19);grains(29,6,23,685,.27);break;
  case 'thrown':tick(0,2910,.26);air(8,1570,460,216,.7,24);tick(48,1430,.21);break;
  case 'mine':tick(0,960,.37);tick(19,2580,.25);air(9,2290,570,143,.71,14);break;
  case 'flame':tick(0,1930,.28);air(3,3490,510,293,1.15);air(14,681,359,364,1.77,14);break;
  case 'torch':air(0,7650,3140,271,.58);hit(6,1250,670,77,.23);grains(0,4,32,2710,.12);break;
  case 'laser':hit(0,3490,548,85,.33,.31);air(0,7790,1120,139,.56);hit(9,1150,172,143,.33);break;
  case 'hel':hit(0,1390,339,218,.36,.63);air(2,7850,977,216,.84);hit(2,318,40,265,.56);break;
  case 'plasma':hit(0,994,116,166,.56,.58);hit(6,269,68,226,.48);air(0,2140,650,245,1.19);break;
  case 'zvezda':hit(0,1724,195,90,.5,.75);hit(10,537,112,123,.36);air(4,3890,614,141,.81);break;
  case 'caster':hit(3,1260,93,271,.43,.48);hit(2,142,58,306,.66);air(0,6250,308,280,1.06);break;
  case 'electric':grains(0,7,18,1680,.47);air(0,5110,1820,209,.96);hit(0,618,92,155,.36,.86);break;
  case 'directed':hit(1,355,51,255,.82,.59);hit(8,620,1654,167,.18);air(0,5410,324,218,1.07);break;
  case 'rail':hit(0,2380,115,134,.42,.46);report('sniper',s);grains(30,4,12,3080,.21);break;
  case 'sonic':hit(0,421,54,211,.62,.49);air(1,1050,89,255,1.31);hit(35,90,35,199,.39);break;
  case 'net':air(0,2860,351,229,1.31);tick(0,835,.36);grains(15,4,16,1280,.27);break;
  case 'arrow':air(3,3890,880,133,.78);hit(0,397,153,161,.35,.55);tick(5,1905,.19);break;
  case 'harpoon':tick(0,960,.5);air(0,2240,290,271,1.1);grains(31,8,11,1490,.21);break;
  case 'nail':hit(1,816,112,91,.51);tick(0,2140,.62);air(7,4230,1780,242,.85);break;
  case 'disc':hit(0,496,1740,221,.24,.63);air(0,2610,480,245,1.1,14);tick(15,1950,.18);break;
  case 'acid':air(0,3300,1020,216,.84);grains(10,8,17,935,.22);break;
  case 'chemical':air(0,4900,3800,290,.57);air(6,1290,418,287,.69);tick(0,970,.19);break;
  case 'cryo':air(0,6220,2950,196,.66);hit(9,2850,620,123,.15);grains(28,5,17,3090,.17);break;
  case 'melee':air(0,2030,249,248,.97,37);air(7,671,330,210,.67,43);break;
  case 'stun':air(0,1840,406,179,.99,22);hit(6,670,193,111,.23,.7);grains(22,5,12,2110,.31);break;
  case 'shield':air(0,1330,290,225,1.16,18);hit(31,315,120,213,.38,.53);tick(36,1340,.19);break;
  default:throw Error('Missing launch sound '+key);
 }
}

function burst(key,{hit,air,tick,grains,random}){
 switch(key){
  case 'plate':tick(0,2030,.58);hit(0,1640,1510,286,.32,.49);hit(1,438,431,214,.39);break;
  case 'metal':tick(0,1840,.56);hit(3,2150,831,136,.24,.46);air(1,4670,810,116,.86);break;
  case 'rock':hit(1,316,106,133,.4);air(0,4250,460,173,1.08);grains(21,6,23,1510,.19);break;
  case 'soil':air(0,2060,274,169,.96);air(3,528,168,173,1.52);grains(21,4,12,861,.11);break;
  case 'water':air(0,2370,790,230,1.2);hit(8,314,79,98,.37);grains(30,8,19,1610,.12);break;
  case 'cloth':hit(0,264,75,136,.57);air(0,3020,371,125,.8);air(5,720,153,148,1.12);break;
  case 'resin':hit(0,632,134,116,.27);air(2,2380,613,191,.74);grains(5,6,19,890,.23);break;
  case 'chitin':tick(0,1190,.31);hit(1,366,66,119,.46);grains(0,4,11,1660,.32);air(6,2340,779,163,.91);break;
  case 'synthetic':tick(0,1680,.47);air(2,2530,690,158,1.09);hit(6,945,164,103,.38,.42);break;
  case 'arc':grains(0,5,21,2320,.32);hit(1,813,146,131,.33,.79);air(0,5430,2190,156,.72);break;
  case 'bounce':tick(0,2540,.48);hit(6,1264,405,188,.27);air(3,3290,870,123,.56);break;
  case 'contain':air(0,3900,1070,365,.69);grains(10,8,28,1860,.1);break;
  case 'freeze':grains(0,9,25,3080,.26);air(5,4970,1740,371,.6);break;
  case 'sizzle':air(7,4350,2790,457,.56);grains(0,12,29,2770,.15);break;
  case 'blast':case 'incendiary':case 'pulse':
   hit(0,144,26,552,1.09,.27);hit(4,73,28,756,.98);air(0,6570,182,242,1.7);
   air(3,1920,76,955,2.52);air(27,630,74,922,3.18,62);grains(124,9,44,1510,.23);
   if(key==='incendiary')air(54,3740,551,879,1.43,70);
   if(key==='pulse')hit(21,1130,52,401,.64,.66);
   break;
  case 'flash':air(0,8120,720,392,1.5);hit(5,205,72,177,.79,.42);air(54,5710,1670,612,.43);break;
  case 'emp':case 'shock':
   hit(1,247,42,526,.91,.29);air(0,4530,646,274,1.06);
   hit(3,2040,129,306,.48,.68);grains(16,12,key==='emp'?38:17,1890,.38);
   if(key==='emp')air(23,5710,810,736,.86,39);
   break;
  case 'sonic':hit(0,262,34,425,.87,.45);hit(28,114,42,374,.68);air(0,1890,130,352,1.21);break;
  case 'corridor':case 'hangar':{
   const large=key==='hangar';
   air(0,large?1620:2440,190,large?834:384,1.05,9);
   air(18,667,165,large?881:413,1.42,8);
   for(let j=0;j<7;j++){
    const t=j*(large?32:17)+5+random()*4;
    air(t,2180,390,92,.46/(1+.24*j));hit(t,192,64,115,.26/(1+.38*j));
   }
   break;
  }
  default:throw Error('Missing impact sound '+key);
 }
}

function handle(key,{hit,air,tick,grains}){
 switch(key){
  case 'toggle':tick(0,2200,.38);tick(16,1540,.23);break;
  case 'trip':tick(0,1520,.55);hit(1,3025,2840,106,.18,.3);tick(23,2160,.23);air(3,1340,610,124,.35);break;
  case 'cell':tick(0,3290,.28);hit(16,1210,340,81,.16);air(6,1380,270,120,.27);break;
  case 'safety':tick(0,1570,.21);break;
  case 'hot':tick(0,1800,.19);air(9,4650,1370,424,.41);break;
  case 'lock':tick(0,1980,.22);hit(2,1430,1160,61,.128,.28);break;
  case 'start':air(0,2360,670,164,.36);tick(16,1580,.24);break;
  case 'release':tick(0,1370,.34);air(0,2310,470,114,.47);tick(35,2090,.21);break;
  case 'insert':air(0,1730,1060,156,.57);tick(38,1210,.39);hit(43,343,121,112,.25);break;
  case 'seat':tick(0,2020,.38);hit(2,184,102,105,.26);tick(12,1340,.32);break;
  case 'pump':air(0,2610,819,156,.51);tick(42,1720,.44);air(89,1520,3070,115,.46);tick(155,1320,.53);break;
  case 'shell':tick(0,2610,.25);air(4,2880,1070,101,.35);tick(33,1620,.32);break;
  case 'belt':grains(0,7,18,1420,.31);air(4,1020,340,158,.62);break;
  case 'drum':grains(0,4,13,2480,.36);tick(71,970,.39);break;
  case 'valve':tick(0,1050,.31);air(8,4230,982,299,.47,7);break;
  case 'seal':air(0,1940,350,164,.64);tick(12,770,.4);tick(57,1970,.24);break;
  case 'servo':hit(0,162,326,222,.169,.79);air(0,1160,2380,291,.47,16);tick(121,1070,.34);break;
  case 'fold':air(0,2460,720,238,.52,17);hit(4,349,112,251,.15,.68);tick(149,880,.33);break;
  case 'clamp':tick(0,690,.5);air(4,1640,255,201,.88);tick(93,945,.38);hit(95,235,65,136,.42);break;
  case 'clatter':tick(0,1710,.52);hit(0,426,110,115,.33);hit(6,2310,2090,157,.2,.39);
   air(14,3300,610,137,.56);tick(71,1380,.29);tick(120,2860,.13);break;
  case 'case':tick(0,3740,.36);hit(2,5350,5140,98,.24,.21);
   tick(59,3190,.24);hit(60,4630,4430,106,.16,.12);tick(119,3180,.14);break;
  case 'swipe':air(0,1950,480,214,.52,14);tick(56,960,.16);break;
  case 'scar':air(0,3470,1060,189,.65);grains(0,6,21,2790,.2);break;
  case 'jack':tick(0,720,.44);hit(2,526,147,172,.35,.64);air(12,3910,1170,233,.57);break;
  case 'snip':air(0,2560,620,126,.64);tick(18,2690,.27);tick(46,1020,.36);break;
  default:throw Error('Missing mechanism sound '+key);
 }
}

// Noise cutoff, turbulent pressure, cyclic rubbing rate, hub rate, hub
// intensity. The short overlapped seam avoids a click at the loop point.
const textures={
 fuel:[1320,1.3,19,0,0],weld:[7260,.53,87,0,0],windup:[2580,.34,24,124,.13],
 charge:[3530,.24,39,554,.18],draw:[1560,.35,18,142,.045],
 winch:[2410,.42,22,121,.132],flight:[1970,.61,33,0,0],
 jet:[810,1.45,22,0,0],plasma:[1750,.56,89,158,.18],
 saw:[3270,.32,17,321,.19],spray:[4260,.67,51,0,0],
 fire:[1620,.96,27,0,0],current:[3640,.51,69,117,.12],fizz:[5840,.36,36,0,0],
 mask:[1040,.94,0,0,0]
};
function texture(key,s){
 const [cut,gain,rate,hz,hub]=textures[key],{random,data}=s;
 let x=0,y=0,pressure=0;
 const a=low(cut),b=low(cut*.21),overlap=ms*46,n=data.length-overlap;
 for(let i=0;i<data.length;i++){
  const t=TAU*i/SAMPLE_RATE;
  const pulse=.5+.5*Math.sin(rate*t+.8*Math.sin(5*t));
  const irregular=.64+.15*Math.sin(11*t)+.21*Math.sin(19*t);
  x+=a*(random()-x);y+=b*(x-y);
  let sample=gain*(x-y)*(.58+irregular*pulse);
  if(key==='fuel'||key==='jet'){
   pressure+=.039*(x-pressure);
   sample+=2.9*pressure*(.74+.23*Math.sin(5.2*t)+.21*Math.sin(3*t));
  }
  if(hub)sample+=hub*Math.sin(hz*t+.41*Math.sin(t*23))*(.21+.79*pulse);
  if(key==='weld'||key==='current'||key==='fire')sample+=random()>.962?.42*random():0;
  data[i]=Math.tanh(sample*1.35);
 }
 for(let i=0;i<overlap;i++){
  const u=i/overlap;
  data[i]=u*data[i]+(1-u)*data[i+n];
 }
 return data.subarray(0,n);
}

export function makeCue(name){
 const [group,key]=name.split('.'),s=synth(name);
 if(group==='loop')return texture(key,s);
 if(group==='fire')launch(key,s);
 else if(group==='hit')burst(key,s);
 else if(group==='move')handle(key,s);
 else throw Error('Unknown action '+name);
 return s.finish();
}

// Construct on first use, share across fresh scenes, cap the retained PCM.
// AudioBufferSourceNodes already playing keep a reference until they end.
export function cueBank(c,limit=96){
 const bank=new Map();
 function get(key){
  if(bank.has(key)){
   const value=bank.get(key);
   bank.delete(key);bank.set(key,value);return value;
  }
  const data=makeCue(key),b=c.createBuffer(1,data.length,SAMPLE_RATE);
  b.getChannelData(0).set(data);
  if(bank.size>=limit)bank.delete(bank.keys().next().value);
  bank.set(key,b);return b;
 }
 return {get,get size(){return bank.size;},get bytes(){
  let bytes=0;for(const b of bank.values())bytes+=b.length*4;return bytes;
 }};
}
