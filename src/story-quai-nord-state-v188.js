// V188 — campaign combat lot C: save state of the added main mission « Le quai nord » (story-quai-nord-v188.js).
// Pure, no imports: `story-campaign-v188.js` keeps it under `storyCampaignV188.quaiNordV188`, an additive field
// older saves simply do not have.
export const STORY_QUAI_NORD_MAX_SURVIVORS_V188 = 4;
/** `storyCampaignV188.quaiNordV188`: present only once the mission succeeded (older saves never have it). */
export function normalizeStoryQuaiNordV188(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const survivors = Math.floor(Number(raw.survivors));
  return Number.isFinite(survivors) ? { survivors: Math.max(0, Math.min(STORY_QUAI_NORD_MAX_SURVIVORS_V188, survivors)) } : null;
}
