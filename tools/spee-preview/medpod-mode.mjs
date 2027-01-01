import {POD_KEYS} from '../../src/spee/game/medpod.mjs';
import {podWords} from '../../src/spee/rendering/medpod-screen.mjs';

// No extra floating sheet. A screen reader can follow the labels and triage
// results without needing access to WebGL textures.
export function createMedPodMode({G,canvas,hud,look,opt,release,clearKeys,audio,persist,hide,say,L}){
 const controller=()=>G.mode==='hub'?G.walker?.pods:null;
 const live=()=>!!controller()?.active&&!G.panel;
 const readout=document.createElement('output');
 readout.setAttribute('aria-live','polite');readout.id='medpod-live';
 readout.style.cssText='position:fixed;inset:0 auto auto 0;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;pointer-events:none';
 document.body.append(readout);
 const hints=document.getElementById('touch');
 let was=false,last='',age=0;
 function press(k,pad=false){
  const o=controller();if(!o?.active)return;
  const action=k==='select'?POD_KEYS[o.active.selected]:k;
  const r=o.press(k);if(!r.ok){audio.play('refuse');return;}
  G.view?.podView?.feedback(action,pad);
 }
 function key(e){
  if(!live()||e.metaKey||e.altKey||e.ctrlKey)return false;
  e.preventDefault();if(e.repeat)return true;
  const k=({Enter:'apply',NumpadEnter:'apply',KeyE:'select',Space:'select',Escape:'release',KeyB:'view',KeyP:'feed',
   ArrowLeft:'prev',ArrowRight:'next',ArrowUp:'prev',ArrowDown:'next'})[e.code];
  if(k)press(k);
  return true;
 }
 function controllerKey(H){
  if(!live())return false;
  const index=[0,1,2,3,9,12,13,14,15].find(H);
  if(index!==undefined)press(({0:'select',1:'release',2:'feed',3:'view',9:'apply',12:'prev',13:'next',14:'prev',15:'next'})[index],true);
  return true;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!live())return;
  e.preventDefault();e.stopImmediatePropagation();audio.unlock();
  const r=canvas.getBoundingClientRect();
  const key=G.view.podView?.pick((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
  if(e.button===2)press('release');else if(key)press(key);
 },true);
 function close(){
  if(!was)return;
  was=false;age=0;last=readout.textContent='';clearKeys();audio.setMuffle(false);
 }
 function sync(dt=0){
  const o=controller(),s=o?.active;
  if(!o)return;
  let save=false;
  for(const e of o.drain()){
   const sound=({enter:'pod',close:'door',scan:'work_probe',diagnosis:'done_probe',treat:'buckle',report:'ok',trip:'alarm',
    power:'panel',isolated:'refuse',open:'door',leave:'step',view:'tick',select:'tick',done:'plate'})[e.what];
   if(sound)audio.play(sound);
   if(e.what!=='select')save=true;
  }
  age+=dt;
  if(save||s&&age>=2){age=0;persist();}
  if(!s){
   if(was){
    const p=G.walker.player;
    look.yaw=p.yaw;look.pitch=p.pitch;
    close();hide();
    if(o.chart.isolated)say('Marceau',L('sv_sealed'),4);
   }
   return;
  }
  if(!was){
   was=true;clearKeys();hud.classList.remove('on');hints.classList.remove('on');
   G.say=null;G.focus=null;G.report=null;release();
  }
  audio.setMuffle(s.cover>.8&&!s.external);
  if(s.phase==='scan'&&!o.stopped())audio.play('work_probe');
  if(s.phase==='treat'&&!o.stopped())audio.play('work_case');
  const sig=[s.id,s.phase,s.selected,s.external,s.aux,s.off,opt.lang,o.stopped()].join('/');
  if(sig!==last){
   const w=podWords(o,opt.lang==='en'),q=o.chart;
   const body=s.scanned?[q.health+' %',q.heart+' BPM',...q.zones.map(z=>L(z.zone)+' '+z.integrity+' %')]:[];
   last=sig;readout.textContent=[w.header,w.note,...body,w.buttons[s.selected],...w.buttons].join('. ');
  }
 }
 function begin(fx){
  const r=controller()?.begin(fx.id,G.walker.player);
  if(!r?.ok){audio.play('refuse');say(null,L('w_busy'),3);return;}
  sync();
 }
 return {get live(){return live();},key,controller:controllerKey,sync,close,begin};
}
