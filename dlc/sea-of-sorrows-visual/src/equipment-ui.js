/* Presentation-only additions to the original equipment screen. Native
 * buttons, inventory, input, persistence and the campaign shell stay owners
 * of all actions. This module only reads their current state. */
(function (root) {
  'use strict';
  if (!root.SoSRenderer || !root.SoSArtPack || root.SoSEquipmentArt) return;
  const doc = root.document;
  if (typeof doc?.getElementById !== 'function') return;
  const content = doc.getElementById('panelContent'), panel = doc.getElementById('panel');
  if (!content || !panel) return;
  const pack = root.SoSArtPack.assets;
  const safeSource = /^sprites\/(equipment|weapons)\/[a-z0-9-]+\.png$/;
  const element = (tag, className, text) => {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  function describe(game) {
    const state = game?.state, p = game?.p;
    if (!state || !p) return null;
    const tracker = Boolean(state.inventory?.tracker);
    return {
      lamp: { available: true, status: p.lamp ? 'Allumée' : 'Éteinte' },
      tracker: { available: tracker, status: tracker ? (p.trackerOn ? 'Lecture active' : 'En veille') : 'Non disponible' },
      // The radio has no separate inventory slot or battery in this campaign.
      // Do not invent a stock, connection quality or an acquisition event.
      radio: { available: true, status: 'Communications de mission' },
    };
  }
  function illustrate(host, category, id, glyph = false) {
    if (!host || host.querySelector('[data-sos-sprite]')) return;
    const a = pack[category]?.[id];
    if (!a || !safeSource.test(a.src) || !Number.isInteger(a.width) || !Number.isInteger(a.height)
        || a.width < 1 || a.height < 1 || a.width > 16384 || a.height > 16384) return;
    const figure = element('span', glyph ? 'sos-item-image' : 'sos-equipment-image');
    figure.dataset.sosSprite = category + '/' + id;
    figure.setAttribute('aria-hidden', 'true');
    const img = element('img');
    img.alt = ''; img.width = a.width; img.height = a.height;
    img.decoding = 'async'; img.hidden = true;
    img.onload = () => {
      if (img.naturalWidth !== a.width || img.naturalHeight !== a.height) { img.onerror(); return; }
      img.hidden = false; figure.dataset.state = 'ready';
      if (glyph) host.classList.add('sos-item-ready');
    };
    img.onerror = () => {
      img.hidden = true; figure.dataset.state = 'unavailable';
      if (glyph) host.classList.remove('sos-item-ready');
    };
    figure.append(img); host.prepend(figure); img.src = a.src;
  }
  const accessNames = {
    'exterior-path': 'Sentier', transit: 'Transport', 'urban-transit': 'Trajet urbain',
    interlude: 'Transition', boarding: 'Embarquement', 'boarding-ramp': 'Rampe',
    'building-entrance': 'Entrée', bulkhead: 'Cloison', 'lift-cage': 'Cage',
    'rock-breach': 'Brèche', stairwell: 'Escalier', 'crawl-opening': 'Conduit',
  };
  const faces = { left: 'à gauche', right: 'à droite', front: 'au premier plan', back: 'au fond' };
  function previewRoute(game, picker, destinations) {
    const preview = element('section', 'sos-journey');
    preview.id = 'sos-journey';
    preview.setAttribute('aria-live', 'polite');
    function refresh() {
      preview.replaceChildren();
      const target = picker.value;
      preview.hidden = !target;
      if (!target) return;
      const route = game.routeTo(target);
      const heading = game.state.waypoint === target ? 'Trajet marqué' : 'Aperçu du trajet';
      preview.append(element('h3', '', heading + ' · ' + destinations.get(target)));
      if (!route) {
        const direct = game.room.doors.find(d => d.to === target);
        const reason = direct && game.doorStatus(direct).reason;
        preview.append(element('p', 'sos-journey-alert', reason || 'Aucun itinéraire ouvert sur la carte actuelle.'));
        return;
      }
      if (!route.length) {
        preview.append(element('p', '', 'Vous êtes sur place.'));
        return;
      }
      const barrier = game.routeBarrier(route);
      const first = game.doorStatus(route[0]);
      if (barrier || !first.open) preview.append(element('p', 'sos-journey-alert',
        barrier ? 'Passage à dégager · ' + barrier.label : first.reason));
      const steps = element('ol');
      for (const door of route) {
        const stop = element('li');
        const label = destinations.get(door.to);
        const location = accessNames[door.portal.type] + ' ' + faces[door.portal.mount];
        stop.append(element('strong', '', label), element('span', '', location));
        if (!root.SoSCore.ROOMS[door.to].doors.some(d => d.pair === door.pair)) {
          stop.append(element('small', 'sos-journey-alert', 'Aller simple'));
        }
        steps.append(stop);
      }
      preview.append(steps, element('p', '', 'Le pointillé au sol suit le passage praticable jusqu’au prochain seuil. Vérifiez les dangers et le regroupement avant de franchir chaque accès.'));
    }
    picker.closest('.routePicker').after(preview);
    picker.addEventListener('change', refresh);
    refresh();
  }

  // The map is paused and its native content is recreated after each action.
  // Reuse its redacted labels, selector and save handler. Never move the party.
  function showExits(game) {
    const picker = doc.getElementById('routeTarget'), submit = doc.getElementById('setRoute');
    if (!picker || !submit || !content.contains(picker) || doc.getElementById('sos-exits')) return;
    const section = element('section', 'sos-exits');
    section.id = 'sos-exits';
    section.setAttribute('aria-labelledby', 'sos-exits-title');
    const title = element('h3', '', 'Accès · ' + game.room.name);
    title.id = 'sos-exits-title';
    section.append(title);
    const list = element('div', 'sos-exit-list');
    const destinations = new Map(Array.from(picker.options, opt => [opt.value, opt.textContent]));
    previewRoute(game, picker, destinations);
    for (const door of [...game.room.doors].sort((a, b) => a.x - b.x)) {
      const target = root.SoSCore.ROOMS[door.to];
      if (!target || !destinations.has(door.to)) continue;
      const card = element('article', 'sos-exit');
      card.dataset.door = door.id;
      const portal = door.portal;
      const physical = game.doorStatus(door);
      const back = target.doors.find(d => d.pair === door.pair);
      const reversible = physical.open && back && game.doorStatus(back, target.id, false).open;
      const movement = back ? reversible ? 'Retour possible' : 'Passage conditionnel'
        : 'Ellipse narrative · aller simple';
      const label = destinations.get(door.to);
      const current = game.state.waypoint === door.to;
      const mark = element('button', '', current ? 'Repère actif' : 'Marquer');
      mark.type = 'button';
      mark.setAttribute('aria-label', mark.textContent + ' · ' + label);
      mark.disabled = current;
      mark.addEventListener('click', () => {
        picker.value = door.to;
        if (picker.value === door.to) submit.click();
      });
      card.dataset.open = String(physical.open);
      card.append(element('small', '', accessNames[portal.type] + ' ' + faces[portal.mount]),
        element('h4', '', label), element('p', '', movement),
        element('p', 'sos-exit-status', physical.open ?
          (game.state.rescue.active ? 'Ouvert · brancards réunis' : 'Ouvert') : physical.reason), mark);
      list.append(card);
    }
    section.append(list);
    content.append(section);
  }

  function decorate(game) {
    if (!panel.classList.contains('open')) return;
    showExits(game);
    const values = describe(game);
    if (!values) return;
    const kit = doc.getElementById('useKit'), filter = doc.getElementById('useFilter');
    if (kit && filter && content.contains(kit) && content.contains(filter)) {
      illustrate(kit.closest('.loadout')?.querySelector('.itemGlyph'), 'equipment', 'medkit', true);
      const respirator = filter.closest('.loadout');
      illustrate(respirator?.querySelector('.itemGlyph'), 'equipment', 'filter', true);
      // The supplied PNG is the complete respirator, not a detached cartridge.
      const heading = respirator?.querySelector('h3');
      if (heading && heading.textContent !== 'Protection respiratoire') heading.textContent = 'Protection respiratoire';
      if (respirator && !respirator.querySelector('.sos-respirator-caption')) {
        respirator.append(element('small', 'sos-respirator-caption', 'Masque illustré · nombre de cartouches en réserve ci-dessus.'));
      }
      let tools = content.querySelector('#sos-equipment-tools');
      if (!tools) {
        tools = element('section', 'sos-tools'); tools.id = 'sos-equipment-tools';
        tools.setAttribute('aria-labelledby', 'sos-tools-title');
        const title = element('h3', '', 'Outils de terrain'); title.id = 'sos-tools-title'; tools.append(title);
        const grid = element('div', 'sos-tools-grid'); tools.append(grid);
        const definitions = [
          ['lamp', 'Lampe personnelle', 'L’éclairage suit la lampe portée et son réglage actuel.'],
          ['tracker', 'Détecteur de mouvement', 'Les contacts et leur portée restent ceux du détecteur de terrain.'],
          ['radio', 'Radio de liaison', 'Les communications accompagnent les dialogues et les ordres de l’expédition.'],
        ];
        for (const [id, name, description] of definitions) {
          const card = element('article', 'sos-tool'); card.dataset.tool = id;
          illustrate(card, 'equipment', id);
          card.append(element('h4', '', name), element('p', 'sos-tool-status'), element('p', 'sos-tool-description', description));
          grid.append(card);
        }
        content.append(tools);
      }
      for (const card of tools.querySelectorAll('[data-tool]')) {
        const value = values[card.dataset.tool];
        const status = card.querySelector('.sos-tool-status');
        if (status.textContent !== value.status) status.textContent = value.status;
        card.dataset.available = String(value.available);
      }
    }
    // Existing equip buttons keep their handlers and native availability guards.
    for (const button of content.querySelectorAll('[data-equip]')) {
      const card = button.closest('.referenceCard');
      illustrate(card, 'weapons', button.dataset.equip);
    }
  }
  const nativeDraw = root.SoSRenderer.prototype.draw;
  root.SoSRenderer.prototype.draw = function (...args) {
    const result = nativeDraw.apply(this, args);
    if (this.canvas?.id === 'scene') decorate(this.game);
    return result;
  };
  root.SoSEquipmentArt = Object.freeze({ version: 1, describe, decorate });
})(globalThis);
