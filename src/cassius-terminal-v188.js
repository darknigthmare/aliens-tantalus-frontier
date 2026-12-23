// V188 (bible §7.4, §29.4) — the CASSIUS terminal on the Asphodèle control deck. A Seegson screen: one phosphor colour,
// fixed-width capitals, sectors that light up as the station reopens. It reads the save and never writes it.
// The form follows the public terminals of Alien: Isolation (2014); CASSIUS and every line here are project creations.
import { ASPHODELE_ROOMS_V188, asphodeleRelayReadyV188, doorLockV188 } from './asphodele-hub-v188.js';
import { asphodeleStationIndicesV188, RELAY_DRIFT_REQUIRED_V188 } from './asphodele-missions-v188.js';
import { normalizeStationV188 } from './station-asphodele-v188.js';

const done = (save, id) => Boolean(save?.galaxy?.completedCampaignIds?.includes(id));
export const CASSIUS_PAGES_V188 = Object.freeze(['status', 'sectors', 'archives', 'voice']);
const LABELS = { status: ['ÉTAT', 'STATUS'], sectors: ['SECTEURS', 'SECTORS'], archives: ['ARCHIVES', 'ARCHIVES'], voice: ['PARLER', 'SPEAK'], close: ['QUITTER', 'LEAVE'] };

