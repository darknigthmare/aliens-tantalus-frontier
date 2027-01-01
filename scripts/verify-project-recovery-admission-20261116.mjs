import { verifyHistoricalSharedSkillsReaderNextGen103 as verifySharedSkills20261130, readHistoricalSharedSkillBytesNextGen103 } from './public-nextgen103-review-admission.mjs';
import { SHARED_SKILLS_FILES_20261130, SHARED_SKILLS_GITLINKS_20261130, sharedSkillsPathAdmission20261130, verifySharedSkillBytes20261130 } from './public-shared-skills-admission-20261130.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, mkdir, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import {
  PROJECT_RECOVERY_ROOT_20261116 as archiveRoot,
  PROJECT_RECOVERY_MANIFEST_20261116 as manifestPath,
  PROJECT_RECOVERY_TOOLS_20261116,
  compileProjectRecoveryManifest20261116,
  projectRecoveryPathAdmission20261116,
  reviewedProjectRecovery20261116,
  verifyProjectRecoveryArchive20261116, verifyFortiethRecoveryArchive20261126,
} from './project-recovery-admission-20261116.mjs';
import { FORTIETH_RECOVERY_ROOT_20261126 as fortiethRoot,
  FORTIETH_RECOVERY_FILES_20261126 as fortiethFiles,
  fortiethRecoveryPathAdmission20261126, fortiethRecoveryFile20261126,
  verifyFortiethRecoveryBytes20261126 } from './public-40th-source-recovery-20261126.mjs';
import { isPublicDistributionTextV86 } from './verify-public-release-v86.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { createBuildAssetFilter, EXCLUDED_BUILD_ASSET_PATHS } from './build-asset-filter.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const memberPath = `${archiveRoot}/predator/original.zip`;
const original = Buffer.from('Archive fixture\r\nExact historical bytes.\r\n');
const manifest = () => ({ schemaVersion: 1, archiveRoot,
  files: [{ path: memberPath, sizeBytes: original.length, sha256: digest(original) }] });
const encoded = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'tantalus-predator-recovery-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(dirname(join(root, manifestPath)), { recursive: true });
  await mkdir(dirname(join(root, memberPath)), { recursive: true });
  const bytes = encoded(manifest());
  await writeFile(join(root, manifestPath), bytes);
  await writeFile(join(root, memberPath), original);
  return { root, expectedSha256: digest(bytes) };
}

test('exact source inventory verifies bytes and rejects every unknown archive path', async t => {
  const { root, expectedSha256 } = await fixture(t);
  assert.deepEqual(await verifyProjectRecoveryArchive20261116(root, { expectedSha256 }), {
    ok: true, files: 1, bytes: original.length, manifestSha256: expectedSha256, built: false,
  });
  const inventory = compileProjectRecoveryManifest20261116(encoded(manifest()), expectedSha256);
  assert.equal(inventory.admits(memberPath), true);
  assert.equal(inventory.admits(`${archiveRoot}/predator`, { directory: true }), true);
  assert.equal(inventory.admits(memberPath, { directory: true }), false);
  assert.equal(inventory.admits(`${archiveRoot}/predator/unlisted.zip`), false);
  assert.equal(inventory.admits('assets/openai/existing.png'), null);
});

test('archives and their tools are excluded by the build and public release policy', async t => {
  const { root } = await fixture(t);
  const filter = createBuildAssetFilter(root);
  assert.ok(EXCLUDED_BUILD_ASSET_PATHS.includes('archives'));
  for (const path of ['archives', archiveRoot, `${archiveRoot}/predator`, memberPath, manifestPath,
    ...PROJECT_RECOVERY_TOOLS_20261116]) {
    assert.equal(projectRecoveryPathAdmission20261116(path, { built: true }), false);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false);
    assert.equal(isPublicDistributionPathV86(path, { built: true, directory: true }), false);
    if (path.startsWith('archives')) assert.equal(filter(join(root, path)), false);
  }
  await assert.rejects(verifyProjectRecoveryArchive20261116(root, { built: true }), /must not be present/);
  await rm(join(root, 'archives'), { recursive: true });
  assert.equal((await verifyProjectRecoveryArchive20261116(root, { built: true })).ok, true);
});

test('a modified manifest cannot authorize changed bytes under the reviewed pin', () => {
  const reviewed = encoded(manifest());
  const changed = manifest(); changed.files[0].sha256 = 'f'.repeat(64);
  assert.throws(() => compileProjectRecoveryManifest20261116(encoded(changed), digest(reviewed)), /Unreviewed/);
});

