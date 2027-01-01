// V226. The deck C racks keep their old save keys. The stores counter uses the stable Tantalus IDs.
// Capacities, handling, prices and effects are gameplay tuning, never a claim about a real mechanism.
import {AFE_PARTS} from './afe-parts.mjs';
import {ARM_ROWS, RANGE_ROWS, RESEARCH_LINKS} from './stores-data.mjs';
const frozen=Object.freeze;
const LEGACY=frozen({
 1:'m41a_pulse_rifle',3:'m4a3_service_pistol',4:'vp70_pistol',5:'m56_smartgun',6:'m240_incinerator',7:'m37a2_shotgun',
 8:'m39_submachine_gun',9:'m42a_scope_rifle',11:'m83_sadar',22:'dv303_bolt_gun',252:'m4ra_battle_rifle',
 253:'nsg23_assault_rifle',302:'m41ae2_heavy_rifle'
});
const prototypeKinds={
 'u1-grenade-launcher':'launcher','cr-553-carbine':'rifle','alien-covenant-emergency-axe':'blade','speargun-avp2':'harpoon',
 'netgun-avp2':'net','plasma-pistol-avp2':'plasma','energy-flechette-primal-hunt':'plasma','shoulder-plasmacaster':'plasma',
 'predator-wristgun':'plasma','predator-speargun':'harpoon','predator-netgun':'net','predator-shuriken':'disc',
 'predator-remote-mines':'mine','predator-plasma-pistol-wolf':'plasma','predator-whip-wolf':'blade','predator-wrist-shield':'shield',
 'predator-bow-bolt-caster':'bow','predator-laser-discs':'disc','predator-sword':'blade','predator-axe':'blade','predator-kujhad':'blade',
 'predator-killer-suit':'plasma','predator-plasma-glaive':'blade','predator-plasma-scythe':'blade','predator-blazer':'plasma',
 'predator-pred-gun':'rifle','predator-aurora-weapon':'plasma','predator-fireliner':'stream','m41ae3-heavy-pulse-rifle':'rifle',
 'm4a5-compact-pistol':'pistol','mk88-combat-pistol':'pistol','m3a-submachine-gun':'smg','m12-beretta-smg':'smg','lacrima-99-bayonet-assembly':'blade'
};
const templates={
 launcher:['explosive','Grenade launcher','tube',4,95,1,'launcher'],blade:['melee','Melee','none',1,72,1.8,'melee'],
 shield:['melee','Shield','none',1,35,1,'shield'],harpoon:['silent','Harpoon','single',1,110,1,'arrow'],
 net:['electric','Net','single',1,25,1,'stun'],plasma:['energy','Energy','cell',15,38,4,'plasma'],
 disc:['silent','Thrown','none',1,55,1,'disc'],mine:['explosive','Thrown device','carried',1,135,1,'grenade'],
 bow:['silent','Bow','single',1,78,1,'arrow'],stream:['flame','Flamethrower','tank',80,35,10,'stream'],
 rifle:['ballistic','Rifle','box',32,20,8,'automatic'],pistol:['ballistic','Pistol','box',12,22,4,'single'],
 smg:['ballistic','SMG','box',36,13,12,'automatic']
};
const trials=RANGE_ROWS.map(([id,name,work])=>{
 const [family,role,feed,cap,damage,rate,action]=templates[prototypeKinds[id.slice(9)]];
 const source=/Predator|AVP|Prey|Primal Hunt/i.test(work)?'Yautja archive':'Simulator';
 return [id,name,0,family,role,source,work,feed,cap,damage,rate,1.8,action,feed==='box'?'per-shot':'none',action,'research'];
});
const mass={Pistol:1.1,Revolver:1.4,SMG:2.7,Rifle:4.7,Sniper:6.5,Heavy:9.4,Launcher:8,'Grenade launcher':5.2,Flamethrower:6,
 Sentry:12,Shotgun:3.6,Melee:1.2,Thrown:.6,'Thrown device':.55,Grenade:.45,Harpoon:4.1,Bow:2.2,Shield:3};
