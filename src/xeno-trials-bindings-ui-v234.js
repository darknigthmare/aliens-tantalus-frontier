import { XENO_TRIALS_BINDING_ACTIONS_V234, getXenoTrialsDefaultBindingsV234,
  validateXenoTrialsBindingsV234 } from './xeno-trials-bindings-v234.js';

const LABELS = Object.freeze({ left: 'Aller à gauche', right: 'Aller à droite', jump: 'Sauter', guard: 'Garde',
  light: 'Frappe rapide', heavy: 'Frappe lourde', special: 'Attaque spéciale', super: 'Superattaque',
  crouch: 'Posture basse', evade: 'Esquive', antiAir: 'Frappe anti-aérienne', parry: 'Parade',
  signature2: 'Technique secondaire', signature3: 'Technique tertiaire', interact: 'Interaction',
  tag: 'Relais', assist: 'Soutien' });
const NAMES = Object.freeze({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espace',
  ShiftLeft: 'Maj. gauche', ShiftRight: 'Maj. droite', Escape: 'Échap', Tab: 'Tab', Enter: 'Entrée',
  NumpadEnter: 'Pavé Entrée', NumpadAdd: 'Pavé +', NumpadSubtract: 'Pavé −', NumpadMultiply: 'Pavé ×',
  NumpadDivide: 'Pavé ÷', NumpadDecimal: 'Pavé .', NumpadComma: 'Pavé ,', NumpadEqual: 'Pavé =',
  Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Semicolon: ';',
  Quote: "'", Backquote: '`', Minus: '−', Equal: '=', IntlBackslash: '< >', IntlRo: 'Ro', IntlYen: '¥',
  Insert: 'Inser.', Delete: 'Suppr.', Home: 'Début', End: 'Fin', PageUp: 'Page ↑', PageDown: 'Page ↓' });
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/** Physical KeyboardEvent.code names, independent of the OS layout or an IME. */
export function formatXenoTrialsKeyV234(code) {
  if (typeof code !== 'string') return '—';
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^Numpad[0-9]$/.test(code)) return `Pavé ${code.slice(6)}`;
  return Object.hasOwn(NAMES, code) ? NAMES[code] : '—';
}

/** Pure commands-screen markup. The UI owner captures one physical key while
 * paused, validates and persists it, then replaces this view. Rendering neither
 * reads storage nor changes the supplied preference or pending capture. */
export function renderXenoTrialsBindingsEditorV234(profile, pendingCapture = null) {
  const checked = profile == null ? null : validateXenoTrialsBindingsV234(profile);
  const value = checked?.valid ? checked.profile : getXenoTrialsDefaultBindingsV234();
  const pending = ['player', 'opponent'].includes(pendingCapture?.side)
    && XENO_TRIALS_BINDING_ACTIONS_V234.includes(pendingCapture?.action) ? pendingCapture : null;
  const rows = XENO_TRIALS_BINDING_ACTIONS_V234.map(action => `<tr><th scope="row">${LABELS[action]}</th>${[
    'player', 'opponent'
  ].map((side, index) => {
    const capturing = pending?.side === side && pending.action === action;
    const label = `Changer ${LABELS[action].toLocaleLowerCase('fr')} opérateur ${index + 1}`;
    return `<td><button type="button" class="button xt-binding-key-v234" data-xt-bind-side="${side}" data-xt-bind-action="${action}"${capturing ? ' data-xt-bind-pending' : ''} aria-pressed="${capturing}" aria-label="${escape(label)}"><kbd>${escape(formatXenoTrialsKeyV234(value[side][action]))}</kbd>${capturing ? '<span aria-hidden="true"> …</span>' : ''}</button></td>`;
  }).join('')}</tr>`).join('');
  const status = pending ? `Opérateur ${pending.side === 'player' ? 1 : 2} · ${LABELS[pending.action]} : appuyez sur la nouvelle touche. Échap pour annuler.`
    : 'Choisissez une commande puis appuyez sur sa nouvelle touche.';
  return `<fieldset class="xt-bindings-editor-v234" data-xt-bindings-editor><legend>MIRE / CLAVIERS DES OPÉRATEURS</legend>
    <p class="xt-help">Le second clavier commande l’adversaire en duel local ou votre partenaire en horde coopérative. Les changements valides sont enregistrés immédiatement.</p>
    <p class="xt-help">${checked?.valid ? 'Carte personnalisée : une touche physique par commande.' : 'Carte standard : les variantes de touches historiques restent disponibles sans personnalisation.'}</p>
    <div class="xt-bindings-table-wrap-v234" role="region" aria-label="Touches des deux opérateurs" tabindex="0"><table class="xt-bindings-table-v234"><caption>Commandes de combat</caption><thead><tr><th scope="col">Commande</th><th scope="col">Opérateur 1</th><th scope="col">Opérateur 2</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="xt-help" role="status" aria-live="polite" data-xt-bind-status>${status}</p>
    <p class="xt-help">Échap, P, F, T, Tab et Entrée gardent leurs fonctions habituelles.</p>
    <div class="xt-actions"><button type="button" class="button" data-xt-bind-reset>RESTAURER LES TOUCHES STANDARD</button><button type="button" class="button" data-xt-bind-cancel${pending ? '' : ' hidden'}>ANNULER LA SAISIE</button></div>
  </fieldset>`;
}
