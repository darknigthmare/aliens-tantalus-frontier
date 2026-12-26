// V188 spec 016 — the annex campaigns 2-5 at the briefing table: panel, calls, return scenes, choices, crises, endings.
// No storage here: every change goes through the application's `commitCandidate`. Text comes from the state engine.
import { annexCampaignV188, annexSnapshotV188, annexBeatV188, settleAnnexBeatV188, annexCallDueV188, receiveAnnexCallV188, annexCallPendingV188, annexUpkeepDueV188, syncAnnexRoutesV188, syncAnnexCrisesV188 } from './annex-campaigns-v188.js';
import { mireProtocolsOwnedV188, mireProtocolV188, chooseMireProtocolV188 } from './mire-protocols-v188.js';
import { worldMissionSnapshotV188, worldMissionReturnV188, readWorldMissionReturnV188 } from './world-missions-state-v188.js';
import { ANNEX_CALL_CINEMATICS_V188 } from './annex-cinematics-v188.js';
import { AnnexSceneLoaderV188 } from './annex-scene-plates-v188.js';

const WORDS = { fr: { waiting: 'Un appel attend une réponse.', read: 'LIRE L’APPEL', close: 'FERMER', world: 'MISSIONS HORS CAMPAGNE', here: 'En orbite ici', none: 'Rien à faire dans cette orbite.', away: 'Ailleurs', later: 'à venir', protocol: 'PROTOCOLE MIRE', noProtocol: 'Aucun protocole', protocolHint: 'Un seul protocole à la fois. Il s’applique à la prochaine mission.', sites: 'mondes ont encore un contrat à offrir : un par monde visité.' },
  en: { waiting: 'A call is waiting for an answer.', read: 'READ THE CALL', close: 'CLOSE', world: 'MISSIONS OUTSIDE THE CAMPAIGNS', here: 'In this orbit', none: 'Nothing to do in this orbit.', away: 'Elsewhere', later: 'to come', protocol: 'MIRE PROTOCOL', noProtocol: 'No protocol', protocolHint: 'One protocol at a time. It applies to the next mission.', sites: 'worlds still have a contract to offer: one for each world you visit.' } };

/** French punctuation stays with its word when a line wraps. */
const tied = text => text.replace(/« /g, '«\u00a0').replace(/ ([»:;!?])/g, '\u00a0$1');

