/* Exploration overlay for the visual edition. The route, local collision
 * graph and priority of nearby interactions belong to the original model. */
(function (root) {
  'use strict';
  const bearings = [
    ['→', 'Droite'], ['↘', 'Avant droite'], ['↓', 'Avant'], ['↙', 'Avant gauche'],
    ['←', 'Gauche'], ['↖', 'Fond gauche'], ['↑', 'Fond'], ['↗', 'Fond droite']
  ];
  function destination(sim, choice) {
    const s = sim.s;
    if (choice && s.systems.markers.includes(choice))
      return { kind: 'marker', room: choice.room, label: 'Repère de repli', point: choice };
    const job = sim.tracked;
    if (choice !== 'mission' && !s.escort && job?.eligible)
      return { kind: 'detour', ...job.step };
    if (s.escort)
      return { kind: 'escort', room: s.escort.goal, label: s.escort.name, point: s.escort };
    return sim.objective && { ...sim.objective, kind: 'mission' };
  }

  function reading(sim, core, choice, current) {
    const s = sim.s, player = s.player;
    const goal = destination(sim, choice);
    if (!goal || s.status !== 'playing' || s.passages.transit || s.systems.hiding) return null;
    const route = core.route(s.room, goal.room, s.character, s.flags);
    const next = route[1];
    const target = next ? sim.room.portals.find(p => p.to === next && core.allowedPortal(p, s))
      : route.length && (goal.point || sim.room.objects.find(o => o.id === goal.id));
    const label = next ? sim.roomName(next) : goal.label;
    const base = { goal, route, label, target: target || null, path: [], ready: false };
    if (!target) return { ...base, symbol: '◇', message: 'Accès à vérifier sur le plan' };

    const flat = s.mode === 'classic' || sim.room.minZ === sim.room.maxZ;
    const point = { x: target.x, z: flat ? player.z : target.z };
    const candidate = current === undefined ? sim.candidates()[0] : current;
    // Never suggest E for an object that would lose to a nearer interaction.
    if (target.id && candidate?.ref.id === target.id && !candidate.blocked && !candidate.locked)
      return { ...base, ready: true, point, distance: 0, symbol: 'E', message: candidate.label };
    if (!next && goal.kind === 'marker' && core.dist(player, point) <= 28)
      return { ...base, ready: true, point, distance: 0, symbol: '✓', message: 'Repère atteint' };
    if (!next && goal.kind === 'escort')
      return { ...base, point, symbol: '◇', message: s.escort.order === 'wait'
        ? 'Rappeler le compagnon' : 'Attendre le compagnon' };

    const path = core.localPath(sim.collisionRoom, player, point, s.mode);
    if (!path.length) return { ...base, symbol: '◇', message: 'Passage à vérifier sur le plan' };
    const heading = path[0];
    const a = Math.atan2(flat ? 0 : (heading.z - player.z) * 600, heading.x - player.x);
    const [symbol, direction] = bearings[(Math.round(a * 4 / Math.PI) + 8) % 8];
    const distance = path.reduce((n, p, i) => n + core.dist(i ? path[i - 1] : player, p), 0);
    // Same conversion as the native HUD. Distance ends at the next threshold.
    const metres = (distance / 42).toFixed(1).replace('.', ',');
    return { ...base, path, point, distance, symbol, message: direction + ' · ' + metres + ' m' };
  }

  function install(ui) {
    const doc = root.document, $ = id => doc.getElementById(id);
    const make = (tag, id, parent, text) => {
      const node = doc.createElement(tag);
      if (tag === 'button') node.type = 'button';
      if (id) node.id = id;
      if (text) node.textContent = text;
      parent.append(node);
      return node;
    };
    const style = make('style', 'rop-guide-style', doc.head);
    style.textContent = `
      #rop-route{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      #rop-route path{fill:none;stroke:#fbe0a2;stroke-width:3;stroke-dasharray:3 9;stroke-linecap:round}
      #rop-route ellipse{stroke:#fbe0a2;stroke-width:2;fill:#fbe0a21a}
      #rop-route[data-ready="true"] ellipse{fill:#a7f1c433;stroke:#b4ffd4}
      #rop-route g{filter:drop-shadow(0 1px 2px #031413)}
      .mission #route-hint{display:none}
      #rop-compass{display:flex;width:100%;min-width:0;align-items:center;gap:8px;pointer-events:auto;
        background:#102427eb;border:1px solid #608581;padding:5px 8px;min-height:34px;
        font:12px/1.3 monospace;letter-spacing:0;text-align:left;text-transform:none;color:#cee4dc}
      #rop-compass:hover,#rop-compass:focus-visible{background:#203e40;border-color:#d2dec2}
      #rop-compass b{font:700 17px/1 monospace;color:#ffdc91}
      #rop-compass[data-ready="true"] b{color:#b6ffda}
      #rop-compass span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
      #rop-compass small{margin-left:auto;color:#b4cabc;white-space:nowrap;font:10px monospace}
      #rop-field{display:grid;gap:14px}
      #rop-field p{margin:0;line-height:1.45}
      #rop-field strong{color:#e0ebcd}
      #rop-field .field-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,164px),1fr));gap:8px}
      #rop-field button{padding:10px 12px;min-height:44px;text-align:left;letter-spacing:.02em;line-height:1.35;overflow-wrap:anywhere}
      #rop-field button[aria-pressed=true]{background:#bcd7bf;color:#102729}
      #rop-field select{display:block;width:100%;min-height:42px;background:#0b2025;color:var(--ink);margin-top:6px}
      #rop-field summary{cursor:pointer;color:#d1c591;padding:8px 0}
      #rop-field .field-destination{padding:12px 14px;border-left:3px solid #d3bc86;background:#203b3e}
      #rop-field .tiny{display:block;margin-bottom:6px}
      #rop-field label{display:block}
      #rop-field :focus-visible,#rop-compass:focus-visible,#touch button:focus-visible{outline:2px solid #fff2ba;outline-offset:2px}
      #touch button[aria-pressed=true]{background:#c5dfbf;color:#092127}
      #touch{bottom:max(10px,env(safe-area-inset-bottom));align-items:end;left:10px;right:10px}
      #touch .dpad,#touch .touch-actions{display:grid;gap:4px}
      #touch .dpad{grid-template-columns:repeat(3,44px)}
      #touch .dpad button:first-child{grid-column:2}
      #touch .dpad button:nth-child(2){grid-column:1}
      #touch .touch-actions{grid-template-columns:repeat(2,minmax(68px,86px))}
      #touch button{min-height:44px;padding:6px 3px;font:700 10px/1.1 monospace;letter-spacing:0;background:#112c32ef}
      #touch .dpad button{font-size:18px}
      #touch button:active{background:#557b71}
      #touch-interact{color:#e9e1b6}
      @media(pointer:coarse){#controls{display:none}#rop-compass{min-height:40px}}
      @media(max-width:940px){
        #top .top-right{gap:6px}#top .top-right button{padding:9px 10px}
        #top .top-right #contacts-button,#top .top-right #threshold-button,#top .top-right #detours-button,#top .top-right #journal-button{display:none}
        #rop-compass{font-size:11px}#rop-compass small{font-size:9px}
      }
      @media(max-width:700px){
        #top{padding:9px 10px;gap:4px}#top .site-mark{max-width:42%}
        #top .top-right{gap:4px}#top .top-right button{padding:10px 7px;min-height:36px;font-size:9px}
        #hud{top:61px;gap:4px}#hud .mission{padding:7px 9px}#hud .mission strong{margin:4px 0 7px}
        #hud .identity,#hud .equipment{padding:6px 8px}
        #hud .equipment-actions{flex-wrap:wrap}
        #hud .equipment-actions button{padding:5px 4px;letter-spacing:0}
        #hud .equipment>strong{font-size:13px}#hud .equipment>span{font-size:9px}
        #systems-hud{top:272px}#noise{top:249px}#notice{top:322px}
        #rop-field .field-choices{grid-template-columns:repeat(2,minmax(0,1fr))}
        #rop-field button{font-size:11px}#dialog{min-width:0;max-width:100%}
      }
      @media(pointer:coarse) and (max-width:700px) and (min-height:561px){
        #scene{height:calc(100% - 142px - env(safe-area-inset-bottom))}
        #interact{top:54%}#touch .touch-actions{grid-template-columns:repeat(2,minmax(65px,1fr));width:min(47vw,170px)}
      }
      @media(max-height:560px){
        #top{padding:4px 10px}#top .site-mark .tiny,#room-detail,#chapter-label{display:none}
        #hud{top:48px;gap:6px;grid-template-columns:minmax(0,1fr);left:15%;right:15%}
        #hud .mission{padding:4px 7px}#hud .mission strong{font-size:11px;margin:1px 0 4px}
        #hud .mission .tiny,#hud .equipment,#hud .identity,#controls{display:none}
        #systems-hud{top:122px;left:15%;right:15%;font-size:9px;gap:4px}
        #noise{top:115px;right:8px;font-size:8px}#notice{top:42%}
        #touch{left:6px;right:6px;bottom:5px}
        #touch .touch-actions{grid-template-columns:repeat(2,67px)}
        #touch .dpad{grid-template-columns:repeat(3,41px)}
        #touch button{min-height:41px}#interact{top:56%}
        #rop-compass{min-height:32px}
      }
    `;

    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'rop-route';
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<g><path/><ellipse rx="15" ry="6"/></g>';
    $('scene').after(svg);
    const line = svg.querySelector('path'), end = svg.querySelector('ellipse');
    const hint = make('button', 'rop-compass', $('route-hint').parentNode);
    hint.setAttribute('aria-haspopup', 'dialog');
    hint.setAttribute('aria-keyshortcuts', '8');
    const direction = make('b', '', hint);
    const hintText = make('span', '', hint);
    make('small', '', hint, '8 · GUIDE');
    const actions = doc.querySelector('#touch .touch-actions');
    const fast = make('button', 'rop-sprint', actions, 'COURIR');
    const lamp = make('button', 'rop-lamp', actions, 'LAMPE');
    const pin = make('button', 'rop-marker', actions, 'REPÈRE');
    const active = () => ui.canPlay() && !ui.getSim().s.passages.transit;
    const driving = () => root.ROP_MOBILITY.mounted(ui.getSim().s);
    let held = null, choice = null, visible = true, previousState;
    function release() {
      held = null;
      fast.setAttribute('aria-pressed', 'false');
    }
    release();
    fast.onpointerdown = e => {
      if (!active() || held || driving() || e.button !== 0) return;
      e.preventDefault();
      fast.setPointerCapture(e.pointerId);
      held = { pointerId: e.pointerId };
      fast.setAttribute('aria-pressed', 'true');
    };
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
      fast.addEventListener(name, e => { if (e.pointerId === held?.pointerId) release(); });
    const execute = fn => {
      if (!active()) return;
      fn(ui.getSim());
      ui.events();
      render();
    };
    lamp.onclick = () => execute(sim => sim.toggleLight());
    pin.onclick = () => execute(sim => sim.dropMarker());

    function render(current) {
      const sim = ui.getSim(), s = sim.s;
      if (previousState !== s) { choice = null; previousState = s; release(); }
      const mobile = driving();
      if (held && (!active() || mobile)) release();
      if (fast.textContent !== (mobile ? 'GUIDE' : 'COURIR')) {
        fast.textContent = mobile ? 'GUIDE' : 'COURIR';
        lamp.textContent = mobile ? 'PHARES' : 'LAMPE';
      }
      lamp.setAttribute('aria-pressed', String(mobile ? !!s.mobility.rover.lights : s.systems.flashlight));
      pin.disabled = mobile;
      svg.style.display = 'none';
      if (!ui.canPlay() || mobile) return;
      const info = reading(sim, root.ROP_CORE, choice, current);
      const message = info ? info.message + (info.ready ? '' : ' · ' + info.label) : 'Guide d’exploration';
      if (hintText.textContent !== message) {
        hintText.textContent = message;
        hint.title = message + ' · Ouvrir le guide';
        hint.setAttribute('aria-label', 'Guide d’exploration. ' + message);
      }
      direction.textContent = info?.symbol || '◇';
      hint.dataset.ready = String(!!info?.ready);
      hint.dataset.kind = info?.goal.kind || '';
      hint.dataset.target = info?.target?.id || '';
      if (!visible || !info?.point || (!info.ready && !info.path.length)) return;
      const project = p => ui.renderer.project(p.x, p.z);
      const dots = [project(s.player), ...info.path.map(project)];
      const node = project(info.point);
      line.setAttribute('d', dots.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' '));
      end.setAttribute('cx', node.x);
      end.setAttribute('cy', node.y);
      svg.dataset.ready = String(info.ready);
      svg.style.display = '';
    }

    function open() {
      if (!active()) return;
      const sim = ui.getSim(), s = sim.s, job = sim.tracked;
      const info = driving() ? null : reading(sim, root.ROP_CORE, choice);
      ui.openDialog('field', 'Guide d’exploration', '<section id="rop-field"></section>',
        [{ label: 'RETOUR AU TERRAIN', primary: true, run: () => ui.closeDialog() }], false, sim.room.name);
      const panel = $('rop-field');
      const status = make('div', '', panel);
      status.className = 'field-destination';
      make('strong', '', status, info ? info.goal.label : driving() ? 'Guidage à pied uniquement' : 'À couvert');
      if (info) {
        make('p', '', status, info.route.map(id => sim.roomName(id)).join(' → ') || 'Aucun itinéraire disponible');
        make('p', '', status, info.message + (info.route.length > 1 && !info.ready ? ' jusqu’au prochain passage' : ''));
      }
      const section = title => {
        const group = make('div', '', panel);
        make('span', '', group, title).className = 'tiny';
        const items = make('div', '', group);
        items.className = 'field-choices';
        return items;
      };
      function button(group, id, label, fn, pressed) {
        const b = make('button', 'rop-field-' + id, group, label);
        if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
        b.onclick = () => { ui.closeDialog(); execute(fn); };
        return b;
      }
      const nav = section('GUIDAGE');
      button(nav, 'mission', 'Mission', () => { choice = 'mission'; }, ['mission','escort'].includes(info?.goal.kind));
      if (job?.eligible && !s.escort)
        button(nav, 'detour', 'Détour suivi', () => { choice = null; }, info?.goal.kind === 'detour');
      button(nav, 'line', visible ? 'Masquer le tracé' : 'Afficher le tracé', () => { visible = !visible; }, visible);
      const points = s.systems.markers;
      if (points.length) {
        const label = make('label', '', panel, 'Revenir à un repère');
        const select = make('select', 'rop-field-points', label);
        points.forEach((m, i) => select.add(new Option((i + 1) + ' · ' + sim.roomName(m.room), String(i))));
        select.selectedIndex = points.includes(choice) ? points.indexOf(choice) : points.length - 1;
        button(panel, 'follow', 'Guider vers ce repère', () => { choice = points[select.selectedIndex]; });
      }
      const tools = section('SUR LE TERRAIN');
      button(tools, 'light', driving() ? 'Phares' : 'Lampe · L', model => model.toggleLight(), driving() ? s.mobility.rover.lights : s.systems.flashlight);
      if (!driving()) {
        button(tools, 'mark', 'Poser un repère · M', model => model.dropMarker());
        button(tools, 'posture', ui.getCrouch() ? 'Se relever · C' : 'Se baisser · C', ui.toggleCrouch, ui.getCrouch());
        button(tools, 'hide', s.systems.hiding ? 'Sortir · G' : 'Se cacher · G', model => model.hide());
        button(tools, 'talk', 'Parler · P', model => model.talkNearby());
        if (s.escort) button(tools, 'escort', s.escort.order === 'wait' ? 'Rappeler · V' : 'Attendre ici · V',
          model => model.commandEscort(s.escort.order === 'wait' ? 'follow' : 'wait'));
      }
      const links = section('CONSULTER');
      for (const [key, label] of [['map','Plan'],['detours','Détours'],['journal','Carnet'],
        ['residents','Colonie'],['thresholds','Seuils'],['rover','Tracteur']])
        button(links, key, label, () => ui[key]());
      make('p', '', panel, driving() ? 'Maintenir FREIN pour arrêter le tracteur. Reprendre le trajet à pied pour voir le tracé.' : 'Maintenir Maj ou COURIR pendant le déplacement. Le trait indique le chemin local. Le cercle marque la destination ou le prochain passage. Les distances sont estimées dans le jeu.');
    }
    hint.onclick = open;
    fast.onclick = () => { if (driving()) open(); };
    doc.addEventListener('keydown', e => {
      if (e.code === 'Digit8' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && active()) {
        e.preventDefault(); open();
      }
    });
    return { render, release, sprint: () => !!held };
  }
  const api = { reading, destination, install };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ROP_FIELD_GUIDE = api;
})(globalThis);
