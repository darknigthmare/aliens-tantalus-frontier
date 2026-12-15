// npm run --silent stats:bibles -- [--html|--json]
// Only the work register supplies production gains. Gallery and browser
// observations cover the same actors and must stay outside the main count.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dashboard, metric, seaCoverage } from './completion-pass19.mjs';
import { compareRows, lines, readReviewedBytes } from './completion-pass20.mjs';
import { timeline } from './completion-pass25.mjs';

const seaDomain = 'La Mer des Chagrins';
const directory = 'docs/mer-des-chagrins-20261126/';
const source = directory+'BIBLE_COMPLETION_20261126.json';
const receipt = directory+'VALIDATION_0_10_24.json';
const archive = n => 'docs/development/BIBLES_CONTINUATION_PASS'+n+'_'+(n<25?'20261214':'20261215')+'.json';
const manifest = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
// Reconstruct the two catalogues used for the published 0.10.24 results.
const published = new Map([
  [source,'4e95ee0864069dee4fd696b09f14b0e51672ff20e82cb8164e19a5ff120d0302'],
  [manifest,'bc3d582246617c0e919c16b7141b67c9e74af75b34428db7d748dbdf5d552a9b']
]);
export const publishedSea = () => ({sea:read(source),pack:read(manifest)});
const bytes = path => published.has(path) ? readReviewedBytes(path,published.get(path))
  : readFileSync(new URL('../'+path,import.meta.url));
const read = path => JSON.parse(bytes(path));
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const modes = ['HYBRID','CLASSIC'];
const jobs = ['run','o01-01','o03-01','o03-02','o04-02'];
const phases = ['closed','tense','opening','open'];
const sameSet = (list,set) => list.length===set.size && new Set(list).size===set.size && list.every(id=>set.has(id));

function detail(saved, total, label, unit, scope) {
  check(saved.before===0 && saved.after===total && saved.total===total,'Mesure incompatible · '+label);
  return metric(seaDomain,{label,unit,scope,before:0,after:total,total},receipt);
}

export function gallery(report, pack) {
  const views = new Set(['1366x768','390x844','844x390','320x568']);
  const series = new Set(Object.keys(report.sequences));
  const phases = Object.values(report.sequences).flat();
  const frames = new Set(phases);
  check(!report.errors.length && series.size===3 && phases.length===13 && frames.size===11 &&
    frames.size===report.frames,'Périmètre de la galerie incompatible');
  for (const v of report.views) {
    check(views.delete(v.width+'x'+v.height) && sameSet(v.played,series) && sameSet(v.frames,frames),
      'Format, série ou image manquante');
  }
  check(!views.size,'Formats incomplets');
  const index = new Map(pack.assets.map(a=>[a.id,a]));
  check(index.size===pack.assets.length && index.size===pack.counts.pngFiles,'Inventaire de la Mer incompatible');
  for (const id of frames) {
    const asset = index.get(id);
    check(asset?.path==='dlc/sea-of-sorrows-visual/sprites/'+id+'.png' &&
      createHash('sha256').update(bytes(asset.path)).digest('hex')===asset.sha256,'Dessin différent · '+id);
  }
  return detail(report.coverage,series.size,'Nouvelles séquences en galerie','séries',
    'La course, le geste de la main et l’ouverture de l’œuf réunissent 13 étapes et 11 dessins. Ces trois séquences portent la galerie à 39 séries.');
}

export function decker(report, sequences) {
  const keys = new Set(modes.flatMap(mode=>jobs.map(id=>mode+'/'+id)));
  const total = keys.size;
  const walk = sequences['decker/run'].map(id=>id.split('/')[1]);
  const work = sequences['decker/interact'].map(id=>id.split('/')[1]);
  const changed = [...walk,...work.slice(1,-1)];
  check(!report.errors.length && walk.length===4 && work.length===5,'Gestes incomplets');
  for (const row of report.cases) {
    check(keys.delete(row.mode+'/'+row.action) && row.before.length && !row.before.some(id=>changed.includes(id))
      && row.sameState && row.completed && row.paused && row.reduced,'Relecture de Decker absente ou divergente');
    if (row.action==='run') {
      check([-1,1].every(d=>walk.every((id,i)=>row.directions[d][i]===id)) &&
        walk.every(id=>row.after.includes(id)) && row.after.at(-1)==='decker','Course interrompue');
    } else {
      check(work.every((id,i)=>row.after[i+1]===id),'Geste hors séquence');
    }
  }
  check(!keys.size,'Action manquante');
  return detail(report.coverage,total,'Course et gestes civils','essais',
    'Une course dans les deux sens et quatre interactions par mode, avec pause et mouvement réduit. Le travail global sur les animations de Decker reste partiel.');
}

