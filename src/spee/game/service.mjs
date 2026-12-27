// V194 — Service life around the missions: speciality, recruits, decorations, ship condition, factions, trade,
// generated contracts, encounters in transit and the field codex. Pure data and pure functions; the career owns the state.
import {rng} from './site.mjs';
import {WORLDS,composeMission} from './catalog.mjs';
const f=Object.freeze,clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),pick=(r,l)=>l[Math.floor(r()*l.length)];

// --- Speciality: each one changes how a mission is played, never what can be finished. ---
export const SPECIALTIES=f({
 rifleman:{fr:'Fusilier',en:'Rifleman',dFr:'Tir plus groupé, deux grenades de plus.',dEn:'Tighter fire, two more grenades.',perks:f({spread:.8,grenades:2})},
 leader:{fr:'Chef d\'escouade',en:'Squad leader',dFr:'L\'escouade tire mieux et tient mieux la pression.',dEn:'The squad shoots better and holds up under pressure.',perks:f({mateAim:.12,mateStress:.5})},
 smartgunner:{fr:'Tireur M56',en:'Smartgunner',dFr:'Le harnais ne ralentit plus, le M56 accroche plus large.',dEn:'The harness no longer slows you, the M56 locks wider.',perks:f({smart:1,carry:.12})},
 medic:{fr:'Infirmier',en:'Corpsman',dFr:'Cinq pansements plus efficaces, blessés relevés deux fois plus vite.',dEn:'Five stronger dressings, wounded back up twice as fast.',perks:f({medkits:5,heal:20,revive:2})},
 technician:{fr:'Technicien',en:'Technician',dFr:'Soude, coupe et répare plus vite. Descend avec une tourelle.',dEn:'Welds, cuts and repairs faster. Goes down with a sentry gun.',perks:f({work:1.6,turrets:1})},
 pilot:{fr:'Pilote',en:'Pilot',dFr:'Le M577 encaisse davantage et le VESTA-6 s\'use moins.',dEn:'The M577 takes more punishment and VESTA-6 wears slower.',perks:f({vehicle:1.5,wear:.6})},
 scout:{fr:'Éclaireur',en:'Scout',dFr:'Pas plus légers, détecteur plus lointain.',dEn:'Lighter steps, longer tracker reach.',perks:f({noise:.6,tracker:14})},
 synthetic:{fr:'Synthétique',en:'Synthetic',dFr:'Ni air ni combinaison à surveiller, et les parasites l\'ignorent. Se répare mal sur le terrain.',dEn:'No air or suit to watch, and parasites ignore it. Hard to patch up in the field.',perks:f({airless:1,immune:1,heal:-20}),fixed:true}
});
export const perksOf=id=>SPECIALTIES[id]?.perks??SPECIALTIES.rifleman.perks;

// --- Recruits: named crew are only wounded; the men and women who fill the ranks can die. ---
const NAMES=['Varga','Santos','Haddad','Moreau','Tanaka','Kovacs','Reyes','Petrov','Brandt','Osei','Lindgren','Castellan','Duarte','Ferro','Nakata','Sorel','Whitlock','Adeyemi','Bekker','Ruiz','Halloran','Iversen','Costa','Mbeki'];
export const RECRUIT_CLASSES=f(['rifleman','medic','technician','scout','smartgunner']);
export const RECRUIT_PLACES=4,REPLACEMENT_DAYS=9;
export function makeRecruit(seed,serial){const r=rng(`recruit:${seed}:${serial}`);return {id:'rec'+serial,name:NAMES[(Math.floor(r()*NAMES.length)+serial)%NAMES.length],cls:RECRUIT_CLASSES[(serial+Math.floor(r()*2))%RECRUIT_CLASSES.length],skin:Math.floor(r()*5),hair:Math.floor(r()*6),missions:0};}
// Fatigue comes from missions, stress from what was seen there; rest removes both.
export const freshCondition=()=>({stress:0,fatigue:0,xp:0});
export function mateStats(cond,cls,perks={}){const c=cond??freshCondition(),k=1-c.stress*(perks.mateStress??1)/320-c.fatigue/380;return {aim:clamp((.54+Math.min(.14,c.xp*.012)+(perks.mateAim??0))*k,.2,.85),hp:Math.round((cls==='smartgunner'?150:130)*(1-c.fatigue/500)),work:cls==='technician'?1.7:1,medic:cls==='medic'};}

