// Named options in the public Fireteam Elite patch notes. The SPEE classes,
// fit envelopes, unlocks and modest stat changes are project balancing.
const compact=p=>['Pistol','SMG','Revolver'].includes(p.role);
const carbine=p=>['Rifle','Shotgun'].includes(p.role)&&p.base!==266;
const long=p=>p.sniper||p.heavy;
const boom=p=>['Launcher','Grenade launcher'].includes(p.role);
const heat=p=>p.role==='Flamethrower'||p.role==='Energy';
const sized={
 small:compact,medium:carbine,large:long,
 muzzleS:p=>compact(p)&&p.feed==='box',muzzleM:p=>carbine(p)&&p.feed!=='cell',
 muzzleL:p=>long(p)&&!p.smart&&p.kind!=='rotary'&&p.feed!=='cell',
 clipS:p=>compact(p)&&p.feed==='box',clipM:p=>carbine(p)&&p.feed==='box'&&p.magCapacity>=3,
 clipL:p=>long(p)&&p.feed==='box',
 tube:p=>p.feed==='tube'||p.feed==='drum'||boom(p)&&p.feed==='box',
 internal:p=>p.feed==='cell'&&p.role==='Energy'||p.role==='Flamethrower',
 barrel:p=>boom(p)||p.role==='Shotgun'||heat(p),
 rig:p=>p.heavy||heat(p)||boom(p)
};
const rows=[];
function add(pack,slot,fit,design,kg,data){
 for(const [id,fr,en,level,stats] of data){
  const price=10+Math.round((level*4+kg*40)/5)*5;
  const when=p=>p.ranged&&!p.avp&&!p.trial&&p.kind!=='sentry'&&sized[fit](p);
  rows.push(Object.freeze({id:'afe-'+id,slot,fr,en,when,level,kg,cost:price,pack,design,fit,stats:Object.freeze(stats)}));
 }
}
const muzzle=(pack,fit,design,kg,rows)=>add(pack,'muzzle','muzzle'+fit,design,kg,rows);
const optic=(pack,fit,design,kg,rows)=>add(pack,'optic',fit,design,kg,rows);
const clip=(pack,fit,design,kg,rows)=>add(pack,'magwell','clip'+fit,design,kg,rows);
const barrel=(pack,rows)=>add(pack,'barrel','barrel','sleeve',.24,rows);
const tube=(pack,rows)=>add(pack,'magwell','tube','tube',.11,rows);
const internal=(pack,rows)=>add(pack,'cell_port','internal','pack',.21,rows);
const rig=(pack,rows)=>add(pack,'belt_harness','rig','brace',.45,rows);
const yard='service',defence='quake',tower='tower',hard='hardcore',path='pathogen';
// Small, medium and heavy muzzle sleeves.
muzzle(yard,'S','vent',.09,[
 ['compensator','Compensateur','Compensator',2,{kick:.91}],
 ['recoil-booster','Renfort de culasse','Recoil Booster',7,{kick:.87,noise:1.04}],
 ['slide-comp','Compensateur court','Slide Compensator',4,{kick:.93,spread:.96}]
]);
muzzle(yard,'S','hider',.07,[
 ['flash','Cache-flamme léger','Flash Hider',2,{flash:.91}],
 ['vented','Écran ventilé','Vented Flash Hider',6,{flash:.9,kick:.97}],
 ['compact','Écran compact','Compact Flash Hider',5,{flash:.94,reload:.97}]
]);
muzzle(yard,'M','vent',.16,[
 ['vent','Frein ventilé','Vent Brake',5,{kick:.9}],
 ['velocity','Frein rapide','High Velocity Brake',6,{spread:.91}],
 ['ported','Compensateur ajouré','Ported Compensator',7,{kick:.86,noise:1.02}],
 ['brake','Frein standard','Muzzle Brake',2,{kick:.95}]
]);
muzzle(yard,'L','vent',.31,[
 ['tanker','Frein lourd','Tanker Muzzle Brake',8,{kick:.82,noise:1.06}],
 ['balanced-brake','Frein équilibré','Counterbalanced Brake',6,{kick:.9,spread:.96}]
]);
muzzle(yard,'M','hider',.19,[['long-hider','Cache-flamme allongé','Extended Flash Hider',8,{flash:.57,noise:.94,kick:1.04}]]);
muzzle(yard,'L','hider',.23,[
 ['precision','Écran de précision','Precision Hider',7,{flash:.9,spread:.95}],
 ['tri','Écran triangulé','Triangulated Hider',6,{flash:.9,kick:.95}]
]);
// Optical glass. A dual sight has an offset secondary lens on the frame.
optic(yard,'small','reflex',.08,[
 ['reflex','Collimateur compact','Reflex Sight',2,{scope:1.46,spread:.98}],
 ['holo','Visée holographique','Holo Sight',6,{scope:1.58,spread:.93}],
 ['dot','Microviseur','Micro Dot Sight',3,{scope:1.4,spread:.95}],
 ['red-dot','Point rouge miniature','Micro Red Dot Sight',4,{scope:1.5,spread:.95}],
 ['laser','Collimateur laser','Reflex Laser Sight',5,{scope:1.53,pointer:true}]
]);
optic(yard,'medium','dual',.25,[
 ['hybrid-sight','Optique hybride','Hybrid Optics',4,{scope:2.4,spread:.94}],
 ['illuminated','Lunette éclairée','Illuminated Scope',5,{scope:3,spread:.93}]
]);
optic(yard,'large','scope',.39,[
 ['radar','Visée radar','Radar Enhanced Optics',7,{scope:3.5,spread:.96,ir:true}],
 ['telescopic','Lunette télescopique','Telescopic Sight',6,{scope:5.5,spread:.95}],
 ['ranging','Télémètre','Rangefinder',5,{scope:4.5,spread:.94}],
 ['x4','Lunette éclairée ×4','4x Illuminated Scope',6,{scope:4,spread:.91}],
 ['relay','Lunette relais','Combat Relay Scope',8,{scope:4.2,ir:true,spread:.93}]
]);
// Larger containers are filled from real reserves. Changing the furniture
// cannot create a single additional round.
clip(yard,'S','extension',.12,[
 ['extended','Chargeur prolongé','Extended Magazine',5,{capacity:1.3,reload:1.04}],
 ['spring','Ressort de rappel','Heavy Spring Loaded Magazine',3,{reload:.9,kick:.98}],
 ['release','Verrou rapide','Rapid Release Mag',4,{reload:.83}],
 ['tactical','Chargeur tactique','Tactical Mag',7,{capacity:1.2,reload:.98}]
]);
clip(yard,'M','extension',.22,[
 ['appended','Rallonge de chargeur','Appended Magazine',4,{capacity:1.18,reload:1.04}],
 ['draw','Chargeur à languette','Quickdraw Magazine',6,{reload:.79}],
 ['weight','Chargeur lesté','Weighted Magazine',5,{spread:.95,kick:.89}],
 ['casket','Chargeur double colonne','Casket Magazine',9,{capacity:1.4,reload:1.1}]
]);
clip(yard,'M','drum',.47,[['drum','Magasin à tambour','Drum Magazine',10,{capacity:1.6,reload:1.18,kick:.93}]]);
clip(yard,'L','extension',.29,[
 ['overload','Cartouches surchargées','Overloaded Rounds',9,{spread:.87,kick:1.09,flash:1.12}],
 ['magnetic','Boîtier magnétique','Magnetic Casing',7,{spread:.92,reload:.97}],
 ['deep','Haute capacité','High Capacity Magazine',9,{capacity:1.5,reload:1.12}],
 ['march','Chargeur de campagne','Extended Field Mag',8,{capacity:1.33,kick:.95,reload:1.08}]
]);
tube(yard,[
 ['weight-chamber','Chambre lestée','Weighted Chamber',4,{kick:.88}],
 ['alloy-chamber','Chambre en alliage','Alloyed Chamber',3,{kick:.94,reload:.95}],
 ['flywheel','Chambre inertielle','Flywheel Chamber',8,{kick:.93,spread:.91}]
]);
clip(yard,'L','extension',.19,[['priming','Amorçage assisté','Priming Magazine',4,{reload:.89}]]);
internal(yard,[['phosphor','Module phosphorescent','Phosphorous Munitions',7,{spread:.9,flash:1.16,reload:1.05,cooldown:1.07}]]);
internal(yard,[['dispersal','Diffusion rapide','Rapid Dispersal Unit',9,{spread:.88,noise:1.06}]]);
barrel(yard,[
 ['polygon','Canon polygonal','Polygonal Rifling',4,{spread:.93}],
 ['hybrid','Canon hybride','Hybrid Rifling',7,{spread:.94,kick:.91}],
 ['miller','Manchon Miller','Miller Twist',6,{spread:.89,noise:1.04}]
]);
rig(yard,[
 ['calibrated','Cadre étalonné','Calibrated Armature',5,{kick:.86}],
 ['max-frame','Cadre de portage','Max Capacity Armature',8,{kick:.9,reload:.9}],
 ['hybrid-frame','Cadre hybride','Hybrid Armature',10,{kick:.94,reload:.93,spread:.94}],
 ['rail-frame','Cadre sur rail','Deep Railed Armature',7,{kick:.96,reload:.86}]
]);
// Point Defense, Season 2.
muzzle(defence,'S','vent',.13,[['accelerator','Accélérateur auxiliaire','Auxiliary Accelerator',5,{spread:.93,kick:.96}]]);
muzzle(defence,'M','laser',.18,[['forward','Laser de bouche','Forward Mount Laser',6,{pointer:true,spread:.93}]]);
muzzle(defence,'L','vent',.36,[['am','Frein de précision lourd','Anti-Materiel Brake',9,{kick:.81,spread:.94,noise:1.08}]]);
optic(defence,'small','reflex',.09,[['assist','Visée assistée','SmartAssist Sight',5,{scope:1.7,spread:.94}]]);
optic(defence,'medium','dual',.31,[['dual','Double optique','Dual Optics',6,{scope:2.8,spread:.95}]]);
optic(defence,'large','scope',.45,[['augmented','Visée augmentée','Augmented Sight',9,{scope:5,ir:true,spread:.92}]]);
clip(defence,'S','band',.08,[['inhibitor','Lot inhibiteur','Inhibitor Rounds',9,{spread:.87,kick:1.05}]]);
clip(defence,'M','band',.15,[['destabilize','Lot de rupture','Destabilizing Magazine',6,{kick:.91,spread:.97}]]);
clip(defence,'L','band',.26,[['impact','Lot à impact','High Impact Rounds',8,{spread:.88,kick:1.08}]]);
tube(defence,[['balance','Magasin équilibré','Counterbalanced Magazine',7,{reload:.89,kick:.94}]]);
internal(defence,[['actuator','Actionneur','Combat Actuator',6,{spread:.97,kick:.9}]]);
rig(defence,[['brace','Cadre de soutien','Bracing Armature',7,{kick:.81,spread:.98}]]);
barrel(defence,[['smooth','Âme lisse','Smooth Bore',7,{kick:.9,spread:1.07,reload:.92}]]);
// Restock Turrets, Season 4.
muzzle(tower,'S','vent',.12,[['assault','Frein d’assaut','Assault Brake',7,{kick:.88}]]);
muzzle(tower,'M','vent',.17,[['field','Frein de campagne long','Extended Field Brake',7,{spread:.87}]]);
muzzle(tower,'L','vent',.28,[['multi','Compensateur multipoint','Multiport Compensator',8,{kick:.86,spread:.94}]]);
optic(tower,'small','reflex',.12,[['reflex-mag','Collimateur grossissant','Magnified Reflex Sight',4,{scope:1.85,spread:.95}]]);
optic(tower,'medium','reflex',.14,[['holotab','Holotab','Holotab Sight',4,{scope:2.1,spread:.93}]]);
optic(tower,'large','dual',.38,[['compound','Optique composée','Compound Optic',4,{scope:3.8,spread:.96}]]);
clip(tower,'S','band',.08,[['hollow','Lot expansif','Hollow Points',7,{kick:.93,spread:.95}]]);
clip(tower,'M','extension',.18,[['composite','Ressort composite','Composite Spring Magazine',8,{reload:.81,spread:.98}]]);
clip(tower,'L','band',.23,[['stap','Chargeur STAP','STAP Magazine',9,{reload:.89,kick:.94}]]);
tube(tower,[['loader','Chargement assisté','Auto-Loader',9,{reload:.76}]]);
internal(tower,[['assembly','Assemblage composite','Composite Assembly',7,{cooldown:1.18,reload:.91}]]);
barrel(tower,[['dual-rail','Accélérateur double rail','Dual Rail Booster',8,{kick:.91,spread:.93}]]);
rig(tower,[['kinetic','Harnais cinétique','Kinetic Enhancement Harness',9,{kick:.83,spread:.95}]]);
// Hardcore update and Pathogen expansion.
muzzle(hard,'S','vent',.08,[['slant','Frein oblique','Slanted Brake',4,{kick:.9}]]);
muzzle(hard,'M','vent',.19,[['slotted','Frein évasé à fentes','Slotted Bell Brake',6,{kick:.87,spread:.98}]]);
muzzle(hard,'L','vent',.25,[['alloy','Frein en alliage','Alloy Muzzle Brake',7,{kick:.85,noise:1.03}]]);
optic(hard,'small','reflex',.12,[['riser','Rehausse MDS','Riser Mount MDS',4,{scope:1.62,spread:.96}]]);
optic(hard,'medium','reflex',.17,[['lit','Collimateur éclairé','Illuminated Reflex Sight',5,{scope:1.94,spread:.92}]]);
optic(hard,'large','scope',.51,[['sargodha','T22E4 Sargodha N-HANCE','T22E4 Sargodha N-HANCE',9,{scope:4,ir:true,spread:.89}]]);
clip(hard,'S','extension',.11,[['stabilize','Chargeur stabilisé','Stabilizing Magazine',4,{kick:.89}]]);
clip(hard,'M','extension',.2,[['compound-mag','Chargeur composite','Compound Magazine',6,{reload:.9,capacity:1.15}]]);
clip(hard,'L','band',.14,[['scout','Chargeur de reconnaissance','Scout Magazine',6,{spread:.94,reload:.9}]]);
tube(hard,[['tempered','Chambre trempée','Tempered Chamber',5,{kick:.9,reload:.95}]]);
internal(hard,[['expanded','Réserve augmentée','Expanded Reserves',8,{capacity:1.3,reload:1.05}]]);
barrel(hard,[['reinforced','Canon renforcé','Reinforced Barrel',8,{kick:.83,noise:1.04}]]);
rig(hard,[['servo','Cadre servo-assisté','Servo-Assisted Armature',9,{kick:.91,reload:.84}]]);
muzzle(path,'S','vent',.14,[['karachi','C36B5 Karachi Overwatch','C36B5 Karachi Overwatch',7,{spread:.88,kick:.97}]]);
muzzle(path,'M','hider',.18,[['nagpur','C32D6 Nagpur Shroud','C32D6 Nagpur Shroud',7,{flash:.9,noise:.8}]]);
muzzle(path,'L','vent',.31,[['hamsa','C34F3 Hamsa Null','C34F3 Hamsa Null Compensator',8,{kick:.83,reload:.96}]]);
optic(path,'small','reflex',.1,[['khulna','T23A8 Khulna MDS','T23A8 Khulna MDS',6,{scope:1.76,spread:.92}]]);
optic(path,'medium','dual',.28,[['sylhet','T24C6 Sylhet Stalker','T24C6 Sylhet Stalker',7,{scope:2.7,ir:true,spread:.93}]]);
optic(path,'large','scope',.46,[['jaffna','T27A Jaffna N-SITE','T27A Jaffna N-SITE',8,{scope:5.7,spread:.91}]]);
clip(path,'S','extension',.06,[['patna','M12E1 Patna LiteMag','M12E1 Patna LiteMag',6,{reload:.82}]]);
clip(path,'M','extension',.24,[['kolkata','M17C2 Kolkata Eviscerator','M17C2 Kolkata Eviscerator',7,{spread:.91,capacity:1.18,reload:1.06}]]);
clip(path,'L','extension',.24,[['basra','M13F2 Basra XPRES','M13F2 Basra XPRES',8,{reload:.85,kick:.98}]]);
tube(path,[['lfn','Réverbérateur LFN','LFN Reverberator',6,{spread:.89,noise:1.06}]]);
internal(path,[['alignment','Module d’alignement','Alignment Module',7,{spread:.89,kick:.99}]]);
barrel(path,[['induction','Inducteurs allégés','Lightweight Induction Coils',8,{cooldown:1.28,reload:.94}]]);
rig(path,[['gada','Harnais H105D7 Gada','H105D7 Gada Executioner Harness',9,{kick:.87,spread:.9}]]);
export const AFE_PARTS=Object.freeze(rows);