export function feedback(report) {
  const signals = new Set();
  for (const [i,row] of report.cases.entries()) {
    check(row.phase===phases[i] && row.before===false && row.after===true && row.caption.trim() &&
      /^[a-f0-9]{64}$/.test(row.sha256) && row.rms>.005 && row.peak>row.rms && row.peak<.2,
      'Mesure audio manquante ou incohérente');
    signals.add(row.sha256);
  }
  check(!report.errors.length && report.cases.length===phases.length && signals.size===phases.length &&
    report.echo.bus==='ambience' && report.echo.rms>0 && !signals.has(report.echo.sha256) &&
    ['muted','audible','paused','reducedMotion','captionsCleared','sameState','completed','cancelled',
      'reloaded','noReplay','independentBuses'].every(k=>report.checks[k]===true),'Essai audio incomplet');
  return detail(report.coverage,signals.size,'Sons et légendes de la chambre','phases',
    'Les quatre phases de l’ouverture ont chacune un signal et une légende. L’écho entendu pendant le déploiement est compté dans cette même séquence.');
}

export function measureSea(sea, pack, review, prior) {
  check(sea.currentWorkLedger.version==='0.10.24' && review.version==='0.10.24','Édition de la Mer incompatible');
  const {rows,transitions} = seaCoverage(sea,'0.10.23');
  const [change] = transitions;
  check(transitions.length===1 && change.id==='MER-PERS-egg-W02' && change.before==='open' &&
    change.domain==='Animation' && change.after==='resolved-for-declared-scope','Clôture de la Mer sans preuve');
  const {brood,coverage} = review;
  const views = new Set(modes.flatMap(m=>[1366,1024,844,390,320].flatMap(w=>[false,true].map(r=>[m,w,r].join('/')))));
  check(brood.operationId==='o12-02' && !brood.errors.length && coverage.eggAnimation.before===0 &&
    coverage.eggAnimation.after===1 && coverage.eggAnimation.total===1,'Objectif de la chambre manquant');
  const egg = review.galleryActions.sequences['egg/open'];
  for (const v of brood.views) {
    check(views.delete([v.mode,v.width,v.reduced].join('/')) && typeof v.reduced==='boolean' &&
      phases.every((phase,i)=>v.frames[i+1].phase===phase && v.frames[i+1].asset===egg[v.reduced?0:i]) &&
      v.frames.at(-1).complete && v.frames.at(-1).asset===egg[3],'Cycle de la chambre incomplet');
  }
  check(!views.size,'Format de la chambre absent');
  const byLabel = new Map(rows.map(r=>[r.label,r]));
  const current = prior.rows.map(old=>{
    if (old.domain!==seaDomain) return old;
    const next = byLabel.get(old.label);
    check(next?.before===old.after && next.source===source,'Le registre ne prolonge pas PASS27');
    return next;
  });
  const galleryActionsCoverage = gallery(review.galleryActions,pack);
  const deckerCoverage = decker(review.deckerActions,review.galleryActions.sequences);
  const broodFeedbackCoverage = feedback(review.broodFeedback);
  const checks = {deckerActions:deckerCoverage, galleryActions:galleryActionsCoverage, broodFeedback:broodFeedbackCoverage};
  for (const [key,r] of Object.entries(checks)) {
    const copy = coverage[key];
    check(copy.before===r.before && copy.after===r.after && copy.total===r.total,'Bilan incompatible · '+key);
  }
  return {rows:compareRows(prior.rows,current),seaTransitions:transitions,deckerCoverage,galleryActionsCoverage,broodFeedbackCoverage};
}

export function completion() {
  const baseline = archive(27), prior = read(baseline).completion;
  const pack = read(manifest);
  const measured = measureSea(read(source),pack,read(receipt),prior);
  const {rows} = measured;
  const historySeries = timeline([...Array.from({length:8},(_,i)=>read(archive(19+i)).completion),
    prior,{current:'PASS28', rows}],rows);
  const summary = {
    previouslyComplete:prior.summary.complete,complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(r=>r.domain+' / '+r.label),
    progressed:rows.filter(r=>r.delta>0).length,pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' sont à 100 %. L’ouverture de l’œuf est terminée. Les gestes de Decker progressent. '+
    'Ouvrez une ligne pour comparer les dix passes depuis PASS19. Les essais de jeu, la galerie et les sons sont mesurés séparément.';
  const stable = Object.fromEntries(Object.entries(prior).filter(([key])=>key.endsWith('Coverage'))
    .map(([key,r])=>[key,metric(r.domain,{...r,before:r.after},r.source)]));
  return {...prior,...stable,current:'PASS28',previous:prior.current,baseline,summary,method,historySeries,
    history:{...prior.history,source:baseline},inventory:{...prior.inventory,seaSprites:pack.counts.pngFiles},
    riverTransitions:[],...measured};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