test('unsafe paths, duplicate entries and file-directory collisions are refused', () => {
  for (const path of ['../escape', `${archiveRoot}/../escape`, `${archiveRoot}//empty`,
    `${archiveRoot}/dot/./file`, `${archiveRoot}\\backslash`, manifestPath, '/absolute', 'src/override.js']) {
    const bad = manifest(); bad.files[0].path = path; const bytes = encoded(bad);
    assert.throws(() => compileProjectRecoveryManifest20261116(bytes, digest(bytes)), /Unsafe/);
  }
  const duplicate = manifest(); duplicate.files.push({ ...duplicate.files[0] });
  assert.throws(() => compileProjectRecoveryManifest20261116(encoded(duplicate), digest(encoded(duplicate))), /Duplicate/);
  const collision = manifest(); collision.files.push({ ...collision.files[0], path: `${archiveRoot}/predator` });
  assert.throws(() => compileProjectRecoveryManifest20261116(encoded(collision), digest(encoded(collision))), /collision/);
});

test('same-length byte changes and missing archive files fail integrity checks', async t => {
  const { root, expectedSha256 } = await fixture(t);
  await writeFile(join(root, memberPath), Buffer.alloc(original.length, 65));
  await assert.rejects(verifyProjectRecoveryArchive20261116(root, { expectedSha256 }), /Changed project recovery bytes/);
  await rm(join(root, memberPath));
  await assert.rejects(verifyProjectRecoveryArchive20261116(root, { expectedSha256 }), /Missing project recovery/);
});

test('unlisted files, directories and archive symlinks cannot enter the source inventory', async t => {
  const { root, expectedSha256 } = await fixture(t);
  const extra = join(root, archiveRoot, 'extra.txt');
  await writeFile(extra, 'Unreviewed bytes');
  await assert.rejects(verifyProjectRecoveryArchive20261116(root, { expectedSha256 }), /Unlisted/);
  await rm(extra);
  await mkdir(join(root, archiveRoot, 'unlisted'));
  await assert.rejects(verifyProjectRecoveryArchive20261116(root, { expectedSha256 }), /Unlisted/);
  await rm(join(root, archiveRoot, 'unlisted'), { recursive: true });
  await rm(join(root, memberPath));
  await writeFile(join(root, 'external.txt'), original);
  await symlink(join(root, 'external.txt'), join(root, memberPath));
  await assert.rejects(verifyProjectRecoveryArchive20261116(root, { expectedSha256 }), /symlink/);
});


test('the aggregate keeps the reviewed Predator manifest and every historical member unchanged', async () => {
  const inventory = reviewedProjectRecovery20261116();
  const legacyPath = archiveRoot + '/predator/MANIFEST.json';
  const bytes = await readFile(new URL('../' + legacyPath, import.meta.url));
  const legacySha256 = 'e08ff5d1564bae543cf88f825c0cd8f041f9c91dc3664e66158af522bf4d6f06';
  assert.equal(digest(bytes), legacySha256);
  assert.equal(inventory.files.get(legacyPath)?.sha256, legacySha256);
  for (const member of JSON.parse(bytes).files) assert.deepEqual(inventory.files.get(member.path), member);
});

test('Fiorina recovery admits only inventoried source bytes and remains excluded from the game build', () => {
  const inventory = reviewedProjectRecovery20261116();
  const members = [...inventory.files.keys()].filter(path => path.startsWith(archiveRoot + '/fiorina/'));
  assert.ok(members.some(path => path.endsWith('ALIEN3_FIORINA_V114_ATLAS_CONTINUITE_SUR_V113.zip')));
  assert.ok(members.some(path => path.endsWith('ALIEN3_FIORINA_V113_SEUILS_DE_FIORINA_SUR_V112.zip')));
  assert.ok(members.some(path => path.endsWith('/INVENTAIRE.json')));
  assert.equal(members.filter(path => path.includes('/evidence/')).length, 29);
  for (const path of members) {
    assert.equal(projectRecoveryPathAdmission20261116(path), true);
    assert.equal(isPublicDistributionPathV86(path), true);
    assert.equal(projectRecoveryPathAdmission20261116(path, { built: true }), false);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false);
  }
  assert.equal(projectRecoveryPathAdmission20261116(archiveRoot + '/fiorina/unreviewed.zip'), false);
  assert.equal(projectRecoveryPathAdmission20261116(archiveRoot + '/fiorina/.env'), false);
});


