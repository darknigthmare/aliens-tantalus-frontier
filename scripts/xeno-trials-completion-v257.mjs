// Source-only inventory. Count unique content IDs. This never reads a save,
// starts a match or substitutes the presence of a test for an execution result.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { XENO_TRIALS_FIGHTERS_V96 as roster, XENO_TRIALS_STAGES_V96 as stages } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V256 as past } from '../src/xeno-trials-character-routes-v256.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V257 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V257 as added } from '../src/xeno-trials-character-routes-v257.js';
import { XENO_TRIALS_HORDE_BOARD_V213 as oldBoard, XENO_TRIALS_HORDE_BOARD_V257 as board } from '../src/xeno-trials-horde-v180.js';
import { XENO_TRIALS_PAINTED_FRAMES_V254 as drawings } from '../src/xeno-trials-painted-atlas-v254.js';
import { XENO_TRIALS_IMPACT_ROWS_V257 as kinds, XENO_TRIALS_IMPACT_PHASES_V257 as phases } from '../src/xeno-trials-impact-atlas-v257.js';
import { XENO_TRIALS_ACCENTS_V257 as accents, getXenoTrialsAccentWaveV257 as accent } from '../src/xeno-trials-accents-v257.js';
import { getXenoTrialsRoomV255 as room, getXenoTrialsSoundV255 as sound } from '../src/xeno-trials-soundscape-v255.js';
import { getXenoTrialsArrangementV256 as music, getXenoTrialsBarNotesV256 as notes } from '../src/xeno-trials-score-v256.js';
import { getXenoTrialsHudNameV253 as name } from '../src/xeno-trials-hud-names-v253.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { getXenoTrialsGroundGrabPairV212 as pair } from '../src/xeno-trials-grapple-v212.js';
import { supportsXenoTrialsBreakV257 as eligible } from '../src/xeno-trials-ai-v257.js';
import { getXenoTrialsStageDepthV180 as depth } from '../src/xeno-trials-stage-depth-v180.js';
import { getXenoTrialsStageSceneV190 as corporate } from '../src/xeno-trials-stage-scenes-v190.js';
import { getXenoTrialsFranchiseStageSceneV192 as cinema } from '../src/xeno-trials-franchise-stage-scenes-v192.js';
import { readXenoTrialsOrsayV254 as orsay } from '../src/xeno-trials-orsay-v254.js';
import { getXenoTrialsStageEchoV257 as echo } from '../src/xeno-trials-stage-echo-v257.js';

const count = entries => new Set(entries).size;
const percent = (n, total) => total ? Math.round(1000 * n / total) / 10 : null;
const digest = data => createHash('sha256').update(data).digest('hex');
const families = { xenomorph:'Xénomorphes', synthetic:'Synthétiques', engineer:'Engineers',
  human:'Humains', pathogen:'Pathogènes', hybrid:'Hybrides' };
const series = ['select','intro','victory'];
const flags = { nonCommencé:'Non commencé', enCours:'En cours', quasiFini:'Quasi fini', bloqué:'Bloqué', vérifié:'Vérifié' };
function distinct(rows, key) {
  const ids = rows.map(r => r[key]);
  if (ids.some(id => !id) || count(ids) !== ids.length) throw Error('Empty or duplicate key ' + key);
}
export function horde(list) {
  const waves = list.flatMap(p=>p.waves);
  return { protocols:list.length, waves:waves.length, contacts:list.reduce((n,p)=>n+p.totalEnemies,0),
    peak:Math.max(...waves.map(w=>w.concurrent)), bosses:list.filter(p=>p.bossFinaleV186).length };
}

