// Source inventory. The Signal and review suites exercise combat sampling and
// actual tournament playback. No save or replay is opened by this report.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { completionV261, renderCompletionV261 } from './xeno-trials-completion-v261.mjs';
import { compareRoutes } from './xeno-trials-completion-v258.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes } from '../src/xeno-trials-character-routes-v259.js';
import { XENO_TRIALS_PAINTED_FRAMES_V261 as previous } from '../src/xeno-trials-painted-atlas-v261.js';
import { XENO_TRIALS_PAINTED_FRAMES_V262 as frames,
  XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262 as added } from '../src/xeno-trials-painted-atlas-v262.js';
import { XENO_TRIALS_REPLAY_RATES_V262 as rates } from '../src/xeno-trials-replay-v232.js';

const actions = { light:'Légère', heavy:'Lourde', low:'Basse', 'anti-air':'Anti-aérienne' };
const phases = { windup:'préparation', contact:'contact', recovery:'récupération' };
const distinct = values => new Set(values).size;
const crop = f => JSON.stringify([f.path, f.sourceRect]);
const full = row => ['select','intro','victory'].every(kind=>row.kinds.includes(kind));

function combat(cells) {
  if (distinct(cells.map(crop)) !== cells.length) throw Error('Duplicate painted crop');
  const guards = new Set(), attacks = new Set(), moves = new Map();
  for (const { fighterId, variant, kind, action, phase } of cells) {
    if (kind === 'guard') guards.add(fighterId);
    // Historical low-hit and anti-air contacts also feed the native sampler.
    // Passive low, break, evade and walk frames are not attack phases.
    if (!phase) continue;
    if (!Object.hasOwn(actions,action) || !Object.hasOwn(phases,phase)) throw Error('Unknown attack phase');
    attacks.add(fighterId);
    const key = JSON.stringify([fighterId,variant,action]);
    if (!moves.has(key)) moves.set(key,{ fighterId, variant, action, phases:[] });
    const row = moves.get(key);
    if (row.phases.includes(phase)) throw Error('Duplicate attack phase '+key);
    row.phases.push(phase);
  }
  const entries = [...moves.values()];
  const count = rows => ({ started:rows.length, complete:rows.filter(m=>m.phases.length===3).length,
    slots:rows.reduce((n,m)=>n+m.phases.length,0) });
  return { models:distinct(cells.map(f=>f.fighterId)), guards:guards.size, attacks:attacks.size,
    both:[...guards].filter(id=>attacks.has(id)).length, ...count(entries),
    byAction:Object.fromEntries(Object.keys(actions).map(key=>[key,count(entries.filter(m=>m.action===key))])) };
}

export function completionV262() {
  const base = completionV261();
  const report = compareRoutes(base,routes,[],262,'Signal',()=>({
    'XT-P0-UI':'Le tableau du tournoi ouvre le duel en mode spectateur et permet de revenir à sa fiche.',
    'XT-P1-ASSETS':added.length+' dessins de garde et d’attaque sur '+distinct(added.map(f=>f.path))+' planches rejoignent le registre.',
    'XT-P2-TOURNAMENT':'Les duels terminés des tableaux natifs V260 peuvent être revus si le résultat correspond au verdict enregistré.',
    'XT-P2-REPLAYS':'La relecture offre la pause, le choix de vitesse et le pas à pas. Elle ne verse aucun gain.'
  }));
  report.stage.previousAtStart = base.stage.atStart;
  for (const arena of report.arenas) arena.newAtStart = false;
  report.previousCoop = base.coop;
  report.previousPresentation = base.presentation;
  report.presentation = { ...base.presentation, additions:[] };
  report.tournament = { ...base.tournament, previousNative:base.tournament.native,
    review:{ player:'complete-recording', cpu:'reconstruction', rates:[...rates], rewardEligible:false } };
  report.previousCombat = combat(previous);
  report.combat = combat(frames);
  report.combat.additions = [];
  const art = new Map(report.cast.map(row=>[row.id,[]]));
  for (const frame of frames) art.get(frame.fighterId).push(frame);
  for (const row of report.cast) {
    const cells = art.get(row.id);
    row.drawings = cells.length;
    row.kinds = [...new Set(cells.map(c=>c.kind))];
    const fresh = added.filter(c=>c.fighterId===row.id);
    if (fresh.length) report.combat.additions.push({ id:row.id, guard:fresh.some(c=>c.kind==='guard'),
      attacks:Object.keys(actions).filter(key=>fresh.some(c=>c.action===key)).map(action=>({
        action, phases:Object.keys(phases).filter(phase=>fresh.some(c=>c.action===action && c.phase===phase))
      })) });
  }
  for (const group of report.breakdown) {
    const members = report.cast.filter(row=>row.family===group.family);
    group.previousPainted = group.painted;
    group.previousSet = group.completeSet;
    group.painted = members.filter(row=>row.drawings).length;
    group.completeSet = members.filter(full).length;
  }
  report.previousPainted = base.painted;
  report.painted = { firstRevision:base.painted.firstRevision, lastRevision:262, drawings:frames.length,
    sheets:distinct(frames.map(f=>f.path)), models:report.combat.models, completeSet:report.cast.filter(full).length,
    byKind:Object.fromEntries([...new Set(frames.map(f=>f.kind))]
      .map(kind=>[kind,report.cast.filter(row=>row.kinds.includes(kind)).length])) };
  return report;
}

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function metric(title, count, total, before, previousTotal) {
  const ratio = (count/total).toLocaleString('fr-FR',{ style:'percent',maximumFractionDigits:1 });
  return `<article><small>${title}</small><div><strong>${count}</strong> / ${total}</div>
    <div class="meter"><progress aria-label="${title}" value="${count}" max="${total}"></progress><span>${ratio}</span></div>
    <p>V261 · ${before} sur ${previousTotal}</p></article>`;
}

