/**
 * Compare the same 29 indicators over consecutive releases. An increase in
 * the number of figures, poses or optional modes cannot change a denominator.
 * npm run stats:bibles:pass20
 * npm run --silent stats:bibles:pass20 -- --json
 * npm run --silent stats:bibles:pass20 -- --html
 */
import { createHash } from 'node:crypto';
import { reviewedPostPasse12Tail20261205 } from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { dashboard, metric, playChecks, seaCoverage } from './completion-pass19.mjs';

const paths = {
  previous: 'docs/development/BIBLES_CONTINUATION_PASS19_20261214.json',
  earth: 'docs/development/alien-earth-v12/PASS20_20261214.json',
  outfits: 'docs/development/PLAYER_ENSEMBLES_PASS20_20261214.json',
  inventory: 'docs/development/alien-earth-v12/inventory.json',
  river: 'dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json',
  sea: 'docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json'
};
// Live files may advance. Reconstruct the reviewed inputs before comparing PASS19 and PASS20.
const originals = new Map([
  [paths.previous, '240202835cfe44cdb86a1bed5dadc579ef7f87b0ded324fe6863200d8b54337e'],
  [paths.earth, '37504888367e56a09226d0f58a2c4f89de642d85a3d05b4cb4dbe6efee44f162'],
  [paths.outfits, '206c636990ef16d02a3e985283b51cd9c91e7901ac073d596dcfd81cb756239c'],
  [paths.inventory, '375f9a0c68e06bc7361ee3196ae36be9bdff5d4aef80edcfad4a79cd2fd5583b'],
  [paths.river, '2cf1eb9871fa5174c1c2abf3ac2627705f97260d569a56538685457ce5ef0430'],
  [paths.sea, '05a66b0f75b0fd52515cb6cc0908faed09528419cc4d83b277647226d5290a18'],
]);
export function readPublishedPass20(path) {
  const origin = originals.get(path);
  if (!origin) throw new Error('Source PASS20 inconnue · '+path);
  return readReviewedSource(path, origin);
}

export function readReviewedSource(path, origin) {
  return JSON.parse(readReviewedBytes(path, origin).toString('utf8'));
}

export function readReviewedBytes(path, origin) {
  const live = readFileSync(new URL('../'+path, import.meta.url));
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  const tail = reviewedPostPasse12Tail20261205(path, origin);
  if (sha(live) !== tail) throw new Error('Source non vérifiée · '+path);
  const source = tail === origin ? live : stripPostPasse12Links20261205(path, live, origin);
  if (sha(source) !== origin) throw new Error('Source publiée introuvable · '+path);
  return source;
}
const read = readPublishedPass20;
const insist = (ok, why) => { if (!ok) throw new Error(why); };
const key = row => row.domain+' / '+row.label;

export function earthDeployment(earth, inventory) {
  // Curly has two documented outfits. A portrait or a repeated room
  // encounter never counts as a second field outfit.
  const outfits = new Set(inventory.characters.map(c => c.id));
  outfits.add('curly-neverland');
  const rooms = new Set(inventory.rooms.map(r=>r.id));
  const cycles = new Set(inventory.generatedAssets.filter(a=>a.kind==='cycle').map(a=>a.id));
  const assigned = new Set(), used = new Set();
  for (const relay of earth.relays) {
    const { costume, room, sheets } = relay;
    insist(outfits.has(costume) && !assigned.has(costume), 'Tenue inconnue ou en double · '+costume);
    insist(rooms.has(room), 'Salle inconnue · '+room);
    insist(Array.isArray(sheets) && sheets.length, 'Cycle absent · '+costume);
    for (const sheet of sheets) {
      insist(cycles.has(sheet) && !used.has(sheet) && !sheet.endsWith('-signal'),
        'Cycle absent, partagé ou réservé au portrait · '+sheet);
      used.add(sheet);
    }
    const expected=costume==='wendy' ? ['wendy-walk-left','wendy-walk-right'] : [costume+'-relay'];
    insist(sheets.length===expected.length && expected.every(id=>sheets.includes(id)), 'Cycle sans rapport avec la tenue · '+costume);
    assigned.add(costume);
  }
  insist(earth.before.humanCostumes === outfits.size && earth.after.humanCostumes === outfits.size,
    'Le périmètre des tenues a changé');
  insist(earth.fieldOutfits === assigned.size && earth.after.fieldOutfits === assigned.size,
    'Le nombre de tenues en salle diffère du relevé');
  const campaign = earth.campaignFieldOutfits;
  insist(Number.isSafeInteger(campaign) && campaign >= 0 && campaign <= assigned.size &&
    earth.after.campaignFieldOutfits === campaign, 'Détail de la campagne incohérent');
  const animated = outfits.size - earth.after.unanimatedCostumes;
  insist(assigned.size <= animated, 'Une tenue en salle est sans cycle');
  return { total:outfits.size, field:assigned.size, campaign, animated, rooms:new Set(earth.relays.map(r=>r.room)).size };
}

export function compareRows(previous, current) {
  const formerly = new Map(previous.map(r=>[key(r), r]));
  const names = new Set();
  insist(formerly.size === previous.length && previous.length === current.length, 'Nombre d’indicateurs incompatible');
  return current.map(row=>{
    const id=key(row), old=formerly.get(id);
    insist(old && !names.has(id), 'Indicateur inconnu ou doublé · '+id);
    names.add(id);
    insist(row.total===old.total && row.unit===old.unit, 'Périmètre modifié · '+id);
    return metric(row.domain, {...row,before:old.after}, row.source);
  });
}

