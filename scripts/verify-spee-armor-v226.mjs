import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/spee/core/armory.mjs';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {createCareer,loadCareer,saveCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {ARCHETYPES,KIT_SLOTS,kitOption} from '../src/spee/game/marine-kit.mjs';
import {OUTFIT_CATALOG,kitPerks,outfitById} from '../src/spee/game/wardrobe.mjs';
import {DAMAGE,PLATES,armorSummary,createProtection,equipmentIssue,equipmentLoad,fieldLook,phaseOf,readPlateLedger,repairQuote} from '../src/spee/game/ballistic-plates.mjs';
import {equipmentRate} from '../src/spee/game/issued-kit.mjs';
import {MOTORS} from '../src/spee/core/motor-pool.mjs';

const fresh=(parts={},ledger)=>equipmentIssue({parts},ledger);
const gear=(parts={},ledger)=>createProtection(fresh(parts,ledger));
const state={weightKg:24};
const step=(op,n,input={})=>{for(let i=0;i<n;i++)op.step(.04,input);};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);
const graduate=(args={})=>{
 const c=createCareer({name:'Merle',...args});
 for(const stage of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])assert.ok(c.hubTask(stage).ok);
 return c;
};
const reload=c=>createCareer({},JSON.parse(JSON.stringify(c.save())),{exercise:c.duty.trial});
const hit=(op,n=1)=>{
 const p=op.player;
 for(let i=0;i<n;i++){
  op.pools.push({x:p.x,z:p.z,r:1,until:op.time+.052});
  op.step(.05);op.step(.01);
 }
};
const m41='m41a_pulse_rifle';
const blank={...TRAINING[0],threat:{},objectives:[{id:'aim',type:'use',stage:'aim',fr:'Essai',en:'Trial'}]};
function field(parts={},options={}){
 const op=createFieldOperation({mission:blank,squad:[],seed:341,perks:{...kitPerks({parts}),equipment:fresh(parts)},...options});
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.ground=()=>0;op.site.indoor=false;op.nav.open.fill(1);
 op.site.points[0]={x:23,z:14};op.site.exit={x:-19,z:-15};
 Object.assign(op.player,{x:0,y:0,z:0,pitch:0,yaw:0});
 for(const e of op.enemies)e.hp=0;op.drain();return op;
}

test('V226 the 602 outfits do not issue hardware, every piece has a finite load and roles keep specialty',()=>{
 const c=createCareer({specialty:'scout'},null,{exercise:true});
 const stock=c.armor;
 assert.ok(c.avp.enableAvpOptIn({explicitConsent:true,campaignMode:'avp_skirmish'}).ok);
 for(const o of OUTFIT_CATALOG){
  assert.ok(c.wear('outfit',o.id).ok,o.id);
  assert.deepEqual(c.armor,stock,o.id);
 }
 for(const s of KIT_SLOTS)for(const o of s.options){
  const u=c.inspectArmor({[s.id]:o.id});
  assert.ok(u.load.mobility>=.5&&u.load.mobility<=1);
  assert.ok(u.load.weightKg>0&&u.points>=0&&u.points<=100);
 }
 for(const role of ARCHETYPES){
  assert.ok(c.wearRole(role.id).ok);
  const a=c.armor;
  assert.equal(c.profile.specialty,'scout');
  assert.deepEqual(reload(c).armor,a);
  for(const q of [...a.rows,...a.gear])assert.ok(kitOption(q.slot,q.id),q.id);
 }
 assert.equal(c.wearPart('not-a-slot',null).reason,'unknown');
 assert.equal(createCareer().wearPart('body','m3_guard').reason,'locked');
 assert.equal(createCareer().wearPart('back','tanks').reason,'locked');
});

