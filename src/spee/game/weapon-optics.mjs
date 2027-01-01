// An accessory owns the optical path. An issued optic remains usable
// until it is replaced. Magnifications on unmarked lenses are game values.
import {armProfile,moduleById} from '../core/armory.mjs';
import {rayDistance} from './site.mjs';
import {stormStrength} from './motion-sweep.mjs';

export function opticSpec(weapon,id,mods,offset=false){
 const p=armProfile(weapon);
 if(!p||!p.ranged||id==='opt-m41a-counter'||id==='optic-ir-smartgun')return null;
 const supplied=!id&&(p.sniper?4:[252,253].includes(p.base)?2:0);
 if(!id&&!supplied)return null;
 const mod=moduleById(id);
 if(id&&mod?.slot!=='optic')return null;
 const dual=mod?.design==='dual',iron=id==='optic-iron';
 const tube=!!supplied||mod?.design==='scope'||id==='optic-8x'||id==='optic-4x'||dual&&!offset;
 const zoom=iron?1:dual&&offset?1.32:supplied||mods.scope;
 const variant=iron?'open':tube?'tube':id==='afe-holo'||id==='afe-holotab'?'halo':
  ['afe-red-dot','afe-dot'].includes(id)?'dot':'reflex';
 const ir=!!mods.ir&&tube;
 return Object.freeze({id:id||'issue',weapon,zoom,variant,tube,ir,offset:dual&&offset,switchable:dual,
  illuminated:!!id&&!iron&&!['optic-4x','optic-8x','afe-telescopic'].includes(id),
  ranging:ir||id==='afe-ranging'||id==='afe-jaffna'||id==='afe-assist',digital:ir||id==='afe-holotab'});
}
export function magnifiedFov(vertical,zoom){
 return zoom>1?2*Math.atan(Math.tan(vertical*Math.PI/360)/zoom)*180/Math.PI:vertical*.72;
}

function sightDistance(site,o,d,end){
 const stop=rayDistance(site,o,d,end);
 // Downward sight lines may intercept a walkable slope or the floor
 // before they reach a collision box.
 let a=0;
 for(let t=.5;t<stop+.5;t+=.5){
  const b=Math.min(stop,t);
  if(o[1]+d[1]*b<=site.ground(o[0]+d[0]*b,o[2]+d[2]*b)){
   let hi=b;
   for(let j=0;j<7;j++){
    const m=(a+hi)*.5;
    if(o[1]+d[1]*m<=site.ground(o[0]+d[0]*m,o[2]+d[2]*m))hi=m;else a=m;
   }
   return hi;
  }
  a=b;
 }
 return stop;
}
// Probe the exact line of sight. A contact behind another target, an
// intervening door or a hill never supplies a measurement or IR brackets.
export function readGlass(site,p,enemies,intercept,scope){
 const o=[p.x,p.y+(p.crouch?1.05:1.6),p.z],si=Math.sin(p.yaw),co=Math.cos(p.yaw),cp=Math.cos(p.pitch);
 const d=[si*cp,Math.sin(p.pitch),co*cp];
 const limit=180;
 let range=sightDistance(site,o,d,limit);
 const tracks=[];
 for(const e of enemies){
  if(e.hp<=0||e.hidden||e.gone||e.surrendered||e.cloak>.4)continue;
  const t=intercept(e,o,d,range);
  if(t>0&&t<range)range=t;
  if(!scope.ir||e.range?.stationary||e.moving===0&&scope.id==='afe-radar'&&!e.range)continue;
  const x=e.x-o[0],y=e.mid-o[1],z=e.z-o[2],dist=Math.hypot(x,y,z);
  if(dist<1||dist>80||x*d[0]+y*d[1]+z*d[2]<dist*.91)continue;
  const dir=[x/dist,y/dist,z/dist];
  if(sightDistance(site,o,dir,dist)<dist-.01||enemies.some(q=>q!==e&&intercept(q,o,dir,dist)<dist-.01))continue;
  tracks.push({x:e.x,y:e.mid,z:e.z,distance:dist});
 }
 return {range:range<limit?Math.round(range*10)/10:null,tracks:tracks.sort((a,b)=>a.distance-b.distance).slice(0,8)};
}

