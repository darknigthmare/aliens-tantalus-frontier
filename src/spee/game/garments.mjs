// Issue combinations and archive-inspired cuts are worn by the current operator.
// The palette, cut and wear convey history. Equipment attributes belong to the separate kit.
import {UNIFORM_ROWS,LIVERY_ROWS} from '../core/stores-data.mjs';
const sealed={helmet:'sealed',sealed:true,harness:true},m3={helmet:'m10',camo:'olive',armor:0x5b6049,rolled:true};
const designs={
 'nostromo-crew':['Quart machine','Engine watch',0x667587,0x4d6273,{tabs:true,rolled:true}],
 'nostromo-dallas-compression':['Compression · cuivre','Copper pressure suit',0xba9162,0x9e774f,{...sealed,armor:0x77523c,kit:['pack']}],
 'nostromo-ripley-compression':['Compression · ivoire','Ivory pressure suit',0xd1c9a8,0xc0b797,{...sealed,armor:0xa67147,kit:['tanks']}],
 'ripley-bomber':['Blouson de bord','Deck bomber',0xb7a984,0x566879,{jacket:0xb7a984}],
 'hicks-combat':['Fusilier · étui dorsal','Rifleman · scabbard','camo','camo',{...m3,kit:['scabbard','padlock']}],
 'hudson-combat':['Fusilier · transmissions','Rifleman · signals','camo','camo',{...m3,armor:0x69644d,kit:['radio','welder']}],
 'vasquez-bdu':['Treillis de soutien','Support fatigues',0x464936,'camo',{camo:'olive',helmet:'bandana',bandana:0x8e3834,bare:true,harness:true}],
 'bishop-utility':['Service technique','Technical services',0x41586c,0x404f5e,{rolled:true}],
 'fury-ripley':['Détention · débardeur','Detention tank top',0x54503f,0x443928,{bare:true}],
 'fury-inmate':['Détention · manteau','Detention coat',0x655241,0x433832,{coat:0x554431,scarf:0x493a2d}],
 ripley8:['Cuir sombre','Dark leather',0x382a29,0x211c1e,{bare:true,vest:0x39211b}],
 'betty-crew':['Fret clandestin','Smuggling crew',0x755745,0x443b34,{jacket:0x715242,bandolier:true}],
 'prometheus-expedition':['Expédition · liserés or','Expedition · gold trim',0x374b63,0x28394d,{...sealed,armor:0x9c813e}],
 david8:['Service corporatif','Corporate service',0x3e5366,0x273446,{tabs:true}],
 'covenant-expedition':['Expédition · pionnier','Pioneer expedition',0x727968,0x525a4c,{...sealed,armor:0x626658,kit:['pack']}],
 walter:['Officier de quart','Watch officer',0x3a4242,0x2d3539,{wings:true}],
 'amanda-working':['Chantier orbital','Orbital repair',0x626d71,0x475865,{jacket:0x5f6558,harness:true}],
 'sevastopol-security':['Sécurité de station','Station security',0x51616d,0x333e48,{armor:0xb4bab9,helmet:'dark',plates:0x454954}],
 'working-joe-uniform':['Maintenance · signal','Maintenance · signal',0x7e7762,0x5e6057,{jacket:0x7e7762,scarf:0xc96033}],
 'rain-jacket':['Récupération · blouson','Salvage bomber',0x756147,0x3f4544,{jacket:0x84694f}],
 'rain-pressure':['Récupération · pression','Salvage pressure suit',0xd39a5e,0xb6753d,{...sealed,armor:0x9c4a24,kit:['pack']}],
 'romulus-hazmat':['Récupération · zone rouge','Hot-zone salvage',0xbf9238,0xb08a3a,{helmet:'mask',sealed:true,harness:true}],
 'andy-coveralls':['Quai · utilitaire','Wharf coveralls',0x6f775f,0x485244,{rolled:true,kit:['pack']}],
 'navarro-jacket':['Navette légère','Light shuttle',0x70342a,0x4b4945,{jacket:0x733e34,wings:true}],
 'fireteam-nostromo-jacket':['Blouson colonial','Colonial jacket',0xb7a17f,0x627277,{jacket:0x8f7859,helmet:'cap'}],
 'fireteam-flightsuit':['Pilote colonial','Colonial pilot',0x756345,0x544632,{helmet:'flight',harness:true,wings:true}],
 'fireteam-specialist':['Spécialiste colonial','Colonial specialist',0x595c5e,0x4a4b4d,{armor:0x899093,helmet:'m10',kit:['binos']}],
 'fireteam-ape-mk3':['APE Mk.3','APE Mk.3',0x525d61,0x354144,{...sealed,armor:0x9d8460,helmet:'mask'}],
 'fireteam-seegson-maintenance':['Salopette de maintenance','Maintenance bib',0x686f74,0x505c67,{sleeve:0xc35f26,harness:true}],
 'dark-descent-marine':['Fusilier de Lethe','Lethe rifleman','camo','camo',{...m3,camo:'urban',armor:0x51534b,helmet:'dark',rolled:false}],
 'dark-descent-technician':['Technicien de Lethe','Lethe technician',0x626856,0x4e5243,{helmet:'cap',armor:0x807857,kit:['radio','welder']}]
};
const designRows=UNIFORM_ROWS.map(([id,,work],i)=>{
 const [fr,en,top,legs,features]=designs[id.slice(10)];
 const unlock=features.sealed?{mission:'training-eva'}:i===8||i===9?{mission:'homage-fiorina'}:i<5?{}:{rank:1+Math.floor(i/6)};
 const look={top,legs,helmet:false,...features};
 return [id,fr,en,unlock,look,work];
});
const cuts={
 'M3 armor':['Armure M3',color=>({...m3,armor:color})],
 'pressure suit':['Pression',color=>({...sealed,armor:color})],
 'miner rig':['Mine',()=>({helmet:'cap',harness:true,rolled:true,kit:['kneepads']})],
 'flight suit':['Vol',()=>({helmet:'flight',wings:true,harness:true})],
 'corporate uniform':['Compagnie',color=>({helmet:'cap',jacket:color,tabs:true})],
 'hazmat suit':['Hazmat',()=>({...sealed,helmet:'mask'})],
 'APE suit':['APE',color=>({...sealed,armor:color,helmet:'dark'})],
 'synthetic shell':['Service synthétique',()=>({helmet:false,rolled:true,tabs:true})]
};
const palettes={
 'Hadley olive':['Olive Hadley',0x718665,0x9aa579],'Nostromo ivory':['Ivoire Nostromo',0xcbc7b5,0xecdfb2],
 'Sevastopol orange':['Orange Sevastopol',0xb75b35,0xf2a45d],'UPP red':['Rouge UPP',0x7f3432,0xc37862],
 'Tantalus green':['Vert Tantalus',0x3c5649,0x658474],'Renaissance white':['Blanc Renaissance',0xd2d3d5,0x959a98],
 'Fury soot':['Suie Fury',0x47413c,0x726556]
};
function shade(hex,k){return [16,8,0].reduce((c,n)=>c+(Math.min(255,Math.round((hex>>n&255)*k))<<n),0);}
const combinations=LIVERY_ROWS.map(([id,part,palette,wear,body],i)=>{
 const [fr,details]=cuts[part],[name,base,accent]=palettes[palette],batch=Math.floor(i/56);
 const k=[1,.94,.89,.8,.82,1.08,.72][batch]*({clean:1,field:.97,damaged:.88,'acid-scarred':.82}[wear]);
 const top=shade(base,k),legs=shade(base,k*.8);
 const look={top,legs,...details(shade(accent,k)),scarred:wear==='acid-scarred',boots:shade(0x342e2b,k)};
 if(batch===2||batch===5)look.scarf=shade(accent,.72);
 if(batch===3)look.kit=[...(look.kit??[]),'legpouch'];
 if(batch===4)look.bandolier=true;
 if(batch===6)look.harness=true;
 return [id,fr+' · '+name+' '+(batch+1),part+' · '+palette+' '+(batch+1),batch?{chapter:batch}:{},look,'Frontier',part,{palette,wear,body}];
});
export const GARMENTS=Object.freeze([...designRows,...combinations]);
// Individual cuts can be mixed with issued kit. Projected clothing does not add issued equipment.
const separate=[
 ['jacketCut','Buste','Upper',q=>({top:q.top,armor:q.armor??null,jacket:q.jacket??null,coat:q.coat??null,camo:q.camo??'olive',harness:!!q.harness})],
 ['armCut','Bras','Arms',q=>({rolled:!!q.rolled,bare:!!q.bare,sleeve:q.sleeve??q.top,sleeveCamo:q.camo??'olive'})],
 ['trousers','Pantalon','Trousers',q=>({legs:q.legs,legCamo:q.camo??'olive'})]
];
export const GARMENT_SLOTS=separate.map(([id,fr,en,apply])=>Object.freeze({id,fr,en,options:Object.freeze(designRows.map(([key,f,e,unlock,look])=>
 Object.freeze({id:key,fr:f,en:e,unlock:Object.freeze(unlock),look:Object.freeze(apply(look))})))}));
