// Treat the six visual effects and seventeen human profiles as breakdowns
// of the Mer register. They never increase the 29 production denominators.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dashboard, ledger, metric, seaCoverage } from './completion-pass19.mjs';
import { compareRows, lines, readReviewedBytes } from './completion-pass20.mjs';

const root = 'docs/mer-des-chagrins-20261126/';
const previous = 'docs/development/BIBLES_CONTINUATION_PASS22_20261214.json';
const bible = root + 'BIBLE_COMPLETION_20261126.json';
const receipt = root + 'VALIDATION_0_10_20.json';
const manifest = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
// The previous inventory and HUD tests use the published 0.10.20 files.
const published = new Map([
  [bible, '49aa6610da70075f2d644cc6276a84a2b5c6a961ad35e8fa940c99ca849bbe7c'],
  [manifest, 'a7b75453a03cb0256d92cd6a8e09ef58997f927e366c58e0e601819e887acd07'],
  ['dlc/sea-of-sorrows-visual/src/equipment-ui.css', '38bd9b782f1fa58138a36180ae5a38846adb10719427f5e2fcce39d1ad604a79']
]);
const bytes = path => published.has(path) ? readReviewedBytes(path, published.get(path))
  : readFileSync(new URL('../' + path, import.meta.url));
const read = path => JSON.parse(bytes(path).toString('utf8'));
export const publishedSea = () => ({ sea:read(bible), pack:read(manifest) });
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const domain = 'La Mer des Chagrins';
const closed = 'resolved-for-declared-scope';
const version = '0.10.20';
const phases = ['-rise', '', '-fade'];

export function measureSea(sea, pack, review) {
  check(sea.currentWorkLedger.version === version && review.version === version, 'Édition Mer incohérente');
  const { rows, transitions } = seaCoverage(sea, '0.10.19');
  const old = sea.editionHistory.find(e => e.version === '0.10.19');
  const then = ledger(old.currentWorkLedger.items), now = ledger(sea.currentWorkLedger.items);
  const humans = new Set(sea.entries.map(e => e.characterId).filter(Boolean));
  const effects = sea.entries.filter(e => e.id.startsWith('MER-PROP-effects-'));
  const all = new Map(pack.assets.map(a => [a.id, a]));
  const added = new Set(sea.currentEditionAssetIndex.map(a => a.id));
  const prior = new Set([...all.keys()].filter(id => !added.has(id)));
  check(all.size === pack.assets.length && all.size === pack.counts.pngFiles &&
    added.size === sea.currentEditionAssetIndex.length && added.size === all.size-prior.size, 'Inventaire incohérent');
  const sha = new Set();
  for (const art of sea.currentEditionAssetIndex) {
    const asset = all.get(art.id);
    const path = 'dlc/sea-of-sorrows-visual/sprites/' + art.id + '.png';
    check(/^(?:effects\/[a-z]+-(?:rise|fade)|characters\/worker)$/.test(art.id) &&
      asset?.path === path && art.path === path && asset.mode === 'RGBA' && asset.sha256 === art.sha256 &&
      createHash('sha256').update(bytes(path)).digest('hex') === asset.sha256 && !sha.has(asset.sha256),
      'Image absente, modifiée ou dupliquée · '+art.id);
    sha.add(asset.sha256);
  }

  const evidence = new Set();
  for (const { id, before, after } of transitions) {
    const record = now.get(id);
    check(before === 'open' && after === closed && record.evidenceVersion === version &&
      record.assetIds?.length, 'Transition sans preuve · '+id);
    for (const key of record.assetIds) {
      check(added.has(key) && !evidence.has(key), 'Illustration non rattachée · '+key);
      evidence.add(key);
    }
  }
  check(evidence.size === added.size, 'Illustration sans fiche');
  const humanCount = assets => [...humans].filter(id => assets.has('characters/'+id)).length;
  function cycleCount(assets, records) {
    let count = 0;
    for (const entry of effects) {
      const tasks = entry.missingWork.filter(task => task.domain === 'animation');
      check(tasks.length === 1, 'Une seule animation par effet · '+entry.id);
      const key = 'effects/' + entry.id.slice('MER-PROP-effects-'.length);
      const row = records.get(tasks[0].id);
      const complete = phases.every(phase => assets.has(key+phase));
      check(complete === (row.status === closed), 'Cycle et registre en désaccord · '+entry.id);
      if (complete) {
        check(['-rise','-fade'].every(phase => row.assetIds.includes(key+phase)), 'Phases non justifiées · '+key);
        count++;
      }
    }
    return count;
  }
  function detail(key, label, unit, before, after, total, scope) {
    const saved = review.coverage[key];
    check(saved.before === before && saved.after === after && saved.total === total, 'Mesure incohérente · '+label);
    return metric(domain, {label,unit,before,after,total,scope}, receipt);
  }
  const humanCoverage = detail('humanProfiles','Profils humains illustrés','profils',
    humanCount(prior), humanCount(all), humans.size,
    'Une illustration par identifiant humain. En S38, une employée apparaît derrière la vitre de réception au transfert. Elle fait partie du décor.');
  const effectsCoverage = detail('effectCycles','Effets visuels en trois phases','cycles',
    cycleCount(prior,then), cycleCount(all,now), effects.length,
    'La mousse, la flamme, l’éclat et la lueur rejoignent l’acide et les étincelles. Chaque cycle a une entrée, une phase centrale et une dissipation.');
  check(humanCoverage.delta + effectsCoverage.delta === transitions.length &&
    now.get('MER-PERS-worker-W02')?.assetIds?.includes('characters/worker'), 'Attribution des progrès incorrecte');
  return { rows, transitions, humanCoverage, effectsCoverage };
}

