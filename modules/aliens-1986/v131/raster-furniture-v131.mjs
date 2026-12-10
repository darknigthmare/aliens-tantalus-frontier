/* Four explicit native furniture compositions reuse two existing V115 PNGs.
 * Colliders, anchors, physical ordering, actors, clocks and saves are read only. */
import{createSpriteStoreV116}from'../v116/sprite-loader-v116.mjs';
const placements=new Map([
 ['v114-sulaco-cryo/v114-sulaco-cryo-body-0',{id:'cryopod-sulaco',x:285,z:47,w:142,d:91,h:48,prop:'v114-sulaco-cryo-prop-0',type:'cryo',anchor:'bodyId'}],
 ['v114-sulaco-cryo/v114-sulaco-cryo-body-1',{id:'cryopod-sulaco',x:454,z:47,w:142,d:91,h:48,prop:'v114-sulaco-cryo-prop-1',type:'cryo',anchor:'bodyId'}],
 ['v114-sulaco-cryo/v114-sulaco-cryo-body-2',{id:'cryopod-sulaco',x:1020,z:52,w:142,d:91,h:48,prop:'v114-sulaco-cryo-prop-2',type:'cryo',anchor:'bodyId'}],
 ['v114-apc/v114-apc-body-0',{id:'apc-monitors',x:311,z:49,w:204,d:104,h:124,prop:'v114-apc-prop-0',type:'display',anchor:'supportId'}],
]);
export function furnitureSelectionV131(body,world){
 const scene=world?.scene,p=placements.get(scene?.id+'/'+body?.id);
 if(!p||body.visual!==undefined||body.material!=='metal'||!Array.isArray(scene.solids)||!Array.isArray(scene.props)||scene.solids.filter(b=>b.id===body.id).length!==1||!scene.solids.includes(body)||!['x','z','w','d','h'].every(k=>body[k]===p[k]))return null;
 const props=scene.props.filter(a=>a.id===p.prop),prop=props[0];
 if(props.length!==1||prop.type!==p.type||prop[p.anchor]!==body.id||prop[p.anchor==='bodyId'?'supportId':'bodyId']!=null||![prop.x,prop.z].every(Number.isFinite)||prop.x<body.x||prop.x>body.x+body.w||prop.z<body.z||prop.z>body.z+body.d||p.anchor==='supportId'&&prop.elevation!==body.h)return null;
 return{id:p.id,prop};
}
export function installRasterFurnitureV131(Renderer,entries){
 if(Renderer.prototype.rasterVersionV131===131)return Renderer;
 const render=Renderer.prototype.render,box=Renderer.prototype.box,prop=Renderer.prototype.prop,contexts=new WeakMap();
 function flush(r,c,p){const item=c.deferred.get(p);if(!item)return;c.deferred.delete(p);r.c.save();try{r.c.globalAlpha=Math.min(r.c.globalAlpha,item.alpha);prop.apply(r,item.args);}finally{r.c.restore();}}
 const sprites=r=>r.rasterSpritesV116||(r.rasterSpritesV116=createSpriteStoreV116(entries));
 Object.defineProperty(Renderer.prototype,'rasterVersionV131',{value:131});
 Renderer.prototype.rasterStatusV131=function(){return{...sprites(this).status(),presentationVersion:131,newImages:0};};
 Renderer.prototype.render=function(world,...args){const previous=contexts.get(this),c={world,painted:new Set(),deferred:new Map()};contexts.set(this,c);try{const result=render.call(this,world,...args);for(const p of [...c.deferred.keys()])if(!c.painted.has(p))flush(this,c,p);return result;}finally{if(previous)contexts.set(this,previous);else contexts.delete(this);}};
 Renderer.prototype.box=function(body,palette){const c=contexts.get(this),s=c&&furnitureSelectionV131(body,c.world);if(!s)return box.call(this,body,palette);const front=this.project({x:body.x+body.w/2,z:body.z+body.d}),rear=this.project({x:body.x+body.w/2,z:body.z}),height=body.h+front.y-rear.y;
  if(![front.x,front.y,rear.x,rear.y,height].every(Number.isFinite)||height<=0||Math.abs(front.x-rear.x)>.001||!sprites(this).draw(this.c,s.id,{x:front.x,y:front.y,width:body.w,height})){const result=box.call(this,body,palette);flush(this,c,s.prop);return result;}
  c.painted.add(s.prop);c.deferred.delete(s.prop);
 };
 Renderer.prototype.prop=function(p,world,palette){const c=contexts.get(this);if(c?.world===world){const body=world.scene.solids?.find(b=>{const s=furnitureSelectionV131(b,world);return s?.prop===p;});if(body){if(c.painted.has(p))return;const s=furnitureSelectionV131(body,world);if(sprites(this).get(s.id)){c.deferred.set(p,{args:[p,world,palette],alpha:this.c.globalAlpha});return;}}}return prop.call(this,p,world,palette);};
 return Renderer;
}
