import * as O from '../../v114/src/operation-v114.mjs';
import * as N from '../../v114/src/engineering-v114.mjs';
import * as T from '../../v114/src/contact-v114.mjs';
import * as S from '../../v114/src/spatial-core-v108.mjs';
import {exitsFor} from '../../v114/src/operation-scenes-v114.mjs';
import {DOOR_FRAME_CONSUMERS_V129} from '../raster-door-frames-v129.mjs';
export const advanceDoorFixtureV129=(s,seconds)=>{for(let t=0;t<seconds-1e-8;t+=.025)O.advance(s,Math.min(.025,seconds-t),{ai:false});};
const pack=(name,s,exitId,expected)=>{const state=O.exportSession(s),r=O.importSession(state);if(!r.ok)throw Error(name+': '+r.reason);return{name,state,exitId,expected};};
export function nativeDoorReadyV129({mode='operation',stock=false}={}){
 const s=O.createSession({mode,roomId:'v106-hadley'});
 if(stock){s.roomId=N.STOCK.roomId;s.visitedRooms.push(s.roomId);for(const a of s.team.filter(a=>a.recruited))Object.assign(a,{roomId:s.roomId,x:a.id==='ripley'?793:330+s.team.indexOf(a)*43,z:a.id==='ripley'?314:220});O.assemble(s);if(!N.begin(s,'engineering-stock').ok)throw Error('Native stock refused');advanceDoorFixtureV129(s,1.1);s.roomId='v106-hadley';}
 for(const [id,x,z]of[['ripley',750,96],['hicks',710,120],['hudson',790,125]])Object.assign(s.team.find(a=>a.id===id),{x,z,roomId:'v106-hadley'});
 // Declared initial separation keeps the live interaction journey from being
 // a combat fixture. Both enemies remain alive and use native AI thereafter.
 const w=s.worlds['v106-hadley'];
 for(const[id,x,z]of[['warrior-a',1300,100],['warrior-b',1300,300]]){const a=w.actors.find(a=>a.id===id);if(!S.canStand(w,{x,z},a.radius))throw Error('Initial enemy floor blocked');Object.assign(a,{x,z});}
 O.assemble(s);if(!O.setOrder(s,'all','hold').ok)throw Error('Native hold refused');
 if(!s.contacts.links['residential-mess'].open){if(!O.operateLink(s).ok)throw Error('Native hatch opening');advanceDoorFixtureV129(s,1);}
 return s;
}
export function doorFrameFixturesV129(){
 const rows=[];
 for(const [roomId,id]of DOOR_FRAME_CONSUMERS_V129){const s=O.createSession({mode:'inspection',roomId}),e=exitsFor(roomId).find(e=>e.id===id),p=O.player(s),point={x:e.x,z:e.z+75};if(!S.canStand(O.currentWorld(s),point,p.radius))throw Error('Declared observation point blocked: '+id);Object.assign(p,point);rows.push(pack(roomId+'/'+id,s,id,true));}
 const closed=nativeDoorReadyV129();if(!O.operateLink(closed).ok||closed.contacts.links['residential-mess'].open)throw Error('Native seal refused');rows.push(pack('hadley-closed',closed,'hadley-to-mess',true));
 if(!O.operateLink(closed).ok)throw Error('Native opening refused');advanceDoorFixtureV129(closed,.25);rows.push(pack('hadley-opening',closed,'hadley-to-mess',true));
 for(const name of['damaged','reinforced','breached']){
  const s=nativeDoorReadyV129({stock:name==='reinforced'});if(!O.operateLink(s).ok)throw Error('Native close');
  if(name==='reinforced'){if(!N.begin(s,'brace').ok)throw Error('Native reinforcement');advanceDoorFixtureV129(s,N.RULES.braceTime+.05);}
  else{
   // Declared initial enemy placement and remembered trail. Native timed
   // strikes produce every HP, hit, breach and open-state ledger entry.
   const from=s.worlds['v106-hadley'],w=s.worlds['v114-colony-mess'],a=from.actors.find(a=>a.id==='warrior-a'),e=exitsFor(w.scene.id).find(e=>e.id==='mess-to-hadley');
   from.actors=from.actors.filter(t=>t!==a);w.actors.push(a);Object.assign(a,N.approach(w,a,e),{route:[],phase:'idle',clock:0});
   Object.assign(s.contacts.brains[a.id],{mode:'investigate',stimulus:{roomId:s.roomId,x:750,z:96,at:s.elapsed,expires:s.elapsed+24,kind:'trail'}});
   for(let t=0;t<10&&(name==='damaged'?s.engineering.links[e.linkId].hp===100:!s.engineering.links[e.linkId].breached);t+=.025){N.tryBreach(s,w,a,.025);advanceDoorFixtureV129(s,.025);}
   if(s.engineering.links[e.linkId].hp===100||name==='breached'&&!s.engineering.links[e.linkId].breached)throw Error('Native strike ledger incomplete');
  }
  rows.push(pack('hadley-'+name,s,'hadley-to-mess',false));
 }
 const side=O.createSession({mode:'inspection',roomId:'v114-colony-mess'});rows.push(pack('vertical-reverse-excluded',side,'mess-to-hadley',false));
 const south=O.createSession({mode:'inspection',roomId:'v106-medlab'});rows.push(pack('south-depth-excluded',south,'medlab-to-drain',false));
 return rows;
}
