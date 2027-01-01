// MFD pages for planetary flight. Lengths stay in SI units until they
// reach the tube, where the space for each value is strictly limited.
import {bound,wrap} from '../game/orbital-mechanics.mjs';
import {pilotTubes,tubeFactory} from './pilot-tubes.mjs';
import {createDropshipDash} from './dropship-dash.mjs';

const PI=Math.PI,rad=180/PI;
const mint='#97ffc0',white='#e1ffe9',gold='#ffd073',warn='#ff653c',dim='#376d53';
const cap=t=>String(t).toUpperCase();
const whole=n=>String(Math.round(n));
const heading=a=>String(Math.round(360-wrap(a)*rad)%360).padStart(3,'0');
const len=n=>Math.abs(n)<1000?n.toFixed(Math.abs(n)<15?1:0)+'m':Math.abs(n)<1e6?(n/1000).toFixed(1)+'km':(n/1e6).toFixed(1)+'Mm';
const speed=n=>Math.abs(n)<1000?n.toFixed(1):len(n);
const delta=n=>(n<0?'':'+')+speed(n);
const ratio=n=>whole(n*100)+'%';
const ll=(a,pos,neg)=>(a<0?neg:pos)+Math.abs(a*rad).toFixed(4);
const statuses={
 testPass:'BIT PASS',testFail:'BIT FAIL',approach:'ENTRY',ascent:'RTB',manual:'MAN',station:'FORM',berth:'LOCK',undock:'REL',dock:'DOCK',assist:'ASST',
 gearAlert:'GEAR',gearLoad:'GEAR Q',landed:'LAND',level:'HOLD',heat:'HEAT'
};
const abbr=code=>statuses[code]??cap(code);

