/* Non-canonical game-defeat poses, never a new campaign event or filmed death.
 * Living actors, weapons, injury reactions and every earlier owner are delegated. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';
import {OPERATION_ROOMS} from '../v114/src/operation-scenes-v114.mjs';
const IDS=new Set(['hicks','hudson']);
export function defeatedMarineSelectionV127(actor,world,session) {
  if(!actor || !session || session.mode!=='operation' || session.status!=='failed' ||
    session.paused!==true || !OPERATION_ROOMS.includes(session.roomId) ||
    session.worlds?.[session.roomId]!==world || world?.scene?.id!==session.roomId ||
    !world.actors?.includes(actor) || !session.team?.includes(actor) ||
    actor.roomId!==session.roomId || !IDS.has(actor.id) ||
    (actor.appearanceId||actor.id)!==actor.id || actor.kind!=='ally' ||
    actor.role!=='marine' || actor.recruited!==true || actor.alive!==false ||
    actor.hp!==0 || actor.phase!=='dead') return null;
  return {id:actor.id+'-defeated-right',baseId:actor.id+'-idle-right'};
}
export function defeatedMarineGeometryV127(record,base) {
  if(!record || !base)return null;
  // Keep the source's long dimension at the same natural scale as the standing
  // reference. A horizontal body must not be stretched to the 101px idle height.
  const scale=101/(base.bbox[3]-base.bbox[1])*
    Math.max(base.width,base.height)/Math.max(record.width,record.height);
  return {height:(record.bbox[3]-record.bbox[1])*scale};
}
export function installRasterDefeatsV127(Renderer,entries) {
  if(Renderer.prototype.rasterVersionV127===127)return Renderer;
  Object.defineProperty(Renderer.prototype,'rasterVersionV127',{value:127});
  const previous=Renderer.prototype.actor,previousRender=Renderer.prototype.render,stores=new WeakMap(),frames=new WeakMap();
  const redraw=r=>globalThis.requestAnimationFrame?.(()=>{
    const frame=frames.get(r),s=frame?.options?.session;
    if(frame&&s?.worlds?.[s.roomId]===frame.world&&s.team.some(a=>defeatedMarineSelectionV127(a,frame.world,s)))
      r.render(frame.world,frame.options);
  });
  const sprites=r=>{if(!stores.has(r))stores.set(r,createSpriteStoreV116(entries.filter(a=>
    ['hicks-defeated-right','hudson-defeated-right','hicks-idle-right','hudson-idle-right'].includes(a.id)),{
      imageFactory:()=>{const image=new globalThis.Image();image.addEventListener?.('load',()=>redraw(r));image.addEventListener?.('error',()=>redraw(r));return image;}
    }));return stores.get(r);};
  Renderer.prototype.render=function(world,options){frames.set(this,{world,options});return previousRender.call(this,world,options);};
  Renderer.prototype.rasterDefeatStatusV127=function(){return sprites(this).status();};
  Renderer.prototype.actor=function(actor,world){
    const selection=defeatedMarineSelectionV127(actor,world,this.session);
    if(!selection)return previous.call(this,actor,world);
    const store=sprites(this),record=store.get(selection.id),base=store.get(selection.baseId);
    if(!record||!base)return previous.call(this,actor,world);
    const p=this.project(actor),c=this.c,geometry=defeatedMarineGeometryV127(record.asset,base.asset);
    c.beginPath();c.ellipse(p.x,p.y+3,23,6,0,0,Math.PI*2);c.fillStyle='#00000068';c.fill();
    store.draw(c,selection.id,{x:p.x,y:p.y,...geometry,flip:(actor.facing||1)<0});
  };
  Renderer.prototype.rasterDefeatPanelV127=function(name,session){
    const doc=globalThis.document,world=session?.worlds?.[session.roomId],active=Boolean(name==='death-panel'&&
      session?.team?.some(a=>defeatedMarineSelectionV127(a,world,session)));
    if(!doc?.documentElement||!doc.getElementById('play'))return false;
    if(!doc.getElementById('aliens-defeat-style-v127')){
      const style=doc.createElement('style');style.id='aliens-defeat-style-v127';
      style.textContent='html.aliens-defeat-v127 #death-panel{inset:auto 12px 12px;max-width:680px;max-height:34dvh;background:#08130feb;border:1px solid #718775;border-radius:6px;overflow:auto}html.aliens-defeat-v127 #death-panel .wrap{padding:10px 14px}html.aliens-defeat-v127 #death-panel h2{font-size:20px;margin:4px 0}html.aliens-defeat-v127 #death-panel p{margin:4px 0;font-size:13px}html.aliens-defeat-v127 #death-panel button{padding:9px 12px;margin:4px 4px 0 0}';
      doc.head.appendChild(style);
    }
    doc.documentElement.classList.toggle('aliens-defeat-v127',active);
    if(active)doc.getElementById('play').hidden=false;
    return active;
  };
  return Renderer;
}
