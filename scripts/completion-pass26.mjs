// npm run --silent stats:bibles -- [--html|--json]
// Only the work register supplies production gains. A replay, sound, viewport
// or extra drawing never contributes a second completion to that register.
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
const receipt = directory+'VALIDATION_0_10_22.json';
const archive = n => 'docs/development/BIBLES_CONTINUATION_PASS'+n+'_'+(n<25?'20261214':'20261215')+'.json';
// Reconstruct the files used for the 0.10.22 measurements.
const manifest = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
const published = new Map([
  [source,'ec43c9ffb8c88df381728f679d0bcbabe47cc508f5d369372618bfa52437fdad'],
  [manifest,'99bae3ff0746ee83b367d6722e39d0d2d93637501585fd2e93531968f14801db']
]);
export const publishedSea = () => ({sea:read(source),pack:read(manifest)});
const bytes = path => published.has(path) ? readReviewedBytes(path,published.get(path))
  : readFileSync(new URL('../'+path,import.meta.url));
const read = path => JSON.parse(bytes(path));
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const closed = 'resolved-for-declared-scope';

function detail(report, before, after, total, label, unit, scope) {
  check(report.errors.length===0 && report.coverage.before===before && report.coverage.after===after &&
    report.coverage.total===total, 'Observations incompatibles · '+label);
  return metric(seaDomain, {before,after,total,label,unit,scope}, receipt);
}

export function gallery(report, assets) {
  const sizes = new Set(['1366x768','390x844','844x390','320x568']);
  const ids = new Set(assets.map(a=>a.id));
  const series = new Set(report.views[0]?.played), frames = new Set(report.views[0]?.frames);
  check(series.size===25 && frames.size===60 && frames.size===report.frames &&
    [...series].every(id=>frames.has(id)) && [...frames].every(id=>ids.has(id)) &&
    series.has('decor/excavator') && report.baseline.playable===0 && report.baseline.manual===6,
    'Périmètre de lecture incompatible');
  for (const view of report.views) {
    check(sizes.delete(view.width+'x'+view.height),'Format manquant ou répété');
    for (const [list,set] of [[view.played,series],[view.frames,frames]]) {
      check(list.length===set.size && new Set(list).size===set.size && list.every(id=>set.has(id)),
        'Série ou image absente de la galerie');
    }
  }
  check(!sizes.size,'Formats incomplets');
  return detail(report,report.baseline.playable,series.size,series.size,'Séries jouables en galerie','séries',
    'Les 60 images des 25 séries sont accessibles sur quatre formats. Six effets disposaient déjà de commandes manuelles avant l’ajout de la lecture en boucle.');
}

export function feedback(report) {
  const phases = ['start','lower','curl','return'];
  const signals = new Set();
  for (const [i,row] of report.cases.entries()) {
    check(row.phase===phases[i] && row.before===false && row.after===true && row.caption.trim() &&
      /^[a-f0-9]{64}$/.test(row.sha256) && row.rms>.005 && row.peak>row.rms && row.peak<.2,
      'Mesure audio manquante ou incohérente');
    signals.add(row.sha256);
  }
  check(report.cases.length===phases.length && signals.size===phases.length &&
    ['muted','audible','paused','reducedMotion','captionsCleared','sameState','completed'].every(k=>report.checks[k]===true),
    'Essai audio incomplet');
  return detail(report,0,signals.size,phases.length,'Sons et légendes du chantier','phases',
    'Le démarrage de la pompe, la descente du bras, le repli du godet et le retour ont chacun un signal et une légende. Le jeu conserve les mêmes objectifs et sauvegardes.');
}

export function measureSea(sea, pack, review, prior) {
  const version = '0.10.22';
  check(sea.currentWorkLedger.version===version && review.version===version,'Édition de la Mer incompatible');
  const {rows,transitions} = seaCoverage(sea,'0.10.21');
  const rescuers = sea.currentWorkLedger.items.filter(w=>w.entryId.startsWith('MER-PERS-check-'));
  const changes = transitions.filter(t=>rescuers.some(w=>w.id===t.id));
  const completed = rescuers.filter(w=>w.status===closed).length;
  const saved = review.coverage.rescueReferences;
  check(rescuers.length===2 && changes.length===2 && completed===saved.after &&
    saved.before===completed-changes.length && saved.total===rescuers.length, 'Décompte des soignants incohérent');
  const rescueCoverage = metric(seaDomain,{label:'Références des soignants',unit:'fiches',...saved,
    scope:'Le chapitre 3 de l’extrait Heyne atteste la présence et les interventions de Markowitz et Herschel au camp. Ces deux fiches sont comprises dans les références de la Mer.'},receipt);
  const expected = new Set(['MER-VEH-excavator-W02']);
  for (const r of review.civilReferences.reviews) {
    if (r.status===closed) expected.add(r.workId);
  }
  check(expected.size===3 && transitions.every(r=>r.after===closed && expected.delete(r.id)) &&
    !expected.size,'Clôture de la Mer sans preuve');
  const index = new Map(pack.assets.map(a=>[a.id,a]));
  check(index.size===pack.assets.length && index.size===pack.counts.pngFiles,'Inventaire de la Mer incompatible');
  for (const id of ['decor/excavator','decor/excavator-lower','decor/excavator-curl']) {
    const asset = index.get(id);
    check(asset?.path==='dlc/sea-of-sorrows-visual/sprites/'+id+'.png' &&
      createHash('sha256').update(bytes(asset.path)).digest('hex')===asset.sha256,'Dessin différent · '+id);
  }
  const byLabel = new Map(rows.map(r=>[r.label,r]));
  const current = prior.rows.map(old=>{
    if (old.domain!==seaDomain) return old;
    const next = byLabel.get(old.label);
    check(next?.before===old.after && next.source===source,'Le registre ne prolonge pas PASS25');
    return next;
  });
  return {rows:compareRows(prior.rows,current),seaTransitions:transitions,rescueCoverage,
    galleryCoverage:gallery(review.galleryPlayer,pack.assets),feedbackCoverage:feedback(review.siteFeedback)};
}

export function completion() {
  const baseline = archive(25), prior = read(baseline).completion;
  const pack = read(manifest);
  const measured = measureSea(read(source),pack,read(receipt),prior);
  const {rows} = measured;
  const historySeries = timeline([...Array.from({length:6},(_,i)=>read(archive(19+i)).completion),
    prior,{current:'PASS26', rows}],rows);
  const summary = {
    previouslyComplete:prior.summary.complete,complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(r=>r.domain+' / '+r.label),
    progressed:rows.filter(r=>r.delta>0).length,pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' sont à 100 %. La Mer gagne une animation et deux références. '+
    'Ouvrez une ligne pour comparer les huit passes depuis PASS19. La galerie et les sons sont mesurés séparément.';
  const stable = Object.fromEntries(Object.entries(prior).filter(([key])=>key.endsWith('Coverage'))
    .map(([key,r])=>[key,metric(r.domain,{...r,before:r.after},r.source)]));
  return {...prior,...stable,current:'PASS26',previous:prior.current,baseline,summary,method,historySeries,
    history:{...prior.history,source:baseline},inventory:{...prior.inventory,seaSprites:pack.counts.pngFiles},
    riverTransitions:[],...measured};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
