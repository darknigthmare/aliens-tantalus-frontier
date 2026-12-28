import { ENEMY_REFERENCE_VARIANTS_V251 as specimens } from './enemy-reference-variants-v251.js';
import { getXenoReferenceAnimationV252, drawXenoReferenceFrameV252, isXenoReferenceAnimationReadyV252 } from './xeno-reference-animation-v252.js';
import { getXenoReferenceActionsV253, drawXenoReferenceActionV253 } from './xeno-reference-actions-v253.js';

const labels = {
  fr:['Déplacement','Attaque','Garde','Impact','Chute'],
  en:['Movement','Attack','Guard','Impact','Fall']
};
const starts = [0,4,8,10,12,16];
const load = async (doc,asset) => {
  const img = doc.createElement('img');
  img.src = asset.path;
  await img.decode();
  if (!isXenoReferenceAnimationReadyV252(img,asset)) throw new Error('Invalid specimen');
  return img;
};

/** A user-driven light table. Only the inspected specimen is fetched. The
 * left image is the game's neutral reconstruction, never labelled as a scan. */
export function openXenoTrialsInspectionV253(root,profileId,english = false) {
  const doc = root.ownerDocument, specimen = specimens.find(d => d.id === profileId);
  if (!specimen || root.querySelector('.xt-inspection-v253')) return;
  const dialog = doc.createElement('dialog'), t = (fr,en) => english ? en : fr;
  dialog.className = 'xt-inspection-v253';
  dialog.setAttribute('aria-label',t('Comparatif des poses','Pose comparison'));
  dialog.innerHTML = `<header><strong>MIRE / ${t('MORPHOLOGIE','MORPHOLOGY')}</strong>
    <button class="button" type="button" autofocus data-close>${t('Fermer','Close')}</button></header>
    <div class="xt-compare-bar"><select data-subject aria-label="${t('Spécimen','Specimen')}"></select>
      <select data-clip aria-label="${t('Cycle','Cycle')}"></select>
      <label>Zoom <input type="range" min="1" max="3" value="1" step=".25"></label>
      <button class="button" type="button" data-pixels aria-pressed="false">${t('Pixels natifs','Native pixels')} 1:1</button></div>
    <div class="xt-compare-views">
      <section><h3>${t('Pose de base','Base pose')}</h3><div tabindex="0"><canvas width="820" height="680"></canvas></div></section>
      <section><h3 aria-live="polite"></h3><div tabindex="0"><canvas width="820" height="680"></canvas></div></section>
    </div>
    <div class="xt-compare-bar"><button class="button" data-prev type="button">← ${t('Précédente','Previous')}</button>
      <output></output><button class="button" data-next type="button">${t('Suivante','Next')} →</button></div>
    <p role="status"></p>`;
  const subject = dialog.querySelector('[data-subject]'), clip = dialog.querySelector('[data-clip]');
  const names = labels[english ? 'en' : 'fr'];
  const option = (parent,value,name) => {
    const item = doc.createElement('option'); item.value = value; item.textContent = name; parent.append(item);
  };
  specimens.forEach(d => option(subject,d.id,d.name));
  names.forEach((name,i) => option(clip,i,name));
  subject.value = profileId;
  const [base,pose] = Array.from(dialog.querySelectorAll('canvas'),canvas => canvas.getContext('2d'));
  const info = dialog.querySelector('[role=status]'), counter = dialog.querySelector('output');
  const [baseTitle,poseTitle] = dialog.querySelectorAll('.xt-compare-views h3');
  const pixels = dialog.querySelector('[data-pixels]'), zoom = dialog.querySelector('input');
  let index = 6, pictures, request = 0, native = false;
  function center(ctx) {
    const pane = ctx.canvas.parentElement;
    pane.scrollLeft = (pane.scrollWidth - pane.clientWidth)/2;
    pane.scrollTop = (pane.scrollHeight - pane.clientHeight)/2;
  }
  function size(ctx,w,h) {
    if(ctx.canvas.width !== w) ctx.canvas.width = w;
    if(ctx.canvas.height !== h) ctx.canvas.height = h;
    ctx.canvas.style.width = native ? w + 'px' : Number(zoom.value) * 100 + '%';
  }
  function drawBase() {
    const { art,images,placement } = pictures;
    const [l,,r,b] = art.alphaBounds, scale = placement.height / art.sourceHeight;
    const label = t('Pose de base','Base pose');
    baseTitle.textContent = native ? label + ' · ' + art.sourceWidth + '×' + art.sourceHeight : label;
    if (native) {
      size(base,art.sourceWidth,art.sourceHeight);
      base.drawImage(images.get(art.path),0,0);
    } else {
      size(base,820,680);
      base.drawImage(images.get(art.path),410-(l+r)*scale/2,638-b*scale,art.sourceWidth*scale,placement.height);
    }
    center(base);
  }
  function paint() {
    const group = starts.findIndex((start,i) => start <= index && index < starts[i+1]);
    clip.value = group;
    poseTitle.textContent = names[group] + ' · ' + (index-starts[group]+1) + '/' + (starts[group+1]-starts[group]);
    counter.textContent = (index+1) + ' / 16';
    pose.clearRect(0,0,pose.canvas.width,pose.canvas.height);
    if (!pictures) return;
    const { art,walk,actions,images,placement } = pictures;
    if (native) {
      const sheet = index < 4 ? walk : actions;
      const [x,y,w,h] = sheet.frames[index < 4 ? index : index-4].rect;
      poseTitle.textContent += ' · ' + w + '×' + h;
      size(pose,w,h);
      pose.drawImage(images.get(sheet.path),x,y,w,h,0,0,w,h);
      center(pose);
      return;
    }
    size(pose,820,680);
    if (index < 4) drawXenoReferenceFrameV252(pose,art,images,walk.frames[index],placement);
    else drawXenoReferenceActionV253(pose,art,images,{index:index-4},placement);
  }
  async function refresh() {
    const token = ++request;
    pictures = null; base.clearRect(0,0,base.canvas.width,base.canvas.height); paint();
    info.textContent = t('Lecture des poses…','Loading poses…');
    const art = specimens.find(d => d.id === subject.value);
    const walk = getXenoReferenceAnimationV252(art), actions = getXenoReferenceActionsV253(art);
    try {
      const assets = [art,walk,actions];
      const images = new Map(await Promise.all(assets.map(async asset => [asset.path,await load(doc,asset)])));
      if (token !== request || !dialog.open) return;
      const [l,top,r,b] = art.alphaBounds;
      const radius = Math.max(actions.extent,(r-l)/(b-top)*.65,...walk.frames.map(f =>
        Math.max(f.pivot.x*f.rect[2]-f.alphaBounds[0],f.alphaBounds[2]-f.pivot.x*f.rect[2])/(f.alphaBounds[3]-f.alphaBounds[1])));
      const scale = Math.min(596,386/radius)/(b-top);
      const placement = {x:410,y:638,height:scale*art.sourceHeight,anchor:'opaque-bottom',facing:art.sourceFacing};
      pictures = {art,walk,actions,images,placement};
      info.textContent = english ? 'Game adaptations · Base pose and 16 frames at the same scale.' : art.referenceFeatures.join(' · ');
      drawBase(); paint(); center(pose);
    } catch {
      if (token === request) info.textContent = t('Comparaison indisponible pour ce spécimen.','Comparison unavailable for this specimen.');
    }
  }
  function step(delta) { index = (index + delta + 16) % 16; paint(); }
  subject.onchange = refresh;
  clip.onchange = () => { index = starts[Number(clip.value)]; paint(); };
  dialog.querySelector('[data-prev]').onclick = () => step(-1);
  dialog.querySelector('[data-next]').onclick = () => step(1);
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  pixels.onclick = () => {
    native = !native;
    zoom.disabled = native;
    pixels.setAttribute('aria-pressed',String(native));
    if (pictures) { drawBase(); paint(); center(pose); }
  };
  zoom.oninput = () => {
    for (const ctx of [base,pose]) {
      size(ctx,820,680); center(ctx);
    }
  };
  // On the common scale a single drag keeps both anatomical regions aligned.
  for (const [from,to] of [[base,pose],[pose,base]]) {
    const pane = from.canvas.parentElement, peer = to.canvas.parentElement;
    pane.onscroll = () => {
      if (native || zoom.value === '1') return;
      peer.scrollTo(pane.scrollLeft,pane.scrollTop);
    };
  }
  dialog.addEventListener('keydown',event => {
    event.stopPropagation();
    if (event.target.tagName !== 'BUTTON' || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault(); step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  dialog.addEventListener('close',() => { request++; pictures = null; dialog.remove(); },{ once:true });
  root.append(dialog); dialog.showModal(); void refresh();
}
