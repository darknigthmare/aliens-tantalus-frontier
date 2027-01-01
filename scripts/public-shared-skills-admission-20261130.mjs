/** Exact main-only shared skill adapters. These are development source,
 * not playable assets, not an installed upstream toolchain.
 * Source inventory is pinned to Git tree ccb017a4b9b3207677fb30f859c7d8debce573b7 at a7849151ec28fac1033a7ccf8940bac00761d16a.
 * Contextual adapters added on 2026-12-30 are also pinned below, with the updated .gitmodules.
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
    "bytes": 1204,
    "gitBlobSha": "06789f1c79c44e4a008957bf0703a41019477bc2"
  },
  {
    "path": ".external-sources/README.md",
    "bytes": 1204,
    "gitBlobSha": "ee21b236bd79b305296f082c2a74ab31f09290da"
  },
  {
    "path": ".agents/skills/codeart2d/SKILL.md",
    "bytes": 1979,
    "gitBlobSha": "18f7c9c401f7baf4ea661cade92107d41fe84f07"
  },
  {
    "path": ".agents/skills/generate2dmap/SKILL.md",
    "bytes": 1957,
    "gitBlobSha": "3804e917c64b293504f4c7d24547d866aa0fb8fa"
  },
  {
    "path": ".agents/skills/generate2dmedia/SKILL.md",
    "bytes": 1936,
    "gitBlobSha": "bbf6676316ee525ace15e3adc0c2cce332810a59"
  },
  {
    "path": ".agents/skills/generate2dsprite/SKILL.md",
    "bytes": 1984,
    "gitBlobSha": "c07119555e44aeaed5df811da388233e20dd9378"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/SKILL.md",
    "bytes": 5663,
    "gitBlobSha": "1349867d92c863e85fd42dd93359432764ee3999"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/UPSTREAM.md",
    "bytes": 256,
    "gitBlobSha": "2c0dfcab5e63dffc606c38b36333fa6a3a497ca4"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/assets/audit.schema.json",
    "bytes": 1165,
    "gitBlobSha": "faee7ba2c71c7660060fbb3013553adf646951af"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/assets/technology-registry.json",
    "bytes": 7429,
    "gitBlobSha": "7b3ac4c4073c23442b24757c3686bffd63050312"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/aaa-audit.md",
    "bytes": 826,
    "gitBlobSha": "c020f3072774fdacb3374b01ce9996ee0cdbf162"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/activation-tests.md",
    "bytes": 648,
    "gitBlobSha": "18734a36378c7e75ea51ace458c934a393313d5e"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/adaptive-quality.md",
    "bytes": 498,
    "gitBlobSha": "011d89dee16b91342937edeeaefeb1feb2e90d3b"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/advanced-discovery.md",
    "bytes": 739,
    "gitBlobSha": "50a21240b3e93c4829da78a3eefca4109ce02094"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/asset-pipeline.md",
    "bytes": 640,
    "gitBlobSha": "74dd765d41fce45274a5ebb73d6cbc75b73468e7"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/catalog.md",
    "bytes": 2763,
    "gitBlobSha": "f77ed936615b3586d160292fc9e78206e4c73c70"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/dependencies.md",
    "bytes": 853,
    "gitBlobSha": "192e766fb80723432db64de5c1dba8d9deaaeaea"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/deployment.md",
    "bytes": 660,
    "gitBlobSha": "c127578a8831205b5240340e450dfaa0c5208625"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/discovery-matrix.md",
    "bytes": 674,
    "gitBlobSha": "e810c80dc14345775ee933d83e2b8ca12c1f597c"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/engines.md",
    "bytes": 1608,
    "gitBlobSha": "fb7a238b84f2b29f1c0752fc8c36c5c992feafd4"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/genres.md",
    "bytes": 1447,
    "gitBlobSha": "5583b0b960ed717d3c5b2a982f6d44cba74e9ae2"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/knowledge-feedback.md",
    "bytes": 526,
    "gitBlobSha": "4b72f8b732962e1bf778b3ef9c77780fbd29fe49"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/modernization.md",
    "bytes": 565,
    "gitBlobSha": "f91f6668cbc471973fc24659cce7ce5139719fd8"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/platforms.md",
    "bytes": 986,
    "gitBlobSha": "cc7f8815573aa4701bac4b845fd261f2d3d2cea8"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/quality-gates.md",
    "bytes": 720,
    "gitBlobSha": "2e82b4cc71bfc378a691ca0e69185daf07f532e0"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/regression.md",
    "bytes": 523,
    "gitBlobSha": "f1b77c9c4ae172061560d142dcdf4dcf3ed162e9"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/reuse.md",
    "bytes": 812,
    "gitBlobSha": "af3a7ff00a4f24a0853d37c6685d7b12e7353ae6"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/runtime.md",
    "bytes": 653,
    "gitBlobSha": "e0737187f7a5ab1a13cfda20eed8e6fc659d270d"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/technology-watch.md",
    "bytes": 623,
    "gitBlobSha": "4c673bb6a28223dd2839e76c942cd6652befc838"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/references/validation.md",
    "bytes": 1421,
    "gitBlobSha": "8384d82b0626ebad1c5810c89b06fd3fa662cbe4"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/audit_technologies.py",
    "bytes": 2151,
    "gitBlobSha": "1f2ca89c0f5f43a3094ab1918dc7915729c69011"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/compare_benchmarks.py",
    "bytes": 1781,
    "gitBlobSha": "a08bab7af874bfe81c0bfca5f663823ce17f6e01"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/detect_project.py",
    "bytes": 1508,
    "gitBlobSha": "463d486dc2a679e2d2ceb9e9c0d8c19edd72c0a9"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/install.py",
    "bytes": 1103,
    "gitBlobSha": "ac0703f2286aa0bb73f41752aa8e3dade41e8ef8"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/plan_update.py",
    "bytes": 1516,
    "gitBlobSha": "fe7a58401c2d6fa189f79c0c87a79087da2846b6"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/recommend.py",
    "bytes": 1504,
    "gitBlobSha": "424c26b4d6b095a9eda74a619ad31be2f2f561e2"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/report.py",
    "bytes": 934,
    "gitBlobSha": "23fd357bbd8485f017e7e03ee12e41a556c40899"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/scan_projects.py",
    "bytes": 824,
    "gitBlobSha": "664f410e14a6a9aaa5bde471e8515795a1bce9f3"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/stage_update.py",
    "bytes": 2009,
    "gitBlobSha": "df5f8f80ce1beecf86af9f7a379836d8d77df68f"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/validate_registry.py",
    "bytes": 1919,
    "gitBlobSha": "ce03a00ddbf7fd906b6f61bc50ccca946c5fbc2a"
  },
  {
    "path": ".agents/skills/nextgen-contextual-tech/scripts/validate_skill.py",
    "bytes": 1257,
    "gitBlobSha": "ee9769dbc191eeac2007e173a958192a50b49858"
  },
  {
    "path": ".agents/skills/video2dsprite/SKILL.md",
    "bytes": 1938,
    "gitBlobSha": "387b6f2c8ee6aedb8025bc76b663ffda2f565467"
  },
  {
    "path": ".ai-tools/agent-sprite-forge/README.md",
    "bytes": 2003,
    "gitBlobSha": "0d3bad92867aae2cac9d9912f0641b0f23eed8dc"
  },
  {
    "path": ".ai-tools/agent-sprite-forge/UPSTREAM-LICENSE.txt",
    "bytes": 1065,
    "gitBlobSha": "5c7720b24e8d24177847e32f8fa498328167f6ba"
  },
  {
    "path": ".ai-tools/agent-sprite-forge/source.json",
    "bytes": 414,
    "gitBlobSha": "29e0c436636baac25724929f21b06317b8a77a7a"
  },
  {
    "path": ".claude/skills/codeart2d/SKILL.md",
    "bytes": 1979,
    "gitBlobSha": "18f7c9c401f7baf4ea661cade92107d41fe84f07"
  },
  {
    "path": ".claude/skills/fidelity-followers/SKILL.md",
    "bytes": 3613,
    "gitBlobSha": "d72ce815b7107011e6560fc796b4c468fc1cb3c4"
  },
  {
    "path": ".claude/skills/generate2dmap/SKILL.md",
    "bytes": 1957,
    "gitBlobSha": "3804e917c64b293504f4c7d24547d866aa0fb8fa"
  },
  {
    "path": ".claude/skills/generate2dmedia/SKILL.md",
    "bytes": 1936,
    "gitBlobSha": "bbf6676316ee525ace15e3adc0c2cce332810a59"
  },
  {
    "path": ".claude/skills/generate2dsprite/SKILL.md",
    "bytes": 1984,
    "gitBlobSha": "c07119555e44aeaed5df811da388233e20dd9378"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/SKILL.md",
    "bytes": 5663,
    "gitBlobSha": "1349867d92c863e85fd42dd93359432764ee3999"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/UPSTREAM.md",
    "bytes": 256,
    "gitBlobSha": "2c0dfcab5e63dffc606c38b36333fa6a3a497ca4"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/assets/audit.schema.json",
    "bytes": 1165,
    "gitBlobSha": "faee7ba2c71c7660060fbb3013553adf646951af"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/assets/technology-registry.json",
    "bytes": 7429,
    "gitBlobSha": "7b3ac4c4073c23442b24757c3686bffd63050312"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/aaa-audit.md",
    "bytes": 826,
    "gitBlobSha": "c020f3072774fdacb3374b01ce9996ee0cdbf162"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/activation-tests.md",
    "bytes": 648,
    "gitBlobSha": "18734a36378c7e75ea51ace458c934a393313d5e"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/adaptive-quality.md",
    "bytes": 498,
    "gitBlobSha": "011d89dee16b91342937edeeaefeb1feb2e90d3b"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/advanced-discovery.md",
    "bytes": 739,
    "gitBlobSha": "50a21240b3e93c4829da78a3eefca4109ce02094"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/asset-pipeline.md",
    "bytes": 640,
    "gitBlobSha": "74dd765d41fce45274a5ebb73d6cbc75b73468e7"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/catalog.md",
    "bytes": 2763,
    "gitBlobSha": "f77ed936615b3586d160292fc9e78206e4c73c70"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/dependencies.md",
    "bytes": 853,
    "gitBlobSha": "192e766fb80723432db64de5c1dba8d9deaaeaea"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/deployment.md",
    "bytes": 660,
    "gitBlobSha": "c127578a8831205b5240340e450dfaa0c5208625"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/discovery-matrix.md",
    "bytes": 674,
    "gitBlobSha": "e810c80dc14345775ee933d83e2b8ca12c1f597c"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/engines.md",
    "bytes": 1608,
    "gitBlobSha": "fb7a238b84f2b29f1c0752fc8c36c5c992feafd4"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/genres.md",
    "bytes": 1447,
    "gitBlobSha": "5583b0b960ed717d3c5b2a982f6d44cba74e9ae2"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/knowledge-feedback.md",
    "bytes": 526,
    "gitBlobSha": "4b72f8b732962e1bf778b3ef9c77780fbd29fe49"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/modernization.md",
    "bytes": 565,
    "gitBlobSha": "f91f6668cbc471973fc24659cce7ce5139719fd8"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/platforms.md",
    "bytes": 986,
    "gitBlobSha": "cc7f8815573aa4701bac4b845fd261f2d3d2cea8"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/quality-gates.md",
    "bytes": 720,
    "gitBlobSha": "2e82b4cc71bfc378a691ca0e69185daf07f532e0"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/regression.md",
    "bytes": 523,
    "gitBlobSha": "f1b77c9c4ae172061560d142dcdf4dcf3ed162e9"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/reuse.md",
    "bytes": 812,
    "gitBlobSha": "af3a7ff00a4f24a0853d37c6685d7b12e7353ae6"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/runtime.md",
    "bytes": 653,
    "gitBlobSha": "e0737187f7a5ab1a13cfda20eed8e6fc659d270d"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/technology-watch.md",
    "bytes": 623,
    "gitBlobSha": "4c673bb6a28223dd2839e76c942cd6652befc838"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/references/validation.md",
    "bytes": 1421,
    "gitBlobSha": "8384d82b0626ebad1c5810c89b06fd3fa662cbe4"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/audit_technologies.py",
    "bytes": 2151,
    "gitBlobSha": "1f2ca89c0f5f43a3094ab1918dc7915729c69011"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/compare_benchmarks.py",
    "bytes": 1781,
    "gitBlobSha": "a08bab7af874bfe81c0bfca5f663823ce17f6e01"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/detect_project.py",
    "bytes": 1508,
    "gitBlobSha": "463d486dc2a679e2d2ceb9e9c0d8c19edd72c0a9"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/install.py",
    "bytes": 1103,
    "gitBlobSha": "ac0703f2286aa0bb73f41752aa8e3dade41e8ef8"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/plan_update.py",
    "bytes": 1516,
    "gitBlobSha": "fe7a58401c2d6fa189f79c0c87a79087da2846b6"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/recommend.py",
    "bytes": 1504,
    "gitBlobSha": "424c26b4d6b095a9eda74a619ad31be2f2f561e2"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/report.py",
    "bytes": 934,
    "gitBlobSha": "23fd357bbd8485f017e7e03ee12e41a556c40899"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/scan_projects.py",
    "bytes": 824,
    "gitBlobSha": "664f410e14a6a9aaa5bde471e8515795a1bce9f3"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/stage_update.py",
    "bytes": 2009,
    "gitBlobSha": "df5f8f80ce1beecf86af9f7a379836d8d77df68f"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/validate_registry.py",
    "bytes": 1919,
    "gitBlobSha": "ce03a00ddbf7fd906b6f61bc50ccca946c5fbc2a"
  },
  {
    "path": ".claude/skills/nextgen-contextual-tech/scripts/validate_skill.py",
    "bytes": 1257,
    "gitBlobSha": "ee9769dbc191eeac2007e173a958192a50b49858"
  },
  {
    "path": ".claude/skills/video2dsprite/SKILL.md",
    "bytes": 1938,
    "gitBlobSha": "387b6f2c8ee6aedb8025bc76b663ffda2f565467"
  },
  {
    "path": ".agents/skills/img2threejs/SKILL.md",
    "bytes": 1577,
    "gitBlobSha": "9fecdd415b39f79ef3efba4a393578506e46a5e8"
  },
  {
    "path": ".claude/skills/img2threejs/SKILL.md",
    "bytes": 1577,
    "gitBlobSha": "9fecdd415b39f79ef3efba4a393578506e46a5e8"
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
  },
  {
    "path": ".ai-tools/agent-sprite-forge/upstream",
    "commit": "b04eff2879d7197150dc0cc62ced638d3f0ddeb8"
  },
  {
    "path": ".ai-tools/img2threejs/upstream",
    "commit": "16a211aee2b0466888be6700e42deb4794ce770b"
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
  '.ai-tools/agent-sprite-forge','.ai-tools/img2threejs','.ai-tools/upstream','.ai-tools/skill-unification','.external-sources'];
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
    if(!info&&(path==='.ai-tools/upstream'||path==='.ai-tools/img2threejs'))continue;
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
