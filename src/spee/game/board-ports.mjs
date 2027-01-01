import {SYSTEM_BY_ID} from '../core/motor-pool.mjs';
import {DECK_SERVICE,circuit,moduleInfo} from './board-services.mjs';

export function boardFacts(duty,deck,port){
 const load=duty.yard.load,id=load.bays[deck][port],card=id?SYSTEM_BY_ID[id]:null;
 const state=!id?'empty':load.isolated.includes(id)?'isolated':load.offline.includes(id)?'offline':load.online.includes(id)?'linked':'live';
 return {can:true,state,deck,port,id,card,code:circuit(deck,port),headroom:load.budget-load.live,watts:card?card.power+(load.connected.includes(id)?card.uplink:0):0};
}
export function boardLabel(q,en){
 const head=q.card?moduleInfo(q.card,en).label:DECK_SERVICE[q.deck][q.port][+en];
 return (en?'Systems':'Modules')+' '+q.code+' · '+head;
}
export function boardLabelPlate(q,en){
 const live=q.state==='live'||q.state==='linked',slot=DECK_SERVICE[q.deck][q.port][+en];
 const phase={empty:['LIBRE','FREE'],isolated:['ISOLÉ','ISOLATED'],offline:['DÉLESTÉ','SHED'],linked:['LIAISON','LINK'],live:['EN SERVICE','ONLINE']}[q.state][+en];
 const card=q.card?moduleInfo(q.card,en):null;
 return {tone:live?'go':q.state==='offline'?'no':q.state==='empty'?'ask':'dim',top:.07,lines:[
  [q.code+'   /   '+phase,.19,'b'],
  [card?.label??(en?'Ship modules':'Modules de bord'),.27,'b'],
  [live?card.effect+' +'+q.card.rating.toLocaleString(en?'en':'fr')+'  ·  '+q.watts+' MW':slot,.18,'dim']
 ]};
}