test('V226 a shirt, marks, AFE head paint and a cosmetic visor cannot repair or improve a service plate',()=>{
 const armor=readPlateLedger();armor.front=26;armor.head=71;
 const base=armorSummary(fresh({},armor),state);
 const finish=armorSummary(fresh({paint:'black',head:'cover-gold',markChest:'ace',eyes:'glass-nvg',jacketCut:'m3_urban'},armor),state);
 assert.equal(finish.points,base.points);
 assert.equal(finish.price,base.price);
 assert.deepEqual(finish.load,base.load);
 assert.equal(finish.gear.length,0);
 const costume=outfitById('outfit-port-rain-v188').look;
 const visible=fieldLook(costume,{}, {},base);
 assert.equal(visible.helmet,'m10');assert.ok(visible.armor);assert.equal(visible.sealed,false);
 const removed=armorSummary(fresh({head:'none',body:'none'},armor),state);
 assert.equal(removed.rows.length,0);assert.equal(removed.points,0);
 const open=armorSummary(fresh({body:'m3_open'},armor),state);
 assert.ok(!open.rows.some(q=>q.channel.endsWith('_arm')));
 const knees=armorSummary(fresh({shins:'kneepads'},armor),state);
 assert.deepEqual(knees.rows.filter(q=>q.slot==='shins').map(q=>q.serial),['left_pad','right_pad']);
 assert.ok(knees.limit<100);
});

test('V226 each of seven physical plates follows only its own hit, even on a different lining',()=>{
 for(const channel of Object.keys(PLATES))for(const kind of DAMAGE){
  const p=gear(),where=['front','back'].includes(channel)?'torso':channel;
  const e=p.absorb(8,where,kind,{rear:channel==='back'});
  assert.equal(e.channel,channel);assert.ok(e.absorb>0&&e.absorb<8);
  assert.equal(e.changed,true);assert.equal(phaseOf(e.after),'worn');
  for(const k of Object.keys(PLATES))assert.equal(p.hp(k),k===channel?e.after:100);
  const next=gear({body:'m3_shell',shins:'greaves_guard',head:'m10_guard'},p.checkpoint().integrity);
  assert.equal(next.hp(channel),e.after);
 }
 const noShoulders=gear({body:'m3_open'});
 assert.equal(noShoulders.absorb(10,'right_arm','claw').absorb,0);
 const visor=gear({head:'none',eyes:'goggles'});
 near(visor.absorb(10,'head','acid').absorb,1.8);
 assert.equal(visor.absorb(10,'head','ballistic').absorb,0);
 const bare=gear({body:'none',head:'none'});
 assert.equal(bare.score(),0);assert.equal(bare.absorb(20,'torso','ballistic').absorb,0);
});

test('V226 guard, light and resin inserts trade mass for damage-specific protection, until broken',()=>{
 const resistance=(body,kind)=>gear({body}).absorb(30,'torso',kind).absorb;
 assert.ok(resistance('m3_guard','ballistic')>resistance('m3','ballistic'));
 assert.ok(resistance('m3_recon','claw')<resistance('m3','claw'));
 assert.ok(resistance('m3_shell','acid')>resistance('m3_guard','acid'));
 const p=gear(),strike=()=>p.absorb(14,'torso','acid');
 assert.equal(phaseOf(p.hp('front')),'pristine');
 assert.equal(phaseOf(strike().after),'worn');assert.equal(phaseOf(strike().after),'damaged');
 assert.equal(phaseOf(strike().after),'broken');assert.equal(strike().absorb,0);
 assert.equal(p.hp('back'),100);
 assert.throws(()=>p.absorb(NaN,'head','acid'));
 assert.throws(()=>p.absorb(4,'unknown','claw'));
});

test('V226 armor follows the field, only the matching side takes acid and real trauma passes to the medical zones',()=>{
 const o=field(),first=o.armor.points;
 hit(o);const a=o.protection.last;
 assert.equal(a.damage,'acid');assert.match(a.channel,/_leg$/);
 assert.equal(o.protection.hp(a.channel==='left_leg'?'right_leg':'left_leg'),100);
 near(100-o.player.health,4-a.absorb);
 assert.ok(o.player.armor<first);
 const events=o.drain(),event=events.find(e=>e.type==='hurt');
 assert.deepEqual(event.impact,a);
 assert.equal(events.filter(e=>e.type==='plate').length,1);
 const saved=o.checkpoint();
 const again=field({},{resume:saved});
 assert.deepEqual(again.armor,o.armor);assert.equal(again.player.armor,o.player.armor);
 const none=field({body:'none',head:'none'});hit(none);
 near(none.player.health,96);assert.equal(none.player.armor,0);
 const coat=field({shins:'greaves_shell'});hit(coat);
 assert.ok(coat.player.health>o.player.health);assert.ok(coat.player.armor>o.player.armor);
});