export function rasterOrbit(ctx,kind,data,s,f,t){
 const {state:d,nav,cue,cargo,gear,fuel,engine,health,sensors}=data;
 const text=(x,y,n,c=mint,size=26,width=354)=>{
  ctx.font='bold '+size+'px monospace';ctx.fillStyle=c;ctx.fillText(String(n),x,y,width);
 };
 const line=(x,y,a,b,c=mint,w=3)=>{
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 };
 const ring=(x,y,r,c=dim,w=2)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 };
 const bar=(x,y,w,n,c=gold)=>{
  ctx.fillStyle='#213527';ctx.fillRect(x,y,w,14);ctx.fillStyle=c;ctx.fillRect(x,y,w*bound(n,0,1),14);
 };
 const vector=(x,y,w,h)=>{
  if(!nav.known)return;
  const u=x-bound(nav.dx*1.35)*w,v=y-bound(nav.dy*1.35)*h;
  const c=Math.abs(nav.dx)+Math.abs(nav.dy)<.07?mint:gold;
  line(u-10,v,u,v-10,c);line(u,v-10,u+10,v,c);line(u-10,v,u,v+10,c);line(u,v+10,u+10,v,c);
 };
 ctx.clearRect(0,0,384,288);
 const col=data.alert?warn:mint;
 if(kind==='combiner'){
  ring(192,144,36,mint,4);line(109,144,171,144);line(213,144,275,144);line(192,126,192,161,gold);
  vector(192,144,156,76);
  text(142,36,heading(s.yaw),white,31);
  text(5,262,speed(f.speedMps),mint,27,156);
  text(212,262,len(f.heightM),mint,27,160);
  if(data.alert&&!((t*3|0)%2))text(115,219,abbr(cue),warn,30,169);
  return;
 }
 ctx.fillStyle=kind==='machinery'?'#160e06':'#04130d';ctx.fillRect(0,0,384,288);
 ctx.strokeStyle='#294331';ctx.lineWidth=4;ctx.strokeRect(4,4,376,280);
 if(d.powerTest>0){
  for(const [j,c] of [mint,gold,white,warn,'#92ffff','#284869','#111516','#fafaff'].entries()){
   ctx.fillStyle=c;ctx.fillRect(6+j*46.5,50,47,146);
  }
  text(14,32,'VIDEO TEST',gold);text(14,242,'BIT    '+d.powerTest.toFixed(1),mint,30);
 }else if(kind==='nav'){
  text(14,38,'HDG '+heading(s.yaw)+'°',white,33);text(235,37,abbr(s.mode),gold,30,135);
  ctx.save();ctx.beginPath();ctx.rect(13,50,358,146);ctx.clip();
  ctx.translate(192,123);ctx.rotate(-s.roll);ctx.translate(0,bound(s.pitch)*142);
  ctx.fillStyle='#503619';ctx.fillRect(-289,0,578,395);ctx.fillStyle='#164247';ctx.fillRect(-289,-395,578,395);
  for(let i=-6;i<=6;i++){
   const w=i?i%2?34:82:283;
   line(-w,i*29,w,i*29,i?mint:white,i?2:4);
  }
  ctx.restore();
  line(66,123,164,123,gold,6);line(220,123,318,123,gold,6);ring(192,123,12,gold,4);
  text(13,229,len(f.role==='ship'&&!f.airborne?0:f.heightM),mint,30,162);
  text(188,229,'V '+speed(f.speedMps),mint,28,180);
  text(13,269,abbr(cue),col,25,148);text(188,269,'Δ '+delta(f.verticalMps),gold,24,180);
 }else if(kind==='machinery'){
  text(13,36,'PWR   '+abbr(cue),col,29,235);text(260,36,ratio(health),gold,29,107);
  const gauges=[['L',engine[0]],['R',engine[1]],['FUEL',fuel],['PUSH',s.main.burn],['TEMP',s.thermal]];
  for(const [i,[k,a]] of gauges.entries()){
   const y=70+i*32,c=(i<3&&a<.2||i===4&&a>.66)?warn:gold;
   text(14,y,k,gold,22);bar(91,y-16,180,a,c);text(286,y,ratio(a),c,23,85);
  }
  text(14,234,'GEAR '+(gear>.97?'DN':gear<.03?'UP':'MOV')+'   '+(cargo.present?'APC '+(cargo.locked?'LOCK':'FREE'):'BAY EMPTY'),cargo.ok?mint:warn,23);
  text(14,269,d.radio?'RX '+abbr(d.brief??'—'):'RX OFF',d.radio?mint:gold,23);
 }else if(d.display==='radar'){
  if(!sensors){text(20,139,'SENSOR LOSS',warn,35);return;}
  const {reach,points}=data.sweep;
  for(const r of [36,73,109])ring(127,142,r);
  line(18,142,236,142,dim);line(127,33,127,251,dim);
  const a=1.6*t;
  line(127,142,127+Math.cos(a)*109,142+Math.sin(a)*109,mint);
  for(const p of points){
   const x=127+p.x*105,y=142+p.z*105;
   if(p.aim)ring(x,y,11,gold,3);
   ctx.fillStyle=p.far?gold:p.aim?white:mint;ctx.fillRect(x-4,y-4,9,9);
  }
  text(16,31,'R '+len(reach),mint,23);text(239,82,nav.goal,gold,26,131);
  text(239,125,len(nav.distance),white,24,130);
  text(239,172,heading(nav.angle)+'°',mint,26,128);
  text(239,218,'×'+data.frequency,gold,25);
  text(15,272,'SYS '+ratio(sensors)+'   /   '+points.length,mint,20);
 }else if(d.display==='vector'){
  const c=nav.dock?mint:gold;
  text(14,35,nav.goal+'   '+len(nav.distance),white,28);
  ring(192,128,63);ring(192,128,32);line(18,128,365,128,dim);line(192,53,192,193,dim);
  vector(192,128,158,65);
  text(16,228,'AZ '+delta(nav.dx*rad)+'  EL '+delta(nav.dy*rad),c,23);
  text(16,264,'CLOSE '+delta(nav.closing)+' /s',c,23);
 }else if(d.display==='bay'){
  text(16,36,'BAY   '+cap(cargo.state),gold,26);
  text(16,79,'APC    '+(cargo.locked?'LOCKED':cargo.present?'FREE':'—'),cargo.ok?mint:warn,28);
  text(16,122,'TEAM   '+cargo.aboard+' / '+cargo.count);bar(16,142,334,cargo.aboard/Math.max(1,cargo.count),mint);
  text(16,201,'PAX    '+cargo.passengers);
  text(16,255,cargo.ok?'CLEAR':'INTERLOCK',cargo.ok?mint:warn,31);
 }else if(d.display==='systems'){
  text(14,35,cap(f.air.layer),gold);
  text(14,75,'Q    '+(f.air.dynamicPressurePa/1e3).toFixed(1)+' kPa');
  text(14,115,'MACH '+f.air.mach.toFixed(2));
  text(14,155,'TEMP '+whole(f.air.temperatureK)+' K');
  text(14,191,'WIND / M.S-1',gold,23);
  text(14,226,Object.values(data.wind).slice(0,3).map(n=>n.toFixed(1)).join('  '),mint,22);
  text(14,264,'TRIM '+(d.trim>=0?'+':'')+d.trim+'  '+cap(d.profile),gold,22);
 }else if(d.display==='link'){
  text(14,35,d.radio?'CHANNEL 01':'CHANNEL OFF',gold);
  text(14,78,d.radio?cap(d.brief??'STANDBY'):'—',white,30);
  text(14,125,ll(f.lat,'N','S'));text(14,162,ll(f.lon,'E','W'));
  text(14,204,cap(f.body.id),gold);
  text(14,251,'T × '+whole(s.rate),mint);
 }else{
  text(14,35,'UD-4L   BIT',gold,28);
  for(const [j,u] of data.check.entries()){
   text(14,76+j*36,cap(u.id),u.ok?mint:warn);
   text(213,76+j*36,u.testing?'TEST':u.done?'PASS':u.ok?'READY':'FAIL',u.testing?gold:u.ok?white:warn);
  }
 }
 ctx.fillStyle='rgba(0,0,0,.24)';for(let j=0;j<288;j+=4)ctx.fillRect(0,j,384,1);
 if(!f.calm){ctx.fillStyle='rgba(172,255,194,.054)';ctx.fillRect(0,t*117%305,384,12);}
}

export function createOrbitalTubes(K,sim,pilot,eye,appearance){
 if(typeof document==='undefined')return null;
 const [x,y,z]=eye,panels=[];
 pilotTubes(tubeFactory(K,pilot,panels),{x,y,z});
 const controls={stick:pilot.getObjectByName('stick_pilot'),lever:pilot.getObjectByName('throttle')};
 const dash=createDropshipDash(K,sim,pilot,panels,controls,appearance,[{x,y,z}]);
 const {flightDeck,s}=sim,d=flightDeck.state;
 let last=-1,stamp='',data;
 function update(f,t){
  const key=[d.page,d.face,d.cursor,d.display,d.range,d.powerTest>0,d.instruments,d.radio,d.track,d.checking>0,d.brief,s.mode].join('/');
  if(key!==stamp||t-last>=.084||last>t){
   stamp=key;last=t;data=flightDeck.read(f);
   if(d.instruments)for(const p of panels){
    rasterOrbit(p.ctx,p.kind,data,s,f,t);p.map.needsUpdate=true;
   }
  }
  dash.update(data);
 }
 return {panels,dash,update,get data(){return data;}};
}
