// The standard loadout already includes the M3, helmet, tracker and basic
// welding gear. Only changes relative to the issued pieces alter that load.
// Masses, protection and handling modifiers below are game values.
const f=Object.freeze;
export const ARMOR_OPTIONS=f({
 head:[
  ['m10_guard','M10 · renfort frontal','M10 · frontal guard',{helmet:'m10',headTint:0x343d3a,reinforceHead:true},{rank:1}],
  ['m10_shell','M10 · revêtement antiacide','M10 · acid coating',{helmet:'m10',headTint:0x827546,resinHead:true},{chapter:1}]
 ],
 body:[
  ['m3_recon','M3 · plaques légères','M3 · scout plates',{armor:0x59644b,noBells:true,scoutVest:true}],
  ['m3_guard','M3 · doublure lourde','M3 · heavy liner',{armor:0x373f37,plates:0x434d48,reinforceVest:true},{rank:1}],
  ['m3_shell','M3 · revêtement antiacide','M3 · acid coating',{armor:0x70674a,plates:0x927c42,resinVest:true},{chapter:1}]
 ],
 shins:[
  ['greaves_guard','Grèves M3 · blindées','M3 greaves · reinforced',{greaves:true,reinforceLegs:true},{rank:1}],
  ['greaves_shell','Grèves M3 · étanches','M3 greaves · sealed',{greaves:true,resinLegs:true},{chapter:1}]
 ]
});
export const SERVICE_ISSUE=f({head:'m10',body:'m3',shins:'greaves'});
const materials={
 head:{m10:'m10',m10_guard:'guard',m10_shell:'shell',flight:'flight'},
 body:{m3:'m3',m3_open:'open',m3_recon:'light',m3_guard:'guard',m3_shell:'shell'},
 shins:{greaves:'greaves',greaves_guard:'guard',greaves_shell:'shell',kneepads:'pads'}
};
// A painted shell keeps the resistance of the service helmet. Painted
// caps, masks, archive visors, headsets and hats have no rigid shell.
export function protectionType(slot,id,helmet){
 return materials[slot]?.[id]??(slot==='head'&&id?.startsWith('cover-')&&['m10','dark'].includes(helmet)?'m10':null);
}
export const kitSlots=f(['head','eyes','body','lamp','chest','strap','back','thigh','shins','environment']);
const item=(g,fr,en)=>f({g,fr,en});
const stock={
 head:{
  bandana:item(170,'Support d’oculaire M56','M56 eyepiece mount'),
  headset:item(135,'Support d’oculaire M56','M56 eyepiece mount')
 },
 eyes:{
  irsight:item(120,'Visée M10 · dispersion −6 %','M10 sight · spread −6%'),
  eyepiece:item(160,'Affichage HMS du M56','M56 HMS display'),
  goggles:item(90,'Projection acide au visage −18 %','Acid splash to face −18%')
 },
 environment:{
  filter:item(320,'Dose de spores inhalée −75 %','Inhaled spore dose −75%'),
  thermal:item(510,'Froid du blizzard −65 %','Blizzard exposure −65%'),
  shield:item(460,'Interférences météo personnelles −70 %','Personal weather interference −70%'),
  shutters:item(210,'Pluie acide −60 %','Acid rain exposure −60%')
 },
 lamp:{tnr:item(180,'Faisceau d’épaule TNR','TNR shoulder beam')},
 chest:{
  binos:item(510,'Repérage · visée des équipiers +3 pts','Spotting · squad aim +3 pts'),
  bandolier:item(430,'Lance-grenades et roquettes · rechargement +15 %','Grenade and rocket launchers · reload speed +15%'),
  medbag:item(700,'Une trousse supplémentaire','One extra medical kit'),
  flares:item(180,'Fusées M-94 · portée de lancer +3 m','M-94 flares · throwing range +3 m')
 },
 strap:{
  welder:item(300,'Travaux +12 %','Work speed +12%'),
  knife:item(230,'Dégagement d’un parasite · deux prises par geste','Break a latch · two grips per action')
 },
 back:{
  pack:item(1050,'Mobilité sous charge +6 pts','Mobility under load +6 pts'),
  radio:item(1250,'Relais M314 · portée +6 m','M314 relay · range +6 m'),
  medpack:item(1100,'Une trousse supplémentaire','One extra medical kit'),
  tanks:item(1800,'Incinérateurs · rechargement +20 %','Incinerators · reload speed +20%'),
  tubes:item(1600,'Roquettes · rechargement +20 %','Rockets · reload speed +20%'),
  scabbard:item(850,'Fusils à pompe · rechargement +20 %','Shotguns · reload speed +20%'),
  satchel:item(1400,'Entretien des tourelles +20 %','Sentry service speed +20%')
 },
 thigh:{
  holster:item(180,'Arme courte · sortie et rangement +20 %','Sidearms · draw and holster speed +20%'),
  legpouch:item(260,'Chargeurs sur soi · rechargement +6 %','Magazine pouch · reload speed +6%'),
  both:item(440,'Arme courte +20 % · rechargement +6 %','Sidearm handling +20% · reload speed +6%')
 }
};
export const issuedItem=(slot,id)=>Object.hasOwn(stock,slot)&&Object.hasOwn(stock[slot],id)?stock[slot][id]:null;
export function gearBenefits(q,out){
 if(q.chest==='binos')out.mateAim=(out.mateAim??0)+.03;
 if(q.eyes==='irsight')out.spread=(out.spread??1)*.94;
 return out;
}
export function equipmentRate(q,step,profile){
 if(!step||!profile)return 1;
 const t=q.thigh;
 if(step==='holster'||step==='switch')return (t==='holster'||t==='both')&&profile.ranged&&profile.short?1.2:1;
 if(step!=='reload')return 1;
 let rate=t==='legpouch'||t==='both'?1.06:1;
 if(profile.family==='explosive'&&['Launcher','Grenade launcher'].includes(profile.role)){
  if(q.chest==='bandolier')rate+=.15;
  if(q.back==='tubes'&&profile.role==='Launcher')rate+=.2;
 }
 if(q.back==='tanks'&&profile.family==='flame')rate+=.2;
 if(q.back==='scabbard'&&profile.role==='Shotgun')rate+=.2;
 return rate;
}
