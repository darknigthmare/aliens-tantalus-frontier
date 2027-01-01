// Maps, radio logs, the physical C-02 bench and field prompts share
// labels. Orders themselves are taken by hand at the bridge cabinet.
import {ROLE_NAMES,SIGNAL_NAMES,RADIO_CONTACT,PROFILE_FORECAST} from '../../src/spee/game/dispatch-records.mjs';
import {WEAPON_NAMES} from '../../src/spee/game/text.mjs';
import {WORLDS} from '../../src/spee/game/catalog.mjs';
import {moduleById} from '../../src/spee/core/armory.mjs';
import './dispatch.css';

const final={
 complete:['Service accompli','Assignment complete'],detected:['Alerte déclenchée','Alarm raised'],
 withdrawn:['Repli d’urgence','Emergency withdrawal'],failed:['Échec','Failed']
};
const stages=[
 ['Signal','Signal'],['Approche','Approach'],['Complexe','Complex'],['Extraction','Extraction']
];
const fields={
 parts:['Pièces','Parts'],morale:['Moral','Morale'],security:['Sécurité','Security'],
 grievanceIndex:['Griefs','Grievances'],oxygenReserve:['Réserve O₂','O₂ reserve']
};
const unit=r=>r.currency==='uscm_req'?'RQ':'Cr';
const pad=n=>String(n).padStart(2,'0');
export function distressStatus(op,lang){
 const s=op.dispatch;if(!s)return null;
 const en=lang==='en',d=op.mission.dispatch,o=op.objective;
 if(s.phase==='extracted')return en?'Aboard':'À bord';
 if(s.phase==='pressured_extraction'){
  const title=s.emergency?en?'Withdraw':'Repli':en?'Extraction':'Extraction';
  const wait={squad:['Attendre le groupe','Regroup'],radio:['Rétablir la liaison','Restore link'],
   cargo:['Ramener le chargement','Return cargo'],care:['Se dégager','Get clear']};
  const action=s.eta>0?(en?'ETA ':'Arrivée ')+Math.ceil(s.eta)+' s':wait[s.blocked]?.[+en]??(en?'Board':'Embarquer');
  return title+' · '+d.lz+' · '+action+' · '+Math.ceil(s.remaining)+' s';
 }
 if(s.lock>0)return (en?'Wrong line · Tripped ':'Mauvaise ligne · Sécurité ')+Math.ceil(s.lock)+' s';
 let extra='';
 if(d.mechanic==='diegetic_puzzle'&&s.sectors>0&&s.sectors<4)extra=d.target.join(' › ');
 if(d.mechanic==='investigate_track'&&s.sectors>1&&s.sectors<=4)
  extra=op.mission.objectives.slice(1,s.sectors).map(q=>q.reading).join(' / ')+' kPa';
 if(s.loaded)extra=en?'Recorder secured':'Enregistreur porté';
 if(d.mechanic==='stealth_infiltrate')extra=s.detected?(en?'Detected −40%':'Détecté −40 %'):(en?'Exposure ':'Exposition ')+Math.round(s.exposure*100)+' %';
 return (o?.[en?'en':'fr']??'')+(extra?' · '+extra:'');
}
export function distressEvent(e,lang){
 const text={
  alarm:['Alerte transmise. La prime est réduite de 40 %.','Alarm sent. Reward reduced by 40%.'],
  overload:['Circuit incorrect. Attendez la remise à zéro du relais.','Wrong line. Wait for the relay to reset.'],
  abort:['Repli d’urgence. Rejoignez le point d’extraction.','Emergency withdrawal. Get to the extraction point.'],
  pressure:['Fenêtre ouverte. Tenez jusqu’à l’arrivée de la navette.','Window open. Hold until the shuttle arrives.']
 }[e.what];
 return text?.[+(lang==='en')]??'';
}
export function distressReport(report,lang){
 const en=lang==='en',i=+en,q=report.effect;
 const rows=[
  [report.code,final[report.how][i]], [en?'Sectors':'Secteurs',report.sectors+' / 6'],
  ...(report.seconds?[[en?'Extraction time':'Durée d’extraction',report.seconds+' s']]:[])
 ];
 for(const [k,v] of Object.entries(q?.delta??{}))rows.push([q.worldId+' · '+fields[k][i],(v>0?'+':'')+v]);
 if(q?.solstice)rows.push(['Solstice · '+fields.morale[i],(q.solstice>0?'+':'')+q.solstice]);
 return rows;
}
export function radioScreen({G,h,btn,sheet,hide,opt,tr,L,persist,say,audio,bench,map}){
 const en=()=>opt.lang==='en',sayIn=(fr,uk)=>en()?uk:fr,word=x=>x[+en()];
 function strip(m,phase=0){
  const d=m.dispatch;
  return h('div',{cls:'ds-steps','data-dispatch-phase':phase},stages.map((s,i)=>
   h('span',{cls:i===phase?'now':i<phase?'passed':''},
    h('i',{},pad(i+1)),word(s))),h('strong',{},d.lz));
 }
 function detail(m){
  const d=m.dispatch,w=WORLDS[m.worldId],active=G.career.state.active===m.id;
  const report=active?G.career.dispatch.review():null;
  const n=!active?0:report?.phase==='pressured_extraction'?3:report?.resume?2:1;
  return h('section',{cls:'ds-detail','data-dispatch':m.id},
   strip(m,n),
   h('div',{cls:'ds-call'},
    h('b',{},d.code,'   /   ',word(ROLE_NAMES[d.role])),
    h('span',{},m.worldId+'   ·   X '+w.x+'    Y '+w.y)),
   h('p',{},word(RADIO_CONTACT[d.signal.threat]),' · ',word(PROFILE_FORECAST[m.hazard])),
   h('p',{cls:'ds-advice'},!active?sayIn(
    'Passerelle A. Maintenir la commande du dossier dans le tiroir Détresses avant le jour ',
    'Bridge A. Hold the folder in the Distress calls drawer before day ')+d.until+'.':
    report?.resume?sayIn('Hangar C. Reprendre au dernier point de contrôle.','Hangar C. Resume the last checkpoint.'):
    !report?.here?sayIn('Tracer la route à la table de navigation. Le dossier est réservé.','Plot a course at the chart table. The order is reserved.'):
    report?.prepared?sayIn('Hangar C. Confirmer le départ au levier pour ','Hangar C. Confirm launch at the lever for ')+d.lz:
    L('ds_manifest')),
   h('ol',{cls:'ds-stages'},m.objectives.map(o=>h('li',{},tr(o)))));
 }
 function log(tabs){
  const c=G.career,missions=c.missions().map(q=>q.mission).filter(m=>m.dispatch);
  const records=c.dispatch.reports;
  sheet(L('ops-board'),[tabs,h('div',{cls:'ds-log'},
   h('div',{},h('h3',{},sayIn('Fréquence de garde','Guard frequency')),
    h('p',{},sayIn('Prendre le dossier sur la passerelle, tiroir Détresses.','Take the order from the Distress calls drawer on the bridge.')),
    h('div',{cls:'list'},missions.map(m=>btn([
     h('b',{},m.dispatch.code+' · '+tr(m)),h('small',{},word(ROLE_NAMES[m.dispatch.role])+' · '+m.reward+' '+unit(m))],
     ()=>map('dispatch',m.id),{cls:'item','data-dispatch-read':m.id}))),
    !missions.length?h('p',{},L('noIncident')):null),
   h('div',{},h('h3',{},sayIn('Dernières interventions','Recent responses')),
    records.length?records.map(r=>h('div',{cls:'ds-record'},
     h('small',{},L('day')+' '+r.day+' · '+r.code+' · '+r.worldId),h('b',{},word(SIGNAL_NAMES[r.mechanic])),
     h('span',{},word(final[r.how])+' · '+r.sectors+'/6  ·  +'+r.amount+' '+unit(r)),
     r.effect?distressReport(r,opt.lang).slice(r.seconds?3:2).map(([field,value])=>h('small',{},field+'  '+value)):null)):
     h('p',{},sayIn('Aucun rapport de détresse déposé.','No distress reports filed.'))))
  ],[],900);
 }
 function prepare(back=bench){
  const c=G.career,r=c.dispatch.review();
  if(!r)return back();
  const m=r.mission,d=m.dispatch,kit=r.live,weather=PROFILE_FORECAST[m.hazard];
  const info=(key,value)=>h('div',{cls:'ds-info'},h('small',{},key),h('b',{},value));
  const pct=n=>Math.floor(n)+' %';
  const advice=r.reason==='welder'?sayIn('Rechargez la soudeuse avant le départ.','Refill the welder before departure.'):
   r.reason?L('s_locked'):
   r.changed?sayIn('Équipement modifié. Confirmez à nouveau.','Loadout changed. Confirm again.'):
   m.hazard==='acid_rain'?sayIn('Conseillé au vestiaire, volets anti-tempête.','Recommended in the locker, storm shutters.'):
   m.hazard==='emp_storm'?sayIn('Conseillé au vestiaire, blindage EMP.','Recommended in the locker, EMP shielding.'):
   d.mechanic==='stealth_infiltrate'?sayIn('Vérifier le silencieux et la discipline de tir.','Check suppressor and fire discipline.'):
   word(RADIO_CONTACT[d.signal.threat]);
  const confirm=()=>{const result=c.dispatch.confirm();
   if(!result.ok){audio.play('refuse');return prepare(back);}
   persist();hide();audio.play('ok');
   say(null,d.lz+' · '+(r.here?L('goHangar'):L('goTable')),5);
  };
  sheet('C-02 · '+L('ds_plan'),[
   h('section',{cls:'ds-kit','data-dispatch-kit':m.id},strip(m,1),
    h('div',{cls:'ds-call'},h('b',{},d.code+' · '+tr(m)),h('span',{},word(weather))),
    h('p',{},en()?m.briefEn:m.briefFr),
    h('div',{cls:'ds-weapons'},kit.weapons.map(o=>h('div',{cls:'ds-record'},
     h('b',{},(o.id===kit.selected?'▸ ':'')+WEAPON_NAMES[o.id]),
     h('small',{},Object.values(o.parts).map(id=>tr(moduleById(id))).join(' · ')||'—'),
     h('strong',{},o.loaded+' / '+o.capacity+'  + '+o.reserve)))),
    h('div',{cls:'ds-resources'},[
     info(sayIn('Grenades','Grenades'),kit.grenades),info(sayIn('Fusées','Flares'),kit.flares),
     info('M314',pct(kit.tracker)),info(sayIn('Torche','Torch'),pct(kit.torch)),
     info(sayIn('Soudeuse','Welder'),pct(kit.welder)+' + '+kit.cartridges),
     info(sayIn('Tourelle','Sentry'),kit.turret?1:0),
     info(sayIn('Escouade','Squad'),kit.squad.length+'/3'),info(sayIn('Charge','Load'),c.armor.load.weightKg+' kg')]),
    h('p',{cls:'ds-advice','aria-live':'polite'},advice))
  ],[btn(L('storesStation'),back),btn(sayIn('Valider la dotation','Confirm loadout'),confirm,
    {cls:'main',disabled:!r.can,'data-dispatch-confirm':''})],820,back);
 }
 function withdraw(){
  const op=G.op,m=op.mission,q=op.dispatch;
  const amount=Math.round(m.reward*q.sectors/12*(G.career.state.conduct<30?.5:1));
  sheet(L('ds_withdraw'),[
   strip(m,3),h('p',{},sayIn('Le repli interrompt les objectifs restants. La relève subira une perte de sécurité.','Withdrawal cancels the remaining objectives. Local security will suffer.')),
   h('p',{},m.dispatch.lz+' · '+q.sectors+'/6 · '+amount+' '+unit(m)),
   h('p',{},sayIn('Une fois l’appel lancé, rejoindre le sas et maintenir la commande pour monter à bord.','After the call, reach the airlock and hold interact to board.'))
  ],[btn(L('back'),hide),btn(L('ds_withdraw'),()=>{
    if(op.withdraw()){G.career.recordCheckpoint(op.checkpoint());persist();hide();audio.play('alarm');}
   },{cls:'bad','data-dispatch-withdraw':''})],650);
 }
 return {log,detail,prepare,withdraw};
}
