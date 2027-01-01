import {RANKS} from '../../src/spee/game/career.mjs';
import {STAMPS,COLLECTIONS,collectionName,paintId,stampById} from '../../src/spee/game/armory-paint.mjs';
import {FINISH_CATALOG,finishById,unlockText,isUnlocked} from '../../src/spee/game/wardrobe.mjs';

export const fold=s=>String(s??'').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
export const hex=c=>'#'+c.toString(16).padStart(6,'0');
const materials={matte:'Mat',duty:'Satiné militaire',satin:'Satiné',polish:'Poli',alloy:'Alliage',ceramic:'Céramique'};

export function paintLabel(id,tr){
 const c=finishById(id),stamp=stampById(c.stamp);
 return [tr(c),stamp&&tr(stamp)].filter(Boolean).join(' · ');
}

// The free eye button can inspect locked equipment but never writes to the
// inventory. The same action is reachable by touch, keyboard and mouse.
export function sampleList({h,btn,l,tr,state,rows,choices,attr,hint,filterHint,group,match,keywords,render,preview,restore,limit=0}){
 const list=h('div',{cls:'list fittings'}),query=h('input',{type:'search',placeholder:hint,'aria-label':hint,value:state.text??'','data-lookup':attr});
 const filter=h('select',{'aria-label':filterHint,'data-filter':attr},choices.map(([id,label])=>h('option',{value:id},label)));
 const total=h('small',{'aria-live':'polite'}),caption=h('div',{cls:'bench-caption'},total);
 filter.value=choices.some(([key])=>key===state.group)?state.group:'';
 const listToggle=(o,row)=>{
  const reset=()=>{
   const last=list.querySelector('[aria-pressed=true].try');
   if(last){last.setAttribute('aria-pressed','false');last.textContent=l('Voir','View');}
  };
  if(!preview)return row;
  const label=tr(o);
  const peek=btn(l('Voir','View'),()=>{
   const active=peek.getAttribute('aria-pressed')==='true';
   reset();
   if(active)restore();
   else{
    preview(o);
    peek.setAttribute('aria-pressed','true');peek.textContent=l('Retour','Back');
   }
  },{cls:'try','data-view':o.id,'aria-label':l('Aperçu de ','Preview ')+label,'aria-pressed':'false'});
  return h('div',{cls:'bench-entry'},row,peek);
 };
 function draw(){
  state.text=query.value;state.group=filter.value;
  const term=fold(query.value),items=rows.filter(q=>(!filter.value||(match?match(q,filter.value):group(q)===filter.value))&&(!term||fold(keywords(q)).includes(term)));
  const last=limit?Math.max(0,Math.ceil(items.length/limit)-1):0;
  state.page=Math.max(0,Math.min(last,state.page??0));
  const first=limit*state.page,view=limit?items.slice(first,first+limit):items;
  list.replaceChildren(...view.map(q=>listToggle(q,render(q))));
  function step(n){if(list.querySelector('.try[aria-pressed=true]'))restore();state.page+=n;draw();}
  total.textContent=(last?(first+1)+'–'+(first+view.length)+' / ':'')+items.length+(items.length===rows.length?'':' / '+rows.length);
  caption.replaceChildren(...(last?
   [btn('‹',()=>step(-1),{disabled:!state.page,'aria-label':l('Page précédente','Previous page')}),total,
    btn('›',()=>step(1),{disabled:state.page===last,'aria-label':l('Page suivante','Next page')})]:[total]));
  if(!items.length)list.append(h('p',{},l('Aucun résultat','No match')));
 }
 query.oninput=filter.onchange=()=>{state.page=0;if(list.querySelector('.try[aria-pressed=true]'))restore();draw();};
 draw();
 return h('div',{cls:'sample-list'},h('div',{cls:'bench-find'},query,filter),caption,list);
}

export function paintPanel({h,btn,tr,en,state,c,applied,inherited='issue',reset,trial,canPaint=true,apply,preview,restore,stamps=true}){
 const l=(a,b)=>en?b:a;
 const current=finishById(applied??inherited),shade=current.base??current.id,mark=current.stamp;
 const mount=h('div',{cls:'bench-finishes'}),ctx=c?.unlockContext();
 const craft=h('small',{cls:'paint-note'},l('Adaptations SPEE · aspect uniquement','SPEE adaptations · appearance only'));
 const label=h('div',{cls:'bench-set'},paintLabel(current.id,tr));
 const modes=h('div',{cls:'bench-switches'});
 function draw(){
  const stamp=stamps&&state.tab==='stamp',rows=stamp?STAMPS:FINISH_CATALOG;
  function select(kind){state.tab=kind;restore();draw();}
  const mode=(kind,text)=>btn(text,()=>select(kind),{'data-paint-mode':kind,cls:stamp===(kind==='stamp')?'sel':'','aria-pressed':String(stamp===(kind==='stamp'))});
  modes.replaceChildren(mode('finish',l('Livrées','Finishes')+' · '+FINISH_CATALOG.length));
  if(stamps)modes.append(mode('stamp',l('Marquages','Decals')+' · '+STAMPS.length));
  const options=Object.keys(COLLECTIONS).filter(k=>rows.some(q=>q.collection===k));
  const attr=stamp?'stamp':'finish',selected=stamp?mark:shade;
  const mix=q=>stamp?paintId(shade,q.id):paintId(q.id,mark);
  const rowsView=sampleList({h,btn,l,tr,state:state[attr]??={},attr,rows,
   choices:[['',l('Toutes séries','All series')],...options.map(k=>[k,collectionName(k,en)])],
   hint:stamp?l('Nom ou motif…','Name or motif…'):l('Couleur, matière…','Colour, material…'),filterHint:l('Collection','Collection'),
   group:q=>q.collection,keywords:q=>[q.fr,q.en,q.id,collectionName(q.collection,en),q.look?.material,materials[q.look?.material],q.look?.pattern,q.code].join(' '),
   preview:q=>preview(mix(q)),restore,
   render:q=>{
    const active=selected===q.id,locked=!trial&&!isUnlocked(finishById(mix(q)),ctx);
    const reason=locked?unlockText(q,{ranks:RANKS,lang:en?'en':'fr',missionName:id=>tr(c.mission(id))}):'';
    const swatch=stamp?'color:'+hex(q.ink):'background:linear-gradient(115deg,'+hex(q.look.body)+' 56%,'+hex(q.look.accent??q.look.metal)+' 56% 77%,'+hex(q.look.detail??q.look.metal)+' 77%)';
    const mat=q.look?.material,desc=[collectionName(q.collection,en),mat&&(en?mat:materials[mat]),reason].filter(Boolean).join(' · ');
    return btn([h('i',{cls:'paint-chip',style:swatch,'aria-hidden':'true'},stamp?q.code||'✦':''),
     h('span',{},tr(q),h('small',{},desc)),h('small',{},active?'✓':locked?l('Verrou','Locked'):l('Poser','Apply'))],
    ()=>apply(mix(q)),{cls:'item'+(active?' sel':''),disabled:!canPaint||locked||active&&applied!==null,['data-'+attr]:q.id,'aria-pressed':String(active)});
   }});
  const clear=stamp?btn(l('Sans marquage','No decal'),()=>apply(shade),{disabled:!mark||!canPaint,'data-stamp':'reset'}):
   reset?btn(reset,()=>apply(null),{disabled:applied===null||!canPaint,'data-finish':'reset'}):null;
  mount.replaceChildren(label,craft,modes,...(clear?[clear]:[]),rowsView);
 }
 draw();return mount;
}
