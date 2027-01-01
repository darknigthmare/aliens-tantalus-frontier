// A three-day radio watch. The four tasks remain on the physical bridge
// cabinet until watch change, and a signed order survives travel.
import {QUEST_ROLES,QUEST_MECHANICS,generateDistressMission} from '../core/quests.mjs';
import {MISSIONS,WORLDS,composeMission} from './catalog.mjs';
import {rng} from './site.mjs';

const f=Object.freeze;
export const WATCH_DAYS=3;
export const DISPATCH_ROLES=f(QUEST_ROLES.slice(0,4));
export const ROLE_NAMES=f({
 main:['Soutien au chapitre','Chapter support'],major_side:['Mission de secours','Relief assignment'],
 contract_bounty:['Mandat de récupération','Recovery warrant'],dynamic_event:['Appel de détresse','Distress call']
});
export const SIGNAL_NAMES=f({
 fetch_delivery:['Boîte noire','Black box'],clear_secure:['Périmètre compromis','Breached perimeter'],
 escort_protect:['Dernier abri','Last shelter'],investigate_track:['Origine de la brèche','Source of the breach'],
 stealth_infiltrate:['Relais silencieux','Silent relay'],diegetic_puzzle:['Réseau auxiliaire','Auxiliary grid']
});
export const RADIO_CONTACT=f({
 stalker:['Mouvement isolé dans les gaines','One contact in the vents'],
 swarm:['Nombreux échos rapides','Multiple fast contacts'],
 working_joe:['Équipe de maintenance hors contrôle','Unresponsive maintenance crew'],
 wy_mercenary:['Mercenaires à l’entrée du site','Mercenaries at the perimeter'],
 mixed_crisis:['Synthétiques actifs et bruit dans les gaines','Active synthetics and noise in the vents']
});
export const PROFILE_FORECAST=f({
 clear:['Conditions stables','Stable conditions'],acid_rain:['Pluie acide','Acid rain'],emp_storm:['Tempête EMP','EMP storm']
});
const OBJECTIVE_BRIEF={
 fetch_delivery:['Récupérez l’enregistreur en soute. Rapportez-le intact au terminal de transmission.','Recover the recorder in the hold. Deliver it intact to the uplink terminal.'],
 clear_secure:['Repoussez les intrus, verrouillez le couloir et tenez le périmètre.','Drive off the intruders, seal the passage and hold the perimeter.'],
 escort_protect:['Suivez les balises des réfugiés. Faites franchir le sas à deux survivants.','Follow the refugee beacons. Get two survivors through the airlock.'],
 investigate_track:['Comparez les trois relevés. Isolez la ligne où la pression a chuté.','Compare the three readings. Isolate the line where pressure dropped.'],
 stealth_infiltrate:['Évitez les regards et les tirs bruyants. Une alerte réduit la prime de 40 %.','Keep out of sight and avoid loud shots. Detection costs 40% of the reward.'],
 diegetic_puzzle:['Lisez le plan de délestage. Réenclenchez trois circuits dans l’ordre indiqué.','Read the load schedule. Reset the three circuits in the indicated order.']
};
const locations=['OR-11','OR-12','OR-14','OR-17','OR-22','OR-29','OR-27','OR-31','OR-36','OR-38','OR-41'];
const networks={
 'OR-11':'OR-11','OR-12':'OR-12','OR-14':'OR-12','OR-17':'OR-17','OR-22':'OR-22',
 'OR-29':'OR-22','OR-27':'OR-22','OR-31':'OR-17','OR-36':'OR-36','OR-38':'OR-36','OR-41':'OR-36'
};
const asset=(kind,tier)=>({
 stalker:{stalker:1},swarm:{drone:2+tier,facehugger:1},
 working_joe:{joe:3+tier},wy_mercenary:{merc:2+tier},mixed_crisis:{joe:2+tier,stalker:1}
}[kind]);
const hostile=kind=>kind==='wy_mercenary'?'merc':kind==='working_joe'||kind==='mixed_crisis'?'joe':'drone';
const instruction=(type,stage,fr,en,q={})=>f({type,stage:'sos_'+stage,id:'sos_'+stage,fr,en,last:true,...q});
const lever=(n,stage,fr,en,correct)=>instruction('choice',stage,fr,en,{
 correct,options:f(Array.from({length:n},(_,i)=>f([String(i+1),'Ligne '+(i+1),'Line '+(i+1)])))
});
function assignments(signal,tier,code){
 const cargo=instruction('take','freight','Décrocher la boîte noire','Unclip the black box');
 const air=instruction('use','pressure','Ouvrir la vanne du sas','Open the airlock valve');
 const log=instruction('scan','manifest','Relever le journal de garde','Scan the watch log');
 const power=instruction('use','circuit','Remettre le relais sous tension','Restore relay power');
 const seal=instruction('weld','seal','Colmater la brèche du collecteur','Seal the manifold breach');
 const tag=instruction('use','airlock','Déverrouiller le sas','Unlock the airlock');
 const dispatch=instruction('use','notice','Transmettre le rapport','Transmit the report');
 const enemy=hostile(signal.threat),count=2+Math.min(2,tier);
 switch(signal.objective.mechanic){
 case'fetch_delivery':return [log,tag,cargo,air,power,
  instruction('use','delivery','Connecter l’enregistreur à l’émetteur','Connect the recorder to the transmitter')];
 case'clear_secure':return [log,
  instruction('clear','picket','Éliminer la première ligne','Clear the first line',{enemy,count}),
  seal,power,instruction('clear','guard','Neutraliser la garde','Neutralize the guard',{enemy,count}),
  instruction('hold','secure','Tenir le dernier secteur','Hold the final sector',{enemy,seconds:18+tier*2,wave:2})];
 case'escort_protect':return [power,air,
  instruction('scan','ambulance','Localiser les brassards médicaux','Trace the medical wristbands'),tag,
  instruction('use','life_support','Ventiler le refuge','Ventilate the shelter'),
  instruction('escort','rescued','Rejoindre les réfugiés et les ramener au sas','Reach the refugees and bring them back to the airlock')];
 case'investigate_track':return [log,...[1,2,3].map(i=>instruction('scan','probe_'+i,'Mesurer la pression de la ligne '+i,'Measure line '+i+' pressure',{reading:String(i)===code[0]?17:96})),
  lever(3,'breach','Isoler la ligne en dépression','Isolate the low-pressure line',code[0]),seal];
 case'stealth_infiltrate':return [
  instruction('scan','tap','Dériver la ligne de garde','Tap the guard channel'),tag,
  instruction('take','pass','Saisir le laissez-passer','Retrieve the transit pass'),
  instruction('use','security','Passer le contrôle de sécurité','Clear the security checkpoint'),
  instruction('scan','relay','Relever la fréquence du relais','Scan the relay frequency'),
  instruction('use','erase','Effacer les traces de la liaison','Erase the connection log')];
 case'diegetic_puzzle':return [
  instruction('scan','sequence','Lire le plan des circuits','Read the circuit diagram'),
  ...code.map((v,i)=>lever(3,'feed_'+(i+1),'Alimenter le circuit '+(i+1),'Feed circuit '+(i+1),v)),power,dispatch];
 default:throw Error('Missing dispatch task');
 }
}
export function watchAt(day){return Math.floor((Math.floor(day)-1)/WATCH_DAYS);}