// --- Decorations: awarded once, from the service record alone. ---
const D=(id,fr,en,wFr,wEn,test)=>f({id,fr,en,whyFr:wFr,whyEn:wEn,test});
export const DECORATIONS=f([
 D('campaign','Ruban de la Marche','March ribbon','Première opération menée à terme.','First operation brought to its end.',s=>s.missions>s.failed),
 D('wounds','Insigne des blessés','Wound badge','Rentré vivant avec moins d\'un quart de ses forces.','Came back alive on less than a quarter of their strength.',s=>s.closeCall>0),
 D('rescue','Médaille de sauvetage','Rescue medal','Vingt-cinq civils ramenés.','Twenty-five civilians brought home.',s=>s.civiliansSaved>=25),
 D('clean','Tous présents','All present','Dix missions sans un seul équipier à terre.','Ten missions without one squad member down.',s=>s.clean>=10),
 D('hive','Croix de la ruche','Hive cross','Trois nids détruits ou nettoyés.','Three nests destroyed or cleared.',s=>s.hives>=3),
 D('marksman','Tireur d\'élite','Marksman','Quatre-vingts pour cent de précision sur cinq cents tirs.','Eighty per cent accuracy over five hundred rounds.',s=>s.shots>=500&&s.hits/s.shots>=.8),
 D('survey','Mérite cartographique','Survey merit','Douze relevés de terrain complets.','Twelve complete field surveys.',s=>s.surveys>=12),
 D('conduct','Bonne conduite','Good conduct','Cent jours de service, conduite irréprochable.','A hundred days of service, spotless conduct.',s=>s.day>=100&&s.conduct>=90),
 D('memory','Devoir de mémoire','Duty to remember','Huit lieux de mémoire parcourus.','Eight places of record walked.',s=>s.homage>=8),
 D('ophir','Étoile d\'Ophir','Star of Ophir','La charte a été signée.','The charter has been signed.',s=>s.chapters>=12)
]);

// --- VESTA-6: five systems that wear, break and are repaired. ---
export const SHIP_SYSTEMS=f({hull:['Coque','Hull'],reactor:['Réacteur','Reactor'],engines:['Propulsion','Engines'],life:['Support vital','Life support'],sensors:['Capteurs','Sensors']});
export const freshShip=()=>({hull:100,reactor:100,engines:100,life:100,sensors:100});
export const readShip=raw=>{const s=freshShip();for(const k in s)if(Number.isFinite(raw?.[k]))s[k]=clamp(raw[k]);return s;};
export const repairCost=value=>Math.ceil((100-value)*.9);
export const travelPenalty=ship=>({days:ship.engines<35?1.6:ship.engines<60?1.25:1,fuel:ship.reactor<35?1.4:ship.reactor<60?1.15:1});
export function wearShip(ship,{jump=0,hit=0,system=null,wear=1},key){const r=rng('wear'+key),s={...ship};if(jump){s.engines=clamp(s.engines-jump*.9*wear);s.reactor=clamp(s.reactor-jump*.5*wear);s.life=clamp(s.life-jump*.35*wear);s.sensors=clamp(s.sensors-jump*.3*wear);}
 if(hit){s.hull=clamp(s.hull-hit);const k=system??pick(r,['reactor','engines','life','sensors']);s[k]=clamp(s[k]-hit*.8);}return s;}

