// npm run --silent stats:bibles -- [--html|--json]
// Only the work register supplies production gains. Map and gallery
// observations cover the same actors and must stay outside the main count.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dashboard, metric, seaCoverage } from './completion-pass19.mjs';
import { compareRows, lines } from './completion-pass20.mjs';
import { timeline } from './completion-pass25.mjs';

const seaDomain = 'La Mer des Chagrins';
const directory = 'docs/mer-des-chagrins-20261126/';
const source = directory+'BIBLE_COMPLETION_20261126.json';
const receipt = directory+'VALIDATION_0_10_25.json';
const archive = n => 'docs/development/BIBLES_CONTINUATION_PASS'+n+'_'+(n<25?'20261214':'20261215')+'.json';
const manifest = 'dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json';
const bytes = path => readFileSync(new URL('../'+path,import.meta.url));
const read = path => JSON.parse(bytes(path));
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const modes = ['HYBRID','CLASSIC'];
const sameSet = (list,set) => list.length===set.size && new Set(list).size===set.size && list.every(id=>set.has(id));

function detail(saved, total, label, unit, scope) {
  check(saved.before===0 && saved.after===total && saved.total===total,'Mesure incompatible · '+label);
  return metric(seaDomain,{label,unit,scope,before:0,after:total,total},receipt);
}

export function crossings(report, sequence) {
  const links = ['01-a','01-b','03-a','04-a','04-b','05-a','05-b','06-a','07-a','07-b','08-a','08-b'];
  const keys = new Set(modes.flatMap(mode=>links.map(key=>mode+'/link-'+key)));
  const total = keys.size;
  const poses = sequence.map(name=>name.split('/')[1]);
  check(!report.errors.length && report.cases.length===total,'Franchissements incomplets');
  for (const row of report.cases) {
    check(keys.delete(row.mode+'/'+row.id) && row.frames.length===5 && row.before.length===5 &&
      row.before.every(name=>!name.startsWith('decker-cross-')) &&
      row.frames.slice(1).every((f,i)=>f.pose===poses[i+1] && f.room===row.to &&
        f.doors===row.frames[0].doors+1 && f.margin>=0 && f.error<.25) &&
      row.frames[0].room===row.from && /^[0-9a-f]{64}$/.test(row.stateSha256),'Arrivée manquante ou incohérente');
  }
  return detail(report.coverage,total,'Franchissements civils','essais',
    'Douze arrivées à pied dans les deux modes. Le jeu privilégie les commandes de déplacement. La fiche générale d’animation de Decker reste partielle.');
}

export function gallery(report, pack) {
  const formats = new Set(['1366x768','390x844','844x390','320x568']);
  const sequence = report.sequences['decker/cross'];
  const frames = new Set(sequence);
  const expected = ['decker','decker-cross-lift','decker-cross-stride','decker-cross-land','decker'];
  check(!report.errors.length && sequence.length===5 && expected.every((name,i)=>sequence[i]==='characters/'+name)
    && report.frames===frames.size,'Série manquante ou hors ordre');
  for (const v of report.views) {
    check(formats.delete(v.width+'x'+v.height) && v.played.includes('decker/cross') && v.steps===5 &&
      sameSet(v.frames,frames) && v.keyboard && (!v.touch || v.swipe) && v.maxRegistrationErrorPx<.25 &&
      sameSet(v.rates,new Set([1,.5,.25])),'Contrôle de lecture absent ou incohérent');
  }
  check(!formats.size,'Format de galerie manquant');
  const index = new Map(pack.assets.map(a=>[a.id,a]));
  check(index.size===pack.assets.length && index.size===pack.counts.pngFiles,'Inventaire de la Mer incompatible');
  for (const id of frames) {
    const asset = index.get(id);
    check(asset?.path==='dlc/sea-of-sorrows-visual/sprites/'+id+'.png' &&
      createHash('sha256').update(bytes(asset.path)).digest('hex')===asset.sha256,'Dessin différent · '+id);
  }
  return detail(report.coverage,1,'Franchissement en galerie','série',
    'La quarantième série ajoute cinq étapes, dont le retour au repos. Lecture normale, à mi-vitesse et au quart de la vitesse sur quatre formats.');
}