// Use only physical, routed worlds of the March. No signals in archives,
// on Earth, or on franchise homage sites, even from a legacy checkpoint.
export function dispatchCard(seed,watch,role,chapter,origin){
 const n=DISPATCH_ROLES.indexOf(role);
 if(n<0||!Number.isSafeInteger(seed)||!Number.isSafeInteger(watch)||watch<0||
  !Number.isInteger(chapter)||chapter<1||chapter>12||!locations.includes(origin))throw Error('Invalid radio watch');
 const ch=MISSIONS.find(m=>m.kind==='main'&&m.chapter===Math.min(12,chapter+1));
 const reach=locations.slice(0,Math.min(locations.length,chapter+2));
 const r=rng('guard/'+seed+'/'+watch+'/'+role),pick=a=>a[Math.floor(r()*a.length)];
 const worldId=n===0?ch.worldId:n===3?origin:pick(reach);
 const mechanic=QUEST_MECHANICS[(watch+n+Math.abs(seed%6))%QUEST_MECHANICS.length];
 const random=Math.floor(r()*2e9);
 const orbital=['OR-11','OR-14','OR-27','OR-31','OR-38'].includes(worldId);
 const dry=orbital||['OR-17','OR-22'].includes(worldId);
 const raw=generateDistressMission(random,{worldId,mechanic});
 const weather=orbital?'clear':dry&&raw.hazard==='acid_rain'?'emp_storm':raw.hazard;
 const signal=generateDistressMission(random,{worldId,mechanic,weather});
 const env=orbital?(worldId==='OR-31'||worldId==='OR-38'?'ship':'station'):'colony';
 const tier=Math.min(3,Math.floor(chapter/3));
 const target=f([['1','2','3'],['3','1','2'],['2','3','1'],['1','3','2'],['2','1','3'],['3','2','1']][Math.floor(r()*6)]);
 const tasks=assignments(signal,tier,target);
 const task=SIGNAL_NAMES[mechanic],brief=OBJECTIVE_BRIEF[mechanic],w=WORLDS[worldId],source=ROLE_NAMES[role];
 const code='R'+String(watch+1).padStart(3,'0')+'-'+(n+1),lz=(orbital?'Q':'LZ')+'-'+(1+random%9);
 const who=n===0?'uscm':n===2?'seegson':'colonists';
 const pay=135+tier*25+[20,10,40,0][n]+(weather==='clear'?0:20);
 const card=f({seed,watch,role,chapter,origin}),id='dispatch:'+watch+':'+role;
 const packet=f({card,code,lz,role,mechanic,target,network:networks[worldId],
  signal:f({...signal,objective:f(signal.objective)}),until:(watch+1)*WATCH_DAYS+1,
  support:n===0?ch.id:null,enemy:hostile(signal.threat)});
 const label=i=>source[i]+(n===0?' '+String(ch.chapter).padStart(2,'0'):'')+' · '+code;
 return composeMission(id,'dispatch',worldId,tasks,[
  task[0]+' · '+w.fr.split(',')[0],task[1]+' · '+w.en.split(',')[0],
  label(0)+'. '+brief[0],label(1)+'. '+brief[1],env,asset(signal.threat,tier),
  {hazard:weather,hazardIntensity:weather==='clear'?.16:.68+tier*.08,sky:orbital?'space':weather==='acid_rain'?'rain':weather==='emp_storm'?'storm':w.sky==='rain'?'night':w.sky,
   ...(mechanic==='escort_protect'?{civilians:2}:{})}],
  {after:1,reward:pay,currency:n===1||n===2?'civil_credits':'uscm_req',faction:who,dispatch:packet});
}
