// V217 — The three field machines of the expedition: Skerry (open scout), Cairn (troop carrier with a twin gun), Burro (hauler with a winch).
// Pure rules, no renderer: what each one is, how it moves on real ground, what breaks, and what a hand does to it.
// Machine frame: +Z forward, +X to the left of whoever drives. yaw 0 looks along +z.
const f=Object.freeze,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const axles=(x,zs)=>f(zs.flatMap(z=>[f([x,z]),f([-x,z])]));
// eye: where the head is; door: where the feet stand outside; yaw/range/up: how far the head turns.
export const RIDES=f({
 skerry:f({id:'skerry',model:'skerry_rover',tag:'S-6',fr:'Skerry',en:'Skerry',size:f([2.5,4.9]),radius:1.2,base:3,lock:.6,pull:7.4,brake:10,top:17,back:5,grip:8.6,soft:1.25,mass:1.6,hull:130,tank:38,cans:1,kits:3,noise:17,open:.4,steerAxles:1,wheel:.42,wheels:axles(1.03,[1.5,-.15,-1.5]),
  seats:f({drive:f({eye:f([.32,2.08,.04]),door:f([1.75,-.1]),yaw:0,range:2.2,up:f([-.7,.7])}),sensor:f({eye:f([-.32,2.08,.04]),door:f([-1.75,-.1]),yaw:0,range:2.9,up:f([-.7,.7])})}),bay:f([]),
  lamps:f([f([.27,.98,1.96]),f([-.27,.98,1.96])]),points:f({engine:f([0,1.2,-2.3]),hull:f([.55,1,2.35]),filler:f([1.05,1.15,-1]),can:f([-1.05,1.2,-1.2])})}),
 cairn:f({id:'cairn',model:'cairn_carrier',tag:'C-14',fr:'Cairn',en:'Cairn',size:f([3,7.4]),radius:1.5,base:3.7,lock:.46,pull:4.6,brake:7.5,top:12.5,back:4,grip:7.2,soft:.8,mass:11,hull:420,tank:90,cans:2,kits:4,noise:30,open:0,steerAxles:2,wheel:.56,wheels:axles(1.3,[2.5,1.2,-1.35,-2.65]),
  seats:f({drive:f({eye:f([.5,2.2,1.95]),door:f([2.15,2.6]),yaw:0,range:1.5,up:f([-.75,.45])}),gun:f({eye:f([.34,3.52,-.42]),door:f([0,-4.75]),yaw:0,range:Math.PI,up:f([-.3,.75])}),bay:f({eye:f([-.72,2.08,-1.7]),door:f([0,-4.75]),yaw:Math.PI/2,range:1.7,up:f([-.7,.5])})}),bay:f(['bay1','bay2']),
  lamps:f([f([.95,1.25,3.62]),f([-.95,1.25,3.62])]),points:f({engine:f([-1.5,1.55,1.4]),hull:f([1.5,1.5,-.9]),filler:f([-1.5,1.5,-1.9]),can:f([1.5,1.35,-2])}),rounds:240,belts:3}),
 burro:f({id:'burro',model:'burro_hauler',tag:'B-9',fr:'Burro',en:'Burro',size:f([3,9]),radius:1.55,base:4.6,lock:.5,pull:3.7,brake:6.5,top:9.5,back:3.6,grip:6.6,soft:.7,mass:14,hull:320,tank:140,cans:4,kits:8,noise:33,open:0,steerAxles:1,wheel:.72,wheels:axles(1.16,[2.6,-1.6,-3.1]),
  seats:f({drive:f({eye:f([.82,2.75,2.55]),door:f([2.2,3.4]),yaw:0,range:1.6,up:f([-.8,.45])})}),bay:f(['bed1','bed2']),bed:3,cable:16,
  lamps:f([f([.95,1.3,4.35]),f([-.95,1.3,4.35])]),points:f({engine:f([-1.4,1.6,3]),hull:f([1.4,1.5,1]),filler:f([-1.45,1.2,.6]),can:f([1.4,1.2,.2]),hook:f([.45,1.25,-4.75]),winch:f([-1.45,1.35,-4.1])})})
});
export const RIDE_IDS=f(Object.keys(RIDES)),FIX_SECONDS=f({wheel:2.6,engine:3.4,hull:3.2}),POUR_SECONDS=3.4,CAN_LITRES=20,CLIMB_SECONDS=1.05,WINCH_SPEED=1.25,PALLET_PAY=60,HEAT_MAX=100;
const pct=v=>Number.isFinite(v)?clamp(v,0,100):100;
// A unit of the ship's park, as the career keeps it: percentages, litres and what is left on the racks.
export function readUnit(id,u=null){const R=RIDES[id];return {hull:pct(u?.hull),engine:pct(u?.engine),glass:pct(u?.glass),wheels:R.wheels.map((_,i)=>pct(u?.wheels?.[i])),fuel:clamp(Number.isFinite(u?.fuel)?u.fuel:R.tank,0,R.tank)};}
export function readPark(p=null){return {pick:RIDE_IDS.includes(p?.pick)?p.pick:'cairn',units:Object.fromEntries(RIDE_IDS.map(id=>[id,readUnit(id,p?.units?.[id])]))};}
export const condition=u=>Math.round((u.hull*2+u.engine+u.glass*.4+u.wheels.reduce((a,b)=>a+b,0)/u.wheels.length)/4.4);
export const fit=u=>u.hull>=25&&u.engine>=15&&u.fuel>=2;
// A machine only goes where it can roll: open ground, ordinary service missions.
export const carries=m=>Boolean(m&&(m.env==='surface'||m.vehicle)&&!m.homageSite&&!m.archiveIsolated&&!m.unarmed&&!m.solo&&!m.weapons&&!['archive','training'].includes(m.kind)&&!m.avp&&!/m577/i.test([m.id,...m.stages??[]].join()));

