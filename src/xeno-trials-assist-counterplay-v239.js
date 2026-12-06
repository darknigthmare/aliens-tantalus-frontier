/** Original MIRE recovery rule, not a new move or a franchise ability.
 * Only a native melee parry can expose an actual on-screen reserve. Its
 * deployment identity is the target; a withdrawn/replaced body never aliases
 * the active teammate or a later call of the same reserve. */
export const XENO_TRIALS_ASSIST_COUNTERPLAY_V239 = Object.freeze({
  version: 239, recoveryTicks: 42, evidence: 'original-mire-exhibition-rule', canonExact: false
});

export function getXenoTrialsAssistCounterplayActorV239(match, receipt) {
  if (!match?.tagV232 || match.config?.exhibitionV232?.mode !== 'tag'
    || match.config.exhibitionV232.assists !== true || match.hordeV180 || match.operationV188
    || match.config.activityV119 || !receipt || receipt.type !== 'parry-v208'
    || Object.keys(receipt).length !== 10 || receipt.damage !== 0
    || !Number.isSafeInteger(receipt.id) || !Number.isSafeInteger(receipt.tick)
    || !Number.isSafeInteger(receipt.attackIdV208) || receipt.attackIdV208 < 1
    || receipt.attackIdV208 >= receipt.id || receipt.id > match.serial || receipt.tick < 1
    || !['player', 'opponent'].includes(receipt.side)
    || !['player', 'opponent'].includes(receipt.attacker) || receipt.side === receipt.attacker) return null;
  const team = match.tagV232.teams[receipt.attacker], defendingTeam = match.tagV232.teams[receipt.side];
  const state = match.assistsV232?.sides?.[receipt.attacker], deployment = state?.deployment;
  const actor = deployment && team?.members?.[deployment.memberIndex];
  const defender = defendingTeam?.members?.[defendingTeam.activeIndex];
  const proof = deployment?.counterplayV239;
  if (!actor || !defender || actor.hp <= 0 || defender.hp <= 0 || team.transition || defendingTeam.transition
    || team.members[team.activeIndex] === actor || match.fighters.includes(actor)
    || deployment.stage !== 'parried-v239' || actor.assistV232?.stage !== 'parried-v239'
    || receipt.attackerAssistInstanceV232 !== deployment.instanceId
    || actor.assistV232.instanceId !== deployment.instanceId
    || receipt.attackerInstanceV232 !== actor.instanceIdV232
    || deployment.memberInstanceId !== actor.instanceIdV232
    || receipt.targetInstanceV232 !== defender.instanceIdV232
    || deployment.attackId !== receipt.attackIdV208 || deployment.bornTick > receipt.tick
    || !proof || proof.parryId !== receipt.id || proof.tick !== receipt.tick
    || proof.defenderInstanceId !== defender.instanceIdV232
    || match.tick < receipt.tick || match.tick - receipt.tick >= XENO_TRIALS_ASSIST_COUNTERPLAY_V239.recoveryTicks) return null;
  return actor;
}

export function isXenoTrialsAssistCounterplayTargetV239(target, actor) {
  return typeof target === 'string' && /^assist-(?:player|opponent)-[1-9]\d*$/.test(target)
    && actor?.hp > 0 && actor.assistV232?.instanceId === target;
}

export function isXenoTrialsAssistCounterplayProofV239(match, target, expectedSide) {
  const prefix = `assist-${expectedSide}-`;
  if (!match?.tagV232 || match.config?.exhibitionV232?.assists !== true
    || typeof target !== 'string' || !target.startsWith(prefix)) return false;
  const serial = target.slice(prefix.length);
  return /^[1-9]\d*$/.test(serial) && Number.isSafeInteger(Number(serial))
    && Number(serial) <= (match.assistsV232?.serial || 0);
}
