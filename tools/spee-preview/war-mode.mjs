// V219 — The war room at the keyboard: what its boards say, what the hands do on the table, and what people make of the news.
import {WORLDS} from '../../src/spee/game/catalog.mjs';
import {GARRISON_TOP,ORDER_COST} from '../../src/spee/game/front.mjs';
import {WAR_ACTS,warHand,workWar} from '../../src/spee/game/war-table.mjs';
import {headline,gossip,powerName,WORTH} from '../../src/spee/game/front-text.mjs';
export function createWarMode({G,L,tr,pair,say,audio,persist,facts,brief,rewardText,lang}){
 const i=()=>lang()==='en'?1:0,name=w=>tr(WORLDS[w]).split(',')[0],cost=k=>{const c=ORDER_COST[k];return c.req?`${c.req} ${L('req')}`:`${c.credits} ${L('credits_')}`;},days=n=>n===1?L('wr_day'):`${n} ${L('days')}`;
 const recent=()=>{const day=Math.floor(G.career.state.day);return G.career.frontOpen()?G.career.front.news.filter(e=>WORTH.includes(e.k)&&day-e.d<=12).reverse():[];};
 return {
  owns:fx=>WAR_ACTS.includes(fx?.act?.[0])||fx?.act?.[0]==='warworld',
  plate(fx){
   const [what,id]=fx.act,c=G.career,f=c.front,day=Math.floor(c.state.day);
   if(what==='front')return {name:name(id)};
   if(what==='piece')return {tone:warHand(fx.desk)===id?'go':'ask',top:.08,lines:[[L('wr_'+id),.36,'b'],[cost(id),.3,'dim']]};
   if(!c.frontOpen())return {tone:'dim',top:.3,lines:[[L('wr_early'),.176]]};
   if(what==='warnews'){
    if(fx.id)return {tone:'ask',top:.12,lines:[[L('wr_next'),.46,'b']]};
    const l=f.news.slice().reverse(),p=Math.min(fx.desk?.war?.page??0,Math.max(0,l.length-1)),e=l[p];if(!e)return {tone:'dim',top:.3,lines:[[L('wr_quiet'),.135]]};
    return {tone:['fell','dry','closed','war','seized','setback','broken'].includes(e.k)?'no':['truce','pact','lifted','relieved','retaken','held','ran','fed'].includes(e.k)?'go':'ask',top:.04,lines:[[`${L('wr_dispatch')}   ${p+1} / ${Math.min(8,l.length)}   ${L('day')} ${e.d}`,.095,'dim'],[headline(e)[i()],.142,'b'],...f.chain(e).slice(0,3).map(q=>[`${L('wr_because')} : ${headline(q)[i()]}`,.092])]};
   }
   const w=fx.desk?.war?.eye,wars=f.wars;
   if(!w)return {tone:wars.length?'no':'ask',top:.05,lines:[[L('wr_room'),.176,'b'],...wars.map(([a,b])=>[`${L('wr_wars')} : ${powerName(a,i())} / ${powerName(b,i())}`,.121]),[L('wr_look'),.108,'dim']]};
   const q=f.worlds[w],m=facts({id:'front:'+w,act:['front',w],desk:fx.desk}).mission;
   return {tone:q.closed?'no':q.owner!==q.mandate||q.supply<45?'ask':'go',top:.03,lines:[[name(w),.162,'b'],[`${L('wr_flagHere')} ${powerName(q.owner,i())}${q.owner!==q.mandate?`   (${L('wr_lost')} ${powerName(q.mandate,i())})`:''}`,.111],
    [q.seat?L('wr_seat'):`${L('wr_men')} ${q.garrison} / ${GARRISON_TOP}   ${L('wr_stores')} ${Math.round(q.supply)} %   ${L('wr_weight')} ${Math.round(q.inf.uscm)} %`,.105],
    [q.closed?`${L('wr_closed')} : ${powerName(q.closed.by,i())}, ${L('wr_since')} ${days(Math.max(0,day-q.closed.since))}`:L(q.fed?'wr_fed':'wr_cut'),.105],...(m?[[`${L('wr_order')} : ${tr(m)}`,.108,'b']]:[])]};
  },
  verb(fx){
   const q=facts(fx),[what,id]=fx.act,hand=warHand(fx.desk);if(what==='warnews')return L(q.state==='early'?'wr_early':'wr_next');if(q.state==='early')return L('wr_early');
   if(what==='piece')return `${L(hand===id?'wr_back':'wr_take')} ${L('wr_'+id)}`;
   if(q.state==='lay')return q.can?`${L('wr_lay')} ${L('wr_'+q.piece)} — ${name(id)} (${cost(q.piece)}${q.quote.days?`, ${days(q.quote.days)}`:''})`:`${name(id)} — ${L(q.why)}`;
   return q.mission?q.state==='taken'?`${tr(q.mission)} — ${L('accepted')}`:`${L('wr_takeOrder')} : ${tr(q.mission)} (${rewardText(q.mission)})`:`${name(id)} — ${powerName(q.world.owner,i())}`;
  },
  hand(fx){
   if(!WAR_ACTS.includes(fx.act[0]))return false;const r=workWar(G.career,fx);if(!r.ok){audio.play('refuse',fx);return true;}
   audio.play({taken:'reload',stowed:'thud',plate:'plate'}[r.did]??'ok',fx);persist();
   if(r.did==='order'){G.report=null;say(null,brief(r.mission),7);}else if(r.war==='hand')say(null,L('wr_hand'),2.5);else if(r.war&&r.war!=='back')say(null,`${L('wr_did_'+r.war)} — ${name(fx.act[1])}`,3.5);
   return true;
  },
  // Every other time, people speak of the last thing the front did.
  talk(npc,crew=null){const l=recent();if(!l.length||!(crew??npc.job))return null;npc.war=(npc.war??0)+1;if(npc.war%2===0)return null;const g=gossip(l[Math.floor(npc.war/2)%Math.min(3,l.length)],npc.job,npc.war>>1);return g?pair(g):null;}
 };
}
