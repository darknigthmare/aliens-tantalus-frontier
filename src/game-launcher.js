// V139: document navigation keeps both engines and their save owners separate.
export const GAME_LAUNCH_ROUTES = Object.freeze({ tantalus: '/tantalus/', uscm: '/uscm/game.html', launcher: '/' });
export function isTantalusEntry(url, isolated = globalThis.__ATF_DEV_SESSION_V188__?.isolated === true) {
  return /^\/tantalus(?:\/(?:index\.html)?)?$/.test(url.pathname)
    || isolated
    || url.searchParams.get('game') === 'tantalus';
}
export function launcherLanguage(url, browserLanguage = 'fr') {
  const choice = url.searchParams.get('lang') || new URLSearchParams(url.hash.slice(1)).get('lang');
  return (choice || browserLanguage).toLowerCase().startsWith('en') ? 'en' : 'fr';
}
const COPY = {
  fr: { imprint:'DARKNIGTHMARE · FRONTIÈRE COLONIALE', language:'LANGUE', eyebrow:'DEUX JEUX · DEUX DESTINÉES', heading:'Choisissez votre affectation.', intro:'La frontière attend. À vous de choisir comment la traverser.', games:'Choix du jeu', twoD:'AVENTURE 2D', threeD:'CARRIÈRE USCM · 3D', tantalus:'Explorez le Tantalus, préparez Echo-9 et menez vos opérations sur la Frontière.', uscm:'Incarnez votre Marine. Vie à bord, voyages, descentes et combats avec votre escouade.', enterTantalus:'REJOINDRE LE TANTALUS', enterUscm:'PRENDRE DU SERVICE', saves:'Chaque jeu conserve sa propre progression.', controls:'FLÈCHES / CROIX · ENTRÉE / A POUR CHOISIR', back:'CHOISIR UN JEU' },
  en: { imprint:'DARKNIGTHMARE · COLONIAL FRONTIER', language:'LANGUAGE', eyebrow:'TWO GAMES · TWO DESTINIES', heading:'Choose your assignment.', intro:'The frontier awaits. Choose how you will cross it.', games:'Choose a game', twoD:'2D ADVENTURE', threeD:'USCM CAREER · 3D', tantalus:'Explore the Tantalus, prepare Echo-9 and lead your operations on the Frontier.', uscm:'Become your Marine. Life aboard ship, voyages, landings and combat with your squad.', enterTantalus:'BOARD THE TANTALUS', enterUscm:'REPORT FOR DUTY', saves:'Each game keeps its own progress.', controls:'ARROWS / D-PAD · ENTER / A TO CHOOSE', back:'CHOOSE A GAME' }
};
export function createLauncherGamepad({move,confirm}) {
  let direction=0,repeatAt=0,confirmDown=true;
  const pressed=(pad,index)=>Boolean(pad.buttons?.[index]?.pressed || pad.buttons?.[index]?.value>.5);
  return (pads,now)=>{
    const pad=Array.from(pads || []).find(p=>p && p.connected!==false);
    if(!pad) { direction=0;confirmDown=true;return; }
    const previous=direction,negative=pressed(pad,12)||pressed(pad,14),positive=pressed(pad,13)||pressed(pad,15);
    const axis=Math.abs(pad.axes?.[0]||0)>=Math.abs(pad.axes?.[1]||0)?pad.axes?.[0]:pad.axes?.[1];
    direction=negative!==positive?(positive?1:-1):negative?0:Math.abs(axis||0)>.55?Math.sign(axis):0;
    if(direction && (direction!==previous || now>=repeatAt)) { move(direction);repeatAt=now+(direction!==previous?400:140); }
    const down=pressed(pad,0);
    if(down && !confirmDown) confirm();
    confirmDown=down;
  };
}
export function mountGameLauncher(document, url = new URL(globalThis.location.href)) {
  const root = document.querySelector('#game-launcher');
  if (!root) return;
  const language = document.querySelector('#launcher-language');
  const cards = [...root.querySelectorAll('.launcher-game')];
  const render = lang => {
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? 'Choose a game · Tantalus / USCM' : 'Choisir un jeu · Tantalus / USCM';
    language.value = lang;
    for (const node of root.querySelectorAll('[data-launch-text]')) node.textContent = COPY[lang][node.dataset.launchText];
    for (const node of root.querySelectorAll('[data-launch-aria]')) node.setAttribute('aria-label', COPY[lang][node.dataset.launchAria]);
    document.querySelector('#launch-tantalus').href = GAME_LAUNCH_ROUTES.tantalus + '#lang=' + lang;
    document.querySelector('#launch-uscm').href = GAME_LAUNCH_ROUTES.uscm + '?lang=' + lang;
  };
  render(launcherLanguage(url, globalThis.navigator?.language));
  const stepPad=createLauncherGamepad({
    move:direction=>{const index=cards.indexOf(document.activeElement);cards[((index<0?0:index)+direction+cards.length)%cards.length]?.focus();},
    confirm:()=>{(cards.includes(document.activeElement)?document.activeElement:cards[0])?.click();}
  });
  let frame=0;
  const poll=now=>{
    if(!root.isConnected) return;
    if(document.visibilityState!=='hidden') {
      try { stepPad(globalThis.navigator?.getGamepads?.() || [],now); } catch { /* The menu also supports keyboard and touch. */ }
    }
    frame=globalThis.requestAnimationFrame(poll);
  };
  if(globalThis.requestAnimationFrame) {
    frame=globalThis.requestAnimationFrame(poll);
    globalThis.addEventListener('pagehide',()=>{globalThis.cancelAnimationFrame(frame);frame=0;});
    globalThis.addEventListener('pageshow',()=>{if(!frame && root.isConnected)frame=globalThis.requestAnimationFrame(poll);});
  }
  language.addEventListener('change', () => {
    const lang = language.value === 'en' ? 'en' : 'fr';
    render(lang);
    globalThis.history?.replaceState(null, '', '#lang=' + lang);
  });
  root.addEventListener('keydown', event => {
    if (!cards.includes(document.activeElement)) return;
    const current = cards.indexOf(document.activeElement);
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1
      : ['ArrowRight','ArrowDown'].includes(event.key) ? (current + 1) % cards.length
      : ['ArrowLeft','ArrowUp'].includes(event.key) ? (current + cards.length - 1) % cards.length : null;
    if (target !== null) { event.preventDefault(); cards[target].focus(); }
    if (event.key === ' ') { event.preventDefault(); document.activeElement.click(); }
  });
}
export async function startTantalus(document) {
  const head = document.querySelector('#tantalus-head');
  const shell = document.querySelector('#tantalus-shell');
  if (!head || !shell) throw new Error('Tantalus document is unavailable.');
  const header = head.content.cloneNode(true), body = shell.content.cloneNode(true);
  const scripts = [...header.querySelectorAll('script'), ...body.querySelectorAll('script')];
  for (const script of scripts) script.remove();
  document.querySelector('#game-launcher')?.remove();
  document.querySelector('[data-launcher-style]')?.remove();
  document.head.append(header);
  document.body.append(body);
  head.remove(); shell.remove();
  document.title = 'ALIENS: TANTALUS FRONTIER';
  const back = document.createElement('a');
  back.href = '/?lang=' + (document.documentElement.lang === 'en' ? 'en' : 'fr'); back.className = 'launcher-tantalus-return'; back.dataset.gameLauncherReturn = '';
  back.textContent = COPY[document.documentElement.lang === 'en' ? 'en' : 'fr'].back;
  // Its small stylesheet has no game selectors and is also available offline.
  const style = document.createElement('link'); style.rel = 'stylesheet'; style.href = '/game-launcher.css'; document.head.append(style);
  // Keep the single return link in the visible menu/header flow, outside game controls.
  const placeBack = () => {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', href = '/?lang=' + lang;
    if (back.getAttribute('href') !== href) back.setAttribute('href', href);
    if (back.textContent !== COPY[lang].back) back.textContent = COPY[lang].back;
    const parent = document.querySelector(document.documentElement.classList.contains('title-mode') ? '#title-menu' : '.topbar .top-metrics');
    if (parent && back.parentElement !== parent) parent.append(back);
  };
  placeBack();
  new MutationObserver(placeBack).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang'] });
  for (const original of scripts) await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    for (const attribute of original.attributes) script.setAttribute(attribute.name, attribute.value);
    script.async = false;
    if (original.src) { script.onload = resolve; script.onerror = () => reject(new Error('Unable to load ' + original.getAttribute('src'))); }
    else { script.textContent = original.textContent; resolve(); }
    document.body.append(script);
  });
}
if (typeof document !== 'undefined') {
  const url = new URL(globalThis.location.href);
  if (isTantalusEntry(url) && document.querySelector('#tantalus-shell')) {
    document.documentElement.lang = launcherLanguage(url, globalThis.navigator?.language);
    startTantalus(document).catch(error => {
      const failure = document.createElement('p'); failure.setAttribute('role','alert');
      failure.textContent = (document.documentElement.lang === 'en' ? 'Unable to start the Tantalus. Reload or choose another game. ' : 'Le Tantalus ne peut pas démarrer. Rechargez ou choisissez un autre jeu. ') + error.message;
      document.body.prepend(failure);
    });
  } else mountGameLauncher(document, url);
}
