// V188 — painted walls of the places (owner request: every place closer to the franchise).
// The rooms of the world missions and of the annex campaigns were lined with one computed grey plate, so that an
// Engineer ship, Sevastopol and a lead foundry looked alike. The game already ships a painted picture of most of these
// places (stages of the Xeno Trials): the wall band of that picture now lines the rooms. No image is generated.
// A place of the works uses its own picture; a place of ours borrows one with the same builder or the same use.
// Nothing here is walkable and nothing is saved. While a picture loads (or fails), the former wall stays.
const F = Object.freeze, D = '/assets/openai/stages/xeno-trials-v', wall = (path, y0, y1) => F({ src: `${D}${path}.png`, y0, y1 });
/** Picture and rows of its wall band: from the ceiling to just past the line where the wall meets the floor. */
export const PLACE_WALLS_V188 = F({
  chains: wall('192/screen/nostromo-chain-room', 342, 660), galley: wall('192/screen/nostromo-galley', 298, 640), hypersleep: wall('194/nostromo-hypersleep-base', 0, 470), nostromoBridge: wall('196/nostromo-bridge-base', 0, 500), infirmary: wall('196/nostromo-infirmary-base', 0, 495), maintenance: wall('198/nostromo-maintenance-base', 0, 440), narcissus: wall('194/narcissus-cabin-base', 0, 520),
  street: wall('192/screen/hadleys-hope-street', 241, 462), medlab: wall('194/hadleys-hope-medlab-base', 0, 480), operations: wall('196/hadleys-hope-operations-base', 0, 650), service: wall('198/hadleys-hope-service-corridor-base', 0, 500), hive: wall('192/screen/lv426-atmosphere-hive', 341, 662), derelict: wall('192/screen/lv426-derelict-pilot', 240, 468), eggs: wall('194/lv426-egg-hold-base', 0, 460),
  hangar: wall('192/screen/sulaco-hangar', 309, 660), leadworks: wall('192/screen/fury161-leadworks', 341, 650), tunnels: wall('194/fiorina-tunnels-base', 0, 440), clones: wall('192/screen/auriga-clone-laboratory', 344, 650), flooded: wall('192/screen/auriga-flooded-galley', 341, 660), nursery: wall('194/auriga-nursery-base', 0, 400),
  ampules: wall('192/screen/lv223-ampule-chamber', 336, 655), orrery: wall('192/screen/lv223-orrery', 322, 655), medpod: wall('194/prometheus-medpod-base', 0, 480), workshop: wall('198/covenant-maintenance-workshop-base', 0, 470), necropolis: wall('192/screen/planet4-necropolis', 341, 660),
  systech: wall('192/games/sevastopol-lorenz-systech', 340, 680), sanCristobal: wall('192/games/sevastopol-san-cristobal', 318, 700), reactor: wall('192/games/sevastopol-reactor-nest', 341, 662), line: wall('198/sevastopol-synthetic-line-base', 0, 540), cryo: wall('192/screen/renaissance-cryo-chamber', 311, 660), zeroG: wall('194/renaissance-zero-g-base', 0, 465), renaissanceLab: wall('196/renaissance-laboratory-base', 0, 470),
  katanga: wall('192/games/katanga-refinery', 342, 668), docks: wall('192/games/lethe-berkleys-docks', 341, 660), hills: wall('192/games/lethe-dead-hills', 341, 660), pioneer: wall('192/games/lethe-pioneer-station', 348, 690), purdan: wall('192/games/purdan-zeta-colony', 341, 662), engineerRuins: wall('192/games/lv895-engineer-ruins', 340, 660), endeavor: wall('192/games/endeavor-hangar', 339, 650), otago: wall('192/games/otago-flight-deck', 339, 690),
  prospect: wall('192/games/bg386-freya-prospect', 320, 660), pyramid: wall('192/games/bg386-pyramid', 340, 660), ruins: wall('192/games/lv1201-ancient-ruins', 341, 660), forward: wall('192/games/lv1201-forward-facility', 341, 662), albion: wall('192/screen/jacksons-star-street', 341, 655), specimens: wall('192/screen/maginot-specimen-hold', 340, 650), maginotBridge: wall('192/screen/maginot-bridge', 343, 660), siam: wall('192/screen/new-siam-crash-site', 341, 660),
  coldForge: wall('192/print/cold-forge-containment', 236, 485), epsilon: wall('192/print/epsilon-station', 223, 468), charon: wall('192/print/charon-rogue-lab', 228, 475), jericho: wall('192/print/jericho-three-laboratory', 236, 470), innominata: wall('192/print/innominata-labyrinth', 236, 470), sphacteria: wall('192/print/sphacteria-dead-orbit', 225, 490), marion: wall('192/print/marion-engineering', 224, 470), mine: wall('192/print/lv178-trimonite-mine', 240, 492), tobler: wall('192/print/tobler-nine-factory', 236, 468), charybdis: wall('192/print/charybdis-industrial', 236, 490), prime: wall('192/print/xenomorph-prime-genocide', 312, 600), ryushi: wall('192/print/ryushi-prosperity-wells', 290, 590), mountain: wall('192/print/ataegina-mountain-hold', 296, 560),
  pumps: wall('193/colony/abyssal-pumps', 342, 665), concourse: wall('193/colony/orbital-concourse', 341, 665), polar: wall('193/colony/polar-operations', 341, 680), triage: wall('193/colony/triage-pavilion', 342, 665), theater: wall('193/frontier/robotics-theater', 343, 650), casting: wall('193/industrial/casting-floor', 265, 620), pods: wall('193/industrial/hibernation-ring', 315, 650), basalt: wall('193/frontier/basalt-survey-vault', 339, 660)
});
/** Built by the Engineers, or grown: no human frame between two stretches of wall. */
const ORGANIC = new Set(['ampules', 'orrery', 'derelict', 'eggs', 'engineerRuins', 'ruins', 'pyramid', 'necropolis', 'prime', 'mountain', 'basalt', 'mine', 'tunnels']);