test('V226 service uses one wallet, preserves detached pieces and cannot be bypassed by role changes or restocking',()=>{
 const c=graduate(),s=c.save();s.plateLedger.front=0;s.plateLedger.left_arm=31;s.plateLedger.left_leg=80;s.plateLedger.head=78;
 const b=createCareer({},s),quote=b.armor;
 assert.equal(b.serviceArmor('rear').reason,'missing');
 assert.ok(b.wearRole('smartgunner').ok);assert.equal(b.armor.points,0);
 assert.equal(b.serviceArmor('front').reason,'missing');
 assert.ok(b.wearRole('rifleman').ok);
 assert.equal(b.armor.points,quote.points);
 b.resupply();assert.equal(b.save().plateLedger.front,0);
 b.advance(2);
 assert.equal(b.save().plateLedger.front,0);assert.equal(b.save().plateLedger.left_arm,31);
 assert.ok(b.save().plateLedger.left_leg>80);
 const before=b.state.wallet.req,individual=b.serviceArmor('front');
 assert.equal(individual.cost,PLATES.front.prices);assert.equal(b.armor.rows.find(q=>q.channel==='front').hp,100);
 assert.equal(b.serviceArmor('front').reason,'full');
 assert.equal(b.state.wallet.req,before-individual.cost);
 const left=b.armor.price;
 assert.equal(b.serviceArmor().cost,left);
 assert.equal(b.state.wallet.req,before-individual.cost-left);assert.equal(b.state.armor,100);
 assert.equal(reload(b).serviceArmor().reason,'full');
 const failed=structuredClone(s);failed.spent.req+=c.state.wallet.req;
 const poor=createCareer({},failed),prior=poor.save();
 assert.equal(poor.serviceArmor().reason,'funds');assert.deepEqual(poor.save(),prior);
});

test('V226 deployment prevents swaps and repairs, a real saved checkpoint returns the same armor to the ship',()=>{
 const c=graduate();assert.ok(c.accept('E01').ok);
 const op=createFieldOperation(c.fieldOptions());hit(op,13);
 assert.ok(op.player.armor<100);assert.ok(op.player.health>0);
 c.recordCheckpoint(op.checkpoint());
 const storage={},store={getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v};
 saveCareer(store,'1',c);const d=loadCareer(store,'1');
 assert.equal(d.serviceArmor().reason,'deployed');
 assert.equal(d.wearRole('pilot').reason,'deployed');assert.equal(d.wearPart('body','none').reason,'deployed');
 assert.equal(d.wear('outfit','fatigues').reason,'deployed');
 const restored=createFieldOperation(d.fieldOptions());
 assert.equal(restored.player.armor,op.player.armor);
 assert.deepEqual(restored.protection.checkpoint(),op.protection.checkpoint());
 d.finish(restored.result());const e=reload(d);
 assert.ok(e.armor.rows.some(q=>q.hp<45));assert.ok(e.armor.price>0);
 assert.ok(e.serviceArmor().ok);
});

test('V226 old scalar armor migrates safely, invalid ledgers and in-flight repairs are refused',()=>{
 const c=graduate(),legacy=c.save();delete legacy.plateLedger;legacy.armor=67;
 const old=createCareer({},legacy);near(old.armor.points,67);
 for(const bad of [{},null,[],{...readPlateLedger(),back:120},{...readPlateLedger(),left_leg:-1},{...readPlateLedger(),front:NaN}]){
  assert.throws(()=>createCareer({},{...legacy,plateLedger:bad}));
 }
 const p=gear();p.absorb(12,'torso','ballistic');
 const diminished=p.checkpoint();assert.throws(()=>createProtection(diminished,fresh()));
 assert.throws(()=>createProtection(fresh(),fresh({body:'none'})));
 assert.throws(()=>createProtection({...fresh(),parts:{...fresh().parts,head:'fake'}}));
 const scaled=createProtection(fresh(),null,41);near(scaled.score(),41);
 const copy=diminished.integrity;copy.front=0;assert.ok(p.hp('front')>0);
 assert.equal(repairQuote({},copy,'front').cost,25);
});

test('V226 total mass adjusts the native weapon load once, including a drop, and changes actual foot speed',()=>{
 const empty=field({body:'none',head:'none'});
 const standard=field();
 const guard=field({body:'m3_guard',head:'m10_guard',shins:'greaves_guard',back:'tanks',thigh:'both'});
 assert.equal(standard.armor.load.weightKg,standard.arsenal.state.weightKg);
 assert.ok(guard.armor.load.weightKg>standard.armor.load.weightKg);
 assert.ok(empty.armor.load.weightKg<standard.armor.load.weightKg);
 for(const o of [empty,standard,guard])step(o,8,{forward:1});
 assert.ok(empty.player.z>standard.player.z);assert.ok(guard.player.z<standard.player.z);
 const before=guard.armor.load;
 assert.ok(guard.dropWeapon());assert.ok(guard.armor.load.weightKg<before.weightKg);
 near(guard.armor.load.delta,before.delta);
 assert.equal(equipmentLoad({weightKg:33},2).tier,'overloaded');
});

