import {DUAL_GAME_ENTRIES,createDualGameBridge} from '../../src/spee/core/bridge-2d-3d.mjs';
import {createAvpOptInSession} from '../../src/spee/core/avp-optin.mjs';

const statusEl=document.querySelector('#launcher-status');
const cardsEl=document.querySelector('#game-cards');
const logEl=document.querySelector('#bridge-log');
const bridge=createDualGameBridge(localStorage);
const avp=createAvpOptInSession();

for(const entry of DUAL_GAME_ENTRIES){
 const card=document.createElement('article');
 card.className='card';
 card.innerHTML=`<h2>${entry.title}</h2><p>ID : <code>${entry.gameId}</code> · Runtime : <code>${entry.runtime}</code></p><p>Défaut : ${entry.defaultEntry?'OUI (protégé)':'non'} · Écriture SPEE autorisée : ${entry.storageWriteAllowedBySpee?'OUI (uscm.spee.*)':'NON (lecture seule)'}</p>`;
 cardsEl.append(card);
}

let lastMsg='AVP par défaut : OFF (campagne Alien pure protégée)';
function renderLog(){
 const ro=bridge.inspect2dReadOnly();
 const st=bridge.state;
 const avpSt=avp.state;
 statusEl.textContent=`DOUBLE-JEU PRÊT · 2D détectés (RO) : ${ro.detectedCount} · AVP : ${avpSt.enabled?'OPT-IN ('+avpSt.mode+')':'OFF'}`;
 logEl.textContent=`${lastMsg}\nPont Codex uscm.spee.* : ${JSON.stringify(st)}\nInspection 2D (readOnly=${ro.readOnly}) : ${JSON.stringify(ro.entries)}\nAVP Opt-In (Yautja_Base ${avp.provenance.verifiedCommit}, ${avp.provenance.verifiedCrossLinks} liens) : enabled=${avpSt.enabled} mode=${avpSt.mode}`;
}

document.querySelector('#btn-inspect-2d').addEventListener('click',()=>{
 const ro=bridge.inspect2dReadOnly();
 lastMsg=`Inspection 2D readOnly=${ro.readOnly} : ${ro.detectedCount} entrée(s) lue(s) sans mutation`;
 renderLog();
});

document.querySelector('#btn-sync-codex').addEventListener('click',()=>{
 const tx=bridge.commitCodexExchange({codexIds:['launcher-dual-game','ophir-ch08','renaissance-lv410'],badges:['spee-v182']});
 lastMsg=`Codex synchronisé atomiquement : committed=${tx.committed} rolledBack=${tx.rolledBack}`;
 renderLog();
});

document.querySelector('#btn-avp-reject').addEventListener('click',()=>{
 const r=avp.enableAvpOptIn({explicitConsent:true,campaignMode:'main_alien_campaign'});
 lastMsg=`Protection campagne Alien pure : ok=${r.ok} reason=${r.reason}`;
 renderLog();
});

document.querySelector('#btn-avp-optin').addEventListener('click',()=>{
 const r=avp.enableAvpOptIn({explicitConsent:true,campaignMode:'avp_skirmish'});
 const evalCiv=avp.evaluateYautjaTarget({armed:false,species:'human'});
 const evalXeno=avp.evaluateYautjaTarget({species:'xx121'});
 lastMsg=`AVP Opt-In actif (${r.mode}) : civil=${evalCiv.hunterMode} (engage=${evalCiv.engage}) · xx121=${evalXeno.hunterMode}`;
 renderLog();
});

renderLog();
