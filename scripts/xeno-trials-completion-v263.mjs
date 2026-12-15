// Strike counts resolved actions per variant separately from drawings in the
// recent atlas. The two P2 checks use an isolated profile and in-memory storage.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { completionV262 } from './xeno-trials-completion-v262.mjs';
import { renderCompletionV261 } from './xeno-trials-completion-v261.mjs';
import { compareRoutes } from './xeno-trials-completion-v258.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes } from '../src/xeno-trials-character-routes-v259.js';
import { XENO_TRIALS_PAINTED_FRAMES_V263 as frames,
  XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V263 as added } from '../src/xeno-trials-painted-atlas-v263.js';
import { getXenoTrialsStrikeCoverageV263 as coverage, getXenoTrialsStrikeDataV263 as timings } from '../src/xeno-trials-strike-v263.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsTournamentSessionV233 as create, advanceXenoTrialsTournamentV260 as advance,
  beginXenoTrialsTournamentBoutV233 as begin, settleXenoTrialsTournamentBoutV233 as settle,
  getNextXenoTrialsTournamentBoutConfigV233 as next, getXenoTrialsTournamentBracketV233 as bracket,
  saveXenoTrialsTournamentSessionV233 as save, loadXenoTrialsTournamentSessionV233 as load
} from '../src/xeno-trials-tournament-v233.js';
import { createXenoTrialsMatchV96 as match, stepXenoTrialsMatchV96 as step,
  nextXenoTrialsRoundV96 as nextRound, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as startCareer,
  settleXenoTrialsV96 as settleCareer } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  appendXenoTrialsReplayV232 as archive, listXenoTrialsReplaysV232 as recordings,
  normalizeXenoTrialsReplayV232 as validateReplay, XENO_TRIALS_REPLAY_RATES_V262 as rates
} from '../src/xeno-trials-replay-v232.js';

const attacks = { light:'Légère', heavy:'Lourde', low:'Basse', 'anti-air':'Anti-aérienne' };
const kinds = Object.keys(attacks);
const phases = ['windup','contact','recovery'];
const key = r => JSON.stringify([r.id,r.variant]);
const distinct = rows => new Set(rows).size;
const variants = fighters.flatMap(({id,variants}) => (variants.length ? variants : [null]).map(variant=>({id,variant})));

// Use the V260 title path with ordinary player input. No ticks, health,
// outcomes or progression fields are injected to secure a particular result.
function duel(config) {
  const game = match(config), recorder = record(game);
  for (let i=0; i<18000 && !game.result; i++) {
    if (game.phase==='round-over' && game.phaseTime<=0) {
      assert.ok(nextRound(game) && recorder.recordRoundTransition(game));
    }
    const [a,b] = game.fighters, d = gap(a,b);
    const input = game.phase==='active' ? {
      left:d>0 && a.x>b.x, right:d>0 && a.x<b.x, light:d<=56 && a.stamina>20 && i%3===0
    } : {};
    assert.ok(recorder.beforeStep(game,STEP,input,null));
    step(game,STEP,input,null);
    assert.ok(recorder.afterStep(game));
  }
  assert.equal(game.result?.winner,'player');
  const tape = recorder.finish(game);
  assert.ok(tape?.complete);
  return { tape, result:game.result };
}

function verifyReader(tape, result, profile) {
  assert.deepEqual(validateReplay(tape),tape);
  const runs = structuredClone(tape.runs);
  runs.find(row=>typeof row[0]==='number')[2] = -1;
  for (const bad of [{version:0},{sourceHash:'0'.repeat(64)},{config:{...tape.config,seed:0}},{runs}])
    assert.equal(validateReplay({...tape,...bad}),null);
  const reader = play(tape,{index:true});
  for (const rate of rates) {
    assert.ok(reader.restart() && reader.setRate(rate) && reader.getView().paused);
    assert.equal(reader.advanceTime(12*STEP),false);
    assert.ok(reader.play() && reader.advanceTime(12*STEP) && reader.pause());
    assert.equal(reader.getView().position,12*rate);
  }
  assert.ok(reader.seek(tape.operations));
  assert.ok(reader.getView().verified && reader.getView().readOnly);
  assert.equal(reader.getDigest(),tape.finalHash);
  assert.deepEqual(reader.getVerdict(),{...result,version:232,replayV232:true,rewardEligible:false});
  assert.equal(settleCareer(profile,reader.getVerdict()).applied,false);
  const {moments} = reader.getHighlightsV263();
  const hit = moments.find(m=>m.kind==='first');
  assert.ok(hit && hit.from<hit.position && hit.position<=hit.to);
  assert.ok(reader.seek(hit.from) && reader.play(hit.to) && reader.advance(tape.operations));
  assert.ok(reader.getView().paused && reader.getView().position===hit.to);
  return moments.length;
}

