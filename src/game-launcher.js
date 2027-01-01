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
  fr: {
    language:'Langue', heading:'Choix du jeu', games:'Choisir un jeu', sound:'Ambiance sonore',
    twoD:'Campagne 2D', threeD:'Carrière 3D',
    tantalus:'À bord du Tantalus, prenez le commandement d’Echo-9 et préparez chaque mission.',
    uscm:'Rejoignez le VESTA-6. Pilotez la navette et combattez au sol avec votre escouade.',
    enterTantalus:'Embarquer', enterUscm:'Prendre du service',
    saves:'Sauvegardes séparées', controls:'Flèches ou croix pour choisir · Entrée ou A pour lancer', back:'CHOISIR UN JEU'
  },
  en: {
    language:'Language', heading:'Game selection', games:'Choose a game', sound:'Ambient sound',
    twoD:'2D campaign', threeD:'3D career',
    tantalus:'Take command of Echo-9 aboard the Tantalus and plan each mission.',
    uscm:'Join the VESTA-6. Fly the dropship and fight alongside your squad on the ground.',
    enterTantalus:'Board the Tantalus', enterUscm:'Report for duty',
    saves:'Separate saves', controls:'Arrows or D-pad to select · Enter or A to launch', back:'CHOOSE A GAME'
  }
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
// The menu owns no saved state. Images are only requested on the selector,
// even when /tantalus/ shares its HTML. Links remain usable without the art.
function loadScene(frame) {
  const img = frame.ownerDocument.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  img.draggable = false;
  img.addEventListener('load', () => img.classList.add('is-ready'), {once:true});
  img.addEventListener('error', () => img.remove(), {once:true});
  frame.append(img);
  img.src = frame.dataset.scene;
}

function atmosphere(frame, rain) {
  const c = frame.ownerDocument.createElement('canvas'), ctx = c.getContext?.('2d');
  if (!ctx) return () => {};
  frame.append(c);
  const pts=Array.from({length:rain?94:35},()=>[Math.random(),Math.random(),Math.random()]);
  let w=0,h=0;
  return time => {
    const width=Math.min(1920,frame.clientWidth),height=Math.min(1250,frame.clientHeight);
    if (w!==width||h!==height) {
      w=c.width=width;
      h=c.height=height;
    }
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle=rain?'#dbc9b4':'#e0f9ff';
    for (const [x,y,a] of pts) {
      const t=time*.001,px=(x+t*(rain?-.046:.001)%1+1)%1*w,py=(y+t*(rain?.46+a*.37:.002))%1*h;
      ctx.beginPath();
      ctx.globalAlpha=rain?.05+a*.18:.21+a*.3+.16*Math.sin(t*.6+y*33);
      ctx.lineWidth=.6+a;
      ctx.moveTo(px,py);
      ctx.lineTo(px+(rain?-1.4:.25),py+(rain?6+a*10:1));
      ctx.stroke();
    }
  };
}

// A quiet fan and filtered rain. The control explicitly starts both after
// a gesture. A hidden tab suspends audio, including a history-cache entry.
function bed(button) {
  let context,fan,rain,enabled=false,leaving=false;
  const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Context)button.hidden=true;
  const hush=()=>{
    if(context?.state==='running')context.suspend().catch(()=>{});
  };
  const visible=()=>{
    if (enabled&&!leaving&&button.ownerDocument.visibilityState!=='hidden')context?.resume().catch(()=>{});
    else hush();
  };
  function source(buffer,hz,type) {
    const stream=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    stream.buffer=buffer;stream.loop=true;
    filter.type=type;filter.frequency.value=hz;
    gain.gain.value=0;
    stream.connect(filter);filter.connect(gain);gain.connect(context.destination);stream.start();
    return gain.gain;
  }
  function change(index,exit=false) {
    if(!context)return;
    const time=context.currentTime;
    fan.setTargetAtTime(exit?.005:index===1?.1:.22,time,exit?.09:.4);
    rain.setTargetAtTime(exit?.005:index===1?.034:.006,time,exit?.09:.38);
  }
  function toggle(index) {
    try {
      if(!context){
        context=new Context();
        const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate),s=noise.getChannelData(0);
        for(let i=0;i<s.length;i++)s[i]=2*Math.random()-1;
        fan=source(noise,160,'lowpass');
        rain=source(noise,2800,'bandpass');
      }
      enabled=!enabled;
      button.setAttribute('aria-pressed',String(enabled));change(index);visible();
    } catch {enabled=false;button.hidden=true;hush();}
  }
  return {change,toggle,visible,pause(){leaving=true;hush();},restore(index){leaving=false;change(index);visible();}};
}

