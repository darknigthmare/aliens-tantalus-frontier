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
/** Additive visual derivative; the reviewed V188 translation above keeps its bytes. */
export const ALIEN_BLACKOUT_ENGLISH_ART_PATH_PASS8 = '/dlc/alien-blackout/visual-pass8-en.html';
const HOST_PATHS = new Set(['/', '/index.html']);
const ATTRIBUTES = ['title', 'aria-label', 'placeholder', 'alt'];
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
  const cache = new Map();
  const translate = value => {
    if (typeof value !== 'string' || !/[A-Za-zÀ-ÿ]/.test(value)) return value;
    if (cache.has(value)) return cache.get(value);
    const lead = value.match(/^\s*/)[0], tail = value.slice(lead.length).match(/\s*$/)[0];
    let core = value.slice(lead.length, value.length - tail.length), out = core;
    for (const rule of voice) if (rule.test.test(out)) { out = out.replace(rule.test, rule.to); break; }
    if (exact.has(out)) out = exact.get(out);
    else for (const [from, to] of patterns) if (from.test(out)) { out = out.replace(from, to); break; }
    const result = out === core ? value : lead + out + tail;
    if (cache.size < 4000) cache.set(value, result);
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
  const elements = root.nodeType === 1 ? [root, ...root.querySelectorAll('*')] : [...doc.querySelectorAll('*')];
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
    const frame = doc.querySelector(rule.selector);
    if (frame && frame.getAttribute('src') !== rule.src) frame.setAttribute('src', rule.src);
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

function watchChildFrames(win, expedition, language) {
  const tick = () => {
    for (const frame of win.document.querySelectorAll('iframe')) {
      let child = null;
      try { child = frame.contentWindow; if (!child?.document || child.location.href === 'about:blank') continue; } catch { continue; }
      if (!child.document[INSTALLED] && child.document.documentElement) installExpeditionVoiceV188(child, { expedition, language });
    }
  };
  win.setInterval(tick, 40);
  tick();
}

/** Starts the host frame page (dlc/expedition-voice/index.html): `?x=<id>` names one of the frame targets. */
export function startExpeditionFrameV188(win = globalThis) {
  const doc = win.document, id = new URLSearchParams(win.location.search).get('x');
  const target = Object.hasOwn(EXPEDITION_FRAME_TARGETS_V188, id) ? EXPEDITION_FRAME_TARGETS_V188[id] : null;
  if (!target) { win.location.replace('/'); return null; }
  const language = readExpeditionLanguageV188(win.localStorage), spec = EXPEDITION_VOICE_TEXTS_V188[id] || {};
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
  const tick = () => {
    let child = null;
    try { child = frame.contentWindow; if (!child?.document?.documentElement || child.location.href === 'about:blank') return; } catch { return; }
    if (HOST_PATHS.has(child.location.pathname)) return;
    if (!child.document[INSTALLED]) installExpeditionVoiceV188(child, { expedition: id, language });
  };
  win.setInterval(tick, 30);
  return { id, target, language };
}
