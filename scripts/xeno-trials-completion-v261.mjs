// Source inventory. The game and duel tests exercise actual playback and co-op.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { completionV260, renderCompletionV260 } from './xeno-trials-completion-v260.mjs';
import { horde as measureHorde } from './xeno-trials-completion-v257.mjs';
import { compareRoutes } from './xeno-trials-completion-v258.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes } from '../src/xeno-trials-character-routes-v259.js';
import { XENO_TRIALS_FIGHTERS_V96 as roster } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PRESENTATION_PLATES_V230 as legacy } from '../src/xeno-trials-presentation-art-v230.js';
import { getXenoTrialsReferencedPresentationPlateV231 as referenced } from '../src/xeno-trials-research-art-v231.js';
import { getXenoTrialsPaintedPresentationV260 as before } from '../src/xeno-trials-painted-atlas-v260.js';
import { XENO_TRIALS_PAINTED_FRAMES_V261 as frames, getXenoTrialsPaintedPresentationV261 as current } from '../src/xeno-trials-painted-atlas-v261.js';
import { XENO_TRIALS_HORDE_BOARD_V257 as board, XENO_TRIALS_HORDE_PROTOCOLS_V186 as regular } from '../src/xeno-trials-horde-v180.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 as previousCoop } from '../src/xeno-trials-coop-v235.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V261 as coop, XENO_TRIALS_COOP_MINIGAMES_V261 as games } from '../src/xeno-trials-coop-v261.js';

const series = ['select','intro','victory'];
const full = row => series.every(kind => row.kinds.includes(kind));
const distinct = rows => new Set(rows).size;
const key = plate => JSON.stringify([plate.path, plate.sourceRect]);

// Mirror the presentation resolver with an explicit revision for each comparison.
// In particular, the early Warrior and AVPR plates do not all live in the atlas.
function presentations(lookup) {
  const entries = roster.flatMap(({id, variants}) => (variants.length ? variants : [null]).map(variant => {
    const plates = series.map(kind => lookup(kind,id,variant) || referenced(kind,id,variant)
      || legacy.find(row=>row.kind===kind && row.fighterId===id && row.variant===variant)).filter(Boolean);
    if (plates.some(p=>p.fighterId!==id || p.variant!==variant) || distinct(plates.map(key))!==plates.length)
      throw Error('Invalid presentation for '+id);
    return { id, variant, kinds:plates.map(p=>p.kind) };
  }));
  return { variants:entries.length, started:entries.filter(row=>row.kinds.length).length,
    completeSet:entries.filter(full).length, models:distinct(entries.filter(full).map(row=>row.id)),
    slots:entries.reduce((n,row)=>n+row.kinds.length,0),
    byKind:Object.fromEntries(series.map(kind=>[kind,entries.filter(row=>row.kinds.includes(kind)).length])),
    entries:entries.filter(row=>row.kinds.length) };
}

function measurePainted(report, base) {
  if (distinct(frames.map(key)) !== frames.length) throw Error('Duplicate atlas crop');
  const art = new Map(report.cast.map(row=>[row.id,[]]));
  for (const frame of frames) art.get(frame.fighterId).push(frame);
  for (const row of report.cast) {
    const cells = art.get(row.id);
    row.drawings = cells.length;
    row.kinds = [...new Set(cells.map(c=>c.kind))];
  }
  for (const group of report.breakdown) {
    const members = report.cast.filter(row=>row.family===group.family);
    group.previousPainted = group.painted;
    group.previousSet = group.completeSet;
    group.painted = members.filter(row=>row.drawings).length;
    group.completeSet = members.filter(full).length;
  }
  report.previousPainted = base.painted;
  report.painted = { firstRevision:base.painted.firstRevision, lastRevision:261, drawings:frames.length,
    sheets:distinct(frames.map(cell=>cell.path)), models:report.cast.filter(row=>row.drawings).length,
    completeSet:report.cast.filter(full).length, byKind:Object.fromEntries([...new Set(frames.map(cell=>cell.kind))]
      .map(kind=>[kind,report.cast.filter(row=>row.kinds.includes(kind)).length])) };
  report.previousPresentation = presentations(before);
  report.presentation = presentations(current);
  report.presentation.additions = report.presentation.entries.flatMap(row => {
    const old = report.previousPresentation.entries.find(p=>p.id===row.id && p.variant===row.variant);
    const added = row.kinds.filter(kind=>!old?.kinds.includes(kind));
    return added.length ? [{ id:row.id, variant:row.variant, previous:old?.kinds ?? [], added }] : [];
  });
}

// Measure eligibility against the solo board so omitting a co-op entry cannot
// silently shrink the target for its coverage percentage.
const regularIds = new Set(regular.map(row=>row.id));
const gameIds = new Set(board.filter(row=>!regularIds.has(row.id)).map(row=>row.id));
function cooperation(list) {
  if (distinct(list.map(p=>p.id))!==list.length || list.some(p=>!board.some(row=>row.id===p.id)))
    throw Error('Unknown or duplicate cooperative protocol');
  return { ...measureHorde(list), minigames:list.filter(p=>gameIds.has(p.id)).length };
}

export function completionV261() {
  const base = completionV260();
  const report = compareRoutes(base, routes, [], 261, 'Encore', ()=>({
    'XT-P0-SAVE':'Les mini-jeux coopératifs peuvent reprendre avec les deux commandes du profil propriétaire.',
    'XT-P0-UI':'Le menu coopératif bilingue affiche le décor, les vagues et les règles du protocole choisi.',
    'XT-P1-ASSETS':'Sept dessins sur cinq planches complètent les trios de présentation déjà commencés.',
    'XT-P2-HORDE':'Les vagues existantes des mini-jeux, y compris une finale avec boss, sont disponibles en duo.',
    'XT-P2-COOP':'Les deux opérateurs peuvent choisir les '+board.length+' protocoles de horde libre. Les missions Arbiter restent séparées.',
    'XT-P2-REPLAYS':'Les relectures en duo prennent en charge les commandes des deux joueurs dans les nouveaux protocoles.'
  }));
  report.tournament = { ...base.tournament, previousNative:base.tournament.native, nativeSince:260 };
  report.stage.previousAtStart = base.stage.atStart;
  for (const arena of report.arenas) arena.newAtStart = false;
  report.minigameCount = gameIds.size;
  report.previousCoop = cooperation(previousCoop);
  report.coop = cooperation(coop);
  report.coopMinigames = [
    ['Mini-jeux classiques',games.filter(p=>!p.echoV257 && !p.beatsV256)],
    ['Cadence',games.filter(p=>p.beatsV256)],
    ['Écho',games.filter(p=>p.echoV257)]
  ].map(([label,rows])=>({ label, ...cooperation(rows) }));
  measurePainted(report,base);
  return report;
}

export const renderCompletionV261 = renderCompletionV260;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report = completionV261();
  console.log(process.argv.includes('--html') ? renderCompletionV261(report) : JSON.stringify(report,null,2));
}
