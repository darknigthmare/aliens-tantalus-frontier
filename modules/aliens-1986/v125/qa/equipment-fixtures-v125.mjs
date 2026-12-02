/* Explicit initial room/position fixtures. Every depicted engineering action,
 * stock credit and beacon deployment then uses the existing V114 command. */
import * as O from '../../v114/src/operation-v114.mjs';
import * as N from '../../v114/src/engineering-v114.mjs';
import * as T from '../../v114/src/contact-v114.mjs';
import * as B from '../../v114/src/beacons-v114.mjs';

const advance=(s,seconds)=>{for(let t=0;t<seconds-1e-8;t+=.025)O.advance(s,Math.min(.025,seconds-t),{ai:false});};
function place(s,room,x,z){
  s.roomId=room;if(!s.visitedRooms.includes(room))s.visitedRooms.push(room);
  for(const a of s.team.filter(a=>a.recruited)){
    const n=s.team.indexOf(a);Object.assign(a,{roomId:room,x:n?300+n*43:x,z:n?220:z,
      order:n?'hold':'follow',waiting:!!n,anchor:n?{x:300+n*43,z:220}:null,route:[],aim:null,clock:0});
  }
  O.assemble(s);T.syncHatches(s);
}
function ready(){
  const s=O.createSession();place(s,N.STOCK.roomId,793,314);
  const stock=N.begin(s,'engineering-stock');if(!stock.ok)throw Error(stock.reason);advance(s,1.1);
  place(s,'v107-operations',124,195);const close=O.operateLink(s);if(!close.ok)throw Error(close.reason);
  return s;
}
const pack=(name,s,expected)=>{
  const state=O.exportSession(s),imported=O.importSession(state);
  if(!imported.ok)throw Error(name+': '+imported.reason);
  return{name,state,expected};
};
export function equipmentFixturesV125(){
  const fixtures=[];
  for(const kind of['brace','cut-brace','repair-hatch']){
    const s=ready();
    if(kind==='cut-brace'){if(!N.begin(s,'brace').ok)throw Error('brace setup');advance(s,N.RULES.braceTime);}
    if(kind==='repair-hatch'){
      // Explicit initial enemy position/stimulus; the damage ledger comes from
      // the native, timed breach action rather than invented HP or counters.
      const w=s.worlds['v106-hadley'],a=w.actors.find(a=>a.id==='warrior-a');
      Object.assign(a,{x:1318,z:195,alive:true,hp:100,phase:'idle',clock:0});
      Object.assign(s.contacts.brains[a.id],{mode:'investigate',stimulus:{roomId:s.roomId,x:135,z:195,at:s.elapsed,expires:s.elapsed+24,kind:'trail'}});
      for(let t=0;t<.85;t+=.025){N.tryBreach(s,w,a,.025);advance(s,.025);}
    }
    const result=N.begin(s,kind);if(!result.ok)throw Error(kind+': '+result.reason);advance(s,.25);
    fixtures.push(pack(kind,s,{welder:true,beacon:false}));
    if(kind==='brace'){
      const reversed=O.importSession(O.exportSession(s)).session;O.player(reversed).facing=-1;
      fixtures.push(pack('brace-left',reversed,{welder:true,beacon:false}));
      const cancelled=O.importSession(O.exportSession(s)).session;O.pause(cancelled,false);O.movePlayer(cancelled,4,0);
      fixtures.push(pack('brace-cancelled',cancelled,{welder:false,beacon:false}));
    }
  }
  const s=O.createSession({mode:'inspection',roomId:'v112-workshop'});
  Object.assign(O.player(s),{x:1085,z:225});
  if(!B.begin(s,'beacon-stock').ok)throw Error('beacon stock setup');advance(s,B.RULES.stockTime);
  if(!O.throwBeacon(s,{x:1250,z:195}).ok)throw Error('beacon throw setup');advance(s,B.RULES.throwTime);
  fixtures.push(pack('beacon-live',s,{welder:false,beacon:true}));
  advance(s,B.RULES.lifetime+.1);
  fixtures.push(pack('beacon-expired',s,{welder:false,beacon:true,expired:true}));
  return fixtures;
}
