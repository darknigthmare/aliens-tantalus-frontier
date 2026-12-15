import { getXenoTrialsStrikeCoverageV263, measureXenoTrialsStrikeCoverage } from './xeno-trials-strike-v263.js';
import { getXenoTrialsPaintedEntriesV264 } from './xeno-trials-painted-atlas-v264.js';

export { getXenoTrialsStrikeDataV263 } from './xeno-trials-strike-v263.js';

export function getXenoTrialsStrikeCoverageV264(previous = false) {
  return previous ? getXenoTrialsStrikeCoverageV263() : measureXenoTrialsStrikeCoverage(getXenoTrialsPaintedEntriesV264);
}
