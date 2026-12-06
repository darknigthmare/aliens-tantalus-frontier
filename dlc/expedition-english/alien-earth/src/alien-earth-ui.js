import { getEarthRasterPreviewPoseV12 } from './alien-earth-raster-v12.js';
import { drawReferenceHumanV11, drawReferenceWeaponV11 } from './alien-earth-reference-art-v11.js';
import { sectorReportV8, makeFieldReportV8 } from './alien-earth-investigations-v8.js';
import { EARTH_DATA } from './alien-earth-data.js';
import { EarthEngine, ROOM_BY_ID, SAVE_KEY, sanitizeSave, newState, clamp } from './alien-earth-core.js';
import { persistEarthProgress } from './alien-earth-storage-v2.js';
import { EarthRenderer } from './alien-earth-renderer.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let engine=new EarthEngine(),renderer=new EarthRenderer($('game')),modal='title',started=false,saved=null,saveError='',protectSave=false;
let lastStoredRaw=null;
const hostReturnUrlV12=/^https?:$/.test(location.protocol)&&/^\/dlc\/(?:alien-earth\/v12|expedition-english\/alien-earth)(?:\/|$)/.test(location.pathname)?'/':null;
let hostNavigationPendingV12=null;
let keys=new Set(),returnTo='title',audioOn=false,audioContext=null,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let investigationId=null,investigationAnswer=['','',''],objectiveFilter='all';
let codexTab='organisms',codexIndex=0,puzzleAnswer=[],toastTimer=0,last=0,saveClock=0,hudClock=0;
renderer.reduced=reduced;
try{const raw=localStorage.getItem(SAVE_KEY);lastStoredRaw=raw;if(raw){try{saved=sanitizeSave(raw);}catch(e){saveError=e.message;protectSave=true;}}}catch{saveError='Local storage is unavailable. Use the save export.';protectSave=true;}
function notify(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4400);}
function save(){
 if(!started||protectSave||engine.dead)return false;
 try{
  const state=engine.snapshot(),bytes=persistEarthProgress(localStorage,state,lastStoredRaw);lastStoredRaw=bytes;saved=state;$('saveLabel').textContent='SAVED';return true;}
 catch(e){if(e.code==='EARTH_SAVE_CONFLICT'){protectSave=true;saveError=e.message;$('saveLabel').textContent='CONFLICT';notify(saveError);return false;}protectSave=true;saveError='Local saving failed. Export your progress before closing this window.';$('saveLabel').textContent='NOT SAVED';notify(saveError);return false;}
}
function returnHostV12(force=false){
 if(!hostReturnUrlV12||hostNavigationPendingV12)return false;
 if(!force&&started&&!engine.dead&&!save()){
  open('returnHost',header('Back to the Tantalus','Keep the progress',false)+'<p>'+esc(saveError||'The save could not be written.')+' Export your progress to keep it.</p><div class="actions"><button data-act="export">Export the progress</button><button data-act="hostForce">Leave without saving</button><button data-act="pause">Stay here</button></div>');return false;
 }
 const previousProtection=protectSave;if(force)protectSave=true;keys.clear();
 let previousHostNavigation=null;
 try{
  const navigation=globalThis.navigation,index=navigation?.currentEntry?.index;
  if(globalThis.top===globalThis.self&&Number.isInteger(index)&&index>0&&typeof navigation?.entries==='function'&&typeof navigation.back==='function'){
   const previous=navigation.entries()[index-1],url=new URL(previous?.url);
   if(previous.index===index-1&&url.origin===location.origin&&(url.pathname==='/'||url.pathname==='/index.html'))previousHostNavigation=navigation;
  }
 }catch{}
 const attempt={};hostNavigationPendingV12=attempt;
 const failed=()=>{if(hostNavigationPendingV12!==attempt)return;hostNavigationPendingV12=null;protectSave=previousProtection;notify('The return is unavailable. Your progress stays accessible here.');};
 try{
  if(previousHostNavigation){const transition=previousHostNavigation.back();Promise.all([transition.committed,transition.finished]).catch(failed);}
  else location.assign(hostReturnUrlV12);
  return true;
 }catch(error){failed();return false;}
}
function sound(kind){
 if(!audioOn)return;
 try{
  audioContext ||= new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  const now=audioContext.currentTime,o=audioContext.createOscillator(),g=audioContext.createGain();o.connect(g);g.connect(audioContext.destination);
  const notes={security:[390,620,.45],sensor:[620,480,.13],service:[280,560,.2],impact:[62,35,.18],footstep:[90,45,.1],decoy:[560,360,.18],tool:[85,43,.25],shot:[130,31,.11],reload:[410,220,.15],resonance:[170,340,.65],goal:[420,840,.25],click:[380,360,.05]};const [a,b,d]=notes[kind]||notes.click;
  o.type=kind==='shot'?'sawtooth':'sine';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+d);g.gain.setValueAtTime(kind==='shot'?.05:.06,now);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.start(now);o.stop(now+d);
 }catch{audioOn=false;notify('Sound isn\'t available in this browser.');}
}
function header(kicker,title,close=true){return `<header><div><div class="eyebrow">${esc(kicker)}</div><h2 id="modalHeading">${esc(title)}</h2></div>${close?'<button data-act="close" aria-label="Close">×</button>':''}</header>`;}
function open(type,html,style=''){
 if(['dialog','puzzle','service','containment','sensors','investigation','security'].includes(modal)&&type!==modal&&!(modal==='service'&&['investigation','security'].includes(type)))engine.cancelInteraction();
 $('hud').inert=true;$('touch').inert=true;
 modal=type;keys.clear();$('overlay').hidden=false;$('panel').className='panel '+style;$('panel').innerHTML=html;$('panel').scrollTop=0;
 $('shell').dataset.state=type;requestAnimationFrame(()=>{const f=$('panel').querySelector('button:not([disabled]),input,select,a');if(f)f.focus({preventScroll:true});});
}
function resume(){$('hud').inert=false;$('touch').inert=false;modal=null;keys.clear();$('overlay').hidden=true;$('shell').dataset.state='playing';$('game').focus({preventScroll:true});last=performance.now();}
function close(){
 if(modal==='title')return;
 if(['dialog','puzzle','service','containment','sensors','investigation','security'].includes(modal))engine.cancelInteraction();
 if(modal==='chapterEnd'||modal==='dead'||modal==='finished')return;
 if(!started||returnTo==='title'){showTitle();returnTo=started?'game':'title';}else if(engine.state.finished)finished();else resume();
}
function showTitle(){
 returnTo='title';open('title',`<div class="eyebrow">TANTALUS FRONTIER · PRODIGY ARCHIVES</div><h1 class="brand" id="modalHeading">ALIEN</h1><div class="earth">EARTH</div><h2>The children of Neverland</h2><p>A new body. An island that thinks it is safe.<br>And something that should never have come this far.</p>${saveError?`<div class="alert">${esc(saveError)} Your old data won't be replaced without your consent.</div>`:''}<div class="buttons">${saved?'<button class="primary" data-act="continue">Continue the campaign</button>':'<button class="primary" data-act="new">Begin</button>'}<button data-act="chapters">The eight chapters</button><button data-act="codex">Neverland files</button><button data-act="fidelity">Places, silhouettes & references</button><button data-act="options">Options & controls</button>${saved?'<button data-act="new">New campaign</button>':'<button data-act="import">Import a save</button>'}${hostReturnUrlV12?'<button data-act="host">Back to the Tantalus</button>':''}</div><p class="fine">Credits · fan work after season 1 of Alien: Earth, not affiliated with the rights holders. Contains spoilers.<br>Original dialogue and maps · The children of Neverland.<br>Keyboard and touch controls.</p>`,'title');
}
function briefing(){returnTo='game';const c=engine.chapter;open('briefing',`<span class="chapter-number">${String(engine.state.chapter+1).padStart(2,'0')}</span>${header(c.subtitle,c.title,false)}<p class="lede">${esc(c.context)}</p><div class="tag">${esc(engine.character.name)} · ${esc(engine.character.type)}</div><p>${esc(engine.character.role)}</p><div class="actions"><button class="primary" data-act="start">Enter the chapter</button><button data-act="help">Read the controls</button></div><p class="source-note">The story keeps the major events of season 1. Routes, intermediate tasks and dialogue are adapted for the game.</p>`,'briefing');}
function newGame(){
 if(saved||protectSave||started){open('confirmNew',header('New campaign','Start again from Neverland')+'<p>The new campaign will replace this module\'s progress only. The saves of Tantalus and the other DLCs are not touched.</p><div class="actions"><button data-act="export">Export the progress</button><button class="primary" data-act="confirmNew">Start again</button><button data-act="title">Cancel</button></div>');return;}
 beginNew();
}
function beginNew(){const prefs={presentation:engine.state.presentation,difficulty:engine.state.difficulty};engine=new EarthEngine();Object.assign(engine.state,prefs);started=true;protectSave=false;saveError='';try{lastStoredRaw=localStorage.getItem(SAVE_KEY);}catch{}saved=null;renderer.lastRoom=null;save();briefing();}
function continueGame(){if(!saved){notify('No valid save is available.');return;}try{engine=new EarthEngine(saved);started=true;renderer.lastRoom=null;returnTo='game';if(engine.state.finished)finished();else resume();}catch(e){notify(e.message);}}
function showPause(){
 if(!started){showTitle();return;}returnTo='game';engine.cancelInteraction();open('pause',header(engine.chapter.subtitle,'Take a break')+`<p>${esc(engine.room.title)} · ${engine.character.name}</p><div class="actions"><button class="primary" data-act="resume">Resume</button><button data-act="map">Sector map</button><button data-act="codex">Files</button><button data-act="bag">Gear & rescue</button><button data-act="fidelity">References & issue · 5</button><button data-act="switchGear">Change issue · 6</button><button data-act="objectives">Sector objectives</button><button data-act="investigations">Investigations · 3</button><button data-act="fieldReport">Field summary</button><button data-act="journal">Field journal</button><button data-act="options">Options</button><button data-act="export">Export the save</button><button data-act="import">Import</button><button data-act="title">Main menu</button>${hostReturnUrlV12?'<button data-act="host">Back to the Tantalus</button>':''}</div><p class="fine" style="margin-top:25px">The game is stopped while this menu stays open. The DLC's progress is independent of the host game's.</p>`);
}
function sectorSvg(){
 const ids=EARTH_DATA.rooms.filter(r=>r.chapter===engine.chapter.id).map(r=>r.id),coords=ids.map((id,i)=>[95+(i%3)*325,55+Math.floor(i/3)*182]);const mapHeight=70+Math.ceil(ids.length/3)*182;
 const points=Object.fromEntries(ids.map((id,i)=>[id,coords[i]]));let lines='',nodes='';const seen=new Set();const guidance=engine.routeToTracked()||[];
 for(const id of ids){const r=ROOM_BY_ID[id],a=points[id];for(const door of r.portals.filter(p=>p.kind==='door')){
  const b=points[door.to],key=[id,door.to].sort().join(':');if(!b||seen.has(key))continue;seen.add(key);
  const unlocked=(door.requires||[]).every(t=>engine.state.completed.includes(t))&&(!door.hatchKey||engine.hatchOpen(door));
  lines+=`<path class="map-link ${door.hatchKey?'technical':door.shortcut?'shortcut':''} ${unlocked?'open':'locked'} ${guidance.some(g=>[id,door.to].includes(g.from)&&[id,door.to].includes(g.to))?'guided':''}" d="M${a[0]+70} ${a[1]+41} L${b[0]+70} ${b[1]+41}"/>`;
 }
 const here=id===engine.room.id,done=engine.state.completed.includes(r.task.id),visited=engine.state.visited.includes(id);
 nodes+=`<g class="map-node ${here?'here':''} ${visited?'visited':''}" transform="translate(${a[0]-34},${a[1]})"><rect width="235" height="84" rx="5"/><text x="13" y="20" class="map-node-kind">${r.duct?'TECHNICAL GALLERY':r.optional?'SECONDARY PASSAGE':'MAIN ROUTE'}${done?' · ✓':''}</text><text x="13" y="45" style="font-size:11px">${esc(r.title.slice(0,31))}</text><text x="13" y="67" class="map-node-floor">${here?'YOU ARE HERE':esc(r.level)}</text></g>`;
 }
 return `<svg class="sector-map" viewBox="0 0 1010 ${mapHeight}" role="img" aria-label="Schematic plan of the ${ids.length} rooms and their accesses"><defs><pattern id="map-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a1b0a40c"/></pattern></defs><rect width="1010" height="${mapHeight}" fill="url(#map-grid)"/>${lines}${nodes}</svg>`;
}
function showMap(){
 if(!started){showChapters();return;}returnTo='game';const c=engine.chapter,ids=EARTH_DATA.rooms.filter(r=>r.chapter===c.id).map(r=>r.id);
 open('map',header(c.subtitle,'The sector\'s routes')+serviceStrip()+`<div class="map-legend"><span>— Door</span><span>┄ Emergency passage</span><span>··· Technical grate</span><span>Green: guidance</span><span class="locked-key">Brown: locked access</span></div>${sectorSvg()}<div class="map-grid">${ids.map(id=>{
  const r=ROOM_BY_ID[id],here=id===engine.state.room,done=engine.state.completed.includes(r.task.id);return `<article class="map-room ${here?'here':''} ${done?'complete':''}"><small>${esc(r.level)}${here?' · HERE':''}${r.duct?' · GALLERY':r.optional?' · OPTIONAL':''}${engine.state.trackedRoom===id?' · TRACKED':''}</small><h3>${esc(r.title)}</h3><p class="objective-status">${done?'✓':'◇'} ${esc(r.task.label)}</p><p class="route">${r.portals.filter(d=>d.kind==='door').map(d=>`${(d.requires||[]).every(g=>engine.state.completed.includes(g))?'↔':'⊗'} ${esc(ROOM_BY_ID[d.to].title)}`).join('<br>')}</p>${engine.state.intel[id]?`<p class="intel-note">Last listen · ${Math.max(0,Math.floor(engine.state.playSeconds-engine.state.intel[id].time))} s : ${{quiet:'no distinct noise',movement:'mouvement',heavy:'heavy footsteps'}[engine.state.intel[id].level]}</p>`:''}${EARTH_DATA.containmentPads.some(p=>p.room===id)?`<p class="pod-map-status">Containment · ${EARTH_DATA.containmentPads.filter(p=>p.room===id&&engine.podState(p.id).status==='sealed').length} occupied / ${EARTH_DATA.containmentPads.filter(p=>p.room===id).length} plateau</p>`:''}${sensorMapLine(id)}${securityMapLine(id)}${r.duct?`<p class="duct-map-state">Turbine : ${done?'locked out':here?engine.ductFan().label.toLowerCase():'local cycle, not observed'} · crouched passage</p>`:''}<button data-act="track" data-room="${id}" class="track-button">${engine.state.trackedRoom===id?'Tracked objective':'Track this place'}</button></article>`;}).join('')}</div><p class="fine">${c.goals.filter(id=>engine.state.completed.includes(id)).length}/4 actions principales · ${c.annexes.filter(id=>engine.state.completed.includes(ROOM_BY_ID[id].task.id)).length}/2 passages restored. Schematic plan; floor changes are shown in the field.</p><div class="actions"><button class="primary" data-act="resume">Back to the field</button></div>`,'map-panel');
}
function showJournal(){
 if(!started){showTitle();return;}returnTo='game';
 const list=[...engine.state.journal].reverse();
 open('journal',header('Events lived & dated clues','The field journal')+`<div class="actions"><button data-act="investigations">Investigations</button><button data-act="objectives">Objectives</button><button data-act="fieldReport">Summaries</button><button data-act="archiveIndex">Documents found</button><button data-act="security">Sentries · 4</button><button data-act="sensors">Probe receiver</button><button data-act="containRegister">Containment register</button>${Object.values(engine.state.cameraFrames).map(f=>`<button data-act="cameraReview" data-camera="${f.camera}">${esc(ROOM_BY_ID[f.room].title)} · survey</button>`).join('')}</div><p class="fine">The clues reflect the moment you heard them. A presence may have moved since. This journal is not a permanent detector.</p><div class="journal-list">${list.length?list.map(j=>`<article class="journal-entry"><time>${String(Math.floor(j.time/60)).padStart(2,'0')}:${String(Math.floor(j.time%60)).padStart(2,'0')}</time><div><small>${esc(ROOM_BY_ID[j.room].title)}</small><p>${esc(j.text)}</p></div></article>`).join(''):'<p>No event recorded. Hold G near a door to listen.</p>'}</div><div class="actions"><button class="primary" data-act="resume">Back to the field</button><button data-act="map">Sector map</button></div>`);
}
function showBag(){
 if(!started){showTitle();return;}returnTo='game';const inv=engine.state.inventory;
 const status={follow:'Follows you',wait:'Waits on the spot',down:'Needs stabilising',rescued:'Evacuated',left:'Stayed in the sector'};
 const survivors=Object.values(engine.state.survivors);
 open('bag',header('Gear & rescue','What you carry')+serviceStrip()+`<div class="gear-grid"><article><small>U · STABILISE</small><strong>${inv.care}</strong><h3>Kits available</h3><p>40 integrity points. Kits also work on downed people.</p><button data-act="useCare" ${engine.player.hp>=engine.character.health||!inv.care?'disabled':''}>Use a kit</button></article><article><small>B · DRAW ATTENTION AWAY</small><strong>${inv.decoys}</strong><h3>Sound beacons</h3><p>Throw into a clear passage, then get out of the line of sight. A beacon doesn't erase a pursuit.</p></article></div><p class="fine">Workbench: ${esc(ROOM_BY_ID[engine.network.benchRoom].title)}. Parts are used for recipes and for one repair per door. No remote crafting.</p><section class="bag-containment"><h3>Field containment</h3>${containmentSummary()}<p>Cartridge: four parts at the workbench. Tick, Facehugger or Fly; no large organism.</p><button data-act="investigations">Investigations</button><button data-act="objectives">Objectives</button><button data-act="fieldReport">Summaries</button><button data-act="archiveIndex">Documents found</button><button data-act="security">Sentries · 4</button><button data-act="sensors">Probe receiver</button><button data-act="containRegister">Containment register</button></section><h3>The people found</h3>${survivors.length?survivors.map(f=>`<article class="survivor-row"><div><b>${esc(engine.survivorDef(f.id).name)}</b><small>${engine.state.carryId===f.id?'Carried · medical evacuation':esc(status[f.status])} · ${esc(ROOM_BY_ID[f.room].title)}</small></div><span>${Math.ceil(f.hp)} / ${engine.survivorDef(f.id).health}<small>Tension ${Math.round(f.stress||0)} %${f.quiet?' · quiet':''}</small></span></article>`).join(''):'<p>You haven\'t met anyone in the secondary passages yet.</p>'}<p class="fine">P held: carry a downed person; P to set down. E: wait, follow or stabilise. T held: reassure a nearby companion. The orders below only reach the people in your room. The rescue beacon is shown at its evacuation destination.</p><div class="actions"><button class="primary" data-act="resume">Back to the field</button><button data-act="map">Sector map</button></div><div class="actions"><button data-act="order" data-order="follow">H · Regroup</button><button data-act="order" data-order="wait">Y · Wait</button><button data-act="order" data-order="quiet">Follow quietly</button></div>`);
}
function showChapters(){
 open('chapters',header('SEASON 1','The eight chapters')+`<div class="chapter-grid">${EARTH_DATA.chapters.map((c,i)=>`<article class="chapter-card"><small>${String(i+1).padStart(2,'0')} · ${esc(c.pov==='joe'?'Joe Hermit':c.pov==='morrow'?'Morrow':'Wendy')}</small><h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p><p class="fine">${c.goals.every(g=>(saved?.completed||engine.state.completed).includes(g))?'Finished':(saved?.chapter??engine.state.chapter)===i?'Current chapter':'To discover'}</p></article>`).join('')}</div><p class="fine" style="margin:20px 0 0">Progress happens through the accesses in the field, not through a selection that skips objectives.</p>`);
}
function options(){
 const origin=modal==='briefing'?'briefing':returnTo;open('options',header('Settings','Options & controls')+`
 <div class="options-row"><label for="presentation">Presentation<small>Classic: three planes linked at the marked passages. Hybrid: free depth where the room allows it. F6 also changes this setting.</small></label><select id="presentation"><option value="HYBRID" ${engine.state.presentation==='HYBRID'?'selected':''}>Hybride</option><option value="CLASSIC" ${engine.state.presentation==='CLASSIC'?'selected':''}>Classic multi-plane</option></select></div>
 <div class="options-row"><label for="difficulty">Threat pressure<small>Changes the damage taken; doors, evidence and events stay the same.</small></label><select id="difficulty"><option value="story" ${engine.state.difficulty==='story'?'selected':''}>Story</option><option value="normal" ${engine.state.difficulty==='normal'?'selected':''}>Survie</option><option value="danger" ${engine.state.difficulty==='danger'?'selected':''}>Danger</option></select></div>
 <div class="options-row"><label for="audio">Sound effects<small>Original synthesised signals. No voice or music from the series.</small></label><input id="audio" type="checkbox" ${audioOn?'checked':''}></div>
 <div class="options-row"><label for="reduced">Reduce motion<small>Stops animated rain, floating and ambient animation. The game's movement stays active.</small></label><input id="reduced" type="checkbox" ${reduced?'checked':''}></div>
 <div class="controls-grid">${[
 ['References & fidelity','5'],['Change issue','6'],['KSG-AL foam','7'],['Walk','Q/D or A/D'],['Depth / plane','Z/S or W/S'],['Interact / hold','E'],['Push back','F'],['Fire (Joe / Morrow)','J'],['Reload','R'],['Wendy\'s resonance','V'],['Sound beacon','B'],['Stabilisation kit','U'],['Field survey','N held'],['Gear & rescue','I'],['Door lock','X held'],['Repair the lock','M held'],['Carry / set down','P held'],['Listen at the door','G held'],['Reassure a companion','T held'],['Regroup / wait','H / Y'],['Clue journal','O'],['Containment','E at the plate'],['Place a probe','1 held'],['Probe receiver','2'],['Crouch','C held'],['Run','Shift held'],['Torch','L'],['Map / files','Tab / K'],['Pause / view','Esc / F6']].map(([l,k])=>`<div><span>${l}</span><kbd>${k}</kbd></div>`).join('')}</div><p class="fine">Grates: hold E for two seconds, then E to go through. Galleries: forced crouched walking, no firing or carrying. Brake: hold E for 2.5 seconds from either side. The arrow keys work too. In classic view, change plane at the ↕ markers. There is no jumping, free driving, co-op or configured gamepad in this version.</p><div class="actions"><button class="primary" data-act="${origin==='briefing'?'briefing':'close'}">Revenir</button><button data-act="export">Export</button><button data-act="import">Import</button></div>`);
}
function showCodex(tab=codexTab,index=codexIndex){
 codexTab=tab;codexIndex=index;if(started&&returnTo!=='title')returnTo='game';
 const tabs=[['equipment','Gear'],['organisms','Organisms'],['people','People'],['places','Places'],['rules','Protocols'],['sources','Sources']];
 let list=[],detail='';
 if(tab==='equipment'){list=EARTH_DATA.equipment;index=clamp(index,0,list.length-1);const item=list[index];detail=`<span class="tag">${esc(item.key)}</span><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p>`;}else if(tab==='organisms'){
  list=EARTH_DATA.creatures;index=clamp(index,0,list.length-1);const d=list[index];detail=`<span class="tag">${esc(d.status)}</span><h3>${esc(d.name)}</h3><p class="field-status">${engine.state.research.includes(d.id)?'✓ Field survey kept':'N held in the field · survey not done'}</p><h4>Story marker</h4><p>${esc(d.canon)}</p><h4>Behaviour in this game</h4><p>${esc(d.behavior)}</p><h4>Response</h4><p>${esc(d.counter)}</p><p class="fine">Reference source: ${esc(d.source)}. Speed values, attacks and their timings are choices of the adaptation.</p>`;
 }else if(tab==='people'){
  list=EARTH_DATA.characters;index=clamp(index,0,list.length-1);const d=list[index];detail=`<span class="tag">${esc(d.type)} · PLAYABLE CHARACTER</span><h3>${esc(d.name)}</h3><h4>Identity</h4><p>${esc(d.canon)}</p><h4>In the campaign</h4><p>${esc(d.role)}</p><h4>The other characters</h4><p>Kirsh, Dame Sylvia, Arthur, Boy Kavalier, Curly, Nibs and the other hybrids appear in the dialogue and story events. Their intermediate actions are condensed; they don't each have a stand-alone playable campaign.</p>`;
 }else if(tab==='places'){
  list=EARTH_DATA.rooms;index=clamp(index,0,list.length-1);const r=list[index];detail=`<span class="tag">${esc(r.level)}${r.optional?' · ORIGINAL ANNEXE':''}</span><h3>${esc(r.title)}</h3><p>${esc(r.landmark)}</p><h4>Local action</h4><p>${esc(r.task.label)}</p><h4>Circulation</h4><p>${r.portals.map(d=>`${d.kind==='chapter'?'Transfer':'Door'} : ${esc(d.label)}`).join('<br>')}</p><h4>Local network</h4><p>${esc(r.serviceContract||'')}<br>Devices: ${r.interactables.filter(i=>['powercab','workbench','cameraConsole','scrap'].includes(i.kind)).map(i=>esc(i.label)).join(' · ')||'service lighting'}.</p><h4>Containment</h4><p>${esc(r.containmentContract||'No plate in this room.')}</p><h4>Portable probes</h4><p>${esc(r.sensorContract||'Place on clear ground, without blocking the controls.')}</p><h4>Construction</h4><p>${r.props.length} set elements placed. ${r.enemies.length?'Encounter: '+esc(EARTH_DATA.creatures.find(e=>e.id===r.enemies[0].kind)?.name):'No mobile threat imposed.'}</p><p class="fine">${esc(r.geometryStatus)}. Length of the scene: ${r.width} game units, not attested metres.</p>`;
 }else if(tab==='rules'){
  list=[...new Set(EARTH_DATA.rules.map(r=>r.category))].map(x=>({id:x,name:x}));index=clamp(index,0,list.length-1);detail=`<h3>Level design codex</h3><p>${EARTH_DATA.rules.length} production rules. Their presence in this file is not, on its own, proof of validation.</p><div class="rules">${EARTH_DATA.rules.filter(r=>r.category===list[index].name).map(r=>`<article><span class="rule-code">${r.id} · ${esc(r.category)}</span><p>${esc(r.text)}</p></article>`).join('')}</div>`;
 }else{
  detail=`<h3>Markers and limits</h3><p>The framework is season 1. This module's plans, dialogue and mechanics are original. The links below are external references; no file from the series is loaded to play.</p>${EARTH_DATA.sources.map(s=>`<article class="source-card"><small>${esc(s.id)} · ${esc(s.type)}</small><p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></p><p>${esc(s.scope)}</p></article>`).join('')}`;
 }
 open('codex',header('Neverland files','Watch before acting')+`<nav class="tabs">${tabs.map(([id,label])=>`<button data-act="codexTab" data-tab="${id}" class="${tab===id?'selected':''}">${label}</button>`).join('')}</nav><div class="${list.length?'codex-layout':''}">${list.length?`<nav class="codex-nav">${list.map((item,i)=>`<button data-act="codexItem" data-index="${i}" class="${i===index?'selected':''}">${esc(item.name||item.title)}</button>`).join('')}</nav>`:''}<article class="codex-detail">${detail}</article></div>`);
}
function puzzle(task){
 puzzleAnswer=task.kind==='scan'?[]:[0,0,0];let html='';
 if(task.kind==='scan'){
  const labels=['Low','Medium','High'];html=`<p>Reproduce the recorded pattern, from the first signal to the last.</p><div class="signal-code">${task.sequence.map((n,i)=>`${i?'<i>→</i>':''}<span>${n+1}</span>`).join('')}</div><div class="puzzle-row">${labels.map((label,i)=>`<button data-act="tone" data-tone="${i}" class="switch"><b>${i+1} · ${label}</b><small>Sample ${i+1}</small></button>`).join('')}</div><div id="puzzleResult" class="puzzle-result">Waiting for the first signal.</div><div class="actions"><button data-act="resetPuzzle">Reset</button><button class="primary" data-act="submitPuzzle">Confirm the reading</button></div>`;
 }else{
  html=`<div class="task-clue">Local instruction: ${task.circuits.map((name,i)=>`${esc(name)} ${task.pattern[i]?'powered':'cut'}`).join(' · ')}.</div><div class="puzzle-row">${task.circuits.map((name,i)=>`<button data-act="switch" data-index="${i}" data-on="0" class="switch"><span class="lamp"></span><b>${esc(name)}</b><small>Cut</small></button>`).join('')}</div><div id="puzzleResult" class="puzzle-result">The controls are independent.</div><div class="actions"><button class="primary" data-act="submitPuzzle">${task.kind==='contain'?'Engage the lock':'Validate the circuit'}</button><button data-act="close">Back to the field</button></div>`;
 }
 returnTo='game';open('puzzle',header(task.speaker,task.label)+`<p>${esc(task.dialogue)}</p>`+html);
}
function dialog(task){
 const choices={
 'AE-01':['I can walk. I want to try.','My name… It\'s Wendy now, isn\'t it?'],
 'AE-04':['Keep the channel open. I need to hear him.','Find his position before they cut the link.'],
 'AE-21':['I\'ll find her. Stay with the others.','Don\'t let them split you up.'],
 'AE-31':['You\'ll answer them. On our terms.','Then they\'ll wait. Open the last accesses.'],
 'AE-32':['Gather the hybrids near the terrace.','Watch the lights offshore before moving on.']
 }[task.id]||['Let\'s go on.','Let\'s stay careful.'];
 returnTo='game';open('dialog',header(task.speaker,task.label)+`<p class="dialogue-line">${esc(task.dialogue)}</p><div class="dialog-choices"><button class="primary" data-act="dialogChoice" data-choice="0">${esc(choices[0])}</button><button data-act="dialogChoice" data-choice="1">${esc(choices[1])}</button></div><p class="fine" style="margin:20px 0 0">Your answer is kept in the journal. It doesn't rewrite the season's established events.</p>`);}
function chapterEnd(chapter){returnTo='game';open('chapterEnd',header(chapter.subtitle,'What comes next',false)+`<p class="lede">${esc(chapter.ending)}</p><p class="fine">${Object.values(engine.state.survivors).filter(f=>ROOM_BY_ID[f.room].chapter===chapter.id&&!['rescued','left'].includes(f.status)).length?'People you found are still waiting to be evacuated. This transfer leaves the sector for good.':'You can still explore the secondary passages before leaving.'}</p><div class="actions"><button data-act="fieldReport">See the summary before leaving</button><button data-act="staySector">Stay in the sector</button><button class="primary" data-act="nextChapter">${engine.state.chapter===7?'Complete the campaign':'Continue the story'}</button></div>${sensorDepartureWarning()}<p class="fine" style="margin-top:22px">${esc(chapter.transfer)} · explicit story transfer, distinct from an inner door.</p>`);}
function finished(){returnTo='game';open('finished',header('END OF SEASON 1','The night isn\'t over',false)+`<p class="lede">The complex has changed hands. Offshore, the lights are coming closer. Neverland's future stays open.</p><div class="stats-grid"><div><strong>${engine.state.completed.length}/${EARTH_DATA.rooms.length}</strong><span>32 main + 30 optional</span></div><div><strong>${engine.state.archives.length}/${EARTH_DATA.rooms.length}</strong><span>Archives found</span></div><div><strong>${engine.state.visited.length}/${EARTH_DATA.rooms.length}</strong><span>Rooms explored</span></div></div><p>${engine.state.stats.rescues}/4 people evacuated, including ${engine.state.serviceStats.medicalEvacs} carried · ${engine.state.research.length}/8 profiles observed.</p>${containmentSummary()}<div class="actions"><button data-act="investigations">Investigations</button><button data-act="objectives">Objectives</button><button data-act="fieldReport">Summaries</button><button data-act="archiveIndex">Documents found</button><button data-act="security">Sentries · 4</button><button data-act="sensors">Probe receiver</button><button data-act="containRegister">Read the studies</button></div><p>The eight chapters of this adaptation are complete. No following season is imagined here.</p><div class="actions"><button class="primary" data-act="export">Keep the save</button><button data-act="codex">Files</button><button data-act="title">Main menu</button></div>`);}
function dead(){open('dead',header('LINK LOST','Go back to the last safe point',false)+'<p>The room\'s entry point stays available. Actions and archives already recorded are kept.</p><div class="actions"><button class="primary" data-act="retry">Resume</button><button data-act="title">Main menu</button></div>');}
function handleEvents(){
 for(const e of engine.drain()){
  if(e.type==='toast')notify(e.text);
  else if(e.type==='save'){if(started)save();}
  else if(e.type==='sensorPanel')showSensors(e.id);
  else if(e.type==='containmentPanel')showContainment(e.pad);
  else if(e.type==='investigationPanel'){investigationAnswer=['','',''];showInvestigation(e.id,true);}
  else if(e.type==='securityPanel')showSecurity(e.id,true);
  else if(e.type==='servicePanel')showServicePanel(e.station);
  else if(e.type==='cameraReport')showCameraReport(e.frame.camera);
  else if(e.type==='puzzle')puzzle(e.task);
  else if(e.type==='dialog')dialog(e.task);
  else if(e.type==='archive'){returnTo='game';open('archive',header('Archive found',e.archive.title)+`<p class="lede">${esc(e.archive.text)}</p><p class="fine">Original note of the adaptation, not a quotation from the series.</p><div class="actions"><button class="primary" data-act="close">Close the file</button></div>`);}
  else if(e.type==='goal'){notify(e.text+' — done.');sound('goal');}
  else if(e.type==='chapterEnd')chapterEnd(e.chapter);
  else if(e.type==='chapterStart')briefing();
  else if(e.type==='finished')finished();
  else if(e.type==='dead')dead();
  else if(e.type==='sound')sound(e.kind);
 }
 updateHud();
}
function exportFieldReport(){
 if(!started){notify('Start a campaign before producing a report.');return;}
 const data=engine.fieldReport(),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='ALIEN_EARTH_RAPPORT_TERRAIN_V9.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);notify('Field report exported. This file is not a save.');
}
function exportSave(){
 if(started&&engine.dead){notify('Resume at the safe point before exporting.');return;}
 const data=started?engine.snapshot():saved;if(!data){notify('Start a campaign before exporting.');return;}
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ALIEN_EARTH_SAUVEGARDE.json';document.body.append(a);try{a.click();}finally{a.remove();}setTimeout(()=>URL.revokeObjectURL(url),5000);notify('Save exported.');
}
function updateHud(){
 $('chapterLabel').textContent=String(engine.state.chapter+1).padStart(2,'0')+' / '+engine.chapter.subtitle;
 $('roomLabel').textContent=engine.room.title;$('povLabel').textContent=engine.character.name;
 $('healthBar').style.width=(engine.player.hp/engine.character.health*100)+'%';$('energyBar').style.width=engine.player.energy+'%';
 $('ammoLabel').textContent=engine.character.weapon==='none'?(engine.weaponId==='cutter'?engine.weaponCaption:engine.state.resonance?'RESONANCE':''):(['ksg-al','cutter'].includes(engine.weaponId)?engine.weaponCaption:(engine.reloadTime>0?'RECHARGE':engine.player.ammo+' / '+engine.player.reserve));
 const done=engine.state.completed.includes(engine.room.task.id);$('objectiveLabel').textContent=(engine.room.optional?'Optional · ':'')+(done?'✓ ':'')+engine.room.task.label;
 if($('guideLabel')){const path=engine.routeToTracked();$('guideLabel').textContent=engine.state.trackedRoom?engine.state.trackedRoom===engine.room.id?'Marker reached · '+engine.room.title:path?.length?'→ '+ROOM_BY_ID[path[0].to].title+(path[0].hatch?' · unscrew the grate':path[0].sealed?' · open the lock':''):'Marker blocked by a prerequisite':'';}
 $('ammoLabel').title=engine.weaponCaption;
 $('gearLabel').textContent='U '+engine.state.inventory.care+' · B '+engine.state.inventory.decoys+' · ⚙ '+engine.state.parts+' · ⌑ '+engine.state.inventory.capsules;
 $('situationLabel').textContent=engine.serviceAction?engine.serviceAction.label+' '+Math.floor(engine.serviceAction.time/engine.serviceAction.duration*100)+' %':engine.carrying?'DOOR: '+engine.survivorDef(engine.carrying.id).name:engine.scanProgress?'Survey '+Math.round(engine.scanProgress.time/3*100)+' %':engine.actionV3?'LOCK '+Math.round(engine.actionV3.time*100)+' %':engine.listenWork&&!engine.listenWork.done?'LISTENING…':engine.calmWork&&!engine.calmWork.done?'REASSURING…':engine.hidden?'HIDDEN':engine.state.lightOn?'TORCH ON':'';
 const nearest=engine.nearestInteraction(),door=engine.nearestDoor();$('interactionLabel').textContent=engine.serviceAction?'Hold '+({interact:'E',repair:'M',carry:'P',sensor:'1'}[engine.serviceAction.key])+' · '+engine.serviceAction.label:engine.carrying?'P · Set down / E · Door':door?.hatchKey?(engine.hatchOpen(door)?'E · Go through crouched / G · Listen':'E held · Unscrew the grate'):door?'E · Door / X · Lock / M · Repair / G · Listen':nearest?'E · '+nearest.label:(engine.state.presentation==='CLASSIC'?'Q/D · passages ↕ · E interact':'Q/D · Z/S · E interact');
}
function keyAction(code,repeat=false){
 if(modal){if(code==='Escape'&&!repeat)close();return;}
 if(code==='Escape'){showPause();return;}
 if(code==='Tab'){returnTo='game';showMap();return;}
 if(code==='Digit2'&&!repeat){showSensors();return;}
 if(code==='Digit1'&&!repeat)engine.startSensorDeploy();
 if(code==='Digit5'){returnTo='game';showFidelity();return;}
 if(code==='Digit6'&&!repeat)engine.cycleWeapon();
 if(code==='Digit7'&&!repeat)engine.fireFoam();
 if(code==='Digit4'){returnTo='game';showSecurity();return;}
 if(code==='Digit3'){returnTo='game';showInvestigations();return;}
 if(code==='KeyO'){returnTo='game';showJournal();return;}
 if(code==='KeyI'){returnTo='game';showBag();return;}
 if(code==='KeyK'){returnTo='game';showCodex();return;}
 if(code==='F6'&&!repeat){engine.setPresentation(engine.state.presentation==='CLASSIC'?'HYBRID':'CLASSIC');notify(engine.state.presentation==='CLASSIC'?'Classic view · plane changes at the ↕ passages.':'Hybrid view · depth adapted to each room.');}
 if(code==='KeyE'&&!repeat)engine.interact();
 if(code==='KeyX'&&!repeat)engine.startSeal();
 if(code==='KeyM'&&!repeat)engine.startRepair();
 if(code==='KeyP'&&!repeat)engine.startCarry();
 if(code==='KeyH'&&!repeat)engine.commandSurvivors('follow');
 if(code==='KeyY'&&!repeat)engine.commandSurvivors('wait');
 if(code==='KeyF'&&!repeat)engine.tool();
 if(code==='KeyJ')engine.fire();
 if(code==='KeyR'&&!repeat)engine.reload();
 if(code==='KeyV'&&!repeat)engine.resonate();
 if(code==='KeyL'&&!repeat){engine.state.lightOn=!engine.state.lightOn;notify(engine.state.lightOn?'Torch on.':'Torch off.');}
 if(code==='KeyB'&&!repeat)engine.throwDecoy();
 if(code==='KeyU'&&!repeat)engine.useCare();
 if(engine.state.presentation==='CLASSIC'&&!repeat){if(['KeyW','KeyZ','ArrowUp'].includes(code))engine.laneMove(-1);if(['KeyS','ArrowDown'].includes(code))engine.laneMove(1);}
 handleEvents();
}
document.addEventListener('keydown',event=>{
 if(modal){
  if(event.code==='Escape'){event.preventDefault();close();}
  if(event.code==='Tab'){
   const focusables=[...$('panel').querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled])')];const first=focusables[0],end=focusables.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();end?.focus();}else if(!event.shiftKey&&document.activeElement===end){event.preventDefault();first?.focus();}
  }return;
 }
 if(['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName))return;
 if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','F6'].includes(event.code))event.preventDefault();
 keys.add(event.code);keyAction(event.code,event.repeat);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();if(started&&!modal&&!engine.state.finished)showPause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();if(started&&!modal&&!engine.state.finished)showPause();save();}});
window.addEventListener('pagehide',()=>{if(started&&!engine.dead)save();});
window.addEventListener('pageshow',()=>{hostNavigationPendingV12=null;});
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;sound('click');
 if(a==='host'){returnHostV12();return;}
 if(a==='hostForce'){returnHostV12(true);return;}
 if(a==='fidelity'){showFidelity(b.dataset.tab||'places');return;}
 if(a==='switchGear'){close();engine.cycleWeapon();handleEvents();return;}
 if(a==='foam'){close();engine.fireFoam();handleEvents();return;}
 if(a==='investigations')showInvestigations();
 else if(a==='investigationOpen')showInvestigation(b.dataset.dossier,false);
 else if(a==='investigationTerminal'){if(engine.openInvestigationAtTerminal(b.dataset.dossier))handleEvents();else notify('Go to this sector\'s terminal.');}
 else if(a==='investigationReset'){investigationAnswer=['','',''];showInvestigation(investigationId,engine.pending?.type==='investigation-v8');}
 else if(a==='investigationQueue'){
  if(engine.queueInvestigation(investigationId,investigationAnswer,b.dataset.channel))resume();
  else {const status=$('associationStatus');if(status)status.textContent='Match or conditions don\'t fit. Reread the three sources; no document has been used up.';}
  handleEvents();
 }
 else if(a==='objectives')showObjectives();
 else if(a==='objectiveFilter'){objectiveFilter=b.dataset.filter;showObjectives();}
 else if(a==='archiveIndex')showArchiveIndex();
 else if(a==='reviewArchive')reviewOwnedArchive(b.dataset.archive);
 else if(a==='fieldReport')showFieldReport(b.dataset.chapter||engine.chapter.id);
 else if(a==='exportFieldReport')exportFieldReport();
 else if(a==='new')newGame();else if(a==='confirmNew')beginNew();else if(a==='continue')continueGame();
 else if(a==='sensors')showSensors();
 else if(a==='sensorDeploy'){engine.cancelInteraction();if(engine.startSensorDeploy('interact'))resume();handleEvents();}
 else if(a==='sensorRecover'){engine.cancelInteraction();if(engine.queueSensorRecover(b.dataset.unit))resume();handleEvents();}
 else if(a==='sensorCharge'){if(engine.queueSensorRecharge(b.dataset.unit))resume();handleEvents();}
 else if(a==='sensorPulse'){engine.cancelInteraction();if(engine.queueSensorPulse(b.dataset.unit))resume();handleEvents();}
 else if(a==='sensorTrack'){engine.trackRoom(b.dataset.room);engine.cancelInteraction();handleEvents();showMap();}
 else if(a==='containQueue'){if(engine.queueContainment(b.dataset.kind,b.dataset.preset))resume();handleEvents();}
 else if(a==='containConfirm')showContainment(EARTH_DATA.containmentPads.find(p=>p.id===b.dataset.pad),true);
 else if(a==='containBack')showContainment(EARTH_DATA.containmentPads.find(p=>p.id===b.dataset.pad));
 else if(a==='containRegister')showContainmentRegister();
 else if(a==='containTrack'){engine.trackRoom(b.dataset.room);handleEvents();showMap();}
 else if(a==='security')showSecurity();
 else if(a==='securityOpen'){engine.openSecurity(b.dataset.id);handleEvents();}
 else if(a==='securityQueue'){if(engine.queueSecurity(b.dataset.id,b.dataset.kind))resume();handleEvents();}
 else if(a==='serviceQueue'){if(engine.queueService(b.dataset.kind,b.dataset.value))resume();handleEvents();}
 else if(a==='cameraReview'){engine.cancelInteraction();showCameraReport(b.dataset.camera);}
 else if(a==='cameraTrack'){engine.trackRoom(b.dataset.room);engine.cancelInteraction();handleEvents();showMap();}
 else if(a==='title'){if(started&&!engine.dead)save();showTitle();}
 else if(a==='start'||a==='resume'){if(engine.state.finished){finished();return;}if(!started){showTitle();return;}returnTo='game';resume();}
 else if(a==='close')close();else if(a==='pause')showPause();else if(a==='map'){if(modal==='title')returnTo='title';else if(started)returnTo='game';showMap();}
 else if(a==='bag')showBag();else if(a==='useCare'){engine.useCare();handleEvents();showBag();}
 else if(a==='journal')showJournal();else if(a==='track'){engine.trackRoom(b.dataset.room);handleEvents();showMap();}else if(a==='order'){engine.commandSurvivors(b.dataset.order);handleEvents();showBag();}
 else if(a==='chapters')showChapters();else if(a==='options'||a==='help')options();else if(a==='briefing')briefing();
 else if(a==='codex'){if(!modal&&started)returnTo='game';showCodex();}
 else if(a==='codexTab')showCodex(b.dataset.tab,0);else if(a==='codexItem')showCodex(codexTab,Number(b.dataset.index));
 else if(a==='export')exportSave();else if(a==='import')$('importFile').click();
 else if(a==='dialogChoice'){if(engine.resolveDialog(Number(b.dataset.choice)))resume();handleEvents();}
 else if(a==='switch'){const i=Number(b.dataset.index);puzzleAnswer[i]=1-puzzleAnswer[i];b.dataset.on=String(puzzleAnswer[i]);b.querySelector('small').textContent=puzzleAnswer[i]?'Powered':'Cut';}
 else if(a==='tone'){if(puzzleAnswer.length<3)puzzleAnswer.push(Number(b.dataset.tone));$('puzzleResult').textContent='Your reading: '+puzzleAnswer.map(x=>x+1).join(' → ');}
 else if(a==='resetPuzzle'){puzzleAnswer=[];$('puzzleResult').textContent='Waiting for the first signal.';}
 else if(a==='submitPuzzle'){if(engine.resolvePuzzle(puzzleAnswer))resume();else if($('puzzleResult'))$('puzzleResult').textContent='Reading doesn\'t fit. Check the pattern or the instruction.';handleEvents();}
 else if(a==='staySector'){engine.cancelInteraction();resume();}
 else if(a==='nextChapter'){engine.advanceChapter();handleEvents();}
 else if(a==='retry'){engine.restartCheckpoint();resume();handleEvents();}
});
document.addEventListener('change',event=>{
 if(event.target.dataset.proofSlot!==undefined){investigationAnswer[Number(event.target.dataset.proofSlot)]=event.target.value;const s=$('associationStatus');if(s)s.textContent='Match changed. Reread the sources before preparing the preservation.';}
 if(event.target.id==='presentation'){engine.setPresentation(event.target.value);handleEvents();}
 if(event.target.id==='difficulty'){engine.state.difficulty=event.target.value;if(started)save();}
 if(event.target.id==='audio'){audioOn=event.target.checked;sound('goal');}
 if(event.target.id==='reduced'){reduced=event.target.checked;renderer.reduced=reduced;}
});
$('importFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;if(file.size>250000){notify('File too large.');return;}
 try{
  const state=sanitizeSave(await file.text());saved=state;engine=new EarthEngine(state);started=true;protectSave=false;saveError='';try{lastStoredRaw=localStorage.getItem(SAVE_KEY);}catch{}renderer.lastRoom=null;save();returnTo='game';if(engine.state.finished)finished();else showPause();notify('Save imported.');
 }catch(error){notify(error.message);}
});
for(const b of document.querySelectorAll('[data-hold]')){
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(modal)return;b.setPointerCapture(e.pointerId);keys.add(b.dataset.hold);keyAction(b.dataset.hold);});
 const stop=()=>keys.delete(b.dataset.hold);b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('lostpointercapture',stop);
}
function frame(now){
 const dt=Math.min(.05,(now-(last||now))/1000);last=now;
 if(!modal&&started){
  const k=(...codes)=>codes.some(c=>keys.has(c));
  engine.update(dt,{x:(k('KeyD','ArrowRight')?1:0)-(k('KeyA','KeyQ','ArrowLeft')?1:0),z:(k('KeyS','ArrowDown')?1:0)-(k('KeyW','KeyZ','ArrowUp')?1:0),crouch:k('KeyC'),sprint:k('ShiftLeft','ShiftRight'),interact:k('KeyE'),scan:k('KeyN'),seal:k('KeyX'),listen:k('KeyG'),calm:k('KeyT'),repair:k('KeyM'),carry:k('KeyP'),sensor:k('Digit1')});
  if(k('KeyJ'))engine.fire();handleEvents();saveClock+=dt;if(saveClock>25){saveClock=0;save();}
 }
 renderer.draw(engine,dt);hudClock+=dt;if(hudClock>.15){updateHud();hudClock=0;}
 requestAnimationFrame(frame);
}
// The inspection harness is opt-in, absent from normal game menus. It is not a gameplay shortcut.
if(new URLSearchParams(location.search).get('qa')==='1'||document.documentElement.dataset.earthQa==='1'){
 window.__EARTH_QA={
  state:()=>engine.snapshot(),engine:()=>engine,data:EARTH_DATA,
  loadRoom:(id)=>{const room=ROOM_BY_ID[id];if(!room)throw new Error('Unknown room');const s=newState();s.chapter=EARTH_DATA.chapters.findIndex(c=>c.id===room.chapter);s.room=id;s.completed=EARTH_DATA.chapters.slice(0,s.chapter).flatMap(c=>c.goals);s.resonance=s.completed.includes('AE-15');s.player.hp=EARTH_DATA.characters.find(c=>c.id===EARTH_DATA.chapters[s.chapter].pov).health;s.visited=[id];if(room.duct){const h=room.portals.find(p=>p.hatchKey);s.completed=[...new Set([...s.completed,...(h.requires||[])])];s.ducts.opened.push(h.hatchKey);s.player.x=140;s.player.z=125;}engine=new EarthEngine(s);started=true;protectSave=true;returnTo='game';renderer.lastRoom=null;resume();return engine.snapshot();},
  place:(x,z)=>{engine.player.x=x;engine.player.z=z;renderer.resetCamera(engine);updateHud();},
  pause:()=>showPause(),codex:()=>showCodex(),events:()=>handleEvents(),
  freeze:()=>{modal='qa-capture';$('overlay').hidden=true;},resume:()=>resume(),
  interact:()=>{const out=engine.interact();handleEvents();return out;}
 };
}
showTitle();updateHud();requestAnimationFrame(frame);

