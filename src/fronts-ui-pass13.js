import { WORLD_PASS13, decideFrontPass13, frontViewPass13 } from './fronts-pass13.js';

// Draw the live location instead of embedding a screenshot of the interface.
// The marks at the edge of the vent represent the tides,
// and the rectangular pods on the rim are the four groups awaiting transit.
function drawLocation(canvas, view) {
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.hidden = true; return; }
  const orbital = view.id.startsWith('active-'), court = view.id === 'active-gateway-1';
  const mint = '#9fe8c2', gold = '#ffc875', teal = '#3b817d';
  const line = (stroke, width, points) => {
    ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  };
  const arc = (x, y, radius, from, to, color, width) => {
    ctx.beginPath(); ctx.arc(x, y, radius, from, to); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  const box = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  const pin = (x, y, color) => {
    arc(x, y, 14, 0, 7, color, 1.5); arc(x, y, 5, 0, 7, color, 7);
  };
  const shade = ctx.createLinearGradient(0, 0, 830, 210);
  shade.addColorStop(0, orbital ? '#0d303c' : '#27352c'); shade.addColorStop(1, '#050d11');
  box(0, 0, 840, 208, shade);
  for (let x = 0; x < 840; x += 28) box(x, 0, 1, 208, '#aacedd12');
  for (let y = 0; y < 208; y += 28) box(0, y, 840, 1, '#aacedd12');
  if (orbital) {
    for (let i = 0; i < 75; i++) box((i * i * 29) % 837, (i * 137) % 207, 1.8, 1.8, '#accfd9a6');
    // Earth limb, docking ring and the illuminated spine of the station.
    for (let r = 412; r > 220; r -= 4) {
      arc(-282, 214, r, -.86, 0, r === 412 ? '#bce9e6' : r > 390 ? '#4695a2' : '#154455', 4);
    }
    for (const r of [36, 59, 65, 86, 93]) arc(236, 104, r, 0, 7, r === 86 ? '#416c72' : mint, r === 86 ? 7 : 1);
    for (let i = 0; i < 16; i++) {
      ctx.save(); ctx.translate(236, 104); ctx.rotate(i * Math.PI / 8);
      box(37, -3, 51, 6, '#2f575c'); box(67, -2, 16, 4, i % 4 ? teal : gold); ctx.restore();
    }
    box(170, 92, 222, 24, '#0c222c'); box(170, 97, 224, 3, mint); box(170, 109, 224, 3, teal);
    if (court) {
      // The green and amber stations correspond to the rulings already made.
      for (let j = 0; j < 4; j++) {
        arc(613, 256, 94 + 32 * j, 3.69, 5.74, '#395f63', 20);
        arc(613, 256, 104 + 32 * j, 3.69, 5.74, '#86bbb1', 1.5);
      }
      for (let i = 0; i < 3; i++) {
        const ruling = view.findings[i];
        const x = 497 + i * 116, y = i === 1 ? 46 : 82;
        box(x - 36, y - 17, 72, 34, '#0c1e23');
        box(x - 29, y - 6, 58, 12, ruling ? ruling.upheld ? mint : gold : teal);
      }
      box(570, 153, 86, 50, '#092126'); pin(613, 171, gold);
    } else {
      const paths = [[[390, 103], [480, 44], [688, 44], [775, 103]], [[390, 103], [480, 162], [688, 162], [775, 103]]];
      for (const points of paths) {
        line('#254f57', 18, points); line(mint, 2, points);
        for (const [x, y] of points) pin(x, y, teal);
      }
      if (view.route) {
        const route = paths[view.route === 'lift' ? 0 : 1];
        line(gold, 3, route.slice(0, 3)); pin(...route[2], gold);
      } else pin(390, 103, gold);
    }
  } else {
    for (let j = 0; j < 14; j++) {
      const points = [];
      for (let i = 0; i <= 72; i++) {
        const a = i * Math.PI / 36, r = 21 + j * 16 + Math.sin(5 * a) * 9 + Math.cos(7 * a) * 6;
        points.push([202 + 1.53 * r * Math.cos(a), 104 + r * Math.sin(a)]);
      }
      line(j % 3 ? '#35564b' : '#507664', 1.6, points);
    }
    line('#162125', 23, [[48, 176], [287, 116], [445, 161], [602, 58], [778, 58]]);
    line(mint, 2, [[48, 176], [287, 116], [445, 161], [602, 58], [778, 58]]);
    line('#bb754b', 2, [[287, 116], [408, 40], [541, 40]]);
    for (let i = 0; i < 3; i++) line(gold, 6, [[446 + i * 18, 25], [433 + i * 18, 56]]);
    pin(202, 103, gold); pin(287, 116, mint); pin(445, 161, mint);
    if (view.id === 'avp-hunt-3') {
      for (let i = 0; i < 4; i++) {
        box(611 + i * 46, 36, 35, 42, '#173c3c'); box(616 + i * 46, 42, 25, 30, i < view.groups ? mint : '#58817d');
        box(611 + i * 46, 129, 35, 19, i < view.pressure ? gold : '#274549');
      }
      for (let i = 0; i < view.limit; i++) box(610 + i * 26, 169, 20, 6, i < view.turns ? gold : teal);
      if (view.guard) line(gold, 6, [[490, 78], [518, 102]]);
    } else if (view.id === 'avp-hunt-2') {
      for (let i = 0; i < 5; i++) {
        const x = 615 + i * 39;
        box(x, 66, 30, 87, '#253b34'); box(x + 14, 42, 2, 60, teal);
        arc(x + 15, 112, 6 + i * 1.7, -.42, 4.89, i === 4 ? gold : mint, 3);
      }
    } else {
      for (let i = 0; i < 6; i++) pin(608 + 38 * i, 105, i < 3 ? mint : '#65736d');
    }
  }
  for (let y = 0; y < 208; y += 4) box(0, y, 840, 1, '#00000025');
  box(0, 204, 840 * view.progress / view.total, 4, mint);
}

