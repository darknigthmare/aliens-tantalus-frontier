// Production inventory. Runtime proof for the bracket is exercised separately
// in verify-xeno-trials-tournament-v260 and verify-xeno-trials-tournament-cpu-v260.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { completionV259, renderCompletionV259 } from './xeno-trials-completion-v259.mjs';
import { compareRoutes } from './xeno-trials-completion-v258.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 } from '../src/xeno-trials-character-routes-v259.js';
import { XENO_TRIALS_PAINTED_FRAMES_V260 as frames } from '../src/xeno-trials-painted-atlas-v260.js';
import { createXenoTrialsTournamentSessionV233, getXenoTrialsTournamentBracketV233 } from '../src/xeno-trials-tournament-v233.js';

const full = row => ['select','intro','victory'].every(kind => row.kinds.includes(kind));
function tournament() {
  const profile = { unlocked:['warrior'] }, owner = { ownerId:'inventory' };
  const selection = { playerId:'warrior', playerVariant:null, stageIds:['containment-deck'], seed:260,
    difficulty:'normal', roundsToWin:2, roundSeconds:99, record:false };
  const before = createXenoTrialsTournamentSessionV233(selection, profile, owner);
  const after = createXenoTrialsTournamentSessionV233({ ...selection, nativeBracket:true }, profile, owner);
  const prior = getXenoTrialsTournamentBracketV233(before, profile, owner);
  const nodes = getXenoTrialsTournamentBracketV233(after, profile, owner);
  const rounds = new Set(nodes.map(node=>node.round)).size;
  if (!nodes.length || nodes.length !== prior.length) throw Error('Missing tournament bracket');
  return { entrants:after.entries.length, matches:nodes.length, titlePath:rounds, cpuOnTitlePath:nodes.length-rounds,
    previousNative:prior.filter(node=>node.kind!=='simulation').length,
    native:nodes.filter(node=>node.kind!=='simulation').length, requirement:'XT-P2-TOURNAMENT' };
}
export function completionV260() {
  const base = completionV259();
  const report = compareRoutes(base, XENO_TRIALS_CHARACTER_ROUTES_V259, [], 260, 'Podium', ()=>({
    'XT-P0-SAVE':'Les résultats CPU sont contrôlés et sauvegardés duel par duel. Les anciens tableaux gardent leur tirage.',
    'XT-P0-UI':'Le tableau montre le champion, le finaliste et les rapports de duel en français ou en anglais.',
    'XT-P1-ASSETS':'Deux planches issues des références fournies complètent les poses de présentation de la tenue APE et du Newborn.',
    'XT-P1-AI':'Deux contrôleurs indépendants jouent les duels des autres branches à pas fixe.',
    'XT-P2-TOURNAMENT':'Les sept rencontres passent par le moteur, y compris après élimination. Le parcours du titre comporte trois duels de l’opérateur et quatre entre modèles.'
  }));
  report.tournament = tournament();
  report.stage.previousAtStart = base.stage.atStart;
  for (const arena of report.arenas) arena.newAtStart = false;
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
    group.painted = members.filter(row=>row.drawings).length;
    group.previousSet = base.cast.filter(row=>row.family===group.family && full(row)).length;
    group.completeSet = members.filter(full).length;
  }
  report.previousPainted = base.painted;
  report.painted = { firstRevision:base.painted.firstRevision, lastRevision:260, drawings:frames.length,
    sheets:new Set(frames.map(cell=>cell.path)).size, models:report.cast.filter(row=>row.drawings).length,
    completeSet:report.cast.filter(full).length, byKind:Object.fromEntries([...new Set(frames.map(cell=>cell.kind))]
      .map(kind=>[kind,report.cast.filter(row=>row.kinds.includes(kind)).length])) };
  return report;
}
export const renderCompletionV260 = renderCompletionV259;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report=completionV260();
  console.log(process.argv.includes('--html') ? renderCompletionV260(report) : JSON.stringify(report,null,2));
}
