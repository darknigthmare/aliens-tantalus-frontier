// V193 — Wardrobe and finishes: what the marine and the squad wear, how the weapons are painted, and how each piece is earned.
// Pure data and rules. Sources: Aliens (1986) and Colonial Marines Technical Manual for the M3 armour, M10 helmet and BDU; Alien (1979)
// for the compression suit; Aliens: Colonial Marines (2013) for the company contractors. The rest is original to the March of Ophir.
import {GARMENTS} from './garments.mjs';
import {readParts} from './marine-kit.mjs';
const f=Object.freeze,P=(...c)=>f(c);
// V207 — What everybody puts on where there is no air: hard torso, clear dome, orange fittings. Not a choice of the locker room.
export const VACUUM_LOOK=Object.freeze({top:0xaeb3ad,legs:0xaeb3ad,boots:0x3a3d3b,armor:0xa4562a,helmet:'sealed',sealed:true,harness:true});
export const CAMO=f({olive:P('#6d6a4c','#4b5237','#3a3527','#8a8460'),desert:P('#b39a6c','#8d7447','#6b5536','#cbb88c'),snow:P('#c9cfd1','#9aa3a8','#6e7880','#e6eaec'),jungle:P('#3f4a2c','#26301c','#1c1d14','#5d6a3a'),urban:P('#6b7073','#43484b','#26292b','#93989a'),night:P('#22262a','#15181b','#0c0e10','#30363b'),ash:P('#5a463a','#33261f','#7d5a42','#1f1815'),pelagis:P('#3b5563','#243843','#17252d','#58788a'),ophir:P('#8c7a52','#5b6040','#9f5b36','#3b3b2c'),blood:P('#4a1f1c','#2a1412','#6c2c24','#1a1010')});
// unlock: rank (index), chapter (settled chapters), kills, saved (civilians), mission, loyal (companions), avp.
export const OUTFIT_CATALOG=f([
 ['m3_standard','Armure M3 réglementaire','Standard M3 armour',{},{top:'camo',legs:'camo',camo:'olive',armor:0x5b6049,helmet:'m10',rolled:true}],
 ['m3_urban','M3 urbaine','Urban M3',{},{top:'camo',legs:'camo',camo:'urban',armor:0x565b5d,helmet:'m10',rolled:true}],
 ['fatigues','Treillis d\'exercice','Training fatigues',{},{top:0x6a6d58,legs:'camo',camo:'olive',helmet:'cap',bare:true}],
 ['m3_desert','M3 désert','Desert M3',{chapter:1},{top:'camo',legs:'camo',camo:'desert',armor:0x9a8558,helmet:'m10',goggles:true}],
 ['m3_jungle','M3 jungle','Jungle M3',{chapter:2},{top:'camo',legs:'camo',camo:'jungle',armor:0x3d462d,helmet:'boonie',rolled:true}],
 ['m3_snow','M3 grand froid','Cold weather M3',{chapter:3},{top:'camo',legs:'camo',camo:'snow',armor:0xb9c0c3,helmet:'m10',goggles:true,scarf:0x8c9499}],
 ['corpsman','Auxiliaire sanitaire','Hospital corpsman',{saved:10},{top:'camo',legs:'camo',camo:'olive',armor:0x5b6049,plates:0xd8d6cb,helmet:'m10',badge:'cross',rolled:true}],
 ['engineer','Sapeur','Combat engineer',{rank:2},{top:0x6b6350,legs:0x55513f,armor:0xb08327,helmet:'m10',goggles:true,harness:true}],
 ['recon','Éclaireur','Recon scout',{rank:3},{top:'camo',legs:'camo',camo:'ophir',helmet:'boonie',cape:0x5c5640,harness:true}],
 ['smartgunner','Servant de smartgun','Smartgunner',{rank:3},{top:0x5d5c48,legs:'camo',camo:'olive',armor:0x4f543f,plates:null,helmet:'bandana',bandana:0x8c2a20,bare:true,harness:true}],
 ['m3_night','M3 nocturne','Night M3',{rank:4},{top:'camo',legs:'camo',camo:'night',armor:0x1c2023,helmet:'dark'}],
 ['m3_ash','M3 des cendres','Ashfield M3',{chapter:5},{top:'camo',legs:'camo',camo:'ash',armor:0x4b382d,helmet:'m10',scarf:0x6e4a34,goggles:true}],
 ['pelagis','Équipage de Pelagis','Pelagis crew',{chapter:6},{top:'camo',legs:'camo',camo:'pelagis',armor:0x2f4753,helmet:'dark',harness:true}],
 ['hazard','Combinaison étanche','Sealed hazard suit',{chapter:4},{top:0xa88a34,legs:0xa88a34,boots:0x22221e,helmet:'mask',sealed:true,harness:true}],
 ['compression','Scaphandre de compression','Compression suit',{mission:'training-eva'},{top:0xb8ab8c,legs:0xb8ab8c,boots:0x4a4236,armor:0x8d8064,helmet:'sealed',sealed:true}],
 ['officer','Tenue de service','Service dress',{rank:7},{top:0x4c5243,legs:0x3f4438,helmet:'cap',tabs:true,sash:null}],
 ['parade','Grande tenue','Dress blues',{rank:8},{top:0x1d2638,legs:0x5a7290,boots:0x101012,helmet:'white',tabs:true,sash:0x8e2a24,medals:true}],
 ['militia','Milice de la Marche','March militia',{chapter:8},{top:0x7c5b3b,legs:0x4a4a42,vest:0x5a4a33,helmet:'cap',bandolier:true,scarf:0x9f5b36,rolled:true}],
 ['hadley','Veste de colon','Colonist jacket',{mission:'homage-hadley'},{top:0x8a6b43,legs:0x3b4048,jacket:0x8a6b43,helmet:'cap'}],
 ['contractor','Contractuel Weyland-Yutani','Weyland-Yutani contractor',{chapter:7},{top:0x23272b,legs:0x1d2023,armor:0xc9ccc9,plates:0x2a2e31,helmet:'dark'}],
 ['prisoner','Fiorina 161','Fiorina 161',{mission:'homage-fiorina'},{top:0x5b4a35,legs:0x4b4030,coat:0x54442f,helmet:false,shaved:true}],
 ['brotherhood','Vétéran des quatre','Veteran of the four',{loyal:4},{top:'camo',legs:'camo',camo:'olive',armor:0x5b6049,plates:0x8d3024,helmet:'bandana',bandana:0x3a4a34,bare:true,bandolier:true}],
 ['acid','Plaques rongées','Acid-scarred plates',{kills:150},{top:'camo',legs:'camo',camo:'blood',armor:0x3e3a2c,plates:0x9aa34a,helmet:'m10',scarred:true}],
 ['trophy','Prise de chasse','Hunter\'s due',{avp:true},{top:0x4c4632,legs:0x3f3a2a,armor:0x7a7a72,plates:0x8d8f8c,helmet:'bandana',bandana:0x2b2620,bare:true,trophy:true,cape:0x3b3324}],
 ['ophir','Garde d\'Ophir','Ophir guard',{chapter:12},{top:0x24282b,legs:0x24282b,armor:0xb08d3e,plates:0x2a2d30,helmet:'dark',cape:0x6b2a22,medals:true}],
 ...GARMENTS
].map(([id,fr,en,unlock,look,work,cut,details])=>f({id,fr,en,unlock:f(unlock),look:f(look),work,cut,details})));
export const FINISH_CATALOG=f([
 ['issue','Réglementaire','Standard issue',{},{body:0x4b5140,metal:0x15171a}],
 ['black','Noir mat','Matte black',{},{body:0x1d2022,metal:0x101214}],
 ['sand','Sable','Sand',{chapter:1},{body:0x9b8457,metal:0x3a3325}],
 ['winter','Hiver','Winter',{chapter:3},{body:0xbfc6c9,metal:0x3b4145}],
 ['worn','Acier nu','Bare steel',{kills:60},{body:0x7b7f80,metal:0x4d5153,bodyMetal:.9,bodyRough:.38}],
 ['jungle','Feuillage','Foliage',{chapter:2},{body:0x37432a,metal:0x1a1d16}],
 ['hazard','Chantier','Work site',{rank:2},{body:0xb98a20,metal:0x1c1c1a}],
 ['deep','Pelagis','Pelagis',{chapter:6},{body:0x2b4a58,metal:0x131b20}],
 ['ember','Cendre rouge','Red ash',{chapter:5},{body:0x7a2f22,metal:0x1c1614}],
 ['acid','Rongé','Acid-etched',{kills:150},{body:0x6f7a34,metal:0x2a2b20}],
 ['company','Blanc de la Compagnie','Company white',{chapter:7},{body:0xc9ccc9,metal:0x24282b}],
 ['gilt','Laiton d\'Ophir','Ophir brass',{chapter:12},{body:0xb08d3e,metal:0x2a221a,bodyMetal:.95,bodyRough:.3}]
].map(([id,fr,en,unlock,look])=>f({id,fr,en,unlock:f(unlock),look:f(look)})));
const outfits=new Map(OUTFIT_CATALOG.map(o=>[o.id,o])),finishes=new Map(FINISH_CATALOG.map(o=>[o.id,o]));
export const outfitById=id=>outfits.get(id)??OUTFIT_CATALOG[0],finishById=id=>finishes.get(id)??FINISH_CATALOG[0];
// ctx: {rank,chapters,kills,saved,done:[ids],loyal,avp}
export function isUnlocked(item,ctx){const u=item.unlock;return (u.rank===undefined||ctx.rank>=u.rank)&&(u.chapter===undefined||ctx.chapters>=u.chapter)&&(u.kills===undefined||ctx.kills>=u.kills)&&(u.saved===undefined||ctx.saved>=u.saved)&&(u.loyal===undefined||ctx.loyal>=u.loyal)&&(u.mission===undefined||ctx.done.includes(u.mission))&&(!u.avp||ctx.avp);}
export function kitPerks(wardrobe,base={}){
 const q=readParts(wardrobe?.parts),out={...base};
 out.hms=['headset','bandana'].includes(q.head)&&q.eyes==='eyepiece';
 if(q.body==='none')out.armorLimit=55;
 if(q.body==='m3_open')out.armorLimit=85;
 if(q.shins==='kneepads')out.fall=.72;
 if(q.chest==='medbag'||q.back==='medpack')out.medkits=(out.medkits??3)+(q.chest==='medbag'?1:0)+(q.back==='medpack'?1:0);
 if(q.strap==='welder')out.work=(out.work??1)*1.12;
 if(q.back==='radio')out.tracker=(out.tracker??0)+6;
 if(q.back==='pack')out.carry=(out.carry??0)+.06;
 if(q.chest==='binos')out.scout=true;
 if(q.lamp==='tnr')out.lamp=true;
 return out;
}
export const DEFAULT_WARDROBE=f({outfit:'m3_standard',squad:'m3_standard',finish:'issue'});
// Saved choices from any earlier version, or damaged ones, fall back to the standard issue.
export function readWardrobe(raw){const w={...DEFAULT_WARDROBE};if(raw&&typeof raw==='object'){if(outfits.has(raw.outfit))w.outfit=raw.outfit;if(outfits.has(raw.squad))w.squad=raw.squad;if(finishes.has(raw.finish))w.finish=raw.finish;const parts=readParts(raw.parts);if(Object.keys(parts).length)w.parts=parts;}return w;}
export function unlockText(item,{ranks,missionName,lang='fr'}){const u=item.unlock,en=lang==='en',o=[];if(u.rank!==undefined)o.push(ranks[u.rank][en?2:1]);if(u.chapter!==undefined)o.push(en?`${u.chapter} chapter${u.chapter>1?'s':''} settled`:`${u.chapter} chapitre${u.chapter>1?'s':''} terminé${u.chapter>1?'s':''}`);if(u.kills)o.push(en?`${u.kills} hostiles down`:`${u.kills} hostiles abattus`);if(u.saved)o.push(en?`${u.saved} civilians saved`:`${u.saved} civils sauvés`);if(u.loyal)o.push(en?`${u.loyal} loyal companions`:`${u.loyal} compagnons loyaux`);if(u.mission)o.push(missionName(u.mission));if(u.avp)o.push(en?'The Hunt':'La Chasse');return o.join(', ');}