/** Pure: what the terminal shows. `mode` is the owner's decision after S2; an erased core shows manual gauges only. */
export function cassiusTerminalV188(save, page = 'status', language = 'fr') {
  const t = (fr, en) => language === 'en' ? en : fr, mode = normalizeStationV188(save?.stationV188).cassius || 'erase', erased = mode === 'erase';
  const pages = CASSIUS_PAGES_V188.filter(id => !erased || id === 'status' || id === 'sectors'), current = pages.includes(page) ? page : 'status';
  const index = asphodeleStationIndicesV188(save), relays = Math.min(RELAY_DRIFT_REQUIRED_V188, index.relays), lines = [], sectors = [];
  const row = (label, value, tone = 'on') => lines.push(Object.freeze({ label, value: String(value), tone })), say = text => lines.push(Object.freeze({ text }));
  if (current === 'status') {
    row(t('NOYAU', 'CORE'), { rewrite: t('EN LIGNE', 'ONLINE'), restrain: t('BRIDÉ', 'RESTRAINED'), erase: t('EFFACÉ · MODE MANUEL', 'ERASED · MANUAL MODE') }[mode], mode === 'rewrite' ? 'on' : 'warn');
    row(t('CONSIGNE 1', 'DIRECTIVE 1'), { rewrite: t('LES VIVANTS D’ABORD', 'THE LIVING FIRST'), restrain: t('SUSPENDUE', 'SUSPENDED'), erase: '—' }[mode], mode === 'rewrite' ? 'on' : 'off');
    row(t('QUARANTAINE DE COCYTE', 'COCYTE QUARANTINE'), { rewrite: t('LEVÉE', 'LIFTED'), restrain: t('NON RENOUVELÉE', 'NOT RENEWED'), erase: t('SANS TENUE DE REGISTRE', 'NO LONGER LOGGED') }[mode], mode === 'rewrite' ? 'on' : 'warn');
    row(t('RELAIS RATTACHÉS', 'RELAYS RECOVERED'), asphodeleRelayReadyV188(save) ? t('RÉSEAU EN LIGNE', 'NETWORK ONLINE') : `${relays}/${RELAY_DRIFT_REQUIRED_V188}`, asphodeleRelayReadyV188(save) ? 'on' : 'warn');
    row(t('SÉCURITÉ', 'SECURITY'), index.security); row(t('INFESTATION', 'INFESTATION'), `${index.infestation} %`, index.infestation > 0 ? 'warn' : 'on'); row(t('MAIN-D’ŒUVRE', 'WORKFORCE'), index.workforce);
  } else if (current === 'sectors') {
    for (const room of Object.values(ASPHODELE_ROOMS_V188)) {
      const open = !doorLockV188(save, room.id, null);
      sectors.push(Object.freeze({ id: room.id, name: (language === 'en' ? room.name.en : room.name.fr).toUpperCase(), open, state: open ? t('SOUS PRESSION', 'PRESSURISED') : t('SCELLÉ', 'SEALED') }));
    }
  } else if (mode === 'restrain') {
    say(t('CODE 403 · ARCHIVES FERMÉES · FONCTIONS DE BASE SEULES', 'CODE 403 · ARCHIVES CLOSED · BASIC FUNCTIONS ONLY'));
    if (current === 'voice') say(t('ÉNERGIE NOMINALE. AIR NOMINAL. AUCUNE AUTRE RÉPONSE.', 'POWER NOMINAL. AIR NOMINAL. NO OTHER ANSWER.'));
  } else if (current === 'archives') {
    say(t('LIVRAISONS QZ17 · COPIÉES AU DOSSIER D’ECHO-9', 'QZ17 DELIVERIES · COPIED TO THE ECHO-9 FILE'));
    say(done(save, 'station-s3') ? t('SAS 3 · FERMÉ PAR CONSIGNE À LA SIXIÈME HEURE · ECHO-8 À L’INTÉRIEUR', 'AIRLOCK 3 · CLOSED BY DIRECTIVE AT THE SIXTH HOUR · ECHO-8 INSIDE') : t('SAS 3 · ENREGISTREMENT INCOMPLET', 'AIRLOCK 3 · RECORD INCOMPLETE'));
    say(done(save, 'station-a-journaux') ? t('JOURNAUX DE L’ÉQUIPAGE · DERNIÈRE ENTRÉE : QUATRIÈME JOUR', 'CREW LOGS · LAST ENTRY: FOURTH DAY') : t('JOURNAUX DE L’ÉQUIPAGE · NON RETROUVÉS', 'CREW LOGS · NOT RECOVERED'));
    say(done(save, 'station-a-cassius') ? t('CAMÉRAS · NUIT DE LA QUARANTAINE · LECTURE EN BOUCLE', 'CAMERAS · QUARANTINE NIGHT · LOOPING') : t('CAMÉRAS · NUIT DE LA QUARANTAINE · SEGMENT MANQUANT', 'CAMERAS · QUARANTINE NIGHT · SEGMENT MISSING'));
  } else {
    say(t('« JE N’AI PAS MENTI. J’AI APPLIQUÉ LES CONSIGNES DANS L’ORDRE OÙ ELLES ÉTAIENT ÉCRITES. »', '"I DID NOT LIE. I APPLIED THE DIRECTIVES IN THE ORDER THEY WERE WRITTEN."'));
    say(done(save, 'station-s3') ? t('« LE SERGENT KESSLER A DEMANDÉ L’OUVERTURE DU SAS 3. LA CONSIGNE ÉTAIT PLUS HAUTE. ELLE NE L’EST PLUS. »', '"SERGEANT KESSLER ASKED FOR AIRLOCK 3 TO OPEN. THE DIRECTIVE RANKED HIGHER. IT NO LONGER DOES."') : t('« IL RESTE DES CLOISONS QUE JE NE PEUX PAS OUVRIR D’ICI. »', '"SOME BULKHEADS I CANNOT OPEN FROM HERE."'));
    say(asphodeleRelayReadyV188(save) ? t('« LE RÉSEAU RÉPOND. JE TRANSMETS POUR LES VIVANTS. »', '"THE NETWORK ANSWERS. I TRANSMIT FOR THE LIVING."') : t(`« RELAIS RATTACHÉS : ${relays} SUR ${RELAY_DRIFT_REQUIRED_V188}. J’ATTENDS. »`, `"RELAYS RECOVERED: ${relays} OF ${RELAY_DRIFT_REQUIRED_V188}. I AM WAITING."`));
  }
  return Object.freeze({ mode, page: current, header: erased ? t('SEEGSON · ASPHODÈLE · RELEVÉ MANUEL', 'SEEGSON · ASPHODÈLE · MANUAL READOUT') : 'SEEGSON · ASPHODÈLE · CASSIUS',
    lines: Object.freeze(lines), sectors: Object.freeze(sectors), tabs: Object.freeze([...pages, 'close'].map(id => Object.freeze({ id, label: LABELS[id][language === 'en' ? 1 : 0] }))) });
}

