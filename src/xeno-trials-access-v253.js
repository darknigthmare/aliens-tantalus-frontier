import { XENO_TRIALS_ATTACKS_V96 as attacks, XENO_TRIALS_STEP_V96 as tickSeconds } from './xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_AIR_DIVE_V252 } from './xeno-trials-air-combat-v252.js';
import { getXenoTrialsTouchZonesV233 } from './xeno-trials-exhibition-presentation-v233.js';
import { createXenoTrialsGamepadV186 } from './xeno-trials-gamepad-v186.js';

export const XENO_TRIALS_ACCESS_KEY_V253 = 'atf:xeno-trials:controls:v253';
export const DEFAULT_XENO_ACCESS_V253 = Object.freeze({ schema:253,layout:'zones',warnings:'standard',calm:false,
  slots:Object.freeze(Array.from({length:16},(_,i)=>i)) });

export function normalizeXenoAccessV253(value) {
  if (!value || value.schema !== 253 || Object.keys(value).length !== 5
    || !['zones','buttons','large'].includes(value.layout) || !['standard','contrast','off'].includes(value.warnings)
    || typeof value.calm !== 'boolean' || !Array.isArray(value.slots) || value.slots.length !== 16
    || new Set(value.slots).size !== 16 || !Array.from(value.slots).every(i=>Number.isInteger(i)&&i>=0&&i<16)) return null;
  return Object.freeze({schema:253,layout:value.layout,warnings:value.warnings,calm:value.calm,slots:Object.freeze([...value.slots])});
}
export function loadXenoAccessV253(storage) {
  try {
    const raw = storage.getItem(XENO_TRIALS_ACCESS_KEY_V253);
    if (raw && raw.length <= 512) return normalizeXenoAccessV253(JSON.parse(raw)) || DEFAULT_XENO_ACCESS_V253;
  } catch {}
  return DEFAULT_XENO_ACCESS_V253;
}
export function saveXenoAccessV253(storage,value) {
  const profile = normalizeXenoAccessV253(value);
  if (!profile) return null;
  try {
    storage.setItem(XENO_TRIALS_ACCESS_KEY_V253,JSON.stringify(profile));
    return { profile,saved:true };
  } catch { return { profile,saved:false }; }
}

// Permute the actual team map. Tag and assist follow their slots without
// destroying the operation interaction or silently losing the second special.
export function xenoTouchMapV253(config, zones, profile) {
  const base = getXenoTrialsTouchZonesV233(config,zones);
  return profile.slots.map(slot=>base[slot]);
}

/** A finger may drift over a shared edge by up to 7 CSS pixels. Leaving the
 * canvas always releases the old action instead of clamping to an edge key. */
export function xenoTouchCellV253(bounds,x,y,previous) {
  const {left,top,width,height} = bounds;
  const dx = x-left, dy = y-top;
  if (!(width>0 && height>0 && dx>=0 && dy>=0 && dx<width && dy<height)) return null;
  const w = width/4, h = height/4;
  if (Number.isInteger(previous)) {
    const cx = (previous%4 + .5)*w, cy = (Math.floor(previous/4)+.5)*h;
    if (Math.abs(dx-cx) < w/2 + Math.min(7,w/8) && Math.abs(dy-cy) < h/2 + Math.min(7,h/8)) return previous;
  }
  return Math.floor(dy/h)*4 + Math.floor(dx/w);
}
const names = {left:'←',right:'→',jump:'Saut',guard:'Garde',light:'Vif',heavy:'Lourd',special:'Spéc.',super:'Super',
  crouch:'Bas',evade:'Évite',antiAir:'Anti-air',parry:'Pare',signature2:'Sig. 2',signature3:'Sig. 3',
  interact:'Action',tag:'Relais',assist:'Aide'};
const caption = (action,flight) => flight && action==='jump' ? 'Monte' : flight && action==='guard' ? 'Baisse' : names[action];
const title = (action,flight,labels) => flight && action==='jump' ? 'Monter' : flight && action==='guard' ? 'Descendre'
  : labels[action] || (action === 'tag' ? 'Relais' : 'Soutien');

