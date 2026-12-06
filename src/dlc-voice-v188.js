// V188 — expedition voice layer (owner decisions of 2026-12-06: RM-5-b-2, RM-7-b, RM-7-c and « every DLC follows the
// game's English setting »).
//
// The expedition pages are reviewed, byte-pinned deliveries: their bytes are not rewritten here. The host applies, from
// outside, what the owner decided for each of them:
//   - the production lines (version numbers, « adaptation non officielle », prototype and placeholder notes) are said
//     in the universe's voice; the real fan-work notice stays, as a credits line;
//   - the language saved by the game (`atf-language-v185`) is followed: English where a reviewed text exists
//     (src/dlc-voice-texts-v188.js), the expedition's own French elsewhere;
//   - Hors des ombres gets a direct « Retour au Tantalus » on its title (RM-7-c), through its own exit action (which
//     saves the chronicle first);
//   - a return to the Tantalus asked from inside the host frame leaves the frame (the whole tab goes back).
// The layer works on text nodes, a few attributes and Canvas text, in the page and in its same-origin frames. It never
// reads or writes an expedition save, nor the Tantalus profile; it only reads the saved language.
import { EXPEDITION_VOICE_TEXTS_V188 } from './dlc-voice-texts-v188.js';

export const EXPEDITION_LANGUAGE_KEY_V188 = 'atf-language-v185';
export const EXPEDITION_FRAME_PATH_V188 = '/dlc/expedition-voice/';
/** Frame targets: the expeditions whose own pages are pinned are opened inside the host frame. */
export const EXPEDITION_FRAME_TARGETS_V188 = Object.freeze({
  'avp-2004': '/src/dlc/avp-2004/index.html',
  'alien-isolation': '/dlc/alien-isolation/index.html',
  'alien-blackout': '/dlc/alien-blackout/expedition.html',
  covenant: '/dlc/covenant/?from=tantalus',
  'hors-des-ombres': '/dlc/alien-hors-des-ombres/index.html',
  'mer-des-chagrins': '/dlc/'
});
/** English Blackout: the reviewed page with its player text translated (scripts/build-alien-blackout-english-v188.mjs). */
export const ALIEN_BLACKOUT_ENGLISH_PATH_V188 = '/dlc/expedition-voice/alien-blackout-en.html';
const HOST_PATHS = new Set(['/', '/index.html']);
const ATTRIBUTES = ['title', 'aria-label', 'placeholder', 'alt'];
const ATTRIBUTE_SELECTOR = ATTRIBUTES.map(name => `[${name}]`).join(',');
const INSTALLED = Symbol.for('atf.expedition-voice.v188');

