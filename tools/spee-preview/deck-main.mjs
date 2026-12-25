import * as T from 'three';
import {createDeckView,createSixSectorDeckView,createVesta6HubView} from '../../src/spee/rendering/deck-view.mjs';
import {createColonyBuilderView} from '../../src/spee/rendering/colony-builder-view.mjs';
import {createDiegeticAudioSynth} from '../../src/spee/rendering/audio-synth.mjs';
import {createColonySession,createSilentColonySixSectorSession} from '../../src/spee/rendering/colony-session.mjs';
import {VESTA6_DECKS,createVesta6HubSession} from '../../src/spee/core/hub-vesta6.mjs';
import {createFranchiseHomageAtlas} from '../../src/spee/core/galaxy.mjs';
import {generateDistressMission,advanceDistressPhase} from '../../src/spee/core/quests.mjs';
import {CITYBUILDER_STRUCTURES_V167,COLONY_KITS,createColonyGrid,placeColonyStructure,colonyResourceBudget,getStructureProfile} from '../../src/spee/core/citybuilder-catalog.mjs';

const params=new URLSearchParams(location.search);
const missionParam=params.get('mission'),modeParam=params.get('mode');
const canvas=document.querySelector('#view'),status=document.querySelector('#status'),aside=document.querySelector('aside');
const hud=document.querySelector('#mission-hud'),trackerEl=document.querySelector('#motion-tracker');
const keys=new Set(),listeners=[];
let frame=0,activeView=null;
const synth=createDiegeticAudioSynth();
function listen(target,type,fn,opts){target.addEventListener(type,fn,opts);listeners.push([target,type,fn,opts]);}
function cleanup(){cancelAnimationFrame(frame);for(const [t,k,f,o] of listeners)t.removeEventListener(k,f,o);activeView?.dispose?.();synth.dispose();}
listen(canvas,'webglcontextlost',e=>{e.preventDefault();cleanup();status.textContent='Contexte GPU perdu : rechargez la page.';});
listen(window,'pagehide',cleanup,{once:true});

function addAudioToggle(container){
 const b=document.createElement('button');
 const refresh=()=>{b.textContent='Son diégétique : '+(synth.enabled?'ON':'OFF');};
 refresh();container.append(b);
 listen(b,'click',()=>{synth.setEnabled(!synth.enabled);refresh();if(synth.enabled)synth.playDoorHydraulics(true);});
}

