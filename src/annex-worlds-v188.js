// V188 spec 016 — the seven places of the annex campaigns that the catalogue did not have (bible §13.4, [PROPOSÉ]).
// Original to the project (`project-canon`), authored, appended after TR-0: no existing id, pairing or seed moves.
// `hiddenUntilV188`: off the galaxy map until the campaign that needs the place opens its arc (annex-campaigns-v188.js).
// `chartV188`: position in light-years (Tantalus Reach) or the system it shares, and how the place is pictured
// (star-chart-v188.js). They are anchored apart, so no existing distance, duration or fuel cost changes.
const world = (id, name, description, danger, biomes, atmosphere, infestation, stability, faction, kit, until, chartV188) => Object.freeze({
  id, name, sector: 'Tantalus Reach', description, provenance: 'project-canon', danger, biomes: Object.freeze(biomes), atmosphere,
  infestation, stability, faction, kit, hiddenUntilV188: until, chartV188: Object.freeze(chartV188)
});
export const ANNEX_WORLDS_V188 = Object.freeze([
  world('world-66-keos', 'Chantiers de Kéos', 'chantiers orbitaux Seegson : halls de montage, cuves de liquide synthétique, serveur de mises à jour',
    7, ['orbital', 'shipyard'], 'vacuum', 8, 40, 'seegson', 'kit-04', 'synth-arc2', { x: 43.3, y: 26.6, kind: 'station', surface: 'orbital' }),
  world('world-67-murmure', 'Murmure', 'monde forestier pâle, presque sans vent : base Hyperdyne et ruche d’Éloïse',
    9, ['jungle', 'hive'], 'thin', 92, 10, 'hyperdyne', 'kit-02', 'synth-arc3', { x: 46.6, y: 31.7, kind: 'planet', surface: 'jungle' }),
  world('world-68-tyndare', 'Dérive de Tyndare', 'ceinture d’astéroïdes et épave en croissant, non humaine',
    8, ['orbital', 'ruins'], 'vacuum', 35, 22, 'crucible', 'kit-06', 'builders-arc1', { x: 34.2, y: 30.4, kind: 'station', surface: 'orbital' }),
  world('world-69-pangaea', 'Pangaea', 'monde tropical ensemencé, forêts géantes et faune préhistorique',
    9, ['jungle', 'ruins'], 'breathable', 61, 30, 'weyland-yutani', 'kit-07', 'builders-arc2', { x: 34.9, y: 36.4, kind: 'planet', surface: 'jungle' }),
  world('world-70-hieron', 'Hiéron', 'monde-temple gelé : un dôme taillé dans la montagne',
    10, ['cryogenic', 'ruins'], 'storm', 44, 8, 'weyland-yutani', 'kit-08', 'builders-arc3', { x: 36.9, y: 38.2, kind: 'planet', surface: 'cryogenic' }),
  world('world-71-clemence', 'Clémence', 'vaisseau-hôpital civil en orbite de Pallas Rift, silencieux depuis douze jours',
    7, ['orbital', 'laboratory'], 'vacuum', 70, 18, 'colonists', 'kit-09', 'fever-arc2', { systemOf: 'world-29-pallas-rift', kind: 'station', surface: 'orbital' }),
  world('world-72-bonne-esperance', 'Bonne-Espérance', 'transport colonial en pilote automatique : deux mille colons en hypersommeil',
    8, ['orbital', 'habitation'], 'vacuum', 55, 25, 'weyland-yutani', 'kit-10', 'bench-arc2', { x: 44.4, y: 39.6, kind: 'station', surface: 'orbital' })
]);
/** French → English of the text these records put on the galaxy map (registered with the automatic translation). */
export const ANNEX_WORLD_PAIRS_V188 = Object.freeze([
  ['Chantiers de Kéos', 'Kéos Shipyards'], ['Dérive de Tyndare', 'Tyndare Drift'],
  ['chantiers orbitaux Seegson : halls de montage, cuves de liquide synthétique, serveur de mises à jour', 'Seegson orbital yards: assembly halls, synthetic-fluid vats, update server'],
  ['monde forestier pâle, presque sans vent : base Hyperdyne et ruche d’Éloïse', 'pale forest world, almost windless: Hyperdyne base and Éloïse’s hive'],
  ['ceinture d’astéroïdes et épave en croissant, non humaine', 'asteroid belt and a crescent-shaped wreck, not human'],
  ['monde tropical ensemencé, forêts géantes et faune préhistorique', 'seeded tropical world, giant forests and prehistoric wildlife'],
  ['monde-temple gelé : un dôme taillé dans la montagne', 'frozen temple world: a dome cut into the mountain'],
  ['vaisseau-hôpital civil en orbite de Pallas Rift, silencieux depuis douze jours', 'civilian hospital ship in orbit of Pallas Rift, silent for twelve days'],
  ['transport colonial en pilote automatique : deux mille colons en hypersommeil', 'colony transport on autopilot: two thousand colonists in hypersleep'],
  // The map's heading counts the worlds it shows; the catalogue knows 64 and 65.
  ...[66, 67, 68, 69, 70, 71, 72].map(count => [`${count} MONDES // COLONIES SIMULÉES`, `${count} WORLDS // SIMULATED COLONIES`])
].map(pair => Object.freeze(pair)));
