import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, posix } from 'node:path';

const originals = new Map([
  ['assets/abyss/pass18/channel.png', ['b6846437f7f690a4884216aba7097b029f5cb17c281437d962726e1c3704e02c', 1942, 809, 2]],
  ['assets/abyss/pass18/lifeboat.png', ['fb10e396b4071cb0e60c2bca5d0d63d394f185bbb2674032ce986d5e9ee41b15', 1983, 793, 6]],
  ['assets/abyss/pass18/lighthouse.png', ['4f4670ed3bf06a1c63bc50e4e32e2a79329734fdeceff4b04a52036b4a727064', 1942, 809, 2]],
  ['assets/abyss/pass18/pier.png', ['ac78a71b28b3e2fcf6da5fa74ce87491731737297588fd37129c40143d17ec72', 1942, 809, 2]],
  ['assets/story/covenant-pass18/bridge.png', ['d8ea06667ddf637a3f0be893b974636789f131cc2d9d4a1ba267219f7ef5dab6', 1942, 809, 2]],
  ['assets/story/covenant-pass18/cabin.png', ['de036d614fb79544a955a4e9a9832d59e127d962fd904694b93ba706dcbaca47', 1942, 809, 2]],
  ['assets/story/covenant-pass18/cargo.png', ['1e4a451c1e4fba5f9314125b991865763c100d980063cc1d3b9f9a94423f4b08', 1942, 809, 2]],
  ['assets/story/covenant-pass18/catacomb.png', ['0c07a1547a668da5f75c49b4627d6ac159e394aa1fa79918d9fe895e949ab8b3', 1942, 809, 2]],
  ['assets/story/covenant-pass18/cistern.png', ['860a6ec0ff10f9d9df12518583c053e6fb3812c537f31332f53fefb98ccb7a6d', 1942, 809, 2]],
  ['assets/story/covenant-pass18/colonistvault.png', ['6911c99063fb4ecce9d0f1f9cb1769b73f136a6a04d99c0280b417c28b8b1745', 1942, 809, 2]],
  ['assets/story/covenant-pass18/comms.png', ['cc960aec90fc15fbd69dcd6e98f4ec81b3d2cac60fe56d9fe009ce62c6f00d21', 1942, 809, 2]],
  ['assets/story/covenant-pass18/coolantduct.png', ['bae5076f9fe4c833e3b2f8f7e147445351fdc5c1619cca2f17e86b2fa6c16aa8', 1942, 809, 2]],
  ['assets/story/covenant-pass18/coolantwalk.png', ['3cf6780e014a563f51ba85e0e934d314affaacbaa819f02d8e7acacdecc39a44', 1942, 809, 2]],
  ['assets/story/covenant-pass18/corridor.png', ['2e10bb00eaafecf8c9c8fd7a103d185d0df0d40e363405c50d0fc5a2ac6fc926', 1942, 809, 2]],
  ['assets/story/covenant-pass18/court.png', ['c8365c2b1fac6877cbb51919aad24583465a81469ab6080f8f6410e5777613c5', 1942, 809, 2]],
  ['assets/story/covenant-pass18/cryo.png', ['b1a274b3b37f66db14bee9229d84a7b8c1f5eef0c8b75b76ad58e175e08bd7a5', 1942, 810, 2]],
  ['assets/story/covenant-pass18/crypt.png', ['567b1fbe42ead148adf39ba97ebf4e468995768361431262d989f5e8b30f5837', 1942, 809, 2]],
  ['assets/story/covenant-pass18/davidquarters.png', ['c1d04c7050868e6fb96542aa1449c1fa1c0c6ec31229dd1210511ba4a938a6f1', 1942, 809, 2]],
  ['assets/story/covenant-pass18/effigybasin.png', ['6703a37733be3a252602a2a82669f3d35d7b5e50b6147756c351218734b1814a', 1942, 809, 2]],
  ['assets/story/covenant-pass18/embryos.png', ['ba052aa4d30cbcf91d0f28d876ec65333804995a37b811384903cab0078056e1', 1942, 809, 2]],
  ['assets/story/covenant-pass18/evaclocker.png', ['0ee02120b771e01c5b1475598180e59264d9ce59b44bbcf16d29b30bfe76f2e0', 1935, 812, 2]],
  ['assets/story/covenant-pass18/evaprep.png', ['091a9d15603aef73acee9012f17128d196de2397d7fea01f1145387cba647359', 1942, 809, 2]],
  ['assets/story/covenant-pass18/filterduct.png', ['cdc8178ea189eeb52a8e0ab44f0b19d81ebef7f23bc0ad679ab69fbfa924aff5', 1942, 809, 2]],
  ['assets/story/covenant-pass18/freightduct.png', ['5e05ea0dc2b38902dd40990c4fa90dca1dc371f97051a934bbe3184643f7a806', 1942, 809, 2]],
  ['assets/story/covenant-pass18/funeralairlock.png', ['bbb5ed0398e5c2cb637f49f9c9550f9d168bc29bffac7f3ad8554912c97b91f9', 1942, 809, 2]],
  ['assets/story/covenant-pass18/gallery.png', ['5c69ca94f2a82e031f6d9efbe0a87ebd37705d463ffed59739560d87d8b7ce8c', 1942, 809, 2]],
  ['assets/story/covenant-pass18/infirmary.png', ['8a242c2093ea40e6093b14cbbbe843543be449320e28de98a63774db76be71cb', 1942, 809, 2]],
  ['assets/story/covenant-pass18/landercockpit.png', ['72ae0b2bfd13be50d52471818cabffa9a50f7400a019236ffe22f4dd5faec37e', 1942, 809, 2]],
  ['assets/story/covenant-pass18/landerhold.png', ['b96728c521ccbd7f2894531dc41bf588b2649df010c6534b2178181fd178ec69', 1942, 809, 2]],
  ['assets/story/covenant-pass18/landermed.png', ['661cc7ba9a1ff006777fa7ac2c45e224709d1eb3882a8b727202b8ec1e61900d', 1942, 809, 2]],
  ['assets/story/covenant-pass18/medlander.png', ['9cf3576fff34fcd20f1504825c75a5ec5bf59cfbfd4dbb89d6db84dd137c81e5', 1942, 809, 2]],
  ['assets/story/covenant-pass18/musicroom.png', ['a7da241385690e085e69e22d254ba563d5764027b389dd3dcab1cc34eaae6fc4', 1942, 809, 2]],
  ['assets/story/covenant-pass18/nave.png', ['4f50d9f1cd20417995bb6e47f15474cf327450f01fe44fdd531134340d5a9e9e', 1942, 809, 2]],
  ['assets/story/covenant-pass18/relay.png', ['6b778f142604b44c5f8ba789925a61cc164be32aabf75fc5a45c99ad3a21f9cf', 1942, 809, 2]],
  ['assets/story/covenant-pass18/reliquary.png', ['4eba7319a4f38a241d9582c13b527c6e32b05c0e7e13b1b1851a4ac0fd0268c4', 1942, 809, 2]],
  ['assets/story/covenant-pass18/returncryo.png', ['62c08c80e22f469c4eaf0e2c80b8e6c58d80bdf9c5a0daa1a8d3ee0f30547660', 1942, 809, 2]],
  ['assets/story/covenant-pass18/sailaccess.png', ['309a707a6190a8c9b31c1b26e9c71fdeaa2f0002d3290bd4edc128c5ed3a2107', 1942, 809, 2]],
  ['assets/story/covenant-pass18/service.png', ['a8885f99b9e152cb34391040df52be565003bf6bca4600dd9928ee5a0b2b6c48', 1942, 809, 2]],
  ['assets/story/covenant-pass18/shaw.png', ['aa161f846341a114c66ec06ae3fd5b0655a2399292794874728916c7e13ff547', 1942, 809, 2]],
  ['assets/story/covenant-pass18/sluiceworks.png', ['dd767002d9ed0a59304b0cac98e5001ef0234b997e92d63f332f691bca39e52f', 1942, 809, 2]],
  ['assets/story/covenant-pass18/stores.png', ['d2827786984ba353c6d2c9f9f8b3722c6e25c68c81efd2f8f5a5b72c3606ffcc', 1942, 809, 2]],
  ['assets/story/covenant-pass18/undercroft.png', ['9d671c8a6a6042511d360c3fec3154f839ce51cc61e1759d742afcba90197c3e', 1942, 809, 2]],
  ['assets/story/covenant-pass18/washroom.png', ['d1f2983bbe50681534ef049550588f89a675f32535aea753c327439bf077fc27', 1942, 809, 2]],
  ['assets/story/covenant-pass18/whiteroom.png', ['42a7afd5715d8680d9b39f30e0166f5275736b53dc2faa858294912871e9c815', 1942, 809, 2]],
  ['assets/story/covenant-pass18/workshop.png', ['21e1d6185c063bee3d3d5ff10c53cdf6feb0cc8719fbcad777e6ab1c50251e78', 1942, 809, 2]]
]);
export const PUBLIC_CAMPAIGN_ART_PASS18 = Object.freeze([...originals.keys()]);
export const CAMPAIGN_ART_FOLDERS_PASS18 = Object.freeze([...new Set(PUBLIC_CAMPAIGN_ART_PASS18.map(path => posix.dirname(path)))]);

