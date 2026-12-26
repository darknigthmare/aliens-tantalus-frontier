// V192 — One career for every system: campaign, expeditions, frontier war, incidents, colony, medicine, arsenal, travel, rank.
// The existing kernels stay the authority for their own rules; this module only links them through one calendar and one save.
import {createOphirCompleteCampaignSession} from '../core/campaign-ophir.mjs';
import {createExpeditionBoardSession} from '../core/expeditions.mjs';
import {createFrontierWarSession,CRISIS_TYPES} from '../core/frontier-war.mjs';
import {createDynamicIncidentEngine} from '../core/dynamic-incidents.mjs';
import {createColonyPopulationSession} from '../core/colony-population.mjs';
import {createMedicalSurvivalSession} from '../core/medical-survival.mjs';
import {createUscmArsenalLoadout,weaponSpec} from '../core/arsenal-1to1.mjs';
import {readWardrobe,outfitById,finishById,isUnlocked} from './wardrobe.mjs';
import {createVesta6HubSession} from '../core/hub-vesta6.mjs';
import {createAvpOptInSession} from '../core/avp-optin.mjs';
import {createAtlas,planRoute,beginTransit,advanceTransit} from '../core/atlas.mjs';
import {createColonyGrid,placeColonyStructure,colonyResourceBudget,getStructureProfile} from '../core/citybuilder-catalog.mjs';
import {MISSIONS,WORLDS,ROUTES,missionById,crisisMission,incidentMission,AVP_MISSION,TRAINING} from './catalog.mjs';
import {SQUAD_NAMES} from './field-sim.mjs';
import {rng} from './site.mjs';

export const CAREER_KEY='uscm.spee.career.v1.';
export const SAVE_SLOTS=Object.freeze(['1','2','3']);
export const RANKS=Object.freeze([[0,'Soldat','Private'],[250,'Soldat de première classe','Private First Class'],[600,'Caporal suppléant','Lance Corporal'],[1100,'Caporal','Corporal'],[1900,'Sergent','Sergeant'],[3000,'Sergent-chef','Staff Sergeant'],[4600,'Sergent artilleur','Gunnery Sergeant'],[6600,'Sous-lieutenant','Second Lieutenant'],[9000,'Lieutenant','First Lieutenant'],[12000,'Capitaine','Captain']].map(Object.freeze));
// Arms beyond the standard issue: requisition cost and minimum rank index.
export const ARMORY_OFFERS=Object.freeze({m37a2_shotgun:[180,1],m56_smartgun:[650,4],
 vp70_pistol:[60,0],m39_submachine_gun:[150,1],nsg23_assault_rifle:[260,2],m4ra_battle_rifle:[320,3],dv303_bolt_gun:[340,2],m42a_scope_rifle:[520,4],m41ae2_heavy_rifle:[600,5],m83_sadar:[800,6]});
// Magazines handed over with the weapon, and kept in reserve at each resupply.
export const RESERVE_MAGS=Object.freeze({m56_smartgun:2,m41ae2_heavy_rifle:2,dv303_bolt_gun:12,m83_sadar:3,m37a2_shotgun:4});
export const TURRET_COST=90,FUEL_COST=2;
export const BUILD_STATES=Object.freeze([[0,'Planifié','Planned'],[.05,'Fondations','Foundations'],[.3,'Structure','Frame'],[.6,'Réseaux','Utilities'],[.8,'Finitions','Fitting out'],[.95,'Inspection','Inspection'],[1,'Opérationnel','Operational']].map(Object.freeze));
export const buildState=p=>BUILD_STATES.filter(s=>p>=s[0]).at(-1);
export const buildDays=profile=>Math.max(1,Math.round(profile.tier+profile.costCredits/350));

const dist=([a,b])=>Math.round(Math.hypot(WORLDS[a].x-WORLDS[b].x,WORLDS[a].y-WORLDS[b].y)*10)/10;
export const OPHIR_ATLAS=createAtlas(Object.keys(WORLDS).map(id=>({id,provenance:'original'})),ROUTES.map(([a,b],i)=>({id:'r'+i,a,b,lightYears:dist([a,b])})));
const SPEED_LY_PER_DAY=.7,FUEL_PER_LY=4;