export function createAnnexCampaignsUiV188({ document = globalThis.document, save, language, commitCandidate, openDialog, playCinematic, pushMessage, createCrisis, fuelTo, daysTo, toast, renderAll, afterClose = () => {}, briefingVisible = () => true, busy = () => false }) {
  const loader = new AnnexSceneLoaderV188(), lang = () => (language() === 'en' ? 'en' : 'fr');
  let open = false, postponed = false;
  const route = beatSave => { const pending = annexCallPendingV188(beatSave), worldId = pending && annexCampaignV188(pending)?.call.worldId; return worldId ? { fuel: fuelTo(worldId), days: daysTo(worldId) } : {}; };
  const done = () => { open = false; renderAll(); queueMicrotask(afterClose); };

  function render(host) {
    if (!host) return;
    const parts = [], add = (tag, text, className = null) => { const node = document.createElement(tag); node.textContent = text; if (className) node.className = className; parts.push(node); return node; };
    for (const view of annexSnapshotV188(save(), lang(), { fuel: fuelTo, days: daysTo })) {
      add('h4', `${view.heading} · ${view.statusLabel.toUpperCase()}`).dataset.annexCampaignV188 = view.id;
      if (view.status === 'locked') { add('p', view.hint, 'hint'); continue; }
      if (view.status === 'call') {
        add('p', WORDS[lang()].waiting, 'hint');
        const button = add('button', WORDS[lang()].read, 'button compact'); button.type = 'button'; button.dataset.annexCallV188 = view.id;
        button.addEventListener('click', () => { postponed = false; show(); }); continue;
      }
      for (const arc of view.arcs.filter(entry => entry.open)) {
        add('p', arc.complete && arc.arc !== view.currentArc ? `■ ${arc.title} — ${view.doneLabel}` : arc.title, 'eyebrow');
        if (arc.arc !== view.currentArc) continue;
        const list = add('ul', '');
        for (const step of [...arc.steps, ...arc.sides]) {
          const item = document.createElement('li'); item.dataset.held = String(step.done); item.dataset.annexStepV188 = step.id;
          item.textContent = `${step.done ? '■' : step.id === arc.nextId ? '▣' : '□'} ${step.label} · ${step.name}`; list.append(item);
        }
        const contracts = arc.contracts.filter(entry => entry.count); if (contracts.length) add('p', `${view.contractsLabel} : ${contracts.map(entry => `${entry.name} ×${entry.count}`).join(', ')}`, 'hint');
        if (arc.orbit) add('p', arc.orbit, 'hint');
        if (arc.blocked) add('p', arc.blocked, 'hint');
      }
      for (const note of view.notes) add('p', note, 'hint');
    }
    // Spec 017: what the places offer outside the campaigns.
    const world = worldMissionSnapshotV188(save(), lang()), words = WORDS[lang()];
    if (world.here.length || world.away.length || world.finished || world.sites) {
      add('h4', `${words.world} · ${world.finished}/${world.total}`).dataset.worldMissionsV188 = String(world.finished);
      add('p', words.here, 'eyebrow');
      if (world.here.length) { const list = add('ul', ''); for (const entry of world.here) { const item = document.createElement('li'); item.dataset.held = String(entry.done); item.dataset.worldMissionV188 = entry.id; item.textContent = `${entry.done ? '■' : entry.open ? '▣' : '□'} ${entry.kind} · ${entry.name}`; list.append(item); } }
      else add('p', words.none, 'hint');
      if (world.away.length) add('p', `${words.away}\u00a0: ${world.away.map(entry => `${entry.place} (${entry.count})`).join(', ')}`, 'hint');
      if (world.sites) add('p', `${world.sites} ${words.sites}`, 'hint');
      if (world.later) add('p', `${world.later} ${words.later}`, 'hint');
    }
    const owned = mireProtocolsOwnedV188(save());
    if (owned.length) {
      add('h4', words.protocol);
      const label = document.createElement('label'), select = document.createElement('select'), current = mireProtocolV188(save()); select.dataset.mireProtocolV188 = current || '';
      select.append(...[{ id: '', name: { fr: words.noProtocol, en: words.noProtocol } }, ...owned].map(entry => Object.assign(document.createElement('option'), { value: entry.id, textContent: entry.name[lang()], selected: entry.id === (current || '') })));
      select.setAttribute('aria-label', words.protocol); select.onchange = () => { if (commitCandidate(candidate => chooseMireProtocolV188(candidate, select.value))) render(host); };
      label.append(select); parts.push(label);
      const effect = owned.find(entry => entry.id === current)?.effect[lang()]; add('p', effect || words.protocolHint, 'hint');
    }
    host.replaceChildren(...parts);
  }

  /** Shows the next thing the state engine asks for. True when something took the view. */
  function show() {
    if (open || busy()) return true;
    const beat = annexBeatV188(save(), lang(), route(save()));
    if (!beat || beat.kind === 'call' && postponed) return showReturn();
    open = true;
    const settle = option => { let result = null; const saved = commitCandidate(candidate => { result = settleAnnexBeatV188(candidate, beat, option, lang()); return result.ok; }); return saved ? result : null; };
    // A return scene is recorded before it plays: closing the page during the film does not show it again.
    if (beat.kind === 'scene' && !settle('continue')) { open = false; return false; }
    const dialog = () => {
      if (!beat.text) { done(); return; }
      const scene = openDialog({ language: lang(), loader, slot: `annex-${beat.art}`, title: beat.title, person: beat.person || null, text: tied(beat.text), options: beat.options,
        onChoose: option => {
          if (beat.kind === 'scene') return null;
          if (beat.kind === 'call' && option === 'later') { postponed = true; return null; }
          const result = settle(option);
          return result?.text ? { text: tied(result.text), options: [{ id: 'close', label: WORDS[lang()].close }] } : null;
        },
        onClose: () => { if (beat.kind === 'call' && annexCallPendingV188(save())) postponed = true; done(); } });
      const paragraph = scene?.dialog?.querySelector?.('p'); if (paragraph) paragraph.style.whiteSpace = 'pre-line';
      if (!scene) open = false;
    };
    if (beat.cinematic) void Promise.resolve(playCinematic(beat.cinematic)).then(dialog, dialog); else dialog();
    return true;
  }

  /** Spec 017: the line that closes a mission outside the campaigns, read once. */
  function showReturn() {
    const entry = worldMissionReturnV188(save(), lang());
    if (!entry || !commitCandidate(readWorldMissionReturnV188)) return false;
    open = true;
    const dialog = () => { if (!openDialog({ language: lang(), loader, slot: `annex-${entry.art}@${entry.worldId || ''}`, title: entry.title, text: tied(entry.text), options: [{ id: 'close', label: WORDS[lang()].close }], onChoose: () => null, onClose: done })) open = false; };
    // §26.1 rule 2: the archives that end where their sources end cut to black first, every time.
    if (/^— (?:MODÈLE INTERROMPU|MODEL INTERRUPTED)/.test(entry.text)) void Promise.resolve(playCinematic('cin-mire-interrompu', { once: false, record: false })).then(dialog, dialog); else dialog();
    return true;
  }

  function onView() {
    if (open || busy()) return true;
    if (annexCallDueV188(save())) {
      let id = null;
      const received = commitCandidate(candidate => { id = annexCallDueV188(candidate); const message = receiveAnnexCallV188(candidate); if (!message) return false; pushMessage(candidate, message); return true; });
      if (!received) return false;
      postponed = false;
      const film = ANNEX_CALL_CINEMATICS_V188[id];
      if (!film) return show();
      open = true;
      const next = () => { open = false; if (briefingVisible()) show(); };
      void Promise.resolve(playCinematic(film)).then(next, next);
      return true;
    }
    if (annexUpkeepDueV188(save())) commitCandidate(candidate => { const routes = syncAnnexRoutesV188(candidate), before = JSON.stringify(candidate.annexCampaignsV188), notice = syncAnnexCrisesV188(candidate, createCrisis); if (notice) toast(notice.notice[lang()]); return routes || Boolean(notice) || before !== JSON.stringify(candidate.annexCampaignsV188); });
    return show();
  }
  return { render, onView, show, get open() { return open; } };
}
