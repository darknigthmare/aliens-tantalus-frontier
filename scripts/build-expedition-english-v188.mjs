// V188 — the expeditions in English (owner decision 2026-12-06, RM-5-b-3).
//
// The reviewed expedition files keep their bytes. For each expedition translated so far, this script derives English
// copies of the files that carry player text (dialogue, logbooks, objectives, codex, journals, maps, HUD) from the
// French bytes and a reviewed table (scripts/expedition-english-<id>-v188.json), as Alien: Blackout's English page is
// derived by scripts/build-alien-blackout-english-v188.mjs. Nothing else changes: same code, same save keys, same data
// ids. The host voice layer (src/dlc-voice-v188.js) opens the English copy when the game is saved in English; in French
// the reviewed files are opened unchanged.
//
// Rules applied to every source file:
//   - only string literals, HTML text and the accessible attributes (title, aria-label, placeholder, alt) are replaced,
//     and only when their exact body is a reviewed table key;
//   - a literal that is markup (it contains a tag) is translated run by run (the text between tags, and the accessible
//     attributes inside tags), so the markup and the `${…}` expressions stay as reviewed;
//   - a body used anywhere as an object key, an index, a `case` label or one side of an equality is never replaced
//     (it is data, not text): the table must not list it (the build fails on such an entry);
//   - every `${…}` expression and every escape of a key must appear unchanged in its English text;
//   - a file may list reviewed `patches` (exact code, matched once) when its copy lives at another path or shows a
//     data key as text;
//   - relative URLs of a copied HTML page keep pointing at the reviewed files (a <base> element), and the relative
//     imports of a copied module point at the reviewed modules unless that module is copied too.
//
//   node scripts/build-expedition-english-v188.mjs [id…]            writes the English copies
//   node scripts/build-expedition-english-v188.mjs --check [id…]    fails if a committed copy differs from a rebuild
//   node scripts/build-expedition-english-v188.mjs --extract <id>   lists the French candidates the table lacks
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAliens1986RasterV116 } from './derive-aliens1986-raster-v116.mjs';

const root = new URL('../', import.meta.url);
export const EXPEDITION_ENGLISH_ROOT_V188 = 'dlc/expedition-english';
/** The reviewed tables, in the owner's order (2026-12-06). Expeditions without a table stay in French in game. */
export const EXPEDITION_ENGLISH_TABLES_V188 = Object.freeze({
  'aliens-1986': 'scripts/expedition-english-aliens-1986-v188.json',
  'avp-2004': 'scripts/expedition-english-avp-2004-v188.json',
  'alien-isolation': 'scripts/expedition-english-alien-isolation-v188.json',
  covenant: 'scripts/expedition-english-covenant-v188.json',
  'alien-earth': 'scripts/expedition-english-alien-earth-v188.json',
  'fleuve-de-la-douleur': 'scripts/expedition-english-fleuve-de-la-douleur-v188.json',
  'hors-des-ombres': 'scripts/expedition-english-hors-des-ombres-v188.json',
  'mer-des-chagrins': 'scripts/expedition-english-mer-des-chagrins-v188.json'
});
export const EXPEDITION_ENGLISH_BUILDER_V188 = 'scripts/build-expedition-english-v188.mjs';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
/** Pages served from a derivation of their reviewed file (the bytes a player receives), not from the file itself. */
const DERIVATIONS = Object.freeze({
  // Aliens 1986: dev.mjs and the build serve the V116 raster derivative of the preserved V114 page.
  'aliens1986-raster-v116': async () => Buffer.from((await renderAliens1986RasterV116({ root: fileURLToPath(root) })).html, 'utf8')
});

// ---------------------------------------------------------------------------------------------------------------
// JavaScript literal scanner (strings, templates with nested expressions, comments, regular expression literals).

const REGEX_PREFIX = /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\b(?:return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await))\s*$/;

/** Literal tokens of a JavaScript source: { quote, start, end, body } (start/end include the quotes). */
export function scanLiterals(code) {
  const tokens = [];
  scanCode(code, 0, code.length, tokens, false);
  return tokens;
}

