/* Three missing static states supplement the preserved V116 presentation.
   A selected state is not a full animation cycle or a new campaign event. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';

export function woundedHicksAssetIdV124(actor, session = null) {
  if ((actor?.appearanceId || actor?.id) !== 'hicks' || actor.alive !== true
    || !Number.isFinite(actor.hp) || actor.hp <= 0 || actor.hp > 35
    || actor.route?.length || actor.walking || actor.kind === 'player'
    || actor.order === 'cover' || actor.aim || actor.clock > 0
    || actor.hurt > 0 || actor.invulnerable > 0 || actor.reload > 0 || actor.reloading
    || actor.phase && actor.phase !== 'idle') return null;
  const action = session?.action, post = session?.tactics?.posts?.[actor.id];
  if (action && (action.id === actor.id || action.targetId === actor.id)
    || post && !post.arrived) return null;
  return 'hicks-wounded-right';
}

/** Use real low-health/rest state only. No flags, health, routes or saves are
 * changed; the prior renderer handles motion, healthy actors and failed loads. */
export function installRasterStatesV124(Renderer, entries) {
  const previous = Renderer.prototype.actor;
  const stores = new WeakMap();
  Renderer.prototype.actor = function(actor, world) {
    const id = woundedHicksAssetIdV124(actor, this.session);
    if (!id) return previous.call(this, actor, world);
    let store = stores.get(this);
    if (!store) {store = createSpriteStoreV116(entries.filter(entry => entry.id === id));stores.set(this, store);}
    if (!store.has(id) || !store.get(id)) return previous.call(this, actor, world);
    const p = this.project(actor), c = this.c;
    c.beginPath();c.ellipse(p.x,p.y+3,23,6,0,0,Math.PI*2);c.fillStyle='#00000068';c.fill();
    store.draw(c,id,{x:p.x,y:p.y,height:101,flip:(actor.facing||1)<0});
  };
}
