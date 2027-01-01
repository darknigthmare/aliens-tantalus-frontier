import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M577,UD4L} from '../src/spee/core/motor-pool.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {checkRoster} from '../src/spee/game/patrol-crew.mjs';
import {planar,obstruction} from '../src/spee/game/patrol-chart.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {outposts} from '../src/spee/game/planet-outposts.mjs';
import {createPlanetSite} from '../src/spee/game/planet-site.mjs';
import {siteActions,siteReadout,siteReason} from '../tools/spee-preview/planet-site-panel.mjs';

const squad=['lindholm','marceau','mensah','alden3'].map(id=>({id}));
const moon=solarBody('moon'),base={body:moon,lat:0,lon:0,yaw:0};
const copy=o=>JSON.parse(JSON.stringify(o));
const seat=(unit,index)=>({unit,index});
const point=q=>({x:q.x,y:q.y,z:q.z});
const byName=(s,id)=>s.crew.find(m=>m.id===id);
const seated=(s,u)=>s.crew.filter(m=>m.mount?.unit===u);
const apcStart=[{id:'lindholm'},{id:'marceau'},{id:'mensah',mount:seat('apc',3)},{id:'alden3'}];
function journey(args={}){
 const options={...base,crew:squad,...args};
 let op=createPlanetSite(options);
 function button(id){return siteActions(op).find(a=>a.id===id);}
 function cmd(id,why=null){
  const r=op.command(id);
  assert.deepEqual(r,why?{ok:false,reason:why}:{ok:true},id+' '+JSON.stringify(r));
 }
 function click(id){
  const a=button(id);assert.ok(a?.enabled,id+' / '+JSON.stringify(a));cmd(id);
 }
 function step(seconds,input={},fn=null){
  for(let i=0;i<Math.round(seconds*20);i++){op.step(.05,input);fn?.(op);}
  return op.drain();
 }
 function resume(){
  const cp=copy(op.checkpoint());op.dispose();op=createPlanetSite({...options,checkpoint:cp});
  assert.deepEqual(copy(op.checkpoint().state),cp.state);
 }
 function walk(q,remain=1.38){
  const p=op.field.player;
  for(let i=0;i<270;i++){
   const d=planar(q,p);if(d<=remain)break;
   step(.15,{yaw:Math.atan2(q.x-p.x,q.z-p.z),forward:Math.min(d/1.2,1)});
  }
  assert.ok(planar(q,p)<=remain+.1,'Walking '+planar(q,p)+' m short');step(.48);
 }
 function assertSeats(){
  const places=[...op.state.crew.filter(m=>m.mount).map(m=>m.mount),...options.crewSeats??[]];
  assert.equal(places.length,new Set(places.map(a=>a.unit+'-'+a.index)).size);
  assert.ok(places.every(a=>a.index>0&&a.index<(a.unit==='main'?UD4L:M577).seats.length));
  checkRoster(op.state,u=>u==='main'?UD4L:u==='apc'&&op.apc?M577:null);
 }
 return {get site(){return op;},get s(){return op.state;},button,cmd,click,step,resume,walk,assertSeats};
}
test('Le site sans manifeste garde ses commandes et ses sauvegardes historiques',()=>{
 const t=journey({crew:[]});
 assert.ok(!t.site.team&&!t.s.team&&!t.site.nearby().team&&!t.button('crewMenu'));
 t.cmd('crewRecall','crew');t.resume();assert.deepEqual(t.s.crew,[]);
 assert.ok(!Object.hasOwn(t.site.departure(),'crew'));t.site.dispose();
});
test('Les vrais sièges de la patrouille suivent quatre Marines et les réservations entre les deux véhicules',()=>{
 const patrol=createPatrol({id:UD4L.id,crew:squad,trial:true});
 const source=patrol.s.crew,passengers=[seat('main',7),seat('apc',6)];
 source[2].mount=seat('apc',3);source[1].hp=78;
 const before=copy(source),t=journey({crew:source,crewSeats:passengers});t.assertSeats();
 assert.equal(t.s.crew.length,4);assert.deepEqual(t.s.crew[2].mount,seat('apc',3));assert.equal(t.s.crew[1].hp,78);
 assert.deepEqual(t.s.crew.map(m=>m.cls),['leader','medic','technician','synthetic']);
 t.cmd('deploy');t.step(6);t.resume();t.step(16);t.assertSeats();
 assert.equal(t.site.cargo.state.phase,'deployed');
 assert.equal(t.s.crew[2].z,t.s.apc.z);assert.equal(seated(t.s,'main').length,3);
 t.click('crewMenu');t.click('crewFollow');t.step(1.47);
 assert.equal(t.s.crew.filter(m=>m.crossing).length,2);
 assert.equal(t.site.canDepart().reason,'returnCrew');
 t.cmd('load','crewTransfer');t.cmd('leave','crewTransfer');t.resume();
 const trip=t.step(10,{},op=>{
  for(const u of ['main','apc'])assert.ok(op.state.crew.filter(m=>m.crossing?.unit===u).length<2);
 });
 assert.equal(trip.filter(e=>e.action==='outside').length,4);
 assert.ok(t.s.crew.every(m=>!m.aboard&&!m.mount));
 t.click('crewAPC');t.step(3.21);t.resume();t.step(13);t.assertSeats();
 assert.ok(t.s.crew.every(m=>m.mount?.unit==='apc'));
 t.cmd('load');t.step(11);t.resume();t.step(15);
 assert.ok(t.site.canDepart().ok);
 const result=t.site.departure();assert.deepEqual(copy(source),before);
 assert.ok(result.crew.every(m=>m.aboard&&!m.dest&&m.order==='hold'&&m.mount.unit==='apc'));
 assert.equal(result.crew[1].hp,78);assert.ok(!result.journal.crew&&!result.journal.team);
 assert.ok(result.crew.every(m=>m.mount.index!==6&&m.mount.index>0));
 const next=journeyAtDeparture(result,passengers);next.assertSeats();
 assert.deepEqual(next.s.crew.map(m=>m.mount),result.crew.map(m=>m.mount));
 next.site.dispose();t.site.dispose();
});
function journeyAtDeparture(result,crewSeats){
 return journey({crew:result.crew,crewSeats,cargo:result.cargo,apc:result.apc,checkpoint:copy(result.journal)});
}
test('La limite de places refuse le groupe sans mutation et laisse embarquer un seul Marine',()=>{
 const blocked=[2,3,4,5].map(i=>seat('apc',i)),t=journey({crewSeats:blocked});
 t.cmd('deploy');t.step(22);t.click('crewMenu');
 const before=copy(t.s.crew);t.cmd('crewAPC','crewFull');
 assert.deepEqual(copy(t.s.crew),before);assert.equal(t.button('crewAPC').reason,'crewFull');
 t.click('crewNext');assert.equal(t.s.team.selected,'lindholm');
 t.click('crewAPC');t.step(11);t.assertSeats();t.resume();
 assert.equal(seated(t.s,'apc').length,1);assert.equal(seated(t.s,'main').length,3);
 t.click('crewRecall');t.step(13);t.assertSeats();assert.equal(seated(t.s,'main').length,4);
 t.site.dispose();
});
test('Une place de tir réservée ne peut pas être reprise par le conducteur',()=>{
 const t=journey({crew:[{id:'marceau',mount:seat('apc',1)}]});
 t.click('deploy');t.step(22);t.click('leave');t.step(.5);t.walk(t.site.nearby().vehicle);
 t.click('board');assert.equal(t.s.role,'apc');assert.equal(t.button('turret').reason,'crewSeat');
 t.cmd('turret','crewSeat');t.cmd('crewFollow');t.step(3,{forward:1});
 assert.ok(!t.s.crew[0].aboard);t.step(3,{brake:true});
 t.cmd('turret');assert.ok(t.site.turret.active);t.assertSeats();t.resume();t.site.dispose();
});
test('Appui, halte, reconnaissance et retour utilisent les positions et le registre de gisements réels',()=>{
 const t=journey();t.click('crewMenu');
 const run=t.step;t.click('crewFollow');run(10);
 const team=t.s.crew,at=team.map(point);
 t.click('crewHold');run(1);assert.deepEqual(team.map(point),at);
 t.click('crewMenu');t.click('leave');run(2.6,{yaw:0,forward:1,sprint:true});run(.5);t.click('crewMenu');
 t.click('crewFollow');run(6);
 assert.ok(team.every(m=>planar(m,t.s.player)<6&&m.moving===0));
 t.click('crewCover');run(5);
 assert.ok(team.every(m=>m.order==='cover'&&m.travel==='arrived'));
 t.click('crewSweep');const events=run(8);
 assert.ok(events.some(e=>e.key==='surfaceCrew'&&e.action==='survey'));
 assert.ok(t.s.survey.mapped.length>0&&t.s.survey.samples.length===0);
 const known=copy(t.s.survey.mapped);t.resume();run(2);
 assert.deepEqual(t.s.survey.mapped,known);
 assert.ok(siteReadout(t.site,true).lines[0].includes('Chef'));
 assert.ok(siteReadout(t.site,false).lines[1].includes('Medic'));
 assert.match(siteReason('returnCrew'),/escouade/);assert.match(siteReason('crewFull',false),/seat/);
 t.cmd('crewRecall');run(19);t.assertSeats();assert.equal(seated(t.s,'main').length,4);t.site.dispose();
});
test('Le technicien dépanne le M577 en personne et ne consomme qu’un kit, y compris à la reprise',()=>{
 const t=journey({apc:{hp:126}});t.cmd('deploy');t.step(22);
 t.cmd('crewMenu');t.cmd('crewNext');t.cmd('crewRepair','crewTech');t.cmd('crewNext');t.cmd('crewNext');
 const before=t.s.apc.kits;t.click('crewRepair');t.step(4.95);t.resume();
 t.step(7);assert.equal(t.s.apc.kits,before-1);assert.equal(t.s.apc.hp,240);
 const m=byName(t.s,'mensah');assert.ok(!m.aboard&&planar(m,t.site.motors.door('apc'))<.5);
 t.step(8);assert.equal(t.s.apc.kits,before-1);
 t.cmd('crewRecall');t.step(10);t.site.dispose();
});

