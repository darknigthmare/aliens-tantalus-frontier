import * as T from 'three';
import {createDeckView} from '../../src/spee/rendering/deck-view.mjs';
import {createColonySession} from '../../src/spee/rendering/colony-session.mjs';
const params=new URLSearchParams(location.search),saveKey='uscm.spee.silent-colony.checkpoint.v1';
let resumeError='',colony=null;
if(params.get('mission')==='silent-colony'){
 if(params.get('resume')==='1'){
  try{const raw=localStorage.getItem(saveKey);if(!raw||raw.length>3*1024*1024)throw Error('Checkpoint absent ou trop volumineux');colony=createColonySession(JSON.parse(raw));}
  catch(e){resumeError='Reprise impossible : '+e.message+' — nouvelle session temporaire, sauvegarde conservée.';}
 }
 colony??=createColonySession();
}
const canvas=document.querySelector('#view'),status=document.querySelector('#status');
let view,frame=0;const keys=new Set(),listeners=[];
function listen(target,type,fn,opts){target.addEventListener(type,fn,opts);listeners.push([target,type,fn,opts]);}
function cleanup(){cancelAnimationFrame(frame);for(const [t,k,f,o] of listeners)t.removeEventListener(k,f,o);view?.dispose();}
try{
 view=createDeckView(T,canvas,colony?.deck,colony);
 const missionPanel=document.createElement('section');
 if(colony){document.querySelector('aside').append(missionPanel);for(const [label,action] of [['Reconnaissance','interact'],['Contact (prototype)','attack'],['Extraction','extract']]){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',()=>{try{const ok=colony[action]();message=ok?'Action effectuée':'Action indisponible ici';}catch(e){message=e.message;}});}}
 let message=resumeError,lastHud='';
 if(colony){
  const save=document.createElement('button');save.textContent='Sauvegarder';missionPanel.append(save);
  listen(save,'click',()=>{try{if(localStorage.getItem(saveKey)!==null&&!confirm('Remplacer le checkpoint Silent Colony existant ?'))return;const raw=JSON.stringify(colony.checkpoint());if(raw.length>3*1024*1024)throw Error('Checkpoint trop volumineux');localStorage.setItem(saveKey,raw);message='Checkpoint enregistré';}catch(e){message='Sauvegarde impossible : '+e.message;}});
  for(const [label,href] of [['Reprendre','./deck.html?mission=silent-colony&resume=1'],['Nouvelle mission','./deck.html?mission=silent-colony']]){const link=document.createElement('a');link.textContent=label;link.href=href;missionPanel.append(link);}
 }
 const hud=document.querySelector('#mission-hud');
 if(colony)hud.hidden=false;
 function updateHud(w){
  const key=JSON.stringify([w.phase,w.mission.objectives,w.weapon.loaded,w.weapon.reserve,w.contact.health,message]);
  if(key===lastHud)return;lastHud=key;
  document.querySelector('#mission-phase').textContent='Phase : '+w.phase+' · '+message;
  document.querySelector('#mission-objectives').replaceChildren(...w.mission.objectives.map(o=>{const li=document.createElement('li');li.textContent=({survey:'Reconnaissance',contact:'Contact'}[o.id]||o.id)+' : '+o.status;return li;}));
  document.querySelector('#mission-equipment').textContent='Équipement expérimental : '+w.weapon.loaded+' / '+w.weapon.reserve;
  document.querySelector('#mission-contact').textContent='Contact (état prototype) : '+w.contact.health+' %';
 }
 const lightingButton=document.createElement('button');lightingButton.textContent='Éclairage : normal';document.querySelector('aside').append(lightingButton);
 listen(lightingButton,'click',()=>{const modes=['normal','emergency','dark'];const mode=modes[(modes.indexOf(view.lighting)+1)%modes.length];view.setLighting(mode);lightingButton.textContent='Éclairage : '+({normal:'normal',emergency:'secours',dark:'panne'}[mode]);});
 for(const [id,label] of [['a','Arrivée'],['b','Maintenance']]){const b=document.createElement('button');const refresh=()=>{b.textContent=label+' : '+(view.power.circuits[id]?'ON':'OFF');};refresh();document.querySelector('aside').append(b);listen(b,'click',()=>{view.setSectorPower(id,!view.power.circuits[id]);refresh();lightingButton.textContent='Éclairage : '+view.lighting;});listen(lightingButton,'click',refresh);}
 const resize=()=>view.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
 const toggle=()=>view.session.setMode(view.session.state.mode==='fps'?'tps':'fps');
 const door=()=>{if(Math.abs(view.session.state.marine.z)<=2)view.toggleDoor();};
 const posture=()=>{const modes=['standing','crouched','prone'];const next=modes[(modes.indexOf(view.session.state.posture)+1)%modes.length];view.session.setPosture(next);};
 const postureButton=document.createElement('button');postureButton.textContent='Posture (C)';document.querySelector('aside').append(postureButton);listen(postureButton,'click',posture);
 const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','v','c']);
 listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);if(!e.repeat&&k==='e')door();if(!e.repeat&&k==='v')toggle();if(!e.repeat&&k==='c')posture();});
 listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
 listen(window,'resize',resize);listen(document.querySelector('#door'),'click',door);listen(document.querySelector('#mode'),'click',toggle);
 listen(canvas,'click',()=>canvas.requestPointerLock?.());listen(document,'mousemove',e=>{if(document.pointerLockElement===canvas){view.session.turn(-e.movementX*.002);view.session.look(-e.movementY*.002);}});
 listen(canvas,'webglcontextlost',e=>{e.preventDefault();cleanup();status.textContent='Contexte GPU perdu : rechargez la page.';});
 const touchKeys=new Set(),touch=document.createElement('section');
 touch.setAttribute('aria-label','Commandes tactiles');touch.style.cssText='position:fixed;bottom:12px;right:12px;display:grid;grid-template-columns:repeat(3, minmax(48px,1fr));gap:4px;touch-action:none;z-index:5';
 if(matchMedia('(pointer:coarse)').matches){
  document.body.append(touch);
  for(const [label,key] of [['Tourner gauche','arrowleft'],['Avancer','w'],['Tourner droite','arrowright'],['Gauche','a'],['Reculer','s'],['Droite','d'],['Saut',' '],['Course','shift'],['Regarder haut','look-up'],['Regarder bas','look-down']]){
   const b=document.createElement('button');b.textContent=label;b.style.touchAction='none';touch.append(b);
   const release=()=>touchKeys.delete(key);
   listen(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.add(key);});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(b,event,release);
  }
  listen(window,'blur',()=>touchKeys.clear());listen(document,'visibilitychange',()=>{if(document.hidden)touchKeys.clear();});
 }
 const has=(...k)=>k.some(x=>keys.has(x)||touchKeys.has(x));let last=performance.now(),acc=0;
 function loop(now){acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/60){view.session.turn((Number(has('arrowleft'))-Number(has('arrowright')))*.025);view.session.look((Number(has('look-up'))-Number(has('look-down')))*.025);view.session.step({forward:Number(has('w','z','arrowup'))-Number(has('s','arrowdown')),side:Number(has('d'))-Number(has('a','q')),jump:has(' '),sprint:has('shift')},1/60);acc-=1/60;}view.render();const s=view.session.state;status.textContent=s.mode.toUpperCase()+' · '+({standing:'Debout',crouched:'Accroupi',prone:'Allongé'}[s.posture]||'')+' · Porte '+(s.open?'ouverte':'fermée');if(colony){const w=colony.operation.world;updateHud(w);}frame=requestAnimationFrame(loop);}
 resize();frame=requestAnimationFrame(loop);listen(window,'pagehide',cleanup,{once:true});
}catch(e){cleanup();status.textContent='Initialisation impossible : '+e.message;}
