import {ARMORY,MAX_SLOTS,MODULES,armProfile,canFit,editionFor,moduleById} from '../../src/spee/core/armory.mjs';
import {weaponSpec} from '../../src/spee/core/arsenal-1to1.mjs';
import {storeOffer,RANKS} from '../../src/spee/game/career.mjs';
import {FIRE} from '../../src/spee/game/field-sim.mjs';
import {FINISH_CATALOG,isUnlocked,kitPerks} from '../../src/spee/game/wardrobe.mjs';
import {loanGun} from '../../src/spee/game/firing-range.mjs';
const types={Rifle:'Fusils',Shotgun:'Fusils à pompe',Pistol:'Pistolets',Revolver:'Revolvers',Sniper:'Précision',SMG:'Pistolets-mitrailleurs',Heavy:'Armes lourdes',Sentry:'Sentinelles',Flamethrower:'Incinérateurs',Melee:'Corps à corps',Launcher:'Lanceurs','Grenade launcher':'Lance-grenades',Grenade:'Grenades',Thrown:'Disques','Thrown device':'Engins',Harpoon:'Harpons',Net:'Filets',Bow:'Arcs',Tool:'Outils',Shield:'Bouclier',Energy:'Énergie',Industrial:'Industriel',Chemical:'Chimie',ballistic:'Balistique'};
const slots={optic:'Optique',side_rail:'Rail',underbarrel:'Support',fire_control:'Sélecteur',magwell:'Magasin',belt_harness:'Harnais',cell_port:'Alimentation',tank_mount:'Réservoir',chamber:'Barillet',stock:'Crosse',grip:'Prise',muzzle:'Bouche',projectile_head:'Pointe',shield_arm:'Poignet',cosmetic:'Plaques'};
const feeds={box:'Chargeur',drum:'Tambour',cylinder:'Barillet',tank:'Réservoir',belt:'Bande',tube:'Tube',single:'Charge',cell:'Cellule',carried:'En poche',none:'Contact'};
const simplify=s=>s.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const index=new Map(ARMORY.map(p=>[p.id,simplify([p.name,p.work,p.id,p.role,p.source,p.n].join(' '))]));
const num=n=>String(n).padStart(3,'0');
export function storesState(id,practice=false){
 return {id,practice,loan:practice,tab:'rack',category:'',text:'',page:0,avp:false,drafts:new Map(),feedback:''};
}
export function armoryScreen({c,state:s,h,btn,show,studio,tr,lang,close,locker,trial,persist,audio}){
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
   level:l('Maîtrise insuffisante','Requires more weapon experience'),deployed:l('Paquetage en mission','Kit is deployed')
  })[r.reason]??l('Opération impossible','Unavailable');}
 };
 function change(fn){const y=body.scrollTop;setFeedback(fn());render();body.scrollTop=y;}
 function button(name,run,options={}){return btn(name,()=>change(run),options);}
 function browse(id){s.id=id;s.feedback='';updateModel();for(const el of body.querySelectorAll('[data-arm]'))el.classList.toggle('sel',el.dataset.arm===s.id);}
 function setTab(key){s.tab=key;s.feedback='';render();body.scrollTop=0;}
 function mode(){
  s.loan=!s.loan;s.avp=false;s.page=0;s.category='';s.text='';s.feedback='';s.tab='rack';
  if(!allowed(armProfile(s.id)))s.id=c.arsenal.active;
  render();
 }
 function gun(){return s.loan?draft(s.id):c.arsenal;}
 function updateModel(){
  const p=armProfile(s.id),g=gun(),service=g.service(s.id),spec=weaponSpec(s.id),o=storeOffer(s.id),state=c.state,
   has=c.owns(s.id),carried=c.arsenal.state.carriedWeapons.includes(s.id),mod=g.modFor(s.id),kit=kitPerks(c.wardrobe);
  const finish=service.finish??(p.finish?editionFor(p):c.wardrobe.finish);
  studio.arm(s.id,finish,service.parts,stage);
  number.textContent=(s.loan?l('PRÊT · EXERCICE','LOAN · EXERCISE'):l('DOTATION · PONT C','ISSUE · DECK C'))+'   /   '+(p.n?num(p.n):'R & D');
  title.textContent=p.name;
  const labels=[l('Masse','Weight'),l('Impact','Impact'),l('Portée','Range'),l('Charge','Load')];
  const values=[(spec.weightKg+mod.weight).toFixed(1)+' kg',spec.damagePerRound,FIRE[p.id][1]+' m',p.ranged?spec.magCapacity:'—'];
  const mounted=Object.values(service.parts).map(id=>tr(moduleById(id)));
  const note=p.smart&&kit.hms?!s.loan&&c.sight.integrity===0?l('HMS hors service. Réparation dans Entretien.','HMS offline. Repair under Service.'):
   'HMS   ·   '+(s.loan?100:c.sight.integrity)+' %   /   J   '+l('Changer de mode','Change mode'):
   p.smart&&!kit.hms?l('Mode manuel. Choisir le rôle Servant de smartgun au vestiaire pour activer le HMS.','Manual. Select the Smartgunner role in the locker to enable HMS.'):
   (mod.paired||p.base===266)?l('Maintenir G pour le M240. Les deux armes doivent être portées.','Hold G for M240. Carry both weapons.'):
   p.kind==='sentry'?l('Tir pour poser, T pour reprendre.','Fire to deploy, T to service.'):'';
  details.replaceChildren(
   h('div',{cls:'bench-rule'},h('b',{},role(p.role)),h('span',{},en?p.feed:feeds[p.feed]),h('small',{},p.source)),
   h('div',{cls:'bench-specs'},values.map((v,i)=>h('div',{},h('small',{},labels[i]),h('b',{},String(v))))),
   h('div',{cls:'bench-set'},mounted.length?mounted.join('  /  '):l('Montage de série','Factory configuration')),
   h('small',{},p.work||p.name),...(note?[h('div',{cls:'bench-hint'},note)]:[]));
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
  feedback.textContent=s.feedback||(!s.loan&&state.op?l('Paquetage verrouillé en mission','Deployed loadout locked'):s.loan?l('Prêt sans frais. La carrière est préservée.','Free loan. Career progress is preserved.'):
    Math.floor(state.wallet.req)+' RQ   /   '+c.arsenal.state.weightKg+' kg · '+c.arsenal.state.encumbranceTier);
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
  const p=armProfile(s.id),g=gun(),service=g.service(s.id),available=MODULES.filter(m=>m.when(p)),owned=c.owns(p.id);
  const title=h('div',{cls:'bench-rule'},h('b',{},l('Montage','Mounts')),h('span',{},Object.keys(service.parts).length+' / '+MAX_SLOTS));
  const pieces=available.map(m=>{
   const equipped=service.parts[m.slot]===m.id,known=s.loan||service.owned.includes(m.id)||!m.cost,locked=!s.loan&&m.level>service.level;
   const check=canFit(s.id,service.parts,m.id);
   const detail=equipped?l('Retirer','Remove'):!check.ok?l('Conflit','Conflict'):locked?l('Niv. ','Lv. ')+m.level:known?l('Monter','Fit'):m.cost+' RQ';
   const run=()=>s.loan?g.install(p.id,m.id,{trial:true}):c.fitWeapon(p.id,m.id);
   const description=m.kg?(m.kg>0?' +':' ')+m.kg+' kg':'';
   return button([h('span',{},tr(m),h('small',{},(en?m.slot.replaceAll('_',' '):slots[m.slot])+description)),h('small',{},detail)],run,
    {cls:'item'+(equipped?' sel':''),disabled:!s.loan&&(!owned||locked||!!c.state.op),'data-module':m.id,'aria-pressed':String(equipped)});
  });
  return h('div',{},title,!s.loan?h('p',{},l('Maîtrise ','Mastery ')+service.level+'   ·   '+service.progress+' / '+service.need+' XP'):null,
   !s.loan&&!owned?h('p',{},l('Acquérez cette arme ou passez en essai.','Acquire this arm or use a loan.')):null,
   h('div',{cls:'list fittings'},pieces.length?pieces:h('p',{},l('Aucune pièce interchangeable.','No replaceable components.'))));
 }
 function paint(){
  const a=gun(),id=s.id,status=a.service(id),owns=s.loan||c.owns(id),changePaint=key=>s.loan?{ok:a.paint(id,key)}:c.paintWeapon(id,key);
  return h('div',{},h('div',{cls:'bench-rule'},h('b',{},l('Usure','Wear')),h('span',{},Math.floor(status.wear)+' %')),
   !s.loan?button(l('Réviser','Service')+' · '+Math.ceil(status.wear*.4)+' RQ',()=>c.serviceWeapon(id),{disabled:!status.wear||!owns||!!c.state.op}):null,
   !s.loan&&armProfile(id).smart?button(l('Réparer le HMS','Repair HMS')+'  ('+c.sight.integrity+' %)  ·  '+c.sight.cost+' RQ',()=>c.serviceSight(),
    {'data-service-hms':'',disabled:!c.sight.cost||!!c.state.op||c.sight.cost>c.state.wallet.req}):null,
   h('h3',{},l('Finition individuelle','Individual finish')),h('div',{cls:'list'},[null,...FINISH_CATALOG].map(q=>{
    const locked=!s.loan&&q&&!isUnlocked(q,c.unlockContext()),selected=(q?.id??null)===status.finish;
    return button([h('span',{},q?tr(q):l('Hériter du vestiaire','Use locker finish')),h('i',{style:'width:34px;background:#'+(q?.look.body??0x4b5140).toString(16).padStart(6,'0')})],()=>changePaint(q?.id??null),{cls:'item'+(selected?' sel':''),disabled:!owns||locked||selected,'data-finish':q?.id??'reset'});
   })));
 }
 function render(){
  tabs.replaceChildren(...[['rack',l('Armes','Weapons')],['parts',l('Accessoires','Attachments')],['finish',l('Entretien','Service')]].map(([k,label])=>btn(label,()=>setTab(k),{cls:k===s.tab?'sel':'','data-bench-tab':k})));
  body.replaceChildren(tabs,s.tab==='rack'?rack():s.tab==='parts'?fitting():paint());
  footer.replaceChildren(feedback);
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
