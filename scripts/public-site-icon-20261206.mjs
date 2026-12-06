/** The site icon at /favicon.ico (owner decision 2026-12-06, review E, RM-5-b-4), additive admission.
 *
 * Covenant opened directly (/dlc/covenant/) declares no icon, so the browser asks for /favicon.ico. Its page is
 * pinned and stays byte-identical; instead the site root gains the icon every browser falls back to. The file is
 * derived, byte for byte, from the game's published 192 px icon: an ICO header and one directory entry wrapping
 * the PNG unchanged (PNG-in-ICO). The same fallback serves every other expedition page without an icon link
 * (Hors des ombres, La Mer des Chagrins). Vercel serves a file before any rewrite, so the SPA fallback is untouched.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const SITE_ICON_SOURCE_20261206 = 'assets/openai/pwa/tantalus-frontier-icon-192-v68.png';
export const SITE_ICON_20261206 = Object.freeze({ path: 'favicon.ico', bytes: 45939, sha256: '07b2c97e0b903460203a6709b7cf9f1b79541adab11a81e7b5cd3cef4f5b7023' });
export const SITE_ICON_SOURCE_ONLY_20261206 = Object.freeze(['scripts/public-site-icon-20261206.mjs']);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** ICO (one image, 192 × 192, 32 bpp) wrapping the PNG bytes unchanged. */
export function siteIconBytes20261206(png) {
  assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG');
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
  head.writeUInt8(width >= 256 ? 0 : width, 6); head.writeUInt8(height >= 256 ? 0 : height, 7);
  head.writeUInt8(0, 8); head.writeUInt8(0, 9); head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
  head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

/** null outside this delivery; the icon in source and build; this module in source only. */
export function siteIconPathAdmission20261206(path, { directory = false, built = false } = {}) {
  if (SITE_ICON_SOURCE_ONLY_20261206.includes(path)) return !directory && !built;
  if (path === SITE_ICON_20261206.path) return !directory;
  return null;
}

/** The icon has its pinned bytes and is exactly the derivation of the published 192 px icon. */
export async function verifySiteIcon20261206(root) {
  const content = await readFile(join(resolve(root), SITE_ICON_20261206.path));
  assert.equal(content.length, SITE_ICON_20261206.bytes, 'Changed site icon size');
  assert.equal(sha256(content), SITE_ICON_20261206.sha256, 'Changed site icon bytes');
  assert.ok(content.equals(siteIconBytes20261206(await readFile(join(resolve(root), SITE_ICON_SOURCE_20261206)))), 'The site icon is the game icon');
  return { ok: true };
}

export async function copySiteIcon20261206(root, output) {
  await verifySiteIcon20261206(root);
  await copyFile(join(resolve(root), SITE_ICON_20261206.path), join(resolve(output), SITE_ICON_20261206.path));
  return 1;
}