test('Une trousse du Marine peut être utilisée ou interrompue sans duplication',()=>{
 const t=journey({crew:[{id:'lindholm',hp:22}],perks:{medkits:1}});t.cmd('crewFollow');t.step(5);t.cmd('crewHold');
 t.cmd('leave');t.step(.5);t.walk(t.s.crew[0]);
 assert.ok(t.button('crewAid').enabled);t.click('crewAid');t.step(.66);t.click('cancel');
 assert.equal(t.s.player.medkits,1);assert.equal(t.s.crew[0].hp,22);t.click('crewAid');
 t.step(.8);t.resume();t.step(1.7);
 assert.equal(t.s.player.medkits,0);assert.equal(t.s.crew[0].hp,57);
 t.cmd('crewAid','crewKit');t.cmd('crewRecall');t.step(6);
 t.walk(t.site.nearby().home);t.cmd('board');
 const outcome=t.site.departure();assert.ok(outcome.ok);assert.equal(outcome.medkits,0);
 assert.equal(outcome.crew[0].hp,57);t.site.dispose();
});
test('Une médecin à portée accélère les soins sans ajouter de trousse',()=>{
 const t=journey({crew:[{id:'lindholm',hp:18},{id:'marceau'}],perks:{medkits:2}});
 t.cmd('leave');t.step(1.8,{yaw:-Math.PI/2,forward:1});t.step(.4,{yaw:0});
 t.cmd('crewFollow');t.step(11);t.cmd('crewHold');
 assert.ok(planar(...t.s.crew)<4);t.walk(t.s.crew[0]);t.click('crewAid');t.step(1.3);
 assert.equal(t.s.crew[0].hp,76);assert.equal(t.s.player.medkits,1);
 t.site.dispose();
});
test('Transport et réembarquement manuel d’un blessé en panne d’air avec deux reprises et sans trousse',()=>{
 const t=journey({crew:[{id:'lindholm',hp:6},{id:'alden3'}],perks:{medkits:0},crewSeats:[seat('main',11)]});
 t.cmd('crewFollow');t.step(7.7);t.cmd('crewHold');
 const events=t.step(481);assert.ok(events.some(e=>e.action==='lowAir'));
 assert.ok(events.some(e=>e.action==='down'&&e.id==='lindholm'&&e.source==='air'));
 assert.ok(t.s.crew[0].down);assert.equal(t.s.crew[0].hp,0);assert.equal(t.s.crew[1].hp,100);
 assert.equal(t.site.nearby().team.members[1].air,null);
 t.cmd('crewRecall');t.step(5);assert.equal(t.site.canDepart().reason,'returnCrew');
 t.cmd('leave');t.step(.5);t.walk(t.s.crew[0]);assert.equal(t.site.nearby().action,'crewCarry');
 t.cmd('use');t.step(.71);t.resume();t.step(.62);assert.equal(t.s.team.carry,'lindholm');
 t.cmd('board','crewCarry');t.cmd('fire','crewCarry');t.cmd('crewLower');assert.ok(!t.s.team.carry);
 t.cmd('use');t.step(1.3);t.walk(t.site.nearby().home);assert.equal(t.site.nearby().action,'crewStow');
 t.cmd('use');t.step(.8);t.resume();t.step(1.1);t.assertSeats();t.cmd('board');
 assert.equal(t.site.canDepart().reason,'crewTransfer');t.step(.8);
 const dep=t.site.departure();assert.ok(dep.ok&&dep.crew[0].down);
 assert.ok(dep.crew[0].aboard&&dep.crew[0].mount.index!==11);assert.equal(dep.crew[0].mount.unit,'main');
 assert.equal(dep.medkits,0);t.site.dispose();
});
test('Un fort choc du M577 atteint ses passagers, jamais le personnel resté dans le vaisseau',()=>{
 const body=createStellarAtlas().get('OR-22').bodies[0];
 const t=journey({crew:apcStart,body,...outposts(body)[0].landing});
 t.cmd('deploy');t.step(22);t.cmd('leave');t.step(.5);t.walk(t.site.nearby().vehicle);
 t.cmd('board');const events=t.step(4.5,{forward:1});
 assert.ok(events.some(e=>e.action==='hurt'&&e.source==='vehicle'&&e.id==='mensah'));
 assert.ok(t.s.crew[2].hp<100&&t.s.crew[1].hp===100);
 t.step(1,{brake:true});t.resume();assert.ok(t.s.crew[2].hp<100&&t.s.crew[1].hp===100);t.site.dispose();
});
test('Un M577 en panne ne peut être abandonné avec des Marines à bord',()=>{
 const t=journey({crew:apcStart,apc:{fuel:0}});t.cmd('deploy');t.step(22);
 assert.ok(t.site.lostVehicle());t.cmd('abandon','returnCrew');
 t.cmd('crewRecall');t.step(13);assert.equal(seated(t.s,'main').length,4);
 t.cmd('abandon','confirmAbandon');t.cmd('abandon');t.resume();t.assertSeats();
 const r=t.site.departure();assert.ok(r.ok&&r.lostAPC&&r.crew.every(m=>m.mount.unit==='main'));t.site.dispose();
});
test('Rappel depuis une exploration lointaine à travers les vraies boîtes et les cellules renouvelées',()=>{
 const t=journey({crew:[{id:'lindholm'},{id:'alden3'}]});
 t.cmd('leave');t.step(.6);t.cmd('crewFollow');t.step(7);
 const walk=t.step;
 for(let j=0;j<390;j++){
  const p=t.s.player;
  let yaw=0;
  for(const a of [0,.5,-.5,1.15,-1.15,1.57]){
   const x=p.x+Math.sin(a),z=p.z+Math.cos(a);
   if(!obstruction(t.site.chart.site.boxes,{x,y:t.site.chart.ground(x,z),z},.8)){yaw=a;break;}
  }
  walk(.15,{yaw,forward:1,sprint:true});
 }
 walk(9);assert.ok(t.s.player.z>130,t.s.player.z);
 assert.ok(t.s.crew.every(m=>planar(m,t.s.player)<19));
 t.cmd('crewRecall');walk(8);t.resume();walk(91);t.assertSeats();
 assert.equal(seated(t.s,'main').length,2);t.site.dispose();
});
test('Des manifestes dupliqués, places invalides ou transitions étrangères ne passent pas à la reprise',()=>{
 const reject=options=>assert.throws(()=>createPlanetSite({...base,...options}),/Invalid|occupied/);
 reject({crew:[...squad,...squad]});reject({crew:[squad[0],squad[0]]});
 reject({crew:[{id:'lindholm',mount:seat('main',0)}]});
 reject({crew:apcStart,hasAPC:false});reject({crew:apcStart,crewSeats:[seat('apc',3)]});
 reject({crew:squad,crewSeats:[seat('main',1),seat('main',1)]});
 reject({crew:squad,crewSeats:[seat('apc',19)]});
 const t=journey({crew:apcStart});t.cmd('deploy');t.step(22);t.cmd('crewFollow');t.step(1.3);
 const cp=copy(t.site.checkpoint());
 const altered=fn=>{const checkpoint=copy(cp);fn(checkpoint.state);reject({checkpoint});};
 altered(s=>s.team.selected='bogus');altered(s=>s.crew[1].id=s.crew[0].id);
 altered(s=>s.crew[0].crossing.t=-1);altered(s=>s.crew[0].crossing.out=false);altered(s=>s.crew[0].air=1010);
 altered(s=>s.crew[0].mount.index=s.crew[1].mount.index);
 altered(s=>s.team.carry='lindholm');altered(s=>s.team.reserved.push(seat('main',11)));
 reject({checkpoint:cp,crew:[{id:'different'}]});t.site.dispose();
});

