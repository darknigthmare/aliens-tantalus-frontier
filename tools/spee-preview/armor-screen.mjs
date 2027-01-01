import {PLATES,phaseOf} from '../../src/spee/game/ballistic-plates.mjs';
import {kitOption} from '../../src/spee/game/marine-kit.mjs';

const phase={
 pristine:['Neuf','New'],worn:['Usé','Worn'],damaged:['Endommagé','Damaged'],broken:['Hors service','Broken']
};
const grade={light:['Légère','Light'],combat:['Combat','Combat'],overloaded:['Surcharge','Overload']};
const percent=n=>Math.round(n*100)+' %';
const mass=(n,en)=>n.toLocaleString(en?'en':'fr',{maximumFractionDigits:2})+' kg';
const rounded=n=>Math.round(n*10)/10;
const fmt=(n,en)=>rounded(n).toLocaleString(en?'en':'fr');
const slot=(k,en)=>PLATES[k][en?'en':'fr'];
const item=(q,en)=>kitOption(q.slot,q.id)?.[en?'en':'fr'];
export function plateAlert(impact,lang){
 const en=lang==='en';
 return slot(impact.channel,en)+' · '+phase[phaseOf(impact.after)][+en]+' · '+Math.ceil(impact.after)+' %';
}
export const armorArea=k=>k==='head'?'head':k==='back'?'back':k.endsWith('_leg')?'legs':'chest';
export function loadLine(data,en){
 return [mass(data.load.weightKg,en),(en?'Mobility ':'Mobilité ')+percent(data.load.mobility),(en?'Armor ':'Armure ')+fmt(data.points,en)].join(' · ');
}
export function equipmentNote(q,slotId,base,preview,en){
 const k=q.id,e=preview.gear.find(v=>v.slot===slotId&&v.id===k),row=preview.rows.find(v=>v.slot===slotId&&v.id===k);
 const effect=e?.[en?'en':'fr']??(row?item(row,en):k==='none'||!k?'':en?'Appearance only':'Apparence seule');
 const delta=preview.load.weightKg-base.load.weightKg;
 return [effect,Math.abs(delta)>.001?(delta>0?'+':'')+mass(delta,en):null].filter(Boolean).join(' · ');
}
export function armorPanel({data,lang,h,btn,req=null,choose=null,selected=null,repair=null,edit=null,last=null}){
 const en=lang==='en',l=(fr,uk)=>en?uk:fr,field=!repair;
 const {load,points,limit,rows,gear}=data;
 const root=h('section',{cls:'plate-panel','data-plate-panel':field?'field':'locker','aria-label':l('Protection individuelle','Personal armor')});
 const fact=(label,value,type)=>h('div',{},h('small',{},label),h('strong',{['data-plate-'+type]:''},value));
 const title=l('Armure','Armor');
 root.append(h('div',{cls:'plate-summary'},
  fact(title,fmt(points,en)+' / '+fmt(limit,en),'score'),
  fact(grade[load.tier][+en],mass(load.weightKg,en),'load'),
  fact(l('Mobilité','Mobility'),percent(load.mobility),'mobility')));
 if(last)root.append(h('div',{cls:'plate-remark'},l('Dernier impact','Last hit')+' · '+slot(last.channel,en)+' · '+fmt(last.absorb,en)+l(' PV absorbés',' HP absorbed')));
 if(!field){
  const disabled=data.blocked||!data.price||data.price>req;
  const message=data.blocked?l('Atelier indisponible pendant le service.','Unavailable while on duty.'):
   l('Solde','Balance')+' · '+Math.floor(req)+' RQ';
  root.append(h('div',{cls:'plate-service'},h('strong',{},message),
   btn(data.price?l('Tout réparer','Repair all')+' · '+data.price+' RQ':l('Aucune réparation','No work needed'),
    ()=>repair('all'),{disabled,cls:disabled?'':'main','data-repair-plate':'all'})));
 }
 const list=h('div',{cls:'plate-list'});
 const active=selected??last?.channel??rows.find(q=>q.hp<100)?.channel??'front';
 let detail;
 for(const channel of Object.keys(PLATES)){
  const row=rows.find(q=>q.channel===channel),on=active===channel;
  const title=slot(channel,en);
  const label=row?phase[row.phase][+en]:l('À découvert','Exposed');
  const hp=row?Math.ceil(row.hp):0;
  const box=h('span',{cls:'plate-hp'},h('b',{},title),h('i',{},h('i',{style:'width:'+hp+'%'})));
  const text=[box,h('small',{},label),h('strong',{},row?hp+' %':'–')];
  const cls='plate-row '+(row?.phase??'missing')+(on?' selected':'');
  if(choose){
   const attrs={cls,'aria-pressed':String(on),'data-view-plate':channel};
   list.append(btn(text,()=>choose(channel),attrs));
  }else list.append(h('div',{cls},text));
  if(on){
   const section=PLATES[channel].slot;
   const name=item(row??{slot:section,id:data.parts[section]},en);
   const attrs={'data-plate-detail':channel,cls:'plate-detail'};
   const disabled=data.blocked||!row?.price||row.price>req;
   detail=h('div',attrs,h('div',{cls:'plate-service'},h('b',{},title),h('span',{},row?name:l('Sans plaque','Unprotected'))),
    row?h('div',{cls:'plate-ratings'},...row.resist.map((value,i)=>h('div',{},
     h('small',{},[l('Griffe','Claw'),l('Balle','Bullet'),l('Choc','Impact'),l('Acide','Acid')][i]),h('b',{},percent(value))))):null,
    !field?h('div',{cls:'plate-service'},
     btn(l('Changer','Change'),()=>edit(section),{'data-plate-slot':section}),
     row?h('small',{},mass(row.mass/1000,en)):null,
     row?.price?btn(l('Réparer','Repair')+' · '+row.price+' RQ',()=>repair(channel),
      {disabled,cls:disabled?'':'main','data-repair-plate':channel}):null):null,
    !field&&row?.price>req?h('small',{cls:'plate-warning'},l('Réquisitions insuffisantes','Insufficient requisitions')):null);
  }
 }
 if(!field)root.append(detail);
 root.append(list);
 if(field)root.append(detail);
 if(gear.length)root.append(h('h3',{},l('Matériel actif','Issued equipment')),
  ...gear.map(q=>h('div',{cls:'plate-kit','data-active-piece':q.id},
   h('div',{},h('b',{},item(q,en)),h('small',{},mass(q.g/1000,en))),h('small',{},q[en?'en':'fr']))));
 const info=field?l('Réparation au vestiaire, au retour de mission.','Repair at the locker after extraction.'):
  l('La tenue habille le Marine. Les pièces de mission déterminent la protection et la charge. L’atelier entretient les rayures chaque jour. Les pièces endommagées ou cassées exigent une réparation.','Outfits set appearance. Mission gear determines protection and weight. Daily maintenance tends to scuffs. Damaged or broken parts need workshop repair.');
 root.append(h('p',{},info));
 return root;
}