export function completionV257() {
  const baseline = JSON.parse(readFileSync(new URL('../docs/forge/xeno-trials/backlog-v250.json',import.meta.url),'utf8'));
  const chapters = routes.flatMap(route=>route.chapters);
  for (const list of [routes,chapters,roster,board,stages]) distinct(list,'id');
  // Twelve early V240 cells have no public ID. Count the actual crops.
  distinct(drawings.map(frame=>({crop:JSON.stringify([frame.path,frame.sourceRect])})),'crop');
  distinct(routes,'fighterId');
  const rosterSet = new Set(roster.map(f=>f.id));
  if ([...drawings,...routes].some(row=>!rosterSet.has(row.fighterId))) throw Error('Unknown model');
  const newChapters = added.flatMap(file=>file.chapters);
  const cast = roster.map(f=>{
    const art = drawings.filter(a=>a.fighterId===f.id);
    const route = routes.find(row=>row.fighterId===f.id);
    const styles = ['special','signature-2','signature-3','super'].map(kind=>
      sound(kind==='super'?'super':'special',{side:'player',kind,id:1},{fighters:[{id:f.id,side:'player',x:200}]}).style);
    const receipts = eligible(profile(f)) ? roster.filter(a=>pair(a,f)).length : 0;
    return { id:f.id, label:f.label, family:f.family, route:route?.id ?? null,
      previous:past.some(row=>row.fighterId===f.id), chapters:route?.chapters.length ?? 0,
      drawings:art.length, kinds:[...new Set(art.map(row=>row.kind))], styles, receipts,
      names:['fr','en'].map(lang=>name(f,lang)) };
  });
  const breakdown = Object.keys(families).map(family=>{
    const rows = cast.filter(f=>f.family===family), n=rows.filter(f=>f.route).length;
    return { family, label:families[family], total:rows.length, previous:rows.filter(f=>f.previous).length,
      routes:n, missing:rows.length-n, coverage:percent(n,rows.length), painted:rows.filter(f=>f.drawings).length };
  });
  if (breakdown.reduce((n,r)=>n+r.total,0) !== cast.length) throw Error('Missing family label');
  const arenas = stages.map(({id,label})=>{
    const score = music(id,room(id));
    const phrase = Array.from({length:128},(_,i)=>notes(score,i,2));
    const sources = [depth(id)&&'V180',corporate(id)&&'V190',cinema(id)&&'V192',
      id==='xt254-orsay' && orsay({center:500,zoom:1},0,false) && 'V254',echo(id)&&'V257'].filter(Boolean);
    return { id,label,sources, theme:score.title[0], arrangement:digest(JSON.stringify([score.bpm,phrase])),
      chapters:chapters.filter(c=>c.stageId===id).length };
  });
  // Regenerate the mono bank against a tiny PCM sink to count actual shared
  // waveforms across materials. This does not measure delivery through speakers.
  const sink = { sampleRate:24000, createBuffer(channels,length) {
    const data = new Float32Array(length);
    return { getChannelData:()=>data };
  } };
  const sounds = Object.keys(accents).flatMap(cue=>Object.keys(families).map(family=>{
    const data = accent(sink,{cue,family}).getChannelData(0);
    if (!data.some(n=>n!==0) || !data.every(Number.isFinite)) throw Error('Invalid accent ' + cue);
    return digest(new Uint8Array(data.buffer));
  }));
  // A change can touch several requirements. These are links to observable
  // behaviour in this release, never a substitute for an acceptance review.
  const changes = {
    'XT-P0-DEFENSE': 'La rupture au sol du CPU dépend de la fenêtre de prise et des ressources. En Avancé, observer sa réponse à courte portée.',
    'XT-P0-RESOURCES': 'Dans Écho, le verrouillage de la balise rend jusqu’à 24 points d’endurance. Une perte au retour du signal reste évitable.',
    'XT-P0-SAVE': 'Les victoires de la série Écho et les lectures de la balise sont reprises avec les parcours et les vagues.',
    'XT-P0-UI': 'Dans le menu Arbiter, ouvrir le récepteur à quatre canaux. En combat, suivre la perte récente sur les deux jauges de vie.',
    'XT-P0-COMFORT': 'La pause permet de masquer la trace de dégâts. Avec les mouvements réduits, les nouveaux événements de décor sont figés.',
    'XT-P0-DISTRIBUTION': 'Les deux éditions partagent le moteur, les parcours et les effets. Le tableau de production reste séparé du jeu distribué.',
    'XT-P1-STORIES': added.length+' dossiers inédits, dont '+newChapters.length+' chapitres français et anglais. Le premier est accessible par Joe tactique.',
    'XT-P1-ARENAS': 'Les six fonds historiques restants reçoivent chacun trois plans arrière, sans déplacer les combattants ni la ligne de sol.',
    'XT-P1-STAGE-PROFILES': 'Six nouveaux événements de fond dépendent de la caméra et du temps simulé. Ils restent visuels.',
    'XT-P1-AUDIO-CAMERA': (kinds.length*phases)+' images d’impact et '+count(sounds)+' formes d’onde dans la banque Écho. Les repères audio de balise suivent son déplacement.',
    'XT-P1-AI': cast.filter(f=>f.receipts).length+' profils défensifs disposent de la nouvelle réponse aux prises. Les cas autorisés sont décomptés à partir des couples compatibles.',
    'XT-P2-CLASH': 'Les chocs au sol et en l’air et leurs issues disposent de signaux distincts.',
    'XT-P2-PROJECTILES': 'La balise chargée intercepte les projectiles hostiles présents dans sa bande.',
    'XT-P2-HORDE': (board.length-oldBoard.length)+' nouveaux protocoles à balise mobile et '+(horde(board).waves-horde(oldBoard).waves)+' vagues supplémentaires.',
    'XT-P2-REPLAYS': 'La signature du moteur a changé. Les anciennes relectures restent liées à la version qui les a produites.',
    'XT-P3-EXPLORATION': 'Quatre horaires issus de victoires ouvrent une énigme de chronologie dans le récepteur. La solution donne accès à un témoignage local.'
  };
  for (const key of Object.keys(changes)) {
    if (!baseline.requirements.some(row=>row.id===key)) throw Error('Unknown requirement '+key);
  }
  const requirements = baseline.requirements.map(({id,priority,title,status,sourceSections,acceptance})=>
    ({id,priority,title,status,label:flags[status],sourceSections,acceptance,change:changes[id] ?? null}));
  const priorities = Object.keys(baseline.priorities).map(priority=>{
    const rows = requirements.filter(r=>r.priority===priority);
    return { priority, total:rows.length, touched:rows.filter(r=>r.change).length, ...Object.fromEntries(Object.keys(flags).map(k=>[k,rows.filter(row=>row.status===k).length])) };
  });
  return { revision:257, comparison:256, modelCount:cast.length,
    routes:{ previous:past.length, total:routes.length, chapters:chapters.length,
      newChapters:newChapters.length, newStages:count(newChapters.map(c=>c.stageId)),
      newOpponents:count(newChapters.map(c=>c.opponentId)), missing:cast.filter(f=>!f.route).length,
      coverage:percent(routes.length,cast.length), previousCoverage:percent(past.length,cast.length) },
    breakdown, horde:horde(board), previousHorde:horde(oldBoard),
    stage:{ total:arenas.length, profiled:arenas.filter(s=>s.sources.length).length,
      additional:arenas.filter(s=>s.sources.includes('V257')).length, inRoutes:arenas.filter(s=>s.chapters).length },
    hud:{ bilingualNames:cast.filter(f=>f.names.every(Boolean)).length },
    defense:{ receivers:cast.filter(f=>f.receipts).length, eligiblePairs:cast.reduce((n,f)=>n+f.receipts,0) },
    painted:{ firstRevision:240, lastRevision:254, drawings:drawings.length, sheets:count(drawings.map(d=>d.path)),
      models:cast.filter(f=>f.drawings).length, completeSet:cast.filter(f=>series.every(k=>f.kinds.includes(k))).length,
      byKind:Object.fromEntries([...new Set(drawings.map(d=>d.kind))].map(k=>[k,cast.filter(f=>f.kinds.includes(k)).length])) },
    vfx:{ kinds, phases, cells:kinds.length*phases },
    audio:{ themes:count(arenas.map(s=>s.theme)), arrangements:count(arenas.map(s=>s.arrangement)),
      styles:count(cast.flatMap(f=>f.styles)), styled:cast.filter(f=>f.styles.every(Boolean)).length,
      accents:Object.keys(accents), waveforms:count(sounds) },
    bible:{ revision:baseline.schema, touched:Object.keys(changes).length, priorities, requirements }, cast, arenas };
}

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ratio = (n,total) => percent(n,total).toLocaleString('fr-FR') + ' %';
function meter(n,total) {
  return `<div class="meter"><progress value="${n}" max="${total}"></progress><span>${ratio(n,total)}</span></div>`;
}

