/** Assistant skills added on main on 2026-12-22 (caveman, claude-mem, ponytail), additive admission.
 * Text sheets and licences for the development tools: exact bytes, source only, never in the playable build.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const ASSISTANT_SKILLS_FILES_20261222 = Object.freeze([
  // GameFactory-3A — source-only agent guides, lock and offline reader.
  Object.freeze({ path: '.agents/skills/gamefactory-3a/SKILL.md', bytes: 3093, sha256: 'c918090359fa9bd3732f92ecf1e2ab8c72f9e4d4636ce6aa1e85d83e258e4938' }),
  Object.freeze({ path: '.ai-tools/gamefactory-3a/read.py', bytes: 2762, sha256: '0fa2b5cb81507bb629a04e237afff567baf39e031c1b9ac8b5800cea8d4d1897' }),
  Object.freeze({ path: '.ai-tools/gamefactory-3a/source.json', bytes: 3239, sha256: 'ece4fa350e33111939f258d61ef46ece43c3b528b73f55e8a2285721245528ba' }),
  Object.freeze({ path: '.claude/skills/gamefactory-3a/SKILL.md', bytes: 3093, sha256: 'c918090359fa9bd3732f92ecf1e2ab8c72f9e4d4636ce6aa1e85d83e258e4938' }),
  // Level Design Master — central guide pointers, verified separately from game assets.
  Object.freeze({ path: '.agents/skills/level-design-master/SKILL.md', bytes: 3172, sha256: '2d078b13da4202b8eeab18d4608ece62b7b9a25ecaab93a5bb6aa671213d5d09' }),
  Object.freeze({ path: '.claude/skills/level-design-master/SKILL.md', bytes: 3172, sha256: '2d078b13da4202b8eeab18d4608ece62b7b9a25ecaab93a5bb6aa671213d5d09' }),
  Object.freeze({ path: '.agents/skills/caveman/SKILL.md', bytes: 4678, sha256: '415d43518f2b1a9498c15a445d4657117b129ee5e81b19454ce348439cc6672b' }),
  Object.freeze({ path: '.agents/skills/claude-mem/SKILL.md', bytes: 9473, sha256: '121b1af345e8bbd82d1b5a1f3ab433a81b44dea316aeb32e04151cf3eba1da67' }),
  Object.freeze({ path: '.agents/skills/ponytail/SKILL.md', bytes: 3496, sha256: '9badd22a32e19cb884e46dfa8d3aae82bb81dfa5484105b8b4f0262df823a509' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/README.md', bytes: 2350, sha256: 'e10e243ef168649e30d16fb4abcff722f2e36c39996c823529d1b6d66bc8fc13' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/caveman/LICENSE', bytes: 11358, sha256: 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/caveman/LICENSE-MIT', bytes: 1071, sha256: '5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/caveman/NOTICE', bytes: 2456, sha256: '14a6f7ba4406a876c904dd2a167cd4f05d348cb3e53af2a3c5164b724ba7c129' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/claude-mem/LICENSE', bytes: 11358, sha256: 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/claude-mem/NOTICE', bytes: 242, sha256: '35003c303ee484c77872fd45eb5d590ce679d1ae7ac5bb672d33069cca66685b' }),
  Object.freeze({ path: '.ai-tools/assistant-skills/ponytail/LICENSE', bytes: 1071, sha256: 'fb1bc6909ac3ef82d5c22106e32ef682b0cff66788fa915fb9b53b15c9d2f3ab' }),
  Object.freeze({ path: '.claude/skills/caveman/SKILL.md', bytes: 4678, sha256: '415d43518f2b1a9498c15a445d4657117b129ee5e81b19454ce348439cc6672b' }),
  Object.freeze({ path: '.claude/skills/claude-mem/SKILL.md', bytes: 9473, sha256: '121b1af345e8bbd82d1b5a1f3ab433a81b44dea316aeb32e04151cf3eba1da67' }),
  Object.freeze({ path: '.claude/skills/ponytail/SKILL.md', bytes: 3496, sha256: '9badd22a32e19cb884e46dfa8d3aae82bb81dfa5484105b8b4f0262df823a509' })
]);
const files = new Map(ASSISTANT_SKILLS_FILES_20261222.map(row => [row.path, row]));
const roots = Object.freeze([...['.agents/skills', '.claude/skills'].flatMap(base => ['caveman', 'claude-mem', 'ponytail', 'level-design-master', 'gamefactory-3a'].map(name => `${base}/${name}`)), '.ai-tools/assistant-skills', '.ai-tools/gamefactory-3a']);
const directories = new Set([...roots, ...['caveman', 'claude-mem', 'ponytail'].map(name => `.ai-tools/assistant-skills/${name}`)]);

/** null outside this delivery; an unlisted member of these folders is refused. */
export function assistantSkillsPathAdmission20261222(path, { directory = false, built = false } = {}) {
  if (path === 'scripts/public-assistant-skills-20261222.mjs' || files.has(path)) return !directory && !built;
  if (directories.has(path)) return directory && !built;
  return roots.some(root => path.startsWith(`${root}/`)) ? false : null;
}
export async function verifyAssistantSkills20261222(root) {
  for (const row of ASSISTANT_SKILLS_FILES_20261222) {
    const bytes = await readFile(join(resolve(root), row.path));
    assert.equal(bytes.length, row.bytes, `Changed assistant skill size: ${row.path}`);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), row.sha256, `Changed assistant skill bytes: ${row.path}`);
  }
  return { files: files.size };
}
