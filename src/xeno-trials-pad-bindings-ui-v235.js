import { XENO_TRIALS_PAD_ACTIONS_V235, XENO_TRIALS_PAD_CONTROLS_V235,
  getXenoTrialsDefaultPadBindingsV235, validateXenoTrialsPadBindingsV235 } from './xeno-trials-pad-bindings-v235.js';

const labels = Object.freeze({ left: 'Aller à gauche', right: 'Aller à droite', jump: 'Sauter', guard: 'Garde',
  light: 'Frappe rapide', heavy: 'Frappe lourde', special: 'Attaque spéciale', super: 'Superattaque',
  crouch: 'Posture basse', evade: 'Esquive', antiAir: 'Frappe anti-aérienne', parry: 'Parade',
  signature2: 'Technique secondaire', signature3: 'Technique tertiaire', interact: 'Interaction', tag: 'Relais', assist: 'Soutien' });
const buttons = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3',
  'Croix ↑', 'Croix ↓', 'Croix ←', 'Croix →', 'Guide'];
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function formatXenoTrialsPadControlV235(token) {
  if (typeof token !== 'string') return '—';
  if (/^button:(?:[0-9]|1[0-6])$/.test(token)) return buttons[Number(token.slice(7))];
  if (!/^axis:[0-3]:(?:-1|1)$/.test(token)) return '—';
  const [, raw, direction] = token.split(':'), index = Number(raw), positive = direction === '1';
  return `Stick ${index < 2 ? 'gauche' : 'droit'} ${index % 2 ? positive ? '↓' : '↑' : positive ? '→' : '←'}`;
}

/** Pure editing draft. Saving, storage errors and the runtime's release latch
 * belong to its owner. A malformed value is never reflected into HTML. */
export function renderXenoTrialsPadBindingsEditorV235(profile) {
  const checked = profile == null ? null : validateXenoTrialsPadBindingsV235(profile);
  const value = checked?.valid ? checked.profile : getXenoTrialsDefaultPadBindingsV235();
  const rows = XENO_TRIALS_PAD_ACTIONS_V235.map(action => `<tr><th scope="row">${labels[action]}</th>${['player', 'opponent'].map((side, index) =>
    `<td><select data-xt-pad-side="${side}" data-xt-pad-action="${action}" aria-label="${escape(labels[action])} manette ${index + 1}">${XENO_TRIALS_PAD_CONTROLS_V235.map(token =>
      `<option value="${token}"${value[side].actions[action] === token ? ' selected' : ''}>${escape(formatXenoTrialsPadControlV235(token))}</option>`).join('')}</select></td>`).join('')}</tr>`).join('');
  return `<fieldset class="xt-pad-bindings-v235" data-xt-pad-bindings><legend>MIRE / MANETTES DES OPÉRATEURS</legend>
    <p class="xt-help">Manettes standard. Start garde la pause. Chaque opérateur possède son port ; une manette absente n’est pas remplacée par celle de l’autre.</p>
    <p class="xt-help">${checked?.valid ? 'Carte personnalisée : une commande principale par action.' : 'Le profil standard conserve ses commandes multiples tant que vous n’enregistrez pas cette carte. Une carte personnalisée utilise une commande principale par action.'}</p>
    <div class="xt-pad-settings-v235">${['player', 'opponent'].map((side, index) => `<label>Manette de l’opérateur ${index + 1}<select data-xt-pad-port="${side}">${[0, 1, 2, 3].map(port => `<option value="${port}"${value[side].port === port ? ' selected' : ''}>Port ${port + 1}</option>`).join('')}</select></label>`).join('')}
      <label>Zone morte directionnelle (%)<input data-xt-pad-deadzone type="number" min="15" max="60" step="any" value="${Number((value.deadzone * 100).toPrecision(12))}"></label></div>
    <p class="xt-help">Augmentez la zone morte si le stick dérive au repos. L3 peut garder l’interaction et le relais : ces commandes appartiennent à des épreuves différentes.</p>
    <div class="xt-bindings-table-wrap-v234" role="region" aria-label="Affectations des manettes" tabindex="0"><table class="xt-bindings-table-v234"><caption>Commandes des deux manettes</caption><thead><tr><th scope="col">Commande</th><th scope="col">Opérateur 1</th><th scope="col">Opérateur 2</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="xt-help" data-xt-pad-status role="status" aria-live="polite">Les changements seront appliqués après enregistrement. Relâchez ensuite les commandes avant de reprendre.</p>
    <div class="xt-actions"><button type="button" class="button primary" data-xt-pad-save>ENREGISTRER LES MANETTES</button><button type="button" class="button" data-xt-pad-reset>RESTAURER LE PROFIL STANDARD</button></div>
  </fieldset>`;
}

export function readXenoTrialsPadBindingsEditorV235(container) {
  const query = selector => container?.querySelector?.(selector)?.value;
  const rawDeadzone = query('[data-xt-pad-deadzone]');
  const number = value => typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : NaN;
  return { schema: 235, deadzone: number(rawDeadzone) / 100,
    ...Object.fromEntries(['player', 'opponent'].map(side => [side, {
      port: number(query(`[data-xt-pad-port="${side}"]`)),
      actions: Object.fromEntries(XENO_TRIALS_PAD_ACTIONS_V235.map(action => [action,
        query(`[data-xt-pad-side="${side}"][data-xt-pad-action="${action}"]`)])),
    }])) };
}
