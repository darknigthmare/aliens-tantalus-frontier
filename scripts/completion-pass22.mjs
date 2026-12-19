// Keep the 29 published indicators and the narrower play checks separate.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dashboard, metric } from './completion-pass19.mjs';
import { compareRows, lines } from './completion-pass20.mjs';
import { completion as pass21 } from './completion-pass21.mjs';

const paths = {
  previous: 'docs/development/BIBLES_CONTINUATION_PASS21_20261214.json',
  earth: 'docs/development/alien-earth-v12/PASS22_20261214.json',
  inventory: 'docs/development/alien-earth-v12/inventory.json',
  portrait: 'docs/mer-des-chagrins-20261126/PASS22_20261214.json',
  audio: 'docs/development/AUDIO_PASS22_20261214.json'
};
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const read = path => JSON.parse(bytes(path).toString('utf8'));
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const speakerRooms = new Map([['sylvia','R01'], ['arthur','R04'], ['curly-neverland','R21'], ['boy','R31']]);

export function measureWalks(earth, inventory, prior) {
  const before = prior.campaignDetails.walk;
  const total = prior.campaignCoverage.total;
  const seen = new Set();
  check(before === earth.before.campaignWalkCostumes && total === earth.after.humanCostumes &&
    prior.campaignCoverage.after === earth.after.campaignFieldOutfits &&
    prior.campaignDetails.physical === earth.after.campaignPhysicalOutfits &&
    prior.campaignDetails.transmission === earth.after.campaignTransmissions,
  'Périmètre de terrain incompatible');
  for (const walk of earth.walks) {
    const { costume, room, sheet, task, observedFrameOrder } = walk;
    const objective = inventory.rooms.find(r => r.id === room)?.task;
    const asset = inventory.generatedAssets.find(a => a.id === sheet);
    const deployment = inventory.pass22_20261214.campaignWalks.find(w => w.costume === costume);
    check(!seen.has(costume) && speakerRooms.get(costume) === room && objective?.kind === 'talk' &&
      objective.id === task && deployment?.room === room && deployment.sheet === sheet,
    'Affectation du dialogue incorrecte · ' + costume);
    check(sheet === costume + '-relay' && asset?.kind === 'cycle' && asset.animationFrames === 8 &&
      asset.path === walk.sheetPath && createHash('sha256').update(bytes(asset.path)).digest('hex') === walk.sheetSha256,
    'Planche de marche incorrecte · ' + costume);
    const frames = new Set(observedFrameOrder);
    check(frames.size === asset.animationFrames && [...frames].every(i => Number.isInteger(i) && i >= 0 && i < 8),
      'Les deux sens de marche ne sont pas complets · ' + costume);
    seen.add(costume);
  }
  check(before + seen.size === earth.after.campaignWalkCostumes &&
    seen.size === inventory.pass22_20261214.campaignWalks.length, 'Décompte des marches incompatible');
  return metric('Alien Earth', {
    label:'Marche en campagne', unit:'tenues', before, after:before + seen.size, total,
    scope:'Après les dialogues en R01, R04, R21 et R31. Les 26 tenues incluent les 25 présences physiques et la projection de Yutani.'
  }, paths.earth);
}

