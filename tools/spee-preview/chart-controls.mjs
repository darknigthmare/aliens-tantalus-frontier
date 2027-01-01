export const foldText=t=>String(t??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function chartControls({h,btn,l}){
 const row=(...kids)=>h('div',{cls:'nav-row'},kids);
 const ink=(t,cls='')=>h('p',{cls:'nav-ink '+cls},t);
 const field=(title,box)=>h('label',{cls:'nav-input'},h('small',{},title),box);
 const badge=(t,cls='')=>h('small',{cls:'nav-stripe '+cls},t);
 const line=(name,v,cl='')=>h('div',{cls:'nav-line '+cl},h('dt',{},name),h('dd',{},v));
 const pairs=(...entries)=>h('dl',{cls:'nav-read'},entries.filter(Boolean).map(a=>line(...a)));
 const key=(label,fn,data,props={})=>btn(label,fn,{'data-nav':data,...props});
 const controls=(chart,focus,reset,extra=[])=>row(
  key('−',()=>chart.zoom(.55),'less',{'aria-label':l('Dézoomer','Zoom out')}),
  key('+',()=>chart.zoom(1.82),'more',{'aria-label':l('Zoomer','Zoom in')}),
  key(l('Centrer','Focus'),focus,'focus'),key(l('Ensemble','Overview'),reset,'overview'),extra);
 function search({hint,source,onSelect,onSubmit,selected,empty,aux,limit=60}){
  let items=source;
  const list=h('div',{cls:'nav-results'}),count=h('small',{}),input=h('input',{type:'search',maxLength:90,
   placeholder:hint,'aria-label':hint,spellcheck:false,autocomplete:'off','data-nav-search':''});
  let matches=[],max=limit;
  function paint(){
   const value=foldText(input.value);
   matches=items.filter(o=>!value||foldText([o.id,o.name,o.search,o.detail].join(' ')).includes(value));
   const k=typeof selected==='function'?selected():selected;
   const page=matches.slice(0,max);
   count.textContent=matches.length;
   list.replaceChildren(...page.map(q=>btn([h('b',{},q.name),h('small',{},q.detail)],()=>onSelect(q),
    {cls:'nav-result'+(k===q.id?' picked':''),'data-chart-id':q.id})),
    ...(!matches.length?[ink(empty??l('Aucune correspondance','No matches'))]:[]),
    ...(matches.length>max?[key(l('Autres résultats','More results'),()=>{max+=limit;paint();},'moreResults')]:[]));
  }
  input.addEventListener('input',()=>{max=limit;list.scrollTop=0;paint();});
  const submit=()=>{
   const value=input.value.trim();
   if(onSubmit&&onSubmit(value,matches)!==false)return;
   if(matches.length)onSelect(matches[0]);
  };
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit();}});
  const header=h('div',{cls:'nav-find'},input,count,key('↵',submit,'find',{'aria-label':l('Sélectionner','Select')}));
  const root=h('section',{cls:'nav-search'},header,aux,list);
  paint();
  return {root,input,list,set(next){items=next;input.value='';max=limit;list.scrollTop=0;paint();},highlight(){
   const id=typeof selected==='function'?selected():selected;
   for(const el of list.querySelectorAll('[data-chart-id]'))el.classList.toggle('picked',el.dataset.chartId===id);
  }};
 }
 return {row,ink,field,badge,line,pairs,key,controls,search};
}
