// Original MIRE contact choreography. No canonical power or projectile is inferred.
export const XENO_TRIALS_AIR_DIVE_V252 = 'air-dive-v252';
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
export const XENO_TRIALS_AIR_COMBAT_V252 = freeze([
  { id: 'azure-swoop-v252', fighterId: 'reference-v195-xeno-flying-azure', profileId: 'pose-v195-xeno-flying-azure',
    label: 'Piqué fulgurant', style: 'air-dive', canonExact: false, evidence: 'original-mire-contact-choreography',
    description: 'Prend de la hauteur puis plonge vite vers l’avant. Une seule frappe de contact ; courte récupération vulnérable.',
    liftSpeed: 110, diveSpeed: 170, forwardSpeed: 340, recoveryRetreat: 65, launchGap: 170,
    spec: { cost: 30, damage: 27, reach: 62, startup: .2, active: .36, recovery: .4, stun: .2, push: 22, cooldown: 1.9 } },
  { id: 'crown-sweep-v252', fighterId: 'reference-v195-xeno-flying-crown', profileId: 'pose-v195-xeno-flying-crown',
    label: 'Balayage plongeant', style: 'air-dive', canonExact: false, evidence: 'original-mire-contact-choreography',
    description: 'Anticipation lisible puis descente oblique de contrôle. Portée accrue, récupération plus longue ; la garde réduit le coup.',
    liftSpeed: 120, diveSpeed: 145, forwardSpeed: 195, recoveryRetreat: 20, launchGap: 135,
    spec: { cost: 36, damage: 34, reach: 90, startup: .3, active: .4, recovery: .5, stun: .3, push: 35, cooldown: 2.4 } },
  { id: 'queen-descent-v252', fighterId: 'reference-v195-queen-four-wings-flying', profileId: 'pose-v195-queen-four-wings-flying',
    label: 'Descente souveraine', style: 'air-dive', canonExact: false, evidence: 'original-mire-contact-choreography',
    description: 'Longue préparation puis piqué lourd à courte distance. Coût élevé, recul puissant et longue récupération sans invulnérabilité.',
    liftSpeed: 90, diveSpeed: 120, forwardSpeed: 135, recoveryRetreat: 0, launchGap: 110,
    spec: { cost: 44, damage: 44, reach: 100, startup: .45, active: .4, recovery: .75, stun: .38, push: 45, cooldown: 3 } }
]);
const byId = new Map(XENO_TRIALS_AIR_COMBAT_V252.map(entry => [entry.fighterId, entry]));
export function getXenoTrialsAirCombatV252(definition) {
  const entry = byId.get(definition?.id);
  return entry && definition.profileId === entry.profileId ? entry : null;
}
export function getXenoTrialsAirAttackPhaseV252(fighter) {
  const entry = byId.get(fighter?.id), attack = fighter?.attack;
  if (!entry || attack?.kind !== XENO_TRIALS_AIR_DIVE_V252 || !Number.isFinite(attack.age) || attack.age < 0) return null;
  const { startup, active, recovery } = entry.spec, age = attack.age;
  const [phase, elapsed, duration] = age < startup ? ['windup', age, startup]
    : age < startup + active ? ['dive', age - startup, active]
    : ['recovery', age - startup - active, recovery];
  return age < startup + active + recovery ? { id: entry.id, label: entry.label, phase,
    progress: Math.max(0, Math.min(1, elapsed / duration)), duration } : null;
}
export function stepXenoTrialsAirAttackV252(fighter, definition, dt) {
  const entry = getXenoTrialsAirCombatV252(definition), phase = getXenoTrialsAirAttackPhaseV252(fighter);
  if (!entry || !phase || fighter.hp <= 0 || fighter.stun > 0) return false;
  fighter.vy = phase.phase === 'windup' ? entry.liftSpeed : phase.phase === 'dive' ? -entry.diveSpeed : 0;
  fighter.y += fighter.vy * dt;
  if (phase.phase === 'dive') fighter.x += fighter.attack.facing * entry.forwardSpeed * dt;
  else if (phase.phase === 'recovery') fighter.x -= fighter.attack.facing * entry.recoveryRetreat * dt;
  return true;
}
/** New action identity keeps every legacy V251 special clock unchanged. */
export function validXenoTrialsAirActionV252(fighter, definition, match) {
  const attack = fighter?.attack;
  if (attack?.kind !== XENO_TRIALS_AIR_DIVE_V252) return true;
  const entry = getXenoTrialsAirCombatV252(definition), phase = getXenoTrialsAirAttackPhaseV252(fighter);
  if (!entry || !phase || match.config.rulesV119?.noSpecial || !(fighter.stats?.specials >= 1)
    || attack.emitted !== false || attack.facing !== fighter.facing || fighter.stun > 0
    || Object.keys(attack).some(key => !['kind','age','hit','emitted','facing','id', ...(match.hordeV180 ? ['hitTargetsV180'] : [])].includes(key))) return false;
  const expectedVelocity = phase.phase === 'windup' ? entry.liftSpeed : phase.phase === 'dive' ? -entry.diveSpeed : 0;
  if (fighter.vy !== 0 && fighter.vy !== expectedVelocity) return false;
  const elapsed = Math.round(attack.age * 120), startTick = match.tick - elapsed + 1;
  if (elapsed < 1 || Math.abs(attack.age - elapsed / 120) > 1e-8) return false;
  const receipt = match.events?.find(event => event.id === attack.id + 1);
  return receipt ? receipt.type === 'attack' && receipt.kind === XENO_TRIALS_AIR_DIVE_V252
    && receipt.side === fighter.side && receipt.tick === startTick
    && (!match.hordeV180 || receipt.attackerInstanceV180 === (fighter.instanceIdV180 || 'player'))
    : match.events?.length === 32 && attack.id + 1 < match.events[0].id;
}
