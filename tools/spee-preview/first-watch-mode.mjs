import {CREW} from '../../src/spee/game/crew.mjs';
import {createDispatch} from './first-watch-audio.mjs';
import './first-watch.css';

const put=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
export function createFirstWatchMode({opt,h,audio,ui,hud,touch,release,clearKeys,finish,persist}){
 const tr=(fr,en)=>opt.lang==='en'?en:fr;
 const local=q=>tr(q.fr,q.en);
 const dispatch=createDispatch(audio,opt);
 let film=null,space=false,waiting=false,paused=false,hidden=false;
 let lastSave=-1,previous=null,buttons=[],pad=null,clock=null;
 const button=(id,label,fn)=>h('button',{type:'button',['data-radio-'+id]:'',on:{click:fn}},label);
 const start=button('start','',play),skip=button('skip','',()=>end(true)),hold=button('pause','',pause);
 const eye=button('blink','',blink),signal=h('span',{cls:'radio-signal','aria-hidden':'true'},...
  Array.from({length:9},()=>h('i',{})));
 const title=h('b',{}),message=h('span',{}),banner=h('div',{cls:'radio-call'},title,message);
 const who=h('b',{}),text=h('span',{}),caption=h('div',{cls:'radio-speech',role:'status','aria-live':'polite','aria-atomic':'true'},who,text);
 const controls=h('div',{cls:'radio-controls'},eye,hold,skip);
 const bar=h('i',{}),shutter=h('div',{cls:'radio-eyes','aria-hidden':'true'});
 const stamp=h('div',{cls:'radio-stamp'},banner,signal,start),stage=h('div',{cls:'radio-frame'},shutter,stamp,caption,controls,h('div',{cls:'radio-progress'},bar));
 function hide(){dispatch.stop();ui.replaceChildren();ui.className='';film=null;previous=null;pad=null;buttons=[];}
 function end(skipped){
  if(!film)return;
  const done=film.finish();
  hide();clearKeys();finish(done,skipped);
 }
 function play(){
  if(!film)return;
  audio.unlock();dispatch.prepare();
  if(waiting)audio.ambience('ship');
  waiting=paused=false;
  previous=null;
  render(film.frame);
  hold.focus({preventScroll:true});
 }
 function blink(){
  if(film&&!paused&&film.blink()){
   audio.play('tick');persist();render(film.frame);
  }
 }
 function pause(){
  if(!film||waiting)return;
  if(paused){play();return;}
  paused=true;dispatch.stop();
  if(!space)persist();
  render(film.frame);
 }
 function render(frame){
  const voice=frame.voice,radio=voice&&voice.speaker!=='alden3';
  const speaking=!!voice&&dispatch.current===voice.key;
  const show=voice&&(opt.subs||opt.lang==='en'||!speaking||!opt.volume);
  stage.dataset.place=space?'space':'bay';
  stage.classList.toggle('radio-wait',waiting);
  stage.classList.toggle('radio-held',paused);
  stage.classList.toggle('radio-speaking',!!radio);
  stamp.hidden=!space&&(frame.quick||frame.at>5)||space&&!waiting&&frame.at>7.5;
  put(title,space?tr('Marche d’Ophir','March of Ophir'):'VESTA-6');
  put(message,space?'Kaldor-B   /   '+tr('Juin 2183','June 2183'):tr('Pont B   /   Salle de réveil','Deck B   /   Recovery room'));
  start.hidden=!waiting;hold.hidden=waiting;
  put(hold,paused?tr('Reprendre','Resume'):tr('Pause','Pause'));
  eye.hidden=paused||!frame.canBlink;
  caption.hidden=!show;
  if(show){
   put(who,CREW[voice.speaker].name);put(text,local(voice));
   caption.dataset.side=voice.speaker;
  }
  signal.hidden=!space;
  shutter.hidden=space;
  if(!space)shutter.style.setProperty('--close',String(opt.calm?Math.min(frame.close,.48):frame.close));
  bar.style.width=100*frame.at/frame.duration+'%';
 }
 function poll(){
  const p=navigator.getGamepads?.().find?.(q=>q?.connected&&q.mapping==='standard');
  if(!p){pad=null;buttons=[];return;}
  const now=p.buttons.map(b=>b.pressed);
  const a=pad===p.index&&now[0]&&!buttons[0],b=pad===p.index&&now[1]&&!buttons[1];
  const menu=pad===p.index&&now[9]&&!buttons[9];
  buttons=now;pad=p.index;
  if(b)end(true);
  else if(a||menu){if(waiting||paused)play();else if(a&&film.frame.canBlink)blink();else pause();}
 }
 function change(){
  hidden=document.hidden;
  if(!film)return;
  if(hidden){
   dispatch.stop();
   if(!space)persist();
  }else {previous=null;clock=null;}
 }
 document.addEventListener('visibilitychange',change);
 return {
  dispatch,
  get active(){return !!film;},
  get playing(){return film&&!paused&&!waiting&&!hidden;},
  get waiting(){return waiting;},
  get frame(){return film?.frame??null;},
  start(watch,{invitation=false}={}){
   if(film||!watch?.active)throw Error('Missing or overlapping watch');
   lastSave=-1;previous=null;film=watch;space=film.frame.kind==='hail';
   hidden=document.hidden;waiting=invitation;paused=false;
   put(start,tr('Écouter la transmission','Play transmission'));put(skip,tr('Passer','Skip'));
   put(eye,tr('Cligner des yeux','Blink'));
   clearKeys();release();hud.classList.remove('on');touch.classList.remove('on');
   ui.replaceChildren(stage);ui.className='on watch';render(film.frame);
   if(waiting)start.focus({preventScroll:true});else play();
  },
  clear(){dispatch.stop();if(film)hide();},
  key(e){
   if(!film)return false;
   if(e.code==='Tab')return true;
   if(e.code==='Escape'){e.preventDefault();if(!e.repeat)end(true);return true;}
   if(e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space'||e.code==='KeyE'||e.code==='KeyP'){
    e.preventDefault();if(e.repeat)return true;
    if(document.activeElement===skip&&e.code!=='KeyP'){end(true);return true;}
    if(waiting||paused)play();else if(film.frame.canBlink&&e.code!=='KeyP')blink();else pause();
   }
   return true;
  },
  step(dt){
   poll();
   if(!film||hidden||waiting||paused)return;
   if(!previous)clock=dispatch.program(film.frame);
   const at=clock?.();
   const delta=at!=null?Math.max(0,at-film.frame.at):previous?dt:0;
   if(clock&&at==null){clock=null;dispatch.stop();}
   const f=film.step(Math.min(60,delta));
   if(f.done){end(false);return;}
   if(!space){
    if(previous?.cover===0&&f.cover>0)audio.play('pod');
    if(previous?.cover<1&&f.cover===1)audio.play('door');
    if(f.kind==='wake'&&Math.floor(f.at)!==lastSave){lastSave=Math.floor(f.at);persist();}
   }
   if(f.voice&&f.voice?.key!==previous?.voice?.key&&f.voice.speaker!=='alden3')audio.play('radio');
   previous=f;render(f);
  }
 };
}