async function acceptance() {
  const profile = startCareer(fresh(),{playerId:'warrior',opponentId:'runner'}).state;
  const prior = structuredClone(profile);
  const owner = {ownerId:'campaign:coverage-263',yieldFrame() {}};
  const foreign = {ownerId:'campaign:other-263'};
  const memory = new Map();
  const store = {getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
  const seed = 260;
  let session = create({
    nativeBracket:true,playerId:'warrior',playerVariant:null,seed,difficulty:'easy',record:true,
    stageIds:['containment-deck','reactor-ring','hive-vault'],roundsToWin:1,roundSeconds:30,
    opponents:['runner','prowler','mantis','albino-runner','afe2-huntsman','panther','user-antilope']
      .map(id=>({id,variant:null}))
  },profile,owner);
  assert.equal(session.entries.length,8);
  const played = [];
  for (const node of ['qf-1','sf-1','final']) {
    session = await advance(session,profile,owner);
    const config = next(session,profile,owner);
    assert.ok(save(store,session,profile,owner).saved);
    assert.equal(load(store,session.id,profile,foreign),null);
    const restored = load(store,session.id,profile,owner);
    assert.deepEqual(restored,session);
    const launch = begin(restored,profile,owner);
    assert.deepEqual(launch.config,config);
    assert.ok(config.matchId.includes('-'+node+'-'));
    const {tape,result} = duel(config);
    assert.equal(settleCareer(profile,result).applied,false);
    assert.equal(tape.config.exhibitionV232.mode,'duel');
    const stored = archive(store,tape);
    assert.ok(stored.saved && stored.id===tape.id && stored.count===played.length+1);
    const [restoredTape] = recordings(store);
    assert.deepEqual(restoredTape,tape);
    const highlights = verifyReader(restoredTape,result,profile);
    const receipt = launch.signResult(result);
    const settled = settle(launch.session,receipt,profile,owner);
    assert.ok(settled.applied);
    assert.equal(settle(launch.session,receipt,profile,owner).applied,false);
    session = settled.session;
    played.push({node,seed:config.seed,ticks:tape.ticks,operations:tape.operations,highlights});
    assert.equal(session.results.length,played.length);
  }
  assert.equal(session.status,'won');
  const nodes = bracket(session,profile,owner);
  assert.equal(distinct(nodes.map(n=>n.result.seed)),7);
  assert.equal(nodes.at(-1).winner.entryId,'player');
  assert.deepEqual(profile,prior);
  return { seed,played,archived:recordings(store).length,entrants:session.entries.length,cpu:session.cpuResults.length,rates:[...rates],
    verified:[
      { id:'XT-P2-TOURNAMENT', evidence:'Le joueur remporte trois duels. Le moteur joue les quatre autres entre modèles. Chaque reprise restitue le tirage. Un autre profil ne peut pas la charger. Chaque résultat est accepté une seule fois, sans gain de campagne.' },
      { id:'XT-P2-REPLAYS', evidence:'Les trois relectures chargées depuis les archives reproduisent leur empreinte et leur verdict. Le lecteur refuse une configuration, une version, une empreinte du moteur ou des commandes invalides. La pause et les vitesses sont vérifiées. Le profil reste intact.' }
    ] };
}

function active(rows) {
  const members = new Map(rows.map(r=>[key(r),r]));
  assert.equal(members.size,rows.length);
  assert.equal(rows.length,variants.length);
  const entries = variants.map(v=>{
    const list = members.get(key(v)).actions;
    const actions = kinds.filter(k=>list.includes(k));
    assert.equal(actions.length,list.length,'Unknown or duplicate attack for '+v.id);
    return { ...v,actions,missing:kinds.filter(k=>!actions.includes(k)) };
  });
  const counts = Array.from({length:kinds.length+1},(_,n)=>entries.filter(r=>r.actions.length===n).length);
  return { variants:entries.length,counts,full:counts.at(-1),started:entries.length-counts[0],
    trios:entries.reduce((sum,r)=>sum+r.actions.length,0),target:entries.length*kinds.length,
    byAction:Object.fromEntries(kinds.map(k=>[k,entries.filter(r=>r.actions.includes(k)).length])),entries };
}

function measureAtlas(report,base,frames,added) {
  // The three presentation keys still refer to the previous collections.
  // Count atlas drawings once per crop, including older low-hit contacts.
  report.previousCombat = { ...base.combat };
  delete report.previousCombat.additions;
  const art = new Map(report.cast.map(row=>[row.id,[]]));
  const moves = new Map();
  assert.equal(distinct(frames.map(f=>JSON.stringify([f.path,f.sourceRect]))),frames.length);
  for (const f of frames) {
    art.get(f.fighterId).push(f);
    if (!f.phase) continue;
    assert.ok(kinds.includes(f.action) && phases.includes(f.phase));
    const move = JSON.stringify([f.fighterId,f.variant,f.action]);
    if (!moves.has(move)) moves.set(move,{action:f.action,phases:new Set()});
    const seen = moves.get(move).phases;
    assert.ok(!seen.has(f.phase),move);
    seen.add(f.phase);
  }
  const changes = [];
  for (const row of report.cast) {
    const cells = art.get(row.id);
    row.drawings = cells.length;
    row.kinds = [...new Set(cells.map(f=>f.kind))];
    for (const v of variants.filter(v=>v.id===row.id)) {
      const fresh = added.filter(f=>f.fighterId===row.id && f.variant===v.variant);
      if (fresh.length) changes.push({...v,guard:fresh.some(f=>f.kind==='guard'),
        attacks:kinds.filter(k=>fresh.some(f=>f.action===k)).map(action=>({
          action,phases:phases.filter(phase=>fresh.some(f=>f.action===action && f.phase===phase))
        }))});
    }
  }
  const full = row=>['select','intro','victory'].every(kind=>row.kinds.includes(kind));
  for (const group of report.breakdown) {
    const members = report.cast.filter(r=>r.family===group.family);
    group.previousPainted = group.painted;
    group.previousSet = group.completeSet;
    group.painted = members.filter(r=>r.drawings).length;
    group.completeSet = members.filter(full).length;
  }
  report.previousPainted = base.painted;
  report.painted = { firstRevision:base.painted.firstRevision,lastRevision:report.revision,drawings:frames.length,
    sheets:distinct(frames.map(f=>f.path)),models:report.cast.filter(r=>r.drawings).length,completeSet:report.cast.filter(full).length,
    byKind:Object.fromEntries([...new Set(frames.map(f=>f.kind))].map(k=>[k,report.cast.filter(r=>r.kinds.includes(k)).length])) };
  const guard = row=>row.kinds.includes('guard');
  const attack = row=>art.get(row.id).some(f=>f.phase);
  const count = rows=>({ started:rows.length,complete:rows.filter(m=>m.phases.size===3).length,
    slots:rows.reduce((total,m)=>total+m.phases.size,0) });
  const entries = [...moves.values()];
  report.combat = { models:report.painted.models,guards:report.cast.filter(guard).length,
    attacks:report.cast.filter(attack).length,both:report.cast.filter(r=>guard(r) && attack(r)).length,
    ...count(entries),byAction:Object.fromEntries(kinds.map(k=>[k,count(entries.filter(m=>m.action===k))])),
    additions:changes };
}

export async function completionV263() {
  return buildStrikeReportV263(completionV262(),{
    revision:263,name:'Strike',frames,added,coverage,timings,
    changes:{
      'XT-P0-UI':'La pause de la relecture propose des repères pour revoir un échange.',
      'XT-P1-MOVESETS':'Les commandes affichent les trois durées en millisecondes et le coût des quatre attaques de base.',
      'XT-P1-ASSETS':added.length+' dessins sur '+distinct(added.map(f=>f.path))+' planches rejoignent le registre de combat.',
      'XT-P2-TOURNAMENT':'Le parcours du titre est vérifié avec reprise du tableau et contrôle du profil propriétaire.',
      'XT-P2-REPLAYS':'La lecture des archives permet de rejoindre un temps fort ou une position précise.'
    }
  });
}

// The caller supplies the atlas and resolver pair for this revision. A later
// report can reuse the tournament played in this same in-memory run.
export async function buildStrikeReportV263(base,{revision,name,frames,added,coverage,timings,changes}) {
  const report = compareRoutes(base,routes,[],revision,name,()=>changes);
  measureAtlas(report,base,frames,added);
  const before = report.previousStrike = active(coverage(true));
  if (base.strike) assert.deepEqual(before.entries,base.strike.entries);
  const current = report.strike = active(coverage());
  current.changes = [];
  for (const [index,row] of current.entries.entries()) {
    const old = before.entries[index];
    assert.ok(old.actions.every(k=>row.actions.includes(k)),'Lost attack for '+row.id);
    const gains = row.actions.filter(k=>!old.actions.includes(k));
    if (gains.length) current.changes.push({id:row.id,variant:row.variant,previous:old.actions,added:gains});
  }
  current.completedByPrevious = before.counts.slice(0,-1).map((count,n)=>
    before.entries.filter((r,i)=>r.actions.length===n && !current.entries[i].missing.length).length);
  current.remaining = current.target-current.trios;
  // Identify the nearest unfinished series. Count only absent trios here.
  const nearest = current.counts.slice(0,-1).findLastIndex(count=>count>0);
  const pending = current.entries.filter(r=>r.actions.length===nearest);
  current.next = pending.length ? { illustrated:nearest,variants:pending.length,
    trios:pending.reduce((n,r)=>n+r.missing.length,0),
    byAction:Object.fromEntries(kinds.map(k=>[k,pending.filter(r=>r.missing.includes(k)).length])) } : null;
  report.timing = { entries:report.cast.map(({id})=>({id,attacks:timings(id)})) };
  const complete = new Set(report.timing.entries.filter(row=>kinds.every(k=>row.attacks.some(a=>
    a.kind===k && a.times.length===3 && a.times.every(t=>Number.isSafeInteger(t) && t>0)
    && Number.isFinite(a.cost) && a.cost>=0))).map(row=>row.id));
  report.timing.variants = variants.filter(v=>complete.has(v.id)).length;
  report.acceptance = base.acceptance ?? await acceptance();
  return report;
}

const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function metric(title,count,total,note) {
  const percent = (count/total).toLocaleString('fr-FR',{style:'percent',maximumFractionDigits:1});
  return `<article><small>${title}</small><div><strong>${count}</strong> / ${total}</div>
    <div class="meter"><progress aria-label="${title}" value="${count}" max="${total}"></progress><span>${percent}</span></div>
    <p>${note}</p></article>`;
}

function summary(report) {
  const {strike:c,previousStrike:p,combat:a,previousCombat:b,modelCount:n,timing,revision,comparison} = report;
  const prior = 'V'+comparison+' · ';
  const groups = [3,2,1,0].filter(n=>c.completedByPrevious[n]);
  return `<h2 id="strike">Quatre attaques de base par variante</h2>
<p>Le moteur peut afficher une préparation, un contact et une récupération pour chacune des attaques comptées. Ce bilan réunit les poses historiques depuis la V209 et le registre récent. Une attaque présente dans les deux collections ne compte qu’une fois.</p>
<div class="grid">
${metric('Quatre attaques illustrées',c.full,c.variants,prior+p.full+' sur '+p.variants)}
${metric('Attaques illustrées',c.trios,c.target,prior+p.trios+' sur '+p.target)}
${metric('Variantes avec une attaque ou plus',c.started,c.variants,prior+p.started+' sur '+p.variants)}
${metric('Fiches de durées et de coûts',timing.variants,c.variants,'Dans la pause, ouvrez Commandes.')}
</div>
<h3>Les variantes les plus avancées en V${comparison}</h3><div class="grid">
${groups.map(n=>metric('Avec '+n+(n>1?' attaques':' attaque')+' sur 4',c.completedByPrevious[n],p.counts[n],'Séries passées de '+n+' à 4 attaques illustrées.')).join('')}
${metric('Quatre coups parmi les séries commencées',c.full,c.started,prior+p.full+' sur '+p.started)}
</div>
<p>Sur les ${c.variants} variantes, ${c.counts[0]} attendent leur première série et ${c.started-c.full} en ont une partie. Il reste ${c.remaining} attaques à illustrer. Les coups spéciaux et les mouvements en l’air sont hors de ce décompte.</p>
<div class="scroll"><table><thead><tr><th>Attaque</th><th>V${comparison}</th><th>V${revision}</th><th>À illustrer</th></tr></thead><tbody>
${kinds.map(k=>`<tr><td>${attacks[k]}</td><td>${p.byAction[k]}</td><td>${c.byAction[k]}</td><td>${c.variants-c.byAction[k]}</td></tr>`).join('')}
</tbody></table></div>
${c.next ? `<h3>Prochain lot possible</h3>
<p>${c.next.illustrated
  ? `Les ${c.next.variants} variantes avec ${c.next.illustrated} attaque${c.next.illustrated>1?'s':''} sur 4 sont les plus proches d’une série complète.`
  : `Il reste ${c.next.variants} variantes sans série illustrée.`}
Pour les terminer, il reste ${c.next.trios} trios à illustrer. Dans le <a href="#moves">tableau des attaques</a>, choisissez « ${c.next.illustrated} / 4 ».</p>
<p>${kinds.map(k=>attacks[k]+' · '+c.next.byAction[k]).join(' &nbsp; / &nbsp; ')}</p>` : ''}
<h3>Registre V240–V${revision}</h3>
<p>Les ${a.additions.length} modèles enrichis reçoivent ${a.slots-b.slots} poses d’attaque${a.guards>b.guards?' et '+(a.guards-b.guards)+' gardes':''}. Le registre contient ${report.painted.drawings} dessins pour ${a.models} modèles sur ${n}. Les compteurs suivants portent sur ce seul registre.</p>
<div class="grid">
${metric('Garde et attaque · modèles illustrés',a.both,a.models,prior+b.both+' sur '+b.models)}
${metric('Garde et attaque · tous les modèles',a.both,n,prior+b.both+' sur '+n)}
${metric('Trios commencés',a.complete,a.started,prior+b.complete+' sur '+b.started)}
${metric('Phases de ces attaques',a.slots,a.started*3,prior+b.slots+' sur '+b.started*3)}
</div>`;
}

function catalogue(report) {
  const {strike,previousStrike,combat} = report;
  const labels = new Map(report.cast.map(row=>[row.id,row]));
  const groups = new Map(report.breakdown.map(g=>[g.family,g.label]));
  const costs = new Map(report.timing.entries.map(row=>[row.id,row.attacks]));
  const gains = new Map(combat.additions.map(row=>[key(row),row]));
  const rows = strike.entries.map((row,i)=>{
    const previous = previousStrike.entries[i], add = gains.get(key(row));
    const model = labels.get(row.id);
    const variant = row.variant==='grey'?' · Gris':row.variant==='purple'?' · Violet':'';
    const cells = kinds.map(k=>{
      const data = costs.get(row.id).find(entry=>entry.kind===k);
      const status = !row.actions.includes(k) ? '<span class="gap">À illustrer</span>'
        : previous.actions.includes(k) ? 'Illustrée' : `<b class="good" data-change>Ajout V${report.revision}</b>`;
      return `<td>${status}<br><code>${data.times.join(' / ')}</code><br>Coût ${data.cost}</td>`;
    });
    return `<tr><td>${esc(model.label+variant)}${add?.guard?'<br><b class="good" data-change>Nouvelle garde</b>':''}<br><code>${esc(row.id)}</code></td>
<td>${esc(groups.get(model.family))}</td><td>${row.actions.length} / 4</td>${cells.join('')}</tr>`;
  });
  return `<div data-catalog><h2 id="moves">Attaques et durées</h2>
<p>Chaque colonne indique la préparation, le contact et la récupération en millisecondes, puis le coût en endurance. Les ${strike.variants} variantes se partagent ${report.modelCount} modèles. Les deux couleurs d’Arachnoid sont comptées séparément.</p>
<div class="tools"><input type="search" aria-label="Rechercher une variante" placeholder="Nom, couleur ou identifiant">
<select aria-label="Famille de la variante"><option value="">Toutes les familles</option>${[...groups.values()].map(name=>'<option>'+esc(name)+'</option>').join('')}</select>
<select aria-label="Attaques illustrées"><option value="">Toutes les séries</option>${strike.counts.map((_,i)=>'<option>'+i+' / 4</option>').join('')}</select>
<label><input type="checkbox" data-revised>Ajouts V${report.revision}</label><output></output></div>
<div class="list scroll"><table><thead><tr><th>Variante</th><th>Famille</th><th>Trios</th>${kinds.map(k=>'<th>'+attacks[k]+'</th>').join('')}</tr></thead>
<tbody>${rows.join('')}</tbody></table></div></div>`;
}

function currentChecks({acceptance:a,bible,revision}){
  const ratesText = a.rates.map(rate=>rate.toLocaleString('fr-FR')+'×').join(' · ');
  const cards = a.verified.map(v=>{
    const r = bible.requirements.find(row=>row.id===v.id);
    return `<section><small>${esc(v.id)} · Vérifié en V${revision}</small><h3>${esc(r.title)}</h3>
<p>${esc(v.evidence)}</p><details><summary>Critère de la bible</summary><p>${esc(r.acceptance)}</p></details></section>`;
  });
  return `<h2 id="checks">Tournoi et relecture · vérifications actuelles</h2>
<p>Le rapport simule les commandes d’un tournoi local à ${a.entrants} et conserve ${a.archived} enregistrements dans une archive en mémoire. Ces contrôles ciblent deux exigences P2 et préservent les ${bible.requirements.length} statuts historiques.</p>
<div class="grid">${cards.join('')}</div>
<p>Les relectures sont testées aux vitesses ${ratesText}. Dans la pause, les repères permettent de revoir un échange. Depuis le tableau, les duels entre modèles sont reconstitués. Ceux de l’opérateur nécessitent encore l’enregistrement complet.</p>
<details><summary>Parcours du titre · graine ${a.seed}</summary>
<div class="scroll"><table><thead><tr><th>Duel</th><th>Graine après reprise</th><th>Pas du moteur</th><th>Opérations de relecture</th><th>Temps forts</th></tr></thead>
<tbody>${a.played.map(({node,seed,ticks,operations,highlights})=>`<tr><td>${esc(node.toUpperCase())}</td><td>${seed}</td><td>${ticks}</td><td>${operations}</td><td>${highlights}</td></tr>`).join('')}</tbody>
</table></div></details>`;
}

export function renderCompletionV263(report,extra='') {
  return renderCompletionV261(report)
    .replace('14.12.2026','15.12.2026')
    .replace('<nav>','<nav><a href="#strike">Séries complètes</a><a href="#moves">Attaques</a><a href="#checks">Contrôles P2</a>')
    .replace('</nav>',()=>'</nav>'+summary(report)+extra+catalogue(report)+currentChecks(report))
    .replace('<tbody></tbody>', `<tbody><tr><td colspan="3">Aucune pose de présentation ajoutée en V${report.revision}.</td></tr></tbody>`)
    .replace('Ajouts en duo','Mini-jeux en duo depuis la V261')
    .replace('Le duo passe de '+report.previousCoop.contacts+' à ', 'Le duo conserve ');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report = await completionV263();
  console.log(process.argv.includes('--html') ? renderCompletionV263(report) : JSON.stringify(report,null,2));
}
