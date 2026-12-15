import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildStrikeReportV263, completionV263, renderCompletionV263 } from './xeno-trials-completion-v263.mjs';
import { XENO_TRIALS_PAINTED_FRAMES_V264 as frames,
  XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V264 as added } from '../src/xeno-trials-painted-atlas-v264.js';
import { getXenoTrialsStrikeCoverageV264 as coverage, getXenoTrialsStrikeDataV263 as timings } from '../src/xeno-trials-strike-v264.js';
import { prepareXenoTrialsMotionV264 as prepare } from '../src/xeno-trials-motion-v264.js';
import { XENO_TRIALS_LAB_PRESSURE_V256 as limits, isXenoTrialsPressureCounterV264 as isCounter,
  createXenoTrialsLabPressureV256 as probe } from '../src/xeno-trials-lab-pressure-v256.js';
import { getXenoTrialsSandboxConfigV208 as sandbox } from '../src/xeno-trials-practice-v208.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';

// Use one light opening in an isolated free lab. A menu option alone does
// not establish a reply. Check the launch event and the probe's own clock.
function attempt(kind,delay,jump=false) {
  const options = { playerId:'warrior',opponentId:'warrior',behavior:'idle',roundSeconds:120 };
  const game = create({...sandbox(options),introSeconds:0});
  const [player,dummy] = game.fighters, pressure = probe(game);
  assert.ok(pressure.configure(kind,delay));
  let struck = false, launch = null;
  for (let i=0;i<600;i++) {
    const input = struck ? {} : gap(player,dummy)>4 ? {right:true} : {light:true};
    if (jump && launch && game.tick===launch+18) input.jump = true;
    if (input.light) struck = true;
    step(game,STEP,input,pressure.beforeStep());
    pressure.afterStep();
    if (game.events.some(e=>e.tick===game.tick && e.side==='opponent' && e.type==='attack' && e.kind===kind))
      launch = game.tick;
    const view = pressure.view();
    if (!view.history.length) continue;
    const {openingTick,responseTick,outcome} = view.history[0];
    assert.equal(view.rewardEligible,false);
    assert.ok(launch && launch===responseTick && responseTick-openingTick===delay);
    if (jump) assert.ok(player.y!==0);
    return { kind,delay,openingTick,responseTick,outcome };
  }
  assert.fail('No pressure result for '+kind+' at '+delay);
}

function measurePressure() {
  const counters = limits.modes.filter(isCounter);
  const delays = [...limits.delays];
  const results = counters.flatMap(kind=>delays.map(delay=>attempt(kind,delay)));
  const airborne = delays.map(delay=>attempt('anti-air',delay,true));
  return { counters,delays,results,airborne };
}

// Exercise the timing path even without loaded images. Artwork remains a
// separate, source-based inventory and never includes the neutral fallback.
function checkTimelines({strike,timing}) {
  const images = new Map();
  const tables = new Map(timing.entries.map(r=>[r.id,r.attacks]));
  let checked = 0;
  for (const {id,variant} of strike.entries) {
    for (const {kind,times,cost} of tables.get(id)) {
      const view = prepare({id,variant},kind,images);
      assert.ok(view && !view.illustrated);
      assert.deepEqual(view.times,times);
      assert.equal(view.cost,cost);
      let start = 0;
      for (const [phase,length] of times.entries()) {
        assert.equal(view.phaseAt(start),phase);
        assert.equal(view.phaseAt(start+length-1),phase);
        start += length;
      }
      assert.equal(view.duration,start);
      assert.equal(view.phaseAt(start),-1);
      checked++;
    }
  }
  return { checked,target:strike.target,illustrated:strike.trios,neutral:strike.remaining };
}

// Family totals use the same playable variants as the strike catalogue. The
// atlas inventory elsewhere deliberately counts models, including both colours
// of Arachnoid under one model. Generic motion previews count toward neither.
function families({breakdown,cast,strike,previousStrike}) {
  const groups = new Map(cast.map(row=>[row.id,row.family]));
  return breakdown.map(({family,label})=>{
    const member = row=>groups.get(row.id)===family;
    const finished = rows=>rows.filter(r=>!r.missing.length).length;
    const entries = strike.entries.filter(member);
    const complete = finished(entries), variants = entries.length;
    const previous = finished(previousStrike.entries.filter(member));
    return { family,label,variants,previous,complete,gain:complete-previous,
      unstarted:entries.filter(r=>!r.actions.length).length,
      missing:entries.reduce((n,r)=>n+r.missing.length,0) };
  }).sort((a,b)=>b.complete*a.variants-a.complete*b.variants || a.missing-b.missing);
}

export async function completionV264() {
  const base = await completionV263();
  const sheets = new Set(added.map(frame=>frame.path)).size;
  const report = await buildStrikeReportV263(base,{
    revision:264,name:'Motion',frames,added,coverage,timings,
    changes:{
      'XT-P0-UI':'Dans la pause, Commandes décompose les attaques des deux modèles actifs.',
      'XT-P0-TRAINING-ADVANCED':'Le test de pression du Banc libre propose les quatre ripostes de base.',
      'XT-P1-MOVESETS':'La fiche permet de comparer préparation, contact et récupération des quatre attaques.',
      'XT-P1-ASSETS':added.length+' dessins sur '+sheets+' planches rejoignent le registre de combat.',
      'XT-P2-REPLAYS':'Les attaques sont aussi consultables depuis la pause d’une relecture.'
    }
  });
  return completeMotionReport(report);
}