// --- Factions: standing opens contracts and prices, or closes a port. ---
export const FACTIONS=f({uscm:['USCM / United Americas','USCM / United Americas'],weyland_yutani:['Weyland-Yutani','Weyland-Yutani'],seegson:['Seegson','Seegson'],upp:['Union des peuples progressistes','Union of Progressive Peoples'],colonists:['Colons et marshals','Colonists and marshals']});
export const freshStanding=()=>({uscm:20,weyland_yutani:0,seegson:0,upp:-10,colonists:5});
export const readStanding=raw=>{const s=freshStanding();for(const k in s)if(Number.isFinite(raw?.[k]))s[k]=clamp(raw[k],-100,100);return s;};
export const EMBARGO=-40;
export const standingLabel=v=>v<=EMBARGO?['Embargo','Embargo']:v<-10?['Méfiance','Wary']:v<20?['Neutre','Neutral']:v<55?['Favorable','Friendly']:['Allié','Allied'];
export const WORLD_OWNER=f({'OR-11':'uscm','OR-12':'weyland_yutani','OR-14':'colonists','OR-17':'seegson','OR-22':'uscm','OR-27':'weyland_yutani','OR-29':'colonists','OR-31':'upp','OR-36':'weyland_yutani','OR-38':'seegson','OR-41':'colonists'});
const CHOICE_STANDING=f({rescue_survivors:{colonists:8,weyland_yutani:-6},secure_wy_data:{weyland_yutani:10,colonists:-8},purge:{uscm:5,weyland_yutani:-8},sample:{weyland_yutani:9,uscm:-4},civilian_evac_then_purge:{colonists:12,uscm:4},orbital_purge:{uscm:4,colonists:-14},colonist_rights:{colonists:12,weyland_yutani:-8},wy_quotas:{weyland_yutani:12,colonists:-12},independent_charter:{colonists:20,weyland_yutani:-15},uscm_protectorate:{uscm:20,upp:-8},wy_concession:{weyland_yutani:25,colonists:-20},protect_crew:{weyland_yutani:-5},obey_wy:{weyland_yutani:6}});
export function standingAfter(standing,mission,result){
 const s={...standing},add=(k,v)=>{s[k]=clamp(s[k]+v,-100,100);};if(!result.ok){if(mission.faction)add(mission.faction,-4);return s;}
 add('uscm',2);if(mission.faction)add(mission.faction,mission.kind==='faction'?18:9);if(mission.against)add(mission.against,-6);
 if(result.civiliansSaved)add('colonists',Math.min(6,result.civiliansSaved));if(result.civiliansLost)add('colonists',-2*result.civiliansLost);
 for(const v of Object.values(result.choices??{}))for(const [k,n] of Object.entries(CHOICE_STANDING[v]??{}))add(k,n);
 if(mission.kind==='faction'&&Object.values(result.choices??{})[0]==='audit')add(mission.faction,-9);
 return s;
}

// --- Trade: what one world has too much of, another lacks. Forty units of hold. ---
export const GOODS=f({ore:['Minerai','Ore',12],alloy:['Alliages','Alloys',26],parts:['Pièces','Parts',44],water:['Eau','Water',9],food:['Vivres','Food',15],medical:['Fournitures médicales','Medical supplies',58]});
export const HOLD_UNITS=40;
const SCALE=f({SOL:{ore:1.6,alloy:1.4,parts:.75,water:1.3,food:.85,medical:.8},'OR-11':{parts:.95,food:1.1,ore:1.15},'OR-12':{food:1.35,water:1.2,medical:1.25},'OR-14':{ore:.6,water:1.4,food:1.3},'OR-17':{ore:.65,alloy:.75,water:1.5,medical:1.2},'OR-22':{parts:.8,food:1.25,alloy:1.1},'OR-27':{medical:.7,parts:1.2,water:1.1},'OR-29':{water:.5,food:.65,parts:1.35},'OR-31':{medical:1.4,alloy:1.3,parts:1.25},'OR-36':{food:1.4,medical:1.3,alloy:1.2},'OR-38':{water:.8,alloy:.9,food:1.45},'OR-41':{food:.8,parts:1.4,medical:1.35,alloy:1.25}});
// On the quay nobody pays the lighter: a little less to buy, a little more to sell. Never a profit on the spot.
export function market(worldId,day,standing,seed=0,quay=false,front=null){
 const owner=front?.owner??(worldId==='SOL'?'weyland_yutani':WORLD_OWNER[worldId]),v=standing[owner]??0,embargo=v<=EMBARGO,week=Math.floor(day/4);
 return {owner,embargo,goods:Object.fromEntries(Object.entries(GOODS).map(([id,[, ,base]])=>{const k=(SCALE[worldId]?.[id]??1)*(.88+rng(`price:${seed}:${worldId}:${id}:${week}`)()*.24)*(front?.k?.[id]??1);const buy=Math.max(2,Math.round(base*k*(1.08-v*.0012)*(quay?.94:1)));return [id,{buy,sell:Math.max(1,Math.min(buy-1,Math.round(base*k*(.9+v*.0012)*(quay?1.05:1))))}];}))};
}

