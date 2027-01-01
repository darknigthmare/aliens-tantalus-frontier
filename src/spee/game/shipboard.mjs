// Persistent fittings of the VESTA-6. A scene can be unloaded without moving a single leaf.
import {attachAccess} from './access-control.mjs';
export const DECK_IDS=Object.freeze(['A','B','C','D']);
export function createShipboard(raw,{technician=false,day=()=>1}={}){
 if(raw&&raw.version!==1)throw Error('Unknown deck systems');
 const records=new Map(),events=[];
 for(const [id,q] of Object.entries(raw?.doors??{})){
  if(!DECK_IDS.includes(id)||q?.id!=='vesta6-'+id||q.version!==1)throw Error('Invalid deck');
  records.set(id,structuredClone(q));
 }
 let live=null;
 function stow(){
  if(!live)return;
  records.set(live.site.deck,live.checkpoint());
 }
 return {
  mount(site,devices){
   stow();events.length=0;
   if(!DECK_IDS.includes(site.deck)){live=null;return null;}
   const signal=(type,e)=>{if(events.length<64)events.push({type,...e});};
   live=attachAccess(site,{devices,aboard:true,technician,shift:Math.floor(day()),saved:records.get(site.deck),signal});
   return live;
  },
  leave(){stow();live=null;events.length=0;},
  drain(){return events.splice(0);},
  checkpoint(){stow();return {version:1,doors:structuredClone(Object.fromEntries(records))};}
 };
}