function serviceStrip(){
 const n=engine.network,mode=EARTH_DATA.powerModes.find(m=>m.id===engine.powerMode());
 return `<section class="service-summary"><div><small>${esc(n.id)} · LOCAL NETWORK</small><h3>${esc(mode.label)}</h3></div><div class="circuit-badges">${[['light','Lighting'],['extraction','Extraction'],['surveillance','Surveillance']].map(([id,label])=>`<span class="${engine.channelOn(id)?'on':'off'}">${engine.channelOn(id)?'●':'○'} ${label}</span>`).join('')}</div><p>Spare parts: <b>${engine.state.parts}/24</b> · Distributor: ${esc(ROOM_BY_ID[n.cabinetRoom].title)}</p></section>`;
}
function cameraDiagram(frame){
 const cam=EARTH_DATA.cameras.find(c=>c.id===frame.camera),r=ROOM_BY_ID[frame.room];
 const left=Math.max(35,cam.x-cam.range),right=cam.x+50,span=right-left,sx=x=>40+(x-left)/span*820,sy=z=>52+(z-25)/200*218;
 let shapes='';
 const solids=[...r.props.filter(p=>p.solid),...(frame.closedGate&&r.gate?[r.gate]:[])];
 for(const p of solids)if(p.x+p.w>left&&p.x<right)shapes+=`<rect x="${sx(p.x)}" y="${sy(p.z)}" width="${p.w/span*820}" height="${Math.max(4,p.d/200*218)}" class="camera-obstacle"/>`;
 const points=frame.points.map(p=>`<g transform="translate(${sx(p.x)},${sy(p.z)})"><circle r="${p.heavy?10:7}" class="camera-${p.type}"/><path d="M-15 0H15 M0-15V15" class="camera-cross"/><text y="-20" text-anchor="middle">${p.type==='person'?'PERSON':p.confined?'ENCLOSURE':p.heavy?'LONG SHAPE':'MOVEMENT'}</text></g>`).join('');
 return `<svg class="camera-diagram" viewBox="0 0 900 320" role="img" aria-label="One-off tactical camera reading: obstacles and presences in its field"><defs><clipPath id="camclip"><rect x="40" y="38" width="820" height="246"/></clipPath><pattern id="camgrid" width="41" height="22" patternUnits="userSpaceOnUse"><path d="M41 0H0V22" fill="none" stroke="#607d7130"/></pattern></defs><rect x="40" y="38" width="820" height="246" fill="url(#camgrid)"/><g clip-path="url(#camclip)">${shapes}${points}</g><path d="M${sx(cam.x)} 155 l-16 -12v24Z" fill="#dfc794"/><text x="42" y="21">${esc(frame.camera)} / CHAMP BORNE / ${frame.powered?'LIGHT AVAILABLE':'SERVICE VISION'}</text><text x="42" y="305">TACTICAL RECONSTRUCTION · FROZEN READING · NO CONTINUOUS VIDEO</text></svg>`;
}
function showCameraReport(id){
 const f=engine.state.cameraFrames[id];if(!f)return;
 returnTo='game';const age=Math.max(0,Math.floor(engine.state.playSeconds-f.time));
 open('cameraReport',header('SURVEILLANCE · ONE-OFF CAPTURE',ROOM_BY_ID[f.room].title)+`<div class="camera-readout"><span>${esc(id)}</span><strong>Reading of ${age} s</strong><span>${f.points.length} trace${f.points.length>1?'s':''} in the field</span></div>${cameraDiagram(f)}<p>This reading reflects the positions at the moment of capture. Furniture blocks the view; a presence out of frame isn't reported. Off-screen rooms aren't simulated continuously, except pursuits already under way.</p><div class="actions"><button class="primary" data-act="resume">Back to the field</button><button data-act="cameraTrack" data-room="${f.room}">Track this room on the map</button></div>`,'camera-panel');
}
function showServicePanel(station){
 returnTo='game';let body='';
 if(station.kind==='powercab'){
  body=`<p>Two departures can work together. Selecting prepares the manoeuvre; it switches nothing until you have held <b>E for 2.5 seconds on the spot</b>.</p><div class="service-options">${EARTH_DATA.powerModes.map(m=>`<article class="${m.id===engine.powerMode()?'current':''}"><small>${m.id===engine.powerMode()?'IN SERVICE':'SPLIT POSSIBLE'}</small><h3>${esc(m.label)}</h3><p>${esc(m.description)}</p><button data-act="serviceQueue" data-kind="switch" data-value="${m.id}" ${m.id===engine.powerMode()?'disabled':''}>Prepare ${esc(m.label.toLowerCase())}</button></article>`).join('')}</div><p class="fine">Manual locks and main tasks stay usable. Natural light isn't cut. A story failure isn't repaired by simply splitting the power.</p>`;
 }else if(station.kind==='workbench'){
  body=`<p>Assembly finishes at the workbench, not in this menu. Releasing E, moving or taking a hit interrupts the work without using parts.</p><div class="service-options workshop">${EARTH_DATA.recipes.map(r=>`<article><small>${r.cost} PARTS · ${r.duration.toLocaleString('fr-FR')} S</small><h3>${esc(r.label)}</h3><p>Reserve: ${engine.state.inventory[r.item]}/${r.capacity||9}</p><button data-act="serviceQueue" data-kind="craft" data-value="${r.id}" ${engine.state.parts<r.cost||engine.state.inventory[r.item]>=(r.capacity||9)?'disabled':''}>Prepare the assembly</button></article>`).join('')}</div>${sensorWorkbench()}<p class="fine">M held for 3.5 seconds at the threshold also repairs a worn or broken bar: three parts and one replacement allowed per door.</p>`;
 }else{
  body=`<p>Power the Surveillance departure, then hold <b>E for 1.5 seconds at the terminal</b> for a capture. Old images can still be viewed even after a power cut.</p><div class="service-options workshop">${engine.network.cameraIds.map(id=>{const c=EARTH_DATA.cameras.find(c=>c.id===id),f=engine.state.cameraFrames[id];return `<article><small>${id} · ${engine.channelOn('surveillance')?'AVAILABLE':'OFFLINE'}</small><h3>${esc(c.label)}</h3><p>Limited range · obstacles mask.</p><button data-act="serviceQueue" data-kind="capture" data-value="${id}" ${engine.channelOn('surveillance')?'':'disabled'}>Prepare the capture</button>${f?`<button data-act="cameraReview" data-camera="${id}">Last reading (${Math.floor(engine.state.playSeconds-f.time)} s)</button>`:''}</article>`;}).join('')}</div>`;
 }
 open('service',header(engine.network.id+' · INFRASTRUCTURE',station.label)+serviceStrip()+investigationTerminalEntry(station)+securityTerminalEntry(station)+body+`<div class="actions"><button data-act="close">Close the board</button></div>`,'service-panel');
}