// Franchise places first: the picture made for that very place. `*` answers for every other set of the world.
const WORLDS = [
  [/nostromo/, { '*': ['chains', 'maintenance'], works: ['chains', 'maintenance'], engine: ['maintenance', 'chains'], ring: ['galley', 'hypersleep'], server: ['nostromoBridge', 'infirmary'] }],
  [/acheron|new-galveston/, { '*': ['street', 'service'], clinic: ['medlab'], ward: ['medlab', 'service'], nest: ['hive'], hive2179: ['hive'], queenroom: ['hive'], opcentre: ['operations', 'service'], shaft: ['service', 'hive'], sulaco: ['hangar'], crater: null }],
  [/lv-223/, { '*': ['ampules'], mural: ['orrery', 'ampules'], pilot: ['orrery'], clinic: ['medpod'], overgrown: ['engineerRuins'], crater: ['ampules'] }],
  [/fiorina/, { '*': ['leadworks', 'tunnels'], burrow: ['tunnels'], clinic: ['infirmary', 'tunnels'], docks: ['tunnels', 'leadworks'] }],
  [/sevastopol/, { '*': ['systech'], ward: ['sanCristobal'], lab: ['sanCristobal', 'systech'], hive2179: ['reactor'], workshop: ['line', 'systech'], server: ['systech', 'line'], debris: ['systech', 'reactor'] }],
  [/lethe|asphodele/, { '*': ['pioneer'], nest: ['hive'], c12: ['docks'], relay: ['hills'], road: ['hills'] }],
  [/lv-895/, { '*': ['engineerRuins'], tanks: ['ampules', 'engineerRuins'] }],
  [/katanga/, { '*': ['katanga', 'marion'], queenroom: ['reactor'], c12: ['katanga', 'docks'] }],
  [/pioneer/, { '*': ['pioneer'] }], [/purdan/, { '*': ['purdan'], temple: ['ruins'] }], [/ceto/, { '*': ['pumps'] }], [/freya/, { '*': ['mine', 'prospect'] }],
  [/jackson/, { '*': ['albion'] }], [/new-albion/, { '*': ['siam', 'albion'] }],
  [/renaissance/, { '*': ['renaissanceLab'], sleep: ['cryo'], tanks: ['cryo'], ring: ['zeroG'], crater: ['zeroG'], bridge: ['zeroG', 'renaissanceLab'] }],
  [/auriga/, { '*': ['clones'], hive2179: ['nursery'], galley: ['flooded', 'galley'], tanks: ['flooded'], betty: ['otago'], docks: ['endeavor'] }],
  [/sulaco/, { '*': ['hangar'], nest: ['hangar', 'hive'], debris: ['hangar', 'sphacteria'] }], [/gateway/, { '*': ['endeavor'], hearing: ['pioneer'], docks: ['endeavor', 'pioneer'] }],
  [/lv-1201/, { '*': ['ruins'] }], [/bg-386/, { '*': ['prospect'], temple: ['pyramid'] }], [/ryushi|capua/, { '*': ['ryushi'] }]
];
// Places of ours, by set: same builder (Seegson, Weyland-Yutani, Engineers) or same use.
const SETS = {
  workshop: ['line'], relay: ['workshop'], keos: ['systech'], assembly: ['line'], ducts: ['maintenance', 'systech'], server: ['systech', 'line'], vats: ['epsilon', 'line'], lab: ['charon', 'jericho'],
  camp: ['sphacteria'], crescent: ['derelict'], urns: ['ampules'], pilot: ['derelict'], mural: ['orrery', 'derelict'], seed: ['ampules', 'orrery'], stasis: ['orrery'], cavity: ['ampules'],
  rift: ['basalt', 'mine'], clinic: ['medlab'], ward: ['infirmary', 'sanCristobal'], school: ['service', 'medlab'], tanks: ['pumps'], engine: ['marion', 'maintenance'], orphee: ['pioneer', 'epsilon'],
  maze: ['street'], screens: ['operations', 'innominata'], archive: ['specimens', 'innominata'], sleep: ['pods', 'hypersleep'], theatre: ['theater', 'infirmary'], bridge: ['maginotBridge'], foundry: ['casting', 'leadworks'], atarax: ['coldForge', 'charon'], cages: ['specimens', 'coldForge'],
  nest: ['hive'], c12: ['docks'], ring: ['concourse', 'pioneer'], reef: ['pumps'], burrow: ['mine'], docks: ['endeavor'], works: ['charybdis', 'marion'], shaft: ['mine'], pier: ['pumps'], metro: ['siam'], temple: ['ruins'], hunt: ['ruins'], debris: ['sphacteria'], hive2179: ['hive'], opcentre: ['operations'], caravan: ['ryushi'], farm: ['ryushi'], overgrown: ['engineerRuins'], hearing: ['pioneer'], choir: ['prime'], deadhive: ['prime']
};
/** Pure. Names of the walls of a place, or null: the computed wall then stays. */
export function placeWallNamesV188({ worldId = '', art = '' } = {}) {
  const world = WORLDS.find(([test]) => test.test(worldId))?.[1];
  if (world) return art in world ? world[art] : world['*'];
  return SETS[art] || null;
}

