import './handset.css';

// Keep compact labels in play and announce the full action to assistive
// technology. The gameplay bindings stay identical to the keyboard/pad.
const controls=[
 ['KeyZ','kGrasp','Saisir','Grab'],['KeyJ','sg_mode','Auto','Auto'],['AltLeft','sg_arm'],
 ['KeyT','kTurret','Tourelle','Sentry'],['Mouse0','kFire'],['KeyM','kTracker','M314','M314'],
 ['KeyE','kUse','Agir','Use'],['KeyR','kReload','Rech.','Reload'],['Mouse2t','kAim','Viser','Aim'],
 ['KeyG','kSecondary','Tir 2','Alt'],['KeyH','kHeal','Soins','Heal'],['KeyQ','kDrag','Tirer','Drag'],
 ['cycle','kWeapon','Arme','Swap'],['KeyCt','kCrouch','Bas','Duck'],['ShiftT','kSprint','Courir','Run'],
 ['KeyX','kOrder','Ordre','Order'],['pause','kPause','Ⅱ','Ⅱ'],['KeyF','kTorch','Lampe','Light'],
 ['Tab','gearTitle','Outils','Gear'],['KeyB','kView','Vue','View'],['Space','kJump','Saut','Jump'],
 ['KeyV','kFlare','Fusée','Flare'],['hands','storesHands','Kit','Kit'],['KeyDigi','kOptic','Zoom','Zoom']
];
const walk=new Set(['cycle','Mouse0','KeyM','KeyR','Mouse2t','KeyG','KeyH','KeyQ','KeyX','KeyF','Tab','KeyV','hands','KeyDigi']);
export function handset({root,h,opt,L,touch,pressed,audio}){
 const all={},held=new Map();
 function stop(e){
  const first=held.get(e.pointerId);
  held.delete(e.pointerId);
  if(first&&![...held.values()].includes(first))touch.held.delete(first);
 }
 for(const [code] of controls){
  const b=h('button',{type:'button','data-control':code,on:{
   pointerdown(e){
    e.preventDefault();audio.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    held.set(e.pointerId,code);pressed.add(code);touch.held.add(code);
   },pointerup:stop,pointercancel:stop,lostpointercapture:stop
  }});
  b.hidden=['AltLeft','KeyJ','KeyT','KeyZ','KeyDigi'].includes(code);
  root.append(b);all[code]=b;
 }
 let locale=null;
 function relabel(){
  locale=opt.lang;
  for(const [code,k,fr,en] of controls){
   const b=all[code];
   b.textContent=(locale==='en'?en:fr)??L(k);
   b.setAttribute('aria-label',L(k));
  }
 }
 function update(mode,op,sticky,grip){
  if(locale!==opt.lang)relabel();
  if(root.dataset.mode!==mode)root.dataset.mode=mode;
  const field=mode==='field',pilot=['orbit','approach','entry','eva'].includes(mode);
  const p=op?.player;
  const visible=(code,show)=>{const b=all[code];if(b.hidden===!!show)b.hidden=!show;};
  for(const code of walk){
   let on=field||pilot;
   if(code==='KeyQ')on=field&&!grip&&(op.body?.s.drag||p.prompt==='revive');
   if(code==='KeyX')on=field&&(op.mates.length||op.fireteam?.skills?.present);
   if(code==='Tab')on=field&&op.armed&&!p.vehicle&&!p.loader;
   if(code==='KeyDigi')on=field&&!op.smartMount&&!!op.optic?.switchable;
   if(code==='hands')on=field&&op.armed&&!p.vehicle&&!p.loader;
   if(code==='KeyG')on=field?!!op.altFire||!!p.vehicle:pilot;
   if(code==='KeyV')on=field&&op.armed&&op.arsenal.state.flares>0;
   if(code==='KeyM')on=field&&op.armed&&!p.vehicle&&!p.loader;
   visible(code,on);
  }
  visible('KeyZ',!!grip);
  for(const [key,on] of [['Mouse2t',sticky.aim],['KeyCt',sticky.crouch],['ShiftT',sticky.sprint],['KeyF',p?.torch]]){
   const b=all[key],v=String(!!on);
   if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v);
  }
  const secondary=op?.altFire?.[locale]??L('kSecondary');
  if(all.KeyG.getAttribute('aria-label')!==secondary)all.KeyG.setAttribute('aria-label',secondary);
 }
 return {relabel,update};
}