function containmentSummary(){
 const records=Object.values(engine.state.containment.records),sealed=Object.values(engine.state.containment.pads).filter(p=>p.status==='sealed').length;
 return `<div class="containment-metrics"><span><b>${engine.state.inventory.capsules}/4</b> cartouches</span><span><b>${sealed}</b> occupied enclosures</span><span><b>${records.filter(r=>r.studied).length}</b> unique studies</span></div>`;
}
function showContainment(pad,confirmRelease=false){
 returnTo='game';const p=engine.podState(pad.id),record=engine.state.containment.records[p.sample];
 let body='';
 if(confirmRelease){
  body=`<div class="alert"><b>The specimen will become a threat again.</b><p>The cartridge won't be returned. The control prepares the opening; you'll then have to hold E for two seconds on the spot.</p></div><div class="actions"><button data-act="containQueue" data-kind="release" class="danger-action">Prepare the release</button><button data-act="containBack" data-pad="${pad.id}">Keep the enclosure closed</button></div>`;
 }else if(p.status==='sealed'){
  const cr=EARTH_DATA.creatures.find(c=>c.id===record?.kind);
  body=`<div class="specimen-display"><div class="specimen-symbol" aria-hidden="true">${p.preset==='flyer'?'⋈':'⋇'}</div><div><small>IDENTITY ${esc(p.sample)} · RESISTANCE ${Math.ceil(p.integrity)} %</small><h3>${esc(cr?.name)}</h3><p>${record?.studied?'Study already kept for this identity.':'Observing under enclosure needs three still, exposed seconds.'}</p></div></div><p>The specimen no longer patrols, but the other threats stay active in the field. A Xenomorph can break the enclosure.</p><div class="actions"><button data-act="containQueue" data-kind="study" class="primary" ${record?.studied?'disabled':''}>Prepare the study</button><button data-act="containConfirm" data-pad="${pad.id}">Release the specimen…</button></div>`;
 }else if(p.status==='armed'){
  body=`<h3>Bait active · ${Math.max(0,Math.ceil(p.expiresAt-engine.time))} secondes</h3><p>Setting: ${p.preset==='flyer'?'Flyers (Fly)':'Crawlers (Tick / Facehugger)'}. Lure the right creature into the plate's band; it must stay there 0.8 seconds.</p><p class="fine">The bait can also attract an incompatible organism. The menu suspends the simulation, but doesn't erase a pursuit.</p><div class="actions"><button data-act="resume" class="primary">Get back under cover</button><button data-act="containQueue" data-kind="recover" ${engine.state.inventory.capsules>=4?'disabled':''}>Prepare dismantling</button></div>`;
 }else if(p.status==='broken'){
  body='<div class="alert">The frame is broken. It can no longer be armed in this campaign.</div>';
 }else{
  body=`<p>One cartridge and two seconds of exposed work. The bait works for 45 seconds; only a continuous presence in the right band triggers the capture.</p><div class="service-options">${EARTH_DATA.containmentPresets.map(preset=>`<article><small>1 CARTRIDGE · 2 S</small><h3>${esc(preset.label)}</h3><p>${esc(preset.description)}</p><button class="primary" data-act="containQueue" data-kind="arm" data-preset="${preset.id}" ${engine.state.inventory.capsules<=0?'disabled':''}>Prepare ${esc(preset.label.toLowerCase())}</button></article>`).join('')}</div>${pad.tutorial?`<div class="calibration-box"><h3>Learn without wasting</h3><p>Dry calibration in 1.5 seconds, with no enemy added and no cartridge used. The waking chapter stays a learning space.</p><button data-act="containQueue" data-kind="calibrate">Prepare the calibration</button></div>`:''}`;
 }
 open('containment',header('LOCAL CONTAINMENT · ORIGINAL DEVICE',pad.label)+containmentSummary()+body+`<div class="actions"><button data-act="investigations">Investigations</button><button data-act="objectives">Objectives</button><button data-act="fieldReport">Summaries</button><button data-act="archiveIndex">Documents found</button><button data-act="security">Sentries · 4</button><button data-act="sensors">Probe receiver</button><button data-act="containRegister">Read the register</button><button data-act="close">Close the board</button></div>`,'containment-panel');
}
function showContainmentRegister(){
 if(!started){showTitle();return;}returnTo='game';engine.cancelInteraction();
 const recs=Object.values(engine.state.containment.records).sort((a,b)=>b.first-a.first),labels={sealed:'Contained',released:'Released',escaped:'Enclosure breached'};
 const studies={facehugger:'Movement stops when the net holds the body. The parasitic phase is not simulated through this enclosure. A release brings back the same leap risk.',tick:'The shell is immobilised without erasing the danger traces left before. The mechanical net is a convention of this adaptation, not a device attested on screen.',fly:'The enclosure filters the specimen\'s sprays while it stays closed. Jets already fired and outside residue don\'t disappear. Flight remains an abstraction on the play plane.'};
 open('containRegister',header('ENCOUNTER TRACEABILITY','Containment register')+containmentSummary()+`<p>Each line is a game encounter identity, not a new canonical individual. Capturing then releasing several times doesn't multiply the studies.</p><div class="specimen-records">${recs.length?recs.map(rec=>`<article class="specimen-record"><div><small>${esc(rec.id)} · ${labels[rec.lastStatus]||'Reading'} · ${Math.floor(rec.first/60)}:${String(Math.floor(rec.first%60)).padStart(2,'0')}</small><h3>${esc(EARTH_DATA.creatures.find(c=>c.id===rec.kind)?.name)}</h3><p>${esc(ROOM_BY_ID[rec.room].title)} · ${esc(rec.pad)}</p></div><div><strong>${rec.studied?'Study kept':'Study to do'}</strong><p>${rec.studied?esc(studies[rec.kind]):'E at the sealed plate, then hold E for three seconds.'}</p>${ROOM_BY_ID[rec.room].chapter===engine.chapter.id?`<button data-act="containTrack" data-room="${rec.room}">Track the reading's place</button>`:''}</div></article>`).join(''):'<p class="empty-register">No specimen contained. The plates are on the sector map; the workbenches assemble cartridges.</p>'}</div><p class="fine">The studies above are original observations of the adaptation. Off screen, occupied enclosures stay inert.</p><div class="actions"><button data-act="resume" class="primary">Back to the field</button><button data-act="map">Sector map</button></div>`,'containment-register');
}