// These are repeated observations across screen sizes, not distinct controls.
export function measureHud(hud) {
  const css = 'dlc/sea-of-sorrows-visual/src/equipment-ui.css';
  check(hud.path === css && hud.beforeSha256 !== hud.sha256 &&
    createHash('sha256').update(bytes(css)).digest('hex') === hud.sha256, 'Version HUD incompatible');
  const seen = new Set();
  let before = 0, after = 0, total = 0;
  for (const row of hud.rows) {
    const id = row.width+'×'+row.height;
    check(!seen.has(id) && [row.width,row.height,row.before,row.after,row.total].every(Number.isSafeInteger) &&
      row.width>0 && row.height>0 && row.total>0 && row.before>=0 && row.before<=row.after &&
      row.after<=row.total, 'Écran invalide ou dupliqué · '+id);
    seen.add(id);
    before+=row.before;
    after+=row.after;
    total+=row.total;
  }
  check(before===hud.before && after===hud.after && total===hud.total && seen.size===11 &&
    seen.has('320×700') && seen.has('420×920') && seen.has('421×920'), 'Périmètre du HUD modifié');
  return metric(domain,{label:'HUD et commandes tactiles',unit:'mesures',before,after,total,
    scope:'Sur 11 formats en S38, chaque bouton visible est contrôlé à ses bords et en son centre. Le même bouton compte une fois par écran.'},receipt);
}

export function completion() {
  const prior = read(previous).completion;
  const review = read(receipt);
  const sea = measureSea(read(bible), read(manifest), review);
  const hudCoverage = measureHud(review.hud);
  const updates = new Map(sea.rows.map(row => [row.label, row]));
  const rows = compareRows(prior.rows, prior.rows.map(row => {
    if (row.domain !== domain) return row;
    const updated = updates.get(row.label);
    check(updated?.before === row.after, 'État initial différent de PASS22 · '+row.label);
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
    'Les trois contrôles ci-dessous sont suivis séparément. Les travaux partiels restent à terminer.';
  const stable = row => metric(row.domain,{...row, before:row.after},row.source);
  return {...prior, previous:prior.current, current:'PASS23', method, summary, baseline:previous, rows,
    seaTransitions:sea.transitions, history:{...prior.history,source:previous},
    campaignCoverage:stable(prior.campaignCoverage),campaignWalkCoverage:stable(prior.campaignWalkCoverage),
    portraitCoverage:stable(prior.portraitCoverage),audioCoverage:stable(prior.audioCoverage),
    humanCoverage:sea.humanCoverage,effectsCoverage:sea.effectsCoverage,hudCoverage};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
