/** Tantalus October workshop archive (PR #90): workbooks, reports and review boards.
 * Exact source-only admission: 24 files under archives/chatgpt-2026-12/atelier-octobre (from f5c2d3f06dc2574c20c3781db4f38e6aef59c65e).
 * None of them ever enters a playable build; any added, missing or changed byte is refused.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const CHATGPT_ATELIER_20261205_ROOT = 'archives/chatgpt-2026-12/atelier-octobre';
export const CHATGPT_ATELIER_20261205_FILES = Object.freeze([
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_ARSENAL_COMPLET_SUIVI_V174.xlsx",
    "bytes": 177039,
    "sha256": "ec6c9413e77b3ead6bbed7181bb83329c160b4b7ae3dc7ca40c8f555eddc6caf"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_ARSENAL_COMPLET_SUIVI_V193.xlsx",
    "bytes": 177480,
    "sha256": "ea840e905cdb870432f44e6b6d4c4ed5eb7a11a57044212d1c2bac4fa50be743"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_COSTUMES_V175_OVERVIEW(1).jpg",
    "bytes": 301358,
    "sha256": "cfd0d66235a07ccf2518913a122b23a4812375b622dd0d9833b5b456adc2cb5b"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_COSTUMES_V175_OVERVIEW.jpg",
    "bytes": 301358,
    "sha256": "cfd0d66235a07ccf2518913a122b23a4812375b622dd0d9833b5b456adc2cb5b"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_EXCEL_MANQUANTS_CUMULATIF_V196_20261031.xlsx",
    "bytes": 370286,
    "sha256": "6ab69d421d0e03399dc3028f49430a6b2b550797053325cf35e9e2ef49aa213d"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_FIDELITE_COSTUMES_RIG_V190.xlsx",
    "bytes": 38864,
    "sha256": "764c086f11c684a51f19be6b7203f86d283a3da4c296a378c167c14e4db57ac3"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_SUIVI_FIDELITE_1TO1_V194_20261031.xlsx",
    "bytes": 80808,
    "sha256": "c795fd42fd9420bc89396c7d4eeec4eb1b29d7857980ed2e19a16dfe7406c895"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_TOUT_LES_EXCEL_OUVERTS_V197_20261031.xlsx",
    "bytes": 830494,
    "sha256": "a13884b21107b53a277254564a6f704229d0a1d419934b63713466a141b5dd08"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V176_8_ATLAS_BBOX(1).jpg",
    "bytes": 921554,
    "sha256": "f1ff25a70e05d999730458ec1ff2041a4b5318e8c30c0853663b21f6b7a69d23"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V176_8_ATLAS_BBOX.jpg",
    "bytes": 921554,
    "sha256": "f1ff25a70e05d999730458ec1ff2041a4b5318e8c30c0853663b21f6b7a69d23"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V176_BROWSER_QA.json",
    "bytes": 610,
    "sha256": "fa55008711f66b14085555b77893109746d8fc345153e3ad02632378e8d7fcaf"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V176_PIXEL_ROUNDTRIP_REPORT.json",
    "bytes": 2179,
    "sha256": "0c56ffd7bd79ffe9b5411b0fc0bc975a315a4aef805aac6ecfa398793bf22106"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V177_TOPOLOGY_QA.zip",
    "bytes": 14078,
    "sha256": "ab3c661c08e764ad44c160558e8098e13295b28995d2961c7e51dfaf52a19461"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V178_CALIBRATION_PREVIEW(1).png",
    "bytes": 409699,
    "sha256": "c16cbace75b020fd9502ffc05285691b5f57c501e4fcac9c64feb047a224ff6f"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/ALIENS_TANTALUS_V178_CALIBRATION_PREVIEW.png",
    "bytes": 409699,
    "sha256": "c16cbace75b020fd9502ffc05285691b5f57c501e4fcac9c64feb047a224ff6f"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/QA_40_HEROS_ALIEN_CONTACTS_20261031(1).jpg",
    "bytes": 178351,
    "sha256": "7675cebe001b393804ef684a4ae4d4a45b34c8f0b4864e67fc0cea2dc766bf5d"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/QA_40_HEROS_ALIEN_CONTACTS_20261031.jpg",
    "bytes": 178351,
    "sha256": "7675cebe001b393804ef684a4ae4d4a45b34c8f0b4864e67fc0cea2dc766bf5d"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/QA_VILAINS_ALIEN_V16_CONTACTS_20261031(1).jpg",
    "bytes": 291938,
    "sha256": "2f8ed303e83676f5f94ec416a252a457951c8c55aea16355c43833dbb8a3a9d0"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/QA_VILAINS_ALIEN_V16_CONTACTS_20261031.jpg",
    "bytes": 291938,
    "sha256": "2f8ed303e83676f5f94ec416a252a457951c8c55aea16355c43833dbb8a3a9d0"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/TANTALUS_SPRITES_REVIEW_V194_INVENTAIRE.csv",
    "bytes": 36152,
    "sha256": "a393e8cca8e98cfe42addee2bd299b37a1ea3cf256fb75c0f7ddc5df907d7c4e"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/TANTALUS_SPRITES_REVIEW_V194_QA.json",
    "bytes": 1558,
    "sha256": "827513831cf1ae77550b304418ec5ac4ea95895a91db2f3db4ad7a1f624a5d9d"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/TANTALUS_V194_BACKLOG_403_PERSONNAGES.csv",
    "bytes": 276466,
    "sha256": "5d70cdda5025f11bb13c18ee9bfeb93bb4919f7e75e049a6b5f01aa328ab9c1b"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/TANTALUS_V194_BACKLOG_VILAINS_V16_MANQUANTS.csv",
    "bytes": 15439,
    "sha256": "e4f44a8a127a5912fef21eea7bec65c9584ed617e8dbb1b5203399fa21c814be"
  },
  {
    "path": "archives/chatgpt-2026-12/atelier-octobre/review_board(1).jpg",
    "bytes": 279260,
    "sha256": "53d7db477e5305e2eaf9e2a61719b3cfa043bad078c524192cf9662b754c12e0"
  }
].map(row => Object.freeze(row)));
export const CHATGPT_ATELIER_20261205_TOOLING = Object.freeze(['scripts/public-chatgpt-atelier-admission-20261205.mjs', 'scripts/verify-chatgpt-atelier-admission-20261205.mjs']);
const files = new Map(CHATGPT_ATELIER_20261205_FILES.map(row => [row.path, row]));
const directories = new Set(["archives/chatgpt-2026-12/atelier-octobre"]);

/** null outside the subtree; otherwise an exact, source-only decision. */
export function publicChatgptAtelier20261205Admission(path, { directory = false, built = false } = {}) {
  if (CHATGPT_ATELIER_20261205_TOOLING.includes(path)) return !directory && !built;
  if (typeof path !== 'string' || (path !== CHATGPT_ATELIER_20261205_ROOT && !path.startsWith(CHATGPT_ATELIER_20261205_ROOT + '/'))) return null;
  if (built) return false;
  return directory ? directories.has(path) : files.has(path);
}

