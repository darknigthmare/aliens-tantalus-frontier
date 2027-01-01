// Loan equipment for the historical simulator. The source catalogue supplies
// the identities. Reserve counts and the selection per trip are SPEE tuning.
// No parent profile or cabinet is consulted, including for a resumed trip.
import {ARMORY} from '../core/armory.mjs';
import {createUscmArsenalLoadout,magazineCapacity} from '../core/arsenal-1to1.mjs';
import {readWardrobe,kitPerks} from './wardrobe.mjs';
import {equipmentIssue} from './ballistic-plates.mjs';

const lock=Object.freeze;
const load=(outfit,numbers,solo=false)=>lock({outfit,numbers:lock(numbers),solo});
const detachments={
 'homage-lv223':load('franchise-prometheus-expedition',[20,210,209],true),
 'homage-planet4':load('franchise-covenant-expedition',[211,213,31],true),
 'archive-nostromo':load('franchise-nostromo-crew',[197,198],true),
 'homage-sevastopol':load('franchise-sevastopol-security',[30,29,21,33,196],true),
 'homage-renaissance':load('franchise-romulus-hazmat',[17],true),
 'homage-fiorina':load('franchise-fury-inmate',[],true),
 'archive-sulaco':load('fatigues',[1,5],true),
 'archive-otago':load('franchise-dark-descent-marine',[1]),
 'homage-lethe':load('franchise-dark-descent-technician',[1,3,7]),
 'record-katanga':load('franchise-fireteam-specialist',[2,7,3]),
 'homage-auriga':load('franchise-betty-crew',[201,206,203],true)
};
const patrol=load('m3_standard',[1,4,6]);
const numbered=new Map(ARMORY.filter(p=>p.n&&!p.avp&&!p.finish).map(p=>[p.n,p]));

export function recordIssue(record){
 const {id,mission}=record;
 const {outfit,numbers,solo}=detachments[id]??patrol;
 const equipment=numbers.map(n=>numbered.get(n));
 const weapons=equipment.map(q=>q.id);
 const civil=record.year<2179||record.year===2381||mission.unarmed;
 // Arsenal V1 requires an active identifier even when the hands are disabled.
 // Use a non-firing maintenance implement under the foundry's unarmed lock.
 const carriedWeapons=weapons.length?weapons:[numbered.get(30).id];
 const activeWeapon=carriedWeapons[0],loaded={},reserve={};
 for(const p of equipment){
  loaded[p.id]=p.ranged?magazineCapacity(p.id):0;
  reserve[p.id]=p.ranged?(p.role==='Revolver'?6:loaded[p.id]*(civil?1:2)):0;
 }
 const arsenal=createUscmArsenalLoadout({version:1,carriedWeapons,activeWeapon,loaded,reserve,
  grenades30mm:civil?0:4,flares:civil?2:4}).checkpoint();
 const wardrobe=readWardrobe({outfit,squad:outfit,finish:'issue'});
 const perks={...kitPerks(wardrobe),equipment:equipmentIssue(wardrobe)};
 if(mission.unarmed||civil)perks.hms=false;
 const level=lock({...mission,solo,...(weapons.length?{weapons:lock(weapons)}:{})});
 return {arsenal,wardrobe,perks,mission:level};
}
