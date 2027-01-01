// V193 — Wardrobe and finishes: what the marine and the squad wear, how the weapons are painted, and how each piece is earned.
// Pure data and rules. Sources: Aliens (1986) and Colonial Marines Technical Manual for the M3 armour, M10 helmet and BDU; Alien (1979)
// for the compression suit; Aliens: Colonial Marines (2013) for the company contractors. The rest is original to the March of Ophir.
import {FINISH_CATALOG,combinePaint} from './armory-paint.mjs';
export {FINISH_CATALOG};
import {GARMENTS} from './garments.mjs';
import {gearBenefits} from './issued-kit.mjs';
import {readParts,archetypeById,usable} from './marine-kit.mjs';
const f=Object.freeze,P=(...c)=>f(c);
// V207 — What everybody puts on where there is no air: hard torso, clear dome, orange fittings. Not a choice of the locker room.
export const VACUUM_LOOK=Object.freeze({top:0xaeb3ad,legs:0xaeb3ad,boots:0x3a3d3b,armor:0xa4562a,helmet:'sealed',sealed:true,harness:true});
export const CAMO=f({olive:P('#6d6a4c','#4b5237','#3a3527','#8a8460'),desert:P('#b39a6c','#8d7447','#6b5536','#cbb88c'),snow:P('#c9cfd1','#9aa3a8','#6e7880','#e6eaec'),jungle:P('#3f4a2c','#26301c','#1c1d14','#5d6a3a'),urban:P('#6b7073','#43484b','#26292b','#93989a'),night:P('#22262a','#15181b','#0c0e10','#30363b'),ash:P('#5a463a','#33261f','#7d5a42','#1f1815'),pelagis:P('#3b5563','#243843','#17252d','#58788a'),ophir:P('#8c7a52','#5b6040','#9f5b36','#3b3b2c'),blood:P('#4a1f1c','#2a1412','#6c2c24','#1a1010')});
// unlock: rank (index), chapter (settled chapters), kills, saved (civilians), mission, loyal (companions), avp.
export const OUTFIT_CATALOG=f(GARMENTS.map(([id,fr,en,unlock,look,work,cut,details])=>f({id,fr,en,unlock:f(unlock),look:f(look),work,cut,details})));
const outfits=new Map(OUTFIT_CATALOG.map(o=>[o.id,o])),finishes=new Map(FINISH_CATALOG.map(o=>[o.id,o]));
export const outfitById=id=>outfits.get(id)??OUTFIT_CATALOG[0],finishById=id=>combinePaint(id,finishes)??FINISH_CATALOG[0];
// ctx: {rank,chapters,kills,saved,done:[ids],loyal,avp}
export function isUnlocked(item,ctx){const u=item.unlock;return (u.rank===undefined||ctx.rank>=u.rank)&&(u.chapter===undefined||ctx.chapters>=u.chapter)&&(u.kills===undefined||ctx.kills>=u.kills)&&(u.saved===undefined||ctx.saved>=u.saved)&&(u.loyal===undefined||ctx.loyal>=u.loyal)&&(u.mission===undefined||ctx.done.includes(u.mission))&&(!u.avp||ctx.avp);}
function effectiveParts(parts){
 const q=readParts(parts);
 for(const [key,id] of Object.entries(q))if(!usable(key,id,q))delete q[key];
 return q;
}
export function kitPerks(wardrobe,base={}){
 const q=effectiveParts(wardrobe?.parts),out={...base};
 out.hms=['headset','bandana'].includes(q.head)&&q.eyes==='eyepiece';
 if(q.chest==='medbag'||q.back==='medpack')out.medkits=(out.medkits??3)+(q.chest==='medbag'?1:0)+(q.back==='medpack'?1:0);
 if(q.strap==='welder')out.work=(out.work??1)*1.12;
 if(q.back==='radio')out.tracker=(out.tracker??0)+6;
 if(q.back==='pack')out.carry=(out.carry??0)+.06;
 if(q.chest==='binos')out.scout=true;
 if(q.lamp==='tnr')out.lamp=true;
 return gearBenefits(q,out);
}
export const DEFAULT_WARDROBE=f({outfit:'m3_standard',squad:'m3_standard',finish:'issue'});
// Saved choices from any earlier version, or damaged ones, fall back to the standard issue.
export function readWardrobe(raw){const w={...DEFAULT_WARDROBE};if(raw&&typeof raw==='object'){if(outfits.has(raw.outfit))w.outfit=raw.outfit;if(outfits.has(raw.squad))w.squad=raw.squad;if(combinePaint(raw.finish,finishes))w.finish=raw.finish;const parts=effectiveParts(raw.parts);if(Object.keys(parts).length){w.parts=parts;if(archetypeById(raw.role))w.role=raw.role;}}return w;}
export function unlockText(item,{ranks,missionName,lang='fr'}){const u=item.unlock,en=lang==='en',o=[];if(u.rank!==undefined)o.push(ranks[u.rank][en?2:1]);if(u.chapter!==undefined)o.push(en?`${u.chapter} chapter${u.chapter>1?'s':''} settled`:`${u.chapter} chapitre${u.chapter>1?'s':''} terminé${u.chapter>1?'s':''}`);if(u.kills)o.push(en?`${u.kills} hostiles down`:`${u.kills} hostiles abattus`);if(u.saved)o.push(en?`${u.saved} civilians saved`:`${u.saved} civils sauvés`);if(u.loyal)o.push(en?`${u.loyal} loyal companions`:`${u.loyal} compagnons loyaux`);if(u.mission)o.push(missionName(u.mission));if(u.avp)o.push(en?'The Hunt':'La Chasse');return o.join(', ');}
