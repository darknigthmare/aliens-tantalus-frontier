const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/** Pure subordinate terminal text. The caller owns visibility, timing and
 * focus; this helper never starts a presentation or interrupts a combat. */
export function renderXenoTrialsRelationV237(view) {
  if (!view || view.version !== 237 || !['intro', 'victory', 'defeat', 'draw'].includes(view.phase)
    || typeof view.text !== 'string' || !view.text || view.characterDialogue !== false || view.canonExact !== false) return '';
  return `<section class="xt-relation-v237" data-xt-relation="${escape(view.id)}" data-phase="${escape(view.phase)}" aria-label="${escape(view.title)}"><p class="eyebrow">${escape(view.speaker)}</p><h3>${escape(view.title)}</h3><p data-xt-relation-text>${escape(view.text)}</p><p class="xt-help">${escape(view.notice)}</p></section>`;
}
