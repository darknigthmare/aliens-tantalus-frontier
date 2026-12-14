import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const path = '../modules/covenant/dlc/covenant/';
const data = require(path + 'content.js');
const { CovenantEngine } = require(path + 'core.js');
const context = { CovenantRenderer: class { addEvent() {} } };
runInNewContext(readFileSync(new URL(path+'sprite-art-v011.js',import.meta.url),'utf8'),context);
const targets = data.rooms.flatMap(r => (r.surveys || []).map(v => ({ room:r.id, id:v.id })));

function setup() {
  const engine = new CovenantEngine(data);
  const r = Object.create(context.CovenantRenderer.prototype);
  r.engine = engine;
  const notes = [];
  const sound = { master:{}, context:{ currentTime:0,
    createOscillator() {
      return { frequency:{}, connect(){}, disconnect(){}, start() { notes.push(this.frequency.value); },
        stop() { this.onended(); } };
    },
    createGain() {
      return { gain:{ setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){} },
        connect(node) { assert.equal(node,sound.master); }, disconnect(){} };
    }
  } };
  const settings = { audio:true, volume:.22 };
  r.connectSurveyConsole(sound,settings,()=>{});
  const ui = r.surveyConsole;
  function tick(n) {
    for(let i=0;i<n;i++) {
      engine.tick(1/60);
      for (const event of engine.drainEvents()) r.addEvent(event);
      ui.observe();
    }
  }
  return { engine, r, ui, notes, settings, tick };
}

test('Les 19 relevés des 17 salles ont une définition distincte', () => {
  assert.equal(new Set(targets.map(s=>s.room)).size,17);
  assert.equal(new Set(targets.map(s=>s.id)).size,19);
});

for (const { room, id } of targets) test('Relevé avec arrêt et reprise · '+id, () => {
  const { engine, ui, notes, tick } = setup();
  engine.enter(room);
  const site=engine.surveyDefs.get(id);
  // A prepared contact, not a simulation of the walk to this room.
  Object.assign(engine.state.player,{ x:site.x,z:site.z });
  ui.sync(); ui.pin=id;
  const before=JSON.stringify(engine.export());
  assert.equal(ui.observe().mode,'ready');
  assert.equal(ui.observe().mode,'ready');
  assert.equal(JSON.stringify(engine.export()),before);
  assert.deepEqual(notes,[660]);
  assert.ok(engine.startSurvey(id));
  tick(30);
  assert.equal(ui.observe().mode,'scan');
  const retained=engine.state.surveyProgress[id];
  engine.cancelSurvey();tick(2);
  assert.equal(engine.state.surveyProgress[id],retained);
  assert.ok(engine.startSurvey(id));
  tick(112);
  assert.deepEqual(engine.state.surveys,[id]);
  assert.equal(ui.observe().mode,'done');
  assert.equal(ui.pin,null);
  assert.deepEqual(notes,[660,392,523,415,311,392,523,784,523,659,784]);
  tick(100);
  assert.equal(ui.observe(),null);
  assert.equal(engine.startSurvey(id),false);
});

test('Les préférences et la pause coupent le son sans modifier le relevé', () => {
  const { engine, ui, settings, notes, tick }=setup();
  engine.state.player.x=1140;
  ui.pin=targets[0].id;
  settings.volume=0;
  ui.observe();
  settings.volume=.2; settings.audio=false;
  assert.ok(engine.startSurvey());
  tick(72);
  settings.audio=true;engine.paused=true;
  const frozen=ui.observe().value;
  tick(90);
  assert.equal(ui.observe().value,frozen);
  ui.chime('start');
  assert.deepEqual(notes,[]);
  engine.paused=false;
  tick(70);
  assert.deepEqual(notes,[523,659,784]);
});

test('La réduction des effets conserve la lecture du temps restant sans balayage ni onde', () => {
  const { r, ui, engine, tick }=setup();
  let lines=0,rings=0,depth=0;
  const labels=[];
  Object.assign(r,{W:1280,scale:.7,grad(){},line(){lines++;},project(){return {x:500,y:590};},
    c:{save(){depth++;},restore(){depth--;},translate(){},scale(){},fillRect(){},
      fillText(s){labels.push(s);},beginPath(){},arc(){rings++;},stroke(){}}});
  engine.state.player.x=1140;
  assert.ok(engine.startSurvey());
  tick(35);
  r.reduceFX=true; ui.draw(); assert.equal(lines,0);
  r.reduceFX=false; ui.draw(); assert.equal(lines,1);
  assert.equal(labels[0],labels[1]);
  tick(105);
  r.reduceFX=true;ui.draw();assert.equal(rings,0);
  r.reduceFX=false;ui.draw();assert.equal(rings,1);
  assert.equal(depth,0);
});

test('Le repère ne se transmet ni à une autre salle ni à une nouvelle expédition', () => {
  const { ui, engine }=setup();
  ui.pin=targets[0].id;
  assert.equal(ui.observe().mode,'go');
  engine.enter('service');
  assert.equal(ui.observe(),null);
  engine.enter('cryo');
  ui.sync();ui.pin=targets[0].id;
  engine.reset();
  assert.equal(ui.observe(),null);
  assert.equal(ui.pin,null);
});
