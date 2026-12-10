/** One visual-only derivation of the immutable Blackout portable. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BLACKOUT_PASS8_BASE_SHA = '4fe4dc1a1c99803e77867f8b1956208b33dda1e149df09499d4c280a69831b16';
export const BLACKOUT_PASS8_ENGLISH_BASE_SHA = 'b4628dd601dd78dcd9c1436e8a778009686c1608acc42039c97e2b6c4b010de0';
const original = "const imgs={};const ready=Promise.all(Object.entries(BO_ASSETS).map(([k,s])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{imgs[k]=im;resolve();};im.onerror=resolve;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);})));";
const successor = `/* PASS8: only the existing screenwide image may use a raster. Its original SVG remains the load-error fallback. */
const imgs={};const ready=Promise.all(Object.entries(BO_ASSETS).map(([k,s])=>new Promise(resolve=>{
 const im=new Image();
 im.onload=()=>{imgs[k]=im;resolve();if(k==='screenwide'){
  const raster=new Image();raster.onload=()=>{if(raster.complete&&raster.naturalWidth===1122&&raster.naturalHeight===1402)imgs[k]=raster;};
  raster.onerror=()=>{};raster.src='./art-pass8/screenwide.png';
 }};
 im.onerror=resolve;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
})));`;

export function deriveBlackoutArtPass8(source, { english = false } = {}) {
  assert.equal(createHash('sha256').update(source).digest('hex'), english ? BLACKOUT_PASS8_ENGLISH_BASE_SHA : BLACKOUT_PASS8_BASE_SHA, 'Changed immutable Blackout portable');
  const text = source.toString('utf8');
  assert.equal(text.split(original).length, 2, 'The closed native image factory must occur exactly once');
  return Buffer.from(text.replace(original, successor));
}

export async function buildBlackoutArtPass8(root) {
  const base = resolve(root);
  const source = await readFile(resolve(base, 'dlc/alien-blackout/index.html'));
  const result = deriveBlackoutArtPass8(source);
  await writeFile(resolve(base, 'dlc/alien-blackout/visual-pass8.html'), result);
  const englishSource = await readFile(resolve(base, 'dlc/expedition-voice/alien-blackout-en.html'));
  const english = deriveBlackoutArtPass8(englishSource, { english: true });
  await writeFile(resolve(base, 'dlc/alien-blackout/visual-pass8-en.html'), english);
  return { french: { bytes: result.length, sha256: createHash('sha256').update(result).digest('hex') },
    english: { bytes: english.length, sha256: createHash('sha256').update(english).digest('hex') } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify(await buildBlackoutArtPass8(process.cwd())));
}
