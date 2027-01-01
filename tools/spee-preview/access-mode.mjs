import {KEY_ORDER} from '../../src/spee/game/access-control.mjs';
import {nearestGrip} from '../../src/spee/game/bulkheads.mjs';
import './access.css';

// Aiming, keyboard and gamepad all press the same in-world switch. The small
// companion strip contains only instructions, an exit and the plug-in tool.
export function createAccessMode({G,canvas,opt,h,release,clearKeys,audio,persist,keyName,touchDevice,L,say}){
 const context=()=>G.mode==='field'?G.op:G.mode==='hub'?G.walker:null;
 const current=()=>context()?.access;
 const live=()=>!G.panel&&!!current()?.active;
 const tr=(a,b)=>opt.lang==='en'?b:a;
 const hint=h('span',{id:'pad-hint'}),status=h('output',{'aria-live':'polite'});
 const button=key=>h('button',{type:'button','data-pad':key,on:{click:e=>{audio.unlock();press(key);e.target.blur();}}});
 const back=button('cancel'),service=button('opener');
 const strip=h('section',{id:'access-strip',hidden:true},hint,service,back,status);
 document.body.append(strip);
 let was=null,pad=false,last='',holding=false;
 function press(k){current()?.press(k);}
 function move(delta){
  const c=current()?.active;
  if(!c)return;
  const col=c.selected%3,row=Math.floor(c.selected/3);
  c.selected=Math.abs(delta)===3?((row+4+delta/3)%4)*3+col:row*3+(col+3+delta)%3;
  audio.play('tick');
 }
 function select(){const s=current()?.active?.selected;if(s!==undefined)press(KEY_ORDER[s]);}
 function key(e){
  if(!live()||e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return false;
  if(['Space','Enter'].includes(e.code)&&strip.contains(e.target))return false;
  e.preventDefault();if(e.repeat)return true;
  pad=false;
  const code=e.code,dir={ArrowUp:-3,ArrowDown:3,ArrowRight:1,ArrowLeft:-1}[code];
  if(dir)move(dir);
  else if(/^(Digit|Numpad)\d$/.test(code))press(code.at(-1));
  else if(['Backspace','Delete'].includes(code))press('erase');
  else if(['Enter','NumpadEnter'].includes(code))press('accept');
  else if(['Space','KeyE'].includes(code))select();
  else if(code==='KeyO')press('opener');
  else if(code==='Escape')press('cancel');
  return true;
 }
 function controller(H){
  if(!live())return false;
  const k=[0,1,2,3,9,12,13,14,15].find(H);
  if(k!==undefined){
   pad=true;
   if(k===0)select();
   else if(k<12)press(({1:'cancel',2:'erase',3:'opener',9:'accept'})[k]);
   else move([-3,3,-1,1][k-12]);
  }
  return true;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!live())return;
  e.preventDefault();e.stopImmediatePropagation();audio.unlock();pad=false;
  const r=canvas.getBoundingClientRect();
  const k=G.view?.panels?.pick((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
  if(e.button===2)press('erase');else if(k)press(k);
 },true);
 function sound(e){
  const n=e.type==='grip'?e.what==='blocked'?'refuse':e.what==='scrape'?'work_wheel':'door':
   ['incompatible','spent','denied','sealed','dark'].includes(e.what)?'refuse':
   e.what==='locked'?'alarm':e.what==='accepted'?'ok':e.what==='tap'?'work_keypad':
   e.what==='plug'?'reload':e.what==='release'?e.id?.startsWith('door/')?'door':null:'panel';
  if(n)audio.play(n,e);
 }
 function aboard(){
  if(!G.walker?.access)return;
  let save=false;
  const w=G.walker,car=w.lift;
  if(car?.running&&Math.hypot(w.player.x,w.player.z+3)<7)audio.play('liftMotor',car.s.v);
  for(const e of w.systems.drain()){
   if(e.type==='airlock'){
    const effect=({handle:'tick',closeIn:'door',seal:'panel',vent:'hissing',fill:'hissing',openOut:'door',closeOut:'door',
     openIn:'door',rest:'ok',wear:'buckle',practice:'buckle',stow:'plate',online:'ok',emergency:'alarm',
     vacuum:'done_lever',power:'alarm',low:'alarm',obstruction:'refuse',reject:'refuse'})[e.what];
    if(effect)audio.play(effect,e);
    if(['practice','wear','vacuum','obstruction','low'].includes(e.what))say(null,L('lock_'+e.what),3.7);
    if(e.what==='power'||e.what==='emergency')say(null,L('lock_emergency'),4);
    if(e.what==='rest')say(null,L('lock_resume'),2.1);
    if(e.what==='reject')say(null,L(({suit:'lock_missing',power:'lock_emergency',sealed:'sv_sealed'})[e.reason]??'lock_busy'),3);
    if(e.what!=='handle')save=true;
    continue;
   }
   if(e.type==='lift'){
    const effect=({button:'panel',locked:'door',run:'lift',closing:'door',opening:'door',level:'liftStop',arrival:'liftChime',
     stop:'alarm',brake:'liftStop',online:'ok',reset:'panel',jam:'refuse'})[e.what];
    if(effect&&(e.deck===G.deck||car.s.rider)&&Math.hypot(w.player.x,w.player.z+3)<12)audio.play(effect,e);
    if(e.what==='jam')say(null,L('lift_obstacle'),1.8);
    if(e.what==='arrival'&&e.deck===G.deck)say(null,L('deck'+G.deck),1.9);
    if(e.what==='stop')say(null,L('lift_power'),3);
    save=true;continue;
   }
   sound(e);
   if(['linked','denied','locked','release','disconnect','latch'].includes(e.what))save=true;
  }
  const seal=w.airlock;
  if(seal?.s.suited){
   audio.play('breath',seal.s.oxygen<20);audio.setMuffle(seal.s.p<76);
   if(seal.on()&&(seal.s.phase==='vent'||seal.s.phase==='fill'))audio.play('hissing', {x:-11.3,z:0});
  }
  if(holding&&!G.walker.player.grip)save=true;
  holding=!!G.walker.player.grip;
  if(save)persist();
 }
 function close(){
  if(was)clearKeys();
  strip.hidden=true;was=null;last='';holding=false;
  document.body.classList.remove('pad-active');
 }
 function sync(){
  const c=live()&&current().active;
  if(!c){if(was)close();return;}
  if(c!==was){
   was=c;clearKeys();release();strip.hidden=false;
   document.body.classList.add('pad-active');document.getElementById('stick').style.display='none';
  }
  const k=c.pad,sig=[opt.lang,c.id,k.notice,k.lock|0,c.mode,c.selected,c.entry,pad].join('/');
  if(sig===last)return;
  last=sig;
  const connect=c.mode==='sequence';
  const action=connect?tr('Reproduire le signal','Match the signal'):c.mode==='plug'?tr('Connexion…','Connecting…'):
   c.mode==='verifying'?tr('Contrôle…','Checking…'):c.mode==='accepted'?tr('Accès accordé','Access granted'):
   k.lock?tr('Attendre le déblocage','Wait for reset'):tr('Saisir le code de la carte','Enter the card code');
  hint.textContent=action+(touchDevice?'':pad?tr('  ·  ✚ / A   X effacer','  ·  ✚ / A   X erase'):
   connect?'  ·  1–9':tr('  ·  0–9   ⌫   Entrée','  ·  0–9   ⌫   Enter'));
  back.textContent=(touchDevice?'':pad?'B  ':tr('Échap  ','Esc  '))+tr('Quitter','Exit');
  service.hidden=!k.coupler||c.mode!=='entry';
  service.textContent=(touchDevice?'':pad?'Y  ':'O  ')+'Door Opener  ×'+current().charge;
  const data=connect?k.sequence.join(' '):k.number.split('').join(' ');
  status.textContent=k.label+' · '+data+' · '+c.entry.split('').join(' ')+' · '+KEY_ORDER[c.selected];
 }
 function grip(prompt){
  const q=context(),p=q?.player;
  if(!q?.access||q.access.active||!p||!p.grip&&prompt&&G.focus?.type!=='grip')return null;
  const point=p.grip??nearestGrip(q.site.doors,p)?.point;
  if(!point)return null;
  const push=touchDevice?tr('levier ↑ ↓','stick ↑ ↓'):keyName('KeyW')+' / '+keyName('KeyS');
  return {point,text:(p.grip?.blocked?L('p_jammed'):L('p_grip'))+'  ·  '+push,progress:p.grip?.open??0};
 }
 return {get live(){return live();},sync,close,sound,key,controller,grip,aboard};
}
