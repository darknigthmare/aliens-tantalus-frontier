// A single fireteam can run one tactical job at a time. Props use the same poses and sockets as the player.
import {rayDistance} from '../game/site.mjs';
import {animateDropship} from './figures.mjs';
export function createFireteamView(T,{root,site,op,keep,buildWeapon,burst,arrival}){
 if(!op?.fireteam||!op.mates.length)return null;
 const lamp=keep(new T.SpotLight(0xffecc8,0,13,.4,.7,1.7)),work=keep(new T.PointLight(0xa6e1ff,0,1.45,2));
 const box=keep(new T.BoxGeometry()),light=keep(new T.MeshBasicMaterial({color:0xc9f0ff,toneMapped:false}));
 const frame=keep(new T.MeshStandardMaterial({color:0x555844,metalness:.61,roughness:.42}));
 const insert=keep(new T.MeshStandardMaterial({color:0x262c28,metalness:.74,roughness:.34}));
 const line=new T.Mesh(box,light),tripod=new T.Group();
 line.name='crew-weld';lamp.name='crew-lamp';tripod.name='crew-tripod-assembly';
 root.add(lamp,lamp.target,line,tripod,work);
 const part=(material,w,h,d,x,y,z)=>{const a=new T.Mesh(box,material);a.scale.set(w,h,d);a.position.set(x,y,z);tripod.add(a);return a;};
 for(let i=0;i<3;i++){
  const yaw=i*Math.PI*2/3;
  const foot=part(frame,.058,.51,.068,Math.sin(yaw)*.19,.18,Math.cos(yaw)*.19);
  foot.rotation.set(-.7,yaw,0,'YXZ');
 }
 part(insert,.09,.43,.09,0,.36,0);
 const body=part(frame,.32,.23,.47,0,.64,0),tube=part(insert,.055,.06,.36,0,.68,.38);
 const end=new T.Vector3(),start=new T.Vector3();
 let reader=null,level=0,sparks=0;
 // Reuse the issued, painted ship already parked beyond the perimeter fence.
 const pad=arrival?arrival.position.clone():null;
 let inbound=false;
 function descent(dt){
  if(!arrival)return;
  const q=op.fireteam.task,holding=q?.type==='hold_lz';
  if(!holding&&!inbound)return;
  if(!inbound){
   inbound=true;arrival.userData.landed=0;arrival.userData.gearDown=0;
  }
  const elapsed=holding?q.progress:1,left=1-elapsed,glide=left*left*(3-2*left);
  arrival.position.copy(pad);arrival.position.z-=glide*29;
  arrival.position.y+=glide*34;
  arrival.rotation.x=-Math.sin(Math.PI*elapsed)*.068;
  arrival.rotation.z=Math.sin(Math.PI*elapsed)*Math.cos(2*Math.PI*elapsed)*.04;
  const rampOpen=elapsed>=1;
  animateDropship(arrival,dt,{rampOpen,gearDown:elapsed>=.46});
  if(!holding&&arrival.userData.landed>.995)inbound=false;
 }
 const sameDeck=m=>!site.deckAt||site.deckAt(m.x)===site.deckAt(op.player.x);
 return {
  lights:[lamp,work],
  reset(dt){
   descent(dt);
   lamp.intensity=0;work.intensity=0;tripod.visible=line.visible=false;
   if(reader)reader.visible=false;
  },
  pose(m,dt){
   const working=!!m.welding,setting=!!m.deploying,scanning=m.rear?.radar&&m.firing<=0&&!m.down&&m.reloading<=0;
   const opts={speed:m.moving>.05?m.pace??1:0,aim:m.firing>0?1:working?.76:m.roleNow==='sector'?.63:.25,
    dead:Boolean(m.down),hurt:m.hitWait>.39,float:site.zeroG,crouch:setting,
    shotAge:m.firing>0?.12-m.firing:Infinity,weaponReload:m.reloading??0};
   if(scanning){
    reader??=buildWeapon('m314_motion_tracker');
    reader.visible=true;level=Math.min(1,level+dt*4);
    opts.weaponHandling={receiver:{reader,level}};
   }else if(m.rear)level=Math.max(0,level-dt*7);
   if(setting){
    const q=op.fireteam.task,[x,y,z]=q.position;
    opts.gripPoint={x:m.x+(x-m.x)*.61,y:y+.68,z:m.z+(z-m.z)*.61};
    tripod.visible=sameDeck(m);tripod.position.set(x,y,z);tripod.rotation.y=q.yaw;
    tripod.scale.y=.25+.75*Math.min(1,q.progress*1.6);body.visible=q.progress>.42;tube.visible=q.progress>.78;
   }
   if(working)opts.pitch=Math.atan2(m.welding.at[1]-m.y-1.42,.84);
   return opts;
  },
  tool(m,h,dt,calm){
   if(m.down||!sameDeck(m))return;
   if(m.rear?.lamp){
    const {yaw}=m.rear,dx=Math.sin(yaw),dz=Math.cos(yaw);
    lamp.position.set(m.x+dx*.2+dz*.23,m.y+1.46,m.z+dz*.2-dx*.23);
    const dir=[dx,-.1,dz];
    lamp.distance=Math.max(.35,rayDistance(site,lamp.position.toArray(),dir,13)+.18);
    lamp.target.position.copy(lamp.position).add(new T.Vector3(...dir));
    lamp.intensity=12;
   }
   if(!m.welding||!h.weapon?.userData.tool)return;
   start.fromArray(h.weapon.userData.muzzle);h.weapon.localToWorld(start);
   end.fromArray(m.welding.at);end.x-=Math.sin(m.yaw)*.135;end.z-=Math.cos(m.yaw)*.135;
   const glow=calm?.8:.8+.2*Math.sin(op.time*71);
   line.visible=true;line.position.copy(start).lerp(end,.5);line.lookAt(end);
   line.scale.set(.008,.008,start.distanceTo(end));work.position.copy(end);work.intensity=glow*.42;
   sparks+=dt*(calm?6:38);
   for(;sparks>=1;sparks--)burst(end.toArray(),'weldspark',[-Math.sin(m.yaw),.25,-Math.cos(m.yaw)],1);
  },
  dispose(){reader?.userData.dispose?.();}
 };
}