export function completion() {
  const data=read(paths.previous), prev=data.completion;
  const earth=read(paths.earth), game=earthDeployment(earth,read(paths.inventory));
  const river=read(paths.river), sea=seaCoverage(read(paths.sea),'0.10.17');
  const wardrobe=read(paths.outfits);
  const readings = new Map(sea.rows.map(row=>[key(row),row]));
  const updates = {
    'Tenues avec au moins un cycle PNG': [game.animated, game.total,
      'Une tenue compte une fois, même avec plusieurs poses ou apparitions. Les portraits seuls comptent ici.'],
    'Animation sur le terrain': [game.field, game.total,
      'Un acteur mobile dans une salle jouable par tenue. Les parcours de relais sont facultatifs. Les portraits des terminaux sont exclus. Dans la campagne principale, '+game.campaign+' tenues sur '+game.total+' disposent de ces mouvements.'],
    'Portraits animés au terminal': [earth.animatedTerminalPortraits, data.changes.earth.archives,
      'Portraits avec gestes sur les vingt bornes. Les déplacements en salle ont leur propre compteur.']
  };
  const candidates=prev.rows.map(row=>{
    if (row.domain==='Tenues') {
      const {total,complete,incomplete}=wardrobe.history;
      insist(complete+incomplete===total, 'Le catalogue des tenues ne se recoupe pas');
      return {...row,total,after:complete,source:paths.outfits,
        scope:'Modèles historiques uniquement. Les variantes du comparateur restent séparées. À vérifier pour David 8, Walter, Specialist et le technicien de Dark Descent.'};
    }
    if (row.domain==='Alien Earth') {
      const [after,total,scope]=updates[row.label];
      return {...row,after,total,scope,source:paths.earth};
    }
    if (row.domain==='La Mer des Chagrins') {
      const entry=readings.get(key(row));
      insist(entry?.before===row.after, 'Écart entre les deux éditions de la Mer · '+row.label);
      return entry;
    }
    if (row.domain==='Fleuve de la douleur' && row.label==='Fiches avec PNG dédié') {
      return {...row,total:river.records.length,after:river.summary.recordsWithDedicatedPng,source:paths.river};
    }
    return {...row, source:paths.previous, scope:row.scope+' Périmètre conservé depuis PASS19.'};
  });
  const rows=compareRows(prev.rows,candidates);
  const summary={
    previouslyComplete:rows.filter(r=>r.before===r.total).length,
    complete:rows.filter(r=>!r.remaining).length,
    reached:rows.filter(r=>!r.remaining && r.delta>0).map(key),
    progressed:rows.filter(r=>r.delta>0).length,
    pending:rows.filter(r=>r.remaining>0).length
  };
  const campaignCoverage=metric('Alien Earth', {label:'Campagne principale uniquement', unit:'tenues',
    before:earth.before.campaignFieldOutfits, after:game.campaign,total:game.total,
    scope:'Détail du compteur de terrain, hors relais facultatifs et portraits.'},paths.earth);
  const method=summary.complete+' indicateurs sur '+rows.length+' à 100 %, contre '+summary.previouslyComplete+
    ' auparavant. Earth propose '+game.field+'/'+game.total+' tenues mobiles dans les relais et '+game.campaign+'/'+game.total+' en campagne. Les partiels restent dans les soldes. Les séries se recoupent. Ces taux ne mesurent pas la fin du jeu.';
  return {schema:prev.schema, previous:prev.current, current:'PASS20', method, summary,
    baseline:paths.previous, rows, campaignCoverage, seaTransitions:sea.transitions,
    trials:prev.trials, history:{...prev.history,source:paths.previous},
    inventory:{...prev.inventory, beforeCampaignScenes:prev.inventory.campaignScenes, newCampaignScenes:0,
      riverSprites:river.summary.pngFiles, fieldRooms:game.rooms, earthPngs:earth.after.totalPngs },
    fidelity:prev.fidelity};
}

export function lines(report) {
  const pct=n=>n.toFixed(1).replace('.',',')+' %';
  const singular={travaux:'travail',signaux:'signal','tableaux de bord':'tableau de bord'};
  const saldo=(n,unit)=>n+' '+(n===1 ? singular[unit]||unit.replace(/s$/,'') : unit);
  const out=[report.previous+' → '+report.current,report.method,''];
  if (report.summary.reached.length) out.push('Nouveaux 100 %', ...report.summary.reached.map(d=>'  '+d), '');
  for(const r of playChecks(report)) {
    out.push(r.domain+' · '+r.label+'  '+r.before+'/'+r.total+' → '+r.after+'/'+r.total+'  '+pct(r.percent), '  '+r.scope,'');
  }
  const c=report.campaignCoverage;
  out.push('Earth · '+c.label+'  '+c.before+'/'+c.total+' → '+c.after+'/'+c.total+'  '+pct(c.percent)+'  reste '+saldo(c.remaining,c.unit),'');
  for(const r of report.rows) {
    out.push(r.domain+' · '+r.label+'  '+r.before+'/'+r.total+' → '+r.after+'/'+r.total+
      '  '+pct(r.percent)+'  ('+(r.delta>0?'+':'')+r.delta+')  reste '+saldo(r.remaining,r.unit)+
      (r.partial?' dont '+saldo(r.partial,'partiels'):''));
  }
  out.push('', 'Trials V250 · '+report.trials.total+' lignes', 'Excel · '+report.history.records+
    ' fiches historiques. Détail par état avec --json.', report.fidelity);
  return out.join('\n');
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const report=completion();
  if(process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
  else if(process.argv.includes('--html')) console.log(dashboard(report));
  else console.log(lines(report));
}
