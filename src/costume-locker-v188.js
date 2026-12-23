/** V188 spec 025: the locker as the player reads it. Faction and combination names, and a portrait of each outfit
 * drawn from the very pieces the operator will wear. Production notes stay with the developer view (RM-5). */
import { createPlayerAppearancePreviewV126 } from './player-appearance-preview-v126.js';

const FACTIONS = { uscm: ['Marines coloniaux', 'Colonial Marines'], civilian: ['Civils', 'Civilians'], Weyland: ['Weyland Corp', 'Weyland Corp'] };
const COMBINATION = {
  'M3 armor': ['Armure M3', 'M3 armor'], 'pressure suit': ['Combinaison pressurisée', 'Pressure suit'], 'miner rig': ['Harnais de mineur', 'Miner rig'],
  'flight suit': ['Combinaison de vol', 'Flight suit'], 'corporate uniform': ['Uniforme de compagnie', 'Corporate uniform'], 'hazmat suit': ['Combinaison Hazmat', 'Hazmat suit'],
  'APE suit': ['Combinaison APE', 'APE suit'], 'synthetic shell': ['Enveloppe synthétique', 'Synthetic shell'],
  'Hadley olive': ['Olive Hadley', 'Hadley olive'], 'Nostromo ivory': ['Ivoire Nostromo', 'Nostromo ivory'], 'Sevastopol orange': ['Orange Sevastopol', 'Sevastopol orange'],
  'UPP red': ['Rouge UPP', 'UPP red'], 'Tantalus green': ['Vert Tantalus', 'Tantalus green'], 'Renaissance white': ['Blanc Renaissance', 'Renaissance white'], 'Fury soot': ['Suie de Fury', 'Fury soot'],
  clean: ['Propre', 'Clean'], field: ['Usage de terrain', 'Field-worn'], damaged: ['Endommagée', 'Damaged'], 'acid-scarred': ['Marquée par l’acide', 'Acid-scarred'],
  'human-a': ['Humain A', 'Human A'], 'human-b': ['Humain B', 'Human B'], 'human-c': ['Humain C', 'Human C'], 'synthetic-a': ['Synthétique A', 'Synthetic A'], 'synthetic-b': ['Synthétique B', 'Synthetic B']
};
export const costumeFactionLabelV188 = faction => FACTIONS[faction]?.[0] || faction;
/** One element per term, so each is translated on its own. */
export const costumeTermsHtmlV188 = text => String(text).split(' · ').map(term => `<bdi>${term.replace(/[&<>]/g, sign => `&#${sign.charCodeAt(0)};`)}</bdi>`).join(' · ');
export const costumeTermV188 = term => COMBINATION[term]?.[0] || term;
/** « Armure M3 · Olive Hadley · 2 » : the series number tells apart combinations that differ by build or wear. */
export function costumeCombinationNameV188(costume) {
  if (!COMBINATION[costume?.part]) return costume?.name || '';
  return `${costumeTermV188(costume.part)} · ${costumeTermV188(costume.palette)} · ${/ (\d+)$/.exec(costume.name)?.[1] || 1}`;
}
export const COSTUME_LOCKER_TEXT_V188 = Object.freeze({
  eyebrow: 'VESTIAIRE // TENUES DE RÉFÉRENCE',
  note: 'Choisissez une tenue complète. Les pièces se changent ensuite une à une à l’Armurerie.',
  ready: 'DISPONIBLE', missing: 'INDISPONIBLE À BORD', worn: 'TENUE PORTÉE', noPicture: 'AUCUNE IMAGE AUX ARCHIVES',
  cosmetic: 'Ne change ni la protection ni les dégâts.', locked: 'Opération en cours : tenue verrouillée jusqu’au retour.',
  empty: 'Aucune tenue ne correspond à ces filtres.', portrait: 'Tenue portée par votre opérateur'
});
const T = COSTUME_LOCKER_TEXT_V188;
export const COSTUME_LOCKER_PAIRS_V188 = Object.freeze([...Object.values(FACTIONS), ...Object.values(COMBINATION),
  [T.eyebrow, 'LOCKER // REFERENCE OUTFITS'], [T.note, 'Pick a complete outfit. Its pieces can then be swapped one by one at the Armory.'],
  [T.ready, 'AVAILABLE'], [T.missing, 'NOT AVAILABLE ON BOARD'], [T.worn, 'OUTFIT WORN'], [T.noPicture, 'NO PICTURE IN THE ARCHIVES'],
  [T.cosmetic, 'Changes neither protection nor damage.'], [T.locked, 'Operation in progress: outfit locked until you return.'],
  [T.empty, 'No outfit matches these filters.'], [T.portrait, 'Outfit worn by your operator'],
  ['Sous-couche', 'Underlayer'], ['Armure / enveloppe', 'Armor / shell'], ['VESTIAIRE · FILTRES DE DOTATION', 'LOCKER · ISSUE FILTERS'], ['M3, pression, Tantalus…', 'M3, pressure, Tantalus…'],
  ['Combinaison utilitaire gris-bleu', 'Blue-grey utility jumpsuit'], ['Sous-combinaison', 'Undersuit'], ['Tenue de Ripley 8', 'Ripley 8’s outfit'],
  ['Uniforme de David 8', 'David 8’s uniform'], ['Kit Specialist', 'Specialist kit'], ['Combinaison APE Mk.3', 'APE suit Mk.3'],
  ['Tenue disponible', 'Outfit available'], ['Tenue indisponible', 'Outfit unavailable'], ['Tenues affichées', 'Outfits shown'], ['Disponibles', 'Available'],
  ['VESTIAIRE // 392 COMBINAISONS', 'LOCKER // 392 COMBINATIONS']]);

/** Draws each `[data-costume-portrait]` when it comes on screen, one at a time; a finished portrait is kept as pixels
 * and its source images are released. */
export class CostumePortraitsV188 {
  constructor({ resolveSlots, createPreview = createPlayerAppearancePreviewV126, Observer = globalThis.IntersectionObserver } = {}) {
    Object.assign(this, { resolveSlots, createPreview, Observer, done: new Map(), queue: [], active: null, observer: null });
  }
  mount(root) {
    this.observer?.disconnect(); this.queue = [];
    const canvases = [...root.querySelectorAll('canvas[data-costume-portrait]')];
    this.observer = this.Observer ? new this.Observer(entries => {
      for (const entry of entries) if (entry.isIntersecting) { this.observer.unobserve(entry.target); this.queue.push(entry.target); }
      this.next();
    }, { rootMargin: '200px' }) : null;
    for (const canvas of canvases) {
      const drawn = this.done.get(canvas.dataset.costumePortrait);
      if (drawn) this.copy(drawn, canvas); else this.observer?.observe(canvas);
    }
  }
  copy(from, to, x = 0, y = 0) { to.getContext('2d')?.drawImage(from, x, y, to.width, to.height, 0, 0, to.width, to.height); to.dataset.portraitReady = 'true'; }
  next() {
    if (this.active || !this.queue.length) return;
    const canvas = this.queue.shift(), id = canvas.dataset.costumePortrait, slots = this.resolveSlots(id);
    if (!canvas.isConnected || !slots) return this.next();
    const work = canvas.ownerDocument.createElement('canvas'); work.width = canvas.width * 1.25; work.height = canvas.height * 1.25;
    const preview = this.active = this.createPreview(work, { appearance: { schema: 126, slots }, reducedMotion: true });
    const finish = drawn => {
      if (this.active !== preview) return;
      if (drawn) {
        // The armory frames every pose; standing still, the outfit deserves the lower middle of that frame.
        this.copy(work, canvas, canvas.width * .125, canvas.height * .25); this.done.set(id, canvas);
      }
      preview.dispose(); this.active = null; this.next();
    };
    preview.ready.then(finish, () => finish(false));
  }
  destroy() { this.observer?.disconnect(); this.queue = []; this.active?.dispose(); this.active = null; this.done.clear(); }
}
