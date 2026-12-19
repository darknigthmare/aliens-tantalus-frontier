// M-06 and M-28 take the existing 'mission' and 'archives' slots.
// Extend the registry without changing precedence for the older scenes.
export const NEW_MUSIC_SLOTS_PASS12 = Object.freeze([
  'inquiry', 'contact', 'convoy', 'colony', 'siege', 'asphodel', 'cassius', 'orbital',
  'depot', 'relay', 'freight', 'survivors', 'deep', 'queens', 'synthetics', 'choir',
  'builders', 'sleeper', 'fever', 'company', 'titan', 'legacy', 'hearing', 'reserve'
]);
const finales = new Set(['relay', 'freight', 'survivors']);
const single = new Set([...finales, 'depot', 'choir', 'sleeper', 'titan', 'hearing']);
export function singlePlayPass12(scene, source) {
  return single.has(scene) && source.path === '/assets/audio/music/' + scene + '.webm';
}
export function fallbackPass12(scene) {
  if (!NEW_MUSIC_SLOTS_PASS12.includes(scene)) return null;
  if (['orbital', 'colony'].includes(scene)) return 'hub';
  return finales.has(scene) || ['inquiry', 'hearing'].includes(scene) ? 'menu' : 'mission';
}

const endings = new Map([
  ['cin-90-relay', 'relay'], ['cin-90-freight', 'freight'], ['cin-90-living', 'survivors']
]);
export function cinematicScorePass12(id, original) {
  if (id === 'cin-60') return 'convoy';
  return endings.get(id) || original;
}
export function tableScorePass12(view, fallback, score) {
  // Keep the branch playing when the short final shot closes on the table.
  return ['command', 'operations'].includes(view) && finales.has(score) ? score : fallback;
}

const campaigns = new Map([
  ['special-black-cocoon', 'contact'], ['special-c12-horde', 'contact'],
  ['special-apc-convoy', 'convoy'], ['act5-last-run', 'convoy'],
  ['act5-port-walls', 'siege'], ['act5-depot-queen', 'depot'],
  ['station-a-cassius', 'cassius'], ['orig-asphodele-2', 'orbital'],
  ['special-black-abyss-v131', 'deep'], ['queens-2-4-aire', 'queens'],
  ['special-queen-mother-v131', 'queens'], ['special-broodstorm-v131', 'queens'],
  ['special-jeri-v131', 'synthetics'], ['special-eloise-v131', 'choir'],
  ['special-pangaea-v131', 'builders'], ['special-z110-v131', 'company'],
  ['special-titan-v131', 'company'], ['special-alien3-fiorina-161', 'legacy'],
  ['special-nostromo-v131', 'legacy'], ['active-gateway-1', 'hearing']
]);
export function missionScorePass12(operation, mood = 'mission') {
  if (!operation) return mood;
  const id = typeof operation.campaignId === 'string' ? operation.campaignId : '';
  const worldId = operation.worldId;
  if (mood === 'boss') {
    if (id === 'special-pangaea-v131') return 'sleeper';
    if (id === 'special-titan-v131') return 'titan';
    if (id.startsWith('queens-') || id === 'special-black-abyss-v131') return 'queens';
  }
  if (campaigns.has(id)) return campaigns.get(id);
  if (id.startsWith('station-')) return 'asphodel';
  if (id.startsWith('colony-')) return mood === 'boss' || mood === 'alert' ? 'contact' : 'colony';
  if (id.startsWith('avp-hunt-') || worldId === 'world-25-lv-742') return 'reserve';
  if (worldId === 'world-31-nacre-7') return 'deep';
  if (worldId === 'world-30-sable-meridian') return 'synthetics';
  if (worldId === 'world-29-pallas-rift') return 'fever';
  if (worldId === 'world-26-mire-9' || worldId === 'world-32-khepri-forge') return 'company';
  if (id.startsWith('legacy-') || (id.endsWith('-mire') &&
    ['world-01-acheron-lv-426', 'world-03-fiorina-161', 'world-04-sevastopol'].includes(worldId))) return 'legacy';
  if (worldId === 'world-05-lethe' && (mood === 'boss' || mood === 'alert')) return 'contact';
  return mood;
}

// Dedicated missions emit different events from the standard tension manager.
export function eventScorePass12(operation, event, current, bossSpotted) {
  // A legacy checkpoint identifies the completed stage. Closing the vent
  // starts the reef encounter and clearing the encounter restores the dive.
  if (event.type === 'checkpoint' && operation?.campaignId === 'special-black-abyss-v131') {
    if (event.checkpoint === 'legacy-abyss-vent') return 'queens';
    if (event.checkpoint === 'legacy-abyss-boss') return 'deep';
  }
  const ecosystem = event.type === 'ecosystem-radio-v131';
  if (bossSpotted || event.type === 'mecha-boss-warning-v131' || (ecosystem && event.id?.startsWith('phase-')))
    return missionScorePass12(operation, 'boss');
  if (event.type === 'boss-defeated' || event.type === 'mecha-boss-defeated-v131' ||
    event.type === 'mission-restarted' || (ecosystem && event.id === 'boss-defeated')) return missionScorePass12(operation);
  if (event.type !== 'tension-phase-v188' || ['titan', 'sleeper', 'queens'].includes(current)) return null;
  return missionScorePass12(operation, event.phase === 'peak' ? 'alert'
    : event.phase === 'relax' || event.register === 'horror' ? 'calm' : 'mission');
}
