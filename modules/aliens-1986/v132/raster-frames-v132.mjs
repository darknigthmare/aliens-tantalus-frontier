/* Scenery only. Native V114 owns every opening, contact, objective and panel.
 * Use two slim uprights for openings seen edge-on, never a squeezed elevation. */
import {createSpriteStoreV116} from '../v116/sprite-loader-v116.mjs';
import {ROOMS, exitsFor} from '../v114/src/operation-scenes-v114.mjs';
import {hatchBox} from '../v114/src/contact-v114.mjs';
import {DOOR_FRAME_CONSUMERS_V129} from '../v129/raster-door-frames-v129.mjs';

const passages = new Map(), doors = new Map();
for (const room of ROOMS) {
  const exits = new Map();
  for (const exit of exitsFor(room.id)) {
    const box = hatchBox(exit);
    const north = DOOR_FRAME_CONSUMERS_V129.some(([r,id]) => room.id === r && exit.id === id);
    const face = north ? 'front' : box.w === 24 && box.d === 74 ? 'rail' :
      exit.z > 300 && box.w === 74 && box.d === 24 ? 'reverse' : null;
    if (face) exits.set(box.id,{box,face,exit});
  }
  passages.set(room.id,exits);
  doors.set(room.id,new Map(room.doors.map(d=>[d.id,d])));
}

function validRoom(session,world) {
  return ['operation','inspection'].includes(session?.mode) &&
    ['active','complete','failed'].includes(session.status) &&
    world?.scene?.id === session.roomId && session.worlds?.[session.roomId] === world;
}

function finish(h,open) {
  if (!Number.isInteger(h?.hp) || h.hp < 0 || h.hp > 100 ||
      !Number.isInteger(h.brace) || h.brace < 0 || h.brace > 72) return null;
  if (h.breached === true) return open && !h.hp && !h.brace ? 'breached' : null;
  if (h.breached !== false || !h.hp) return null;
  if (h.brace) return h.hp === 100 ? 'reinforced' : null;
  return h.hp < 100 ? 'damaged' : 'intact';
}

export function linkFrameV132(box,state,world,session) {
  if (!validRoom(session,world) || session.contacts?.schema !== 108 ||
      session.engineering?.schema !== 110) return null;
  const row = passages.get(session.roomId)?.get(box?.id);
  if (!row || Object.keys(box).length !== Object.keys(row.box).length ||
      Object.keys(row.box).some(k=>box[k] !== row.box[k])) return null;
  const {exit,face} = row;
  const link = session.contacts.links?.[exit.linkId];
  const h = session.engineering.links?.[exit.linkId];
  const opening = session.action?.kind === 'link-open' && session.action.id === exit.id;
  if (!h || typeof link?.open !== 'boolean' || state?.structural !== h ||
      state.linkOpen !== link.open || state.opening !== opening) return null;
  const status = finish(h,link.open);
  if (!status || (status !== 'intact' && session.mode !== 'operation')) return null;
  // The original seven north wall faces already use V129 and V130.
  if (face === 'front') return status === 'breached' ? 'frame-breached' : null;
  if (face === 'reverse' && status === 'intact') return 'frame-reverse';
  return face + '-' + status;
}

export function internalFrameV132(door,world,session) {
  if (!validRoom(session,world)) return null;
  const ref = doors.get(session.roomId)?.get(door?.id);
  if (!ref || !['x','z','w','d','h'].every(k=>door[k] === ref[k]) ||
      world.scene.doors.find(d=>d.id===ref.id) !== door ||
      typeof world.doors?.[ref.id]?.open !== 'boolean') return null;
  return 'rail-intact';
}

export function frameLayoutV132(asset,box,project) {
  const a = project(box), b = project({x:box.x+box.w,z:box.z+box.d});
  const top = a.y-box.h, height = b.y-top, width = b.x-a.x;
  if (![a.x,b.x,b.y,top].every(Number.isFinite) || width<=0 || height<=0) return null;
  const [l,t,r,f] = asset.bbox, sw = r-l, sh = f-t;
  const aperture = [a.x-1,top-1,width+2,height+2];
  if (asset.id.startsWith('rail-')) {
    // A continuous central segment can repeat along extra tall airlocks.
    // Never stretch a foot plate or draw over the native status light.
    const scale = Math.min(height/sh, 10/sw);
    const dw = sw*scale, dh = sh*scale;
    const pieces = [];
    for (const x of [a.x-1-dw,b.x+1]) {
      if (dh >= height-.001) pieces.push([l,t,sw,sh,x,top,dw,dh]);
      else {
        const cap = Math.floor(sh*.2);
        const capSize = cap*scale;
        pieces.push([l,t,sw,cap,x,top,dw,capSize]);
        const step = (sh-2*cap)*scale;
        for (let y=top+capSize;y<b.y-capSize-.001;y+=step) {
          const h = Math.min(step,b.y-capSize-y);
          pieces.push([l,t+cap,sw,h/scale,x,y,dw,h]);
        }
        pieces.push([l,f-cap,sw,cap,x,b.y-capSize,dw,capSize]);
      }
    }
    return {pieces,aperture};
  }
  const [x0,y0,x1,y1] = asset.opening;
  const scale = Math.max(width/(x1-x0),height/(y1-y0));
  const x = (a.x+b.x)/2 - (x0+x1)/2*scale, y = b.y-y1*scale;
  return {aperture,pieces:[[l,t,sw,sh,x+l*scale,y+t*scale,sw*scale,sh*scale]]};
}

export function installFramesV132(Renderer,entries) {
  const proto = Renderer.prototype;
  if (proto.rasterVersionV132 === 132) return;
  const previous = proto.rasterHatchSurfaceV116, stores = new WeakMap();
  const art = new Map(entries.map(e=>[e.id,e]));
  Object.defineProperty(proto,'rasterVersionV132',{value:132});
  function paint(renderer,id,box) {
    if (!id) return;
    if (!stores.has(renderer)) stores.set(renderer,{
      sprites:createSpriteStoreV116(entries),failed:new Set(),draws:new Map()
    });
    const cache = stores.get(renderer);
    if (cache.failed.has(id)) return;
    const record = cache.sprites.get(id);
    if (!record) return;
    const layout = frameLayoutV132(art.get(id),box,p=>renderer.project(p));
    if (!layout) return;
    const c = renderer.c;
    c.save();
    try {
      const [x,y,w,h]=layout.aperture;
      c.beginPath();
      c.rect(x-100,y-100,w+200,h+200);
      c.rect(x,y,w,h);
      c.clip('evenodd');
      for (const args of layout.pieces) c.drawImage(record.image,...args);
      cache.draws.set(id,(cache.draws.get(id)||0)+1);
    } catch { cache.failed.add(id); }
    finally { c.restore(); }
  }
  proto.rasterHatchSurfaceV116 = function(box,state) {
    const result = previous.call(this,box,state);
    const s = this.session, world = s?.worlds?.[s.roomId];
    paint(this,linkFrameV132(box,state,world,s),box);
    return result;
  };
  proto.rasterInternalFrameV132 = function(door,world) {
    paint(this,internalFrameV132(door,world,this.session),door);
  };
  proto.frameStatusV132 = function() {
    const c=stores.get(this);
    return c && {draws:Object.fromEntries(c.draws),failed:[...c.failed],images:c.sprites.status()};
  };
}
