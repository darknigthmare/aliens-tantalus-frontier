// V188 — Alien: Blackout in English (owner decision 2026-12-06, RM-7-b).
//
// The reviewed expedition page (dlc/alien-blackout/index.html, pinned by its 2026-11-25 recovery record) keeps its bytes.
// This script derives the English page from it: every reviewed French player string (JavaScript literals, HTML text and
// the accessible labels) is replaced by its reviewed English text from scripts/alien-blackout-english-v188.json. Nothing
// else changes: same code, same save key (the French and English pages share the expedition's own save), same data ids.
// The output is dlc/expedition-voice/alien-blackout-en.html, opened by the host voice layer when the game is in English.
//
//   node scripts/build-alien-blackout-english-v188.mjs           writes the page
//   node scripts/build-alien-blackout-english-v188.mjs --check   fails if the committed page differs from a rebuild
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ALIEN_BLACKOUT_RECOVERY_FILES_20261125 } from './public-alien-blackout-admissions-20261125.mjs';

const root = new URL('../', import.meta.url);
export const ALIEN_BLACKOUT_SOURCE_PATH_V188 = 'dlc/alien-blackout/index.html';
export const ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188 = 'dlc/expedition-voice/alien-blackout-en.html';
export const ALIEN_BLACKOUT_ENGLISH_TABLE_V188 = 'scripts/alien-blackout-english-v188.json';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function escapeFor(quote, text) {
  if (quote === '`') return text; // Template bodies are reviewed as source (nested expressions kept verbatim).
  return text.replace(new RegExp(`(?<!\\\\)${quote}`, 'g'), '\\' + quote);
}

/** Replaces the reviewed literals of one script body; returns [code, replaced count]. */
function translateScript(code, table, used) {
  let out = '', i = 0, count = 0;
  const n = code.length;
  while (i < n) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); const end = j < 0 ? n : j; out += code.slice(i, end); i = end; continue; }
    if (c === '/' && code[i + 1] === '*') { const j = code.indexOf('*/', i + 2); const end = j < 0 ? n : j + 2; out += code.slice(i, end); i = end; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && code[j] !== c) { if (code[j] === '\\') j++; j++; }
      const body = code.slice(i + 1, j);
      if (table.has(body)) { out += c + escapeFor(c, table.get(body)) + c; used.add(body); count++; } else out += code.slice(i, j + 1);
      i = j + 1; continue;
    }
    if (c === '`') {
      let j = i + 1, depth = 0;
      while (j < n) {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === '`' && depth === 0) break;
        if (code[j] === '$' && code[j + 1] === '{') { depth++; j += 2; continue; }
        if (code[j] === '}' && depth > 0) { depth--; j++; continue; }
        j++;
      }
      const body = code.slice(i + 1, j);
      if (table.has(body)) { out += '`' + escapeFor('`', table.get(body)) + '`'; used.add(body); count++; } else out += code.slice(i, j + 1);
      i = j + 1; continue;
    }
    out += c; i++;
  }
  return [out, count];
}

const htmlEscape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Builds the English page from the French bytes and the reviewed table. Pure: returns { html, replaced, unused }. */
export function buildAlienBlackoutEnglishV188(sourceHtml, entries) {
  const table = new Map(entries), used = new Set();
  let replaced = 0;
  const parts = sourceHtml.split(/(<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>)/);
  const html = parts.map(part => {
    if (part.startsWith('<script>')) { const [code, count] = translateScript(part.slice(8, -9), table, used); replaced += count; return '<script>' + code + '</script>'; }
    if (part.startsWith('<style>')) return part;
    let text = part.replace(/(aria-label|title|content|placeholder|alt)="([^"]+)"/g, (whole, name, value) => {
      if (!table.has(value)) return whole;
      used.add(value); replaced++; return `${name}="${table.get(value).replace(/"/g, '&quot;')}"`;
    });
    text = text.replace(/>([^<>]+)</g, (whole, value) => {
      if (!table.has(value)) return whole;
      used.add(value); replaced++; return '>' + htmlEscape(table.get(value)) + '<';
    });
    return text;
  }).join('').replace('<html lang="fr">', '<html lang="en">');
  return { html, replaced, unused: [...table.keys()].filter(key => !used.has(key)) };
}

export function readAlienBlackoutEnglishInputsV188() {
  const sourceBytes = readFileSync(new URL(ALIEN_BLACKOUT_SOURCE_PATH_V188, root));
  const record = ALIEN_BLACKOUT_RECOVERY_FILES_20261125.find(row => row.path === ALIEN_BLACKOUT_SOURCE_PATH_V188);
  if (!record || sha256(sourceBytes) !== record.sha256) throw new Error('The reviewed Alien: Blackout page changed: its English page must be reviewed again.');
  const table = JSON.parse(readFileSync(new URL(ALIEN_BLACKOUT_ENGLISH_TABLE_V188, root), 'utf8'));
  if (table.sourceSha256 !== record.sha256) throw new Error('The English table was reviewed against other bytes.');
  return { source: sourceBytes.toString('utf8'), entries: table.entries };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { source, entries } = readAlienBlackoutEnglishInputsV188();
  const { html, replaced, unused } = buildAlienBlackoutEnglishV188(source, entries);
  if (unused.length) throw new Error(`Unused English entries (${unused.length}): ${unused.slice(0, 5).map(entry => JSON.stringify(entry)).join(', ')}`);
  const target = new URL(ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188, root);
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== html) throw new Error(`${ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188} differs from a rebuild.`);
    console.log(`${ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188} matches its rebuild (${replaced} strings).`);
  } else {
    writeFileSync(target, html);
    console.log(`${ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188}: ${replaced} strings, ${Buffer.byteLength(html)} bytes, sha256 ${sha256(Buffer.from(html))}`);
  }
}
