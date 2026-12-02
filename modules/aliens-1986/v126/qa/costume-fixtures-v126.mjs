/* Prepared positions and low-health states are explicit. Hatch opening, escort transfer,
 * orders and alternate-weapon credit use the unchanged native V114 commands. */
import * as O from '../../v114/src/operation-v114.mjs';
import * as A from '../../v114/src/arsenal-v114.mjs';
import {equipmentFixturesV125} from '../../v125/qa/equipment-fixtures-v125.mjs';
export const advanceCostumeFixtureV126=(s,seconds)=>{for(let t=0;t<seconds-1e-8;t+=.025)O.advance(s,Math.min(.025,seconds-t),{ai:false});};
const restore=s=>{const r=O.importSession(O.exportSession(s));if(!r.ok)throw Error(r.reason);O.pause(r.session,false);return r.session;};
const pack=(name,s,id=null,extra={})=>{const state=O.exportSession(s),r=O.importSession(state);if(!r.ok)throw Error(name+': '+r.reason);return{name,state,expected:{id},...extra};};
function drain(){
 const s=O.createSession({mode:'inspection',roomId:'v106-medlab'}),w=O.currentWorld(s);
 // Inspection already contains recruited Newt. These initial positions put the
 // team at the real drain control and keep both live parasites beyond its threat radius.
 for(const [id,x,z]of[['ripley',850,295],['hicks',795,268],['newt',820,260],['parasite-a',1220,193],['parasite-b',1350,238]])Object.assign(w.actors.find(a=>a.id===id),{x,z});
 O.assemble(s);if(!O.operateLink(s).ok)throw Error('drain hatch');advanceCostumeFixtureV126(s,1);
 if(!O.requestTransfer(s,'medlab-to-drain').changedRoom)throw Error('native escort transfer');
 if(!O.setOrder(s,'newt','hold').ok)throw Error('native escort hold');
 return s;
}
function hive(roomId='v114-hive-cocoons'){
 return O.createSession({mode:'inspection',roomId});
}
export function costumeFixturesV126(){
 const fixtures=[],s=drain(),display=restore(s);
 O.setOrder(display,'newt','follow');O.movePlayer(display,200,0);
 for(let t=0;t<3;t+=.025)O.advance(display,.025,{ai:true});
 O.setOrder(display,'newt','hold');
 fixtures.push(pack('newt-drain-right',display,'newt-drain',{focus:'newt'}));
 const left=restore(display);left.team.find(a=>a.id==='newt').facing=-1;
 fixtures.push(pack('newt-drain-left',left,'newt-drain',{focus:'newt'}));
 const moving=restore(s);O.setOrder(moving,'newt','follow');
 fixtures.push(pack('newt-following',moving,null,{focus:'newt',stimulus:'escort-move'}));
 const hurt=restore(s);hurt.team.find(a=>a.id==='newt').hp=76;
 fixtures.push(pack('newt-low-health-fixture',hurt,null,{focus:'newt'}));
 const action=restore(s);O.movePlayer(action,-40,0);
 if(!O.operateLink(action).ok||!O.operateLink(action).ok||!action.action)throw Error('native hatch gesture');
 fixtures.push(pack('newt-hatch-action',action,null,{focus:'newt'}));
 const out=restore(s);O.movePlayer(out,-40,0);
 if(!O.requestTransfer(out,'drain-to-medlab').changedRoom)throw Error('native return');
 fixtures.push(pack('newt-outside-drain',out,null,{focus:'newt'}));
 for(const room of['v114-processor-gallery','v114-hive-cocoons','v114-queen-nursery'])fixtures.push(pack('ripley-'+room.slice(5),hive(room),'ripley-hive-pulse-idle-right',{focus:'ripley'}));
 const reverse=hive();O.player(reverse).facing=-1;fixtures.push(pack('ripley-hive-left',reverse,'ripley-hive-pulse-idle-right',{focus:'ripley'}));
 fixtures.push(pack('ripley-moving',hive(),null,{focus:'ripley',stimulus:'player-move'}));
 const firing=hive();if(!O.fire(firing,{x:500,z:195}).ok)throw Error('native pulse shot');fixtures.push(pack('ripley-firing',firing,null,{focus:'ripley'}));
 fixtures.push(pack('ripley-outside-hive',hive('v114-sulaco-cargo'),null,{focus:'ripley'}));
 const alternate=O.createSession({mode:'inspection',roomId:'v114-sulaco-armory'});Object.assign(O.player(alternate),{x:413,z:180});
 if(!A.begin(alternate).ok)throw Error('native weapon cache');advanceCostumeFixtureV126(alternate,1.1);
 if(!A.equip(alternate,'ripley','flame').ok)throw Error('native alternate weapon');advanceCostumeFixtureV126(alternate,.4);
 // An explicitly prepared inspection-room change after native acquisition.
 alternate.roomId='v114-hive-cocoons';alternate.visitedRooms.push(alternate.roomId);
 for(const a of alternate.team){a.roomId=a.id==='ripley'?alternate.roomId:null;a.recruited=a.id==='ripley';}
 Object.assign(O.player(alternate),{x:140,z:195});O.assemble(alternate);
 fixtures.push(pack('ripley-other-weapon',alternate,null,{focus:'ripley'}));
 const hicks=O.createSession({mode:'inspection',roomId:'v106-hadley'}),h=hicks.team.find(a=>a.id==='hicks');h.hp=30;
 fixtures.push(pack('hicks-wounded-preserved',hicks,null,{focus:'hicks',preserved:'hicks-wounded-right'}));
 const brace=equipmentFixturesV125().find(f=>f.name==='brace');fixtures.push({...brace,name:'welder-preserved',expected:{id:null},focus:'ripley',preserved:'welder'});
 return fixtures;
}
