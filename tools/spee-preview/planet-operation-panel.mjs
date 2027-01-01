// The same bilingual brief and risk notice drive the flight console and HUD.
import {MISSION_CHOICE,POST_TASKS} from '../../src/spee/game/planet-dispatch.mjs';
export const postNames={
 postRecover:['Transport · enregistreur','Transport · recorder'],postEvacuate:['Secours · technicien','Rescue · technician'],
 postSeal:['Urgence · fuite','Emergency · leak'],postDefend:['Alerte · défense','Alert · defence'],
 postStart:['Accepter la mission','Accept mission'],postBack:['Retour','Back'],
 postAbort:['Interrompre la mission','End mission'],postWithdraw:['Confirmer le retrait','Confirm withdrawal'],
 postTake:['Porter la caisse','Carry case'],postStore:['Charger la caisse','Stow case'],postDrop:['Poser la caisse','Put case down'],
 postGuide:['Prendre en escorte','Begin escort'],postBoard:['Installer le technicien','Seat technician'],
 postUnload:['Décharger du M577','Unload from M577'],postIsolate:['Isoler la conduite','Isolate pipe'],
 postClose:['Vérifier l’étanchéité','Check seal'],postPatch:['Réparer le relais','Patch relay']
};
export const postReasons={
 postDesk:['Rejoignez le terminal et consignez le relevé','Reach the terminal and log the survey'],
 postSpent:['Intervention déjà consignée','Operation already logged'],
 postActive:['Terminez la mission ou confirmez le retrait','Complete the mission or confirm withdrawal'],
 postRange:['Rapprochez-vous de l’objectif','Move closer to the objective'],
 postConfirm:['Confirmez votre choix au panneau','Confirm your choice on the console'],
 postFar:['Approchez le M577 du poste','Bring the M577 closer to the post'],
 postHands:['Déposez ou chargez la caisse','Put the case down or stow it'],
 postPassenger:['Mettez le technicien à l’abri ou faites-le descendre','Secure the technician or help them off the APC'],
 postHatch:['Fermez le sas depuis l’intérieur','Close the hatch from inside'],
 postRelay:['Relais hors service','Relay destroyed'],postTime:['Délai dépassé','Time expired'],
 postCasualty:['Technicien hors de combat','Technician incapacitated'],postCargo:['M577 perdu en route','M577 lost in transit'],
 postCancelled:['Retrait demandé','Withdrawal requested'],postInjured:['Intervention médicale','Medical emergency']
};
const stages={
 cache:['Récupérez l’enregistreur','Recover the recorder'],held:['Portez la caisse au sas','Carry the case to a hatch'],
 standby:['Rejoignez le technicien','Find the technician'],escort:['Escortez vers un sas libre','Escort to a free hatch'],
 transit:['Arrimez le M577 pour terminer','Secure M577 to finish'],guard:['Protégez le relais','Protect the relay'],
 isolate:['Fermez la vanne à 1–2 m','Close valve from 1–2 m'],seal:['Contrôlez la pression au terminal','Test pressure at the terminal'],
 success:['Mission accomplie','Mission complete'],failed:['Échec','Failed'],withdrawn:['Retrait','Withdrawn']
};
const briefs={
 defend:['Une mise en route attire cinq animaux locaux. Protégez le relais jusqu’à la fin de la transmission. Un seul kit de réparation sur place. Les explosions peuvent endommager le relais.',
 'Starting the relay draws five local animals. Defend it until the transmission ends. One repair kit is available. Blasts can damage the relay.'],
 recover:['Ramenez l’enregistreur au sas du vaisseau ou chargez-le dans le M577. Vos mains sont occupées pendant le transport. Le dépôt dans le blindé suspend le délai jusqu’à l’arrimage.',
 'Bring the recorder to the ship or stow it in the M577. Carrying it takes both hands. Loading the APC pauses the timer until it docks.'],
 evacuate:['Guidez un technicien à pied jusqu’au sas. Gardez-le en vue et à l’écart des explosions. Une place sera réservée à bord du vaisseau. Le M577 peut assurer le trajet.',
 'Escort a technician to a hatch. Keep them close and away from blasts. A seat will be reserved on the ship. The M577 can carry them back.'],
 seal:['Isolez la fuite à la vanne extérieure. Restez à plus d’un mètre du jet brûlant. Entrez, refermez le sas et vérifiez la pression au terminal.',
 'Isolate the leak outside. Stay over a metre from the hot jet. Enter the station, close its hatch and test pressure at the terminal.']
};
const commandFor=Object.fromEntries(Object.entries(MISSION_CHOICE).map(([k,v])=>[v,k]));
const text=(d,k,fr)=>d[k]?.[fr?0:1]??k;
const title=(task,fr)=>text(postNames,commandFor[task],fr);
const seconds=t=>Math.max(0,Math.ceil(t))+' s';
export function postButtons(q,add){
 if(!q)return false;
 if(q.preview){add('postStart');add('postBack');return true;}
 if(q.abort){add('postWithdraw');add('postBack');return true;}
 if(q.task){
  if(q.interact)add(q.interact,q.reason);
  if(q.held&&q.interact!=='postDrop')add('postDrop');
  add('postAbort',q.task==='evacuate'&&q.stage==='transit'?'postPassenger':null);
  return q.held;
 }
 for(const item of q.tasks??[])if(item.reason!=='postSpent')add(commandFor[item.task],item.reason);
 return false;
}
export function postReport(q,lines,fr,direction){
 if(!q)return '';
 const l=(a,b)=>fr?a:b;
 if(q.preview){
  const task=q.preview.task,spec=POST_TASKS[task];
  lines.push(l('Risque ','Risk ')+spec.danger+'/3 · '+seconds(spec.limit),text(briefs,task,fr),
   l('Une seule intervention par dossier. Tout retrait reste au journal.','One attempt per file. Withdrawal is recorded in the log.'));
  return title(task,fr);
 }
 if(q.abort){
  lines.push(l('Le résultat restera au journal de ce poste.','The outcome is permanent at this post.'));
  return l('Abandonner la mission en cours ?','Withdraw from the current mission?');
 }
 if(!q.task){
  for(const a of q.history??[])lines.push(title(a.task,fr)+' · '+text(stages,a.action,fr));
  const d=q.notice;
  if(d)return text(stages,d.action,fr)+' · '+(d.reason?text(postReasons,d.reason,fr):title(d.task,fr));
  if(q.tasks?.some(t=>!t.reason))lines.push(l('Missions facultatives · panneau de pilotage','Optional missions · flight panel'));
  return '';
 }
 const clock=q.stage==='transit'?'':seconds(q.left)+' · ';
 if(q.task==='defend')lines.push(l('Relais ','Relay ')+Math.ceil(q.hp)+' % · '+q.enemies+l(' contacts · ',' contacts · ')+direction(q.goal));
 else if(q.stage==='escort'){
  lines.push(l('Technicien ','Technician ')+Math.ceil(q.hp)+' % · '+direction(q.subject)+
   (q.blocked?l(' · Trajet bloqué',' · Path blocked'):''));
  lines.push(l('Sas ','Hatch ')+direction(q.goal));
 }else lines.push(clock+direction(q.goal));
 if(q.working)return text(postNames,q.working.action,fr)+' · '+q.working.left.toFixed(1)+' s';
 if(q.stage==='seal'&&q.hatch)return clock+text(postReasons,'postHatch',fr);
 return clock+text(stages,q.stage,fr);
}
