// Build the index from trusted native events, never from caller-supplied
// timestamps. Keep one occurrence per category per round, even in a long tag.
const kinds = new Map([
  ['hit', 'first'], ['guard-break', 'break'], ['parry-v208', 'parry'],
  ['clash-end-v233', 'clash'], ['tag-change-v232', 'tag'], ['tag-auto-v232', 'tag'],
  ['stage-link-arrive-v239', 'transit'], ['round-end', 'end']
]);
const captions = {
  start: ['Début', 'Start'], first: ['Premier coup', 'First hit'], peak: ['Coup le plus fort', 'Biggest hit'],
  break: ['Garde brisée', 'Guard break'], parry: ['Parade', 'Parry'], clash: ['Choc', 'Clash'],
  tag: ['Relève', 'Tag'], transit: ['Changement de zone', 'Stage change'], end: ['Verdict', 'Result']
};

export function createXenoTrialsHighlightIndexV263(replay) {
  // Lifecycle operations have zero duration. A rendered frame may contain
  // several simulation ticks, so neither ticks nor operations are seconds.
  const time = new Float64Array(replay.operations + 1);
  let cursor = 0;
  for (const row of replay.runs) {
    const step = typeof row[0] === 'number';
    for (let i = 0; i < (step ? row[0] : 1); i++) {
      time[cursor + 1] = time[cursor] + (step ? row[1] : 0);
      cursor++;
    }
  }
  let lastEvent = 0;
  const rounds = [];
  function start(round, position) {
    rounds.push({ round, start: position, end: replay.operations,
      keys: new Map([['start', { position }]]) });
  }
  start(1, 0);
  function observe(match, position) {
    if (lastEvent === match.serial) return;
    for (const event of match.events) {
      if (event.id <= lastEvent) continue;
      lastEvent = event.id;
      if (event.type === 'round-start') start(event.round, position);
      const current = rounds.at(-1), kind = kinds.get(event.type);
      if (!kind) continue;
      if (kind === 'end') current.end = position;
      const mark = { position };
      if (['first', 'break'].includes(kind)) {
        mark.side = event.attacker;
        mark.damage = event.damage;
        if (mark.damage > (current.keys.get('peak')?.damage ?? 0)) current.keys.set('peak', mark);
      }
      if (!current.keys.has(kind)) current.keys.set(kind, mark);
    }
  }
  function finish() {
    const moments = [];
    for (const { round, start, end, keys } of rounds) {
      for (const [kind, mark] of keys) {
        if (kind === 'peak' && (mark === keys.get('first') || mark === keys.get('break'))) continue;
        const { position } = mark;
        let from = position, to = position;
        while (from > start && time[position] - time[from] < 1.25) from--;
        while (to < end && time[to] - time[position] < (kind === 'start' ? 2 : .5)) to++;
        moments.push(Object.freeze({ ...mark, kind, round, from, to, seconds: time[position] }));
      }
    }
    return Object.freeze({ id: replay.id, operations: replay.operations,
      moments: Object.freeze(moments.sort((a,b) => a.position - b.position)) });
  }
  return { observe, finish };
}

export function highlightLabelV263(mark, english) {
  const seconds = Math.floor(mark.seconds);
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const title = captions[mark.kind][english ? 1 : 0];
  return (english ? 'R' : 'M') + mark.round + ' · ' + time + ' · ' + title;
}

export function highlightDetailV263(mark, english) {
  const actor = mark.side === 'player' ? 1 : mark.side === 'opponent' ? 2 : 0;
  if (!actor || !Number.isFinite(mark.damage)) return '';
  return english ? `P${actor} dealt ${mark.damage} damage` : `J${actor} inflige ${mark.damage} dégâts`;
}
