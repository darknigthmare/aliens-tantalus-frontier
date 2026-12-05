/* Preparation only: native stock/open/close/impact functions create every
 * structural ledger. Initial team, enemy position and remembered trail are
 * declared fixtures; browser journeys then use actual controls exclusively. */
import * as O from '../../v114/src/operation-v114.mjs';
import * as N from '../../v114/src/engineering-v114.mjs';
import {exitsFor} from '../../v114/src/operation-scenes-v114.mjs';
import {doorFrameFixturesV129,nativeDoorReadyV129,advanceDoorFixtureV129} from '../../v129/qa/door-frame-fixtures-v129.mjs';
export {advanceDoorFixtureV129 as advanceDoorStateFixtureV130};
export function nativeDamagedDoorReadyV130(){
 const s=nativeDoorReadyV129({stock:true});
 if(!O.operateLink(s).ok)throw Error('Native close refused');
 const from=s.worlds['v106-hadley'],w=s.worlds['v114-colony-mess'],a=from.actors.find(a=>a.id==='warrior-a');
 const e=exitsFor(w.scene.id).find(e=>e.id==='mess-to-hadley');
 from.actors=from.actors.filter(t=>t!==a);w.actors.push(a);
 Object.assign(a,N.approach(w,a,e),{route:[],phase:'idle',clock:0});
 Object.assign(s.contacts.brains[a.id],{mode:'investigate',stimulus:{roomId:s.roomId,x:750,z:96,at:s.elapsed,expires:s.elapsed+24,kind:'trail'}});
 for(let t=0;t<3&&s.engineering.links[e.linkId].hp===100;t+=.025){N.tryBreach(s,w,a,.025);advanceDoorFixtureV129(s,.025);}
 if(s.engineering.links[e.linkId].hp!==72||s.engineering.metrics.enemyHits!==1||s.engineering.plates!==3)throw Error('Native single-impact fixture incomplete');
 // Declared initial calm: keep the original live enemy at its valid source
 // position after the single native impact; the browser never moves it.
 from.actors.push(a);w.actors=w.actors.filter(t=>t!==a);Object.assign(a,{x:1300,z:100,route:[],phase:'idle',clock:0});
 s.contacts.brains[a.id].stimulus=null;s.contacts.brains[a.id].mode='idle';s.engineering.attacks[a.id]=null;
 const valid=O.importSession(O.exportSession(s));if(!valid.ok)throw Error(valid.reason);
 return s;
}
export function doorStateFixturesV130(){
 return doorFrameFixturesV129().map(row=>({...row,expected:row.name==='hadley-damaged'||row.name==='hadley-reinforced',
  expectedId:row.name==='hadley-damaged'?'door-frame-damaged':row.name==='hadley-reinforced'?'door-frame-reinforced':null}));
}