// --- Contracts: a board of generated work that changes every five days. ---
const o=(type,id,fr,en,x={})=>({id,stage:id,last:true,type,fr,en,...x});
const NIGHT=f(['OR-14','OR-27','OR-31']);
const ground=w=>NIGHT.includes(w)?'station':'surface';
const T=f({
 sweep:{by:['uscm','colonists'],env:w=>NIGHT.includes(w)?'station':'colony',fr:'Nettoyage',en:'Sweep',bFr:'Des pilleurs se sont installés et rançonnent les convois.',bEn:'Looters have settled in and are taxing the convoys.',
  make:(r,n)=>[{pirate:2+n},{},[o('scan','ct_trace','Relever les traces de passage','Record the signs of passage'),o('clear','ct_sweep','Déloger les pilleurs','Drive the looters out',{enemy:'pirate',count:3+n}),o('take','ct_ledger','Saisir leur registre','Seize their ledger')]]},
 nest:{by:['uscm','weyland_yutani'],env:()=>'hive',fr:'Nid',en:'Nest',bFr:'Des capteurs relèvent de la chaleur là où il ne devrait plus y en avoir.',bEn:'Sensors read heat where there should be none left.',
  make:(r,n)=>[{drone:3+n,facehugger:2},{},[o('scan','ct_resin','Analyser la résine','Scan the resin'),o('clear','ct_nest','Nettoyer la chambre','Clear the chamber',{enemy:n>2?'warrior':'drone',count:3+n}),o('weld','ct_seal','Souder l\'accès','Weld the access shut')]]},
 rescue:{by:['colonists','uscm'],env:w=>NIGHT.includes(w)?'ship':'colony',fr:'Appel de détresse',en:'Distress call',bFr:'Un groupe s\'est enfermé et attend. Sa balise faiblit.',bEn:'A group has locked itself in and is waiting. Its beacon is fading.',
  make:(r,n)=>[{drone:2+n},{civilians:3+Math.floor(r()*3)},[o('use','ct_beacon','Trouver l\'origine de l\'appel','Find where the call comes from'),o('escort','ct_escort','Ramener le groupe','Bring the group back')]]},
 salvage:{by:['colonists','seegson'],env:()=>'ship',fr:'Récupération',en:'Salvage',bFr:'Une épave sans gravité, une cargaison encore bonne.',bEn:'A wreck without gravity, a cargo still good.',
  make:(r,n)=>[r()<.5?{drone:1+n}:{},{zeroG:true,decks:3},[o('use','ct_lock','Rouvrir le sas de service','Reopen the service airlock'),o('take','ct_cargo','Prendre la cargaison scellée','Take the sealed cargo'),o('take','ct_rec','Prendre l\'enregistreur','Take the recorder')]]},
 repair:{by:['seegson','colonists','upp'],env:ground,fr:'Remise en route',en:'Restart',bFr:'Une installation isolée s\'est arrêtée. Il faut la relancer et la tenir.',bEn:'A remote plant has stopped. Restart it and hold it.',
  make:(r,n)=>[{pirate:2},{},[o('use','ct_power','Rétablir l\'alimentation','Restore the power'),o('weld','ct_line','Souder la conduite','Weld the line'),o('hold','ct_spin','Tenir pendant la montée en charge','Hold while the load builds',{seconds:35+n*4,enemy:r()<.5?'pirate':'drone',wave:1+Math.floor(n/2)})]]},
 rogue:{by:['seegson'],against:null,env:()=>'station',fr:'Rappel de série',en:'Recall',bFr:'Une série de Working Joe n\'obéit plus à personne.',bEn:'A batch of Working Joes no longer answers to anyone.',
  make:(r,n)=>[{joe:3+n},{},[o('scan','ct_serial','Relever les numéros de série','Record the serial numbers'),o('clear','ct_joe','Neutraliser la série','Neutralise the batch',{enemy:'joe',count:2+n}),o('use','ct_node','Couper leur nœud de gestion','Cut their management node')]]},
 seizure:{by:['weyland_yutani'],against:'colonists',env:()=>'station',fr:'Saisie',en:'Seizure',bFr:'La Compagnie veut ses échantillons. Elle paie bien et n\'explique rien.',bEn:'The Company wants its samples. It pays well and explains nothing.',
  make:(r,n)=>[{pirate:2+n,facehugger:1},{},[o('take','ct_case','Reprendre la mallette','Recover the case'),o('choice','ct_open','La mallette est tiède','The case is warm',{options:[['deliver','La livrer fermée','Deliver it closed'],['burn','La brûler','Burn it']]})]]},
 patrol:{by:['uscm','colonists','upp'],env:ground,free:true,fr:'Patrouille libre',en:'Free patrol',bFr:'Aucun ordre précis : relevez ce que vous trouvez et rentrez quand vous voulez.',bEn:'No set orders: survey what you find and come home when you like.',
  make:(r,n,w)=>[r()<.6?{[r()<.5?'pirate':'drone']:1+Math.floor(n/2)}:{},ground(w)==='surface'?{vehicle:true,free:true}:{free:true},[['Sonder le sous-sol','Sound the subsoil'],['Relever l\'atmosphère','Sample the atmosphere'],['Cartographier la structure','Map the structure'],['Prélever une roche','Take a rock sample'],['Poser une balise','Set a beacon']].map(([fr,en],i)=>o(i%2?'use':'scan','ct_survey'+(i+1),fr,en))]}
});
export const CONTRACT_KINDS=f(Object.keys(T));
export const BOARD_DAYS=5,BOARD_SIZE=5;
export function contractMission(spec){
 const t=T[spec?.type];if(!t||!WORLDS[spec.worldId]||!Number.isSafeInteger(spec.seed))throw Error('Unknown contract');
 const r=rng('contract'+spec.seed),n=clamp(spec.tier??1,0,4),[threat,opt,objectives]=t.make(r,n,spec.worldId),w=WORLDS[spec.worldId],faction=t.by[Math.floor(r()*t.by.length)];
 return composeMission(`contract:${spec.type}:${spec.worldId}:${spec.seed}`,'contract',spec.worldId,objectives,[`${t.fr} — ${w.fr.split(',')[0]}`,`${t.en} — ${w.en.split(',')[0]}`,t.bFr,t.bEn,t.env(spec.worldId),threat,opt],
  {after:0,reward:Math.round((90+n*38+objectives.length*12)*(t.free?.8:1)),currency:faction==='uscm'?'uscm_req':'civil_credits',faction,...(t.against?{against:t.against}:{}),spec:f({...spec})});
}
export function contractBoard({seed,day,chapters,standing,location}){
 const page=Math.floor(day/BOARD_DAYS),r=rng(`board:${seed}:${page}`),list=[],worlds=Object.keys(WORLDS),reach=worlds.slice(0,Math.min(worlds.length,3+chapters)),tier=Math.min(4,Math.floor(chapters/3));
 for(let i=0,g=0;list.length<BOARD_SIZE&&g<40;g++){
  const type=i===0?'patrol':pick(r,CONTRACT_KINDS),worldId=i<2?location:pick(r,reach),s=Math.floor(r()*1e6);let m;m=contractMission({type,worldId:reach.includes(worldId)||worldId===location?worldId:'OR-11',seed:s,tier});
  if((standing[m.faction]??0)<=EMBARGO||list.some(q=>q.spec.type===type&&q.worldId===m.worldId))continue;list.push(m);i++;
 }
 return list;
}

