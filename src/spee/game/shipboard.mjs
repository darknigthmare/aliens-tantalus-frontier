// Persistent fittings of the VESTA-6. A scene can be unloaded without moving a single leaf.
import {createLift,CAB} from './lift.mjs';
import {attachAccess} from './access-control.mjs';
export const DECK_IDS=Object.freeze(['A','B','C','D']);
export function createShipboard(raw,{technician=false,day=()=>1,mains=()=>true}={}){
 if(raw&&raw.version!==1)throw Error('Unknown deck systems');
 const records=new Map(),events=[];
 for(const [id,q] of Object.entries(raw?.doors??{})){
  if(!DECK_IDS.includes(id)||q?.id!=='vesta6-'+id||q.version!==1)throw Error('Invalid deck');
  records.set(id,structuredClone(q));
 }
 const signal=(type,e)=>{if(events.length<64)events.push({type,...e});};
 const lift=createLift(raw?.lift,{mains,signal}),passage=raw?.passage;
 if(passage){
  if(!DECK_IDS.includes(passage.deck)||!['x','z','yaw','pitch'].every(k=>Number.isFinite(passage[k]))||
   Math.abs(passage.x)>CAB.halfWall||passage.z>CAB.front||passage.z<CAB.back||!lift.inside(passage.deck,passage))
   throw Error('Invalid lift location');
 }else if(lift.s.rider)throw Error('Missing lift passenger');
 let live=null,person=null,seat=passage?{...passage}:null;
 function stow(){
  if(!live)return;
  const deck=live.site.deck;
  records.set(deck,live.checkpoint());
  if(person)seat=lift.inside(deck,person)?{deck,x:person.x,z:person.z,yaw:person.yaw,pitch:person.pitch}:null;
 }
 return {
  lift,
  get passage(){return seat&&{...seat};},
  board(p,from=null){
   if(!live)throw Error('No active deck');
   const deck=live.site.deck;
   if(from&&lift.inside(deck,from)){
    p.x=from.x;p.z=from.z;p.y=0;p.yaw=from.yaw;p.pitch=from.pitch;p.vx=p.vz=0;
   }
   person=p;seat=null;
  },
  mount(site,devices){
   stow();person=null;events.length=0;
   if(!DECK_IDS.includes(site.deck)){live=null;return null;}
   live=attachAccess(site,{devices,aboard:true,technician,shift:Math.floor(day()),saved:records.get(site.deck),signal});
   return live;
  },
  leave(){stow();live=null;person=null;events.length=0;if(!lift.s.rider)seat=null;},
  drain(){return events.splice(0);},
  checkpoint(){stow();return {version:1,lift:lift.checkpoint(),passage:seat&&{...seat},doors:structuredClone(Object.fromEntries(records))};}
 };
}