try{
 // MODE A: 4-Deck Modular Hub VESTA-6 + Physical Homage Star Map + 4-Phase Distress Mission Launcher
 if(missionParam==='hub-vesta6'){
  const saveKey='uscm.spee.hub-vesta6.checkpoint.v1';
  let hub=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Checkpoint Hub absent');hub=createVesta6HubSession(JSON.parse(raw));}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  hub??=createVesta6HubSession();
  let distressSeed=2179,distress=generateDistressMission(distressSeed);
  const atlas=[...createFranchiseHomageAtlas(2179).values()];
  activeView=createVesta6HubView(T,canvas,hub);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='USCM Hub VESTA-6 — 4 Ponts & Table Stellaire';
  const panel=document.createElement('section');aside.append(panel);
  addAudioToggle(panel);
  for(const d of VESTA6_DECKS){
   const b=document.createElement('button');b.textContent='Pont '+d;panel.append(b);
   listen(b,'click',()=>{const r=hub.travelToDeck(d,{useLadder:!hub.state.network.circuits['deck-d']});message='Pont '+r.deck+' ('+r.method+')';synth.playDoorHydraulics(true);});
  }
  const prepBtn=document.createElement('button');prepBtn.textContent='Préparer kit Armurerie (Pont C)';panel.append(prepBtn);
  listen(prepBtn,'click',()=>{if(hub.state.deck!=='C')hub.travelToDeck('C');const r=hub.interactStation('armory-m41a');message=r.ok?'Kit armurerie prêt pour drop UD-4L':'Échec : '+r.reason;});
  const evaBtn=document.createElement('button');evaBtn.textContent='Tester Interlock Sas EVA (Pont D)';panel.append(evaBtn);
  listen(evaBtn,'click',()=>{hub.requestPortal('eva-inner',true);hub.tick(1);const blk=hub.requestPortal('eva-outer',true);synth.setEvaFilter(blk.accepted);message='Interlock EVA vérifié : outer='+(blk.reason||'ok');});
  const nextSig=document.createElement('button');nextSig.textContent='Scanner signal détresse';panel.append(nextSig);
  listen(nextSig,'click',()=>{distressSeed+=17;distress=generateDistressMission(distressSeed);message='Nouveau signal : '+distress.id+' ('+distress.worldId+')';});
  const launchBtn=document.createElement('a');launchBtn.textContent='Accepter & Descente orbitale UD-4L';panel.append(launchBtn);
  const syncLaunch=()=>{launchBtn.href='./deck.html?mission=silent-colony-6&distress='+distress.seed;};
  syncLaunch();
  listen(nextSig,'click',syncLaunch);
  const saveBtn=document.createElement('button');saveBtn.textContent='Sauvegarder Hub';panel.append(saveBtn);
  listen(saveBtn,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(hub.checkpoint()));message='Checkpoint Hub enregistré';});
  const resLink=document.createElement('a');resLink.textContent='Reprendre Hub';resLink.href='./deck.html?mission=hub-vesta6&resume=1';panel.append(resLink);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let last=performance.now(),lastHud='';
  function hubLoop(now){
   const dt=Math.min(.05,(now-last)/1000);last=now;
   activeView.turn((Number(keys.has('arrowleft'))-Number(keys.has('arrowright')))*dt*2);
   activeView.move(Number(keys.has('w')||keys.has('z')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),Number(keys.has('d'))-Number(keys.has('a')||keys.has('q')),dt);
   activeView.render();
   const s=hub.state;
   status.textContent='HUB VESTA-6 · Pont '+s.deck+' · Éclairage '+s.lighting[s.deck]+(s.readyForDrop?' · PRÊT DROP':'');
   const key=JSON.stringify([s.deck,s.stationsVisited,s.readyForDrop,distress.id,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Pont '+s.deck+' · Stations : '+s.stations.join(', ')+' · '+message;
    trackerEl.textContent='SIGNAL DÉTRESSE ['+distress.phase+'] : '+distress.worldId+' ('+distress.hazard+')\nMenace : '+distress.threatLabel+' · Objectif : '+distress.objective.label+'\nLieux hommage physiques ('+atlas.length+' systèmes réels, hors fil rouge) :\n'+atlas.map(a=>'• '+a.starSystem+' ['+a.cell.join(',')+'] ('+a.eraRange.join('–')+')').join('\n');
    document.querySelector('#mission-equipment').textContent='Marche d\'Ophir (fil rouge) : OR-11..OR-41 · Kit Drop : '+(s.readyForDrop?'PRÊT':'En attente Pont C');
    document.querySelector('#mission-contact').textContent='Ascenseur : Pont '+s.elevatorDeck+' · Stations visitées : '+s.stationsVisited.length;
   }
   frame=requestAnimationFrame(hubLoop);
  }
  frame=requestAnimationFrame(hubLoop);
 }
 // MODE B: Interactive 3D RTS <-> FPS City Builder (5m x 5m, 65 V167 structures, 3 Alien kits)
 else if(modeParam==='colony-builder'){
  const saveKey='uscm.spee.colony-builder.checkpoint.v1';
  let colony=null,message='';
  if(params.get('resume')==='1'){
   try{const raw=localStorage.getItem(saveKey);if(!raw)throw Error('Plan colonie absent');colony=JSON.parse(raw);}
   catch(e){message='Reprise impossible : '+e.message;}
  }
  if(!colony){
   colony=createColonyGrid('ophir-solstice-1',{tier:4,civilCredits:12000});
   colony=placeColonyStructure(colony,{instanceId:'gen-init',profileId:'CB-SUP-01',kit:'wy',gx:0,gz:0});
   colony=placeColonyStructure(colony,{instanceId:'hab-init',profileId:'CB-HAB-01',kit:'frontier',gx:4,gz:0});
  }
  activeView=createColonyBuilderView(T,canvas,()=>colony);
  hud.hidden=false;trackerEl.hidden=false;
  hud.querySelector('h2').textContent='City Builder 5 m × 5 m — 65 structures (V167/V174)';
  const panel=document.createElement('section');aside.append(panel);
  const structSel=document.createElement('select');structSel.setAttribute('aria-label','Bâtiment');
  for(const st of CITYBUILDER_STRUCTURES_V167){const o=document.createElement('option');o.value=st.id;o.textContent=st.id+' · '+st.name+' (P'+st.tier+', '+st.widthM+'×'+st.depthM+'m)';structSel.append(o);}
  const kitSel=document.createElement('select');kitSel.setAttribute('aria-label','Kit architectural');
  for(const k of Object.values(COLONY_KITS)){const o=document.createElement('option');o.value=k.id;o.textContent=k.name;kitSel.append(o);}
  panel.append(structSel,kitSel);
  let nextSlot=0;
  const placeBtn=document.createElement('button');placeBtn.textContent='Poser bâtiment (5m)';panel.append(placeBtn);
  listen(placeBtn,'click',()=>{
   const p=getStructureProfile(structSel.value);
   if(p.tier>colony.tier)colony={...colony,tier:p.tier};
   let placed=false;
   for(let attempt=0;attempt<40&&!placed;attempt++){
    const idx=nextSlot+attempt,gx=(idx%6)*5-8,gz=Math.floor(idx/6)*5;
    try{colony=placeColonyStructure(colony,{instanceId:'b-'+(colony.structures.length+1),profileId:p.id,kit:kitSel.value,gx,gz});nextSlot=idx+1;placed=true;message='Posé : '+p.name+' ['+kitSel.value+']';}
    catch(e){if(!e.message.includes('occupied')){message='Placement refusé : '+e.message;break;}}
   }
  });
  const camBtn=document.createElement('button');camBtn.textContent='Descendre en FPS';panel.append(camBtn);
  listen(camBtn,'click',()=>{const m=activeView.setCameraMode(activeView.cameraMode==='rts'?'fps':'rts');camBtn.textContent=m==='rts'?'Descendre en FPS':'Retour Vue RTS';message='Caméra : '+m.toUpperCase();});
  const saveBtn=document.createElement('button');saveBtn.textContent='Sauvegarder Colonie';panel.append(saveBtn);
  listen(saveBtn,'click',()=>{localStorage.setItem(saveKey,JSON.stringify(colony));message='Colonie enregistrée';});
  const resLink=document.createElement('a');resLink.textContent='Reprendre Colonie';resLink.href='./deck.html?mode=colony-builder&resume=1';panel.append(resLink);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement||e.target instanceof HTMLSelectElement)return;e.preventDefault();keys.add(k);});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  const resize=()=>activeView.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  listen(window,'resize',resize);resize();
  let last=performance.now(),lastHud='';
  function builderLoop(now){
   const dt=Math.min(.05,(now-last)/1000);last=now;
   activeView.step({forward:Number(keys.has('w')||keys.has('z')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),side:Number(keys.has('d'))-Number(keys.has('a')||keys.has('q')),turn:Number(keys.has('arrowleft'))-Number(keys.has('arrowright'))},dt);
   activeView.render();
   const b=colonyResourceBudget(colony);
   status.textContent='CITY BUILDER · '+activeView.cameraMode.toUpperCase()+' · '+colony.structures.length+' bât. · Crédits : '+colony.civilCredits;
   const key=JSON.stringify([colony.structures.length,colony.civilCredits,activeView.cameraMode,b,message]);
   if(key!==lastHud){
    lastHud=key;
    document.querySelector('#mission-phase').textContent='Palier P'+colony.tier+' · Grille 5 m · '+CITYBUILDER_STRUCTURES_V167.length+' modèles · '+message;
    trackerEl.textContent='FLUX : E '+b.energy+' | O2 '+b.oxygen+' | H2O '+b.water+' | TH '+b.thermal+' | NET '+b.network+'\nLogements : '+b.housing+' · Maintenance : '+b.maintenanceIndex+' · Viable : '+(b.viable?'OUI':'DÉFICIT');
    document.querySelector('#mission-equipment').textContent='Structures posées : '+colony.structures.map(s=>s.profileId+'('+s.kit+')').join(', ');
    document.querySelector('#mission-contact').textContent='Caméra active : '+activeView.cameraMode.toUpperCase()+' (ZQSD/Flèches)';
   }
   frame=requestAnimationFrame(builderLoop);
  }
  frame=requestAnimationFrame(builderLoop);
 }
 // MODE C: Training Deck, Silent Colony (classic), or Silent Colony 6-sector (+ optional dynamic distress seed)
 else{
  const isSixSector=missionParam==='silent-colony-6';
  const distressParam=params.get('distress');
  const distressSeed=distressParam!==null&&Number.isSafeInteger(Number(distressParam))?Number(distressParam):null;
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
   sixColony??=createSilentColonySixSectorSession(null,{distressSeed});
  }
  const activeColony=sixColony??colony;
  const view=sixColony?createSixSectorDeckView(T,canvas,sixColony):createDeckView(T,canvas,colony?.deck,colony);
  activeView=view;
  const missionPanel=document.createElement('section');
  let message=resumeError,lastHud='',lastPingAt=0;
  if(colony){
   aside.append(missionPanel);
   for(const [label,action] of [['Reconnaissance','interact'],['Contact (prototype)','attack'],['Extraction','extract']]){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',()=>{try{const ok=colony[action]();message=ok?'Action effectuée':'Action indisponible ici';}catch(e){message=e.message;}});}
  }
  if(sixColony){
   aside.append(missionPanel);
   addAudioToggle(missionPanel);
   const actions=[
    ['Torche (F)',()=>{const on=sixColony.toggleTorch();message='Torche : '+(on?'ON':'OFF');}],
    ['Souder porte (G)',()=>{const r=sixColony.weldNearbyDoor();if(r.ok)synth.playWelderArc();message=r.ok?'Porte soudée ('+r.portalId+' '+Math.round(r.integrity)+'%)':'Soudure : '+(r.reason||'échec');}],
    ['Découper soudure',()=>{const r=sixColony.cutNearbyDoor();if(r.ok)synth.playWelderArc();message=r.ok?'Soudure découpée ('+r.portalId+')':'Découpe : '+(r.reason||'aucune soudure');}],
    ['Poser tourelle UA 571-C (U)',()=>{const r=sixColony.deployTurret();message=r.ok?'Tourelle '+r.turret.id+' posée ('+r.turret.sector+') · Route IA : '+r.stalkerRoute.path.join('->'):'Tourelles : '+r.reason;}],
    ['Impulsion EMP',()=>{const r=sixColony.triggerEmpPulse();synth.playEmpStatic(0.9);message='EMP : étourdis = '+(r.stunnedIds.join(',')||'aucun');}],
    ['Terminal (T)',()=>{const r=sixColony.useNearestTerminal();message=r.ok?'Terminal activé : '+r.terminalId:'Aucun terminal alimenté proche';}],
    ['Lance-flammes (R)',()=>{const r=sixColony.fireFlamethrower();if(r.ok)synth.playFlamethrowerWhoosh();message=r.ok?'M240 actif · Traqueur -> '+r.stalkerMode:'Carburant épuisé';}],
    ['Météo (Clair/Acide/EMP)',()=>{const kinds=['clear','acid_rain','emp_storm'];const next=kinds[(kinds.indexOf(sixColony.state.environment.kind)+1)%kinds.length];sixColony.setEnvironment(next,0.8);if(next==='emp_storm')synth.playEmpStatic(0.8);message='Environnement : '+next;}]
   ];
   for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;missionPanel.append(b);listen(b,'click',fn);}
  }
  if(activeColony){
   const save=document.createElement('button');save.textContent='Sauvegarder';missionPanel.append(save);
   listen(save,'click',()=>{try{if(localStorage.getItem(saveKey)!==null&&!confirm('Remplacer le checkpoint Silent Colony existant ?'))return;const raw=JSON.stringify(activeColony.checkpoint());if(raw.length>3*1024*1024)throw Error('Checkpoint trop volumineux');localStorage.setItem(saveKey,raw);message='Checkpoint enregistré';}catch(e){message='Sauvegarde impossible : '+e.message;}});
   const baseHref=isSixSector?'./deck.html?mission=silent-colony-6'+(distressSeed!==null?'&distress='+distressSeed:''):'./deck.html?mission=silent-colony';
   for(const [label,href] of [['Reprendre',baseHref+'&resume=1'],['Nouvelle mission',baseHref]]){const link=document.createElement('a');link.textContent=label;link.href=href;missionPanel.append(link);}
  }
  if(activeColony)hud.hidden=false;
  if(sixColony){hud.querySelector('h2').textContent='Silent Colony — 6 secteurs (S1–S6)'+(distressSeed!==null?' · Détresse #'+distressSeed:'');trackerEl.hidden=false;}
  function updateHud(w){
   if(sixColony){
    const s=sixColony.state,tr=s.tracker;
    const trText=tr.jammed?'M314 : BROUILLAGE EMP (portée '+tr.rangeM+'m)':tr.silent?'M314 : SILENCE (immobile ou absent)':'M314 : BIP '+tr.nearestM+'m · '+tr.pingIntervalMs+'ms ('+tr.contacts.length+' écho'+(tr.contacts.length>1?'s':'')+')';
    const dText=s.distress?' · Détresse ['+s.distress.phase+']'+(s.extractionRemainingSec!==null?' T-'+s.extractionRemainingSec+'s':''):'';
    const eSummary=s.enemies.map(e=>e.archetype+':'+e.mode).join(' | ');
    const callout=s.lastCallout?'\nRADIO '+s.lastCallout.memberName+' : '+s.lastCallout.text:'';
    const key=JSON.stringify([s.sector,w.phase,w.mission.objectives,s.gear.ammoLoaded,s.gear.ammoReserve,Math.round(s.gear.torchBattery),Math.round(s.gear.welderFuel),s.gear.torchOn,s.stalker.mode,s.stalkerRoute.path,s.turrets.length,eSummary,s.environment.kind,Math.round(s.tension*100),trText,dText,callout,message]);
    if(key===lastHud)return;lastHud=key;
    document.querySelector('#mission-phase').textContent='Secteur '+s.sector+' · Phase : '+w.phase+dText+' · '+message;
    trackerEl.textContent=trText+'\nENV : '+s.environment.kind+' · IA Traqueur : '+s.stalker.mode+' ('+s.stalkerRoute.path.join('->')+') · Tension : '+Math.round(s.tension*100)+'%\nUnités : '+eSummary+callout;
    document.querySelector('#mission-objectives').replaceChildren(...w.mission.objectives.map(o=>{const li=document.createElement('li');li.textContent=({survey:'Reconnaissance S5',contact:'Contact S5'}[o.id]||o.id)+' : '+o.status;return li;}));
    document.querySelector('#mission-equipment').textContent='Munitions : '+s.gear.ammoLoaded+'/'+s.gear.ammoReserve+' · M240 : '+Math.round(s.gear.flamethrowerFuel)+'% · Torche : '+(s.gear.torchOn?'ON ':'OFF ')+Math.round(s.gear.torchBattery)+'% · Soudeuse : '+Math.round(s.gear.welderFuel)+'% · Tourelles : '+s.turrets.length+'/2';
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
  const lightingButton=document.createElement('button');lightingButton.textContent='Éclairage : normal';aside.append(lightingButton);
  listen(lightingButton,'click',()=>{const modes=['normal','emergency','dark'];const mode=modes[(modes.indexOf(view.lighting)+1)%modes.length];view.setLighting(mode);lightingButton.textContent='Éclairage : '+({normal:'normal',emergency:'secours',dark:'panne'}[mode]);});
  const circuitButtons=sixColony?[['a','Circuit A (S1/S2)'],['b','Circuit B (S3/S4)'],['c','Circuit C (S5/S6)']]:[['a','Arrivée'],['b','Maintenance']];
  for(const [id,label] of circuitButtons){const b=document.createElement('button');const refresh=()=>{b.textContent=label+' : '+(view.power.circuits[id]?'ON':'OFF');};refresh();aside.append(b);listen(b,'click',()=>{view.setSectorPower(id,!view.power.circuits[id]);refresh();lightingButton.textContent='Éclairage : '+view.lighting;});listen(lightingButton,'click',refresh);}
  const resize=()=>view.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));
  const toggle=()=>view.session.setMode(view.session.state.mode==='fps'?'tps':'fps');
  const door=()=>{if(sixColony){const r=view.toggleDoor();if(r?.accepted)synth.playDoorHydraulics(true);message=r?.accepted?'Porte actionnée':'Porte : '+(r?.reason||'hors portée');}else if(Math.abs(view.session.state.marine.z)<=2)view.toggleDoor();};
  const posture=()=>{const modes=['standing','crouched','prone'];const next=modes[(modes.indexOf(view.session.state.posture)+1)%modes.length];view.session.setPosture(next);};
  const postureButton=document.createElement('button');postureButton.textContent='Posture (C)';aside.append(postureButton);listen(postureButton,'click',posture);
  const controls=new Set(['w','a','s','d','z','q','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','v','c','f','g','t','r','u']);
  listen(window,'keydown',e=>{const k=e.key.toLowerCase();if(!controls.has(k)||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;e.preventDefault();keys.add(k);if(!e.repeat&&k==='e')door();if(!e.repeat&&k==='v')toggle();if(!e.repeat&&k==='c')posture();if(!e.repeat&&sixColony&&k==='f'){const on=sixColony.toggleTorch();message='Torche : '+(on?'ON':'OFF');}if(!e.repeat&&sixColony&&k==='g'){const r=sixColony.weldNearbyDoor();if(r.ok)synth.playWelderArc();message=r.ok?'Porte soudée':'Soudure : '+(r.reason||'échec');}if(!e.repeat&&sixColony&&k==='u'){const r=sixColony.deployTurret();message=r.ok?'Tourelle '+r.turret.id+' posée':'Tourelles : '+r.reason;}if(!e.repeat&&sixColony&&k==='t'){const r=sixColony.useNearestTerminal();message=r.ok?'Terminal : '+r.terminalId:'Aucun terminal proche';}if(!e.repeat&&sixColony&&k==='r'){const r=sixColony.fireFlamethrower();if(r.ok)synth.playFlamethrowerWhoosh();message=r.ok?'M240 -> '+r.stalkerMode:'Carburant épuisé';}});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>keys.clear());
  listen(window,'resize',resize);listen(document.querySelector('#door'),'click',door);listen(document.querySelector('#mode'),'click',toggle);
  listen(canvas,'click',()=>canvas.requestPointerLock?.());listen(document,'mousemove',e=>{if(document.pointerLockElement===canvas){view.session.turn(-e.movementX*.002);view.session.look(-e.movementY*.002);}});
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
  function loop(now){
   acc+=Math.min(.1,(now-last)/1000);last=now;
   while(acc>=1/60){view.session.turn((Number(has('arrowleft'))-Number(has('arrowright')))*.025);view.session.look((Number(has('look-up'))-Number(has('look-down')))*.025);view.session.step({forward:Number(has('w','z','arrowup'))-Number(has('s','arrowdown')),side:Number(has('d'))-Number(has('a','q')),jump:has(' '),sprint:has('shift')},1/60);acc-=1/60;}
   view.render();
   const s=view.session.state;
   if(sixColony&&synth.enabled&&s.tracker.pingIntervalMs&&now-lastPingAt>=s.tracker.pingIntervalMs){
    synth.playTrackerPing(s.tracker.nearestM,s.tracker.rangeM);lastPingAt=now;
   }
   status.textContent=s.mode.toUpperCase()+' · '+({standing:'Debout',crouched:'Accroupi',prone:'Allongé'}[s.posture]||'')+(sixColony?' · Secteur '+s.sector:' · Porte '+(s.open?'ouverte':'fermée'));
   if(activeColony){const w=activeColony.operation.world;updateHud(w);}
   frame=requestAnimationFrame(loop);
  }
  resize();frame=requestAnimationFrame(loop);
 }
}catch(e){cleanup();status.textContent='Initialisation impossible : '+e.message;}