// Compare the same five saves, in the same mode, without counting other
// screen sizes, the reduced-motion run or repeated frames as new successes.
export function measurePortrait(receipt) {
  function sample(rows, width, height) {
    const states = new Map();
    for (const {mode, width:w, height:h, save, saveSha256, frame} of rows) {
      if (mode !== 'HYBRID' || w !== width || h !== height) continue;
      const draw = frame.draws[0];
      check(save && !states.has(save) && /^[0-9a-f]{64}$/.test(saveSha256) &&
        frame.draws.length === 1 && draw?.key && draw.edges.length === 4 &&
        draw.edges.every(Number.isFinite) && draw.full === draw.edges.every(edge => edge >= 0) &&
        typeof draw.full === 'boolean',
        'Observation mobile absente ou en double · ' + save);
      states.set(save,{...draw, saveSha256});
    }
    check(states.size === 5, 'Cinq sauvegardes distinctes sont requises');
    return states;
  }
  const before = sample(receipt.before.mobile,390,844);
  const after = sample(receipt.after.mobile,390,844);
  const landscape = sample(receipt.after.mobile,844,390);
  const previousLandscape = sample(receipt.before.mobile,844,390);
  for (const [save, draw] of before) {
    check([after,landscape,previousLandscape].every(index => index.get(save)?.saveSha256 === draw.saveSha256) &&
      after.get(save).key === draw.key &&
      (!previousLandscape.get(save).full || landscape.get(save).full),
    'Cadrages non comparables ou régression en paysage · ' + save);
  }
  const full = states => [...states.values()].filter(d => d.full).length;
  return metric('La Mer des Chagrins', {
    label:'Cadrage en portrait', unit:'vues', before:full(before), after:full(after), total:before.size,
    scope:'Créature entièrement visible à 390 × 844 en mode hybride. À 844 × 390, ' + full(landscape) +
      ' des cinq vues montrent aussi la créature en entier.'
  }, paths.portrait);
}

export function measureAudio(audio) {
  check(audio.total === 12 && audio.before.passed === 11 &&
    audio.before.music === 0.45 && audio.after.music === audio.before.music &&
    audio.before.requestFailures === 1 && audio.before.error === 'net::ERR_ABORTED' &&
    ['pageErrors','requestFailures','httpErrors','playbackFailures'].every(k => audio.after[k] === 0) &&
    Array.isArray(audio.checks) && new Set(audio.checks).size === audio.after.passed &&
    audio.checks.every(label => typeof label === 'string' && label.trim()),
  'Contrôles audio incohérents');
  return metric('Tantalus', {
    label:'Parcours de Maksim', unit:'contrôles', before:audio.before.passed, after:audio.after.passed, total:audio.total,
    scope:'Musique à 45 %. Le parcours vérifie la sortie du hub, le déplacement, le portrait et les requêtes du navigateur.'
  }, paths.audio);
}

export function completion() {
  const prior = read(paths.previous).completion;
  const current = pass21();
  // Reuse the live cross-checks for the same inventory, ledger and costume sets.
  // If the ledger advances, its transitions need a fresh edition boundary.
  const rows = compareRows(prior.rows,current.rows.map(row => {
    if (row.domain === 'La Mer des Chagrins') {
      return {...row, scope:'Dans ce périmètre, '+row.partial+' travaux partiels et '+row.open+' ouverts sur les deux éditions.'};
    }
    if (row.domain === 'Alien Earth' && row.label === 'Animation sur le terrain') {
      return {...row, source:paths.earth, scope:'Un cycle par tenue en relais. La marche en campagne est détaillée dans les contrôles en jeu.'};
    }
    return row;
  }));
  check(rows.every((r,i) => !r.delta && r.partial === prior.rows[i].partial) &&
    current.campaignCoverage.after === prior.campaignCoverage.after, 'Le registre a changé depuis PASS21');
  const campaignWalkCoverage = measureWalks(read(paths.earth),read(paths.inventory),prior);
  const portraitCoverage = measurePortrait(read(paths.portrait));
  const audioCoverage = measureAudio(read(paths.audio));
  const campaignCoverage = metric('Alien Earth', {
    ...prior.campaignCoverage, before:prior.campaignCoverage.after
  },paths.earth);
  const complete = rows.filter(r => r.remaining === 0).length;
  const summary = {previouslyComplete:prior.summary.complete, complete, reached:[], progressed:0, pending:rows.length-complete};
  const method = complete + ' indicateurs sur ' + rows.length + ' à 100 %. Leurs périmètres se recoupent. ' +
    'Les trois contrôles de jeu ci-dessous sont suivis séparément. Les travaux partiels restent dans le solde.';
  return {
    ...prior, previous:prior.current, current:'PASS22', method, summary, baseline:paths.previous, rows,
    campaignCoverage, campaignDetails:{...prior.campaignDetails,walk:campaignWalkCoverage.after},
    campaignWalkCoverage, portraitCoverage, audioCoverage,
    seaTransitions:[], history:{...prior.history,source:paths.previous}
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
