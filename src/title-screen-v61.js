import { resolveTitleMenuContextV89, titleMenuOwnerV89, sameTitleMenuOwnerV89 } from './title-menu-context-v89.js';
import { tV185, tFromFrenchV185, currentLanguageV185 } from './i18n-v185.js';

export const TITLE_SCREEN_SCHEMA = 61;

export function resolveTitleContinueTarget(save) {
  if (save?.strategy?.currentOperation) return 'operations';
  if (save?.scene === 'mission') return 'operations';
  return save?.scene === 'command' ? 'command' : 'hub';
}

// Owner decision 2026-12-06 (DLC menu): one line per expedition, in the universe's voice (no version or production note).
const DLC_MENU_LABELS_V188 = Object.freeze({
  fr: Object.freeze({
    avp: ['AVP · SOUS LA GLACE', 'Bouvetøya, 2004 · station baleinière et pyramide'],
    isolation: ['ALIEN: ISOLATION', 'Sevastopol, 2137 · Amanda Ripley'],
    river: ['FLEUVE DE LA DOULEUR', 'Hadley’s Hope, LV-426 · la colonie avant la chute'],
    aliens1986: ['ALIENS (1986)', 'Hadley’s Hope, 2179 · l’escouade du Sulaco'],
    earth: ['ALIEN: EARTH', 'Terre, 2120 · le Maginot et les enfants de Neverland'],
    covenant: ['ALIEN: COVENANT', 'En route vers Origae-6 · un signal inconnu'],
    horsDesOmbres: ['ALIEN : HORS DES OMBRES', 'Le Marion, orbite de LV-178 · Hoop et Ripley'],
    merDesChagrins: ['ALIEN : LA MER DES CHAGRINS', 'LV-178, New Galveston · le sous-sol n’est pas vide'],
    blackout: ['ALIEN: BLACKOUT', 'Station Mendel · une voix, quatre vies'],
    back: ['RETOUR', '']
  }),
  en: Object.freeze({
    avp: ['AVP · UNDER THE ICE', 'Bouvetøya, 2004 · whaling station and pyramid'],
    isolation: ['ALIEN: ISOLATION', 'Sevastopol, 2137 · Amanda Ripley'],
    river: ['RIVER OF PAIN', 'Hadley’s Hope, LV-426 · the colony before the fall'],
    aliens1986: ['ALIENS (1986)', 'Hadley’s Hope, 2179 · the Sulaco squad'],
    earth: ['ALIEN: EARTH', 'Earth, 2120 · the Maginot and the children of Neverland'],
    covenant: ['ALIEN: COVENANT', 'Bound for Origae-6 · an unknown signal'],
    horsDesOmbres: ['ALIEN: OUT OF THE SHADOWS', 'The Marion, LV-178 orbit · Hoop and Ripley'],
    merDesChagrins: ['ALIEN: SEA OF SORROWS', 'LV-178, New Galveston · the ground is not empty'],
    blackout: ['ALIEN: BLACKOUT', 'Mendel station · one voice, four lives'],
    back: ['BACK', '']
  })
});
export const DLC_MENU_ENTRIES_V188 = Object.freeze(['title-dlc-avp', 'title-dlc-isolation', 'title-river-of-pain', 'title-aliens1986',
  'title-alien-earth', 'title-covenant', 'title-hors-des-ombres', 'title-expeditions', 'title-blackout']);

// Helpers take the controller explicitly: historical suites call prototype methods on plain fixtures.
const dlcGroupedV188 = (title) => Boolean(title.dlcMenu);
const inMenuV188 = (title) => title.state === 'menu' || title.state === 'dlc';
function dlcButtonsV188(title) {
  return [title.avpButton, title.isolationButton, title.riverOfPainButton, title.aliens1986Button, title.alienEarthButton,
    title.covenantButton, title.horsDesOmbresButton, title.expeditionsLink, title.blackoutButton, title.dlcBackButton]
    .filter((button) => button && !button.hidden && !button.disabled);
}

