import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Execute every declared Node test exactly once; overlapping suite aliases do
 * not inflate results. Browser and build checks remain separate CI steps. */
export function collectReleaseTestsV143(scripts) {
  const files = new Set(), renderingTests = new Set([
    'tools/spee-preview/verify-dropship-cargo-view.mjs', 'tools/spee-preview/verify-cargo-mode.mjs',
    'tools/spee-preview/verify-rpg-deck-clip.mjs', 'tools/spee-preview/verify-rpg-floor-view.mjs'
  ]);
  for (const [name, command] of Object.entries(scripts)) {
    if (!name.startsWith('test:') || !command.startsWith('node --test ')) continue;
    for (const file of command.slice('node --test '.length).trim().split(/\s+/)) {
      if (file === 'modules/alien-earth/v12/tests/*.test.mjs') {
        // Expand this admitted suite to literal files without invoking a shell.
        const directory = 'modules/alien-earth/v12/tests/';
        const tests = readdirSync(new URL('../' + directory, import.meta.url), { withFileTypes: true })
          .filter(entry => entry.name.endsWith('.test.mjs'));
        if (!tests.length || tests.some(entry => !entry.isFile() || !/^[a-z0-9-]+\.test\.mjs$/.test(entry.name)))
          throw new Error(`Unsupported test entry: ${name}`);
        for (const entry of tests) files.add(directory + entry.name);
        continue;
      }
      if (file === 'scripts/verify-spee-*.mjs') {
        // One reviewed SPEE suite, expanded to literal files without a shell.
        const directory = 'scripts/';
        const tests = readdirSync(new URL('../' + directory, import.meta.url), { withFileTypes: true })
          .filter(entry => entry.name.startsWith('verify-spee-') && entry.name.endsWith('.mjs'));
        if (!tests.length || tests.some(entry => !entry.isFile() || !/^verify-spee-[a-z0-9-]+\.mjs$/.test(entry.name)))
          throw new Error(`Unsupported test entry: ${name}`);
        for (const entry of tests) files.add(directory + entry.name);
        continue;
      }
      if (!/^scripts\/[a-z0-9-]+\.mjs$/.test(file) && !renderingTests.has(file)) throw new Error(`Unsupported test entry: ${name}`);
      files.add(file);
    }
  }
  if (!files.size) throw new Error('No release tests declared.');
  return [...files].sort();
}
export async function runReleaseTestsV143() {
  const shard = process.env.ATF_RELEASE_TEST_SHARD;
  if (shard !== undefined && shard !== '1/2' && shard !== '2/2')
    throw new Error('Invalid ATF_RELEASE_TEST_SHARD: use 1/2 or 2/2, or leave it unset.');
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const files = collectReleaseTestsV143(pkg.scripts);
  console.log(`Release test files: ${files.length} (unique; no suite aliases counted twice).`);
  const args = ['--test', '--test-concurrency=2', ...files];
  if (shard !== undefined) args.splice(2, 0, `--test-shard=${shard}`);
  const child = spawn(process.execPath, args, { stdio: 'inherit' });
  const code = await new Promise((ok, fail) => { child.once('error', fail); child.once('exit', (status, signal) => ok(signal ? 1 : status ?? 1)); });
  process.exitCode = code;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await runReleaseTestsV143();
