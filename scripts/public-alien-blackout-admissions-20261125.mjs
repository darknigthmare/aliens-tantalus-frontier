/** Alien: Blackout v0.7 recovery (PR #54, preserved 2026-11-25).
 *
 * The recovered portable, modular sources, SVG assets and the interrupted
 * host-integration patches are kept as source records only. The host menu and
 * build integration were never finished, so nothing here is copied to or
 * admitted in a built distribution. Admission is exact: these 78 files
 * (pinned by size and SHA-256) and their parent directories, nothing else.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const ALIEN_BLACKOUT_ROOTS_20261125 = Object.freeze(['dlc/alien-blackout', 'docs/alien-blackout', 'modules/alien-blackout']);
export const ALIEN_BLACKOUT_RECOVERY_FILES_20261125 = Object.freeze([
  {
    "path": "dlc/alien-blackout/index.html",
    "bytes": 603801,
    "sha256": "4fe4dc1a1c99803e77867f8b1956208b33dda1e149df09499d4c280a69831b16"
  },
  {
    "path": "docs/alien-blackout/recovery-20261125/README.md",
    "bytes": 2396,
    "sha256": "7bc986b87aae3741f5b66f349853c6774e747261da99b4efe42f4b512c347320"
  },
  {
    "path": "docs/alien-blackout/recovery-20261125/host-integration.pending.patch",
    "bytes": 16535,
    "sha256": "caf840b9d181e77b6a86dd40a493cf9630cfa791c6e6cfb201d0aa88dee52c1a"
  },
  {
    "path": "docs/alien-blackout/recovery-20261125/local-recovery-inventory.md",
    "bytes": 2325,
    "sha256": "ee62bf9fcbb5198a51c3ed792bbdcc6e7af2e97e7e7e52ccb8a8d3e54b38de85"
  },
  {
    "path": "docs/alien-blackout/recovery-20261125/return-bridge.pending.patch",
    "bytes": 15277,
    "sha256": "5490234b0ca941ba63cd7ae6632921ba68bb1ea3782f184b2bae889e7f3ac65a"
  },
  {
    "path": "docs/alien-blackout/recovery-20261125/validation-summary.json",
    "bytes": 2261,
    "sha256": "9dc4219c589f30a3dd8bc1552126713ba0f9caeda4ac42d7770e1def20499b8b"
  },
  {
    "path": "modules/alien-blackout/JOUER_ALIEN_BLACKOUT_v0.7.0.html",
    "bytes": 603801,
    "sha256": "4fe4dc1a1c99803e77867f8b1956208b33dda1e149df09499d4c280a69831b16"
  },
  {
    "path": "modules/alien-blackout/README.md",
    "bytes": 5246,
    "sha256": "d76c23bd0c068ea5f39d5d8145874900776eb99a9ca4bc2482b66c836d2dcdea"
  },
  {
    "path": "modules/alien-blackout/assets/batterycell.svg",
    "bytes": 1455,
    "sha256": "a32c527cb5ddc000c94fd3228c0e5a3b489e6f910ea33c05c8ceacc08f8fcd82"
  },
  {
    "path": "modules/alien-blackout/assets/bench.svg",
    "bytes": 703,
    "sha256": "36b83d9861622dd17a79655dcaf23425e6c50f06a2c80690c360525f4b4a4fd8"
  },
  {
    "path": "modules/alien-blackout/assets/bunks.svg",
    "bytes": 746,
    "sha256": "abdf6772042216614339ae1737661dfa6284a77e4b0e2c345c27a655b1bf31f6"
  },
  {
    "path": "modules/alien-blackout/assets/cabinet.svg",
    "bytes": 818,
    "sha256": "40064eb142b8dad8392900799c71a9fd6733e53f574ebe3c86a94311c2152deb"
  },
  {
    "path": "modules/alien-blackout/assets/cabletray.svg",
    "bytes": 969,
    "sha256": "7130716256cf83b34f5f7d0191c6b32d7e9fab205a44f291ee0337ba27b11a64"
  },
  {
    "path": "modules/alien-blackout/assets/cart.svg",
    "bytes": 829,
    "sha256": "66d3ec54267201a7e6c62c3d6db7608cf5e64f2a230820913a8d7374cb6a3b53"
  },
  {
    "path": "modules/alien-blackout/assets/console.svg",
    "bytes": 1362,
    "sha256": "0a2ee117d56f810eb3fb01b5b406a4df238b34e7577624d88736cf4aa28258b2"
  },
  {
    "path": "modules/alien-blackout/assets/core.svg",
    "bytes": 1372,
    "sha256": "d528eff7dc1048d68cd6206c0d6005dd4aadce16604c692dd75dae3a7287d2fc"
  },
  {
    "path": "modules/alien-blackout/assets/crate.svg",
    "bytes": 741,
    "sha256": "49b882ca0012e1a5ba189e6469a2b8c56d3468f2563a613b9920ae0467fe2289"
  },
  {
    "path": "modules/alien-blackout/assets/culturetray.svg",
    "bytes": 2076,
    "sha256": "4057c12a05048284bb82cf8c9c36878fda591ce8b7e89baadcd40978aee0deae"
  },
  {
    "path": "modules/alien-blackout/assets/culturewindow.svg",
    "bytes": 674,
    "sha256": "6e5eb01d5bec29b4370473648e425b7c47272dc680a5dd2745d4a2fabb98b8f4"
  },
  {
    "path": "modules/alien-blackout/assets/desk.svg",
    "bytes": 786,
    "sha256": "8ccc8b6df8554a7ad8d933a2d67ada6558e6b6326afcd3d8c7fff2faaadfba39"
  },
  {
    "path": "modules/alien-blackout/assets/extinguisher.svg",
    "bytes": 851,
    "sha256": "542cd0c6e4cdf17a4ad27b4a37e331b730843746d988f90bf5dab9fe2096b5ce"
  },
  {
    "path": "modules/alien-blackout/assets/filter.svg",
    "bytes": 969,
    "sha256": "486605ab34304781b7c8337e7793665607e1fc1ec16fc8f2c62abea72b487c67"
  },
  {
    "path": "modules/alien-blackout/assets/firstaid.svg",
    "bytes": 704,
    "sha256": "fb3ee5a344903c7651f9dafc0bee0c70e832cde9ba803cd93d789dc4cec121a7"
  },
  {
    "path": "modules/alien-blackout/assets/fridge.svg",
    "bytes": 743,
    "sha256": "49b43b2e394d353113d8d87330300bf8a214e8163d24778e4cd9d16c103d18b7"
  },
  {
    "path": "modules/alien-blackout/assets/hose.svg",
    "bytes": 904,
    "sha256": "34dcdb12054223ee266dd3077c46f8ad788398046c0b4963dd1f8c507086e4e3"
  },
  {
    "path": "modules/alien-blackout/assets/labtable.svg",
    "bytes": 797,
    "sha256": "2d50e3b04e682001d029e74561bd4ad8d3e5fa66a49ba71e45f25671b112238c"
  },
  {
    "path": "modules/alien-blackout/assets/light.svg",
    "bytes": 576,
    "sha256": "9dd6003f360d509502f0f03c455139ee8fc63997afa8409ff749e1461140f4c2"
  },
  {
    "path": "modules/alien-blackout/assets/locker.svg",
    "bytes": 1562,
    "sha256": "c4a989d1d12acee8c1ce26a7c267ce6ddfbd35446efabeb96c245c38709e1a0e"
  },
  {
    "path": "modules/alien-blackout/assets/monitor.svg",
    "bytes": 739,
    "sha256": "69cea34213f23e7a2ef4bedd3a6230db43c50dea55cfe225985dd267029a80f0"
  },
  {
    "path": "modules/alien-blackout/assets/mug.svg",
    "bytes": 631,
    "sha256": "a9e0a8e9a82cafd9684c8d04308184ee0ac8e5accee20e4e77e88d03f821b8b0"
  },
  {
    "path": "modules/alien-blackout/assets/mycelium.svg",
    "bytes": 2096,
    "sha256": "16360d657848e5fba47201f1d38406152287929f765c46454eb8db5ed2b5d58f"
  },
  {
    "path": "modules/alien-blackout/assets/oxygen.svg",
    "bytes": 847,
    "sha256": "96eadc26df7cf6b41efe160305be1f815e1a8a88425db2da8cd6138a58f086f8"
  },
  {
    "path": "modules/alien-blackout/assets/palletjack.svg",
    "bytes": 722,
    "sha256": "fedcf4383bec19716a7b275ab8cc1805a7e65d67a0b3327a8f1812115dcbccf8"
  },
  {
    "path": "modules/alien-blackout/assets/pipe.svg",
    "bytes": 685,
    "sha256": "12ae07d135b0ba24d8fdaae277712227b105e9ca0dd14027235290114d63c545"
  },
  {
    "path": "modules/alien-blackout/assets/rack.svg",
    "bytes": 1126,
    "sha256": "fdd3be96eb4784bd80debbbec40a9e1142941144f514e2c4e0c00472adb71df0"
  },
  {
    "path": "modules/alien-blackout/assets/resin.svg",
    "bytes": 704,
    "sha256": "a518bd8a46ceb2e3f55be286e9aa24bb4bf07543484a9ca9977904ec83e82eba"
  },
  {
    "path": "modules/alien-blackout/assets/screenwide.svg",
    "bytes": 965,
    "sha256": "61f94927b7bc482a73cad841193e60aeeb07d4e0e4b4fc92b60371734ffd5ab5"
  },
  {
    "path": "modules/alien-blackout/assets/scrubber.svg",
    "bytes": 729,
    "sha256": "116d9c9e3d5f537059d8c7c0a2f66c88ca4dd1d593292131c0a3a5bff523d997"
  },
  {
    "path": "modules/alien-blackout/assets/seatrow.svg",
    "bytes": 867,
    "sha256": "5d262e8a8028ae7665989246ac660c36a281238f67633ebc64479eb0a6d3a022"
  },
  {
    "path": "modules/alien-blackout/assets/server.svg",
    "bytes": 1556,
    "sha256": "a327229ae4f05f87bce7f73beba0fa69bcad99ce8a0738249201dd9ad7a2d3ea"
  },
  {
    "path": "modules/alien-blackout/assets/sign.svg",
    "bytes": 678,
    "sha256": "96b9967ceaebe86357c01c36cb138b620044b0506ece6758dc289d492a0660f3"
  },
  {
    "path": "modules/alien-blackout/assets/specimen.svg",
    "bytes": 839,
    "sha256": "a846f286fb4e67186160e30aa59329496677689869ccafad50f884d27b3c97c2"
  },
  {
    "path": "modules/alien-blackout/assets/straps.svg",
    "bytes": 601,
    "sha256": "daded46864a219584d282f118abdb7f6277bd8a348bb1e32677f52f7b4a2859e"
  },
  {
    "path": "modules/alien-blackout/assets/toolpanel.svg",
    "bytes": 3990,
    "sha256": "a42b8031756204549738fe005dde43b3aae502cbd3bb6389c9f1e944ca555d85"
  },
  {
    "path": "modules/alien-blackout/assets/trash.svg",
    "bytes": 666,
    "sha256": "6b08d8af4f346db074f3531382c8c8f0b5ba8b8c294fcb911c4afc7ec5b686e5"
  },
  {
    "path": "modules/alien-blackout/assets/valve.svg",
    "bytes": 1153,
    "sha256": "1bea3c6bc418297e5970f1af871478826fce9206f272cc575c56e911d5bbe1bd"
  },
  {
    "path": "modules/alien-blackout/assets/vent.svg",
    "bytes": 930,
    "sha256": "04f2151317ef835ff50dceb0ade416609b7e1d583e4073ef7394cbe88b45cf9e"
  },
  {
    "path": "modules/alien-blackout/assets/washer.svg",
    "bytes": 836,
    "sha256": "52cb7c7490596535941778e66a1f0b3b2809333659403221bab05324eec44419"
  },
  {
    "path": "modules/alien-blackout/assets/workbench.svg",
    "bytes": 770,
    "sha256": "35b981c97427e620dfaf2a61a9e5b84a858fc614f3eff1b8f0586ca1a0903b0f"
  },
  {
    "path": "modules/alien-blackout/index.html",
    "bytes": 11902,
    "sha256": "967a7b46241042b44c752d5a7fdd6e8df15059fde342b986bf3d3fef9a0b8bf6"
  },
  {
    "path": "modules/alien-blackout/src/app.js",
    "bytes": 24274,
    "sha256": "4d5eb3c54eff49beee2d11dc30598bac03c865f83d0bcb84b89ebaceae05a301"
  },
  {
    "path": "modules/alien-blackout/src/architecture-v7.js",
    "bytes": 7629,
    "sha256": "d964be641944b96cf5d173a28d533942986975b89358ec306ce585e71651314d"
  },
  {
    "path": "modules/alien-blackout/src/assets-v7.js",
    "bytes": 6236,
    "sha256": "1711015ace9b1da8c80dc58a5a7ce2e0ce5d8f5c09cd2fc99cbd73044422cbcf"
  },
  {
    "path": "modules/alien-blackout/src/assets.js",
    "bytes": 40755,
    "sha256": "07073057cbf2480c4a6ac7a6e54aecd62b1eb0d0733d0ea3f8bd66c650b18701"
  },
  {
    "path": "modules/alien-blackout/src/content-v3.js",
    "bytes": 6781,
    "sha256": "d24015f76e58738ccbe14f477c184f991a27ed9210481598410a1cb7d7bdc02d"
  },
  {
    "path": "modules/alien-blackout/src/content-v4.js",
    "bytes": 6942,
    "sha256": "a1ebc73ee198c76b1255042931945f3ce163a73ca0df25e0112acd5f875fb598"
  },
  {
    "path": "modules/alien-blackout/src/content-v5.js",
    "bytes": 5404,
    "sha256": "9d1d43ca725cf623462341e99d4a5272df8f88cf3ae06dbe10a82a373cbd6433"
  },
  {
    "path": "modules/alien-blackout/src/content-v6.js",
    "bytes": 4742,
    "sha256": "fd357f6c5cbb9eee1cabcdb2a4c8e9682c2722c46e82b1e404b6643f77282ba1"
  },
  {
    "path": "modules/alien-blackout/src/content-v7.js",
    "bytes": 18514,
    "sha256": "9ec80b2b164ad44a22a2cbba684da9c64ce1dab5900545044a9a3bf6a99b7d3c"
  },
  {
    "path": "modules/alien-blackout/src/data.js",
    "bytes": 203985,
    "sha256": "7860676ee577aa11d13c85c84c58016dfba5bf71b5fb9ec4986091a17400e039"
  },
  {
    "path": "modules/alien-blackout/src/engine.js",
    "bytes": 23339,
    "sha256": "614b5b2cf9d5287ba9daa11d6b8de16ee29d33776b71e3f3ac75b10da532425d"
  },
  {
    "path": "modules/alien-blackout/src/field-v6.js",
    "bytes": 14048,
    "sha256": "9c6cf2ed26b4ffc16b1d8dda7e85990dfe386fd0f3efd6184a92d1175f221da0"
  },
  {
    "path": "modules/alien-blackout/src/interface-v3.js",
    "bytes": 20575,
    "sha256": "ba63d3d54ff46dc0be2b79de52a91125e747099bcea3159fb6b5eef08efd060e"
  },
  {
    "path": "modules/alien-blackout/src/interface-v4.js",
    "bytes": 12178,
    "sha256": "730bf9c179c56cc986bf96acb9fe4c8ab82e2a5243a59b452fc71764cac106a7"
  },
  {
    "path": "modules/alien-blackout/src/interface-v5.js",
    "bytes": 6718,
    "sha256": "5c4f66c1af7a1eb0d42054850b2954fa3ec47542f73bc82bb8840471d17d9b17"
  },
  {
    "path": "modules/alien-blackout/src/interface-v6.js",
    "bytes": 8822,
    "sha256": "62f050163274f29d82de7d91a0d4a76583bbf60ffaf9bddf0f051836fd0fdd4d"
  },
  {
    "path": "modules/alien-blackout/src/interface-v7.js",
    "bytes": 13490,
    "sha256": "6a59e265614a14910e18e9497107345d0d12c95a7e32c1f4e7c104ff27ea3f87"
  },
  {
    "path": "modules/alien-blackout/src/liaison-v4.js",
    "bytes": 19103,
    "sha256": "3f748e1d1f94b8f2dac0cc09df0e4c58a37985ca2a7c7d0dd9c9a212540d248f"
  },
  {
    "path": "modules/alien-blackout/src/protocol.js",
    "bytes": 22939,
    "sha256": "c927bd8533225c40d5a6c7aca4baff11d65755ead0be9793c58fb7e6ef5ef497"
  },
  {
    "path": "modules/alien-blackout/src/render-v4.js",
    "bytes": 5054,
    "sha256": "49da676cc75f25f0f51bdff56d51312147890f9984afc73c94f810a36904c822"
  },
  {
    "path": "modules/alien-blackout/src/render-v5.js",
    "bytes": 1266,
    "sha256": "d9754238456b3ebb2bd04e0cbdcf311b7219e149e5bc8482d2c4bbd045bd9ed8"
  },
  {
    "path": "modules/alien-blackout/src/render-v6.js",
    "bytes": 2222,
    "sha256": "0562198a34029c28ef6006bea6f253b9cd2a97dd481c83488aaed02e385f1a3b"
  },
  {
    "path": "modules/alien-blackout/src/render.js",
    "bytes": 22497,
    "sha256": "3665871a23c64a4d9b423d57adbf334106fb55f7c12426605463c3767a5bdfd5"
  },
  {
    "path": "modules/alien-blackout/src/rescue-v5.js",
    "bytes": 18089,
    "sha256": "060d1920ce2470f4b57eb067482faf7e3438ae7d814eee22133aa529e86791d1"
  },
  {
    "path": "modules/alien-blackout/src/scene-v7.js",
    "bytes": 12762,
    "sha256": "e24bd1565a8f61366b711fdf2ca9ec2a49c668244c987d6a3a5f4cda4a5ce471"
  },
  {
    "path": "modules/alien-blackout/src/survival-v3.js",
    "bytes": 23815,
    "sha256": "2cc1cb050617bd208adeddd365513b4400bcd168ca0cb8de15f7391a56f443a7"
  },
  {
    "path": "modules/alien-blackout/styles.css",
    "bytes": 40296,
    "sha256": "c4518f1556338ad67dbeeba27a6bca2c4a18c5aa67cc540e2b1324e251b3aaaf"
  },
  {
    "path": "modules/alien-blackout/tools/build.py",
    "bytes": 1076,
    "sha256": "1189b103bb8885df0b4539bc6252e777b2996e3602d3f19dd325b5c69b64fd68"
  }
].map(row => Object.freeze(row)));
// Owner decision 2026-12-06 (RM-7): Blackout opens from the Tantalus DLC menu. Only the reviewed playable page
// (same pinned bytes as its recovery record) and the host return frame ship in a build; everything else stays source-only.
export const ALIEN_BLACKOUT_PUBLIC_FILES_20261206 = Object.freeze([
  Object.freeze({ path: 'dlc/alien-blackout/expedition.html', bytes: 4937,
    sha256: '94d05664c163189dac63dbeca5e27d91a84db711c1866d5e434afb685c2abd25' }),
  ALIEN_BLACKOUT_RECOVERY_FILES_20261125.find(row => row.path === 'dlc/alien-blackout/index.html')
]);
const publicFiles = new Map(ALIEN_BLACKOUT_PUBLIC_FILES_20261206.map(row => [row.path, row]));
const files = new Map([...ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ...ALIEN_BLACKOUT_PUBLIC_FILES_20261206].map(row => [row.path, row]));
const directories = new Set();
for (const { path } of files.values()) {
  const segments = path.split('/');
  for (let index = 2; index < segments.length; index++) directories.add(segments.slice(0, index).join('/'));
}
const inRoot = path => ALIEN_BLACKOUT_ROOTS_20261125.some(root => path === root || path.startsWith(root + '/'));

export const ALIEN_BLACKOUT_TOOLING_20261125 = Object.freeze([
  'scripts/public-alien-blackout-admissions-20261125.mjs',
  'scripts/verify-alien-blackout-admissions-20261125.mjs',
]);

/** null outside the Blackout roots; otherwise an exact, source-only decision. */
export function publicAlienBlackoutPathAdmission20261125(path, { directory = false, built = false } = {}) {
  if (ALIEN_BLACKOUT_TOOLING_20261125.includes(path)) return !directory && !built;
  if (typeof path !== 'string' || !inRoot(path)) return null;
  if (built) return directory ? path === 'dlc/alien-blackout' : publicFiles.has(path);
  return directory ? directories.has(path) : files.has(path);
}

