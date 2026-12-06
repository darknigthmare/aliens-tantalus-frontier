/* Local accessibility and verified save writes. No network and no game-state mutation. */
(function(root){'use strict';
const ACTIONS=[
 ['left','Left','Movement','ArrowLeft',['ArrowLeft','KeyA','KeyQ']],
 ['right','Right','Movement','ArrowRight',['ArrowRight','KeyD']],
 ['up','Towards the back','Movement','ArrowUp',['ArrowUp','KeyW','KeyZ']],
 ['down','Towards the foreground','Movement','ArrowDown',['ArrowDown','KeyS']],
 ['run','Run','Movement','ShiftLeft',['ShiftLeft','ShiftRight']],
 ['crouch','Crouch','Movement','KeyC',['KeyC']],
 ['dodge','Dodge','Movement','ControlLeft',['ControlLeft','ControlRight']],
 ['use','Interact / selected tool','Field','KeyE',['KeyE']],
 ['focus','Empathy','Field','Space',['Space']],
 ['repair','Repair a stretcher','Field','KeyK',['KeyK']],
 ['shutter','Operate a bulkhead','Field','KeyG',['KeyG']],
 ['lamp','Lamp','Field','KeyL',['KeyL']],
 ['tracker','Tracker','Field','KeyT',['KeyT']],
 ['sensor','Place / pick up a sensor','Field','KeyP',['KeyP']],
 ['reload','Reload','Equipment','KeyR',['KeyR']],
 ['pistol','Pistol','Equipment','Digit1',['Digit1']],
 ['foam','Foam','Equipment','Digit2',['Digit2']],
 ['flame','Flamethrower','Equipment','Digit3',['Digit3']],
 ['decoy','Throw a decoy','Equipment','KeyF',['KeyF']],
 ['heal','Use a heal','Equipment','KeyH',['KeyH']],
 ['filter','Replace the filter','Equipment','KeyX',['KeyX']],
 ['companion','Call back / stop Manning','Team','KeyV',['KeyV']],
 ['rally','Manning\'s position at the crosshair','Team','KeyY',['KeyY']],
 ['fireMode','Manning\'s fire discipline','Team','KeyN',['KeyN']],
 ['convoy','Stop / restart with the convoy','Team','KeyB',['KeyB']],
 ['wheel','Tactical wheel','Menus','KeyO',['KeyO']],
 ['map','Map','Menus','Tab',['Tab']],
 ['codex','Files','Menus','KeyJ',['KeyJ']],
 ['inventory','Equipment','Menus','KeyI',['KeyI']],
 ['journal','Field log','Menus','KeyU',['KeyU']],
 ['presentation','Change presentation','Menus','F6',['F6']]
].map(([id,label,group,code,keys])=>Object.freeze({id,label,group,code,keys:Object.freeze(keys)}));
const clone=x=>JSON.parse(JSON.stringify(x));
const legalCode=c=>typeof c==='string'&&/^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|Tab|Shift(Left|Right)|Control(Left|Right)|F[6-9]|F10|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Numpad[0-9])$/.test(c);
function labelCode(c){return ({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Space',Tab:'Tab',ShiftLeft:'L Shift',ShiftRight:'R Shift',ControlLeft:'L Ctrl',ControlRight:'R Ctrl',Backquote:'`',Minus:'−',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'})[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Numpad ');}
class Bindings{
 constructor(saved){this.reset();if(saved)this.load(saved);}
 reset(){this.map=Object.fromEntries(ACTIONS.map(a=>[a.id,[...a.keys]]));this.names={};}
 load(saved){
  if(!saved||saved.version!==1||!saved.map||typeof saved.map!=='object')return false;
  const map={},used=new Set(),names={};
  for(const a of ACTIONS){const arr=saved.map[a.id];if(!Array.isArray(arr)||arr.length<1||arr.length>3)return false;
   for(const c of arr){if(!legalCode(c)||used.has(c))return false;used.add(c);}
   map[a.id]=arr.slice();
  }
  if(Object.keys(saved.map).length!==ACTIONS.length)return false;
  if(saved.names&&typeof saved.names==='object')for(const [k,v]of Object.entries(saved.names))if(used.has(k)&&typeof v==='string'&&v.length<=24&&!/[\x00-\x1f<>]/.test(v))names[k]=v;
  this.map=map;this.names=names;return true;
 }
 export(){return {version:1,map:clone(this.map),names:{...this.names}};}
 action(code){return ACTIONS.find(a=>this.map[a.id].includes(code))||null;}
 canonical(code){return this.action(code)?.code||null;}
 assign(id,code,label=''){
  const a=ACTIONS.find(a=>a.id===id);if(!a||!legalCode(code))return {ok:false,message:'Key reserved for the browser or menus. Choose a letter, a digit or an allowed key.'};
  const other=this.action(code);if(other&&other.id!==id)return {ok:false,message:'This key is already assigned to “ '+other.label+' ”. Choose another key.'};
  const old=this.map[id];this.map[id]=[code];for(const c of old)delete this.names[c];
  if(typeof label==='string'&&label.trim()&&label.length<=24&&!/[\x00-\x1f<>]/.test(label))this.names[code]=label.length===1?label.toUpperCase():label;
  return {ok:true};
 }
 label(id){return (this.map[id]||[]).map(c=>this.names[c]||labelCode(c)).join(' / ');}
 primary(id){return this.map[id]?.map(c=>this.names[c]||labelCode(c))[0]||'?';}
}
class Keyboard{
 constructor(bindings){this.bindings=bindings;this.pressed=new Map();this.suppressed=new Set();}
 press(raw){if(this.suppressed.has(raw))return null;const canonical=this.bindings.canonical(raw);if(canonical)this.pressed.set(raw,canonical);return canonical;}
 release(raw){this.pressed.delete(raw);this.suppressed.delete(raw);}
 has(code){return [...this.pressed.values()].includes(code);}
 rearm(){for(const k of this.pressed.keys())this.suppressed.add(k);this.pressed.clear();}
 suppress(raw){this.pressed.delete(raw);this.suppressed.add(raw);}
}
class SaveVault{
 constructor(storage,key,validate){this.storage=typeof storage==='function'?storage:()=>storage;this.key=key;this.backupKey=key+'.last-valid';this.validate=validate;this.last={ok:false,message:'No write made in this session.'};}
 valid(raw){if(typeof raw!=='string'||raw.length>2000000)return false;try{return this.validate(raw)===true;}catch(e){return false;}}
 primary(){try{return this.storage().getItem(this.key);}catch(e){return null;}}
 inspect(){try{const s=this.storage(),p=s.getItem(this.key),b=s.getItem(this.backupKey);return {available:true,current:this.valid(p),backup:this.valid(b),currentPresent:p!==null,backupPresent:b!==null,raw:p,backupRaw:b};}catch(e){return {available:false,current:false,backup:false,raw:null,backupRaw:null};}}
 write(raw){
  const fail=message=>(this.last={ok:false,message});
  if(!this.valid(raw))return fail('State refused: no save file has been replaced.');
  try{
   const s=this.storage(),old=s.getItem(this.key);
   const oldValid=this.valid(old),backup=s.getItem(this.backupKey);
   if(old===raw&&this.valid(backup))return this.last={ok:true,message:'Local copy reread and valid.',unchanged:true};
   const protectedCopy=oldValid?old:this.valid(backup)?backup:raw;
   if(backup!==protectedCopy){s.setItem(this.backupKey,protectedCopy);if(s.getItem(this.backupKey)!==protectedCopy)return fail('Backup copy not verified. The current write was cancelled.');}
   s.setItem(this.key,raw);
   if(s.getItem(this.key)!==raw)return fail('Local write not confirmed. The backup copy remains available; export your game.');
   return this.last={ok:true,message:'Local copy reread and valid.',unchanged:false};
  }catch(e){return fail('Storage unavailable or full. Export the game; copies already valid aren\'t erased.');}
 }
}
const API={ACTIONS,Bindings,Keyboard,SaveVault,legalCode,labelCode};if(typeof module!=='undefined'&&module.exports)module.exports=API;root.SoSSupport=API;
})(typeof globalThis!=='undefined'?globalThis:this);