export function readExpeditionLanguageV188(storage = null) {
  try { return (storage || globalThis.localStorage)?.getItem(EXPEDITION_LANGUAGE_KEY_V188) === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
}

/** The host frame address of an expedition, or null for one that opens directly. */
export function expeditionFrameHrefV188(id) {
  return Object.hasOwn(EXPEDITION_FRAME_TARGETS_V188, id) ? `${EXPEDITION_FRAME_PATH_V188}?x=${encodeURIComponent(id)}` : null;
}
/** A launch entry ({ id?, href }) rewritten to its host frame when its page is a pinned one. */
export function framedExpeditionEntryV188(entry) {
  if (!entry || typeof entry.href !== 'string') return entry;
  const id = Object.keys(EXPEDITION_FRAME_TARGETS_V188).find(key => key === entry.id || EXPEDITION_FRAME_TARGETS_V188[key] === entry.href);
  return id ? { ...entry, href: expeditionFrameHrefV188(id) } : entry;
}

/** Bound of each compiled voice's memo (distinct strings kept). */
export const EXPEDITION_VOICE_CACHE_LIMIT_V188 = 4096;

function escapeRegExp(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** Compiles one expedition's rules: voice replacements (both languages), then the English dictionary and patterns. */
export function compileExpeditionVoiceV188(id, language = 'fr') {
  const spec = EXPEDITION_VOICE_TEXTS_V188[id];
  if (!spec) return null;
  const en = language === 'en';
  const voice = (spec.voice || []).map(rule => ({ test: typeof rule.from === 'string' ? new RegExp(`^${escapeRegExp(rule.from)}$`) : rule.from,
    to: en && rule.en !== undefined ? rule.en : rule.fr }));
  const exact = new Map(en ? Object.entries(spec.en || {}) : []);
  const patterns = en ? (spec.enPatterns || []).map(([from, to]) => [from instanceof RegExp ? from : new RegExp(`^${escapeRegExp(from)}$`), to]) : [];
  // Bounded two-generation memo (owner decision 2026-12-06, voice-layer performance): a string seen again is one Map
  // lookup with no bookkeeping; once the young generation reaches the bound it becomes the old one (strings still in
  // use are promoted back on their next draw) and the previous old one is dropped. Memory stays under twice the bound
  // and a page that draws more distinct strings than the bound keeps its recent ones cached instead of running the
  // rules again on every draw.
  let young = new Map(), old = new Map();
  const rules = value => {
    if (!/[A-Za-zÀ-ÿ]/.test(value)) return value;
    const lead = value.match(/^\s*/)[0], tail = value.slice(lead.length).match(/\s*$/)[0];
    const core = value.slice(lead.length, value.length - tail.length);
    let out = core;
    for (const rule of voice) if (rule.test.test(out)) { out = out.replace(rule.test, rule.to); break; }
    if (exact.has(out)) out = exact.get(out);
    else for (const [from, to] of patterns) if (from.test(out)) { out = out.replace(from, to); break; }
    return out === core ? value : lead + out + tail;
  };
  const translate = value => {
    if (typeof value !== 'string') return value;
    let result = young.get(value);
    if (result !== undefined) return result;
    result = old.get(value);
    if (result === undefined) result = rules(value);
    if (young.size >= EXPEDITION_VOICE_CACHE_LIMIT_V188) { old = young; young = new Map(); }
    young.set(value, result);
    return result;
  };
  return { id, language, spec, translate };
}

function patchCanvas(win, translate) {
  const proto = win.CanvasRenderingContext2D?.prototype;
  if (!proto || proto[INSTALLED]) return false;
  for (const name of ['fillText', 'strokeText', 'measureText']) {
    const original = proto[name];
    if (typeof original !== 'function') continue;
    proto[name] = function (text, ...rest) { return original.call(this, typeof text === 'string' ? translate(text) : text, ...rest); };
  }
  Object.defineProperty(proto, INSTALLED, { value: true });
  return true;
}

function applyTo(root, voice) {
  const doc = root.ownerDocument || root, win = doc.defaultView;
  if (!win) return;
  const walker = doc.createTreeWalker(root, win.NodeFilter.SHOW_TEXT);
  for (let node = walker.currentNode.nodeType === 3 ? walker.currentNode : walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentNode?.nodeName;
    if (parent === 'SCRIPT' || parent === 'STYLE') continue;
    const next = voice.translate(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  }
  // Only the elements that carry one of the listed attributes (one selector query, not every element times four).
  const scope = root.nodeType === 1 ? root : doc;
  const elements = [...scope.querySelectorAll(ATTRIBUTE_SELECTOR)];
  if (root.nodeType === 1 && root.matches(ATTRIBUTE_SELECTOR)) elements.push(root);
  for (const element of elements) for (const name of ATTRIBUTES) {
    const value = element.getAttribute?.(name);
    if (value) { const next = voice.translate(value); if (next !== value) element.setAttribute(name, next); }
  }
}

function addCredits(doc, voice) {
  const credits = voice.spec.credits;
  if (!credits || doc.getElementById('expedition-voice-credits')) return;
  const host = credits.after ? doc.querySelector(credits.after) : null;
  if (credits.after && !host) return;
  const line = doc.createElement(credits.tag || 'p');
  line.id = 'expedition-voice-credits';
  line.className = 'expedition-voice-credits';
  line.textContent = voice.language === 'en' ? credits.en : credits.fr;
  line.setAttribute('style', credits.style || 'margin:.6em 0 0;font-size:10px;letter-spacing:.04em;opacity:.72;line-height:1.4');
  if (host) host.insertAdjacentElement(credits.position || 'afterend', line);
  else { line.setAttribute('style', 'position:fixed;left:8px;bottom:4px;z-index:1;margin:0;font:10px/1.3 ui-monospace,monospace;color:#9fb0aa;opacity:.7;pointer-events:none'); doc.body?.append(line); }
}

function addTitleReturn(doc, voice) {
  const rule = voice.spec.titleReturn;
  if (!rule) return;
  const container = doc.querySelector(rule.container);
  if (!container || container.querySelector('[data-expedition-voice-return]')) return;
  const button = doc.createElement('button');
  button.type = 'button';
  for (const [name, value] of Object.entries(rule.attributes || {})) button.setAttribute(name, value);
  button.setAttribute('data-expedition-voice-return', '');
  button.textContent = voice.language === 'en' ? rule.en : rule.fr;
  container.append(button);
}

function swapFrames(doc, voice) {
  for (const rule of voice.spec.frames || []) {
    if (rule.language && rule.language !== voice.language) continue;
    const attribute = rule.attribute || 'src', value = rule[attribute] ?? rule.src;
    const frame = doc.querySelector(rule.selector);
    if (frame && frame.getAttribute(attribute) !== value) frame.setAttribute(attribute, value);
  }
}

function leaveFrameOnHostReturn(win) {
  if (win === win.top || !win.navigation?.addEventListener) return false;
  win.navigation.addEventListener('navigate', event => {
    let url = null;
    try { url = new URL(event.destination.url); } catch { return; }
    if (url.origin !== win.location.origin || !HOST_PATHS.has(url.pathname)) return;
    if (!event.cancelable) return;
    event.preventDefault();
    try { win.top.location.assign(url.href); } catch { win.location.assign(url.href); }
  });
  return true;
}

/**
 * Installs the layer in one window (idempotent per document), and in its same-origin frames as they load. Returns the
 * compiled voice, or null for an unknown expedition.
 */
export function installExpeditionVoiceV188(win, { expedition, language = readExpeditionLanguageV188(win?.localStorage), childExpedition = null } = {}) {
  const doc = win?.document;
  if (!doc || doc[INSTALLED]) return doc?.[INSTALLED] || null;
  const voice = compileExpeditionVoiceV188(expedition, language);
  if (!voice) return null;
  // RM-5-b-3: an expedition opened as its own page (not in the host frame) goes to its English copy when the game is
  // saved in English (`englishPage`: the French page's paths and the copy's path). The copy installs the layer again.
  const englishPage = language === 'en' && win === win.top ? voice.spec.englishPage : null;
  if (englishPage && englishPage.from.includes(win.location.pathname)) {
    win.location.replace(englishPage.to + win.location.search + win.location.hash);
    return null;
  }
  Object.defineProperty(doc, INSTALLED, { value: voice });
  if (language === 'en') { try { doc.documentElement.lang = 'en'; } catch { /* Read-only document. */ } }
  leaveFrameOnHostReturn(win);
  patchCanvas(win, voice.translate);
  const run = () => {
    swapFrames(doc, voice);
    if (doc.body) applyTo(doc.body, voice);
    const title = voice.translate(doc.title); if (title !== doc.title) doc.title = title;
    addCredits(doc, voice); addTitleReturn(doc, voice);
  };
  run();
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', run, { once: true });
  let queued = false;
  const observer = new win.MutationObserver(records => {
    if (queued) return;
    queued = true;
    win.queueMicrotask(() => {
      queued = false;
      for (const record of observer.takeRecords().concat(records)) {
        if (record.type === 'characterData') { const next = voice.translate(record.target.nodeValue); if (next !== record.target.nodeValue) record.target.nodeValue = next; }
        else if (record.type === 'attributes') { const value = record.target.getAttribute(record.attributeName); const next = value && voice.translate(value); if (next && next !== value) record.target.setAttribute(record.attributeName, next); }
        else for (const node of record.addedNodes) if (node.nodeType === 1) applyTo(node, voice); else if (node.nodeType === 3) { const next = voice.translate(node.nodeValue); if (next !== node.nodeValue) node.nodeValue = next; }
      }
      addCredits(doc, voice); addTitleReturn(doc, voice);
    });
  });
  observer.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  // Same-origin frames (a wrapper page around its game) get the layer as each of their documents appears.
  watchChildFrames(win, childExpedition || voice.spec.child || expedition, language);
  return voice;
}

/**
 * Follows one frame element without polling (owner decision 2026-12-06, voice-layer performance): the layer is
 * installed when a document of the frame is ready, then only a frame navigation wakes it again. A navigation is
 * announced by the old document's `pagehide`; from then on, a short watch (one check per animation-free tick, 16 ms,
 * for at most 10 s) installs the layer as soon as the new document exists, before its scripts draw much. The frame's
 * `load` event is the fallback. Nothing runs while a document stays in place.
 */
export function followExpeditionFrameV188(win, frame, install) {
  if (!frame || frame[INSTALLED]) return false;
  Object.defineProperty(frame, INSTALLED, { value: true });
  let timer = 0;
  const childOf = () => {
    try {
      const child = frame.contentWindow;
      if (!child?.document?.documentElement || child.location.href === 'about:blank') return { child: null, ready: false };
      return { child, ready: true };
    } catch { return { child: null, ready: false, foreign: true }; }
  };
  const attempt = previous => {
    const { child, ready, foreign } = childOf();
    if (foreign) return true;
    if (!ready || child.document === previous) return false;
    if (!child.document[INSTALLED]) install(child);
    const current = child.document;
    try { child.addEventListener('pagehide', () => watch(current), { once: true }); } catch { /* Closed window. */ }
    return true;
  };
  const watch = previous => {
    win.clearTimeout(timer);
    const until = win.performance.now() + 10000;
    const step = () => { if (attempt(previous) || win.performance.now() > until) { timer = 0; return; } timer = win.setTimeout(step, 16); };
    step();
  };
  frame.addEventListener('load', () => attempt(null));
  watch(null);
  return true;
}

function watchChildFrames(win, expedition, language) {
  const follow = frame => followExpeditionFrameV188(win, frame, child => installExpeditionVoiceV188(child, { expedition, language }));
  for (const frame of win.document.querySelectorAll('iframe')) follow(frame);
  // Frames added later (a wrapper page that builds its game frame): mutation records, no timer. Only the top page
  // watches for them; a game document inside a frame rewrites its HUD constantly and adds no frame.
  if (win !== win.top) return;
  new win.MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.nodeName === 'IFRAME') follow(node);
      else for (const frame of node.querySelectorAll?.('iframe') || []) follow(frame);
    }
  }).observe(win.document.documentElement, { subtree: true, childList: true });
}

