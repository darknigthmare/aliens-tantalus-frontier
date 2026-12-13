// Shared by the four-reading routes from the Nérée onwards. Series supply
// their own identities, dialogue, presentation and predecessor, while a ticket
// can only earn a reading from an open, authored chapter in that series.
export function routeReading(opponentId, factionId, stageId, rules, [title, titleEn], [briefing, briefingEn], [event, eventEn]) {
  return { opponentId, factionId, stageId, rules: Object.freeze(rules), title, titleEn, briefing, briefingEn, event, eventEn };
}

export function createRouteAuthor({ revision, branch, program, acts }) {
  return function route({ id, fighterId, sourceWork, source, channel, label, prologue, epilogue }, entries) {
    if (entries.length !== acts.length) throw new Error('Incomplete character route ' + id);
    const shared = { canonStatus: 'original-tantalus-simulation',
      supervisor: 'MIRE / ' + program[0] + ' / ' + channel[0], supervisorEn: 'MIRE / ' + program[1] + ' / ' + channel[1] };
    const chapters = entries.map((entry, i) => {
      const [act, actEn, difficulty, reward] = acts[i];
      return Object.freeze({ ...shared, ...entry, act, actEn, difficulty, reward,
        id: `xt${revision}-${id}-${i + 1}`, routeId: id, branch,
        forcedPlayerId: fighterId, dossierId: entry.opponentId, ...(i === entries.length - 1 ? { unlockId: fighterId } : {}) });
    });
    return Object.freeze({ ...shared, id, fighterId, sourceWork, sourceUrls: Object.freeze([source]),
      label: label[0], labelEn: label[1], prologue: prologue[0], prologueEn: prologue[1],
      epilogue: epilogue[0], epilogueEn: epilogue[1], chapters: Object.freeze(chapters) });
  };
}

// A missing, foreign, inherited or out-of-order ID stops the earned prefix.
function prefix(route, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved) || !Object.hasOwn(saved, route.id)) return 0;
  const ids = saved[route.id];
  if (!Array.isArray(ids)) return 0;
  let count = 0;
  while (count < route.chapters.length && Object.hasOwn(ids, count) && ids[count] === route.chapters[count].id) count++;
  return count;
}

export function indexRouteSeries({ branch, key, additions, previousView, previousChapter }) {
  const routes = new Map(additions.map(route => [route.id, route]));
  const chapters = new Map(additions.flatMap(route =>
    route.chapters.map((chapter, i) => [chapter.id, { route, i }])));

  function clears(saved) {
    const result = {};
    for (const route of routes.values()) {
      const length = prefix(route, saved);
      if (length) result[route.id] = route.chapters.slice(0, length).map(chapter => chapter.id);
    }
    return result;
  }

  function view(id, modes) {
    const route = routes.get(id);
    if (!route) return previousView(id, modes);
    const count = prefix(route, modes?.[key]);
    return { ...route, clearedCount: count, completed: count === route.chapters.length,
      nextChapterId: route.chapters[count]?.id ?? null,
      chapters: route.chapters.map((chapter, i) => ({ ...chapter, open: i <= count, cleared: i < count })) };
  }

  function chapter(id, modes) {
    const item = chapters.get(id);
    if (!item) return previousChapter(id, modes);
    const count = prefix(item.route, modes?.[key]);
    return item.i <= count ? { ...item.route.chapters[item.i], open: true, cleared: item.i < count } : null;
  }

  return Object.freeze({ branch, key, clears, view, chapter, owns: id => chapters.has(id) });
}

export function extendRouteModes({ branch, key, clears, chapter, owns }, previous) {
  function retain(modes, saved) {
    if (Object.keys(saved).length) modes[key] = saved;
    return modes;
  }

  function normalize(value) {
    return retain(previous.normalize(value), clears(value?.[key]));
  }

  function resolve(activity, modes) {
    return activity?.branch === branch ? chapter(activity.id, modes) : previous.resolve(activity, modes);
  }

  function settle(value, config, result) {
    const saved = clears(value?.[key]), activity = config.activityV119;
    if (activity?.branch !== branch || !owns(activity.id)) {
      const settled = previous.settle(value, config, result);
      retain(settled.modes, saved);
      return settled;
    }
    const modes = previous.normalize(value);
    const entry = chapter(activity.id, { [key]: saved });
    const won = entry !== null && result.winner === 'player', first = won && !entry.cleared;
    if (first) (saved[entry.routeId] ??= []).push(entry.id);
    if (won && !modes.dossiers.includes(entry.dossierId)) modes.dossiers.push(entry.dossierId);
    return { modes: retain(modes, saved), receipt: {
      bonus: first ? entry.reward : 0, secondary: false, dossierId: won ? entry.dossierId : null,
      unlockId: first ? entry.unlockId ?? null : null, continuing: false
    } };
  }
  return { normalize, resolve, settle };
}
