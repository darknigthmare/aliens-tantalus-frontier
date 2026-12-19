/* Presentation-only additions to the original equipment screen. Native
 * buttons, inventory, input, persistence and the campaign shell stay owners
 * of all actions. Explicit user actions delegate to native controls and commands. */
(function (root) {
  'use strict';
  if (!root.SoSRenderer || !root.SoSArtPack || root.SoSEquipmentArt) return;
  const doc = root.document;
  if (typeof doc?.getElementById !== 'function') return;
  const content = doc.getElementById('panelContent'), panel = doc.getElementById('panel');
  if (!content || !panel) return;
  const pack = root.SoSArtPack.assets;
  const safeSource = /^sprites\/(equipment|weapons|decor|planets|characters|stretchers|parasites)\/[a-z0-9-]+\.png$/;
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
  const accessDetails = {
    'exterior-path': 'Suivez le balisage au bord du terrain.',
    transit: 'Le voyage médical sépare deux lieux éloignés.',
    'urban-transit': 'Le tram dessert deux stations distinctes à Chicago.',
    interlude: 'Changement de lieu et de moment après la visite.',
    boarding: 'Rejoignez la navette pour quitter le secteur.',
    'boarding-ramp': 'Le plan incliné relie la piste à la soute.',
    'building-entrance': 'Le seuil sépare la piste de l’intérieur.',
    bulkhead: 'Rejoignez le montant de la baie métallique.',
    'lift-cage': 'Le trajet en cage relie deux niveaux du puits.',
    'rock-breach': 'Suivez la faille dans la roche.',
    stairwell: 'Les marches relient deux paliers.',
    'crawl-opening': 'Cherchez l’ouverture basse au pied de la paroi.',
  };
  const passages = {
    'link-02': ['decor', 'carlyle', 'Évacuation sanitaire · Carlyle'],
    'link-03': ['planets', 'earth-orbital', 'Retour sur Terre · Chicago'],
    'link-04': ['decor', 'tram', 'Tram · Chicago'],
    'link-06': ['decor', 'contractual', 'Départ à bord du transport'],
    'link-10': ['decor', 'dropship', 'Descente vers New Galveston'],
    'link-43': ['decor', 'contractual', 'Retour au transport'],
  };
  function passageCard(game, door, target, back, card) {
    const { type, mount } = door.portal;
    const known = game.state.visited.includes(target.id);
    const arrival = back?.portal.mount || (target.arrivalAnchors.some(a => a.pair === door.pair) ? 'arrival' : '');
    const details = element('details', 'sos-passage');
    details.dataset.type = type;
    details.dataset.departure = mount;
    details.dataset.arrival = arrival;
    details.append(element('summary', '', 'Voir le passage'), element('p', '', accessDetails[type]));
    if (back) {
      details.append(element('p', '', known
        ? 'Accès en sens inverse · ' + accessNames[back.portal.type] + ' ' + faces[arrival]
        : 'Repère de retour disponible après la première visite.'));
    } else if (arrival) {
      details.append(element('p', '', 'À l’arrivée, le point de dépose ne permet pas de revenir.'));
    }
    const vehicle = passages[door.pair];
    if (vehicle && known) {
      illustrate(details, vehicle[0], vehicle[1]);
      details.append(element('p', 'sos-transfer-name', vehicle[2]));
    }
    card.insertBefore(details, card.lastElementChild);
  }

  // The crossing log is reconstructed from recorded visits. No extra save
  // fields, teleports or invented return links for one-way arrivals.
  function crossingLog(game, section) {
    const visited = game.state.visited;
    const route = element('details', 'sos-crossings');
    const list = element('div', 'sos-crossing-list');
    const seen = new Set();
    for (const id of visited) {
      const room = root.SoSCore.ROOMS[id];
      for (const door of room.doors) {
        const info = passages[door.pair];
        const target = root.SoSCore.ROOMS[door.to];
        if (!info || seen.has(door.pair) || !visited.includes(door.to)) continue;
        seen.add(door.pair);
        const item = element('article');
        item.dataset.crossing = door.pair;
        illustrate(item, info[0], info[1]);
        item.append(element('h4', '', info[2]), element('p', '',
          room.name + (target.doors.some(d => d.pair === door.pair) ? ' ↔ ' : ' → ') + target.name));
        if (door.pair === 'link-03') item.append(element('p', '', 'New Galveston → Terre · 47 jours de voyage annoncés à bord du Carlyle.'));
        if (door.pair === 'link-10') item.append(element('p', '', 'New Galveston · LV-178. Trois villes habitées. Le chantier de la quatrième, au nord, a été interrompu.'));
        list.append(item);
      }
    }
    if (seen.size) {
      route.append(element('summary', '', 'Carnet de voyage · ' + seen.size), list);
      section.append(route);
    }
  }

  // Offer only destinations that the native route picker already reveals.
  function shortcuts(game, picker, destinations) {
    const menu = element('div', 'sos-quick-routes');
    const add = (title, room) => {
      if (!room || !destinations.has(room) || room === game.room.id) return;
      const button = element('button', '', title);
      button.type = 'button';
      button.dataset.preview = room;
      button.addEventListener('click', () => {
        picker.value = room;
        picker.dispatchEvent(new Event('change', { bubbles: true }));
        picker.focus();
      });
      menu.append(button);
    };
    add('Vers l’objectif', game.current?.room);
    const candidates = game.state.visited.filter(id => id !== game.room.id && destinations.has(id));
    const route = id => game.routeTo(id);
    const supply = candidates.filter(id => root.SoSCore.ROOMS[id].supply && !game.state.roomStates[id]?.supplyUsed)
      .map(id => ({ id, path: route(id) })).filter(d => d.path?.length && !game.routeBarrier(d.path))
      .sort((a, b) => a.path.length - b.path.length)[0];
    add('Ravitaillement le plus proche', supply?.id);
    if (menu.childElementCount) picker.closest('.routePicker').before(menu);
  }

  // Retrospective incident files. Each threshold discloses only what the
  // current save has reached. These records never create a living room actor.
  function reports(state) {
    const { flags, rescue } = state;
    const rows = [];
    if (state.archives.includes('dossier-silas')) {
      rows.push(['silas', 'Nigel Silas', 'Archéologie',
        'Avant la descente, Silas étudie les vestiges de la cité enfouie pour la compagnie.',
        flags.lift_lost && 'Revenu au poste avec des blessés, Silas alerte Cho. Il condamne le premier puits et meurt au poste. Le second ascenseur est déjà hors service quand le groupe de Manning y arrive.']);
    }
    if (flags.hosts_secured) {
      rows.push(['muller', 'Muller', 'Équipe de la remontée',
        'Muller fait partie de l’équipe chargée de ramener Adams et Elway.',
        rescue.aboard && 'Avec Dave, Muller fait monter les deux porteurs à bord de la navette.',
        flags.live_capture && 'Dans la soute, Muller et Dave repoussent l’intrus. Le rapport perd ensuite la trace de Muller.']);
      rows.push(['dave', 'Dave', 'Équipe de la remontée',
        'Dave accompagne la remontée des deux porteurs vers la surface.',
        rescue.aboard && 'Sur l’aire d’atterrissage, Dave et Muller embarquent Adams et Elway.',
        flags.live_capture && 'Dave et Muller repoussent l’adulte qui menace Decker. La suite du parcours de Dave reste inconnue.']);
    }
    if (flags.live_capture) {
      rows.push(['pritchett', 'Pritchett', 'Pilotage de la navette',
        'Le pilote ramène la navette sur l’aire ensablée sans attendre l’autorisation.',
        'Un adulte entre avant la fermeture de la porte. Pritchett meurt dans l’allée de la navette.']);
    }
    if (flags.beacon_lit) {
      rows.push(['manning', 'Manning', 'Chef de convoi',
        'Manning donne la priorité aux deux brancards pour l’embarquement.',
        rescue.aboard && 'Une fois les deux porteurs à bord, Manning veille sur la rampe.',
        flags.live_capture && 'Après l’intervention de Muller et Dave, Manning immobilise le spécimen et ordonne sa mise en cage. Le caisson se ferme sur l’adulte vivant.',
        flags.specimens_delivered && 'Manning fait maîtriser Decker. Rollins récupère le caisson et les deux porteurs en stase.']);
    }
    return rows;
  }

  // One archive gesture per role. Normalize the foot pivot and the height
  // from source coordinates without changing the source image or world rig.
  function archiveFigure(item, id) {
    const stage = element('div', 'sos-archive-figure');
    const controls = element('div', 'sos-archive-controls');
    const play = element('button', '', 'Lire le geste');
    const next = element('button', '', 'Image suivante');
    const counter = element('small');
    play.type = next.type = 'button';
    controls.append(play, next, counter);
    item.append(stage, controls);
    const poses = [];
    function loadPose(i) {
      const key = i ? id + '-archive-' + i : id;
      const art = pack.characters?.[key];
      if (!art || (i && (!art.archiveOnly || art.archiveRole !== id || art.archivePhase !== i))) return null;
      const pose = element('span', 'sos-archive-pose');
      pose.hidden = true;
      stage.append(pose);
      illustrate(pose, 'characters', key);
      const img = pose.querySelector('img');
      if (!img) return null;
      const [x, y] = art.pivot;
      const h = art.crop[3];
      img.style.height = (100 * art.height / h) + '%';
      img.style.top = (100 - 100 * y / h) + '%';
      img.style.left = '50%';
      img.style.transform = 'translateX(' + (-100 * x / art.width) + '%)';
      poses[i] = pose;
      return img;
    }
    let timer, phase = 0, generation = 0;
    function show(i) {
      phase = i;
      for (const [j, pose] of poses.entries()) if (pose) pose.hidden = i !== j;
      stage.dataset.phase = String(i);
      counter.textContent = (i + 1) + ' / 3';
    }
    const reduced = () => doc.body.classList.contains('reduced') ||
      root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const available = () => item.isConnected && !item.hidden && panel.classList.contains('open');
    function stop() {
      generation++;
      root.clearTimeout(timer);
      timer = null;
      play.textContent = 'Lire le geste';
      play.disabled = reduced();
      show(0);
    }
    async function select(automatic) {
      const begin = phase;
      stop();
      if (!available() || (automatic && reduced())) return;
      const token = generation;
      try {
        await Promise.all([1, 2].map(i => (poses[i]?.querySelector('img') || loadPose(i)).decode()));
      } catch {
        if (token === generation) {
          counter.textContent = 'Geste indisponible';
          play.disabled = next.disabled = true;
        }
        return;
      }
      if (!available() || token !== generation) return;
      if (!automatic) { show((begin + 1) % 3); return; }
      play.textContent = 'Arrêter';
      const sequence = [1, 2, 1, 0];
      function advance() {
        if (token !== generation) return;
        if (!available() || reduced()) { stop(); return; }
        const frame = sequence.shift();
        if (!frame) { stop(); return; }
        show(frame);
        timer = root.setTimeout(advance, frame === 2 ? 880 : 480);
      }
      advance();
    }
    play.onclick = () => {
      if (timer) stop();
      else select(true);
    };
    next.onclick = () => select(false);
    loadPose(0);
    stop();
  }

  function incidentOrder(grid, delivered) {
    const events = [
      ['Embarquement', 'Muller et Dave font passer Adams et Elway à bord.'],
      ['Perte du pilote', 'La porte se referme trop tard pour Pritchett.'],
      ['Fermeture du caisson', 'Sur ordre de Manning, le spécimen est enfermé vivant.'],
    ];
    if (delivered) events.push(['Transfert', 'Rollins reprend la garde des trois spécimens.']);
    const task = element('details', 'sos-incident');
    const choices = element('div', 'sos-deck-actions');
    const answer = element('ol');
    const feedback = element('p');
    const reset = element('button', '', 'Recommencer');
    reset.type = 'button';
    feedback.setAttribute('role', 'status');
    task.append(element('summary', '', 'Reconstituer le vol · ' + events.length + ' étapes'),
      element('p', '', 'Sélectionnez les événements du plus ancien au plus récent.'), choices, answer, feedback, reset);
    grid.before(task);
    const order = delivered ? [2, 0, 3, 1] : [1, 2, 0];
    for (const index of order) {
      const [label, detail] = events[index];
      const button = element('button', '', label);
      button.type = 'button';
      button.onclick = () => {
        if (index !== answer.childElementCount) {
          feedback.textContent = 'Il manque une étape avant « ' + label + ' ». Relisez les témoignages.';
          return;
        }
        button.disabled = true;
        answer.append(element('li', '', detail));
        feedback.textContent = answer.childElementCount === events.length ?
          'Chronologie rétablie.' : 'Étape confirmée · ' + answer.childElementCount + ' / ' + events.length;
      };
      choices.append(button);
    }
    reset.onclick = () => {
      answer.replaceChildren();
      feedback.textContent = '';
      for (const button of choices.children) button.disabled = false;
      choices.firstElementChild.focus();
    };
  }

  function personnel(game) {
    const search = doc.getElementById('codexSearch');
    if (!search || !content.contains(search) || search.dataset.personnel) return;
    search.dataset.personnel = 'ready';
    const grid = element('div', 'sos-personnel');
    for (const [id, name, role, ...notes] of reports(game.state)) {
      const item = element('article');
      item.dataset.profile = id;
      item.append(element('small', '', 'Archives · ' + role), element('h4', '', name));
      archiveFigure(item, id);
      for (const note of notes) if (note) item.append(element('p', '', note));
      grid.append(item);
    }
    if (!grid.childElementCount) return;
    const heading = element('p', 'sos-archive-heading', 'Rapports d’incident · Les gestes sont des reconstitutions.');
    doc.getElementById('dossierList').before(heading, grid);
    if (game.state.flags.live_capture) incidentOrder(grid, game.state.flags.specimens_delivered);
    const filter = () => {
      const term = search.value.trim().toLocaleLowerCase('fr');
      for (const item of grid.children) item.hidden = !item.textContent.toLocaleLowerCase('fr').includes(term);
      const visible = grid.querySelectorAll('article:not([hidden])');
      grid.classList.toggle('sos-personnel-focus', visible.length === 1);
      const any = visible.length > 0;
      heading.hidden = !any;
      const task = content.querySelector('.sos-incident');
      if (task) task.hidden = !!term;
      const list = doc.getElementById('dossierList');
      const empty = list?.querySelector(':scope > p:only-child');
      if (empty) empty.hidden = any;
    };
    search.addEventListener('input', filter);
    filter();
  }

  function boardingReport(game, group) {
    const state = game.state;
    if (!state.flags.beacon_lit || !state.visited.includes('s37')) return;
    const { rescue, flags, companion } = state;
    const box = element('section', 'sos-boarding');
    const count = rescue.actors.filter(a => a.status === 'aboard' && a.room === 's37').length;
    box.dataset.arrived = String(count);
    const heading = flags.specimens_delivered ? 'Transfert confirmé' : flags.live_capture ?
      'Spécimen vivant à bord' : rescue.aboard ? 'Arrimage terminé' : 'Embarquement';
    box.append(element('h3', '', heading + ' · ' + count + ' / 2 brancards arrimés'));
    const report = reports(state).find(row => row[0] === 'manning');
    box.append(element('p', '', report.filter(Boolean).at(-1)));
    if (game.room.id === 's37' && !flags.live_capture && !state.failed && game.chapter.number < 17) {
      const order = element('button');
      order.type = 'button';
      const refresh = () => {
        order.textContent = companion.order === 'hold' ? 'Rappeler Manning' : 'Demander à Manning d’attendre';
      };
      order.onclick = () => {
        if (game.state === state && box.isConnected && panel.classList.contains('open') && game.toggleCompanion()) refresh();
      };
      refresh();
      box.append(order);
    }
    group.before(box);
  }

  const incidents = {
    dig_seen: ['silas'],
    lift_lost: ['silas'],
    hosts_secured: ['muller', 'dave'],
    beacon_lit: ['manning'],
    live_capture: ['pritchett', 'muller', 'dave', 'manning'],
    specimens_delivered: ['manning'],
  };

  // Only a matching completed objective may disclose its witnesses.
  // Keep this insert separate from the native speaker and dialogue.
  function incidentStory(game) {
    if (!story) return;
    const previous = story.querySelector('.sos-incident-story');
    if (!story.classList.contains('open')) { previous?.remove(); return; }
    const state = game.state;
    const last = state.completed.at(-1);
    const objective = game.room.interactables.find(o => o.id === last);
    if (!objective || !incidents[objective.flag] || !state.flags[objective.flag] ||
        doc.getElementById('storyKicker')?.textContent !== objective.label ||
        doc.getElementById('storyText')?.textContent !== objective.reply) {
      previous?.remove();
      return;
    }
    if (previous?.dataset.objective === last) return;
    previous?.remove();
    const event = element('aside', 'sos-incident-story');
    event.dataset.objective = last;
    const list = element('div', 'sos-deck-actions');
    const text = element('div');
    text.setAttribute('role', 'status');
    event.append(element('strong', '', 'Rapport d’incident · Dossiers'), list, text);
    const records = reports(state);
    for (const id of incidents[objective.flag]) {
      const row = records.find(r => r[0] === id);
      if (!row) continue;
      const button = element('button', '', row[1]);
      button.type = 'button';
      button.dataset.witness = id;
      button.onclick = () => {
        text.textContent = row.filter(Boolean).at(-1);
        for (const tab of list.children) tab.setAttribute('aria-pressed', String(button === tab));
      };
      list.append(button);
    }
    if (!list.childElementCount) return;
    list.firstElementChild.click();
    doc.getElementById('storyContinue').before(event);
  }

  const bands = {
    safe: 'Intervalle libre', warning: 'Alerte', active: 'Danger actif', stopped: 'Consigné',
  };
  const zones = { steam: 'Vapeur', arc: 'Arc électrique', gas: 'Gaz' };

  // A local target never replaces the saved travel waypoint.
  const machines = new WeakMap();
  function selectedMachine(game) {
    const target = machines.get(game.state);
    if (!target) return null;
    const current = root.SoSPngRenderer.machineFor(game, target.kindId);
    if (!current || current.finished || current.target.id !== target.id) {
      machines.delete(game.state);
      return null;
    }
    return target;
  }

  function machineCards(game, section) {
    const flag = pack.decor?.['survey-flag'];
    if (flag?.mapNoteOnly && flag.sceneScope.includes(game.room.id)) {
      const note = element('details', 'sos-survey');
      const summary = element('summary', '', 'Variante audio · voir le balisage du relevé');
      note.append(summary);
      note.addEventListener('toggle', () => {
        if (!note.open || note.querySelector('article')) return;
        const body = element('article', 'sos-machine');
        illustrate(body, 'decor', 'survey-flag');
        body.append(element('p', '', 'Dans la dramatique audio, le fanion jaune indique le relevé. Le tissu et le piquet sont une interprétation graphique. Ce repère reste hors du parcours du roman.'));
        note.append(body);
      });
      section.append(note);
    }
    const group = [];
    for (const { kind } of game.room.dressing) {
      const work = root.SoSPngRenderer?.machineFor?.(game, kind);
      if (work) group.push({ kind, ...work });
    }
    if (!group.length) return;
    const { kind, target, duration, finished, elapsed, fraction } = group[0];
    const card = element('article', 'sos-machine');
    card.dataset.machine = target.id;
    const imageList = element('div', 'sos-machine-images');
    for (const { key } of group) {
      const piece = element('div');
      illustrate(piece, 'decor', key);
      piece.append(element('span', '', pack.decor[key].label));
      imageList.append(piece);
    }
    const details = element('div');
    const seconds = n => (Math.ceil(n * 10 - 1e-7) / 10).toFixed(1).replace('.', ',') + ' s';
    const status = finished ? 'Manœuvre terminée' : elapsed ? 'Progression conservée' : 'À effectuer';
    details.append(element('h4', '', target.label), element('strong', '', status + ' · ' + Math.floor(fraction * 100) + ' %'));
    if (!finished) {
      const remaining = seconds(duration - elapsed);
      details.append(element('p', '', game.workCondition(target) || 'Maintenez la commande d’interaction au poste pendant ' + remaining + '.'));
      const button = element('button');
      button.type = 'button';
      const refresh = () => {
        const active = selectedMachine(game)?.id === target.id;
        button.textContent = active ? 'Annuler le guidage' : 'Guider vers le poste';
        button.setAttribute('aria-pressed', String(active));
      };
      button.addEventListener('click', () => {
        if (selectedMachine(game)) machines.delete(game.state);
        else {
          const active = section.querySelector('[data-contact][aria-pressed="true"]');
          if (active) active.click();
          machines.set(game.state, { ...target, kindId: kind });
        }
        refresh();
      });
      section.addEventListener('click', event => {
        if (event.target.closest('[data-contact]')) {
          machines.delete(game.state);
          refresh();
        }
      });
      refresh();
      details.append(button);
    }
    card.append(imageList, details);
    section.append(card);
  }

  const fieldChoices = new WeakMap();
  function fieldPanel(game, kit, filter) {
    const grid = kit.closest('.loadoutGrid');
    if (!grid || !game.state.flags.equipped || content.querySelector('.sos-field')) return;
    const panel = element('section', 'sos-machine sos-field');
    const portrait = element('div', 'sos-field-pose');
    const controls = element('div');
    const title = element('h4', '', 'Gestes de terrain');
    const choices = element('div', 'sos-field-choices');
    const summary = element('p');
    summary.setAttribute('aria-live', 'polite');
    const confirm = element('button', 'sos-field-confirm');
    controls.append(title, choices, summary, confirm);
    panel.append(portrait, controls);
    const state = game.state, p = game.p;
    const number = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
    function select(item) {
      if (game.state !== state) return;
      fieldChoices.set(state, item);
      for (const button of choices.children) button.setAttribute('aria-pressed', String(button.dataset.field === item));
      portrait.replaceChildren();
      illustrate(portrait, 'characters', 'decker-' + item);
      const kitSelected = item === 'medkit';
      const native = kitSelected ? kit : filter;
      if (item === 'tracker') {
        const available = !!state.inventory.tracker;
        summary.textContent = available ? (p.trackerOn ? 'Lecture active · passer en veille' : 'En veille · reprendre la lecture') : 'Détecteur non disponible.';
        confirm.textContent = p.trackerOn ? 'Éteindre le détecteur' : 'Allumer le détecteur';
        confirm.disabled = !available || state.failed;
      } else {
        const value = kitSelected ? p.hp : p.filter;
        const stock = kitSelected ? p.medkits : p.filters;
        const after = kitSelected ? Math.min(100, value + 45) : 100;
        confirm.disabled = native.disabled || state.failed;
        confirm.textContent = kitSelected ? 'Utiliser une trousse' : 'Remplacer la cartouche';
        summary.textContent = (kitSelected ? 'Santé ' : 'Filtration ') + number(value) +
          (confirm.disabled ? ' · ' + (stock ? (kitSelected ? 'Santé complète' : 'Filtre neuf') : 'Réserve vide') :
            ' → ' + number(after) + ' · Réserve ' + stock + ' → ' + (stock - 1));
      }
      confirm.onclick = () => {
        if (confirm.disabled || !panel.isConnected || game.state !== state) return;
        if (item === 'tracker') {
          game.toggleTracker();
          select(item);
        } else native.click();
        decorate(game);
        content.querySelector('.sos-field [aria-pressed=true]')?.focus({ preventScroll: true });
      };
    }
    for (const [key, label] of [['medkit', 'Soins'], ['filter', 'Masque'], ['tracker', 'Détecteur']]) {
      const button = element('button', '', label);
      button.dataset.field = key;
      button.onclick = () => select(key);
      choices.append(button);
    }
    select(fieldChoices.get(state) || (!kit.disabled ? 'medkit' : !filter.disabled ? 'filter' : state.inventory.tracker ? 'tracker' : 'medkit'));
    grid.before(panel);
  }

  function compareBreaths(patient, kind, record) {
    if (pack.parasites?.[kind + '-inhale']?.hostPatient !== patient.id) return;
    const box = element('details', 'sos-breath');
    const summary = element('summary', '', 'Comparer les deux phases');
    box.append(summary);
    box.addEventListener('toggle', () => {
      if (!box.open || box.querySelector('button')) return;
      const preview = element('div');
      const button = element('button');
      const caption = element('small');
      caption.setAttribute('aria-live', 'polite');
      function show(inhaling) {
        preview.replaceChildren();
        illustrate(preview, 'parasites', kind + (inhaling ? '-inhale' : ''));
        caption.textContent = patient.name + ' · ' + (inhaling ? 'Inspiration' : 'Repos');
        button.textContent = inhaling ? 'Voir le repos' : 'Voir l’inspiration';
        button.onclick = () => show(!inhaling);
      }
      show(false);
      box.append(preview, caption, button);
    });
    record.append(box);
  }

  function audioNotes(game, section) {
    for (const [key, title, story] of [
      ['crawler', 'Véhicule de relevé', 'Le véhicule s’arrête. Les portes s’ouvrent et deux personnes en descendent. Les chenilles et les deux sièges visibles sont une interprétation graphique.'],
      ['tranquillizer', 'Sédation de Decker', 'Dans l’appartement, on entend un bref sifflement. Decker perd connaissance. Le scénario sonore ne décrit pas l’objet. L’étui médical fermé est une interprétation graphique.'],
      ['hood', 'Cagoule', 'Une cagoule masque la vue de Decker pendant le transfert. La toile sombre et ses coutures sont un choix graphique.'],
      ['chair', 'Fauteuil de l’infirmerie', 'Decker est assis et maintenu par des sangles. La forme du siège et la couleur du revêtement sont propres à cette illustration.'],
    ]) {
      const id = 'audio-' + key, entry = pack.decor?.[id];
      if (entry?.mapNoteOnly !== true || entry.continuity !== 'audio_dirk_maggs_optional'
          || !Array.isArray(entry.sceneScope) || !entry.sceneScope.includes(game.room.id)) continue;
      if (key === 'tranquillizer' && (game.room.id !== 's05' || entry.sceneScope.length !== 1)) continue;
      const note = element('details', 'sos-survey sos-audio-note');
      note.dataset.audio = key;
      note.append(element('summary', '', 'Variante audio · ' + title));
      note.addEventListener('toggle', () => {
        if (!note.open || note.querySelector('article')) return;
        const body = element('article', 'sos-machine');
        if (entry.src === 'sprites/decor/' + id + '.png') illustrate(body, 'decor', id);
        body.append(element('p', '', story + ' Source distincte du roman · adaptation audio de Dirk Maggs.'));
        note.append(body);
      });
      section.append(note);
    }
  }

  function hazardCards(game, section) {
    for (const h of game.room.hazards || []) {
      const { phase, remaining } = game.hazardStatus(h);
      const card = element('article', 'sos-hazard');
      card.dataset.hazard = h.id;
      card.dataset.phase = phase;
      illustrate(card, 'equipment', 'hazard-' + phase);
      const details = element('div');
      const delay = remaining ? ' · encore ' + remaining.toFixed(1).replace('.', ',') + ' s' : '';
      details.append(element('h4', '', zones[h.kind] + ' · ' + h.label),
        element('strong', '', bands[phase] + delay));
      if (phase !== 'stopped') {
        const exposed = [game.inHazard(game.p, h) ? 'vous' : null];
        if (game.state.rescue.active) {
          for (const a of game.state.rescue.actors) {
            if (a.room === game.room.id && game.inHazard(a, h)) exposed.push(a.name);
          }
        }
        const occupied = exposed.filter(Boolean).join(', ');
        details.append(element('p', '', (occupied ? 'Dans la zone · ' + occupied + '. ' : '') +
          (h.kind === 'gas' ? 'Le panache sature votre filtre.' :
            'La zone concerne aussi les brancards.')));
        const cycle = element('ol', 'sos-intervals');
        for (const [key, seconds] of [['safe', h.period - h.warning - h.active],
          ['warning', h.warning], ['active', h.active]]) {
          const step = element('li', '', bands[key] + ' · ' + String(seconds).replace('.', ',') + ' s');
          if (phase === key) step.setAttribute('aria-current', 'step');
          cycle.append(step);
        }
        details.append(cycle);
      } else {
        details.append(element('p', '', 'Le cycle de cette installation est interrompu.'));
      }
      card.append(details);
      section.append(card);
    }
  }

  function care(game, patient, record) {
    const state = root.SoSPngRenderer?.chassisState?.(game, patient);
    if (!state) return;
    // Opening the panel releases held inputs. Retain the saved work order
    // as a paused repair, while the world shows the applied brake.
    const paused = state === 'brake' && game.state.repair?.actor === patient.id &&
      game.state.repair.progress > 0 && patient.integrity < 100;
    const captions = { brake: 'Frein serré', idle: 'En attente du groupe', hub: 'En mouvement',
      dock: 'Berceaux verrouillés', service: 'Réparation en cours' };
    const strip = element('div', 'sos-chassis');
    strip.dataset.chassis = state;
    if (paused) strip.dataset.suspended = 'true';
    if (state !== 'idle') illustrate(strip, 'stretchers', paused ? 'service' : state);
    const text = element('div');
    text.append(element('strong', '', (paused ? 'Réparation suspendue' : captions[state]) + ' · ' + Math.ceil(patient.integrity) + ' %'));
    if (game.state.rescue.active && patient.integrity < 100) {
      const repair = game.state.repair;
      const progress = repair.actor === patient.id ? Math.floor(repair.progress / 3 * 100) : 0;
      const guidance = game.p.parts < 1 ? 'Aucun renfort disponible.' :
        game.state.rescue.order !== 'hold' ? 'Donnez l’ordre de halte pour intervenir.' :
        game.repairTarget()?.id !== patient.id ? 'Rapprochez-vous de ce brancard.' :
        'Maintenez la commande de réparation. Un renfort sera consommé à la fin.';
      text.append(element('p', '', (progress ? 'Réparation à ' + progress + ' %. ' : '') + guidance));
    }
    strip.append(text);
    record.append(strip);
  }

  function readiness(game, door, card) {
    if (!game.state.rescue.active) return;
    const checks = element('ul', 'sos-assembly');
    for (const patient of game.state.rescue.actors) {
      const here = patient.room === game.room.id && patient.status === 'following';
      const reachable = here && game.pathTo(patient, door).length > 0;
      const ready = reachable && game.distance(patient, door) <= 420;
      const label = !reachable ? 'Trajet indisponible' : ready ? 'Au seuil' : 'À rapprocher';
      const row = element('li', '', patient.name + ' · ' + label);
      row.dataset.assembled = String(ready);
      checks.append(row);
    }
    card.append(checks);
  }

  function patients(game) {
    const group = content.querySelector('.escortPatients');
    const rescue = game.state.rescue;
    if (!group || group.dataset.patients || !rescue.actors.length || !(rescue.active || rescue.aboard)) return;
    group.dataset.patients = 'ready';
    boardingReport(game, group);
    const records = element('div', 'sos-transfer-patients');
    for (const patient of rescue.actors) {
      const id = patient.id, kind = id === 'adams' ? 'royal' : 'normal';
      const host = pack.stretchers?.[id], parasite = pack.parasites?.[kind];
      if (!host?.faceAnchor || !parasite?.pivot) continue;
      const record = element('article');
      record.dataset.patient = id;
      const caption = game.state.flags.specimens_delivered ? 'Transfert confirmé' : rescue.aboard ? 'Arrimage confirmé'
        : patient.status === 'aboard' ? 'Arrimé' : 'En convoi';
      const title = element('h4', '', patient.name + ' · ' + caption);
      const stack = element('span', 'sos-carrier');
      const layer = element('span', 'sos-parasite');
      const portrait = element('span', 'sos-identity');
      illustrate(portrait, 'characters', id);
      illustrate(stack, 'stretchers', id);
      illustrate(layer, 'parasites', kind);
      // Match the world renderer: natural source pixels, the face anchor
      // and the existing height ratio, exactly once at any display width.
      const ratio = parasite.worldHeight / host.worldHeight * host.crop[3] / parasite.crop[3];
      stack.style.aspectRatio = host.width + '/' + host.height;
      layer.style.width = 100 * parasite.width * ratio / host.width + '%';
      layer.style.left = 100 * (host.faceAnchor[0] - parasite.pivot[0] * ratio) / host.width + '%';
      layer.style.top = 100 * (host.faceAnchor[1] - parasite.pivot[1] * ratio) / host.height + '%';
      stack.append(layer);
      record.append(title, portrait, stack, element('small', '', 'Parasite toujours attaché · ' + (kind === 'royal' ? 'forme royale' : 'forme commune')));
      care(game, patient, record);
      compareBreaths(patient, kind, record);
      records.append(record);
    }
    group.after(records);
  }

  function sensors(game) {
    if (!doc.getElementById('sensorBackWheel') || !game.state.flags.equipped) return;
    const grid = content.querySelector('.sensorGrid');
    if (!grid || grid.dataset.illustrated) return;
    const reports = game.sensorReports();
    for (const card of grid.querySelectorAll('[data-sensor-card]')) {
      const sensor = reports.find(s => s.id === card.dataset.sensorCard);
      if (!sensor) continue;
      const active = sensor.powered && sensor.room && sensor.charge > 0;
      illustrate(card, 'equipment', active ? 'sensor' : 'sensor-off');
    }
    grid.dataset.illustrated = 'ready';
  }

  // A conversation is identified by the campaign's actual speaker, line
  // and room. Story beats, namesakes and inactive cast members never match.
  const contacts = new WeakMap();
  const story = doc.getElementById('story');
  function speaker(game) {
    if (!story?.classList.contains('open')) return null;
    const title = doc.getElementById('storyTitle')?.textContent;
    const line = doc.getElementById('storyText')?.textContent;
    const caption = doc.getElementById('storyKicker')?.textContent;
    return game.castForRoom().find(actor => {
      const profile = root.SoSData.fidelity.characters[actor.id];
      return profile && profile.name === title && caption === 'DIALOGUE ORIGINAL · ' + profile.role &&
        line === game.castLine(actor.id);
    }) || null;
  }
  function selectedContact(game) {
    const actor = contacts.get(game.state);
    if (!actor) return null;
    if (!game.castForRoom().includes(actor) || actor === speaker(game)) {
      contacts.delete(game.state);
      return null;
    }
    return actor;
  }
  function showContacts(game, section) {
    const cast = game.castForRoom();
    if (!cast.length) return;
    const list = element('div', 'sos-contacts');
    list.append(element('h3', '', 'Parler dans cette salle'), element('p', '',
      'Suivez les points dorés puis utilisez la commande d’interaction. Le repère de voyage reprend après la conversation.'));
    const buttons = new Map();
    function refresh() {
      const selected = selectedContact(game);
      for (const [actor, button] of buttons) {
        const name = root.SoSData.fidelity.characters[actor.id].name;
        button.textContent = (selected === actor ? 'Annuler · ' : 'Rejoindre · ') + name;
        button.setAttribute('aria-pressed', String(selected === actor));
      }
    }
    for (const actor of cast) {
      const button = element('button');
      button.type = 'button';
      button.dataset.contact = actor.id;
      button.addEventListener('click', () => {
        if (actor === selectedContact(game)) contacts.delete(game.state);
        else contacts.set(game.state, actor);
        refresh();
      });
      buttons.set(actor, button);
      list.append(button);
    }
    refresh();
    section.append(list);
  }
  function conversation(game) {
    if (!story) return;
    const actor = speaker(game);
    const previous = story.querySelector('.sos-speaker');
    const role = actor?.id;
    const identity = role === 'medic' && game.room.id === 's03' ? 'carlyle-physician' : role;
    const id = identity + '-dialogue';
    if (actor && previous?.dataset.pose === id) return;
    previous?.remove();
    if (!actor) return;
    const entry = pack.characters?.[id];
    if (!entry?.sceneScope?.includes(game.room.id) || entry.speaker !== role) return;
    const image = element('span', 'sos-speaker');
    image.dataset.pose = id;
    illustrate(image, 'characters', id);
    story.querySelector('section').prepend(image);
  }

  // Expose only visited decks. Selecting a room previews the native route.
  // Confirmation is left to the map's own handler.
  function deckPlans(game, section, picker, destinations) {
    const { visited, flags, rescue } = game.state;
    const known = id => visited.includes(id);
    const plans = [
      ['carlyle-section', 'Carlyle', 'Le sas à droite dessert la baie médicale.',
        flags.report_sent ? 'Rapport transmis' : 'Évacuation sanitaire'],
      ['contractual-section', 'Transport sous contrat', 'La baie ambrée, à gauche, donne sur la coursive.',
        known('s38') ? 'Retour à bord' : flags.contract ? 'Contrat accepté' : 'Coursive sous garde'],
      ['shuttle-section', 'Navette', 'La rampe centrale rejoint la soute derrière le poste de pilotage.',
        flags.live_capture ? 'Retour en orbite' : rescue?.aboard ? 'Convoi embarqué' :
          flags.beacon_lit ? 'Balise allumée' : known('s11') ? 'Au sol' : 'En baie'],
      ['hull-section', 'Carène enfouie', 'La coupe suit la déchirure de la coque jusqu’au conduit éclairé.',
        known('s20') ? 'Brèche franchie' : 'Coque repérée'],
      ['audio-kiangya', 'Variante audio · Kiangya', 'Dans cette adaptation audio, le transport porte le nom de Kiangya. Sur cette coupe imaginée, le sas central rejoint la cabine de droite.',
        'Hors campagne · aucun itinéraire'],
    ].filter(([id]) => {
      const art = pack.decor?.[id];
      return art?.mapNoteOnly ? art.sceneScope.includes(game.room.id) : art?.sceneScope.some(known);
    });
    if (!plans.length) return;
    const panel = element('details', 'sos-decks');
    const heading = element('summary', '', 'Plans de bord · coupes et accès');
    const actions = element('div', 'sos-deck-actions');
    const page = element('article');
    page.setAttribute('aria-live', 'polite');
    panel.append(heading, actions, page);
    section.append(panel);

    function action(host, label, fn) {
      const button = element('button', '', label);
      button.type = 'button';
      button.addEventListener('click', fn);
      host.append(button);
      return button;
    }
    function select([key, name, description, status]) {
      const art = pack.decor[key];
      for (const tab of actions.children) tab.setAttribute('aria-pressed', String(tab.dataset.plan === key));
      const figure = element('div', 'sos-cutaway');
      const bar = element('div', 'sos-deck-actions');
      page.replaceChildren(element('h4', '', name + ' · ' + status), figure,
        element('p', '', description + ' Vue interprétée, hors échelle.'));
      if (key === 'carlyle-section' && flags.accident && known('s03')) {
        page.append(element('p', 'sos-medical-handover',
          'Après l’accident, Markowitz et Herschel ont soigné Decker sur le chantier. La médecin de bord a pris le relais.'));
      }
      page.append(bar);
      illustrate(figure, 'decor', key);
      if (art.mapNoteOnly) return;
      let sectionVisible = true;
      const toggle = action(bar, 'Voir l’extérieur', () => {
        sectionVisible = !sectionVisible;
        figure.replaceChildren();
        illustrate(figure, 'decor', sectionVisible ? key : art.deckPlanFor);
        toggle.textContent = sectionVisible ? 'Voir l’extérieur' : 'Voir la coupe';
      });
      for (const id of art.sceneScope.filter(known)) {
        if (!destinations.has(id)) continue;
        const here = id === game.room.id;
        const route = !here && game.routeTo(id);
        const prefix = here ? 'Ici' : route ? 'Trajet' : 'Sans liaison';
        const button = action(bar, prefix + ' · ' + destinations.get(id), () => {
          picker.value = id;
          picker.dispatchEvent(new root.Event('change', { bubbles: true }));
          picker.focus();
        });
        button.dataset.destination = id;
        button.disabled = !route;
      }
    }
    panel.addEventListener('toggle', () => {
      if (!panel.open || actions.childElementCount) return;
      for (const plan of plans) action(actions, plan[1], () => select(plan)).dataset.plan = plan[0];
      select(plans.find(([id]) => pack.decor[id].sceneScope.includes(game.room.id)) || plans[0]);
    });
  }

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

  // Only the room plan uses world coordinates. A preview is owned by this
  // paused panel, never by the save or the companion's orders on the floor.
  function localPassages(game, picker, destinations, submit) {
    const plan = content.querySelector('.roomPlan');
    if (!plan) return;
    const wrap = plan.closest('.mapWrap');
    // Door names sit above their markers. Leave the opposite side free
    // for the player tag when both markers are close to the same threshold.
    const player = plan.querySelector(':scope > text:last-child');
    if (player?.textContent === 'DECKER') player.setAttribute('y', 80 + game.zFor(game.p)*480 + 60);
    // A centred name on the first or last few units of the plan is clipped
    // by the SVG viewport. Anchor those names towards the inside of the room.
    for (const text of plan.querySelectorAll(':scope > circle[r="20"] + text')) {
      const x = Number(text.getAttribute('x'));
      if (x < game.room.width / 4) text.setAttribute('text-anchor', 'start');
      if (x > game.room.width * .75) text.setAttribute('text-anchor', 'end');
      text.setAttribute('y', Number(text.previousElementSibling.getAttribute('cy')) - 52);
    }
    const group = element('section', 'sos-local');
    group.setAttribute('aria-label', 'Trajets dans cette salle');
    const controls = element('div', 'sos-local-choices');
    const detail = element('div', 'sos-local-detail');
    detail.setAttribute('role', 'status');
    detail.setAttribute('aria-atomic', 'true');
    const action = element('button', 'sos-local-action');
    action.type = 'button';
    const choices = new Map();
    const layer = doc.createElementNS(plan.namespaceURI, 'g');
    layer.setAttribute('pointer-events', 'none');
    layer.setAttribute('aria-hidden', 'true');
    plan.append(layer);
    wrap.after(group);
    group.append(controls, detail, action);
    const y = point => 80 + game.zFor(point) * 480;
    function draw(tag, attrs) {
      const node = doc.createElementNS(plan.namespaceURI, tag);
      for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
      layer.append(node);
    }

    function preview(door) {
      const label = destinations.get(door.to);
      const access = game.doorStatus(door);
      const barrier = game.routeBarrier([door]);
      const points = barrier ? [] : game.pathTo(game.p, door);
      const status = barrier ? 'blocked' : !points.length ? 'unreachable' : access.open ? 'open' : 'locked';
      group.dataset.status = status;
      group.dataset.exit = door.id;
      for (const [candidate,button] of choices) button.setAttribute('aria-pressed', String(candidate === door));
      layer.replaceChildren();
      const color = status === 'open' ? '#88ecd8' : '#ffc381';
      // A conditional exit may still be approached. Never draw a straight
      // shortcut through a closed partition if the pathfinder cannot get there.
      if (points.length) {
        const path = [game.p,...points].map(p => p.x + ',' + y(p)).join(' ');
        draw('polyline', {points:path, fill:'none', stroke:color, 'stroke-width':3,
          'stroke-dasharray':'7 5', 'stroke-linecap':'round', 'vector-effect':'non-scaling-stroke'});
      }
      draw('circle', {cx:door.x, cy:y(door), r:36, fill:'none', stroke:color,
        'stroke-width':3, 'vector-effect':'non-scaling-stroke'});
      const notes = [];
      if (barrier) notes.push('Passage bloqué · ' + barrier.label);
      else if (!points.length) notes.push('Aucun chemin praticable jusqu’au seuil.');
      else if (access.open) notes.push('Accès ouvert');
      if (!access.open) notes.push(access.reason);
      const target = root.SoSCore.ROOMS[door.to];
      if (!target.doors.some(d => d.pair === door.pair)) notes.push('Aller simple');
      detail.replaceChildren(element('strong', '', label), element('span', '', notes.join(' · ')));
      const marked = game.state.waypoint === door.to;
      action.textContent = marked ? 'Effacer le repère' : 'Marquer ce passage';
      action.disabled = !marked && status !== 'open';
      action.onclick = () => {
        if (marked) doc.getElementById('clearRoute').click();
        else {
          picker.value = door.to;
          if (picker.value === door.to) submit.click();
        }
        // The native handler replaces the panel. Keep keyboard focus on
        // the same exit and allow an immediate undo, even after clearing.
        if (!group.isConnected) {
          showExits(game);
          const exits = content.querySelectorAll('[data-local-exit]');
          const replacement = [...exits].find(b => b.dataset.localExit === door.id);
          replacement?.click();
          // The native panel first queues focus on its close button.
          const undo = content.querySelector('.sos-local-action');
          root.setTimeout(() => {
            if (undo?.isConnected && panel.classList.contains('open')) undo.focus();
          }, 0);
        }
      };
      // Reveal the chosen threshold on narrow, horizontally scrolling plans.
      const bounds = plan.getBoundingClientRect();
      wrap.scrollLeft = door.x / game.room.width * bounds.width - wrap.clientWidth / 2;
    }
    const doors = [...game.room.doors].filter(d => destinations.has(d.to)).sort((a,b) => a.x - b.x);
    if (!doors.length) { group.remove(); layer.remove(); return; }
    for (const door of doors) {
      const button = element('button', '', accessNames[door.portal.type] + ' ' + faces[door.portal.mount]);
      button.type = 'button';
      button.dataset.localExit = door.id;
      button.setAttribute('aria-label', button.textContent + ' · ' + destinations.get(door.to));
      button.addEventListener('click', () => preview(door));
      choices.set(door, button);
      controls.append(button);
    }
    const next = game.routeTo()?.[0];
    preview(doors.find(d => d.to === game.state.waypoint) || doors.find(d => d.id === next?.id) || doors[0]);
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
    localPassages(game, picker, destinations, submit);
    previewRoute(game, picker, destinations);
    shortcuts(game, picker, destinations);
    deckPlans(game, section, picker, destinations);
    machineCards(game, section);
    audioNotes(game, section);
    hazardCards(game, section);
    showContacts(game, section);
    crossingLog(game, section);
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
      readiness(game, door, card);
      passageCard(game, door, target, back, card);
      list.append(card);
    }
    section.append(list);
    content.append(section);
  }

  function decorate(game) {
    conversation(game);
    incidentStory(game);
    if (!panel.classList.contains('open')) return;
    showExits(game);
    personnel(game);
    patients(game);
    sensors(game);
    const values = describe(game);
    if (!values) return;
    const kit = doc.getElementById('useKit'), filter = doc.getElementById('useFilter');
    if (kit && filter && content.contains(kit) && content.contains(filter)) {
      fieldPanel(game, kit, filter);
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
        if (game.state.flags.equipped) {
          const card = element('article', 'sos-tool');
          card.dataset.stock = 'decoys';
          card.dataset.available = String(game.p.decoys > 0);
          if (game.p.decoys > 0) illustrate(card, 'equipment', 'decoy');
          card.append(element('h4', '', 'Leurres'), element('p', 'sos-tool-status',
            game.p.decoys > 0 ? 'En réserve · ' + game.p.decoys : 'Réserve vide'));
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
  root.SoSEquipmentArt = Object.freeze({ version: 1, describe, decorate, speaker, selectedContact, selectedMachine });
})(globalThis);
