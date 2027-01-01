// A bill stays in exactly one list from dispatch until receipt. Vehicles and crews
// reference the bill. Positions in a moving hold are always local to that hold.
import {at,clamp,distance} from './patrol-chart.mjs';
import {cargoWorldPose} from './dropship-cargo.mjs';

export const onBoard=place=>place==='main'||place==='apc';
export const poseOf=({x,y,z,yaw=0})=>({x,y,z,yaw});
export const validPose=p=>!!p&&['x','y','z','yaw'].every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<1e5);
export const validGround=(chart,p)=>validPose(p)&&
 (chart.isHome(p)?Math.abs(p.y-chart.pads[0].y)<.06:
  ['shuttle','sky','land'].includes(chart.env)&&Math.max(Math.abs(p.x),Math.abs(p.z))<=chart.R+1&&Math.abs(p.y-chart.surface(p))<.06);
export const places=s=>[...s.shipments,...s.evacuees];
export const keyFor=p=>(p.units?'goods/':'people/')+p.id;
export function waybills(chart){
 return {
  shipments:chart.pads.map((pad,n)=>({id:'pack-'+pad.id,from:pad.id,to:chart.pads[(n+1)%chart.pads.length].id,location:pad.id,units:1})),
  evacuees:chart.landPads.filter((_,n)=>n%2===1).map(p=>({id:'resident-'+p.id,from:p.id,to:chart.pads[0].id,location:p.id}))
 };
}
// Deck C and surface stops use the same signs as the terminal. Outgoing and
// accepted freight never share a pad. Gangways on other routes are berth-relative.
export function station(chart,q,lot,delivered=false){
 const stop=chart.byId(delivered?lot.to:lot.from);
 const far=chart.space||chart.rail||chart.ocean;
 const x=far?q.size[0]*.5+(chart.space?3.9:2.6):q.shape==='drop'||q.shape==='apc'?8.1:Math.max(7.5,q.size[0]*.5+3.1);
 const side=lot.units?0:1,offset=delivered?(lot.units?-1.35:2.7+chart.landPads.findIndex(p=>p.id===lot.from)*1.13):side?4.7:1.04;
 const z=far?clamp(q.size[2]*.12,0,45)+offset-1.6:offset;
 return poseOf(at(stop,-x,chart.ocean?.32:0,z,Math.PI*.52));
}
export function localPlace(q,cab,lot,index=lot.slot??lot.mount?.index){
 if(!lot.units){
  const seat=cab.seats[index];
  return {x:seat.x,y:cab.deck,z:seat.z,yaw:seat.yaw};
 }
 const side=index%2?1:-1,row=Math.floor(index/2),y=cab.deck+.023;
 if(q.shape==='apc')return {x:side*.815,y,z:-3.24+row*.48,yaw:0};
 // The centreline is reserved for the nested APC and its moving cradle.
 if(q.shape==='drop')return {x:side*2.57,y:y+Math.floor(row/5)*.49,z:2.6-row%5*.57,yaw:0};
 if(cab.slim||q.remote)return {x:0,y:q.size[1]*.52+.42*index,z:-q.size[2]*.39,yaw:Math.PI};
 return {x:side*cab.x*.84,y:y+Math.floor(row/5)*.44,z:cab.a+.23+(row%5)*.56,yaw:0};
}
export function placeOf({s,chart,spec,deck},lot){
 const u=lot.location;
 if(onBoard(u))return poseOf(cargoWorldPose(localPlace(spec(u),deck.cabs[u],lot),s[u]));
 if(u==='ground')return poseOf(lot.ground);
 if(u==='hands')return poseOf(at(s.player,0,s.player.crouch?.49:.87,.52));
 if(u==='away')return null;
 return station(chart,spec('main'),lot,u==='done');
}
export function freeSlot(s,q,u){
 const occupied=new Set(s.shipments.filter(l=>l.location===u).map(l=>l.slot));
 for(let k=0;k<q.cargo;k++)if(!occupied.has(k))return k;
 return -1;
}
export function releasable(lot){
 return onBoard(lot.location)&&lot.secured===true;
}
export function assign(lot,location,{slot,ground,secured=true}={}){
 for(const key of ['slot','mount','ground','secured'])delete lot[key];
 lot.location=location;
 if(location==='ground')lot.ground=poseOf(ground);
 if(onBoard(location)){
  lot.secured=secured;
  if(lot.units)lot.slot=slot;
  else lot.mount={unit:location,index:slot};
 }
}
export function checkBills(s,chart,spec){
 const db=waybills(chart),legacy=!s.freight;
 const fail=()=>{throw Error('Invalid patrol freight');};
 const used=new Set();
 for(const [kind,receipts] of [['shipments',s.delivered],['evacuees',s.rescued]]){
  const list=s[kind],defs=db[kind];
  if(!Array.isArray(list)||list.length!==defs.length||!Array.isArray(receipts)||new Set(receipts).size!==receipts.length)fail();
  for(const [i,p] of list.entries()){
   const d=defs[i];
   if(!p||p.id!==d.id||p.from!==d.from||p.to!==d.to||p.units!==d.units)fail();
   if(onBoard(p.location)){
    const q=spec(p.location);if(!q||!s[p.location]||p.ground)fail();
    if(legacy){
     if(p.units&&p.slot===undefined)p.slot=freeSlot(s,q,p.location);
     p.secured??=true;
    }
    const n=p.units?p.slot:p.mount?.index,tag=p.location+'/'+(p.units?'b':'s')+n;
    if(typeof p.secured!=='boolean'||!Number.isInteger(n)||used.has(tag))fail();
    if(p.units?(n<0||n>=q.cargo||p.mount):(n<=0||n>=q.seats.length||p.mount.unit!==p.location||p.slot!==undefined))fail();
    used.add(tag);
   }else{
    if(!['done','away','hands','ground',p.from].includes(p.location)||p.mount||p.slot!==undefined||p.secured!==undefined)fail();
    if(p.location==='ground'?!validGround(chart,p.ground):!!p.ground)fail();
    if(p.location==='hands'&&(!p.units||s.seat||s.transfer||s.walkTo))fail();
   }
  }
  for(const id of receipts)if(!list.some(p=>p.id===id&&p.location==='done'))fail();
 }
 if(s.shipments.filter(p=>p.location==='hands').length>1)fail();
 if(s.freight&&s.freight.version!==1)fail();
 s.freight??={version:1,task:null};
}
export function payload(s,spec,u){
 const q=spec(u);
 const freight=s.shipments.filter(p=>p.location===u).length;
 const passengers=s.evacuees.filter(p=>p.location===u).length;
 return {freight,passengers,load:Math.min(3,freight*2/Math.max(1,q.cargo)+passengers*.86/Math.max(1,q.seats.length-1))};
}
export function refreshLoad(s,spec,nested){
 const own=payload(s,spec,'main');
 let passengers=own.passengers,stowed=own.freight;
 s.main.load=own.load;
 if(s.apc){
  const nestedLoad=payload(s,spec,'apc');
  s.apc.load=nestedLoad.load;
  if(nested){
   passengers+=nestedLoad.passengers;stowed+=nestedLoad.freight;
   s.main.load=Math.min(3,s.main.load+nestedLoad.load*.18);
  }
 }
 return {passengers,stowed,load:s.main.load};
}
export function nearBill(place,actor,r=1.85){
 return !!place&&distance(place,actor)<=r;
}
