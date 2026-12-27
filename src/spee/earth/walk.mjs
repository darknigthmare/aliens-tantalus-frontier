// V224 — On foot in a mapped place: real walls (any polygon), slopes, quays, bridges, and a few people of the zone going about.
import {aimedFixture,createHold} from '../game/aboard.mjs';
import {createDecks} from './decks.mjs';
import {createHouses} from './houses.mjs';
import {streetOf} from './street.mjs';
export {createDecks};
import {PLAY,luck} from './zone.mjs';
import {createLife} from './life.mjs';
import {createEarthRide} from './drive.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),BODY=.34,CELL=8;
// The craft stands at the origin, nose to the clearest side; its hull blocks the way like any wall.
export const CRAFT=Object.freeze({half:1.9,nose:6.6,tail:-7.2,boardZ:-5.4,side:3.1});
export function createSolids(zone,yaw=0){
 const cells=new Map(),mine=new Map(),gone=new Map();let owner=null;const put=(a,b,y0,y1)=>{const s={ax:a[0],az:a[1],bx:b[0],bz:b[1],y0,y1};if(owner)(mine.get(owner)??mine.set(owner,[]).get(owner)).push(s);for(let j=Math.floor((Math.min(a[1],b[1])-.6)/CELL);j<=Math.floor((Math.max(a[1],b[1])+.6)/CELL);j++)for(let i=Math.floor((Math.min(a[0],b[0])-.6)/CELL);i<=Math.floor((Math.max(a[0],b[0])+.6)/CELL);i++){const k=i+','+j;if(cells.has(k))cells.get(k).push(s);else cells.set(k,[s]);}};
 for(const b of zone.buildings){if(!b.near||b.low>2.4)continue;owner=b.id;for(const r of b.rings)for(let i=0,j=r.length-1;i<r.length;j=i++)put(r[j],r[i],b.y0,b.y1+2);}owner=null;
 const c=Math.cos(yaw),s=Math.sin(yaw),at=(x,z)=>[x*c+z*s,-x*s+z*c],C=CRAFT,q=[at(-C.half,C.nose),at(C.half,C.nose),at(C.half,C.tail),at(-C.half,C.tail)];for(let i=0;i<4;i++)put(q[i],q[(i+1)%4],-2,3.4);
 for(const p of zone.parked??[]){const [w,h,l]=p.size,f=(x,z)=>[p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),p.z-x*Math.sin(p.yaw)+z*Math.cos(p.yaw)],k=[f(-w/2,l/2),f(w/2,l/2),f(w/2,-l/2),f(-w/2,-l/2)];for(let i=0;i<4;i++)put(k[i],k[(i+1)%4],p.y-1,p.y+h);}
 for(const p of zone.posts??[]){const b=p.booth,h=1.05,f=(x,z)=>[b.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),b.z-x*Math.sin(p.yaw)+z*Math.cos(p.yaw)],k=[f(-h,h),f(h,h),f(h,-h),f(-h,-h)];for(let i=0;i<4;i++)put(k[i],k[(i+1)%4],zone.land(b.x,b.z)-1,zone.land(b.x,b.z)+3);}
 const near=(x,z)=>cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))??[];
 // Same calls as in solids.mjs: walls filed under a name, taken away, given back.
 const take=id=>{const l=mine.get(id);if(!l)return null;const S=new Set(l);for(const s of l)for(let j=Math.floor((Math.min(s.az,s.bz)-.6)/CELL);j<=Math.floor((Math.max(s.az,s.bz)+.6)/CELL);j++)for(let i=Math.floor((Math.min(s.ax,s.bx)-.6)/CELL);i<=Math.floor((Math.max(s.ax,s.bx)+.6)/CELL);i++){const k=i+','+j,c=cells.get(k);if(c?.some(q=>S.has(q)))cells.set(k,c.filter(q=>!S.has(q)));}mine.delete(id);return l;};
 const add=(id,list)=>{take(id);owner=id;for(const s of list)put([s.ax,s.az],[s.bx,s.bz],s.y0,s.y1);owner=null;};
 return {near,add,remove(id){const l=take(id);if(l&&!id.startsWith('house:'))gone.set(id,l);},restore(id){const l=gone.get(id);if(l){gone.delete(id);add(id,l);}},
  // Pushes a disc out of every wall it touches.
  settle(o,r=BODY){for(let n=0;n<4;n++){let hit=false;for(const w of near(o.x,o.z)){if((o.y??0)>w.y1-.1||(o.y??0)+1.7<w.y0)continue;const dx=w.bx-w.ax,dz=w.bz-w.az,L=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((o.x-w.ax)*dx+(o.z-w.az)*dz)/L)),px=o.x-w.ax-dx*t,pz=o.z-w.az-dz*t,d=Math.hypot(px,pz);if(d>=r)continue;hit=true;if(d>1e-6){o.x+=px/d*(r-d);o.z+=pz/d*(r-d);}else{const l=Math.sqrt(L);o.x+=-dz/l*r;o.z+=dx/l*r;}}if(!hit)return n;}return 4;},
  ray(o,d,max){let best=max;const h=Math.hypot(d[0],d[2]);if(h<1e-6)return max;const seen=new Set();for(let s=0;s<=max*h+CELL;s+=CELL*.45){const x=o[0]+d[0]/h*s,z=o[2]+d[2]/h*s;for(const w of near(x,z)){if(seen.has(w))continue;seen.add(w);const ex=w.bx-w.ax,ez=w.bz-w.az,k=d[0]*ez-d[2]*ex;if(Math.abs(k)<1e-9)continue;const t=((w.ax-o[0])*ez-(w.az-o[2])*ex)/k,u=((w.ax-o[0])*d[2]-(w.az-o[2])*d[0])/k;if(t>.01&&t<best&&u>=0&&u<=1){const y=o[1]+d[1]*t;if(y>=w.y0&&y<=w.y1)best=t;}}if(best<s/h-CELL)break;}return best;}};
}
// Strolls: along real streets, a metre off the roadway.
function strolls(zone,count){
 const out=[],near=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dz)/(dx*dx+dz*dz||1e-9)));return Math.hypot(a[0]+dx*t,a[1]+dz*t);};
 const list=zone.roads.filter(r=>!r.bridge&&r.w>=3.5&&r.kind!=='motorway').map(r=>{let d=Infinity;for(let i=1;i<r.pts.length;i++)d=Math.min(d,near(r.pts[i-1],r.pts[i]));return {r,d};}).filter(q=>q.d<130).sort((a,b)=>a.d-b.d);
 for(const {r} of list){if(out.length>=count)break;const s=luck(r.pts[0][0],r.pts[0][1],11)<.5?-1:1;let run=[],best=[];const cut=()=>{if(run.length>best.length)best=run;run=[];};
  for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const n=Math.ceil(L/9),o=s*(r.w/2+.9);for(let k=i===1?0:1;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n-(b[1]-a[1])/L*o,z=a[1]+(b[1]-a[1])*k/n+(b[0]-a[0])/L*o;if(Math.hypot(x,z)<170&&Math.hypot(x,z)>10&&!zone.blocked(x,z,.4)&&!zone.wetAt(x,z))run.push({x,z});else cut();}}
  cut();if(best.length>2)out.push(best);}
 return out;
}
export function createEarthWalk(zone,{people=14,guards=4,label=()=>'',dark=false,life:around=null,ride:unit=null}={}){
 // The craft lands with its ramp towards the open side.
 let yaw=0,room=-1;for(let k=0;k<16;k++){const a=k/16*6.283;let d=0;while(d<26&&!zone.blocked(-Math.sin(a)*(8+d),-Math.cos(a)*(8+d),1)&&!zone.wetAt(-Math.sin(a)*(8+d),-Math.cos(a)*(8+d)))d+=2;const wings=[-1,1].reduce((n,s)=>n+(zone.blocked(Math.cos(a)*s*5,-Math.sin(a)*s*5,.6)?-30:0)+(zone.blocked(Math.sin(a)*8,Math.cos(a)*8,1)?-15:0),0);if(d+wings>room||room<0&&k===0){room=d+wings;yaw=a;}}
 const solids=createSolids(zone,yaw),deckAt=createDecks(zone),ct=Math.cos(yaw),st=Math.sin(yaw),craftAt=(x,z)=>({x:x*ct+z*st,z:-x*st+z*ct});
 // Bridges are walked over from their ends and passed under from below.
 const street=streetOf(zone),houses=createHouses(zone,{solids,dark}),ground=(x,z,y=Infinity)=>{const h=houses.floor(x,z,y);if(h!==null)return h;const g=zone.land(x,z),d=deckAt(x,z,Math.max(y,g)+.9);return d===null?g:zone.wetAt(x,z)?d:Math.max(d,g);};
 const board=craftAt(CRAFT.side,CRAFT.boardZ-1.2),lever={id:'earth-board',kind:'lever',...board,y:zone.land(board.x,board.z)+1.02,yaw:yaw+Math.PI/2,r:.34,reach:2.3,hold:1.3,act:['earthBoard'],free:true,index:'earth',label,state:()=>'next'};
 const start=craftAt(CRAFT.side+2.4,CRAFT.boardZ-1.8),player={x:start.x,z:start.z,y:0,yaw:yaw+Math.PI/2,pitch:0,vx:0,vz:0,moving:0,crouch:false,reach:0,use:0};player.y=ground(player.x,player.z);solids.settle(player);
 const site={id:zone.id,seed:Math.round(Math.abs(zone.lat*1000)),env:'surface',indoor:false,rooms:[],boxes:[],doors:[],vents:[],lamps:zone.lamps,props:[],stations:[],links:[],spawn:start,ground:(x,z)=>ground(x,z,player.y),ray:(o,d,max)=>solids.ray(o,d,max),height:0,bounds:{minX:-PLAY,maxX:PLAY,minZ:-PLAY,maxZ:PLAY}};
 const paths=strolls(zone,people+2),npcs=[];
 const add=(n,at)=>{const o={...n,...at,y:0,yaw:luck(at.x,at.z)*6.28,moving:0,wait:1+luck(at.x,at.z,3)*7,talking:0,i:npcs.length};solids.settle(o);if(zone.wetAt(o.x,o.z)||zone.blocked(o.x,o.z,.2))return;o.y=ground(o.x,o.z);npcs.push(o);};
 if(paths.length&&!around)Array.from({length:people},(_,i)=>paths[i%paths.length]).forEach((path,i)=>{const n=Math.floor(luck(i,path.length,5)*path.length);add({id:'earth'+i,look:i*3+Math.floor(luck(i,i)*9),child:i%9===7,sex:i%2?'female':'male',civil:true,path,at:n,way:1,pace:1.05+luck(i,3)*.45},{x:path[n].x,z:path[n].z});});
 // The zone's own guards: two by the craft, the others on the nearest streets.
 for(let i=0;i<guards;i++){const post=i<2,p=post?craftAt(i?-7.2:7.6,i?-9:-10.5):paths[(i*3)%Math.max(1,paths.length)]?.[0];if(p)add({id:'eguard'+i,outfit:'merc',post,path:post?null:paths[(i*3)%paths.length],at:0,way:1,pace:1.2},{x:p.x,z:p.z});}
 const hold=createHold(),life=around&&createLife(zone,{...around,slots:people,ground,settle:o=>solids.settle(o,.22)});if(life)npcs.push(...life.crowd.figures);let time=0,edge=0,beat=0;for(let n=0;n<12&&!street.follow(solids,player.x,player.z);n++);solids.settle(player);
 const machine=unit&&createEarthRide(zone,{unit,player,site,solids,ground,deckAt,yaw,exit:board,rand:()=>luck(time*97,player.x*13,5)});if(machine){machine.bind(life?{push:(o,r)=>life.cars.push(o,r)??life.movers.push(o,r)}:null);solids.settle(player);machine.push(player);}
 const go=(o,dx,dz,r=BODY)=>{const x=o.x,z=o.z,try1=(a,b)=>{o.x=x+a;o.z=z+b;solids.settle(o,r);const g=ground(o.x,o.z,o.y),run=Math.hypot(o.x-x,o.z-z);const inside=zone.blocked(o.x,o.z),low=deckAt.over(o.x,o.z,Math.max(o.y,g)+.9),wet=zone.wetAt(o.x,o.z)&&deckAt(o.x,o.z,o.y+.9)===null||low!==null&&low-g<1.95;if(inside||wet||o.y-g>1.7||Math.hypot(o.x,o.z)>PLAY||run>1e-4&&(g-o.y)/run>1.15&&g-o.y>.26){o.x=x;o.z=z;return false;}return true;};return try1(dx,dz)||try1(dx,0)||try1(0,dz);};
 const crowd=dt=>{
   for(const p of npcs){if(p.crowd)continue;const d=Math.hypot(player.x-p.x,player.z-p.z);p.talking=Math.max(0,p.talking-dt);const face=(x,z,q)=>{p.yaw+=wrap(Math.atan2(x-p.x,z-p.z)-p.yaw)*Math.min(1,dt*q);};
    if(p.talking>0||d<1.7){p.moving=0;face(player.x,player.z,4);continue;}if(!p.path){p.moving=0;if(d<9)face(player.x,player.z,1.5);continue;}
    if(p.wait>0){p.wait-=dt;p.moving=0;continue;}const t=p.path[p.at],L=Math.hypot(t.x-p.x,t.z-p.z);if(L<.6||p.stuck>1.5){p.stuck=0;p.at+=p.way;if(p.at<0||p.at>=p.path.length){p.way*=-1;p.at+=2*p.way;p.wait=3+luck(p.x,p.z,7)*8;}p.at=Math.max(0,Math.min(p.path.length-1,p.at));continue;}
    const ox=p.x,oz=p.z;go(p,(t.x-p.x)/L*p.pace*dt,(t.z-p.z)/L*p.pace*dt,.3);const m=Math.hypot(p.x-ox,p.z-oz)/dt;p.stuck=m<p.pace*.3?(p.stuck??0)+dt:0;p.moving=m<.1?0:p.pace;p.y=ground(p.x,p.z,p.y);face(t.x,t.z,6);}
 };
 return {site,zone,player,npcs,yaw,lever,life,machine,op:machine?.op??null,solids,houses,get fixtures(){return [lever,...houses.fixtures];},get time(){return time;},get edge(){return edge;},
  step(dt,input={}){
   time+=dt;this.heard=houses.step(dt,player,npcs);if((beat-=dt)<0)beat=street.follow(solids,player.x,player.z)?.5:.05;player.yaw=input.yaw??player.yaw;player.pitch=Math.max(-1.4,Math.min(1.4,input.pitch??player.pitch));player.crouch=Boolean(input.crouch);
   if(life)life.ride=machine?.discs()??null,life.driving=Boolean(machine?.driving);player.armed=Boolean(player.vehicle&&player.seat==='gun');
   if(machine?.move(dt,input)){player.vx=player.vz=0;edge=0;if(life){life.step(dt,player,npcs);const h=machine.hurt();if(h>0){life.body.health=Math.max(8,life.body.health-h);life.body.calm=0;}}crowd(dt);return;}
   const f=input.forward||0,s=input.side||0,n=Math.max(1,Math.hypot(f,s)),sp=player.crouch?1.6:input.sprint?5.6:3,wx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)/n*sp,wz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*s)/n*sp;let k=Math.min(1,dt*10);
   if(player.reel>0){player.reel-=dt;k*=.12;}player.vx+=(wx-player.vx)*k;player.vz+=(wz-player.vz)*k;const bx=player.x,bz=player.z,rim=Math.hypot(player.x,player.z);let left=dt;while(left>1e-4){const q=Math.min(left,.05);go(player,player.vx*q,player.vz*q);left-=q;}
   player.moving=Math.hypot(player.x-bx,player.z-bz)/dt;const g=ground(player.x,player.z,player.y);player.y+=(g-player.y)*Math.min(1,dt*14);edge=rim>PLAY-6&&Math.hypot(wx,wz)>.5&&player.x*wx+player.z*wz>0?edge+dt:0;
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
