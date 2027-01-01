import {ARMORY,MAX_SLOTS,ACCESSORIES,modifiers,armProfile,canFit,editionFor,moduleById} from '../../src/spee/core/armory.mjs';
import {sampleList,paintPanel,paintLabel} from './paint-panel.mjs';
import {ARM_PRESETS,createArmPresets} from '../../src/spee/game/arm-presets.mjs';
import {weaponSpec,magazineCapacity} from '../../src/spee/core/arsenal-1to1.mjs';
import {storeOffer,RANKS} from '../../src/spee/game/career.mjs';
import {FIRE} from '../../src/spee/game/field-sim.mjs';
import {kitPerks} from '../../src/spee/game/wardrobe.mjs';
import {coursePicker} from './range-panel.mjs';
import {exerciseShelf} from './encounter-panel.mjs';
import {loanGun} from '../../src/spee/game/firing-range.mjs';
const types={Rifle:'Fusils',Shotgun:'Fusils à pompe',Pistol:'Pistolets',Revolver:'Revolvers',Sniper:'Précision',SMG:'Pistolets-mitrailleurs',Heavy:'Armes lourdes',Sentry:'Sentinelles',Flamethrower:'Incinérateurs',Melee:'Corps à corps',Launcher:'Lanceurs','Grenade launcher':'Lance-grenades',Grenade:'Grenades',Thrown:'Disques','Thrown device':'Engins',Harpoon:'Harpons',Net:'Filets',Bow:'Arcs',Tool:'Outils',Shield:'Bouclier',Energy:'Énergie',Industrial:'Industriel',Chemical:'Chimie',ballistic:'Balistique'};
const slots={barrel:'Canon',optic:'Optique',side_rail:'Rail',underbarrel:'Support',fire_control:'Sélecteur',magwell:'Magasin',belt_harness:'Harnais',cell_port:'Alimentation',tank_mount:'Réservoir',chamber:'Barillet',stock:'Crosse',grip:'Prise',muzzle:'Bouche',projectile_head:'Pointe',shield_arm:'Poignet',cosmetic:'Plaques'};
const feeds={box:'Chargeur',drum:'Tambour',cylinder:'Barillet',tank:'Réservoir',belt:'Bande',tube:'Tube',single:'Charge',cell:'Cellule',carried:'En poche',none:'Contact'};
const simplify=s=>s.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const index=new Map(ARMORY.map(p=>[p.id,simplify([p.name,p.work,p.id,p.role,p.source,p.n].join(' '))]));
const num=n=>String(n).padStart(3,'0');
export function storesState(id,practice=false){
 return {id,practice,loan:practice,tab:'rack',category:'',text:'',page:0,avp:false,drafts:new Map(),feedback:''};
}
export function armoryScreen({c,state:s,h,btn,show,studio,tr,lang,close,locker,trial,persist,audio,manifest}){
 const en=lang==='en',l=(fr,uk)=>en?uk:fr,role=r=>en?r:types[r]??r;
 const allowed=p=>(s.avp||!p.avp)&&(s.loan||!p.trial&&!p.avp);
 const draft=id=>{
  if(!s.drafts.has(id))s.drafts.set(id,loanGun(id,c.arsenal.service(id),{crossover:s.avp}));
  return s.drafts.get(id);
 };
 const stage=h('div',{cls:'bench-view','aria-label':l('Faire pivoter le modèle','Rotate model'),tabIndex:0});
 const screen=h('section',{cls:'sheet stores',role:'dialog','aria-label':l('Armurerie','Armory')});
 const body=h('div',{cls:'body'}),footer=h('footer',{}),side=h('div',{cls:'bench-side'});
 const number=h('small',{}),count=h('span',{}),title=h('h2',{}),details=h('div',{cls:'bench-data'}),actions=h('div',{cls:'bench-keys'});
 const header=h('header',{},h('i',{cls:'leds'}),h('h2',{},l('Armurerie','Armory')),btn(l('Fermer','Close'),close,{'data-close':''}));
 const tabs=h('div',{cls:'tabs'}),feedback=h('div',{cls:'bench-note',role:'status'});
 screen.append(header,body,footer);side.append(h('div',{cls:'bench-id'},number,title),stage,details,actions);
 const key=(a,b)=>l(a,b);
 const setFeedback=r=>{
  if(r.ok){audio.play('ok');if(!s.loan)persist();s.feedback='';}
  else {audio.play('refuse');s.feedback=({
   funds:l('Réquisitions insuffisantes','Insufficient requisitions'),rank:l('Grade insuffisant','Rank too low'),
   clash:l('Démontez d’abord la poignée ou le jumelage.','Remove the foregrip or the coupling first.'),
   full:l('Cinq logements occupés. Retirez une pièce.','All five slots occupied. Remove a part.'),
   locked:l('Livrée verrouillée','Finish locked'),missing:l('Accessoire non acquis','Part not acquired'),
   level:l('Maîtrise insuffisante','Requires more weapon experience'),deployed:l('Paquetage en mission','Kit is deployed')
  })[r.reason]??l('Opération impossible','Unavailable');}
 };
 function change(fn){const y=body.scrollTop;setFeedback(fn());render();body.scrollTop=y;}
 function button(name,run,options={}){return btn(name,()=>change(run),options);}
 function browse(id){s.id=id;s.fittings={};s.feedback='';updateModel();for(const el of body.querySelectorAll('[data-arm]'))el.classList.toggle('sel',el.dataset.arm===s.id);}
 function setTab(key){s.tab=key;s.feedback='';render();body.scrollTop=0;}
 function mode(){
  s.loan=!s.loan;s.avp=false;s.page=0;s.category='';s.text='';s.feedback='';s.tab='rack';
  if(!allowed(armProfile(s.id)))s.id=c.arsenal.active;
  render();
 }
 function gun(){return s.loan?draft(s.id):c.arsenal;}
 function updateModel(preview=null){
  const p=armProfile(s.id),g=gun(),service=g.service(s.id),spec=weaponSpec(s.id),o=storeOffer(s.id),state=c.state,
   has=c.owns(s.id),carried=c.arsenal.state.carriedWeapons.includes(s.id),mod=preview?.parts?modifiers(preview.parts):g.modFor(s.id),kit=kitPerks(c.wardrobe);
  const finish=preview?.finish??service.finish??(p.finish?editionFor(p):c.wardrobe.finish),parts=preview?.parts??service.parts;
  studio.arm(s.id,finish,parts,stage,service.wear);
  number.textContent=(s.loan?l('PRÊT · EXERCICE','LOAN · EXERCISE'):l('DOTATION · PONT C','ISSUE · DECK C'))+'   /   '+(p.n?num(p.n):'R & D');
  title.textContent=p.name;
  const labels=[l('Masse','Weight'),l('Impact','Impact'),l('Portée','Range'),l('Charge','Load')];
  const values=[(spec.weightKg+mod.weight).toFixed(1)+' kg',spec.damagePerRound,FIRE[p.id][1]+' m',p.ranged?magazineCapacity(s.id,mod):'—'];
  const mounted=Object.values(parts).map(id=>tr(moduleById(id)));
  const note=p.smart&&kit.hms?!s.loan&&c.sight.integrity===0?l('HMS hors service. Réparation dans Entretien.','HMS offline. Repair under Service.'):
   'HMS   ·   '+(s.loan?100:c.sight.integrity)+' %   /   J   '+l('Changer de mode','Change mode'):
   p.smart&&!kit.hms?l('Mode manuel. Choisir le rôle Servant de smartgun au vestiaire pour activer le HMS.','Manual. Select the Smartgunner role in the locker to enable HMS.'):
   (mod.paired||p.base===266)?l('Maintenir G pour le M240. Les deux armes doivent être portées.','Hold G for M240. Carry both weapons.'):
   p.kind==='sentry'?l('Tir pour poser, T pour reprendre.','Fire to deploy, T to service.'):'';
  details.replaceChildren(
   h('div',{cls:'bench-rule'},h('b',{},role(p.role)),h('span',{},en?p.feed:feeds[p.feed]),h('small',{},p.source)),
   h('div',{cls:'bench-specs'},values.map((v,i)=>h('div',{},h('small',{},labels[i]),h('b',{},String(v))))),
   h('div',{cls:'bench-set'},mounted.length?mounted.join('  /  '):l('Montage de série','Factory configuration')),
   h('small',{},(p.work||p.name)+'  ·  '+paintLabel(finish,tr)),...(note?[h('div',{cls:'bench-hint'},note)]:[]));
  const controls=[];
  if(!s.loan){
   const busy=Boolean(state.op);
   if(!has&&o)controls.push(button(state.rank<o.rank?RANKS[o.rank][en?2:1]:l('Acquérir','Acquire')+' · '+o.cost+' RQ',()=>c.buyWeapon(s.id),{disabled:busy||state.rank<o.rank||state.wallet.req<o.cost,cls:'main'}));
   if(has&&carried){
    controls.push(button(c.arsenal.active===s.id?l('En main','In hand'):l('Équiper','Equip'),()=>c.selectWeapon(s.id),{cls:'main',disabled:busy||c.arsenal.active===s.id}),
     button(l('Ranger','Stow'),()=>c.stow(s.id),{disabled:busy||c.arsenal.state.carriedWeapons.length<2}));
   }else if(has)controls.push(button(l('Emporter','Carry'),()=>c.take(s.id),{disabled:busy,cls:'main'}));
   controls.push(btn(l('Essayer','Try out'),mode,{'data-loan':''}));
  }else controls.push(btn(l('Ouvrir le pas de tir','Enter firing range'),()=>trial(draft(s.id)),{cls:'main','data-trial':''}));
  if(p.smart&&s.practice)controls.push(button(kit.hms?l('Retirer le HMS','Remove HMS'):l('Porter le HMS','Fit HMS'),
   ()=>{
     if(kit.hms)return c.wearPart('eyes','none');
     if(!['bandana','headset'].includes(c.wardrobe.parts?.head)){
      const q=c.wearPart('head','bandana');if(!q.ok)return q;
     }
     return c.wearPart('eyes','eyepiece');
    },{'data-hms-kit':'','aria-pressed':String(kit.hms)}));
  controls.push(btn(l('Vestiaire','Locker'),locker,{'data-locker':''}));
  actions.replaceChildren(...controls);
  feedback.textContent=preview?l('Aperçu seul · montage inchangé','Preview only · loadout unchanged'):s.feedback||(!s.loan&&state.op?l('Paquetage verrouillé en mission','Deployed loadout locked'):s.loan?l('Prêt sans frais. La carrière est préservée.','Free loan. Career progress is preserved.'):
    Math.floor(state.wallet.req)+' RQ   /   '+c.armor.load.weightKg.toLocaleString(lang)+' kg · '+({light:l('Léger','Light'),combat:l('Combat','Combat'),overloaded:l('Surcharge','Overload')})[c.armor.load.tier]);
 }
 function choice(v,label){return h('option',{value:v},label);}
 function rack(){
  const list=h('div',{cls:'list'}),nav=h('div',{cls:'bench-pages'}),search=h('input',{type:'search',placeholder:l('Modèle, numéro, origine…','Model, number, origin…'),value:s.text,'aria-label':l('Rechercher une arme','Search weapons')});
  const all=ARMORY.filter(allowed),filter=h('select',{'aria-label':l('Famille','Family')},choice('',l('Toutes','All arms')),s.loan?null:choice('owned',l('Mes armes','Owned')),choice('base',l('Sans variantes','Base models')),Array.from(new Set(all.map(p=>p.role))).sort().map(id=>choice(id,role(id))));
  filter.value=s.category;
  const pageSize=14;
  function refresh(keep=false){
   const q=simplify(s.text),rows=all.filter(p=>(!q||index.get(p.id).includes(q))&&(!s.category||s.category===p.role||s.category==='owned'&&c.owns(p.id)||s.category==='base'&&!p.finish));
   const last=Math.max(0,Math.ceil(rows.length/pageSize)-1);s.page=Math.min(s.page,last);
   if(!keep&&rows.length)s.id=rows[s.page*pageSize].id;
   const page=step=>{s.page=Math.max(0,Math.min(last,s.page+step));refresh();};
   nav.replaceChildren(btn('‹',()=>page(-1),{disabled:!s.page,'aria-label':l('Page précédente','Previous page')}),h('span',{},(s.page+1)+' / '+(last+1)+'    ·    '+rows.length+' '+l('armes','arms')),btn('›',()=>page(1),{disabled:s.page>=last,'aria-label':l('Page suivante','Next page')}));
   list.replaceChildren(...rows.slice(s.page*pageSize,(s.page+1)*pageSize).map(p=>{
    const owned=c.owns(p.id),tag=s.loan?role(p.role):owned?l('Acquis','Owned'):storeOffer(p.id)?.cost+' RQ';
    return btn([h('small',{},p.n?num(p.n):'R&D'),h('span',{},p.name),h('small',{},tag)],()=>browse(p.id),{cls:'item'+(p.id===s.id?' sel':''),'data-arm':p.id});
   }));
   if(!rows.length)list.append(h('p',{},l('Aucune arme pour cette recherche.','No weapons match your search.')));
   if(!keep)updateModel();
  }
  search.oninput=()=>{s.page=0;s.text=search.value;refresh();};
  filter.onchange=()=>{s.page=0;s.category=filter.value;refresh();};
  const avp=s.loan?btn(s.avp?l('AVP activé · retirer','AVP on · disable'):l('Inclure les essais AVP','Include AVP trials'),()=>{
   s.avp=!s.avp;s.page=0;s.category='';s.text='';if(!allowed(armProfile(s.id)))s.id=c.arsenal.active;render();
  },{'aria-pressed':String(s.avp),'data-avp':''}):null;
  refresh(true);
  return h('div',{},h('div',{cls:'bench-find'},search,filter),nav,list,avp);
 }
 function fitting(){
  const p=armProfile(s.id),g=gun(),service=g.service(s.id),available=ACCESSORIES.filter(m=>m.when(p)),owned=c.owns(p.id);
  const title=h('div',{cls:'bench-rule'},h('b',{},l('Montage','Mounts')),h('span',{},Object.keys(service.parts).length+' / '+MAX_SLOTS));
  const names=k=>en?k.replaceAll('_',' '):slots[k],packs={service:l('Armurerie','Workshop'),quake:'Quake',tower:'Likasi',hardcore:'Hardcore',pathogen:'Pathogen'};
  const drop=m=>service.parts[m.slot]===m.id;
  const next=m=>{
   const parts={...service.parts};
   if(drop(m))delete parts[m.slot];else parts[m.slot]=m.id;
   return parts;
  };
  const filter=[...new Set(available.map(m=>m.slot))].map(k=>[k,names(k)]);
  const origin=m=>packs[m.pack]??'SPEE';
  function delta(m){
   const current=modifiers(service.parts),planned=modifiers(next(m)),info=[];
   const cap=magazineCapacity(p.id,planned);
   if(cap!==g.capacity(p.id))info.push(l('Charge ','Load ')+g.capacity(p.id)+' → '+cap);
   const fields={kick:l('Recul','Kick'),spread:l('Dispersion','Spread'),reload:l('Recharge','Reload'),flash:l('Éclair','Flash'),noise:l('Bruit','Noise'),cooldown:l('Refroid.','Cooling')};
   for(const [key,name] of Object.entries(fields)){
    const value=Math.round((planned[key]/current[key]-1)*100);
    if(value)info.push(name+' '+(value>0?'+':'')+value+' %');
   }
   if(planned.scope!==current.scope)info.push('×'+planned.scope);
   if(planned.weight!==current.weight)info.push((planned.weight>current.weight?'+':'')+Number((planned.weight-current.weight).toFixed(2))+' kg');
   if(service.parts[m.slot]&&!drop(m))info.push(l('Remplace ','Replaces ')+tr(moduleById(service.parts[m.slot])));
   return info.join(' · ');
  }
  const list=sampleList({h,btn,l,tr,state:s.fittings??={},rows:available,choices:[['',l('Tous logements','All slots')],...filter],
   hint:l('Nom, type, modèle…','Name, type, model…'),filterHint:l('Logement','Mount point'),attr:'module',
   group:m=>m.slot,keywords:m=>[m.fr,m.en,m.id,m.slot,names(m.slot),origin(m)].join(' '),
   preview:m=>updateModel({parts:next(m)}),restore:()=>updateModel(),
   render:m=>{
    const equipped=drop(m),known=s.loan||service.owned.includes(m.id)||!m.cost,locked=!s.loan&&m.level>service.level;
    const check=canFit(s.id,service.parts,m.id);
    const reason={duplicate:l('Pointeur déjà monté','Pointer already fitted'),full:l('5 logements occupés','5 slots occupied'),clash:l('Conflit de support','Mount conflict')}[check.reason];
    const detail=equipped?l('Retirer','Remove'):!check.ok?l('Conflit','Conflict'):locked?l('Niv. ','Lv. ')+m.level:known?l('Monter','Fit'):m.cost+' RQ';
    const run=()=>s.loan?g.install(p.id,m.id,{trial:true}):c.fitWeapon(p.id,m.id);
    const text=reason??delta(m);
    return button([h('span',{},tr(m),h('small',{},names(m.slot)+' · '+origin(m)),text?h('small',{cls:'part-delta'},text):null),h('small',{},detail)],run,
     {cls:'item'+(equipped?' sel':''),disabled:!check.ok||!s.loan&&(!owned||!equipped&&locked||!!c.state.op),'data-module':m.id,'aria-pressed':String(equipped)});
   }});
  return h('div',{},title,!s.loan?h('p',{},l('Maîtrise ','Mastery ')+service.level+'   ·   '+service.progress+' / '+service.need+' XP'):null,
   !s.loan&&!owned?h('p',{},l('Acquérez cette arme ou passez en essai.','Acquire this arm or use a loan.')):null,
   available.length?list:h('p',{},l('Aucune pièce interchangeable.','No replaceable components.')));
 }
 function paint(){
  const a=gun(),id=s.id,status=a.service(id),owns=s.loan||c.owns(id),changePaint=key=>s.loan?{ok:a.paint(id,key)}:c.paintWeapon(id,key);
  return h('div',{},h('div',{cls:'bench-rule'},h('b',{},l('Usure','Wear')),h('span',{},Math.floor(status.wear)+' %')),
   !s.loan?button(l('Réviser','Service')+' · '+Math.ceil(status.wear*.4)+' RQ',()=>c.serviceWeapon(id),{disabled:!status.wear||!owns||!!c.state.op}):null,
   !s.loan&&armProfile(id).smart?button(l('Réparer le HMS','Repair HMS')+'  ('+c.sight.integrity+' %)  ·  '+c.sight.cost+' RQ',()=>c.serviceSight(),
    {'data-service-hms':'',disabled:!c.sight.cost||!!c.state.op||c.sight.cost>c.state.wallet.req}):null,
   h('h3',{},l('Finition individuelle','Individual finish')),paintPanel({h,btn,tr,en,c,state:s.paint??={},trial:s.loan,applied:status.finish,
    inherited:armProfile(id).finish?editionFor(armProfile(id)):c.wardrobe.finish,
    reset:l('Hériter du vestiaire ou de la variante','Use locker or variant finish'),canPaint:owns&&(s.loan||!c.state.op),
    apply:key=>change(()=>changePaint(key)),preview:key=>updateModel({finish:key}),restore:()=>updateModel()}));
 }
 function presets(){
  const p=armProfile(s.id),book=s.loan?(s.testPresets??=createArmPresets(null,{trial:true,weapon:draft,replace:(id,g)=>s.drafts.set(id,g)})):c.presets;
  const rows=book.list(p.id),pick=s.selectedPreset??1,current=rows.find(q=>q.slot===pick);
  const writable=s.loan||c.owns(p.id)&&!c.state.op&&!c.duty.active;
  const title=n=>l('Montage ','Build ')+String(n).padStart(2,'0');
  const board=h('div',{cls:'preset-slots'},Array.from({length:ARM_PRESETS},(_,i)=>{
   const n=i+1,row=rows.find(q=>q.slot===n);
   const detail=row?.name||((row?l('Enregistré','Saved'):l('Libre','Free')));
   return btn(String(n).padStart(2,'0'),()=>{s.selectedPreset=n;setTab('presets');},
    {cls:(row?'filled ':'')+(pick===n?'sel':''),'data-config':n,'aria-label':title(n)+' · '+detail,'aria-pressed':String(pick===n),title:detail});
  }));
  const label=h('input',{type:'text',value:current?.name??'',maxlength:24,placeholder:title(pick),'aria-label':l('Nom du montage','Build name'),
   'data-config-name':'',cls:'issue-cut',disabled:!writable});
  const bar=h('div',{cls:'preset-actions'});
  const confirm=(question,run)=>bar.replaceChildren(h('b',{},question),button(l('Confirmer','Confirm'),run,{cls:'main','data-confirm-config':''}),btn(l('Annuler','Cancel'),render));
  const save=()=>book.save(p.id,pick,label.value);
  const out=h('div',{cls:'stored-kits'},h('div',{cls:'bench-rule'},h('b',{},l('Mes montages','My builds')),h('span',{},rows.length+' / '+ARM_PRESETS)),board);
  if(current){
   const parts=Object.values(current.parts).map(key=>tr(moduleById(key)));
   const origin=p.finish?editionFor(p):c.wardrobe.finish;
   const look=current.finish??origin;
   const capacity=magazineCapacity(p.id,modifiers(current.parts));
   const tag=current.finish===null?l(' · héritée',' · inherited'):'';
   const preview=btn(l('Voir','Preview'),()=>{
    const on=preview.getAttribute('aria-pressed')!=='true';
    preview.setAttribute('aria-pressed',String(on));
    preview.textContent=on?l('Retour','Back'):l('Voir','Preview');
    updateModel(on?{parts:current.parts,finish:look}:null);
   },{'data-view-config':'','aria-pressed':'false'});
   out.append(h('div',{cls:'bench-rule'},h('b',{},current.name||title(pick)),preview),h('p',{},paintLabel(look,tr)+tag),
    h('div',{cls:'bench-set'},parts.join(' / ')||l('Montage de série','Factory configuration')),
    p.ranged?h('p',{},l('Capacité','Capacity')+' · '+capacity):h('br'),
    button(l('Appliquer le montage','Apply build'),()=>book.load(p.id,pick),{disabled:!writable,cls:'main','data-load-config':''}));
  }else out.append(h('p',{},l('Emplacement libre. Enregistre les pièces, la livrée et le marquage de l’arme.','Free slot. Save the current attachments, finish and markings.')));
  out.append(h('h3',{},l('Montage actuel','Current build')),label,bar);
  const opts={disabled:!writable,'data-store-config':''};
  if(current)bar.append(
   btn(l('Remplacer','Replace'),()=>confirm(l('Remplacer le montage enregistré ?','Replace the saved build?'),save),opts),
   btn(l('Effacer','Clear'),()=>confirm(l('Effacer ce montage ?','Clear this build?'),()=>book.remove(p.id,pick)),{disabled:!writable,'data-delete-config':''}));
  else bar.append(button(l('Enregistrer','Save'),save,{...opts,cls:'main'}));
  out.append(h('p',{cls:'preset-help'},s.loan?l('Montages d’essai disponibles jusqu’à la fermeture de l’armurerie.','Loan builds last until the armory closes.'):
   !c.owns(p.id)?l('Acquérez cette arme ou passez en essai.','Acquire this arm or use a loan.'):
   l('Le surplus d’un chargeur plus grand retourne dans la réserve. Le stock, la maîtrise et l’usure sont conservés.',
    'Overflow returns to reserve. Total ammunition, mastery and wear are preserved.')));
  return out;
 }
 function render(){
  tabs.className="tabs arm-tabs";
  tabs.replaceChildren(...[['rack',l('Armes','Weapons')],['parts',l('Accessoires','Attachments')],['finish',l('Livrées','Finishes')],['presets',l('Montages','Builds')]].map(([k,label])=>btn(label,()=>setTab(k),{cls:k===s.tab?'sel':'','data-bench-tab':k})));
  const run=id=>trial(draft(s.id),id);
  body.replaceChildren(tabs,s.tab==='courses'?exerciseShelf({h,btn,lang,run,state:s,weapon:armProfile(s.id),courses:()=>coursePicker({h,btn,lang,run})}):s.tab==='rack'?rack():s.tab==='parts'?fitting():s.tab==='presets'?presets():paint());
  footer.replaceChildren(feedback);
  if(!s.loan&&manifest)footer.append(btn(l('Ordre · Départ','Order · Departure'),manifest,{cls:'main','data-dispatch-open':''}));
  if(s.loan)footer.append(btn('C-02 · '+l('Épreuves','Exercises'),()=>setTab('courses'),{'data-bench-tab':'courses'}));
  if(!s.practice)footer.append(btn(s.loan?key('Revenir à la dotation','Back to issued gear'):key('Essais libres','Free trials'),mode));
  updateModel();
 }
 show('dock',screen,side);render();
 let last=null;
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY];};
 stage.onpointerup=stage.onpointercancel=()=>{last=null;};
 stage.onpointermove=e=>{if(last){studio.turn((e.clientX-last[0])*.012,(e.clientY-last[1])*.012);last=[e.clientX,e.clientY];}};
 stage.onwheel=e=>{e.preventDefault();studio.zoom(-Math.sign(e.deltaY)*.08);};
 stage.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();studio.turn(e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0,e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0);}};
 stage.append(h('div',{cls:'bench-tools'},btn('↶',()=>studio.turn(-.6,0),{'aria-label':l('Tourner','Rotate')}),btn('−',()=>studio.zoom(-.12),{'aria-label':l('Éloigner','Zoom out')}),btn('+',()=>studio.zoom(.12),{'aria-label':l('Agrandir','Zoom in')})));
}