function scanCode(code, i, n, tokens, stopAtBrace) {
  let depth = 0;
  while (i < n) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); i = j < 0 ? n : j; continue; }
    if (c === '/' && code[i + 1] === '*') { const j = code.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === '/') {
      const before = code.slice(Math.max(0, i - 24), i);
      if (REGEX_PREFIX.test(before)) {
        let j = i + 1, klass = false;
        while (j < n && code[j] !== '\n') {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === '[') klass = true; else if (code[j] === ']') klass = false;
          else if (code[j] === '/' && !klass) break;
          j++;
        }
        if (code[j] === '/') { i = j + 1; while (/[a-z]/.test(code[i] || '')) i++; continue; }
      }
      i++; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && code[j] !== c && code[j] !== '\n') { if (code[j] === '\\') j++; j++; }
      tokens.push({ quote: c, start: i, end: j + 1, body: code.slice(i + 1, j) });
      i = j + 1; continue;
    }
    if (c === '`') {
      let j = i + 1;
      const inner = [];
      while (j < n && code[j] !== '`') {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === '$' && code[j + 1] === '{') { j = scanCode(code, j + 2, n, inner, true); continue; }
        j++;
      }
      tokens.push({ quote: '`', start: i, end: j + 1, body: code.slice(i + 1, j) });
      tokens.push(...inner);
      i = j + 1; continue;
    }
    if (stopAtBrace) {
      if (c === '{') depth++;
      else if (c === '}') { if (depth === 0) return i + 1; depth--; }
    }
    i++;
  }
  return i;
}

