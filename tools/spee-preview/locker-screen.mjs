import {fieldLook} from '../../src/spee/game/ballistic-plates.mjs';
import {armorPanel,armorArea,loadLine,equipmentNote} from './armor-screen.mjs';
import {RANKS} from '../../src/spee/game/career.mjs';
import {CREW} from '../../src/spee/game/crew.mjs';
import {OUTFIT_CATALOG,isUnlocked,kitPerks,unlockText,outfitById} from '../../src/spee/game/wardrobe.mjs';
import {KIT_SLOTS,ARCHETYPES,kitOption,archetypeById,composeLook,crewLook,usable} from '../../src/spee/game/marine-kit.mjs';
import {paintPanel,paintLabel,sampleList,hex} from './paint-panel.mjs';

const section=q=>q.cut??(q.work?'archive':'issued');
const origin=q=>q.cut==='work'?'VESTA-6':q.work;
const slots=new Set(['jacketCut','armCut','trousers']);
const age={clean:'Neuf',field:'Campagne',damaged:'Endommagé','acid-scarred':'Brûlures acides'};
const range={issued:['Dotation','Issued'],archive:['Archives','Archives'],work:['Métiers','Work clothes'],duty:['Classes AFE','AFE classes'],campaign:['Expédition','Expedition']};
const groups=[...new Set(OUTFIT_CATALOG.map(section))];
const tint=q=>typeof q==='number'?hex(q):'#667150';
function palette(o,h){
 const {top,armor,jacket,headTint,lensTint,sleeve,legs,plates,paint}=o;
 const colours=[top??headTint??lensTint??paint??legs,armor??jacket??sleeve??plates,legs].filter(q=>q!==null&&q!==undefined);
 if(!colours.length)return null;
 return h('i',{cls:'uniform-swatches','aria-hidden':'true'},colours.map(v=>h('i',{style:'background:'+tint(v)})));
}
export function lockerScreen({c,tab,part,group,back,h,btn,show,studio:st,tr,L,lang,persist,audio}){
 const en=lang==='en',l=(a,b)=>en?b:a;
 const state={tab,part,armed:false,filters:{[tab]:{group:group??''}},paint:{},focus:'full'};
 const body=h('div',{cls:'body'}),footer=h('footer',{}),side=h('div',{cls:'bench-side'});
 const header=h('header',{},h('i',{cls:'leds'}),h('h2',{},L('wardrobe')),btn(L('close'),back,{'data-close-locker':''}));
 const screen=h('section',{cls:'sheet stores locker',role:'dialog','aria-label':L('wardrobe')},header,body,footer);
 const caption=h('small',{}),title=h('h2',{}),meta=h('div',{cls:'bench-data'}),controls=h('div',{cls:'bench-keys'});
 const stage=h('div',{cls:'bench-view',tabIndex:0,'aria-label':l('Faire pivoter le modèle','Rotate model')});
 const feedback=h('div',{cls:'bench-note',role:'status'});
 side.append(h('div',{cls:'bench-id'},caption,title),stage,meta,controls);
 const gun=c.arsenal.active,service=c.arsenal.service(gun);
 const tabs=[['outfit',L('outfitTab')],['kit',l('Pièces','Gear')],['armor',l('Protection','Armor')],['squad',l('Escouade','Squad')],['finish',l('Livrées','Finishes')]];
 const names=key=>range[key]?.[+en]??(en?key:tr(OUTFIT_CATALOG.find(o=>o.cut===key))?.split(' · ')[0]??key);
 function changed(fn){
  const scroll=body.scrollTop,out=fn();
  if(!out.ok){feedback.textContent=out.reason==='deployed'?l('Vestiaire indisponible pendant le service.','Locker unavailable while on duty.'):L('clash');audio.play('refuse');return;}
  persist();audio.play('ok');render();body.scrollTop=scroll;
 }
 function switchTab(key){
  state.tab=key;state.focus='full';render();body.scrollTop=0;
 }
 function render(){
  const {tab,part}=state,w=c.wardrobe,kit=tab==='kit',armor=tab==='armor',team=tab==='squad',finish=tab==='finish',dress=c.dress;
  const slot=kit?KIT_SLOTS.find(o=>o.id===part):null;
  const role=kit&&!slot,ctx=c.unlockContext(),mate=c.state.squad[0],member=CREW[mate];
  const base=outfitById(w.outfit),activeArmor=c.armor;
  if(armor&&!state.channel)state.channel=activeArmor.rows.find(q=>q.hp<100)?.channel??'front';
  const own={id:null,fr:role?'Tenue sans rôle':'Pièce d’origine',en:role?'Outfit without a role':'Outfit default',unlock:{},look:{}};
  const items=kit?[own,...(slot?.options??ARCHETYPES)]:OUTFIT_CATALOG;
  const worn=kit?(slot?w.parts?.[part]:w.role??(w.parts&&ARCHETYPES.find(a=>Object.keys(w.parts).length===Object.keys(a.parts).length&&Object.entries(a.parts).every(([k,v])=>w.parts[k]===v))?.id))??null:w[tab];
  const rules=q=>!kit?isUnlocked(q,ctx):role||q.id===null||isUnlocked(q,ctx)&&usable(part,q.id,w.parts??{});
  const rulesForRole=(slot,id)=>isUnlocked(kitOption(slot,id),ctx);
  const unlock=q=>unlockText(q,{ranks:RANKS,lang,missionName:id=>tr(c.mission(id))});
  const current=items.find(a=>a.id===worn)??own;
  const ownRole=role&&worn===null&&Object.keys(w.parts??{}).length>0;
  let visible=finish?worn:current;
  function showModel(q=visible,preview=false){
   visible=q;
   caption.textContent=preview?l('APERÇU · NON ÉQUIPÉ','PREVIEW · NOT EQUIPPED'):
    team?(member?.name??L('squadTab')):finish?l('COULEUR PAR DÉFAUT','DEFAULT FINISH'):origin(base)??l('DOTATION DU BORD','SHIP ISSUE');
   feedback.textContent=preview?l('Aperçu seul · le paquetage est conservé','Preview only · gear unchanged'):finish?
    l('Une finition d’armurerie reste prioritaire.','Individual finishes take precedence.'):
    l('Les rôles et pièces modifient le paquetage.','Roles and components change issued gear.');
   title.textContent=finish?paintLabel(q,tr):role&&ownRole&&!preview?l('Équipement personnalisé','Custom kit'):tr(q);
   const desc=q?.details;
   if(finish){
    st.arm(gun,q,service.parts,stage,service.wear);
    meta.replaceChildren(h('small',{},l('Arme de dotation','Service weapon')));
    return;
   }
   let avatar={sex:c.profile.body==='f'?'female':'male',skin:c.profile.tone,hair:c.profile.hair,seed:1};
   let look,parts=w.parts;
   if(armor){
    caption.textContent=l('DOTATION DE MISSION','FIELD ISSUE');
    title.textContent=l('Protection individuelle','Personal armor');
    feedback.textContent=l('Choisir une zone pour inspecter sa plaque.','Select a zone to inspect the plate.');
    look=fieldLook(base.look,w.parts,dress,activeArmor);
    st.wear(look,{...avatar,weapon:state.armed?gun:null,finish:service.finish??w.finish,parts:service.parts,wear:service.wear,hmsEnabled:kitPerks(w).hms},stage,state.focus);
    const line=loadLine(activeArmor,en);
    meta.replaceChildren(h('div',{cls:'gear-load','data-preview-load':''},line));
    return;
   }
   if(team&&member){
    avatar={sex:member.sex,skin:member.skin,hair:member.hair,seed:member.seed??3};
    look=crewLook(q.look,dress.crew[mate]);
   }else if(kit){
    const definition=role?archetypeById(q.id):null;
    parts=slot?{...w.parts,[part]:q.id??undefined}:ownRole&&!preview?w.parts:Object.fromEntries(Object.entries(definition?.parts??{}).filter(([key,id])=>rulesForRole(key,id)));
    const trial=c.inspectArmor(parts);
    const surface={...base.look,...definition?.look},who={...dress,role:preview?definition?.id:dress.role};
    look=slots.has(part)?composeLook(surface,parts,who):fieldLook(surface,parts,who,trial);
    if(slot&&preview)feedback.textContent=equipmentNote(q,part,activeArmor,trial,en)||l('Retour à la dotation.','Restore stock gear.');
   }else look=composeLook(q.look,team?{}:w.parts,preview?{...dress,role:null}:dress);
   st.wear(look,{...avatar,weapon:state.armed?gun:null,finish:service.finish??w.finish,parts:service.parts,wear:service.wear,hmsEnabled:kitPerks({parts}).hms},stage,state.focus);
   const chips=palette(look,h),line=[origin(q),q.cut&&names(q.cut),desc?.wear&&(en?desc.wear:age[desc.wear])].filter(Boolean).join(' · ');
   const active=Object.entries(w.parts??{}).filter(([,id])=>id!=='none').length;
   meta.replaceChildren(h('div',{cls:'bench-rule'},chips,h('b',{},line||tr(base)),h('small',{},active+' '+l('pièces','parts'))),
    ...(q.dFr?[h('div',{cls:'bench-set'},en?q.dEn:q.dFr)]:[]),
    kit?h('div',{cls:'gear-load','data-preview-load':''},loadLine(c.inspectArmor(parts),en)):null);
   if(!kit&&!team)feedback.textContent=l('Apparence seule · voir la dotation dans Protection.','Appearance only · check field gear under Armor.');
  }
  const restore=()=>showModel(finish?worn:current);
  const modes=h('div',{cls:'tabs'},tabs.map(([k,label])=>btn(label,()=>switchTab(k),{cls:k===tab?'sel':'','data-locker-tab':k,'aria-pressed':String(k===tab)})));
  body.replaceChildren(modes);
  if(kit){
   const choices=[['role',L('role')],...KIT_SLOTS.map(q=>[q.id,tr(q)])];
   const picker=h('select',{cls:'issue-cut','data-kit-slot':'','aria-label':L('kitTab')},choices.map(([k,t])=>h('option',{value:k,selected:k===part},t)));
   picker.onchange=()=>{
    state.part=picker.value;
    state.focus=['head','eyes','markHelm','environment'].includes(state.part)?'head':['body','chest','markChest','markBack','strap','paint','jacketCut','armCut'].includes(state.part)?'chest':'full';
    render();body.scrollTop=0;
   };
   body.append(picker);
  }
  if(armor){
   body.append(armorPanel({data:activeArmor,lang,h,btn,req:c.state.wallet.req,selected:state.channel,
    choose:key=>{
     const y=body.scrollTop;state.channel=key;state.focus=armorArea(key);render();body.scrollTop=y;
    },edit:key=>{state.part=key;state.tab='kit';state.focus=armorArea(state.channel);render();body.scrollTop=0;},
    repair:key=>changed(()=>c.serviceArmor(key))}));
  }else if(finish){
   body.append(paintPanel({h,btn,tr,en,c,state:state.paint,applied:w.finish,apply:id=>changed(()=>c.wear('finish',id)),preview:id=>showModel(id,true),restore}));
  }else{
   const cuts=!kit||slots.has(part);
   const choices=[['',l('Toutes séries','All series')],...(cuts?groups.map(k=>[k,names(k)]):[]),['available',l('Disponibles','Unlocked')]];
   const chosen=state.filters[kit?part:tab]??={};
   const list=sampleList({h,btn,l,tr,state:chosen,rows:items,choices,attr:kit?'piece':'outfit',limit:18,
    hint:l('Nom, série, couleur…','Name, series, colour…'),filterHint:L('storesSeries'),
    group:q=>section(q),match:(q,k)=>k==='available'?rules(q):section(q)===k,
    keywords:q=>[q.fr,q.en,q.work,q.cut,q.id,q.cut&&names(q.cut),q.details?.wear,age[q.details?.wear],q.details?.role,q.details?.palette].join(' '),
    preview:q=>showModel(q,true),restore,
    render:q=>{
     const ok=rules(q),on=worn===q.id&&!ownRole;
     const locked=role&&q.parts?Object.entries(q.parts).filter(([k,id])=>!rulesForRole(k,id)).length:0;
     const info=[origin(q),locked&&l('Pièces verrouillées','Locked parts')+' · '+locked,q.details?.wear&&(en?q.details.wear:age[q.details.wear]),!ok&&(kit&&isUnlocked(q,ctx)?L('clash'):unlock(q))].filter(Boolean).join(' · ');
     const use=()=>changed(()=>!kit?c.wear(tab,q.id):slot?c.wearPart(part,q.id):c.wearRole(q.id));
     return btn([q.look?palette(q.look,h):null,h('span',{},tr(q),info?h('small',{},info):null),h('small',{},on?'✓':ok?l('Porter','Wear'):l('Verrou','Locked'))],use,
      {cls:'item'+(on?' sel':''),disabled:!ok||on,[kit?'data-piece':'data-outfit']:q.id??'reset','aria-pressed':String(on)});
    }});
   body.append(list);
  }
  function focus(key){state.focus=key;showModel(visible,visible!==(finish?worn:current));drawTools();}
  function drawTools(){
   controls.replaceChildren(...(finish?[]:[
    ...[['full',l('En pied','Full')],['chest',l('Buste','Torso')],['head',l('Tête','Head')],...(armor?[['back',l('Dos','Back')],['legs',l('Jambes','Legs')]]:[])].map(([k,t])=>btn(t,()=>focus(k),{cls:state.focus===k?'sel':'','data-frame':k})),
    btn(state.armed?l('Ranger l’arme','Stow weapon'):l('Avec l’arme','Show weapon'),()=>{state.armed=!state.armed;focus(state.focus);},{'data-outfit-weapon':''})
   ]));
  }
  drawTools();restore();footer.replaceChildren(feedback);
 }
 let drag=null;
 stage.onpointerdown=e=>{if(e.target!==stage)return;stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];};
 stage.onpointerup=stage.onpointercancel=()=>{drag=null;};
 stage.onpointermove=e=>{if(drag){st.turn((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.012);drag=[e.clientX,e.clientY];}};
 stage.onwheel=e=>{e.preventDefault();st.zoom(-Math.sign(e.deltaY)*.08);};
 stage.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();st.turn(e.key==='ArrowLeft'?-.21:e.key==='ArrowRight'?.21:0,e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0);}};
 stage.append(h('div',{cls:'bench-tools'},btn('↶',()=>st.turn(-.6,0),{'aria-label':l('Tourner','Rotate')}),btn('−',()=>st.zoom(-.12),{'aria-label':l('Éloigner','Zoom out')}),btn('+',()=>st.zoom(.12),{'aria-label':l('Agrandir','Zoom in')})));
 show('dock',screen,side);render();
}
