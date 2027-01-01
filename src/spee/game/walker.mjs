// V192 — Walking aboard VESTA-6 and inside the player's own colony: one body, doors, crew routines, points of use.
import {nearLock,lockWalls,lockFocus,LOCK} from './airlock.mjs';
import {liftAim,cabinWalls,CAB} from './lift.mjs';
import {nearestGrip,doorSolids,stepDoor} from './bulkheads.mjs';
import {moveBody} from '../core/collision.mjs';
import {createNav,rng} from './site.mjs';
import {aimedPanel,workPanel,doorShut,doorWanted,aimedDeck} from './devices.mjs';
import {aimedFixture,createHold,REPLACED} from './aboard.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createWalker(site,{people=[],absent=[],fixtures=null,access=null,lift=null,systems=null,watch=false,pods=null}={}){
 const airlock=site.deck==='D'&&!watch?systems?.airlock:null;
 if(airlock&&!site.boxes.some(b=>b.id==='sas:spine1'))site.boxes.push(...lockWalls());
 if(lift&&!site.boxes.some(b=>b.id==='lift:rear'))site.boxes.push(...cabinWalls());
 const nav=createNav(site),r=rng('walk'+site.id),player={x:site.spawn.x,z:site.spawn.z,y:0,yaw:0,pitch:0,vx:0,vz:0,moving:0,crouch:false};let time=0;
 const spots=[...(site.stations??[]).filter(s=>s.id!=='lift'),...(site.lamps??[]).map(l=>({x:l.x,z:l.z}))];
 const npcs=[...(site.crew??[]).filter(c=>!absent.includes(c.id)),...people].map((c,i)=>({...c,home:{x:c.x,z:c.z},y:0,yaw:(a=>c.bed?c.yaw:a)(r()*6.28),moving:0,wait:6+r()*16,goal:null,field:null,i,talking:0}));
 const near=(x,z)=>site.boxes.filter(b=>x>b.min[0]-2.5&&x<b.max[0]+2.5&&z>b.min[2]-2.5&&z<b.max[2]+2.5);
 const slide=(o,dx,dz)=>{
  const leaves=[];
  if(airlock&&o.x<-6&&Math.abs(o.z)<3.3){
   if(o===player)leaves.push(...airlock.barriers());
   else leaves.push({min:[LOCK.inner-.2,0,-1.34],max:[LOCK.inner+.15,3,1.34]});
  }
  if(lift&&Math.abs(o.x)<2.6&&o.z<-.4){
   if(o===player)leaves.push(...lift.barriers(site.deck));
   else leaves.push({min:[-1.6,0,CAB.front],max:[1.6,2.6,CAB.landing]});
  }
  for(const d of site.doors){
   if(Math.abs(d.x-o.x)>4||Math.abs(d.z-o.z)>4)continue;
   if(d.motion&&(d.pad||d.motion.jammed||d.motion.swing||d.motion.hand))leaves.push(...doorSolids(d));
   else if((o===player||site.yard)&&doorShut(d))leaves.push(...doorSolids(d,0));
  }
  const q=moveBody([o.x,.05,o.z],[dx,0,dz],[...near(o.x,o.z),...leaves],{radius:.34,height:1.75});
  o.x=q.position[0];o.z=q.position[2];
 };
 const hold=createHold();
 return {site,nav,player,npcs,fixtures,access,lift,systems,airlock,pods,get time(){return time;},
  step(dt,input={}){
   const visit=pods?.active;
   if(visit){
    const unit=pods.unit,finished=pods.step(dt);
    player.vx=player.vz=player.moving=player.use=player.reach=0;player.device=null;
    if(finished)Object.assign(player,finished.back);
    else{
     const k=visit.body*visit.body*(3-2*visit.body);
     player.x=visit.back.x+(unit.x-.78-visit.back.x)*k;
     player.z=visit.back.z+(unit.z-visit.back.z)*k;
     player.yaw=Math.PI/2;player.pitch=.48;
    }
    input={};
   }
   access?.step(player,dt);
   const grip=access?.grip.step(player,dt,access.active?{}:input,[player,...npcs],slide);
   if(access?.active||grip){player.vx=player.vz=0;input=grip?{yaw:input.yaw,pitch:input.pitch}:{};}
   time+=dt;player.yaw=input.yaw??player.yaw;player.pitch=Math.max(-1.4,Math.min(1.4,input.pitch??player.pitch));
   const f=input.forward||0,s=input.side||0,n=Math.max(1,Math.hypot(f,s)),sp=input.sprint?5.2:3,wx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)/n*sp,wz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*s)/n*sp,k=Math.min(1,dt*10);
   player.vx+=(wx-player.vx)*k;player.vz+=(wz-player.vz)*k;
   if(!wx&&Math.abs(player.vx)<1e-4)player.vx=0;
   if(!wz&&Math.abs(player.vz)<1e-4)player.vz=0;
   const bx=player.x,bz=player.z;if(!visit)slide(player,player.vx*dt,player.vz*dt);player.moving=Math.hypot(player.x-bx,player.z-bz)/dt;
   for(const p of npcs){
    if(p.bed){p.moving=0;continue;}
    p.talking=Math.max(0,p.talking-dt);const d=Math.hypot(player.x-p.x,player.z-p.z);
    if(p.talking>0||(d<2.1&&!p.goal)){p.moving=0;p.yaw+=wrap(Math.atan2(player.x-p.x,player.z-p.z)-p.yaw)*Math.min(1,dt*4);continue;}
    if(!p.goal){p.moving=0;p.wait-=dt;if(p.wait<=0){const away=Math.hypot(p.x-p.home.x,p.z-p.home.z)>1.5,g=away?p.home:p.shift??spots[Math.floor(r()*spots.length)]??p.home,j=p.shift?0:1.6,c=nav.center(nav.snap(g.x+(r()-.5)*j,g.z+(r()-.5)*j));p.goal=c;p.field=nav.field(c.x,c.z);p.limit=p.shift?150:40;}continue;}
    p.limit-=dt;const v=nav.toward(p.field,p.x,p.z);if(!v||(!v.x&&!v.z)||p.limit<=0){p.goal=null;p.wait=9+r()*22;p.moving=0;continue;}
    const block=d<1.1&&(v.x*(player.x-p.x)+v.z*(player.z-p.z))>0;if(block){p.moving=0;continue;}slide(p,v.x*1.35*dt,v.z*1.35*dt);p.moving=1.35;p.yaw+=wrap(Math.atan2(v.x,v.z)-p.yaw)*Math.min(1,dt*7);
   }
   if(airlock){
    airlock.step(player,dt,npcs);
    player.suited=airlock.s.suited;
   }
   if(lift){
    lift.step(dt,{site:site.deck,player,actors:npcs});
    player.liftY=lift.inside(site.deck,player)?lift.s.y:null;
   }
   for(const d of site.doors){const want=d.interlocked?false:doorWanted(d,player,npcs,dt)??(Math.hypot(d.x-player.x,d.z-player.z)<2.8||npcs.some(p=>Math.hypot(d.x-p.x,d.z-p.z)<1.9));stepDoor(d,want,dt,[player,...npcs],3,1.8);}
  },
  // A switch by a sealed door: true when the hand found one.
  press(){
   if(pods?.active)return null;
   const h=aimedPanel(site.doors,player);if(!h||access?.active)return null;
   const action=workPanel(h,{pressed:true});
   if(action==='keypad'&&!access?.start(h.door,h.panel,player).ok)return null;
   return action;
  },
  // The hand on whatever the eyes hold: returns the object once it has given.
  work(dt,input={}){
   if(pods?.active)return null;
   const permit=access?.take();if(permit)return permit;
   if(access?.active||player.grip){player.use=0;return null;}
   const fx=fixtures&&!(player.still>0)?aimedFixture(fixtures,player):null;
   if(fx?.pad&&input.usePressed){player.use=0;player.device=fx;access.start(fx,fx,player);return null;}
   const done=hold.step(fx,{held:Boolean(input.use),pressed:Boolean(input.usePressed),dt});player.device=fx;player.useNeed=1;player.use=hold.use;if(fx&&(hold.use>0&&input.use||done))player.reach=.3;
   if(done?.pad){access.start(done,done,player);return null;}
   return done;
  },
  focus(){
   if(pods?.active)return null;
   if(airlock&&nearLock(player)){const q=lockFocus(player);if(q||player.x<LOCK.inner)return q;}
   if(lift){const key=liftAim(player,lift,site.deck);if(key)return key;if(lift.inside(site.deck,player))return null;}
   if(fixtures){const fx=aimedFixture(fixtures,player);if(fx)return {type:'fixture',fx,panel:fx};}
   const panel=!lift&&site.stations?.find(s=>s.panel)?.panel,deck=panel&&aimedDeck(panel,player);if(deck)return {type:'lift',deck,panel};const h=aimedPanel(site.doors,player);if(h)return {type:'door',door:h.door,panel:h.panel};
   const grip=access&&nearestGrip(site.doors,player);if(grip)return {type:'grip',panel:grip.point};
   let best=null,bd=2.5;const look=o=>{const d=Math.hypot(o.x-player.x,o.z-player.z);return d+Math.abs(wrap(Math.atan2(o.x-player.x,o.z-player.z)-player.yaw))*.5;};
   for(const s of site.stations??[]){if(lift&&s.id==='lift'||airlock&&s.id==='eva-airlock'||fixtures&&REPLACED.includes(s.id))continue;const d=look(s);if(Math.hypot(s.x-player.x,s.z-player.z)<2.4&&d<bd){bd=d;best={type:'station',id:s.id};}}
   for(const p of npcs){const d=look(p);if(Math.hypot(p.x-player.x,p.z-player.z)<2.2&&d<bd){bd=d;best={type:'npc',id:p.id,npc:p};}}return best;}
 };
}
