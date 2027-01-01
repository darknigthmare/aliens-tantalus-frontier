import {structureName} from '../../src/spee/game/text.mjs';
const reason={
 missing:['Poste indisponible','Station unavailable'],building:['Chantier ouvert','Under construction'],
 damage:['Réparer le coffret','Repair at breaker'],off:['Réarmer le coffret','Reset breaker'],
 power:['Électricité insuffisante','Not enough power'],water:['Vérifier l’eau','Check water supply'],air:['Vérifier l’air','Check air supply'],
 worked:['Quart terminé · reprise demain','Shift complete · back tomorrow'],met:['Conseil déjà réuni','Council in recess'],
 full:['Déjà au maximum','Already full'],funds:['Crédits insuffisants','Insufficient credits'],req:['Réquisitions insuffisantes','Insufficient requisitions'],
 helper:['Aucune révision à faire','No service due'],sound:['Bâtiments en bon état','No damaged buildings'],patient:['Aucun patient à soigner','No patients waiting'],
 far:['Vaisseau hors orbite','Ship out of orbit'],hold:['Aucun fret adapté','No suitable cargo'],space:['Dépôt plein','Storage full'],
 stock:['Stock insuffisant','Insufficient stock'],reach:['Se placer devant la commande','Face the controls'],deployed:['Opération en cours','Operation active']
};
const labels={
 ore:['minerai','ore'],metal:['métal','metal'],panel:['panneaux','panels'],food:['vivres','food'],
 energy:['énergie','power'],oxygen:['O₂','O₂'],water:['eau','water'],thermal:['chaleur','heat'],network:['réseau','data'],
 defense:['défense','defense'],care:['soins','care'],income:['crédits','credits'],housing:['lits','beds'],morale:['moral','morale']
};
export const stationReason=(en,key)=>(reason[key]??reason.missing)[+en];
export function stationWords(q,en){
 const choose=(fr,english)=>en?english:fr;
 const {spec:s,profile,price}=q;
 if(!s)return {verb:stationReason(en,'missing')};
 const title=structureName(profile,en?'en':'fr'),order=choose(s.fr,s.en);
 const code=profile.id.slice(3),style=profile.fpsInterior?choose('Poste intérieur','Indoor controls'):choose('Commande extérieure','External controls');
 const units=(list,sign='')=>Object.entries(list).map(([k,n])=>sign+n+' '+labels[k][+en]).join(' · ');
 const cost=[units(s.inputs),price?price+(s.ride?' RQ':choose(' crédits',' credits')):''].filter(Boolean).join(' · ');
 const output=[units(s.outputs,'+'),s.morale?units({morale:s.morale},'+'):'',s.terra?'+'+s.terra+' % '+choose('sol','soil'):'',
  s.council?({fair_shares:choose('Médiation +35','Mediation +35'),bonus_rations:choose('Médiation +20','Mediation +20'),enforce_quota:choose('+150 crédits · moral −8','+150 credits · morale −8')})[s.council]:'',
  s.ride?q.target?.toUpperCase():s.unload?choose('5 unités max.','Up to 5 units'):s.mend||s.helper||s.tend?q.target:''].filter(Boolean).join(' · ');
 const bonus=units(s.bonus,'+'),status=q.why?stationReason(en,q.why):choose('Prêt','Ready');
 const result=[output,bonus?bonus+' '+choose('ce jour','today'):''].filter(Boolean).join(' · ');
 return {title,code,order,style,cost,output,status,result,bonus,verb:q.can?order+(cost?' · '+cost:''):title+' · '+status,
  plate:{tone:q.can?'go':q.why==='worked'?'ask':'no',top:.04,lines:[
   [code,.115,'dim',style],[title,.138,'b'],[order,.135,'b'],[cost?choose('Coût','Cost'):'',.103,'dim',cost],
   [result,.105,'go'],[status,.116,'b']
  ]}};
}