const byId=new Map(),bySource=new Map(),byNumber=new Map();
for(const [catalogId,name,base,family,rawRole,source,work,feed,capacity,power,rate,reload,action,eject,mode,status] of [...ARM_ROWS,...trials]){
 const n=base?Number(catalogId.slice(7,10)):0,id=LEGACY[n]??catalogId;
 const role=base===190?'Pistol':base===306||base===307?'Sentry':rawRole;
 const avp=!LEGACY[base]&&(source==='Yautja archive'||/\bAVP\b|versus Predator|vs\.? Predator/i.test(work));
 const ranged=feed!=='none',flame=action==='stream',short=['Pistol','Revolver','SMG'].includes(role);
 const sniper=role==='Sniper',scatter=action==='scatter'||role==='Shotgun',smart=family==='smart'||[228,263,267,283,305].includes(base);
 const heavy=role==='Heavy'||smart,thermal=feed==='cell'||[150,235,316].includes(base);
 const kind=role==='Sentry'||base===307?'sentry':role==='Melee'?'melee':flame?'stream':role==='Shield'?'shield':action==='disc'?'disc':
  ['grenade','launcher','rocket','gel-projectile'].includes(action)?'explosive':scatter?'scatter':action;
 const weightKg=kind==='sentry'?12:mass[role]??4,magCapacity=ranged?capacity:1,range=kind==='disc'?28:kind==='sentry'?22:kind==='melee'||!ranged?2.45:flame?8.5:kind==='torch'?2.9:
  kind==='scatter'?21:sniper?145:short?44:kind==='explosive'?95:72;
 const delay=Math.max(.045,Math.min(1.7,1/rate));
 const rank=short||!ranged?0:heavy||sniper||kind==='explosive'||kind==='sentry'?4:thermal?3:1;
 const profile=frozen({id,catalogId,n,name,base,family,role,source,work,feed,mode,eject,status,avp,smart,kind,short,sniper,heavy,thermal,
  trial:!n||source==='Yautja archive',legacy:Boolean(LEGACY[n]),ranged,magCapacity,physicalCapacity:magCapacity,weightKg,
  damagePerRound:power,hasLedCounter:[1,266].includes(base),underbarrelMax:[1,173].includes(base)?4:0,glbAssetId:null,fidelity:'ADAPTED',
  rank,cost:Math.round((55+weightKg*22+rank*34)/5)*5,finish:n!==base?1+Math.floor((n-41)/40):0,
  fire:frozen([delay,range,sniper?.002:short?.023:scatter?.054:heavy?.021:.014,scatter?8:1]),
  handling:frozen([reload,Math.min(1.25,Math.max(.09,power/125)),!ranged?5:family==='silent'?9:short?29:heavy?52:42])});
 byId.set(id,profile);bySource.set(catalogId,profile);if(n)byNumber.set(n,profile);
}
for(const [id,n] of RESEARCH_LINKS)if(n)bySource.set(id,byNumber.get(n));
export const ARMORY=frozen([...byId.values()]);
export const armProfile=id=>byId.get(id)??null;
export const modelForSource=sourceId=>bySource.get(sourceId)??null;
export const fieldArms=frozen(ARMORY.map(p=>p.id));
export const catalogNames=frozen(Object.fromEntries(ARMORY.map(p=>[p.id,p.name])));
export const catalogFire=frozen(Object.fromEntries(ARMORY.map(p=>[p.id,p.fire])));
// The base platform owns grips, moving parts and the magazine well. Each
// catalog serial keeps its own progress, paint, wear and ammunition ledger.
export function modelWeapon(id){
 const p=byId.get(id);
 return p?.base===263?LEGACY[5]:p?.base===266?LEGACY[1]:LEGACY[p?.base]??id;
}
export const editionFor=p=>p.finish?['issue','field','veteran','prototype'][p.finish]:'issue';

