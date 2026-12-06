// V188 — Act IV « Cocon noir »: what the lower gallery of the depot shows (owner decision Q-IF-3, 2026-12-05;
// bible §5.5). Three exhibits stand on the continuous tunnel between the player's cocoon and the relay:
//   - the QZ17-series refrigerated cradles, empty;
//   - human cocoons carrying Port-Méridien and QZ-18 badges (the « COCON HUMAIN » label of hive-missions-v131);
//   - the recorder fixed to the cradles, signed by Asphodèle station (the delivery orders came from there).
// Each one is examined with E (one short line, FR/EN). The QZ17 dossier piece « Berceaux et cocons du dépôt » is held
// once the three are examined — no longer by the mission's completion alone. A save that completed Act IV before
// this rule (no `depotRevealV188` record) keeps the piece. Lines and placement [PROPOSÉ]; every picture is a Canvas
// primitive behind a named slot (`act4-depot-*`), no image generated.
// Pure module: no engine, no DOM.

const t = (fr, en) => Object.freeze({ fr, en });

/** The three exhibits; `at` is the x on the depot's continuous lower tunnel (black-cocoon-runtime-v121: x 500-3630). */
export const DEPOT_EXHIBITS_V188 = Object.freeze([
  Object.freeze({ id: 'qz17-cradles', slot: 'act4-depot-qz17-cradles', at: 1650, w: 150, h: 70,
    prompt: t('E · EXAMINER LES BERCEAUX QZ17', 'E · EXAMINE THE QZ17 CRADLES'),
    text: t('Berceaux réfrigérés de la série QZ17, vides. Les fixations sont à la taille de ce qu’ils transportaient : des œufs, pas des échantillons.',
      'QZ17-series refrigerated cradles, empty. The restraints are sized for what they carried: eggs, not samples.') }),
  Object.freeze({ id: 'asphodele-recorder', slot: 'act4-depot-asphodele-recorder', at: 1790, w: 34, h: 26,
    prompt: t('E · EXAMINER L’ENREGISTREUR', 'E · EXAMINE THE RECORDER'),
    text: t('Un enregistreur fixé aux berceaux. Signature : station Asphodèle. Les ordres de livraison venaient de là.',
      'A recorder fixed to the cradles. Signature: Asphodèle station. The delivery orders came from there.') }),
  Object.freeze({ id: 'human-cocoons', slot: 'act4-depot-human-cocoons', at: 2420, w: 190, h: 120,
    prompt: t('E · EXAMINER LES COCONS HUMAINS', 'E · EXAMINE THE HUMAN COCOONS'),
    text: t('Des cocons humains dans la résine. Badges : Port-Méridien, QZ-18. Les disparus de la colonie n’ont jamais quitté Cocyte.',
      'Human cocoons in the resin. Badges: Port-Méridien, QZ-18. The colony’s missing never left Cocyte.') })
]);
export const DEPOT_EXHIBIT_IDS_V188 = Object.freeze(DEPOT_EXHIBITS_V188.map(entry => entry.id));
/** Reach of an exhibit (px, 1 m = 51 px): about 1.4 m either side of its centre, on the tunnel floor. */
export const DEPOT_EXHIBIT_REACH_V188 = 70;
export const DEPOT_REVEAL_LINE_V188 = t('Le dépôt n’expédiait pas : il élevait. Pièce ajoutée au dossier QZ17 : « Berceaux et cocons du dépôt ».',
  'The depot did not ship: it bred. Piece added to the QZ17 file: “Depot cradles and cocoons”.');
export const DEPOT_EXHIBIT_SOURCES_V188 = 'Bible §5.5 (adaptation du projet : berceaux QZ17, cocons humains badgés, enregistreur signé Asphodèle). Documenté dans la franchise : cocons humains dans la résine, hôtes vivants (Aliens, 1986, colonie de Hadley’s Hope). Disposition et répliques [PROPOSÉ] ; images en primitives Canvas à produire.';

/** Additive save record `storyCampaignV188.depotRevealV188`: `{ examined: [ids] }`, or null when absent/invalid. */
export function normalizeDepotRevealV188(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const examined = Array.isArray(raw.examined) ? raw.examined : [];
  return { examined: DEPOT_EXHIBIT_IDS_V188.filter(id => examined.includes(id)) };
}
const completedAct4 = save => Array.isArray(save?.galaxy?.completedCampaignIds) && save.galaxy.completedCampaignIds.includes('special-black-cocoon');
/** Whether the piece is held: all three examined; a save without the record that completed Act IV keeps it (legacy). */
export function depotRevealHeldV188(save) {
  const reveal = normalizeDepotRevealV188(save?.storyCampaignV188?.depotRevealV188);
  if (!reveal) return completedAct4(save);
  return reveal.examined.length === DEPOT_EXHIBIT_IDS_V188.length;
}
/** At the start of Act IV: opens the record (empty) unless the save completed Act IV before. Mutates; true if changed. */
export function openDepotRevealV188(save) {
  if (!save || typeof save !== 'object') return false;
  const story = save.storyCampaignV188 && typeof save.storyCampaignV188 === 'object' ? save.storyCampaignV188 : null;
  if (!story || normalizeDepotRevealV188(story.depotRevealV188) || completedAct4(save)) return false;
  story.depotRevealV188 = { examined: [] };
  return true;
}
/** One exhibit examined. Mutates the candidate save; true when it changed. */
export function markDepotExhibitExaminedV188(save, id) {
  if (!save || !DEPOT_EXHIBIT_IDS_V188.includes(id)) return false;
  if (!save.storyCampaignV188 || typeof save.storyCampaignV188 !== 'object') return false;
  const reveal = normalizeDepotRevealV188(save.storyCampaignV188.depotRevealV188) || { examined: [] };
  if (reveal.examined.includes(id)) { save.storyCampaignV188.depotRevealV188 = reveal; return false; }
  save.storyCampaignV188.depotRevealV188 = { examined: DEPOT_EXHIBIT_IDS_V188.filter(entry => entry === id || reveal.examined.includes(entry)) };
  return true;
}
/** World placement on the tunnel (y of its walking surface); exhibits outside it are left out. */
export function placeDepotExhibitsV188(tunnel, examined = []) {
  if (!tunnel || !Number.isFinite(tunnel.x) || !Number.isFinite(tunnel.y)) return [];
  const seen = Array.isArray(examined) ? examined : [];
  return DEPOT_EXHIBITS_V188.filter(entry => entry.at - entry.w / 2 >= tunnel.x && entry.at + entry.w / 2 <= tunnel.x + tunnel.w)
    .map(entry => ({ id: entry.id, slot: entry.slot, x: entry.at, groundY: tunnel.y, w: entry.w, h: entry.h, examined: seen.includes(entry.id) }));
}

