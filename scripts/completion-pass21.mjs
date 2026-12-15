/**
 * npm run --silent stats:bibles -- --json  (or --html)
 * Preserve all 29 denominators. The campaign is a breakdown of field
 * coverage, never an additional target or a second credit for a relay.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { dashboard, metric, seaCoverage } from './completion-pass19.mjs';
import { compareRows, earthDeployment, lines, readReviewedSource } from './completion-pass20.mjs';

const paths = {
  previous: 'docs/development/BIBLES_CONTINUATION_PASS20_20261214.json',
  earth: 'docs/development/alien-earth-v12/PASS21_20261214.json',
  inventory: 'docs/development/alien-earth-v12/inventory.json',
  sea: 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json',
  river: 'dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json',
  outfits: 'docs/development/PLAYER_ENSEMBLES_PASS20_20261214.json'
};
const read = path => JSON.parse(readFileSync(new URL('../'+path, import.meta.url),'utf8'));
const check = (condition, message) => { if (!condition) throw new Error(message); };
const key = row => row.domain+' / '+row.label;

export function campaignDetails(earth, inventory, previous) {
  const game = earthDeployment(earth, inventory);
  const prior = previous.completion.campaignCoverage;
  const onSite = new Set(['wendy','joe','sylvia','arthur','boy','curly-neverland']);
  const archiveRoles = new Map(inventory.pass12_20261213.archivePortraits.map(a => [a.role, a]));
  const rooms = new Map(inventory.rooms.map(r => [r.id,r]));
  const sheets = new Map(inventory.generatedAssets.map(a => [a.id,a]));
  const costumes = new Set(earth.relays.map(a => a.costume));
  check(onSite.size === prior.after && prior.after === earth.before.campaignFieldOutfits &&
    prior.total === game.total && [...onSite].every(id=>costumes.has(id)), 'Départ de campagne incohérent');
  const placed = new Set(onSite);
  const roles = {companion:0, player:0, transmission:0};
  for (const g of earth.guides) {
    const a = archiveRoles.get(g.role);
    const sheet = sheets.get(g.sheet);
    check(a && g.role === g.costume && !placed.has(g.costume) && costumes.has(g.costume),
      'Personnage absent ou doublé · '+g.costume);
    check(a.room === g.room && a.archive === g.archive && rooms.get(g.room)?.task?.id === g.task,
      'Salle, objectif ou archive incorrects · '+g.costume);
    check(g.sheet === g.costume+'-relay' && sheet?.kind === 'cycle' && sheet.animationFrames === 8,
      'Cycle de déplacement absent · '+g.costume);
    const mode = g.role === 'morrow' ? 'player' : g.role === 'yutani' ? 'transmission' : 'companion';
    check(g.mode === mode && g.trigger, 'Mode ou déclencheur incorrect · '+g.costume);
    placed.add(g.costume);
    roles[g.mode]++;
  }
  const physical = placed.size - roles.transmission;
  check(placed.size === game.campaign && physical === earth.campaignPhysicalOutfits &&
    roles.transmission === earth.campaignTransmissions, 'La présence physique et la transmission doivent être distinguées');
  check(earth.campaignWalkCostumes === earth.before.campaignWalkCostumes + earth.guides.length,
    'Le nombre de tenues avec marche diffère du relevé');
  return { ...game, physical, roles, walk:earth.campaignWalkCostumes };
}

export function completion() {
  const previous = read(paths.previous), prev = previous.completion;
  const inventory = read(paths.inventory), earth = read(paths.earth);
  const game = campaignDetails(earth, inventory, previous);
  // PASS21 and PASS22 both refer to the reviewed edition 0.10.19.
  const sea = seaCoverage(readReviewedSource(paths.sea,
    'c784e066e59ac07804d3bebbcc172847e5ba5422129692e8d9633443a9503835'), '0.10.18');
  const river = readReviewedSource(paths.river,
    '2cf1eb9871fa5174c1c2abf3ac2627705f97260d569a56538685457ce5ef0430');
  const wardrobe = read(paths.outfits).history;
  const measurements = new Map(sea.rows.map(r => [key(r),r]));
  check(wardrobe.complete + wardrobe.incomplete === wardrobe.total, 'Total de tenues incohérent');
  const campaign = metric('Alien Earth', {
    label:prev.campaignCoverage.label, unit:prev.campaignCoverage.unit,
    before:prev.campaignCoverage.after, after:game.campaign, total:game.total,
    scope:game.physical+' tenues portées sur place et '+game.roles.transmission+
      ' en transmission animée en salle. Les portraits et les relais facultatifs sont exclus.'
  },paths.earth);
  const current = prev.rows.map(row => {
    if (row.domain === 'La Mer des Chagrins') {
      const next = measurements.get(key(row));
      check(next?.before === row.after, 'Registre antérieur incohérent · '+row.label);
      return next;
    }
    if (row.domain === 'Alien Earth') {
      const counts = {
        'Animation sur le terrain': [game.field, game.total],
        'Tenues avec au moins un cycle PNG': [game.animated, game.total],
        'Portraits animés au terminal': [earth.animatedTerminalPortraits, inventory.pass12_20261213.archivePortraits.length]
      };
      const [after,total] = counts[row.label];
      const scope = row.label === 'Animation sur le terrain'
        ? 'Chaque tenue dispose de son cycle de terrain dans un relais jouable. En campagne, '+campaign.scope
        : row.scope;
      return {...row,after,total,scope,source:paths.earth};
    }
    if (row.domain === 'Fleuve de la douleur' && row.label === 'Fiches avec PNG dédié') {
      return {...row,total:river.records.length,after:river.summary.recordsWithDedicatedPng,source:paths.river};
    }
    if (row.domain === 'Tenues') return {...row,total:wardrobe.total,after:wardrobe.complete,source:paths.outfits};
    return {...row,source:paths.previous};
  });
  const rows = compareRows(prev.rows,current);
  const summary = {
    previouslyComplete:rows.filter(r=>r.before===r.total).length,
    complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(key),
    progressed:rows.filter(r=>r.delta>0).length,
    pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' à 100 %. '+
    summary.progressed+' en progression. Les partiels restent à terminer. Les indicateurs se recoupent. '+
    'En campagne Earth, '+campaign.before+' → '+campaign.after+'/'+campaign.total+' tenues animées. '+campaign.scope;
  return {schema:prev.schema, previous:prev.current,current:'PASS21',method,summary,
    baseline:paths.previous, rows, campaignCoverage:campaign,
    campaignDetails:{physical:game.physical,walk:game.walk,...game.roles},
    seaTransitions:sea.transitions,trials:prev.trials,history:{...prev.history,source:paths.previous},
    inventory:{...prev.inventory,riverSprites:river.summary.pngFiles, fieldRooms:game.rooms,earthPngs:earth.after.totalPngs},
    fidelity:prev.fidelity};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const report=completion();
  if(process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
  else if(process.argv.includes('--html')) console.log(dashboard(report));
  else console.log(lines(report));
}
