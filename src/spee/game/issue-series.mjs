// V188 work gear keeps the original preset and piece identifiers. Duty and
// expedition series below are original cuts for the two SPEE body rigs.
import {WORK_ROWS} from '../core/stores-data.mjs';

const workFeatures={
 'port-rain':{helmet:'oilskin',jacket:0x8f7a35},
 'station-technician':{rolled:false,kit:['legpouch','welder']},
 'medical-isolation':{sealed:true,helmet:'sealed',harness:true},
 refinery:{harness:true,kit:['kneepads']},
 'hadley-colonist':{jacket:0x6e5a42,tee:0xa29476},
 'wy-expedition':{harness:true},
 'crucible-salvager':{jacket:0x5a4a3a,kit:['pack','kneepads'],wear:'damaged'},
 'medical-tunic':{rolled:true,tabs:true},
 'company-office':{tabs:true},
 'extreme-cold':{jacket:0xb9bfc0,scarf:0x596877,kit:['pack']}
};
export const WORK_GEAR=WORK_ROWS.map(([id,fr,en,torso,arms,legsId,head,back,top,sleeve,legs,boots,tint])=>{
 const features=workFeatures[id.slice(7,-5)];
 if(!features)throw Error('Missing work cut '+id);
 const look={top,sleeve,legs,boots:boots??0x25231e,helmet:false,headTint:tint,...features};
 return [id,fr,en,{},look,'V188','work',{torso,arms,legs:legsId,head,back}];
});