/** Draws one exhibit (world coordinates, feet at groundY). Canvas primitives only; returns false without a context. */
export function drawDepotExhibitV188(ctx, exhibit, { time = 0, english = false, highlight = false } = {}) {
  if (!ctx?.save || !exhibit) return false;
  const { x, groundY: y, w, h } = exhibit;
  ctx.save();
  try {
    if (exhibit.id === 'qz17-cradles') {
      for (const dx of [-w / 2, -w / 2 + 78]) { // two cradles, lids forced open, frost
        ctx.fillStyle = '#2b3338'; ctx.fillRect(x + dx, y - 44, 72, 44); ctx.fillStyle = '#11171a'; ctx.fillRect(x + dx + 6, y - 38, 60, 30);
        ctx.fillStyle = '#3a454b'; ctx.save(); ctx.translate(x + dx + 72, y - 44); ctx.rotate(-.9); ctx.fillRect(0, -6, 60, 6); ctx.restore();
        ctx.strokeStyle = '#7d8a90'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + dx + 16 + k * 18, y - 38); ctx.lineTo(x + dx + 22 + k * 18, y - 14); ctx.stroke(); } // torn straps
        ctx.fillStyle = 'rgba(200,230,240,.25)'; ctx.fillRect(x + dx, y - 46, 72, 3);
      }
      ctx.fillStyle = '#d8c27a'; ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillText('QZ17', x - w / 2 + 36, y - 22);
    } else if (exhibit.id === 'asphodele-recorder') {
      ctx.fillStyle = '#1a1f22'; ctx.fillRect(x - w / 2, y - 44 - h, w, h); ctx.fillStyle = '#3c474c'; ctx.fillRect(x - w / 2 + 3, y - 41 - h, w - 6, 8);
      const blink = Math.floor(time * 2) % 2 ? 1 : .35; ctx.fillStyle = `rgba(233,90,70,${exhibit.examined ? .4 : blink})`; ctx.fillRect(x + w / 2 - 9, y - 30 - h + 8, 5, 5);
      ctx.fillStyle = '#c8d0c8'; ctx.font = '700 7px monospace'; ctx.textAlign = 'center'; ctx.fillText('ASPH.', x - 2, y - 44 - 6);
    } else if (exhibit.id === 'human-cocoons') {
      ctx.fillStyle = '#141615'; ctx.fillRect(x - w / 2, y - h - 20, w, 22); // resin bridging the gallery ceiling
      for (let i = 0; i < 3; i++) { const cx = x - w / 2 + 34 + i * 62; // three upright cocoons
        ctx.fillStyle = '#1f2421'; ctx.beginPath(); ctx.ellipse(cx, y - h / 2, 24, h / 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#323a34'; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 8, y - h); ctx.quadraticCurveTo(cx + k * 12, y - h / 2, cx + k * 6, y); ctx.stroke(); }
        ctx.fillStyle = i === 1 ? '#c9b45a' : '#8fb0c0'; ctx.fillRect(cx - 7, y - h / 2 - 6, 14, 9); // the badge
        ctx.fillStyle = '#1a1406'; ctx.font = '700 5px monospace'; ctx.textAlign = 'center'; ctx.fillText(i === 1 ? 'QZ-18' : 'P-M', cx, y - h / 2);
      }
    }
    if (highlight || !exhibit.examined) {
      ctx.strokeStyle = exhibit.examined ? 'rgba(95,209,139,.6)' : 'rgba(233,208,122,.55)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
      ctx.strokeRect(x - w / 2 - 6, y - (exhibit.id === 'asphodele-recorder' ? 44 + h : h + 20) - 6, w + 12, (exhibit.id === 'asphodele-recorder' ? 44 + h : h + 20) + 6);
      ctx.setLineDash([]);
    }
    if (exhibit.examined) { ctx.fillStyle = '#5fd18b'; ctx.font = '700 9px monospace'; ctx.textAlign = 'center'; ctx.fillText(english ? 'EXAMINED' : 'EXAMINÉ', x, y + 14); }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}
