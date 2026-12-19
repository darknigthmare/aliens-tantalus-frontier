import { createPlayerAppearancePreviewV126 } from './player-appearance-preview-v126.js';
import { getEnsembleByArchivePass11 } from './player-ensembles-pass11.js';
import { getFieldEnsemblePass13, STEWARD_PRESET_PASS13 } from './player-ensembles-pass13.js';
import { getEnsembleByArchivePass14 } from './player-ensembles-pass14.js';
import { getEnsembleByArchivePass15 } from './player-ensembles-pass15.js';

// These are the actual armory presets. No combination of archive references
// or free-form slot ids can enter the player's loadout through the comparison.
export function ensembleChoicesPass20(archiveId) {
  const base = getEnsembleByArchivePass11(archiveId);
  if (!base) return [];
  const choices = [
    { preset: base },
    { preset: getFieldEnsemblePass13(archiveId), field: true },
    { preset: getEnsembleByArchivePass14(archiveId), alternate: true },
    { preset: getEnsembleByArchivePass14(archiveId, true), alternate: true, field: true },
    { preset: getEnsembleByArchivePass15(archiveId), alternate: true, head: true },
    { preset: getEnsembleByArchivePass15(archiveId, true), alternate: true, head: true, field: true }
  ];
  if (archiveId === STEWARD_PRESET_PASS13.archiveId)
    choices.push({ preset: STEWARD_PRESET_PASS13, steward: true });
  return choices.filter(choice => choice.preset?.archiveId === archiveId);
}

const pieces = { helmet: 'coiffe', mask: 'masque', torso: 'haut', arms: 'manches',
  legs: 'pantalon et chaussures', back: 'paquetage' };
export const changedPiecesPass20 = (first, second) => Object.keys(pieces)
  .filter(slot => first.slots[slot] !== second.slots[slot]).map(slot => pieces[slot]);

