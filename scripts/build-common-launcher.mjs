import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export async function buildCommonLauncher(root, output) {
  const { build } = await import(pathToFileURL(join(root, 'tools/spee-preview/node_modules/vite/dist/node/index.js')).href);
  await build({ root: join(root, 'tools/spee-preview'), configFile: join(root, 'tools/spee-preview/vite.config.mjs'), mode: 'game-release', base: '/uscm/', build: { outDir: join(output, 'uscm'), emptyOutDir: true } });
  await cp(join(output, 'uscm/game.html'), join(output, 'uscm/index.html'));
  await mkdir(join(output, 'tantalus'), { recursive: true });
  await cp(join(output, 'index.html'), join(output, 'tantalus/index.html'));
  await cp(join(root, 'game-launcher.css'), join(output, 'game-launcher.css'));
  await mkdir(join(output, 'src'), {recursive:true});
  await cp(join(root, 'src/game-launcher.js'), join(output, 'src/game-launcher.js'));
  const files = [];
  async function inspect(directory, prefix = '') {
    for (const entry of await readdir(directory, { withFileTypes:true })) {
      const name = prefix + entry.name;
      if (entry.isDirectory()) await inspect(join(directory, entry.name), name + '/');
      else {
        const bytes = await readFile(join(directory, entry.name));
        files.push({ path:name, bytes:bytes.length, sha256:createHash('sha256').update(bytes).digest('hex') });
      }
    }
  }
  await inspect(join(output, 'uscm'));
  await writeFile(join(output, 'uscm/release.json'), JSON.stringify({ version:1, entry:'game.html', files:files.sort((a,b)=>a.path.localeCompare(b.path)) }, null, 2)+'\n');
  return files;
}

// Testable separately when a sparse checkout omits the historical DLC corpus.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = process.cwd();
  const { resolveSafeBuildOutput } = await import('./build-output-guard.mjs');
  const output = resolveSafeBuildOutput(root, process.env.ATF_BUILD_OUTPUT || 'dist');
  await mkdir(output, { recursive:true });
  await cp(join(root,'index.html'), join(output,'index.html'));
  await buildCommonLauncher(root, output);
}

export async function verifyCommonLauncherBundle(root) {
  try { await readdir(join(root,'uscm')); } catch (error) { if(error.code==='ENOENT') return false; throw error; }
  const manifest = JSON.parse(await readFile(join(root,'uscm/release.json'),'utf8'));
  if(manifest.version!==1 || manifest.entry!=='game.html' || !Array.isArray(manifest.files)) throw Error('Invalid USCM bundle manifest');
  const expected = new Map();
  for(const file of manifest.files) {
    if(!/^(?:game\.html|index\.html|assets\/[a-zA-Z0-9_-]+\.(?:js|css|glb|png|jpg|webp|bin)|assets\/watch-(?:alden3|koury|deshmukh)-[a-zA-Z0-9_-]{8}\.mp3)$/.test(file.path) || expected.has(file.path)) throw Error('Unapproved USCM manifest path');
    expected.set(file.path,file);
  }
  if(!expected.has('game.html') || !expected.has('index.html')) throw Error('Missing USCM game entry');
  const actual=[];
  async function inspect(directory,prefix='') {
    for(const entry of await readdir(directory,{withFileTypes:true})) {
      const path=prefix+entry.name;
      if(entry.isSymbolicLink()) throw Error('USCM bundle contains a link');
      if(entry.isDirectory()) { if(path!=='assets') throw Error('Unapproved USCM bundle directory'); await inspect(join(directory,entry.name),path+'/'); }
      else if(path!=='release.json') {
        const file=expected.get(path),bytes=await readFile(join(directory,entry.name));
        if(!file || file.bytes!==bytes.length || file.sha256!==createHash('sha256').update(bytes).digest('hex')) throw Error('USCM bundle differs from manifest: '+path);
        actual.push(path);
      }
    }
  }
  await inspect(join(root,'uscm'));
  if(actual.length!==expected.size) throw Error('Missing USCM bundle file');
  return {files:actual.length};
}
