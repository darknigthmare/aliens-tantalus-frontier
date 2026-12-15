// Accessory tasks are a subset of the register. A phase replay counts as a
// separate observation and must never increase the production totals.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dashboard, ledger, metric, seaCoverage } from './completion-pass19.mjs';
import { compareRows, lines, readReviewedBytes } from './completion-pass20.mjs';

const root = 'docs/mer-des-chagrins-20261126/';
const previous = 'docs/development/BIBLES_CONTINUATION_PASS23_20261214.json';
const bible = root + 'BIBLE_COMPLETION_20261126.json';
const receipt = root + 'VALIDATION_0_10_21.json';
const game = 'dlc/sea-of-sorrows-visual/';
// Only the 0.10.21 inputs belong in the PASS24 comparison.
const published = new Map([
  [bible, '80b564d8e673ea4ca21689e18e47159530ccebbc7d442d1d83fb6b40435f2cf2'],
  [game+'SPRITE_MANIFEST.json', '4b3639b74cedfeef7dbd16419865023e54fb510443bfd0fee19cfff34f648d55'],
  [game+'src/png-renderer.js', '62bdf3814a985cd27980e7c23eb88e0da5c8d997960b3b06ed73584940179d51']
]);
export const publishedSea = () => ({sea:read(bible),pack:read(game+'SPRITE_MANIFEST.json')});
const bytes = path => published.has(path) ? readReviewedBytes(path,published.get(path))
  : readFileSync(new URL('../' + path, import.meta.url));
const sha = path => createHash('sha256').update(bytes(path)).digest('hex');
const read = path => JSON.parse(bytes(path).toString('utf8'));
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const domain = 'La Mer des Chagrins';
const closed = 'resolved-for-declared-scope';
const version = '0.10.21';

function detail(review, key, label, unit, before, after, total, scope) {
  const saved = review.coverage[key];
  check(saved.before === before && saved.after === after && saved.total === total, 'Mesure incohérente · '+label);
  return metric(domain, {label,unit,before,after,total,scope}, receipt);
}

export function measureSea(sea, pack, review) {
  check(sea.currentWorkLedger.version === version && review.version === version, 'Édition Mer incohérente');
  const { rows, transitions } = seaCoverage(sea, '0.10.20');
  const old = sea.editionHistory.find(e => e.version === '0.10.20');
  const then = ledger(old.currentWorkLedger.items), now = ledger(sea.currentWorkLedger.items);
  const props = sea.entries.filter(e => e.id.startsWith('MER-PROP-')).flatMap(e => e.missingWork);
  const art = new Map(pack.assets.map(a => [a.id, a]));
  const added = new Map(sea.currentEditionAssetIndex.map(a => [a.id, a]));
  check(art.size === pack.assets.length && art.size === pack.counts.pngFiles &&
    added.size === sea.currentEditionAssetIndex.length && added.size === 2, 'Inventaire incohérent');
  const refs = new Map(review.referenceReviews.map(r => [r.workId,r]));
  const tasks = new Map(props.map(w => [w.id,w.domain]));
  const verified = new Set(), visuals = new Set();
  for (const { id, before, after } of transitions) {
    const record = now.get(id);
    check(before === 'open' && after === closed && record.evidenceVersion === version &&
      record.assetIds?.length, 'Transition sans preuve · '+id);
    const isVisual = tasks.get(id) === 'visual';
    if (isVisual) {
      check(record.assetIds.length === 1 && !visuals.has(record.assetIds[0]), 'Visuel partagé · '+id);
      visuals.add(record.assetIds[0]);
    } else {
      const ref = refs.get(id);
      check(tasks.get(id) === 'reference' && ref?.frames.length === record.assetIds.length &&
        ref.canonicalOneToOneCertified === false && ref.frames.every((f,i) =>
          f.assetId === record.assetIds[i] && f.sha256 === art.get(f.assetId)?.sha256 && f.observedTrait.trim()),
        'Relevé de référence incohérent · '+id);
    }
    for (const key of record.assetIds) {
      const asset = art.get(key), path = game+'sprites/'+key+'.png';
      check(asset?.path === path && asset.mode === 'RGBA' &&
        (!isVisual || (added.get(key)?.path === path && added.get(key).sha256 === asset.sha256)) &&
        (verified.has(key) || sha(path) === asset.sha256), 'Image absente ou modifiée · '+key);
      verified.add(key);
    }
  }
  check(visuals.size === added.size && refs.size === review.referenceReviews.length &&
    refs.size + visuals.size === transitions.length, 'Attribution des progrès incorrecte');
  function count(group, key, label, scope) {
    const items = props.filter(w => w.domain === group);
    const done = records => items.filter(w => records.get(w.id).status === closed).length;
    return detail(review,key,label,'travaux',done(then),done(now),items.length,scope);
  }
  const propVisualCoverage = count('visual','propVisuals','Visuels des accessoires',
    'Fiches MER-PROP uniquement. Le meuble garni de S09 et S17 et l’étui de la fiche audio de S05 complètent les visuels prévus.');
  const propReferenceCoverage = count('reference','propReferences','Références des accessoires',
    'Les sept relevés décrivent 20 vues du jeu, dont les trois phases de six effets. La fidélité artistique 1:1 reste à valider.');
  return { rows, transitions, propVisualCoverage, propReferenceCoverage };
}