function make(tag, text = '', css = '') {
  const item = document.createElement(tag);
  item.textContent = text;
  item.style.cssText = css;
  return item;
}
function button(label, onClick) {
  const item = make('button', label, 'white-space:normal;text-align:left;line-height:1.4;min-height:44px;overflow-wrap:anywhere');
  item.type = 'button'; item.className = 'button'; item.addEventListener('click', onClick);
  return item;
}

export function mountFrontsPass13({ anchor, getSave, owner, canAct, commit, music, restore, missions }) {
  if (!anchor) return;
  const t = (fr, en) => document.documentElement.lang === 'en' ? en : fr;
  const names = missions?.names || { gateway: 'Gateway', reserve: 'LV-742' };
  const panelId = missions?.panel || 'fronts-pass13';
  const view = missions?.view || frontViewPass13;
  const decide = missions?.decide || decideFrontPass13;
  const read = front => view(getSave(), front, document.documentElement.lang);
  let panel = document.getElementById(panelId);
  if (!panel) {
    panel = make('section'); panel.id = panelId; panel.className = 'story-dossier-v188';
    anchor.after(panel);
  }
  function paint() {
    panel.replaceChildren(make('h4', missions?.heading(t) || t('Opérations à distance', 'Remote operations')));
    for (const front of Object.keys(missions?.names || WORLD_PASS13)) {
      const v = read(front);
      const state = v.done ? t('Bilan', 'Report') : v.started ? t('Reprendre', 'Resume') : t('Ouvrir', 'Open');
      const open = button(names[front] + ' · ' + v.title + ' · ' + state, () => launch(front));
      open.dataset.openFrontPass13 = front;
      open.style.marginBottom = '5px'; open.style.width = '100%'; open.disabled = Boolean(v.lock);
      panel.append(open);
      if (v.lock) { const hint = make('p', v.lock); hint.className = 'hint'; panel.append(hint); }
    }
  }
  function launch(front) {
    const timeline = owner();
    if (!canAct(timeline) || read(front).lock || document.querySelector('dialog[open]')) return;
    const modal = make('dialog', '', 'width:min(760px,94vw);max-width:94vw;max-height:92dvh;padding:clamp(14px,3vw,26px);' +
      'overflow:auto;overscroll-behavior:contain;background:#0a171a;color:#e2efdc;border:1px solid #78ac98;' +
      'box-shadow:0 0 0 100vmax #000b,0 25px 75px #000c;font:inherit;line-height:1.45;box-sizing:border-box;border-radius:6px');
    modal.dataset.frontPass13 = front;
    if (missions) modal.dataset.operationGroup = panelId;
    modal.setAttribute('aria-labelledby', 'fronts-heading-pass13');
    const close = button(t('Fermer', 'Close'), () => modal.close());
    close.style.flexShrink = '0';
    const top = make('header', '', 'display:flex;align-items:center;justify-content:space-between;gap:8px');
    const caption = make('strong', '', 'color:#95debb;font:700 14px monospace;letter-spacing:1px');
    top.append(caption, close);
    const canvas = make('canvas', '', 'display:block;width:100%;height:auto;margin:10px 0 14px;border-radius:3px');
    canvas.width = 840; canvas.height = missions?.height || 208; canvas.setAttribute('aria-hidden', 'true');
    const content = make('div');
    const error = make('p', '', 'color:#ffc875;margin:4px 0');
    error.setAttribute('role', 'alert');
    modal.append(top, canvas, content, error);
    function update() {
      const v = read(front);
      modal.dataset.mission = v.id;
      caption.textContent = names[front].toUpperCase() + '  /  ' + (v.index && !v.done
        ? t('Étape ', 'Stage ') + v.index + ' / ' + v.count : v.title);
      (missions?.draw || drawLocation)(canvas, v);
      const heading = make('h2', v.step, 'font-size:clamp(18px,3vw,26px);margin:0 0 8px;color:#c7efda');
      heading.id = 'fronts-heading-pass13'; heading.tabIndex = -1;
      const text = make('p', v.body, 'font-size:1rem;line-height:1.5;margin:10px 0');
      content.replaceChildren(heading);
      if (v.status) content.append(make('div', v.status, 'color:#ffc875;font:600 .9rem/1.4 monospace'));
      content.append(text);
      if (v.rules || v.prompt) content.append(make('p', v.rules || v.prompt, 'color:#a6d5ce;margin:8px 0'));
      if (v.findings?.length) {
        for (const row of v.done ? v.findings : v.findings.slice(-1)) {
          content.append(make('p', (row.upheld ? '✓ ' : '– ') + row.reason, 'margin:4px 0;color:' + (row.upheld ? '#98e8be' : '#f0c182')));
        }
      }
      const list = make('div', '', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:8px;margin:16px 0 10px');
      if (v.chartText) {
        const description = make('span', v.chartText, 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)');
        description.id = 'fronts-chart-description';
        content.append(description);
        heading.setAttribute('aria-describedby', description.id);
      }
      if (v.board && !v.done && !v.failed) list.style.gridTemplateColumns = 'repeat(3,minmax(0,1fr))';
      for (const option of v.choices) {
        const action = button(option.label, () => {
          if (!modal.open || !action.isConnected || !canAct(timeline)) return;
          const next = decide(getSave(), front, option.id);
          if (!next || !commit(next)) {
            error.textContent = t('Action non enregistrée. Fermez le dossier et vérifiez le profil.', 'Action unsaved. Close the file and check the profile.');
            return;
          }
          error.textContent = '';
          update();
        });
        action.dataset.frontAction = option.id;
        list.append(action);
      }
      content.append(list, make('small', t('Chaque choix est sauvegardé. Fermez pour reprendre plus tard.',
        'Each decision is saved. Close to resume later.'), 'color:#a7bcb0'));
      if (modal.open) { heading.focus({ preventScroll: true }); modal.scrollTop = 0; }
      if (modal.dataset.music !== v.score) {
        music(v.score);
        modal.dataset.music = v.score;
      }
    }
    modal.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
      const id = missions?.shortcuts?.[event.key];
      if (id) {
        const action = content.querySelector('[data-front-action="' + id + '"]');
        if (action) { event.preventDefault(); action.click(); }
      }
    });
    modal.addEventListener('close', () => {
      modal.remove();
      if (canAct(timeline)) {
        restore(); paint();
        panel.querySelector('[data-open-front-pass13="' + front + '"]')?.focus({ preventScroll: true });
      }
    }, { once: true });
    document.body.append(modal);
    modal.showModal();
    update();
  }
  paint();
}
