// Physical props driven by live flight records. Rebuilding the view from
// a checkpoint cannot relaunch a device, play a flash or grant ammunition.
import {armProfile} from '../core/armory.mjs';
import {fused,isMissile} from '../game/ordnance.mjs';
import {rayDistance} from '../game/site.mjs';
import {signatureOf,SIGNATURES,tipColour} from './weapon-signatures.mjs';
import {SHAPE as S} from './effect-batch.mjs';

const INK={frost:0xa5eaff,incendiary:0xff6929,acid:0xbce83c,foam:0xd9b7ff,emp:0x74aaff};
const primers={171:0xff9329,285:0x8acbff,286:0xff7626,288:0xff8840,290:0x709dff,291:0xfff0ac,295:0x90d6ff,326:0xbda2ff};

export function createOrdnanceView(T,{actor,keep,site,quality,draw,plume}){
 const up=new T.Vector3(0,1,0),point=new T.Vector3(),end=new T.Vector3(),normal=new T.Vector3(),dir=new T.Vector3();
 const shell=new Map(),paint=new Map(),mist=new WeakMap(),trailTime=new WeakMap(),departures=new WeakMap();
 const tickStart=new T.Vector3(),stripe=new T.Vector3();
 let reel=null;
 function body(name,section,hex,glow=false){
  if(!shell.has(name)){
   const profile=section.map(([r,y])=>new T.Vector2(r,y));
   const g=new T.LatheGeometry(profile,quality>.5?12:8);g.rotateX(Math.PI/2);
   shell.set(name,keep(g));
  }
  const key=hex+(glow?0x1000000:0);
  if(!paint.has(key))paint.set(key,keep(glow?new T.MeshBasicMaterial({color:hex,toneMapped:false})
   :new T.MeshStandardMaterial({color:hex,metalness:.43,roughness:.61})));
  return new T.Mesh(shell.get(name),paint.get(key));
 }
 const band=(parent,radius,z,hex)=>{
  const m=body('band',[[1,-.5],[1,.5]],hex,true);
  m.scale.set(radius,radius,.012);m.position.z=z;parent.add(m);
 };
 function device(q,style,ink){
  const mine=style==='mine',thrown=style==='thrown';
  const root=mine?body('mine',[[0,0],[.135,0],[.154,.013],[.154,.038],[.124,.068],[.073,.068],[.068,.084],[0,.084]],0x434639)
   :thrown?body('canister',[[0,-.077],[.042,-.067],[.042,.042],[.03,.062],[.022,.062],[.022,.085],[0,.085]],0x55604b)
   :body('shell',[[0,-.072],[.033,-.072],[.029,-.055],[.029,.026],[.018,.059],[0,.07]],0x716955);
  root.name=mine?'field-mine':thrown?'thrown-device':'launched-round';
  root.userData.projectileId=q.id;
  band(root,mine?.155:thrown?.043:.03,mine?.031:.014,ink);
  return {root};
 }
 function dart(q,ink){
  const {kind}=q;
  let root;
  if(kind==='arrow'||kind==='harpoon'||kind==='nail'){
   const long=kind!=='nail',r=long?.009:.005;
   root=body(kind,[[0,-.55],[r*1.6,-.55],[r*1.6,-.51],[r,-.51],[r,-.106],[r*2.7,-.102],[0,.009]],0x6f817d);
   root.scale.z=kind==='nail'?.32:kind==='arrow'?1.39:1.04;
   band(root,r*1.15,-.41,ink);
  }else if(kind==='disc'){
   root=body(kind,[[0,-.018],[.048,-.018],[.091,-.012],[.107,0],[.094,.013],[.057,.022],[.03,.024],[.021,.034],[0,.034]],0x4c5c58);
   band(root,.103,0,ink);
   const hub=body('disc-hub',[[.018,.032],[.019,.037],[0,.037]],0x70e2ff,true);
   root.add(hub);
  }else{
   root=body('capsule',[[0,-.094],[.031,-.032],[.038,.017],[.026,.061],[0,.075]],ink,true);
  }
  root.name='field-'+kind;root.userData.projectileId=q.id;
  return {root};
 }
 function trail(q,ink,length,radius,gain){
  const speed=dir.set(q.vx,q.vy,q.vz).length();
  if(speed<.001)return;
  const span=Math.min(length,speed*q.age);
  if(span>.015){
   end.copy(point).addScaledVector(dir,-span/speed);
   // The short tail starts at the animated muzzle and converges on the
   // physical path. The head always remains at the simulated coordinates.
   const origin=q.age<.12&&departures.get(q);
   if(origin){
    if(normal.subVectors(point,origin).dot(dir)<=0)return;
    const t=Math.max(0,1-q.age/.12);
    end.lerp(origin,t*t);
   }
   draw(S.streak,end,point,radius,ink,gain);
  }
 }
 function paintMine(q,profile,root,clock,calm,read){
  if(Array.isArray(q.normal))normal.fromArray(q.normal).normalize();else normal.copy(up);
  if(normal.lengthSq()<.5)normal.copy(up);
  root.lookAt(end.copy(point).add(normal));
  const armed=q.age>=.6;
  point.addScaledVector(normal,.087);
  const c=armed?0xff4432:0xffbe5b;
  draw(S.glow,point,null,.082,c,calm?.43:.69+.16*Math.sin(clock*5.2));
  if(!armed||!read||!profile.base)return;
  // A short, player-only inspection cue. The directional mine has a sector.
  // The proximity units are radial. No line can follow a sight through a wall.
  const radius=profile.base===293?2.5:profile.base===290?3:3.5;
  if(profile.base===260){
   for(const side of [-1,0,1]){
    const yaw=(q.yaw??0)+side*.64;
    dir.set(Math.sin(yaw),0,Math.cos(yaw));
    const range=rayDistance(site,point.toArray(),dir.toArray(),radius);
    end.copy(point).addScaledVector(dir,range);
    draw(S.streak,point,end,.011,c,.49);
    draw(S.glow,end,null,.052,c,.53);
   }
  }else draw(S.ring,point,up,radius/.87,c,calm?.105:.147);
 }
 function flying(q,op,clock,calm,stuck,nozzle){
  const p=armProfile(q.weapon),style=signatureOf(p);
  if(!style)return;
  const part=op.arsenal?.modFor?.(q.weapon)?.tip;
  const ink=tipColour(q.tip??part,SIGNATURES[style].colour);
  const h=actor((stuck?'anchor-':'bolt-')+q.id,()=>dart(q,ink));
  const w=h.root;
  w.position.set(q.x,q.y,q.z);point.copy(w.position);
  w.lookAt(end.copy(point).add(dir.set(q.vx,q.vy,q.vz)));
  if(q.kind==='disc'){w.rotateX(-Math.PI/2+.24);if(!stuck)w.rotateZ(clock*28);}
  if(stuck){
   if(q.tether&&nozzle){
    const gun=nozzle.userData.muzzle;
    if(gun&&nozzle.name===q.weapon){
     nozzle.localToWorld(end.fromArray(gun));
     const length=dir.subVectors(end,point).length();
     if(length>.025&&rayDistance(site,point.toArray(),dir.normalize().toArray(),length)>=length-.06){
      const line=actor('tether-'+q.id,()=>{
       const root=body('cable',[[.006,0],[.006,1]],0x2d352e);root.name='grapple-cable';return {root};
      }).root;
      line.position.copy(point);line.lookAt(end);line.scale.z=length;
      const pulling=reel?.id===q.id&&clock-reel.time<.084;
      draw(S.line,point,end,.003,0xe6cc89,pulling?.71:.38);
      if(pulling){
       // Meter bands travel toward the receiver only during a live pull.
       const offset=calm?.5:(clock*reel.speed)%1;
       for(let dist=offset;dist<Math.min(9,length-.092);dist+=1){
        tickStart.copy(point).addScaledVector(dir,dist);
        stripe.copy(tickStart).addScaledVector(dir,.092);
        draw(S.line,tickStart,stripe,.009,0xffd686,.88);
       }
      }
     }
    }
   }
   return;
  }
  const strong=q.kind==='plasma';
  if(style==='sonic')draw(S.ring,point,dir.set(q.vx,q.vy,q.vz).normalize(),.28,ink,.47);
  if(q.kind==='net')draw(S.web,point,null,Math.min(.62,.096+q.age*2.3),ink,.69,q.age*2);
  if(q.kind==='disc')draw(S.arc,point,null,.175,ink,.68,q.age*16);
  if(strong||q.kind==='fluid'||part||q.kind==='disc'){
   const scale=strong?.187:q.kind==='fluid'?.118:.074;
   draw(S.glow,point,null,scale,ink,calm?.42:.8);
  }
  if(q.kind==='arrow'||q.kind==='harpoon'){
   end.copy(point).addScaledVector(dir.set(q.vx,q.vy,q.vz).normalize(),q.kind==='arrow'?-.59:-.41);
   draw(S.glow,end,null,.052,ink,calm?.27:.49);
  }
  trail(q,ink,strong?1.86:q.kind==='fluid'?.91:.92,strong?.075:q.kind==='fluid'?.042:.023,strong?.87:.55);
  if(q.kind==='fluid'){
   draw(S.vapour,point,null,.124,ink,.6,clock,4*q.id,.1);
  }
 }
 function zoneSamples(q,clock,count){
  const previous=mist.get(q);
  if(previous?.count===count&&clock-previous.at<.18)return previous;
  const samples=[],floor=site.ground(q.x,q.z),nearGround=Math.abs(q.y-floor)<.43;
  const origin=[q.x,q.y,q.z];
  // The same clear radial paths that govern the area also limit the cloud.
  // Sample again for moving doors. A wall hit above the floor stays elevated.
  for(let i=0;i<count;i++){
   const k=i*2.39996+q.id,d=Math.sqrt((i+.5)/count)*q.radius*.84;
   const x=q.x+Math.sin(k)*d,z=q.z+Math.cos(k)*d;
   const ground=site.ground(x,z),y=nearGround?ground+.07:q.y;
   if(nearGround&&Math.abs(ground-floor)>.44||Math.hypot(d,y-q.y)>q.radius)continue;
   dir.set(x-q.x,y-q.y,z-q.z);const span=dir.length();
   if(rayDistance(site,origin,dir.normalize().toArray(),span)<span-.012)continue;
   samples.push({x,y,z,k});
  }
  const state={count,at:clock,samples,nearGround};
  mist.set(q,state);return state;
 }
 function cloud(q,clock,viewer,calm){
  const colour=INK[q.kind];if(!colour||!(q.radius>0))return;
  point.set(q.x,q.y,q.z);
  const distance=point.distanceTo(viewer);if(distance>68)return;
  const fade=Math.min(1,Math.max(0,q.ttl)*1.8);
  const burning=q.kind==='incendiary',arc=q.kind==='emp';
  const count=distance>23||quality<=.45?6:14;
  const {samples,nearGround}=zoneSamples(q,clock,count);
  if(arc)draw(S.ring,point,up,q.radius,colour,.25*fade);
  const width=Math.min(.57,q.radius*.24);
  for(const {x,y,z,k} of samples){
   const t=(clock*(burning?1.8:.61)+k)%1;
   if(nearGround&&!arc){
    point.set(x,y-.054,z);
    draw(S.film,point,up,width*1.48,burning?0x6d3926:colour,.61*fade,k,q.id);
   }
   point.set(x,y+t*width,z);
   if(arc){
    end.set(x+.15*Math.sin(k+clock*5),y+.41+t*.3,z);
    draw(S.streak,point,end,.017,colour,fade*.52);
   }else if(burning){
    end.set(x+.15*Math.sin(k+clock*4),y+width*(1.15+t),z);
    draw(S.cone,point,end,width*.41,colour,fade*(1-t*t)*(calm?.45:.76),0,k+t*2,t);
    draw(S.glow,point,null,width*.89,0xff6822,fade*.34);
   }else{
    const foam=q.kind==='foam',ice=q.kind==='frost';
    const alpha=Math.sin(t*Math.PI)*fade;
    draw(S.vapour,point,null,width*(.64+t),colour,.61*alpha,k+t,k,t);
    if(distance<24&&alpha>.08){
     point.y=foam||site.zeroG?y+t*width:y+width*(nearGround?.64:1)*(1-t*t);
     draw(ice?S.crystals:foam?S.bubbles:S.drops,point,null,width*.91,colour,
      .88*alpha,foam?k+t:ice?.32*Math.sin(k):0,k,t);
    }
   }
  }
 }
 return {
  reel(e,time,zeroG){reel={id:e.id,time,speed:e.rescue?2.65:zeroG?5:3.6};},
  launch(op,e,origin){
   const list=e.type==='grenadeLaunch'?op.projectiles:op.ordnance?.bolts;
   const q=list?.find(item=>item.id===e.id);
   if(q)departures.set(q,origin.clone());
  },
  update(op,clock,viewer,calm,nozzle){
   for(const q of op.projectiles??[]){
    if(q.kind!=='ordnance'){
     if(q.age>.01)trailFromRound(q);
     continue;
    }
    const p=armProfile(q.weapon),style=signatureOf(p);
    if(!style)continue;
    const c=primers[p.base]??SIGNATURES[style].colour;
    const {root}=actor('shell-'+q.id,()=>device(q,style,c));
    root.position.set(q.x,q.y,q.z);point.copy(root.position);
    if(q.planted){paintMine(q,p,root,clock,calm,op.arsenal.active===p.id&&viewer.distanceToSquared(point)<36);continue;}
    if(q.resting){
     root.rotation.set(0,q.id*.731,0);
     const progress=Math.min(1,q.age/Math.max(.01,fused(p)));
     const c0=progress>.75?0xff6542:c;
     draw(S.glow,point,null,.12,c0,calm?.3:.34+.37*progress);
     draw(S.ring,point,normal.fromArray(q.normal??[0,1,0]),.084+.11*(1-progress),c0,.63);
     continue;
    }
    root.lookAt(end.copy(point).add(dir.set(q.vx,q.vy,q.vz)));
    if(style==='mine'||style==='thrown')root.rotateX(q.age*7);
    else if(isMissile(p)||style==='gel'){
     trail(q,c,1.58,.087,.83);
     draw(S.glow,point,null,.16,c,calm?.38:.77);
     const last=trailTime.get(q)??-1;
     if(clock-last>.046){plume(point,0xbcb7b0,.259,.61,.56);trailTime.set(q,clock);}
    }else trail(q,c,.63,.023,.47);
   }
   const data=op.ordnance;
   if(!data)return;
   for(const q of data.bolts)flying(q,op,clock,calm,false,nozzle);
   for(const q of data.anchors)flying(q,op,clock,calm,true,nozzle);
   for(const q of data.zones)cloud(q,clock,viewer,calm);
  }
 };
 function trailFromRound(q){
  point.set(q.x,q.y,q.z);
  trail(q,0xffca74,.38,.018,.38);
 }
}