export function renderCompletionV257(data) {
  const {modelCount:n,routes:r,stage:s,horde:h,previousHorde:p,painted:a,defense:ai,audio,vfx,bible} = data;
  const atlas = 'V'+a.firstRevision+'–V'+a.lastRevision;
  const cup = data.tournament;
  const { coop, previousCoop, presentation:trios, previousPresentation:oldTrios } = data;
  const poseNames = { select:'sélection', intro:'entrée', victory:'victoire' };
  const names = kinds => kinds.map(kind=>poseNames[kind]).join(', ');
  const from = 'V'+data.comparison, to = 'V'+data.revision, title = esc(data.name ?? 'Écho');
  const hasGuide = s.atStart != null, openings = s.previousAtStart != null;
  const readout = (label,x,y,unit) => `<article><small>${esc(label)}</small><div><strong>${x}</strong> / ${y}</div>${meter(x,y)}<p>${esc(unit)}</p></article>`;
  const table = (cols,rows) => `<div class="scroll"><table><thead><tr>${cols.map(k=>'<th scope="col">'+esc(k)+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
  const kpi = (title,...facts) => `<section><h3>${esc(title)}</h3>${facts.map(s=>'<p>'+esc(s)+'</p>').join('')}</section>`;
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>${title} · Avancement de Xeno Trials ${to}</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#ddebe7;background:#081211;font:16px/1.48 system-ui}main{max-width:1280px;margin:auto;padding:clamp(14px,4vw,48px)}header,nav,.tools{display:flex;flex-wrap:wrap;align-items:center;gap:12px}header{justify-content:space-between;border-bottom:1px solid #39504b;padding-bottom:12px}small,header,summary,output{font:600 12px/1.5 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em;color:#e6be83}h1{font-size:clamp(40px,6vw,75px);line-height:1;letter-spacing:-.055em;margin:36px 0 16px}h1 b{color:#9edec5}h2{font-size:clamp(23px,3vw,31px);letter-spacing:-.035em;margin:36px 0 8px}h3{margin:0 0 8px;color:#dbeee7;font-size:19px}p{color:#aec3bd;margin:6px 0 12px;max-width:82ch}nav{margin:22px 0}a{color:#a6e1ca;padding:6px 0;margin-right:14px;text-underline-offset:5px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px}section,article,details{background:#12211f;border:1px solid #2e4740;padding:18px;min-width:0}article{color:#9eb1ae}strong{font:600 40px/1.4 ui-monospace,monospace;color:#e7f6ee}article p,section p{font-size:14px;margin:8px 0 0}.meter{display:flex;gap:10px;align-items:center;min-width:120px;font:600 13px monospace;color:#a7ebd1;white-space:nowrap}
progress{width:100%;height:8px;accent-color:#83dfb8;border:0;background:#2b463e}progress::-webkit-progress-bar{background:#2b463e}progress::-webkit-progress-value{background:#83dfb8}.scroll{overflow:auto;margin:14px 0}table{width:100%;text-align:left;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}th,td{padding:10px 14px;border-bottom:1px solid #253c36}th{background:#1b312b;color:#a3d6c3}tr:nth-child(even){background:#0c1b18}tr:hover{background:#233930}td:first-child{font-weight:600}input,select{font:inherit;color:inherit;max-width:100%;padding:10px 12px;background:#142923;border:1px solid #507361}input{flex:1;min-width:min(180px,100%)}:focus-visible{outline:2px solid #ffe1a4;outline-offset:3px}output{margin-left:auto}details{padding:12px 16px;margin-bottom:5px}summary{cursor:pointer;text-transform:none;letter-spacing:.01em;font:600 15px/1.4 system-ui}summary span{color:#abddca;margin-right:12px}summary em{font:500 13px monospace;color:#dabd90;margin-left:12px}details p{margin:12px 0 3px}.tools{margin:16px 0}.list{max-height:62vh;overflow:auto}.list thead{position:sticky;top:0}.list td:nth-child(2){min-width:175px}footer{margin:28px 0 0;color:#96ada6;font:13px monospace}code{overflow-wrap:anywhere}.good{color:#a6ddc6}.gap{color:#f5c995}header,h1,summary,section{overflow-wrap:anywhere}
.tools label{display:flex;gap:8px;align-items:center}.tools input[type=checkbox]{min-width:0;width:18px;flex:none;accent-color:#8ae6c0}p[data-change]{border-left:3px solid #82dbb2;padding-left:12px;color:#e4f7eb}
</style><main>
<header><span>ARBITER &nbsp; / &nbsp; Production</span><span>${from} → ${to} &nbsp; / &nbsp; 14.12.2026</span></header>
<h1>Xeno Trials <b>${title}</b></h1>
<p>Couverture relevée dans les catalogues du jeu. Les pourcentages portent sur des objectifs différents et ne sont pas additionnés. La progression d’une sauvegarde reste indépendante.</p>
<nav>${coop?'<a href="#duo">Horde en duo</a>':''}${trios?'<a href="#poses">Trio de poses</a>':''}${cup?'<a href="#podium">Tournoi et poses</a>':''}<a href="#families">Parcours</a><a href="#systems">Combat et son</a><a href="#models">Fiches par modèle</a><a href="#stages">Arènes</a><a href="#bible">Bible et extensions</a></nav>
${coop?`<h2 id="duo">Horde en duo</h2>
<div class="grid">
${readout('Protocoles jouables à deux',coop.protocols,h.protocols,from+' · '+previousCoop.protocols+' sur '+h.protocols+'. Hors missions Arbiter.')}
${readout('Mini-jeux en duo',coop.minigames,data.minigameCount,from+' · '+previousCoop.minigames+' sur '+data.minigameCount+'. Cadence et Écho inclus.')}
${readout('Vagues en duo',coop.waves,h.waves,from+' · '+previousCoop.waves+' vagues. Jusqu’à '+coop.peak+' adversaires simultanés.')}
${readout('Finales avec boss',coop.bosses,h.bosses,from+' · '+previousCoop.bosses+' protocoles à boss jouables à deux.')}
</div>
<p>Le duo passe de ${previousCoop.contacts} à ${coop.contacts} adversaires répartis sur le même catalogue de horde libre. Les chiffres mesurent l’accès à deux, indépendamment des victoires enregistrées.</p>
${table(['Ajouts en duo','Protocoles','Vagues','Adversaires','Finales avec boss'],
  data.coopMinigames.map(row=>[esc(row.label),row.protocols,row.waves,row.contacts,row.bosses]))}`:''}
${trios?`<h2 id="poses">Sélection, entrée et victoire</h2>
<p>Le jeu recherche chaque pose dans le registre ${atlas} et dans les deux collections antérieures V230 et V231. Un trio commencé comprend au moins une pose dédiée. Ce décompte porte sur les dessins fixes.</p>
<div class="grid">
${readout('Trios déjà commencés',trios.completeSet,trios.started,from+' · '+oldTrios.completeSet+' trios complets sur '+oldTrios.started+' commencés.')}
${readout('Toutes les variantes',trios.completeSet,trios.variants,(trios.variants-trios.completeSet)+' variantes restent à compléter sur les '+n+' modèles du jeu.')}
${readout('Poses de présentation',trios.slots,trios.variants*3,from+' · '+oldTrios.slots+' dessins. Trois poses sont comptées par variante.')}
${readout('Modèles avec un trio',trios.models,n,from+' · '+oldTrios.models+' modèles. Chaque modèle compte une fois, toutes collections confondues.')}
</div>
${table(['Modèle','Poses en '+from,'Ajouts en '+to],trios.additions.map(row=>[
  esc(data.cast.find(f=>f.id===row.id)?.label ?? row.id),names(row.previous),names(row.added)]))}
<h2>Parcours, arènes et dessins du registre ${atlas}</h2>`:''}
<div class="grid">
${readout('Parcours individuels',r.total,n,'+'+(r.total-r.previous)+' depuis la '+from+' · '+(r.missing?r.missing+' à écrire':'chaque modèle a son parcours'))}
${readout('Avec dessin dédié',a.models,n,'Au moins une cellule dans le registre '+atlas)}
${readout('Les trois poses',a.completeSet,n,'Sélection, entrée et victoire dans ce même registre')}
${openings?readout('Arènes au premier chapitre',s.atStart,s.total,'+'+(s.atStart-s.previousAtStart)+' depuis la '+from+' · un visa par lieu'):readout('Arènes en parcours',s.inRoutes,s.total,hasGuide?'+'+s.newInRoutes+' depuis la '+from+' · '+s.atStart+' dès le départ':'Lieux employés par au moins un chapitre individuel')}
</div>
${cup?`<h2 id="podium">Tournoi à ${cup.entrants} et dessins de présentation</h2>
<div class="grid">
${readout('Duels au moteur',cup.native,cup.matches,from+' · '+cup.previousNative+' sur '+cup.matches+(cup.previousNative===cup.matches?' rencontres du tableau.':' sur le parcours du titre.'))}
${kpi('Parcours du titre',cup.titlePath+' duels de l’opérateur et '+cup.cpuOnTitlePath+' entre modèles. Après une élimination, les modèles terminent le tournoi.', 'Les tableaux créés avant '+(cup.nativeSince?'V'+cup.nativeSince:to)+' conservent leurs projections.')}
${kpi('Planches supplémentaires','+'+(a.drawings-data.previousPainted.drawings)+' dessins sur '+(a.sheets-data.previousPainted.sheets)+' planches. Les colonnes de poses comptent les modèles ayant les trois dessins.')}
${kpi('À compléter',(n-a.models)+' modèles sans dessin dans ce registre. '+(n-a.completeSet)+' sans trio complet, dont les '+(n-a.models)+' sans dessin.')}
</div>
${table(['Famille','Modèles','Avec dessin '+from,'Avec dessin '+to,'Poses '+from,'Poses '+to,'Couverture des trois poses'],
data.breakdown.map(g=>[g.label,g.total,g.previousPainted,g.painted,g.previousSet,g.completeSet,meter(g.completeSet,g.total)]))}`:''}
<h2 id="families">Parcours par famille</h2><p>${r.chapters} chapitres disponibles. ${r.newChapters?'Les '+r.newChapters+' ajouts utilisent '+r.newStages+' arènes et '+r.newOpponents+' adversaires distincts.':'Aucun chapitre ajouté depuis la '+from+'.'}</p>
${table(['Famille','Modèles',from,to,'Gain','Restants','Couverture'], data.breakdown.map(t=>[t.label,t.total,t.previous,t.routes,'+'+(t.routes-t.previous),t.missing,meter(t.routes,t.total)]))}
<h2 id="systems">Le combat en chiffres</h2>
<div class="grid">
${kpi('Horde',h.protocols+' protocoles et '+h.waves+' vagues, dont '+h.bosses+' protocoles à boss final.', (h.waves===p.waves?h.contacts+' adversaires au total. ':'+'+(h.waves-p.waves)+' vagues et '+(h.contacts-p.contacts)+' adversaires. ')+'Jusqu’à '+h.peak+' simultanés. Hors missions Arbiter.')}
${kpi('Défense CPU',ai.receivers+' défenseurs admissibles et '+ai.eligiblePairs+' couples attaquant–défenseur pour la rupture au sol.', 'La portée, la difficulté, le moment et les ressources conditionnent chaque réponse.')}
${kpi('Interface',data.hud.bilingualNames+' noms de HUD résolus en français et en anglais, sur '+n+'.',openings?'Relais recherche les chapitres ouverts et conduit au prochain visa manquant.':hasGuide?'Manifeste regroupe douze dossiers et indique le prochain chapitre jouable par lieu.':'Le récepteur Écho regroupe quatre canaux. Chaque dossier peut progresser indépendamment.')}
${kpi('Sprites de combat',vfx.cells+' cellules d’impact, '+vfx.kinds.length+' familles et '+vfx.phases+' phases par effet.','Effets originaux animés, hors des dessins de personnages.')}
${kpi('Dessins par modèle',a.drawings+' dessins sur '+a.sheets+' planches '+atlas+'. '+a.byKind.select+' sélections, '+a.byKind.intro+' entrées, '+a.byKind.victory+' victoires.','Une pose dédiée ne garantit pas une séquence complète. Les autres registres et les animations articulées sont exclus de ce compteur.')}
${kpi('Effets sonores',audio.accents.length+' signaux traités dont 14 ajoutés et deux révisés dans Écho. '+audio.waveforms+' formes d’onde distinctes dans cette banque.',audio.styled+' modèles associés aux '+audio.styles+' styles de coups. Les timbres sont partagés.')}
${kpi('Musique',audio.themes+' thèmes et '+audio.arrangements+' arrangements différents pour '+s.total+' arènes.','Le décompte compare les huit mesures à leur intensité maximale.')}
${kpi('Décors',s.profiled+' arènes dotées d’un profil de scène, de profondeur ou d’une séquence dédiée. '+s.additional+' renforcées dans Écho.','Plusieurs couches sur une même arène comptent une fois. La richesse visuelle varie selon le décor.')}
</div>
<div data-catalog><h2 id="models">Fiches des ${n} modèles</h2>
<p>Les colonnes de poses indiquent la présence d’au moins un dessin dans le registre ${atlas}. Une case vide dans ce registre n’implique pas l’absence d’animation en jeu.</p>
<div class="tools"><input type="search" placeholder="Nom ou identifiant" aria-label="Rechercher un modèle"><select aria-label="Famille"><option value="">Toutes les familles</option>${data.breakdown.map(g=>'<option>'+g.label+'</option>').join('')}</select><select aria-label="Couverture"><option value="">Tous les modèles</option><option>Sans parcours</option><option>Nouveau parcours</option><option>Sans dessin dédié</option><option>Trois poses incomplètes</option></select><output></output></div>
<div class="list">${table(['Modèle','Famille','Parcours','Dessins','Sélection','Entrée','Victoire'],data.cast.map(f=>[
  esc(f.label)+'<br><code>'+esc(f.id)+'</code>',families[f.family],f.route?f.previous?'Existant':'Nouveau parcours':'Sans parcours',f.drawings,
  ...series.map(k=>f.kinds.includes(k)?'<span class="good">Oui</span>':'<span class="gap">—</span>')]))}</div></div>
<div data-catalog><h2 id="stages">Arènes</h2><p>Les identifiants V180 à V257 désignent les systèmes qui contribuent à la scène. La colonne des chapitres compte les emplois dans les parcours individuels.${hasGuide?' Le guide propose le plus petit numéro de chapitre pour chaque lieu. Les '+s.atStart+' destinations du chapitre 1 sont accessibles dès le départ. Les titres peuvent dévoiler la suite des parcours.':''}</p>
<div class="tools"><input type="search" placeholder="Arène ou thème" aria-label="Rechercher une arène"><select aria-label="Système"><option value="">Tous les systèmes</option>${['V180','V190','V192','V254','V257'].map(id=>'<option>'+id+'</option>').join('')}</select>${hasGuide?'<label><input type="checkbox" data-revised> '+(openings?'Nouvelles au chapitre 1':'Nouvelles en parcours')+'</label>':''}<output></output></div>
<div class="list">${table(['Arène','Systèmes','Thème','Chapitres',...(hasGuide?['Accès le plus tôt']:[])],data.arenas.map(row=>[
  esc(row.label)+(row.newInRoutes || row.newAtStart?'<br><b data-change>Ajout '+to+'</b>':''),esc(row.sources.join(' / ')),esc(row.theme),row.chapters,
  ...(hasGuide?[row.first?esc(row.first.fighter)+'<br>'+row.first.position+' · '+esc(row.first.title):'—']:[])]))}</div></div>
<div data-catalog><h2 id="bible">Bible et deux extensions</h2>
<p>État historique du registre V${bible.revision}. Les ${bible.requirements.length} exigences conservent leur statut de référence. Les compteurs ci-dessus montrent le contenu actuel. La ${to} touche ${bible.touched} exigences. Ce nombre indique où le jeu a changé. Il ne mesure pas le nombre de chantiers terminés.</p>
${table(['Priorité','Total','Évolutions '+to,'Non commencés','En cours','Quasi finis','Bloqués','Vérifiés'],bible.priorities.map(row=>[row.priority,row.total,row.touched,row.nonCommencé,row.enCours,row.quasiFini,row.bloqué,row.vérifié]))}
<div class="tools"><input type="search" placeholder="Exigence ou section" aria-label="Rechercher une exigence"><select aria-label="Priorité"><option value="">Toutes les priorités</option>${bible.priorities.map(p=>'<option>'+p.priority+'</option>').join('')}</select><select aria-label="État historique"><option value="">Tous les états</option>${Object.values(flags).map(label=>'<option>'+label+'</option>').join('')}</select><label><input type="checkbox" data-revised> Avec évolution ${to}</label><output></output></div>
${bible.requirements.map(r=>'<details><summary><span>'+r.priority+'</span>'+esc(r.title)+'<em>'+esc(r.label)+'</em></summary>'+(r.change?'<p data-change><b>'+to+'</b> · '+esc(r.change)+'</p>':'')+'<p>'+esc(r.acceptance)+'</p><code>'+esc(r.id)+' · '+esc(r.sourceSections.join(' / '))+'</code></details>').join('')}</div>
<footer>Source · <code>node scripts/xeno-trials-completion-v${data.revision}.mjs --html</code></footer>
</main>
<script>
const folded = value => value.toLocaleLowerCase('fr').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
for (const region of document.querySelectorAll('[data-catalog]')) {
  const rows = [...region.querySelectorAll('.list tbody tr,details')];
  const input = region.querySelector('input'), selects = region.querySelectorAll('select');
  const kind = region.querySelector('h2').id;
  const revised = region.querySelector('[data-revised]');
  const indexed = rows.map(row=>({
    row,text:folded(row.textContent),updated:!!row.querySelector('[data-change]'),
    group:row.querySelector('summary span')?.textContent || row.cells[1].textContent,
    state:row.querySelector('summary em')?.textContent || row.cells[2].textContent
  }));
  function apply() {
    const query = folded(input.value.trim()), group = selects[0].value, state = selects[1]?.value;
    let visible = 0;
    for (const item of indexed) {
      const target = item.row;
      const ok = state==='Sans dessin dédié' ? target.cells[3].textContent==='0'
        : state==='Trois poses incomplètes' ? Boolean(target.querySelector('.gap'))
        : !state || state===item.state;
      target.hidden = !ok || (revised?.checked && !item.updated) || !item.text.includes(query) || !!group && (kind==='stages' ? !item.group.includes(group) : item.group!==group);
      if (!target.hidden) visible++;
    }
    region.querySelector('output').textContent=visible+' / '+rows.length;
  }
  region.addEventListener('input',apply);
  apply();
}
</script></html>`;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report = completionV257();
  console.log(process.argv.includes('--html') ? renderCompletionV257(report) : JSON.stringify(report,null,2));
}
