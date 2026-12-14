import { SFX_PASS19, normalizePoolsPass19 } from './nacre-pools-pass19.js';
import { CALLS_PASS18, CROSSINGS_PASS18, LENSES_PASS18, driftPass18, normalizeWatchPass18, previewWatchPass18,
  replayWatchPass18, watchLockPass18, watchStepPass18 } from './nacre-lighthouse-pass18.js';

export const ART_PASS18 = Object.freeze({
  lighthouse: '/assets/abyss/pass18/lighthouse.png',
  channel: '/assets/abyss/pass18/channel.png',
  pier: '/assets/abyss/pass18/pier.png',
  lifeboat: '/assets/abyss/pass18/lifeboat.png'
});

const W = 960, H = 400, cream = '#fff2cd', gold = '#ffcb73', green = '#86ffdc';
const lensX = i => 494 + i * 167;
const signalX = i => 338 + i * 83;
const signalY = i => 294 + i * 13;
const xAt = column => 72 + column * 102;
const yAt = row => 208 + row * 40;
const signalName = i => ['I','II','III'][i];
const arrows = { U: '↑', F: '→', D: '↓' };
const waterKeys = { ArrowUp: 'U', ArrowDown: 'D', ArrowRight: 'F', z: 'U', w: 'U', d: 'F', s: 'D' };