function localizeDlcMenuV188(title) {
  if (!title.dlcMenu) return;
  const en = currentLanguageV185() === 'en';
  const labels = DLC_MENU_LABELS_V188[en ? 'en' : 'fr'];
  for (const [key, button] of [['avp', title.avpButton], ['isolation', title.isolationButton], ['river', title.riverOfPainButton],
    ['aliens1986', title.aliens1986Button], ['earth', title.alienEarthButton], ['covenant', title.covenantButton],
    ['horsDesOmbres', title.horsDesOmbresButton], ['merDesChagrins', title.expeditionsLink], ['blackout', title.blackoutButton], ['back', title.dlcBackButton]]) {
    if (!button) continue;
    const [name, line] = labels[key];
    if (button.ownerDocument?.createElement && button.replaceChildren) {
      const label = button.ownerDocument.createElement('span');
      label.className = 'title-dlc-name';
      label.textContent = name;
      if (line) {
        const detail = button.ownerDocument.createElement('small');
        detail.className = 'title-dlc-line';
        detail.textContent = line;
        button.replaceChildren(label, detail);
      } else button.replaceChildren(label);
    } else button.textContent = name;
    if (key === 'merDesChagrins') button.setAttribute?.('aria-label', en ? 'Alien: Sea of Sorrows — expeditions page' : 'Alien : La Mer des Chagrins — page des expéditions');
  }
  const heading = title.dlcMenu.querySelector?.('.title-dlc-heading');
  if (heading) heading.textContent = en ? 'EXPANSIONS · DLC' : 'EXTENSIONS · DLC';
  title.dlcMenu.setAttribute?.('aria-label', en ? 'Expansions' : 'Extensions');
}

