import * as O from '../../v114/src/operation-v114.mjs';
import * as S from '../../v114/src/spatial-core-v108.mjs';
const pack=(name,s,actorId,expected=null)=>{
 const state=O.exportSession(s),r=O.importSession(state);if(!r.ok)throw Error(name+': '+r.reason);
 return{name,state,actorId,expected};
};
export function nativeMarineAttackStartV127(id,{mode='operation'}={}){
 const s=mode==='inspection'?O.createSession({mode,roomId:'v106-hadley'}):O.createSession(),w=O.currentWorld(s),a=s.team.find(a=>a.id===id),enemy=w.actors.find(a=>a.id==='warrior-a');
 // Declared initial low HP and positions. The attack, HP zero, death phase,
 // failure and pause then come from the unchanged spatial/operation ticks.
 Object.assign(a,{x:300,z:200,hp:14});Object.assign(enemy,{x:350,z:200});
 if(!O.setOrder(s,'all','hold').ok||!S.beginAttack(w,enemy,a))throw Error('Native attack preparation');
 return s;
}
export function nativeMarineDefeatFixtureV127(id){
 const s=nativeMarineAttackStartV127(id),a=s.team.find(a=>a.id===id);
 for(let t=0;t<.7;t+=.025)O.advance(s,.025,{ai:false});
 if(a.hp!==0||a.alive||a.phase!=='dead'||s.status!=='failed'||!s.paused)throw Error('Native defeat did not occur');
 return s;
}
export function defeatFixturesV127(){
 const fixtures=[];
 for(const id of['hicks','hudson']){
  const s=nativeMarineDefeatFixtureV127(id);fixtures.push(pack(id+'-defeated-right',s,id,id+'-defeated-right'));
  s.team.find(a=>a.id===id).facing=-1;fixtures.push(pack(id+'-defeated-left',s,id,id+'-defeated-right'));
  const alive=O.createSession();fixtures.push(pack(id+'-alive',alive,id));
  const wrongChapter=O.createSession({mode:'inspection',roomId:'v114-sulaco-mess'});
  fixtures.push(pack(id+'-briefing',wrongChapter,id));
 }
 const wounded=O.createSession();wounded.team.find(a=>a.id==='hicks').hp=30;
 fixtures.push(pack('hicks-wounded-preserved',wounded,'hicks'));
 return fixtures;
}