const box=p=>p.feed==='box'&&!['sentry','explosive'].includes(p.kind);
const rifle=p=>['Rifle','Sniper','SMG'].includes(p.role);
const cased=p=>box(p)&&p.eject==='per-shot';
const m41=p=>p.base===1||p.base===2;
const pulse=p=>p.base===1;
const optic=p=>p.role==='Sniper'||[9,159,224,230,233,239,240,252,318].includes(p.base);
const barrel=p=>p.feed==='tank'&&p.kind==='stream';
const uscm=p=>p.source==='USCM'||p.source==='Marine';
const all=[];
function part(id,slot,fr,en,when,cost=0,level=1,kg=0){
 all.push(frozen({id,slot,fr,en,when,cost,level,kg}));
}
// IDs and slots correspond to workbook 07_Modules. The operating limits live here and in the field simulation.
part('opt-m41a-counter','optic','Répétiteur LED','LED repeater',pulse);
part('optic-ir-smartgun','optic','Liaison infrarouge','Infrared link',p=>p.smart,50,1,.1);
part('optic-4x','optic','Lunette ×4','4× scope',optic,45,1,.34);
part('optic-8x','optic','Lunette ×8','8× scope',p=>p.sniper,80,2,.48);
part('optic-iron','optic','Hausse ouverte','Iron sights',p=>rifle(p)||p.role==='Pistol');
part('rail-light','side_rail','Phare de garde','Patrol light',rifle,24,1,.22);
part('rail-pointer','side_rail','Pointeur','Pointer',rifle,40,1,.12);
part('ub-u1','underbarrel','U1 · grenades','U1 · grenades',pulse);
part('ub-m240-tape','underbarrel','Jumelage M240','M240 coupling',pulse,95,2,.38);
part('fc-safe','fire_control','Sûreté','Safety',p=>p.ranged);
part('fc-single','fire_control','Coup par coup','Single fire',p=>box(p)||p.feed==='cell');
part('fc-auto','fire_control','Automatique','Automatic',p=>box(p)&&(rifle(p)||p.base===255),45,2);
part('fc-burst','fire_control','Rafale de trois','Three-round burst',p=>p.mode==='burst-3'||[236,247,253].includes(p.base));
part('mag-standard','magwell','Magasin standard','Standard magazine',box);
part('mag-fastdrop','magwell','Éjection rapide','Quick release',box,35);
part('mag-silent-seat','magwell','Insertion amortie','Quiet seating',box,30);
part('mag-belthook','belt_harness','Crochet de bande','Belt hook',p=>p.smart||p.feed==='belt',65,1,.36);
part('mag-tube','magwell','Tube fixe','Fixed tube',p=>p.feed==='tube');
part('mag-speedloader','magwell','Chargeur rapide','Speedloader',p=>p.feed==='cylinder',35,1,.11);
part('mag-cylinder','chamber','Barillet indexé','Indexed cylinder',p=>p.feed==='cylinder');
part('port-cell','cell_port','Bloc amovible','Removable cell',p=>p.feed==='cell');
part('port-overcharge','cell_port','Régulation thermique','Thermal regulator',p=>p.thermal&&p.feed==='cell',60,1,.32);
part('tank-fuel','tank_mount','Réservoir ventral','Underslung tank',barrel);
part('tank-valve','tank_mount','Régulateur','Flow regulator',barrel,35,1,.24);
part('tank-gel','tank_mount','Trémie D17','D17 hopper',p=>p.base===171);
part('stock-fold','stock','Crosse repliée','Folded stock',p=>p.role==='SMG',30,1,-.28);
part('stock-recoil','stock','Amortisseur de crosse','Recoil pad',rifle,25,1,.19);
part('grip-tactical','grip','Poignée avant','Foregrip',p=>rifle(p)&&!p.sniper,28,1,.15);
part('muzzle-flashguard','muzzle','Cache-flamme','Flash guard',cased,24,1,.12);
part('muzzle-suppressor','muzzle','Modérateur','Suppressor',cased,70,2,.35);
part('projectile-incendiary','projectile_head','Pointe incendiaire','Incendiary tip',p=>p.role==='Harpoon',55);
part('projectile-shock','projectile_head','Pointe à impulsion','Shock tip',p=>p.role==='Harpoon',55);
part('shield-predator','shield_arm','Déflecteur de poignet','Wrist guard',p=>p.avp&&!p.ranged,60,1,.65);
part('skin-uscm-worn','cosmetic','Patine de service','Service patina',uscm);
part('skin-prop-authentic','cosmetic','Repères de pont','Deck markings',p=>Boolean(LEGACY[p.base])||[194,197,200].includes(p.base));
part('sound-suppressed','muzzle','Atténuateur','Sound baffle',cased,44,1,.19);
part('tantalus-m41a-optic','optic','Collimateur M41','M41 reflex',m41,55,5,.23);
part('tantalus-m41a-stock','stock','Crosse M41','M41 stock',m41,50,7,.28);
part('tantalus-m41a-rail','side_rail','Rail M41','M41 rail',m41,30,3,.12);
part('tantalus-m41a-grip','grip','Poignée M41','M41 grip',m41,65,11,.16);
part('tantalus-m56-harness','belt_harness','Harnais stabilisé','Stabilising harness',p=>p.base===5,90,6,.47);
part('tantalus-m240-tank','tank_mount','Cuve renforcée','Reinforced tank',p=>p.base===6,78,9,.42);
part('tantalus-uscm-finish','cosmetic','Marquage USCM','USCM stencil',p=>[1,2,5,6].includes(p.base),20,2);
export const MODULES=frozen(all);
export const MAX_SLOTS=5;
export const ACCESSORIES=frozen([...MODULES,...AFE_PARTS]);
const moduleIndex=new Map(ACCESSORIES.map(m=>[m.id,m]));
export const moduleById=id=>moduleIndex.get(id)??null;
export function canFit(weaponId,parts,id){
 const p=armProfile(weaponId),mod=moduleById(id);
 if(!p||!mod||!mod.when(p))return {ok:false,reason:'incompatible'};
 if(mod.stats?.pointer&&Object.entries(parts).some(([slot,key])=>slot!==mod.slot&&(key==='rail-pointer'||moduleById(key)?.stats?.pointer))||
    id==='rail-pointer'&&Object.entries(parts).some(([slot,key])=>slot!==mod.slot&&moduleById(key)?.stats?.pointer))return {ok:false,reason:'duplicate'};
 if(!parts[mod.slot]&&Object.keys(parts).length>=MAX_SLOTS)return {ok:false,reason:'full'};
 if(mod.slot==='grip'&&parts.underbarrel==='ub-m240-tape'||id==='ub-m240-tape'&&parts.grip)return {ok:false,reason:'clash'};
 return {ok:true,slot:mod.slot};
}
export function normalizeParts(weaponId,parts){
 const valid={};
 for(const [slot,id] of Object.entries(parts??{})){
  const r=canFit(weaponId,valid,id);
  if(r.ok&&r.slot===slot)valid[slot]=id;
 }
 return valid;
}
export function mastery(xp=0){
 let level=1,progress=Math.max(0,Math.floor(xp));
 while(level<30){const need=Math.round(100*level**1.45);if(progress<need)return {level,progress,need};progress-=need;level++;}
 return {level:30,progress:0,need:0};
}
export function modifiers(parts={}){
 const heavy=parts.belt_harness==='tantalus-m56-harness',light=parts.side_rail==='rail-light',pointer=parts.side_rail==='rail-pointer';
 const scope={'optic-4x':4,'optic-8x':8,'tantalus-m41a-optic':1.65}[parts.optic]??1;
 const mods={capacity:1,quiet:parts.magwell==='mag-silent-seat',repeater:parts.optic==='opt-m41a-counter',
  folded:parts.stock==='stock-fold',tank:parts.tank_mount==='tantalus-m240-tank',ir:parts.optic==='optic-ir-smartgun',
  weight:Object.values(parts).reduce((sum,id)=>sum+(moduleById(id)?.kg??0),0),scope,light,pointer,
  spread:(parts.grip==='tantalus-m41a-grip'?.81:parts.grip?.87:1)*(pointer?.94:1)*(heavy?.84:1)*(parts.tank_mount==='tank-valve'?.85:1),
  kick:parts.stock==='stock-recoil'?.95:parts.stock==='tantalus-m41a-stock'?.96:parts.stock==='stock-fold'?1.09:heavy?.83:1,
  noise:parts.muzzle==='muzzle-suppressor'?.47:parts.muzzle==='sound-suppressed'?.7:parts.tank_mount==='tank-valve'?.8:1,
  reload:parts.magwell==='mag-fastdrop'?.78:parts.magwell==='mag-silent-seat'?1.13:parts.magwell==='mag-speedloader'?.59:parts.belt_harness==='mag-belthook'?.9:1,
  flash:parts.muzzle==='muzzle-flashguard'?.9:parts.muzzle==='muzzle-suppressor'?.5:1,
  cooldown:parts.cell_port==='port-overcharge'?1.5:1,shield:parts.shield_arm==='shield-predator',selector:parts.fire_control,
  paired:parts.underbarrel==='ub-m240-tape',tip:parts.projectile_head};
 for(const id of Object.values(parts)){
  const stats=moduleById(id)?.stats;
  if(stats)for(const [key,value] of Object.entries(stats)){
   if(typeof value==='boolean')mods[key]=value;
   else mods[key]*=value;
  }
 }
 return frozen(mods);
}
