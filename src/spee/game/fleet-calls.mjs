// Only a service-authorised navigation receives these contacts. They live
// in the local port frame, while the actual vessels live in the career book.
import {BERTH_ROSTER,dutyHull} from './fleet-watch.mjs';
import {createFleetVisit} from './fleet-visit.mjs';
import {V,add} from './orbital-mechanics.mjs';
import {FLEET} from './fleet.mjs';
const DAY=86400;
const check=q=>{if(!q)throw Error('Invalid career fleet projection');};
const key=id=>'fleet:'+id;
function berth(id,area,index){
 const ship=dutyHull(id);
 const angle=(index+.37)*Math.PI/3;
 const pos=V(40,2350*Math.sin(angle),2350*Math.cos(angle)),endM=ship.size[0]*.5+5;
 const collar=add(pos,V(-endM-12.8)),hold=add(collar,V(-218));
 const [w,h,l]=ship.size;
 const shells=[];
 for(let n=-2;n<=2;n++)shells.push([0,0,n*l*.18,Math.min(w,h)*.42]);
 return {id:key(id),unitId:id,address:area.key+'/'+key(id),kind:'service',skin:id,
  code:ship.serialLabel,fr:FLEET[id].fr,en:FLEET[id].en,provenance:'ORIGINAL',berth:true,
  pos,collar,hold,endM,shells};
}
export function createFleetCalls(permit,{s,g,signal}){
 const {book,owed}=permit;
 check(s.localOnly&&s.origin.systemId===book.location()&&Number.isFinite(owed));
 // A pending signature is valid only on the ship the player is
 // visiting, or as the origin of a leg that has yet to clear her.
 for(const id of BERTH_ROSTER)if(book.contains(id)){
  check(key(id)===(g.phase==='course'?g.from:g.id)&&['walk','docked','release','hold','attach','course'].includes(g.phase));
 }
 const credited=g.credited??0;
 check(Number.isSafeInteger(credited)&&credited>=0&&credited<=s.time+owed+.001);
 let visited=null,rev=0;
 const reports=new Map();
 function describe(id){
  if(!reports.has(id))reports.set(id,book.describe(id));
  return reports.get(id);
 }
 function calendar(){
  const due=book.day()+(s.time+owed-(g.credited??0))/DAY;
  let amount=Math.floor(due+1e-10)-book.day();
  if(amount<=.000001)return;
  g.credited=(g.credited??0)+Math.round(amount*DAY);
  while(amount>60){book.advance(60);amount-=60;}
  if(amount>0)book.advance(amount);
  reports.clear();rev++;
 }
 // Never despawn a ship from under an active visitor. A signed order is
 // released after clearing the previous berth, on the next completed leg.
 function dispatch(from){
  const id=typeof from==='string'&&from.startsWith('fleet:')?from.slice(6):null;
  if(!id||!book.contains(id))return;
  const why=book.depart(id);
  if(why)signal(why);
  reports.clear();rev++;
 }
 function cancel(){
  for(const id of BERTH_ROSTER)if(book.contains(id))book.ensure(id).signed=false;
  visited=null;reports.clear();
 }
 function projected(zone){
  if(zone.area.systemId!==book.location()||zone.area.bodyId!==zone.home)return zone;
  const original=zone.area,records=zone.records;
  const units=BERTH_ROSTER.map((id,i)=>berth(id,original,i)).filter(q=>book.atPort(q.unitId));
  const lookup=new Map(units.map(q=>[q.id,q]));
  const area={...original,units,get:id=>lookup.get(id)??original.get(id)};
  const augmented=Object.create(records);
  augmented.known=id=>lookup.has(id)||records.known(id);
  return {...zone,area,records:augmented,units,rev};
 }
 function visitor(q,w){
  if(!visited||visited.id!==q.unitId||visited.w!==w)visited=createFleetVisit(book,q,w,{
   describe,invalidate:()=>reports.delete(q.unitId)
  });
  return visited;
 }
 function services(base,active,finish){
  const local=()=>g.walk&&active()?.unitId?visitor(active(),g.walk):null;
  return {...base,
   board(){
    if(!active()?.unitId)return base.board();
    if(g.phase!=='docked')return 'dockFirst';
    const entry=visitor(active(),null);
    g.walk=entry.w;finish('walk');return null;
   },
   course:id=>local()?local().course(id):'fleetTurn',
   guide:id=>local()?local().guide(id):base.guide(id),
   leave:()=>local()?local().requestExit(true):base.leave(),
   exit:()=>local()?local().requestExit():base.guide('exit'),
   use:()=>local()?local().use():base.use(),
   choices:()=>local()?local().read():base.choices(),
   step(dt,i){
    const v=local();if(!v)return null;
    const target=v.step(dt,i);
    if(target){visited=null;g.walk=null;finish('docked');}
    return target;
   },
   video(){
    const v=local();if(!v)return null;
    const camera=v.camera(),eye=add(active().pos,camera.eye);
    const status={...camera,local:camera.eye,eye,progress:v.w.progress,phase:v.w.phase};
    Object.defineProperty(status,'view',{value:v});return status;
   }
  };
 }
 function report(area){
  if(!area.units)return null;
  return {day:book.day(),roster:book.snapshot()};
 }
 return {projected,services,calendar,dispatch,cancel,visitor,report,get rev(){return rev;},
  signed:id=>id&&book.contains(id),describe};
}
