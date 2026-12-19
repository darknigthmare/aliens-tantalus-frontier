// npm run --silent stats:bibles -- [--html|--json]
// Only the work register supplies production gains. Gallery and cadence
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
const receipt = directory+'VALIDATION_0_10_23.json';
const archive = n => 'docs/development/BIBLES_CONTINUATION_PASS'+n+'_'+(n<25?'20261214':'20261215')+'.json';
// Reconstruct the two catalogues used for the published 0.10.23 results.
const manifest = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
const published = new Map([
  [source,'038d44d52022f9701cec4c383b88dbbcb9ea50ddc81e3da817d8cf4dc883915e'],
  [manifest,'60a54b9cc4de34195207a1f56d8a90f435cfae3fcab4ac2a2f79c07f68c475ee']
]);
export const publishedSea = () => ({sea:read(source),pack:read(manifest)});
const bytes = path => published.has(path) ? readReviewedBytes(path,published.get(path))
  : readFileSync(new URL('../'+path,import.meta.url));
const read = path => JSON.parse(bytes(path));
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const actors = new Map([['adult','W02'],['captureAdult','W02'],['queen','W02'],['facehugger','W01']]);
const rates = [20,24,25,30,50,60,90,120,144];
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
  check(!report.errors.length && series.size===11 && phases.length===46 && frames.size===20 &&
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
  return detail(report.coverage,series.size,'Créatures en galerie','séries',
    'Les 11 nouvelles séries présentent 46 étapes avec 20 dessins distincts sur quatre formats. La galerie propose désormais 36 séries.');
}

export function motion(report, sequences) {
  const expected = new Set();
  for (const actor of actors.keys()) for (const mode of ['HYBRID','CLASSIC']) for (const fps of rates)
    expected.add([actor,mode,fps].join('/'));
  const total = expected.size;
  check(!report.errors.length && sameSet(report.rates,new Set(rates)), 'Cadences incompatibles');
  for (const row of report.cases) {
    check(expected.delete([row.kind,row.mode,row.fps].join('/')) && row.sameState===true &&
      row.fullScene===(row.fps===30),'Essai absent, dupliqué ou divergent');
    const body = row.kind==='captureAdult'?'adult':row.kind;
    const chain = sequences[body+'/reach'].slice(1).map(id=>id.split('/')[1]);
    const seen = list => list.some((_,i)=>chain.every((id,j)=>id===list[i+j]));
    check(chain.includes(body+'-reach') && row.before.length && !seen(row.before) && seen(row.after),
      'Cycle incomplet ou déjà présent');
  }
  check(!expected.size,'Cadence manquante');
  return detail(report.coverage,total,'Cycles à neuf cadences','essais',
    'Quatre rôles et deux modes de jeu de 20 à 144 images par seconde. À 30, la scène entière est dessinée. Aux huit autres cadences, seul le personnage suivi est dessiné. Les sauvegardes finales restent identiques entre éditions.');
}

export function measureSea(sea, pack, review, prior) {
  check(sea.currentWorkLedger.version==='0.10.23' && review.version==='0.10.23','Édition de la Mer incompatible');
  const {rows,transitions} = seaCoverage(sea,'0.10.22');
  const expected = new Set([...actors].map(([actor,suffix])=>'MER-PERS-'+actor+'-'+suffix));
  check(transitions.every(t=>t.domain==='Animation' && t.after==='resolved-for-declared-scope' && expected.delete(t.id))
    && !expected.size,'Clôture de la Mer sans preuve');
  const byLabel = new Map(rows.map(r=>[r.label,r]));
  const current = prior.rows.map(old=>{
    if (old.domain!==seaDomain) return old;
    const next = byLabel.get(old.label);
    check(next?.before===old.after && next.source===source,'Le registre ne prolonge pas PASS26');
    return next;
  });
  const creatureCoverage = detail(review.coverage.creatureAnimation,transitions.length,'Animations des créatures','fiches',
    'Les deux adultes partagent des dessins. Leurs réactions finales diffèrent. La petite créature et la reine complètent les quatre fiches du registre.');
  const galleryCreaturesCoverage = gallery(review.galleryCreatures,pack);
  const motionCoverage = motion(review.motion,review.galleryCreatures.sequences);
  for (const [key,r] of [['galleryCreatures',galleryCreaturesCoverage],['motion',motionCoverage]]) {
    const copy = review.coverage[key];
    check(copy.before===r.before && copy.after===r.after && copy.total===r.total,'Bilan incompatible · '+key);
  }
  return {rows:compareRows(prior.rows,current),seaTransitions:transitions,creatureCoverage,galleryCreaturesCoverage,motionCoverage};
}
export function completion() {
  const baseline = archive(26), prior = read(baseline).completion;
  const pack = read(manifest);
  const measured = measureSea(read(source),pack,read(receipt),prior);
  const {rows} = measured;
  const historySeries = timeline([...Array.from({length:7},(_,i)=>read(archive(19+i)).completion),
    prior,{current:'PASS27', rows}],rows);
  const summary = {
    previouslyComplete:prior.summary.complete,complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(r=>r.domain+' / '+r.label),
    progressed:rows.filter(r=>r.delta>0).length,pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' sont à 100 %. La Mer gagne quatre animations. '+
    'Ouvrez une ligne pour comparer les neuf passes depuis PASS19. La galerie et les essais de cadence sont mesurés séparément.';
  const stable = Object.fromEntries(Object.entries(prior).filter(([key])=>key.endsWith('Coverage'))
    .map(([key,r])=>[key,metric(r.domain,{...r,before:r.after},r.source)]));
  return {...prior,...stable,current:'PASS27',previous:prior.current,baseline,summary,method,historySeries,
    history:{...prior.history,source:baseline},inventory:{...prior.inventory,seaSprites:pack.counts.pngFiles},
    riverTransitions:[],...measured};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
