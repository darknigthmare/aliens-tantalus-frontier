// Keep the V257 inventory and all counts outside the story system comparable.
// Recompute both the route and the stage tables from the playable chapters.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { completionV257, renderCompletionV257 } from './xeno-trials-completion-v257.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V258 as routes,
  XENO_TRIALS_NEW_CHARACTER_ROUTES_V258 as added } from '../src/xeno-trials-character-routes-v258.js';

const count = entries => new Set(entries).size;
const percent = (n,total) => Math.round(1000*n/total)/10;

export function compareRoutes(base, routes, added, revision, name, describe) {
  const byFighter = new Map(routes.map(r=>[r.fighterId,r]));
  const cast = base.cast.map(row=>{
    const file = byFighter.get(row.id);
    return { ...row, previous:!!row.route, route:file?.id ?? null, chapters:file?.chapters.length ?? 0 };
  });
  const breakdown = base.breakdown.map(group=>{
    const n = cast.filter(row=>row.family===group.family && row.route).length;
    return { ...group, previous:group.routes, routes:n, missing:group.total-n, coverage:percent(n,group.total) };
  });
  const visits = new Map(base.arenas.map(row=>[row.id,[]]));
  const ids = new Set();
  if (cast.filter(row=>row.route).length !== routes.length || count(routes.map(r=>r.id))!==routes.length)
    throw Error('Unknown or duplicate route');
  for (const file of routes) {
    file.chapters.forEach((chapter,index)=>{
      if (!chapter.id || ids.has(chapter.id) || !visits.has(chapter.stageId)) throw Error('Invalid chapter '+chapter.id);
      ids.add(chapter.id);
      visits.get(chapter.stageId).push({ route:file.id, fighter:file.label.split(' · ')[0],
        id:chapter.id, position:index+1, title:chapter.title });
    });
  }
  const arenas = base.arenas.map(row=>{
    const entries = visits.get(row.id);
    const first = entries.sort((a,b)=>a.position-b.position)[0] ?? null;
    return { ...row, chapters:entries.length, first, newInRoutes:!row.chapters && !!first };
  });
  const stage = { ...base.stage, previous:base.stage.inRoutes, inRoutes:arenas.filter(a=>a.chapters).length,
    newInRoutes:arenas.filter(a=>a.newInRoutes).length, atStart:arenas.filter(a=>a.first?.position===1).length };
  const fresh = added.flatMap(file=>file.chapters);
  const changes = describe(stage,fresh);
  const requirements = base.bible.requirements.map(r=>({ ...r, change:changes[r.id] ?? null }));
  const priorities = base.bible.priorities.map(p=>({ ...p,
    touched:requirements.filter(r=>r.priority===p.priority && r.change).length }));
  const touched = requirements.filter(r=>r.change).length;
  if (touched !== Object.keys(changes).length) throw Error('Unknown requirement');
  return { ...base, revision, comparison:base.revision, name, cast, breakdown, stage, arenas,
    routes:{ previous:base.routes.total, total:routes.length, chapters:ids.size, newChapters:fresh.length,
      newStages:count(fresh.map(c=>c.stageId)), newOpponents:count(fresh.map(c=>c.opponentId)),
      missing:cast.length-routes.length, coverage:percent(routes.length,cast.length), previousCoverage:base.routes.coverage },
    previousHorde:base.horde, bible:{ ...base.bible, requirements, priorities, touched } };
}

export function completionV258() {
  return compareRoutes(completionV257(),routes,added,258,'Manifeste',(stage,fresh)=>({
    'XT-P0-SAVE':'Les victoires déjà enregistrées alimentent le journal de navette et les visas, y compris après une reprise.',
    'XT-P0-UI':'Le menu Manifeste propose le dossier le plus avancé et permet de trouver un chapitre accessible par lieu.',
    'XT-P1-LORE':'Après Écho, huit signatures contradictoires relient la passerelle, le quai et la navette.',
    'XT-P1-STORIES':added.length+' dossiers bilingues ajoutent '+fresh.length+' combats. Les Synthétiques et les Engineers ont tous un parcours.',
    'XT-P1-ARENAS':stage.newInRoutes+' lieux existants accueillent leur premier chapitre. Les '+stage.total+' arènes figurent dans les parcours.',
    'XT-P3-EXPLORATION':'Un visa par arène remportée. Chaque groupe de quatre dossiers terminés livre une conclusion.',
    'XT-P3-CATALOGUE':'La fiche de chaque lieu indique le chapitre le plus tôt accessible et distingue les nouveaux lieux en parcours.'
  }));
}

export const renderCompletionV258 = renderCompletionV257;

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report = completionV258();
  console.log(process.argv.includes('--html') ? renderCompletionV258(report) : JSON.stringify(report,null,2));
}
