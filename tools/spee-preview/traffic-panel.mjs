import {fleetPanel} from './fleet-panel.mjs';
import {trafficRadar} from './traffic-radar.mjs';
import {trafficWord,trafficAction,trafficCue,terminalName} from '../../src/spee/game/orbital-labels.mjs';
import {asName,distance,speed,duration,decimal,why,lightYears} from './navigation-labels.mjs';
import './traffic.css';

export function trafficPanel(m){
 const {h,key,pairs,ink,badge,row,go,open,fr,l,state,sim}=m;
 const report=sim.traffic.read(),status=report.status,s=sim.s,t=sim.traffic;
 const w=id=>trafficWord(id,fr),settings=state.orbital,here=settings?.key===report.key;
 const id=(here&&settings.id)||status?.id||'port';
 if(report.watch?.roster.length&&id.startsWith('fleet:'))return fleetPanel(m,report,id);
 const q=report.items.find(k=>k.id===id)??report.items[0];
 const current=status?.id===q.id;
 const approach=['station','berth'].includes(s.mode)||status?.phase==='hold';
 const command=(name,title,where,cls='')=>key(title,()=>go('traffic',{action:name,id:where}),
  'traffic-'+name+(where===undefined?'':'-'+where),{cls});
 const title=o=>o.id==='port'||o.known?asName(o,fr):w('unknownContact')+' '+o.code;
 const onSelect=id=>open('traffic',{orbital:{key:report.key,id}});
 const r=report.call,cv=report.convoy,call=report.items.find(o=>o.id==='rescue');
 const good=report.stock;
 const canvas=h('canvas',{'aria-label':l('Projection du trafic proche','Nearby traffic projection')});
 const radar=trafficRadar(canvas,{report,selected:q,fr,onSelect});
 const statusLine=()=>status?ink(trafficCue(status,fr),'code'):null;
 const radarSection=h('section',{cls:'nav-section traffic-plot'},
  row(key('← '+l('Pilotage','Flight'),()=>open('flight'),'flight'),badge(l('Plan orbital local','Local orbital plot'))),
  report.watch?.roster.length?row(key(w('service')+' · '+report.watch.units.length+' / '+report.watch.roster.length,
   ()=>onSelect(status?.unitId?status.id:'fleet:'+(report.watch.units[0]?.unitId??report.watch.roster[0].id)),'fleet',{cls:'picked'})):null,
  canvas,ink(l('Vue dans l’axe des sas. Les distances tiennent compte de la profondeur.',
   'Looking along the docking axis. Ranges include depth.')),
  pairs([l('Altitude du port','Port altitude'),distance(report.orbit.radiusM-sim.body.radiusM,fr)],
   [l('Période orbitale','Orbit period'),duration(report.periodS,fr)],
   [l('Signaux identifiés','Returns identified'),report.found+' / '+report.items.length]));
 const help={
  port:good?l('Ravitailleur à quai. Capacité de réparation doublée et transfert de carburant renforcé.',
   'A supply ship is in port. Double repair capacity and a larger fuel transfer.'):
   l('Accès aux pompes, à l’atelier et au registre de passage.','Access the pumps, workshop and visitor log.'),
  wreck:l('Couper le courant, isoler la brèche et récupérer l’enregistreur. Autonomie de la combinaison de 160 s.',
   'Isolate power, seal the breach and recover the recorder. Suit endurance is 160 s.'),
  relay:l('Synchroniser le canal pour réduire de 18 % la consommation des rendez-vous autour de cet astre.',
   'Match the channel to save 18% fuel on rendezvous near this body.'),
  anomaly:l('Trois mesures depuis des secteurs distincts. Surveiller la charge thermique.',
   'Take three readings from separate sectors. Monitor heat load.'),
  rescue:l('Prendre la capsule en remorque avant la fin du signal. Livrer au sas du port ou au Vesta.',
   'Catch the pod before the beacon expires. Deliver to the port airlock or the Vesta.')
 };
 function tools(){
  if(status?.durationS)return h('div',{},statusLine(),
   key(l('Observer le trajet','Watch manoeuvre'),()=>go('recenter'),'view',{cls:'main nav-fill'}));
  if(!current){
   if(q.state)return ink(w('away'));
   if(s.mode==='manual'||s.mode==='assist')return h('div',{},
    ink(l('Alignement manuel dans l’axe du sas. Stabilisez à moins de 8 m du point d’attente ou à 3 m du sas, à moins de 1,3 m/s.',
      'Align with the port. Stabilise within 8 m of the holding point or 3 m of the collar, below 1.3 m/s.')),
    row(command('resume',l('Reprendre la formation','Match formation'),q.id,'main')));
   if(!approach)return ink(l('Désamarrez la navette pour repartir.','Release the shuttle first.'));
   return q.why?ink(why(q.why,fr),'warning'):
    row(command('go',s.mode==='berth'?l('Lancer le rendez-vous','Launch rendezvous'):l('Rejoindre','Intercept'),q.id,'main'));
  }
  if(status.visitor)return h('div',{},
   statusLine(),row(...status.visitor.stations.map(o=>command('guide',terminalName(o.id,fr)+(o.why==='completed'?' ✓':''),o.id))),
   row(command('use',trafficAction(status,fr),undefined,'main'),command('leave',w('leave'))));
  if(status.phase==='docked')return row(command('enter',w('enter'),undefined,'main'),command('release',w('release')));
  if(status.why==='tuning')return h('div',{},ink(w('channel')+' '+(status.channel+1)+' → '+(status.desiredChannel+1),'code'),
   row(command('tune','−',-1),command('tune','+',1,'main')));
  if(status.why&&status.why!=='identify')return ink(why(status.why,fr),status.why==='completed'?'':'warning');
  return row(command('primary',trafficAction(status,fr),undefined,'main'));
 }
 const list=h('div',{cls:'traffic-list'},report.items.map(o=>key([
  h('b',{},o.code),h('span',{},o.id==='port'?w('port'):o.state?w('away'):o.known?w(o.kind):w('unknownContact')),
  h('small',{},(o.done?'✓ ':'')+distance(o.rangeM,fr))
 ],()=>onSelect(o.id),'echo-'+o.id,{cls:q.id===o.id?'picked':'','aria-pressed':String(q.id===o.id)})));
 const selected=h('section',{cls:'nav-section traffic-focus'},badge(q.code+'   /   '+(q.done?l('Terminé','Complete'):q.known||q.kind==='port'?w(q.kind):w('unknownContact'))),
  h('h3',{},title(q)),ink(q.known||q.id==='port'?help[q.id]:l('Interceptez la source puis activez les capteurs.','Intercept the source and activate the sensors.')),
  tools(),
  status||s.mode==='manual'||s.mode==='assist'?row(key(l('Retour au Vesta','Return to Vesta'),()=>go('return'),'return'),
   status?.phase==='hold'&&status.tow===null?command('manual',l('Vol manuel','Manual flight')):null):null,
  report.full?ink(why('recordsFull',fr),'warning'):null,
  pairs([l('Distance','Range'),distance(q.rangeM,fr)],
   [l('Vitesse relative','Relative speed'),speed(q.speedMps,fr)],
   q.berth&&[l('Sas','Airlock'),distance(q.collarM,fr)],
   [l('Point d’attente','Holding point'),distance(q.holdM,fr)],
   Number.isFinite(q.durationS)&&[l('Trajet','Flight time'),duration(q.durationS,fr)],
   Number.isFinite(q.cost)&&[l('Carburant requis','Fuel cost'),decimal(q.cost,2,fr)+' L'],
   q.id==='rescue'&&[q.state?l('Prochain appel','Next call'):l('Temps disponible','Time remaining'),duration(q.state?r.next-s.stamp:r.seconds,fr)]),
  badge(l('Échos fixes','Station returns')),list);
 const transits=h('section',{cls:'nav-section traffic-lanes'},
  badge(l('Registre des mouvements','Movement log')),
  cv?h('div',{},h('h3',{},cv.code),ink(cv.from+'  →  '+cv.to,'code'),
   h('progress',{value:String(cv.progress),max:'1','aria-label':w(cv.phase)}),
   pairs([w(cv.phase),duration(cv.dueS,fr)],[l('Route','Route'),lightYears(cv.lightYears,fr)],
    [l('Rotation','Cycle'),duration(cv.periodS,fr)],
    report.supply&&[l('Renouvellement du stock','Next restock'),duration(report.supply.dueS,fr)])):null,
  badge(l('Transpondeurs','Transponders')),
  pairs(...report.units.map(o=>[o.code+' · '+asName(o,fr),distance(o.rangeM,fr)])),
  badge(l('Secours','Rescue')),
  pairs([call.state?l('Prochain appel','Next call'):w('signal'),duration(call.state?r.next-s.stamp:r.seconds,fr)],
   [l('Capsules livrées','Pods delivered'),report.recovered]),
  call.state?null:row(key(l('Suivre le signal','Track beacon'),()=>onSelect('rescue'),'trackRescue')),
  ink(l('Installations et rotations civiles fictives.','Fictional facilities and civilian schedules.')));
 return {root:h('div',{cls:'nav-traffic'},radarSection,selected,transits),dispose:radar.dispose};
}