// V6 receiver: finite, dated, anonymous measurements. The menu is paused, not a live radar.
function sensorObservation(d) {
 const f=d.received;
 if(!f)return '<p class="sensor-observation">No reading received. Measuring starts after placement.</p>';
 const age=Math.max(0,Math.floor(engine.time-f.time)),label={movement:'Movement measured',quiet:'No movement measured',unknown:'Room not observed'}[f.result];
 return `<div class="sensor-observation ${f.result}"><strong>${label}</strong><small>READING FROM ${age} S · ${f.scope==='local'?'LOADED ROOM':f.scope==='partial'?'PURSUITS ONLY':'OFF SCREEN'}</small><div class="sensor-directions" aria-label="Approximate direction of the movement">${[['left','Left'],['near','Near'],['right','Right']].map(([id,l])=>`<span class="${f.directions.includes(id)?'detected':''}">${f.directions.includes(id)?'●':'—'} ${l}</span>`).join('')}</div></div>`;
}
function sensorWorkbench(){
 return `<section class="sensor-workbench"><h3>Probe upkeep</h3><p>Two parts and three seconds of work. Bring the device; at least twenty seconds of battery must have been used. No remote recovery.</p><div class="service-options">${Object.values(engine.state.sensors.units).map(d=>`<article><small>${d.id} · ${d.status==='carried'?'IN THE BAG':'LEFT IN THE FIELD'}</small><h3>${Math.ceil(d.battery)} / 180 s</h3><button data-act="sensorCharge" data-unit="${d.id}" ${d.status!=='carried'||d.battery>160||engine.state.parts<2?'disabled':''}>Prepare reconditioning</button></article>`).join('')}</div></section>`;
}
function sensorMapLine(room){
 const devices=Object.values(engine.state.sensors.units).filter(d=>d.status==='deployed'&&d.room===room);
 return devices.length?`<p class="sensor-map-note">Probes placed: ${devices.map(d=>esc(d.id)).join(' · ')} · known place, not a creature's position</p>`:'';
}
function sensorDepartureWarning(){
 const left=Object.values(engine.state.sensors.units).filter(d=>d.status==='deployed'&&ROOM_BY_ID[d.room].chapter===engine.chapter.id);
 return left.length?`<div class="alert sensor-departure"><b>${left.length} sonde${left.length>1?'s':''} still in the field.</b><p>${left.map(d=>`${d.id} — ${esc(ROOM_BY_ID[d.room].title)}`).join('<br>')}. The transfer leaves the sector. These devices won't come back to your bag automatically.</p></div>`:'';
}
function showSensors(focusId=null){
 if(!started){showTitle();return;}returnTo='game';engine.cancelInteraction();
 const units=Object.values(engine.state.sensors.units),names={movement:'Unidentified movement',quiet:'No more movement measured',unknown:'Area not observed'};
 const cards=units.map(d=>{
  const link=engine.sensorLink(d.id),local=d.room===engine.room.id,field=d.status==='deployed',nearby=field&&local&&Math.abs(d.x-engine.player.x)<=86&&Math.abs(d.z-engine.player.z)<=31;
  return `<article class="sensor-card ${focusId===d.id?'selected':''}"><div class="sensor-card-head"><span class="sensor-unit-icon" aria-hidden="true">⌁</span><div><small>REUSABLE UNIT</small><h3>${d.id}</h3></div><span class="sensor-link ${link.ok?'linked':''}">${esc(link.reason)}</span></div><p class="sensor-location">${field?esc(ROOM_BY_ID[d.room].title):'In your gear'}</p><div class="sensor-battery"><meter min="0" max="180" value="${d.battery}" aria-label="Battery of ${d.id}"></meter><b>${Math.ceil(d.battery)} s</b></div><p class="fine">${field?'Battery computed on simulation time.':'The reserve is kept in the bag, with no passive recharge.'}</p>${field?sensorObservation(d):'<p>Placement: <b>1 held</b> on a clear spot. The probe stays walkable.</p>'}<div class="sensor-actions">${nearby?`<button data-act="sensorRecover" data-unit="${d.id}" class="primary">Prepare the recovery</button>`:''}${field?`<button data-act="sensorPulse" data-unit="${d.id}" ${engine.sensorPulseAllowed(d.id)?'':'disabled'}>Emit a lure · 25 s</button>`:''}${field&&ROOM_BY_ID[d.room].chapter===engine.chapter.id?`<button data-act="sensorTrack" data-room="${d.room}">Track the probe</button>`:''}</div>${field?`<p class="fine">Emission: only in the loaded room, four seconds, twelve seconds of delay. The simulation resumes at the command; no creature is moved instantly.</p>`:''}</article>`;
 }).join('');
 const history=engine.state.sensors.history.slice(-12).reverse();
 open('sensors',header('FIELD · LOCAL, DATED READINGS','Proximity receiver')+`<p class="sensor-intro">A passage is not an identification. Your own movements and your companions' can also trigger the probes. <b>Time suspended: the readings stay frozen while you consult this.</b></p><div class="sensor-grid">${cards}</div><div class="actions"><button data-act="sensorDeploy" ${units.some(d=>d.status==='carried'&&d.battery>0)&&engine.handsFree(true)?'':'disabled'}>Prepare a placement · E held</button><button data-act="resume" class="primary">Back to the field</button></div><details class="sensor-contract"><summary>Range, obstacles and off-screen rooms</summary><p>460 units around the sensor, visibility masked by furniture and bulkheads. The receiver reaches two reachable, open inner doors at most. A closed bar can cut the relay.</p><p>Off screen, only pursuit routes already under way feed a partial reading. The other inhabitants stay dormant: the receiver then shows "not observed", never "safe". The chapters are not linked by radio.</p></details><section class="sensor-history"><h3>Latest observations received</h3>${history.length?history.map(h=>`<div><small>${h.unit} · ${Math.floor(h.time/60)}:${String(Math.floor(h.time%60)).padStart(2,'0')}</small><p>${esc(names[h.result])} — ${esc(ROOM_BY_ID[h.room].title)}</p></div>`).join(''):'<p>No reading sent yet. The last forty events are kept in the save.</p>'}</section>`,'sensor-panel');
}

