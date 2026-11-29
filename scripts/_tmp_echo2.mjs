import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { buildEchoMissionNamesV188, buildAnnexMissionNamesV188 } from '../src/annex-mission-names-v188.js';
const a = buildAnnexMissionNamesV188(CAMPAIGNS, WORLDS), e = buildEchoMissionNamesV188(CAMPAIGNS, WORLDS, a);
const v = Object.values(e); console.log(v.length, new Set(v.map(x=>x.fr)).size, new Set(v.map(x=>x.en)).size, v.filter(x=>/Écho de terrain/.test(x.fr)).length);
const all = new Set([...Object.values(a), ...v].map(x => x.fr)); console.log('union', all.size);
for (const id of ['pair-001-frontier','pair-002-frontier','pair-003-frontier','pair-150-frontier']) console.log(id, JSON.stringify(e[id]));
