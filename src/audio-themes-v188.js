// V188 (bible §38.13) — which loop replaces the mission or hub track, from where the player is. Pure; the loops themselves
// are composed offline by audio-music-v188.js.
export const AUDIO_THEMES_V188 = Object.freeze(['queens', 'synth', 'builders', 'fever', 'bench', 'port', 'asphodele']);
export function missionThemeV188(campaign) {
  const annex = campaign?.annexCampaignV188;
  if (['synth', 'builders', 'fever', 'bench'].includes(annex)) return annex;
  if (campaign?.sideCampaignV188 === 'queens' || /^queens-/.test(campaign?.id || '')) return 'queens';
  if (/^colony-/.test(campaign?.id || '')) return 'port';
  return /^station-|asphodele/.test(`${campaign?.id || ''}`) ? 'asphodele' : null;
}
export const hubThemeV188 = ({ asphodele = false, port = false } = {}) => asphodele ? 'asphodele' : port ? 'port' : null;
