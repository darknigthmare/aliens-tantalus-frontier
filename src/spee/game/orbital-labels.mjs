// Shared by cockpit prompts, controls, traffic desk and physical signs.
import {fleetCue,FLEET_ERRORS} from './fleet-labels.mjs';
const WORDS={
 service:['Flotte de service','Service fleet'],
 traffic:['Trafic orbital','Orbital traffic'],orbital:['Escales','Port calls'],
 port:['Station','Station'],wreck:['Épave','Wreck'],relay:['Relais','Relay'],rescue:['Naufragés','Survivors'],
 anomaly:['Anomalie','Anomaly'],idle:['Libre','Free'],course:['Rendez-vous','Rendezvous'],
 hold:['Point d’attente','Holding point'],docked:['Sas verrouillé','Dock secured'],walk:['Coursive','Gallery'],
 wait:['Suivre la manœuvre','Monitor manoeuvre'],scan:['Identifier','Identify'],attach:['Amarrer','Dock'],
 enter:['Entrer à pied','Go aboard'],exit:['Reprendre la navette','Return to shuttle'],release:['Désamarrer','Undock'],
 leave:['Rejoindre le sas','Go to airlock'],return:['Rejoindre le Vesta','Return to Vesta'],
 walkTo:['Rejoindre','Go to'],stopWalk:['Interrompre','Stop walking'],
 fuel:['Ravitailler','Refuel'],patch:['Réparer la coque','Repair ship'],registry:['Signer le registre','Sign the register'],
 breaker:['Couper le courant','Cut power'],seal:['Isoler la brèche','Seal breach'],recorder:['Récupérer l’enregistreur','Recover recorder'],
 sealDone:['Brèche isolée','Breach sealed'],powerDone:['Réseau isolé','Grid isolated'],
 observe:['Mesurer le champ','Measure field'],tune:['Régler le canal','Tune channel'],align:['Recaler le relais','Align relay'],
 recoverPod:['Prendre en remorque','Take in tow'],delivered:['Naufragés à l’abri','Survivors safe'],lost:['Capsule perdue','Pod lost'],
 air:['Rappel du câble de vie','Suit tether recalled'],channel:['Canal','Channel'],to:['Vers','To'],
 unknownContact:['Écho','Echo'],transferStock:['Livraison','Delivery'],enRoute:['En transit','In transit'],
 home:['VESTA-6','VESTA-6'],away:['Aucun appel','No distress call'],signal:['Balise active','Active beacon'],
 convoy:['Convoi','Convoy'],barge:['Allège','Lighter'],fleet:['Ravitailleur','Supply ship'],escort:['Escorte','Escort']
};
export const TRAFFIC_FAILURES={
 ...FLEET_ERRORS,
 tankFull:['Le réservoir est plein.','The tank is full.'],
 isolate:['Coupez le courant puis isolez la brèche.','Isolate power, then seal the breach.'],
 recordsFull:['Registre orbital complet. Les escales enregistrées restent accessibles.','Orbital log full. Existing ports of call remain available.'],
 identify:['Identifiez l’écho avant la manœuvre.','Identify the return first.'],
 noDock:['Aucun sas à cette adresse.','No airlock at this position.'],
 windowClosed:['La fenêtre de secours est fermée.','The rescue window has closed.'],
 towBusy:['Livrez la capsule à la station ou au Vesta.','Deliver the pod to the station or the Vesta.'],
 tuning:['Réglez le récepteur sur le canal demandé.','Tune to the indicated channel.'],
 dockFirst:['Verrouillez le sas avant de sortir.','Secure the airlock before boarding.'],
 completed:['Intervention terminée.','Task complete.'],
 cooling:['Laissez refroidir les capteurs.','Allow the sensors to cool.']
};
export const trafficWord=(k,fr=true)=>WORDS[k]?.[+!fr]??k;
const controls={
 fuel:['Pompes','Pumps'],patch:['Atelier','Workshop'],registry:['Registre','Register'],exit:['Sas','Airlock'],
 breaker:['Disjoncteur','Breaker'],seal:['Vanne','Valve'],recorder:['Enregistreur','Recorder']
};
export const terminalName=(key,fr=true)=>controls[key]?.[+!fr]??trafficWord(key,fr);
export function trafficAction(t,fr=true){
 const w=k=>trafficWord(k,fr);
 if(t.visitor?.fleet)return t.visitor.fleet.button[+!fr];
 if(t.primary==='walkTo')return w('walkTo')+' · '+terminalName(t.visitor.next,fr);
 if(t.primary==='tune')return w('tune')+' '+(t.channel+1)+' → '+(t.desiredChannel+1);
 if(t.primary==='observe')return w('observe')+' '+(t.samples+1)+'/3';
 return w(t.primary);
}
export function trafficCue(t,fr=true){
 const w=k=>trafficWord(k,fr);
 if(!t)return '';
 if(t.durationS)return (t.to==='home'?w('home'):t.code)+'  /  '+w(t.phase)+'  ·  '+Math.ceil(t.durationS-t.elapsed)+' s'+(t.back?'  → VESTA':'');
 if(t.visitor?.fleet)return fleetCue(t,fr);
 if(t.visitor){
  const suffix=t.id==='wreck'?'  /  O₂ '+Math.ceil(t.visitor.air)+' s':'';
  return w(t.id)+'  /  '+terminalName(t.visitor.guide??t.visitor.focus??t.visitor.next,fr)+suffix;
 }
 if(t.tow!==null)return fr?'Capsule arrimée  ·  Station ou Vesta':'Pod secure  ·  Station or Vesta';
 if(t.why==='windowClosed')return TRAFFIC_FAILURES.windowClosed[+!fr];
 return [t.code,w(t.phase),'U  /  '+w('traffic')].join('  ·  ');
}
