import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withTantalusInteriorV195, HUB_INTERIOR_ASSETS_V195 } from '../src/tantalus-interior-runtime-v195.js';
import { HUB_DECOR_ASSETS_V194 } from '../src/tantalus-decor-runtime-v194.js';
import { HUB_DECKS } from '../src/hub-game.js';
const ctx=new Proxy({}, {get:()=>(...args)=>{}});
const images=new Map([...HUB_DECOR_ASSETS_V194,...HUB_INTERIOR_ASSETS_V195].map(a=>[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]));
class Base{
  constructor(){this.active=true;this.events=[];this.room=HUB_DECKS[0].rooms[0];}
  ensureHubDecorAssetsV194(){return images;}
  decorActiveV194(){return this.active;}
  recordHubDecorV194(k,r){return r;}
  paintHubDecorWallV194(){this.events.push('fallback-wall');return null;}
  paintHubDecorFurnishingV194(){this.events.push('fallback-prop');return null;}
  drawTantalusWallDoorMountsV193(){this.events.push('bay');}
  draw(){this.events=[];this.events.push('wall');this.prepareTantalusDoorBaysV195(ctx,this.room);this.events.push('equipment');this.drawTantalusWallDoorMountsV193(ctx,this.room);this.events.push('actors');}
  getSnapshot(){return{saveSchema:52};}
}
test('door bay back material paints once before equipment even when the legacy late pass calls it again',()=>{
  const game=new (withTantalusInteriorV195(Base))();for(let frame=0;frame<2;frame++){game.draw();assert.deepEqual(game.events,['wall','bay','equipment','actors']);assert.deepEqual(game.getSnapshot().tantalusInteriorV195.paintedDoorBayRooms,['bridge']);}
  assert.equal(game.getSnapshot().saveSchema,52);
});
test('pending and outside-volume callbacks preserve native fallbacks and add no world or actor state',()=>{
  const game=new (withTantalusInteriorV195(Base))();game.active=false;
  assert.equal(game.paintHubDecorWallV194(ctx,game.room),null);assert.equal(game.paintHubDecorFurnishingV194(ctx,{}),null);
  assert.equal(game.paintHubDecorMetalV195(ctx,{bounds:{x:1,y:2,w:3,h:4}}),null);
  assert.equal(game.paintHubDecorElevatorCabinV195(ctx,{}),null);
  assert.deepEqual(game.events,['fallback-wall','fallback-prop']);assert.equal(HUB_DECOR_ASSETS_V194.length,10);assert.equal(HUB_INTERIOR_ASSETS_V195.length,10);
});

test('closed-bed pending-image fallback remains in the same rear phase and cannot be repainted after actors',async()=>{
  const {withTantalusDecorV194}=await import('../src/tantalus-decor-runtime-v194.js');
  class CryoBase{
    constructor(){this.state={deck:0};this.v51Vents=[];this.player={x:4500,y:532,w:44,h:92};}
    currentTantalusVolumeV193(){return{id:'cryo-bay'};}
    prologueSceneryAllowedV188(){return true;}
    drawRoomModule(){return'native-wall';}
    draw(){return this.drawRoomModule(ctx,HUB_DECKS[0].rooms.find(r=>r.id==='cryo-bay'));}
  }
  const game=new (withTantalusDecorV194(CryoBase))();game.hubDecorImagesV194=new Map();
  assert.equal(game.draw(),'native-wall');assert.deepEqual([...game.hubDecorCryoBackPaintedV194],[1,2,4]);
  assert.equal(game.hubDecorReceiptsV194.size,0,'Native fallback is not falsely reported as a loaded raster');
  assert.deepEqual(game.player,{x:4500,y:532,w:44,h:92});
});

test('the actual native hangar actor reaches the booth painter at its catwalk support',async()=>{
  const {DROPSHIP_HANGAR_ART_V55}=await import('../src/hub-art-runtime-v55.js');
  const game=new (withTantalusInteriorV195(Base))(),entry=DROPSHIP_HANGAR_ART_V55.controlBooth;
  assert.ok(DROPSHIP_HANGAR_ART_V55.renderStack.includes(entry));
  const receipt=game.paintHubDecorBoothV195(ctx,entry,entry.renderBounds);
  assert.ok(receipt?.handled);assert.equal(receipt.cell,'booth');assert.equal(receipt.footY,316);
  assert.equal(game.paintHubDecorBoothV195(ctx,{...entry,id:'unknown-actor'},entry.renderBounds),null);
});

test('native storefront architecture also follows the bay back pass before RoomLife starts',async()=>{
  const {withHubArmoryStorefrontV169}=await import('../src/hub-armory-scene-v169.js');
  class StoreBase extends Base{drawHubRoomDressingV136(){this.events.push('life');}}
  class Game extends withTantalusInteriorV195(withHubArmoryStorefrontV169(StoreBase)){
    drawArmoryStorefrontVariantV169(){this.events.push('storefront');return{drawn:1};}
  }
  const game=new Game();game.drawHubRoomDressingV136(ctx,{id:'armory',xStart:1280});
  assert.deepEqual(game.events,['bay','storefront','life']);
});