export function renderXenoTouchV253(root,config,flight,zones,profile,labels,readOnly=false) {
  const actions = xenoTouchMapV253(config,zones,profile);
  const dock = root.querySelector('[data-xt="touch-dock"]');
  const map = root.querySelector('[data-xt="touch-map"]');
  if (map) map.innerHTML = actions.map((action,i) => '<button type="button" aria-pressed="false" data-xt-slot="' + i
    + '" aria-label="Zone ' + (i+1) + ' · ' + title(action,flight,labels) + '">' + title(action,flight,labels) + '</button>').join('');
  root.setAttribute('data-xt-warnings',profile.warnings);
  root.setAttribute('data-xt-calm',String(profile.calm));
  if (!dock) return;
  dock.hidden = profile.layout === 'zones' || readOnly;
  dock.setAttribute('data-layout',profile.layout);
  dock.innerHTML = dock.hidden ? '' : [[0,1,4,5,8,9,12,13],[2,3,6,7,10,11,14,15]].map(group =>
    '<div>' + group.map(i => {
      const action = actions[i], label = title(action,flight,labels);
      return '<button type="button" data-xt-touch-action="' + action + '" aria-label="' + label + '" title="' + label
        + '">' + caption(action,flight) + '</button>';
    }).join('') + '</div>').join('');
}

/** Read-only operator 1 input check, scoped to the pause panel. No event
 * reaches combat, writes preferences or leaves the device. */
export function testXenoDevicesV253(panel,actions,flight,getPadBindingsV235,operation) {
  const win = panel.ownerDocument.defaultView;
  const gamepad = createXenoTrialsGamepadV186({ getPadBindingsV235 });
  const board = panel.querySelector('[data-pad-grid]'), output = panel.querySelector('output');
  board.replaceChildren(...actions.map(action => {
    const node = panel.ownerDocument.createElement('span');
    node.textContent = caption(action,flight);
    return node;
  }));
  const touches = new Map(), controller = new AbortController();
  const reset = () => { touches.clear(); gamepad.reset(); };
  win.addEventListener('blur',reset,{signal:controller.signal});
  const read = e => {
    const id = e.pointerId;
    if (e.type==='pointerdown') board.setPointerCapture(id);
    else if (!touches.has(id)) return;
    const slot = xenoTouchCellV253(board.getBoundingClientRect(),e.clientX,e.clientY,touches.get(id));
    touches.set(id,slot);
  };
  for (const type of ['pointerdown','pointermove']) board.addEventListener(type,read,{signal:controller.signal});
  for (const type of ['pointerup','pointercancel','lostpointercapture'])
    board.addEventListener(type,e=>touches.delete(e.pointerId),{signal:controller.signal});
  let frame;
  function refresh() {
    let pads = [];
    try { pads = win.navigator.getGamepads?.() || []; } catch {}
    const sample = gamepad.sample(pads,{active:true,allowMoves:true,allowAdvanced:true,allowInteract:operation,
      focused:panel.ownerDocument.hasFocus()});
    const finger = [...touches.values()].filter(i=>i!==null), held = [...new Set(actions.filter(key=>sample.input[key]))];
    const message = 'Tactile · ' + finger.length + '   /   Manette · ' + (!sample.connected ? 'non détectée'
      : sample.needsNeutral ? 'relâchez' : held.length ? held.map(key=>caption(key,flight)).join(' + ') : 'prête');
    if (output.textContent !== message) {
      output.textContent = message;
    }
    actions.forEach((action,i)=>board.children[i].toggleAttribute('data-held',finger.includes(i)||sample.input[action]));
    frame = win.requestAnimationFrame(refresh);
  }
  panel.hidden = false;
  refresh();
  return () => {
    controller.abort(); win.cancelAnimationFrame(frame);
    board.replaceChildren(); panel.hidden = true;
  };
}

export const xenoAccessEditorV253 = `
  <fieldset class="xt-access-v253" data-xt="access">
    <legend>Tactile et lisibilité</legend>
    <label>Zones tactiles<select data-xt="touch-layout">
      <option value="zones">Sur l’arène · 4 × 4</option>
      <option value="buttons">Boutons visibles</option>
      <option value="large">Grands boutons</option>
    </select></label>
    <label>Alertes d’attaque<select data-xt="threat-style">
      <option value="standard">Texte et direction</option>
      <option value="contrast">Contraste renforcé</option>
      <option value="off">Masquées</option>
    </select></label>
    <label><input type="checkbox" data-xt="calm"> Réduire les mouvements et les éclats</label>
    <button type="button" class="button" data-xt="access-reset">Rétablir ces réglages</button>
    <button type="button" class="button" data-xt="device-start" aria-expanded="false" aria-controls="xt-input-test-v253">Tester le tactile et la manette</button>
    <div id="xt-input-test-v253" data-xt="device-test" hidden>
      <p>Opérateur 1 · Posez deux doigts sur la grille et utilisez le stick ou une touche de combat. Start reprend le combat.</p>
      <output></output><div data-pad-grid></div>
    </div>
    <p data-xt="access-status" role="status"></p>
  </fieldset>`;

