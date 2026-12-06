/* Browser shell: local-only persistence, accessible modal controls and no network dependency. */
(function(){'use strict';
const D=SoSData,g=new SoSCore.Game(),$=id=>document.getElementById(id),canvas=$('scene'),renderer=new SoSRenderer(canvas,g);
const SAVE=D.meta.saveNamespace,SETTINGS=SAVE+'.settings',RECOVERY=SAVE+'.recovery';
const vault=new SoSSupport.SaveVault(()=>localStorage,SAVE,raw=>{const probe=new SoSCore.Game();probe.importSave(raw);return true;});
let capturingBinding=null,optionsGroup='Movement',audioPreviewUntil=0;
let started=false,focusLost=false,firing=false,pointer=null,touchAim=null,storyQueue=[],storyAction=null,last=performance.now(),hudAt=0,autoAt=0,toastTimer,arrivalTimer,returnFocus=null;
const keys=new Set(),blockedKeys=new Set(),screens=['menu','panel','story','tactical'];
const padInput=new SoSControls.PadInput();let padState=null,padActive=false,padCursor=null,padNavAt=0,workTool='use',wheelPage=0,wheelSelection=0;
const esc=t=>String(t).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function readSaved(){try{return localStorage.getItem(SAVE);}catch(e){$('saveWarning').textContent='Storage unavailable. Export your save from Pause.';return null;}}
function persist(){
 if(!started)return false;
 const result=vault.write(g.exportSave());$('saveWarning').textContent=result.ok?'':result.message;
 $('saveBadge').textContent=result.ok?'LOCAL COPY REREAD':'EXPORT ADVISED';$('saveBadge').dataset.ok=String(result.ok);
 $('saveBadge').title=result.message;if(result.ok)$('continueBtn').disabled=false;return result.ok;
}
let settings={sound:false,reduced:false,contrast:false,brightness:1,audio:{},controls:{}};
try{const s=JSON.parse(localStorage.getItem(SETTINGS)||'{}');if(s&&typeof s==='object')for(const k of Object.keys(settings))if(typeof s[k]===typeof settings[k])settings[k]=s[k];}catch(e){}
const bindings=new SoSSupport.Bindings(settings.controls),keyboard=new SoSSupport.Keyboard(bindings),cueBus=new SoSSoundscape.CueBus();
const keyHeld=code=>keys.has(code)||keyboard.has(code);
settings.audio=SoSSoundscape.preferences({...settings.audio,enabled:settings.sound});
settings.controls=bindings.export();
$('sound').checked=settings.sound;$('reduceMotion').checked=settings.reduced;$('contrast').checked=settings.contrast;$('brightness').value=SoSCore.clamp(settings.brightness,.8,1.5);
function paused(){return !started||focusLost||document.hidden||screens.some(id=>$(id).classList.contains('open'));}
function clearInput(){keyboard.rearm();audioPreviewUntil=0;for(const k of keys)blockedKeys.add(k);keys.clear();firing=false;touchAim=null;g.activeWork=null;padInput.rearm();padState=null;}
function open(id){clearInput();returnFocus=document.activeElement;$(id).classList.add('open');setTimeout(()=>$(id).querySelector('button:not(:disabled),input,select')?.focus(),0);}
function close(id){if(id==='panel')capturingBinding=null;$(id).classList.remove('open');clearInput();if(returnFocus?.isConnected)returnFocus.focus();}
function toast(text){$('toast').textContent=hintText(text);$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3400);}
function arrival(text){$('roomArrival').textContent=text;$('roomArrival').classList.add('show');clearTimeout(arrivalTimer);arrivalTimer=setTimeout(()=>$('roomArrival').classList.remove('show'),2200);}
const audio=new SoSSoundscape.Mixer(settings.audio);
function hintText(text){
 const ids={E:'use',G:'shutter',K:'repair',P:'sensor',L:'lamp',T:'tracker',R:'reload',F:'decoy',H:'heal',X:'filter',V:'companion',Y:'rally',N:'fireMode',B:'convoy',O:'wheel',Tab:'map',J:'codex',I:'inventory',U:'journal',F6:'presentation',Espace:'focus',ESPACE:'focus',Ctrl:'dodge',CTRL:'dodge',Majuscule:'run'};
 return String(text).replace(/\b(Espace|ESPACE|Majuscule|Ctrl|CTRL|Tab|F6|[EGKPLTRFHXVYNBOJIU])\b/g,m=>bindings.primary(ids[m]));
}
function adaptHints(element){if(!element)return;const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode())){if(!n.parentElement.closest('script,style,kbd,.optionsBody'))n.textContent=hintText(n.textContent);}}
function commitSettings(){
 settings.controls=bindings.export();settings.audio=SoSSoundscape.preferences({...settings.audio,enabled:settings.sound});
 applySettings();audio.configure(settings.audio);
 try{localStorage.setItem(SETTINGS,JSON.stringify(settings));return true;}catch(e){toast('Settings active for this session only. Local storage is unavailable.');return false;}
}
function applySettings(){renderer.reduced=!!settings.reduced;renderer.exposure=Number($('brightness').value)||1;document.body.classList.toggle('reduced',!!settings.reduced);document.body.classList.toggle('contrast',!!settings.contrast);}
function saveSettings(){settings.sound=$('sound').checked;settings.reduced=$('reduceMotion').checked;settings.contrast=$('contrast').checked;settings.brightness=Number($('brightness').value);commitSettings();if(settings.sound)audio.unlock();audio.set(settings.sound&&!paused());}
for(const id of['sound','reduceMotion','contrast','brightness'])$(id).onchange=saveSettings;
applySettings();$('continueBtn').disabled=!readSaved();
$('presentation').onchange=()=>{g.setPresentation($('presentation').value);if(started)persist();};
function begin(load=false){
 try{
  if(load){const raw=readSaved();if(!raw)throw Error('No save to resume.');
   g.importSave(raw);if(JSON.parse(raw).schema<8){try{localStorage.setItem(SAVE+'.backup-v'+JSON.parse(raw).schema,raw);}catch(e){toast('Migration complete. Export a copy of your expedition.');}}
  }else g.newGame({difficulty:$('difficulty').value,presentation:$('presentation').value});
 }catch(e){$('saveWarning').textContent=e.message;return;}
 cueBus.reset();started=true;focusLost=false;storyQueue=[];screens.forEach(close);$('difficulty').value=g.state.difficulty;$('presentation').value=g.state.presentation;
 persist();handleEvents();
 if(!load)showStory({title:'The survey',text:'New Galveston. The wind pushes black dust against the installations. You came to inspect a worksite, not to listen to what waits beneath.'});
 if(load&&g.state.failed)showStory({title:'Expedition interrupted',text:g.state.failed},retry);
 if(load&&g.state.finished)showSummary();if(settings.sound)audio.unlock();audio.set(settings.sound&&!paused());
}
function retry(){g.retry();handleEvents();persist();}
$('continueBtn').onclick=()=>begin(true);
$('newBtn').onclick=()=>{
 if(readSaved()){
  showPanel('New crossing','CONFIRMATION','<p>Replace the expedition in progress? Remember to export your save before setting out again.</p><div class="pauseActions"><button id="confirmNew" class="primary">Start</button><button id="cancelNew">Cancel</button></div>');
  $('confirmNew').onclick=()=>begin(false);$('cancelNew').onclick=()=>close('panel');
 }else begin(false);
};
function showPanel(title,kicker,html){$('panelTitle').textContent=title;$('panelKicker').textContent=kicker;$('panelContent').innerHTML=html;open('panel');}
$('closePanel').onclick=()=>close('panel');
function readRecoveries(){
 try{const raw=localStorage.getItem(RECOVERY);if(!raw||raw.length>6000000)return [];
  const entries=JSON.parse(raw);if(!Array.isArray(entries))return [];
  return entries.slice(0,3).filter(item=>{try{if(!item||typeof item.data!=='string')return false;const check=new SoSCore.Game();check.importSave(item.data);return !check.state.failed&&!check.state.finished;}catch(e){return false;}});
 }catch(e){return [];}
}
function recordRecovery(){
 if(!started||g.state.failed||g.state.finished)return;
 try{const data=g.exportSave(),entries=readRecoveries();if(entries[0]?.data===data)return;
  localStorage.setItem(RECOVERY,JSON.stringify([{data},...entries].slice(0,3)));$('recoveryBtn').disabled=false;
 }catch(e){toast('Fallback copy unavailable. Export your save from Pause.');}
}
function showRecovery(){
 const entries=readRecoveries();
 showPanel('Fallback points','LAST THREE ROOM ENTRIES',`<p>Restoring a point replaces the expedition in progress. Events after this entry will be cancelled. Export your game first to keep a copy.</p><div class="recoveryGrid">${entries.map((item,i)=>{const q=new SoSCore.Game();q.importSave(item.data);return `<article><small>FALLBACK ${i+1} · ${esc(D.difficulties[q.state.difficulty].label)}</small><h3>${esc(q.room.name)}</h3><p>${q.state.completed.length} / 33 objectives · ${Math.floor(q.state.stats.time/60)} min · ${Math.ceil(q.p.hp)} % condition</p><button data-recover="${i}">Choose this point</button></article>`;}).join('')||'<p>No valid fallback point. Import an exported save.</p>'}</div>`);
 $('panelContent').querySelectorAll('[data-recover]').forEach(b=>b.onclick=()=>{
  const data=entries[Number(b.dataset.recover)].data;
  showPanel('Restore the fallback point?','CONFIRMATION','<p>The current progress will be replaced by that of this room entry.</p><div class="pauseActions"><button id="confirmRecovery">Restore</button><button id="cancelRecovery">Cancel</button></div>');
  $('cancelRecovery').onclick=showRecovery;
  $('confirmRecovery').onclick=()=>{try{g.importSave(data);started=true;focusLost=false;storyQueue=[];screens.forEach(close);$('difficulty').value=g.state.difficulty;$('presentation').value=g.state.presentation;persist();handleEvents();toast('Fallback point restored.');}catch(e){toast(e.message);}};
 });
}
function showJournal(){
 if(!started)return;
 const rows=[...g.state.pursuit.journal].reverse();
 showPanel('Field log','OBSERVED EVENTS · U',`<p>The last 24 logged facts. This log doesn't show enemy positions and doesn't count creatures at a distance.</p><div class="fieldJournal">${rows.map(j=>`<article><small>${Math.floor(j.time/60).toString().padStart(2,'0')}:${Math.floor(j.time%60).toString().padStart(2,'0')} · ${esc(SoSCore.ROOMS[j.room].name)}</small><p>${esc(j.text)}</p></article>`).join('')||'<p>No tactical fact logged yet.</p>'}</div>`);
}
$('recoveryBtn').onclick=showRecovery;$('recoveryBtn').disabled=readRecoveries().length===0;
function showOptions(tab='audio',group=optionsGroup){
 capturingBinding=null;optionsGroup=group;
 const tabs=[['audio','Sound and captions'],['keyboard','Keyboard'],['display','Display'],['saves','Saves']];
 const head='<nav class="optionsTabs" aria-label="Settings categories">'+tabs.map(([id,label])=>`<button data-options="${id}" class="${tab===id?'selected':''}" aria-pressed="${tab===id}">${label}</button>`).join('')+'</nav>';
 let body='';
 if(tab==='audio'){
  const p=settings.audio;
  body=`<div class="optionsIntro"><small>01 / FIELD LISTENING</small><h3>Hear without losing the signal.</h3><p>Sounds synthesised locally. The settings never change the noise heard by the creatures.</p></div><div class="audioLayout"><section class="audioSwitches"><label><input id="mixEnabled" type="checkbox" ${settings.sound?'checked':''}> Enable sound</label><label><input id="captionEnabled" type="checkbox" ${p.captions?'checked':''}> Event captions</label><p class="hint">Captions remain available without sound. They give no extra enemy position.</p><button id="testSound" ${settings.sound?'':'disabled'}>Play a test signal</button><p id="audioMessage" role="status">${esc(audio.error||'Sound is suspended in menus, except during this explicit test.')}</p></section><section class="mixSliders">${[['master','Master volume'],['ambience','Location ambience'],['effects','Actions and impacts'],['alerts','Signals and alerts']].map(([id,label])=>`<label for="mix-${id}"><span>${label}</span><output id="out-${id}">${Math.round(p[id]*100)} %</output><input id="mix-${id}" data-mix="${id}" type="range" min="0" max="100" step="1" value="${Math.round(p[id]*100)}" aria-label="${label}"></label>`).join('')}</section></div>`;
 }else if(tab==='keyboard'){
  const groups=[...new Set(SoSSupport.ACTIONS.map(a=>a.group))];if(!groups.includes(group))group=groups[0];optionsGroup=group;
  body=`<div class="optionsIntro"><small>02 / PERSONAL CONTROLS</small><h3>Every action, your way.</h3><p>Choose a command then press a key. The new key replaces its old shortcuts. A conflicting assignment is refused.</p></div><div class="bindingGroups">${groups.map(k=>`<button data-bindgroup="${esc(k)}" class="${k===group?'selected':''}">${esc(k)}</button>`).join('')}</div><p id="bindingMessage" role="status">Esc cancels an assignment. Esc, Enter and Tab keep their navigation role in menus.</p><div class="bindingsList">${SoSSupport.ACTIONS.filter(a=>a.group===group).map(a=>`<article><span>${esc(a.label)}</span><button data-bind="${a.id}" aria-label="Change ${esc(a.label)}"><kbd>${esc(bindings.label(a.id))}</kbd><span>Change</span></button></article>`).join('')}</div><p class="hint">Without a custom assignment, the letters indicate the physical keyboard positions; arrows and ZQSD/WASD positions are available. After input, the label received from your keyboard is kept. Mouse firing and aiming unchanged.</p><button id="resetBindings">Reset all keys</button>`;
 }else if(tab==='display'){
  body=`<div class="optionsIntro"><small>03 / READABILITY</small><h3>Keep the ground readable.</h3><p>These settings change the display, not the opponents' perception.</p></div><div class="displayOptions"><label><input id="displayReduced" type="checkbox" ${settings.reduced?'checked':''}> Reduced interface motion</label><label><input id="displayContrast" type="checkbox" ${settings.contrast?'checked':''}> Increased contrast</label><label for="displayBrightness">Display brightness <input id="displayBrightness" type="range" min="0.8" max="1.5" step="0.1" value="${settings.brightness}"></label></div>`;
 }else{
  const status=vault.inspect(),desc=raw=>{try{const q=JSON.parse(raw).state;return esc(SoSCore.ROOMS[q.room].name)+' · '+q.completed.length+' / 33 objectives · '+Math.floor(q.stats.time/60)+' min';}catch(e){return 'No readable copy';}};
  body=`<div class="optionsIntro"><small>04 / LOCAL COPIES</small><h3>A resume, not a promise.</h3><p>Every new write is reread. A previous valid copy is protected before the current save is replaced.</p></div><div class="saveCards"><article><small>CURRENT SAVE</small><h3>${status.current?'Readable':status.currentPresent?'Unreadable':'Missing'}</h3><p>${status.current?desc(status.raw):'The expedition in memory remains exportable while the page is open.'}</p><button id="exportFromOptions" ${started||status.current?'':'disabled'}>Export a copy</button></article><article><small>LAST VALID COPY</small><h3>${status.backup?'Available':'Missing'}</h3><p>${status.backup?desc(status.backupRaw):'Created at a first verified save.'}</p><button id="restoreLastValid" ${status.backup?'':'disabled'}>Examine the resume</button></article></div><p class="saveDiagnostic" role="status">${esc(status.available?vault.last.message:'Storage blocked: external export recommended.')}</p><p class="hint">These two copies and the three fallback points stay on this browser and this origin. The data can disappear together if storage is cleared. A reread isn't a guarantee of retention on disk.</p><button id="importFromOptions">Import an external export</button><input id="optionsSaveFile" type="file" accept=".json,application/json" hidden>`;
 }
 showPanel('Field settings','ECHOES OF THE GROUND · 0.9',head+'<div class="optionsBody">'+body+'</div>');
 $('panelContent').querySelectorAll('[data-options]').forEach(b=>b.onclick=()=>showOptions(b.dataset.options));
 if(tab==='audio'){
  $('mixEnabled').onchange=()=>{settings.sound=$('mixEnabled').checked;$('sound').checked=settings.sound;commitSettings();if(settings.sound)audio.unlock();$('testSound').disabled=!settings.sound;};
  $('captionEnabled').onchange=()=>{settings.audio.captions=$('captionEnabled').checked;commitSettings();};
  $('panelContent').querySelectorAll('[data-mix]').forEach(n=>n.oninput=()=>{settings.audio[n.dataset.mix]=Number(n.value)/100;$('out-'+n.dataset.mix).textContent=n.value+' %';commitSettings();});
  $('testSound').onclick=()=>{if(!settings.sound)return;audio.unlock();audioPreviewUntil=performance.now()+1000;audio.set(true);$('audioMessage').textContent='Test signal only — no action in the mission.';setTimeout(()=>{if(performance.now()<audioPreviewUntil)audio.play({kind:'sensor',pan:0});},100);};
 }else if(tab==='keyboard'){
  $('panelContent').querySelectorAll('[data-bindgroup]').forEach(b=>b.onclick=()=>showOptions('keyboard',b.dataset.bindgroup));
  $('panelContent').querySelectorAll('[data-bind]').forEach(b=>b.onclick=()=>{clearInput();capturingBinding=b.dataset.bind;$('bindingMessage').textContent='New key for “ '+SoSSupport.ACTIONS.find(a=>a.id===capturingBinding).label+' ”? Esc to cancel.';});
  $('resetBindings').onclick=()=>{showPanel('Reset the keys?','CONFIRMATION','<p>All personal assignments will be replaced by the original controls. Sound preferences are kept.</p><div class="pauseActions"><button id="confirmKeys">Reset</button><button id="cancelKeys">Cancel</button></div>');$('cancelKeys').onclick=()=>showOptions('keyboard');$('confirmKeys').onclick=()=>{keyboard.rearm();bindings.reset();commitSettings();showOptions('keyboard');};};
 }else if(tab==='display'){
  $('displayReduced').onchange=()=>{$('reduceMotion').checked=settings.reduced=$('displayReduced').checked;commitSettings();};
  $('displayContrast').onchange=()=>{$('contrast').checked=settings.contrast=$('displayContrast').checked;commitSettings();};
  $('displayBrightness').oninput=()=>{$('brightness').value=settings.brightness=Number($('displayBrightness').value);commitSettings();};
 }else{
  const downloadRaw=raw=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=url;a.download='MER_DES_CHAGRINS_COPIE_EXTERNE.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
  $('exportFromOptions').onclick=()=>downloadRaw(started?g.exportSave():vault.primary());
  $('restoreLastValid').onclick=()=>{const raw=vault.inspect().backupRaw;if(!vault.valid(raw)){toast('This copy is no longer available.');return;}
   const q=JSON.parse(raw).state;showPanel('Return to this copy?','CONFIRMATION',`<p>${esc(SoSCore.ROOMS[q.room].name)} · ${q.completed.length} / 33 objectives. The current progress will be replaced. Export it first to keep it.</p><div class="pauseActions"><button id="confirmLastValid">Restore this copy</button><button id="cancelLastValid">Cancel</button></div>`);
   $('cancelLastValid').onclick=()=>showOptions('saves');$('confirmLastValid').onclick=()=>applyExternalSave(raw);
  };
  $('importFromOptions').onclick=()=>$('optionsSaveFile').click();$('optionsSaveFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2000000)throw Error('File too large.');applyExternalSave(await f.text());}catch(error){toast(error.message);}};
 }
}
function applyExternalSave(raw){try{g.importSave(raw);cueBus.reset();started=true;focusLost=false;storyQueue=[];screens.forEach(close);$('difficulty').value=g.state.difficulty;$('presentation').value=g.state.presentation;handleEvents();persist();if(g.state.failed)showStory({title:'Expedition interrupted',text:g.state.failed},retry);else if(g.state.finished)showSummary();toast('Expedition restored.');}catch(e){toast(e.message);}}
$('optionsBtn').onclick=()=>showOptions();

function showHelp(){showPanel('Field guide','CONTROLS AND EXPEDITION',`<p class="storeNote"><b>Echoes of the ground · 0.9.</b> Sound and captions, 31 customisable controls and a verified local copy in Settings.  Four linked annexes and ten lockers. Holding E near the cabinet with Interaction selected opens its seal in 2.4 seconds; then choose what to take. Equipment → Stocks found lets you reread the supplies left in place.</p><div class="controlGrid"><b>O · P · Standard gamepad</b><span>Tactical wheel when paused / place or pick up a sensor. <button id="controllerHelp">Gamepad controls</button></span>
<b>U · Fallback points in Pause</b><span>Tactical log / last three room entries kept separately. Restoring them replaces the game in progress after confirmation.</span><b>Hold G / E at a console</b><span>Operate a bulkhead. Each side has a control. A presence in the track prevents closing.</span>
<b>Right click on the ground / Y</b><span>Manning moves to this position then covers it; V calls him back. Closed passages stay blocking.</span>
<b>Space, standing still</b><span>Listen to the eight optional remanences. Three seconds of reading above 28 pressure. They're impressions, not evidence.</span>
<b>Arrows / ZQSD / WASD</b><span>Walk. Up and down let you go round obstacles in deep rooms.</span>
<b>E / hold E</b><span>Cross a threshold, read a file / take a survey, repair or prepare a stretcher. Releasing keeps the work done.</span>
<b>Mouse + click</b><span>Aim directly at the silhouette and fire. Obstacles intercept shots.</span>
<b>1 / 2 / 3 · R</b><span>Pistol / foam / flamethrower · Reload. The new magazine is only ready at the end of the motion.</span>
<b>Space · C · Shift</b><span>Empathic focus · Silent crouch · Run.</span>
<b>L · T · F</b><span>Lamp · Detector when available · Acoustic decoy towards the pointer.</span>
<b>H · X · I</b><span>Heals · Spare filter · Equipment.</span>
<b>V · N</b><span>Manning: follow / hold · Return fire only / fire at will / hold fire.</span>
<b>B · hold K</b><span>Convoy: follow / halt · Repair a nearby stopped stretcher (3 seconds and one reinforcement).</span><b>Ctrl + direction</b><span>Dodge costing 28 stamina points. Without a direction: a step back. Obstacles stay blocking.</span>
<b>Tab · J · Esc · F6</b><span>Map · Files · Pause · Hybrid / side view.</span>
</div><div class="helpSection"><h3>A door doesn't stop the hunt</h3><p>A creature with recent visual contact within seven metres can follow you through a compatible passage. It physically reaches the threshold, then claws announce its arrival. A silent escape or a decoy can break contact before leaving. Flights, scripted transfers, the main lift and the queen and capture arenas stay isolated.</p><h3>Leave no one behind</h3><p>Hold E next to each host to prepare their stretcher. Both then follow the group. Their pace is slower than your run: wait for them at thresholds. A closed bulkhead separating them from the threshold prevents the transition; Manning must also be gathered. V calls him back. Attacks can destroy the chassis. In the hold, use the transport cradles before capturing the specimen.</p><h3>Work lighting</h3><p>Ten local consoles let you cut or restore the light by holding E for two seconds. The emergency markers stay on. Turn off your lamp too to reduce the enemy's sight range; noise and memory persist. It cuts neither the objectives nor the hazards.</p><h3>Convoy paces</h3><p>Pause or Equipment → Escort orders: Standard, Close or Discreet. The wheels make noise while moving. No formation change teleports the patients.</p><h3>Noise carries</h3><p>Shots, running and winches attract nearby presences. An enemy that has lost contact searches the last place it perceived. A decoy draws it to a point, but doesn't make you invisible.</p><h3>Bring back a living being</h3><p>Lure the adult near the pod, immobilise it with the foam, then lock. A stray bullet can doom the expedition. Manning doesn't fire on the specimen.</p><h3>Pressurised passages</h3><p>Hazards go through a calm period, a warning then an active phase. A valve or a circuit breaker can isolate them for good. The local map shows their extent. Creature attacks are announced on the ground: leave the area before the strike.</p><h3>The egg-layer</h3><p>Burn the three fastenings before focusing fire on the queen.</p><p class="hint">Readings pause the game. The annex rooms are optional. Keyboard and mouse recommended. The touch controls don't cover every action yet; a standard gamepad profile is available.</p></div>`);$('controllerHelp').onclick=showControllerHelp;adaptHints($('panelContent'));}
$('helpBtn').onclick=showHelp;
function exportSave(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([g.exportSave()],{type:'application/json'}));a.href=url;a.download='MER_DES_CHAGRINS_SAUVEGARDE.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function showPause(){
 if(!started)return;
 showPanel('Expedition paused',g.room.name,`<p>${esc(g.missionHint())}</p><div class="pauseActions"><button id="resumePlay" class="primary">Resume</button><button id="saveNow">Save</button><button id="exportSave">Export</button><button id="importSave">Import</button><button id="helpPause">Controls</button><button id="optionsPause">Settings</button><button id="referencePause">References and sources</button><button id="wheelPause">Tactical wheel</button><button id="sensorsPause">Sensors</button><button id="escortPause">Escort orders</button><button id="journalPause">Field log</button><button id="recoveryPause">Fallback points</button><button id="changeView">Change view</button><button id="retryRoom">Restart the room</button><button id="backMenu">Title screen</button></div><input id="saveFile" type="file" accept=".json,application/json" hidden><p class="hint">Each room entry creates a resume point. Exporting lets you keep a copy of the expedition.</p>`);
 $('resumePlay').onclick=()=>close('panel');$('saveNow').onclick=()=>toast(persist()?'Expedition saved.':'Storage unavailable. Use Export.');$('exportSave').onclick=exportSave;
 $('importSave').onclick=()=>$('saveFile').click();$('saveFile').onchange=async ev=>{
  const f=ev.target.files[0];if(!f)return;
  try{if(f.size>2000000)throw Error('File too large.');g.importSave(await f.text());close('panel');handleEvents();persist();if(g.state.failed)showStory({title:'Expedition interrupted',text:g.state.failed},retry);else if(g.state.finished)showSummary();toast('Expedition restored.');}catch(e){toast(e.message);}
 };
 $('referencePause').onclick=()=>showFidelity();$('escortPause').onclick=showEscort;$('journalPause').onclick=showJournal;$('recoveryPause').onclick=showRecovery;
 $('wheelPause').onclick=()=>{close('panel');showTactical();};$('sensorsPause').onclick=showSensors;$('helpPause').onclick=showHelp;$('optionsPause').onclick=()=>showOptions('audio');$('changeView').onclick=()=>{g.setPresentation(g.state.presentation==='HYBRID'?'CLASSIC':'HYBRID');$('presentation').value=g.state.presentation;handleEvents();persist();};
 $('retryRoom').onclick=()=>{close('panel');retry();};$('backMenu').onclick=()=>{persist();close('panel');open('menu');};
}
$('pauseBtn').onclick=showPause;