// V8 evidence board. Texts are displayed only after physical collection; terminal authority stays in the engine.
function investigationTerminalEntry(station){
 if(station.kind!=='cameraConsole')return '';
 const d=EARTH_DATA.investigations.find(d=>d.station===station.id);if(!d)return '';
 const info=engine.investigationInfo(d.id);
 return `<section class="evidence-terminal"><div><small>DOCUMENT CROSS-CHECK · OPTIONAL</small><h3>${esc(d.title)}</h3><p>${info.owned.length}/3 sources found · ${info.decision?'decision already kept':'no document required by the main campaign'}</p></div><button data-act="investigationTerminal" data-dossier="${d.id}">Open the investigation at the terminal</button></section>`;
}
function showInvestigations(){
 if(!started){showTitle();return;}returnTo='game';engine.cancelInteraction();
 const ds=EARTH_DATA.investigations.filter(d=>EARTH_DATA.chapters.findIndex(c=>c.id===d.chapter)<=engine.state.chapter);
 open('investigations',header('DOCUMENTS FOUND · NO AUTOMATIC EVIDENCE','The evidence we keep')+`<p class="lede">Three documents, three roles to link. A conclusion never replaces a rescue.</p><div class="dossier-grid">${ds.map(d=>{const i=engine.investigationInfo(d.id),past=d.chapter!==engine.chapter.id;return `<article class="dossier-card"><small>${esc(d.chapter)} · ${past?'SECTOR LEFT':'ACTIVE SECTOR'}</small><h3>${esc(d.title)}</h3><p>${esc(d.question)}</p><div class="proof-progress" aria-label="${i.owned.length} sources found out of three">${d.proofs.map(p=>`<i class="${i.owned.includes(p)?'acquired':''}"></i>`).join('')}<span>${i.owned.length}/3</span></div><p>${i.decision?(i.decision.channel==='local'?'Local copy sealed':'Emission recorded'):past?'No decision recorded at departure':'Cross-check to do at the terminal'}</p><button data-act="investigationOpen" data-dossier="${d.id}">Read the sources</button></article>`;}).join('')}</div><div class="actions"><button data-act="objectives">Objectives & archives</button><button data-act="fieldReport">Sector summary</button><button data-act="resume" class="primary">Back to the field</button></div><p class="fine">These investigations are original. Consulting freezes time; the preservation is then done on the spot, exposed to danger.</p>`,'investigation-board');
}
function showInvestigation(id,physical=false){
 if(!started)return;
 const info=engine.investigationInfo(id);if(!info||EARTH_DATA.chapters.findIndex(c=>c.id===info.definition.chapter)>engine.state.chapter)return;
 const d=info.definition;if(investigationId!==id){investigationId=id;investigationAnswer=['','',''];}
 if(!physical)engine.cancelInteraction();
 physical=physical&&engine.pending?.type==='investigation-v8'&&engine.pending.id===id;returnTo='game';
 const sources=[d.proofs[2],d.proofs[0],d.proofs[1]],available=info.owned.length===3,done=info.decision;
 const cards=sources.map(pid=>{
  const r=EARTH_DATA.rooms.find(r=>r.archive.id===pid),owned=engine.state.archives.includes(pid);
  return `<article class="evidence-card ${owned?'acquired':'missing'}"><small>${owned?esc(pid)+' · DOCUMENT PICKED UP':'SOURCE NOT FOUND'}</small><h3>${owned?esc(r.archive.title):'A piece of the file is missing'}</h3><p>${owned?esc(r.archive.text):'The logbook doesn\'t provide the content of a missing document. Find this archive in the field.'}</p><footer>${esc(r.title)}${!owned&&r.chapter===engine.chapter.id?`<button data-act="track" data-room="${r.id}">Track the place</button>`:''}</footer></article>`;
 }).join('');
 const choices=d.roles.map((role,i)=>`<label class="proof-slot"><b>${i+1}. ${esc(role)}</b><select data-proof-slot="${i}" aria-label="Source : ${esc(role)}" ${!available||done?'disabled':''}><option value="">Match a source…</option>${sources.map(pid=>{const r=EARTH_DATA.rooms.find(r=>r.archive.id===pid);return `<option value="${pid}" ${investigationAnswer[i]===pid?'selected':''}>${pid} · ${esc(r.archive.title)}</option>`;}).join('')}</select></label>`).join('');
 let action=done?`<section class="dossier-conclusion"><small>${done.channel==='local'?'LOCAL COPY SEALED':'EMISSION RECORDED'}</small><h3>Cross-check kept</h3><p>${esc(d.conclusion)}</p><p>${esc(done.channel==='local'?d.localEnding:d.networkEnding)}</p><p class="fine">Recorded at ${Math.floor(done.time/60)}:${String(Math.floor(done.time%60)).padStart(2,'0')} of simulation. Source: the three archives above.</p></section>`:
 `<div class="association-grid">${choices}</div><p id="associationStatus" role="status" class="association-status">${available?'The three sources are present. Match each document to the role it proves.':'Recover the three documents before validating a match.'}</p>${physical?`<div class="conservation-options"><article><h3>Keep locally</h3><p>Two seconds with E at the terminal. No emission added. The copy stays local.</p><button data-act="investigationQueue" data-channel="local" ${available?'':'disabled'}>Prepare the local copy</button></article><article><h3>Broadcast on the internal network</h3><p>Four seconds with E. Surveillance must stay powered. The terminal makes noise during the work.</p><button data-act="investigationQueue" data-channel="network" ${available&&engine.channelOn('surveillance')?'':'disabled'}>Prepare the broadcast</button><small>${engine.channelOn('surveillance')?'Surveillance powered':'Surveillance offline'}</small></article></div><p class="fine">One-off choice, applied only after the hold is finished. No resource bonus, no external recipient simulated.</p>`:`<p class="alert">Viewing only. ${d.chapter===engine.chapter.id?'Go to the terminal in '+esc(ROOM_BY_ID[d.room].title)+' to keep this investigation.':'The sector has been left; no decision can be written retroactively.'}</p>`}`;
 open('investigation',header(d.chapter+' · OPTIONAL INVESTIGATION',d.title)+`<p class="lede">${esc(d.question)}</p><div class="evidence-grid">${cards}</div>${action}<div class="actions">${!done?'<button data-act="investigationReset">Clear the match</button>':''}${!done&&d.chapter===engine.chapter.id?`<button data-act="track" data-room="${d.room}">Track the terminal</button>`:''}<button data-act="investigations">All investigations</button><button data-act="close" class="primary">Back to the field</button></div><p class="fine">Original cross-check of the game's documents. Not a new canonical fact about the series.</p>`,'investigation-detail');
}
function showObjectives(){
 if(!started){showTitle();return;}returnTo='game';engine.cancelInteraction();
 const all=EARTH_DATA.rooms.filter(r=>r.chapter===engine.chapter.id),list=all.filter(r=>objectiveFilter==='main'?!r.optional:objectiveFilter==='optional'?r.optional:true);
 const filters=[['all','The whole sector'],['main','Main'],['optional','Optional'],['archives','Archives']];
 open('objectives',header(engine.chapter.subtitle,'What\'s left to do')+`<nav class="tabs">${filters.map(([id,label])=>`<button data-act="objectiveFilter" data-filter="${id}" class="${id===objectiveFilter?'selected':''}">${label}</button>`).join('')}</nav><div class="objective-list">${list.map(r=>{const ar=objectiveFilter==='archives',done=ar?engine.state.archives.includes(r.archive.id):engine.state.completed.includes(r.task.id);return `<article class="objective-row ${done?'complete':''}"><span aria-hidden="true">${done?'✓':'◇'}</span><div><small>${esc(r.title)} · ${ar?'DOCUMENT':r.optional?'OPTIONAL':'MAIN'}</small><h3>${esc(ar?(done?r.archive.title:'Archive to find'):r.task.label)}</h3><p>${done?'Acquired and kept in the profile.':engine.state.visited.includes(r.id)?'Place already explored. The action still has to be done on the spot.':'Place to explore. No objective is validated by the guidance.'}</p></div><div class="actions">${ar&&done?`<button data-act="reviewArchive" data-archive="${r.archive.id}">Relire</button>`:''}<button data-act="track" data-room="${r.id}">Suivre</button></div></article>`;}).join('')}</div><div class="actions"><button data-act="investigations">Sector investigations</button><button data-act="archiveIndex">All documents found</button><button data-act="resume" class="primary">Back to the field</button></div>`,'objectives-panel');
}
function showArchiveIndex(){
 if(!started)return;returnTo='game';engine.cancelInteraction();
 const rs=EARTH_DATA.rooms.filter(r=>engine.state.archives.includes(r.archive.id));
 open('archiveIndex',header('REAL COLLECTION · '+rs.length+' DOCUMENTS','The documents found')+`<p>The texts stay readable after leaving a sector. No missing document is added to this collection.</p><div class="archive-index">${rs.length?rs.map(r=>`<button data-act="reviewArchive" data-archive="${r.archive.id}"><small>${esc(r.chapter)} · ${esc(r.title)}</small><b>${esc(r.archive.title)}</b></button>`).join(''):'<p>No archive picked up for now.</p>'}</div><div class="actions"><button data-act="investigations">Cross-check the clues</button><button data-act="resume" class="primary">Back to the field</button></div>`);
}
function reviewOwnedArchive(id){
 const r=EARTH_DATA.rooms.find(r=>r.archive.id===id);if(!r||!engine.state.archives.includes(id)){notify('This document hasn\'t been found.');return;}
 engine.cancelInteraction();returnTo='game';open('archive',header(r.chapter+' · '+r.title,r.archive.title)+`<p class="lede">${esc(r.archive.text)}</p><p class="fine">Original note of the adaptation, found in the field. Rereading it gives no gain.</p><div class="actions"><button data-act="archiveIndex">The other documents</button><button data-act="investigations">Investigation board</button><button class="primary" data-act="resume">Back to the field</button></div>`);
}
function showFieldReport(chapterId=engine.chapter.id){
 if(!started)return;returnTo='game';engine.cancelInteraction();
 const r=sectorReportV8(engine.state,chapterId);if(!r||EARTH_DATA.chapters.findIndex(c=>c.id===chapterId)>engine.state.chapter)return;
 const ds=EARTH_DATA.investigations.find(d=>d.chapter===chapterId),labels={'not-met':'Not met',follow:'On site · follows the group',wait:'On site · waiting',down:'Downed, not evacuated',rescued:'Evacuated',left:'Stayed in the sector'};
 open('fieldReport',header('SUMMARY DERIVED FROM THE RECORDED ACTIONS',r.title)+`<nav class="tabs">${EARTH_DATA.chapters.slice(0,engine.state.chapter+1).map(c=>`<button data-act="fieldReport" data-chapter="${c.id}" class="${c.id===chapterId?'selected':''}">${c.id}</button>`).join('')}</nav><div class="report-state"><b>${r.status==='closed'?'Sector left':'Active sector'}</b><span>${r.departure?r.departure.provenance==='recorded'?'Departure recorded at '+Math.floor(r.departure.time/60)+':'+String(Math.floor(r.departure.time%60)).padStart(2,'0'):'Reconstructed summary · historical date unknown':'You can still complete the optional actions.'}</span></div><div class="stats-grid report-metrics">${[['Main',r.main],['Optional',r.optional],['Archives',r.archives],['Places',r.places]].map(([label,n])=>`<div><strong>${n.done}/${n.total}</strong><span>${label}</span></div>`).join('')}</div><section class="report-section"><h3>The people, not just their signal</h3>${r.people.length?r.people.map(p=>`<div class="person-outcome"><b>${esc(p.name)}</b><span>${p.medical?'Medical evacuation · still injured':labels[p.status]}</span><small>${esc(ROOM_BY_ID[p.room].title)}</small></div>`).join(''):'<p>None of the four secondary rescues is assigned to this sector.</p>'}</section><section class="report-section"><h3>${esc(ds.title)}</h3><p>${r.dossier.proofs.length}/3 sources found. ${r.dossier.decision?(r.dossier.decision.channel==='local'?'Local copy sealed.':'Emission recorded.'):'No decision recorded.'}</p>${r.dossier.decision?`<p>${esc(ds.conclusion)}</p><p class="fine">${esc(r.dossier.decision.channel==='local'?ds.localEnding:ds.networkEnding)}</p>`:''}<button data-act="investigationOpen" data-dossier="${ds.id}">Read the file's documents</button></section><section class="report-section"><h3>The equipment and the observations</h3><p>${r.studies.length} study${r.studies.length>1?'s':''} of a specimen kept${r.studies.length>1?'s':''} · ${r.turbineStopped}/1 turbine locked out.</p><p>${r.probesLeft.length?r.probesLeft.map(u=>esc(u.id)+' — '+esc(ROOM_BY_ID[u.room].title)).join('<br>'):'No probe left in this sector.'}</p></section><div class="actions"><button data-act="exportFieldReport">Export the JSON report</button><button data-act="export">Export the save</button><button data-act="close" class="primary">Back</button></div><p class="fine">The report is neither an importable profile nor a real network send. It doesn't judge a "good" or "bad" ending and doesn't change the established events.</p>`,'field-report-panel');
}