export function createRide(spec,at){
 const R=RIDES[spec?.id];if(!R)throw Error('Unknown machine');const u=readUnit(R.id,spec),n=(v,d)=>Number.isFinite(v)?v:d;
 return {id:R.id,x:n(spec.x,at.x),z:n(spec.z,at.z),y:0,yaw:n(spec.yaw,at.yaw??0),speed:0,slip:0,steer:0,accel:0,pitch:0,roll:0,pv:0,rv:0,yv:0,hp:R.hull*u.hull/100,engine:u.engine,glass:u.glass,wheels:u.wheels,fuel:u.fuel,cans:clamp(n(spec.cans,R.cans),0,R.cans),kits:clamp(n(spec.kits,R.kits),0,R.kits),
  lights:true,on:false,cool:0,gun:n(spec.yaw,at.yaw??0),aim:0,heat:0,jam:false,rounds:R.rounds?clamp(n(spec.rounds,R.rounds),0,R.rounds):0,belts:R.rounds?clamp(n(spec.belts,R.belts),0,R.belts):0,change:0,doors:{drive:0,gun:0,sensor:0,bay:0},ramp:0,sweep:0,hitch:null,load:0,lost:Boolean(spec.lost),firing:0};
}
// Beside the landing ground, nose to the country, where nothing stands in the way.
export function parkSpot(site,{id}={}){
 const R=RIDES[id]??RIDES.cairn,half=R.size[1]/2+.6,wide=R.size[0]/2+.5,B=site.bounds;let best=null;
 const hit=(x,z,r)=>x<B.minX+r||x>B.maxX-r||z<B.minZ+r||z>B.maxZ-r||site.boxes.some(b=>x+r>b.min[0]&&x-r<b.max[0]&&z+r>b.min[2]&&z-r<b.max[2]);
 // The nose looks down the longest open lane, so that the first metres belong to the driver.
 for(const d of [11,-11,13,-13,15,-15,9,-9,18,-18])for(const dz of [4,2,6,0,8]){const x=site.exit.x+d,z=site.exit.z+dz;for(const yaw of [0,.35,-.35,.7,-.7,1.1,-1.1]){const sx=Math.sin(yaw),cz=Math.cos(yaw);let free=true;for(let k=-half;k<=half&&free;k+=.8)free=!hit(x+sx*k,z+cz*k,wide);if(!free)continue;let run=half;while(run<30&&!hit(x+sx*run,z+cz*run,wide))run+=1;const score=run-Math.abs(yaw)*3-Math.abs(d)*.1;if(!best||score>best.score)best={x,z,yaw,score};}}
 return best?{x:best.x,z:best.z,yaw:best.yaw}:{x:site.exit.x+11,z:site.exit.z+4,yaw:0};
}
// Local point of the machine, set in the world (flat).
export const spotOf=(v,[x,z])=>({x:v.x+x*Math.cos(v.yaw)+z*Math.sin(v.yaw),z:v.z-x*Math.sin(v.yaw)+z*Math.cos(v.yaw)});
export const localOf=(v,o)=>{const dx=o.x-v.x,dz=o.z-v.z;return [dx*Math.cos(v.yaw)-dz*Math.sin(v.yaw),dx*Math.sin(v.yaw)+dz*Math.cos(v.yaw)];};
// How far the body reaches from its centre towards a point: what claws and bodies meet.
export function girth(v,o){const R=RIDES[v.id],[x,z]=localOf(v,o),L=Math.hypot(x,z)||1,a=Math.abs(x/L),b=Math.abs(z/L);return Math.min(a>.01?R.size[0]/2/a:99,b>.01?R.size[1]/2/b:99);}
// What the engine still gives: heat and holes take it down, an empty tank ends it, the bed weighs.
export const drivePower=v=>v.lost||v.fuel<=0||v.engine<=8?0:(.35+.65*v.engine/100)*(1-.11*v.load);
const flat=v=>{const n=v.wheels.length;let left=0,right=0;v.wheels.forEach((w,i)=>{const k=1-w/100;if(i%2)right+=k;else left+=k;});return {pull:(left-right)/n*2,drag:(left+right)/n};};

