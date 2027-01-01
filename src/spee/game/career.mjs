import {createSquadProgram} from './squad-program.mjs';
import {dutyKit} from './field-doctrine.mjs';
import {readWounds,hasInjury,recoverInjuries} from './crew-injuries.mjs';
import {createFirstWatch} from './first-watch.mjs';
import {createDispatchBook,issueManifest} from './dispatch-ledger.mjs';
import {sightRepairCost} from './helmet-sight.mjs';
import {createShipboard} from './shipboard.mjs';
import {createDutyBook} from './patrol-log.mjs';
import {createDropshipCargo,cargoCompatible} from './dropship-cargo.mjs';
// V192 — One career for every system: campaign, expeditions, frontier war, incidents, colony, medicine, arsenal, travel, rank.
// The existing kernels stay the authority for their own rules; this module only links them through one calendar and one save.
import {createOphirCompleteCampaignSession} from '../core/campaign-ophir.mjs';
import {createExpeditionBoardSession} from '../core/expeditions.mjs';
import {createFrontierWarSession,CRISIS_TYPES} from '../core/frontier-war.mjs';
import {TRACE_REWARD} from './traces.mjs';
import {createNests} from './nests.mjs';
import {createFront,frontOrder,FRONT_AFTER} from './front.mjs';
import {headline} from './front-text.mjs';
import {createDynamicIncidentEngine} from '../core/dynamic-incidents.mjs';
import {createColonyPopulationSession} from '../core/colony-population.mjs';
import {createMedicalSurvivalSession} from '../core/medical-survival.mjs';
import {createMedPods} from './medpod.mjs';
import {shipPatient,triage,readCare,TEND_DAYS,settleContact} from './infirmary.mjs';
import {createUscmArsenalLoadout,weaponSpec} from '../core/arsenal-1to1.mjs';
import {armProfile} from '../core/armory.mjs';
import {createArmPresets} from './arm-presets.mjs';
import {KIT_SLOTS,kitOption,usable,archetypeById} from './marine-kit.mjs';
import {equipmentIssue,createProtection,readPlateLedger,armorScore,armorSummary,maintainPlates,returnPlates,repairQuote} from './ballistic-plates.mjs';
import {kitPerks,readWardrobe,outfitById,finishById,isUnlocked} from './wardrobe.mjs';
import {createVesta6HubSession} from '../core/hub-vesta6.mjs';
import {createAvpOptInSession} from '../core/avp-optin.mjs';
import {createAtlas,planRoute,beginTransit,advanceTransit} from '../core/atlas.mjs';
import {workFacility,shiftEffects} from './facility-use.mjs';
import {createSettlement,yardView,cutOff,readYard} from './settlement.mjs';
import {createColonyGrid,placeColonyStructure,colonyResourceBudget,getStructureProfile} from '../core/citybuilder-catalog.mjs';
import {MISSIONS,WORLDS,ROUTES,missionById,crisisMission,incidentMission,AVP_MISSION,TRAINING} from './catalog.mjs';
import {SQUAD_NAMES} from './field-sim.mjs';
import {createOutposts,outpostMission,OUTPOSTS,GARRISON_COST} from './outposts.mjs';
import {SOL,SOL_DAYS,placeAt} from './sol.mjs';
import {WATCHES,WATCH_GAIN} from './watch.mjs';
import {createFleet,FLEET,HOME,YARD_DAYS} from './fleet.mjs';
import {createFleetWatch} from './fleet-watch.mjs';
import {surveyMissions,surveyMission,groundOf} from './survey.mjs';
import {rng} from './site.mjs';

import {readPark,readUnit,carries,fit,condition as rideState,RIDES,PALLET_PAY} from './vehicles.mjs';
import {evaNeeds,createEva} from './eva.mjs';
import {orbitContacts} from './orbit.mjs';
import {SPECIALTIES,perksOf,makeRecruit,RECRUIT_PLACES,REPLACEMENT_DAYS,freshCondition,mateStats,DECORATIONS,readShip,repairCost,travelPenalty,wearShip,readStanding,standingAfter,GOODS,HOLD_UNITS,market,contractBoard,contractMission,encounterById,rollEncounter,encounterMission,codexOpen,CODEX} from './service.mjs';
export const CAREER_KEY='uscm.spee.career.v1.';
export const SAVE_SLOTS=Object.freeze(['1','2','3']);
export const RANKS=Object.freeze([[0,'Soldat','Private'],[250,'Soldat de première classe','Private First Class'],[600,'Caporal suppléant','Lance Corporal'],[1100,'Caporal','Corporal'],[1900,'Sergent','Sergeant'],[3000,'Sergent-chef','Staff Sergeant'],[4600,'Sergent artilleur','Gunnery Sergeant'],[6600,'Sous-lieutenant','Second Lieutenant'],[9000,'Lieutenant','First Lieutenant'],[12000,'Capitaine','Captain']].map(Object.freeze));
// Arms beyond the standard issue: requisition cost and minimum rank index.
export const ARMORY_OFFERS=Object.freeze({m37a2_shotgun:[180,1],m56_smartgun:[650,4],
 vp70_pistol:[60,0],m39_submachine_gun:[150,1],nsg23_assault_rifle:[260,2],m4ra_battle_rifle:[320,3],dv303_bolt_gun:[340,2],m42a_scope_rifle:[520,4],m41ae2_heavy_rifle:[600,5],m83_sadar:[800,6]});
export function storeOffer(id){
 const p=armProfile(id);
 if(!p||p.trial||p.avp)return null;
 const official=ARMORY_OFFERS[id];
 if(official)return {cost:official[0],rank:official[1]};
 return p.legacy?null:{cost:p.cost,rank:p.rank};
}
// Magazines handed over with the weapon, and kept in reserve at each resupply.
export const RESERVE_MAGS=Object.freeze({m56_smartgun:2,m41ae2_heavy_rifle:2,dv303_bolt_gun:12,m83_sadar:3,m37a2_shotgun:4});
export const TURRET_COST=90,FUEL_COST=2;
export const BUILD_STATES=Object.freeze([[0,'Planifié','Planned'],[.05,'Fondations','Foundations'],[.3,'Structure','Frame'],[.6,'Réseaux','Utilities'],[.8,'Finitions','Fitting out'],[.95,'Inspection','Inspection'],[1,'Opérationnel','Operational']].map(Object.freeze));
export const EVA_GAIN=30;
export const buildState=p=>BUILD_STATES.filter(s=>p>=s[0]).at(-1);
export const buildDays=profile=>Math.max(1,Math.round(profile.tier+profile.costCredits/350));

const dist=([a,b])=>Math.round(Math.hypot(WORLDS[a].x-WORLDS[b].x,WORLDS[a].y-WORLDS[b].y)*10)/10;
export const OPHIR_ATLAS=createAtlas(Object.keys(WORLDS).map(id=>({id,provenance:'original'})),ROUTES.map(([a,b],i)=>({id:'r'+i,a,b,lightYears:dist([a,b])})));
const SPEED_LY_PER_DAY=.7,FUEL_PER_LY=4;