// V9 controls and read-only registry share one display; only physical service context authorizes actions.
const SECURITY_LABELS_V9={off:'Powered down',scan:'Optical watch',alarm:'Local alarm',cooldown:'Re-arming',stunned:'Blinded for a while',isolated:'Locked out',broken:'Out of service'};
function securityTerminalEntry(station){
 const d=engine.localSecurity;return d&&d.control.id===station.id?`<section class="security-terminal"><div><small>OPTICAL CONTROL · ${d.id}</small><h3>The room's sentry</h3><p>Surveillance also powers its sweep. Locking out this device doesn't cut the cameras.</p></div><button data-act="securityOpen" data-id="${d.id}">Check the sentry</button></section>`:'';
}
function securityMapLine(room){
 const d=EARTH_DATA.securityStations.find(d=>d.room===room);if(!d)return '';const u=engine.securityUnit(d.id);
 return `<p class="security-map">${d.id} · ${u.firstSeen===null?'Not observed':room===engine.room.id?SECURITY_LABELS_V9[engine.securityMode(d.id)]:'Last state: '+SECURITY_LABELS_V9[u.lastMode]+' · '+Math.floor(engine.state.playSeconds-u.lastSeen)+' s'}</p>`;
}
function showSecurity(id=null,local=false){
 if(!started){showTitle();return;}returnTo='game';
 const authorized=local&&engine.pending?.type==='security-v9'&&engine.pending.id===id;
 const defs=EARTH_DATA.securityStations.filter(d=>EARTH_DATA.chapters.findIndex(c=>c.id===d.chapter)<=engine.state.chapter&&(!authorized||d.id===id));
 const cards=defs.map(d=>{const u=engine.securityUnit(d.id),here=d.room===engine.room.id,known=u.firstSeen!==null,mode=here?engine.securityMode(d.id):u.lastMode;
 return `<article class="security-card ${known?mode:'unknown'}"><div class="security-card-title"><span>${d.id}</span><small>${here?'LOADED ROOM':'OFF SCREEN · LAST OBSERVATION'}</small></div><h3>${esc(d.name)}</h3><strong class="security-status">${known?SECURITY_LABELS_V9[mode]:'Device not observed'}</strong>${known?`<p>Integrity ${Math.ceil(u.integrity)}/100 · ${u.alarms} alarme${u.alarms>1?'s':''} recorded${u.alarms>1?'s':''}.<br>Observation from ${Math.floor(engine.state.playSeconds-u.lastSeen)} s.</p>`:'<p>Go to the room or its control to examine this device.</p>'}${authorized?`<div class="security-operations"><button class="primary" data-act="securityQueue" data-id="${d.id}" data-kind="isolate" ${u.isolated||u.integrity<=0?'disabled':''}>Prepare the lockout · 3 s</button><button data-act="securityQueue" data-id="${d.id}" data-kind="test" ${mode!=='scan'?'disabled':''}>Prepare a sound test · 1.5 s</button></div><p class="fine">No cost or reward. The action is done by holding E on the spot. The test sets off a real alarm in the game.</p>`:d.chapter===engine.chapter.id?`<button data-act="track" data-room="${d.room}">Track the control on the map</button>`:''}</article>`;}).join('');
 const events=[...engine.state.security.events].reverse();const labels={alarm:'Alarm',isolated:'Lockout',impact:'Impact',disabled:'Destruction',stunned:'Blinding'};
 open('security',header(authorized?'LOCAL CONTROL · EXPOSED ACTION':'FIELD REGISTER · 4','The complex\'s eyes')+`<p class="lede">Two seconds in the sensor's gaze can set off six seconds of alarm. The sound attracts creatures already present; none appears because of the device.</p><div class="security-grid">${cards}</div><div class="security-notice"><h3>The Surveillance departure is shared</h3><p>Work: cameras and sentries powered down. Observation or Stealth: both are powered. Doors, turbines and objectives stay independent.</p><p>F at the foot: blind it for six seconds at the normal cost of a shove. Three weapon hits destroy the detector. Only a local control can lock it out without firing.</p></div>${events.length?`<h3>Latest events</h3><div class="security-history">${events.slice(0,12).map(e=>`<p><time>${Math.floor(e.time/60)}:${String(Math.floor(e.time%60)).padStart(2,'0')}</time> ${e.id} · ${labels[e.kind]} · ${esc(ROOM_BY_ID[e.room].title)}</p>`).join('')}</div>`:''}<p class="fine">Original equipment of this adaptation. This register controls nothing remotely. Off-screen rooms are not simulated; the menu suspends the clock.</p><div class="actions"><button class="primary" data-act="close">Back</button></div>`,'security-panel');
}