test('V226 the role inventory changes throw, reload, latch and signal with no extra weapons or rounds',()=>{
 const plain=field(),flared=field({chest:'flares'});
 for(const q of [plain,flared])q.step(.03,{flare:true});
 assert.equal(plain.flares.length,1);near(flared.flares[0].z-plain.flares[0].z,3);
 assert.equal(plain.arsenal.state.flares,flared.arsenal.state.flares);
 const knife=field({strap:'knife'});
 for(const q of [plain,knife]){
  q.player.latched={id:'none',left:5,need:7};q.step(.04,{usePressed:true});
 }
 assert.equal(plain.player.latched.need,6);assert.equal(knife.player.latched.need,5);
 const gun=createUscmArsenalLoadout(),cp=gun.checkpoint();cp.loaded[m41]=0;
 const cycle=parts=>{
  const q=field(parts,{arsenal:structuredClone(cp)});q.step(.02,{reload:true});
  assert.ok(q.player.reloading>0);let t=0;
  while(q.player.reloading>0&&t<300){q.step(.02);t++;}
  assert.ok(t<300);return [t,q.arsenal.state.loaded[m41],q.arsenal.state.reserve[m41]];
 };
 const ordinary=cycle({}),pouch=cycle({thigh:'legpouch'});
 assert.ok(ordinary[0]>pouch[0]);assert.deepEqual(ordinary.slice(1),pouch.slice(1));
 const q=graduate(),p=q.arsenal.checkpoint();const stats=q.mate('lindholm');
 assert.ok(q.wearRole('sergeant').ok);near(q.mate('lindholm').aim,stats.aim+.03);
 assert.deepEqual(q.arsenal.checkpoint(),p);
 const role=(role,family)=>ARMORY.find(p=>p.role===role&&p.family===family);
 const launcher=role('Launcher','explosive'),flame=role('Flamethrower','flame');
 near(equipmentRate({chest:'bandolier',back:'tubes'},'reload',launcher),1.35);
 near(equipmentRate({back:'tanks'},'reload',flame),1.2);
 near(equipmentRate({back:'tanks'},'reload',launcher),1);
 near(equipmentRate({back:'scabbard'},'reload',role('Shotgun','ballistic')),1.2);
 near(equipmentRate({thigh:'holster'},'switch',role('Pistol','ballistic')),1.2);
 near(equipmentRate({thigh:'holster'},'switch',role('Rifle','ballistic')),1);
});

test('V226 isolated training leaves service gear untouched; a resumed patrol brings back its real damage',()=>{
 const c=graduate(),s=c.save();s.plateLedger.left_leg=24;
 const b=createCareer({},s);
 assert.ok(b.accept('training-eva').ok);
 const t=createFieldOperation(b.fieldOptions());
 assert.equal(t.protection,null);
 b.finish(t.result());assert.equal(b.save().plateLedger.left_leg,24);
 const p=c.duty.launch(MOTORS[8].id);
 assert.ok(p.ok);assert.ok(p.patrol.field?.protection);
 assert.equal(c.wearPart('body','none').reason,'deployed');
 hit(p.patrol.field,13);
 const receipt=p.patrol.field.protection.checkpoint();
 const d=reload(c),m=d.duty.resume();
 assert.deepEqual(m.field.protection.checkpoint(),receipt);
 assert.ok(d.duty.finish(true).ok);
 assert.ok(d.armor.rows.some(q=>q.hp<45));
});

