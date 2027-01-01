// Measured cockpit opening and front tube offsets from tools/spee-assets/build_ud4l_interior.py.
// Green phosphor is reserved for navigation. Amber is routed to machinery and radio.
import {createPatrolInteriorView} from './patrol-interior.mjs';
import {deckToHull} from '../game/patrol-plans.mjs';
import {buildCockpit} from './approach-view.mjs';
import {dropshipCockpitFrame} from './dropship-flight-view.mjs';
import {createDropshipDash} from './dropship-dash.mjs';
import {distance,clamp,wrap} from '../game/patrol-chart.mjs';
const PI=Math.PI,cyan='#97ffbf',gold='#ffd073',warn='#ff663b',dim='#376d53';
const d3=n=>String(Math.round(n)).padStart(3,'0');
const cap=x=>String(x).toUpperCase();
export function instrumentData(sim,unit='main'){
 const {s,cargo}=sim,q=sim.spec(unit),v=s[unit],goal=sim.destination(),radar=[];
 const desk=unit==='main'?sim.flightDeck?.read():null;
 const reach=(desk?.frequency??1)*(sim.ship?.watch??1)*Math.max(q.scan,q.top*4)*(1+(s.effects.detection??0)*.05)*v.systems.sensors/100;
 for(const p of [...sim.chart.pads,...sim.chart.probes,...s.crew.filter(m=>!m.aboard),...s.drones.filter(d=>s.drill&&d.hp>0)]){
  const r=distance(p,v);if(!reach||r>reach&&p.id!==goal.id)continue;
  const a=Math.atan2(p.x-v.x,p.z-v.z)-v.yaw,l=Math.min(r/reach,1);
  radar.push({id:p.id,x:-l*Math.sin(a),z:-l*Math.cos(a),aim:p.id===goal.id,danger:!!p.home});
 }
 return {id:v.id,stencil:q.serialLabel,unit,x:v.x,y:v.y,z:v.z,yaw:v.yaw,roll:v.roll,pitch:v.pitch,altitude:sim.chart.depth?-v.altitude:sim.chart.air&&unit==='main'?v.altitude:v.y,
  heading:(360-Math.round(v.yaw*180/PI)%360)%360,vel:v.speed,climb:v.vy,goal:goal.id,range:distance(goal,v),
  bearing:wrap(Math.atan2(goal.x-v.x,goal.z-v.z)-v.yaw),mode:v.helm,gear:v.gear,door:v.door,hold:cargo?.state.phase??'free',clamped:!!cargo?.state.locked,
  bus:sim.ship?{load:sim.ship.power?.live??0,budget:sim.ship.power?.budget??q.power,parts:v.kits}:null,
  ammo:v.rounds,heat:v.heat,fuel:v.fuel,maxFuel:q.tank,engines:[v.systems.port,v.systems.starboard],hull:v.systems.hull,sensors:v.systems.sensors,
  throttle:clamp(v.burn/.42,0,1),health:v.systems.glass,power:v.on,stress:v.stress,
  order:s.order,personnel:s.crew.filter(m=>m.aboard).length,party:s.crew.length,freight:s.shipments.filter(m=>m.location===unit).length,
  radio:s.radio.at(-1)?.key??'standby',time:s.time,checks:s.checks,launch:s.launch,radar,reach,desk};
}
function raster(ctx,k,d){
 const text=(x,y,t,c=cyan,size=26)=>{ctx.fillStyle=c;ctx.font='bold '+size+'px monospace';ctx.fillText(String(t),x,y);};
 const line=(x,y,a,b,c=cyan,w=2)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const ring=(x,y,r,c=dim,w=2)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.stroke();};
 const bar=(x,y,z,n,c=gold)=>{ctx.fillStyle='#213527';ctx.fillRect(x,y,z,14);ctx.fillStyle=c;ctx.fillRect(x,y,z*clamp(n,0,1),14);};
 ctx.clearRect(0,0,384,288);
 if(k!=='combiner'){
  ctx.fillStyle=k==='machinery'?'#150d04':'#021108';ctx.fillRect(0,0,384,288);ctx.lineWidth=4;ctx.strokeStyle='#294331';ctx.strokeRect(4,4,376,280);
 }
 const desk=d.desk,f=desk?.state,cue=desk?.cue;
 if(f?.powerTest>0){
  for(let i=0;i<8;i++){ctx.fillStyle=[cyan,gold,'#82878a',warn,'#97ffea','#354c69','#111516','#fafffe'][i];ctx.fillRect(6+i*46.5,50,47,146);}
  text(14,32,'VIDEO TEST',gold);text(14,242,'BIT    '+f.powerTest.toFixed(1),cyan,30);
 }else if(desk&&k==='machinery'&&(d.checks||f.page==='power')){
  text(16,30,f.manualStart?'COLD START':'AUTO START',gold);
  for(const [i,t] of desk.check.entries()){
   const y=61+i*29;
   text(17,y,cap(t.id),t.done?cyan:gold,22);
   text(246,y,t.testing?'TEST':t.done?'PASS':t.ok?'READY':'—',t.ok?cyan:warn,22);
  }
  text(16,241,'L',gold,22);text(16,269,'R',gold,22);
  bar(54,225,230,f.rpmL);bar(54,253,230,f.rpmR);
  text(304,241,d3(f.rpmL*100),cyan,23);text(304,269,d3(f.rpmR*100),cyan,23);
 }else if(desk&&k==='radar'&&f.display==='systems'){
  text(13,36,'VECTOR '+cap(cue.state),cue.state==='green'?cyan:gold,23);
  text(13,78,'WIND / M.S-1',gold,24);
  text(13,115,cue.wind.map(n=>n.toFixed(1)).join('  '),cyan,23);
  text(13,154,'TRIM '+(f.trim>=0?'+':'')+f.trim+'   Δ'+cue.error.toFixed(1));
  text(13,202,'MODE '+cap(f.profile),gold,24);
  text(13,248,'FOIL '+cap(f.wing)+' '+d3(f.wingPosition*100),cyan,24);
 }else if(desk&&(k==='radar'||k==='scope')&&f.display==='bay'){
  text(13,40,'CARGO  '+cap(d.hold),gold,24);
  text(13,82,'APC    '+(d.clamped?'LOCK':'FREE'),d.clamped?cyan:gold);
  text(13,125,'FREIGHT  '+d.freight);
  text(13,167,'BOARD  '+d.personnel+' / '+d.party);
  bar(16,185,334,d.personnel/Math.max(1,d.party));
  text(13,250,cap(d.order),cyan);
 }else if(k==='nav'){
  text(15,35,'NAV '+d3(d.heading)+'°');text(234,35,cap(d.mode),gold);
  ctx.save();ctx.translate(192,134);ctx.rotate(-d.roll);
  const y=clamp(d.pitch*131,-60,60);
  for(let n=-2;n<=2;n++){
   const h=y+n*29,w=n===0?122:n%2?34:55;
   line(-w,h,-13,h,n===0?cyan:dim);line(13,h,w,h,n===0?cyan:dim);
  }
  ctx.restore();line(141,134,176,134,gold,4);line(208,134,243,134,gold,4);ring(192,134,11,gold);
  text(12,219,'ALT '+Math.round(d.altitude));text(202,219,'V '+d.vel.toFixed(1));
  if(desk){
   const key=cue.state,clr=key==='green'?cyan:['down','route','descent'].includes(key)?gold:warn;
   const x=192+clamp(cue.offset*2.7,-139,139),h=134+clamp(cue.error*2.7,-55,55);
   line(x,77,x,188,clr,3);line(132,h,252,h,clr,3);
   text(13,260,f.height==null?cap(key):'HOLD '+Math.round(f.height),clr,23);
   text(238,260,'Δ'+d.climb.toFixed(1),gold,23);
  }else{
   text(13,259,'X'+Math.round(d.x)+' Z'+Math.round(d.z),gold,23);text(234,259,'Δ'+d.climb.toFixed(1),gold,23);
  }
 }else if(k==='radar'||k==='scope'){
  if(d.sensors<=0){
   text(19,120,'RADAR',warn);text(19,167,'NO SIGNAL',gold);return;
  }
  for(const r of [41,77,112])ring(131,144,r);
  line(19,144,243,144,dim);line(131,32,131,256,dim);
  const t=d.time*1.6;
  line(131,144,131+Math.cos(t)*112,144+Math.sin(t)*112,cyan,3);
  for(const p of d.radar){
   const x=131+p.x*108,y=144+p.z*108;
   if(p.aim)ring(x,y,12,gold,4);
   ctx.fillStyle=p.danger?warn:p.aim?gold:cyan;ctx.fillRect(x-4,y-4,9,9);
  }
  text(12,33,d.stencil,cyan,21);text(245,73,cap(d.goal).slice(0,8),gold,22);
  text(249,106,Math.round(d.range)+' M');text(249,152,d3(d.heading)+'°');
  text(249,197,'R '+d.radar.length,cyan,23);text(249,242,d3(d.reach)+'m',gold,23);
 }else if(k==='combiner'){
  const c='rgba(158,255,170,.93)';
  const x=192-clamp(d.bearing*125,-169,169);
  ring(192,143,39,c,4);line(116,143,167,143,c,4);line(218,143,268,143,c,4);line(192,89,192,109,c,4);
  line(x,41,x-14,24,gold,5);line(x,41,x+14,24,gold,5);
  text(6,234,d3(d.vel*3.6),c,31);text(264,234,d3(d.altitude),c,31);text(133,274,d3(d.heading)+'°',c,28);
 }else if(k==='link'){
  text(16,39,'SQUAD '+d.personnel+'/'+d.party);text(16,83,cap(d.order),gold);
  text(16,125,'UD  '+cap(d.hold));text(16,163,'BAY '+d.freight+'   / '+(d.clamped?'LOCK':'OPEN'),d.clamped?cyan:gold);
  text(16,204,f&&!f.radio?'RX OFF':'RX  '+cap(d.radio).slice(0,15));text(16,254,'GUN '+d.ammo+'  T '+Math.round(d.heat),d.heat>75?warn:gold);
 }else{
  text(12,34,d.checks?'TEST '+d.checks.toFixed(1):d.launch?'T−'+d.launch.toFixed(1):d.power?'ENG  RUN':'ENG  IDLE',gold);
  text(247,34,d3(d.hull)+'%',d.hull>39?gold:warn);
  const rows=[['P',d.engines[0]/100],['S',d.engines[1]/100],['THR',d.throttle],['FUEL',d.fuel/d.maxFuel]];
  rows.forEach(([name,n],i)=>{const y=65+i*32;text(12,y,name,gold,21);bar(99,y-15,183,n,n<.2?warn:gold);text(295,y,Math.round(n*100),gold,22);});
  text(14,202,'GEAR '+(d.gear>.95?'DN':d.gear<.04?'UP':'MOV')+'  '+(d.door>.1?'OPEN':'SEAL'),d.door>.1?warn:cyan,24);
  text(14,234,d.bus?'BUS '+d.bus.load+'/'+d.bus.budget+'MW  KIT '+d.bus.parts:'APC '+cap(d.hold),gold,23);text(14,267,f&&!f.radio?'RX OFF':desk?.delegated?'CMD '+cap(desk.pilot).slice(0,15):'RX '+cap(d.radio).slice(0,17),cyan,23);
 }
 if(k!=='combiner'){
  ctx.fillStyle='rgba(0,0,0,.24)';for(let j=0;j<288;j+=4)ctx.fillRect(0,j,384,1);
  ctx.fillStyle='rgba(190,255,180,.052)';ctx.fillRect(0,(d.time*117)%305,384,12);
 }
}

