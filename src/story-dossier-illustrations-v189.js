import { storyDossierV188 } from './story-dossier-v188.js';
import { drawContentGapEvidenceV188 } from './content-gap-slots-v188.js';

const text = (fr, en) => Object.freeze({ fr, en });
// These six sources illustrate the five pieces left outside the V188 registry.
// They never grant evidence or replace the authoritative acquired-piece text.
export const STORY_DOSSIER_ILLUSTRATIONS_V189 = Object.freeze([
  Object.freeze({ id: 'pda-email', path: '/assets/story/qz17-v189/pda-email.png', width: 1536, height: 1024,
    alt: text('PDA à écran vert fissuré et terminal de courriel à clavier ouvert, côte à côte sur un établi de chargement.',
      'Cracked green-screen PDA and open keyboard email terminal side by side on a loading desk.') }),
  Object.freeze({ id: 'seal-fragment', path: '/assets/content/v188/seal-fragment.png', width: 1891, height: 831,
    alt: text('Fragment du sceau récupéré par la voie de quarantaine ; reconstitution de l’objet du dossier.',
      'Seal fragment recovered through the quarantine route; reconstruction of the dossier object.') }),
  Object.freeze({ id: 'opened-cradle', path: '/assets/biological/v188/qz17-cradle-breached.png', width: 1536, height: 1024,
    alt: text('Berceau de transport ouvert découvert par la voie de maintenance ; aucun contenu supplémentaire n’est établi.',
      'Opened transport cradle found through the maintenance route; no additional contents are established.') }),
  Object.freeze({ id: 'cassius-orders', path: '/assets/content/v188/cassius-core.png', width: 1983, height: 793,
    render: 'cassius-native-canvas',
    alt: text('Console CASSIUS portant les trois consignes archivées, inscrites par le texte natif du jeu.',
      'CASSIUS console displaying the three archived directives drawn by the game’s native text.') }),
  Object.freeze({ id: 'wren-testimony', path: '/assets/colony/v188/tomas-wren.png', width: 1254, height: 1254,
    alt: text('Portrait original de Tomas Wren, témoin du quai ; ce portrait ne représente pas une page de registre retrouvée.',
      'Original portrait of Tomas Wren, quay witness; this portrait does not depict a recovered ledger page.'),
    caption: text('Tomas Wren · témoin du quai', 'Tomas Wren · quay witness') }),
  Object.freeze({ id: 'written-order', path: '/assets/story/qz17-v189/written-order.png', width: 1536, height: 1024,
    alt: text('Ordre écrit de l’équipe de récupération représenté sur la tablette électronique de l’officier, sans ordre papier.',
      'The recovery team’s written order represented on the officer’s electronic tablet, without paper orders.') })
]);
const assets = new Map(STORY_DOSSIER_ILLUSTRATIONS_V189.map(asset => [asset.id, asset]));

/** Resolve only the five new pieces through the real dossier. Two historical
 * route flags establish ownership but do not establish which object was found. */
export function storyDossierIllustrationV189(save, pieceId, language = 'fr') {
  if (typeof pieceId !== 'string' || !storyDossierV188(save, language).pieces.some(piece => piece.id === pieceId && piece.held)) return null;
  let variant = pieceId;
  if (pieceId === 'seal-or-cradle') {
    const flags = Array.isArray(save?.narrativeArchives?.unlockedFlags) ? save.narrativeArchives.unlockedFlags : [];
    const seal = flags.includes('qz17-quarantine-lock'), cradle = flags.includes('qz17-maintenance-bypass');
    if (seal === cradle) return null;
    variant = seal ? 'seal-fragment' : 'opened-cradle';
  }
  const asset = assets.get(variant);
  if (!asset) return null;
  const lang = language === 'en' ? 'en' : 'fr';
  return Object.freeze({ id: pieceId, variant: asset.id, path: asset.path, width: asset.width, height: asset.height,
    render: asset.render || 'image', alt: asset.alt[lang], summary: 'Illustration',
    caption: asset.caption?.[lang] || (lang === 'en' ? 'Reconstruction' : 'Reconstitution'),
    unavailable: lang === 'en' ? 'Illustration unavailable.' : 'Illustration indisponible.' });
}

/** Use precisely the native 640×280 cover framing, then the existing evidence
 * painter. The source PNG remains an empty screen; no new directive is added. */
export function drawStoryDossierCassiusV189(canvas, image, language = 'fr') {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx || !(image?.naturalWidth > 0) || !(image.naturalHeight > 0)) return false;
  canvas.width = 640; canvas.height = 280;
  const scale = Math.max(640 / image.naturalWidth, 280 / image.naturalHeight);
  const sw = 640 / scale, sh = 280 / scale;
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(0, 0, 640, 280); ctx.clip();
    ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, 640, 280);
    return drawContentGapEvidenceV188(ctx, 'cassius-core', 640, 280, language, { paintSurface: false });
  } finally { ctx.restore(); }
}

/** Lazily append a detail for a genuinely held piece. The image is detached
 * until decoding/size checks and any native composition have succeeded. */
export function appendStoryDossierIllustrationV189(item, save, pieceId, language = 'fr') {
  const asset = storyDossierIllustrationV189(save, pieceId, language), doc = item?.ownerDocument;
  if (!asset || typeof doc?.createElement !== 'function') return null;
  const details = doc.createElement('details');
  details.className = 'story-dossier-illustration-v188'; details.dataset.piece = pieceId; details.dataset.variant = asset.variant;
  const summary = doc.createElement('summary'); summary.textContent = asset.summary; details.append(summary);
  const stillOwned = () => storyDossierIllustrationV189(save, pieceId, language)?.path === asset.path;
  let requested = false, finished = false;
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    if (!stillOwned()) { details.remove(); return; }
    if (requested) return;
    requested = true;
    const image = doc.createElement('img');
    image.alt = asset.alt; image.width = asset.width; image.height = asset.height; image.decoding = 'async';
    const unavailable = () => {
      if (finished) return;
      finished = true;
      if (!stillOwned()) { details.remove(); return; }
      const notice = doc.createElement('p'); notice.className = 'story-dossier-illustration-v188__unavailable';
      notice.textContent = asset.unavailable; details.append(notice);
    };
    image.addEventListener('error', unavailable, { once: true });
    image.addEventListener('load', () => {
      if (finished) return;
      if (!stillOwned()) { finished = true; details.remove(); return; }
      if (image.naturalWidth !== asset.width || image.naturalHeight !== asset.height) { unavailable(); return; }
      let visual = image;
      if (asset.render === 'cassius-native-canvas') {
        visual = doc.createElement('canvas');
        visual.setAttribute('role', 'img'); visual.setAttribute('aria-label', asset.alt);
        visual.dataset.source = asset.path; visual.dataset.nativeEvidence = 'cassius-core';
        visual.style.display = 'block'; visual.style.width = '100%'; visual.style.maxWidth = '100%'; visual.style.height = 'auto';
        try { if (!drawStoryDossierCassiusV189(visual, image, language)) { unavailable(); return; } }
        catch { unavailable(); return; }
      }
      const figure = doc.createElement('figure'), caption = doc.createElement('figcaption');
      caption.textContent = asset.caption; figure.append(visual, caption); details.append(figure); finished = true;
    }, { once: true });
    image.src = asset.path;
  });
  item.append(details);
  return details;
}