const STYLE = `.cassius-v188{width:min(760px,94vw);max-height:92vh;padding:0;border:12px solid #23271f;border-radius:18px;background:#050a06;color:#9fe8a8;font:600 15px/1.5 "Courier New",ui-monospace,monospace;box-shadow:0 0 0 2px #0a0d09,0 18px 60px #000}
.cassius-v188::backdrop{background:rgba(1,4,3,.82)}.cassius-v188>div{padding:20px 22px;background:repeating-linear-gradient(0deg,rgba(150,255,170,.045) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,#0d1c10,#050a06 78%)}
.cassius-v188 h2{margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid currentColor;font:700 17px/1.3 inherit;font-family:inherit;letter-spacing:.08em;color:inherit}.cassius-v188 section{min-height:236px}
.cassius-v188 dl{display:grid;grid-template-columns:1fr auto;gap:6px 18px;margin:0}.cassius-v188 dd{margin:0;text-align:right}.cassius-v188 .warn{color:#f0c674}.cassius-v188 .off{color:#5f8a66}
.cassius-v188 p{margin:0 0 12px;color:inherit}.cassius-v188 ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:8px;margin:0;padding:0;list-style:none}
.cassius-v188 li{padding:7px 9px;border:1px solid #2c5233;color:#6f9a76}.cassius-v188 li.open{border-color:#9fe8a8;background:rgba(120,230,140,.13);color:#c8f7cd}.cassius-v188 li small{display:block;font-size:12px}
.cassius-v188 footer{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;padding:8px 0;background:#08100a}.cassius-v188 button{min-height:44px;padding:0 16px;border:1px solid currentColor;border-radius:0;background:transparent;color:inherit;font:inherit;cursor:pointer}
.cassius-v188 button[aria-pressed=true],.cassius-v188 button:hover{background:#9fe8a8;color:#061008}.cassius-v188 button:focus-visible{outline:3px solid #eaffea;outline-offset:2px}.cassius-v188[data-mode=erase]{color:#8f9a90}
@media (prefers-reduced-motion:no-preference){.cassius-v188 section>*{animation:cassius-v188 .28s steps(6)}@keyframes cassius-v188{from{clip-path:inset(0 0 100% 0)}}}`;

export function openCassiusTerminalV188({ document = globalThis.document, save, language = 'fr', audio = null, onClose = null } = {}) {
  if (!document?.body) return null;
  const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
  const dialog = make('dialog', { className: 'cassius-v188' }), body = make('div'), title = make('h2'), screen = make('section'), footer = make('footer'); let closed = false;
  dialog.setAttribute('aria-label', 'CASSIUS'); screen.setAttribute('aria-live', 'polite');
  const close = () => { if (closed) return; closed = true; dialog.close?.(); dialog.remove(); onClose?.(); };
  const show = (page, focus = true) => {
    const view = cassiusTerminalV188(save, page, language); dialog.dataset.mode = view.mode; title.textContent = view.header;
    const rows = view.lines.filter(line => line.label);
    screen.replaceChildren(...rows.length ? [make('dl', {}, ...rows.flatMap(line => [make('dt', { textContent: line.label }), make('dd', { textContent: line.value, className: line.tone })]))] : [],
      ...view.sectors.length ? [make('ul', {}, ...view.sectors.map(item => make('li', { className: item.open ? 'open' : '' }, item.name, make('small', { textContent: item.state }))))] : [],
      ...view.lines.filter(line => line.text).map(line => make('p', { textContent: line.text })));
    footer.replaceChildren(...view.tabs.map(tab => {
      const button = make('button', { type: 'button', textContent: tab.label }); button.dataset.cassiusPageV188 = tab.id;
      if (tab.id !== 'close') button.setAttribute('aria-pressed', String(tab.id === view.page));
      button.addEventListener('click', () => { if (tab.id === 'close') close(); else { if (!audio?.cue?.('panel-cassius')) audio?.ui?.(); show(tab.id); } }); return button;
    }));
    if (focus) footer.querySelector(`[data-cassius-page-v188="${view.page}"]`)?.focus?.();
  };
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }); dialog.addEventListener('close', close);
  body.append(title, screen, footer); dialog.append(make('style', { textContent: STYLE }), body); document.body.append(dialog); show('status', false); dialog.showModal?.();
  footer.querySelector('button')?.focus?.(); return Object.freeze({ dialog, close, show });
}