export function alienBlackoutRecoveryFile20261125(path) {
  return files.get(path) || null;
}

export async function copyAlienBlackoutPublicFiles20261206(root, output) {
  await mkdir(join(resolve(output), 'dlc', 'alien-blackout'), { recursive: true });
  for (const { path, bytes, sha256 } of ALIEN_BLACKOUT_PUBLIC_FILES_20261206) {
    const content = await readFile(join(resolve(root), path));
    assert.equal(content.length, bytes, 'Changed Alien: Blackout public size: ' + path);
    assert.equal(createHash('sha256').update(content).digest('hex'), sha256, 'Changed Alien: Blackout public bytes: ' + path);
    await copyFile(join(resolve(root), path), join(resolve(output), path));
  }
  return ALIEN_BLACKOUT_PUBLIC_FILES_20261206.length;
}

/** Source: every pinned file has its exact bytes and no member is added.
 * Built: only the two public files are present (exact bytes); the other roots are absent. */
export async function verifyAlienBlackoutRecovery20261125(root, { built = false } = {}) {
  const base = resolve(root);
  if (built) {
    let entries = [];
    try { entries = await readdir(join(base, 'dlc/alien-blackout'), { withFileTypes: true }); }
    catch (error) { if (error?.code !== 'ENOENT') throw error; }
    let shipped = 0;
    for (const entry of entries) {
      const path = 'dlc/alien-blackout/' + entry.name, expected = publicFiles.get(path);
      assert.ok(expected && entry.isFile() && !entry.isSymbolicLink(), 'Alien: Blackout member not admitted in a build: ' + path);
      const bytes = await readFile(join(base, path));
      assert.equal(bytes.length, expected.bytes, 'Changed Alien: Blackout public size: ' + path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, 'Changed Alien: Blackout public bytes: ' + path);
      shipped++;
    }
    assert.ok(shipped === 0 || shipped === publicFiles.size, 'Incomplete Alien: Blackout public delivery');
    for (const top of ALIEN_BLACKOUT_ROOTS_20261125.filter(top => top !== 'dlc/alien-blackout')) {
      try { await lstat(join(base, top)); }
      catch (error) { if (error?.code === 'ENOENT') continue; throw error; }
      throw new Error('Alien: Blackout recovery must not be present in a built distribution: ' + top);
    }
    return { ok: true, built: true, files: shipped };
  }
  const seen = new Set();
  async function walk(relative) {
    let entries;
    try { entries = await readdir(join(base, relative), { withFileTypes: true }); }
    catch (error) { if (error?.code === 'ENOENT') return; throw error; }
    for (const entry of entries) {
      const path = relative + '/' + entry.name;
      assert.equal(entry.isSymbolicLink(), false, 'Alien: Blackout recovery symlink: ' + path);
      if (entry.isDirectory()) {
        assert.ok(directories.has(path), 'Unapproved Alien: Blackout recovery directory: ' + path);
        await walk(path); continue;
      }
      const expected = files.get(path);
      assert.ok(expected && entry.isFile(), 'Unapproved Alien: Blackout recovery member: ' + path);
      const bytes = await readFile(join(base, path));
      assert.equal(bytes.length, expected.bytes, 'Changed Alien: Blackout recovery size: ' + path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, 'Changed Alien: Blackout recovery bytes: ' + path);
      seen.add(path);
    }
  }
  for (const top of ALIEN_BLACKOUT_ROOTS_20261125) await walk(top);
  for (const path of files.keys()) assert.ok(seen.has(path), 'Missing Alien: Blackout recovery member: ' + path);
  return { ok: true, built: false, files: seen.size };
}