// One step on the ground. `block(dx,dz)` moves the body among solid things and returns what it really did.
export function stepRide(v,{forward=0,side=0,brake=false,wet=false}={},dt,ground,block){
 const R=RIDES[v.id],F=flat(v),p=drivePower(v),s=Math.sin(v.yaw),c=Math.cos(v.yaw),[w,l]=R.size,at=(x,z)=>ground(...Object.values(spotOf(v,[x,z])));
 const hf=at(0,l*.36),hb=at(0,-l*.36),hl=at(w*.42,0),hr=at(-w*.42,0),slope=Math.atan2(hf-hb,l*.72),lean=Math.atan2(hl-hr,w*.84);
 const u=v.speed,top=R.top*(1-.45*F.drag)*(1-.09*v.load);let a=0;
 if(brake)a=-Math.sign(u)*R.brake;else if(forward>0)a=u<-.4?R.brake:R.pull*p*forward*Math.max(0,1-(u/top)**2);else if(forward<0)a=u>.4?-R.brake*-forward:R.pull*.7*p*forward*Math.max(0,1-(u/R.back)**2);
 a-=9.81*Math.sin(slope)*.55;const hold=(!forward||brake)&&Math.abs(u)<.35,roll=(.35+Math.abs(u)*.16+F.drag*1.6);
 if(hold){v.speed=0;a=0;}else{const n=u+a*dt,q=Math.sign(n)*Math.min(Math.abs(n),roll*dt);v.speed=n-q;if(brake&&n*u<0)v.speed=0;}
 v.accel+=((v.speed-u)/dt-v.accel)*Math.min(1,dt*8);
 const want=clamp(side,-1,1)*R.lock/(1+(v.speed/(R.top*.5))**2)+F.pull*.12*Math.min(1,Math.abs(v.speed)/4);v.steer+=(want-v.steer)*Math.min(1,dt*(R.mass<4?7:4.2));
 let turn=v.speed/R.base*Math.tan(v.steer);const need=turn*v.speed,lim=R.grip*(wet?.72:1)*(brake?.55:1)*(1-.35*F.drag);
 if(Math.abs(need)>lim){turn=Math.sign(turn)*lim/Math.max(1,Math.abs(v.speed));v.slip+=(Math.abs(need)-lim)*Math.sign(need)*dt*.9;v.speed*=1-dt*.35;}v.slip*=Math.exp(-dt*(brake?1.6:3.4));v.yaw+=turn*dt;
 // The body moves as two discs, nose and tail: the first one stopped stops the machine.
 const hit=block((s*v.speed-c*v.slip)*dt,(c*v.speed+s*v.slip)*dt);let crash=0;if(hit){crash=Math.abs(v.speed);v.speed*=-.12;v.slip=0;}
 // Springs: the hull follows the ground late, squats, dives and leans out of the turn.
 const rough=Math.sin(v.x*2.3+v.z*1.1)*Math.sin(v.z*2.9-v.x*.7)*.02*Math.min(1,Math.abs(v.speed)/6)*R.soft,y=(hf+hb+hl+hr)/4+rough,k=R.mass<4?95:70,d=R.mass<4?11:13;
 v.pv+=((-slope-v.accel*.012*R.soft-v.pitch)*k-v.pv*d)*dt;v.pitch+=v.pv*dt;v.rv+=((lean+clamp(turn*v.speed,-9,9)*.011*R.soft-v.roll)*k-v.rv*d)*dt;v.roll+=v.rv*dt;
 if(v.y===0&&v.yv===0)v.y=y;v.yv+=((y-v.y)*150-v.yv*16)*dt;v.y+=v.yv*dt;if(Math.abs(v.y-y)>.35){v.y=y+Math.sign(v.y-y)*.35;v.yv=0;}
 v.fuel=Math.max(0,v.fuel-dt*(v.on?.012+Math.abs(forward)*.045*Math.sqrt(R.mass/4):0)-(v.hp<R.hull*.35&&!v.lost?dt*.14:0));
 return {crash,slope,turn};
}
// Where a blow lands decides what breaks. Returns the part of it that reaches whoever sits inside.
export function strikeRide(v,amount,from=null,roll=.5){
 const R=RIDES[v.id],plate=R.mass>4?.62:1,k=amount*plate;let zone='hull';if(from){const [x,z]=localOf(v,from),front=z>R.size[1]*.28;
  if(front&&roll<.45){zone='engine';v.engine=Math.max(0,v.engine-k*.8);}else if(front&&roll<.8){zone='glass';v.glass=Math.max(0,v.glass-k*1.6);}
  else if(roll<.72){let b=0,bd=1e9;R.wheels.forEach(([wx,wz],i)=>{const q=Math.hypot(wx-x,wz-z);if(q<bd){bd=q;b=i;}});zone='wheel';v.wheels[b]=Math.max(0,v.wheels[b]-k*1.5);}}
 v.hp=Math.max(0,v.hp-k*(zone==='hull'?.7:.4));return {zone,inside:amount*(R.open||(v.glass<20?.25:0))};
}
// What a hand can reach from outside, in the machine's frame [x,y,z].
export function pointsOf(v,{carry=null}={}){
 const R=RIDES[v.id],P=R.points,out=[];if(v.lost)return out;
 for(const [seat,q] of Object.entries(R.seats)){if(seat==='bay')continue;const back=seat==='gun';out.push({kind:'door',seat:back?'bay':seat,at:back?[0,1.15,-R.size[1]/2]:[Math.sign(q.door[0])*R.size[0]*.42,R.model==='burro_hauler'?1.75:1.35,q.door[1]],r:.62});}
 R.wheels.forEach(([x,z],i)=>{if(v.wheels[i]<97)out.push({kind:'wheel',i,at:[x*1.15,R.wheel,z],r:.5});});if(v.engine<97)out.push({kind:'engine',at:P.engine,r:.45});if(v.hp<R.hull*.97)out.push({kind:'hull',at:P.hull,r:.45});
 if(carry==='can'||v.fuel<R.tank-1)out.push({kind:'filler',at:P.filler,r:.4});if(v.cans>0&&!carry||carry==='can')out.push({kind:'can',at:P.can,r:.4});if(P.hook&&!v.hitch||carry==='hook')out.push({kind:'hook',at:P.hook??[0,0,0],r:.45});if(P.winch&&v.hitch)out.push({kind:'winch',at:P.winch,r:.45});return out;
}
export function aimedPoint(v,p,carry=null,eye=1.6){
 let best=null,bs=1.5;const y0=(p.y??0)+eye,cp=Math.cos(p.pitch??0),d=[Math.sin(p.yaw)*cp,Math.sin(p.pitch??0),Math.cos(p.yaw)*cp];
 for(const q of pointsOf(v,{carry})){const w=spotOf(v,[q.at[0],q.at[2]]),e=[w.x-p.x,v.y+q.at[1]-y0,w.z-p.z],L=Math.hypot(...e);if(L>2.7||L<.05)continue;const k=(e[0]*d[0]+e[1]*d[1]+e[2]*d[2])/L;if(k<.55)continue;const s=Math.tan(Math.acos(Math.min(1,k)))*L/q.r;if(s<bs){bs=s;best={...q,x:w.x,y:v.y+q.at[1],z:w.z};}}return best;
}