export function createCareer({name='Petrel',callsign='Petrel-1',tone=1,hair=1,difficulty=1,seed=2179}={},saved=null){
 if(saved!==null&&(saved?.version!==1||!saved.profile||!Number.isFinite(saved.day)||!WORLDS[saved.location]))throw Error('Invalid career save');
 const s=saved?structuredClone(saved):null;
 const profile=s?.profile??{name:String(name).slice(0,24)||'Petrel',callsign:String(callsign).slice(0,16),tone,hair,difficulty,seed};
 const campaign=createOphirCompleteCampaignSession(s?.campaign??null),board=createExpeditionBoardSession(s?.board??null),war=createFrontierWarSession(s?.war??null),
  incidents=createDynamicIncidentEngine(s?.incidents??null),population=createColonyPopulationSession(s?.population??null),medical=createMedicalSurvivalSession(s?.medical??null),
  arsenal=createUscmArsenalLoadout(s?.arsenal??null),hub=createVesta6HubSession(s?.hub??null),avp=createAvpOptInSession(s?.avp??null);
 let day=s?.day??1,location=s?.location??'OR-11',fuel=s?.fuel??100,xp=s?.xp??0,armor=s?.armor??100,turretKit=s?.turretKit??false,op=s?.op??null,active=s?.active??null;
 const spent={req:0,credits:0,...s?.spent},stats={kills:0,shots:0,hits:0,missions:0,failed:0,civiliansSaved:0,civiliansLost:0,...s?.stats},injured={...s?.injured},tasks=[...(s?.tasks??[])],done=[...(s?.done??[])],flags={...s?.flags},log=[...(s?.log??[])];
 let wardrobe=readWardrobe(s?.wardrobe),unloaded=[...(s?.rack??[])].filter(id=>weaponSpec(id));
 let squad=(s?.squad??['lindholm','zielinski']).filter(id=>SQUAD_NAMES[id]);
 let city=s?.city??null;
 if(!s)medical.triggerCryoWake({durationYears:.8});
 const note=(fr,en)=>{log.unshift({day:Math.floor(day),fr,en});if(log.length>40)log.pop();};
 const completed=()=>campaign.state.completedChapters.length;
 const wallet=()=>{const c=campaign.state,b=board.state,w=war.state;return{req:c.uscmRequisitions+b.uscmRequisitions+w.uscmRequisitions-spent.req,credits:c.civilCredits+b.civilCredits+w.civilCredits-spent.credits};};
 const rankIndex=()=>RANKS.filter(r=>xp>=r[0]).length-1;
 const pay=(cost,kind='req')=>{if(wallet()[kind]<cost)return false;spent[kind]+=cost;return true;};
 const isDone=m=>m.kind==='main'?campaign.state.completedChapters.includes(m.chapter):m.kind==='loyalty'?campaign.state.loyalMembers.includes(m.member):m.kind==='faction'?campaign.state.completedFactionArcs.includes(m.id):m.kind==='expedition'?board.state.completedIds.includes(m.id):done.includes(m.id);
 function missionList(){
  const n=completed(),list=MISSIONS.map(m=>({mission:m,done:isDone(m),available:n>=m.after&&!(m.kind==='main'&&isDone(m)),replay:isDone(m)}));
  for(const c of war.state.colonies)if(c.crisis)list.push({mission:crisisMission(c.worldId,c.crisis),done:false,available:n>=2});
  if(city?.crisis)list.push({mission:crisisMission('OR-41',city.crisis),done:false,available:true});
  if(incidents.state.active)list.push({mission:incidentMission(incidents.state.active,location),done:false,available:true});
  for(const m of TRAINING)list.push({mission:m,done:done.includes(m.id),available:true});
  if(avp.state.enabled)list.push({mission:AVP_MISSION,done:done.includes(AVP_MISSION.id),available:true});
  return list;
 }
 const find=id=>missionList().find(e=>e.mission.id===id)?.mission??missionById(id);
 // --- Colony on Solstice -------------------------------------------------------------------------------------------
 function cityTier(){const n=completed(),p=city?.settlers??0;return n>=12?5:p>=80?4:n>=11||p>=40?3:n>=10||p>=16?2:1;}
 function cityView(){
  if(!city)return null;
  const progress={};for(const b of city.grid.structures){const w=city.works[b.instanceId];progress[b.instanceId]=w?Math.min(1,Math.max(0,(day-w.from)/w.days)):1;}
  const grid={...city.grid,tier:cityTier(),civilCredits:Math.max(0,wallet().credits),structures:city.grid.structures.map(b=>({...b,enabled:progress[b.instanceId]>=1&&!city.damaged.includes(b.instanceId)}))};
  const budget=colonyResourceBudget(grid),count=c=>grid.structures.filter(b=>b.enabled&&getStructureProfile(b.profileId).category===c).length;
  return {grid,progress,budget,settlers:city.settlers,food:count('agriculture')*18+12,morale:city.morale,crisis:city.crisis,damaged:[...city.damaged],defense:count('defense'),industry:count('industry'),care:count('science_medical'),income:Math.round(city.settlers*2.2+count('industry')*26+count('space_transport')*18-budget.maintenanceIndex*5)};
 }
 function cityDay(){
  if(!city)return;const v=cityView(),r=rng('city'+profile.seed+Math.floor(day));
  const good=v.budget.viable&&v.food>=v.settlers;
  city.morale=Math.max(0,Math.min(100,city.morale+(good?1:-4)+(v.care?.3:0)-(v.crisis?3:0)+(v.settlers>v.budget.housing?-1:0)));
  if(good&&v.budget.housing>city.settlers&&city.morale>35)city.settlers=Math.min(v.budget.housing,city.settlers+1+Math.floor(r()*3));
  else if(!good)city.settlers=Math.max(0,city.settlers-(v.budget.viable?1:2));
  if(v.income>0)spent.credits-=v.income;else pay(Math.min(wallet().credits,-v.income),'credits');
  if(city.crisis){if(day-city.crisis.from>=5){const t=v.grid.structures.filter(b=>b.enabled);if(t.length){const b=t[Math.floor(r()*t.length)];city.damaged.push(b.instanceId);note(`${getStructureProfile(b.profileId).name} : hors service`,`${getStructureProfile(b.profileId).name}: out of service`);}city.crisis=null;}}
  else if(completed()>=10&&city.settlers>12&&r()<.09/(1+v.defense*.6)){city.crisis={kind:CRISIS_TYPES[Math.floor(r()*CRISIS_TYPES.length)],severity:1+Math.floor(r()*3),from:day};note('Alerte à Solstice','Alert on Solstice');}
  const p=population.state;if(p.jurisdiction!=='independent_free'&&campaign.state.choices.ophirCharter==='independent_charter')population.syncJurisdiction('independent_free');
  population.stepRoutines(v.grid,24);
 }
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
   armor=Math.min(100,armor+20);
  }
  for(const [id,until] of Object.entries(injured))if(until<=day)delete injured[id];
  return n;
 }
 function routeTo(worldId){
  if(!WORLDS[worldId])throw Error('Unknown world');if(worldId===location)return {lightYears:0,days:0,fuel:0,systems:[location]};
  const p=planRoute(OPHIR_ATLAS,location,worldId);return {...p,days:Math.max(1,Math.ceil(p.lightYears/SPEED_LY_PER_DAY)),fuel:Math.ceil(p.lightYears*FUEL_PER_LY)};
 }
 const career={
  profile,campaign,board,war,incidents,population,medical,arsenal,hub,avp,
  get state(){const i=rankIndex();return {day,location,fuel,xp,rank:i,rankFr:RANKS[i][1],rankEn:RANKS[i][2],nextRank:RANKS[i+1]?.[0]??null,wallet:wallet(),squad:[...squad],injured:{...injured},stats:{...stats},tasks:[...tasks],done:[...done],flags:{...flags},log:structuredClone(log),active,op:op?structuredClone(op):null,armor,turretKit,completed:completed(),freeRoam:completed()>=1};},
  missions:missionList,mission:find,routeTo,advance,cityView,
  // Chapter 1 is lived aboard: each station closes its own stage.
  hubTask(stage){
   const ch=campaign.chapters[0];if(completed()>0||!ch.stages.includes(stage)||tasks.includes(stage))return {ok:false,reason:'not_pending'};
   const next=ch.stages[tasks.length];if(stage!==next)return {ok:false,reason:'order',next};
   tasks.push(stage);const r=campaign.completeChapterStage(1,stage);if(r.settled){xp+=120;note('Brevet d\'escouade validé','Squad certificate granted');}return {ok:true,settled:r.settled};
  },
  nextTask(){return completed()>0?null:campaign.chapters[0].stages[tasks.length]??null;},
  accept(id){const e=missionList().find(q=>q.mission.id===id);if(!e||!e.available)return {ok:false,reason:'locked'};if(e.mission.hub)return {ok:false,reason:'aboard'};active=id;return {ok:true,mission:e.mission};},
  abandon(){active=null;op=null;},
  travel(worldId){
   const r=routeTo(worldId);if(!r.days)return {ok:true,days:0};if(fuel<r.fuel)return {ok:false,reason:'fuel',need:r.fuel};
   // The transit kernel owns distance and consumption; the calendar owns everything that happens meanwhile.
   const t=beginTransit({id:'vesta-6',systemId:location,fuel},{systems:r.systems,lightYears:r.lightYears},{speedLyPerDay:SPEED_LY_PER_DAY,fuelPerLy:FUEL_PER_LY,hypersleep:true});
   const arrived=advanceTransit(t,r.days+1).ship;advance(r.days);fuel=Math.max(0,Math.round(arrived.fuel));location=worldId;
   medical.triggerCryoWake({durationYears:r.days/365});note(`Arrivée : ${WORLDS[worldId].fr}`,`Arrival: ${WORLDS[worldId].en}`);return {ok:true,days:r.days,fuel:r.fuel};
  },
  refuel(){const need=100-fuel,buy=Math.min(need,Math.floor(wallet().req/FUEL_COST));if(buy<=0)return {ok:false,reason:need?'funds':'full'};pay(buy*FUEL_COST);fuel+=buy;return {ok:true,bought:buy};},
  // Stranded without fuel or money: command tows the ship home, at the price of time.
  tow(){if(location==='OR-11')return {ok:false};advance(20);location='OR-11';fuel=Math.max(fuel,40);note('Remorquage jusqu\'à Kaldor-B','Towed back to Kaldor-B');return {ok:true};},
  setSquad(ids){const list=[...new Set(ids)].filter(id=>SQUAD_NAMES[id]&&!injured[id]).slice(0,3);squad=list;return [...squad];},
  buyWeapon(id){const o=ARMORY_OFFERS[id];if(!o||career.arsenal.state.carriedWeapons.includes(id)||unloaded.includes(id))return {ok:false,reason:'owned'};if(rankIndex()<o[1])return {ok:false,reason:'rank'};if(!pay(o[0]))return {ok:false,reason:'funds'};career.arsenal.equipWeapon(id);const cp=career.arsenal.checkpoint(),mag=weaponSpec(id).magCapacity;cp.reserve[id]=mag*(RESERVE_MAGS[id]??4);career.arsenal=createUscmArsenalLoadout(cp);return {ok:true};},
  // The rack keeps what the marine owns and leaves aboard: weight matters in the field.
  get rack(){return [...unloaded];},
  stow(id){const a=career.arsenal,cp=a.checkpoint();if(!cp.carriedWeapons.includes(id)||cp.carriedWeapons.length<2)return {ok:false};cp.carriedWeapons=cp.carriedWeapons.filter(w=>w!==id);if(cp.activeWeapon===id)cp.activeWeapon=cp.carriedWeapons[0];career.arsenal=createUscmArsenalLoadout(cp);if(!unloaded.includes(id))unloaded.push(id);return {ok:true};},
  take(id){if(!unloaded.includes(id))return {ok:false};unloaded=unloaded.filter(w=>w!==id);const a=career.arsenal,was=a.state.activeWeapon;a.equipWeapon(id);a.equipWeapon(was);return {ok:true};},
  get wardrobe(){return {...wardrobe};},
  unlockContext(){return {rank:rankIndex(),chapters:completed(),kills:stats.kills,saved:stats.civiliansSaved,done:[...done],loyal:campaign.state.loyalMembers.length,avp:avp.state.enabled&&done.includes(AVP_MISSION.id)};},
  wear(slot,id){const item=slot==='finish'?finishById(id):outfitById(id);if(!['outfit','squad','finish'].includes(slot)||item.id!==id)return {ok:false,reason:'unknown'};if(!isUnlocked(item,career.unlockContext()))return {ok:false,reason:'locked'};wardrobe={...wardrobe,[slot]:id};return {ok:true};},
  buyTurret(){if(turretKit)return {ok:false,reason:'owned'};if(!pay(TURRET_COST))return {ok:false,reason:'funds'};turretKit=true;return {ok:true};},
  resupply(){const a=career.arsenal,r=a.resupplyFromArmory({requisitionsAvailable:Math.max(0,wallet().req)});if(r.ok){spent.req+=r.cost;const cp=a.checkpoint();for(const w of cp.carriedWeapons){const m=weaponSpec(w).magCapacity;cp.loaded[w]=m;cp.reserve[w]=Math.max(cp.reserve[w]??0,m*(RESERVE_MAGS[w]??3));}career.arsenal=createUscmArsenalLoadout(cp);armor=100;}return r;},
  heal(){const r=career.medical.runMedPodTriage();career.medical.runQuarantineAirlockDecontamination();if(career.medical.state.quarantineStatus==='quarantined')career.medical.runQuarantineAirlockDecontamination();advance(.25);return r;},
  rest(days=1){advance(days);for(let i=0;i<20;i++)career.medical.stepVitals(5,{resting:true,bleedRate:0});return day;},
  // --- Field operations
  fieldOptions(){
   const m=find(active);if(!m)throw Error('No active mission');
   if(op&&op.missionId===m.id)return {mission:m,resume:op,squad:Object.keys(op.squad),difficulty:profile.difficulty,turret:false};
   return {mission:m,seed:(profile.seed+stats.missions*17)%100000,arsenal:career.arsenal.checkpoint(),medical:career.medical.checkpoint(),squad:m.squad&&!squad.includes(m.squad)?[m.squad,...squad].slice(0,3):squad,turret:turretKit,difficulty:profile.difficulty};
  },
  recordCheckpoint(cp){op=structuredClone(cp);},
  finish(result){
   const m=find(result.missionId);if(!m)throw Error('Unknown mission result');
   op=null;active=null;const isolated=m.kind==='archive'||m.kind==='training'||m.avp,first=!isDone(m);
   stats.kills+=result.kills;stats.shots+=result.shots;stats.hits+=result.hits;stats.missions++;if(!result.ok)stats.failed++;
   if(!isolated){stats.civiliansSaved+=result.civiliansSaved;stats.civiliansLost+=result.civiliansLost;
    // Era records run on their own sealed kit: nothing they do reaches the ship's armoury or infirmary.
    if(!m.weapons&&!m.unarmed)career.arsenal=createUscmArsenalLoadout(result.arsenal);career.medical=createMedicalSurvivalSession(result.medical);armor=Math.min(armor,60);
    for(const id of result.squadHurt)injured[id]=day+6;squad=squad.filter(id=>!injured[id]);if(turretKit&&!m.weapons&&!m.unarmed)turretKit=false;}
   if(!result.ok){xp+=15;if(!isolated)advance(2);note(`Échec : ${m.fr}`,`Failed: ${m.en}`);return {ok:false,mission:m,xp:15};}
   let gain=40+result.kills*3+result.civiliansSaved*12,ending=null;
   if(m.kind==='main'){for(const st of m.stages){const r=campaign.completeChapterStage(m.chapter,st,{choice:result.choices[st]??null});if(!r.ok)throw Error('Campaign stage refused: '+st+' '+r.reason);ending=r.endingBranch;}gain+=160;if(m.chapter===9&&!city)career.foundColony();}
   else if(m.kind==='loyalty'&&first){campaign.completeLoyaltyArc(m.id,{aldenChoice:result.choices.resolve_alden_protocol??null});gain+=110;}
   else if(m.kind==='faction'&&first){campaign.completeFactionArc(m.id,{stance:Object.values(result.choices)[0]??'cooperate'});gain+=110;}
   else if(m.kind==='expedition'){board.startExpedition(m.id,profile.seed);board.mitigateActiveHazard();for(const st of m.stages)board.advanceExpeditionStage(st);gain+=first?80:20;}
   else if(m.kind==='crisis'){const w=m.id.split(':')[1];if(w==='OR-41'&&city?.crisis){city.crisis=null;city.morale=Math.min(100,city.morale+8);}else war.resolveCrisisOnFoot(w);spent.req-=m.reward;gain+=50;}
   else if(m.kind==='incident'){if(incidents.state.active)incidents.resolveActiveIncident('intervene');spent.req-=m.reward;gain+=30;}
   if(!['main','loyalty','faction','expedition'].includes(m.kind)&&first)done.push(m.id);
   for(const [k,v] of Object.entries(result.choices))flags[k]=v;
   if(isolated)gain=first?30:0;const before=rankIndex();xp+=gain;const promoted=rankIndex()>before;
   if(!isolated)advance(1);note(`Terminé : ${m.fr}`,`Completed: ${m.en}`);if(promoted)note(`Promotion : ${RANKS[rankIndex()][1]}`,`Promotion: ${RANKS[rankIndex()][2]}`);
   return {ok:true,mission:m,xp:gain,first,promoted,reward:first||['crisis','incident'].includes(m.kind)?m.reward:0,currency:m.currency,ending:m.chapter===12?campaign.state.epilogue:null};
  },
  answerIncident(action){const i=incidents.state.active;if(!i)return {ok:false};if(action==='intervene')return {ok:true,mission:incidentMission(i,location)};const r=incidents.resolveActiveIncident(action);if(action==='report')xp+=10;return r;},
  // --- Colony
  foundColony(){if(city)return cityView();let g=createColonyGrid('solstice',{tier:3,civilCredits:5000});
   [['CB-SUP-01',-5,0],['CB-SUP-03',-2,0],['CB-SUP-04',0,0],['CB-HAB-01',2,0],['CB-HAB-01',4,0],['CB-ADM-01',-5,3]].forEach(([p,x,z],i)=>{g=placeColonyStructure(g,{instanceId:'s'+i,profileId:p,kit:'frontier',gx:x,gz:z});});
   city={grid:g,works:{},damaged:[],settlers:6,morale:70,crisis:null,serial:6};note('Solstice est fondée','Solstice is founded');return cityView();},
  build(profileId,kit,gx,gz){
   if(!city)return {ok:false,reason:'no_colony'};const v=cityView(),p=getStructureProfile(profileId);if(!p)return {ok:false,reason:'unknown'};
   if(Math.abs(gx)>30||Math.abs(gz)>30)return {ok:false,reason:'bounds'};
   try{const id='s'+city.serial,g=placeColonyStructure(v.grid,{instanceId:id,profileId,kit,gx,gz}),cost=v.grid.civilCredits-g.civilCredits;spent.credits+=cost;city.grid={...g,structures:g.structures.map(b=>({...b,enabled:true}))};city.works[id]={from:day,days:buildDays(p)};city.serial++;return {ok:true,id,cost,days:buildDays(p)};}
   catch(e){const t=e.message;return {ok:false,reason:/tier/.test(t)?'tier':/credits/.test(t)?'funds':/occupied/.test(t)?'occupied':'invalid'};}
  },
  demolish(id){if(!city)return {ok:false};const b=city.grid.structures.find(q=>q.instanceId===id);if(!b)return {ok:false};const pr=cityView().progress[id],refund=Math.round(getStructureProfile(b.profileId).costCredits*(pr<1?.8:.35));city.grid={...city.grid,structures:city.grid.structures.filter(q=>q!==b)};delete city.works[id];city.damaged=city.damaged.filter(q=>q!==id);spent.credits-=refund;return {ok:true,refund};},
  repair(id){if(!city?.damaged.includes(id))return {ok:false};const b=city.grid.structures.find(q=>q.instanceId===id),cost=Math.round(getStructureProfile(b.profileId).costCredits*.25);if(!pay(cost,'credits'))return {ok:false,reason:'funds'};city.damaged=city.damaged.filter(q=>q!==id);return {ok:true,cost};},
  save(){return {version:1,profile:{...profile},day,location,fuel,xp,armor,turretKit,op,active,spent:{...spent},stats:{...stats},injured:{...injured},tasks:[...tasks],done:[...done],flags:{...flags},log:structuredClone(log),squad:[...squad],wardrobe:{...wardrobe},rack:[...unloaded],city:structuredClone(city),
   campaign:campaign.checkpoint(),board:board.checkpoint(),war:war.checkpoint(),incidents:incidents.checkpoint(),population:population.checkpoint(),medical:career.medical.checkpoint(),arsenal:career.arsenal.checkpoint(),hub:hub.checkpoint(),avp:avp.checkpoint()};}
 };
 return career;
}
// Storage: three slots under the game's own prefix; the 2D game's keys are never opened.
export const saveCareer=(storage,slot,career)=>{if(!SAVE_SLOTS.includes(slot))throw Error('Invalid slot');storage.setItem(CAREER_KEY+slot,JSON.stringify(career.save()));};
export function loadCareer(storage,slot){if(!SAVE_SLOTS.includes(slot))throw Error('Invalid slot');const raw=storage.getItem(CAREER_KEY+slot);if(!raw)return null;return createCareer({},JSON.parse(raw));}
export function listCareers(storage){return SAVE_SLOTS.map(slot=>{try{const c=loadCareer(storage,slot);if(!c)return {slot,empty:true};const s=c.state;return {slot,empty:false,name:c.profile.name,day:Math.floor(s.day),rankFr:s.rankFr,rankEn:s.rankEn,completed:s.completed};}catch{return {slot,empty:false,damaged:true};}});}