test('40th anniversary PR #72 retains all 37 exact original files in source only', async () => {
  const root=fileURLToPath(new URL('../',import.meta.url));
  assert.equal(fortiethFiles.length,37);
  assert.equal(new Set(fortiethFiles.map(row=>row.path)).size,37);
  assert.equal(fortiethFiles.filter(row=>row.path.includes('/parts/')).length,20);
  assert.equal(fortiethFiles.filter(row=>row.path.includes('/parts/')).reduce((n,row)=>n+row.bytes,0),174243911);
  const proof=await verifyFortiethRecoveryArchive20261126(root);
  assert.deepEqual(proof,{files:37,bytes:fortiethFiles.reduce((n,row)=>n+row.bytes,0),built:false});
  const filter=createBuildAssetFilter(root);
  const directories=new Set();
  for(const row of fortiethFiles){
    assert.ok(Object.isFrozen(row));
    assert.equal(fortiethRecoveryFile20261126(row.path),row);
    assert.equal(isPublicDistributionPathV86(row.path),true,row.path);
    assert.equal(isPublicDistributionPathV86(row.path,{directory:true}),false,row.path);
    assert.equal(isPublicDistributionPathV86(row.path,{built:true}),false,row.path);
    assert.equal(filter(join(root,row.path)),false,row.path);
    const parts=row.path.split('/');
    while(parts.length>1){parts.pop();directories.add(parts.join('/'));}
    if(!row.path.includes('/parts/')){
      const bytes=await readFile(join(root,row.path));
      assert.equal(verifyFortiethRecoveryBytes20261126(row.path,bytes),true);
      assert.equal(isPublicDistributionTextV86(bytes.toString('utf8')),true,row.path);
      const changed=Buffer.from(bytes);changed[0]^=1;
      assert.throws(()=>verifyFortiethRecoveryBytes20261126(row.path,changed),/Changed 40th recovery bytes/);
      assert.throws(()=>verifyFortiethRecoveryBytes20261126(row.path,Buffer.concat([bytes,Buffer.from('x')])),/Changed 40th recovery size/);
    }
  }
  for(const path of directories){
    assert.equal(isPublicDistributionPathV86(path,{directory:true}),true,path);
    assert.equal(isPublicDistributionPathV86(path),false,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true,directory:true}),false,path);
  }
  const admission='scripts/public-40th-source-recovery-20261126.mjs';
  assert.equal(isPublicDistributionPathV86(admission),true);
  assert.equal(isPublicDistributionPathV86(admission,{directory:true}),false);
  assert.equal(isPublicDistributionPathV86(admission,{built:true}),false);
  for(const path of [fortiethRoot+'/extra.json',fortiethRoot+'/parts/v0.7.0/archive.zip.part001',
    fortiethRoot+'/documents/../README.md',fortiethRoot+'//README.md',fortiethRoot+'/MANIFEST.json/extra',
    '/'+fortiethRoot,fortiethRoot+'\\unknown',fortiethRoot+'/README.md\0']){
    assert.equal(isPublicDistributionPathV86(path),false,path);
    assert.equal(isPublicDistributionPathV86(path,{directory:true}),false,path);
  }
  assert.equal(fortiethRecoveryPathAdmission20261126('src/app.js'),null);
  const manifest=JSON.parse(await readFile(join(root,fortiethRoot,'MANIFEST.json')));
  assert.equal(manifest.archives.length,6);
  for(const part of manifest.archives.flatMap(archive=>archive.parts)){
    const path=fortiethRoot+'/'+part.path;
    assert.deepEqual(fortiethRecoveryFile20261126(path),{path,bytes:part.sizeBytes,sha256:part.sha256});
  }
});