const START_KEYS = new Set(['Enter', 'Space', 'NumpadEnter']);
const MENU_KEYS = new Set([...START_KEYS, 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab', 'Escape']);

export class TitleScreenController {
  constructor({ root, app, scene = null, getSave, getRecoveryStatus = () => null, onUnlock, onContinue, onNewTimeline, onForge, onOptions, onDlc, onAliens1986, onCovenant, onRiverOfPain, onAlienEarth, onHorsDesOmbres, onDlcExpedition, onBlackout }) {
    if (!root || !app) throw new Error('Surface écran titre V61 absente.');
    this.root = root;
    this.app = app;
    this.scene = scene;
    this.getSave = getSave;
    this.getRecoveryStatus = getRecoveryStatus;
    this.onUnlock = onUnlock;
    this.onContinue = onContinue;
    this.onNewTimeline = onNewTimeline;
    this.onForge = onForge;
    this.onHorsDesOmbres = onHorsDesOmbres;
    this.onOptions = onOptions;
    this.onDlc = onDlc;
    this.onAliens1986 = onAliens1986;
    this.onCovenant = onCovenant;
    this.onRiverOfPain = onRiverOfPain;
    this.onAlienEarth = onAlienEarth;
    // Owner decision 2026-12-06 (DLC menu, RM-7): AVP, Isolation and Blackout are title entries too.
    this.onDlcExpedition = onDlcExpedition;
    this.onBlackout = onBlackout;
    this.state = 'idle';
    this.gamepadFrame = 0;
    this.gamepads = new Map();
    this.focusFrame = 0;
    this.listeners = [];
    this.confirmSave = null;
    this.confirmTimer = 0;
    this.returnMenuOwnerV89 = null;
    this.menuContextV89 = null;
    this.startButton = root.querySelector('#title-start');
    this.menu = root.querySelector('#title-menu');
    this.continueButton = root.querySelector('#title-continue');
    this.newButton = root.querySelector('#title-new');
    this.dlcButton = root.querySelector('#title-dlc');
    this.forgeButton = root.querySelector('#title-forge');
    this.riverOfPainButton = root.querySelector('#title-river-of-pain');
    this.expeditionsLink = root.querySelector('#title-expeditions');
    this.aliens1986Button = root.querySelector('#title-aliens1986');
    this.alienEarthButton = root.querySelector('#title-alien-earth');
    this.covenantButton = root.querySelector('#title-covenant');
    this.horsDesOmbresButton = root.querySelector('#title-hors-des-ombres');
    if (this.horsDesOmbresButton) this.horsDesOmbresButton.hidden = typeof onHorsDesOmbres !== 'function';
    this.optionsButton = root.querySelector('#title-options');
    // Owner decision 2026-12-06: every DLC entry lives in one sub-menu opened by EXTENSIONS.
    // A title without #title-dlc-menu (historical fixtures) keeps the flat menu.
    this.dlcMenu = root.querySelector('#title-dlc-menu');
    this.dlcBackButton = root.querySelector('#title-dlc-back');
    this.avpButton = root.querySelector('#title-dlc-avp');
    this.isolationButton = root.querySelector('#title-dlc-isolation');
    this.blackoutButton = root.querySelector('#title-blackout');
    if (this.avpButton) this.avpButton.hidden = typeof onDlcExpedition !== 'function';
    if (this.isolationButton) this.isolationButton.hidden = typeof onDlcExpedition !== 'function';
    if (this.blackoutButton) this.blackoutButton.hidden = typeof onBlackout !== 'function';
    this.profileStatus = root.querySelector('#title-profile-status');
    this.liveStatus = root.querySelector('#title-live-status');
    this.recoveryWarning = root.querySelector('#title-recovery-warning');
    this.resumeContextV89 = root.querySelector('#title-resume-context-v89');
    const documentRef = root.ownerDocument || globalThis.document;
    if (!this.resumeContextV89 && documentRef?.createElement && this.menu?.prepend) {
      this.resumeContextV89 = documentRef.createElement('p');
      this.resumeContextV89.id = 'title-resume-context-v89';
      this.resumeContextV89.className = 'title-resume-context-v89';
      this.menu.prepend(this.resumeContextV89);
    }
    if (this.resumeContextV89) this.continueButton.setAttribute?.('aria-describedby', this.resumeContextV89.id);
    this.bind();
  }

  bind() {
    const listen = (target, type, listener) => {
      target.addEventListener(type, listener);
      this.listeners.push(() => target.removeEventListener(type, listener));
    };
    for (const [button, action] of [[this.startButton, 'openMenu'], [this.continueButton, 'continueGame'],
      [this.optionsButton, 'openOptions'], [this.newButton, 'requestNewTimeline'], [this.dlcButton, 'openDlc'], [this.forgeButton, 'openForge'],
      [this.riverOfPainButton, 'openRiverOfPain'], [this.alienEarthButton, 'openAlienEarth'],
      [this.horsDesOmbresButton, 'openHorsDesOmbres'], [this.blackoutButton, 'openBlackout'], [this.dlcBackButton, 'closeDlcMenu']]) {
      // Historical and embedded title fixtures can omit the optional extension entries.
      if (!button) continue;
      listen(button, 'click', (event) => {
        // A double click is a single intention, never confirmation of an overwrite.
        if (event.detail > 1) return;
        this[action]();
      });
    }
    listen(this.newButton, 'blur', () => this.cancelNewTimelineConfirmation());
    if (this.covenantButton) listen(this.covenantButton, 'click', (event) => {
      if (event.detail <= 1) this.openCovenant();
    });
    if (this.aliens1986Button) listen(this.aliens1986Button, 'click', (event) => {
      if (event.detail <= 1) this.openAliens1986();
    });
    for (const [button, id] of [[this.avpButton, 'avp-2004'], [this.isolationButton, 'alien-isolation']]) {
      if (button) listen(button, 'click', (event) => { if (event.detail <= 1) this.openDlcExpedition(id); });
    }
    listen(globalThis, 'keydown', (event) => this.handleKeydown(event));
    listen(globalThis, 'resize', () => this.resetHorizontalScroll());
    listen(globalThis, 'blur', () => this.suspendInput());
    listen(document, 'visibilitychange', () => { if (document.hidden) this.suspendInput(); });
  }

  suspendInput() {
    this.cancelNewTimelineConfirmation();
    this.gamepads.clear();
  }

  focusButton(button) {
    button?.focus({ preventScroll: true });
    button?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    this.resetHorizontalScroll();
  }

  resetHorizontalScroll() {
    if (this.root) this.root.scrollLeft = 0;
  }

  scheduleFocus(button, state) {
    if (this.focusFrame) cancelAnimationFrame(this.focusFrame);
    this.focusFrame = requestAnimationFrame(() => {
      this.focusFrame = 0;
      if (!this.root.hidden && this.state === state) this.focusButton(button);
    });
  }

  menuButtons() {
    if (dlcGroupedV188(this)) {
      if (this.state === 'dlc') return dlcButtonsV188(this);
      return [this.continueButton, this.newButton, this.dlcButton, this.forgeButton, this.optionsButton, this.menu?.querySelector?.('[data-game-launcher-return]')]
        .filter((button) => button && !button.hidden && !button.disabled);
    }
    return [this.continueButton, this.newButton, this.dlcButton, this.riverOfPainButton, this.forgeButton, this.aliens1986Button, this.alienEarthButton, this.covenantButton, this.horsDesOmbresButton, this.expeditionsLink, this.optionsButton, this.menu?.querySelector?.('[data-game-launcher-return]')]
      .filter((button) => button && !button.hidden && !button.disabled);
  }

  moveFocus(direction, absolute = false) {
    const buttons = this.menuButtons();
    if (!buttons.length) return;
    const current = buttons.indexOf(document.activeElement);
    const index = absolute ? (direction < 0 ? 0 : buttons.length - 1)
      : current < 0 ? (direction < 0 ? buttons.length - 1 : 0)
        : (current + direction + buttons.length) % buttons.length;
    this.focusButton(buttons[index]);
  }

  activateFocused() {
    if (this.root.hidden || !inMenuV188(this)) return;
    const button = this.menuButtons().find((entry) => entry === document.activeElement);
    if (button) button.click();
    else this.focusButton(this.continueButton);
  }

  show() {
    const save = this.getSave();
    const recovery = this.getRecoveryStatus();
    const restoreMenu = !recovery && sameTitleMenuOwnerV89(this.returnMenuOwnerV89, save);
    this.clearMenuReturnV89();
    this.menuContextV89 = resolveTitleMenuContextV89(save);
    this.cancelNewTimelineConfirmation();
    this.root.hidden = false;
    this.resetHorizontalScroll();
    this.app.hidden = true;
    this.state = restoreMenu ? 'menu' : 'idle';
    this.root.dataset.state = this.state;
    this.menu.hidden = !restoreMenu;
    if (this.dlcMenu) this.dlcMenu.hidden = true;
    this.startButton.hidden = restoreMenu;
    this.continueButton.disabled = Boolean(recovery);
    if (this.recoveryWarning) {
      this.recoveryWarning.hidden = !recovery;
      this.recoveryWarning.textContent = recovery ? tV185('title.recovery', `Profil ${recovery.profile} inaccessible. Sauvegarde préservée. Ouvrez Système pour récupérer les données ou choisir un autre profil.`, { profile: recovery.profile }) : '';
    }
    this.continueButton.textContent = tFromFrenchV185(this.menuContextV89.continueLabel);
    if (this.dlcButton) this.dlcButton.textContent = currentLanguageV185() === 'en' ? 'EXPANSIONS' : 'EXTENSIONS';
    localizeDlcMenuV188(this);
    if (this.resumeContextV89) {
      this.resumeContextV89.hidden = Boolean(recovery);
      this.resumeContextV89.textContent = recovery ? '' : tFromFrenchV185(this.menuContextV89.summary);
      this.resumeContextV89.dataset.context = this.menuContextV89.kind;
    }
    const day = String(save?.clock?.day || 1).padStart(2, '0');
    const hour = String(Math.floor(save?.clock?.hour || 0)).padStart(2, '0');
    const minute = String(Math.floor(((save?.clock?.hour || 0) % 1) * 60 + 0.000001)).padStart(2, '0');
    this.profileStatus.textContent = tV185('title.profileStatus', 'PROFIL ' + (save?.profile || 1) + ' · J' + day + ' ' + hour + ':' + minute + ' · SAUVEGARDE LOCALE', { profile: save?.profile || 1, day, hour, minute });
    if (recovery) this.profileStatus.textContent = tV185('title.profileRecovery', `PROFIL ${recovery.profile} · RÉCUPÉRATION REQUISE`, { profile: recovery.profile });
    this.liveStatus.textContent = restoreMenu ? tV185('title.live.back', 'Retour au menu principal. Système sélectionné.')
      : tV185('title.live.idle', 'Écran titre. Appuyez pour ouvrir le menu principal.');
    document.documentElement.classList.add('title-mode');
    this.scene?.show?.(save);
    this.scheduleFocus(restoreMenu ? this.optionsButton : this.startButton, this.state);
    this.startGamepadPolling();
  }

  hide() {
    this.cancelNewTimelineConfirmation();
    this.stopGamepadPolling();
    if (this.focusFrame) cancelAnimationFrame(this.focusFrame);
    this.focusFrame = 0;
    this.root.hidden = true;
    this.app.hidden = false;
    if (this.dlcMenu) this.dlcMenu.hidden = true;
    this.scene?.hide?.();
    document.documentElement.classList.remove('title-mode');
    this.state = 'closed';
    this.root.dataset.state = 'closed';
  }

  openMenu() {
    if (this.root.hidden || this.state !== 'idle') return;
    this.onUnlock?.();
    this.state = 'menu';
    this.root.dataset.state = 'menu';
    this.startButton.hidden = true;
    this.menu.hidden = false;
    this.liveStatus.textContent = tV185('title.live.menuOpen', 'Menu principal ouvert.');
    this.focusButton(this.menuButtons()[0]);
  }

  closeMenu() {
    if (this.root.hidden || this.state !== 'menu') return;
    if (this.dlcMenu) this.dlcMenu.hidden = true;
    this.cancelNewTimelineConfirmation();
    this.state = 'idle';
    this.root.dataset.state = 'idle';
    this.menu.hidden = true;
    this.startButton.hidden = false;
    this.liveStatus.textContent = tV185('title.live.menuClosed', 'Menu fermé. Appuyez pour commencer.');
    this.focusButton(this.startButton);
  }

  continueGame() {
    if (this.root.hidden || this.state !== 'menu' || this.getRecoveryStatus()) return;
    const target = resolveTitleContinueTarget(this.getSave());
    this.hide();
    this.onContinue?.(target);
  }

  openOptions() {
    if (this.root.hidden || this.state !== 'menu') return;
    this.returnMenuOwnerV89 = titleMenuOwnerV89(this.getSave());
    this.hide();
    this.onOptions?.();
  }

  clearMenuReturnV89() { this.returnMenuOwnerV89 = null; }

  openDlc() {
    if (this.root.hidden || this.state !== 'menu') return;
    if (dlcGroupedV188(this)) return this.openDlcMenu();
    if (!this.onDlc) return;
    this.cancelNewTimelineConfirmation();
    // Keep the title visible until its lazy-loaded gallery is ready.
    this.onDlc();
  }

  // Owner decision 2026-12-06: EXTENSIONS opens the DLC sub-menu in place; Escape, B or RETOUR return to it.
  openDlcMenu() {
    if (this.root.hidden || this.state !== 'menu' || !this.dlcMenu) return false;
    this.cancelNewTimelineConfirmation();
    localizeDlcMenuV188(this);
    this.state = 'dlc';
    this.root.dataset.state = 'dlc';
    this.menu.hidden = true;
    this.dlcMenu.hidden = false;
    this.liveStatus.textContent = currentLanguageV185() === 'en' ? 'Expansions open.' : 'Extensions ouvertes.';
    this.focusButton(dlcButtonsV188(this)[0]);
    return true;
  }

  closeDlcMenu() {
    if (this.root.hidden || this.state !== 'dlc') return false;
    this.state = 'menu';
    this.root.dataset.state = 'menu';
    this.dlcMenu.hidden = true;
    this.menu.hidden = false;
    this.liveStatus.textContent = tV185('title.live.menuOpen', 'Menu principal ouvert.');
    this.focusButton(this.dlcButton || this.menuButtons()[0]);
    return true;
  }

  openDlcExpedition(id) {
    if (this.root.hidden || !inMenuV188(this) || typeof this.onDlcExpedition !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    this.suspendInput();
    return this.onDlcExpedition(id) !== false;
  }

  openBlackout() {
    if (this.root.hidden || !inMenuV188(this) || typeof this.onBlackout !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    this.suspendInput();
    return this.onBlackout() !== false;
  }

  openHorsDesOmbres() {
    if (this.root.hidden || !inMenuV188(this)) return;
    this.cancelNewTimelineConfirmation();
    if (this.getRecoveryStatus()) {
      this.liveStatus.textContent = 'Récupérez votre profil dans Système avant de quitter le Tantalus.';
      return;
    }
    // The host callback keeps this menu open when saving is refused or fails.
    this.onHorsDesOmbres?.();
  }

  openForge() {
    if (this.root.hidden || this.state !== 'menu') return;
    this.hide();
    this.onForge?.();
  }

  openCovenant() {
    if (this.root.hidden || !inMenuV188(this)) return;
    this.cancelNewTimelineConfirmation();
    this.suspendInput();
    if (this.onCovenant) return this.onCovenant();
    globalThis.location.assign('/dlc/covenant/?from=tantalus');
  }

  openAliens1986() {
    if (this.root.hidden || !inMenuV188(this) || typeof this.onAliens1986 !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    // Pending gamepad edges never follow the player into the independent DLC.
    this.suspendInput?.();
    // Leave this menu usable when navigation is refused. The independent DLC
    // owns its checkpoint and does not invoke a native campaign action.
    return this.onAliens1986() !== false;
  }

  openRiverOfPain() {
    if (this.root.hidden || !inMenuV188(this) || typeof this.onRiverOfPain !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    // Navigation leaves both timelines in their own save systems. Keep this
    // surface usable if navigation is refused; no campaign action runs here.
    return this.onRiverOfPain() !== false;
  }

  openAlienEarth() {
    if (this.root.hidden || !inMenuV188(this) || typeof this.onAlienEarth !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    return this.onAlienEarth() !== false;
  }

  requestNewTimeline() {
    if (this.root.hidden || this.state !== 'menu') return;
    if (this.newButton.dataset.confirm !== 'true') {
      this.confirmSave = this.getSave();
      this.confirmRecovery = this.getRecoveryStatus();
      this.newButton.dataset.confirm = 'true';
      this.newButton.textContent = tV185('title.newConfirm', 'CONFIRMER LA NOUVELLE PARTIE');
      this.liveStatus.textContent = tV185('title.live.confirm', 'Confirmez pour remplacer la partie du profil ' + (this.confirmRecovery?.profile || this.confirmSave?.profile || 1) + '.', { profile: this.confirmRecovery?.profile || this.confirmSave?.profile || 1 });
      clearTimeout(this.confirmTimer);
      this.confirmTimer = setTimeout(() => this.cancelNewTimelineConfirmation(), 5000);
      return;
    }
    if (this.confirmSave !== this.getSave() || this.confirmRecovery !== this.getRecoveryStatus()) {
      this.cancelNewTimelineConfirmation();
      this.liveStatus.textContent = tV185('title.live.changed', 'Le profil a changé. Confirmez à nouveau la nouvelle partie.');
      return;
    }
    this.cancelNewTimelineConfirmation();
    try {
      if (this.onNewTimeline?.() === false) return;
    } catch (error) {
      this.liveStatus.textContent = tV185('title.live.failed', 'Nouvelle partie non créée : ' + (error.message || 'sauvegarde indisponible'), { reason: tFromFrenchV185(error.message) || tV185('title.live.unavailable', 'sauvegarde indisponible') });
      return;
    }
    this.hide();
    this.onContinue?.('hub');
  }

  cancelNewTimelineConfirmation() {
    clearTimeout(this.confirmTimer);
    this.confirmTimer = 0;
    this.confirmSave = null;
    this.confirmRecovery = null;
    if (!this.newButton) return;
    this.newButton.dataset.confirm = 'false';
    this.newButton.textContent = tV185('title.new', 'NOUVELLE PARTIE');
  }

  handleKeydown(event) {
    if (this.root.hidden || document.hidden || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!MENU_KEYS.has(event.code)) return;
    event.preventDefault();
    event.stopImmediatePropagation?.();
    if (event.repeat) return;
    if (this.state === 'idle' && START_KEYS.has(event.code)) {
      this.openMenu();
      return;
    }
    if (!inMenuV188(this)) {
      if (event.code === 'Tab') this.focusButton(this.startButton);
      return;
    }
    if (START_KEYS.has(event.code)) this.activateFocused();
    else if (event.code === 'Escape') this.goBack();
    else if (event.code === 'Home' || event.code === 'End') this.moveFocus(event.code === 'Home' ? -1 : 1, true);
    else this.moveFocus(event.code === 'ArrowUp' || (event.code === 'Tab' && event.shiftKey) ? -1 : 1);
  }

  goBack() {
    if (this.state === 'dlc') { this.closeDlcMenu(); return; }
    if (this.newButton.dataset.confirm === 'true') {
      this.cancelNewTimelineConfirmation();
      this.liveStatus.textContent = tV185('title.live.cancelled', 'Nouvelle partie annulée. La sauvegarde est conservée.');
    } else this.closeMenu();
  }

  pollGamepads(pads) {
    if (this.root.hidden || document.hidden || document.hasFocus?.() === false) { this.gamepads.clear(); return; }
    const connected = new Set();
    let consumed = false;
    for (const pad of Array.from(pads || [])) {
      if (!pad || pad.connected === false || pad.mapping !== 'standard') continue;
      const key = pad.index + ':' + pad.id;
      connected.add(key);
      const down = (index) => Boolean(pad.buttons?.[index]?.pressed || pad.buttons?.[index]?.value > 0.55);
      const axisY = Number.isFinite(pad.axes?.[1]) ? pad.axes[1] : 0;
      const input = { accept: down(0) || down(9), back: down(1), up: down(12) || axisY < -0.55, down: down(13) || axisY > 0.55 };
      const neutral = !Object.values(input).some(Boolean) && Math.abs(axisY) < 0.35;
      let previous = this.gamepads.get(key);
      if (!previous) previous = { ...input, suppressed: true };
      if (previous.suppressed && neutral) previous.suppressed = false;
      const edge = (action) => input[action] && !previous[action] && !previous.suppressed;
      if (!consumed) {
        if (edge('back') && inMenuV188(this)) { this.goBack(); consumed = true; }
        else if (edge('up') && inMenuV188(this)) { this.moveFocus(-1); consumed = true; }
        else if (edge('down') && inMenuV188(this)) { this.moveFocus(1); consumed = true; }
        else if (edge('accept')) {
          if (this.state === 'idle') this.openMenu();
          else this.activateFocused();
          consumed = true;
        }
      }
      if (this.root.hidden) { this.gamepads.clear(); return; }
      this.gamepads.set(key, { ...input, suppressed: previous.suppressed });
    }
    for (const key of this.gamepads.keys()) if (!connected.has(key)) this.gamepads.delete(key);
  }

  startGamepadPolling() {
    this.stopGamepadPolling();
    if (!globalThis.navigator?.getGamepads) return;
    const poll = () => {
      this.gamepadFrame = 0;
      if (this.root.hidden) return;
      try { this.pollGamepads(navigator.getGamepads()); }
      catch { this.gamepads.clear(); }
      if (!this.root.hidden) this.gamepadFrame = requestAnimationFrame(poll);
    };
    this.gamepadFrame = requestAnimationFrame(poll);
  }

  stopGamepadPolling() {
    if (this.gamepadFrame) cancelAnimationFrame(this.gamepadFrame);
    this.gamepadFrame = 0;
    this.gamepads.clear();
  }

  dispose() {
    this.clearMenuReturnV89();
    this.hide();
    this.listeners.splice(0).forEach((remove) => remove());
    this.scene?.dispose?.();
  }

  getSnapshot() {
    return {
      schema: TITLE_SCREEN_SCHEMA,
      visible: !this.root.hidden,
      state: this.state,
      menuVisible: !this.menu.hidden,
      forgeAvailable: Boolean(this.forgeButton),
      dlcAvailable: Boolean(this.dlcButton && (this.onDlc || this.dlcMenu)),
      dlcMenuVisible: Boolean(this.dlcMenu && !this.dlcMenu.hidden),
      dlcEntries: this.dlcMenu ? dlcButtonsV188(this).map((button) => button.id) : [],
      riverOfPainAvailable: Boolean(this.riverOfPainButton && this.onRiverOfPain),
      aliens1986Available: Boolean(this.aliens1986Button && this.onAliens1986),
      alienEarthAvailable: Boolean(this.alienEarthButton && this.onAlienEarth),
      continueTarget: resolveTitleContinueTarget(this.getSave()),
      resumeContext: this.menuContextV89,
      scene: this.scene?.getSnapshot?.() || null
    };
  }
}