const pressure={sealed:true,helmet:'sealed',harness:true};
const series=[
 // id, local title, source label, jacket, trousers, protection or special cut
 ['issue','Dotation du bord','Standard Issue',0x5f6552,0x424834,{armor:0x696c54,helmet:'m10'}],
 ['stock','Dotation de réserve','Standard Issue · Stock',0x6d6f5f,0x535447,{armor:0x55574b,helmet:'m10',noBells:true}],
 ['slayer','Briseur de siège','Horde Slayer',0x493e37,0x393631,{armor:0x825640,helmet:'dark',wear:'damaged'}],
 ['spec','Spécialiste','Specialist',0x596569,0x464e53,{armor:0x798684,helmet:'m10'}],
 ['spec-elite','Spécialiste élite','Specialist Elite',0x343b42,0x272c30,{armor:0x444e53,plates:0xa7a58c,helmet:'dark'}],
 ['classic','Armure classique','Classic Armor',0x657055,0x494e39,{armor:0x5b6547,helmet:'m10',rolled:true}],
 ['classic-elite','Armure classique élite','Classic Elite Armor',0x4c5145,0x30362d,{armor:0x686b55,helmet:'m10',plates:0x988361}],
 ['wy','Sécurité Weyland-Yutani','Weyland-Yutani',0x818684,0x484e52,{armor:0xb9b9ae,helmet:'m10',plates:0x8f8e7c}],
 ['wy-ops','Opérations spéciales','Weyland-Yutani Spec Ops',0x343640,0x2a2b31,{armor:0x383c44,helmet:'dark',plates:0x4a4b50}],
 ['crew','Blouson du Nostromo','Nostromo Crew Jacket',0xb7aa86,0x555e61,{jacket:0xb7aa86,helmet:'cap',tee:0x7f856e}],
 ['flight','Pilote du Nostromo','Nostromo Flightsuit',0x8a765c,0x655541,{harness:true,helmet:'flight',wings:true}],
 ['mk57','Compression Mk.57','Mk.57 Compression Suit',0xa39a80,0x686656,{...pressure,armor:0xbeb18c}],
 ['utility','Combinaison des Marines','Marine Utility Jumpsuit',0x586365,0x46534c,{rolled:true,harness:true,helmet:'cap'}],
 ['ape','APE · Mk.3','APEsuit Mk.3',0x56585a,0x444649,{...pressure,armor:0xb47c39,helmet:'mask'}],
 ['seegson','Maintenance Seegson','Seegson Maintenance',0x69787c,0x444c4e,{sleeve:0xc15a38,harness:true,helmet:'cap'}],
 ['expedition','Expédition Mk.2','Expedition Suit Mk. 2',0xa8a491,0x686960,{...pressure,armor:0xccc6b1,headTint:0x7e8984}],
 ['pala','Blouse de Pala','Pala Lab Coat',0xe8e5d7,0x4d5155,{coat:0xd9d8cb,tee:0x979e99,helmet:false}],
 ['bronze','Prestige · bronze','Prestige Armor · Bronze',0x514b44,0x383738,{armor:0xa57549,helmet:'m10',alloy:true}],
 ['silver','Prestige · argent','Prestige Armor · Silver',0x484a50,0x34373c,{armor:0xadb4b5,helmet:'m10',alloy:true}],
 ['gold','Prestige · or','Prestige Armor · Gold',0x3e4649,0x30353b,{armor:0xbd9750,helmet:'m10',alloy:true}]
];
const loadouts=[
 ['demolisher','Démolition','Demolisher',['tanks','legpouch']],
 ['doc','Médecin','Doc',['medpack','medpackMark','medbag']],
 ['gunner','Fusilier','Gunner',['bandolier','holster']],
 ['lancer','Lancier','Lancer',['scabbard','knife']],
 ['phalanx','Phalange','Phalanx',['satchel','kneepads']],
 ['recon','Reconnaissance','Recon',['binos','pack']],
 ['tech','Technicien','Technician',['radio','welder']]
];
export const CLASS_GEAR=series.flatMap(([model,fr,en,top,legs,details],i)=>loadouts.map(([role,rFr,rEn,kit])=>{
 const look={top,legs,kit,...details};
 return ['duty-'+model+'-'+role,fr+' · '+rFr,en+' · '+rEn,{rank:i<5?1:i<10?2:i<15?3:i<17?4:i-13},look,'AFE','duty',{model,role}];
}));
const extras=[
 ['lethe','Reconnaissance de Lethe','Black Camo Armor Set','Dark Descent',{top:'camo',legs:'camo',camo:'night',armor:0x211f20,helmet:'m10',kit:['binos','legpouch']}],
 ['hive','Désinfestation','Hive Exterminator','AFE 2',{top:0x777e81,legs:0x545e68,bare:true,harness:true,kit:['bandolier']}],
 ['pest','Intervention antiparasite','Mondo Pest','AFE 2',{top:0x8b6432,legs:0x4e5252,rolled:true,helmet:'cap',kit:['tanks','welder']}],
 ['star','Quai de Jackson’s Star','Jackson’s Star','AFE 2',{top:0x898c79,legs:0x525358,tee:0x898c79,jacket:0x79332a,boots:0xe9e9dc}]
];
export const SPECIAL_GEAR=extras.map(([name,fr,en,origin,look])=>['campaign-'+name,fr,en,{chapter:3},{helmet:false,...look},origin,'campaign']);

