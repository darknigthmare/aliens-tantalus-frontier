import { resolveTitleMenuContextV89, titleMenuOwnerV89, sameTitleMenuOwnerV89 } from './title-menu-context-v89.js';
import { tV185, tFromFrenchV185, currentLanguageV185 } from './i18n-v185.js';

export const TITLE_SCREEN_SCHEMA = 61;

export function resolveTitleContinueTarget(save) {
  if (save?.strategy?.currentOperation) return 'operations';
  if (save?.scene === 'mission') return 'operations';
  return save?.scene === 'command' ? 'command' : 'hub';
}

const START_KEYS = new Set(['Enter', 'Space', 'NumpadEnter']);
const MENU_KEYS = new Set([...START_KEYS, 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab', 'Escape']);

export class TitleScreenController {
  constructor({ root, app, scene = null, getSave, getRecoveryStatus = () => null, onUnlock, onContinue, onNewTimeline, onForge, onOptions, onDlc, onAliens1986, onCovenant, onRiverOfPain, onAlienEarth, onHorsDesOmbres }) {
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
      [this.horsDesOmbresButton, 'openHorsDesOmbres']]) {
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
    return [this.continueButton, this.newButton, this.dlcButton, this.riverOfPainButton, this.forgeButton, this.aliens1986Button, this.alienEarthButton, this.covenantButton, this.horsDesOmbresButton, this.expeditionsLink, this.optionsButton]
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
    if (this.root.hidden || this.state !== 'menu') return;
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
    this.startButton.hidden = restoreMenu;
    this.continueButton.disabled = Boolean(recovery);
    if (this.recoveryWarning) {
      this.recoveryWarning.hidden = !recovery;
      this.recoveryWarning.textContent = recovery ? tV185('title.recovery', `Profil ${recovery.profile} inaccessible. Sauvegarde préservée. Ouvrez Système pour récupérer les données ou choisir un autre profil.`, { profile: recovery.profile }) : '';
    }
    this.continueButton.textContent = tFromFrenchV185(this.menuContextV89.continueLabel);
    if (this.dlcButton) this.dlcButton.textContent = currentLanguageV185() === 'en' ? 'EXPANSIONS' : 'EXTENSIONS';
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
    if (this.root.hidden || this.state !== 'menu' || !this.onDlc) return;
    this.cancelNewTimelineConfirmation();
    // Keep the title visible until its lazy-loaded gallery is ready.
    this.onDlc();
  }

  openHorsDesOmbres() {
    if (this.root.hidden || this.state !== 'menu') return;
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
    if (this.root.hidden || this.state !== 'menu') return;
    this.cancelNewTimelineConfirmation();
    this.suspendInput();
    if (this.onCovenant) return this.onCovenant();
    globalThis.location.assign('/dlc/covenant/?from=tantalus');
  }

  openAliens1986() {
    if (this.root.hidden || this.state !== 'menu' || typeof this.onAliens1986 !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    // Pending gamepad edges never follow the player into the independent DLC.
    this.suspendInput?.();
    // Leave this menu usable when navigation is refused. The independent DLC
    // owns its checkpoint and does not invoke a native campaign action.
    return this.onAliens1986() !== false;
  }

  openRiverOfPain() {
    if (this.root.hidden || this.state !== 'menu' || typeof this.onRiverOfPain !== 'function') return false;
    this.cancelNewTimelineConfirmation();
    // Navigation leaves both timelines in their own save systems. Keep this
    // surface usable if navigation is refused; no campaign action runs here.
    return this.onRiverOfPain() !== false;
  }

  openAlienEarth() {
    if (this.root.hidden || this.state !== 'menu' || typeof this.onAlienEarth !== 'function') return false;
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
    if (this.state !== 'menu') {
      if (event.code === 'Tab') this.focusButton(this.startButton);
      return;
    }
    if (START_KEYS.has(event.code)) this.activateFocused();
    else if (event.code === 'Escape') this.goBack();
    else if (event.code === 'Home' || event.code === 'End') this.moveFocus(event.code === 'Home' ? -1 : 1, true);
    else this.moveFocus(event.code === 'ArrowUp' || (event.code === 'Tab' && event.shiftKey) ? -1 : 1);
  }

  goBack() {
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
        if (edge('back') && this.state === 'menu') { this.goBack(); consumed = true; }
        else if (edge('up') && this.state === 'menu') { this.moveFocus(-1); consumed = true; }
        else if (edge('down') && this.state === 'menu') { this.moveFocus(1); consumed = true; }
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
      dlcAvailable: Boolean(this.dlcButton && this.onDlc),
      riverOfPainAvailable: Boolean(this.riverOfPainButton && this.onRiverOfPain),
      aliens1986Available: Boolean(this.aliens1986Button && this.onAliens1986),
      alienEarthAvailable: Boolean(this.alienEarthButton && this.onAlienEarth),
      continueTarget: resolveTitleContinueTarget(this.getSave()),
      resumeContext: this.menuContextV89,
      scene: this.scene?.getSnapshot?.() || null
    };
  }
}