export function createBridge(K,sim,unit='main',appearance={}){
 const {T,keep,mesh,node,box:B,metal:M}=K,q=sim.spec(unit),cab=sim.deck.cabs[unit],root=node(null,'command-deck');
 const dark=M(0x161d1d,.52,.45),steel=M(0x414f51),guard=M(0xd0a455),grey=M(0x767d73);
 const panels=[];
 function face(kind,w,h,x,y,z,rx=0,ry=PI){
  const c=document.createElement('canvas');c.width=384;c.height=288;
  const map=keep(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=keep(new T.MeshBasicMaterial({map,toneMapped:false,transparent:kind==='combiner',fog:false,depthWrite:kind!=='combiner'}));
  const plane=mesh(root,keep(new T.PlaneGeometry(w,h)),m,x,y,z);plane.rotation.set(rx,ry,0,'YXZ');
  plane.name='tube-'+kind;plane.castShadow=false;plane.receiveShadow=false;
  panels.push({kind,c,ctx:c.getContext('2d'),plane,map});
 }
 const drop=q.shape==='drop',seat=cab.seats[0]??{x:0,y:q.size[1],z:0};
 if(drop){
  const g=buildCockpit(T),frame=dropshipCockpitFrame();
  g.position.set(...frame.eye);g.rotation.y=PI;root.add(g);
  // Match the glass under the hood. A flat face at the old ray origin passed
  // through the shroud and covered the bottom line of each instrument.
  for(const [kind,d] of [['nav',1],['machinery',-1]]){
   face(kind,.191,.131,seat.x+d*.221,seat.y-.51,seat.z+.512,-.68,PI+d*.158);
  }
  face('radar',.157,.111,seat.x,seat.y-.533,seat.z+.494,-.68);
  face('combiner',.18,.135,seat.x,seat.y-.1,seat.z+.551,Math.atan2(.103,.14));
  const aft=cab.seats[1];
  if(aft)for(const d of [-1,1])face(d<0?'link':'scope',.185,.14,aft.x+d*.104,aft.y-.375,aft.z+.31,-.67,PI+d*.08);
  // An original passage between the measured front module and the stowed troop seats.
  for(let i=0;i<5;i++)B(root,steel,1.08,.12,.43,0,cab.deck+.13+i*.224,5.04+.36*i);
 }
 const interior=sim.ship&&unit==='main'?createPatrolInteriorView(K,sim,root,appearance.lang):null;
 if(interior){
  const p=sim.ship.plan,f=p.seats[0],step=p.compact?.227:.352;
  for(const [j,key] of ['nav','radar','machinery'].entries()){
   const pos=deckToHull(p,{x:f.x+(1-j)*step,y:f.y-.282,z:f.z+.538});
   face(key,step*.94,step*.66,pos.x,pos.y,pos.z,-.21,PI+pos.yaw);
  }
 }else if(!cab.slim&&!q.remote){
  const x=cab.x+.51,z0=cab.a-.33,z1=drop?5.3:cab.b+1.33,l=z1-z0,mid=(z0+z1)/2,y=cab.deck;
  B(root,dark,x*2,.09,l,0,y-.05,mid);B(root,steel,x*2,.075,l*.76,0,y+1.93,mid-l*.12);
  for(const a of [-1,1]){
   B(root,steel,.086,.74,l,a*x,y+.36,mid);B(root,grey,.086,.61,l,a*x,y+1.658,mid);
   for(let j=0;j<7;j++){
    const z=z0+l*j/7;
    B(root,steel,.14,1.9,.13,a*x,y+.96,z);
    B(root,guard,.025,.173,.1,a*(x-.08),y+1.35,z);
   }
   B(root,guard,.05,.058,l*.93,a*(x-.04),y+.79,mid);
   B(root,grey,.039,.024,l*.82,a*(x-.31),y+.014,mid);
   for(let j=0;j<(drop?Math.floor((q.seats.length-2)/2):4);j++){
    const z=drop?cab.seats[2+j*2].z:z0+.48+j*l/5;
    B(root,dark,.38,.26,.7,a*(x-.28),y+.42,z);
    B(root,steel,.18,.51,.7,a*(x-.43+(drop?.36:0)),y+.75,z);
   }
  }
  B(root,steel,x*2,2,.14,0,y+1,z0);
  B(root,dark,1.38,1.14,.11,0,y+1.06,z0+.1);
  face('link',1.22,.91,0,y+1.09,z0+.168,0,0);
  if(!drop){
   B(root,dark,x*2,.52,.36,0,y+.61,z1-.18);
   for(const [j,key] of ['nav','radar','machinery'].entries()){
    const k=seat.x+(1-j)*.389;
    B(root,steel,.38,.26,.14,k,seat.y-.37,seat.z+.86,-.22);
    face(key,.335,.216,k,seat.y-.37,seat.z+.772,-.24);
   }
   B(root,dark,x*2,.081,.11,0,y+1.73,z1-.11);
  }
 }
 const lamp=new T.PointLight(0xffcd94,3.8,5.7,1.5);lamp.position.set(0,cab.deck+1.77,(cab.a+cab.b)*.5);root.add(lamp);
 const stick=root.getObjectByName('stick_pilot'),lever=root.getObjectByName('throttle'),rear=root.getObjectByName('stick_gunner');
 const deck=unit==='main'?sim.flightDeck:null;
 const dash=deck?createDropshipDash(K,sim,root,panels,{stick,rear,lever},appearance):null;
 let last=-1,lastAction='',reading;
 return {root,panels,dash,interior,get reading(){return reading;},
  update(v,t){
   root.position.set(v.x,v.y,v.z);root.rotation.set(v.pitch,v.yaw,v.roll,'YXZ');
   if(!root.visible)return;
   if(interior){
    interior.update();
    for(const p of panels)p.plane.visible=!sim.ship.state.deck&&!interior.car.visible;
   }
   if(stick)stick.rotation.z=-v.turn*.21;if(lever)lever.rotation.x=-v.burn*.94;if(rear)rear.rotation.z=Math.sin(v.gun)*.31;
   const alert=v.hp<q.hull*.35||v.fuel<q.tank*.16||v.hit>0;
   lamp.intensity=alert?3.5+Math.sin(t*7)*2:3.24;lamp.color.set(alert?0xff4924:0xd9f4e3);
   if(interior){
    const p=sim.ship.plan,origin=deckToHull(p,{x:0,y:p.cab.deck+2.32,z:p.fore-1.33});
    lamp.position.set(origin.x,origin.y,origin.z);if(sim.ship.state.deck||interior.car.visible)lamp.intensity=0;
   }
   if(dash)dash.update(deck.read());
   const d=deck?.state,stamp=d?[d.page,d.since,d.display,d.range,d.powerTest>0,deck.active].join('/'):null;
   if(t-last<.084&&stamp===lastAction)return;last=t;lastAction=stamp;reading=instrumentData(sim,unit);
   for(const screen of panels){raster(screen.ctx,screen.kind,reading);screen.map.needsUpdate=true;}
  }
 };
}
