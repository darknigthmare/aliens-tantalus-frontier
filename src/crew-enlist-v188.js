// V188 — a recruit joins Echo-9: the member record built from a V85 dossier. Shared by the paid recruitment
// (save.js) and by the recruit quests of bible §8.3 (ship-life-quests-v188.js). Mutates the candidate save.
import { APTITUDE_DEFINITIONS_V85, createRecruitmentV85 } from './crew-recruitment-v85.js';

export const MAX_RECRUITS_V188 = 64;
export function enlistRecruitV188(save, profile) {
  const member = {
    id: profile.id, name: profile.name, callsign: profile.callsign, status: 'active', health: 100,
    stress: 0, fatigue: 0, loyalty: 50, missions: 0, kills: 0, injuries: [],
    recruitV85: structuredClone(profile), trainingV85: Object.fromEntries(APTITUDE_DEFINITIONS_V85.map(({ id }) => [id, 0])),
    gearV85: structuredClone(profile.gear), serviceHistoryV85: [], relationsV85: [], lastServiceOperationSerialV85: 0
  };
  save.crew.push(member);
  return member;
}

/** The dossiers of the first pool (serials 1-4: Mara Voss, Nadia Bensaïd, Jonas Reed, Jun Seo), always the same four people. */
export const firstPoolProfileV188 = (save, serial) => createRecruitmentV85(save?.recruitmentV85?.seed).candidates[serial - 1] || null;
export const recruitAboardV188 = (save, serial) => {
  const id = firstPoolProfileV188(save, serial)?.id;
  return Boolean(id && Array.isArray(save?.crew) && save.crew.some(member => member?.id === id));
};
export const recruitBerthFreeV188 = save => (Array.isArray(save?.crew) ? save.crew : []).filter(member => member?.recruitV85).length < MAX_RECRUITS_V188;
/** Joins without the 600 credits: the quest is the price. Returns the member, or null when already aboard or no berth. */
export function enlistFirstPoolRecruitV188(save, serial) {
  const profile = firstPoolProfileV188(save, serial);
  if (!profile || !Array.isArray(save.crew) || recruitAboardV188(save, serial) || !recruitBerthFreeV188(save)) return null;
  if (Array.isArray(save.recruitmentV85?.candidates)) save.recruitmentV85 = { ...save.recruitmentV85, candidates: save.recruitmentV85.candidates.filter(entry => entry?.id !== profile.id) };
  return enlistRecruitV188(save, profile);
}