export function completeMotionReport(report) {
  report.motion = { timelines:checkTimelines(report),families:families(report),pressure:measurePressure() };
  return report;
}

const esc = value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function pressurePanel({motion:{pressure}}) {
  const {counters,delays,results,airborne} = pressure;
  const labels = {light:'Légère',heavy:'Lourde',low:'Basse','anti-air':'Anti-aérienne'};
  const hits = rows=>rows.filter(r=>r.outcome==='counter-hit').length;
  const rows = counters.map(kind=>{
    const checked = results.filter(r=>r.kind===kind);
    return `<tr><td>${labels[kind]}</td><td>${checked.length} / ${delays.length}</td>
<td>${hits(checked)} / ${checked.length}</td><td>${kind==='anti-air'?hits(airborne)+' / '+airborne.length:'—'}</td></tr>`;
  });
  return `<h2 id="pressure">Banc libre · Test de pression</h2>
<p>Pour tester un coup, sélectionnez le partenaire dans la fiche, puis <strong>Choisir comme riposte</strong>.</p>
<p>Le rapport joue une attaque légère entre deux Warrior. À partir de la première ouverture, il attend ${delays.slice(0,-1).join(', ')} ou ${delays.at(-1)} pas du moteur avant la riposte.
Le moteur confirme le départ de ${results.length} ripostes sur ${counters.length*delays.length} réglages. Dans ${airborne.length} essais supplémentaires, la cible saute 18 pas après le départ de la riposte anti-aérienne.</p>
<div class="scroll"><table><thead><tr><th>Riposte</th><th>Départs au délai prévu</th><th>Touches au sol</th><th>Touches en saut</th></tr></thead>
<tbody>${rows.join('')}</tbody></table></div>
<p>Ces résultats décrivent cet échange à courte portée. Les tirets signalent des situations non testées.</p>`;
}

function familyPanel({motion,comparison,revision}) {
  const {checked,target,illustrated,neutral} = motion.timelines;
  const nearest = motion.families.find(g=>g.missing>0);
  const next = nearest ? `<p>Parmi les familles encore incomplètes, les <strong>${esc(nearest.label)}</strong> ont la plus forte proportion de séries complètes.
Il reste ${nearest.missing} trios à illustrer pour atteindre ${nearest.variants} séries complètes.</p>` : '';
  const rows = motion.families.map(row=>{
    const {complete,variants,previous,gain,unstarted,missing} = row;
    const value = (complete/variants).toLocaleString('fr-FR',{style:'percent',maximumFractionDigits:1});
    const label = esc(row.label);
    const link = unstarted ? 'Voir les '+unstarted+' à démarrer' : 'Voir les séries';
    return `<tr><td>${label}</td><td>${previous}</td><td>${complete} / ${variants}</td>
<td>${gain?'+'+gain:'—'}</td><td>${value}</td><td>${missing}</td>
<td><a href="#moves" data-family-filter="${label}" data-empty="${unstarted>0}">${link}</a></td></tr>`;
  });
  return `<h2 id="families">Séries complètes par famille</h2>${next}
<p>Pendant un combat ou une relecture, ouvrez <strong>Échap → Commandes → Décomposer un coup</strong> pour étudier les deux combattants.
Même sans textures, ${checked} des ${target} fiches respectent les durées et les coûts du moteur.
${illustrated} coups ont trois poses dédiées. Les ${neutral} autres utilisent la pose de référence, exclue du décompte.</p>
<p>Une série exige les trois phases de chacune des quatre attaques. Les liens affichent les variantes à démarrer ou, pour une famille achevée, toutes ses variantes.</p>
<div class="scroll"><table><thead><tr><th>Famille</th><th>V${comparison}</th><th>V${revision}</th>
<th>Nouvelles séries</th><th>Couverture</th><th>Trios à illustrer</th><th>Variantes</th></tr></thead>
<tbody>${rows.join('')}</tbody></table></div>`;
}

// Keep the catalogue's existing query, count and rendering logic. The links
// only select filters and emit the same input event as a manual selection.
const selectFamily = `<script>
for (const link of document.querySelectorAll('[data-family-filter]')) {
  link.addEventListener('click',()=>{
    const catalogue = document.getElementById('moves').closest('[data-catalog]');
    const [family,count] = catalogue.querySelectorAll('select');
    catalogue.querySelector('[type=search]').value = '';
    catalogue.querySelector('[data-revised]').checked = false;
    family.value = link.dataset.familyFilter;
    count.value = link.dataset.empty==='true' ? '0 / 4' : '';
    family.dispatchEvent(new Event('input',{bubbles:true}));
  });
}
</script>`;

export function renderCompletionV264(report) {
  return renderCompletionV263(report,familyPanel(report)+pressurePanel(report))
    .replace('<a href="#moves">Attaques</a>', '<a href="#families">Familles</a><a href="#pressure">Pression</a><a href="#moves">Attaques</a>')
    .replace('</html>',selectFamily+'</html>');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report = await completionV264();
  console.log(process.argv.includes('--html') ? renderCompletionV264(report) : JSON.stringify(report,null,2));
}
