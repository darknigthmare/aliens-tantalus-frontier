import {ORDERS} from '../../src/spee/game/patrol-crew.mjs';
import {POST_PAGES} from '../../src/spee/game/apc-command.mjs';
import {drawPostMap,readMapPoint,projectMap,systemLines,postLabel,callsign,describeMessage,stamp} from '../../src/spee/rendering/apc-command-display.mjs';
import './apc-command.css';

const put=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const selected=(el,on)=>{if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on));};
const cycle=(list,current,dir=1)=>list[(list.indexOf(current)+dir+list.length)%list.length];
const pct=value=>Math.round(value*100)+'%';
const metres=value=>Math.round(value)+' m';

export function createCommandPanel({root,sim,h,btn,keyName,opt,send,menu,pickPost}){
 const {s,post,chart}=sim;
 const l=(fr,en)=>opt.lang==='en'?en:fr,t=k=>postLabel(k,opt.lang);
 const div=(cls,...kids)=>h('div',{cls},...kids);
 const act=(op,data={})=>send('post',{op,...data});
 const key=(action,fn,title)=>btn(title,fn,{'data-post':action});
 const frame=h('section',{cls:'apc-console',hidden:true});root.append(frame);
 const serial=h('b'),objective=h('span'),stampLine=h('time');
 const pages=POST_PAGES.map(page=>key(page,()=>act('page',{page}),t(page)));
 const focus=key('focus',()=>act('focus'),'');
 const station=key('driver',()=>send('seat',0),'');
 const settings=key('menu',menu,'Tab');
 const top=div('apc-head',div('apc-title',serial,objective,stampLine),div('apc-tabs',pages,focus,station,settings));
 const names=[null,...s.crew.map(m=>m.id)];
 const roster=names.map(id=>{
  const name=h('b'),life=h('span'),status=h('small'),bar=h('i');
  const el=btn([name,life,status,bar],()=>{
   if(id&&post.state.selected===id)act('focus');else act('select',{id});
  },{'data-post-id':id??'all'});
  return {el,name,life,status,bar};
 });
 const team=div('apc-roster',roster.map(a=>a.el));team.style.setProperty('--count',roster.length);
 const map=h('canvas',{width:420,height:420,tabIndex:0});
 const reset=key('clear',()=>act('clear'),'');
 const mapTip=h('small'),markInfo=h('strong');
 const mapBox=div('apc-map',map,div('apc-row',markInfo,reset),mapTip);
 map.addEventListener('click',e=>{
  const b=map.getBoundingClientRect();
  act('mark',readMapPoint(sim.body(),(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height));
 });
 const close=key('close',()=>act('page',{page:'bio'}),'×');
 const title=h('b'),data=div('apc-readings'),events=div('apc-log');
 const door=key('door',()=>send('door'),''),lights=key('lights',()=>send('lights'),''),service=key('service',()=>send('service'),'');
 const systems=div('apc-systems',data,div('apc-row',door,lights,service));
 const drawer=h('aside',{cls:'apc-drawer'},div('apc-row',title,close),mapBox,systems,events);
 const selectedInfo=h('strong'),kitInfo=h('span'),note=h('output',{'aria-live':'polite'}),guide=h('small');
 const orders=ORDERS.map(order=>btn(t(order),()=>send('order',order),{'data-post-order':order}));
 const bottom=div('apc-dock',div('apc-telemetry',selectedInfo,kitInfo,note),div('apc-actions',orders),guide);
 frame.append(top,team,drawer,bottom);
 let language='',lastData='',lastLog='',axisAt=0,axisDir='';
 const visible=()=>post.active&&s.camera==='cockpit';
 function channel(view,m,all,p){
  const radio=m?.radio,v=p.vehicle;
  const online=all?p.crew.filter(c=>c.radio.online).length:0;
  const chosen=all?p.selected===null:m.selected;
  selected(view.el,chosen);
  const number=all?'':String(m.i+1).padStart(2,'0')+' ';
  put(view.name,all?l('Escouade','Squad'):number+callsign(m));
  put(view.life,all?online+' / '+p.crew.length+' · '+t('links'):
   radio.online?t(m.order)+' · '+Math.round(m.hp)+' %':t('noSignal'));
  put(view.status,all?t('hull')+' '+pct(v.hp/v.max):radio.online?
   (m.aboard?t(radio.cause):metres(m.range)+' · '+pct(radio.strength)):t(radio.cause));
  view.el.dataset.tone=all?'team':!radio.online?'bad':m.hp<45||radio.strength<.56?'mid':'ok';
  view.bar.style.width=pct(all?v.hp/v.max:radio.online?m.hp/100:0);
 }
 function telemetry(p){
  const m=p.crew[p.index],v=p.vehicle,tag=m?callsign(m):t('crew');
  if(m?.radio.online){
   const life=m.synthetic?'SYN':m.pulse+' BPM · '+m.breathing+' / min';
   put(selectedInfo,tag+' · '+life);
   put(kitInfo,['M41A '+m.rounds+' / '+m.reserve,m.reloading?t('reload'):t(m.radio.cause),Math.round(m.x)+' / '+Math.round(m.z)+' m'].join('   ·   '));
  }else if(m){
   put(selectedInfo,tag+' · '+t(m.radio.cause));
   put(kitInfo,m.last?l('Dernière position','Last position')+' '+Math.round(m.last.x)+' / '+Math.round(m.last.z)+' m · '+stamp(m.last.t):t('noData'));
  }else{
   put(selectedInfo,l('Vidéo','Video')+' '+p.crew.filter(o=>o.radio.video).length+' / '+p.crew.length+'  ·  '+t('contact')+' × '+p.contacts.length);
   put(kitInfo,t('door')+' '+pct(v.door)+'   ·   '+t('fuel')+' '+pct(v.fuel/v.tank)+'   ·   '+t('mount')+' '+v.rounds);
  }
  const msg=p.history.at(-1),recent=s.radio.at(-1);
  const alert=recent&&s.time-recent.t<3&&['dock','stock','stop','access','serviced','impact','busy'].includes(recent.key);
  put(note,alert?t(recent.key):describeMessage(p,msg,opt.lang));
  note.classList.toggle('bad',!!alert&&recent.key!=='serviced'||['nack','lost','empty'].includes(msg?.kind));
  put(guide,'← → '+l('destinataire','recipient')+'     ↑ ↓ '+l('ordre','order')+'     '+l('Entrée','Enter')+' · '+t(p.order)+'     '+keyName('KeyC')+' · '+l('écran','page')+'     '+keyName('KeyZ')+' · '+(p.focus?l('reculer','back'):'zoom')+'     '+keyName('KeyE')+' · '+l('sortir','exit'));
 }
 function side(p){
  drawer.hidden=p.page==='bio';
  if(drawer.hidden)return;
  put(title,t(p.page));
  mapBox.hidden=p.page!=='map';systems.hidden=p.page!=='systems';events.hidden=p.page!=='log';
  if(!mapBox.hidden){
   drawPostMap(map,p,chart.site,opt.lang);
   const v=p.vehicle,m=p.mark;
   put(markInfo,m?l('Repère','Mark')+' · '+metres(Math.hypot(m.x-v.x,m.z-v.z)):l('Choisir un point','Mark a point'));
   put(reset,l('Effacer','Clear'));reset.disabled=!m;
   put(mapTip,l('Touchez la carte ou utilisez le stick gauche. Choisissez Reconnaître ou Couvrir.','Tap the map or move the left stick. Choose Sweep or Cover.'));
  }
  if(!systems.hidden){
   const lines=systemLines(p,opt.lang),sig=JSON.stringify(lines);
   if(sig!==lastData){
    data.replaceChildren(...lines.map(([k,v])=>div('apc-row',h('span',{},k),h('strong',{},String(v)))));
    lastData=sig;
   }
   put(door,t('door'));put(lights,t('lights'));put(service,l('Ravitaillement','Resupply'));
   selected(door,p.vehicle.doorOpen);selected(lights,p.vehicle.lights);
  }
  if(!events.hidden){
   const list=p.history.slice().reverse();
   const sig=opt.lang+JSON.stringify(list);
   if(sig!==lastLog){
    events.replaceChildren(...list.map(a=>h('p',{cls:['nack','lost','empty'].includes(a.kind)?'bad':''},
     h('time',{},stamp(a.t)),describeMessage(p,a,opt.lang))));
    if(!list.length)events.append(h('p',{},t('quiet')));
    lastLog=sig;
   }
  }
 }
 function update(){
  const show=visible();
  if(frame.hidden===show){
   frame.hidden=!show;root.classList.toggle('using-apc',show);
   if(show&&document.pointerLockElement)document.exitPointerLock();
  }
  if(!show)return false;
  const p=post.read();
  if(language!==opt.lang){
   language=opt.lang;frame.setAttribute('aria-label',l('Poste de commandement','Command station'));
   put(station,l('Conduite','Driver'));station.title=l('Reprendre le poste de conduite','Return to driver seat');
   close.setAttribute('aria-label',l('Fermer','Close'));map.setAttribute('aria-label',l('Carte tactique','Tactical map'));
   pages.forEach((b,i)=>put(b,t(POST_PAGES[i])));
   orders.forEach((b,i)=>put(b,t(ORDERS[i])));
  }
  put(serial,(sim.model().base===1?'M577':sim.model().serialLabel)+'   /   '+l('Commandement','Command'));
  put(objective,p.world+'  ·  '+(p.target[language]??p.target.fr)+'  /  '+metres(p.target.range));
  put(stampLine,stamp(p.time));
  put(focus,p.focus?l('Reculer','Back'):'Zoom');selected(focus,p.focus);focus.disabled=!p.crew.length;
  pages.forEach((el,i)=>selected(el,POST_PAGES[i]===p.page));
  roster.forEach((r,i)=>channel(r,p.crew[i-1],!i,p));
  orders.forEach((el,i)=>{selected(el,p.order===ORDERS[i]);el.disabled=!p.crew.length;});
  frame.dataset.page=p.page;
  telemetry(p);side(p);
  return true;
 }
 function input(i,{hit,H}){
  if(!visible())return false;
  const a=post.state;
  if(hit('ArrowLeft')||hit('ArrowRight')||H(14)||H(15)){
   act('select',{id:cycle(names,a.selected,hit('ArrowLeft')||H(14)?-1:1)});return true;
  }
  if(hit('ArrowUp')||hit('ArrowDown')||H(12)||H(13)){
   act('order',{order:cycle(ORDERS,a.order,hit('ArrowUp')||H(12)?-1:1)});return true;
  }
  if(hit('Enter')||hit('NumpadEnter')||H(0)){send('order',a.order);return true;}
  if(hit('KeyZ')||H(10)){act('focus');return true;}
  if(hit('KeyC')||H(3)){act('page',{page:cycle(POST_PAGES,a.page)});return true;}
  if(H(1)||hit('Backspace')){
   if(a.page==='map'&&a.mark)act('clear');else if(a.focus)act('focus');else act('page',{page:'bio'});
   return true;
  }
  if(a.page==='map'){
   const x=Math.sign(Math.abs(i.side)>.51?i.side:0),z=Math.sign(Math.abs(i.forward)>.51?i.forward:0);
   if(!x&&!z)axisDir='';
   else if(axisDir!==x+'/'+z||s.time>=axisAt){
    const v=sim.body(),pt=a.mark?projectMap(v,a.mark):{x:.5,y:.36};
    act('mark',readMapPoint(v,pt.x+x*.024,pt.y-z*.024));
    axisDir=x+'/'+z;axisAt=s.time+.17;
   }
  }
  return false;
 }
 // Capture on the actual canvas, before look / pointer lock. Outside the
 // monitor glass, the ordinary patrol controls stay available.
 const canvas=document.getElementById('view');
 function tap(e){
  if(e.button!==0||!visible()||document.pointerLockElement||!pickPost)return;
  const b=canvas.getBoundingClientRect(),at=pickPost((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
  if(!at)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(at.index===4){
   if(post.state.page==='map')act('mark',readMapPoint(sim.body(),at.u,at.w));
   else act('page',{page:cycle(POST_PAGES,post.state.page)});
  }else if(s.crew[at.index])roster[at.index+1].el.click();
 }
 canvas?.addEventListener('pointerdown',tap,true);
 return {update,input,dispose(){canvas?.removeEventListener('pointerdown',tap,true);}};
}