function showArmory(){
 if(!started)return;const kit=g.state.armory;
 const cards=D.fidelity.weapons.filter(w=>['pistol','foam','flame','pulse','plasma'].includes(w.id)).map(w=>`<article class="referenceCard"><small>${esc(w.status.replaceAll('_',' '))}</small><h3>${esc(w.name)}</h3><p>${esc(w.limits)}</p><button data-equip="${w.id}" ${g.weaponOwned(w.id)&&g.p.reload<=0?'':'disabled'}>${g.p.weapon===w.id?'In hand':'Equip'}</button></article>`).join('');
 showPanel('Expedition weapons','FINITE ISSUE · PLAYABLE INTERPRETATION',`<p>The Reaper keeps the old supplies. The two rifles are an optional issue shared by the racks in the reserve and the workshop. Taking them here isn't an authenticated allocation to Decker in the novel.</p><div class="referenceToolbar"><button id="claimRifles" ${!g.armoryAccess()||kit.claimed?'disabled':''}>${kit.claimed?'Issue already taken':'Take both rifles on the spot'}</button><button id="armoryReferences">References and deviations</button></div><p class="hint">${g.armoryAccess()?'You\'re at the rack.':'Physically approach a rack to take the issue; no remote delivery.'}</p><div class="referenceGrid">${cards}</div><p class="referenceNotice">Pulse: ${kit.pulseAmmo} / ${kit.pulseReserve}. Plasma: ${kit.plasmaAmmo} tirs, ${kit.plasmaCells} reserve cells. Heat: ${Math.ceil(kit.heat)} / 100${kit.locked?' · cooling required':''}. Capacities, damage and rate of fire are game choices. R reloads the weapon in hand; the plasma only replaces a cell when empty.</p>`);
 $('claimRifles').onclick=()=>{g.claimArmory();handleEvents();persist();showArmory();};$('armoryReferences').onclick=()=>showFidelity('materiel');
 $('panelContent').querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{g.setWeapon(b.dataset.equip);handleEvents();persist();showArmory();updateHUD();});
}
function showFidelity(tab='lieux'){
 const f=D.fidelity;let body='';
 if(tab==='lieux')body=`<p class="referenceNotice">The game's 50 rooms have a documented layout. That doesn't mean every location of the novel is reconstructed. Room names, sizes and detailed plans remain original.</p><div class="referenceGrid">${D.rooms.map(r=>`<article class="referenceCard"><small>${esc(r.territory)} · ${r.id.toUpperCase()}</small><h3>${esc(r.name)}</h3><p>${esc(r.sourceNote)}</p><details><summary>${r.doors.length} documented accesses</summary>${r.doors.map(d=>`<p><b>${esc(d.label)}</b> · ${esc(d.portal.type)} · ${esc(d.portal.mount)}<br><small>${esc(d.portal.structuralReason)} Pair ${d.pair}.</small></p>`).join('')}</details></article>`).join('')}</div>`;
 if(tab==='personnages')body=`<p class="referenceNotice">The portraits below are drawn by the same renderer as the in-game characters. Known traits aren't enough to authenticate a whole face. No actor of the audio version serves as a model.</p><div class="referenceGrid">${Object.entries(f.characters).filter(([id])=>id!=='worker').map(([id,a])=>`<article class="referenceCard"><canvas class="castPortrait" data-portrait="${id}" width="240" height="175" aria-label="Interpretation of ${esc(a.name)}"></canvas><small>${esc(a.evidence)}</small><h3>${esc(a.name)}</h3><p>${esc(a.role)}</p><p>${esc(a.known)}</p><small>${D.rooms.some(r=>(r.cast||[]).some(c=>c.id===id))||['decker','manning','adams','elway'].includes(id)?'Presence rendered in game by phase':'Record only · individual scene not reconstructed'}</small></article>`).join('')}</div>`;
 if(tab==='materiel')body=`<p class="referenceNotice">A plot object isn't automatically a portable weapon for Decker. The status indicates what's playable, represented by a sequence, or still to be checked.</p><div class="referenceGrid">${[...f.weapons,...f.equipment].map(a=>`<article class="referenceCard"><small>${esc(a.status.replaceAll('_',' '))} · ${a.source?'source: '+esc(a.source):'not authenticated / original'}</small><h3>${esc(a.name)}</h3><p>${esc(a.canonical||'')}</p><p>${esc(a.limits)}</p></article>`).join('')}</div>`;
 if(tab==='ecarts')body=`<p class="referenceNotice">Target: novel by James A. Moore (2014). Full text not compared. No fidelity percentage calculated from the number of objects added.</p>${f.remaining.map(a=>`<p class="referenceIssue">${esc(a)}</p>`).join('')}<h3>Sources of this pass</h3>${f.sources.map(a=>`<p><b>${esc(a.title)}</b> · ${esc(a.tier)}<br><small>${esc(a.scope)}</small><br><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">View the external source</a></p>`).join('')}`;
 showPanel('Fidelity register','REFERENCE / INTERPRETATION / GAPS',`<div class="referenceToolbar">${[['lieux','Places and accesses'],['personnages','Characters'],['materiel','Weapons and equipment'],['ecarts','Deviations and sources']].map(([id,label])=>`<button data-reference="${id}" class="${tab===id?'selected':''}">${label}</button>`).join('')}</div>${body}`);
 $('panelContent').querySelectorAll('[data-reference]').forEach(b=>b.onclick=()=>showFidelity(b.dataset.reference));
 if(tab==='personnages')for(const cv of $('panelContent').querySelectorAll('[data-portrait]')){
  const rr=new SoSRenderer(cv,g);rr.canvas.width=240;rr.canvas.height=175;rr.W=240;rr.H=175;rr.unit=1.15;rr.camera=-120;rr.pos=()=>({x:112,y:154});rr.ctx.setTransform(1,0,0,1,0,0);rr.ctx.fillStyle='#132a36';rr.ctx.fillRect(0,0,240,175);rr.human({x:0,z:.55,facing:1},0,cv.dataset.portrait);
 }
}
$('fidelityBtn').onclick=()=>showFidelity();