// --- Encounters met between two systems. ---
const E=(id,fr,en,bFr,bEn,options)=>f({id,fr,en,bFr,bEn,options});
export const ENCOUNTERS=f([
 E('derelict','Écho au radar','Radar echo','Un cargo dérive sans feux. Aucun nom sur la coque.','A freighter drifts without lights. No name on the hull.',[['board','L\'aborder','Board it'],['log','Signaler sa position','Report its position']]),
 E('raiders','Des pilleurs à l\'approche','Raiders closing in','Deux vedettes accrochent votre route et ne répondent pas.','Two launches lock on to your course and do not answer.',[['repel','Les recevoir à bord','Meet them on board'],['burn','Pousser les moteurs','Push the engines']]),
 E('distress','Appel sur la fréquence de garde','Call on the guard frequency','Une navette de colons n\'a plus d\'air pour douze heures.','A colonists\' shuttle has less than twelve hours of air.',[['help','Se dérouter','Divert'],['relay','Relayer l\'appel','Relay the call']]),
 E('flare','Éruption stellaire','Stellar flare','Le vent de particules arrive dans quatre minutes.','The particle wind arrives in four minutes.',[['shelter','Couper et s\'abriter','Shut down and shelter'],['push','Maintenir le cap','Hold the course']])
]);
export const encounterById=id=>ENCOUNTERS.find(e=>e.id===id)??null;
export function rollEncounter(key,{chapters=1,sensors=100}={}){const r=rng('meet'+key);if(chapters<1||r()>(sensors<50?.42:.32))return null;return pick(r,ENCOUNTERS).id;}
export function encounterMission(kind,worldId,seed){
 if(kind==='derelict'){const hive=rng('derelict'+seed)()<.55;return composeMission(`encounter:derelict:${worldId}:${seed}`,'encounter',worldId,[o('use','en_lock','Forcer le sas','Force the airlock'),o('take','en_log','Lire le journal de bord','Take the ship\'s log'),o('use','en_fuel','Pomper le carburant restant','Pump the remaining fuel')],
  ['Le cargo sans nom','The nameless freighter','Personne ne répond, mais la ventilation tourne.','Nobody answers, yet the ventilation is running.','ship',hive?{drone:3,facehugger:2}:{joe:2},{decks:3}],{after:0,reward:120,currency:'civil_credits',fuel:18});}
 if(kind==='raiders')return composeMission(`encounter:raiders:${worldId}:${seed}`,'encounter',worldId,[o('hold','en_deck','Tenir le pont d\'accostage','Hold the docking deck',{seconds:40,enemy:'pirate',wave:3}),o('clear','en_last','Reprendre la coursive','Take back the corridor',{enemy:'pirate',count:4})],
  ['Abordage du VESTA-6','VESTA-6 boarded','Ils ont percé le pont C. Personne d\'autre que vous n\'est armé.','They have breached deck C. Nobody but you is armed.','ship',{pirate:3},{}],{after:0,reward:140,currency:'uscm_req'});
 throw Error('Unknown encounter');
}