function signal(data) {
  const { previousCombat:p, combat:c, modelCount:n, tournament:cup } = data;
  const speeds = cup.review.rates.map(rate=>rate.toLocaleString('fr-FR')+'×').join(' · ');
  const gains = c.additions.map(({id,guard,attacks})=>{
    const label = data.cast.find(f=>f.id===id)?.label ?? id;
    const poses = attacks.map(row=>actions[row.action]+' · '+row.phases.map(k=>phases[k]).join(', '));
    return `<tr><td>${esc(label)}</td><td>${guard?'Oui':'—'}</td><td>${poses.join('<br>') || '—'}</td></tr>`;
  });
  return `<h2 id="signal">Gardes et attaques illustrées</h2>
<p>Les ${c.models} modèles illustrés ont au moins un dessin dans le registre V240–V262. Un trio correspond à la préparation, au contact et à la récupération d’une attaque pour un modèle et une variante. Seules les attaques ayant déjà un dessin entrent dans le décompte des trios.</p>
<div class="grid">
${metric('Garde · modèles illustrés',c.guards,c.models,p.guards,p.models)}
${metric('Attaque · modèles illustrés',c.attacks,c.models,p.attacks,p.models)}
${metric('Trios d’attaque commencés',c.complete,c.started,p.complete,p.started)}
${metric('Phases de ces attaques',c.slots,c.started*3,p.slots,p.started*3)}
</div>
<h3>Sur l’ensemble des ${n} modèles</h3>
<div class="grid">
${metric('Avec une garde',c.guards,n,p.guards,n)}
${metric('Avec une attaque',c.attacks,n,p.attacks,n)}
${metric('Avec les deux',c.both,n,p.both,n)}
</div>
<p>${n-c.models} modèles restent sans dessin dédié dans ce registre. Ces compteurs portent sur les poses fixes. Les animations articulées, les attaques sans dessin et les autres collections restent hors du calcul des trios.</p>
<div class="scroll"><table><thead><tr><th scope="col">Attaque</th><th scope="col">Trios V261</th><th scope="col">Trios V262</th><th scope="col">Phases ajoutées</th></tr></thead><tbody>
${Object.entries(c.byAction).map(([key,row])=>{
    const old = p.byAction[key];
    return `<tr><td>${actions[key]}</td><td>${old.complete} / ${old.started}</td><td>${row.complete} / ${row.started}</td><td>+${row.slots-old.slots}</td></tr>`;
  }).join('')}
</tbody></table></div>
<details><summary>Ajouts sur ${gains.length} modèles · ${c.guards-p.guards} gardes et ${c.slots-p.slots} phases d’attaque</summary>
<div class="scroll"><table><thead><tr><th scope="col">Modèle</th><th scope="col">Nouvelle garde</th><th scope="col">Nouveaux dessins d’attaque</th></tr></thead><tbody>${gains.join('')}</tbody></table></div></details>
<h2 id="review">Tournoi en mode spectateur</h2>
<div class="grid"><section><h3>Duels terminés des tableaux V${cup.nativeSince}</h3>
<p>Le joueur doit disposer de l’enregistrement complet de sa tentative. Le moteur reconstitue les duels entre modèles. Le verdict doit correspondre au résultat sauvegardé.</p></section>
<section><h3>Lecture sans gain</h3><p>Pause, avance pas à pas et choix de vitesse.</p><p>${speeds}</p></section></div>`;
}

export function renderCompletionV262(data) {
  // Retain the searchable catalogues and the historical renderer. Signal
  // adds no presentation or co-op slots, so avoid showing V261 gains again.
  return renderCompletionV261(data)
    .replace('<nav>', '<nav><a href="#signal">Gardes et attaques</a><a href="#review">Spectateur</a>')
    .replace('</nav>', ()=>'</nav>'+signal(data))
    .replace('<tbody></tbody>', '<tbody><tr><td colspan="3">Aucune pose de présentation ajoutée en V262.</td></tr></tbody>')
    .replace('Ajouts en duo','Mini-jeux en duo depuis la V261')
    .replace('Le duo passe de '+data.previousCoop.contacts+' à ', 'Le duo conserve ');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report = completionV262();
  console.log(process.argv.includes('--html') ? renderCompletionV262(report) : JSON.stringify(report,null,2));
}