// Draw the original panoramas and the complete hull PNG. No precomposited
// lighting or poses. Every wake, bearing, ripple and mooring follows play.
function draw(canvas, cache, run, time, previous, ratio) {
  const ctx = canvas.getContext('2d');
  const { phase, landed } = run;
  const backdrop = ['lens','signal'].includes(phase) ? 'lighthouse' : phase === 'channel' ? 'channel' : 'pier';
  const loaded = name => cache[name]?.naturalWidth > 0;
  canvas.dataset.scene = backdrop;
  const ready = Object.keys(ART_PASS18).every(loaded);
  canvas.dataset.art = ready ? 'ready' : 'loading';
  const box = (x,y,w,h,c) => { ctx.fillStyle = c; ctx.fillRect(x,y,w,h); };
  const circle = (x,y,r,c,line=0) => {
    ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI);
    if (line) { ctx.lineWidth = line; ctx.strokeStyle = c; ctx.stroke(); }
    else { ctx.fillStyle = c; ctx.fill(); }
  };
  const segment = (x,y,u,v,c,width=2) => {
    ctx.strokeStyle = c; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(u,v); ctx.stroke();
  };
  const label = (value,x,y,c=cream,size=22) => {
    ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + size + 'px ui-monospace, monospace';
    ctx.fillText(value,x,y);
  };
  const glow = (x,y,r,c) => {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c); g.addColorStop(1,'transparent');
    circle(x,y,r,g);
  };
  const tween = prop => {
    if (previous?.phase !== phase || previous.landed !== landed) return run[prop];
    return previous[prop] + (run[prop] - previous[prop]) * ratio;
  };
  function boat(x,y,width,i,active=false) {
    const a = time * 2.15 + x / 119 + i;
    const angle = time ? .022 * Math.cos(a) : 0;
    const lift = time ? 2 * Math.sin(a) : 0;
    const h = width * .4;
    ctx.save(); ctx.translate(x,y + lift); ctx.rotate(angle);
    if (active) {
      for (let p=0;p<10;p++) {
        const behind = ((time * 80 + p * 7) % 70) * width / 150;
        const start = -width*.43 - behind;
        const yy = -h*.09 + Math.sin(p + a) * 3;
        segment(start,yy,start+4+p,yy-.7,'#cdf7f898',1.6);
      }
    }
    if (loaded('lifeboat')) ctx.drawImage(cache.lifeboat,-width/2,-h,width,h);
    else { box(-width/2,-h/2,width,h/2,'#da6337'); box(-width/4,-h*.8,width/2,h*.4,cream); }
    glow(width*.043,-h*.87,10 + width*.03,'#ffa018bc');
    for (let k=0;k<5;k++) {
      const offset = width * .37 * Math.sin(a + k*9);
      segment(offset-width*.14,k*2,offset+width*.12,k*2,'#f88d463e',1.8);
    }
    ctx.restore();
  }
  box(0,0,W,H,'#03212d');
  if (loaded(backdrop)) ctx.drawImage(cache[backdrop],0,0,W,H);
  if (backdrop !== 'pier' && time) {
    // Slanted rain and ellipses expand independently across the water.
    ctx.beginPath();
    for (let i=0;i<100;i++) {
      const top = ((time * (210 + i%7*19) + i*41.7) % 441) - 21;
      const x = (i * 132.5) % 1090 - top * .29;
      ctx.moveTo(x,top); ctx.lineTo(x-4,top+15);
    }
    ctx.lineWidth = 1; ctx.strokeStyle = '#adf0ff40'; ctx.stroke();
    for (let i=0;i<19;i++) {
      const a = (time * 1.3 + i * .23) % 1;
      ctx.beginPath(); ctx.ellipse(i*163%960,270+i*29%124,2+8*a,.5+2*a,0,0,Math.PI*2);
      ctx.strokeStyle = 'rgba(173,240,255,' + (.5-.5*a) + ')'; ctx.stroke();
    }
  }
  if (phase === 'lens') {
    for (let i=0;i<3;i++) {
      const x = lensX(i), y = 187;
      const color = run.dials[i] === LENSES_PASS18[i] ? green : gold;
      circle(x,y,76,'#06161de0'); circle(x,y,73,'#629093',2);
      circle(x,y,47,'#314a4b',2);
      const point = (step,radius) => [x + radius * Math.sin(step*Math.PI/3), y - radius * Math.cos(step*Math.PI/3)];
      for (let p=0;p<6;p++) segment(...point(p,51), ...point(p,64),p===LENSES_PASS18[i]?green:'#91a3a2',p===LENSES_PASS18[i]?7:2);
      const from = previous?.phase === 'lens' ? previous.dials[i] : run.dials[i];
      const turn = (run.dials[i] - from + 9) % 6 - 3;
      circle(...point(from + ratio * turn,45),7,color);
      label(run.dials[i],x,y,color,40);
      box(x-55,279,110,42,'#051c23db'); label('ABC'[i]+' → '+LENSES_PASS18[i],x,300,cream,26);
    }
  } else if (phase === 'signal') {
    const u = signalX(tween('beam')), v = signalY(tween('beam')) - 13;
    const g = ctx.createLinearGradient(188,87,u,v);
    g.addColorStop(0,'#fff4c5df'); g.addColorStop(1,'#ffeb9b32');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(188,81);
    ctx.lineTo(u+69,v-35); ctx.lineTo(u-45,v+32); ctx.lineTo(188,94); ctx.fill();
    glow(188,87,78,'#fff4ae'); circle(188,87,8,cream);
    glow(u,v,80,'#ffeb8a85');
    for (let i=0;i<7;i++) {
      const x = signalX(i), y = signalY(i);
      const slot = CALLS_PASS18.indexOf(i);
      if (slot >= 0) {
        const done = run.found.includes(slot);
        boat(x,y,101+9*slot,slot);
        circle(x,y-69,21,'#021820de');
        label(done ? '✓' : signalName(slot),x,y-68,done?green:gold,21);
      }
      circle(x,y+11,run.beam===i?6:3,run.beam===i?gold:'#c4e7ed');
    }
  } else if (phase === 'channel') {
    const chart = CROSSINGS_PASS18[landed];
    const bx = xAt(tween('column')), by = yAt(tween('row'));
    for (let j=0;j<5;j++) {
      const y = yAt(j);
      segment(22,y,937,y,'#98dfed42',1);
      for (let col=1;col<=8;col++) {
        const x = xAt(col), tile = chart.rows[j][col];
        if (tile === '#') {
          circle(x,y,16,'#351810ca');
          segment(x-8,y-8,x+8,y+8,'#ff9773',4); segment(x+8,y-8,x-8,y+8,'#ff9773',4);
        } else if (tile === '*' && !run.records.includes(landed)) {
          glow(x,y,26,'#efb756bb'); label('◆',x,y,gold,31);
        } else if (col === 8) {
          circle(x,y,18,'#092e2c'); circle(x,y,18,green,2); label('⚑',x,y,green,21);
        } else circle(x,y,3,'#a8c8ca');
      }
    }
    for (const op of ['U','F','D']) {
      const p = previewWatchPass18(run,op);
      if (p.error) continue;
      const x = xAt(p.next.column), y = yAt(p.next.row);
      segment(bx,by,x,y,'#9befcd99',2); circle(x,y,17,'#002d2a'); circle(x,y,17,green,2);
      label(arrows[op],x,y,green,25);
      if (p.next.records.length > run.records.length) label('◆',x+28,y,gold,25);
      if (p.next.column === 8) label('⚑',x+34,y,green,23);
    }
    boat(bx,by+15,97,landed,true);
  } else {
    const pier = phase === 'pier';
    for (let i=0;i<landed;i++) {
      const x = 832 - i*197, y = 219 + i*6;
      boat(x,y,146,i); segment(x+56,y-16,x+87,y-30,cream,1);
    }
    if (pier) {
      const length = CROSSINGS_PASS18[landed].length;
      const x = 738 - tween('left') * 590 / length;
      for (let k=0;k<=length;k++) {
        const x = 738 - k*590/length;
        segment(x,361,x,k%3 ? 369 : 375,run.left === k ? gold : '#b4c5ba',2);
      }
      segment(738,351,738,379,green,4);
      box(878,304,82,57,'#0b2930'); box(875,290,85,14,'#b88151');
      box(890,271,16,31,'#173b3e'); box(884,268,28,7,gold);
      boat(x,342,268,landed,run.speed>0 && run.left>0);
      if (!run.left) segment(830,308,900,275,cream,3);
    } else {
      for (let i=0;i<3;i++) {
        const x = 832 - i*197;
        glow(x,277,36,'#103633b0'); label('✓',x,277,green,34);
      }
    }
  }
}

