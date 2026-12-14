// The transient strip belongs to the HUD. Read native health only, including
// chip, hazards and partner damage. It never implies an unbroken combo.
const hold = 48, fall = 54;
const clamp = (n, max) => Math.min(max, Math.max(0, n));

// One strip per occupied HUD slot. Key changes, healing, single-frame seeks
// and rewind invalidate the accumulated loss instead of inventing a hit.
export function readXenoTrialsVitalsV257(last, snapshot, fighter, maximum, index) {
  const { round, tick, hordeV180, replayV232 } = snapshot;
  const hp = clamp(Math.ceil(fighter.hp), maximum);
  const key = [round, hordeV180?.wave, index, fighter.id, fighter.variant, maximum].join('/');
  const position = replayV232?.position;
  const reset = !last || last.key !== key || tick < last.tick || tick - last.tick > 36
    || position < last.position || position - last.position > 36 || hp > last.hp
    || snapshot.presentation?.blocksSimulation || snapshot.phase !== 'active';
  const before = !reset && tick - last.since < hold + fall;
  const hit = !reset && hp < last.hp;
  const since = hit ? tick : before ? last.since : -Infinity;
  const peak = before ? last.peak : hit ? last.hp : hp;
  const remaining = clamp(hold + fall - (tick - since), fall) / fall;
  return { key, hp, tick, since, position, peak, loss: peak - hp,
    edge: hp / maximum, span: (peak - hp) / maximum * remaining };
}

export function updateXenoTrialsVitalsV257(ui, snapshot, fighters, language) {
  const en = language === 'en', enabled = ui.showLossV257 !== false;
  const hud = ui.el('combat-hud'), button = ui.el('hud-loss');
  const still = Boolean(ui.getReducedMotion?.());
  const label = en ? 'Damage trace' : 'Trace des dégâts';
  const toggle = label + ' · ' + (enabled ? en ? 'ON' : 'OUI' : en ? 'OFF' : 'NON');
  if (button.textContent !== toggle) button.textContent = toggle;
  button.setAttribute('aria-pressed', String(enabled));
  hud.setAttribute('data-trace', String(enabled));
  const wins = snapshot.hordeV180 || snapshot.practiceV207 || snapshot.advancedTrainingV234
    ? 0 : clamp(snapshot.config?.roundsToWin ?? 0, 5);
  ui.vitalsV257 = fighters.map((fighter, i) => {
    const side = i ? 'opponent' : 'player';
    const maximum = Number(ui.el(side + '-hp').max);
    const view = readXenoTrialsVitalsV257(ui.vitalsV257?.[i], snapshot, fighter, maximum, i);
    const strip = ui.el(side + '-trace'), row = ui.el(side + '-rounds');
    if (!strip || !row) return view;
    const amount = enabled ? view.loss : 0;
    const won = clamp(snapshot.wins?.[side] || 0, wins);
    const marks = wins > 1 ? '◆'.repeat(won) + '◇'.repeat(wins - won) : '';
    const loss = amount ? '−' + amount + (en ? ' HP' : ' PV') : '';
    const stamp = i ? [marks, loss] : [loss, marks];
    const caption = stamp.filter(Boolean).join('  ');
    if (row.textContent !== caption) row.textContent = caption;
    row.setAttribute('data-loss', String(Boolean(amount)));
    strip.hidden = !enabled;
    if (enabled) {
      const length = still && amount ? amount / maximum : view.span;
      strip.style?.setProperty?.('--lost-start', (view.edge * 100) + '%');
      strip.style?.setProperty?.('--lost-length', (length * 100) + '%');
    }
    return view;
  });
}