function showInventory(){
 if(!started)return;const p=g.p;
 showPanel('Field equipment','SUPPLIES AND TOOLS',`<p><button id="escortInventory">Escort orders</button> <button id="storageInventory">Stocks found</button> <button id="armoryInventory">Weapons</button> <button id="referenceInventory">Fidelity</button></p><div class="loadoutGrid">
 <article class="loadout"><div class="itemGlyph">✚</div><small>HEALS · H</small><h3>Field kit</h3><strong>${p.medkits}</strong><p>Restores up to 45 condition points. A supply is only consumed if it's useful.</p><button id="useKit" ${p.medkits<1||p.hp>=100?'disabled':''}>Utiliser</button></article>
 <article class="loadout"><div class="itemGlyph">◉</div><small>BREATHING · X</small><h3>Filter cartridge</h3><strong>${p.filters}</strong><p>Replaces the saturated filter. The dust doesn't spare the return journey.</p><button id="useFilter" ${p.filters<1||p.filter>=99.9?'disabled':''}>Remplacer</button></article>
 <article class="loadout"><div class="itemGlyph">◎</div><small>DISTRACTION · F</small><h3>Acoustic decoy</h3><strong>${p.decoys}</strong><p>Emits for seven seconds. Throw towards a clear point, within 4.2 metres.</p></article>
 </div><p><button id="sensorsInventory">Motion sensors · ${g.state.flags.equipped?g.state.sensors.filter(b=>b.room===null).length:0} / 3 stowed</button><button id="inventoryWheel">Tactical wheel</button></p><div class="loadoutFooter"><span>Magazine: <b>${p.ammo} / 12</b></span><span>Reserve: <b>${p.reserve}</b></span><span>Foam: <b>${Math.floor(p.foam)}</b></span><span>Fuel: <b>${Math.floor(p.fuel)}</b></span><span>Chassis reinforcements: <b>${p.parts}</b></span></div><p class="hint">Lamp: ${p.lamp?'on':'off'} · Manning: ${({free:'fire at will',return:'return fire only',hold:'hold fire'})[g.state.companion.fireMode]}</p>`);
 $('sensorsInventory').onclick=showSensors;$('inventoryWheel').onclick=()=>{close('panel');showTactical(1);};
 $('armoryInventory').onclick=showArmory;$('referenceInventory').onclick=()=>showFidelity();$('escortInventory').onclick=showEscort;$('storageInventory').onclick=showStores;
 $('useKit').onclick=()=>{g.useMedkit();handleEvents();showInventory();};$('useFilter').onclick=()=>{g.replaceFilter();handleEvents();showInventory();};
}
$('inventoryBtn').onclick=showInventory;