// --- Codex: what a marine of 2183 can know, opened by what they have met. Sources in docs/spee/SPEE_USCM_V194_SERVICE.md ---
const X=(id,fr,en,tFr,tEn,when)=>f({id,fr,en,tFr,tEn,when});
const has=k=>c=>(c.seen[k]??0)>0;
export const CODEX=f([
 X('tracker','Détecteur M314','M314 motion tracker','Il voit ce qui bouge, pas ce qui vit. Une chose immobile n\'existe pas pour lui.','It sees what moves, not what lives. A thing standing still does not exist to it.',()=>true),
 X('pulse','Fusil M41A','M41A pulse rifle','Dix millimètres sans étui, compteur près de la poignée, lance-grenades de trente millimètres sous le canon.','Ten-millimetre caseless, a counter by the grip, a thirty-millimetre launcher under the barrel.',()=>true),
 X('vesta','VESTA-6','VESTA-6','Quatre ponts, une navette, un équipage plus petit que ses couchettes.','Four decks, one dropship, a crew smaller than its bunks.',()=>true),
 X('hypersleep','Hypersommeil','Hypersleep','On ne vieillit pas, on ne rêve pas, et on se réveille malade.','You don\'t age, you don\'t dream, and you wake up sick.',()=>true),
 X('drone','Xénomorphe, ouvrier','Xenomorph, drone','Il bâtit, il emporte, il attend. Celui qui recule vous mène aux autres.','It builds, it carries, it waits. The one that backs away is leading you to the others.',has('drone')),
 X('warrior','Xénomorphe, guerrier','Xenomorph, warrior','Tête striée, assaut en nombre. Ne tirez jamais au-dessus de quelqu\'un.','Ridged head, attacks in numbers. Never shoot above someone.',has('warrior')),
 X('runner','Xénomorphe, coureur','Xenomorph, runner','Né d\'un animal. Quatre appuis, plafond compris.','Born from an animal. Four points of contact, ceiling included.',has('runner')),
 X('praetorian','Prétorien','Praetorian','La garde de la reine. Le M41A l\'agace.','The queen\'s guard. The M41A annoys it.',has('praetorian')),
 X('queen','La reine','The queen','Elle pond, elle comprend, elle marchande. Ne lui parlez pas d\'armes devant ses œufs.','She lays, she understands, she bargains. Do not show her weapons in front of her eggs.',has('queen')),
 X('facehugger','Le parasite','The parasite','Huit doigts et une queue. L\'arracher endormi tue l\'hôte ; l\'arracher à temps sauve.','Eight fingers and a tail. Removing it once it has settled kills the host; tearing it off in time saves one.',has('facehugger')),
 X('egg','L\'œuf','The egg','Il s\'ouvre quand on s\'approche. Il attend aussi longtemps qu\'il faut.','It opens when you come near. It waits as long as it takes.',has('egg')),
 X('chestburster','L\'éclosion','The birth','Quelques heures, parfois moins. Le rescapé dit qu\'il a faim, puis qu\'il a mal.','A few hours, sometimes less. The survivor says they are hungry, then that it hurts.',has('chestburster')),
 X('acid','Le sang','The blood','Un acide moléculaire : il traverse deux ponts avant de perdre son mordant.','A molecular acid: it eats through two decks before it loses its bite.',c=>(c.seen.drone??0)+(c.seen.warrior??0)>=3),
 X('hive','La ruche','The hive','Chaleur, humidité, résine. Les disparus sont dans les murs.','Heat, damp, resin. The missing are in the walls.',c=>c.hives>0),
 X('joe','Working Joe','Working Joe','Seegson ne cherche pas à leur donner un visage. Ils préviennent toujours avant.','Seegson makes no attempt at a face. They always warn you first.',has('joe')),
 X('merc','Agents privés','Private contractors','Pas d\'insigne, du matériel neuf, et des consignes qui parlent d\'échantillons.','No insignia, new kit, and orders that speak of samples.',has('merc')),
 X('wy','Weyland-Yutani','Weyland-Yutani','Née de la fusion de deux compagnies, elle possède l\'air de colonies qu\'elle n\'a jamais visitées.','Born of two merged companies, it owns the air of colonies it has never visited.',c=>c.chapters>=2),
 X('seegson','Seegson','Seegson','L\'autre fournisseur. Moins cher, et on voit pourquoi.','The other supplier. Cheaper, and it shows.',c=>c.chapters>=4),
 X('upp','UPP','UPP','L\'Union des peuples progressistes tient l\'autre côté du couloir. Ses Marines ont les mêmes cauchemars.','The Union of Progressive Peoples holds the other side of the corridor. Its marines have the same nightmares.',c=>c.chapters>=7),
 X('icc','ICC','ICC','La Commission du commerce interstellaire tient la quarantaine et les licences. Elle lit les rapports, avec du retard.','The Interstellar Commerce Commission runs quarantine and licences. It reads the reports, late.',c=>c.chapters>=6),
 X('hadley','LV-426','LV-426','Hadley\'s Hope, cent cinquante-huit personnes. Le processeur a sauté en 2179.','Hadley\'s Hope, one hundred and fifty-eight people. The processor went up in 2179.',c=>c.done.some(d=>d.includes('hadley'))),
 X('nostromo','USCSS Nostromo','USCSS Nostromo','Un remorqueur, sept personnes, un ordre spécial.','A tug, seven people, one special order.',c=>c.done.includes('archive-nostromo')),
 X('engineers','Les bâtisseurs','The builders','Leurs vaisseaux ont la forme d\'un os. Leurs urnes sont encore pleines.','Their ships are shaped like a bone. Their urns are still full.',c=>c.done.some(d=>/lv.?223|lv.?426|E02|E15/.test(d))),
 X('ophir','La Marche d\'Ophir','The March of Ophir','Onze mondes et une route. Celui qui tient la route tient l\'air.','Eleven worlds and one road. Whoever holds the road holds the air.',c=>c.chapters>=5)
]);
export const codexOpen=ctx=>CODEX.filter(e=>e.when(ctx)).map(e=>e.id);
