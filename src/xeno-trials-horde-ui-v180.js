import { getXenoTrialsHordeProtocolV180 } from './xeno-trials-horde-v180.js';
import { getXenoTrialsHordeBossViewV186 } from './xeno-trials-horde-bosses-v186.js';
import { getXenoTrialsReinforcementV201 } from './xeno-trials-reinforcements-v201.js';
import { getXenoTrialsHordeGateCueV213, getXenoTrialsHordeMinigameV213 } from './xeno-trials-horde-minigames-v213.js';
import { getXenoTrialsHordeRelayV252, getXenoTrialsHordeRelayLabelV252 } from './xeno-trials-horde-relay-v252.js';
import { getXenoTrialsHordePurgeV253, getXenoTrialsPurgeNoticeV253 } from './xeno-trials-horde-purge-v253.js';
import { getXenoTrialsHordeFormationV254, getXenoTrialsHordeFormationLabelV254 } from './xeno-trials-horde-formation-v254.js';
import { getXenoTrialsHordeAirflowV255, getXenoTrialsHordeAirflowLabelV255 } from './xeno-trials-horde-airflow-v255.js';
import { getXenoTrialsHordeCadenceV256, getXenoTrialsHordeCadenceLabelV256 } from './xeno-trials-horde-cadence-v256.js';
import { currentLanguageV185 } from './i18n-v185.js';

/** Read-only terminal views. Counters come from the horde snapshot, never from
 * DOM state, a second clock, or the old successive-duel event checkpoint. */
const count = value => Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
export const isXenoTrialsHordeActivityV180 = activity => activity?.branch === 'horde' || activity?.hordeV180 === true;

export function getXenoTrialsHordeBriefingV180(activity) {
  if (!isXenoTrialsHordeActivityV180(activity)) return null;
  const waves = count(activity.waveCount), total = count(activity.totalEnemies);
  const minimum = count(activity.enemyHpMin), maximum = count(activity.enemyHpMax);
  const simultaneous = count(activity.maxConcurrent);
  const minigame = getXenoTrialsHordeMinigameV213(activity.id);
  const formation = currentLanguageV185() === 'en'
    ? 'Before the final wave, defeat the marked leader first to briefly stun the rest of the detachment.'
    : 'Avant la vague finale, éliminez le meneur marqué en premier pour étourdir brièvement le reste du détachement.';
  const airflow = currentLanguageV185() === 'en'
    ? 'After the last reinforcement, high guard pushes nearby troops away. Low guard draws them in. The airflow is stronger on the marked side.'
    : 'Après le dernier renfort, la garde haute repousse les troupes proches et la garde basse les attire. Le souffle est plus fort du côté indiqué.';
  const relay = currentLanguageV185() === 'en'
    ? 'Guard on a lit pad as the next wave enters to refill stamina and reset your special cooldown.'
    : 'Maintenez la garde sur une dalle allumée à l’arrivée de la vague suivante pour récupérer toute votre endurance et réarmer votre spéciale.';
  const purge = currentLanguageV185() === 'en'
    ? 'On the final wave, leave the vents to avoid losing up to 12 stamina. Crouch on a valve to exhaust the troops.'
    : 'À la vague finale, évitez les grilles de purge pour préserver jusqu’à 12 points d’endurance. Accroupissez-vous sur une vanne pour épuiser les troupes.';
  return Object.freeze({ waves, total, minimum, maximum, simultaneous,
    waveLabel: waves ? `${waves} VAGUES` : 'VAGUES MULTIPLES',
    populationLabel: total ? `${total} CONTACTS` : 'RENFORTS MULTIPLES',
    healthLabel: minimum && maximum ? `${minimum}–${maximum} PV` : 'FAIBLE RÉSISTANCE',
    pressureLabel: simultaneous ? `${simultaneous} CONTACTS SIMULTANÉS MAX.` : 'ATTAQUES SIMULTANÉES',
    orders: minigame ? `${minigame.orders} · ${formation} · ${airflow} · ${relay} · ${purge}`
      : 'Éliminez tous les contacts de chaque vague. Les renforts entrent pendant le combat ; gardez une voie de repli et surveillez vos deux flancs.' });
}

