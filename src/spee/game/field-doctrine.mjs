// #102. Local balance for Ophir. These are separate rulesets from the eight
// V194 service specialities, wardrobe roles, and the isolated history files.
import {KITS} from '../core/squad.mjs';
export const KIT_REVISION=1,SECTION_REVISION=1;
// Historical records, exercises and limited-issue weapons have no return
// path to the ship's armoury. Never spend the programme on a loan.
export const dutyKit=m=>!!m&&!m.avp&&!m.unarmed&&!m.weapons&&!m.homageSite&&!m.archiveIsolated&&
 !['training','archive'].includes(m.kind);
export const COMMAND=Object.freeze({capacity:3,seconds:18,leaderSeconds:13});
const f=Object.freeze;
const kit=(id,fr,en,action,detail,seconds,reload,cell,cost,boost)=>
 f({id,fr,en,action:f(action),detail:f(detail),seconds,reload,cell,cost,boost:f(boost)});
const profiles=[
 kit('gunner','Fusilier','Gunner',['Feu coordonné','Linked fire'],
  ['Groupez vos tirs et ceux des camarades reliés à moins de 9 m.','Tighten your fire and that of linked Marines within 9 m.'],
  8,30,'m314',4,['Dispersion réduite de 45 % au lieu de 30 %.','45% less spread instead of 30%.']),
 kit('demolisher','Démolisseur','Demolisher',['Hausse de tir','Launch sight'],
  ['Compensez la chute des grenades en visant le point voulu. Tirez avec le lanceur.','Aim at a point to correct grenade drop. Fire the launcher yourself.'],
  12,24,'torch',4,['Mesure à 72 m au lieu de 45 m.','Range finding to 72 m instead of 45 m.']),
 kit('technician','Technicien','Technician',['Torche couplée','Coupled torch'],
  ['Soudez et découpez plus vite. Le chalumeau consomme toujours du gaz.','Weld and cut faster. The torch still burns fuel.'],
  16,32,'torch',5,['Vitesse de soudure +80 % au lieu de +50 %.','Welding speed +80% instead of +50%.']),
 kit('doc','Médecin','Doc',['Pansement compressif','Pressure dressing'],
  ['Soignez un camarade conscient à moins de 2 m. Une trousse.','Treat a conscious Marine within 2 m. Uses one kit.'],
  0,26,null,1,['Traite 45 points de lésion au lieu de 28.','Treats 45 wound points instead of 28.']),
 kit('recon','Reconnaissance','Recon',['Écoute longue','Long sweep'],
  ['Augmentez la portée du M314. Les échos restent anonymes.','Extend M314 range. Contacts stay anonymous.'],
  14,34,'m314',8,['Portée +24 m au lieu de +16 m.','Range +24 m instead of +16 m.']),
 kit('phalanx','Phalange','Phalanx',['Mur mobile','Shield wall'],
  ['Avec une arme courte, visez pour lever l’écran fabriqué à l’atelier. Il couvre aussi les camarades dans votre dos.','With a sidearm, aim to raise the workshop shield. It also covers Marines directly behind you.'],
  10,30,'torch',6,['Couverture arrière de 3 m au lieu de 2 m.','Covers 3 m behind you instead of 2 m.']),
 kit('lancer','Lancier','Lancer',['Appui lourd','Heavy brace'],
  ['Restez en place avec une arme lourde ou de précision pour amortir le recul.','Hold still with a heavy or marksman weapon to brace against recoil.'],
  10,28,'m314',5,['Recul réduit de 70 % au lieu de 55 %.','70% less recoil instead of 55%.'])
];
export const FIELD_KITS=f(Object.fromEntries(KITS.map(id=>[id,profiles.find(k=>k.id===id)])));
const trade=(id,fr,en,action,detail,points,seconds,reload)=>
 f({id,fr,en,action:f(action),detail:f(detail),points,seconds,reload});
export const TRADES=f(Object.fromEntries([
 trade('sergeant','Sergent','Sergeant',['Tenir la ligne','Stand fast'],
  ['Réduisez la pression autour du sergent. Aucun ralliement supplémentaire.','Reduce stress buildup near the sergeant. No extra rally.'],1,12,32),
 trade('gunner','Mitrailleur','Gunner',['Barrage','Barrage'],
  ['Accélérez les rafales du M41A. Vérifiez le chargeur.','Fire faster M41A bursts. Check the magazine.'],2,8,28),
 trade('medic','Secouriste','Medic',['Secourir','First aid'],
  ['Utilisez un pansement sur la blessure la plus grave à 2 m.','Spend a dressing on the worst casualty within 2 m.'],1,0,24),
 trade('recon','Éclaireur','Recon',['Veille circulaire','All-round watch'],
  ['Relevez la distance des échos mobiles autour du Marine sur son M314.','Relay ranges of motion echoes around this Marine using their M314.'],1,12,28),
 trade('tecker','Technicien de combat','Tecker',['Travail sous tension','Hot work'],
  ['Soudez et installez une tourelle plus vite. Le gaz et le trépied restent nécessaires.','Weld and set up sentries faster. Fuel and a tripod are still required.'],1,15,32)
].map(q=>[q.id,q])));
export const GRID=f({width:3,height:2});
const part=(id,fr,en,detail,shape,rank=0)=>f({id,fr,en,detail:f(detail),shape:f(shape),rank,cost:shape.length});
export const MODULES=f([
 part('cycle','Relève','Rotation',['Délai de récupération réduit de 20 %.','Cooldown 20% shorter.'],[0,1]),
 part('duration','Maintien','Sustain',['Durée +30 %.','Duration +30%.'],[0,3]),
 part('economy','Régulateur','Regulator',['Coût électrique −2 points.','Cell cost −2 points.'],[0],1),
 part('boost','Spécialisation','Refinement',['Amélioration propre au kit.','Kit-specific improvement.'],[0,1,3],1),
 part('respite','Récupération','Recovery',['Fatigue des équipiers −5 à l’issue si le kit a servi.','Squad fatigue −5 after the mission if the kit was used.'],[0],2)
]);
export const slotLimit=rank=>2+2*rank;
export function placement(kitId,rank,grid,id,at){
 const k=FIELD_KITS[kitId],m=MODULES.find(q=>q.id===id);
 const fail=reason=>({ok:false,reason});
 if(!k||!m||!Number.isInteger(at)||at<0||at>=6)return fail('invalid');
 if(m.rank>rank)return fail('level');
 if(m.id==='duration'&&!k.seconds||m.id==='economy'&&!k.cell)return fail('incompatible');
 const others=grid.filter(q=>q.id!==id),cells=m.shape.map(n=>at+n);
 if(cells.some((n,i)=>n>=6||n%3!==at%3+m.shape[i]%3))return fail('edge');
 const used=new Set(others.flatMap(q=>MODULES.find(x=>x.id===q.id).shape.map(n=>n+q.at)));
 if(cells.some(n=>used.has(n)))return fail('overlap');
 if(used.size+m.cost>slotLimit(rank))return fail('capacity');
 return {ok:true,cells,grid:[...others,{id,at}],used:used.size+m.cost};
}
export function tune(id,grid=[]){
 const k=FIELD_KITS[id];if(!k)return null;
 const has=id=>grid.some(q=>q.id===id);
 return {...k,reload:Math.round(k.reload*(has('cycle')?.8:1)),seconds:Math.round(k.seconds*(has('duration')?1.3:1)),
  cost:k.cost-(k.cell&&has('economy')?2:0),boosted:has('boost'),respite:has('respite')};
}
