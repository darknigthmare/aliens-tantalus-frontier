// The horde director has one survivor slot. During its tick the second
// operator is held outside the spawn array so neither counts as a target.
// The full live view and replay snapshots expose the same two identities.
export function getXenoTrialsOperatorsV261(match) {
  const first = match?.fighters?.[0];
  if (!match?.coopV234) return first?.hp > 0 ? [first] : [];
  const second = match.directorPartnerV261 ?? match.fighters?.[1];
  const coop = match.coopV234;
  if (coop.schema !== 234 || coop.protocolId !== match.hordeV180?.protocolId
    || match.config?.coopV234?.protocolId !== coop.protocolId
    || first?.controlSideV234 !== 'player' || first.side !== 'player' || first.instanceIdV180 !== 'player'
    || second?.controlSideV234 !== 'opponent' || second.side !== 'player' || second.instanceIdV180 !== 'coop-p2') return [];
  return [first, second].filter(actor => actor.hp > 0);
}

export function getXenoTrialsOperatorV261(match) {
  if (!match?.coopV234) return match?.fighters?.[0];
  return getXenoTrialsOperatorsV261(match)[0];
}
