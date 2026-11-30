/** Exact main-only shared skill adapters. These are development source,
 * not playable assets, not an installed upstream toolchain.
 * Source inventory is pinned to Git tree ccb017a4b9b3207677fb30f859c7d8debce573b7 at a7849151ec28fac1033a7ccf8940bac00761d16a.
 * Existing V188 upstream adoption entries remain untouched.
 * Optional external source inventory extends the exact Git tree from
 * main commit 411ecc7461f4b2da09c02cc3dffc090126851db7.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const SHARED_SKILLS_FILES_20261130 = Object.freeze([
  {
    "path": ".agents/skills/3dviz-pro-max/SKILL.md",
    "bytes": 1752,
    "gitBlobSha": "1d561a1ca6be6cc9e81f09bda11d292b5d65108e"
  },
  {
    "path": ".agents/skills/audio-design/SKILL.md",
    "bytes": 822,
    "gitBlobSha": "1d6a36bd3317a54bc69210b5e53667fd9b12774e"
  },
  {
    "path": ".agents/skills/codegraph/SKILL.md",
    "bytes": 2694,
    "gitBlobSha": "65cdb95664c67a821214b50701d22201a9a57d60"
  },
  {
    "path": ".agents/skills/create-game-assets/SKILL.md",
    "bytes": 846,
    "gitBlobSha": "2225118eecadb88bffb48f39bd0483667e3230fc"
  },
  {
    "path": ".agents/skills/game-ai/SKILL.md",
    "bytes": 802,
    "gitBlobSha": "647c8e55b5b9a5c8893c9b59cdacd749cc7c70eb"
  },
  {
    "path": ".agents/skills/game-feel/SKILL.md",
    "bytes": 810,
    "gitBlobSha": "b4fa29141e6a625ba07c404134fa2f5c49d6d48a"
  },
  {
    "path": ".agents/skills/game-ui-ux/SKILL.md",
    "bytes": 814,
    "gitBlobSha": "f2f9f087d399cdf6dca876daf8eac6ea1f20982a"
  },
  {
    "path": ".agents/skills/gamedev-router/SKILL.md",
    "bytes": 2166,
    "gitBlobSha": "46611f69a178529c617f4534e16dbffffa9e2442"
  },
  {
    "path": ".agents/skills/input-systems/SKILL.md",
    "bytes": 826,
    "gitBlobSha": "80a76d3fcfd72a6410aa322b2bd9ee325b055c43"
  },
  {
    "path": ".agents/skills/level-design/SKILL.md",
    "bytes": 822,
    "gitBlobSha": "c205714e26a3e350c90799d0eb0922d198cfa546"
  },
  {
    "path": ".agents/skills/performance-optimization/SKILL.md",
    "bytes": 870,
    "gitBlobSha": "d4eaf9157514bfee2eeae4f6a6e8d31f38fd9f82"
  },
  {
    "path": ".agents/skills/physics-tuning/SKILL.md",
    "bytes": 830,
    "gitBlobSha": "c14a727f481442e08fbcf14d1fae61733d4d1109"
  },
  {
    "path": ".agents/skills/router/SKILL.md",
    "bytes": 779,
    "gitBlobSha": "8326e5afc4d86e4f833bb2244cc3c14ea0fec4d7"
  },
  {
    "path": ".agents/skills/sand3d/SKILL.md",
    "bytes": 3344,
    "gitBlobSha": "bd32acf413102953b901cde980862ace3b87a078"
  },
  {
    "path": ".agents/skills/save-systems/SKILL.md",
    "bytes": 822,
    "gitBlobSha": "b3584f4750eb47b967e639e013cb376dc938f566"
  },
  {
    "path": ".agents/skills/speckit-router/SKILL.md",
    "bytes": 1636,
    "gitBlobSha": "d7109b4271cad6cf69fbb0e7664aed07961dc1de"
  },
  {
    "path": ".agents/skills/speckit-workflow/SKILL.md",
    "bytes": 717,
    "gitBlobSha": "61c42ea11afb542c92517dd9d1059545b48aabca"
  },
  {
    "path": ".agents/skills/spritecast/SKILL.md",
    "bytes": 4628,
    "gitBlobSha": "7b7ed7b1971a921994e8630800d4892ebf069261"
  },
  {
    "path": ".agents/skills/tower-defense/SKILL.md",
    "bytes": 821,
    "gitBlobSha": "928bc38e174860a8d691827fe4fce235a2e82b71"
  },
  {
    "path": ".ai-tools/SHARED_SKILLS.md",
    "bytes": 2128,
    "gitBlobSha": "f85527c8bef27947d71feff40f9c1da15bb92d8e"
  },
  {
    "path": ".ai-tools/shared-skills-registry.json",
    "bytes": 11311,
    "gitBlobSha": "31bb642e8e0562bd0217e5ad8d780e4ff44018f9"
  },
  {
    "path": ".ai-tools/skill-unification/README.md",
    "bytes": 707,
    "gitBlobSha": "a50872d90dac21c0f3d08a6de0948ff7073da018"
  },
  {
    "path": ".claude/skills/3dviz-pro-max/SKILL.md",
    "bytes": 500,
    "gitBlobSha": "75ca3357ce794325cfbd79dc4ab337d740a849ef"
  },
  {
    "path": ".claude/skills/audio-design/SKILL.md",
    "bytes": 822,
    "gitBlobSha": "1d6a36bd3317a54bc69210b5e53667fd9b12774e"
  },
  {
    "path": ".claude/skills/codegraph/SKILL.md",
    "bytes": 476,
    "gitBlobSha": "4221bbf03292f5fa16352c1acbcb31ba466e39ed"
  },
  {
    "path": ".claude/skills/create-game-assets/SKILL.md",
    "bytes": 846,
    "gitBlobSha": "2225118eecadb88bffb48f39bd0483667e3230fc"
  },
  {
    "path": ".claude/skills/game-ai/SKILL.md",
    "bytes": 802,
    "gitBlobSha": "647c8e55b5b9a5c8893c9b59cdacd749cc7c70eb"
  },
  {
    "path": ".claude/skills/game-feel/SKILL.md",
    "bytes": 810,
    "gitBlobSha": "b4fa29141e6a625ba07c404134fa2f5c49d6d48a"
  },
  {
    "path": ".claude/skills/game-ui-ux/SKILL.md",
    "bytes": 814,
    "gitBlobSha": "f2f9f087d399cdf6dca876daf8eac6ea1f20982a"
  },
  {
    "path": ".claude/skills/gamedev-router/SKILL.md",
    "bytes": 554,
    "gitBlobSha": "04c25c6d28a6080ff8a4d40e6a0e2101e60c9a6a"
  },
  {
    "path": ".claude/skills/input-systems/SKILL.md",
    "bytes": 826,
    "gitBlobSha": "80a76d3fcfd72a6410aa322b2bd9ee325b055c43"
  },
  {
    "path": ".claude/skills/level-design/SKILL.md",
    "bytes": 822,
    "gitBlobSha": "c205714e26a3e350c90799d0eb0922d198cfa546"
  },
  {
    "path": ".claude/skills/performance-optimization/SKILL.md",
    "bytes": 870,
    "gitBlobSha": "d4eaf9157514bfee2eeae4f6a6e8d31f38fd9f82"
  },
  {
    "path": ".claude/skills/physics-tuning/SKILL.md",
    "bytes": 830,
    "gitBlobSha": "c14a727f481442e08fbcf14d1fae61733d4d1109"
  },
  {
    "path": ".claude/skills/router/SKILL.md",
    "bytes": 779,
    "gitBlobSha": "8326e5afc4d86e4f833bb2244cc3c14ea0fec4d7"
  },
  {
    "path": ".claude/skills/sand3d/SKILL.md",
    "bytes": 3344,
    "gitBlobSha": "bd32acf413102953b901cde980862ace3b87a078"
  },
  {
    "path": ".claude/skills/save-systems/SKILL.md",
    "bytes": 822,
    "gitBlobSha": "b3584f4750eb47b967e639e013cb376dc938f566"
  },
  {
    "path": ".claude/skills/speckit-router/SKILL.md",
    "bytes": 505,
    "gitBlobSha": "7aa38db1e47a77992ac5618ab0bbcc20f2661c1e"
  },
  {
    "path": ".claude/skills/speckit-workflow/SKILL.md",
    "bytes": 717,
    "gitBlobSha": "61c42ea11afb542c92517dd9d1059545b48aabca"
  },
  {
    "path": ".claude/skills/spritecast/SKILL.md",
    "bytes": 4628,
    "gitBlobSha": "7b7ed7b1971a921994e8630800d4892ebf069261"
  },
  {
    "path": ".claude/skills/tower-defense/SKILL.md",
    "bytes": 821,
    "gitBlobSha": "928bc38e174860a8d691827fe4fce235a2e82b71"
  },
  {
    "path": ".gitmodules",
    "bytes": 908,
    "gitBlobSha": "074e33a95e761a4b5848fc14162665f00f7933ce"
  },
  {
    "path": ".external-sources/README.md",
    "bytes": 1204,
    "gitBlobSha": "ee21b236bd79b305296f082c2a74ab31f09290da"
  }
].map(row => Object.freeze(row)));
export const SHARED_SKILLS_GITLINKS_20261130 = Object.freeze([
  {
    "path": ".ai-tools/upstream/3dviz-pro-max",
    "commit": "d077e0e68915c25be8e71d74684d3144fd1c2aca"
  },
  {
    "path": ".ai-tools/upstream/awesome-gamedev-agent-skills",
    "commit": "19d93f97c9c1ea0f8b306e77aa81e0d3e352d3e9"
  },
  {
    "path": ".external-sources/Terrain3D",
    "commit": "69699ff0e3b629230dd1a0d7e6e7dda84cca2d26"
  },
  {
    "path": ".external-sources/awesome-llm-apps",
    "commit": "416f8569c805fcde6125a2531760637be690f678"
  },
  {
    "path": ".external-sources/joltphysics",
    "commit": "33df8bcb0d86d9d502d972ff232372a3060e9639"
  },
  {
    "path": ".external-sources/recastnavigation",
    "commit": "9f4ce64458dfae86e1239c525ddc219c4e9e06f1"
  }
].map(row => Object.freeze(row)));
const modulePath='scripts/public-shared-skills-admission-20261130.mjs';
const files=new Map(SHARED_SKILLS_FILES_20261130.map(row=>[row.path,row]));
const gitlinks=new Set(SHARED_SKILLS_GITLINKS_20261130.map(row=>row.path));
const directories=new Set();
for(const path of [...files.keys(),...gitlinks]){
  const segments=path.split('/');
  for(let i=1;i<segments.length;i++) directories.add(segments.slice(0,i).join('/'));
}
const ownedRoots=[...new Set([...files.keys()].filter(path=>/^\.(agents|claude)\/skills\//.test(path)).map(path=>path.slice(0,path.lastIndexOf('/')))),
  '.ai-tools/upstream','.ai-tools/skill-unification','.external-sources'];
export function sharedSkillsPathAdmission20261130(path,{directory=false,built=false}={}){
  if(typeof path!=='string'||!path||path.startsWith('/')||path.includes('\\')||path.includes('\0')||path.split('/').some(part=>!part||part==='.'||part==='..'))return false;
  if(path===modulePath||files.has(path))return !built&&!directory;
  if(gitlinks.has(path)||directories.has(path))return !built&&directory;
  // Do not open a wildcard: refuse every unknown member of these exact
  // new adapter folders, including initialized submodule content.
  if(ownedRoots.some(root=>path===root||path.startsWith(root+'/')))return false;
  return null;
}
export function verifySharedSkillBytes20261130(path,bytes){
  const pin=files.get(path);assert.ok(pin,'Unknown shared skill file: '+path);
  assert.equal(bytes.length,pin.bytes,'Changed shared skill size: '+path);
  const actual=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.equal(actual,pin.gitBlobSha,'Changed shared skill Git blob: '+path);
  return true;
}
export async function verifySharedSkills20261130(root,{built=false}={}){
  const base=resolve(root);
  async function stat(path){try{return await lstat(join(base,path));}catch(error){if(error.code==='ENOENT')return null;throw error;}}
  if(built){
    for(const path of [...files.keys(),...gitlinks,modulePath,'.external-sources'])
      assert.equal(await stat(path),null,'Shared skill source leaked into built distribution: '+path);
    return {files:0,gitlinks:0,built:true};
  }
  for(const path of directories){
    // Gitlink directories need not exist in checkouts with submodules disabled.
    const info=await stat(path);
    if(!info&&path==='.ai-tools/upstream')continue;
    assert.ok(info?.isDirectory()&&!info.isSymbolicLink(),'Invalid shared skill parent: '+path);
  }
  for(const path of files.keys()){
    const info=await stat(path);
    assert.ok(info?.isFile()&&!info.isSymbolicLink(),'Missing or invalid shared skill: '+path);
    verifySharedSkillBytes20261130(path,await readFile(join(base,path)));
  }
  for(const path of gitlinks){
    const info=await stat(path);if(!info)continue;
    assert.ok(info.isDirectory()&&!info.isSymbolicLink(),'Invalid shared skill submodule placeholder: '+path);
    assert.deepEqual(await readdir(join(base,path)),[],'Initialized upstream skill tree must not enter release verification: '+path);
  }
  for(const dir of ownedRoots){
    const info=await stat(dir);if(!info)continue;
    assert.ok(info.isDirectory()&&!info.isSymbolicLink(),'Invalid shared skill directory: '+dir);
    for(const name of await readdir(join(base,dir))){
      const path=dir+'/'+name,entry=await stat(path);
      assert.ok(entry&&!entry.isSymbolicLink()&&sharedSkillsPathAdmission20261130(path,{directory:entry.isDirectory()})===true,
        'Unlisted shared skill member: '+path);
    }
  }
  return {files:files.size,gitlinks:gitlinks.size,built:false};
}
