// V224 — On foot in a mapped place: real walls (any polygon), slopes, quays, bridges, and a few people of the zone going about.
import {aimedFixture,createHold} from '../game/aboard.mjs';
import {createDecks} from './decks.mjs';
import {createHouses} from './houses.mjs';
import {streetOf} from './street.mjs';
export {createDecks};
import {CRAFT,createSolids} from './solids.mjs';
export {CRAFT,createSolids};
import {luck} from './zone.mjs';
import {createLife} from './life.mjs';
import {createEarthRide} from './drive.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),BODY=.34,OPEN=1e6,FAR_SIGHT=84;
// Strolls: along real streets, a metre off the roadway.
function strolls(zone,count){
 const out=[],near=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dz)/(dx*dx+dz*dz||1e-9)));return Math.hypot(a[0]+dx*t,a[1]+dz*t);};
 const list=(zone.roadsNear?.(0,0,140)??zone.roads).filter(r=>!r.bridge&&r.w>=3.5&&r.kind!=='motorway').map(r=>{let d=Infinity;for(let i=1;i<r.pts.length;i++)d=Math.min(d,near(r.pts[i-1],r.pts[i]));return {r,d};}).filter(q=>q.d<130).sort((a,b)=>a.d-b.d);
 for(const {r} of list){if(out.length>=count)break;const s=luck(r.pts[0][0],r.pts[0][1],11)<.5?-1:1;let run=[],best=[];const cut=()=>{if(run.length>best.length)best=run;run=[];};
  for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const n=Math.ceil(L/9),o=s*(r.w/2+.9);for(let k=i===1?0:1;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n-(b[1]-a[1])/L*o,z=a[1]+(b[1]-a[1])*k/n+(b[0]-a[0])/L*o;if(Math.hypot(x,z)<170&&Math.hypot(x,z)>10&&!zone.blocked(x,z,.4)&&!zone.wetAt(x,z))run.push({x,z});else cut();}}
  cut();if(best.length>2)out.push(best);}
 return out;
}
export function createEarthWalk(zone,{people=14,guards=4,label=()=>'',dark=false,jobs=null,life:around=null,ride:unit=null}={}){
 // The craft lands with its ramp towards the open side.
 let yaw=0,room=-1;for(let k=0;k<16;k++){const a=k/16*6.283;let d=0;while(d<26&&!zone.blocked(-Math.sin(a)*(8+d),-Math.cos(a)*(8+d),1)&&!zone.wetAt(-Math.sin(a)*(8+d),-Math.cos(a)*(8+d)))d+=2;const wings=[-1,1].reduce((n,s)=>n+(zone.blocked(Math.cos(a)*s*5,-Math.sin(a)*s*5,.6)?-30:0)+(zone.blocked(Math.sin(a)*8,Math.cos(a)*8,1)?-15:0),0);if(d+wings>room||room<0&&k===0){room=d+wings;yaw=a;}}
 const solids=createSolids(zone,yaw),deckAt=createDecks(zone),ct=Math.cos(yaw),st=Math.sin(yaw),craftAt=(x,z)=>({x:x*ct+z*st,z:-x*st+z*ct});
 // Bridges are walked over from their ends and passed under from below.
 const street=streetOf(zone),houses=createHouses(zone,{solids,dark,jobs}),ground=(x,z,y=Infinity)=>{const h=houses.floor(x,z,y);if(h!==null)return h;const g=zone.land(x,z),d=deckAt(x,z,Math.max(y,g)+.9);return d===null?g:zone.wetAt(x,z)?d:Math.max(d,g);};
 const board=craftAt(CRAFT.side,CRAFT.boardZ-1.2),lever={id:'earth-board',kind:'lever',...board,y:zone.land(board.x,board.z)+1.02,yaw:yaw+Math.PI/2,r:.34,reach:2.3,hold:1.3,act:['earthBoard'],free:true,index:'earth',label,state:()=>'next'};
 const start=craftAt(CRAFT.side+2.4,CRAFT.boardZ-1.8),player={x:start.x,z:start.z,y:0,yaw:yaw+Math.PI/2,pitch:0,vx:0,vz:0,moving:0,crouch:false,reach:0,use:0};player.y=ground(player.x,player.z);solids.settle(player);
 const site={id:zone.id,seed:Math.round(Math.abs(zone.lat*1000)),env:'surface',indoor:false,rooms:[],boxes:[],doors:[],vents:[],lamps:zone.lamps,props:[],stations:[],links:[],spawn:start,ground:(x,z)=>ground(x,z,player.y),ray:(o,d,max)=>solids.ray(o,d,max),height:0,bounds:{minX:-OPEN,maxX:OPEN,minZ:-OPEN,maxZ:OPEN}};
 const paths=strolls(zone,people+2),npcs=[];
 const add=(n,at)=>{const o={...n,...at,y:0,yaw:luck(at.x,at.z)*6.28,moving:0,wait:1+luck(at.x,at.z,3)*7,talking:0,i:npcs.length};solids.settle(o);if(zone.wetAt(o.x,o.z)||zone.blocked(o.x,o.z,.2))return;o.y=ground(o.x,o.z);npcs.push(o);};
 if(paths.length&&!around)Array.from({length:people},(_,i)=>paths[i%paths.length]).forEach((path,i)=>{const n=Math.floor(luck(i,path.length,5)*path.length);add({id:'earth'+i,look:i*3+Math.floor(luck(i,i)*9),child:i%9===7,sex:i%2?'female':'male',civil:true,path,at:n,way:1,pace:1.05+luck(i,3)*.45},{x:path[n].x,z:path[n].z});});
 // The zone's own guards: two by the craft, the others on the nearest streets.
 for(let i=0;i<guards;i++){const post=i<2,p=post?craftAt(i?-7.2:7.6,i?-9:-10.5):paths[(i*3)%Math.max(1,paths.length)]?.[0];if(p)add({id:'eguard'+i,outfit:'merc',post,path:post?null:paths[(i*3)%paths.length],at:0,way:1,pace:1.2},{x:p.x,z:p.z});}
 const hold=createHold(),life=around&&createLife(zone,{...around,slots:people,ground,settle:o=>solids.settle(o,.22)});if(life)npcs.push(...life.crowd.figures);let time=0,edge=0,reach=1,beat=0;for(let n=0;n<12&&!street.follow(solids,player.x,player.z);n++);solids.settle(player);
 const machine=unit&&createEarthRide(zone,{unit,player,site,solids,ground,deckAt,yaw,exit:board,rand:()=>luck(time*97,player.x*13,5)});if(machine){machine.bind(life?{push:(o,r)=>life.cars.push(o,r)??life.movers.push(o,r)}:null);solids.settle(player);machine.push(player);}
 const ahead=(x,z,dx,dz)=>{if(zone.stream)return zone.stream.ahead(x,z,dx,dz);const l=Math.hypot(dx,dz)||1;for(let d=6;d<=90;d+=6)if(zone.ready?.(x+dx/l*d,z+dz/l*d)===false)return d-6;return 90;};
 const go=(o,dx,dz,r=BODY)=>{const x=o.x,z=o.z,try1=(a,b)=>{o.x=x+a;o.z=z+b;solids.settle(o,r);const g=ground(o.x,o.z,o.y),run=Math.hypot(o.x-x,o.z-z);const inside=zone.blocked(o.x,o.z),low=deckAt.over(o.x,o.z,Math.max(o.y,g)+.9),wet=zone.wetAt(o.x,o.z)&&deckAt(o.x,o.z,o.y+.9)===null||low!==null&&low-g<1.95;if(inside||wet||o.y-g>1.7||zone.ready?.(o.x,o.z)===false||run>1e-4&&(g-o.y)/run>1.15&&g-o.y>.26){o.x=x;o.z=z;return false;}return true;};return try1(dx,dz)||try1(dx,0)||try1(0,dz);};
 // At the wheel the same: the machine loses its speed over the last loaded metres, whatever the foot does, and can always turn back.
 const rein=(dt,input)=>{const v=machine.rig.ride,way=Math.abs(v.speed)>.3?Math.sign(v.speed):Math.sign(input.forward||0);if(!way){edge=0;return input;}const a=ahead(v.x,v.z,Math.sin(v.yaw)*way,Math.cos(v.yaw)*way),most=a>=FAR_SIGHT?1e3:Math.sqrt(8*Math.max(0,a-12)),held=Math.abs(v.speed)>most||most<1;if(held)v.speed=way*Math.min(Math.abs(v.speed),most);edge=held&&most<4&&(input.forward||0)*way>0?edge+dt:0;return most<1&&(input.forward||0)*way>0?{...input,forward:0}:input;};
 const crowd=dt=>{
   for(const p of npcs){if(p.crowd)continue;const d=Math.hypot(player.x-p.x,player.z-p.z);p.talking=Math.max(0,p.talking-dt);const face=(x,z,q)=>{p.yaw+=wrap(Math.atan2(x-p.x,z-p.z)-p.yaw)*Math.min(1,dt*q);};
    if(p.talking>0||d<1.7){p.moving=0;face(player.x,player.z,4);continue;}if(!p.path){p.moving=0;if(d<9)face(player.x,player.z,1.5);continue;}
    if(p.wait>0){p.wait-=dt;p.moving=0;continue;}const t=p.path[p.at],L=Math.hypot(t.x-p.x,t.z-p.z);if(L<.6||p.stuck>1.5){p.stuck=0;p.at+=p.way;if(p.at<0||p.at>=p.path.length){p.way*=-1;p.at+=2*p.way;p.wait=3+luck(p.x,p.z,7)*8;}p.at=Math.max(0,Math.min(p.path.length-1,p.at));continue;}
    const ox=p.x,oz=p.z;go(p,(t.x-p.x)/L*p.pace*dt,(t.z-p.z)/L*p.pace*dt,.3);const m=Math.hypot(p.x-ox,p.z-oz)/dt;p.stuck=m<p.pace*.3?(p.stuck??0)+dt:0;p.moving=m<.1?0:p.pace;p.y=ground(p.x,p.z,p.y);face(t.x,t.z,6);}
 };
 return {site,zone,player,npcs,yaw,lever,street,life,machine,op:machine?.op??null,solids,houses,get fixtures(){return [lever,...houses.fixtures];},get time(){return time;},get edge(){return edge;},
  step(dt,input={}){
   time+=dt;this.heard=houses.step(dt,player,npcs);if((beat-=dt)<0)beat=street.follow(solids,player.x,player.z)?.5:.05;player.yaw=input.yaw??player.yaw;player.pitch=Math.max(-1.4,Math.min(1.4,input.pitch??player.pitch));player.crouch=Boolean(input.crouch);
   if(life)life.ride=machine?.discs()??null,life.driving=Boolean(machine?.driving);player.armed=Boolean(player.vehicle&&player.seat==='gun');
   if(machine?.driving){input=rein(dt,input);zone.stream?.step(player,dt);}
   if(machine?.move(dt,input)){player.vx=player.vz=0;if(life){life.step(dt,player,npcs);const h=machine.hurt();if(h>0){life.body.health=Math.max(8,life.body.health-h);life.body.calm=0;}}crowd(dt);return;}
   const f=input.forward||0,s=input.side||0,n=Math.max(1,Math.hypot(f,s)),sp=player.crouch?1.6:input.sprint?5.6:3,wx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)/n*sp,wz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*s)/n*sp;let k=Math.min(1,dt*10);
   // Where the plan runs out the step shortens and stops: no wall, and it opens again as soon as the next tile is in.
   {const wish=Math.hypot(wx,wz)>.5,to=wish?Math.max(0,Math.min(1,(ahead(player.x,player.z,wx,wz)-6)/40)):1;reach+=(to-reach)*Math.min(1,dt*(to<reach?6:2));edge=wish&&reach<.45?edge+dt:0;}
   if(player.reel>0){player.reel-=dt;k*=.12;}player.vx+=(wx*reach-player.vx)*k;player.vz+=(wz*reach-player.vz)*k;const bx=player.x,bz=player.z;zone.stream?.step(player,dt);let left=dt;while(left>1e-4){const q=Math.min(left,.05);go(player,player.vx*q,player.vz*q);left-=q;}
   player.moving=Math.hypot(player.x-bx,player.z-bz)/dt;const g=ground(player.x,player.z,player.y);player.y+=(g-player.y)*Math.min(1,dt*14);
   if(life){life.step(dt,player,npcs);if(zone.blocked(player.x,player.z)||zone.wetAt(player.x,player.z)&&deckAt(player.x,player.z,player.y+.9)===null){player.x=bx;player.z=bz;}else solids.settle(player);machine?.push(player);}
   crowd(dt);
  },
  press:()=>null,
  // Back on their feet beside the craft, after a bad knock.
  revive(){Object.assign(player,{x:start.x,z:start.z,vx:0,vz:0,reel:0,yaw:yaw+Math.PI/2});solids.settle(player);player.y=ground(player.x,player.z);if(life){life.body.health=55;life.body.calm=0;}},
  work(dt,input={}){if(machine?.work(dt,input)){player.device=null;return null;}if(machine){player.use=0;player.fixing=null;}const eye=player.crouch?1.05:1.66,fx=aimedFixture(this.fixtures,player,eye),done=hold.step(fx,{held:Boolean(input.use),pressed:Boolean(input.usePressed),dt});player.device=fx;player.useNeed=1;player.use=hold.use;if(fx&&(hold.use>0&&input.use||done))player.reach=.3;return done;},
  focus(){if(player.vehicle&&Math.abs(machine.rig.ride.speed)>1.2)return null;if(player.prompt)return {type:'ride',id:player.prompt,panel:player.vehicle||!player.point?null:player.point};const fx=aimedFixture(this.fixtures,player);if(fx)return {type:'fixture',fx,panel:fx};let best=null,bd=2.5;for(const p of npcs){if(p.hidden)continue;const d=Math.hypot(p.x-player.x,p.z-player.z),k=d+Math.abs(wrap(Math.atan2(p.x-player.x,p.z-player.z)-player.yaw))*.5;if(d<2.3&&k<bd){bd=k;best={type:'npc',id:p.id,npc:p};}}return best;}
 };
}
