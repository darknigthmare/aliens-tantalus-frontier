import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EARTH_DATA as D} from '../src/alien-earth-data.js';
import {EARTH_FIELD_RECORDS_V12 as records,getEarthFieldRecordV12 as recordFor,drawEarthArchiveTerminalV12 as drawTerminal,EARTH_ORGANISM_PLATES_V12 as plates} from '../src/alien-earth-records-pass12.js';
import {EARTH_RASTER_ASSETS_V12 as assets,getEarthRasterPreviewPoseV12 as preview,selectEarthRasterHumanV12 as human,selectEarthRasterCreatureV12 as select,drawEarthRasterCreatureV12 as drawCreature,getEarthRasterDiagnosticsV12 as diagnostics,resetEarthRasterV12 as reset} from '../src/alien-earth-raster-v12.js';
import {translateEarthLineV12 as english} from '../src/alien-earth-english-v12.js';

const inventory=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/inventory.json',import.meta.url)));
const encounters=D.rooms.flatMap(r=>r.enemies);
afterEach(()=>reset());

test('Twenty index entries name actual archives, without adding an author or an actor',()=>{
  assert.equal(records.length,20);
  assert.deepEqual(records,inventory.pass12_20261213.archivePortraits);
  assert.deepEqual(plates,inventory.pass12_20261213.organismGuidePlates);
  for(const field of ['role','archive','room','asset'])assert.equal(new Set(records.map(r=>r[field])).size,records.length);
  for(const r of records){
    assert.ok(Object.isFrozen(r));
    assert.equal(D.rooms.find(room=>room.id===r.room).archive.id,r.archive);
    assert.equal(D.referenceCast.find(c=>c.id===r.role).name,r.name);
    assert.equal(recordFor(r.archive),r);
    assert.equal(assets[r.asset].kind,'human');
    assert.notEqual(english(r.section),r.section);
    assert.equal(english(english(r.section)),english(r.section));
  }
  for(const id of ['__proto__','toString',undefined,'AR-01','AR-70'])assert.equal(recordFor(id),null);
  assert.equal(D.referenceCast.length,25);
  assert.equal(inventory.characters.filter(c=>c.generatedAsset).length,25);
  assert.equal(new Set(Object.values(plates)).size,D.creatures.length);
  for(const creature of D.creatures)assert.equal(assets[plates[creature.id]].kind,'creature');
});

test('An archive display requires local interaction and disappears upon acquisition',()=>{
  for(const r of records){
    const room=D.rooms.find(a=>a.id===r.room);
    let nearest=null;
    const engine={room,player:{x:room.archive.x},state:{archives:[]},nearestInteraction:()=>nearest};
    const draw=()=>drawTerminal(null,engine,0,410);
    assert.equal(draw(),false);
    nearest=room.task;assert.equal(draw(),false);
    engine.state.archives=[room.archive.id];nearest=room.archive;assert.equal(draw(),false);
  }
});

test('Sullivan gets a provisional reference costume isolated from normal actor selection',()=>{
  const pose=preview('sullivan');
  assert.equal(human('sullivan',pose),'sullivan-idle');
  assert.equal(assets['sullivan-idle'].exact,false);
  assert.notEqual(english(pose.referenceNote),pose.referenceNote);
  assert.notEqual(english(pose.referenceLabel),pose.referenceLabel);
  for(const chapter of D.chapters.keys())assert.equal(human('sullivan',{chapter,weapon:'none'}),null);
  for(const delta of [{moving:true},{acting:true},{crouching:true},{initial:true},{lowPassage:true},{carrying:true},{cataloguePreview:false},{referenceCostume:'other'},{raster:false}]){
    assert.equal(human('sullivan',{...pose,...delta}),null);
  }
});

test('New encounter poses honor side, phase, species, timer, health and native fallback',()=>{
  const cases=[
    ['xeno_maginot','cooldown',1,'field-xeno-maginot',4],
    ['xeno_neverland','cooldown',1,'field-xeno-neverland',1],
    ['eye_caged','observing',1,'field-eye-caged',1],
    ['eye_host','cooldown',-1,'field-eye-host',1],
    ['facehugger','cooldown',-1,'facehugger-left',5],
    ['fly','patrol',-1,'fly-left',8],
    ['orchid','windup',1,'orchid-opening',2]
  ];
  for(const [kind,mode,facing,id,count] of cases){
    const defs=encounters.filter(e=>e.kind===kind&&e.id.startsWith('EN-'));
    assert.equal(defs.length,count);
    for(const def of defs){
      const enemy=Object.freeze({...def,mode,facing,timer:.95});
      assert.equal(select(enemy),id);
      assert.equal(drawCreature({drawImage(){}},240,420,enemy,0),false);
      for(const change of [{hp:0},{x:NaN},{z:NaN},{stun:1},{id:'unknown'},{mode:'strike'}]){
        assert.equal(select({...enemy,...change}),null);
      }
      if(kind==='eye_caged')assert.equal(select({...enemy,stationary:false}),null);
      if(kind.startsWith('xeno')||kind==='eye_host'){
        for(const change of [{timer:0},{timer:1.61},{facing:-facing},{mode:'hunt'},{mode:'patrol'},{mode:'windup'}]){
          assert.equal(select({...enemy,...change}),null);
        }
      }
      if(kind==='orchid')assert.equal(select({...enemy,timer:.6}),'orchid-open');
    }
    assert.equal(diagnostics().assets.find(a=>a.id===id).draws,0);
  }
});

test('Reverse views are new originals with no reflection in the draw transform',()=>{
  class ImageDouble{
    set src(url){
      const id=url.split('/').at(-1).slice(0,-4);
      this.complete=true;this.naturalWidth=assets[id].width;this.naturalHeight=assets[id].height;
      this.onload();
    }
  }
  reset({baseURI:'https://example.invalid/',ImageCtor:ImageDouble,inline:{}});
  const c=new Proxy({scale(x,y){assert.deepEqual([x,y],[1,1]);}},{get:(target,key)=>target[key]||(()=>{})});
  for(const [kind,id] of [['facehugger','facehugger-left'],['fly','fly-left']]){
    const enemy={...encounters.find(e=>e.kind===kind),mode:'cooldown',facing:-1};
    assert.equal(drawCreature(c,300,400,enemy,0),true);
    assert.equal(diagnostics().assets.find(a=>a.id===id).lastDraw.facing,1);
  }
});
