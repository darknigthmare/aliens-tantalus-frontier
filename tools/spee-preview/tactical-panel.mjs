import {RALLY} from '../../src/spee/core/squad.mjs';
import {COMMAND,FIELD_KITS} from '../../src/spee/game/field-doctrine.mjs';
import {worstInjury} from '../../src/spee/game/crew-injuries.mjs';
const trouble={
 busy:['Terminez votre geste','Finish the current action'],cool:['Récupération','Cooldown'],
 healthy:['Aucun blessé à portée','No casualty in reach'],cell:['Batterie ou liaison insuffisante','Low battery or no signal'],
 fuel:['Gaz épuisé','Out of fuel'],emp:['Brouillage','Jammed'],points:['Points insuffisants','More points required'],
 radio:['Hors liaison','Out of contact'],panic:['Ralliez le groupe','Regroup the team'],
 kits:['Apportez une trousse à moins de 2 m','Bring a dressing within 2 m'],weapon:['Présentez une arme compatible','Ready a compatible weapon'],
 build:['Écran à fabriquer au pont C','Build a shield on deck C'],armor:['Plaque avant requise','Front plate required'],
 rifle:['Arme de tir requise','Firearm required'],heavy:['Arme lourde ou de précision','Heavy or marksman weapon needed'],
 sidearm:['Pistolet ou revolver requis','Pistol or revolver required'],launcher:['Lance-grenades et gravité requis','Needs grenade launcher and gravity'],
 rounds:['Vérifiez les munitions','Check ammunition']
};
export const regionLabel=(L,k)=>L(k.replace(/[A-Z]/g,c=>'_'+c.toLowerCase()));
export function abilityBar({op,h,btn,pair,bar,act}){
 const s=op.fireteam.skills;
 if(!s?.present)return null;
 const {kit,trades,points,seconds,progress,charging}=s.state,unit=pair(['PC','CP']);
 const marine=id=>op.mates.find(m=>m.id===id)?.name.split(' ').pop();
 const cards=[...(kit?[kit]:[]),...trades].map(q=>{
  const id=q.member??null,ready=q.ok;
  const target='target' in q?' → '+(marine(q.target)??pair(['vous','you'])):'';
  const label=id===null?'Kit':marine(id);
  const cost=id!==null?q.points+' '+unit+(q.borrow?pair([' + 1 trousse',' + 1 kit']):''):q.cell?
   (q.cell==='m314'?'M314':pair(['Lampe','Light']))+' −'+q.cost+' %':pair(['1 trousse','1 kit']);
  const hint=ready?q.detail:trouble[q.reason]??trouble.busy;
  const delay=q.reason==='cool'?Math.ceil(Math.max(q.cool,q.id==='medic'?op.mates.find(m=>m.id===id)?.kit??0:0))+' s':'';
  return btn([h('b',{},label,' · ',pair(q.action)),h('span',{},q.left?pair(['En cours','Running'])+' '+Math.ceil(q.left)+' s':cost+target),
   h('small',{},pair(hint),' ',delay)],()=>act(id),{cls:'ft-ability',disabled:!ready,'data-skill':id??'kit'});
 });
 return h('section',{cls:'ft-abilities'},
  trades.length?h('div',{cls:'ft-credits'},
   h('b',{},pair(['Commandement','Command']),' ',points,' / ',COMMAND.capacity),bar(points+progress,COMMAND.capacity),
   h('small',{},charging?'+1 '+unit+' · '+Math.ceil((1-progress)*seconds)+' s':points===COMMAND.capacity?pair(['Disponible','Ready']):pair(trouble.radio))):null,
  h('div',{cls:'ft-abilities-list'},cards));
}
export function callDetail(m,{h,L,pair}){
 if(m.synthetic)return null;
 const w=worstInjury(m.wounds);
 const calm=m.steadied>0?Math.ceil(m.steadied)+' s':'−'+RALLY.recovery+' / '+RALLY.range+' m';
 return h('span',{cls:'ft-nerve'},h('small',{},pair(['Ralliement','Rally']),' · ',calm),
  m.leadershipBonus?h('small',{},pair(['Chef proche','Local leader'])):null,
  w?h('small',{cls:'ft-link'},regionLabel(L,w),' −',Math.ceil(m.wounds[w])):null);
}
export function abilityHud(t,rows,pair){
 const lines=[];
 const q=t.skills?.active;
 if(q)lines.push((q.ready?'':'× ')+pair(FIELD_KITS[q.id].action)+' · '+Math.ceil(q.left)+' s');
 for(const [m,,connected] of rows){
  if(!connected)continue;
  if(m.watch)lines.push('M314 · '+(m.watch.count?m.watch.count+' / '+m.watch.range+' m':pair(['Calme','Clear'])));
  else if(m.skill?.left)lines.push(m.name.split(' ').pop()+' · '+Math.ceil(m.skill.left)+' s');
 }
 return lines;
}
