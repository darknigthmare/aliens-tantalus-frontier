// Offline catalogue, fit and save proofs. Rendering gets a separate real-mesh
// pass in tools/spee-preview/verify-livery-view.mjs and a WebGL browser pass.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,ACCESSORIES,MODULES,MAX_SLOTS,canFit,modifiers,moduleById,normalizeParts,modelWeapon,editionFor} from '../src/spee/core/armory.mjs';
import {AFE_PARTS} from '../src/spee/core/afe-parts.mjs';
import {createUscmArsenalLoadout,magazineCapacity,weaponSpec} from '../src/spee/core/arsenal-1to1.mjs';
import {LIVERY_ROWS,WORK_ROWS} from '../src/spee/core/stores-data.mjs';
import {M577,UD4L,P5000,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {HULLS,HOME_HULL} from '../src/spee/game/shipyard.mjs';
import {STAMPS,paintId,collectionName} from '../src/spee/game/armory-paint.mjs';
import {FINISH_CATALOG,OUTFIT_CATALOG,finishById,outfitById,isUnlocked,kitPerks,readWardrobe} from '../src/spee/game/wardrobe.mjs';
import {KIT_SLOTS,kitOption,composeLook,usable} from '../src/spee/game/marine-kit.mjs';
import {createCareer,loadCareer,saveCareer} from '../src/spee/game/career.mjs';
import {loanGun} from '../src/spee/game/firing-range.mjs';
const m41='m41a_pulse_rifle',m56='m56_smartgun',m240='m240_incinerator';
const clone=v=>JSON.parse(JSON.stringify(v));
const ids=rows=>new Set(rows.map(q=>q.id));
const full=()=>createCareer({name:'Atelier'},null,{exercise:true});
const wardrobeNone={rank:0,chapters:0,kills:0,saved:0,loyal:0,done:[],avp:false};

test('V226 every named colour and plate has a reversible, bounded and gated identifier',()=>{
 assert.equal(ids(FINISH_CATALOG).size,102);assert.equal(ids(STAMPS).size,70);
 const combos=new Set(),top={...full().unlockContext(),avp:true};
 for(const c of FINISH_CATALOG){
  assert.ok(c.fr&&c.en&&collectionName(c.collection));
  for(const stamp of [null,...STAMPS]){
   const id=paintId(c.id,stamp?.id),p=finishById(id);
   assert.equal(p.id,id);assert.match(id,/^[a-z0-9_]{1,32}$/);
   assert.equal(p.base??p.id,c.id);assert.equal(p.stamp,stamp?.id);
   if(stamp)assert.ok(stamp.fr&&stamp.en&&collectionName(stamp.collection));
   assert.ok(isUnlocked(p,top));
   assert.equal(isUnlocked(p,wardrobeNone),isUnlocked(c,wardrobeNone)&&(!stamp||isUnlocked(stamp,wardrobeNone)));
   assert.equal(readWardrobe({finish:id}).finish,id);combos.add(id);
  }
 }
 assert.equal(combos.size,7242);
 for(const key of [null,'','x'.repeat(33),'black__nope','black__hull__hull','nope__hull',{},4,'__proto__'])assert.equal(finishById(key).id,'issue');
 const c=createCareer();
 assert.equal(c.paintWeapon(m41,'aurora__chevron').reason,'locked');
 assert.ok(c.paintWeapon(m41,'field__hull').ok);
 assert.ok(c.wear('finish','black__chevron').ok);
 const r=createCareer({},clone(c.save()));
 assert.equal(r.arsenal.service(m41).finish,'field__hull');
 assert.equal(r.wardrobe.finish,'black__chevron');
 assert.ok(r.paintWeapon(m41,null).ok);assert.equal(r.arsenal.service(m41).finish,null);
});

test('V226 43 workbook and project parts, 105 bulletin parts, every compatible platform',()=>{
 assert.equal(ids(MODULES).size,43);assert.equal(ids(AFE_PARTS).size,105);assert.equal(ids(ACCESSORIES).size,148);
 const used=new Set();let pairCount=0,expanded=0;
 for(const p of ARMORY){
  if(p.finish)assert.equal(editionFor(p),['issue','field','veteran','prototype'][p.finish]);
  if(p.base===5||p.base===263)assert.equal(modelWeapon(p.id),m56);
  if(p.base===266)assert.equal(modelWeapon(p.id),m41);
  const g=loanGun(p.id,null,{crossover:true});
  for(const m of ACCESSORIES){
   const fit=canFit(p.id,{},m.id);
   assert.equal(fit.ok,Boolean(m.when(p)),p.id+'/'+m.id);
   if(!fit.ok)continue;
   used.add(m.id);pairCount++;
   assert.ok(m.fr&&m.en);assert.equal(moduleById(m.id),m);
   const one={[m.slot]:m.id};
   assert.deepEqual(normalizeParts(p.id,one),one);
   assert.ok(g.install(p.id,m.id,{trial:true}).ok,p.id+'/'+m.id);
   const mods=g.modFor(p.id);
   assert.deepEqual(mods,modifiers(one));
   for(const [k,v] of Object.entries(mods))if(typeof v==='number')assert.ok(Number.isFinite(v),p.id+'/'+m.id+'/'+k);
   const cap=g.capacity(p.id);assert.equal(cap,magazineCapacity(p.id,mods));
   if(mods.capacity>1){
    expanded++;assert.ok(cap>weaponSpec(p.id).magCapacity);
    assert.ok(!['tube','belt'].includes(p.feed));assert.ok(mods.capacity<=1.65);
   }
   assert.ok(g.install(p.id,m.id,{trial:true}).remove);
   assert.deepEqual(g.service(p.id).parts,{});
  }
 }
 assert.equal(pairCount,7154);assert.equal(expanded,450);assert.equal(used.size,ACCESSORIES.length);
});

test('V226 legal swaps, conflicting lasers, stock mags, trials, paid installation and restoration',()=>{
 const g=loanGun(m41);
 const fit=id=>g.install(m41,id,{trial:true});
 for(const id of ['afe-sylhet','afe-drum','rail-pointer','grip-tactical','afe-nagpur'])assert.ok(fit(id).ok,id);
 assert.equal(Object.keys(g.service(m41).parts).length,MAX_SLOTS);
 assert.equal(g.capacity(),152);assert.equal(g.mods.pointer,true);assert.ok(g.mods.scope>1);
 assert.equal(fit('afe-forward').reason,'duplicate');assert.equal(fit('stock-recoil').reason,'full');
 assert.ok(fit('afe-nagpur').remove);assert.equal(fit('ub-m240-tape').reason,'clash');
 assert.ok(fit('rail-pointer').remove);assert.ok(fit('afe-forward').ok);assert.equal(g.mods.pointer,true);
 assert.equal(fit('rail-pointer').reason,'duplicate');
 assert.ok(fit('afe-appended').ok);assert.equal(g.capacity(),112);
 assert.ok(fit('afe-appended').remove);assert.equal(g.capacity(),95);
 assert.equal(loanGun(m56).capacity(),500);
 const a=loanGun(m240);assert.ok(a.install(m240,'afe-expanded',{trial:true}).ok);assert.equal(a.capacity(),130);
 assert.equal(canFit(m56,{},'afe-drum').ok,false);
 assert.equal(canFit(m41,{},'muzzle-suppressor').ok,false);
 assert.deepEqual(normalizeParts(m41,{muzzle:'afe-forward',side_rail:'rail-pointer',optic:'bogus'}),{muzzle:'afe-forward'});
 const career=createCareer(),paid=career.arsenal;
 let bill=0;
 const pay=n=>{bill+=n;return true;};
 assert.equal(paid.install(m41,'afe-drum',{pay}).reason,'level');
 assert.ok(paid.install(m41,'rail-light',{pay}).ok);
 assert.ok(paid.install(m41,'rail-light',{pay}).remove);
 assert.ok(paid.install(m41,'rail-light',{pay}).ok);
 assert.equal(bill,moduleById('rail-light').cost);
 const initial=clone(paid.checkpoint()),trial=loanGun(m41,paid.service(m41));
 trial.install(m41,'afe-drum',{trial:true});trial.paint(m41,'aurora__hull');
 assert.deepEqual(clone(paid.checkpoint()),initial);
 assert.deepEqual(createUscmArsenalLoadout(clone(trial.checkpoint())).service(m41).parts,trial.service(m41).parts);
});

test('V226 career and checkpoint preserve separate hull, APC and loader paints',()=>{
 const c=createCareer(),d=c.duty,cache={};
 const store={getItem:k=>cache[k]??null,setItem:(k,v)=>cache[k]=v};
 assert.equal(d.paint(UD4L.id,'digi_desert').reason,'locked');
 assert.equal(d.paint(UD4L.id,'field__obsolete').reason,'unknown');
 const locked=MOTORS.find(q=>d.offer(q.id).cost);
 assert.equal(d.paint(locked.id,'field').reason,'license');
 for(const [card,key] of [[UD4L,'field__chevron'],[M577,'black'],[P5000,'prototype'],[HOME_HULL,'veteran']]){
  assert.ok(d.paint(card.id,key).ok,card.id);assert.equal(d.livery(card.id),key);
 }
 assert.equal(c.dress.motorPaint.m577,'black');
 const p=d.launch(UD4L.id).patrol;
 assert.equal(p.paint('main'),'field__chevron');assert.equal(p.paint('apc'),'black');
 assert.equal(d.paint(UD4L.id,'issue').reason,'busy');
 saveCareer(store,'1',c);
 const r=loadCareer(store,'1'),resume=r.duty.resume();
 assert.equal(resume.paint('main'),'field__chevron');assert.equal(resume.paint('apc'),'black');
 assert.equal(r.duty.livery(P5000.id),'prototype');assert.equal(r.duty.livery(HOME_HULL.id),'veteran');
 const old=clone(createCareer().save());delete old.patrolLog.colours;
 assert.equal(createCareer({},old).duty.livery(UD4L.id),null);
 old.patrolLog.colours=[[M577.id,'invalid'],[locked.id,'black'],['x','black'],{},[P5000.id,'field']];
 const migrated=createCareer({},old).duty;
 assert.equal(migrated.livery(M577.id),null);assert.equal(migrated.livery(locked.id),null);
 assert.equal(migrated.livery(P5000.id),'field');assert.ok(migrated.paint(P5000.id,null).ok);
 assert.equal(migrated.livery(P5000.id),null);
 const sim=full().duty;sim.yard.crossover(true);
 for(const q of [...MOTORS,...HULLS]){
  const before=clone(q);
  assert.ok(sim.paint(q.id,'aurora__nostro').ok,q.id);
  assert.equal(sim.livery(q.id),'aurora__nostro');assert.deepEqual(clone(q),before);
 }
});

test('V226 wardrobe keeps source IDs and cosmetic choices separate from actual gear',()=>{
 assert.equal(ids(OUTFIT_CATALOG).size,602);
 assert.equal(LIVERY_ROWS.length,392);assert.equal(WORK_ROWS.length,10);
 assert.equal(OUTFIT_CATALOG.filter(q=>q.cut==='duty').length,140);
 const c=full(),before=kitPerks(c.wardrobe);
 for(const o of OUTFIT_CATALOG){
  if(o.unlock.avp)continue;
  assert.ok(c.wear('outfit',o.id).ok,o.id);
  assert.deepEqual(kitPerks(c.wardrobe),before,o.id);
 }
 for(const [id,, ,torso,arms,legs,head,,top,sleeve,leg,boots] of WORK_ROWS){
  const q=outfitById(id);
  assert.equal(q.look.top,top);assert.equal(q.look.sleeve,sleeve);assert.equal(q.look.legs,leg);
  if(boots)assert.equal(q.look.boots,boots);
  for(const [slot,part] of [['jacketCut',torso],['armCut',arms],['trousers',legs],['head',head]])if(part)assert.ok(kitOption(slot,part));
 }
 for(const q of KIT_SLOTS)assert.equal(ids(q.options).size,q.options.length,q.id);
 for(const id of ['jacketCut','armCut','trousers'])assert.equal(KIT_SLOTS.find(s=>s.id===id).options.length,602);
 assert.equal(usable('eyes','eyepiece',{head:'cover-eva'}),false);
 const plain={kit:['radio','welder'],armor:0x454239,helmet:'m10'};
 assert.deepEqual(composeLook(plain,{back:'none',strap:'none'}).kit,[]);
 assert.deepEqual(composeLook(plain,{back:'pack',strap:'welder'}).kit,['welder','pack']);
 assert.deepEqual(plain.kit,['radio','welder']);
 const m=composeLook(plain,{armCut:'arms-refinery-v188',trousers:'legs-port-rain-v188',paint:'black'});
 assert.equal(m.sleeve,0x7c4428);assert.equal(m.legs,0x39424a);assert.equal(m.boots,0x23211f);assert.equal(m.armor,0x1c2023);
});

test('V226 ten builds per weapon preserve ammunition, faults, the locker and mastery',()=>{
 const fresh=clone(createCareer().save());
 delete fresh.presets;
 fresh.arsenal.service={[m41]:{xp:1e6,parts:{},owned:[],wear:55,heat:51,finish:null}};
 const c=createCareer({},fresh),g=c.arsenal;
 assert.deepEqual(c.presets.list(m41),[]);
 assert.ok(!c.presets.save(m41,11).ok);assert.ok(!c.presets.save(m41,0).ok);
 assert.ok(!c.presets.save(m56,1).ok);
 assert.ok(c.presets.save(m41,1,'  Standard  ').ok);
 assert.ok(c.presets.save(m240,1,'Standard').ok);
 assert.ok(g.install(m41,'afe-appended',{pay:()=>true}).ok);
 assert.ok(c.paintWeapon(m41,'field__hull').ok);
 assert.ok(c.presets.save(m41,2,'Deuxième').ok);
 for(const key of ['afe-drum','rail-pointer','afe-sylhet','grip-tactical','afe-nagpur'])assert.ok(g.install(m41,key,{pay:()=>true}).ok,key);
 assert.ok(c.paintWeapon(m41,'black__chevron').ok);
 for(let i=3;i<=10;i++)assert.ok(c.presets.save(m41,i,'Poste '+i).ok);
 g.fill(m41,3);
 assert.equal(g.rounds(),152);
 const total=g.rounds()+g.stock(),before=g.service(m41);
 const record=c.presets.list(m41);assert.equal(record.length,10);
 record[9].parts.magwell='mag-standard';
 assert.equal(c.presets.list(m41)[9].parts.magwell,'afe-drum');
 const r=createCareer({},clone(c.save()));
 assert.equal(r.presets.list(m41)[0].name,'Standard');
 assert.equal(r.presets.list(m240).length,1);
 const rq=r.state.wallet.req;
 for(const [slot,capacity,rounds,finish] of [[2,112,112,'field__hull'],[10,152,112,'black__chevron'],[1,95,95,null],[10,152,95,'black__chevron']]){
  assert.ok(r.presets.load(m41,slot).ok);
  const a=r.arsenal,st=a.service(m41);
  assert.equal(a.capacity(m41),capacity);assert.equal(a.rounds(m41),rounds);
  assert.equal(a.rounds()+a.stock(),total);
  assert.equal(st.finish,finish);assert.equal(st.xp,before.xp);assert.equal(st.wear,before.wear);assert.equal(st.heat,before.heat);
  assert.deepEqual(st.owned,before.owned);assert.equal(r.state.wallet.req,rq);
 }
 assert.deepEqual(r.arsenal.service(m41).parts,before.parts);
 assert.ok(r.presets.remove(m41,6).ok);
 assert.equal(r.presets.load(m41,6).reason,'empty');
 assert.equal(r.presets.list(m41).length,9);
 assert.ok(r.stow(m41).ok);assert.ok(r.presets.load(m41,1).ok);
 assert.ok(r.rack.includes(m41));
 assert.ok(r.take(m41).ok);
 assert.equal(r.arsenal.stock(m41)+r.arsenal.rounds(m41),total);
 const trip=r.duty.launch(UD4L.id);assert.ok(trip.ok);
 assert.equal(r.presets.load(m41,2).reason,'deployed');
 assert.equal(r.presets.save(m41,2).reason,'deployed');
 assert.equal(r.presets.remove(m41,2).reason,'deployed');
 c.recordCheckpoint({missionId:'training-eva'});
 assert.equal(c.presets.load(m41,2).reason,'deployed');
});

test('V226 malformed or unavailable build cannot mutate the issued weapon or the account',()=>{
 const s=clone(createCareer().save());
 s.presets={[m41]:[
  {slot:1,parts:{magwell:'afe-drum'},finish:'black'},
  {slot:2,parts:{},finish:'aurora__nostro'},
  {slot:3,parts:{},finish:'invalid'},
  {slot:4,parts:{muzzle:'afe-forward',side_rail:'rail-pointer'},finish:null},
  {slot:5,parts:{magwell:'optic-4x'},finish:null},
  {slot:11,parts:{},finish:null},null
 ]};
 const c=createCareer({},s),before=clone(c.save());
 assert.equal(c.presets.list(m41).length,2);
 assert.equal(c.presets.load(m41,1).reason,'missing');
 assert.equal(c.presets.load(m41,2).reason,'locked');
 assert.deepEqual(clone(c.save()),before);
});
