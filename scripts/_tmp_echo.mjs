import { CAMPAIGNS, WORLDS } from '../src/content.js';
const echoes = CAMPAIGNS.filter(c => /^pair-\d{3}-frontier$/.test(c.id));
console.log(echoes.length);
for (const c of echoes.slice(0, 6)) {
  const m = CAMPAIGNS.find(x => x.id === c.id.replace('frontier', 'mire'));
  console.log(JSON.stringify({ id: c.id, name: c.name, mode: c.mode, pairId: c.pairId, obj: c.objective, src: c.source, w: c.worldId, wn: WORLDS.find(w => w.id === c.worldId)?.name, mw: m?.worldId, mobj: m?.objective, biomes: WORLDS.find(w => w.id === c.worldId)?.biomes }));
}
const modes = new Set(echoes.map(c => c.mode)); console.log([...modes]);
const same = echoes.filter(c => { const m = CAMPAIGNS.find(x => x.id === c.id.replace('frontier', 'mire')); return m && m.worldId === c.worldId && m.objective === c.objective; }).length;
console.log('same world+objective as mire', same);
