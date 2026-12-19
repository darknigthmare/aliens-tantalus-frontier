/** PASS25. Count distinct illustrated records separately from on-screen placements.
 * The animated preview is a usability check and cannot validate a historic outfit. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dashboard, metric } from './completion-pass19.mjs';
import { compareRows, lines } from './completion-pass20.mjs';

const root = 'dlc/fleuve-de-la-douleur/visual-v1/';
const bible = root+'bible/BIBLE_FLEUVE_DOULEUR.json';
const archive = n => 'docs/development/BIBLES_CONTINUATION_PASS'+n+'_20261214.json';
const previous = archive(24);
const field = 'docs/development/RIVER_PROPS_PASS25_20261215.json';
const preview = 'docs/development/PLAYER_ENSEMBLES_PASS25_20261215.json';
const outfits = 'docs/development/PLAYER_ENSEMBLES_PASS20_20261214.json';
const river = 'Fleuve de la douleur';
const bytes = path => readFileSync(new URL('../'+path,import.meta.url));
const read = path => JSON.parse(bytes(path));
const check = (ok,message) => { if (!ok) throw new Error(message); };

function observations(receipt, cases, expected, key, description) {
  const pending = new Set(expected);
  let before = 0, after = 0;
  check(pending.size === expected.length && !receipt.errors?.length, 'Source incompatible · '+description);
  for (const row of cases) {
    check(pending.delete(key(row)) && typeof row.before === 'boolean' && typeof row.after === 'boolean',
      'Cas inconnu ou répété · '+description);
    if (row.before) before++;
    if (row.after) after++;
  }
  const total = expected.length, logged = receipt.coverage;
  check(!pending.size && before===logged.before && after===logged.after && total===logged.total,
    'Décompte différent du relevé · '+description);
  return {before,after,total};
}

export function measureRiver(current, pack, prior, receipt) {
  const {records,summary} = current;
  const count = rows => rows.filter(r=>r.assets.length || r.productionAssets.some(p=>p.relation==='subject')).length;
  const props = records.filter(r=>r.category==='props');
  const total = props.length, after = count(props), all = count(records);
  check(all===summary.recordsWithDedicatedPng && total===summary.byCategory.props &&
    all+summary.recordsWithoutDedicatedPng===records.length && new Set(records.map(r=>r.id)).size===records.length,
    'Inventaire de la bible incompatible');
  const completed = prior.remainingRows.filter(r=>r.register==='Fleuve' && r.identifier.startsWith('rop:props:'));
  const assets = new Map(pack.assets.map(a=>[a.id,a]));
  check(assets.size===pack.assets.length && assets.size===summary.pngFiles &&
    assets.size===prior.completion.inventory.riverSprites+completed.length, 'Inventaire des sprites incompatible');
  const places = [], hashes = new Set();
  const gains = completed.map(({identifier})=>{
    const record = props.find(item=>item.id===identifier);
    check(record?.assets.length===1 && record.assetIds.length===1 && !record.productionAssets.length,
      'Fiche illustrée ambiguë · '+identifier);
    const asset = record.assets[0], sprite = assets.get(asset.id);
    check(record.assetIds[0]===asset.id && sprite?.file==='assets/'+asset.id+'.png' && asset.file===root+sprite.file &&
      sprite.sha256===asset.sha256 && !hashes.has(asset.sha256) &&
      createHash('sha256').update(bytes(asset.file)).digest('hex')===asset.sha256, 'Sprite différent · '+asset.id);
    hashes.add(asset.sha256);
    for (const {id,room} of record.placement.instances) places.push([id,room,asset.id].join('/'));
    return {identifier, assetId:asset.id, sha256:asset.sha256, placements:record.placement.instances.length};
  });
  const baseline = prior.completion.rows.find(r=>r.domain===river && r.label==='Fiches avec PNG dédié');
  check(all===baseline.after+gains.length && all===count(records.filter(r=>!props.includes(r)))+after &&
    total===112 && after===total && gains.length===3 && places.length===6, 'Périmètre des accessoires incohérent');
  const observed = observations(receipt,receipt.placements,places,
    row=>[row.id,row.room,row.assetId].join('/'),'Emplacements des décors');
  const inGame = props.filter(r=>r.assets.length).length;
  const propCoverage = metric(river,{label:'Accessoires illustrés',unit:'fiches',before:after-gains.length,after,total,
    scope:inGame+' fiches ont un PNG en jeu et '+(after-inGame)+' ont une illustration dédiée dans la bible. Chaque fiche compte une fois.'},bible);
  const placementCoverage = metric(river,{label:'Nouveaux décors en jeu',unit:'emplacements',...observed,
    scope:'Le coffret, l’étagère et les quatre exemplaires du casier ont été vérifiés dans leurs salles. Les six emplacements utilisent trois dessins.'},field);
  return {propCoverage,placementCoverage,all,gains};
}

export function measurePreview(variants, receipt) {
  const expected = variants.flatMap(a=>a.presets.flatMap(id=>[-1,1].map(f=>[a.id,id,f].join('/'))));
  const counts = observations(receipt,receipt.rows,expected,
    r=>[r.archiveId,r.presetId,r.facing].join('/'),'Comparateur de tenues');
  return metric('Tenues',{label:'Aperçus synchronisés',unit:'essais',...counts,
    scope:'Les deux mannequins se mettent à jour pendant le déplacement du curseur. Les 25 variantes Tantalus sont contrôlées dans les deux sens. Les quatre modèles historiques restent à documenter.'},preview);
}

// Each series uses the order of the current indicators. A changed unit, a
// duplicate identifier or a different total would invalidate the comparison.
export function timeline(editions, rows) {
  const id = r=>JSON.stringify([r.domain,r.label]);
  return editions.map(({current,rows:past},i)=>{
    check(current==='PASS'+(19+i),'Passe manquante ou dans le désordre');
    const byId = new Map(compareRows(rows,past).map(r=>[id(r),r.after]));
    return {current, counts:rows.map(r=>byId.get(id(r)))};
  });
}

export function completion() {
  const saved = read(previous), prior = saved.completion;
  const current = read(bible);
  const result = measureRiver(current,read(root+'sprite-manifest.json'),saved,read(field));
  const scrubCoverage = measurePreview(read(outfits).history.open,read(preview));
  const rows = compareRows(prior.rows,prior.rows.map(row=>{
    if (row.domain===river && row.label==='Fiches avec PNG dédié') {
      return {...row,after:result.all,total:current.records.length,source:bible,
        scope:'Toutes catégories du Fleuve réunies. Un PNG de contexte ne suffit pas à valider une fiche.'};
    }
    if (row.domain==='La Mer des Chagrins') {
      return {...row,scope:'Registre inchangé depuis PASS24. Les travaux partiels restent à terminer.'};
    }
    return row;
  }));
  const historySeries = timeline([...Array.from({length:5},(_,i)=>read(archive(i+19)).completion),
    prior,{current:'PASS25',rows}],rows);
  const summary = {
    previouslyComplete:prior.summary.complete,complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(r=>r.domain+' / '+r.label),
    progressed:rows.filter(r=>r.delta>0).length,pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' sont à 100 %. Trois nouvelles fiches du Fleuve ont un PNG dédié. '+
    'Ouvrez une ligne pour retrouver ses résultats depuis PASS19. Les trois mesures détaillées ci-dessous restent séparées des totaux.';
  const stable = Object.fromEntries(Object.entries(prior).filter(([key])=>key.endsWith('Coverage'))
    .map(([key,r])=>[key,metric(r.domain,{...r,before:r.after},r.source)]));
  return {...prior,...stable,current:'PASS25',previous:prior.current,baseline:previous,rows,summary,method,
    history:{...prior.history,source:previous},historySeries,inventory:{...prior.inventory,riverSprites:current.summary.pngFiles},
    seaTransitions:[],riverTransitions:result.gains,propCoverage:result.propCoverage,placementCoverage:result.placementCoverage,scrubCoverage};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
