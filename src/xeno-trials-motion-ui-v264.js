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
      <div class="xt-motion-view">
        <canvas data-xt="motion-canvas" width="720" height="312" aria-hidden="true"></canvas>
        <span data-xt="motion-source"></span>
        <span data-xt="motion-cost"></span>
      </div>
      <div class="xt-motion-phases">${phases.map((label, i) =>
        `<button type="button" data-xt="motion-phase-${i}">${label}<b></b></button>`).join('')}</div>
      <div class="xt-motion-track"><i></i><i></i><i></i></div>
      <input type="range" min="0" step="1" data-xt="motion-time" aria-label="${t('Temps du coup','Strike time')}">
      <div class="xt-motion-transport">
        <button type="button" data-xt="motion-play"></button>
        <select data-xt="motion-rate" aria-label="${t('Vitesse','Speed')}">
          <option value="0.25">¼×</option><option value="0.5">½×</option><option value="1">1×</option>
        </select>
        <span data-xt="motion-clock"></span>
      </div>
      <button type="button" data-xt="motion-counter" hidden></button>
      <span data-xt="motion-message" role="status"></span>`;
    const actor = el('motion-actor'), action = el('motion-kind'), play = el('motion-play');
    const slider = el('motion-time'), rate = el('motion-rate'), counter = el('motion-counter');
    const buttons = phases.map((_, i) => el('motion-phase-' + i));
    const track = body.querySelector('.xt-motion-track');
    const canvas = el('motion-canvas'), ctx = canvas.getContext('2d');
    const source = el('motion-source'), clock = el('motion-clock'), message = el('motion-message');
    actors.forEach((row, i) => {
      const name = getXenoTrialsHudNameV253(row.id, language);
      if (name) actor.add(new host.Option((i + 1) + ' · ' + name, String(i)));
    });
    kinds.forEach((kind, i) => action.add(new host.Option(names[i], kind)));
    let motion, position, shown, last;
    function stop() {
      if (animation !== null) host.cancelAnimationFrame(animation);
      animation = last = null;
      play.textContent = t('Lire', 'Play');
    }
    function seek(ms) {
      position = Math.min(ms, motion.duration);
      // At the end of the timeline leave the last recovery frame on screen.
      const sample = Math.min(position, motion.duration - 1);
      const phase = motion.phaseAt(sample);
      const elapsed = Math.floor(position);
      slider.value = String(elapsed);
      clock.textContent = elapsed + ' / ' + motion.duration + ' ms';
      slider.setAttribute('aria-valuetext', phases[phase] + ' · ' + elapsed + ' ms');
      if (shown === phase) return;
      shown = phase;
      buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(phase === i)));
      const rendered = motion.draw(ctx, sample);
      source.textContent = !rendered ? t('Image indisponible', 'Image unavailable')
        : motion.illustrated ? '' : t('Pose de référence', 'Reference pose');
    }
    function step(now) {
      if (animation === null) return;
      if (!section.open || section.ownerDocument.hidden) { stop(); return; }
      const next = position + (last === null ? 0 : now - last) * Number(rate.value);
      last = now;
      seek(next);
      if (next >= motion.duration) stop();
      else animation = host.requestAnimationFrame(step);
    }
    function load() {
      stop();
      shown = null;
      message.textContent = '';
      motion = runtime.inspectMotionV264(Number(actor.value), action.value);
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
      for (const input of [...buttons, slider, play, rate]) input.disabled = !motion;
      buttons.forEach((btn, i) => {
        btn.querySelector('b').textContent = motion ? motion.times[i] + ' ms' : '—';
        btn.onclick = () => { stop(); seek(motion.times.slice(0, i).reduce((a,b) => a + b, 0)); };
      });
      track.hidden = !motion;
      if (!motion) return;
      track.style.gridTemplateColumns = motion.times.map(n => n + 'fr').join(' ');
      slider.max = String(motion.duration);
      seek(0);
    }
    actor.onchange = action.onchange = load;
    slider.oninput = () => { stop(); seek(Number(slider.value)); };
    play.onclick = () => {
      if (animation !== null) { stop(); return; }
      if (position >= motion.duration) seek(0);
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