export function createFieldOptics({gun,site,player,enemies,intercept,emit,perks,mission,emp,weather},saved){
 const offset=new Set(saved?.offsets);
 let used=saved?.used??0;
 if(!Number.isFinite(used)||used<0||used>=1)throw Error('Invalid lamp consumption');
 const balance=()=>Math.max(0,gun.torchCharge-used);
 if(saved&&(!Array.isArray(saved.offsets)||offset.size!==saved.offsets.length||typeof saved.light!=='boolean'||
    [...offset].some(id=>!armProfile(id)||moduleById(gun.service(id)?.parts.optic)?.design!=='dual')))
  throw Error('Invalid optical setup');
 player.torch=(saved?.light??player.torch)&&balance()>0;
 const storm=/emp[-_ ]?(?:outage|storm)|silica|silice|\bemp\b/i.test([mission.id,mission.crisis,mission.hazard].join(' '));
 const interferenceAt=weather??(t=>stormStrength(site,t,storm));
 let selected,reference,spec=null,probe=null,next=0,interference=false,blink=1;
 function optic(){
  if(!gun.equipped)return null;
  if(selected!==gun.active||reference!==gun.mods){
   selected=gun.active;reference=gun.mods;
   const part=gun.service().parts.optic;
   if(moduleById(part)?.design!=='dual')offset.delete(selected);
   spec=opticSpec(selected,part,reference,offset.has(selected));
   probe=null;next=0;
  }
  return spec;
 }
 function toggle(){
  if(!optic()?.switchable)return;
  if(offset.has(selected))offset.delete(selected);else offset.add(selected);
  reference=null;const q=optic();
  emit('optic',{weapon:q.weapon,zoom:q.zoom});emit('checkpoint',{reason:'optic'});
 }
 const rail=()=>gun.equipped&&gun.mods.light&&!player.holstered&&!player.welding&&!player.tracker;
 function step(dt,time,flip,ready){
  if(flip&&ready)toggle();
  const scope=optic();
  const sight=ready&&player.aiming&&scope;
  const powered=sight&&(scope.illuminated||scope.ranging);
  const beam=player.torch&&!player.vehicle&&!player.loader;
  const drain=(beam?(rail()?.137:perks.lamp?.096:.074):0)+(powered?(scope.ir?.158:.044):0);
  const pulse=interferenceAt(time);
  interference=!!(emp(player)||pulse>(weather?.45:0));
  // The pack meters in whole percentage points. Keep the fractional
  // consumption across checkpoints and settle it on the mission report.
  if(gun.torchCharge>0){
   used+=dt*drain;
   if(used>=1||used>=gun.torchCharge){
    const bill=used>=gun.torchCharge?gun.torchCharge:Math.floor(used);
    if(!gun.drainTacticalBattery('torch',bill).ok){
     used=0;emit('blackout');emit('checkpoint',{reason:'light'});
    }else used-=bill;
   }
  }
  if(balance()<=0)player.torch=false;
  const weak=balance()<15;
  blink=weak||interference?.72+.28*Math.sin(time*5.2)*Math.cos(time*2.7):1;
  if(interference)blink*=.65;
  // A single short dropout near the crest, with tapered edges. Reduced
  // motion keeps the game-view's steady light floor.
  if(weather&&pulse>.923)blink*=Math.max(0,1-(pulse-.923)*48);
  if(sight&&scope.ranging&&gun.torchCharge>0&&!interference){
   if(time>=next){probe=readGlass(site,player,enemies,intercept,scope);next=time+.095;}
  }else{probe=null;next=0;}
 }
 function light(){
  const mounted=rail(),tnr=!!perks.lamp,charge=balance(),lit=player.torch&&charge>0&&!player.vehicle&&!player.loader;
  return {mounted,tnr,charge,active:lit,interference,
   cone:mounted?.31:tnr?.46:.39,lumens:lit?(mounted?1.38:tnr?1:.69):0,
   brightness:blink*(charge<15?.26+.74*charge/15:1)};
 }
 return {step,optic,light,balance,storm:interferenceAt,resupply(){used=0;},get read(){return probe;},
  checkpoint:()=>({offsets:[...offset],light:player.torch,used})};
}
