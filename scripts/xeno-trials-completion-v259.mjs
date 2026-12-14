import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { completionV258, compareRoutes, renderCompletionV258 } from './xeno-trials-completion-v258.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes,
  XENO_TRIALS_NEW_CHARACTER_ROUTES_V259 as added } from '../src/xeno-trials-character-routes-v259.js';

export function completionV259() {
  const prior = completionV258();
  const report = compareRoutes(prior,routes,added,259,'Relais',(stage,fresh)=>({
    'XT-P0-SAVE':'Les prérequis des quatre lignes sont recalculés à partir des chapitres gagnés, y compris après export et reprise.',
    'XT-P0-UI':'La recherche par lieu, combattant et chapitre ouvert se combine avec les filtres de progression.',
    'XT-P1-LORE':'Après le départ de la navette, les sœurs enquêtent sur huit votes encore portés au registre.',
    'XT-P1-STORIES':added.length+' parcours et '+fresh.length+' chapitres bilingues complètent la famille des xénomorphes.',
    'XT-P1-ARENAS':(stage.atStart-prior.stage.atStart)+' arènes supplémentaires sont accessibles au premier chapitre.',
    'XT-P3-EXPLORATION':'La commande Prochain visa manquant évite de revisiter les arènes remportées.',
    'XT-P3-CATALOGUE':'Le guide de chaque lieu indique où gagner le premier visa et repère les nouvelles ouvertures.'
  }));
  const available = new Set(prior.arenas.filter(a=>a.first?.position===1).map(a=>a.id));
  report.stage.previousAtStart=available.size;
  for (const a of report.arenas) a.newAtStart=!available.has(a.id) && a.first?.position===1;
  return report;
}

export const renderCompletionV259 = renderCompletionV258;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const report=completionV259();
  console.log(process.argv.includes('--html') ? renderCompletionV259(report) : JSON.stringify(report,null,2));
}
