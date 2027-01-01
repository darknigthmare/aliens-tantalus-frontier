// The standard firing courses stay one click away. The contact shelf remembers
// the last viewed family for the current bench visit only.
import {DRILL_SHEETS,DRILL_GROUPS} from '../../src/spee/game/encounter-profiles.mjs';

export function exerciseShelf({h,btn,lang,run,state,weapon,courses}){
 const en=lang==='en',l=(fr,uk)=>en?uk:fr,tab=state.contactShelf??={contact:false,group:'field'};
 const shelf=h('div',{cls:'encounter-shelf'}),rows=Object.values(DRILL_SHEETS);
 const switcher=h('div',{cls:'encounter-switch',role:'group','aria-label':l('Épreuves','Exercises')});
 const content=h('div',{cls:'encounter-body'});
 const available=!weapon.avp;
 if(!available)tab.contact=false;
 const choose=(flag)=>{
  tab.contact=flag;paint();
  switcher.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
 function paint(){
  switcher.replaceChildren(...[
   [false,l('Pas de tir','Firing range')],[true,l('Bestiaire','Bestiary')+' · '+rows.length]
  ].map(([value,label])=>btn(label,()=>choose(value),{'data-chamber':value?'contacts':'targets',
   cls:tab.contact===value?'sel':'','aria-pressed':String(value===tab.contact),disabled:value&&!available})));
  if(!tab.contact){
   content.replaceChildren(...(available?[]:[h('p',{},l('Choisissez une arme hors AVP pour ouvrir le bestiaire.',
    'Select a non-AVP weapon to open the bestiary.'))]),courses());
   return;
  }
  const filters=h('div',{cls:'encounter-groups',role:'group','aria-label':l('Familles','Families')});
  const list=h('div',{cls:'range-events contact-cards'});
  const render=()=>{
   filters.replaceChildren(...Object.values(DRILL_GROUPS).map(g=>btn(g[lang],()=>{
    tab.group=g.key;render();filters.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
   },{'data-contact-group':g.key,'aria-pressed':String(g.key===tab.group),cls:g.key===tab.group?'sel':''})));
   list.replaceChildren(...rows.filter(q=>q.group===tab.group).map(q=>{
    const token='contact-'+q.id,best=state.results?.get(token+'/'+weapon.id);
    const count=q.kinds.length;
    return btn([h('div',{},h('b',{},q[lang]),h('span',{},count+' '+(count===1?'contact':'contacts'))),
     h('small',{},q[en?'hintEn':'hintFr']),best?h('small',{cls:'encounter-best'},l('Record','Best')+' · '+best.score+' pts'):null],
     ()=>run(token),{'data-contact':q.id});
   }));
  };
  render();
  const note=h('p',{cls:'encounter-note'},l('Exercices SPEE. Les silhouettes et leurs réactions sont des adaptations d’entraînement.',
   'SPEE exercises. Silhouettes and reactions are training adaptations.'));
  content.replaceChildren(filters,note,list);
 }
 shelf.append(switcher,content);paint();return shelf;
}