/** Starts the host frame page (dlc/expedition-voice/index.html): `?x=<id>` names one of the frame targets. */
export function startExpeditionFrameV188(win = globalThis) {
  const doc = win.document, id = new URLSearchParams(win.location.search).get('x');
  const known = Object.hasOwn(EXPEDITION_FRAME_TARGETS_V188, id);
  if (!known) { win.location.replace('/'); return null; }
  const language = readExpeditionLanguageV188(win.localStorage), spec = EXPEDITION_VOICE_TEXTS_V188[id] || {};
  // RM-5-b-3: in English, the expedition's English copy (dlc/expedition-english/) when it has been translated.
  const target = language === 'en' && spec.englishTarget ? spec.englishTarget : EXPEDITION_FRAME_TARGETS_V188[id];
  doc.documentElement.lang = language;
  doc.title = (language === 'en' ? spec.frameTitle?.en : spec.frameTitle?.fr) || doc.title;
  const frame = doc.getElementById('expedition-voice-frame');
  frame.title = doc.title;
  frame.addEventListener('load', () => {
    // Without the Navigation API, a return that reached the host inside the frame is lifted to the whole tab.
    try { const path = frame.contentWindow.location.pathname; if (HOST_PATHS.has(path)) { win.location.replace(frame.contentWindow.location.href); return; } } catch { /* Cross-origin: nothing to lift. */ }
    frame.focus();
  });
  frame.src = target;
  followExpeditionFrameV188(win, frame, child => {
    if (!HOST_PATHS.has(child.location.pathname)) installExpeditionVoiceV188(child, { expedition: id, language });
  });
  return { id, target, language };
}