export function compareEnsemblesPass20({ root, current, poses, poseId, facing, seconds, missing, onPick, reducedMotion = false }) {
  const choices = ensembleChoicesPass20(current.archiveId);
  const doc = root.ownerDocument;
  const dialog = doc.createElement('dialog');
  dialog.className = 'ensemble-compare-pass20';
  dialog.setAttribute('aria-label', 'Comparer les ensembles du Tantalus');
  dialog.innerHTML = `
    <div class="ensemble-title-pass20"><strong>Ensembles du Tantalus</strong>
      <button class="button compact ghost" type="button" data-dismiss autofocus>FERMER</button></div>
    <p data-missing></p>
    <div class="costume-archives-filters-v119" data-pair>
      ${['A', 'B'].map(side => `<div class="ensemble-side-pass20">
        <label>Tenue ${side}<select data-choice="${side}"></select></label>
        <div class="ensemble-frame-pass20"></div><strong></strong>
        <button class="button compact" type="button" data-pick="${side}">RETENIR ${side}</button>
      </div>`).join('')}
    </div>
    <p role="status" aria-live="polite"></p>
    <div class="costume-archives-filters-v119" data-settings>
      <label>Geste<select data-pose></select></label>
      <label>Orientation<select data-facing><option value="1">Droite</option><option value="-1">Gauche</option></select></label>
      <div class="ensemble-motion-pass13">
        <label>Instant du geste <output aria-live="off"></output><input type="range" min="0" max="3" step="0.05"></label>
        <button class="button compact ghost" type="button" data-pair-play aria-pressed="false" disabled></button>
      </div>
    </div>
    <p>Retenir une tenue la place dans l’aperçu. Préparez-la ensuite pour J1 ou J2 à l’Armurerie.</p>`;
  const find = selector => dialog.querySelector(selector);
  find('[data-missing]').textContent = missing;
  const status = find('[role="status"]');
  const pose = find('[data-pose]'), direction = find('[data-facing]'), time = find('input');
  for (const mode of poses) pose.add(new Option(mode.label, mode.id));
  pose.value = poseId;
  direction.value = String(facing);
  time.value = String(seconds);
  const sides = [...dialog.querySelectorAll('.ensemble-side-pass20')].map((side, index) => {
    const select = side.querySelector('select');
    for (const { preset } of choices) select.add(new Option(preset.name, preset.id));
    const contrast = choices.at(-1).preset;
    select.value = index === 0 ? current.id : contrast.id === current.id ? choices[0].preset.id : contrast.id;
    return { select, name: side.querySelector('strong'), frame: side.querySelector('.ensemble-frame-pass20'),
      button: side.querySelector('button') };
  });

  // Only this dialog holds the two previews between samples. The archive
  // cards continue to release their images as soon as a still is ready.
  const play = find('[data-pair-play]');
  const view = doc.defaultView;
  let pending = [], disposed = false, frame = null, seek = null;
  const pause = () => {
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    play.setAttribute('aria-pressed', 'false');
    play.textContent = reducedMotion ? 'POSE FIXE' : 'ANIMER';
  };
  const cancel = () => {
    pause();
    seek = null;
    play.disabled = true;
    for (const preview of pending) preview.dispose();
    pending = [];
  };
  const close = () => {
    if (disposed) return;
    disposed = true;
    doc.removeEventListener('visibilitychange', pause);
    cancel();
    dialog.close();
    dialog.remove();
  };
  const showTime = () => { find('output').textContent = Number(time.value).toFixed(2).replace('.', ',') + ' s'; };
  const unavailable = () => {
    cancel();
    for (const side of sides) {
      side.frame.replaceChildren();
      side.button.disabled = true;
    }
    status.textContent = 'Comparaison indisponible. Essayez une autre tenue ou un autre geste.';
  };
  const render = async () => {
    cancel();
    showTime();
    const batch = pending;
    const mode = poses.find(item => item.id === pose.value);
    const sign = Number(direction.value), instant = Number(time.value);
    const pair = sides.map(side => choices[side.select.selectedIndex]);
    for (const [index, side] of sides.entries()) {
      side.button.disabled = true;
      side.frame.replaceChildren();
      side.name.textContent = pair[index]?.preset.name || '';
    }
    if (!mode || ![-1, 1].includes(sign) || !Number.isFinite(instant) || pair.some(choice => !choice)) return;
    status.textContent = 'Préparation des deux tenues…';
    const canvases = pair.map(({ preset }) => {
      const canvas = doc.createElement('canvas');
      canvas.width = 600;
      canvas.height = 480;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', [preset.name, mode.label, sign === 1 ? 'Droite' : 'Gauche'].join(' · '));
      canvas.dataset.preset = preset.id;
      canvas.dataset.direction = String(sign);
      canvas.dataset.instant = String(instant);
      return canvas;
    });
    try {
      for (const [index, { preset }] of pair.entries()) {
        batch.push(createPlayerAppearancePreviewV126(canvases[index], {
          appearance: { schema: 126, slots: preset.slots }, animation: mode.id, facing: sign, stillSeconds: instant
        }));
      }
      const ready = await Promise.all(batch.map(preview => preview.ready));
      if (pending !== batch) return;
      const valid = ready.every((drawn, i) => {
        const snapshot = batch[i].getSnapshot();
        return drawn && snapshot.facing === sign && snapshot.animation === mode.id &&
          Object.entries(pair[i].preset.slots).every(([slot, id]) => snapshot.effectiveSlots?.[slot] === id);
      });
      if (!valid) throw new Error('Incomplete ensemble');
      for (const [index, side] of sides.entries()) {
        side.frame.replaceChildren(canvases[index]);
        side.button.disabled = false;
        side.button.onclick = () => {
          close();
          onPick(pair[index], mode.id, sign, Number(time.value));
        };
      }
      const changes = changedPiecesPass20(pair[0].preset, pair[1].preset);
      status.textContent = changes.length ? 'Pièces différentes · ' + changes.join(' · ') : 'Tenues identiques';
      play.disabled = reducedMotion;
      let shown = instant;
      seek = () => {
        const next = Number(time.value);
        if (next === shown) return;
        try {
          if (!batch.every(preview => preview.seekStill(next))) return unavailable();
          for (const canvas of canvases) canvas.dataset.instant = time.value;
          shown = next;
        } catch {
          unavailable();
        }
      };
      seek(); // The user may already have moved the slider during loading.
    } catch {
      if (pending === batch) unavailable();
    }
  };
  const scrub = () => {
    pause();
    showTime();
    seek?.();
  };
  time.addEventListener('input', scrub);
  dialog.addEventListener('change', event => {
    if (event.target === time) return scrub();
    if (event.target === pose) time.value = poses[pose.selectedIndex].fixedTime;
    render();
  });
  play.addEventListener('click', () => {
    if (reducedMotion || !seek || !dialog.open) return;
    if (frame !== null) return pause();
    play.textContent = 'PAUSE';
    play.setAttribute('aria-pressed', 'true');
    const initial = Number(time.value), start = view.performance.now();
    const tick = stamp => {
      if (!dialog.open || !dialog.isConnected || !seek) return close();
      // Use the same 50 ms ticks as the slider. Seeking, pausing and picking
      // a look all refer to exactly the displayed frame, even on a slow device.
      const elapsed = Math.max(0, stamp - start) / 1000;
      time.value = (initial + elapsed) % Number(time.max);
      showTime();
      seek();
      if (seek) frame = view.requestAnimationFrame(tick);
    };
    frame = view.requestAnimationFrame(tick);
  });
  doc.addEventListener('visibilitychange', pause);
  find('[data-dismiss]').addEventListener('click', close);
  dialog.addEventListener('close', close, { once: true });
  root.append(dialog);
  dialog.showModal();
  render();
  return close;
}