/** Bodies used as data somewhere in the code: object keys, indexes, case labels, equality operands, `in` tests. */
export function dataBodies(code, tokens = scanLiterals(code)) {
  const out = new Set();
  for (const token of tokens) {
    if (token.quote === '`' && token.body.includes('${')) continue;
    const before = code.slice(Math.max(0, token.start - 12), token.start), after = code.slice(token.end, token.end + 12);
    if (/(?:[=!]==?|\bcase)\s*$/.test(before) || /^\s*[=!]==?/.test(after) || /^\s*in\b/.test(after)
      || (/\[\s*$/.test(before) && /^\s*\]/.test(after)) || (/[{,]\s*$/.test(before) && /^\s*:/.test(after))
      || /\b(?:has|get|includes|indexOf|startsWith|endsWith|getItem|setItem|querySelector(?:All)?|getElementById|closest|matches|split|replace(?:All)?|test)\(\s*$/.test(before)) out.add(token.body);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Segments: the translatable units of a literal body or an HTML fragment.

const TAG = /<\/?[A-Za-z!][^<>]*>/g;
const ATTRIBUTE = /\b(title|aria-label|placeholder|alt|data-tip|data-label)=(["'])((?:(?!\2)[^<>])+)\2/g;
const isMarkup = body => /<\/?[A-Za-z][^<>]*>/.test(body);

/** Calls visit(text) for each unit of `body` and returns the body with each unit replaced by visit's result. */
export function mapSegments(body, visit, { markup = isMarkup(body) } = {}) {
  if (!markup) return visit(body);
  let out = '', last = 0;
  for (const match of body.matchAll(TAG)) {
    out += mapRun(body.slice(last, match.index), visit);
    out += match[0].replace(ATTRIBUTE, (whole, name, quote, value) => `${name}=${quote}${visit(value)}${quote}`);
    last = match.index + match[0].length;
  }
  return out + mapRun(body.slice(last), visit);
}

function mapRun(run, visit) {
  if (!/[A-Za-zÀ-ÿ]/.test(run)) return run;
  const lead = run.match(/^\s*/)[0], tail = run.slice(lead.length).match(/\s*$/)[0];
  return lead + visit(run.slice(lead.length, run.length - tail.length)) + tail;
}

// ---------------------------------------------------------------------------------------------------------------
// Translation of one file.

function escapeFor(quote, text) {
  if (quote === '`') return text;
  return text.replace(new RegExp(`(?<!\\\\)${quote}`, 'g'), '\\' + quote);
}

/** Checks one table entry: same `${…}` expressions, same escapes, same {placeholders}, same edge whitespace. */
export function entryProblems([fr, en]) {
  const problems = [];
  if (typeof fr !== 'string' || typeof en !== 'string' || !fr || !en) return ['not a pair of non-empty strings'];
  const bag = (text, pattern) => (text.match(pattern) || []).sort().join('\u0000');
  if (bag(fr, /\$\{[^}]*\}/g) !== bag(en, /\$\{[^}]*\}/g)) problems.push('expressions differ');
  const plain = text => text.replace(/\$\{[^}]*\}/g, '');
  if (bag(plain(fr), /\{[A-Za-z0-9_]+\}|%[sd]/g) !== bag(plain(en), /\{[A-Za-z0-9_]+\}|%[sd]/g)) problems.push('placeholders differ');
  if (bag(fr, /<\/?[A-Za-z][^<>]*>/g).replace(/="[^"]*"/g, '') !== bag(en, /<\/?[A-Za-z][^<>]*>/g).replace(/="[^"]*"/g, '')) problems.push('markup differs');
  if (/\\(?![nrt'"`\\u])/.test(en.replace(/\\u[0-9a-fA-F]{4}/g, ''))) problems.push('stray backslash');
  if (/\n/.test(en) !== /\n/.test(fr)) problems.push('line breaks differ');
  if (fr.match(/^\s*/)[0] !== en.match(/^\s*/)[0] || fr.match(/\s*$/)[0] !== en.match(/\s*$/)[0]) problems.push('edge whitespace differs');
  return problems;
}

function translateCode(code, table, used, blocked) {
  const tokens = scanLiterals(code);
  const data = dataBodies(code, tokens);
  for (const body of data) if (table.has(body)) blocked.add(body);
  // Only outermost literals are rewritten; nested ones inside a template expression are reached through it.
  const outer = [];
  let reach = -1;
  for (const token of [...tokens].sort((a, b) => a.start - b.start)) { if (token.start >= reach) { outer.push(token); reach = token.end; } }
  let out = '', last = 0, count = 0;
  const translateBody = (body, quote) => {
    if (data.has(body)) return body;
    if (quote === '`' && body.includes('${')) {
      // Template with expressions: a reviewed whole body (prose around its expressions), or its static text by runs;
      // then the literals inside its expressions.
      if (table.has(body)) { used.add(body); count++; return rewriteTemplate(table.get(body), new Map(), used, blocked, () => {}, table); }
      return rewriteTemplate(body, table, used, blocked, () => count++);
    }
    return mapSegments(body, unit => {
      if (!table.has(unit) || data.has(unit)) return unit;
      used.add(unit); count++; return escapeFor(quote, table.get(unit));
    }, { markup: !table.has(body) && isMarkup(body) });
  };
  for (const token of outer) {
    out += code.slice(last, token.start);
    const next = translateBody(token.body, token.quote);
    out += token.quote + next + token.quote;
    last = token.end;
  }
  return [out + code.slice(last), count];
}

function rewriteTemplate(body, table, used, blocked, counted, codeTable = table) {
  // Split the template body into static chunks and `${…}` expressions (balanced), translate expressions as code.
  let out = '', i = 0, staticStart = 0;
  const parts = [];
  while (i < body.length) {
    if (body[i] === '\\') { i += 2; continue; }
    if (body[i] === '$' && body[i + 1] === '{') {
      parts.push({ type: 'static', text: body.slice(staticStart, i) });
      const tokens = [];
      const end = scanCode(body, i + 2, body.length, tokens, true);
      parts.push({ type: 'expr', text: body.slice(i + 2, end - 1) });
      i = end; staticStart = i; continue;
    }
    i++;
  }
  parts.push({ type: 'static', text: body.slice(staticStart) });
  // Static chunks with markup are translated by runs. Plain prose that spans expressions is a single key (the whole body)
  // and was handled by the caller.
  for (const part of parts) {
    if (part.type === 'expr') {
      const [code, count] = translateCode(part.text, codeTable, used, blocked);
      for (let k = 0; k < count; k++) counted();
      out += '${' + code + '}';
    } else {
      out += mapSegments(part.text, unit => {
        if (!table.has(unit)) return unit;
        used.add(unit); counted(); return table.get(unit);
      }, { markup: true });
    }
  }
  return out;
}

const htmlEscape = text => text.replace(/&(?![a-zA-Z]+;|#\d+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function translateHtml(html, table, used, blocked, file) {
  let count = 0;
  const parts = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/);
  const out = parts.map(part => {
    const script = part.match(/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/);
    if (script) {
      if (/type=["']?application\/(?:ld\+)?json/.test(script[1])) {
        const [json, n] = translateJsonText(script[2], table, used); count += n; return script[1] + json + script[3];
      }
      let body = script[2];
      if (file.registry) { const [next, n] = translateRegistry(body, table, used, blocked, file.registry); body = next; count += n; }
      const [code, n] = translateCode(body, table, used, blocked); count += n;
      return script[1] + code + script[3];
    }
    if (part.startsWith('<style')) return part;
    let text = part.replace(/(\b(?:aria-label|title|content|placeholder|alt)=)"([^"]+)"/g, (whole, name, value) => {
      if (!table.has(value)) return whole;
      used.add(value); count++; return `${name}"${table.get(value).replace(/"/g, '&quot;')}"`;
    });
    text = text.replace(/>([^<>]+)</g, (whole, run) => '>' + mapRun(run, unit => {
      if (!table.has(unit)) return unit;
      used.add(unit); count++; return htmlEscape(table.get(unit));
    }) + '<');
    return text;
  }).join('');
  return [out, count];
}

/** A module registry embedded as one JSON object literal (Aliens 1986): each module source is translated as code. */
function translateRegistry(body, table, used, blocked, { start, end }) {
  const from = body.indexOf(start), to = body.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`Registry markers not found: ${start} … ${end}`);
  const registry = JSON.parse(body.slice(from + start.length, to));
  let count = 0;
  for (const entry of Object.values(registry)) {
    const [code, n] = translateCode(entry.source, table, used, blocked); count += n;
    entry.source = code;
  }
  return [body.slice(0, from + start.length) + JSON.stringify(registry).replace(/<\//g, '<\\/') + body.slice(to), count];
}

function translateJsonValue(value, table, used, counter) {
  if (typeof value === 'string') {
    return mapSegments(value, unit => { if (!table.has(unit)) return unit; used.add(unit); counter.n++; return table.get(unit); });
  }
  if (Array.isArray(value)) return value.map(item => translateJsonValue(item, table, used, counter));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateJsonValue(item, table, used, counter)]));
  return value;
}

function translateJsonText(text, table, used) {
  const counter = { n: 0 };
  const value = translateJsonValue(JSON.parse(text), table, used, counter);
  return [JSON.stringify(value, null, /\n\s+"/.test(text) ? 1 : 0) + (text.endsWith('\n') ? '\n' : ''), counter.n];
}

/** A relative script of a copied page that is copied too is loaded from its English copy (the <base> would reach the reviewed one). */
function rehomeScripts(html, sourcePath, copied) {
  const sourceDir = posix.dirname(sourcePath);
  return html.replace(/(<script\b[^>]*\bsrc=")(\.?\.?\/?[^"/:][^":]*)(")/g, (whole, lead, spec, tail) => {
    if (spec.startsWith('/')) return whole;
    const target = posix.normalize(posix.join(sourceDir, spec));
    return copied.has(target) ? lead + '/' + copied.get(target) + tail : whole;
  });
}

/** Relative module specifiers of a copied module point at the reviewed module, unless that module is copied too. */
function rehomeImports(code, sourcePath, outputPath, copied) {
  const sourceDir = posix.dirname(sourcePath), outputDir = posix.dirname(outputPath);
  const rehome = spec => {
    if (!/^\.\.?\//.test(spec)) return spec;
    const target = posix.normalize(posix.join(sourceDir, spec));
    if (copied.has(target)) { let rel = posix.relative(outputDir, copied.get(target)); if (!rel.startsWith('.')) rel = './' + rel; return rel; }
    return '/' + target;
  };
  return code
    .replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.\.?\/[^'"]+)\2/g, (whole, lead, quote, spec) => lead + quote + rehome(spec) + quote)
    .replace(/(new\s+URL\(\s*)(['"])(\.\.?\/[^'"]+)\2(\s*,\s*import\.meta\.url)/g, (whole, lead, quote, spec, tail) => lead + quote + rehome(spec) + quote + tail);
}

/** Builds the English copies of one expedition from its reviewed files and table. Pure apart from reading sources. */
export async function buildExpeditionEnglishV188(id, { read = path => readFileSync(new URL(path, root)) } = {}) {
  const tablePath = EXPEDITION_ENGLISH_TABLES_V188[id];
  if (!tablePath) throw new Error(`No English table for ${id}`);
  const spec = JSON.parse(read(tablePath).toString('utf8'));
  const problems = [];
  const table = new Map();
  for (const entry of spec.entries) {
    for (const problem of entryProblems(entry)) problems.push(`${problem}: ${JSON.stringify(entry[0]).slice(0, 90)}`);
    if (table.has(entry[0])) problems.push(`duplicate key: ${JSON.stringify(entry[0]).slice(0, 90)}`);
    table.set(entry[0], entry[1]);
  }
  const copied = new Map(spec.files.map(file => [file.source, file.output]));
  const used = new Set(), blocked = new Set(), outputs = [];
  let replaced = 0;
  for (const file of spec.files) {
    const bytes = file.derive ? await DERIVATIONS[file.derive]() : read(file.source);
    if (sha256(bytes) !== file.sha256) throw new Error(`The reviewed file ${file.source} changed: its English copy must be reviewed again.`);
    if (!file.output.startsWith(`${EXPEDITION_ENGLISH_ROOT_V188}/${id}/`)) throw new Error(`Output outside the expedition's English directory: ${file.output}`);
    let text = bytes.toString('utf8'), count = 0;
    if (file.kind === 'html') {
      [text, count] = translateHtml(text, table, used, blocked, file);
      text = text.replace(/<html lang="fr"/, '<html lang="en"');
      // `served`: the URL path of the reviewed page when it is not served at its source path (Alien: Earth is served
      // from dlc/alien-earth/v12/, its sources live in modules/alien-earth/v12/).
      const base = '/' + posix.dirname(file.served || file.source) + '/';
      if (!/<base\s/i.test(text)) text = text.replace(/<head>/i, `<head><base href="${base}">`);
      text = rehomeScripts(text, file.source, copied);
    } else if (file.kind === 'js') {
      [text, count] = translateCode(text, table, used, blocked);
      text = rehomeImports(text, file.source, file.output, copied);
    } else if (file.kind === 'json') {
      [text, count] = translateJsonText(text, table, used);
    } else throw new Error(`Unknown kind ${file.kind}`);
    // `patches`: reviewed exact code changes a copy needs (Alien: Earth recognises its host page by its path; River of
    // Pain shows a data key, a passage kind, as text); each `from` must occur exactly once in the translated file.
    for (const [from, to] of file.patches || []) {
      if (text.split(from).length !== 2) throw new Error(`Patch for ${file.source} must match exactly once: ${from.slice(0, 60)}`);
      text = text.replace(from, () => to);
    }
    replaced += count;
    outputs.push({ path: file.output, content: Buffer.from(text, 'utf8') });
  }
  for (const body of blocked) problems.push(`data, not text (used as a key or compared): ${JSON.stringify(body).slice(0, 90)}`);
  const unused = [...table.keys()].filter(key => !used.has(key) && !blocked.has(key));
  return { id, outputs, replaced, entries: table.size, unused, problems, spec };
}

// ---------------------------------------------------------------------------------------------------------------
// Extraction of French candidates (review aid; the table is the reviewed result).

const FRENCH_HINT = /[àâçéèêëîïôûùüÿœæÀÂÇÉÈÊËÎÏÔÛÙÜŸŒÆ’]|\b(?:le|la|les|des|du|un|une|et|est|pour|avec|dans|sur|pas|vous|au|aux|ne|ce|cette|qui|que|son|sa|ses|leur|plus|par|en|il|elle|nous|on|se|mais|ou|sont|tout|sans)\b/i;

export function frenchCandidates(text, kind) {
  const found = new Set();
  const consider = unit => {
    const core = unit.trim();
    if (core.length < 2 || !/[A-Za-zÀ-ÿ]{2}/.test(core)) return;
    if (/^(?:https?:|data:|\.{0,2}\/|#|[a-z][\w-]*\.(?:js|mjs|css|png|svg|webp|json|html)\b)/.test(core)) return;
    if (/^[a-z0-9_$.:\-\/#%\[\]()=>]+$/.test(core) && !/[À-ÿ]/.test(core)) return; // identifiers, selectors, ids
    if (/^[\w-]+\s*:\s*[^;]+;/.test(core) || /^[.#]?[\w-]+\s*\{/.test(core)) return; // CSS
    if (/^(?:[A-Z][a-z]+)$/.test(core) && !FRENCH_HINT.test(core) && core.length < 4) return;
    if (!FRENCH_HINT.test(core) && !/^[A-ZÀ-Ü][A-Za-zÀ-ÿ’'.!?…:· -]{2,}$/.test(core) && !/\s/.test(core)) return;
    found.add(unit);
  };
  if (kind === 'json') { const walk = v => { if (typeof v === 'string') mapSegments(v, u => (consider(u), u)); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(JSON.parse(text)); return found; }
  const codeUnits = code => {
    const tokens = scanLiterals(code), data = dataBodies(code, tokens);
    for (const token of tokens) {
      if (data.has(token.body)) continue;
      if (token.quote === '`' && token.body.includes('${')) {
        // Static chunks between expressions.
        const chunks = token.body.split(/\$\{(?:[^{}]|\{[^{}]*\})*\}/);
        const prose = !isMarkup(token.body) && FRENCH_HINT.test(chunks.join(' '));
        if (prose) { consider(token.body); continue; }
        for (const chunk of chunks) mapSegments(chunk, u => (consider(u), u), { markup: true });
      } else mapSegments(token.body, u => (consider(u), u));
    }
  };
  if (kind === 'js') { codeUnits(text); return found; }
  for (const part of text.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/)) {
    const script = part.match(/^(<script\b[^>]*>)([\s\S]*?)<\/script>$/);
    if (script) {
      const registry = script[2].match(/const registry=(\{[\s\S]*\}), urls=new Map\(\);/);
      if (registry) for (const entry of Object.values(JSON.parse(registry[1]))) codeUnits(entry.source);
      else codeUnits(script[2]);
      continue;
    }
    if (part.startsWith('<style')) continue;
    for (const m of part.matchAll(/\b(?:aria-label|title|content|placeholder|alt)="([^"]+)"/g)) consider(m[1]);
    for (const m of part.matchAll(/>([^<>]+)</g)) mapRun(m[1], u => (consider(u), u));
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check'), extract = args.indexOf('--extract');
  if (extract >= 0) {
    const id = args[extract + 1];
    const spec = JSON.parse(readFileSync(new URL(EXPEDITION_ENGLISH_TABLES_V188[id], root), 'utf8'));
    const known = new Set(spec.entries.map(entry => entry[0]));
    const all = new Set();
    for (const file of spec.files) {
      const text = file.derive ? (await DERIVATIONS[file.derive]()).toString('utf8') : readFileSync(new URL(file.source, root), 'utf8');
      for (const unit of frenchCandidates(text, file.kind)) all.add(unit);
    }
    const missing = [...all].filter(unit => !known.has(unit));
    process.stdout.write(JSON.stringify(missing, null, 0).replace(/","/g, '",\n"') + '\n');
    console.error(`${id}: ${all.size} candidates, ${missing.length} not in the table`);
  } else {
    const ids = args.filter(arg => !arg.startsWith('--'));
    let failed = false;
    for (const id of ids.length ? ids : Object.keys(EXPEDITION_ENGLISH_TABLES_V188)) {
      let built;
      try { built = await buildExpeditionEnglishV188(id); } catch (error) { if (error.code === 'ENOENT' && !ids.length) continue; throw error; }
      if (built.problems.length || built.unused.length) {
        failed = true;
        console.error(`${id}: ${built.problems.length} problem(s), ${built.unused.length} unused entr(y/ies)`);
        for (const line of [...built.problems, ...built.unused.map(key => 'unused: ' + JSON.stringify(key).slice(0, 90))].slice(0, 40)) console.error('  ' + line);
        continue;
      }
      for (const output of built.outputs) {
        const target = new URL(output.path, root);
        if (check) {
          let current = null;
          try { current = readFileSync(target); } catch { /* Missing copy. */ }
          if (!current || !current.equals(output.content)) { failed = true; console.error(`${output.path} differs from a rebuild.`); }
        } else { mkdirSync(dirname(fileURLToPath(target)), { recursive: true }); writeFileSync(target, output.content); }
      }
      console.log(`${id}: ${built.entries} reviewed entries, ${built.replaced} replacements, ${built.outputs.length} file(s)${check ? ' match their rebuild' : ' written'}.`);
    }
    if (failed) process.exit(1);
  }
}
