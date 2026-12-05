import { storyDossierV188 } from './story-dossier-v188.js';
import { storyDossierIllustrationV189, appendStoryDossierIllustrationV189 } from './story-dossier-illustrations-v189.js';

const text = (fr, en) => Object.freeze({ fr, en });
// Original Tantalus adaptations, never photographic evidence or film frames.
export const STORY_DOSSIER_ILLUSTRATIONS_V188 = Object.freeze([
  Object.freeze({ id: 'priority-1843', path: '/assets/story/qz17-v188/priority-1843.png', width: 1536, height: 1024,
    alt: text('Terminal de routage et levier de fret devant un conteneur frigorifique fermé, derrière une vitre armée.',
      'Freight-routing terminal and lever in front of a closed refrigerated container beyond reinforced glass.') }),
  Object.freeze({ id: 'bishop-directive', path: '/assets/story/qz17-v188/bishop-directive.png', width: 1536, height: 1024,
    alt: text('Console de quarantaine, interrupteur sous capot transparent et salle vide derrière une vitre, volets fermés.',
      'Quarantine console, switch beneath a transparent cover and an empty room beyond glass, with closed shutters.') }),
  Object.freeze({ id: 'depot-cradles', path: '/assets/story/qz17-v188/depot-cradles.png', width: 1536, height: 1024,
    alt: text('Deux berceaux de transport frigorifique ouverts et vides, coques de cocons vides dans la résine et enregistreur mural.',
      'Two open, empty refrigerated transport cradles, empty cocoon shells in resin and a wall-mounted recorder.') })
]);
const illustrations = new Map(STORY_DOSSIER_ILLUSTRATIONS_V188.map(asset => [asset.id, asset]));

/** Read the real acquisition rules; callers cannot grant an illustration with a
 * label, cinematic preview, arbitrary asset path or a forged held flag. */
export function storyDossierIllustrationV188(save, pieceId, language = 'fr') {
  const asset = illustrations.get(pieceId);
  if (!asset) return storyDossierIllustrationV189(save, pieceId, language);
  if (!asset || !storyDossierV188(save, language).pieces.some(piece => piece.id === pieceId && piece.held)) return null;
  const lang = language === 'en' ? 'en' : 'fr';
  return Object.freeze({ id: asset.id, path: asset.path, width: asset.width, height: asset.height,
    alt: asset.alt[lang], summary: 'Illustration', caption: lang === 'en' ? 'Reconstruction' : 'Reconstitution',
    unavailable: lang === 'en' ? 'Illustration unavailable.' : 'Illustration indisponible.' });
}

/** No Image/DOM work for absent pieces, and no request until an owned detail
 * opens. Insert only successfully decoded pixels: failure keeps the list text
 * and a short message, with neither a broken image nor a reserved image box. */
export function appendStoryDossierIllustrationV188(item, save, pieceId, language = 'fr') {
  if (!illustrations.has(pieceId)) return appendStoryDossierIllustrationV189(item, save, pieceId, language);
  const asset = storyDossierIllustrationV188(save, pieceId, language);
  const doc = item?.ownerDocument;
  if (!asset || typeof doc?.createElement !== 'function') return null;
  const details = doc.createElement('details');
  details.className = 'story-dossier-illustration-v188'; details.dataset.piece = asset.id;
  const summary = doc.createElement('summary'); summary.textContent = asset.summary; details.append(summary);
  let requested = false;
  details.addEventListener('toggle', () => {
    if (!details.open || requested) return;
    if (!storyDossierIllustrationV188(save, pieceId, language)) { details.remove(); return; }
    requested = true;
    const image = doc.createElement('img');
    image.alt = asset.alt; image.width = asset.width; image.height = asset.height; image.decoding = 'async';
    const unavailable = () => {
      const notice = doc.createElement('p'); notice.className = 'story-dossier-illustration-v188__unavailable';
      notice.textContent = asset.unavailable; details.append(notice);
    };
    image.addEventListener('error', unavailable, { once: true });
    image.addEventListener('load', () => {
      if (image.naturalWidth !== asset.width || image.naturalHeight !== asset.height) { unavailable(); return; }
      const figure = doc.createElement('figure'), caption = doc.createElement('figcaption');
      caption.textContent = asset.caption; figure.append(image, caption); details.append(figure);
    }, { once: true });
    image.src = asset.path;
  });
  item.append(details);
  return details;
}