export function createCareer({name='Petrel',callsign='Petrel-1',body='m',tone=1,hair=1,difficulty=1,seed=2179,specialty='rifleman',permadeath=false}={},saved=null,{exercise=false}={}){
 if(saved!==null&&(saved?.version!==1||!saved.profile||!Number.isFinite(saved.day)||!WORLDS[saved.location]))throw Error('Invalid career save');
 const s=saved?structuredClone(saved):null;
 let legacy=null;
 const profile=s?.profile??{name:String(name).slice(0,24)||'Petrel',callsign:String(callsign).slice(0,16),body:body==='f'?'f':'m',tone,hair,difficulty,seed,specialty};
 if(!SPECIALTIES[profile.specialty])profile.specialty='rifleman';
 const campaign=createOphirCompleteCampaignSession(s?.campaign??null),board=createExpeditionBoardSession(s?.board??null),war=createFrontierWarSession(s?.war??null),
  incidents=createDynamicIncidentEngine(s?.incidents??null),population=createColonyPopulationSession(s?.population??null),medical=createMedicalSurvivalSession(s?.medical??null),
  arsenal=createUscmArsenalLoadout(s?.arsenal??null),hub=createVesta6HubSession(s?.hub??null),avp=createAvpOptInSession(s?.avp??null);
 let day=s?.day??1,location=s?.location??'OR-11',fuel=s?.fuel??100,xp=s?.xp??0,turretKit=s?.turretKit??false,op=s?.op?structuredClone(s.op):null,active=s?.active??null;
 const spent={req:0,credits:0,...s?.spent},stats={kills:0,shots:0,hits:0,missions:0,failed:0,civiliansSaved:0,civiliansLost:0,closeCall:0,clean:0,hives:0,surveys:0,contracts:0,intel:0,...s?.stats},injured={...s?.injured},tasks=[...(s?.tasks??[])],done=[...(s?.done??[])],flags={...s?.flags},log=[...(s?.log??[])];
 const posts=createOutposts(s?.outposts??null),fleet=createFleet(s?.fleet??null),nests=createNests(s?.nests);
 const front=createFront(s?.front??null,{seed:profile.seed}),frontOn=()=>completed()>=FRONT_AFTER,frontDeal=()=>frontOn()&&!sol?{owner:front.owner(location),k:front.price(location)}:null;
 // Only what changes the table reaches the ship's log.
 const tellFront=l=>{for(const e of l)if(['war','truce','pact','broken','fell','retaken','revolt','charter','seized'].includes(e.k)||e.k==='closed'&&e.b==='uscm')note(...headline(e));};
 const park=readPark(s?.park),apcCargo=createDropshipCargo(s?.apcCargo??null);
 let shelved=s?.shelved??null;const orbits={};for(const w in s?.orbits??{})if(WORLDS[w]&&Array.isArray(s.orbits[w]))orbits[w]=orbitContacts(w,{day,yard:w===HOME?fleet.yard:null}).filter(c=>s.orbits[w].includes(c.id)).map(c=>c.id);
 const plateLedger=readPlateLedger(s?.plateLedger,s?.armor);
 let sightIntegrity=s?.sightIntegrity??100;
 if(!Number.isFinite(sightIntegrity)||sightIntegrity<0||sightIntegrity>100)throw Error('Invalid HMS condition');
 const recoverSight=result=>{
  if(Number.isFinite(result.sightIntegrity))sightIntegrity=Math.min(sightIntegrity,Math.max(0,result.sightIntegrity));
 };
 let wardrobe=readWardrobe(s?.wardrobe),unloaded=[...(s?.rack??[])].filter(id=>weaponSpec(id));
 let sol=s?.sol?{site:s.sol.site?placeAt(s.sol.site.lat,s.sol.site.lon):null}:null;
 let serial=s?.serial??RECRUIT_PLACES,nextRecruit=s?.nextRecruit??null,ship=readShip(s?.ship),standing=readStanding(s?.standing),job=s?.job??null,meeting=s?.meeting??null,conduct=Number.isFinite(s?.conduct)?s.conduct:80;
 const roster=Array.isArray(s?.roster)?structuredClone(s.roster):Array.from({length:RECRUIT_PLACES},(_,i)=>makeRecruit(profile.seed,i)),fallen=structuredClone(s?.fallen??[]),condition=structuredClone(s?.condition??{}),medals=structuredClone(s?.medals??[]),cargo=Object.fromEntries(Object.keys(GOODS).map(k=>[k,Math.max(0,Math.floor(s?.cargo?.[k]??0))])),seen={...s?.seen},read=[...(s?.read??[])];
 const recruit=id=>roster.find(q=>q.id===id),known=id=>Object.hasOwn(SQUAD_NAMES,id)||recruit(id);
 if(condition.alden3)condition.alden3.stress=0;
 let squad=(s?.squad??['lindholm','zielinski']).filter(known);
 let city=s?.city??null;
 if(!s)medical.triggerCryoWake({durationYears:.8});
 const care=readCare(s?.care);if(!s&&permadeath===true)profile.permadeath=true;
 const note=(fr,en)=>{log.unshift({day:Math.floor(day),fr,en});if(log.length>40)log.pop();};
 const completed=()=>campaign.state.completedChapters.length;
 const loaned=m=>!m||m.kind==='training'||m.kind==='archive'||m.avp;
 function readFieldGear(cp){
  if(!cp?.equipment)return;
  const m=find(cp.missionId);
  return createProtection(equipmentIssue(wardrobe,loaned(m)?undefined:plateLedger),cp.equipment);
 }
 function missionLoad(){
  const kit=career.arsenal.checkpoint();
  kit.grenades30mm=(kit.grenades30mm??4)+(perksOf(profile.specialty).grenades??0);
  return kit;
 }
 function receiveKit(report,loan=false){
  let next=report.arsenal;
  if(loan&&perksOf(profile.specialty).grenades){
   // A rifleman's extra rounds are a mission allowance. Use them first
   // and return any unused allowance, keeping a real field-crate top-up.
   const before=career.arsenal.state;
   const supplied=next.armoryResupplyCount>before.armoryResupplyCount;
   const cap=Math.max(before.grenades30mm,supplied?4:0);
   if(next.grenades30mm>cap)next={...next,grenades30mm:cap};
  }
  let kit=next;
  // Field drops are accounted for separately. Preserve the final service
  // weapon on the sling if the player returned with empty hands.
  if(report.returnedToRack?.length){
   const abandoned=new Set(report.returnedToRack);
   const carried=next.carriedWeapons.filter(id=>!abandoned.has(id));
   if(!carried.length)carried.push(next.activeWeapon);
   kit={...next,activeWeapon:carried.includes(next.activeWeapon)?next.activeWeapon:carried[0],carriedWeapons:carried};
   const recovered=next.carriedWeapons.filter(id=>abandoned.has(id)&&!carried.includes(id));
   unloaded=[...new Set([...unloaded,...recovered])].filter(id=>!carried.includes(id));
   if(recovered.length)note('Armes récupérées au sol et remises au râtelier · '+recovered.length,
    'Weapons recovered from the field and returned to the rack · '+recovered.length);
  }
  career.arsenal=createUscmArsenalLoadout(kit);
 }
 const wallet=()=>{const c=campaign.state,b=board.state,w=war.state;return{req:c.uscmRequisitions+b.uscmRequisitions+w.uscmRequisitions-spent.req,credits:c.civilCredits+b.civilCredits+w.civilCredits-spent.credits};};
 const rankIndex=()=>RANKS.filter(r=>xp>=r[0]).length-1;
 const pay=(cost,kind='req')=>{if(wallet()[kind]<cost)return false;spent[kind]+=cost;return true;};
 const program=createSquadProgram({
  known,condition,injured,wallet,pay,cargo,note,day:()=>day,
  deployed:id=>!!op&&(id===undefined||Object.hasOwn(op.squad??{},id)),
  busy:()=>exercise||!!(op||duty.active||pods?.active||care.ended||radio.signed),
  assigned:id=>[active,shelved].some(key=>key&&find(key)?.squad===id),
  bookOut:id=>{squad=squad.filter(k=>k!==id);},
  name:id=>recruit(id)?.name??SQUAD_NAMES[id]
 },s?.program);
 if(squad.some(program.inCare))throw Error('Patient still assigned to the squad');
 const isDone=m=>m.kind==='main'?campaign.state.completedChapters.includes(m.chapter):m.kind==='loyalty'?campaign.state.loyalMembers.includes(m.member):m.kind==='faction'?campaign.state.completedFactionArcs.includes(m.id):m.kind==='expedition'?board.state.completedIds.includes(m.id):done.includes(m.id);
 const radio=createDispatchBook({journal:campaign.distress,seed:profile.seed,war,solstice:()=>city,
  context:()=>({day,location,active,op,sol,standing,chapters:completed(),busy:!!duty.active||!!pods?.active||!!meeting?.accepted}),
  manifest:()=>issueManifest(career,missionLoad(),squad,turretKit)});
 let lastDispatch=null;
 function missionList(){
  const n=completed(),list=MISSIONS.map(m=>({mission:m,done:isDone(m),available:n>=m.after&&!(m.kind==='main'&&isDone(m)),replay:isDone(m)}));
  for(const c of war.state.colonies)if(c.crisis)list.push({mission:crisisMission(c.worldId,c.crisis,nests.view(c.worldId)),done:false,available:n>=2});
  if(city?.crisis)list.push({mission:crisisMission('OR-41',city.crisis,nests.view('OR-41')),done:false,available:true});
  if(incidents.state.active)list.push({mission:incidentMission(incidents.state.active,location),done:false,available:true});
  for(const m of TRAINING)list.push({mission:m,done:done.includes(m.id),available:true});
  if(avp.state.enabled)list.push({mission:AVP_MISSION,done:done.includes(AVP_MISSION.id),available:true});
  if(n>=1)for(const m of contracts())list.push({mission:m,done:false,available:true});
  if(n>=1)for(const m of radio.list())list.push({mission:m,done:false,available:true});
  for(const m of posts.missions())list.push({mission:m,done:false,available:n>=m.after});
  for(const m of surveyMissions())list.push({mission:m,done:done.includes(m.id),available:n>=m.after&&!done.includes(m.id)});
  if(n>=FRONT_AFTER)for(const m of front.missions(standing))list.push({mission:m,done:false,available:true});
  if(meeting?.accepted)list.push({mission:encounterMission(meeting.id,location,meeting.seed),done:false,available:true});
  return list;
 }
 const contracts=()=>{const list=contractBoard({seed:profile.seed,day,chapters:completed(),standing,location}).filter(m=>!(s2.paid??[]).includes(m.id));if(job&&!list.some(m=>m.id===contractMission(job).id))list.unshift(contractMission(job));return list.map(m=>rated(job&&contractMission(job).id===m.id?contractMission(job):m));};
 // Work done under a blockade is paid for what it is. The rate is fixed the day the paper is signed.
 const rated=m=>{const k=m.spec.premium??(frontOn()?front.premium(m.worldId):1);return k===1?m:{...m,reward:Math.round(m.reward*k),spec:{...m.spec,premium:k}};};
 const s2={paid:[...(s?.paid??[])]};
 const context=()=>({...stats,day,conduct,chapters:completed(),homage:done.filter(d=>d.startsWith('homage-')).length,seen,done});
 const settleOrbit=id=>{orbits[location]=[...new Set([...(orbits[location]??[]),id])];};
 const give=(amount,currency)=>{if(currency==='civil_credits')spent.credits-=amount;else spent.req-=amount;};
 const find=id=>missionList().find(e=>e.mission.id===id)?.mission??(id&&id===lastDispatch?.id?lastDispatch:/^outpost:/.test(id)?outpostMission(...id.split(':').slice(1)):/^front:/.test(id)?frontOrder(id):groundOf(id)?surveyMission(id):missionById(id));
 // --- Colony on Solstice -------------------------------------------------------------------------------------------
 // V220 — The ground of the colony: one record, read by the table aboard and by whoever walks there.
 if(city?.yard)city.yard=readYard(city.yard);
 const yard=createSettlement({city:()=>city,view:()=>cityView(),day:()=>day,wallet:()=>wallet().credits,spend:n=>pay(n,'credits'),note:(fr,en)=>note(fr,en),hold:(good,n)=>{const k=location==='OR-41'?Math.min(n,cargo[good]??0):0;if(k>0)cargo[good]-=k;return k;}});
 function cityTier(){const n=completed(),p=city?.settlers??0;return n>=12?5:p>=80?4:n>=11||p>=40?3:n>=10||p>=16?2:1;}
 function cityView(){
  if(!city)return null;
  const progress={};for(const b of city.grid.structures){const w=city.works[b.instanceId];progress[b.instanceId]=w?Math.min(1,Math.max(0,(day-w.from)/w.days)):1;}
  const grid={...city.grid,tier:cityTier(),civilCredits:Math.max(0,wallet().credits),structures:city.grid.structures.map(b=>({...b,enabled:progress[b.instanceId]>=1&&!city.damaged.includes(b.instanceId)}))};
  const lone=cutOff(grid.structures.filter(b=>progress[b.instanceId]>=1),yard.state);for(const b of grid.structures){b.done=progress[b.instanceId]>=1;if(lone.has(b.instanceId)||yard.state.off.includes(b.instanceId))b.enabled=false;}
  const land={...yardView(grid.structures,yard.state),lone:Object.fromEntries(lone)};
  const budget=colonyResourceBudget(grid),count=c=>grid.structures.filter(b=>b.enabled&&getStructureProfile(b.profileId).category===c).length;
  budget.housing+=land.housing;
  const shifts=shiftEffects(grid.structures,land.shifts,budget);land.services=shifts;
  return {yard:land,grid,progress,budget,settlers:city.settlers,food:count('agriculture')*18+12+land.food+shifts.food,morale:city.morale,crisis:city.crisis,damaged:[...city.damaged],defense:count('defense')+land.defense+shifts.defense,industry:count('industry'),care:count('science_medical')+shifts.care,income:shifts.income+Math.round(city.settlers*2.2+count('industry')*26+count('space_transport')*18-budget.maintenanceIndex*5)};
 }
 function cityDay(){
  if(!city)return;const v=cityView(),r=rng('city'+profile.seed+Math.floor(day));
  const broken=Object.keys(yard.state.faults).length>0,good=v.budget.viable&&yard.feed(v.settlers-v.food);yard.dayPassed(Math.floor(day),profile.seed);
  city.morale=Math.max(0,Math.min(100,city.morale+(good?1:-4)+(v.care?.3:0)+v.yard.services.care*.3+Math.min(1,v.yard.linked*.15)-(v.crisis?3:0)+(v.settlers>v.budget.housing?-1:0)));
  if(good&&v.budget.housing>city.settlers&&city.morale>35)city.settlers=Math.min(v.budget.housing,city.settlers+1+Math.floor(r()*3));
  else if(!good&&!broken)city.settlers=Math.max(0,city.settlers-(v.budget.viable?1:2));
  if(v.income>0){if(!population.state.strikeActive)spent.credits-=v.income;}else pay(Math.min(wallet().credits,-v.income),'credits');
  if(city.crisis){if(day-city.crisis.from>=5){const t=v.grid.structures.filter(b=>b.enabled);if(t.length){const b=t[Math.floor(r()*t.length)];city.damaged.push(b.instanceId);note(`${getStructureProfile(b.profileId).name} : hors service`,`${getStructureProfile(b.profileId).name}: out of service`);}city.crisis=null;}}
  else if(completed()>=10&&city.settlers>12&&r()<.09/(1+v.defense*.6)){city.crisis={kind:CRISIS_TYPES[Math.floor(r()*CRISIS_TYPES.length)],severity:1+Math.floor(r()*3),from:day};note('Alerte à Solstice','Alert on Solstice');}
  const p=population.state;if(p.jurisdiction!=='independent_free'&&campaign.state.choices.ophirCharter==='independent_charter')population.syncJurisdiction('independent_free');
  population.stepRoutines(v.grid,24);
 }
 // --- The fleet at work: a port of call does something in the theatre, or nothing at all.
 const fleetWatch=createFleetWatch(s?.fleetWatch,{
  fleet,war,location:()=>sol?null:location,day:()=>day,advance,quote:(id,to)=>career.fleetQuote(id,to),pay,wallet,note,
  weld(id){
   const key='yard:'+id+':'+Math.floor(day);
   if(sol||location!==HOME||id!==fleet.yard?.id)return 'dock';
   if(orbits[location]?.includes(key)||!fleet.weld())return 'completed';
   settleOrbit(key);note(FLEET[id].fr+' · Soudure de chantier',FLEET[id].fr+' · Yard welding');return null;
  }
 });
 const port={
  adjustWear:fleetWatch.adjustWear,
  arrive(ship,from,to){
   const loaded=fleetWatch.arrive(ship,from,to);
   if(loaded)return loaded;
   const cols=war.state.colonies,here=cols.find(c=>c.worldId===to),there=cols.find(c=>c.worldId===from);
   if(ship.role==='freight'&&here&&there){const units=Math.min(20,there.industry.alloy);if(units>0&&war.dispatchFreightRoute(from,to,{cargo:'alloy',units}).ok)return {work:'freight',units};}
   if(ship.role==='relief'&&here){const src=cols.filter(c=>c.worldId!==to).sort((a,b)=>b.oxygenReserve-a.oxygenReserve)[0];if(here.oxygenReserve<100&&wallet().req>=40&&war.launchSupplyConvoy(src.worldId,to,{oxygenUnits:45}).ok)return {work:'relief',units:45};}
   if(ship.role==='escort'&&here?.crisis){const k=here.crisis.severity;if(ship.hull>=k*20){war.resolveCrisisOnFoot(to);return {work:'escort',damage:k*8};}return {work:'repulsed',damage:k*10};}
   if(ship.role==='survey'&&!fleet.charted.includes(to)){spent.credits-=60;return {work:'survey',units:60};}
   return {};
  },
  refit:points=>pay(Math.min(wallet().req,Math.ceil(points/2)))
 };
 const tellFleet=e=>{const n=FLEET[e.id].fr,w=e.to?WORLDS[e.to]:null;
  if(e.kind==='refitted')note(`${n} : sorti du bassin`,`${n}: out of dock`);else if(e.kind==='launched')note(`${n} : lancé, prêt à Kaldor-B`,`${n}: launched, ready at Kaldor-B`);
  else note(...({freight:[`${n} décharge ${e.units} alliages : ${w.fr}`,`${n} unloads ${e.units} alloys: ${w.en}`],relief:[`${n} livre de l'oxygène : ${w.fr}`,`${n} delivers oxygen: ${w.en}`],escort:[`${n} a dégagé ${w.fr}`,`${n} cleared ${w.en}`],repulsed:[`${n} a dû rompre devant ${w.fr}`,`${n} had to break off at ${w.en}`],survey:[`${n} a cartographié ${w.fr}`,`${n} charted ${w.en}`]}[e.work]??[`${n} au mouillage : ${w.fr}`,`${n} at anchor: ${w.en}`]));};
 // --- Calendar -----------------------------------------------------------------------------------------------------
 function advance(days){
  if(!Number.isFinite(days)||days<0||days>60)throw Error('Invalid career time');
  const before=Math.floor(day);day=Math.round((day+days)*100)/100;const n=Math.floor(day)-before;
  for(let i=0;i<n;i++){
   const d=before+i+1,r=rng('day'+profile.seed+d);
   if(completed()>=2){const had=war.state.uscmRequisitions;war.stepTheater(1);
    // The theatre's own budget grows every day; the marine's section only draws a tenth of it.
    spent.req+=Math.round((war.state.uscmRequisitions-had)*.9);
    const st=war.state;if(st.activeCrisisCount<2&&r()<.12){const c=st.colonies[Math.floor(r()*st.colonies.length)];if(!c.crisis){const kind=CRISIS_TYPES[Math.floor(r()*4)];war.triggerCrisis(c.worldId,kind,1+Math.floor(r()*3));const w=WORLDS[c.worldId];note(`Appel à l'aide : ${w.fr}`,`Call for help: ${w.en}`);}}}
   if(completed()>=1){incidents.stepTicks(1);if(!incidents.state.active&&r()<.3)incidents.spawnNextIncident({seed:profile.seed+d});}
   cityDay();
   {const t=posts.day(profile.seed,d,active);spent.req-=t.income;for(const e of t.events){const p=e.post;note(...{attacked:[`${p.fr} est attaqué. Sept jours pour intervenir.`,`${p.en} is under attack. Seven days to step in.`],repelled:[`${p.fr} a tenu sans nous`,`${p.en} held without us`],lost:[`${p.fr} est tombé`,`${p.en} has fallen`]}[e.kind]);}}
   for(const g of nests.day([...war.state.colonies.filter(c=>c.crisis?.kind==='hive_incursion').map(c=>c.worldId),...(city?.crisis?.kind==='hive_incursion'?['OR-41']:[])])){const w=WORLDS[g.world];note(...(g.stage>1?[`${w.fr} : le nid tient tout le niveau technique`,`${w.en}: the nest holds the whole service level`]:[`${w.fr} : le nid grandit`,`${w.en}: the nest is growing`]));}
   if(frontOn()){tellFront(front.day(d,{standing,frozen:op&&frontOrder(active)?.worldId||null,held:posts.view().filter(p=>p.owner==='uscm').map(p=>p.worldId)}));
    if(!op&&frontOrder(active)&&!front.live(active,standing)){active=null;note('L\'ordre au front n\'a plus d\'objet','The order at the front no longer stands');}
    // A grudge fades where nobody is shooting.
    for(const p of ['weyland_yutani','seegson','upp','colonists'])if(standing[p]<-20&&front.tie('uscm',p).state!=='war')standing={...standing,[p]:Math.min(-20,standing[p]+.25)};}
   fleetWatch.daily();
   for(const e of fleet.day(port)){fleetWatch.after(e,d);tellFleet(e);if(frontOn()&&e.kind==='arrived'){if(e.work==='relief'||e.work==='freight')front.feed(e.to,e.units);else if(FLEET[e.id].role==='escort')front.effort(e.to,'uscm',3);}}
   duty.day();
   const benefits=duty.effects;
   if(!op&&!duty.active)maintainPlates(plateLedger,benefits.repair);
   if(benefits.healing)for(const id in injured)injured[id]-=benefits.healing*.036;
   if(benefits.repair&&ship.hull>0)ship={...ship,hull:Math.min(100,ship.hull+benefits.repair*.16)};
   for(const [id,u] of Object.entries(park.units)){for(const k of ['hull','engine','glass'])u[k]=Math.min(100,u[k]+5);u.wheels=u.wheels.map(w=>Math.min(100,w+8));u.fuel=Math.min(RIDES[id].tank,u.fuel+RIDES[id].tank*.06);}
   for(const c of Object.values(condition)){recoverInjuries(c);c.stress=Math.max(0,c.stress-5-benefits.morale*.6);c.fatigue=Math.max(0,c.fatigue-16-benefits.healing*.4);}
   if(roster.length<RECRUIT_PLACES&&nextRecruit!==null&&d>=nextRecruit){const q=makeRecruit(profile.seed,serial++);roster.push(q);nextRecruit=roster.length<RECRUIT_PLACES?d+REPLACEMENT_DAYS:null;note(`${q.name} rejoint le bord`,`${q.name} reports aboard`);}
   if(ship.life<30&&r()<.3)for(const id of squad)(condition[id]??=freshCondition()).fatigue=Math.min(100,(condition[id].fatigue??0)+20);
  }
  program.advance();
  for(const [id,until] of Object.entries(injured))if(until<=day)delete injured[id];
  radio.update();
  return n;
 }
 // Which machine goes down for this order: none where nothing can roll, none if the one chosen cannot.
 const rideFor=m=>cargoCompatible(m)&&(['secured','transit','lowering','unloading'].includes(apcCargo.state.phase)||apcCargo.state.phase==='deployed'&&op?.missionId===m.id&&apcCargo.state.siteId===m.id)?{ride:false,m577Cargo:apcCargo.fieldVehicle()}:carries(m)?{ride:fit(park.units[park.pick])?{id:park.pick,...structuredClone(park.units[park.pick])}:false}:{};
 function routeTo(worldId){
  if(!WORLDS[worldId])throw Error('Unknown world');if(worldId===location)return {lightYears:0,days:0,fuel:0,systems:[location]};
  const p=planRoute(OPHIR_ATLAS,location,worldId),k=travelPenalty(ship);return {...p,days:Math.max(1,Math.ceil(p.lightYears/SPEED_LY_PER_DAY*k.days)),fuel:Math.ceil(p.lightYears*FUEL_PER_LY*k.fuel)};
 }
 // A pending patrol is checked as the duty book loads, before career exists.
 let pods=null;
 const duty=createDutyBook(s?.patrolLog??null,{
  unlockContext:()=>career.unlockContext(),
  trial:exercise,fleetWatch,day:()=>day,sol:()=>!!sol,reactor:()=>ship.reactor,pay,kernel:apcCargo,pilot:()=>profile.specialty==='pilot',
  blocked:()=>!!op||!!meeting?.accepted||!!(pods?pods.active:s?.pods?.visit),
  options:()=>({world:sol?'sol':location,seed:profile.seed,difficulty:profile.difficulty,crew:squad.filter(id=>!injured[id]).map(id=>career.mate(id)),
   perks:{...duty.support(kitPerks(wardrobe,perksOf(profile.specialty))),startHealth:care.health,sightIntegrity,equipment:equipmentIssue(wardrobe,plateLedger)},arsenal:career.arsenal.checkpoint(),medical:career.medical.checkpoint(),turret:turretKit}),
  tow(){advance(2);note('M577 rapatrié par une équipe de dépannage','M577 recovered by a salvage crew');},
  settle(report,outcome){
   if(report.field){
    receiveKit(report.field);returnPlates(plateLedger,report.field.equipment);
    career.medical=createMedicalSurvivalSession(report.field.medical);shipPatient(career,report.field);recoverSight(report.field);
    stats.shots+=report.field.shots;stats.hits+=report.field.hits;
   }
   if(report.id==='hull-vesta-6'){
    const {hull,port,starboard,sensors}=report.condition.systems;
    ship={...ship,hull:Math.min(ship.hull,hull),engines:Math.min(ship.engines,(port+starboard)/2),sensors:Math.min(ship.sensors,sensors)};
   }
   if(report.sortie){
    const flight=report.sortie;
    // The calendar catches up on return. A salvage tug costs the existing
    // two days of duty and leaves a wreck for the M577 workshop.
    let days=Math.max(0,flight.seconds-(flight.credited??0))/86400+2*flight.losses;
    while(days>60){advance(60);days-=60;}
    if(days)advance(days);
    note('Reconnaissance orbitale · '+flight.landings+' posers · '+flight.rescues+' secours',
     'Orbital survey · '+flight.landings+' landings · '+flight.rescues+' rescues');
   }
   if(report.emergency){advance(2);note('Patrouille interrompue, secours envoyés','Patrol cut short, rescue team sent');return;}
   stats.surveys+=outcome.surveyed;stats.civiliansSaved+=outcome.people;xp+=outcome.xp;spent.req-=outcome.req;
   if(outcome.people)standing={...standing,colonists:Math.min(100,standing.colonists+outcome.people)};
   if(report.flightTime>12)advance(.125);
   note('Retour de patrouille · '+outcome.xp+' XP · '+outcome.req+' RQ','Patrol returned · '+outcome.xp+' XP · '+outcome.req+' RQ');
  }
 });
 const decks=createShipboard(s?.decks??null,{technician:profile.specialty==='technician',day:()=>day,mains:()=>ship.reactor>=15,permitted:()=>!career.evaWhy()});
 const presets=createArmPresets(s?.presets,{weapon:()=>career.arsenal,replace:(id,gun)=>{career.arsenal=gun;},
  owns:id=>career.owns(id),unlocks:()=>career.unlockContext(),blocked:()=>!!op||duty.active});
 if(!duty.navigation.active&&Object.keys(FLEET).some(fleetWatch.contains))throw Error('Missing signed fleet visit');
 const career={
  program,presets,watch:createFirstWatch(s?.watch),decks,duty,nest:w=>nests.view(w),apcCargo,profile,campaign,board,war,incidents,population,medical,arsenal,hub,avp,
  get state(){const i=rankIndex();return {day,location,fuel,xp,rank:i,rankFr:RANKS[i][1],rankEn:RANKS[i][2],nextRank:RANKS[i+1]?.[0]??null,wallet:wallet(),squad:[...squad],injured:{...injured},stats:{...stats},tasks:[...tasks],done:[...done],flags:{...flags},log:structuredClone(log),active,op:op?structuredClone(op):null,armor:armorScore(wardrobe.parts,plateLedger),turretKit,completed:completed(),freeRoam:completed()>=1,specialty:profile.specialty,roster:structuredClone(roster),fallen:structuredClone(fallen),condition:structuredClone(condition),medals:structuredClone(medals),ship:{...ship},standing:{...standing},cargo:{...cargo},hold:Object.values(cargo).reduce((a,b)=>a+b,0),conduct,encounter:meeting&&!meeting.accepted?{...encounterById(meeting.id)}:null};},
  missions:missionList,mission:find,routeTo,advance,cityView,dispatch:radio.ui,
  // Chapter 1 is lived aboard: each station closes its own stage.
  hubTask(stage){
   const ch=campaign.chapters[0];if(completed()>0||!ch.stages.includes(stage)||tasks.includes(stage))return {ok:false,reason:'not_pending'};
   const next=ch.stages[tasks.length];if(stage!==next)return {ok:false,reason:'order',next};
   tasks.push(stage);const r=campaign.completeChapterStage(1,stage);if(r.settled){xp+=120;radio.update();note('Brevet d\'escouade validé','Squad certificate granted');}return {ok:true,settled:r.settled};
  },
  nextTask(){return completed()>0?null:campaign.chapters[0].stages[tasks.length]??null;},
  accept(id){if(sol)return {ok:false,reason:'sol'};const e=missionList().find(q=>q.mission.id===id);if(!e||!e.available)return {ok:false,reason:'locked'};if(e.mission.hub)return {ok:false,reason:'aboard'};
   if(e.mission.squad&&program.inCare(e.mission.squad))return {ok:false,reason:'busy'};
   if(op&&radio.signed?.id===op.missionId)return {ok:false,reason:'deployed'};
   if(e.mission.dispatch){const issued=radio.admit(id);if(!issued.ok)return issued;}
   if(e.mission.kind==='training'){if(active&&active!==id&&!op)shelved=active;}else shelved=null;active=id;if(e.mission.kind==='contract')job={...e.mission.spec};return {ok:true,mission:e.mission};},
  abandon(cp=op){
   // Resolve the mission before releasing a signed distress order. Loans
   // never go through the ordinary weapon, medic or casualty ledgers.
   const m=active&&cp?.missionId===active?find(active):null;
   const returning=!loaned(m);
   let pack=null,medical=null;const team=[];
   if(returning){
    readFieldGear(cp);
    if(cp.arsenal&&!m.weapons&&!m.unarmed){
     const kit=createUscmArsenalLoadout(cp.arsenal),used=cp.optics?.used??0;
     if(!Number.isFinite(used)||used<0||used>=1)throw Error('Invalid lamp consumption');
     pack={returnedToRack:kit.droppedIds,arsenal:{...kit.checkpoint({leaveGround:true}),torchBatteryPct:Math.max(0,kit.torchCharge-used)}};
    }
    if(cp.medical)medical=createMedicalSurvivalSession(cp.medical);
    for(const v of cp.fireteam?.members??[]){
     if(!known(v?.id)||team.some(q=>q.id===v.id)||!Number.isFinite(v.nerve)||v.nerve<0||v.nerve>100)throw Error('Invalid returning Marine');
     team.push({...v,...(v.wounds?{wounds:readWounds(v.wounds)}:{})});
    }
   }
   radio.abandon(cp);
   if(returning){
    returnPlates(plateLedger,cp.equipment);
    if(cp.sight)recoverSight({sightIntegrity:cp.sight.integrity});
    if(pack)receiveKit(pack,true);
    if(medical){career.medical=medical;shipPatient(career,cp);settleContact(career,Boolean(cp.contact));}
    if(turretKit&&cp.sentries?.some(q=>!q.issue))turretKit=false;
    for(const v of team){
     const c=condition[v.id]??=freshCondition();
     if(v.id!=='alden3'){
      c.stress=v.nerve;
      if(v.wounds){if(hasInjury(v.wounds))c.wounds=v.wounds;else delete c.wounds;}
      if(cp.time>0)c.fatigue=Math.min(100,c.fatigue+Math.min(24,Math.ceil(cp.time/30)));
     }
     if(v.down)injured[v.id]=Math.max(injured[v.id]??0,day+(recruit(v.id)?8:6)-(v.safe?2:0));
    }
    squad=squad.filter(id=>!injured[id]);
   }
   if(active&&op&&!/^training-/.test(active))conduct=Math.max(0,conduct-6);if((/^training-/.test(active??'')||meeting?.orbit)&&shelved){if(meeting?.orbit)meeting=null;active=shelved;shelved=null;op=null;program.dock();return;}active=null;op=null;program.dock();job=null;if(meeting?.accepted)meeting=null;},
  // V223 — The long way home: a line convoy tows VESTA-6 to Earth and back. The March stays where it was left.
  get sol(){return sol?{...sol}:null;},
  solWhy(){return duty.active?'busy':completed()<1||career.nextTask()?'locked':sol?'here':active||op||meeting?'busy':null;},
  goSol(){const why=career.solWhy();if(why)return {ok:false,reason:why};sol={site:null};advance(SOL_DAYS);note('Arrivée en orbite de la Terre','Arrival in Earth orbit');return {ok:true,days:SOL_DAYS};},
  leaveSol(){if(duty.active)return {ok:false,reason:'busy'};if(!sol)return {ok:false,reason:'none'};sol=null;advance(SOL_DAYS);meeting=null;note(`Retour dans la Marche : ${WORLDS[location].fr}`,`Back in the March: ${WORLDS[location].en}`);return {ok:true,days:SOL_DAYS};},
  setLanding(lat,lon){if(!sol)return {ok:false,reason:'none'};const p=placeAt(lat,lon);if(!p.land)return {ok:false,reason:'sea'};sol={site:p};return {ok:true,site:p};},
  settleSolSortie(r){if(!sol||r?.worldId!==SOL)return {ok:false,reason:'invalid'};if(r.how==='lost'||r.how==='pod')ship=wearShip(ship,{hit:r.how==='pod'?3:8},'sortie'+day);advance(r.how==='lost'?1:.25);return {ok:true,req:0,xp:0,goods:{},credits:0,mission:null,ended:null};},
  travel(worldId){
   if(duty.active)return {ok:false,reason:'busy'};
   if(worldId===SOL)return career.goSol();if(sol)return {ok:false,reason:'sol'};
   const r=routeTo(worldId);if(!r.days)return {ok:true,days:0};if(fuel<r.fuel)return {ok:false,reason:'fuel',need:r.fuel};
   // The transit kernel owns distance and consumption; the calendar owns everything that happens meanwhile.
   const t=beginTransit({id:'vesta-6',systemId:location,fuel},{systems:r.systems,lightYears:r.lightYears},{speedLyPerDay:SPEED_LY_PER_DAY,fuelPerLy:FUEL_PER_LY,hypersleep:true});
   const arrived=advanceTransit(t,Math.ceil(r.lightYears/SPEED_LY_PER_DAY)+1).ship;advance(r.days);fuel=Math.max(0,Math.min(Math.round(arrived.fuel),Math.round(fuel-r.fuel)));location=worldId;
   ship=wearShip(ship,{jump:r.lightYears,wear:perksOf(profile.specialty).wear??1},profile.seed+':'+day);const met=rollEncounter(profile.seed+':'+Math.floor(day)+worldId,{chapters:completed(),sensors:ship.sensors});meeting=met?{id:met,seed:Math.floor(day)*7+3}:null;
   career.medical.triggerCryoWake({durationYears:r.days/365});note(`Arrivée : ${WORLDS[worldId].fr}`,`Arrival: ${WORLDS[worldId].en}`);return {ok:true,days:r.days,fuel:r.fuel,encounter:met};
  },
  // V211: leaving the hangar by hand. One sortie is a quarter of a day; what was repaired, towed or boarded stays done.
  sortieWhy(){return duty.active?'busy':completed()<1||career.nextTask()?'locked':op||meeting?.accepted?'busy':meeting?.id==='flare'?'flare':null;},
  // V214 — The hatch behind the bridge: what a hand mends outside costs no requisitions, only air and hours.
  evaWhy(){return career.sortieWhy()??(evaNeeds(ship).length?null:'sound');},
  evaOptions(){return {ship:{...ship},seed:profile.seed+':'+day.toFixed(2),tough:perksOf(profile.specialty).vehicle??1,worldId:location};},
  leaveAirlock(p={}){
   const b=decks.airlock.s;
   if(b.phase!=='exterior')return null;
   if(decks.outside)return decks.outside;
   const opts=career.evaOptions();
   if(b.training)opts.ship={...opts.ship,hull:68,life:100,reactor:100,engines:100,sensors:100};
   const eva=createEva({...opts,service:{z:p.z,yaw:p.yaw,pitch:p.pitch,oxygen:b.oxygen,integrity:b.integrity},resume:decks.suit});
   decks.bindEva(eva);
   return eva;
  },
  returnThroughLock(){
   const a=decks.airlock,r=decks.outside?.result();
   if(!r||a.s.phase!=='exterior')return {ok:false,reason:'invalid'};
   const training=a.s.training;
   const result=training?{ok:true,xp:0,mended:{}}:career.settleEva(r);
   if(r.how==='lost')a.rescue();else a.back(r);
   decks.bindEva(null);
   return {...result,training,suit:r.suit,oxygen:r.oxygen,how:r.how};
  },
  settleEva(r){
   if(career.evaWhy()||!r)return {ok:false,reason:'invalid'};const can=evaNeeds(ship),out={ok:true,xp:0,mended:{}};
   for(const id of new Set(r.fixed??[]))if(can.includes(id)){const was=ship[id];ship={...ship,[id]:Math.min(100,was+EVA_GAIN)};out.mended[id]=[Math.round(was),Math.round(ship[id])];out.xp+=15;}
   xp+=out.xp;if(Object.keys(out.mended).length)note('Coque réparée en scaphandre','Hull mended in a suit');if(r.how==='lost')note('Un scaphandre ramené au filin, sans connaissance','A suit reeled in on its line, unconscious');advance(r.how==='lost'?1:.25);return out;
  },
  // An order in force on the ground of this world: the craft may go down with it, straight from orbit.
  sortieGround(){if(sol)return Boolean(sol.site);const m=active?find(active):null;return Boolean(m&&(!m.dispatch||radio.prepared())&&m.worldId===location&&!m.homageSite&&!m.archiveIsolated&&!['ship','station'].includes(m.env)&&(typeof m.sky==='string'?m.sky:WORLDS[m.worldId]?.sky)!=='space');},
  sortieOptions(){if(sol)return {worldId:SOL,done:[],meeting:null,ground:Boolean(sol.site),yard:null,fleet:[],day,perks:perksOf(profile.specialty)};return {worldId:location,done:[...(orbits[location]??[])],meeting:meeting?{...meeting}:null,ground:career.sortieGround(),yard:location===HOME&&fleet.yard?{id:fleet.yard.id,built:1-fleet.yard.left/YARD_DAYS}:null,fleet:fleet.ships.filter(q=>q.at===location&&q.status==='idle').map(q=>q.id),day,perks:perksOf(profile.specialty)};},
  settleSortie(r){
   if(career.sortieWhy()||r?.worldId!==location)return {ok:false,reason:'invalid'};
   const known=new Map(orbitContacts(location,career.sortieOptions()).map(c=>[c.id,c])),fresh=(l,kind)=>[...new Set(l??[])].filter(id=>{const c=known.get(id);return c?.kind===kind&&!c.done;}),out={ok:true,req:0,xp:0,goods:{},credits:0,mission:null,ended:null};
   const pay=n=>{out.req+=n;spent.req-=n;},learn=n=>{out.xp+=n;xp+=n;};
   for(const id of fresh(r.repaired,'relay')){settleOrbit(id);pay(45);learn(25);standing={...standing,colonists:Math.min(100,standing.colonists+4)};}
   for(const id of fresh(r.built,'yard')){settleOrbit(id);if(fleet.weld())out.built=true;learn(20);}
   for(const id of fresh(r.surveyed,'moon')){settleOrbit(id);learn(35);stats.surveys=(stats.surveys??0)+1;}
   for(const id of fresh(r.towed,'pod')){settleOrbit(id);const g=['parts','alloy','medical'][Number(id.slice(3))%3],held=Object.values(cargo).reduce((a,b)=>a+b,0),n=Math.min(4,HOLD_UNITS-held);if(n>0){cargo[g]=(cargo[g]??0)+n;out.goods[g]=(out.goods[g]??0)+n;}if(n<4){out.credits+=(4-n)*25;spent.credits-=(4-n)*25;}learn(10);}
   if(meeting?.id==='raiders'&&r.raiders>=2){out.ended='raiders';meeting=null;pay(140);learn(60);note('Deux vedettes pillardes abattues','Two raider launches shot down');}
   else if(meeting?.id==='distress'&&r.rescued){out.ended='distress';meeting=null;stats.civiliansSaved+=4;learn(40);standing={...standing,colonists:Math.min(100,standing.colonists+9)};note('Quatre naufragés ramenés à bord','Four castaways brought aboard');}
   if(r.how==='pod'){ship=wearShip(ship,{hit:3},'sortie'+day);learn(10);note('Appareil perdu, pilote rentré en capsule','Craft lost, pilot home in the pod');}
   if(r.how==='lost'){ship=wearShip(ship,{hit:8},'sortie'+day);note('Appareil perdu, pilote repêché','Craft lost, pilot recovered');}
   advance(r.how==='towed'||r.how==='lost'?1:.25);
   if(r.how==='board'){const c=known.get(r.board);if(c&&!c.done&&(c.kind==='wreck'&&!meeting||c.kind==='derelict'&&meeting?.id==='derelict')){if(c.kind==='wreck'){meeting={id:'derelict',seed:7+Object.keys(WORLDS).indexOf(location)*13,orbit:c.id};if(active)shelved=active;}meeting.accepted=true;const m=encounterMission('derelict',location,meeting.seed);active=m.id;out.mission=m;}}
   return out;
  },
  refuel(){const need=100-fuel,buy=Math.min(need,Math.floor(wallet().req/FUEL_COST));if(buy<=0)return {ok:false,reason:need?'funds':'full'};pay(buy*FUEL_COST);fuel+=buy;return {ok:true,bought:buy};},
  // Stranded without fuel or money: command tows the ship home, at the price of time.
  tow(){if(location==='OR-11')return {ok:false};advance(20);location='OR-11';fuel=Math.max(fuel,40);note('Remorquage jusqu\'à Kaldor-B','Towed back to Kaldor-B');return {ok:true};},
  setSquad(ids){const list=[...new Set(ids)].filter(id=>known(id)&&!injured[id]&&!program.inCare(id)).slice(0,3);squad=list;return [...squad];},
  owns(id){return career.arsenal.state.carriedWeapons.includes(id)||unloaded.includes(id);},
  buyWeapon(id){
   const o=storeOffer(id),p=armProfile(id);
   if(op)return {ok:false,reason:'deployed'};
   if(career.owns(id))return {ok:false,reason:'owned'};
   if(!o)return {ok:false,reason:'restricted'};
   if(rankIndex()<o.rank)return {ok:false,reason:'rank'};
   if(!pay(o.cost))return {ok:false,reason:'funds'};
   career.arsenal.equipWeapon(id);career.arsenal.fill(id,RESERVE_MAGS[id]??4);
   return {ok:true};
  },
  fitWeapon(id,mod){
   if(op||!career.owns(id))return {ok:false,reason:op?'deployed':'unknown'};
   return career.arsenal.install(id,mod,{pay});
  },
  paintWeapon(id,finish){
   if(op||!career.owns(id))return {ok:false,reason:op?'deployed':'unknown'};
   const item=finishById(finish);
   if(finish!==null&&(item.id!==finish||!isUnlocked(item,career.unlockContext())))return {ok:false,reason:'locked'};
   return {ok:career.arsenal.paint(id,finish)};
  },
  // Inspection quotes the same field load as deployment and cannot spend RQ.
  get armor(){return career.inspectArmor();},
  inspectArmor(parts=wardrobe.parts){
   const w={...wardrobe,parts},base=duty.support(kitPerks(w,perksOf(profile.specialty)));
   const outgoing=!exercise&&base.grenades?createUscmArsenalLoadout(missionLoad()).state:career.arsenal.state;
   const summary=armorSummary(equipmentIssue(w,plateLedger),outgoing,base.carry??0);
   return {...summary,blocked:!!op||duty.active||!!pods?.active};
  },
  serviceArmor(channel='all'){
   if(op||duty.active||pods?.active)return {ok:false,reason:'deployed'};
   const q=repairQuote(wardrobe,plateLedger,channel);
   if(!q.ok)return q;
   if(!pay(q.cost))return {ok:false,reason:'funds'};
   for(const id of q.serials)plateLedger[id]=100;
   return {ok:true,cost:q.cost};
  },
  get sight(){return {integrity:sightIntegrity,cost:sightRepairCost(sightIntegrity),equipped:kitPerks(wardrobe).hms};},
  serviceSight(){
   if(op||duty.active)return {ok:false,reason:'deployed'};
   const cost=sightRepairCost(sightIntegrity);
   if(cost<=0)return {ok:false,reason:'full'};
   if(!pay(cost))return {ok:false,reason:'funds'};
   sightIntegrity=100;
   return {ok:true,cost};
  },
  serviceWeapon(id){
   if(op||!career.owns(id))return {ok:false,reason:op?'deployed':'unknown'};
   const cost=Math.ceil(career.arsenal.service(id).wear*.4);
   return pay(cost)?{ok:career.arsenal.repair(id),cost}:{ok:false,reason:'funds'};
  },
  selectWeapon(id){
   if(op||!career.arsenal.state.carriedWeapons.includes(id))return {ok:false,reason:op?'deployed':'unknown'};
   return career.arsenal.equipWeapon(id);
  },
  // The rack keeps what the marine owns and leaves aboard: weight matters in the field.
  get rack(){return [...unloaded];},
  stow(id){if(op)return {ok:false,reason:'deployed'};const a=career.arsenal,cp=a.checkpoint();if(!cp.carriedWeapons.includes(id)||cp.carriedWeapons.length<2)return {ok:false};cp.carriedWeapons=cp.carriedWeapons.filter(w=>w!==id);if(cp.activeWeapon===id)cp.activeWeapon=cp.carriedWeapons[0];career.arsenal=createUscmArsenalLoadout(cp);if(!unloaded.includes(id))unloaded.push(id);return {ok:true};},
  take(id){if(op||!unloaded.includes(id))return {ok:false};unloaded=unloaded.filter(w=>w!==id);const a=career.arsenal,was=a.state.activeWeapon;a.equipWeapon(id,{fromRack:true});a.equipWeapon(was);return {ok:true};},
  get wardrobe(){return readWardrobe(wardrobe);},
  unlockContext(){if(exercise)return {rank:RANKS.length-1,chapters:12,kills:1000,saved:500,done:['training-eva','homage-hadley','homage-fiorina'],loyal:5,avp:avp.state.enabled};
   return {rank:rankIndex(),chapters:completed(),kills:stats.kills,saved:stats.civiliansSaved,done:[...done],loyal:campaign.state.loyalMembers.length,avp:avp.state.enabled&&done.includes(AVP_MISSION.id)};},
  wear(slot,id){if(op||duty.active||pods?.active)return {ok:false,reason:'deployed'};const item=slot==='finish'?finishById(id):outfitById(id);if(!['outfit','squad','finish'].includes(slot)||item.id!==id)return {ok:false,reason:'unknown'};if(!isUnlocked(item,career.unlockContext()))return {ok:false,reason:'locked'};wardrobe={...wardrobe,[slot]:id};if(slot==='outfit')delete wardrobe.role;return {ok:true};},
  // Interchangeable pieces, over any outfit. Taking a role puts on its whole kit; pieces still locked are left on the shelf.
  wearPart(slot,id){if(op||duty.active||pods?.active)return {ok:false,reason:'deployed'};if(!KIT_SLOTS.some(s=>s.id===slot))return {ok:false,reason:'unknown'};const q=kitOption(slot,id),parts={...wardrobe.parts};if(id===null)delete parts[slot];else{if(!q)return {ok:false,reason:'unknown'};if(!isUnlocked(q,career.unlockContext()))return {ok:false,reason:'locked'};if(!usable(slot,id,parts))return {ok:false,reason:'clash'};parts[slot]=id;}for(const s of KIT_SLOTS)if(parts[s.id]&&!usable(s.id,parts[s.id],parts))delete parts[s.id];const {parts:_,role:__,...rest}=wardrobe;wardrobe=Object.keys(parts).length?{...rest,parts}:rest;return {ok:true};},
  wearRole(id){if(op||duty.active||pods?.active)return {ok:false,reason:'deployed'};const a=archetypeById(id);if(id!==null&&!a)return {ok:false,reason:'unknown'};const {parts:_,role:__,...rest}=wardrobe,ctx=career.unlockContext();wardrobe=a?{...rest,role:id,parts:Object.fromEntries(Object.entries(a.parts).filter(([s,q])=>isUnlocked(kitOption(s,q),ctx)))}:rest;return {ok:true};},
  get dress(){return {...career.wardrobe,motorPaint:duty.issuedPaint,name:String(profile.name??'').trim().split(/\s+/).pop()??'',rank:rankIndex(),crew:Object.fromEntries(career.crewIds().map(id=>{const q=career.mate(id);return [id,{cls:q.cls,name:q.name.split(' ').pop()}];}))};},
  buyTurret(){if(turretKit)return {ok:false,reason:'owned'};if(!pay(TURRET_COST))return {ok:false,reason:'funds'};turretKit=true;return {ok:true};},
  resupply(){if(op)return {ok:false,reason:'deployed'};const a=career.arsenal,r=a.resupplyFromArmory({requisitionsAvailable:Math.max(0,wallet().req)});if(r.ok){spent.req+=r.cost;for(const w of a.state.carriedWeapons)a.fill(w,RESERVE_MAGS[w]??3);}return r;},
  // Orders to the fleet, one ship at a time, along the same lanes as VESTA-6.
  fleet(){return {ships:fleet.ships.map(q=>({...q,place:fleet.place(q.id)})),yard:fleet.yard};},
  fleetQuote(id,to){if(!FLEET[id]||!WORLDS[to])throw Error('Unknown ship or system');const c=fleet.canSend(id,to);if(!c.ok)return c;const p=planRoute(OPHIR_ATLAS,fleet.ships.find(q=>q.id===id).at,to),legs=p.systems.slice(1).map((w,i)=>[w,dist([p.systems[i],w])]);return {ok:true,legs,systems:p.systems,days:Math.max(1,Math.ceil(legs.reduce((n,l)=>n+l[1],0)/.9))};},
  fleetSend(id,to){if(duty.navigation.active||fleetWatch.contains(id))return {ok:false,reason:'busy'};const q=career.fleetQuote(id,to);return q.ok?fleet.send(id,to,q.legs):q;},
  // The night watch leaves its mark on the system it was about, good or bad.
  settleWatch(kind,done){const k=WATCHES[kind]?.system;if(!k)return {ok:false};ship={...ship,[k]:Math.max(1,Math.min(100,ship[k]+(done?WATCH_GAIN:-WATCH_GAIN)))};if(done)xp+=20;note(done?'Quart de nuit : panne réglée':'Quart de nuit : panne laissée',done?'Night watch: fault cleared':'Night watch: fault left alone');return {ok:true,system:k,value:Math.round(ship[k])};},
  fleetBuild(id){if(duty.navigation.active)return {ok:false,reason:'busy'};const r=fleet.canBuild(id);if(!r.ok)return r;const [credits,req]=r.cost;if(wallet().credits<credits||wallet().req<req)return {ok:false,reason:'funds'};pay(credits,'credits');pay(req);return fleet.build(id);},
  // The epilogue is owed once the last chapter is closed, until it has been walked.
  epilogue(v){if(v)flags.epilogue=v;return flags.epilogue==='owed'?campaign.state.epilogue:null;},
  heal(){return career.pods.active?{ok:false,reason:'busy'}:triage(career);},
  care,
  // A visit at the bedside, once a day: the drip, the dressing, a word.
  tend(id){if(injured[id]&&care.tended[id]!==Math.floor(day)){injured[id]-=TEND_DAYS;care.tended[id]=Math.floor(day);if(injured[id]<=day)delete injured[id];}},
  salute(){if(!fallen.length||care.salute===Math.floor(day))return;care.salute=Math.floor(day);for(const c of Object.values(condition))c.stress=Math.max(0,c.stress-10);},
  // Only a career that chose it ends with its marine. The file stays; nobody plays it again.
  // Only a death counts, and only a real one: a drill or an archive kills nobody.
  mortal(result){const m=find(result.missionId);return Boolean(profile.permadeath&&!care.ended&&!result.ok&&['killed','latched'].includes(result.reason)&&m&&m.kind!=='archive'&&m.kind!=='training'&&!m.avp);},
  end(result){if(!this.mortal(result))return false;const m=find(result.missionId);care.ended={day:Math.floor(day),fr:m.fr,en:m.en,reason:result.reason};note(`${profile.name} est mort au combat`,`${profile.name} was killed in action`);op=null;active=null;program.dock();return true;},
  rest(days=1){advance(days);care.health=Math.min(100,care.health+Math.max(0,days)*20);for(const c of Object.values(condition)){c.stress=Math.max(0,c.stress-22*days);c.fatigue=Math.max(0,c.fatigue-30*days);}for(let i=0;i<20;i++)career.medical.stepVitals(5,{resting:true,bleedRate:0});return day;},
  // --- Service life
  setSpecialty(id){const p=SPECIALTIES[id];if(!p||p.fixed||SPECIALTIES[profile.specialty].fixed||id===profile.specialty)return {ok:false};profile.specialty=id;advance(1);return {ok:true};},
  mate(id,isolated=false){
   const q=recruit(id),c=condition[id]??freshCondition();
   const cls=q?.cls??{lindholm:'leader',zielinski:'pilot',marceau:'medic',deshmukh:'rifleman',mensah:'technician',alden3:'synthetic'}[id];
   const stats=id==='alden3'?{...c,stress:0,fatigue:0}:c,p=perksOf(profile.specialty);
   const aid=isolated?p:duty.support(kitPerks(wardrobe,p));
   // Isolate only the player's local command bonus. Deck support and
   // binoculars retain their own, independent effects on accuracy.
   const unaided=profile.specialty==='leader'&&!isolated?mateStats(stats,cls,duty.support(kitPerks(wardrobe))).aim:null;
   const {wounds,...status}=c;
   return {id,name:q?.name??SQUAD_NAMES[id],recruit:q??null,cls,...status,...mateStats(stats,cls,aid),
    ...(!isolated&&wounds?{wounds:readWounds(wounds)}:{}),...(!isolated&&program.role(id)?{qualification:program.role(id)}:{}),
    ...(unaided===null?{}:{unaided})};
  },
  crewIds(){return [...Object.keys(SQUAD_NAMES),...roster.map(q=>q.id)];},
  repairShip(k){const cost=repairCost(ship[k]??100);if(!(k in ship)||ship[k]>=100)return {ok:false,reason:'full'};if(cargo.parts>=2&&wallet().req<cost){cargo.parts-=2;}else if(!pay(cost))return {ok:false,reason:'funds'};ship={...ship,[k]:100};advance(1);return {ok:true,cost};},
  roughLanding(q){if(q!=='clean')ship=wearShip(ship,{hit:q==='hard'?8:3,system:'hull'},'land'+day);},
  // What stands in the way of an order, before the handle is pulled.
  orderQuote(worldId,what){
   const w=war.state,c=w.colonies.find(q=>q.worldId===worldId);if(!c)return {ok:false,reason:'none'};
   const why={industry:()=>(flags['works:'+worldId]??-9)+3>day?'busy':null,terraform:()=>c.terraformingPct>=100?'done':c.industry.parts<4?'parts':null,convoy:()=>c.oxygenReserve>=100?'done':wallet().req<40||w.uscmRequisitions<40?'funds':null,
    freight:()=>c.industry.alloy<10?'cargo':null,fleet:()=>!c.crisis?'calm':(w.fleets.find(f=>f.id==='ud4l-wing-alpha')?.fuel??0)<15?'fuel':null}[what]?.();
   return why===undefined?{ok:false,reason:'none'}:why?{ok:false,reason:why}:{ok:true};
  },
  orderColony(worldId,what){
   const col=war.state.colonies.find(c=>c.worldId===worldId),others=war.state.colonies.filter(c=>c.worldId!==worldId);if(!col)return {ok:false};
   if(what==='industry'){if((flags['works:'+worldId]??-9)+3>day)return {ok:false,reason:'busy'};flags['works:'+worldId]=day;return war.runIndustryCycle(worldId);}
   if(what==='terraform')return war.advanceTerraforming(worldId,6);
   if(what==='convoy'){if(wallet().req<40)return {ok:false,reason:'funds'};const from=others.sort((a,b)=>b.oxygenReserve-a.oxygenReserve)[0],r=war.launchSupplyConvoy(from.worldId,worldId);return r;}
   if(what==='freight'){const to=others.sort((a,b)=>a.industry.alloy-b.industry.alloy)[0];return war.dispatchFreightRoute(worldId,to.worldId,{cargo:'alloy',units:Math.min(20,col.industry.alloy)});}
   if(what==='fleet'){const r=war.dispatchFleet('ud4l-wing-alpha',worldId);if(r.ok&&r.crisisCleared)note('L\'escadrille a dégagé la colonie','The wing cleared the colony');return r;}
   return {ok:false};
  },
  // --- Life on Solstice: the hour, the named families and the council.
  colonyLife(){const p=population.state;return {hour:p.hour,grievance:p.grievanceLevel,strike:p.strikeActive,citizens:p.citizens,canMeet:Boolean(city)&&(flags.council??-9)+3<=day};},
  waitColony(hours){if(!city)return {ok:false};const before=population.state.hour;population.stepRoutines(cityView().grid,hours);if(before+hours>=24)advance(1);return {ok:true,hour:population.state.hour};},
  council(action){
   if(!city||(flags.council??-9)+3>day)return {ok:false,reason:'busy'};if(action==='fair_shares'&&!pay(60,'credits'))return {ok:false,reason:'funds'};
   if(action==='enforce_quota')spent.credits-=150;const r=population.mediateLaborGrievance(action);flags.council=day;city.morale=Math.max(0,Math.min(100,city.morale+(action==='enforce_quota'?-8:action==='fair_shares'?5:2)));conduct=Math.max(0,Math.min(100,conduct+(action==='enforce_quota'?-3:1)));return {ok:true,...r};
  },
  // --- The front (V219): read it, and lay a piece on it.
  front,frontOpen:()=>frontOn(),
  frontQuote(piece,worldId){return sol?{ok:false,reason:'early'}:frontOn()?front.quote(piece,worldId,{standing,wallet:wallet()}):{ok:false,reason:'early'};},
  frontOrder(piece,worldId){const r=career.frontQuote(piece,worldId);if(!r.ok)return r;const out=front.order(piece,worldId,Math.floor(day),{standing,wallet:wallet()});if(!out.ok)return out;pay(out.cost.req??0);pay(out.cost.credits??0,'credits');if(piece==='flag')for(const p of out.pair)if(p!=='uscm')standing={...standing,[p]:Math.min(100,standing[p]+3)};tellFront(out.events);return out;},
  market({quay=false}={}){return market(sol?SOL:location,day,standing,profile.seed,quay,frontDeal());},
  trade(good,units,{quay=false}={}){const m=market(sol?SOL:location,day,standing,profile.seed,quay,frontDeal()),g=m.goods[good];if(!g||!Number.isSafeInteger(units)||!units)return {ok:false,reason:'invalid'};if(m.embargo)return {ok:false,reason:'embargo'};
   if(units>0){if(Object.values(cargo).reduce((a,b)=>a+b,0)+units>HOLD_UNITS)return {ok:false,reason:'hold'};if(!pay(g.buy*units,'credits'))return {ok:false,reason:'funds'};cargo[good]+=units;}else{if(cargo[good]<-units)return {ok:false,reason:'none'};cargo[good]+=units;spent.credits+=g.sell*units;if(frontOn()&&!sol&&['food','medical','water','parts'].includes(good))front.feed(location,-units);}return {ok:true};},
  answerEncounter(k){
   if(!meeting||meeting.accepted)return {ok:false};const e=encounterById(meeting.id),key=profile.seed+':'+day;if(!e.options.some(q=>q[0]===k))return {ok:false};
   if(k==='board'||k==='repel'){meeting.accepted=true;const m=encounterMission(meeting.id,location,meeting.seed);active=m.id;return {ok:true,mission:m};}
   meeting=null;const out={ok:true};
   if(k==='log'){xp+=10;standing={...standing,uscm:Math.min(100,standing.uscm+1)};out.fr='Position transmise.';out.en='Position sent.';}
   else if(k==='burn'){ship=wearShip(ship,{hit:10,system:'engines'},key);fuel=Math.max(0,fuel-8);out.fr='Ils décrochent. Les moteurs ont souffert.';out.en='They drop back. The engines have suffered.';}
   else if(k==='help'){advance(1);fuel=Math.max(0,fuel-6);stats.civiliansSaved+=4;standing={...standing,colonists:Math.min(100,standing.colonists+7)};xp+=30;out.fr='Quatre personnes à bord. L\'une d\'elles ne lâche pas sa boîte à outils.';out.en='Four people aboard. One of them will not let go of a toolbox.';}
   else if(k==='relay'){standing={...standing,colonists:standing.colonists-2};out.fr='Quelqu\'un d\'autre répondra, peut-être.';out.en='Someone else may answer.';}
   else if(k==='shelter'){advance(1);out.fr='Un jour perdu, rien de cassé.';out.en='A day lost, nothing broken.';}
   else if(k==='push'){ship=wearShip(ship,{hit:12,system:'sensors'},key);out.fr='Les capteurs grésillent encore.';out.en='The sensors are still crackling.';}
   note(e.fr,e.en);return out;},
  codex(){const open=new Set([...codexOpen(context()),...read]);return CODEX.map(e=>({...e,open:open.has(e.id)}));},
  // --- Field operations
  fieldOptions(){
   if(duty.active)throw Error('Pilot already on patrol');
   const m=find(active);if(!m)throw Error('No active mission');
   if(m.dispatch&&!radio.prepared())throw Error('Distress manifest or destination not confirmed');
   const isolated=['training','archive'].includes(m.kind)||m.avp;
   const base=kitPerks(wardrobe,perksOf(profile.specialty));
   const perks=m.archiveIsolated?{hms:kitPerks(wardrobe).hms}:{...isolated?base:duty.support(base),
    ...(!exercise&&dutyKit(m)?{program:program.issue(),localCommand:profile.specialty==='leader'}:{}),
    equipment:equipmentIssue(wardrobe,isolated?undefined:plateLedger),technician:profile.specialty==='technician',startHealth:isolated?100:care.health,sightIntegrity:isolated?100:sightIntegrity};
   if(op&&op.missionId===m.id)return {mission:m,resume:op,squad:Object.keys(op.squad),difficulty:profile.difficulty,turret:false,perks,roster:Object.fromEntries(Object.keys(op.squad).map(id=>[id,career.mate(id,isolated)])),...rideFor(m)};
   const team=m.squad&&!squad.includes(m.squad)?[m.squad,...squad].slice(0,3):squad,kit=missionLoad();
   return {mission:m,seed:m.dispatch?.signal.seed??(profile.seed+stats.missions*17)%100000,arsenal:kit,perks,roster:Object.fromEntries(team.map(id=>[id,career.mate(id,isolated)])),medical:career.medical.checkpoint(),squad:team,turret:turretKit,difficulty:profile.difficulty,...rideFor(m)};
  },
  // --- The motor pool: one machine goes down with the team, the two others stay on their chocks.
  motorPool(){return {pick:park.pick,units:Object.fromEntries(Object.entries(park.units).map(([id,u])=>[id,{...structuredClone(u),state:rideState(u),fit:fit(u),fix:rideState(u)>=99?0:Math.max(4,Math.ceil((100-rideState(u))*.9)),fill:Math.ceil((RIDES[id].tank-u.fuel)*.2)}]))};},
  pickRide(id){if(!RIDES[id]||op)return {ok:false,reason:op?'vh_down':'unknown'};park.pick=id;return {ok:true};},
  // A machine used outside an operation comes back in the state it is in.
  parkRide(u){if(op||!u||!park.units[u.id])return false;park.units[u.id]=readUnit(u.id,u);return true;},
  serviceRide(what){const q=career.motorPool().units[park.pick],cost=what==='fuel'?q.fill:q.fix;if(op)return {ok:false,reason:'vh_down'};if(!cost)return {ok:false,reason:'vh_sound'};if(!pay(cost))return {ok:false,reason:'funds'};const u=park.units[park.pick];if(what==='fuel')u.fuel=RIDES[park.pick].tank;else park.units[park.pick]={...readUnit(park.pick),fuel:u.fuel};return {ok:true,cost};},
  recordCheckpoint(cp){readFieldGear(cp);radio.checkpoint(cp);if(cp.m577Cargo)apcCargo.updateVehicle(cp.m577Cargo,cp.missionId);op=structuredClone(cp);},
  finish(result){
   const m=find(result.missionId);if(!m)throw Error('Unknown mission result');
   let response=null;
   if(m.dispatch){
    const share=radio.outcome(m,result);
    const amount=Math.round(m.reward*share*(conduct<30?.5:1));
    response=radio.settle(m,result,amount);lastDispatch=m;
    result={...result,partial:share};
   }
   if(result.m577Cargo)apcCargo.updateVehicle(result.m577Cargo,result.missionId);
   op=null;active=null;program.dock();const boarded=m.kind==='encounter'?meeting?.orbit??null:null;if((m.kind==='training'||boarded)&&shelved){if(find(shelved))active=shelved;shelved=null;}const report={lost:[],medals:[],...(response?{dispatch:response}:{})},isolated=m.kind==='archive'||m.kind==='training'||m.avp,first=!isDone(m);
   stats.kills+=result.kills;stats.shots+=result.shots;stats.hits+=result.hits;stats.missions++;if(!result.ok)stats.failed++;
   if(result.ride&&park.units[result.ride.id]){park.units[result.ride.id]=readUnit(result.ride.id,result.ride);if(result.ride.lost)note(`${RIDES[result.ride.id].fr} remonté sur câble : à remettre en état`,`${RIDES[result.ride.id].en} winched back aboard: needs work`);if(result.ok&&result.ride.salvage){report.salvage=result.ride.salvage*PALLET_PAY;spent.req-=report.salvage;note(`${result.ride.salvage} châssis de fret ramenés`,`${result.ride.salvage} freight frames brought back`);}}
   if(!isolated){stats.civiliansSaved+=result.civiliansSaved;stats.civiliansLost+=result.civiliansLost;
    // Era records run on their own sealed kit: nothing they do reaches the ship's armoury or infirmary.
    if(!m.weapons&&!m.unarmed)receiveKit(result,true);career.medical=createMedicalSurvivalSession(result.medical);shipPatient(career,result);recoverSight(result);returnPlates(plateLedger,result.equipment);settleContact(career,Boolean(result.contact));
    const fate=rng('fate'+profile.seed+Math.floor(day)+m.id);
    for(const id of result.squadHurt){const q=recruit(id);if(q&&fate()<(result.evacuated?.includes(id)?.08:.45)){roster.splice(roster.indexOf(q),1);fallen.push({name:q.name,day:Math.floor(day),fr:m.fr,en:m.en});report.lost.push(q.name);program.forget(id);delete condition[id];nextRecruit??=Math.floor(day)+REPLACEMENT_DAYS;note(`${q.name} est mort au combat`,`${q.name} was killed in action`);}else injured[id]=day+(q?8:6)-(result.evacuated?.includes(id)?2:0);}
    // Mission-mandated companions can replace a shipboard selection. Only actual participants earned a tour.
    const deployed=result.fireteam?Object.keys(result.fireteam).filter(known).slice(0,3):squad;
    const respite=program.finish(result);
    for(const id of deployed){
     const c=condition[id]??=freshCondition(),field=result.fireteam?.[id]?.stress,q=recruit(id);
     const stress=Number.isFinite(field)?Math.max(0,Math.min(100,field)):c.stress;
     c.stress=id==='alden3'||q?.cls==='synthetic'?0:Math.min(100,stress+(report.lost.length?25:0)+Math.min(30,6+result.kills*.7));
     const wounds=result.fireteam?.[id]?.wounds;
     if(wounds!==undefined&&id!=='alden3'){
      if(hasInjury(wounds))c.wounds=readWounds(wounds);else delete c.wounds;
     }
     c.fatigue=Math.min(100,c.fatigue+24-respite);if(result.ok)c.xp=Math.min(12,c.xp+1);if(q)q.missions++;
    }
    for(const id of Object.keys(condition))if(!known(id))delete condition[id];
    squad=squad.filter(id=>!injured[id]&&known(id));
    for(const [k,n] of Object.entries(result.seen??{}))seen[k]=(seen[k]??0)+n;
    if(result.lowest<25&&result.ok)stats.closeCall++;if(result.ok&&!result.squadHurt.length)stats.clean++;if(result.ok&&result.hive)stats.hives++;stats.intel+=result.intel??0;
    for(let i=0;i<Math.floor((result.intel??0)/2);i++){const open=new Set([...codexOpen(context()),...read]),e=CODEX.find(q=>!open.has(q.id));if(e)read.push(e.id);}
    conduct=Math.max(0,Math.min(100,conduct+(result.ok?1.5:-1)-result.civiliansLost*2));standing=standingAfter(standing,m,response?.how==='withdrawn'?{...result,ok:false}:result);
    if(result.infectedSaved){if(injured.marceau||ship.life<40){stats.civiliansLost+=result.infectedSaved;stats.civiliansSaved-=result.infectedSaved;seen.chestburster=(seen.chestburster??0)+1;note('Un rescapé est mort à l\'infirmerie. Le pont B a été condamné six heures.','A survivor died in the infirmary. Deck B was sealed for six hours.');ship=wearShip(ship,{hit:6,system:'life'},'birth'+day);}else{xp+=25*result.infectedSaved;note('Marceau a retiré un embryon à temps','Marceau removed an embryo in time');}}
if(turretKit&&!m.weapons&&!m.unarmed)turretKit=false;}
   if(m.kind==='outpost'){const out=posts.settle(m.id,result.ok,Math.floor(day)),p=OUTPOSTS.find(q=>q.id===m.base);if(out==='taken')note(`${p.fr} est à nous. Une garnison s'installe.`,`${p.en} is ours. A garrison moves in.`);if(out==='lost')note(`${p.fr} est tombé`,`${p.en} has fallen`);}
   if(result.solved){spent.req-=TRACE_REWARD;stats.solved=(stats.solved??0)+1;report.solved=TRACE_REWARD;note('Enquête bouclée sur place','Inquiry closed on site');}
   if(m.kind==='front'){const e=front.settle(m.id,result.ok,Math.floor(day));if(e)tellFront([e]);}
   else if(frontOn()&&result.ok&&response?.how!=='withdrawn'&&!isolated&&m.faction){front.effort(m.worldId,m.faction,5);if(m.against&&front.breach(m.against,Math.floor(day)))tellFront([front.news.at(-1)]);}
   if(m.id.startsWith('crisis:')&&m.id.endsWith(':hive_incursion')){const w=m.id.split(':')[1];if(result.ok)nests.clear(w);else if(nests.mauled(w,result.kills))note('Le nid a perdu des adultes','The nest has lost adults');}
   if(!result.ok){if(m.kind==='encounter'){meeting=null;ship=wearShip(ship,{hit:18},'lost'+day);}if(m.kind==='contract')job=null;xp+=15;if(!isolated)advance(2);note(`Échec : ${m.fr}`,`Failed: ${m.en}`);return {ok:false,mission:m,xp:15,...report};}
   if(boarded)settleOrbit(boarded);
   const share=result.partial??1,pay2=Math.round((m.reward??0)*share*(conduct<30?.5:1));
   if(m.chapter===12&&!done.includes(m.id)&&flags.epilogue===undefined&&result.ok)flags.epilogue='owed';
   let gain=40+result.kills*3+result.civiliansSaved*12,ending=null;
   if(m.kind==='main'){for(const st of m.stages){const r=campaign.completeChapterStage(m.chapter,st,{choice:result.choices[st]??null});if(!r.ok)throw Error('Campaign stage refused: '+st+' '+r.reason);ending=r.endingBranch;}gain+=160;if(m.chapter===9&&!city)career.foundColony();}
   else if(m.kind==='loyalty'&&first){campaign.completeLoyaltyArc(m.id,{aldenChoice:result.choices.resolve_alden_protocol??null});gain+=110;}
   else if(m.kind==='faction'&&first){campaign.completeFactionArc(m.id,{stance:Object.values(result.choices)[0]??'cooperate'});gain+=110;}
   else if(m.kind==='expedition'){board.startExpedition(m.id,profile.seed);board.mitigateActiveHazard();for(const st of m.stages)board.advanceExpeditionStage(st);gain+=first?80:20;}
   else if(m.kind==='crisis'){const w=m.id.split(':')[1];if(w==='OR-41'&&city?.crisis){city.crisis=null;city.morale=Math.min(100,city.morale+8);}else war.resolveCrisisOnFoot(w);spent.req-=m.reward;gain+=50;}
   else if(m.kind==='incident'){if(incidents.state.active)incidents.resolveActiveIncident('intervene');spent.req-=m.reward;gain+=30;}
   else if(response){
    stats.distress=(stats.distress??0)+1;
    if(response.how==='withdrawn'){gain=Math.floor(35*share);conduct=Math.max(0,conduct-3);}
    else gain+=Math.round(45*share);
   }
   else if(m.kind==='contract'){give(pay2,m.currency);stats.contracts++;s2.paid.push(m.id);if(s2.paid.length>40)s2.paid.shift();if(m.spec.type==='patrol'&&share===1)stats.surveys++;job=null;gain+=Math.round(35*share);if(result.choices.ct_open==='burn')give(-pay2,m.currency);}
   else if(m.kind==='outpost'){give(pay2,m.currency);gain+=70;}
   else if(m.kind==='front'){give(pay2,m.currency);stats.front=(stats.front??0)+1;gain+=75;}
   else if(m.kind==='survey'&&first){const g=groundOf(m.id);give(pay2,m.currency);stats.surveys++;gain+=25;note(g.findFr,g.findEn);report.find={fr:g.findFr,en:g.findEn};}
   else if(m.kind==='encounter'){give(pay2,m.currency);if(m.fuel)fuel=Math.min(100,fuel+m.fuel);meeting=null;gain+=40;}
   if(!['main','loyalty','faction','expedition','contract','encounter','outpost','front','dispatch'].includes(m.kind)&&first)done.push(m.id);
   for(const [k,v] of Object.entries(result.choices))flags[k]=v;
   if(isolated)gain=first?30:0;const before=rankIndex();xp+=gain;const promoted=rankIndex()>before;
   for(const d of DECORATIONS)if(!medals.some(q=>q.id===d.id)&&d.test(context())){medals.push({id:d.id,day:Math.floor(day)});report.medals.push(d);note(`Décoration : ${d.fr}`,`Decoration: ${d.en}`);}
   if(!isolated)advance(1);note(`Terminé : ${m.fr}`,`Completed: ${m.en}`);if(promoted)note(`Promotion : ${RANKS[rankIndex()][1]}`,`Promotion: ${RANKS[rankIndex()][2]}`);
   return {ok:true,mission:m,xp:gain,first,promoted,...report,reward:response?response.amount:['contract','encounter','outpost','front'].includes(m.kind)||m.kind==='survey'&&first?(result.choices.ct_open==='burn'?0:pay2):first||['crisis','incident'].includes(m.kind)?m.reward:0,currency:m.currency,ending:m.chapter===12?campaign.state.epilogue:null};
  },
  outposts:()=>posts.view(),
  // A held post can be walked when the ship is over its world.
  canVisitPost(id){const p=posts.view().find(q=>q.id===id);return Boolean(p&&p.owner==='uscm'&&p.attack===null&&p.worldId===location);},
  reinforceOutpost(id){if(wallet().req<GARRISON_COST)return {ok:false,reason:'funds'};const r=posts.reinforce(id);if(r.ok)pay(GARRISON_COST);return r;},
  answerIncident(action){const i=incidents.state.active;if(!i)return {ok:false};if(action==='intervene')return {ok:true,mission:incidentMission(i,location)};const r=incidents.resolveActiveIncident(action);if(action==='report')xp+=10;return r;},
  // --- Colony
  foundColony(){if(city)return cityView();let g=createColonyGrid('solstice',{tier:3,civilCredits:5000});
   [['CB-SUP-01',-5,0],['CB-SUP-03',-2,0],['CB-SUP-04',0,0],['CB-HAB-01',2,0],['CB-HAB-01',4,0],['CB-ADM-01',-5,3]].forEach(([p,x,z],i)=>{g=placeColonyStructure(g,{instanceId:'s'+i,profileId:p,kit:'frontier',gx:x,gz:z});});
   city={grid:g,works:{},damaged:[],settlers:6,morale:70,crisis:null,serial:6};note('Solstice est fondée','Solstice is founded');return cityView();},
  build(profileId,kit,gx,gz){
   if(!city)return {ok:false,reason:'no_colony'};const v=cityView(),p=getStructureProfile(profileId);if(!p)return {ok:false,reason:'unknown'};
   if(Math.abs(gx)>30||Math.abs(gz)>30)return {ok:false,reason:'bounds'};
   {const why=yard.why(p.cellsW,p.cellsD,gx,gz);if(why)return {ok:false,reason:why==='clash'?'occupied':why};}
   try{const id='s'+city.serial,g=placeColonyStructure(v.grid,{instanceId:id,profileId,kit,gx,gz}),cost=v.grid.civilCredits-g.civilCredits;spent.credits+=cost;city.grid={...g,structures:g.structures.map(b=>({...b,enabled:true}))};city.works[id]={from:day,days:buildDays(p)};city.serial++;return {ok:true,id,cost,days:buildDays(p)};}
   catch(e){const t=e.message;return {ok:false,reason:/tier/.test(t)?'tier':/credits/.test(t)?'funds':/occupied/.test(t)?'occupied':'invalid'};}
  },
  get yard(){return city?yard:null;},
  workFacility(id){return op||duty.active||pods?.active?{ok:false,reason:'deployed'}:workFacility(career,city,id);},
  demolish(id){if(!city)return {ok:false};const b=city.grid.structures.find(q=>q.instanceId===id);if(!b)return {ok:false};const pr=cityView().progress[id],refund=Math.round(getStructureProfile(b.profileId).costCredits*(pr<1?.8:.35));city.grid={...city.grid,structures:city.grid.structures.filter(q=>q!==b)};delete city.works[id];delete yard.state.shifts[id];city.damaged=city.damaged.filter(q=>q!==id);spent.credits-=refund;const panels=pr<1?0:getStructureProfile(b.profileId).tier+1;yard.state.stock.panel+=panels;yard.state.off=yard.state.off.filter(q=>q!==id);return {ok:true,refund,panels};},
  repair(id){if(!city?.damaged.includes(id))return {ok:false};const b=city.grid.structures.find(q=>q.instanceId===id),cost=Math.round(getStructureProfile(b.profileId).costCredits*.25);if(!pay(cost,'credits'))return {ok:false,reason:'funds'};city.damaged=city.damaged.filter(q=>q!==id);return {ok:true,cost};},
  save(){const manifest=fleetWatch.checkpoint();const state={version:1,profile:{...profile},day,location,fuel,xp,armor:armorScore(wardrobe.parts,plateLedger),plateLedger:{...plateLedger},turretKit,op:op?structuredClone(op):null,active,spent:{...spent},stats:{...stats},injured:{...injured},tasks:[...tasks],done:[...done],flags:{...flags},log:structuredClone(log),squad:[...squad],wardrobe:readWardrobe(wardrobe),rack:[...unloaded],serial,nextRecruit,ship:{...ship},standing:{...standing},job:job?{...job}:null,meeting:meeting?{...meeting}:null,conduct,roster:structuredClone(roster),fallen:structuredClone(fallen),condition:structuredClone(condition),medals:structuredClone(medals),cargo:{...cargo},seen:{...seen},read:[...read],care:structuredClone(care),paid:[...s2.paid],city:structuredClone(city),
   ...(program.recorded?{program:program.checkpoint()}:{}),presets:presets.checkpoint(),sightIntegrity,watch:career.watch.checkpoint(),pods:career.pods.checkpoint(),decks:decks.checkpoint(),patrolLog:duty.checkpoint(),apcCargo:apcCargo.checkpoint(),sol:sol?structuredClone(sol):null,front:front.checkpoint(),park:structuredClone(park),nests:nests.checkpoint(),shelved,orbits:structuredClone(orbits),outposts:posts.checkpoint(),fleet:fleet.checkpoint(),...(manifest?{fleetWatch:manifest}:{}),campaign:campaign.checkpoint(),board:board.checkpoint(),war:war.checkpoint(),incidents:incidents.checkpoint(),population:population.checkpoint(),medical:career.medical.checkpoint(),arsenal:career.arsenal.checkpoint(),hub:hub.checkpoint(),avp:avp.checkpoint()};
   // Opening an older slot is a read. Publish the new dispatch ledger and
   // hardware defaults only with the first actual change to that career.
   if(legacy){
    if(legacy.signature===JSON.stringify(state)){
     for(const key of legacy.added)delete state[key];
     if(legacy.health)delete state.care.health;
     const log=state.campaign.ledger;
     delete log.radio;
     log.incidents=log.incidents.filter(q=>legacy.incidents.has(q.id));
    }else legacy=null;
   }
   return state;
  }
 };
 career.pods=pods=createMedPods(career,s?.pods,{power:()=>ship.reactor});
 radio.load();readFieldGear(op);
 const prior=saved?.campaign?.ledger;
 if(prior&&!Object.hasOwn(prior,'radio')&&Array.isArray(prior.incidents)){
  const added=['plateLedger','presets','sightIntegrity','watch','pods','decks','patrolLog'].filter(k=>!Object.hasOwn(saved,k));
  legacy={signature:JSON.stringify(career.save()),added,health:!!saved.care&&!Object.hasOwn(saved.care,'health'),
   incidents:new Set(prior.incidents.map(q=>q.id))};
 }
 return career;
}
// Storage: three slots under the game's own prefix; the 2D game's keys are never opened.
export const saveCareer=(storage,slot,career)=>{if(!SAVE_SLOTS.includes(slot))throw Error('Invalid slot');storage.setItem(CAREER_KEY+slot,JSON.stringify(career.save()));};
export function loadCareer(storage,slot){if(!SAVE_SLOTS.includes(slot))throw Error('Invalid slot');const raw=storage.getItem(CAREER_KEY+slot);if(!raw)return null;return createCareer({},JSON.parse(raw));}
export function listCareers(storage){return SAVE_SLOTS.map(slot=>{try{const c=loadCareer(storage,slot);if(!c)return {slot,empty:true};const s=c.state;return {slot,empty:false,name:c.profile.name,day:Math.floor(s.day),rankFr:s.rankFr,rankEn:s.rankEn,completed:s.completed,ended:c.care.ended,permadeath:Boolean(c.profile.permadeath)};}catch{return {slot,empty:false,damaged:true};}});}