export function doors(report) {
  const data = read('dlc/sea-of-sorrows/data/campaign.json');
  const passages = new Map(data.rooms.flatMap(room=>room.doors.map(d=>[d.id,{room:room.id,...d}])));
  check(!report.errors.length && data.rooms.length===50 && passages.size===113,'Réseau des accès incompatible');
  for (const mode of modes) {
    const sample = report.modes[mode];
    check(sample.rooms===50 && sameSet(sample.doors.map(r=>r.id),new Set(passages.keys())),
      'Accès absent ou répété · '+mode);
    for (const r of sample.doors) {
      const door = passages.get(r.id);
      const status = r.barrier ? 'blocked' : !r.points ? 'unreachable' : r.open ? 'open' : 'locked';
      check(r.room===door.room && r.to===door.to && r.mount===door.portal.mount && r.type===door.portal.type &&
        r.status===status && typeof r.open==='boolean' && Number.isSafeInteger(r.points) && r.points>=0 &&
        (!r.barrier || !r.points),'Tracé incohérent · '+r.id);
    }
  }
  const formats = new Set(['1366x768','390x844','844x390','320x568']);
  for (const v of report.views) {
    check(formats.delete(v.width+'x'+v.height) && modes.includes(v.mode) &&
      report.modes[v.mode].doors.some(r=>r.id===v.id && r.room===v.room && r.status==='open') &&
      v.mark && v.clear && v.unchanged,'Marquage non vérifié');
  }
  check(!formats.size,'Format de carte manquant');
  return detail(report.coverage,passages.size,'Accès sur le plan de salle','passages',
    'Les 113 accès ont été sélectionnés dans les deux modes. Le contrôle porte sur l’aperçu du trajet et le motif des blocages. Il ne prouve pas une traversée dans chaque sens.');
}

export function measureSea(sea, pack, review, prior) {
  check(sea.currentWorkLedger.version==='0.10.25' && review.version==='0.10.25','Édition de la Mer incompatible');
  const {rows,transitions} = seaCoverage(sea,'0.10.24');
  check(!transitions.length,'Changement de statut sans justification');
  const byLabel = new Map(rows.map(r=>[r.label,r]));
  const current = prior.rows.map(old=>{
    if (old.domain!==seaDomain) return old;
    const next = byLabel.get(old.label);
    check(next?.before===old.after && next.source===source,'Le registre ne prolonge pas PASS28');
    return next;
  });
  const galleryCrossCoverage = gallery(review.galleryCross,pack);
  const crossCoverage = crossings(review.cross,review.galleryCross.sequences['decker/cross']);
  const doorsCoverage = doors(review.doors);
  const checks = {cross:crossCoverage,galleryCross:galleryCrossCoverage,doors:doorsCoverage};
  for (const [key,r] of Object.entries(checks)) {
    const copy = review.coverage[key];
    check(copy.before===r.before && copy.after===r.after && copy.total===r.total,'Bilan incompatible · '+key);
  }
  return {rows:compareRows(prior.rows,current),seaTransitions:transitions,crossCoverage,galleryCrossCoverage,doorsCoverage};
}

export function completion() {
  const baseline = archive(28), prior = read(baseline).completion;
  const pack = read(manifest);
  const measured = measureSea(read(source),pack,read(receipt),prior);
  const {rows} = measured;
  const historySeries = timeline([...Array.from({length:9},(_,i)=>read(archive(19+i)).completion),
    prior,{current:'PASS29', rows}],rows);
  const summary = {
    previouslyComplete:prior.summary.complete,complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(r=>r.domain+' / '+r.label),
    progressed:rows.filter(r=>r.delta>0).length,pending:rows.filter(r=>r.remaining>0).length
  };
  const method = summary.complete+' indicateurs sur '+rows.length+' sont à 100 %. Les trois nouvelles poses enrichissent une animation encore partielle. '+
    'Ouvrez une ligne pour comparer les onze passes depuis PASS19. Les franchissements, la galerie et les plans sont mesurés séparément.';
  const stable = Object.fromEntries(Object.entries(prior).filter(([key])=>key.endsWith('Coverage'))
    .map(([key,r])=>[key,metric(r.domain,{...r,before:r.after},r.source)]));
  return {...prior,...stable,current:'PASS29',previous:prior.current,baseline,summary,method,historySeries,
    history:{...prior.history,source:baseline},inventory:{...prior.inventory,seaSprites:pack.counts.pngFiles},
    riverTransitions:[],...measured};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const data = completion();
  if (process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
  else if (process.argv.includes('--html')) console.log(dashboard(data));
  else console.log(lines(data));
}