export function mountGameLauncher(document, url = new URL(globalThis.location.href)) {
  const root = document.querySelector('#game-launcher');
  if (!root) return;
  const language = document.querySelector('#launcher-language'),audio=document.querySelector('#launcher-audio');
  const games = [...root.querySelectorAll('.launcher-game')],frames=games.map(a=>a.querySelector('.launcher-art'));
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const sound=bed(audio);
  let paint=[],lastPaint=0,frame=0,selected=-1,travel=null;
  const render = lang => {
    const text=COPY[lang];
    document.documentElement.lang = lang;
    document.title = text.games+' · Tantalus / USCM';
    language.value = lang;
    for (const node of root.querySelectorAll('[data-launch-text]')) node.textContent = text[node.dataset.launchText];
    for (const node of root.querySelectorAll('[data-launch-aria]')) node.setAttribute('aria-label', text[node.dataset.launchAria]);
    games[0].href = GAME_LAUNCH_ROUTES.tantalus + '#lang=' + lang;
    games[1].href = GAME_LAUNCH_ROUTES.uscm + '?lang=' + lang;
  };
  render(launcherLanguage(url, globalThis.navigator?.language));
  frames.forEach(loadScene);
  function select(index,focus=false){
    if(travel!==null)return;
    games.forEach((g,i)=>g.classList.toggle('is-selected',i===index));
    if(index!==selected)sound.change(index);
    selected=index;
    if(focus)games[index].focus({preventScroll:false});
  }
  function move(direction){
    select(selected<0?(direction>0?1:0):(selected+direction+games.length)%games.length,true);
  }
  const action=()=>games[Math.max(0,selected)].click();
  const stepPad=createLauncherGamepad({move,confirm:action});
  const poll=now=>{
    if(!root.isConnected)return;
    if(document.visibilityState!=='hidden'&&travel===null) {
      try {stepPad(globalThis.navigator?.getGamepads?.() || [],now);} catch { /* Optional input. */ }
      if(!motion?.matches&&now-lastPaint>41) {
        if(!paint.length)paint=frames.map((f,i)=>atmosphere(f,i===1));
        for(const draw of paint)draw(now);
        lastPaint=now;
      }
    }
    frame=globalThis.requestAnimationFrame(poll);
  };
  function resume(){
    if(travel!==null)globalThis.clearTimeout(travel);
    travel=null;root.classList.remove('is-leaving');
    sound.restore(selected);
    if(!frame&&root.isConnected&&globalThis.requestAnimationFrame)frame=globalThis.requestAnimationFrame(poll);
  }
  resume();
  globalThis.addEventListener('pagehide',()=>{
    globalThis.cancelAnimationFrame?.(frame);frame=0;sound.pause();stepPad([],0);
  });
  globalThis.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',sound.visible);
  audio.addEventListener('click',()=>sound.toggle(selected));
  root.querySelector('.launcher-settings').addEventListener('focusin',()=>select(-1));
  language.addEventListener('change', () => {
    const lang = language.value === 'en' ? 'en' : 'fr';
    render(lang);
    const next=new URL(globalThis.location.href);
    next.searchParams.set('lang',lang);
    if(next.hash.startsWith('#lang='))next.hash='';
    globalThis.history?.replaceState(null, '', next);
  });
  games.forEach((game,index)=>{
    game.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch')return;
      if(games.includes(document.activeElement)&&document.activeElement!==game)document.activeElement.blur();
      select(index);
    });
    game.addEventListener('pointerleave',()=>select(games.indexOf(document.activeElement)));
    game.addEventListener('focus',()=>select(index));
    game.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||motion?.matches)return;
      e.preventDefault();
      if(travel!==null)return;
      select(index);sound.change(index,true);
      root.classList.add('is-leaving');
      travel=globalThis.setTimeout(()=>globalThis.location.assign(game.href),264);
    });
  });
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||travel!==null)return;
    const active=document.activeElement;
    if(active!==document.body&&!games.includes(active))return;
    if(e.key==='Home')select(0,true);
    else if(e.key==='End')select(games.length-1,true);
    else if(['ArrowRight','ArrowDown'].includes(e.key))move(1);
    else if(['ArrowLeft','ArrowUp'].includes(e.key))move(-1);
    else if(e.key===' '||e.key==='Enter'){if(!e.repeat)action();}
    else return;
    e.preventDefault();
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