function showStorage(id){
 const l=g.storageDef(id);if(!l||!g.storageAccess(id)){toast('Approach the open locker: no remote transfer.');return;}
 const contents=g.rs.lockers[id].contents,stocks=SoSCore.STOCKS,step={reserve:6,fuel:10,foam:1,medkits:1,filters:1,decoys:1,parts:1};
 const rows=Object.entries(stocks).map(([k,v])=>`<article class="storeRow" data-stock-row="${k}"><div class="stockName"><h3>${esc(v.label)}</h3><small>Take capped at ${v.cap} · the surplus stays here</small></div><div class="stockCounts"><span>LOCKER <b data-stock="${k}">${contents[k]}</b></span><span>CARRIED <b data-carried="${k}">${g.p[k]}</b></span></div><div class="stockActions"><button data-transfer="take" data-resource="${k}" ${contents[k]===0||g.p[k]>=v.cap?'disabled':''}>Prendre ${Math.min(step[k],contents[k],Math.max(0,v.cap-g.p[k]))||step[k]}</button><button data-transfer="deposit" data-resource="${k}" ${g.p[k]===0||contents[k]>=9999?'disabled':''}>Drop ${Math.min(step[k],g.p[k])||step[k]}</button></div></article>`).join('');
 showPanel(l.label,'OPEN LOCKER · EXCHANGES ON THE SPOT',`<p class="storeNote">Choose the equipment to take. The surplus stays in this locker; you can also drop your supplies in it.</p><div class="storeToolbar"><button id="takeAllStock" ${Object.keys(stocks).every(k=>contents[k]===0||g.p[k]>=stocks[k].cap)?'disabled':''}>Take what's available</button><button id="leaveStock">Leave the rest and move on</button></div><div class="storeGrid">${rows}</div><p class="hint">The magazine, health and the filter worn don't change. Dropping frees space for another passage; no item regenerates.</p>`);
 $('leaveStock').onclick=()=>close('panel');
 $('takeAllStock').onclick=()=>{g.storageTakeAll(id);handleEvents();persist();showStorage(id);};
 $('panelContent').querySelectorAll('[data-transfer]').forEach(b=>b.onclick=()=>{const key=b.dataset.resource,dir=b.dataset.transfer;g.storageTransfer(id,key,step[key],dir);handleEvents();persist();showStorage(id);setTimeout(()=>document.querySelector(`[data-transfer="${dir}"][data-resource="${key}"]:not(:disabled)`)?.focus(),10);});
}
function showStores(){
 if(!started)return;
 const reports=g.storageReports();
 showPanel('Stocks found','LOCAL INVENTORY · NO REMOTE TRANSFER',`<p>Only the lockers of rooms already visited appear here. An intact seal doesn't reveal its contents. The map guides the return; you have to reach the cabinet to pick up or drop equipment.</p><div class="knownStores">${reports.length?reports.map(a=>`<article><small>${esc(SoSCore.ROOMS[a.room].name)}</small><h3>${esc(a.label)}</h3><p>${a.opened?Object.entries(a.contents).filter(([k,n])=>n>0).map(([k,n])=>esc(SoSCore.STOCKS[k].label)+' : '+n).join(' · ')||'Empty locker · you can drop equipment in it.':'SEAL INTACT · contents unknown'}</p></article>`).join(''):'<p>No locker found yet.</p>'}</div><button id="stocksBack">Back to equipment</button>`);$('stocksBack').onclick=showInventory;
}

