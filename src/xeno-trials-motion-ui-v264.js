import { compareXenoTrialsMotionsV265 } from './xeno-trials-motion-compare-v265.js';
import { getXenoTrialsHudNameV253 } from './xeno-trials-hud-names-v253.js';

// This inspector lives only while Commands is open. It has its own clock. It
// never advances a replay, sends fighter input or requests an extra texture.
export function mountXenoTrialsMotionV264(el, runtime, language) {
  const section = el('motion'), host = section?.ownerDocument?.defaultView;
  if (!host || !runtime?.inspectMotionV264) return;
  const en = language === 'en', t = (fr, english) => en ? english : fr;
  const phases = en ? ['Startup', 'Active', 'Recovery'] : ['Début', 'Actif', 'Retour'];
  const kinds = ['light', 'heavy', 'low', 'anti-air'];
  const names = en ? ['Light', 'Heavy', 'Low', 'Anti-air'] : ['Légère', 'Lourde', 'Basse', 'Anti-air'];
  const snapshot = runtime.getState();
  const actors = snapshot.fighters.slice(0, 2);
  el('motion-title').textContent = t('Décomposer un coup', 'Study a strike');
  const body = el('motion-body');
  let animation = null;
  function close() {
    if (animation !== null) host.cancelAnimationFrame(animation);
    animation = null;
    body.replaceChildren();
  }
  function mount() {
    close();
    if (!section.open) return;
    const lab = snapshot.labV236?.paused && snapshot.labPressureV256;
    body.innerHTML = `
      <div class="xt-motion-choices">
        <select data-xt="motion-actor" aria-label="${t('Combattant','Fighter')}"></select>
        <select data-xt="motion-kind" aria-label="${t('Coup','Strike')}"></select>
      </div>
      <div class="xt-motion-views">
        ${['motion','other'].map(id => `
          <div class="xt-motion-view" data-xt="${id}-view" ${id === 'other' ? 'hidden' : ''}>
            <canvas data-xt="${id}-canvas" width="720" height="312" aria-hidden="true"></canvas>
            <span class="xt-source" data-xt="${id}-source"></span>
            <span class="xt-cost" data-xt="${id}-cost"></span>
            <span data-xt="${id}-state" class="xt-motion-state" hidden></span>
          </div>`).join('')}
      </div>
      <div class="xt-motion-choices" data-xt="other-choices" hidden>
        <span data-xt="other-name"></span>
        <select data-xt="other-kind" aria-label="${t('Coup adverse','Opposing strike')}"></select>
      </div>
      <div data-xt="motion-gap" role="status" hidden>
        <span>${t('Actif en premier','Active first')}<b data-xt="motion-startup"></b></span>
        <span>${t('Prêt en premier','Ready first')}<b data-xt="motion-ready"></b></span>
      </div>
      <div class="xt-motion-phases">${phases.map((label, i) =>
        `<button type="button" data-xt="motion-phase-${i}">${label}<b></b></button>`).join('')}</div>
      <div class="xt-motion-tracks" aria-hidden="true">
        <div class="xt-motion-track"><i></i><i></i><i></i></div>
        <div class="xt-motion-track" data-xt="other-track" hidden><i></i><i></i><i></i></div>
      </div>
      <input type="range" min="0" step="1" data-xt="motion-time" aria-label="${t('Temps du coup','Strike time')}">
      <div class="xt-motion-transport">
        <button type="button" data-xt="motion-play"></button>
        <select data-xt="motion-rate" aria-label="${t('Vitesse','Speed')}">
          <option value="0.25">¼×</option><option value="0.5">½×</option><option value="1">1×</option>
        </select>
        <span data-xt="motion-clock"></span>
      </div>
      <div class="xt-motion-switches">
        <button type="button" data-xt="motion-compare" aria-pressed="false">${t('Comparer','Compare')}</button>
        <button type="button" data-xt="motion-loop" aria-pressed="false">${t('En boucle','Loop')}</button>
      </div>
      <button type="button" data-xt="motion-counter" hidden></button>
      <span data-xt="motion-message" role="status"></span>`;
    const actor = el('motion-actor'), action = el('motion-kind'), play = el('motion-play');
    const slider = el('motion-time'), rate = el('motion-rate'), counter = el('motion-counter');
    const buttons = phases.map((_, i) => el('motion-phase-' + i));
    const track = body.querySelector('.xt-motion-track'), secondTrack = el('other-track');
    const tracks = track.parentElement;
    function scaleTrack(node, clip) {
      node.style.gridTemplateColumns = clip.times.map(n => n + 'fr').join(' ');
      node.style.width = 100 * clip.duration / length() + '%';
    }
    const canvas = el('motion-canvas'), ctx = canvas.getContext('2d');
    const source = el('motion-source'), clock = el('motion-clock'), message = el('motion-message');
    actors.forEach((row, i) => {
      const name = getXenoTrialsHudNameV253(row.id, language);
      if (name) actor.add(new host.Option((i + 1) + ' · ' + name, String(i)));
    });
    kinds.forEach((kind, i) => action.add(new host.Option(names[i], kind)));
    const compare = el('motion-compare'), repeat = el('motion-loop'), otherKind = el('other-kind');
    const otherCtx = el('other-canvas').getContext('2d');
    const gap = el('motion-gap'), firstState = el('motion-state'), otherState = el('other-state');
    const ready = t('Prêt', 'Ready');
    kinds.forEach((kind, i) => otherKind.add(new host.Option(names[i], kind)));
    let motion, position, shown, last, other, pair, otherShown;
    let comparing = false, looping = false;
    const length = () => pair?.duration ?? motion.duration;
    function lead(delta) {
      if (!delta) return t('égalité', 'tie');
      const winner = delta < 0 ? Number(actor.value) + 1 : 2 - Number(actor.value);
      return (en ? 'P' : 'J') + winner + ' · ' + Math.abs(delta) + ' ms';
    }
    function setupPair() {
      compare.disabled = actor.options.length !== 2 || !motion;
      const index = 1 - Number(actor.value);
      other = comparing && !compare.disabled ? runtime.inspectMotionV264(index, otherKind.value) : null;
      pair = compareXenoTrialsMotionsV265(motion, other);
      otherShown = null;
      compare.setAttribute('aria-pressed', String(!!pair));
      body.classList.toggle('xt-comparing', !!pair);
      canvas.width = el('other-canvas').width = pair ? 360 : 720;
      for (const elmt of [el('other-view'), el('other-choices'), gap, firstState, otherState, secondTrack]) elmt.hidden = !pair;
      if (!pair) return;
      el('other-name').textContent = actor.options[index].textContent;
      el('other-cost').textContent = t('Endurance ', 'Stamina ') + other.cost;
      scaleTrack(secondTrack, other);
      el('motion-startup').textContent = lead(pair.startupDelta);
      el('motion-ready').textContent = lead(pair.readyDelta);
    }
    function showSource(label, drawn, model) {
      label.textContent = !drawn ? t('Image indisponible', 'Image unavailable')
        : model.illustrated ? '' : t('Pose de référence', 'Reference pose');
    }
    function stop() {
      if (animation !== null) host.cancelAnimationFrame(animation);
      animation = last = null;
      play.textContent = t('Lire', 'Play');
    }
    function seek(ms) {
      position = Math.min(ms, length());
      // At the end of the timeline leave the last recovery frame on screen.
      const points = pair?.at(position);
      const sample = points ? points[0].sample : Math.min(position, motion.duration - 1);
      const phase = points ? points[0].phase : motion.phaseAt(sample);
      const label = phase < 0 ? ready : phases[phase];
      if (points && points[1].phase !== otherShown) {
        const point = points[1];
        otherShown = point.phase;
        otherState.textContent = (2 - Number(actor.value)) + ' · ' + (point.ready ? ready : phases[point.phase]);
        showSource(el('other-source'), other.draw(otherCtx, point.sample), other);
      }
      const elapsed = Math.floor(position);
      slider.value = String(elapsed);
      tracks.style.setProperty('--xt-time', 100 * position / length() + '%');
      clock.textContent = elapsed + ' / ' + length() + ' ms';
      slider.setAttribute('aria-valuetext', label + (pair ? ' / ' + otherState.textContent : '') + ' · ' + elapsed + ' ms');
      if (shown === phase) return;
      shown = phase;
      buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(phase === i)));
      firstState.textContent = (Number(actor.value)+1) + ' · ' + label;
      showSource(source, motion.draw(ctx, sample), motion);
    }
    function step(now) {
      if (animation === null) return;
      if (!section.open || section.ownerDocument.hidden) { stop(); return; }
      const next = position + (last === null ? 0 : now - last) * Number(rate.value);
      last = now;
      seek(looping ? next % length() : next);
      if (!looping && next >= length()) stop();
      else animation = host.requestAnimationFrame(step);
    }
    function load() {
      stop();
      shown = null;
      message.textContent = '';
      motion = runtime.inspectMotionV264(Number(actor.value), action.value);
      setupPair();
      counter.hidden = !lab || actor.value !== '1' || !motion;
      counter.disabled = snapshot.labSequencesV238?.state === 'playing' || !snapshot.labV236?.canSetSpeed;
      counter.textContent = t('Choisir comme riposte', 'Set as dummy counter');
      if (!counter.hidden && counter.disabled) message.textContent = t('Arrêtez la séquence en cours.', 'Stop the current sequence.');
      el('motion-cost').textContent = motion ? t('Endurance ', 'Stamina ') + motion.cost : '';
      if (!motion) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        source.textContent = t('Indisponible', 'Unavailable');
        clock.textContent = '';
      }
      for (const input of [...buttons, slider, play, rate, repeat]) input.disabled = !motion;
      buttons.forEach((btn, i) => {
        btn.querySelector('b').textContent = motion ? motion.times[i] + ' ms' : '—';
        btn.onclick = () => { stop(); seek(motion.times.slice(0, i).reduce((a,b) => a + b, 0)); };
      });
      tracks.hidden = !motion;
      if (!motion) return;
      scaleTrack(track, motion);
      slider.max = String(length());
      seek(0);
    }
    actor.onchange = action.onchange = otherKind.onchange = load;
    compare.onclick = () => { comparing = !pair; load(); };
    repeat.onclick = () => {
      looping = !looping;
      repeat.setAttribute('aria-pressed', String(looping));
    };
    slider.oninput = () => { stop(); seek(Number(slider.value)); };
    play.onclick = () => {
      if (animation !== null) { stop(); return; }
      if (position >= length()) seek(0);
      play.textContent = 'Pause';
      animation = host.requestAnimationFrame(step);
    };
    counter.onclick = () => {
      if (actor.value !== '1' || !lab || !motion || counter.disabled) return;
      const ok = runtime.setLabPressureV256(action.value, lab.delayTicks);
      message.textContent = ok ? t('Riposte choisie. Touchez la cible au sol.', 'Counter set. Land a grounded hit.')
        : t('Riposte indisponible.', 'Counter unavailable.');
    };
    load();
  }
  section.ontoggle = mount;
  if (section.open) mount();
  return () => { section.ontoggle = null; close(); };
}
