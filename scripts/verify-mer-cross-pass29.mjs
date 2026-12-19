/* Exercise genuine portal arrivals in the saved campaign. --saves hands
 * the same approaches to the browser test without modifying a game state. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext, Script } from 'node:vm';
import { readReviewedBytes } from './completion-pass20.mjs';
import core from '../dlc/sea-of-sorrows/src/core.js';
import pilot from '../dlc/sea-of-sorrows/qa/tactical.cjs';

const read = file => readFileSync(new URL('../'+file,import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const visual = 'dlc/sea-of-sorrows-visual/';
const modes = ['HYBRID','CLASSIC'];
const poses = ['lift','stride','land'].map(k=>'decker-cross-'+k);
const rooms = ['s01','s02','s04','s05','s06','s07','s08','s09'];
const links = ['link-01','link-03','link-04','link-05','link-06','link-07','link-08'];
const portals = Object.values(core.ROOMS).flatMap(r=>r.doors
  .filter(d=>links.includes(d.pair) && rooms.includes(d.to))
  .map(d=>({from:r.id,to:d.to,pair:d.pair,id:d.id,facing:d.portal.mount==='left'?-1:1})));
const medical = {from:'s02',to:'s03',pair:'link-02',id:'link-02-a',facing:1};
const cache = new Map();

function wait(g,n) {
  for(let i=0;i<n;i++)g.step(.05,{});
}
function approach(save) {
  const g=new core.Game();
  g.importSave(save);
  g.drainEvents();
  wait(g,10);
  assert.ok(g.validate(g.state));
  return g;
}
function cross(g,row) {
  assert.equal(g.room.id,row.from);
  const door = g.nearby(), count = g.state.stats.doors;
  assert.equal(door?.id,row.id);
  assert.ok(g.doorStatus(door).open && g.interact());
  assert.equal(g.room.id,row.to);
  assert.equal(g.state.stats.doors,count+1);
  assert.equal(g.p.facing,row.facing);
  assert.ok(g.drainEvents().some(e=>e.type==='room'));
  assert.ok(g.validate(g.state));
}

// The continuous driver does not backtrack through every open door.
// For each omitted direction, start with its real outward trip and walk
// back to the paired control, including the interaction cooldown.
function routes(mode) {
  if(cache.has(mode))return cache.get(mode);
  const saved = new Map();
  const result=pilot.traverse(mode,false,'exploration',{
    fullTour:true,defensive:true,fieldFeatures:true,storageTour:true,sensorTour:true,
    lightingTour:true,pursuitTour:true,
    observe(g) {
      if(g.room.id>'s09'||g.p.moving||g.state.flags.equipped)return;
      const d=g.nearby();
      if(d?.action==='door' && !saved.has(d.id) && g.doorStatus(d).open && g.validate(g.state))
        saved.set(d.id,g.exportSave());
    }
  });
  assert.ok(result.passed && result.rooms.length===50 && result.objectives===33);
  const rows=[...portals,medical].map(route=>{
    let save=saved.get(route.id);
    const reverse=!save;
    if(reverse) {
      const outward=portals.find(d=>d.from===route.to && d.to===route.from && d.pair===route.pair);
      assert.ok(outward && saved.has(outward.id),route.id);
      const g=approach(saved.get(outward.id));
      cross(g,outward);
      const door=g.room.doors.find(d=>d.id===route.id);
      for(let i=0;i<16 && g.distance(g.p,door)>32;i++)
        g.step(.05,{left:route.facing===-1,right:route.facing===1});
      wait(g,12);
      assert.ok(g.validate(g.state));
      assert.equal(g.nearby()?.id,route.id);
      save=g.exportSave();
    }
    return {mode,...route,reverse,save};
  });
  cache.set(mode,rows);
  return rows;
}

if(process.argv[2]==='--saves')process.stdout.write(JSON.stringify(modes.flatMap(routes)));
else verify();

function verify() {
  test('Mer · appuis des deux sens et portée des trois images civiles',()=>{
    const context={};
    runInNewContext(read(visual+'src/art-pack.js').toString(),context);
    const hashes=new Set();
    for(const id of poses) {
      const a=context.SoSArtPack.assets.characters[id];
      assert.equal(a.src,'sprites/characters/'+id+'.png');
      assert.deepEqual([a.pose,a.phase,a.stateSource,a.unarmedOnly,a.facing],
        ['cross',id.split('-').at(-1),'characters/decker',true,'right']);
      assert.deepEqual([...a.sceneScope].sort(),rooms);
      assert.deepEqual([...a.portalScope].sort(),links);
      const [x,y,w,h]=a.crop;
      assert.ok(a.pivot[0]>=x && a.pivot[0]<x+w && Math.abs(y+h-a.pivot[1])<8);
      const png=read(visual+a.src);
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[a.width,a.height,6]);
      hashes.add(sha(png));
    }
    assert.equal(hashes.size,3);
    assert.equal(portals.length,12);
  });

  for(const mode of modes)test('Mer · '+mode+' · douze passages civils et arrivée médicale',()=>{
    for(const row of routes(mode)) {
      const g=approach(row.save), stage=fixture(g);
      assert.ok(!poses.includes(stage.draw()));
      cross(g,row);
      if(row.to==='s03') {
        assert.equal(stage.draw(),'decker-medical-seated');
        continue;
      }
      for(let i=0;i<=12;i++) {
        const expected=poses[Math.floor(i/3)]||'decker';
        assert.equal(stage.draw(),expected,row.id+' '+i);
        assert.equal(stage.draw(),expected);
        g.step(.05,{});
      }
      assert.ok(g.validate(g.state));
    }
  });

  test('Mer · cadence, pause, reprise et priorités après une porte',()=>{
    const row=routes('HYBRID')[0];
    for(const rate of [20,30,60,120]){
      const g=approach(row.save), stage=fixture(g);
      assert.equal(stage.draw(),'decker');
      cross(g,row);
      for(let i=0;i<=rate;i++){
        const expected=poses[Math.floor(i*20/(rate*3))]||'decker';
        assert.equal(stage.draw(),expected);
        g.step(1/rate,{});
      }
    }
    for(const kind of ['walk','run','reduced','focus','reload','newRenderer','cooldown']){
      const g=approach(row.save), stage=fixture(g);
      if(kind==='cooldown') {
        g.importSave(row.save);
        stage.draw();
        assert.equal(g.interact(),false);
        assert.equal(stage.draw(),'decker');
        continue;
      }
      stage.draw();
      cross(g,row);
      if(kind==='newRenderer'){
        assert.equal(fixture(g).draw(),'decker');
        continue;
      }
      assert.equal(stage.draw(),poses[0]);
      if(kind==='reload')g.importSave(g.exportSave());
      if(kind==='walk'||kind==='run'){
        g.step(.05,{right:true,run:kind==='run'});
        assert.ok(stage.draw().startsWith('decker-'+kind+'-'));
      }
      if(kind==='focus')assert.equal(stage.draw({focus:true}),'decker-focus');
      if(kind==='reduced')assert.equal(stage.draw({reduced:true}),'decker');
      wait(g,1);
      assert.equal(stage.draw(),'decker');
      assert.ok(g.validate(g.state));
    }
  });

  test('Mer · pas de geste partiel au chargement ou avec une image inutilisable',()=>{
    const row=routes('CLASSIC')[0];
    for(const broken of poses)for(const failure of ['absent','loading','failed','size','scope','portal','phase']){
      const g=approach(row.save), stage=fixture(g,broken,failure);
      stage.draw();
      cross(g,row);
      for(let i=0;i<10;i++){
        assert.equal(stage.draw(),'decker',broken+' '+failure);
        if(i===0)stage.finish();
        g.step(.05,{});
      }
    }
  });

  test('Mer · 24 arrivées Chromium avant et après, sauvegardes recoupées avec Node',()=>{
    const release = revision => JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_'+revision+'.json'));
    const {cross:report}=release(25);
    assert.equal(report.baseline,'6a34213d720a29b429d72488dee18e5fabbe63d1');
    assert.deepEqual(report.beforeFiles,release(24).deckerActions.afterFiles);
    for(const name of ['png-renderer.js','art-pack.js']){
      const path=visual+'src/'+name;
      const digest=report.afterFiles[path];
      assert.equal(sha(readReviewedBytes(path,digest)),digest);
      assert.notEqual(digest,report.beforeFiles[path]);
    }
    assert.deepEqual(report.errors,[]);
    assert.deepEqual(report.coverage,{before:0,after:24,total:24});
    assert.equal(report.cases.length,24);
    assert.equal(report.medical.length,2);
    assert.equal(report.views.length,40);
    assert.equal(report.interrupted.length,4);
    assert.equal(Object.keys(report.captures).length,24);
    for(const mode of modes){
      const medical=report.medical.find(m=>m.mode===mode);
      assert.deepEqual([medical.frame.room,medical.frame.pose],['s03','decker-medical-seated']);
      for(const row of routes(mode).filter(r=>r.to!=='s03')){
        const detail=report.cases.find(c=>c.id===row.id && c.mode===mode);
        for(const key of ['pair','from','to','facing','reverse'])assert.equal(detail[key],row[key]);
        assert.equal(detail.saveSha256,sha(row.save));
        assert.deepEqual([detail.width,detail.height],[1024,576]);
        assert.deepEqual(detail.before.slice(1),Array(4).fill('decker'));
        const g=approach(row.save);
        cross(g,row);
        wait(g,10);
        assert.equal(detail.stateSha256,sha(g.exportSave()));
        checkDraws(detail.frames,row,false);
        if(row.pair!=='link-01')continue;
        const interruption=report.interrupted.find(t=>t.id===row.id && t.mode===mode);
        assert.deepEqual(interruption.before,interruption.frozen);
        assert.deepEqual([interruption.before.pose,interruption.after.pose,
          interruption.restored.pose,interruption.stopped.pose],[poses[1],poses[2],'decker','decker']);
        assert.match(interruption.moving.pose,/^decker-walk-/);
        for(const [width,height] of [[1366,768],[1024,576],[390,844],[320,568],[844,390]]){
          for(const reduced of [false,true]){
            const view=report.views.find(v=>v.mode===mode && v.id===row.id &&
              v.reduced===reduced && v.width===width && v.height===height);
            assert.equal(view.stateSha256,detail.stateSha256);
            checkDraws(view.frames,row,reduced);
          }
          if(width!==1366 && width!==390)continue;
          const hashes=poses.map(id=>report.captures[
            ['cross',mode,row.id,width,id.split('-').at(-1)].join('-')+'.png']);
          for(const hash of hashes)assert.match(hash,/^[0-9a-f]{64}$/);
          assert.equal(new Set(hashes).size,3);
        }
      }
    }
    assert.deepEqual(report.blocked,[visual+'sprites/characters/decker-cross-stride.png']);
    checkDraws(report.fallback,routes('HYBRID')[0],true);
  });
}

function checkDraws(frames,row,quiet){
  assert.deepEqual(frames.map(f=>f.time),[0,.1,.25,.4,.5]);
  assert.deepEqual(frames.slice(1).map(f=>f.pose),quiet?Array(4).fill('decker'):[...poses,'decker']);
  assert.ok(!poses.includes(frames[0].pose));
  for(const [i,f] of frames.entries()){
    assert.equal(f.room,i?row.to:row.from);
    assert.equal(f.doors,frames[0].doors+Number(i>0));
    assert.ok(f.error>=0 && f.error<=.01 && f.margin>=0);
    assert.equal(f.facing,row.facing);
  }
}

const adapter = new Script(read(visual+'src/png-renderer.js').toString());
function fixture(g, broken, failure){
  const context={};
  runInNewContext(read(visual+'src/art-pack.js').toString(),context);
  const entries=context.SoSArtPack.assets.characters;
  if(failure==='absent')delete entries[broken];
  if(failure==='scope')entries[broken].sceneScope=['s03'];
  if(failure==='portal')entries[broken].portalScope=['link-02'];
  if(failure==='phase')entries[broken].phase='unknown';
  let delayed=null, drawn=[];
  class Image {
    set src(src){
      this.id=src.split('/').at(-1).slice(0,-4);
      this.naturalWidth=entries[this.id].width;
      this.naturalHeight=entries[this.id].height;
      if(this.id===broken){
        if(failure==='failed')return this.onerror();
        if(failure==='loading'){delayed=this;return}
        if(failure==='size')this.naturalWidth++;
      }
      this.onload();
    }
  }
  class Renderer {
    constructor(){
      this.game=g;
      this.canvas={id:'scene'};
      this.unit=1;
      this.ctx={save(){},restore(){},translate(){},scale(){},drawImage(image){drawn.push(image.id)}};
    }
    pos(x,y){return{x,y}}
    shadow(){}
    draw(t){this.human(g.p,t,'decker')}
  }
  adapter.runInNewContext({Image,SoSRenderer:Renderer,SoSArtPack:{assets:{characters:entries}}});
  const r=new Renderer();
  return {
    draw({focus=false,reduced=false}={}){
      r.reduced=reduced;r.focus=focus;drawn=[];
      const before=g.exportSave();
      r.draw(g.time,0);
      assert.equal(g.exportSave(),before);
      assert.equal(drawn.length,1);
      return drawn[0];
    },
    finish(){delayed?.onload()}
  };
}
