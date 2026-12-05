import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {VOYAGE_NAVIGATION_ART_V192 as art,voyageNavigationImageV192 as request,
  resetVoyageNavigationFailuresV192 as reset,drawVoyageNavigationBodyV192 as paint} from '../src/voyage-navigation-art-v192.js';
import {withHubVoyageV188,VOYAGE_NAV_TABLE_V188 as spot} from '../src/hub-voyage-v188.js';

const loaded=()=>({complete:true,naturalWidth:art.width,naturalHeight:art.height});
function images(){const requests=[],objects=[];class ImageCtor{constructor(){this.complete=false;objects.push(this);}set src(value){this.source=value;requests.push(value);}finish(){Object.assign(this,loaded());}}return{requests,objects,ImageCtor};}
function surface(fail=false){const calls=[];const ctx=new Proxy({},{set(t,k,v){t[k]=v;return true;},get(t,k){if(k in t)return t[k];return(...args)=>{if(fail&&k==='drawImage')throw Error('Declared Canvas failure');calls.push({method:k,args,fillStyle:t.fillStyle,strokeStyle:t.strokeStyle});};}});return{ctx,calls};}
class Base{
  constructor(){this.propImages=new Map();this.state={deck:0};this.player={x:450,w:44,alive:true};this.running=true;this.ImageCtor=null;}
  start(){this.started=(this.started||0)+1;return 'native-start';}
  currentRoom(){return{id:'bridge'};}drawInteractionProp(){return 'native-prop';}
  nearestInteraction(){return null;}interact(){this.baseInteraction=true;}
}
const Hub=withHubVoyageV188(Base);

test('one intact original navigation body preserves the named native table geometry',()=>{
  const bytes=readFileSync(new URL('..'+art.path,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'e1257415231620bcd3bc04279607653eb7e6134a72b4a008fa09622e2edbec9d');
  assert.equal(bytes.length,1772741);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes[25]],[2172,724,6]);
  assert.deepEqual(spot,{deck:0,roomId:'bridge',x:400,w:170,h:54,reach:110,floorY:624});
  assert.ok(Object.isFrozen(art)&&Object.isFrozen(art.crop));
});

test('the table requests once per cache, installs no callback and retries failures only at a later hub start',()=>{
  const mock=images(),cache=new Map();assert.equal(request(cache,mock.ImageCtor),null);assert.deepEqual(mock.requests,[art.path]);
  request(cache,mock.ImageCtor);assert.equal(mock.requests.length,1);assert.equal(mock.objects[0].onload,undefined);assert.equal(mock.objects[0].onerror,undefined);
  reset(cache);assert.equal(cache.get(art.path),mock.objects[0]);mock.objects[0].complete=true;reset(cache);assert.equal(cache.has(art.path),false);
  request(cache,mock.ImageCtor);mock.objects[1].finish();assert.equal(request(cache,mock.ImageCtor),mock.objects[1]);reset(cache);assert.equal(mock.requests.length,2);
  assert.equal(request(new Map(),null),null);assert.equal(request({},mock.ImageCtor),null);
  let attempts=0;class Broken{constructor(){attempts++;throw Error('Declared constructor failure');}}
  const failed=new Map();request(failed,Broken);request(failed,Broken);assert.equal(attempts,1);reset(failed);request(failed,Broken);assert.equal(attempts,2);
});

test('uniform rendering keeps the floor and fits the historical170x54 body with less than0.4pixel top inset',()=>{
  const s=surface();assert.equal(paint(s.ctx,loaded(),spot),true);const a=s.calls.find(x=>x.method==='drawImage').args;
  assert.deepEqual(a.slice(1,5),art.crop);assert.ok(Math.abs(a[7]/a[8]-2058/649)<1e-10);assert.equal(a[6]+a[8],spot.floorY);
  assert.ok(a[5]>=spot.x&&a[5]+a[7]<=spot.x+spot.w);assert.ok(a[6]-(spot.floorY-spot.h)>=0&&a[6]-(spot.floorY-spot.h)<.4);
  assert.deepEqual(s.calls.map(x=>x.method),['save','drawImage','restore']);const bad=surface(true);assert.equal(paint(bad.ctx,loaded(),spot),false);assert.deepEqual(bad.calls.map(x=>x.method),['save','restore']);
});