/** Source registry: not a completion badge. Photographic identities are represented by stylized game silhouettes. */
function showFidelity(tab='places'){
 const data=EARTH_DATA.fidelity;
 const tabs=[['places','Places & joins'],['cast','Silhouettes'],['gear','Weapons & equipment'],['limits','What\'s missing']];
 let body='';
 if(tab==='cast')body=`<div class="reference-cast">${EARTH_DATA.referenceCast.map(p=>`<article><canvas width="230" height="230" data-portrait="${p.id}" aria-label="Stylised silhouette of ${esc(p.name)}"></canvas><h3>${esc(p.name)}</h3><p>${esc(getEarthRasterPreviewPoseV12(p.id)?.referenceNote||p.note)}</p><small>${esc(p.status)}${getEarthRasterPreviewPoseV12(p.id)?'<br>'+esc(getEarthRasterPreviewPoseV12(p.id).referenceLabel||'Rescue outfit · preview'):''}</small></article>`).join('')}</div><p>Twenty-five reference silhouettes, not twenty-five playable characters nor twenty-five NPCs added to the campaign. Faces stay stylised; several outfit variants are missing.</p>`;
 else if(tab==='gear')body=`<div class="reference-gear-active"><b>Current issue: ${esc(engine.weaponCaption)}</b><div class="actions"><button data-act="switchGear">6 · Change acquired issue</button><button data-act="foam">7 · Foam on an immobilised target</button></div><p>Joe: MCS-X / Maxim 9 with 6. KSG-AL: optional pickup at the Maginot armoury. Guillotine cutter: observation in the common room, then the blade in the rescue chapter. Effects and quantities are original rules.</p></div><div class="reference-equipment">${data.equipment.map(p=>`<article><h3>${esc(p.name)}</h3><b>${esc(p.status)}</b><p>${esc(p.note)}</p>${['mcsx','maxim9','wy-pistol','ksg-al','kriss'].includes(p.id)?`<canvas width="350" height="85" data-weapon="${p.id}" aria-label="Silhouette of the equipment"></canvas>`:''}</article>`).join('')}</div>`;
 else if(tab==='limits')body=`<div class="reference-warning"><h3>Goal: get closer to 1:1. Current status: partial adaptation.</h3><p>${esc(data.locationScope)} ${esc(data.layout)}</p></div>${data.missing.map(t=>`<p class="reference-missing">To complete — ${esc(t)}</p>`).join('')}<h3>Sources consulted</h3>${data.sources.map(s=>`<article class="reference-source"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a><p>${esc(s.scope)}</p></article>`).join('')}`;
 else body=`<p>${esc(data.layout)} The referenced places don't reproduce their official plans. The imagined annexes are identified.</p><div class="reference-places">${EARTH_DATA.chapters.map(c=>`<section><h3>${esc(c.subtitle)}</h3>${EARTH_DATA.rooms.filter(r=>r.chapter===c.id).map(r=>`<article><b>${esc(r.title)}</b><small>${esc(r.fidelity.status)}</small><p>${r.portals.filter(d=>d.kind==='door').map(d=>`↔ ${esc(ROOM_BY_ID[d.to].title)} <em>(${esc(d.anchor.kind)})</em>`).join('<br>')}</p><button data-act="track" data-room="${r.id}" ${!started||c.id!==engine.chapter.id?'disabled':''}>Track in the sector</button></article>`).join('')}</section>`).join('')}</div>`;
 open('fidelity',header('NEVERLAND REFERENCES','Places, silhouettes & issue')+`<nav class="reference-tabs">${tabs.map(([id,label])=>`<button data-act="fidelity" data-tab="${id}" class="${tab===id?'primary':''}">${label}</button>`).join('')}</nav>${body}<div class="actions"><button data-act="close">Back</button></div>`,'reference-panel');
 drawFidelityCanvasesV12();
}
function drawFidelityCanvasesV12(){
 for(const canvas of document.querySelectorAll('[data-portrait]')){const c=canvas.getContext('2d');c.fillStyle='#15292d';c.fillRect(0,0,230,230);c.strokeStyle='#314d4c';c.beginPath();c.moveTo(18,208);c.lineTo(212,208);c.stroke();drawReferenceHumanV11(c,113,208,canvas.dataset.portrait,{scale:1.45,time:0,facing:1,chapter:canvas.dataset.portrait==='wendy'?0:engine.state.chapter,weapon:'none',...(getEarthRasterPreviewPoseV12(canvas.dataset.portrait)||{})});}
 for(const canvas of document.querySelectorAll('[data-weapon]')){const c=canvas.getContext('2d');c.fillStyle='#23363a';c.fillRect(0,0,350,85);c.save();c.translate(100,42);c.scale(3,3);drawReferenceWeaponV11(c,0,0,canvas.dataset.weapon);c.restore();}
}

document.addEventListener('earth-raster-ready-v12',()=>{if(modal==='fidelity')drawFidelityCanvasesV12();});
