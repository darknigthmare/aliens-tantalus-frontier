import { getXenoTrialsStrikeCoverageV264 } from './xeno-trials-strike-v264.js';
import { measureXenoTrialsStrikeCoverage } from './xeno-trials-strike-v263.js';
import { getXenoTrialsPaintedEntriesV265 } from './xeno-trials-painted-atlas-v265.js';

export { getXenoTrialsStrikeDataV263 } from './xeno-trials-strike-v263.js';

export function getXenoTrialsStrikeCoverageV265(previous = false) {
  return previous ? getXenoTrialsStrikeCoverageV264() : measureXenoTrialsStrikeCoverage(getXenoTrialsPaintedEntriesV265);
}
