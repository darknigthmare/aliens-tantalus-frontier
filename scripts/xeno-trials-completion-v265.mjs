import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildStrikeReportV263 } from './xeno-trials-completion-v263.mjs';
import { completeMotionReport, completionV264, renderCompletionV264 } from './xeno-trials-completion-v264.mjs';
import { XENO_TRIALS_PAINTED_FRAMES_V265 as frames,
  XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V265 as added } from '../src/xeno-trials-painted-atlas-v265.js';
import { getXenoTrialsStrikeCoverageV265 as coverage, getXenoTrialsStrikeDataV263 as timings } from '../src/xeno-trials-strike-v265.js';

export async function completionV265() {
  const base = await completionV264();
  const guards = added.filter(f => f.kind === 'guard').length;
  return completeMotionReport(await buildStrikeReportV263(base, {
    revision:265, name:'Synth', frames, added, coverage, timings,
    changes:{
      'XT-P0-UI':'Dans Commandes, les deux combattants disposent de lecteurs synchronisés.',
      'XT-P0-TRAINING-ADVANCED':'Le Banc libre permet de comparer les deux attaques en boucle, puis de régler une riposte.',
      'XT-P1-MOVESETS':'Les écarts de début de phase active et de fin de récupération sont mesurés en millisecondes.',
      'XT-P1-ASSETS':(added.length-guards)+' poses d’attaque et '+guards+' gardes des synthétiques rejoignent le registre.',
      'XT-P2-REPLAYS':'La comparaison des deux coups laisse la relecture en pause.'
    }
  }));
}

export function renderCompletionV265(report) {
  return renderCompletionV264(report).replace('<h2 id="families">',
    '<p>Dans <strong>Décomposer un coup → Comparer</strong>, choisissez les deux attaques. Les écarts indiquent quel coup devient actif en premier et quel combattant termine sa récupération le plus tôt, pour un départ simultané. La distance et les interruptions peuvent changer l’issue du duel.</p><h2 id="families">');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const report = await completionV265();
  console.log(process.argv.includes('--html') ? renderCompletionV265(report) : JSON.stringify(report,null,2));
}