// Personal protection is cosmetic here. Only the issued kit's named HMS,
// shoulder light, etc. activate a perk.
const head=[
 ['comms','M10 radio','Headset Helmet','m10',0x535846,'headset'],
 ['ballistic','Casque balistique','Ballistic Helmet','dark',0x373c37],
 ['sulaco','Casquette vintage du Sulaco','Vintage Sulaco Cap','cap',0x445661],
 ['wy-field','Casquette d’expédition','Weyland-Yutani Surface Expedition Cap','cap',0xb69b6b],
 ['wy','Casquette Weyland-Yutani','Weyland-Yutani Cap','cap',0x2d3136],
 ['eva','Casque EVA Weyland-Yutani','Weyland-Yutani EVA Helmet','sealed',0xddd8c5],
 ['ops','Casque EVA opérations spéciales','Weyland-Yutani EVA SpecOps Helmet','sealed',0x4f565c],
 ['parade','Béret de parade','Parade Dress Beret','beret',0x653630],
 ['gas','Masque à gaz','Gas Mask','mask',0x475043],
 ['durag','Foulard noué','Durag','bandana',0x544d42],
 ['mk57','Casque de compression Mk.57','Mk.57 Compression Helmet','sealed',0xcda675],
 ['bucket','Bob de brousse','Bucket Hat','boonie',0x7f7551],
 ['tactical','Casque tactique','Tactical Helmet','m10',0x39464d],
 ['ape','Casque APE Mk.3','APEsuit Mk.3 Helmet','mask',0xb27b43],
 ['skull','Masque crâne','Mask · Skull','skull',0xcac8b5],
 ['pilot','Casque de pilote','Pilot Helmet','flight',0x987848],
 ['hardened','Bandana de vétéran','Bandana','bandana',0x993c2b],
 ['shielded','Casque blindé','Shielded Helmet','dark',0x556250],
 ['shield','Casque blindé spécialiste','Specialist Shielded Helmet','dark',0x798684],
 ['shield-elite','Casque blindé élite','Specialist Shielded Helmet · Elite','dark',0x292f33],
 ['headset','Casque antibruit','Protective Headset',false,0x646050,'headset'],
 ['gaiter','Cache-cou','Gaiter Mask','gaiter',0x484f4a],
 ['beanie','Bonnet à rabats','Earflap Beanie','beanie',0x4c6164],
 ['expedition','Casque d’expédition Mk.2','Expedition Helmet Mk. 2','sealed',0xa8a491],
 ['alphatech','Casquette Alphatech','Alphatech Cap','cap',0x6a6f70],
 ['shade','Visière arrière et lunettes','Backwards Cap & Shades','backcap',0x5d5652,'aviators'],
 ['gold','Casque renforcé · or','Enhanced Helmet · Gold','dark',0xbd9750],
 ['silver','Casque renforcé · argent','Enhanced Helmet · Silver','dark',0xadb4b5],
 ['bronze','Casque renforcé · bronze','Enhanced Helmet · Bronze','dark',0xa57549],
 ['seegson','Casquette Seegson','Seegson Cap','cap',0xb15b3c],
 ['surgical','Masque chirurgical','Mask · Surgical','surgical',0x8db5a8],
 ['cover','Coiffe UACM','UACM Cover','cap',0x5e654f],
 ['wings','Casquette ailée','Endeavor Wings Cap','cap',0x33404a],
 ['festive','Bonnet de fête','Festive Hat','festive',0xa54741],
 ['straw','Chapeau de paille','Cowboy Hat · Straw','cowboy',0xcaa776],
 ['port-rain','Capuche du quai','Port oilskin hood','oilskin',0x8f7a35],
 ['medical','Visière d’isolement','Medical isolation visor','sealed',0xaab2ae]
];
const eye=[
 ['aviator','Aviateur vintage','Vintage Aviator','aviators',0x754727],
 ['anti','Lunettes antireflet','Anti-Glare Goggles','goggles',0x293d41],
 ['nvg','Vision nocturne','Night Vision Goggles','goggles',0x42795e],
 ['clear','Verres clairs de berger','Shepherd Glasses · Clear','aviators',0x839d9c],
 ['polar','Filtres polarisants BiMex','BiMex Polarised Filters','aviators',0x50516a]
];
const unlock=(i,max)=>i>=max?{}:{rank:1+Math.floor(i/9)};
export const HEAD_GEAR=head.map(([id,fr,en,helmet,tint,extra],i)=>[
 id==='medical'?'helmet-medical-isolation-v188':'cover-'+id,fr,en,{helmet,headTint:tint,bandana:tint,kit:extra?[extra]:[]},unlock(i,35)
]);
export const EYE_GEAR=eye.map(([id,fr,en,part,tint])=>['glass-'+id,fr,en,part==='goggles'?{goggles:true,lensTint:tint}:{kit:[part],lensTint:tint},{rank:1}]);