test('only the bridge/deck prop path requests art; Forge and unrelated rooms keep the base draw',()=>{
  const mock=images(),h=new Hub();h.ImageCtor=mock.ImageCtor;
  for(const [room,deck,forge]of[['cryo-bay',0,false],['bridge',1,false],['bridge',0,true]]){h.state.deck=deck;h.forgeSessionV141=forge;const s=surface();assert.equal(h.drawInteractionProp(s.ctx,{id:room}),'native-prop');}
  assert.deepEqual(mock.requests,[]);h.state.deck=0;h.forgeSessionV141=false;h.drawInteractionProp(surface().ctx,{id:'bridge'});assert.deepEqual(mock.requests,[art.path]);
});

test('failed and pending table art keep the complete native fallback while loaded art preserves projection and contact state',()=>{
  const fallback=new Hub(),expected=surface();fallback.drawInteractionProp(expected.ctx,{id:'bridge'});
  for(const image of[{complete:false},{complete:true,naturalWidth:0,naturalHeight:0},{complete:true,naturalWidth:1,naturalHeight:1}]){
    const h=new Hub(),s=surface();h.propImages.set(art.path,image);h.drawInteractionProp(s.ctx,{id:'bridge'});assert.deepEqual(s.calls,expected.calls);
  }
  const h=new Hub(),s=surface(),state=JSON.stringify({state:h.state,player:h.player});h.propImages.set(art.path,loaded());h.drawInteractionProp(s.ctx,{id:'bridge'});
  const overlay=calls=>calls.filter(x=>['moveTo','lineTo','closePath','beginPath','stroke'].includes(x.method)||x.method==='fillRect'&&x.args[2]===2);
  assert.deepEqual(overlay(s.calls),overlay(expected.calls));assert.equal(JSON.stringify({state:h.state,player:h.player}),state);
  assert.deepEqual(h.voyageContactV188(),{action:'voyage:navigation',roomId:'bridge'});
  assert.equal(h.nearestInteraction().interactionPriority,110);assert.equal(h.nearestInteraction().interactionBounds.w,220);
});

test('late decode has no callback into a former hub scene and a new start resets only the failed owned source',()=>{
  const mock=images(),h=new Hub();h.ImageCtor=mock.ImageCtor;const s=surface();h.drawInteractionProp(s.ctx,{id:'bridge'});
  const calls=s.calls.length;h.state.deck=2;mock.objects[0].finish();mock.objects[0].onload?.();assert.equal(s.calls.length,calls);
  h.propImages.set('/unrelated.png',loaded());h.propImages.set(art.path,null);assert.equal(h.start(),'native-start');assert.equal(h.started,1);assert.equal(h.propImages.has(art.path),false);assert.ok(h.propImages.has('/unrelated.png'));
  assert.equal(mock.requests.length,1);h.state.deck=0;h.drawInteractionProp(s.ctx,{id:'bridge'});assert.equal(mock.requests.length,2);
});

test('native hub start forwards state, routine/options and additional arguments without changing the parent return',()=>{
  const state={deck:0,roomId:'bridge'},options={routineContextV62:{save:{id:'native-save'},crew:['David'],clock:{day:1,hour:6}},
    onboardingV84:{phase:'complete'},openingV88:{phase:'ready'},openingExerciseV89:{phase:'complete'},
    portMeridienV90:{phase:'complete'},trainingOperatorIdV132:'native-operator',editorProject:{id:'native-forge'}},
    extra={nativeArgument:true},returned={nativeReturn:true},calls=[];
  class NativeStart {
    constructor(){this.propImages=new Map([[art.path,null],['/unrelated.png',loaded()]]);}
    start(...args){
      assert.equal(this.propImages.has(art.path),false,'owned failed image resets before native initialization');
      assert.equal(this.propImages.has('/unrelated.png'),true,'other native prop caches survive');
      calls.push(args);return returned;
    }
  }
  const h=new(withHubVoyageV188(NativeStart))();
  assert.equal(h.start(state,options,extra),returned);
  assert.equal(calls[0].length,3);assert.equal(calls[0][0],state);assert.equal(calls[0][1],options);assert.equal(calls[0][2],extra);
  assert.equal(calls[0][1].routineContextV62,options.routineContextV62);
  assert.equal(h.start(),returned);assert.equal(calls[1].length,0,'native parent owns its default arguments');
  assert.equal(h.start(undefined,options),returned);assert.equal(calls[2].length,2);
  assert.equal(calls[2][0],undefined);assert.equal(calls[2][1],options);
});
