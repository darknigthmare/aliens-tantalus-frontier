// Nacre-7 §14.4 and §30.1. The pump station and search watch share an
// orbital lock. Their ledgers are separate from V188 field deployments.
import { normalizeWatchPass18, replayWatchPass18, watchLockPass18 } from './nacre-lighthouse-pass18.js';
import { QUEENS_NACRE_WORLD_ID_V188 } from './side-campaign-queens-v188.js';

export const SWELL_PASS19 = Object.freeze([[1,0,-1,1,-1],[-1,1,1,0,-1]].map(Object.freeze));
export const NOTES_PASS19 = Object.freeze([
  { key:'A', day:17, fr:'Les flotteurs sont toujours à leur place. Sous eux, des œufs couvrent maintenant le corail.',
    en:'The floats are where I left them. Below them, eggs now cover the coral.' },
  { key:'B', day:42, fr:'Ce soir deux membres de l’équipe manquent à l’appel. Des secousses agitent leurs filets.',
    en:'Two of the crew are missing tonight. Their nets are twitching.' },
  { key:'C', day:1, fr:'Premier relevé. Chaque bassin porte encore le nom du pêcheur qui l’a construit.',
    en:'First survey. Each pen still bears the name of the fisher who built it.' }
].map(Object.freeze));
export const ORDER_PASS19 = [...NOTES_PASS19].sort((a,b)=>a.day-b.day).map(n=>n.key).join('');
export const SFX_PASS19 = Object.freeze({
  pump:'step-water', cool:'airlock-depressurize', lift:'lift-depart', landed:'lift-arrive',
  rescue:'container-knock', note:'tracker-pulse', blocked:'door-locked', filed:'door-open',
  undo:'ui', contact:'tracker-near', bell:'tracker-far', throttle:'step-grating'
});

export function buoyCountPass19(save) {
  const report = normalizeWatchPass18(save?.nacreWatchPass18).report;
  return report ? replayWatchPass18(report.trace).records.length : 0;
}

export const emptyPoolsPass19 = () => ({ schema:19, revision:0, trace:'', report:null, quiet:false, still:false });
export const poolLockPass19 = watchLockPass18;
const controls = Object.freeze({ L:-1, H:0, T:1 });
const choices = ['quay','logs'];
// A reading is a displacement from the centre mark, including the next wave.
export function tensionPass19(run) {
  return SWELL_PASS19[run.rescued]?.[run.lift] ?? 0;
}

function step(run,op) {
  if (run.phase === 'pump') {
    if (op === 'C') {
      if (!run.heat) return 'cold';
      run.heat = 0;
      return '';
    }
    if (op !== 'A' && op !== 'B') return 'control';
    const i = op === 'A' ? 0 : 1;
    if (run.heat === 2) return 'hot';
    if (run.levels[i] <= (run.rescued < 2 ? 4 : 0)) return 'bottom';
    if (run.levels[i] < run.levels[1-i]) return 'tilt';
    run.levels[i] -= 2; run.heat++;
    if (run.levels.every(n => n===4) && !run.rescued) run.phase = 'net';
    if (run.levels.every(n => !n)) run.phase = 'lab';
    return '';
  }
  if (run.phase === 'net') {
    if (run.lift === 5) {
      if (op !== 'E') return 'secure';
      run.rescued++; run.lift = 0;
      if (run.rescued === 2) { run.phase='pump'; run.heat=0; }
      return '';
    }
    if (!Object.hasOwn(controls,op)) return 'control';
    const deviation = tensionPass19(run) + controls[op];
    if (deviation) return deviation > 0 ? 'tight' : 'slack';
    run.lift++;
    return '';
  }
  if (run.phase === 'lab') {
    if (op !== ORDER_PASS19[run.notes]) return 'order';
    if (++run.notes === ORDER_PASS19.length) run.phase = 'file';
    return '';
  }
  return 'closed';
}

export function replayPoolsPass19(trace) {
  if (typeof trace !== 'string' || trace.length > 31) return null;
  const run = { phase:'pump', levels:[8,8], heat:0, rescued:0, lift:0, notes:0 };
  for (const op of trace) if (step(run,op)) return null;
  return run;
}

export function normalizePoolsPass19(source) {
  const s = emptyPoolsPass19();
  if (source?.schema !== 19) return s;
  if (Number.isSafeInteger(source.revision) && source.revision>=0 && source.revision<=1e9)
    s.revision = source.revision;
  if (replayPoolsPass19(source.trace)) s.trace = source.trace;
  const report = source.report;
  if (choices.includes(report?.choice) && replayPoolsPass19(report.trace)?.phase==='file')
    s.report = { choice:report.choice, trace:report.trace };
  s.quiet = source.quiet === true;
  s.still = source.still === true;
  return s;
}

function sound(run,op) {
  if (run.phase==='net') return op==='E' ? 'rescue' : run.lift===4 ? 'landed' : 'lift';
  if (run.phase==='pump') return op==='C' ? 'cool' : 'pump';
  return 'note';
}

// Do not trust precalculated outcomes or a stale key event after a reload.
// The caller writes one complete patch before playing its positive feedback.
export function stepPoolsPass19(save,revision,op) {
  if (poolLockPass19(save)) return { error:'locked' };
  const s=normalizePoolsPass19(save.nacrePoolsPass19);
  if (revision!==s.revision || revision>=1e9) return { error:'stale' };
  const patch={ nacrePoolsPass19:s }, run=replayPoolsPass19(s.trace);
  let cue='';
  if (op==='quiet' || op==='still') s[op]=!s[op];
  else if (op==='undo') {
    if (!s.trace) return { error:'empty' };
    s.trace=s.trace.slice(0,-1); cue='undo';
  } else if (choices.includes(op) || op==='return') {
    if (run.phase!=='file' || Boolean(s.report)!==(op==='return')) return { error:'closed' };
    if (!s.report) {
      s.report={trace:s.trace,choice:op};
      const galaxy=patch.galaxy=structuredClone(save.galaxy), site=galaxy.worldState[QUEENS_NACRE_WORLD_ID_V188];
      site.population=Math.min(999999999,site.population+run.rescued);
      if (op==='logs') galaxy.resources.research=Math.min(999999999,galaxy.resources.research+8);
      else site.stability=Math.min(100,site.stability+5);
    }
    s.trace=''; cue='filed';
  } else {
    if (typeof op!=='string' || op.length!==1) return { error:'control' };
    cue=sound(run,op);
    const error=step(run,op);
    if (error) return { error };
    s.trace+=op;
  }
  s.revision++;
  return { patch, cue:cue && !s.quiet ? SFX_PASS19[cue] : null };
}