export function publicCampaignArtPathAdmissionPass18(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (originals.has(path)) return !directory;
  if (CAMPAIGN_ART_FOLDERS_PASS18.includes(path)) return directory;
  if (CAMPAIGN_ART_FOLDERS_PASS18.some(folder => path.toLowerCase().startsWith(folder))) return false;
  return null;
}

export async function verifyPublicCampaignArtPass18(root, { strict = false } = {}) {
  for (const folder of CAMPAIGN_ART_FOLDERS_PASS18) {
    let directory = root;
    for (const part of folder.split('/')) {
      directory = join(directory, part);
      assert.ok((await lstat(directory)).isDirectory(), directory);
    }
    if (strict) {
      const names = PUBLIC_CAMPAIGN_ART_PASS18.filter(path => posix.dirname(path) === folder).map(path => posix.basename(path));
      assert.deepEqual((await readdir(directory)).sort(), names.sort(), folder);
    }
  }
  for (const [path, [sha256, width, height, kind]] of originals) {
    const file = join(root, path);
    assert.ok((await lstat(file)).isFile(), path);
    const bytes = await readFile(file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), ...bytes.subarray(24, 29)],
      [width, height, 8, kind, 0, 0, 0], path);
  }
  return { originals: originals.size, approved1to1: 0 };
}
