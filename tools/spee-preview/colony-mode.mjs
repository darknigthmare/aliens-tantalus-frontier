// V220 — The words and the sounds of working Solstice by hand. Rules: src/spee/game/colony-yard.mjs. Picture: src/spee/rendering/settlement-view.mjs.
import {stationWords,stationReason} from './facility-words.mjs';
import {openYard,yardFacts,yardWork,createYardHand,heldPiece,turnHand} from '../../src/spee/game/colony-yard.mjs';
import {getStructureProfile} from '../../src/spee/core/citybuilder-catalog.mjs';
import {structureName} from '../../src/spee/game/text.mjs';
const SYNTH=['Orrin','Tamsin'];
export function createColonyMode({G,L,opt,look,say,audio,persist,cut,reenter,keyName,clock,h}){
 const en=()=>opt.lang==='en',career=()=>G.career,name=q=>en()?q.en:q.fr,hand=G.hand??=createYardHand();let yard=null,seen=new Map(),pumped=false,since=0;
 const facts=fx=>fx?yardFacts(career(),yard,hand,fx,G.walker.player):{state:'none',can:false,why:'bare'},pieceName=q=>q.room?name(q.name):structureName(q.profile,opt.lang),bName=b=>structureName(getStructureProfile(b.profileId),opt.lang),why=w=>L('cb_y_'+w);
 const cost=q=>q.room?`${q.panels} ${L('cb_panels')}`:`${q.credits} ${L('credits_')}`,lineName=l=>L('cb_l_'+l.kind);
 const plate=key=>{
  const c=career(),v=yard.view,y=c.yard.state;
  if(key==='town'){const l=c.colonyLife(),b=v.budget;return {tone:l.strike||v.crisis?'no':'go',lines:[[l.strike?L('strike'):v.crisis?L('cb_alert'):L('council'),.12,'b',clock(l.hour)],[L('cb_settlers'),.088,null,`${v.settlers} / ${b.housing}`],[L('cb_food'),.088,v.food<v.settlers?'ask':null,`${v.food} / ${v.settlers}`],[L('cb_l_power'),.088,b.energy<0?'no':null,`${b.energy>0?'+':''}${b.energy}`],[L('cb_guard'),.088,null,v.defense.toFixed(1)],[L('cb_ground'),.088,null,`${y.terra.toFixed(1)} %`],[L('grievance'),.088,l.grievance>60?'no':'dim',`${l.grievance} / 100`]]};}
  if(key==='people'){const l=c.colonyLife().citizens;return {tone:'go',lines:[[L('families'),.115,'b'],...l.slice(0,6).map(q=>[q.name,.088,'dim',L('j_'+q.role)])]};}
  if(key==='rack')return {tone:'ask',top:.0,lines:[[L('cb_rack'),.6,'b']]};
  if(key==='stock')return {tone:'go',top:.02,lines:[[[['panel','cb_panelT'],['metal','cb_metal'],['ore','cb_ore'],['food','cb_food']].map(([k,t])=>`${L(t)} ${y.stock[k]}`).join('     '),.5,'b',`/ ${v.yard.space}`]]};
  if(key==='staff'){const fx=G.walker?.player.device,q=heldPiece(c,hand),s=fx?.act[0]==='spot'?facts(fx):null;return {tone:!s?'ask':s.can?'go':'no',top:.03,lines:[[pieceName(q),.17,'b'],[cost(q),.15,null,`${q.w}×${q.d}`],[s?s.can?L('cb_ready'):why(s.why):L('cb_point'),.14,s&&!s.can?'no':'dim']]};}
  if(!key)return null;const q=facts(key),[act,id]=key.act;
  if(act==='facility'&&key.entry){
   const text=stationWords(q,en());
   return {tone:q.can?'go':q.why==='worked'?'ask':'no',top:.04,lines:[[text.code,.26,'b',text.style],[text.title,.35,'b']]};
  }
  switch(act){
   case'facility':return stationWords(q,en()).plate;
   case'council':return {tone:q.can?'ask':'dim',top:.08,lines:[[L(id),.55,'b']]};case'wait':return {tone:'ask',top:.08,lines:[[L('waitSix'),.55,'b']]};
   case'tool':return {tone:'ask',top:.08,lines:[[L('cb_t_'+id),.52,'b']]};case'crate':return {tone:'ask',top:.08,lines:[[L('cb_crate'),.52,'b']]};
   case'press':return {tone:q.can?'go':'ask',top:.08,lines:[[L('cb_press'),.5,'b','2 → 1']]};case'unload':return {tone:q.can?'go':'ask',top:.08,lines:[[L('cb_unload'),.5,'b']]};
   case'hire':return {tone:q.can?'go':'ask',top:.05,lines:[[name(q.helper),.3,'b'],[`${q.helper.credits} ${L('credits_')} + ${q.units} ${L('cb_'+(q.good==='panel'?'panels':q.good))}`,.24,'dim']]};
   case'service':return {tone:q.wear>=100?'no':q.wear>60?'ask':'go',top:.05,lines:[[name(q.helper),.3,'b',`${Math.round(100-q.wear)} %`]],bar:1-q.wear/100};
   case'panel':return {tone:q.state==='mend'?'no':q.state==='on'?'go':'ask',top:.04,lines:[[bName(q.building).split(' (')[0],.24,'b'],[q.state==='starved'?`${L('cb_cut')} : ${L('cb_l_'+q.lone)}`:L('cb_s_'+q.state),.22,'dim']]};
  }return null;
 };
 const verb=fx=>{
  const q=facts(fx),[act,id]=fx.act,w=q.why&&act!=='facility'?` — ${why(q.why)}`:'';
  switch(act){
   case'facility':return stationWords(q,en()).verb;
   case'council':return L(id)+w;case'wait':return L('waitSix');case'tool':return `${L(q.state==='back'?'cb_hang':'cb_take')} ${L('cb_t_'+id).toLowerCase()}`+w;
   case'crate':return L(q.state==='back'?'cb_putback':'cb_lift')+w;case'press':return L('cb_press')+w;case'unload':return L('cb_unload')+w;case'hire':return `${L('cb_hire')} ${name(q.helper).toLowerCase()}`+w;case'service':return q.why==='sound'?`${name(q.helper)} — ${Math.round(100-q.wear)} %`:`${L('cb_service')} ${name(q.helper).toLowerCase()} (1 ${L('cb_metal').toLowerCase()})`+w;
   case'panel':return q.state==='mend'?`${L('cb_mend')} ${bName(q.building)} (2 ${L('cb_panels')})`+w:`${L(q.state==='off'?'cb_on':'cb_off')} ${bName(q.building)}`;
   case'works':{const n=bName(q.building);return q.state==='done'?n:q.state==='drop'?L('cb_drop')+w:q.can?`${L('cb_bolt')} ${n} (${q.loose})`:`${n} — ${Math.floor(q.progress*100)} %${q.left?`, ${q.left} ${L('cb_wanted')}`:''}`;}
   case'line':return `${L(q.state==='open'||q.state==='broken'?'cb_shut':'cb_open')} ${lineName(q.line)}${q.state==='broken'?` — ${L('cb_broken')}`:q.state==='mend'?` — ${L('cb_unmended')}`:''}`;
   case'leak':return `${L('cb_patch')} ${lineName(q.line)}`+w;case'tend':return L('cb_tend')+w;
   case'spot':return q.state==='level'?L('cb_level')+w:q.state==='bare'?why('bare'):q.state==='raze'?q.why?why(q.why):`${L('cb_raze')} ${q.room?name(q.name).toLowerCase():bName(q.building)}${q.back?` (+${q.back} ${L('cb_panels')})`:''}`:`${L('cb_plant')} ${pieceName(q.piece)}${q.why?w:` (${cost(q.piece)})`}`;
  }return '';
 };
 const SOUND={operated:'done_terminal',taken:'reload',stowed:'thud',lifted:'thud',dropped:'thud',bolted:'done_seam',placed:'done_case',levelled:'thud',razed:'done_case',council:'done_lever',pressed:'done_lever',unloaded:'thud',hired:'done_terminal',serviced:'done_case',mended:'done_seam',switched:'done_breaker',turned:'done_wheel',patched:'done_seam',tended:'ok'};
 return {
  hand,verb,facts,get yard(){return yard;},
  // Called once the ground exists and before anything is drawn.
  open(site){yard=openYard(site,career());seen=new Map(Object.entries(career().yard.state.faults));return yard;},
  view(){return {yard,hand,plate,facts,career:career()};},
  attach(walker){yard.bind(walker.nav,walker.npcs);const k=G.yardKeep;G.yardKeep=null;if(k){Object.assign(walker.player,{x:k.x,z:k.z,yaw:k.yaw});look.yaw=k.yaw;}this.crew();},
  crew(){const w=G.walker,was=w.npcs.length;career().yard.state.helpers.filter(q=>q.kind==='synth').forEach((q,i)=>{const id='syn-'+q.id;if(w.npcs.some(p=>p.id===id))return;const b=yard.props.berths[3+i],x=b.x-1.6,z=b.z;w.npcs.push({id,look:41+i*3,name:SYNTH[i%2],job:'maintenance_synth',child:false,sex:i%2?'female':'male',routine:'work_shift',x,z,home:{x,z},y:0,yaw:-Math.PI/2,moving:0,wait:3+i*4,goal:null,field:null,i:w.npcs.length,talking:0});});if(w.npcs.length!==was)yard.bind(w.nav,w.npcs);},
  step(dt,i){
   const w=G.walker,p=w.player;p.y=yard.site.ground(p.x,p.z);for(const q of w.npcs)q.y=yard.site.ground(q.x,q.z);yard.step(dt,p);since+=dt;if(since>.4){since=0;yard.sync();}
   if(hand.tool==='staff'){const k=i.reload?'piece':i.grenade?'family':i.turret||i.cycle?'kit':null;if(k){turnHand(career(),hand,k);audio.play('panel');}}
   const pump=yard.pumping();if(pump&&!pumped)audio.play('done_wheel');pumped=pump;spotAim(p);
  },
  work(fx){
   const p=G.walker.player;if(G.epi&&['council','wait','facility'].includes(fx.act[0])){audio.play('refuse',fx);return;}
   const r=yardWork(career(),yard,hand,fx,p);if(!r.ok){audio.play('refuse',fx);if(r.reason)say(null,fx.act[0]==='facility'?stationReason(en(),r.reason):L('cb_y_'+r.reason)||L('refused'),2);return;}
   audio.play(SOUND[r.did]??'ok',fx);
   if(r.did==='operated'){
    const words=stationWords(r.facts,en());
    const result=r.units?'+'+r.units+' '+L('cb_'+({alloy:'metal',ore:'ore',food:'food'})[r.good]):words.result;
    say(words.title,result||L('sent'),3.5);
   }
   if(r.did==='wait'){G.yardKeep={x:p.x,z:p.z,yaw:look.yaw};const had=Object.keys(career().yard.state.faults).length;career().waitColony(6);persist();cut(()=>{reenter();if(Object.keys(career().yard.state.faults).length>had)say(null,L('cb_fault'),4);});return;}
   if(r.did==='council')say(null,L('sent'),2.5);if(r.did==='razed'&&r.panels)say(null,`+${r.panels} ${L('cb_panels')}`,2.5);if(r.did==='unloaded')say(null,`+${r.units} ${L('cb_'+({alloy:'metal',ore:'ore',food:'food'})[r.good])}`,2.5);if(r.did==='bolted'&&r.done)say(null,`${bName(r.facts.building)} — ${L('cb_finished')}`,3);if(r.did==='placed'&&r.facts.piece.profile)say(null,L('cb_started'),3);
   yard.sync(true);if(r.did==='hired')this.crew();persist();
  },
  hud(put){
   const q=hand.tool==='staff'?heldPiece(career(),hand):null,y=career().yard.state;
   const tool=hand.tool&&hand.tool!=='crate';put('vit',tool?['y',y.stock.panel,y.stock.metal,opt.lang].join():'',()=>tool?[h('div',{cls:'row sp'},h('span',{},L('cb_panelT')),h('b',{},String(y.stock.panel))),h('div',{cls:'row sp'},h('span',{},L('cb_metal')),h('b',{},String(y.stock.metal)))]:null);
   put('gun',q?['s',hand.family,hand.piece,hand.kit,opt.lang,opt.layout].join():'',()=>q?[h('b',{},pieceName(q)),h('div',{},cost(q)),h('div',{},h('small',{},`${keyName('KeyR')} ${L('m_piece')} · ${keyName('KeyG')} ${L('m_family')}${q.kit?` · ${keyName('KeyT')} ${L('m_kit')}`:''}`))]:null);put('sqd','',()=>null);
  }
 };
 function spotAim(p){yard.aim(p,hand);}
}