function openWatch(options, trigger) {
  const { getSave, owner, canAct, commit, refresh, music, restore, make, button, t, lang } = options;
  const timeline = owner();
  if (!canAct(timeline) || watchLockPass18(getSave(),lang) || document.querySelector('dialog[open]')) return;
  const state = () => normalizeWatchPass18(getSave().nacreWatchPass18);
  let watch = state(), run = replayWatchPass18(watch.trace);
  let previous, changed = 0, request = 0, last = -100, finished = false;
  const reduced = getSave().settings?.reducedMotion === true || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const modal = make('dialog','', 'width:min(956px,96vw);max-width:96vw;max-height:96dvh;box-sizing:border-box;overflow:auto;' +
    'overscroll-behavior:contain;padding:clamp(10px,1.7vw,21px);border:1px solid #427780;border-radius:9px;' +
    'color:#f1f5ee;font:inherit;line-height:1.4;background:#061a21;box-shadow:0 0 0 110vmax #010f17d9');
  modal.dataset.frontPass13 = 'nacre-lighthouse'; modal.setAttribute('aria-labelledby','nacre-watch-title');
  const top = make('div','','display:flex;align-items:center;gap:10px;margin:0 0 10px');
  const title = make('div','','flex:1');
  title.append(make('div', t('NACRE-7   /   SOUS-RÉCIF','NACRE-7   /   SOUS-RÉCIF'),
    'font:600 12px/1.6 monospace;letter-spacing:.13em;color:#89d7d2'));
  const heading = make('strong','','display:block;font-size:clamp(18px,2.4vw,25px);line-height:1.35;color:#f4fff8');
  heading.id = 'nacre-watch-title';
  title.append(heading);
  const close = button(t('Fermer','Close'), () => modal.close());
  close.style.flexShrink = '0'; close.dataset.watchClose = '';
  top.append(title,close);
  const canvas = make('canvas','', 'display:block;width:100%;height:auto;border-radius:6px;touch-action:manipulation');
  canvas.width = W; canvas.height = H; canvas.tabIndex = -1;
  const counters = make('div','','display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;' +
    'font:600 clamp(12px,1.45vw,15px)/1.5 monospace;color:#a3e2d8;gap:2px 12px;padding:10px 0;border-bottom:1px solid #22484e');
  const status = make('div','','margin:10px 0');
  status.setAttribute('role','status');
  const goal = make('div','','color:#ffdc98;font-weight:650;font-size:clamp(15px,1.6vw,18px)');
  const story = make('p','','margin:5px 0;color:#d3e7e9;font-size:clamp(14px,1.5vw,16px)');
  const error = make('div','','color:#ffbe9d;font-weight:600');
  status.append(goal,story,error);
  const actions = make('div','','display:flex;align-items:stretch;gap:6px;flex-wrap:wrap');
  const footer = make('div','','display:flex;align-items:center;gap:9px;margin-top:10px');
  const help = make('small','','flex:1;color:#a3bdc3;font-size:13px');
  const undo = button(t('R · Annuler','R · Undo'), () => act('R'));
  undo.dataset.watchMove = 'R'; undo.style.cssText += ';flex-shrink:0;font-size:13px;padding:6px 10px';
  footer.append(help,undo);
  modal.append(top,canvas,counters,status,actions,footer);
  const cache = {};
  const messages = {
    reef: t('Récif sur la trajectoire. Suivez les flèches vertes ou attendez la renverse.', 'Reef ahead. Follow a green arrow or wait for the tide.'),
    slack: t('Eau calme. Avancez sans attendre.', 'Slack water. Move on without waiting.'),
    fast: t('Freinez. À cette vitesse, le canot dépasserait le quai.', 'Brake. At this speed you would overshoot the pier.'),
    motor: t('La vitesse doit rester entre 0 et 4. Accélérez pour repartir.', 'Keep speed between 0 and 4. Accelerate to get moving.'),
    signal: t('Visez un canot encore sans réponse.', 'Aim at a boat that has not replied yet.'),
    power: t('Les trois repères doivent être alignés avant la mise sous tension.', 'Align all three marks before powering up.'),
    distance: t('Rapprochez-vous du quai avant de lancer l’amarre.', 'Get closer before throwing the line.'),
    tie: t('Le canot est à quai. Amarrez-le.', 'The boat has reached the pier. Tie up.'),
    limit: t('Journal plein. Annulez des manœuvres avec R.', 'Log full. Undo manoeuvres with R.'),
    storage: t('Écriture impossible. Manœuvre annulée.', 'Could not save. Move cancelled.'),
    locked: t('La situation à bord a changé. Revenez au commandement.', 'The situation changed. Return to command.'),
    stale: t('Reprise plus récente disponible. Fermez puis rouvrez le phare.', 'Newer progress exists. Close and reopen the lighthouse.')
  };
  function show() {
    const active = document.activeElement?.dataset?.watchMove;
    const { phase, landed, records, left, speed } = run;
    const stage = finished ? 'end' : phase;
    Object.assign(modal.dataset, { watchStage:stage, landed:String(landed), revision:String(watch.revision) });
    counters.replaceChildren(); actions.replaceChildren();
    error.textContent = '';
    const count = value => counters.append(make('span',value));
    const action = (op,label,primary=false) => {
      const el = button(label,() => act(op));
      el.dataset.watchMove = op;
      el.style.cssText += ';flex:1 1 86px;min-width:0;padding:10px 6px;touch-action:manipulation;' +
        'font-size:clamp(13px,1.55vw,16px);border-radius:5px;font-weight:650;' +
        (primary ? 'background:#9ae8ce;color:#08282b;border:1px solid #9ae8ce'
          : 'background:#11333b;color:#eafbfa;border:1px solid #43848a');
      actions.append(el);
    };
    undo.disabled = finished || !watch.trace;
    undo.hidden = finished;
    count(t('À quai ','Berthed ') + landed + '/3');
    count(t('Bouées ','Buoys ') + records.length + '/3');
    if (stage === 'lens') {
      heading.textContent = t('Le phare de Sous-Récif','Sous-Récif lighthouse');
      count('A · B · C    ' + run.dials.join(' '));
      goal.textContent = t('Alignez les contacts sur 0 · 1 · 5 puis rallumez le phare.', 'Align the contacts to 0 · 1 · 5 and relight the beacon.');
      story.textContent = t('Rook — Trois canots dérivent au large. La pluie a noyé le tableau. Chaque roue avance d’un cran et fait reculer la suivante. C entraîne A.',
        'Rook — Three boats adrift. Rain flooded the switchboard. Each wheel advances one step and turns the next back one. C drives A.');
      for (let i=0;i<3;i++) action('ABC'[i],'ABC'[i]+'   ↻   '+run.dials[i]);
      action('E',t('E · Allumer','E · Light'),true);
      help.textContent = t('Touchez une roue ou tapez A, B ou C. Après 5, elle revient à 0.', 'Tap a wheel or press A, B or C. After 5 it goes back to 0.');
    } else if (stage === 'signal') {
      heading.textContent = t('Appels dans la pluie','Calls in the rain');
      count(t('Signaux ','Signals ') + run.found.length + '/3');
      const ship = CALLS_PASS18.indexOf(run.beam);
      goal.textContent = t('Orientez le faisceau vers chaque canot et signalez la passe.', 'Aim the beam at each boat and signal the pass.');
      story.textContent = (ship < 0 ? t('Aucune coque dans le faisceau.', 'No hull in the beam.') :
        t('Canot ', 'Boat ') + signalName(ship) + (run.found.includes(ship) ? t(' · Signal reçu.', ' · Signal received.') : t(' · En attente du signal.', ' · Waiting for signal.')));
      action('U',t('← Gauche','← Left')); action('D',t('Droite →','Right →')); action('E',t('E · Signaler','E · Signal'),true);
      help.textContent = t('Flèches gauche et droite pour balayer les sept secteurs. E pour appeler.', 'Use left and right arrows to sweep the seven sectors. Press E to hail.');
    } else if (stage === 'channel') {
      const flow = driftPass18(run);
      const headingFor = n => n < 0 ? t('vers le haut ↑','up ↑') : n > 0 ? t('vers le bas ↓','down ↓') : t('nul','slack');
      heading.textContent = t('La passe · Canot ','The pass · Boat ') + signalName(landed);
      count(t('Courant ','Current ') + headingFor(flow));
      goal.textContent = t('Rejoignez le fanion vert en évitant les récifs ×.', 'Reach the green flag and avoid the reefs ×.');
      const arrival = Object.keys(arrows).map(op => {
        const p = previewWatchPass18(run,op);
        return p.error ? '' : arrows[op] + ' ' + (p.next.row + 1);
      }).filter(Boolean);
      story.textContent = t('Ligne ', 'Lane ') + (run.row+1) + '/5 · ' +
        (arrival.length ? t('Commandes vers les lignes libres ', 'Helm to open lanes ') + arrival.join('   ·   ') :
          t('Attendez la renverse ou revenez d’un tour.', 'Wait for a change in tide or undo one turn.'));
      action('U',t('↑ Haut','↑ Up')); action('F',t('→ Droit','→ Ahead')); action('D',t('↓ Bas','↓ Down')); action('W',t('T · Attendre','T · Wait'));
      help.textContent = t('La dérive s’ajoute à la barre. T inverse le courant. Touchez une flèche verte ou utilisez le clavier. ◆ Bouée de relevé facultative.',
        'Drift adds to steering. T reverses the current. Tap a green arrow or use the keyboard. ◆ Optional tide recorder.');
    } else if (stage === 'pier') {
      heading.textContent = t('Le ponton · Canot ','The pier · Boat ') + signalName(landed);
      count(t('Reste ','Left ') + left + t(' m · Vitesse ', ' m · Speed ') + speed);
      goal.textContent = left ? t('Arrivez à 1 m par tour pour pouvoir vous amarrer.', 'Reach the pier at 1 m per turn so you can tie up.')
        : t('Lancez l’amarre au quai.', 'Throw the line onto the pier.');
      story.textContent = [t('« Les feux du port sont revenus. On vous voit ! »','“Harbour lights back on. We see you!”'),
        t('« On a perdu le compas dans la houle. Guidez-nous. »', '“Lost the compass in the swell. Guide us in.”'),
        t('« Le dernier filet est derrière nous. On rentre. »', '“The last net is behind us. Coming home.”')][landed];
      if (left) {
        action('U',t('↑ Accélérer','↑ Throttle')); action('F',t('→ Maintenir','→ Coast')); action('D',t('↓ Freiner','↓ Brake'));
      } else action('E',t('E · Amarrer','E · Tie up'),true);
      help.textContent = t('Chaque tour, modifiez la vitesse de 1 ou gardez-la. Le canot parcourt ensuite cette distance en mètres.',
        'Each turn, change speed by 1 or keep it steady. The boat then travels that many metres.');
    } else {
      heading.textContent = t('Trois canots à quai','Three boats alongside');
      count(t('Relève du matin','Morning watch'));
      const prior = watch.report;
      goal.textContent = prior ? prior.choice === 'harbour' ? t('La réserve alimente le phare.', 'The reserve powers the beacon.')
        : t('La réserve a rejoint le Tantalus.', 'The reserve is aboard the Tantalus.')
        : t('Où envoyer la réserve du dernier canot ?', 'Where should the last boat’s reserve go?');
      story.textContent = prior ? t('Rook — Je vois les trois feux au ponton. Le bilan du premier sauvetage est conservé.',
        'Rook — Three lights on the pontoon. The first rescue report stands.') :
        t('Rook — Tous les passagers sont à l’abri. Les relevés des bouées rapportent ', 'Rook — Everyone is sheltered. Buoy readings earn ') +
        records.length + t(' en recherche.', ' research.');
      if (!prior) {
        action('harbour',t('Phare · +6 stabilité', 'Beacon · +6 stability'),true);
        action('ship',t('Tantalus · +4 carburant','Tantalus · +4 fuel'));
      } else if (!finished) action('return',t('Clore la relève','End watch'),true);
      help.textContent = finished ? t('Bilan enregistré. Fermez pour revenir au commandement.', 'Report saved. Close to return to command.')
        : t('Effet unique dans la limite des plafonds. Les opérations de terrain restent distinctes.',
          'One-time effect up to the cap. Field operations remain separate.');
    }
    canvas.setAttribute('aria-label', [heading.textContent,goal.textContent,story.textContent].join(' '));
    if (active && active !== 'R') (actions.querySelector('[data-watch-move="'+active+'"]') || canvas).focus({ preventScroll:true });
  }
  function paint(now) {
    const ratio = reduced ? 1 : Math.min(1, Math.max(0,(now-changed)/390));
    const smooth = ratio * ratio * (3 - 2*ratio);
    draw(canvas,cache,run,reduced?0:now/1000,previous,smooth);
    last = now;
  }
  function frame(now) {
    if (!modal.open || !modal.isConnected) return;
    if (!document.hidden && now-last > 32) paint(now);
    request = requestAnimationFrame(frame);
  }
  function act(op) {
    if (!modal.open || finished) return;
    if (!canAct(timeline)) { error.textContent = messages.stale; return; }
    const result = watchStepPass18(getSave(),watch.revision,op);
    if (!result.patch) { error.textContent = messages[result.error] || ''; return; }
    if (!commit(result.patch)) { error.textContent = messages.storage; return; }
    if (!normalizePoolsPass19(getSave().nacrePoolsPass19).quiet) {
      const cue = op === "R" ? "undo" : run.phase === "file" ? "filed" : run.phase === "lens" ? "bell" :
        run.phase === "signal" ? "contact" : run.phase === "channel" ? "pump" : op === "E" ? "landed" : "throttle";
      options.sfx?.(SFX_PASS19[cue]);
    }
    watch = result.patch.nacreWatchPass18;
    previous = run; changed = performance.now();
    finished = run.phase === 'file' && op !== 'R';
    if (!finished) run = replayWatchPass18(watch.trace);
    show(); paint(changed);
  }
  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    const x = W*(event.clientX-rect.left)/rect.width, y = H*(event.clientY-rect.top)/rect.height;
    if (run.phase === 'lens') {
      for (let i=0;i<3;i++) if (Math.hypot(x-lensX(i),y-187)<83) return act('ABC'[i]);
    }
    if (run.phase === 'channel' && Math.abs(x-xAt(run.column+1))<45) {
      for (const op of Object.keys(arrows)) {
        const p = previewWatchPass18(run,op);
        if (!p.error && Math.abs(y-yAt(p.next.row))<=20) return act(op);
      }
    }
  });
  modal.addEventListener('keydown',event => {
    event.stopPropagation();
    if (event.ctrlKey || event.altKey || event.metaKey || finished) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const controls = run.phase === 'lens' ? {a:'A',b:'B',c:'C'} :
      run.phase === 'signal' ? { ArrowLeft:'U', ArrowRight:'D', q:'U', a:'U', d:'D' } :
      run.phase === 'channel' ? { ...waterKeys, t:'W' } : run.phase === 'pier' ? waterKeys : {};
    const op = key === 'r' ? 'R' : key === 'e' ? 'E' : controls[key];
    if (typeof op === 'string') { event.preventDefault(); if (!event.repeat) act(op); }
  });
  modal.addEventListener('keyup',event => event.stopPropagation());
  modal.addEventListener('close',() => {
    cancelAnimationFrame(request); modal.remove();
    for (const img of Object.values(cache)) img.onload = img.onerror = null;
    if (!canAct(timeline)) return;
    restore(); refresh();
    (document.querySelector('[data-watch-open]') || trigger).focus({ preventScroll:true });
  }, { once:true });
  document.body.append(modal); modal.showModal(); show(); canvas.focus({ preventScroll:true });
  music('deep');
  for (const [key,path] of Object.entries(ART_PASS18)) {
    const img = cache[key] = new Image();
    img.onload = () => { if (modal.open) paint(performance.now()); };
    img.onerror = () => { canvas.dataset.missing = key; };
    img.src = path;
  }
  paint(performance.now());
  if (!reduced) request = requestAnimationFrame(frame);
}

export function mountWatchPass18(options) {
  const { getSave, panel, button, make, t, lang } = options;
  const s = normalizeWatchPass18(getSave().nacreWatchPass18);
  const lock = watchLockPass18(getSave(),lang);
  const action = s.trace ? t('Reprendre','Resume') : s.report ? t('Rejouer','Replay') : t('Guider les canots','Guide the boats');
  const trigger = button(t('Le phare de Sous-Récif · ','Sous-Récif lighthouse · ') + action,() => openWatch(options, trigger));
  trigger.dataset.watchOpen = ''; trigger.disabled = !!lock;
  trigger.style.cssText += ';width:100%;margin-top:10px';
  panel.append(trigger);
  const detail = (s.report ? t('Sauvetage terminé. Rejouer conserve le premier bilan.', 'Rescue complete. Replay keeps the first report.')
    : t('Rétablissez le phare, traversez la passe et amarrez trois canots.', 'Restore the beacon, cross the pass and moor three boats.'));
  panel.append(make('p',lock || detail,'color:#b1c6ba'));
}