test('V226 rifleman allowances affect the actual outgoing mass and cannot accumulate through deployments',()=>{
 for(const spent of [0,1,2,3,6]){
  const c=graduate(),before=c.arsenal.state.grenades30mm,expected=c.armor.load;
  assert.ok(c.accept('E01').ok);
  const op=createFieldOperation(c.fieldOptions());
  assert.deepEqual(op.armor.load,expected);
  assert.equal(op.arsenal.state.grenades30mm,before+2);
  for(let n=0;n<spent;n++)assert.ok(op.arsenal.fireUnderbarrelGrenade().ok);
  c.recordCheckpoint(op.checkpoint());
  const copied=reload(c),restored=createFieldOperation(copied.fieldOptions());
  assert.equal(restored.arsenal.state.grenades30mm,before+2-spent);
  copied.finish(restored.result());
  assert.equal(copied.arsenal.state.grenades30mm,before-Math.max(0,spent-2));
 }
 const c=graduate();
 for(let n=0;n<4;n++)c.arsenal.fireUnderbarrelGrenade();
 assert.ok(c.accept('E01').ok);
 const op=createFieldOperation(c.fieldOptions());
 assert.equal(op.arsenal.state.grenades30mm,2);
 assert.ok(op.arsenal.resupplyFromArmory({source:'field_crate'}).ok);
 c.finish(op.result());assert.equal(c.arsenal.state.grenades30mm,4);
});

test('V226 the field supply case cannot replace damaged plates or equip absent ones',()=>{
 for(const parts of [{},{body:'none',head:'none'}]){
  const o=field(parts);hit(o);o.site.exit={x:0,z:0};
  const hp=o.player.armor;
  o.step(.03,{use:true,usePressed:true});
  assert.ok(o.drain().some(e=>e.type==='supply'));
  assert.equal(o.player.armor,hp);assert.equal(o.armor.points,hp);
 }
});

test('V226 the selected role survives and still obeys item compatibility after editing',()=>{
 const c=createCareer();
 c.wearRole('pilot');const b=reload(c);assert.equal(b.wardrobe.role,'pilot');
 const u=fieldLook(outfitById(b.wardrobe.outfit).look,b.wardrobe.parts,b.dress,b.armor);
 assert.equal(u.wings,true);assert.equal(u.helmet,'flight');
 assert.ok(b.wearPart('head','cap').ok);assert.equal(b.wardrobe.role,undefined);
 assert.equal(b.wearPart('eyes','irsight').reason,'clash');
 assert.equal(kitPerks({parts:{head:'cap',eyes:'irsight'}}).spread,undefined);
 assert.equal(kitPerks({parts:{body:'none',strap:'welder'}}).work,undefined);
});

test('V226 leaving an active mission preserves plate wear, and detached checkpoint objects cannot repair it',()=>{
 const c=graduate();assert.ok(c.accept('E01').ok);
 const op=createFieldOperation(c.fieldOptions());hit(op,5);
 const before=op.armor.points;
 c.recordCheckpoint(op.checkpoint());
 const save=c.save();save.op.equipment.integrity.front=-1;
 assert.throws(()=>createCareer({},save),/plate/);
 assert.equal(c.save().op.equipment.integrity.front,100);
 c.abandon();assert.equal(c.state.armor,before);
 assert.ok(c.serviceArmor().ok);
 const b=graduate();assert.ok(b.accept('E01').ok);
 const second=createFieldOperation(b.fieldOptions());hit(second,2);
 b.abandon(second.checkpoint());assert.equal(b.state.armor,second.player.armor);
});

test('V226 the environmental insert shares one slot, checks face clearance and enters the mission checkpoint',()=>{
 const c=graduate({seed:2103}),base=c.armor.load.weightKg;
 for(const [id,d] of Object.entries({filter:.32,thermal:.51,shield:.46,shutters:.21})){
  assert.ok(c.wearPart('environment',id).ok);
  const a=reload(c).armor;
  near(a.load.weightKg,base+d);
  assert.equal(a.parts.environment,id);
  const fitted=a.gear.filter(q=>q.slot==='environment');
  assert.equal(fitted.length,1);assert.match(fitted[0].fr,/−/);assert.match(fitted[0].en,/−/);
 }
 assert.ok(c.wearPart('eyes','irsight').ok);
 assert.equal(c.armor.parts.environment,undefined);
 assert.equal(c.wearPart('environment','shutters').reason,'clash');
 assert.ok(c.wearPart('environment','filter').ok);
 assert.ok(c.accept('E01').ok);
 const op=createFieldOperation(c.fieldOptions()),saved=op.checkpoint();
 assert.equal(saved.equipment.parts.environment,'filter');
 assert.equal(createFieldOperation({...c.fieldOptions(),resume:saved}).protection.parts.environment,'filter');
 c.recordCheckpoint(saved);
 assert.equal(c.wearPart('environment','shield').reason,'deployed');
});
