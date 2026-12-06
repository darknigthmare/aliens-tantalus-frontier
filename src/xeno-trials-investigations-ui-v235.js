import { getXenoTrialsInvestigationsViewV235 } from './xeno-trials-investigations-v235.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
function proofMarkup(proof) {
  if (proof.children) return `<li class="xt-investigation-condition-v235" data-condition="${proof.kind}"><strong>${escape(proof.label)}</strong><ul>${proof.children.map(proofMarkup).join('')}</ul></li>`;
  return `<li data-proof="${proof.complete ? 'complete' : 'missing'}"><span>${proof.complete ? 'VALIDÉ' : 'À ÉTABLIR'} · ${escape(proof.label)}</span>${proof.activity
    ? `<button type="button" class="button" data-xt-investigation-evidence="${escape(proof.activity.branch)}::${escape(proof.activity.id)}">VOIR L’ÉPREUVE</button>` : ''}</li>`;
}

/** Pure terminal markup; collection and final acquisition use save-owner guarded
 * progress transactions. Future lore/identity is absent from this HTML. */
export function renderXenoTrialsInvestigationsBoardV235(profile, selectedId) {
  const view = getXenoTrialsInvestigationsViewV235(profile, selectedId), selected = view.selected;
  const cards = view.entries.map(entry => `<li class="xt-investigation-card-v235" data-state="${entry.status}"><button type="button" class="button" data-xt-investigation-select="${entry.id}" aria-pressed="${entry.selected}" aria-controls="xt-investigation-reader-v235"><strong>${escape(entry.title)}</strong><span>${entry.clueCount} / ${entry.clues.length} INDICES · ${entry.claimed ? 'AUTORISATION CONSERVÉE' : entry.status === 'ready' ? 'DOSSIER COMPLET' : 'ENQUÊTE'}</span></button></li>`).join('');
  const clues = selected.clues.map((clue, index) => `<article class="xt-investigation-clue-v235" data-xt-investigation-clue-card="${clue.id}" data-state="${clue.collected ? 'collected' : clue.canCollect ? 'ready' : 'locked'}"><h4>${index + 1} · ${escape(clue.title)}</h4><ul class="xt-investigation-proofs-v235">${proofMarkup(clue.evidence)}</ul>
    ${clue.collected ? `<p class="xt-investigation-fragment-v235">${escape(clue.text)}</p>` : `<p>${clue.entered ? 'La lecture s’ouvre après collecte du relevé validé.' : 'Collectez d’abord l’indice précédent.'}</p>`}
    <button type="button" class="button" data-xt-investigation-clue="${clue.id}"${clue.canCollect ? '' : ' disabled'}>${clue.collected ? 'INDICE CONSERVÉ' : 'COLLECTER L’INDICE'}</button></article>`).join('');
  const identity = selected.identity ? `<h4>${escape(selected.identity.label)}</h4><p>${escape(selected.identity.sourceWork)}</p>`
    : '<h4>IDENTITÉ SOUS SCELLÉS</h4><p>Réunissez les deux relevés avant le rapprochement du registre.</p>';
  return `<section class="xt-investigations-v235" aria-labelledby="xt-investigations-title-v235"><header class="xt-activity-heading"><button type="button" class="button" data-xt-investigation-home>← PROGRAMME</button><h2 id="xt-investigations-title-v235">MIRE / DOSSIERS D’ENQUÊTE</h2></header>
    <p>Rapprochez des preuves déjà mesurées, collectez leurs indices puis demandez une autorisation du registre. Chaque dossier ouvre une autre voie d’acquisition d’un modèle existant.</p>
    <p>${view.collectedClues} / ${view.totalClues} INDICES · ${view.claimed} / ${view.total} AUTORISATIONS</p>
    ${view.evaluationInProgress ? '<p role="status">Terminez ou abandonnez l’évaluation en cours avant de conserver un nouveau relevé.</p>' : ''}
    <ul class="xt-investigations-grid-v235" aria-label="Dossiers disponibles">${cards}</ul>
    <section id="xt-investigation-reader-v235" class="xt-investigation-reader-v235" aria-label="Dossier sélectionné"><h3>${escape(selected.title)}</h3><p>${escape(selected.description)}</p>${clues}
      <section class="xt-investigation-authorization-v235" data-xt-investigation-authorization>${identity}<p>${selected.claimed ? 'Autorisation déjà conservée dans ce profil.' : selected.alreadyOwned ? 'Ce modèle est déjà autorisé. Clôturer le dossier ne crée aucun second exemplaire.' : 'Autorisation permanente après collecte et vérification des deux indices.'}</p>
      <button type="button" class="button primary" data-xt-investigation-claim="${selected.id}"${selected.canClaim ? '' : ' disabled'}>${selected.claimed ? 'DOSSIER CLÔTURÉ' : selected.alreadyOwned ? 'CLÔTURER LE DOSSIER' : 'AUTORISER LE MODÈLE'}</button><p>Aucun crédit ni XP versé. Les modèles et les épreuves de ce terminal restent des comparaisons MIRE.</p></section>
    </section><p role="status" aria-live="polite" data-xt-investigation-status></p></section>`;
}