test('40th archive admission rejects missing, modified, extra and built source members',async t=>{
  const root=await mkdtemp(join(tmpdir(),'fortieth-source-only-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const admission='scripts/public-40th-source-recovery-20261126.mjs';
  const real=fileURLToPath(new URL('../',import.meta.url));
  await mkdir(join(root,fortiethRoot),{recursive:true});
  await mkdir(join(root,'scripts'),{recursive:true});
  await cp(join(real,admission),join(root,admission));
  await assert.rejects(verifyFortiethRecoveryArchive20261126(root),/Incomplete 40th recovery/);
  const member=join(root,fortiethRoot,'README.md');
  await writeFile(member,Buffer.alloc(fortiethRecoveryFile20261126(fortiethRoot+'/README.md').bytes));
  await assert.rejects(verifyFortiethRecoveryArchive20261126(root),/Changed 40th recovery bytes/);
  await rm(member);
  await writeFile(join(root,fortiethRoot,'extra.json'),'{}');
  await assert.rejects(verifyFortiethRecoveryArchive20261126(root),/Unlisted 40th recovery/);
  await assert.rejects(verifyFortiethRecoveryArchive20261126(root,{built:true}),/leaked into built distribution/);
  await rm(join(root,'archives'),{recursive:true});
  await assert.rejects(verifyFortiethRecoveryArchive20261126(root,{built:true}),/leaked into built distribution/);
  await rm(join(root,admission));
  assert.deepEqual(await verifyFortiethRecoveryArchive20261126(root,{built:true}),{files:0,bytes:0,built:true});
});

test('main shared skills and optional sources keep 129 exact files and eight uninitialized Gitlinks outside distribution',async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  assert.deepEqual(await verifySharedSkills20261130(root),{files:129,gitlinks:8,built:false});
  assert.equal(SHARED_SKILLS_FILES_20261130.filter(row=>/^\.(agents|claude)\/skills\//.test(row.path)).length,121);
  for(const row of SHARED_SKILLS_FILES_20261130){
    const bytes=await readHistoricalSharedSkillBytesNextGen103(root,row.path);
    assert.equal(isPublicDistributionPathV86(row.path),true,row.path);
    assert.equal(isPublicDistributionPathV86(row.path,{built:true}),false,row.path);
    assert.equal(sharedSkillsPathAdmission20261130(row.path,{directory:true}),false,row.path);
    assert.equal(verifySharedSkillBytes20261130(row.path,bytes),true);
    const changed=Buffer.from(bytes);changed[0]^=1;
    assert.throws(()=>verifySharedSkillBytes20261130(row.path,changed),/Changed shared skill Git blob/);
    assert.throws(()=>verifySharedSkillBytes20261130(row.path,Buffer.concat([bytes,Buffer.from('x')])),/Changed shared skill size/);
    assert.equal(isPublicDistributionTextV86(bytes.toString('utf8')),true,row.path);
  }
  for(const row of SHARED_SKILLS_GITLINKS_20261130){
    assert.equal(isPublicDistributionPathV86(row.path,{directory:true}),true,row.path);
    assert.equal(isPublicDistributionPathV86(row.path,{directory:true,built:true}),false,row.path);
    assert.equal(isPublicDistributionPathV86(row.path+'/unreviewed.md'),false,row.path);
  }
  for(const path of ['.ai-tools/img2threejs/unlisted.md','.ai-tools/agent-sprite-forge/extra.md','.agents/skills/nextgen-contextual-tech/scripts/extra.py','.agents/skills/3dviz-pro-max/extra.md','.claude/skills/audio-design/extra.md','.ai-tools/upstream/unknown','.ai-tools/skill-unification/extra.md','.external-sources/unknown','.external-sources/.env','.external-sources/recastnavigation/README.md']){
    assert.equal(isPublicDistributionPathV86(path),false,path);
    assert.equal(isPublicDistributionPathV86(path,{directory:true}),false,path);
  }
  assert.equal(isPublicDistributionPathV86('scripts/public-shared-skills-admission-20261130.mjs'),true);
  assert.equal(isPublicDistributionPathV86('scripts/public-shared-skills-admission-20261130.mjs',{built:true}),false);
});


test('optional upstream sources remain strictly source-only',()=>{
  assert.equal(isPublicDistributionPathV86('.external-sources',{directory:true}),true);
  assert.equal(isPublicDistributionPathV86('.external-sources',{directory:true,built:true}),false);
  assert.equal(isPublicDistributionPathV86('.external-sources'),false);
  assert.equal(SHARED_SKILLS_FILES_20261130.filter(row=>row.path.startsWith('.external-sources/')).length,1);
  assert.equal(SHARED_SKILLS_GITLINKS_20261130.filter(row=>row.path.startsWith('.external-sources/')).length,4);
  for(const path of ['.external-sources/README.md',...SHARED_SKILLS_GITLINKS_20261130.filter(row=>row.path.startsWith('.external-sources/')).map(row=>row.path)])
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
});