// The machine inside a field operation. The simulation lends its own hands: `world` holds what it owns.
export function createRig(spec,at,world){
 const {site,player,mates,enemies,emit,slide,floor,nav,makeNoise,hitEnemy,shootFrom,sees,wet=false,rand,perks={}}=world,v=createRide(spec,at),R=RIDES[v.id];v.y=floor(v.x,v.z);
 let climb=null,out=0,seatWait=0,time=0,use=0,last=null,spent=false,said=0;player.carry=null;
 const pallets=(spec.pallets??scatter()).map((q,i)=>({id:'w'+i,x:q.x,z:q.z,yaw:q.yaw??0,state:q.state??'free'}));v.load=pallets.filter(q=>q.state==='bed').length;
 function scatter(){const list=[],r=rand;for(let t=0;t<260&&list.length<3;t++){const p=site.points[Math.floor(r()*site.points.length)],a=r()*6.283,d=9+r()*8,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Math.abs(x)>64||Math.abs(z)>64||Math.hypot(x,z+52)<16||site.boxes.some(b=>x>b.min[0]-2.4&&x<b.max[0]+2.4&&z>b.min[2]-2.4&&z<b.max[2]+2.4)||site.points.some(q=>Math.hypot(q.x-x,q.z-z)<7)||list.some(q=>Math.hypot(q.x-x,q.z-z)<12))continue;list.push({x,z,yaw:r()*6.283});}return list;}
 const crew=()=>mates.filter(m=>m.aboard),taken=s=>climb?.seat===s||player.vehicle&&player.seat===s||mates.some(m=>m.aboard&&m.place===s);
 // An empty wheel comes first when the player sits elsewhere: the machine must be able to leave.
 const places=()=>['drive',...(R.seats.gun?['gun']:[]),...(R.seats.sensor?['sensor']:[]),...R.bay].filter(s=>!taken(s)&&(s!=='drive'||player.vehicle&&player.seat!=='drive'));
 const tail=()=>spotOf(v,[0,-R.size[1]/2-1.1]),world2=([x,z])=>spotOf(v,[x,z]),free=w=>{const c=nav.center(nav.snap(w.x,w.z));return Math.hypot(c.x-w.x,c.z-w.z)<1.6?c:null;};
 const doorOf=s=>s==='sensor'||s==='drive'?s:'bay';
 function drop(m){const c=free(tail())??free(world2([R.size[0]/2+1,0]))??nav.center(nav.snap(v.x,v.z));m.aboard=false;m.place=null;m.x=c.x;m.z=c.z;m.y=floor(c.x,c.z);}
 function lose(){v.lost=true;v.on=false;v.speed=0;v.hitch=null;player.carry=null;climb=null;const c=wayOut('drive');mates.forEach(m=>{if(m.aboard)drop(m);});if(player.vehicle){player.vehicle=false;player.x=c.x;player.z=c.z;}emit('vehicleLost');}
 function wayOut(seat){for(const d of [R.seats[seat]?.door??[0,-R.size[1]/2-1.1],...Object.values(R.seats).map(q=>q.door),[R.size[0]/2+.9,0],[-R.size[0]/2-.9,0]]){const c=free(world2(d));if(c&&!pallets.some(q=>q.state!=='bed'&&Math.hypot(q.x-c.x,q.z-c.z)<1))return c;}return nav.center(nav.snap(v.x,v.z));}
 function block(dx,dz){const s=Math.sin(v.yaw),c=Math.cos(v.yaw),h=R.size[1]/2-R.radius,old=[v.x,v.z];let ex=0,ez=0,far=0;for(const k of [h,-h]){const o={x:old[0]+s*k,z:old[1]+c*k,y:v.y+.35},wx=o.x+dx,wz=o.z+dz;slide(o,dx,dz,R.radius,2.2);const q=Math.hypot(o.x-wx,o.z-wz);if(q>far){far=q;ex=o.x-wx;ez=o.z-wz;}}v.x=old[0]+dx+ex;v.z=old[1]+dz+ez;return far>.6*Math.hypot(dx,dz)&&far>.004;}
 function ram(dt){
  const fast=Math.abs(v.speed);for(const e of enemies){if(e.hp<=0||e.hidden||e.climb>.3)continue;const [x,z]=localOf(v,e),px=R.size[0]/2+.25-Math.abs(x),pz=R.size[1]/2+.25-Math.abs(z);if(px<=0||pz<=0)continue;
   if(fast>3.6&&z*v.speed>0){hitEnemy(e,(fast-2)*R.mass**.4*26*dt*6,'player','blast');v.speed*=1-dt*(R.mass<4?2.2:.7);if((e.rammed??-9)<time-1){e.rammed=time;v.wheels[z>0?0:v.wheels.length-1]=Math.max(0,v.wheels[z>0?0:v.wheels.length-1]-(R.mass<4?5:2));emit('rideHit',{x:e.x,z:e.z,speed:fast});}}
   push(e,x,z,px,pz,dt);}
  for(const m of mates)if(!m.aboard&&!m.down){const [x,z]=localOf(v,m),px=R.size[0]/2+.2-Math.abs(x),pz=R.size[1]/2+.2-Math.abs(z);if(px>0&&pz>0)push(m,x,z,px,pz,dt);}
 }
 function push(o,x,z,px,pz,dt){const k=Math.min(Math.min(px,pz),dt*7),l=px<pz?[Math.sign(x)||1,0]:[0,Math.sign(z)||1],s=Math.sin(v.yaw),c=Math.cos(v.yaw);slide(o,(l[0]*c+l[1]*s)*k,(-l[0]*s+l[1]*c)*k);}
 // Barrels follow the eyes at the pace of their motor; the rounds leave along the barrels, not along the eyes.
 function fireGun(want,dt,byHand){
  v.firing=Math.max(0,v.firing-dt);v.heat=Math.max(0,v.heat-dt*(v.jam?30:16));if(v.jam&&v.heat<=25)v.jam=false;if(v.change>0){v.change-=dt;if(v.change<=0){v.belts--;v.rounds=R.rounds;emit('rideBelt');}return;}
  if(!want||v.cool>0)return;if(v.rounds<=0||v.jam){if(byHand)emit('empty');v.cool=.4;return;}v.cool=.085;v.rounds--;v.heat+=2.6;v.firing=.12;if(v.heat>=HEAT_MAX){v.jam=true;emit('rideHeat');}
  const cp=Math.cos(v.aim),j=()=>(rand()-.5)*.018,yaw=v.gun+j(),pit=v.aim+j(),d=[Math.sin(yaw)*cp,Math.sin(pit),Math.cos(yaw)*cp],m=[v.x+Math.sin(v.gun)*1.5,v.y+3.05+Math.sin(v.aim)*1.5,v.z+Math.cos(v.gun)*1.5];let best=world.ray(m,d,90),hit=null;
  for(const e of enemies){if(e.hp<=0||e.hidden)continue;const rx=e.x-m[0],ry=e.mid-m[1],rz=e.z-m[2],t=rx*d[0]+ry*d[1]+rz*d[2];if(t<0||t>best)continue;const h=world.tall(e),r=.42+h*.16,dy=Math.max(0,Math.abs(ry-d[1]*t)-h*.45);if((rx-d[0]*t)**2+dy*dy+(rz-d[2]*t)**2<r*r){best=t;hit=e;}}
  if(hit)hitEnemy(hit,30,'player');makeNoise(v.x,v.z,55,true);emit('rideShot',{from:m,end:[m[0]+d[0]*best,m[1]+d[1]*best,m[2]+d[2]*best],hit:Boolean(hit),kind:hit?.kind,wall:!hit&&best<89});
 }
 const rig={ride:v,spec:R,pallets,get climb(){return climb;},get reach(){return player.vehicle&&player.seat==='sensor'?45:0;},girth:o=>player.vehicle?Math.max(0,girth(v,o)-.35):0,
  hurt(amount,from){const z=strikeRide(v,amount,from,rand());emit('rideHurt',{zone:z.zone,from:from?{x:from.x,z:from.z}:null});if(v.hp<=0)lose();return z.inside;},
  // Solid for whoever walks: a row of blocks along the hull.
  boxes(o){if(climb||player.vehicle)return [];const s=Math.sin(v.yaw),c=Math.cos(v.yaw),h=R.size[0]*.36,n=Math.ceil(R.size[1]/(h*1.7)),list=[];for(let i=0;i<n;i++){const k=(n===1?0:(i/(n-1)-.5)*(R.size[1]-h*2)),x=v.x+s*k,z=v.z+c*k;if(Math.abs(o.x-x)<h+.36&&Math.abs(o.z-z)<h+.36)continue;list.push({min:[x-h,v.y-1,z-h],max:[x+h,v.y+2.4,z+h]});}
   for(const q of pallets)if(q.state!=='bed'&&!(Math.abs(o.x-q.x)<1.05&&Math.abs(o.z-q.z)<1.05))list.push({min:[q.x-.7,floor(q.x,q.z)-1,q.z-.7],max:[q.x+.7,floor(q.x,q.z)+1.1,q.z+.7]});return list;},
  // B inside: the next free place that can be reached without going out.
  nextSeat(){if(!player.vehicle||seatWait>0)return;const l=Object.keys(R.seats),n=l.indexOf(player.seat);for(let i=1;i<=l.length;i++){const s=l[(n+i)%l.length];const m=mates.find(q=>q.aboard&&q.place===s);if(s===player.seat)return;if(m)m.place=player.seat;player.seat=s;seatWait=.6;v.sweep=0;emit('seat',{seat:s});return;}},
  // Returns true when the body of the player belongs to the machine this step.
  move(dt,input){
   time+=dt;seatWait=Math.max(0,seatWait-dt);v.cool=Math.max(0,v.cool-dt);
   if(climb){climb.t+=dt;const k=Math.min(1,climb.t/CLIMB_SECONDS),d=world2(R.seats[climb.seat].door);v.doors[doorOf(climb.seat)]=Math.sin(Math.min(1,k*1.6)*Math.PI*.5)*(k>.75?(1-k)*4:1);climb.k=climb.inward?k:1-k;player.x=climb.inward?climb.from.x+(d.x-climb.from.x)*Math.min(1,k*3):d.x;player.z=climb.inward?climb.from.z+(d.z-climb.from.z)*Math.min(1,k*3):d.z;player.y=floor(player.x,player.z);player.moving=0;
    if(k>=1){const s=climb.seat,inward=climb.inward;climb=null;v.doors[doorOf(s)]=0;if(inward){player.vehicle=true;player.seat=s;player.x=v.x;player.z=v.z;if(s==='drive'||crew().length)v.on=v.fuel>0;emit('vehicle',{on:true,seat:s,id:v.id});}else{const c=wayOut(s);player.x=c.x;player.z=c.z;player.y=floor(c.x,c.z);emit('vehicle',{on:false,id:v.id});}}return true;}
   if(!player.vehicle){this.idle(dt);if(player.carry==='hook'){const h=world2([0,-R.size[1]/2]),d=Math.hypot(player.x-h.x,player.z-h.z);if(d>R.cable){const k=(d-R.cable)/d;player.x+=(h.x-player.x)*k;player.z+=(h.z-player.z)*k;}}return false;}
   const seat=player.seat,mine=seat==='drive',chauffeur=!mine&&mates.some(m=>m.aboard&&m.place==='drive'&&!m.down);
   const i=mine?{forward:clamp(input.forward||0,-1,1),side:clamp(input.side||0,-1,1),brake:Boolean(input.jump)}:chauffeur?{forward:clamp(input.forward||0,-1,1)*.75,side:clamp(input.side||0,-1,1),brake:Boolean(input.jump)}:{brake:true};
   if(v.fuel>0&&(mine||chauffeur)&&!v.on){v.on=true;}if(v.fuel<=0&&v.on){v.on=false;emit('rideDry');}
   player.yaw=Number.isFinite(input.yaw)?input.yaw:player.yaw;player.pitch=clamp(Number.isFinite(input.pitch)?input.pitch:player.pitch,-1.2,1.2);player.crouch=false;
   const load=v.hitch?.5:1,o=stepRide(v,{...i,forward:(i.forward??0)*load,wet},dt,floor,block);if(o.crash>4.5){const k=(o.crash-3.5)*(R.mass<4?5:7);v.hp=Math.max(0,v.hp-k);const fr=v.speed<=0?0:v.wheels.length-2;v.wheels[fr]=Math.max(0,v.wheels[fr]-k*.9);v.wheels[fr+1]=Math.max(0,v.wheels[fr+1]-k*.9);v.glass=Math.max(0,v.glass-k*1.3);emit('rideCrash',{speed:o.crash,x:v.x,z:v.z});if(R.open&&o.crash>9)world.shaken(o.crash-6);if(v.hp<=0){lose();return true;}}
   ram(dt);tow(dt,false);player.x=v.x;player.z=v.z;player.y=floor(v.x,v.z);player.moving=Math.abs(v.speed)/6;if(v.on)makeNoise(v.x,v.z,R.noise*(.45+Math.min(1,Math.abs(v.speed)/7)*.55),true);
   for(const k in v.doors)v.doors[k]=Math.max(0,v.doors[k]-dt*2);v.ramp=Math.max(0,v.ramp-dt*(Math.abs(v.speed)>.6?1.2:crewWaiting()?-1.4:.7));v.ramp=Math.min(1,v.ramp);
   if(input.torch){v.lights=!v.lights;emit('rideLamps',{on:v.lights});}
   if(seat==='gun'){const dy=wrap(player.yaw-v.gun);v.gun=wrap(v.gun+clamp(dy,-dt*2.4,dt*2.4));v.aim+=clamp(clamp(player.pitch,-.22,.7)-v.aim,-dt*1.6,dt*1.6);if(input.reload&&v.change<=0&&v.belts>0&&v.rounds<R.rounds){v.change=2.6;emit('reload');}fireGun(Boolean(input.fire),dt,true);player.firing=v.firing>0;}
   else if(R.rounds){const m=mates.find(q=>q.aboard&&q.place==='gun'&&!q.down);if(m&&v.rounds>0){const h={x:v.x,z:v.z,y:v.y+1.7,yaw:v.gun};if(v.cool<=0){const e=shootFrom(h,42,24,.62,m.id);v.cool=e?.13:.3;if(e){v.goal=h.yaw;v.rounds--;v.firing=.12;makeNoise(v.x,v.z,50,true);}}if(v.goal!==undefined)v.gun=wrap(v.gun+clamp(wrap(v.goal-v.gun),-dt*2.4,dt*2.4));if(v.rounds<=0&&v.belts>0){v.belts--;v.rounds=R.rounds;}}v.firing=Math.max(0,v.firing-dt);v.heat=Math.max(0,v.heat-dt*16);}
   // The scout's dish: turned by the head, it paints what stands in its beam.
   if(seat==='sensor'){const on=Boolean(input.fire)&&v.fuel>0;v.sweep=clamp(v.sweep+(on?dt*1.6:-dt*1.2),0,1);v.dish=wrap((v.dish??v.yaw)+clamp(wrap(player.yaw-(v.dish??v.yaw)),-dt*1.9,dt*1.9));if(on&&v.sweep>.9){let n=0;for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-v.x,e.z-v.z)<95&&Math.abs(wrap(Math.atan2(e.x-v.x,e.z-v.z)-v.dish))<.3){if(!(e.spot>time0()))n++;e.spot=time0()+14;}if(n)emit('ridePing',{count:n});}}
   return true;
  },
  idle(dt){v.speed=0;v.on=v.on&&crew().length>0;for(const k in v.doors)v.doors[k]=Math.max(0,v.doors[k]-dt*2);v.firing=Math.max(0,v.firing-dt);v.heat=Math.max(0,v.heat-dt*16);v.ramp=clamp(v.ramp+(crew().length?dt*1.4:-dt*.7),0,1);stepRide(v,{brake:true},dt,floor,()=>false);},
  // Hands on the machine from outside, or a hand on the door from inside. True when it took the hand.
  work(dt,input){
   if(climb)return true;const held=Boolean(input.use),pressed=Boolean(input.usePressed);
   if(player.vehicle){player.prompt='vh_out';if(pressed&&Math.abs(v.speed)<1.2){v.speed=0;player.vehicle=false;player.carry=null;climb={seat:player.seat,inward:false,t:0,k:1,from:{x:player.x,z:player.z}};out=.5;emit('rideDoor',{x:v.x,z:v.z,open:true});}else if(pressed&&time-said>2){said=time;emit('rideMoving');}return true;}
   if(!held)spent=false;
   // A frame in reach: the hook goes on it.
   const q=pallets.find(k=>k.state!=='bed'&&Math.hypot(k.x-player.x,k.z-player.z)<1.95&&Math.abs(wrap(Math.atan2(k.x-player.x,k.z-player.z)-player.yaw))<.9);
   if(q&&!v.lost&&!v.hitch){player.prompt=player.carry==='hook'?'vh_hitch':R.cable?'vh_nohook':'vh_heavy';player.useNeed=player.carry==='hook'?1:0;if(player.carry==='hook'&&held&&!spent){use+=dt;player.reach=.35;if(use>=1){use=0;spent=true;player.carry=null;v.hitch=q.id;q.state='hooked';emit('rideHitch',{x:q.x,z:q.z});}}else use=0;player.use=use;return true;}
   const t=aimedPoint(v,player,player.carry);if(!t){use=0;last=null;if(player.carry){player.prompt=player.carry==='can'?'vh_hascan':'vh_hashook';if(input.flare||input.reload||input.grenade)return false;}return Boolean(player.carry);}
   const key=t.kind+(t.i??t.seat??'');if(key!==last){last=key;use=0;}player.point=t;
   const timed=(need,done)=>{player.useNeed=need;if(held&&!spent){use+=dt*(perks.work??1);player.reach=.35;if(use>=need){use=0;spent=true;done();}}else use=Math.max(0,use-dt*2);player.use=use;};
   if(t.kind==='door'){const seat=t.seat==='bay'?taken('gun')&&!mates.some(m=>m.aboard&&m.place==='gun')?'bay':'gun':t.seat;player.prompt=player.carry?'vh_hands':'vh_in_'+seat;player.use=0;if(pressed&&!player.carry){const m=mates.find(k=>k.aboard&&k.place===seat);if(m)m.place=null;climb={seat,inward:true,t:0,k:0,from:{x:player.x,z:player.z}};if(m)m.place=places()[0]??'bay9';emit('rideDoor',{x:t.x,z:t.z,open:true});}return true;}
   if(t.kind==='can'){player.prompt=player.carry==='can'?'vh_canback':'vh_cantake';player.use=0;if(pressed){if(player.carry==='can'){player.carry=null;v.cans++;}else{player.carry='can';v.cans--;}player.reach=.35;emit('rideCan',{x:t.x,z:t.z});}return true;}
   if(t.kind==='filler'){if(player.carry!=='can'){player.prompt=v.cans?'vh_needcan':'vh_nocan';player.use=0;return true;}player.prompt=v.fuel>=R.tank-1?'vh_full':'vh_pour';if(v.fuel<R.tank-1)timed(POUR_SECONDS,()=>{player.carry=null;v.fuel=Math.min(R.tank,v.fuel+CAN_LITRES);emit('rideFuel',{x:t.x,z:t.z});});else player.use=0;player.pouring=held&&!spent&&use>0;return true;}
   if(t.kind==='hook'){player.prompt=player.carry==='hook'?'vh_hookback':'vh_hooktake';player.use=0;if(pressed){player.carry=player.carry==='hook'?null:'hook';player.reach=.35;emit('rideCan',{x:t.x,z:t.z});}return true;}
   if(t.kind==='winch'){player.prompt='vh_winch';player.use=0;player.useNeed=0;v.reel=held;if(held){player.reach=.35;tow(dt,true);makeNoise(v.x,v.z,18);}return true;}
   // Wheels, engine, plates: one repair kit each, and as long as it takes.
   if(player.carry){player.prompt='vh_hands';player.use=0;return true;}if(!v.kits){player.prompt='vh_nokit';player.use=0;return true;}
   player.prompt='vh_fix_'+t.kind;timed(FIX_SECONDS[t.kind],()=>{v.kits--;if(t.kind==='wheel')v.wheels[t.i]=100;else if(t.kind==='engine')v.engine=Math.min(100,v.engine+60);else v.hp=Math.min(R.hull,v.hp+R.hull*.35);emit('rideFixed',{part:t.kind,x:t.x,z:t.z});});if(use>0)makeNoise(player.x,player.z,t.kind==='hull'?14:7);player.fixing=use>0?t.kind:null;return true;
  },
  // Marines walk to the ramp and climb in one after the other; they come out the same way.
  mate(m,i,dt,walk,order){
   if(m.down){if(m.aboard)drop(m);return false;}const riding=player.vehicle||climb?.inward;
   if(m.aboard){m.x=v.x;m.z=v.z;m.y=floor(v.x,v.z);m.moving=0;if(!riding){out-=dt;if(out<=0&&(v.ramp>.6||!R.seats.gun)){out=.55;drop(m);}}return true;}
   if(!riding||v.lost||['hold','evacuate','task'].includes(order)||Math.abs(v.speed)>1.4||Math.hypot(m.x-v.x,m.z-v.z)>22)return false;const s=places();if(!s.length)return false;
   const d=tail();if(Math.hypot(m.x-d.x,m.z-d.z)>1.15){walk(m,'ramp',d.x,d.z,5.4,dt);return true;}if((m.climbAt??0)>time)return true;m.aboard=true;m.place=s[0];for(const k of mates)k.climbAt=time+.45;emit('rideMate',{id:m.id});return true;
  },
  checkpoint:()=>({id:v.id,hull:v.hp/R.hull*100,engine:v.engine,glass:v.glass,wheels:[...v.wheels],fuel:v.fuel,cans:v.cans,kits:v.kits,rounds:v.rounds,belts:v.belts,x:v.x,z:v.z,yaw:v.yaw,lost:v.lost,pallets:pallets.map(q=>({x:q.x,z:q.z,yaw:q.yaw,state:q.state==='hooked'?'free':q.state}))}),
  // Only what stands by the ramp is lifted off.
  outcome:()=>({id:v.id,hull:Math.max(v.lost?8:0,v.hp/R.hull*100),engine:v.engine,glass:v.glass,wheels:[...v.wheels],fuel:v.fuel,lost:v.lost,salvage:!v.lost&&Math.hypot(v.x-site.exit.x,v.z-site.exit.z)<22?pallets.filter(q=>q.state==='bed').length:0})
 };
 const time0=()=>world.now(),crewWaiting=()=>Math.abs(v.speed)<1.4&&places().length>0&&mates.some(m=>!m.aboard&&!m.down&&Math.hypot(m.x-v.x,m.z-v.z)<9);
 function tow(dt,reel){
  if(!v.hitch)return;const q=pallets.find(k=>k.id===v.hitch),h=world2([0,-R.size[1]/2-.2]),d=Math.hypot(q.x-h.x,q.z-h.z);v.line??=d;v.line=reel?Math.max(.8,v.line-WINCH_SPEED*dt):Math.max(v.line,Math.min(d,R.cable*.5));
  if(d>v.line){const k=(d-v.line)/d;q.x+=(h.x-q.x)*k;q.z+=(h.z-q.z)*k;q.yaw+=wrap(Math.atan2(h.x-q.x,h.z-q.z)-q.yaw)*Math.min(1,dt*1.5);q.drag=time0();if(!reel)v.speed*=1-dt*.5;}
  if(reel&&d<1.1){v.hitch=null;v.line=undefined;if(v.load<R.bed){q.state='bed';v.load++;q.slot=v.load-1;emit('rideLoaded',{x:h.x,z:h.z,count:v.load});}else q.state='free';}
 }
 pallets.filter(q=>q.state==='bed').forEach((q,i)=>q.slot=i);return rig;
}