/** Source: every pinned file has its exact bytes and nothing else is present.
 * Built: the subtree is absent. */
export async function verifyChatgptAtelier20261205(root, { built = false } = {}) {
  const base = resolve(root);
  if (built) {
    try { await lstat(join(base, CHATGPT_ATELIER_20261205_ROOT)); }
    catch (error) { if (error?.code === 'ENOENT') return { ok: true, built: true, files: 0 }; throw error; }
    throw new Error('Source-only archive must not be present in a built distribution: ' + CHATGPT_ATELIER_20261205_ROOT);
  }
  const seen = new Set();
  async function walk(relative) {
    for (const entry of await readdir(join(base, relative), { withFileTypes: true })) {
      const path = relative + '/' + entry.name;
      assert.equal(entry.isSymbolicLink(), false, 'Archive symlink: ' + path);
      if (entry.isDirectory()) { assert.ok(directories.has(path), 'Unapproved archive directory: ' + path); await walk(path); continue; }
      const expected = files.get(path);
      assert.ok(expected && entry.isFile(), 'Unapproved archive member: ' + path);
      const bytes = await readFile(join(base, path));
      assert.equal(bytes.length, expected.bytes, 'Changed archive size: ' + path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, 'Changed archive bytes: ' + path);
      seen.add(path);
    }
  }
  await walk(CHATGPT_ATELIER_20261205_ROOT);
  for (const path of files.keys()) assert.ok(seen.has(path), 'Missing archive member: ' + path);
  return { ok: true, built: false, files: seen.size };
}