function mapShell(zone,detail){
 const known=new Set(g.state.visited);for(const id of g.state.visited)for(const d of SoSCore.ROOMS[id].doors)known.add(d.to);
 const zones=[...new Set(D.rooms.filter(r=>known.has(r.id)).map(r=>r.zone))];if(!zones.includes(zone))zone=zones[0];
 return {zone,known,zones,head:`<div class="mapMode"><button id="sectorMap" class="${!detail?'selected':''}">Links · non-metric diagram</button><button id="localMap" class="${detail?'selected':''}">Current room</button></div>`,tabs:`<div class="zoneTabs">${zones.map(z=>`<button data-zone="${esc(z)}" class="${z===zone?'selected':''}">${esc(z)}</button>`).join('')}</div>`};
}
function showMap(zone=g.room.zone,detail=false){
 if(!started)return;const m=mapShell(zone,detail);let body='';
 if(detail){
  const r=g.room,width=r.width,sz=z=>80+g.zFor({z})*480;
  let svg=`<rect x="30" y="132" width="${width-60}" height="370" rx="8" fill="#152a2c" stroke="#426164"/>`;
  for(const b of g.boxes())svg+=`<rect x="${b.x-b.w/2}" y="${sz(b.z-b.d/2)}" width="${b.w}" height="${b.d*480}" fill="#466268" stroke="#77959b"/>`;
  for(const h of r.hazards||[]){const st=g.hazardStatus(h);const z=g.mode==='SIDE'?.55:h.z,depth=g.mode==='SIDE'?64:h.d*480;svg+=`<rect data-hazard="${h.id}" x="${h.x-h.w/2}" y="${sz(z)-depth/2}" width="${h.w}" height="${depth}" fill="${st.phase==='stopped'?'#365b48':'#9a623d'}" fill-opacity=".55" stroke="#cfa270" stroke-dasharray="8 6"/><text x="${h.x}" y="${sz(z)-50}" fill="#edcfa4" font-size="19" text-anchor="middle">${esc(h.label)} · ${st.phase==='stopped'?'isolated':'cyclique'}</text>`;}
  for(const s of r.shutters){const a=g.rs.shutters[s.id];svg+=`<rect data-shutter="${s.id}" x="${s.x-s.w/2}" y="136" width="${s.w}" height="360" fill="${a.status==='closed'?'#c99067':a.status==='broken'?'#554d4b':'#6caba0'}" fill-opacity=".65"/><text x="${s.x}" y="112" fill="#e0c794" font-size="22" text-anchor="middle">${a.status==='closed'?'CLOSED':a.status==='broken'?'BROKEN':'OPEN'} · ${Math.ceil(a.integrity)} %</text>`;}
  for(const e of r.echoes)if(g.state.insights.includes(e.id))svg+=`<circle data-reading="${e.id}" cx="${e.x}" cy="${sz(e.z)}" r="20" fill="none" stroke="#dcc6ef" stroke-width="4"/><text x="${e.x}" y="${sz(e.z)+48}" fill="#dcc6ef" font-size="18" text-anchor="middle">PERCEPTION LOGGED</text>`;
  if(g.state.companion.rally){const a=g.state.companion.rally;svg+=`<path d="M ${a.x-22} ${sz(a.z)} h 44 M ${a.x} ${sz(a.z)-22} v 44" stroke="#8ed7de" stroke-width="5"/><text x="${a.x}" y="${sz(a.z)-32}" fill="#8ed7de" font-size="18" text-anchor="middle">POSITION MANNING</text>`;}
  for(const d of r.doors){const status=g.doorStatus(d,r.id,false);svg+=`<circle cx="${d.x}" cy="${sz(d.z)}" r="20" fill="${status.open?'#a8bbb0':'#b37358'}"/><text x="${d.x}" y="${sz(d.z)-35}" fill="#dce4d7" font-size="24" text-anchor="middle">${esc(d.label)}</text>`;}
  const marks=[...(g.current?.room===r.id?[{...g.current,mark:'OBJECTIVE'}]:[]),...r.devices.filter(d=>!g.rs.devices[d.id]).map(d=>({...d,mark:'INTERVENTION'}))];
  for(const a of marks)svg+=`<path d="M ${a.x} ${sz(a.z)-20} l 20 20 -20 20 -20 -20 Z" fill="#d0b57c"/><text x="${a.x}" y="${sz(a.z)+52}" fill="#e3d1a9" font-size="20" text-anchor="middle">${a.mark}</text>`;
  for(const b of g.state.sensors.filter(b=>b.room===r.id))svg+=`<g data-sensor="${b.id}"><circle cx="${b.x}" cy="${sz(b.z)}" r="17" fill="${b.powered?'#81cbc0':'#746f66'}" stroke="#d1dfce" stroke-width="3"/><text x="${b.x}" y="${sz(b.z)+41}" fill="#cce7dc" font-size="18" text-anchor="middle">SENSOR ${b.id.slice(-1)} · ${Math.ceil(b.charge)} s</text></g>`;
  for(const l of r.lockers||[]){const a=g.rs.lockers[l.id];svg+=`<g data-locker="${l.id}"><rect x="${l.x-22}" y="${sz(.18)-18}" width="44" height="36" fill="${a.opened?'#73b7aa':'#bd9b69'}"/><text x="${l.x}" y="${sz(.18)-30}" font-size="18" fill="#dbc998" text-anchor="middle">LOCKER · ${a.opened?'OPEN':'SEALED'}</text></g>`;}
  if(r.lighting){const l=r.lighting;svg+=`<g data-lighting="${l.id}"><rect x="${l.x-16}" y="${sz(l.z)-19}" width="32" height="38" fill="${g.lightsOff()?'#c99a61':'#c4deb4'}"/><text x="${l.x}" y="${sz(l.z)-45}" fill="#e4d7b7" text-anchor="middle" font-size="18">LUX · ${g.lightsOff()?'EMERGENCY':'ACTIVE'}</text></g>`;}
  for(const a of g.state.rescue.actors.filter(a=>a.room===r.id&&a.status==='following'))svg+=`<rect x="${a.x-30}" y="${sz(a.z)-12}" width="60" height="24" fill="#819caf"/>`;
  svg+=`<circle cx="${g.p.x}" cy="${sz(g.p.z)}" r="16" fill="#f0d392" stroke="#fff1cc" stroke-width="4"/><text x="${g.p.x}" y="${sz(g.p.z)-32}" fill="#f0d392" font-size="20" text-anchor="middle">DECKER</text>`;
  body=`<p class="mapFloor">${esc(r.name)} · ${esc(r.floorLabel)}</p><div class="mapWrap"><svg class="mapSvg roomPlan" viewBox="0 0 ${width} 640" role="img" aria-label="Footprints and passages of the current room">${svg}</svg></div><p class="hint">Footprints that really block in the active presentation. The scenery silhouettes off the paths aren't obstacles. No enemy position is revealed by this plan. Click on walkable ground to send Manning there; closed bulkheads stay impassable.</p>`;
 }else{
  const list=D.rooms.filter(r=>r.zone===m.zone&&m.known.has(r.id));
  const minX=Math.min(...list.map(r=>r.map[0])),minY=Math.min(...list.map(r=>r.map[1]));
  const pos=Object.fromEntries(list.map(r=>[r.id,{x:40+(r.map[0]-minX)*310,y:42+(r.map[1]-minY)*145}]));
  const w=Math.max(650,...Object.values(pos).map(p=>p.x+275)),h=Math.max(220,...Object.values(pos).map(p=>p.y+110));let svg='';
  for(const e of D.edges){const a=pos[e.a],b=pos[e.b];if(!a||!b)continue;const door=SoSCore.ROOMS[e.a].doors.find(d=>d.pair===e.id),st=g.doorStatus(door,e.a,false);
   svg+=`<path d="M ${a.x+120} ${a.y+34} L ${b.x+120} ${b.y+34}" stroke="${st.open?'#698b8c':'#b08664'}" stroke-width="2" ${!st.open?'stroke-dasharray="6 7"':''}/>`;
  }
  for(const r of list){const p=pos[r.id],v=g.state.visited.includes(r.id),here=r.id===g.room.id,goal=g.current?.room===r.id;
   svg+=`<g><rect x="${p.x}" y="${p.y}" width="240" height="78" rx="4" fill="${here?'#34494a':'#142326'}" stroke="${here?'#efce7f':goal?'#b3be86':'#587577'}" stroke-width="${here?2:1}"/><text x="${p.x+12}" y="${p.y+25}" fill="#e4e9df" font-size="13">${esc(v?r.name:'Unexplored passage')}</text><text x="${p.x+12}" y="${p.y+44}" fill="#90a6a7" font-size="10">${v?esc(r.floorLabel)+(r.optional?' · ANNEX':''):'THRESHOLD FOUND'}</text><text x="${p.x+12}" y="${p.y+63}" fill="#c7b790" font-size="10">${here?'YOU ARE HERE':goal?'CURRENT OBJECTIVE':v?'SURVEY KEPT':''}</text></g>`;
  }
  body=m.tabs+`<div class="mapLegend"><span>Gold: your position</span><span>Light: objective</span><span>Dotted: conditional access</span></div><div class="mapWrap"><svg class="mapSvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Known links of the sector ${esc(m.zone)}">${svg}</svg></div><p class="hint">Link plan, not a scale section. Landings and flights go through identified thresholds. Unknown places stay hidden.</p>`;
 }
 const known=[...g.knownRooms()],rt=g.routeTo(),barrier=g.routeBarrier(rt);
 const routeUI=`<div class="routePicker"><label for="routeTarget">Destination found</label><select id="routeTarget"><option value="">No marker</option>${known.map(id=>`<option value="${id}" ${id===g.state.waypoint?'selected':''}>${esc(g.state.visited.includes(id)?SoSCore.ROOMS[id].name:'Threshold '+id.toUpperCase()+' — unexplored')}</option>`).join('')}</select><button id="setRoute">Mark the path</button><button id="clearRoute">Clear</button></div><p class="routeText">${g.state.waypoint?rt===null?'No known open route for this destination.':rt.length?rt.length+' threshold(s) · next passage: '+esc(rt[0].label)+(barrier?' · To open in this room: '+esc(barrier.label):''):'You have reached the marker.':'A marker guides towards a threshold, without automatic movement.'}</p>`;
 showPanel('Expedition map','MARKERS AND PASSAGES',m.head+body+routeUI);
 const floor=$('panelContent').querySelector('.roomPlan');if(floor)floor.addEventListener('click',ev=>{const point=floor.createSVGPoint();point.x=ev.clientX;point.y=ev.clientY;const q=point.matrixTransform(floor.getScreenCTM().inverse());if(q.y<132||q.y>502)return;g.commandCompanion({x:q.x,z:(q.y-80)/480});handleEvents();showMap(m.zone,true);});
 $('setRoute').onclick=()=>{g.setWaypoint($('routeTarget').value||null);persist();showMap(m.zone,detail);};
 $('clearRoute').onclick=()=>{g.setWaypoint(null);persist();showMap(m.zone,detail);};
 $('sectorMap').onclick=()=>showMap(m.zone,false);$('localMap').onclick=()=>showMap(g.room.zone,true);
 $('panelContent').querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>showMap(b.dataset.zone));
}
$('mapBtn').onclick=()=>showMap();
function showCodex(){
 if(!started)return;showPanel('Expedition files','NOTES AND SURVEYS',`<div class="codexTop"><input id="codexSearch" type="search" placeholder="Search the files…" aria-label="Search the files"><span class="hint">${g.state.archives.length} / ${D.codex.length}</span></div><div id="dossierList" class="codexList"></div>`);
 function render(){const q=$('codexSearch').value.toLocaleLowerCase('fr');$('dossierList').innerHTML=D.codex.filter(c=>g.state.archives.includes(c.id)&&[c.title,c.text,c.category].join(' ').toLocaleLowerCase('fr').includes(q)).map(c=>`<article class="dossier"><small>${esc(c.category||'SURVEY')}</small><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></article>`).join('')||'<p>No file matches this search.</p>';}
 $('codexSearch').oninput=render;render();
}
$('codexBtn').onclick=showCodex;
function showStory(s,action=null){
 if($('story').classList.contains('open')){storyQueue.push([s,action]);return;}
 $('storyTitle').textContent=s.title||'Report';$('storyText').textContent=s.text;$('storyKicker').textContent=s.completed||'EXPEDITION / NEW GALVESTON';
 $('storyContinue').textContent=action?'Restart the room':s.finished?'Expedition summary':'Continue';storyAction=action||(s.finished?showSummary:null);open('story');
}
$('storyContinue').onclick=()=>{close('story');const fn=storyAction;storyAction=null;if(fn)fn();if(storyQueue.length){const [s,a]=storyQueue.shift();showStory(s,a);}};
function showSummary(){
 const s=g.state.stats;
 showPanel('The voices persist','END OF THE EXPEDITION',`<p>A living adult and two hosts were handed to the company. The surface recedes behind the porthole. Sleep no longer promises silence.</p><div class="summaryGrid"><div><strong>${g.state.completed.length} / ${SoSCore.objectiveOrder.length}</strong><span>Steps completed</span></div><div><strong>${g.state.visited.length} / ${D.rooms.length}</strong><span>Places crossed</span></div><div><strong>${g.state.archives.length} / ${D.codex.length}</strong><span>Files gathered</span></div><div><strong>${Math.floor(s.time/60)} min</strong><span>Time in action</span></div><div><strong>${s.devices}</strong><span>Interventions completed</span></div><div><strong>${s.deaths}</strong><span>Restarts after failure</span></div></div><p class="hint">Both stretchers were secured. The pod stays closed. Your report is kept. Bulkheads operated: ${s.shutterCycles}. Broken: ${s.shutterBreaches}. Positions given: ${s.rallyOrders}. Perceptions logged: ${s.readings} / 8. Franchissements ennemis : ${s.pursuitArrivals}.</p><div class="pauseActions"><button id="summaryMenu">Title screen</button><button id="summaryCodex">Reread the files</button></div>`);
 $('summaryMenu').onclick=()=>{close('panel');open('menu');};$('summaryCodex').onclick=showCodex;persist();
}
function handleEvents(){for(const e of g.drainEvents()){
 cueBus.event(e,g);
 if(e.type==='room'){arrival(e.text);persist();recordRecovery();}
 else if(e.type==='armory'){showArmory();}
 else if(e.type==='storage'){showStorage(e.id);persist();}
 else if(['toast','archive','saved'].includes(e.type)){toast(e.type==='archive'?'File added: '+e.text:e.text);if(e.type!=='toast')persist();}
 else if(['pursuit-warning','pursuit-arrival','sensor-signal'].includes(e.type)){toast(e.text);persist();}
 else if(e.type==='story'){showStory(e);persist();}
 else if(e.type==='failed'){showStory({title:'Expedition interrupted',text:e.text},retry);persist();}
 else if(['shot','hit','spark','damage','attack'].includes(e.type)){renderer.addEffect(e);}
}}
function updateHUD(){
 const p=g.p,o=g.current,n=g.nearby(),op=g.operation(n);
 $('zone').textContent=g.room.territory+' / '+g.room.zone.toUpperCase()+' / '+g.room.floorLabel;$('roomName').textContent=g.room.name;$('lightingStatus').hidden=!g.room.lighting;$('lightingStatus').textContent=g.lightsOff()?'LIGHTING CUT · EMERGENCY ACTIVE':'WORK LIGHTING ACTIVE';document.body.dataset.blackout=String(g.lightsOff());
 for(const [id,v]of[['health',p.hp],['filter',p.filter],['stress',p.stress],['stamina',p.stamina]])$(id).value=v;
 $('healthText').textContent=Math.ceil(p.hp);$('filterText').textContent=Math.ceil(p.filter);
 $('chapterNumber').textContent=String(g.chapter.number).padStart(2,'0')+' / '+D.chapters.length;$('chapterTitle').textContent=g.chapter.title;
 $('objectiveRoom').textContent=o?SoSCore.ROOMS[o.room].name:'HYPERSLEEP';$('objectiveText').textContent=g.missionHint();
 let prompt=n?(op?'Hold E — ':'E — ')+(n.label||'Read the survey'):keyHeld('Space')?(g.empathyHint()?.text||'Hold your focus.'):'E: act · L: lamp · I: equipment';
 if(n?.action==='door'&&!g.doorStatus(n).open)prompt=g.doorStatus(n).reason;
 if(op&&g.workCondition(n))prompt=g.workCondition(n);
 $('prompt').textContent=prompt;
 const repairing=!!g.activeWork&&(g.activeWork.id.startsWith('repair-')||g.activeWork.id.startsWith('shutter-'));if(repairing)$('prompt').textContent=(g.activeWork.id.startsWith('shutter-')?'Hold G / E — ':'Hold K — ')+g.activeWork.label;
 const prog=repairing?g.activeWork.progress:op?SoSCore.clamp((n.action==='shutter'?g.rs.shutters[n.gateId].progress:n.action==='lighting'?g.rs.lighting.progress:(g.rs.work[n.id]||0))/op.duration,0,1):0;
 $('operationProgress').hidden=!op&&!repairing;$('operationProgress').value=prog;$('operationProgress').setAttribute('aria-label',op?`${n.label} : ${Math.round(prog*100)} %`:'Intervention');
 $('weaponLabel').textContent=g.state.inventory.pistol?SoSCore.WEAPONS[p.weapon]:'CIVILIAN EQUIPMENT';
 $('ammoText').textContent=p.reload>0?'RELOADING…':g.state.inventory.pistol?g.weaponReadout():'LAMP / RADIO';
 $('companionText').textContent=g.state.flags.equipped&&g.chapter.number<17?'Manning: '+(g.state.companion.rally?(g.distance(g.state.companion,g.state.companion.rally)>14?'heading to the point':'covering the point'):g.state.companion.order==='follow'?'suit':'tient')+' · '+(({free:'fire at will',return:'riposte',hold:'holding fire'})[g.state.companion.fireMode]):'Space: focus';
 const re=g.state.rescue;
 $('convoyStatus').hidden=!re.active;$('convoyStatus').innerHTML=re.active?re.actors.map(a=>`<span>${esc(a.name)} <meter min="0" max="100" value="${a.integrity}" aria-label="Stretcher integrity of ${esc(a.name)}"></meter> ${Math.ceil(a.integrity)}%</span>`).join('')+`<b>${esc(g.formation().label)} · B : ${re.order==='follow'?'halte':'repartir'}</b>`:'';
 const contacts=g.trackerContacts(),near=contacts.sort((a,b)=>a.distance-b.distance)[0];
 $('trackerReadout').textContent=g.state.inventory.tracker?(p.trackerOn?near?`${near.x<0?'←':'→'} ${near.distance.toFixed(1)} m · ${contacts.length} mouvement${contacts.length>1?'s':''}`:'NO MOVEMENT':'DETECTOR OFF'):'NO TRACKER';
 $('trackerReadout').classList.toggle('signal',!!near);$('fieldStatus').textContent=(p.lamp?'LAMP ON':'LAMP OFF')+' · DECOYS '+p.decoys+' · REINFORCEMENTS '+p.parts;
 const rt=g.routeTo(),barrier=g.routeBarrier(rt);$('routeStatus').hidden=!g.state.waypoint;$('routeStatus').textContent=!g.state.waypoint?'':rt===null?'MARKER: route closed or unknown':rt.length?barrier?`MARKER BLOCKED · ${barrier.label}`:`MARKER ${rt[0].x<g.p.x?'←':'→'} ${rt[0].label}`:'MARKER REACHED';
 const threat=g.rs.enemies.find(e=>(e.attack||e.breach)&&g.distance(g.p,e)<520&&g.visible(g.p,e));const hazard=(g.room.hazards||[]).filter(h=>g.hazardStatus(h).phase!=='stopped'&&Math.abs(h.x-g.p.x)<500).sort((a,b)=>Math.abs(a.x-g.p.x)-Math.abs(b.x-g.p.x))[0];
 const acid=g.rs.acid.some(a=>a.time>0&&g.distance(g.p,a)<240);
 $('dangerStatus').textContent=threat?(threat.breach?'BULKHEAD UNDER ATTACK':'ATTACK BEING PREPARED'):acid?'ACID ON THE GROUND — WAIT OR GO ROUND':hazard?({safe:'PASSAGE CLEAR',warning:'WARNING — PRESSURISATION',active:'ACTIVE HAZARD'})[g.hazardStatus(hazard).phase]+' · '+hazard.label:'CTRL: DODGE · K: REPAIR';
 const signals=g.pursuitSignals();$('pursuitStatus').hidden=!signals.length;$('pursuitStatus').textContent=signals.length?'CLAWS AT THE THRESHOLD — '+SoSCore.ROOMS[signals[0].from].name:'';
 const reports=g.sensorReports(),alerts=reports.filter(b=>b.linked&&b.powered&&b.age!==null&&b.age<2);$('sensorStatus').hidden=!g.state.flags.equipped;$('sensorStatus').textContent=alerts.length?'SENSOR '+alerts[0].id.slice(-1)+' — MOVEMENT · '+SoSCore.ROOMS[alerts[0].room].name:reports.some(b=>b.room)?'SENSORS: '+reports.filter(b=>b.room&&b.linked&&b.powered).length+' linked / '+reports.filter(b=>b.room).length+' placed':'P: PLACE A SENSOR · O: TACTICAL WHEEL';
 if(workTool!=='use'&&!g.activeWork)$('prompt').textContent=(padActive?'CROSS / A':'E')+' held — '+(workTool==='repair'?'repair the nearby stretcher':'operate the nearby console')+' · O: change tool';
 $('inputStatus').textContent=padActive?'GAMEPAD'+(padState?.blocked?' · RELEASE THE CONTROLS':''):'KEYBOARD / MOUSE';
 const echo=g.readingHint();if((keyHeld('Space')||!!padState?.buttons[6])&&echo){const progress=(g.rs.echoProgress[echo.id]||0)/echo.duration;$('prompt').textContent=g.distance(g.p,echo)>=echo.radius?'REMANENCE '+(echo.x<g.p.x?'←':'→')+' · approach, then stay still':'SPACE — '+echo.title+' · '+Math.round(progress*100)+' %';$('operationProgress').hidden=false;$('operationProgress').value=progress;$('operationProgress').setAttribute('aria-label','Empathic reading: '+Math.round(progress*100)+' %');}
 document.body.dataset.biome=g.room.kind;canvas.setAttribute('data-room',g.room.id);
 for(const id of ['prompt','companionText','dangerStatus','sensorStatus'])$(id).textContent=hintText($(id).textContent);
 $('scene').setAttribute('aria-label','Game scene. Movement: '+bindings.label('up')+', '+bindings.label('left')+', '+bindings.label('down')+', '+bindings.label('right')+'. '+bindings.primary('use')+' to interact.');
}
// Shared tactical actions: the wheel calls the same simulation methods as the keyboard.
function selectWork(kind){workTool=kind;toast(kind==='repair'?'Repair selected: hold E / Cross / A near the stopped stretcher.':kind==='shutter'?'Bulkhead selected: hold E / Cross / A near the console.':'Standard interaction selected.');}
function showEscort(){
 if(!started)return;const re=g.state.rescue;
 showPanel('Bring back the living','ESCORT ORDERS · PAUSE',`<p>The chassis stay physical. A new pace changes their destination and their walk, never their position instantly. The wheel noise follows the actual movement.</p><div class="escortPatients">${re.actors.map(a=>`<article><small>${esc(a.name)}</small><meter min="0" max="100" value="${a.integrity}" aria-label="Integrity ${esc(a.name)}"></meter><strong>${Math.ceil(a.integrity)} %</strong><span>${re.aboard?'SECURED':re.active?(re.order==='hold'?'STOPPED':'FOLLOWING'):'WAITING'}</span></article>`).join('')}</div><div class="formationGrid">${Object.entries(SoSCore.FORMATIONS).map(([id,f])=>`<button data-formation="${id}" aria-pressed="${re.formation===id}" ${!re.active?'disabled':''}><strong>${esc(f.label)}</strong><span>Target spacing ${f.gap} · speed ${f.speed}</span><small>Rolling noise ${f.noise}</small></button>`).join('')}</div><p class="hint">Engine field units, not real metres. Close: faster, noisier. Discreet: slower, without invisibility. Doors always require both stretchers gathered.</p><div class="pauseActions"><button id="escortOrder" ${!re.active?'disabled':''}>${re.order==='follow'?'Stop the convoy':'Make the convoy follow'}</button><button id="escortBack">Back to Pause</button></div>`);
 $('panelContent').querySelectorAll('[data-formation]').forEach(b=>b.onclick=()=>{g.setFormation(b.dataset.formation);handleEvents();showEscort();});
 $('escortOrder').onclick=()=>{g.toggleConvoy();handleEvents();showEscort();};$('escortBack').onclick=showPause;
}
function showSensors(){
 if(!started)return;
 const rows=g.sensorReports();
 showPanel('Motion watch','RECOVERABLE EQUIPMENT · P',`<p>A motion signal, not an identification. Decker, Manning and the stretchers can trigger it. Measuring range: 6.5 m with line of sight. The radio only relays one compatible adjoining room.</p><div class="sensorGrid">${rows.map(b=>`<article class="sensorCard" data-sensor-card="${b.id}"><small>SENSOR ${b.id.slice(-1)}</small><h3>${b.room?esc(SoSCore.ROOMS[b.room].name):'In the bag'}</h3><meter min="0" max="180" value="${b.charge}" aria-label="Sensor charge ${b.id.slice(-1)}"></meter><strong>${Math.ceil(b.charge)} s of watch</strong><p>${!b.room?'STOWED':!b.linked?'UNLINKED':b.charge<=0?'BATTERY EXHAUSTED':b.powered?'WATCH ACTIVE':'WATCH CUT'}</p><p class="sensorObservation">${b.lastPulse>=0?'Last movement received at '+Math.floor(b.lastPulse/60)+':'+String(Math.floor(b.lastPulse%60)).padStart(2,'0')+' · '+Math.floor(b.age)+' s elapsed.':'No movement logged.'}</p><button data-sensor-toggle="${b.id}" ${!b.room||!b.linked||b.charge<=0?'disabled':''}>${b.powered?'Cut the watch':'Activate the watch'}</button></article>`).join('')||'<p>The three sensors will be handed out with the equipment.</p>'}</div><p class="hint">P places the next charged sensor at your feet, or picks up the nearby one. Picking up doesn't recharge. The watch also drains when unlinked; pausing stops the clock. Off-screen creatures don't move, except those already engaged in a pursuit.</p><button id="sensorBackWheel">Tactical wheel</button>`);
 $('panelContent').querySelectorAll('[data-sensor-toggle]').forEach(b=>b.onclick=()=>{g.toggleSensor(b.dataset.sensorToggle);handleEvents();showSensors();});
 $('sensorBackWheel').onclick=()=>{close('panel');showTactical(2);};
}
function showControllerHelp(){
 showPanel('Gamepad and field','STANDARD PROFILE · DEAD ZONE 20 %',`<div class="padGuide"><article><h3>Move and aim</h3><p>Left stick: analogue movement.<br>Right stick: move the crosshair on screen.<br>L3: run · R3: crouch.</p></article><article><h3>Fight and perceive</h3><p>R2 / RT: fire · L2 / LT: empathy.<br>Square / X: reload.<br>Triangle / Y: next weapon.<br>Circle / B: directional dodge.</p></article><article><h3>Intervene</h3><p>Cross / A: interact, hold to work.<br>R1 / RB: choose interaction / repair / bulkhead.<br>L1 / LB: tactical wheel.<br>In the wheel: R1 / RB changes tab.</p></article><article><h3>Command and consult</h3><p>D-pad: up = lamp, down = sensor, left = Manning, right = convoy.<br>Select: map · Start: Pause.</p></article></div><p class="hint">After a pause, release buttons and triggers and recentre the sticks. A disconnection in game pauses the game. Buttons are named by their position on the standard profile, not by a detected brand. Without a compatible profile, use the keyboard. Physical hardware and haptic feedback aren't certified.</p>`);
}
function wheelItems(){
 const equipped=!!g.state.flags.equipped,alive=!g.state.failed&&!g.state.finished;
 const a=(id,label,glyph,detail,run,enabled=true)=>({id,label,glyph,detail,run,enabled:enabled&&alive});
 if(wheelPage===0)return [
  a('ally',g.state.companion.order==='follow'?'Manning: halt':'Manning: follow','M','The recall doesn\'t go through a closed bulkhead.',()=>g.toggleCompanion(),equipped&&g.chapter.number<17),
  a('discipline','Fire discipline','◎','Return fire → fire at will → hold fire. No firing on the capture specimen.',()=>g.cycleCompanionFire(),equipped&&g.chapter.number<17),
  a('rally','Hold the point','⌖','Send Manning to the last aimed point, only if the path is walkable.',()=>g.commandCompanion(pointer?renderer.mouse(pointer.x,pointer.y):{x:g.p.x+g.p.facing*260,z:g.p.z}),equipped&&g.chapter.number<17),
  a('convoy',g.state.rescue.order==='follow'?'Convoy: halt':'Convoy: follow','Ⅱ','Both stretchers stay physical; gather them before setting off.',()=>g.toggleConvoy(),g.state.rescue.active),
  a('use','Interaction','E','Select the standard interaction. Then hold E / Cross / A to work.',()=>selectWork('use')),
  a('repair','Repair','K','Select repair. Stop the convoy and then hold E / Cross / A near the chassis.',()=>selectWork('repair'),g.state.rescue.active),
  a('shutter','Bulkhead','G','Select the manoeuvre. Then hold E / Cross / A near the console.',()=>selectWork('shutter'),equipped),
  a('inventory','Equipment','▦','Consult supplies and tools without changing the game.',showInventory)
 ];
 if(wheelPage===1)return [
  a('pistol','Pistol','01','Equip the pistol. The supplies stay unchanged.',()=>g.setWeapon('pistol'),g.state.inventory.pistol),
  a('foam','Foam','02','Equip the foam; immobilise without killing.',()=>g.setWeapon('foam'),g.state.inventory.foam),
  a('flame','Flames','03','Equip the flamethrower.',()=>g.setWeapon('flame'),g.state.inventory.flame),
  a('reload','Reload','R','Start the 1.1-second reload; the rounds arrive at the end.',()=>g.reload(),g.state.inventory.pistol&&g.p.reserve>0&&g.p.ammo<12&&g.p.reload<=0),
  a('medkit','Heals','✚','Use a kit, up to 45 health points.',()=>g.useMedkit(),g.p.medkits>0&&g.p.hp<100),
  a('filter','Filter','◉','Use a cartridge to replace the worn filter.',()=>g.replaceFilter(),g.p.filters>0&&g.p.filter<99.9),
  a('decoy','Decoy','F','Throw towards the last aimed point. No throwing through a wall.',()=>g.deployDecoy(pointer?renderer.pickTarget(pointer.x,pointer.y):null),g.p.decoys>0),
  a('sensor',g.sensorNear()?'Pick up sensor':'Place sensor','P',g.sensorPlacement().reason||'Three devices in total. Picking up keeps only the remaining charge.',()=>g.sensorAction(),g.sensorPlacement().ok)
 ];
 return [
  a('lamp',g.p.lamp?'Turn off lamp':'Turn on lamp','L','Your lamp affects the creatures\' perception.',()=>g.toggleLamp()),
  a('tracker',g.p.trackerOn?'Turn off detector':'Turn on detector','T','The portable detector isn\'t a placed beacon.',()=>g.toggleTracker(),g.state.inventory.tracker),
  a('sensors','Sensor watch','◌','Reread the signals and cut the watch of linked devices.',showSensors,equipped),
  a('map','Local plan','◇','See obstacles, passages and equipment; no enemy added to the map.',()=>showMap(g.room.zone,true)),
  a('journal','Log','U','The last 24 observed facts. No secret enemy count.',showJournal),
  a('codex','Files','J','Reread the knowledge already gathered.',showCodex),
  a('view','Presentation','F6','Switch Side / Hybrid while keeping progress.',()=>{g.setPresentation(g.state.presentation==='HYBRID'?'CLASSIC':'HYBRID');$('presentation').value=g.state.presentation;persist();}),
  a('controller','Controls','?','Consult the standard gamepad profile.',showControllerHelp)
 ];
}
function wheelSelect(i,focus=false){
 wheelSelection=(i+8)%8;
 const list=wheelItems();$('wheelDetail').textContent=list[wheelSelection].detail+(!list[wheelSelection].enabled?' — Unavailable in this state.':'');
 $('wheelFace').querySelectorAll('.wheelAction').forEach((b,k)=>{b.classList.toggle('chosen',k===wheelSelection);if(k===wheelSelection&&focus)b.focus();});
}
function showTactical(page=0){
 if(!started||g.state.failed||g.state.finished)return;
 wheelPage=(Number(page)+3)%3;wheelSelection=0;
 for(const [i,id]of ['wheelTeam','wheelGear','wheelField'].entries()){$(id).classList.toggle('selected',wheelPage===i);$(id).setAttribute('aria-pressed',wheelPage===i?'true':'false');}
 const items=wheelItems();
 $('wheelFace').innerHTML='<div class="wheelHub"><small>CURRENT TOOL</small><strong>'+({use:'INTERACT',repair:'REPAIR',shutter:'BULKHEAD'})[workTool]+'</strong><span>Hold E / A / Cross</span></div>'+items.map((a,i)=>{const angle=i*Math.PI/4;return `<button class="wheelAction" data-wheel="${a.id}" data-index="${i}" aria-disabled="${!a.enabled}" style="--wx:${Math.sin(angle).toFixed(5)};--wy:${(-Math.cos(angle)).toFixed(5)}"><i>${a.glyph}</i><span>${a.label}</span><small>${i+1}</small></button>`;}).join('');
 $('wheelFace').querySelectorAll('[data-wheel]').forEach((b,i)=>{b.onfocus=()=>wheelSelect(i);b.onpointerenter=()=>wheelSelect(i);b.onclick=()=>{const item=wheelItems()[i];if(!item.enabled){wheelSelect(i);return;}close('tactical');item.run();handleEvents();updateHUD();};});
 $('wheelFace').querySelector('.wheelHub span').textContent='Hold '+bindings.primary('use')+' / A / Croix';
 open('tactical');const selected=Math.max(0,items.findIndex(a=>a.enabled));wheelSelect(selected);setTimeout(()=>{if($('tactical').classList.contains('open'))wheelSelect(selected,true);},0);
}
function wheelKey(ev){
 if(bindings.canonical(ev.code)==='KeyO'||ev.code==='Escape'){if(!ev.repeat)close('tactical');return true;}
 if(ev.repeat&&['Enter','Space'].includes(ev.code))return true;
 if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(ev.code)){wheelSelect(wheelSelection+(['ArrowLeft','ArrowUp'].includes(ev.code)?-1:1),true);return true;}
 if(ev.code==='Enter'||ev.code==='Space'){$('wheelFace').querySelectorAll('.wheelAction')[wheelSelection]?.click();return true;}
 if(/^Digit[1-8]$/.test(ev.code)){$('wheelFace').querySelectorAll('.wheelAction')[Number(ev.code.slice(-1))-1]?.click();return true;}
 if(ev.code==='BracketRight'){showTactical((wheelPage+1)%3);return true;}return false;
}
$('wheelBtn').onclick=()=>showTactical();$('wheelClose').onclick=()=>close('tactical');
$('wheelTeam').onclick=()=>showTactical(0);$('wheelGear').onclick=()=>showTactical(1);$('wheelField').onclick=()=>showTactical(2);
$('controllerHelpBtn').onclick=showControllerHelp;
function pollController(dt,now){
 let pads=[];try{pads=Array.from(navigator.getGamepads?.()||[]);}catch(e){pads=[];}
 padState=padInput.read(pads.find(p=>p?.connected&&p.mapping==='standard'));
 const q=padState;
 if(q.disconnected){padCursor=null;if(started&&!paused()){showPause();toast('Gamepad disconnected. The game is paused.');}return;}
 if(!q.connected||q.blocked)return;
 if(q.active)padActive=true;
 if(paused()){
  const active=screens.filter(id=>$(id).classList.contains('open')).at(-1);if(!active)return;
  if(active==='tactical'){
   const ix=SoSControls.wheelIndex(q.move.x,q.move.y);if(ix!==null)wheelSelect(ix,true);
   if(q.edges[5]){showTactical((wheelPage+1)%3);return;}
   if(q.edges[4]||q.edges[1]||q.edges[9]){close('tactical');return;}
   if(q.edges[14]||q.edges[12])wheelSelect(wheelSelection-1,true);
   if(q.edges[15]||q.edges[13])wheelSelect(wheelSelection+1,true);
   if(q.edges[0])$('wheelFace').querySelectorAll('.wheelAction')[wheelSelection]?.click();return;
  }
  if((q.edges[1]||q.edges[9])&&active!=='story'){if(active==='panel')close('panel');else if(started)close('menu');return;}
  const nodes=[...$(active).querySelectorAll('button:not(:disabled),input:not([hidden]),select')].filter(n=>n.offsetParent!==null);
  const focused=document.activeElement;
  if(focused?.tagName==='SELECT'&&(q.edges[14]||q.edges[15])){focused.selectedIndex=Math.max(0,Math.min(focused.options.length-1,focused.selectedIndex+(q.edges[15]?1:-1)));focused.dispatchEvent(new Event('change'));return;}
  if(focused?.type==='range'&&(q.edges[14]||q.edges[15])){q.edges[15]?focused.stepUp():focused.stepDown();focused.dispatchEvent(new Event('change'));return;}
  const direction=q.move.y>.5||q.edges[13]?1:q.move.y<-.5||q.edges[12]?-1:0;
  if(direction&&now-padNavAt>180&&nodes.length){const i=nodes.indexOf(document.activeElement);nodes[(i+direction+nodes.length)%nodes.length].focus();padNavAt=now;}
  if(q.edges[0]){if(focused?.tagName==='SELECT'){focused.selectedIndex=(focused.selectedIndex+1)%focused.options.length;focused.dispatchEvent(new Event('change'));}else if(focused&&$(active).contains(focused))focused.click();}return;
 }
 if(q.edges[9]){showPause();return;}if(q.edges[8]){showMap();return;}if(q.edges[4]){showTactical();return;}
 const box=canvas.getBoundingClientRect();
 if(q.aim.x||q.aim.y){
  if(!padCursor){const pos=renderer.pos(g.p.x,g.zFor(g.p));padCursor={x:box.left+(pos.x+180*g.p.facing)/renderer.W*box.width,y:box.top+(pos.y-75*renderer.unit)/renderer.H*box.height};}
  padCursor.x=SoSCore.clamp(padCursor.x+q.aim.x*800*dt,box.left+6,box.right-6);padCursor.y=SoSCore.clamp(padCursor.y+q.aim.y*650*dt,box.top+6,box.bottom-6);pointer={...padCursor};touchAim=null;
 }
 if(q.edges[0]&&workTool==='use')g.interact();
 if(q.edges[1])g.startDodge({left:q.move.x<-.2,right:q.move.x>.2,up:q.move.y<-.2,down:q.move.y>.2});
 if(q.edges[2])g.reload();
 if(q.edges[3]){const weapons=Object.keys(SoSCore.WEAPONS).filter(w=>g.weaponOwned(w));if(weapons.length)g.setWeapon(weapons[(weapons.indexOf(g.p.weapon)+1)%weapons.length]);}
 if(q.edges[5])selectWork(({use:'repair',repair:'shutter',shutter:'use'})[workTool]);
 if(q.edges[12])g.toggleLamp();if(q.edges[13])g.sensorAction();if(q.edges[14])g.toggleCompanion();if(q.edges[15])g.toggleConvoy();
 handleEvents();
}

const movementKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyQ','KeyD','KeyW','KeyZ','KeyS','Space','ShiftLeft','ShiftRight','KeyC','KeyE','KeyK','KeyG','ControlLeft','ControlRight'];
window.addEventListener('keydown',ev=>{
 if(capturingBinding){
  ev.preventDefault();ev.stopImmediatePropagation();keyboard.suppress(ev.code);
  if(ev.code==='Escape'){capturingBinding=null;$('bindingMessage').textContent='Change cancelled.';return;}
  if(ev.repeat)return;
  if(ev.altKey||ev.metaKey||(ev.ctrlKey&&!ev.code.startsWith('Control'))){$('bindingMessage').textContent='Browser combinations remain reserved.';return;}
  const result=bindings.assign(capturingBinding,ev.code,ev.key?.length===1?ev.key:SoSSupport.labelCode(ev.code));
  if(!result.ok){$('bindingMessage').textContent=result.message;return;}
  capturingBinding=null;keyboard.rearm();keyboard.suppress(ev.code);commitSettings();showOptions('keyboard',optionsGroup);$('bindingMessage').textContent='Key saved. Release it before resuming.';return;
 }
 padActive=false;
 if($('tactical').classList.contains('open')&&wheelKey(ev)){ev.preventDefault();return;}
 if(ev.code==='Tab'&&screens.some(id=>$(id).classList.contains('open'))){
  const active=screens.filter(id=>$(id).classList.contains('open')).at(-1),items=[...$(active).querySelectorAll('button:not(:disabled),input:not([hidden]),select')].filter(n=>n.offsetParent!==null);
  if(items.length){const i=items.indexOf(document.activeElement),j=ev.shiftKey?(i<=0?items.length-1:i-1):(i+1)%items.length;items[j].focus();ev.preventDefault();}return;
 }
 if(ev.code==='Escape'){ev.preventDefault();if($('story').classList.contains('open'))return;if($('panel').classList.contains('open'))close('panel');else if(started&&$('menu').classList.contains('open'))close('menu');else showPause();return;}
 if(paused())return;
 const code=keyboard.press(ev.code);if(!code)return;ev.preventDefault();if(ev.repeat)return;
 if(settings.sound)audio.unlock();
 if(code==='KeyO'){showTactical();return;}
 if(code==='KeyE'&&workTool==='use')g.interact();
 else if(code==='KeyP')g.sensorAction();
 else if(code==='ControlLeft'||code==='ControlRight')g.startDodge({left:keyHeld('ArrowLeft')||keyHeld('KeyA')||keyHeld('KeyQ'),right:keyHeld('ArrowRight')||keyHeld('KeyD'),up:keyHeld('ArrowUp')||keyHeld('KeyW')||keyHeld('KeyZ'),down:keyHeld('ArrowDown')||keyHeld('KeyS')});
 else if(code==='KeyK'&&!g.repairTarget())toast('Stop the convoy with B then approach a damaged chassis.');
 else if(code==='KeyK'&&g.p.parts<1)toast('No chassis reinforcement available.');
 else if(code==='KeyR')g.reload();
 else if(['Digit1','Digit2','Digit3'].includes(code))g.setWeapon({Digit1:'pistol',Digit2:'foam',Digit3:'flame'}[code]);
 else if(code==='KeyV')g.toggleCompanion();
 else if(code==='KeyY')g.commandCompanion(pointer?renderer.mouse(pointer.x,pointer.y):{x:g.p.x+g.p.facing*260,z:g.p.z});
 else if(code==='KeyG'&&!g.nearShutter())toast('Approach a bulkhead console; hold G to act.');
 else if(code==='KeyN')g.cycleCompanionFire();
 else if(code==='KeyB')g.toggleConvoy();else if(code==='KeyL')g.toggleLamp();else if(code==='KeyT')g.toggleTracker();
 else if(code==='KeyF')g.deployDecoy(pointer?renderer.pickTarget(pointer.x,pointer.y):null);else if(code==='KeyH')g.useMedkit();else if(code==='KeyX')g.replaceFilter();
 else if(code==='F6'){g.setPresentation(g.state.presentation==='HYBRID'?'CLASSIC':'HYBRID');$('presentation').value=g.state.presentation;persist();}
 else if(code==='KeyU')showJournal();
 else if(code==='Tab')showMap();else if(code==='KeyJ')showCodex();else if(code==='KeyI')showInventory();
 handleEvents();
});
window.addEventListener('keyup',ev=>{keyboard.release(ev.code);blockedKeys.delete(ev.code);});
canvas.addEventListener('pointermove',ev=>{pointer={x:ev.clientX,y:ev.clientY};padActive=false;touchAim=null;});
canvas.addEventListener('pointerdown',ev=>{if(paused())return;pointer={x:ev.clientX,y:ev.clientY};if(ev.button===2){g.commandCompanion(renderer.mouse(ev.clientX,ev.clientY));handleEvents();ev.preventDefault();return;}firing=ev.button===0;if(firing){g.shoot(renderer.pickTarget(ev.clientX,ev.clientY));handleEvents();}canvas.setPointerCapture?.(ev.pointerId);if(settings.sound)audio.unlock();audio.set(settings.sound);});
window.addEventListener('pointerup',()=>firing=false);window.addEventListener('pointercancel',clearInput);canvas.addEventListener('lostpointercapture',()=>firing=false);canvas.oncontextmenu=ev=>ev.preventDefault();
window.addEventListener('blur',()=>{clearInput();focusLost=true;if(started)persist();});
window.addEventListener('focus',()=>{if(focusLost&&started&&!screens.some(id=>$(id).classList.contains('open')))showPause();focusLost=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(started){persist();if(!screens.some(id=>$(id).classList.contains('open')))showPause();}}});
window.addEventListener('pagehide',persist);
$('touchControls').querySelectorAll('[data-key]').forEach(b=>{
 b.addEventListener('pointerdown',ev=>{ev.preventDefault();if(!paused())keys.add(b.dataset.key);b.setPointerCapture?.(ev.pointerId);});
 b.addEventListener('pointerup',()=>keys.delete(b.dataset.key));b.addEventListener('pointercancel',()=>keys.delete(b.dataset.key));b.addEventListener('lostpointercapture',()=>keys.delete(b.dataset.key));
});
$('touchInteract').addEventListener('pointerdown',ev=>{ev.preventDefault();if(!paused()){keys.add('KeyE');if(workTool==='use')g.interact();handleEvents();}ev.currentTarget.setPointerCapture?.(ev.pointerId);});
for(const event of['pointerup','pointercancel','lostpointercapture'])$('touchInteract').addEventListener(event,()=>keys.delete('KeyE'));
$('touchFire').addEventListener('pointerdown',ev=>{if(!paused()){firing=true;pointer=null;touchAim={x:g.p.x+g.p.facing*900,z:g.p.z};g.shoot(touchAim);handleEvents();ev.currentTarget.setPointerCapture?.(ev.pointerId);}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('touchFire').addEventListener(event,()=>firing=false);
window.addEventListener('resize',()=>renderer.resize());
function frame(now){
 const dt=Math.min((now-last)/1000,.05);last=now;pollController(dt,now);const stop=paused();
 const aim=touchAim|| (pointer?renderer.pickTarget(pointer.x,pointer.y):{x:g.p.x+g.p.facing*600,z:g.p.z});
 if(!stop){
  g.step(dt,{left:keyHeld('ArrowLeft')||keyHeld('KeyA')||keyHeld('KeyQ'),right:keyHeld('ArrowRight')||keyHeld('KeyD'),up:keyHeld('ArrowUp')||keyHeld('KeyW')||keyHeld('KeyZ'),down:keyHeld('ArrowDown')||keyHeld('KeyS'),crouch:keyHeld('KeyC')||!!padState?.buttons[11],run:keyHeld('ShiftLeft')||keyHeld('ShiftRight')||!!padState?.buttons[10],focus:keyHeld('Space')||!!padState?.buttons[6],use:(keyHeld('KeyE')||!!padState?.buttons[0])&&workTool==='use',repair:keyHeld('KeyK')||(keyHeld('KeyE')||!!padState?.buttons[0])&&workTool==='repair',shutter:keyHeld('KeyG')||(keyHeld('KeyE')||!!padState?.buttons[0])&&workTool==='shutter',fire:firing||!!padState?.buttons[7],moveX:padState?.move.x||0,moveZ:padState?.move.y||0,target:aim});
  handleEvents();cueBus.update(g);if(now-autoAt>10000){persist();autoAt=now;}
 }
 renderer.focus=(keyHeld('Space')||!!padState?.buttons[6])&&!stop;renderer.draw(g.time,stop?0:dt);
 if(now-hudAt>90){updateHUD();hudAt=now;}
 const cross=$('crosshair'),box=canvas.getBoundingClientRect();
 cross.hidden=!pointer||stop;if(pointer&&!stop){cross.style.left=(pointer.x-box.left)+'px';cross.style.top=(pointer.y-box.top)+'px';cross.classList.toggle('onTarget',!!renderer.hoverTarget);}
 audio.set(settings.sound&&(!stop||now<audioPreviewUntil));audio.scene(g.room);
 for(const cue of cueBus.drain())audio.play(cue);
 const captions=settings.audio.captions&&started?cueBus.captionsAt(g.state.stats.time):[];
 const captionText=captions.map(c=>c.text).join(' · ');if($('soundCaption').textContent!==captionText)$('soundCaption').textContent=captionText;
 $('soundCaption').setAttribute('aria-hidden',settings.audio.captions?'false':'true');
 requestAnimationFrame(frame);
}
g.drainEvents();updateHUD();requestAnimationFrame(frame);
if(window.__SOS_QA__===true||new URLSearchParams(location.search).has('qa'))window.__sos={freeze:()=>{clearInput();focusLost=true;},showTactical,showSensors,showEscort,showControllerHelp,padInput,showOptions,showFidelity,showArmory,bindings,keyboard,cueBus,audio,vault,getSettings:()=>JSON.parse(JSON.stringify(settings)),getWorkTool:()=>workTool,getPadState:()=>padState,game:g,renderer,begin,showStorage,showStores,showMap,showCodex,showPause,showInventory,showHelp,showJournal,showRecovery,readRecoveries,recordRecovery,handleEvents,updateHUD,persist,closeAll(){screens.forEach(close);storyQueue=[];started=true;focusLost=false;},isPaused:paused};
})();
