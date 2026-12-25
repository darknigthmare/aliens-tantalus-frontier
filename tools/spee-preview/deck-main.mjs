import * as T from 'three';
import {createDeckView} from '../../src/spee/rendering/deck-view.mjs';
import {createColonySession} from '../../src/spee/rendering/colony-session.mjs';
const colony=new URLSearchParams(location.search).get('mission')==='silent-colony'?createColonySession():null;
const canvas=document.querySelector('#view'),status=document.querySelector('#status');
let view,frame=0;const keys=new Set(),listeners=[];
function listen(target,type,fn,opts){target.addEventListener(type,fn,opts);listeners.push([target,type,fn,opts]);}
function cleanup(){cancelAnimationFrame(frame);for(const [t,k,f,o] of listeners)t.removeEventListener(k,f,o);view?.dispose();}
try{
 view=createDeckView(T,canvas,colony?.deck,colony);
 const missionPanel=document.createElement('section');
 if(colony){document.querySelector('aside').append(missionPanel);for(const [label,action] of [['Reconnaissance','interact'],['Contact (prototype)','attack'],['Extraction','extract']]){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',()=>{try{const ok=colony[action]();message=ok?'Action effectuée':'Action indisponible ici';}catch(e){message=e.message;}});}}
 let message='',lastHud='';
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
 const resize=()=>view.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
 const toggle=()=>view.session.setMode(view.session.state.mode==='fps'?'tps':'fps');
 const door=()=>{if(Math.abs(view.session.state.marine.z)<=2)view.toggleDoor();};
 const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','v']);
 listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);if(!e.repeat&&k==='e')door();if(!e.repeat&&k==='v')toggle();});
 listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
 listen(window,'resize',resize);listen(document.querySelector('#door'),'click',door);listen(document.querySelector('#mode'),'click',toggle);
 listen(canvas,'click',()=>canvas.requestPointerLock?.());listen(document,'mousemove',e=>{if(document.pointerLockElement===canvas)view.session.turn(-e.movementX*.002);});
 listen(canvas,'webglcontextlost',e=>{e.preventDefault();cleanup();status.textContent='Contexte GPU perdu : rechargez la page.';});
 const has=(...k)=>k.some(x=>keys.has(x));let last=performance.now(),acc=0;
 function loop(now){acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/60){view.session.turn((Number(has('arrowleft'))-Number(has('arrowright')))*.025);view.session.step({forward:Number(has('w','z','arrowup'))-Number(has('s','arrowdown')),side:Number(has('d'))-Number(has('a','q')),jump:has(' '),sprint:has('shift')},1/60);acc-=1/60;}view.render();const s=view.session.state;status.textContent=s.mode.toUpperCase()+' · Porte '+(s.open?'ouverte':'fermée');if(colony){const w=colony.operation.world;updateHud(w);}frame=requestAnimationFrame(loop);}
 resize();frame=requestAnimationFrame(loop);listen(window,'pagehide',cleanup,{once:true});
}catch(e){cleanup();status.textContent='Initialisation impossible : '+e.message;}
