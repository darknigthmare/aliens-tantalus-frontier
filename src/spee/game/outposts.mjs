// V196 — Fortified posts of the March of Ophir: taken zone by zone, garrisoned, defended, sometimes lost. Pure rules, no renderer.
import {composeMission,WORLDS} from './catalog.mjs';
import {rng} from './site.mjs';
const f=Object.freeze,P=(id,worldId,fr,en,holder,after,pay,bFr,bEn)=>f({id,worldId,fr,en,holder,after,pay,bFr,bEn});
export const OUTPOSTS=f([
 P('depot-6','OR-12','Dépôt 6','Depot 6','pirate',2,5,'Des pilleurs vivent derrière nos propres murs depuis l\'évacuation.','Raiders have been living behind our own walls since the evacuation.'),
 P('fort-cinabre','OR-17','Fort Cinabre','Fort Cinabre','pirate',3,7,'Trois bâtiments, un portail, et de la cendre jusqu\'aux genoux.','Three buildings, one gate, and ash up to the knees.'),
 P('relais-nord','OR-22','Relais Nord','North Relay','merc',4,9,'La Compagnie écoute toute la Marche depuis ce mât. Elle nie y être.','The Company listens to the whole March from this mast. It denies being there.'),
 P('basse-rade','OR-29','Basse-Rade','Low Roads','merc',6,10,'Le seul terrain sec de Pelagis. Tout ce qui se pose passe par là.','The only dry ground on Pelagis. Everything that lands goes through it.'),
 P('carriere-3','OR-36','Carrière 3','Quarry 3','merc',7,12,'Personne ne creuse plus. On garde seulement ce qui a été trouvé.','Nobody digs any more. They only guard what was found.')
]);
export const GARRISON_MAX=3,GARRISON_COST=60,RELIEF_DAYS=7;
const byId=id=>OUTPOSTS.find(o=>o.id===id);
const o=(type,id,fr,en,extra={})=>({type,id,stage:id,fr,en,...extra});
export function outpostMission(id,mode){
 const p=byId(id);if(!p||!['take','defend'].includes(mode))throw Error('Unknown outpost');const k=p.holder,w=WORLDS[p.worldId],place=w.fr.split(',')[0],placeEn=w.en.split(',')[0];
 return mode==='take'?composeMission(`outpost:${id}:take`,'outpost',p.worldId,[o('seize','op_mast','Prendre le mât radio','Take the radio mast',{enemy:k,count:3}),o('seize','op_depot','Prendre le dépôt','Take the depot',{enemy:k,count:4}),o('seize','op_command','Prendre le poste de commandement','Take the command post',{enemy:k,count:4}),o('hold','op_counter','Tenir contre la contre-attaque','Hold against the counter-attack',{seconds:45,enemy:k,wave:3})],
  [`Prendre ${p.fr} — ${place}`,`Take ${p.en} — ${placeEn}`,p.bFr,p.bEn,'surface',{[k]:4},{vehicle:true}],{after:p.after,reward:140+p.pay*6,currency:'uscm_req',base:id})
 :composeMission(`outpost:${id}:defend`,'outpost',p.worldId,[o('hold','op_wall','Tenir le mur sud','Hold the south wall',{seconds:40,enemy:k,wave:3}),o('seize','op_retake','Reprendre le dépôt','Retake the depot',{enemy:k,count:4}),o('clear','op_last','Repousser les derniers assaillants','Drive off the last attackers',{enemy:k,count:4})],
  [`Défendre ${p.fr} — ${place}`,`Defend ${p.en} — ${placeEn}`,'La garnison appelle. Elle tiendra quelques jours, pas une semaine.','The garrison is calling. It will hold a few days, not a week.','surface',{[k]:2},{}],{after:p.after,reward:110+p.pay*4,currency:'uscm_req',base:id});
}
export function createOutposts(saved=null){
 const posts=Object.fromEntries(OUTPOSTS.map(p=>{const s=saved?.[p.id],held=s?.owner==='uscm';return [p.id,{owner:held?'uscm':'enemy',garrison:held?Math.max(0,Math.min(GARRISON_MAX,Math.floor(s.garrison)||0)):0,attack:held&&Number.isFinite(s.attack)?s.attack:null,since:Number.isFinite(s?.since)?s.since:0}];}));
 return {
  view:()=>OUTPOSTS.map(p=>({...p,...posts[p.id]})),
  held:()=>Object.values(posts).filter(p=>p.owner==='uscm').length,
  missions(){return OUTPOSTS.flatMap(p=>posts[p.id].owner==='enemy'?[outpostMission(p.id,'take')]:posts[p.id].attack!==null?[outpostMission(p.id,'defend')]:[]);},
  reinforce(id){const p=posts[id];if(p?.owner!=='uscm')return {ok:false,reason:'not_held'};if(p.garrison>=GARRISON_MAX)return {ok:false,reason:'full'};p.garrison++;return {ok:true};},
  // One day. Held posts pay; a thin garrison draws attacks, and an attack left alone is settled without us.
  day(seed,d,active=null){let income=0;const events=[];
   for(const p of OUTPOSTS){const q=posts[p.id];if(q.owner!=='uscm')continue;const r=rng(`post:${p.id}:${seed}:${d}`);
    if(q.attack===null){income+=p.pay;if(d-q.since>4&&r()<.05-.012*q.garrison){q.attack=d+RELIEF_DAYS;events.push({kind:'attacked',post:p});}}
    else if(d>=q.attack&&active!==`outpost:${p.id}:defend`){q.attack=null;q.since=d;if(r()<.2+.22*q.garrison){q.garrison=Math.max(0,q.garrison-1);events.push({kind:'repelled',post:p});}else{q.owner='enemy';q.garrison=0;events.push({kind:'lost',post:p});}}}
   return {income,events};},
  settle(missionId,ok,d){const [,id,mode]=missionId.split(':'),q=posts[id];if(!q)return null;
   if(mode==='take'){if(ok){q.owner='uscm';q.garrison=1;q.attack=null;q.since=d;return 'taken';}return null;}
   q.attack=null;q.since=d;if(ok)return 'kept';q.owner='enemy';q.garrison=0;return 'lost';},
  checkpoint:()=>structuredClone(posts)};
}