export function measureCadence(review) {
  const vfx = review.vfx;
  const rates = [20,24,25,30,50,60,90,120,144];
  const rooms = new Map([['flame','s33'],['impact','s43'],['muzzle','s48']]);
  const modes = ['HYBRID','CLASSIC'];
  check(vfx.version === version && !vfx.errors.length && vfx.rates.join() === rates.join() &&
    vfx.afterSha256 === sha(game+'src/png-renderer.js'), 'Édition des essais incompatible');
  const seen = new Set();
  let before = 0, after = 0;
  for (const row of vfx.cycles) {
    const {mode, room, effect, fps, source} = row;
    const key = source+'@'+fps;
    check(rooms.has(effect) && rooms.get(effect) === room && modes.includes(mode) && rates.includes(fps) &&
      source === [mode,room,effect].join('-') && vfx.sources[source]?.event && !seen.has(key) &&
      row.paused && row.sameSave && row.reduced, 'Essai absent ou dupliqué · '+key);
    seen.add(key);
    const ids = [effect+'-rise',effect,effect+'-fade'];
    function complete(phases) {
      let last = -1;
      for (const {id,frames} of phases) {
        const index = ids.indexOf(id);
        check(index > last && Number.isSafeInteger(frames) && frames > 0, 'Phase invalide · '+key);
        last = index;
      }
      return phases.length === ids.length;
    }
    if (complete(row.before)) before++;
    if (complete(row.after)) after++;
  }
  check(seen.size === rates.length * rooms.size * modes.length, 'Matrice des essais incomplète');
  return detail(review,'cadences','Effets aux neuf cadences','essais',before,after,seen.size,
    'Trois effets dans deux modes de jeu, de 20 à 144 images par seconde simulées. Les trois phases doivent être visibles dans l’ordre.');
}

export function completion() {
  const prior = read(previous).completion;
  const review = read(receipt);
  const sea = measureSea(read(bible), read(game+'SPRITE_MANIFEST.json'), review);
  const cadenceCoverage = measureCadence(review);
  const updates = new Map(sea.rows.map(row => [row.label, row]));
  const rows = compareRows(prior.rows, prior.rows.map(row => {
    if (row.domain !== domain) return row;
    const updated = updates.get(row.label);
    check(updated?.before === row.after, 'État initial différent de PASS23 · '+row.label);
    return updated;
  }));
  const summary = {
    previouslyComplete:prior.summary.complete,
    complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(r=>r.domain+' / '+r.label),
    progressed:rows.filter(r=>r.delta>0).length,
    pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' à 100 %. Dans la Mer, '+
    sea.transitions.length+' travaux terminés font progresser '+summary.progressed+' lignes qui se recoupent. '+
    'Les trois mesures ci-dessous sont suivies séparément. Les travaux partiels restent à terminer.';
  const stable = row => metric(row.domain,{...row, before:row.after},row.source);
  return {...prior, previous:prior.current, current:'PASS24', method, summary, baseline:previous, rows,
    seaTransitions:sea.transitions, history:{...prior.history,source:previous},
    campaignCoverage:stable(prior.campaignCoverage),campaignWalkCoverage:stable(prior.campaignWalkCoverage),
    portraitCoverage:stable(prior.portraitCoverage),audioCoverage:stable(prior.audioCoverage),
    humanCoverage:stable(prior.humanCoverage),effectsCoverage:stable(prior.effectsCoverage),hudCoverage:stable(prior.hudCoverage),
    propVisualCoverage:sea.propVisualCoverage,propReferenceCoverage:sea.propReferenceCoverage,cadenceCoverage};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