const threatLabels = {
  Gauche:'Left', Droite:'Right', Riposte:'Counter', Ouverture:'Opening',
  Couronne:'Crown', 'Brise-garde':'Guard break', 'Frénésie':'Frenzy',
  Survol:'Flyover', Rafale:'Flurry', 'Chasse basse':'Low hunt',
  'Fouet caudal':'Tail whip', Marteau:'Hammer', 'Griffe éclair':'Flash claw',
  'Piqué royal':'Royal dive', 'Coup d’aile':'Wing strike', Serres:'Talons',
  'Piqué':'Dive', Griffe:'Claw', 'Frappe lourde':'Heavy strike', 'Attaque spéciale':'Special attack',
  'Reculez ou bloquez':'Back away or block', 'Bloquez ou reculez':'Block or back away',
  'Sortez de portée':'Move out of range', 'Bloquez puis ripostez':'Block then counter',
  'Reculez ou utilisez l’anti-air':'Back away or use anti-air', 'Anti-air ou recul':'Anti-air or retreat',
  'Reculez ou montez':'Retreat or climb', 'Gardez vos distances':'Keep your distance',
  'Endurance basse, reculez':'Low stamina, back away', Ripostez:'Counter now',
  'Garde ou recul':'Block or retreat', 'Garde puis riposte':'Block then counter',
  'À distance':'Stay back', Reculez:'Back away', 'Spéciale':'Special'
};
const briefAdvice = {
  'Reculez ou utilisez l’anti-air':'Anti-air ou recul', 'Bloquez ou reculez':'Garde ou recul',
  'Reculez ou bloquez':'Garde ou recul', 'Bloquez puis ripostez':'Garde puis riposte',
  'Gardez vos distances':'À distance', 'Endurance basse, reculez':'Reculez'
};

function counterAdvice(cue,player,flying) {
  if (!['warning','startup','strike'].includes(cue.state)) return cue.counter;
  if (flying) return 'Reculez ou montez';
  if (!player || cue.counter==='Sortez de portée') return cue.counter;
  if (cue.kind===XENO_TRIALS_AIR_DIVE_V252)
    return player.stamina < attacks['anti-air'].cost ? 'Endurance basse, reculez' : cue.counter;
  const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(cue.id),cue.kind,attacks[cue.kind]);
  if (!spec || spec.unblockableV151 || spec.contactBandV207==='low') return 'Reculez';
  // Mirror the cost of standing guard through the last possible contact.
  // The warning clock precedes startup, the startup clock already includes it.
  const seconds = cue.ticks * tickSeconds + (cue.state==='warning' ? spec.startup : 0) + spec.active;
  const blockCost = spec.damage * .82 * (player.id==='defender' ? .75 : player.id==='synth-containment' ? .65 : 1);
  return player.stamina < blockCost + 5 * seconds ? 'Endurance basse, reculez' : cue.counter;
}

// Full text for the HUD and screen reader, equivalent short advice for narrow displays.
export function xenoThreatViewV253(cue,player,flying,english=false) {
  if (!cue) return {phase:'',caption:'',short:'',clock:''};
  const text = value => english ? (threatLabels[value] || value) : value;
  const heading = {warning:'!',startup:'!',strike:'Impact',recovery:'Riposte'}[cue.state];
  const advice = counterAdvice(cue,player,flying);
  const caption = [heading,cue.where,cue.label,advice].filter(Boolean).map(text).join(' · ');
  const short = [cue.where==='Gauche' ? '←' : '→',cue.label==='Attaque spéciale' ? 'Spéciale' : cue.label,
    briefAdvice[advice] || advice].filter(Boolean).map(text).join(' · ');
  const seconds = (Math.ceil(cue.ticks * tickSeconds * 10) / 10).toFixed(1);
  return { phase:cue.stage ? 'Phase '+cue.stage+'/3 · '+text(cue.phaseName) : '', caption, short,
    clock:cue.ticks > 0 ? (english ? seconds : seconds.replace('.',','))+' s' : '' };
}
