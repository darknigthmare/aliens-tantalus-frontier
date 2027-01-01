// Archive only bills outside an active sortie. A receipt can be pending after
// assisted recovery. Only the career's normal settlement pays and retires it.
import {assign,keyFor,places,onBoard,validGround,validPose,poseOf} from './patrol-manifest.mjs';
import {M577} from '../core/motor-pool.mjs';

const key=(world,p)=>world+'/'+keyFor(p);
const host=(s,lot)=>lot.location==='apc'?M577.id:s.id;
const invalid=()=>{throw Error('Invalid freight ledger');};
export function createReceipts(records=[],paid,card){
 const entries=new Map();
 if(!Array.isArray(records))invalid();
 for(const entry of records){
  const {world,id,route,lot}=entry??{},q=card(id);
  if(!q||typeof world!=='string'||!world.length||world.length>64||typeof route!=='string'||!lot||typeof lot.id!=='string'||
   !['apc','main','done','ground'].includes(lot.location)||lot.location==='apc'&&id!==M577.id||
   lot.location==='ground'&&!validPose(lot.ground))invalid();
  const tag=key(world,lot);
  if(paid.has(tag)||entries.has(tag))invalid();
  entries.set(tag,structuredClone(entry));
 }
 function restore(s,chart){
  for(const p of places(s)){
   const tag=key(s.world,p),entry=entries.get(tag);
   if(paid.has(tag)){assign(p,'done');continue;}
   if(!entry)continue;
   const {lot,id}=entry;
   // A sealed APC returns with the same racks even if another dropship
   // recovers it. A different craft cannot also collect this shipment.
   if(entry.route!==chart.env||lot.to!==p.to||lot.from!==p.from||onBoard(lot.location)&&host(s,lot)!==id){
    assign(p,'away');continue;
   }
   Object.assign(p,structuredClone(lot));
   if(p.location==='done')(p.units?s.delivered:s.rescued).push(p.id);
  }
 }
 function begin(s){
  for(const p of places(s))if(p.location!=='away')entries.delete(key(s.world,p));
 }
 function archive(patrol){
  const {s,chart,freight}=patrol;
  for(const p of places(s)){
   const tag=key(s.world,p);
   if(p.location==='away'||paid.has(tag))continue;
   const lot=structuredClone(p);
   if(p.location==='hands'){
    const ground=poseOf(s.player);ground.y=chart.surface(ground);
    if(!validGround(chart,ground))invalid();
    assign(lot,'ground',{ground});
   }
   if(lot.location===lot.from)continue;
   entries.set(tag,{world:s.world,route:chart.env,id:host(s,lot),lot});
  }
 }
 return {restore,begin,archive,checkpoint:()=>structuredClone([...entries.values()])};
}
