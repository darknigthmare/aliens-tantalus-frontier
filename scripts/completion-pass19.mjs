/**
 * Read-only production dashboard. Each rate is local to its own denominator.
 * A coverage figure is never a percentage of the complete game.
 * npm run stats:bibles:pass19
 * npm run --silent stats:bibles:pass19 -- --json
 * npm run --silent stats:bibles:pass19 -- --html
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { reviewedPostPasse12Tail20261205 } from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const sources = {
  old: 'docs/development/BIBLES_CONTINUATION_PASS18_20261214.json',
  crew: 'docs/development/PLAYER_ENSEMBLES_PASS19_20261214.json',
  earth: 'docs/development/alien-earth-v12/PASS19_20261214.json',
  sea: 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json',
  river: 'dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json',
  riverHud: 'scripts/river-of-pain-manifest.json',
  covenant: 'docs/development/COVENANT_PASS19_20261214.json',
  campaign: 'docs/development/FRONTS_PASS19_20261214.json',
  trials: 'docs/forge/xeno-trials/backlog-v250.json'
};
// Shared ledgers can advance. Reconstruct only this report's reviewed version.
const publishedDigests = new Map([
  [sources.old, 'dc77764abfce892df8c054a4f962dcc1a7b57b835a33087cc434fe74e7c280c5'],
  [sources.crew, '8d6e2d8ceb3ab758d0dd2537357b302d22317ee5c72d52e50eb5482dd5018587'],
  [sources.earth, 'c96304a611092bc569ff3e164fc95d549ad3d40cdcdfcb9020f48d5e9f7dc483'],
  [sources.sea, '0a8e28c42032a3168b63cebecb97a027121cc6d6572404bc15925a8c91468890'],
  [sources.river, '2cf1eb9871fa5174c1c2abf3ac2627705f97260d569a56538685457ce5ef0430'],
  [sources.riverHud, '7b9cf9e22ea0e1a1ba66b4a9b530e82ef6ba87a66643afaacffad97f3fe7b08c'],
  [sources.covenant, '8bb5b8aaa411e1b635c213f4f3898db7f4c571c5724821ef53c002bb2639eeff'],
  [sources.campaign, '1ab8120b4d57977a046a151b25107aab7c40ae45a855b4c70ff711fcb4c565d7'],
  [sources.trials, 'df6942ff618258cfb299d752dc881c62dfaa46499128bf275aef5ad18567b372'],
]);
function read(path) {
  const original = publishedDigests.get(path);
  const bytes = readFileSync(new URL('../'+path, import.meta.url));
  const sha = data => createHash('sha256').update(data).digest('hex');
  const current = reviewedPostPasse12Tail20261205(path, original);
  if (sha(bytes) !== current) throw new Error('Source non vérifiée · '+path);
  const published = original === current ? bytes : stripPostPasse12Links20261205(path, bytes, original);
  if (sha(published) !== original) throw new Error('Source PASS19 introuvable · '+path);
  return JSON.parse(published.toString('utf8'));
}
const rate = (n, total) => Math.round(1000 * n / total) / 10;
const count = (list, key) => list.reduce((counts, row) => {
  counts[row[key]] = (counts[row[key]] || 0) + 1;
  return counts;
}, {});

export function metric(domain, row, source) {
  const { label, unit, before, after, total, scope, partial = 0 } = row;
  if (![domain, label, unit, scope, source].every(s => typeof s === 'string' && s.trim()) ||
      ![before, after, total, partial].every(Number.isSafeInteger) || total <= 0 || before < 0 ||
      before > total || after < 0 || partial < 0 || after + partial > total) {
    throw new Error('Mesure incohérente · '+domain+' · '+label);
  }
  return { domain, label, unit, before, after, total, delta:after-before,
    beforePercent:rate(before,total), percent:rate(after,total), deltaPoints:rate(after-before,total),
    remaining:total-after, partial, open:total-after-partial, scope, source };
}

const closed='resolved-for-declared-scope', partial='partially-implemented';
export function ledger(items) {
  const byId = new Map();
  for (const row of items) {
    if (!row.id || byId.has(row.id) || ![closed,partial,'open'].includes(row.status)) {
      throw new Error('Ligne absente, dupliquée ou statut inconnu · '+row.id);
    }
    byId.set(row.id,row);
  }
  return byId;
}

export function seaCoverage(sea, previousVersion = '0.10.16') {
  const editions = sea.editionHistory.filter(e => e.version === previousVersion);
  if (editions.length !== 1) throw new Error('Édition absente ou dupliquée · '+previousVersion);
  const before = ledger(editions[0].currentWorkLedger.items);
  const now = ledger(sea.currentWorkLedger.items);
  const groups = new Map([['Ensemble du registre',[]]]);
  const labels = { reference:'Références', animation:'Animation', visual:'Visuels', integration:'Intégration',
    design:'Conception', narrative:'Récit', continuity:'Continuité', verification:'Vérification' };
  const keys = new Set(), transitions = [];
  for (const entry of sea.entries) for (const {id, domain} of entry.missingWork) {
    const a = before.get(id), b = now.get(id);
    if (!a || !b || a.entryId !== entry.id || b.entryId !== entry.id || !labels[domain] || keys.has(id)) {
      throw new Error('Référence de travail incompatible · '+id);
    }
    keys.add(id);
    const pair = { id, before:a.status, after:b.status };
    groups.get('Ensemble du registre').push(pair);
    if (!groups.has(labels[domain])) groups.set(labels[domain],[]);
    groups.get(labels[domain]).push(pair);
    if (a.status !== b.status) transitions.push({ ...pair, domain:labels[domain] });
  }
  if (keys.size!==before.size || keys.size!==now.size) throw new Error('Le périmètre du registre a changé');
  const rows = [...groups].map(([label,items]) => {
    const old = count(items,'before'), cur = count(items,'after');
    return metric('La Mer des Chagrins',{ label, unit:'travaux', total:items.length, before:old[closed]||0,
      after:cur[closed]||0, partial:cur[partial]||0,
      scope:'Clôture dans le périmètre déclaré. Avant cette passe, '+(old[partial]||0)+' partiels et '+(old.open||0)+' ouverts.' },sources.sea);
  });
  return { rows, transitions };
}

export function completion() {
  const d = Object.fromEntries(Object.entries(sources).map(([key,path])=>[key,read(path)]));
  const { old, crew, earth, river } = d, base=old.changes;
  const rows=[];
  function add(domain, key, label, unit, before, after, total, scope) {
    rows.push(metric(domain,{label,unit,before,after,total,scope},sources[key]));
  }
  const sets = [['Nacre-7','campaign',d.campaign.coverage],['Covenant','covenant',d.covenant.coverage],
    ['Fleuve de la douleur','riverHud',d.riverHud.coveragePass19]];
  for (const [domain,key,items] of sets) {
    if (!Array.isArray(items) || !items.length) throw new Error('Mesures absentes · '+key);
    for (const row of items) rows.push(metric(domain,row,sources[key]));
  }
  add('Escouade','crew','Sprites · pièces articulées','pièces',base.costumes.illustratedSlots,crew.squad.adapted,
    crew.squad.slots,'Quatre emplacements Q-M5 par coéquipier, pour les 16 membres du groupe.');
  add('Tenues','crew','Modèles historiques','modèles',27,31-base.costumes.referenceModelsIncomplete,31,
    'Inventaire des références historiques hors variantes originales. État repris de la passe précédente.');
  if (earth.before.humanCostumes!==earth.after.humanCostumes) throw new Error('Le nombre de tenues a changé');
  const animated = phase => phase.humanCostumes-phase.unanimatedCostumes;
  add('Alien Earth','earth','Tenues avec au moins un cycle PNG','tenues',animated(earth.before),animated(earth.after),
    earth.after.humanCostumes,'Chaque tenue compte une fois, que son cycle soit visible en salle ou sur un portrait.');
  add('Alien Earth','earth','Animation sur le terrain','tenues',26-base.earth.otherSuitsAwaitingCycles,earth.fieldOutfits,26,
    'Acteurs présents en salle. Les gestes des portraits sur écran sont comptés séparément.');
  add('Alien Earth','earth','Portraits animés au terminal','portraits',0,earth.animatedTerminalPortraits,base.earth.archives,
    'Gestes des portraits consultables sur les terminaux. Ces portraits ne sont pas des acteurs mobiles.');
  add('Fleuve de la douleur','river','Fiches avec PNG dédié','fiches',base.river.withSubject,
    river.summary.recordsWithDedicatedPng,river.records.length,'Illustrations dédiées, toutes catégories de la bible du Fleuve confondues.');
  add('Covenant','old','Décors des salles','lieux',57,base.covenant.totalIllustratedRooms,57,
    'Présence d’une illustration par lieu au dernier recensement. La fidélité reste à examiner.');
  const sea = seaCoverage(d.sea);
  rows.push(...sea.rows);
  const names = new Set(rows.map(r=>r.domain+' / '+r.label));
  if (names.size!==rows.length) throw new Error('Doublon dans les indicateurs');
  const trials = count(d.trials.requirements,'status');
  return { schema:'tantalus-completion-v1', previous:'PASS18', current:'PASS19',
    method:'Chaque taux divise le nombre couvert par le total de la ligne. Les partiels restent dans le solde. Les séries se recoupent et ne doivent pas être additionnées. Les nouveautés à zéro initial décrivent uniquement le périmètre de la nouvelle fonction.',
    rows, seaTransitions:sea.transitions,
    trials:{source:sources.trials,total:d.trials.requirements.length,counts:trials},
    history:{source:sources.old,records:old.workbook.selectedRecords,counts:old.workbook.statusByScope},
    inventory:{ beforeCampaignScenes:base.campaign.scenes.length, newCampaignScenes:d.campaign.scenes.length,
      campaignScenes:base.campaign.scenes.length+d.campaign.scenes.length, riverSprites:river.summary.pngFiles,
      tracks:base.scoreCoverage.tracks },
    fidelity:'Les pourcentages portent sur les fonctions et les ressources. Aucune certification artistique 1:1.' };
}

// These play checks overlap with the fixed indicators and have their own
// denominators. Older reports deliberately leave out the entire block.
export function playChecks(report) {
  if (report.crossCoverage) return [report.crossCoverage, report.galleryCrossCoverage, report.doorsCoverage];
  if (report.deckerCoverage) return [report.deckerCoverage, report.galleryActionsCoverage, report.broodFeedbackCoverage];
  if (report.creatureCoverage) return [report.creatureCoverage, report.galleryCreaturesCoverage, report.motionCoverage];
  if (report.galleryCoverage) return [report.galleryCoverage, report.feedbackCoverage, report.rescueCoverage];
  if (report.propCoverage) return [report.propCoverage, report.placementCoverage, report.scrubCoverage];
  if (report.propVisualCoverage) return [report.propVisualCoverage, report.propReferenceCoverage, report.cadenceCoverage];
  if (report.effectsCoverage && report.humanCoverage) return [report.humanCoverage, report.effectsCoverage, report.hudCoverage].filter(Boolean);
  return [report.campaignWalkCoverage, report.portraitCoverage, report.audioCoverage].filter(Boolean);
}

export function dashboard(report) {
  // Escape text in both text nodes and attribute values. No network requests,
  // embedded source images, or persistent data are needed to filter the report.
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const rows=report.rows, pct=n=>n.toFixed(1).replace('.',',')+' %';
  const domains=[...new Set(rows.map(r=>r.domain))];
  const checks = playChecks(report);
  const review = checks.length ? `<section class="review" aria-labelledby="review-title">
  <h2 id="review-title">${report.crossCoverage ? 'La Mer des Chagrins · Franchissements et plans de salle' : report.deckerCoverage ? 'La Mer des Chagrins · Exploration et chambre des œufs' : report.creatureCoverage ? 'La Mer des Chagrins · Animations des créatures' : report.galleryCoverage ? 'La Mer des Chagrins · Galerie, chantier et secours' : report.propCoverage ? 'Décors du Fleuve et comparateur de tenues' : report.propVisualCoverage ? 'Détail des accessoires et des effets' : 'Contrôles en jeu'}</h2>
  <div>${checks.map(r=>`<details><summary><span class="small">${esc(r.domain)}</span>
    <b>${esc(r.label)}</b><span class="now">${r.before} → ${r.after} / ${r.total}</span>
    <span class="rate">${pct(r.percent)}</span></summary>
    <p>${esc(r.scope)}</p><p><code>${esc(r.source)}</code></p></details>`).join('')}</div></section>` : '';
  // The historical reports have no series and retain their original markup.
  const historyStyle = report.historySeries ? `
.trend{display:grid;grid-template-columns:repeat(${report.historySeries.length},1fr);gap:4px;margin:18px 20px;padding:0;list-style:none}
.trend li{display:grid;background:#f1f5f3;color:#375955;padding:8px 3px;text-align:center;font-size:13px}
.trend b{font-size:16px}.trend .last{background:#124843;color:white}.trend small{font-size:12px}
@media(max-width:650px){.trend{grid-template-columns:repeat(4,1fr);margin:14px;gap:3px}.trend b{font-size:14px}}` : '';
  const compactSeries = report.historySeries?.length > 8 ? `
@media(max-width:900px){.trend{grid-template-columns:repeat(3,1fr);margin:14px;gap:3px}}` : '';
  function trend(row) {
    if (!report.historySeries) return '';
    const i = rows.indexOf(row);
    return `<ol class="trend" aria-label="Évolution de ${esc(row.label)}">${report.historySeries.map(({current,counts},index)=>{
      const n = counts[i];
      return `<li${index===report.historySeries.length-1?' class="last"':''}><small>${esc(current)}</small><b>${esc(n)}/${esc(row.total)}</b><span>${pct(rate(n,row.total))}</span></li>`;
    }).join('')}</ol>`;
  }
  const finishedFilter = checks.length && !report.summary.progressed;
  const showAllFilters = checks.length && report.summary.progressed;
  const filters = showAllFilters ? "['open','plus','done']" : "['open','plus']";
  const campaign = report.campaignDetails && report.campaignCoverage;
  // Earlier releases keep their published HTML. The compact index is outside
  // the 29 rows, so selecting it cannot change the denominator or the counters.
  const progress = campaign ? `<aside aria-labelledby="focus">
  <h2 id="focus">Les plus proches de 100 %</h2>
  <p>Les pourcentages concernent chaque rubrique. Sélectionnez un intitulé pour retrouver le détail.</p>
  <div class="priorities">${rows.filter(r=>r.remaining).sort((a,b)=>b.percent-a.percent).map(r=>
    `<button data-scope="${esc(r.domain)}" data-label="${esc(r.label)}">
    <small>${esc(r.domain)}</small><strong>${esc(r.label)}</strong>
    <span>${pct(r.percent)} <small>Reste ${r.remaining}</small></span></button>`).join('')}</div>
  ${checks.length ? '' : `<div class="campaign"><b>Earth · Campagne</b>
  <strong>${campaign.before} → ${campaign.after} / ${campaign.total} · ${pct(campaign.percent)}</strong>
  <p>${esc(campaign.scope)} ${report.campaignDetails.walk} tenues disposent d’un cycle de marche. Ce détail est compris dans la ligne « Animation sur le terrain ».</p></div>`}</aside>` : '';
  const reviewStyle = checks.length ? `
.review{margin-bottom:26px}.review h2{margin-top:0}
.review>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(285px,100%),1fr));gap:12px;align-items:start}
.review details{margin:0;border-top:4px solid #168576}
.review summary{grid-template-columns:auto 1fr 18px;gap:7px 12px;padding:16px 18px}
.review .small,.review summary b{grid-column:1/4;text-transform:none;letter-spacing:0}
.review .small{color:#45645f;font-size:14px}
.review summary b{font:650 17px system-ui}
.review .now{grid-column:1;font-size:19px}
.review .rate{justify-self:end;color:#096c63;font-weight:650}
.review summary:after{grid-area:3/3}
@media print{.review>div{grid-template-columns:1fr}.review details{break-inside:avoid}}` : '';
  const styling = campaign ? `.priorities{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr))}
  .priorities button{display:grid;text-align:left;align-content:space-between;border-color:#cbd7d1;gap:4px;padding:12px 16px}
  .priorities button:hover{background:#e4f4ed;border-color:#16685c}.priorities small{color:#4b6361;font-size:13px}
  .priorities span,.campaign strong{display:flex;align-items:center;justify-content:space-between;color:#096559;font-size:21px;font-weight:bold}
  .campaign{margin:18px 0 25px;padding:14px 18px;border-left:4px solid #cc792b;background:#fff9f0}
  .campaign strong{display:inline-block;margin-left:12px}.campaign p{margin:4px 0}
  aside h2{margin-top:0}.filters{scroll-margin-top:18px}@media print{.priorities{grid-template-columns:repeat(3,1fr)}aside{break-inside:avoid}}` : '';
  const shortcuts = campaign ? `
for(const button of document.querySelectorAll('.priorities button'))button.onclick=()=>{
  get('choice').value=button.dataset.scope;
  get('filter').value=button.dataset.label;
  for(const id of ${filters})get(id).setAttribute('aria-pressed','false');
  show();
  const detail=document.querySelector('#results details:not([hidden])');
  if(detail){detail.open=true;detail.querySelector('summary').focus({preventScroll:true})}
  document.querySelector('.filters').scrollIntoView({block:'start'});
};
get('reset').onclick=()=>{
  for(const id of ['choice','filter'])get(id).value='';
  for(const id of ${filters})get(id).setAttribute('aria-pressed','false');
  for(const row of document.querySelectorAll('#results details'))row.open=false;
  show();
};` : '';
  const summaries=Object.entries(report.history.counts).map(([title,counts])=>{
    const entries=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
    const total=Object.values(counts).reduce((a,b)=>a+b,0);
    return `<details><summary>${esc(title)} <b>${total}</b></summary><dl>${entries.map(([s,n])=>
      '<dt>'+esc(s)+'</dt><dd>'+n+' · '+pct(rate(n,total))+'</dd>').join('')}</dl></details>`;
  });
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tantalus · Avancement des bibles</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f1f2ee;color:#142e32;font:16px/1.5 system-ui,sans-serif;font-variant-numeric:tabular-nums}
main,.box{max-width:1160px;margin:auto;padding:24px 30px}header{color:#f2f5ea;background:#0b3336;border-top:6px solid #f1ac60}
h1{font-size:clamp(27px,5vw,50px);font-weight:620;letter-spacing:-.05em;line-height:1.1;margin:14px 0}
.small,summary b,.label{font:600 12px/1.4 monospace;letter-spacing:.07em;text-transform:uppercase}header .small{color:#f5bf87}
header p{max-width:88ch;color:#d5e3de;margin:.5em 0}
.filters{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:26px}select,button,input{font:inherit;border-radius:6px;border:1px solid #a4b3ad;background:white;padding:10px;color:inherit;min-height:44px;max-width:100%;min-width:0}
select,input{flex:1}button{cursor:pointer}button[aria-pressed=true]{background:#164a49;color:white}
:focus-visible{outline:3px solid #bc6823;outline-offset:3px}
#visible{display:block;font-size:14px;color:#425c5b}h2{font-size:24px;margin:28px 0 12px;letter-spacing:-.03em}
section{break-inside:avoid}summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:2fr 1.1fr 1.45fr .65fr 20px;gap:15px;align-items:center;padding:17px 20px}
summary::-webkit-details-marker{display:none}summary:after{content:'+';font-size:21px;justify-self:end}details[open]>summary:after{content:'−'}
details{background:white;border:1px solid #dce3dd;border-radius:8px;margin:6px 0;overflow:hidden}
details[open]{border-color:#178271}details>p{margin:0 20px 15px;color:#395153;overflow-wrap:anywhere}
.name{font-weight:650}.name small,.count small,.remain small{display:block;color:#58716e;font-size:13px;font-weight:450}
.count{font-size:18px;white-space:nowrap}.now{font-weight:720;font-size:21px;color:#086454}.remain{text-align:right}
.bar{position:relative;display:block;background:#e6ebe8;height:9px;border-radius:7px;margin-top:5px}
.bar i{position:absolute;background:#278270;height:100%;border-radius:7px;left:0}
.bar u{position:absolute;top:-2px;height:13px;width:3px;background:#bd6226;transform:translateX(-1px)}
code{font-size:12px;color:#546e6b}footer{padding:26px 0 8px;color:#38675f}
#archive summary{grid-template-columns:1fr auto 20px}dl{display:grid;grid-template-columns:minmax(0,1fr) auto;overflow-wrap:anywhere;padding:0 20px}
dd{text-align:right}dt,dd{border-top:1px solid #e6ebe8;padding:6px 0;margin:0}
@media(max-width:740px){main,.box{padding:20px 14px}summary{grid-template-columns:1fr 1fr 52px;gap:7px 12px;padding:14px}
summary:after{grid-column:3;grid-row:1}.name{grid-column:1/3}.filters{gap:7px}.filters select,.filters input{flex:1 1 100%}
#archive summary{padding:14px;gap:6px}.now{font-size:17px}.count{font-size:16px}details>p{margin:0 14px 12px}}
@media print{.filters{display:none}section{break-inside:auto}details{break-inside:avoid}header{background:white;color:#142e32}header p,header .small{color:#142e32}}
${styling}${reviewStyle}${historyStyle}${compactSeries}</style></head><body>
<header><div class="box"><div class="small">Tantalus Frontier　 /　 ${esc(report.previous)} → ${esc(report.current)}</div>
<h1>Avancement des bibles</h1>
<p>Le trait orange indique le niveau précédent. La barre verte indique le niveau actuel. Ouvrez une ligne pour lire son périmètre et retrouver sa source.</p>
<p>${esc(report.method)}</p></div></header>
<main>${review}${progress}<div class="filters">
<select id="choice" aria-label="Domaine"><option value="">Tous les domaines</option>${domains.map(d=>'<option>'+esc(d)+'</option>').join('')}</select>
<input type="search" id="filter" placeholder="Rechercher un indicateur" aria-label="Rechercher un indicateur">
<button id="open" aria-pressed="false">Reste à faire</button><button id="plus" aria-pressed="false">${finishedFilter ? 'Terminés' : 'En progression'}</button>${showAllFilters ? '<button id="done" aria-pressed="false">Terminés</button>' : ''}${campaign ? '<button id="reset">Tout afficher</button>' : ''}</div>
<output id="visible" aria-live="polite">${rows.length} indicateurs</output>
<div id="results">${domains.map(domain=>`<section><h2>${esc(domain)}</h2>${rows.filter(r=>r.domain===domain).map(r=>
  `<details data-domain="${esc(domain)}" data-rest="${r.remaining}" data-delta="${r.delta}">
  <summary><span class="name">${esc(r.label)}<small>${esc(r.unit)}</small></span>
  <span class="count">${r.before} → <b>${r.after}</b> / ${r.total}<small>${r.delta===0?'Stable':(r.delta>0?'+':'')+r.delta+' sur la passe'}</small></span>
  <span class="now">${pct(r.percent)}<span class="bar"><i style="width:${r.percent}%"></i><u style="left:${r.beforePercent}%"></u></span></span>
  <span class="remain">${r.remaining}<small>restant${r.remaining>1?'s':''}</small></span></summary>
  <p>${esc(r.scope)}</p><p>${pct(r.beforePercent)} → ${pct(r.percent)} · ${r.open} ouvert${r.open>1?'s':''} · ${r.partial} partiel${r.partial>1?'s':''}</p>
  ${trend(r)}<p><code>${esc(r.source)}</code></p></details>`).join('')}</section>`).join('')}</div>
<div id="archive"><h2>Registres Excel d’origine</h2><p>${report.history.records} fiches historiques. Les statuts recopiés peuvent précéder les correctifs du jeu.</p>
${summaries.join('')}</div><footer>${esc(report.fidelity)}</footer></main>
<script>
const get=id=>document.getElementById(id);
const active=id=>get(id).getAttribute('aria-pressed')==='true';
const norm=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
function show(){
  let n=0;
  for(const s of document.querySelectorAll('#results section')){
    let size=0;
    for(const d of s.querySelectorAll('details')){
      d.hidden=!!((get('choice').value&&get('choice').value!==d.dataset.domain)||
        (active('open')&&+d.dataset.rest===0)||(active('plus')&&${finishedFilter ? '+d.dataset.rest>0' : '+d.dataset.delta<=0'})||${showAllFilters ? "(active('done')&&+d.dataset.rest>0)||" : ''}
        !norm(d.textContent).includes(norm(get('filter').value.trim())));
      if(!d.hidden)size++;
    }
    n+=size;s.hidden=!size;
  }
  get('visible').textContent=n+' indicateur'+(n>1?'s':'')+' sur ${rows.length}';
}
for(const id of ['choice','filter'])get(id).oninput=show;
for(const id of ${filters})get(id).onclick=()=>{${showAllFilters ? "for(const other of "+filters+")if(other!==id)get(other).setAttribute('aria-pressed','false');" : finishedFilter ? "get(id==='open'?'plus':'open').setAttribute('aria-pressed','false');" : ''}get(id).setAttribute('aria-pressed',String(!active(id)));show()};
${shortcuts}</script></body></html>`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report=completion();
  if (process.argv.includes('--html')) console.log(dashboard(report));
  else if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
  else {
    const pct = n=>n.toFixed(1).replace('.',',')+' %';
    console.log(report.previous+' → '+report.current+'\n'+report.method+'\n');
    for (const r of report.rows) {
      console.log(r.domain+' · '+r.label+'  '+r.before+'/'+r.total+' → '+r.after+'/'+r.total+
        '  '+pct(r.percent)+'  ('+(r.delta>0?'+':'')+r.delta+')  reste '+r.remaining+' '+r.unit+
        (r.partial?' dont '+r.partial+' partiel'+(r.partial>1?'s':''):''));
    }
    console.log('\nTrials V250 · '+report.trials.total+' lignes',report.trials.counts);
    console.log('Excel · '+report.history.records+' fiches historiques. Détail par état avec --json.');
    console.log(report.fidelity);
  }
}
