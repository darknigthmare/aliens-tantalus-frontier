import assert from 'node:assert/strict';
import test from 'node:test';
import {withTantalusLevelDesignV196,HUB_TANTALUS_LEVEL_ASSETS_V196 as assets} from '../src/tantalus-level-design-runtime-v196.js';
import {withHubSpatialDesignV136,getHubSpatialPlanV136} from '../src/hub-spatial-design-v136.js';
import {HUB_DECKS} from '../src/hub-game.js';
import {HUB_ANNEX_BY_ID_V137} from '../src/hub-annex-registry-v137.js';
import {getHubAnnexRuntimeGeometryV139} from '../src/hub-annex-runtime-geometry-v139.js';
import {getHubRoomLifePlanV136} from '../src/hub-room-life-v136.js';
const images=new Map(assets.map(a=>[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]));
const fixture=()=>{let depth=0;const calls=[];const ctx=new Proxy({save(){depth++;},restore(){assert.ok(depth>0);depth--;},createLinearGradient(){return{addColorStop(){}};}},{get:(o,k)=>k in o?o[k]:(...args)=>{calls.push([k,...args]);}});return{ctx,calls,balanced:()=>assert.equal(depth,0)};};
class Base{constructor(){this.active=true;this.events=[];}decorActiveV194(){return this.active;}ensureHubDecorAssetsV194(){return images;}paintHubDecorServicesV194(){this.events.push('fallback-services');return null;}paintHubDecorFurnishingV194(){this.events.push('fallback-item');return null;}draw(){return'native';}getSnapshot(){return{};}}
test('native structure frame consumes floor and ceiling raster before its native seams, posts and all actors',()=>{
 const game=new(withTantalusLevelDesignV196(withHubSpatialDesignV136(Base)))(),f=fixture(),room=HUB_DECKS[1].rooms.find(r=>r.id==='medical');
 assert.ok(game.drawHubSpatialRearV136(f.ctx,room));const receipts=game.getSnapshot().tantalusLevelDesignV196.receipts;
 assert.ok(receipts.some(r=>r.key==='rear-floor:medical'));assert.ok(receipts.some(r=>r.key==='ceiling:medical'));const first=f.calls.findIndex(c=>c[0]==='drawImage');assert.ok(first>=0);assert.ok(f.calls.slice(first).some(c=>c[0]==='strokeRect'));f.balanced();
});
test('the real instrument callback preserves native hand glyphs and every available housing is painted before those glyphs',()=>{
 const game=new(withTantalusLevelDesignV196(Base))(),room=HUB_DECKS[0].rooms[0],entry=getHubRoomLifePlanV136(room).items.find(i=>i.kind==='chronometers'),f=fixture();
 const r=game.paintHubDecorFurnishingV194(f.ctx,entry,{roomId:'bridge'});assert.equal(r.nativeFacesPainted,3);assert.equal(f.calls.filter(c=>c[0]==='ellipse').length,3);assert.ok(f.calls.findIndex(c=>c[0]==='drawImage')<f.calls.findIndex(c=>c[0]==='ellipse'));f.balanced();
});
test('native evacuation sockets are reserved before furnishing admission and both complete pods paint after the real rear frame',()=>{
 const game=new(withTantalusLevelDesignV196(withHubSpatialDesignV136(Base)))(),room=getHubAnnexRuntimeGeometryV139({...HUB_ANNEX_BY_ID_V137['escape-pods'],xStart:0}),f=fixture();
 const p=getHubSpatialPlanV136(room);assert.equal(p.reservations.filter(r=>r.role==='evacuation-bay-v196').length,2);
 game.drawHubSpatialRearV136(f.ctx,room);const r=game.getSnapshot().tantalusLevelDesignV196.receipts.find(r=>r.key==='evacuation:escape-pods');assert.equal(r.painted.length,2);assert.deepEqual(r.omitted,[]);assert.deepEqual(r.collisionSegments,[]);f.balanced();
});
test('inactive volume painters retain fallback ownership and never emit new raster or controls',()=>{
 const game=new(withTantalusLevelDesignV196(Base))(),f=fixture(),room=HUB_DECKS[0].rooms[0];game.active=false;
 assert.equal(game.paintTantalusCeilingFrameV196(f.ctx,room,getHubSpatialPlanV136(room)),null);
 assert.equal(game.paintHubRearServiceFloorV196(f.ctx,room,getHubSpatialPlanV136(room)),null);
 assert.equal(game.paintHubDecorFurnishingV194(f.ctx,{},{}),null);assert.equal(f.calls.length,0);assert.deepEqual(game.events,['fallback-item']);
});
