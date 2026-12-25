import * as T from 'three';
import {createDeckView,createSixSectorDeckView} from '../../src/spee/rendering/deck-view.mjs';
import {createColonySession,createSilentColonySixSectorSession} from '../../src/spee/rendering/colony-session.mjs';
const params=new URLSearchParams(location.search),missionParam=params.get('mission');
const isSixSector=missionParam==='silent-colony-6';
const saveKey=isSixSector?'uscm.spee.silent-colony-6.checkpoint.v2':'uscm.spee.silent-colony.checkpoint.v1';
let resumeError='',colony=null,sixColony=null;
if(missionParam==='silent-colony'){
 if(params.get('resume')==='1'){
  try{const raw=localStorage.getItem(saveKey);if(!raw||raw.length>3*1024*1024)throw Error('Checkpoint absent ou trop volumineux');colony=createColonySession(JSON.parse(raw));}
  catch(e){resumeError='Reprise impossible : '+e.message+' — nouvelle session temporaire, sauvegarde conservée.';}
 }
 colony??=createColonySession();
}else if(isSixSector){
 if(params.get('resume')==='1'){
  try{const raw=localStorage.getItem(saveKey);if(!raw||raw.length>3*1024*1024)throw Error('Checkpoint 6 secteurs absent ou trop volumineux');sixColony=createSilentColonySixSectorSession(JSON.parse(raw));}
  catch(e){resumeError='Reprise impossible : '+e.message+' — nouvelle session temporaire, sauvegarde conservée.';}
 }
 sixColony??=createSilentColonySixSectorSession();
}
const activeColony=sixColony??colony;
const canvas=document.querySelector('#view'),status=document.querySelector('#status');
let view,frame=0;const keys=new Set(),listeners=[];
function listen(target,type,fn,opts){target.addEventListener(type,fn,opts);listeners.push([target,type,fn,opts]);}
function cleanup(){cancelAnimationFrame(frame);for(const [t,k,f,o] of listeners)t.removeEventListener(k,f,o);view?.dispose();}
try{
 view=sixColony?createSixSectorDeckView(T,canvas,sixColony):createDeckView(T,canvas,colony?.deck,colony);
 const missionPanel=document.createElement('section');
 let message=resumeError,lastHud='';
 if(colony){
  document.querySelector('aside').append(missionPanel);
  for(const [label,action] of [['Reconnaissance','interact'],['Contact (prototype)','attack'],['Extraction','extract']]){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',()=>{try{const ok=colony[action]();message=ok?'Action effectuée':'Action indisponible ici';}catch(e){message=e.message;}});}
 }
 if(sixColony){
  document.querySelector('aside').append(missionPanel);
  const actions=[
   ['Torche (F)',()=>{const on=sixColony.toggleTorch();message='Torche : '+(on?'ON':'OFF');}],
   ['Souder porte (G)',()=>{const r=sixColony.weldNearbyDoor();message=r.ok?'Porte soudée ('+r.portalId+' '+Math.round(r.integrity)+'%)':'Soudure : '+(r.reason||'échec');}],
   ['Découper soudure',()=>{const r=sixColony.cutNearbyDoor();message=r.ok?'Soudure découpée ('+r.portalId+')':'Découpe : '+(r.reason||'aucune soudure');}],
   ['Terminal (T)',()=>{const r=sixColony.useNearestTerminal();message=r.ok?'Terminal activé : '+r.terminalId:'Aucun terminal alimenté proche';}],
   ['Lance-flammes (R)',()=>{const r=sixColony.fireFlamethrower();message=r.ok?'M240 actif · Traqueur -> '+r.stalkerMode:'Carburant épuisé';}],
   ['Météo (Clair/Acide/EMP)',()=>{const kinds=['clear','acid_rain','emp_storm'];const next=kinds[(kinds.indexOf(sixColony.state.environment.kind)+1)%kinds.length];sixColony.setEnvironment(next,0.8);message='Environnement : '+next;}]
  ];
  for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',fn);}
 }
 if(activeColony){
  const save=document.createElement('button');save.textContent='Sauvegarder';missionPanel.append(save);
  listen(save,'click',()=>{try{if(localStorage.getItem(saveKey)!==null&&!confirm('Remplacer le checkpoint Silent Colony existant ?'))return;const raw=JSON.stringify(activeColony.checkpoint());if(raw.length>3*1024*1024)throw Error('Checkpoint trop volumineux');localStorage.setItem(saveKey,raw);message='Checkpoint enregistré';}catch(e){message='Sauvegarde impossible : '+e.message;}});
  const baseHref=isSixSector?'./deck.html?mission=silent-colony-6':'./deck.html?mission=silent-colony';
  for(const [label,href] of [['Reprendre',baseHref+'&resume=1'],['Nouvelle mission',baseHref]]){const link=document.createElement('a');link.textContent=label;link.href=href;missionPanel.append(link);}
 }
 const hud=document.querySelector('#mission-hud'),trackerEl=document.querySelector('#motion-tracker');
 if(activeColony)hud.hidden=false;
 if(sixColony){hud.querySelector('h2').textContent='Silent Colony — 6 secteurs (S1–S6)';trackerEl.hidden=false;}
 function updateHud(w){
  if(sixColony){
   const s=sixColony.state,tr=s.tracker;
   const trText=tr.jammed?'M314 : BROUILLAGE EMP (portée '+tr.rangeM+'m)':tr.silent?'M314 : SILENCE (immobile ou absent)':'M314 : BIP '+tr.nearestM+'m · '+tr.pingIntervalMs+'ms ('+tr.contacts.length+' écho'+(tr.contacts.length>1?'s':'')+')';
   const key=JSON.stringify([s.sector,w.phase,w.mission.objectives,s.gear.ammoLoaded,s.gear.ammoReserve,Math.round(s.gear.torchBattery),Math.round(s.gear.welderFuel),s.gear.torchOn,s.stalker.mode,s.environment.kind,Math.round(s.tension*100),trText,message]);
   if(key===lastHud)return;lastHud=key;
   document.querySelector('#mission-phase').textContent='Secteur '+s.sector+' · Phase : '+w.phase+' · '+message;
   trackerEl.textContent=trText+'\nENV : '+s.environment.kind+' · IA Traqueur : '+s.stalker.mode+' · Tension : '+Math.round(s.tension*100)+'%';
   document.querySelector('#mission-objectives').replaceChildren(...w.mission.objectives.map(o=>{const li=document.createElement('li');li.textContent=({survey:'Reconnaissance S5',contact:'Contact S5'}[o.id]||o.id)+' : '+o.status;return li;}));
   document.querySelector('#mission-equipment').textContent='Munitions : '+s.gear.ammoLoaded+'/'+s.gear.ammoReserve+' · M240 : '+Math.round(s.gear.flamethrowerFuel)+'% · Torche : '+(s.gear.torchOn?'ON ':'OFF ')+Math.round(s.gear.torchBattery)+'% · Soudeuse : '+Math.round(s.gear.welderFuel)+'% · EVA : '+Math.round(s.gear.suitIntegrity)+'%';
   document.querySelector('#mission-contact').textContent='Conduit S1<->S4 (Allongé) · Portes soudées : '+Object.keys(s.gear.doorSeals).length+' · Journal S2 : '+(s.adminLogRead?'lu':'non lu');
   return;
  }
  const key=JSON.stringify([w.phase,w.mission.objectives,w.weapon.loaded,w.weapon.reserve,w.contact.health,message]);
  if(key===lastHud)return;lastHud=key;
  document.querySelector('#mission-phase').textContent='Phase : '+w.phase+' · '+message;
  document.querySelector('#mission-objectives').replaceChildren(...w.mission.objectives.map(o=>{const li=document.createElement('li');li.textContent=({survey:'Reconnaissance',contact:'Contact'}[o.id]||o.id)+' : '+o.status;return li;}));
  document.querySelector('#mission-equipment').textContent='Équipement expérimental : '+w.weapon.loaded+' / '+w.weapon.reserve;
  document.querySelector('#mission-contact').textContent='Contact (état prototype) : '+w.contact.health+' %';
 }
 const lightingButton=document.createElement('button');lightingButton.textContent='Éclairage : normal';document.querySelector('aside').append(lightingButton);
 listen(lightingButton,'click',()=>{const modes=['normal','emergency','dark'];const mode=modes[(modes.indexOf(view.lighting)+1)%modes.length];view.setLighting(mode);lightingButton.textContent='Éclairage : '+({normal:'normal',emergency:'secours',dark:'panne'}[mode]);});
 const circuitButtons=sixColony?[['a','Circuit A (S1/S2)'],['b','Circuit B (S3/S4)'],['c','Circuit C (S5/S6)']]:[['a','Arrivée'],['b','Maintenance']];
 for(const [id,label] of circuitButtons){const b=document.createElement('button');const refresh=()=>{b.textContent=label+' : '+(view.power.circuits[id]?'ON':'OFF');};refresh();document.querySelector('aside').append(b);listen(b,'click',()=>{view.setSectorPower(id,!view.power.circuits[id]);refresh();lightingButton.textContent='Éclairage : '+view.lighting;});listen(lightingButton,'click',refresh);}
 const resize=()=>view.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
 const toggle=()=>view.session.setMode(view.session.state.mode==='fps'?'tps':'fps');
 const door=()=>{if(sixColony){const r=view.toggleDoor();message=r?.accepted?'Porte actionnée':'Porte : '+(r?.reason||'hors portée');}else if(Math.abs(view.session.state.marine.z)<=2)view.toggleDoor();};
 const posture=()=>{const modes=['standing','crouched','prone'];const next=modes[(modes.indexOf(view.session.state.posture)+1)%modes.length];view.session.setPosture(next);};
 const postureButton=document.createElement('button');postureButton.textContent='Posture (C)';document.querySelector('aside').append(postureButton);listen(postureButton,'click',posture);
 const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','v','c','f','g','t','r']);
 listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);if(!e.repeat&&k==='e')door();if(!e.repeat&&k==='v')toggle();if(!e.repeat&&k==='c')posture();if(!e.repeat&&sixColony&&k==='f'){const on=sixColony.toggleTorch();message='Torche : '+(on?'ON':'OFF');}if(!e.repeat&&sixColony&&k==='g'){const r=sixColony.weldNearbyDoor();message=r.ok?'Porte soudée':'Soudure : '+(r.reason||'échec');}if(!e.repeat&&sixColony&&k==='t'){const r=sixColony.useNearestTerminal();message=r.ok?'Terminal : '+r.terminalId:'Aucun terminal proche';}if(!e.repeat&&sixColony&&k==='r'){const r=sixColony.fireFlamethrower();message=r.ok?'M240 -> '+r.stalkerMode:'Carburant épuisé';}});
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
 function loop(now){acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/60){view.session.turn((Number(has('arrowleft'))-Number(has('arrowright')))*.025);view.session.look((Number(has('look-up'))-Number(has('look-down')))*.025);view.session.step({forward:Number(has('w','z','arrowup'))-Number(has('s','arrowdown')),side:Number(has('d'))-Number(has('a','q')),jump:has(' '),sprint:has('shift')},1/60);acc-=1/60;}view.render();const s=view.session.state;status.textContent=s.mode.toUpperCase()+' · '+({standing:'Debout',crouched:'Accroupi',prone:'Allongé'}[s.posture]||'')+(sixColony?' · Secteur '+s.sector:' · Porte '+(s.open?'ouverte':'fermée'));if(activeColony){const w=activeColony.operation.world;updateHud(w);}frame=requestAnimationFrame(loop);}
 resize();frame=requestAnimationFrame(loop);listen(window,'pagehide',cleanup,{once:true});
}catch(e){cleanup();status.textContent='Initialisation impossible : '+e.message;}