export function getXenoTrialsHordeViewV180(snapshot) {
  const state = snapshot?.hordeV180;
  if (!state || typeof state !== 'object') return null;
  const waveCount = Math.max(1, count(state.waveCount));
  const wave = Math.min(waveCount, Math.max(1, count(state.wave)));
  const alive = count(state.alive), remaining = count(state.remaining);
  const kills = count(state.totalKills), total = Math.max(kills, count(state.totalEnemies));
  const boss = getXenoTrialsHordeBossViewV186(getXenoTrialsHordeProtocolV180(state.protocolId), state, snapshot.fighters);
  const bossPhase = boss ? { pending: 'FINALE · CONTACT MAJEUR', incoming: 'CONTACT MAJEUR EN APPROCHE',
    active: 'CONTACT MAJEUR ACTIF', defeated: 'CONTACT MAJEUR NEUTRALISÉ' }[boss.phase] : '';
  const reinforcement = snapshot.paused ? null : getXenoTrialsReinforcementV201(snapshot);
  const waveNumber = reinforcement?.kind === 'wave' ? reinforcement.wave : wave;
  const currentWave = getXenoTrialsHordeMinigameV213(state.protocolId)?.waves[waveNumber - 1];
  const ingress = currentWave && getXenoTrialsHordeGateCueV213(currentWave, 0, currentWave.concurrent);
  const score = currentWave?.gatesV256 ? ' · ' + (currentLanguageV185() === 'en' ? 'PAIRS ' : 'PAIRES ') + count(state.cadenceV256?.pairs) : '';
  const phase = snapshot.paused ? 'PAUSE' : snapshot.phase === 'match-over'
    ? (snapshot.result?.winner === 'player' ? 'SECTEUR SÉCURISÉ' : 'CONTACT PERDU') + score
      : state.phase === 'intermission' ? 'VAGUE NEUTRALISÉE · RENFORTS EN APPROCHE'
        : state.phase === 'complete' ? 'SECTEUR SÉCURISÉ' : ingress ? `${ingress.waveRole} · ${ingress.gateLabel}`
          : alive > 0 ? 'CONTACTS HOSTILES' : 'RENFORTS EN APPROCHE';
  const gate = snapshot.paused ? '' : reinforcement?.kind === 'wave' && reinforcement.gateLabel || '';
  const relay = snapshot.paused ? null : getXenoTrialsHordeRelayV252(snapshot);
  // Keep the live region stable while stepping on and off the pad.
  const relayCue = relay && relay.phase !== 'armed' && relay.phase !== 'open'
    ? ` · ${getXenoTrialsHordeRelayLabelV252(relay, currentLanguageV185())}` : '';
  const formation = getXenoTrialsHordeFormationV254(snapshot);
  const formationCue = formation ? ` · ${getXenoTrialsHordeFormationLabelV254(formation, currentLanguageV185())}` : '';
  const cadence = getXenoTrialsHordeCadenceV256(snapshot);
  const cadenceCue = cadence ? ` · ${getXenoTrialsHordeCadenceLabelV256(cadence, currentLanguageV185())}` : '';
  const airflow = getXenoTrialsHordeAirflowV255(snapshot);
  const airCue = airflow ? ` · ${getXenoTrialsHordeAirflowLabelV255(airflow, currentLanguageV185())}` : '';
  const purge = getXenoTrialsHordePurgeV253(snapshot);
  const purgeCue = purge ? ` · ${getXenoTrialsPurgeNoticeV253(purge, currentLanguageV185())}` : '';
  return Object.freeze({ wave, waveCount, alive, remaining, kills, total, boss, bossPhase, reinforcement,
    totalRemaining: count(state.totalRemaining), concurrent: count(state.concurrent),
    maxConcurrent: count(state.maxConcurrent), phase,
    waveLabel: `VAGUE ${wave} / ${waveCount}`,
    // Live-region ownership stays at phase/wave granularity. Rapid kills and
    // arrivals update ordinary text, without flooding a screen reader.
    announcement: `${phase}. Vague ${waveNumber} sur ${waveCount}.${gate ? ` ${gate}.` : ''}${bossPhase ? ` ${bossPhase}.` : ''}${cadenceCue}${formationCue}${airCue}${relayCue}${purgeCue}`,
    status: `${phase} · Vague ${wave}/${waveCount} · ${alive} contacts actifs · ${remaining} renforts · ${kills}/${total} neutralisés` });
}
