import { ARBITER_DEVICE_V190, ARBITER_MISSIONS_V190 } from './xeno-arbiter-campaign-v190.js';
import { XENO_TRIALS_CAMPAIGN_V119 } from './xeno-trials-modes-v119.js';
import { getXenoTrialsArchiveAccessV207 } from './xeno-trials-archive-access-v207.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';

// Read-only extracts on the isolated copy. Reading an extract is never a
// campaign return, an accreditation or a substitute for the six Lethe missions.
const extracts = [
  ['Récupération du signal', 'Signal recovery',
    'Echo-9 — Le terminal répète les mêmes dix secondes. Deux hommes derrière la vitre, une porte qui se lève. Puis un vote.',
    'Echo-9 — The terminal keeps looping the same ten seconds. Two men behind the glass, a gate sliding open. Then a vote.'],
  ['Le fret sans destinataire', 'Freight without a consignee',
    'Rook — Chaque conteneur porte le nom de la même fondation. Elle a fermé avant le premier départ. Les invités, eux, ont signé à chaque escale.',
    'Rook — Every container names the same foundation. It closed before the first sailing. The guests signed in at every stop.'],
  ['La tribune privée', 'The private gallery',
    'Echo-9 — J’ai rallumé les loges. De chaque fauteuil, on voit le sas. Sous chaque accoudoir, un lecteur de badge pour enregistrer les mises.',
    'Echo-9 — I switched the gallery lights back on. Every seat faces the gate. Under each armrest is a badge reader for placing bets.'],
  ['Le porteur absent', 'The absent bearer',
    'Echo-9 — Le cadre est mort dans sa loge. J’ai photographié le scellé de son AB-40 avant de le prendre. Son badge expire à la porte.',
    'Echo-9 — The executive died in his box. I photographed the seal on his AB-40 before taking it. His badge stops working at the door.'],
  ['Les comptes du vainqueur', 'The winner’s ledger',
    'Rook — À la dernière cloche, le perdant a cédé son siège et trois concessions minières. Le procès-verbal était prêt avant le combat. Seul le nom manquait.',
    'Rook — At the final bell the loser gave up his seat and three mining concessions. They had drawn up the minutes before the bout. Only the name was blank.'],
  ['Couper le fil', 'Cut the line',
    'Inez Harlow — L’antenne est débranchée. J’ai gardé les relevés et révoqué les autorisations sur la copie. Personne ne peut signer depuis ce banc.',
    'Inez Harlow — The antenna is disconnected. I kept the records and revoked the credentials on our copy. No one can sign from this bench.'],
  ['Une arène sans propriétaires', 'An arena without owners',
    'Echo-9 — MIRE rejoue la séance à partir des mesures du caisson. Le spécimen tombe. Dans la colonne des concessions, rien ne bouge.',
    'Echo-9 — MIRE is playing the session back from the container readings. The specimen falls. The concessions column stays empty.'],
  ['Le dernier scellé', 'The final seal',
    'Rook — La copie est authentifiée. Vingt relevés de hordes et vingt opérations sont lisibles. L’original reste sous scellés à bord du Tantalus.',
    'Rook — Copy authenticated. Twenty horde records and twenty operations are readable. The original stays under seal aboard the Tantalus.']
];

export function getArbiterLogV251(progress, language = 'fr') {
  const en = language === 'en';
  const access = getXenoTrialsArchiveAccessV207({ standaloneV207: true, trialsProgress: progress, language });
  const won = new Set(progress?.modesV119?.campaignCleared ?? []);
  const campaign = XENO_TRIALS_CAMPAIGN_V119.slice(0, access.total);
  const next = campaign.find(mission => !won.has(mission.id));
  // A later win in an imported profile cannot reveal a missing earlier act.
  const prefix = next ? campaign.indexOf(next) : campaign.length;
  const milestones = [0, ...campaign.flatMap((mission, index) =>
    mission.actId !== campaign[index + 1]?.actId ? [index + 1] : [])];
  const records = extracts.flatMap(([fr, english, text, translation], index) =>
    milestones[index] <= prefix ? [{
      id: ARBITER_MISSIONS_V190[index - 1]?.id ?? (index ? 'accreditation' : 'signal'),
      title: en ? english : fr, text: en ? translation : text
    }] : []);
  const busy = Boolean(progress?.pending || progress?.modesV119?.challengeRun);
  const target = busy ? null : access.available ? { branch: 'arbiter-archives' }
    : next ? { branch: 'campaign', id: next.id } : null;
  return {
    serial: ARBITER_DEVICE_V190.serial, records, target, total: access.total, completed: access.completed,
    nextRecord: milestones[records.length] ?? null,
    opponent: next ? getXenoTrialsFighterV96(next.opponentId)?.label : null
  };
}

export function renderArbiterLogV251(el, log, language, position) {
  const en = language === 'en';
  const count = log.records.length;
  const index = Math.min(Math.max(position ?? count - 1, 0), count - 1);
  const record = log.records[index];
  el('journal-id').textContent = log.serial;
  el('record-number').textContent = (en ? 'Record ' : 'Relevé ') + (index + 1) + ' / ' + count;
  el('record-title').textContent = record.title;
  el('record-body').textContent = record.text;
  el('previous').disabled = index === 0;
  el('following').disabled = index === count - 1;
  el('record-nav').hidden = count === 1;
  el('record-next').textContent = log.nextRecord == null ? (en ? 'Archive complete' : 'Archive complète')
    : (en ? 'Next record at ' : 'Prochain relevé à ') + log.nextRecord + ' / ' + log.total;
  el('campaign-count').textContent = log.completed + ' / ' + log.total;
  el('campaign-progress').max = log.total;
  el('campaign-progress').value = log.completed;
  el('campaign-target').textContent = log.opponent ? (en ? 'Next contact · ' : 'Prochain contact · ') + log.opponent
    : (en ? 'Arbiter access granted' : 'Accès Arbiter autorisé');
  el('briefing').hidden = !log.target;
  el('briefing').textContent = log.target?.id ? (en ? 'Mission briefing' : 'Briefing de mission')
    : (en ? 'Arbiter archives' : 'Archives Arbiter');
  return index;
}
