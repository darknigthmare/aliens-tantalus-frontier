import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, posix } from 'node:path';

const originals = new Map([
  ['assets/abyss/pass17/hold.png', ['f578cd5aa7a2a1e6c2726345f0b908132342818fffd2b727f4331d11a912e8ed', 1672, 941, 2]],
  ['assets/abyss/pass17/trawler-east.png', ['252fd5af474a93b1f5d0694e872932b95f940ebd50df2a1cce508e5cb507f743', 2172, 724, 6]],
  ['assets/abyss/pass17/wheelhouse.png', ['7d2eefbaf9478361f9d5ba514bc62b95ca7076a0ec6dd84e6a6dbff8cee9348c', 1672, 941, 2]],
  ['assets/story/covenant-pass17/aqueduct.png', ['27c76f1cc80c670abfea5fad50708055bc203c1a1977a7cbf6df8f6cf50afdc9', 1942, 809, 2]],
  ['assets/story/covenant-pass17/burning.png', ['f0199ac039d353751ef6baac2e0e44d726db8f157fb5129f8ed04006a59d470f', 1942, 809, 2]],
  ['assets/story/covenant-pass17/forest.png', ['1708a9cc2ee4de5a622210ba0526a96a42202ae3c11676ef2eea2ea8af952cd1', 1942, 809, 2]],
  ['assets/story/covenant-pass17/garden.png', ['220f6edc0ca99b434dde155d7e85405bec83000543abae92475e4680a439d388', 1942, 809, 2]],
  ['assets/story/covenant-pass17/juggernaut.png', ['f2f782d36b75785c1fe113ff89dcaae6586d7d3e72a743e738d297323a4f6f22', 1942, 809, 2]],
  ['assets/story/covenant-pass17/lifter.png', ['3250352359a0989c29589a54a2576c8dacfa566d5a4a93c666d8d83d8639f20a', 1942, 809, 2]],
  ['assets/story/covenant-pass17/necropolis.png', ['e503835ee7c4850bb47644d1e71c2981b476aec6c61805f31a6b66f6906e9598', 1942, 809, 2]],
  ['assets/story/covenant-pass17/pilot.png', ['66854fadc92845f4fce4e8901ce5dba7624b182eff01fe427142d29e3979c86a', 1942, 809, 2]],
  ['assets/story/covenant-pass17/plaza.png', ['8d94d7ee0e9e2331ff8f1bc282b74c7ef439e1a7d38219b399b19b5fd861b59b', 1942, 809, 2]],
  ['assets/story/covenant-pass17/ravine.png', ['0e88ef05e76bc599f30720d333bc57745cf157a28a38aba336894e17a2927612', 1942, 809, 2]],
  ['assets/story/covenant-pass17/reeds.png', ['17aa73c8e519e4c8b512b50aeecda6a7da65edae29a13b5a866665cebe8e9834', 1942, 809, 2]],
  ['assets/story/covenant-pass17/sporehollow.png', ['bdfe2583df57969104f4f2787cd19b0069d3c45f5ad683b1435f06abede75ff2', 1942, 809, 2]],
  ['assets/story/covenant-pass17/surveyblind.png', ['59774e13260db1643ed068c139c1fff8b03f20a99b306a00b44a21d9003425d8', 1942, 809, 2]],
  ['assets/story/covenant-pass17/wheat.png', ['6176c0341f7182a134dc68ab20d0eca4eb38e07d4f50ff525bcea11ce0ef4fbd', 1942, 809, 2]],
  ['assets/story/covenant-pass17/windfall.png', ['4af3f347400a3131cfaaced44b732b8be6dd0173f9ba375d28610613ba5a52e6', 1942, 809, 2]]
]);
export const PUBLIC_CAMPAIGN_ART_PASS17 = Object.freeze([...originals.keys()]);
export const CAMPAIGN_ART_FOLDERS_PASS17 = Object.freeze([...new Set(PUBLIC_CAMPAIGN_ART_PASS17.map(path => posix.dirname(path)))]);

export function publicCampaignArtPathAdmissionPass17(path, { directory = false } = {}) {
  if (typeof path !== 'string' || /[\\\x00-\x1f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (originals.has(path)) return !directory;
  if (CAMPAIGN_ART_FOLDERS_PASS17.includes(path)) return directory;
  if (CAMPAIGN_ART_FOLDERS_PASS17.some(folder => path.toLowerCase().startsWith(folder))) return false;
  return null;
}

export async function verifyPublicCampaignArtPass17(root, { strict = false } = {}) {
  for (const folder of CAMPAIGN_ART_FOLDERS_PASS17) {
    let directory = root;
    for (const part of folder.split('/')) {
      directory = join(directory, part);
      assert.ok((await lstat(directory)).isDirectory(), directory);
    }
    if (strict) {
      const names = PUBLIC_CAMPAIGN_ART_PASS17.filter(path => posix.dirname(path) === folder).map(path => posix.basename(path));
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