test('Le franchissement entamé se termine en sécurité après une halte et le reste du groupe reste assis',()=>{
 const t=journey({crew:apcStart});t.cmd('deploy');t.step(22);
 t.cmd('crewCover');t.step(1.15);assert.equal(t.s.crew.filter(m=>m.crossing).length,2);
 t.cmd('crewHold');t.resume();t.step(3);
 assert.equal(t.s.crew.filter(m=>m.aboard).length,2);
 assert.ok(t.s.crew.every(m=>!m.crossing&&!m.dest&&m.order==='hold'));
 t.cmd('crewRecall');t.step(2.12);t.cmd('crewHold');t.step(3);t.assertSeats();
 t.cmd('crewRecall');t.step(16);t.assertSeats();
 assert.equal(seated(t.s,'main').length,4);t.site.dispose();
});
test('Le rappel rapide depuis le poste pilote concerne toute l’escouade malgré la dernière sélection',()=>{
 const t=journey();t.click('crewMenu');t.click('crewSweep');t.step(12);
 t.click('crewNext');t.click('crewMenu');assert.equal(t.s.team.selected,'lindholm');
 t.click('crewRecall');t.step(19);t.assertSeats();assert.equal(seated(t.s,'main').length,4);t.site.dispose();
});
test('Vol SI depuis le port, sauvegarde aux deux sas, refus de lancement, arrimage et retour en orbite',()=>{
 const patrol=createPatrol({id:UD4L.id,crew:squad,trial:true});
 patrol.s.crew[2].mount=seat('apc',3);
 const args={bodyId:'moon',crew:patrol.s.crew,crewSeats:[seat('main',4),seat('apc',6)]};
 let sim=createSpaceFlight(args);
 function cmd(id){const r=sim.command(id);assert.ok(r.ok,id+' / '+r.reason);}
 function step(sec){for(let i=0;i<Math.round(sec*10);i++)sim.step(.1,{});}
 function reload(){
  const cp=copy(sim.checkpoint());sim.dispose();sim=createSpaceFlight(args,cp);
 }
 cmd('undock');step(8.8);cmd('approach');
 for(let i=0;i<700&&sim.s.mode!=='landed';i++)step(.1);
 assert.equal(sim.s.mode,'landed');cmd('deploy');step(22);cmd('crewFollow');step(1.47);reload();
 assert.equal(sim.site.state.crew.filter(m=>m.crossing).length,2);
 step(11);assert.equal(sim.command('launch').reason,'returnCrew');
 cmd('crewAPC');step(13);cmd('load');step(22);cmd('launch');step(42);reload();
 assert.equal(sim.s.mode,'berth');
 assert.equal(sim.s.crew.length,4);assert.ok(sim.s.crew.every(m=>m.aboard&&m.mount.unit==='apc'&&m.mount.index!==6));
 assert.equal(new Set(sim.s.crew.map(m=>m.mount.index)).size,4);
 assert.deepEqual(sim.s.crewSeats,args.crewSeats);sim.dispose();
});
test('Les huit mondes de service et d’exploration laissent entrer et ressortir toute l’escouade',()=>{
 const atlas=createStellarAtlas(),all=process.env.SPEE_FULL_SITES==='1';
 let tested=0;
 for(const id of ['OR-12','OR-17','OR-22','OR-29','OR-36','OR-41','moon','mars']){
  const body=id.startsWith('OR-')?atlas.get(id).bodies[0]:solarBody(id);
  const sites=outposts(body);
  for(const place of all?sites:sites.slice(0,1)){
   const t=journey({body,...place.landing,crew:apcStart});
   t.cmd('deploy');t.step(22);t.cmd('crewFollow');t.step(12);
   assert.ok(t.s.crew.every(m=>m.travel==='arrived'),place.id+' follow');
   t.cmd('crewSweep');t.step(9);assert.ok(t.s.crew.every(m=>m.travel==='arrived'),place.id+' sweep');
   t.cmd('crewAPC');t.step(17);assert.equal(seated(t.s,'apc').length,4,place.id);t.assertSeats();
   t.cmd('crewRecall');t.step(21);assert.equal(seated(t.s,'main').length,4,place.id);
   t.cmd('load');t.step(23);assert.ok(t.site.canDepart().ok,place.id);
   t.site.dispose();tested++;
  }
 }
 assert.ok(tested>=(all?51:8));
});
test('Extraire un blessé de la banquette du M577 en panne, interrompre, reprendre et rejoindre le vaisseau',()=>{
 const crew=[{id:'mensah',mount:seat('apc',3),hp:0,down:true}];
 const t=journey({crew,apc:{fuel:0},crewSeats:[seat('main',11)],perks:{medkits:0}});
 t.cmd('deploy');t.step(22);t.cmd('abandon','returnCrew');t.cmd('leave');t.step(.5);
 t.cmd('crewExtract','crewReach');t.walk(t.site.nearby().vehicle);
 assert.equal(t.site.nearby().action,'crewExtract');assert.ok(t.button('crewExtract').label.includes('Mensah'));
 t.click('crewExtract');t.step(.55);t.resume();t.cmd('use');
 assert.equal(t.s.crew[0].mount.index,3);assert.equal(t.s.team.carry,null);
 t.cmd('use');t.step(.9);t.resume();t.step(.85);
 assert.equal(t.s.team.carry,'mensah');assert.equal(t.s.crew[0].mount,null);t.assertSeats();
 t.resume();t.walk(t.site.nearby().home);t.cmd('use');t.step(1.81);t.cmd('board');
 t.cmd('abandon','confirmAbandon');t.cmd('abandon');t.step(.92);t.resume();t.assertSeats();
 const a=t.site.departure();assert.ok(a.ok&&a.lostAPC&&a.crew[0].down&&a.crew[0].aboard);
 assert.equal(a.crew[0].mount.unit,'main');assert.notEqual(a.crew[0].mount.index,11);t.site.dispose();
});
test('Le décompte hors panneau conserve la visée de la tourelle et les caps des gisements',()=>{
 const t=journey();
 t.cmd('deploy');t.step(22);t.cmd('leave');t.step(.5);
 const r=siteReadout(t.site,true);
 assert.ok(r.lines.some(k=>k.startsWith('Escouade')));
 assert.ok(!r.lines[0].startsWith('Escouade'));
 t.walk(t.site.nearby().vehicle);t.cmd('board');t.cmd('turret');t.step(.2);
 const g=siteReadout(t.site,false);
 assert.ok(g.lines.some(k=>k.startsWith('Squad')));
 assert.ok(!g.lines[0].startsWith('Squad'));
 t.site.dispose();
});