const pictures = new Map();
function picture(src) {
  if (pictures.has(src)) { const known = pictures.get(src); pictures.delete(src); pictures.set(src, known); return known; }
  if (typeof globalThis.Image !== 'function') return null;
  const image = new globalThis.Image(); image.decoding = 'async'; image.src = src; pictures.set(src, image);
  while (pictures.size > 4) pictures.delete(pictures.keys().next().value); // one place at a time: the walls of the last mission go
  return image;
}
/** Walls ready to paint for the current mission: `{ key, walls }`, or null while they load. */
export function placeWallsV188(engine) {
  const spec = engine?.annexMissionV188?.spec, names = spec && placeWallNamesV188(spec); if (!names) return null;
  const walls = names.map(name => ({ name, image: picture(PLACE_WALLS_V188[name].src), y0: PLACE_WALLS_V188[name].y0, y1: PLACE_WALLS_V188[name].y1, organic: ORGANIC.has(name) }));
  return walls.every(({ image }) => image?.complete && image.naturalWidth) ? { key: names.join('+'), walls } : null;
}
/** Lines a rectangle with the walls of the place, one stretch after the other, each second pass mirrored. */
export function paintPlaceWallsV188(ctx, walls, x, top, w, h, { shift = 0, tone = .3, seam = null } = {}) {
  const widths = walls.map(({ image, y0, y1 }) => image.naturalWidth * h / (y1 - y0)), period = widths.reduce((sum, value) => sum + value, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, h); ctx.clip();
  for (let k = Math.floor((x - shift) / period); shift + k * period < x + w; k++) {
    let at = shift + k * period;
    walls.forEach((item, n) => {
      const width = widths[n], from = at; at += width; if (from > x + w || at < x) return;
      ctx.save(); ctx.translate(from + (k & 1 ? width : 0), top); if (k & 1) ctx.scale(-1, 1); ctx.drawImage(item.image, 0, item.y0, item.image.naturalWidth, item.y1 - item.y0, 0, 0, width + .5, h); ctx.restore();
      if (item.organic) { const g = ctx.createLinearGradient(from - 60, 0, from + 60, 0); g.addColorStop(0, 'rgba(3,6,8,0)'); g.addColorStop(.5, 'rgba(3,6,8,.7)'); g.addColorStop(1, 'rgba(3,6,8,0)'); ctx.fillStyle = g; ctx.fillRect(from - 60, top, 120, h); } else seam?.(from);
    });
  }
  // The wall stays behind the people: darker than them, and in shadow under the ceiling.
  ctx.fillStyle = `rgba(6,10,14,${tone})`; ctx.fillRect(x, top, w, h);
  const g = ctx.createLinearGradient(0, top, 0, top + 80); g.addColorStop(0, 'rgba(2,4,6,.6)'); g.addColorStop(1, 'rgba(2,4,6,0)'); ctx.fillStyle = g; ctx.fillRect(x, top, w, 80);
  ctx.restore();
}
