// V199 — Marine roles and interchangeable pieces. A look is an outfit, then one choice per slot. Pure data and rules.
// Pieces seen in Aliens (1986) and in the Colonial Marines Technical Manual: M10 helmet with camera, boom and infrared sight, M56 headset and eyepiece,
// aircrew helmet, printed bandana, binoculars, ME3 torch, M-94 flares, corpsman's bag, TNR shoulder lamp, individual pack. Sources and doubts: docs V199.
import {FINISH_CATALOG,STAMPS} from './armory-paint.mjs';
import {ARMOR_OPTIONS} from './issued-kit.mjs';
import {HEAD_GEAR,EYE_GEAR} from './issue-series.mjs';
import {GARMENT_SLOTS} from './garments.mjs';
const f=Object.freeze;
const o=(id,fr,en,look={},unlock=null)=>f({id,fr,en,look:f(look),unlock:f(unlock??{})});
const none=(fr='Aucun',en='None',look={})=>o('none',fr,en,look);
// `kit` lists sculpted parts; every other key replaces the outfit's own value.
export const KIT_SLOTS=f([
 ['head','Tête','Head',[o('m10','Casque M10','M10 helmet',{helmet:'m10'}),o('flight','Casque de vol','Aircrew helmet',{helmet:'flight',kit:['flight']}),o('cap','Casquette de campagne','Field cap',{helmet:'cap'}),o('boonie','Chapeau de brousse','Boonie hat',{helmet:'boonie'}),o('bandana','Bandana et bloc radio M56','Bandana and M56 headset',{helmet:'bandana',kit:['headset']}),o('headset','Bloc radio seul','Headset only',{helmet:false,kit:['headset']}),none('Tête nue','Bare head',{helmet:false}),...ARMOR_OPTIONS.head.map(q=>o(...q)),...HEAD_GEAR.map(q=>o(...q))]],
 ['eyes','Yeux','Eyes',[none(),o('irsight','Visée infrarouge du M10','M10 infrared sight',{kit:['irsight']}),o('eyepiece','Oculaire du M56','M56 eyepiece',{kit:['eyepiece']}),o('aviators','Lunettes d\'aviateur','Aviator glasses',{kit:['aviators']}),o('goggles','Lunettes de protection','Goggles',{goggles:true}),o('cigar','Cigare','Cigar',{kit:['cigar']},{rank:4}),...EYE_GEAR.map(q=>o(...q))]],
 ['environment','Environnement','Environment',[none(),o('filter','Filtre respiratoire','Breathing filter',{environment:'filter'}),o('thermal','Col isolant','Insulating collar',{environment:'thermal'}),o('shield','Blindage EMP','EMP shielding',{environment:'shield'}),o('shutters','Volets anti-tempête WY','WY storm shutters',{environment:'shutters'})]],
 ['body','Armure','Armour',[o('m3','M3 complète','Full M3',{armor:0x5b6049}),o('m3_open','M3 sans épaulières','M3 without shoulder bells',{armor:0x5b6049,noBells:true}),...ARMOR_OPTIONS.body.map(q=>o(...q)),none('Sans armure','No armour',{armor:null,plates:null})]],
 ['lamp','Lampe d\'épaule','Shoulder lamp',[o('tnr','Lampe TNR','TNR lamp',{lamp:true}),none('Sans lampe','No lamp',{lamp:false})]],
 ['sleeves','Manches','Sleeves',[o('rolled','Relevées','Rolled up',{rolled:true,bare:false}),o('long','Longues','Long',{rolled:false,bare:false}),o('bare','Débardeur','Sleeveless',{bare:true,rolled:false})]],
 ['chest','Poitrine','Chest',[none(),o('binos','Jumelles infrarouges','Infrared binoculars',{kit:['binos']}),o('bandolier','Bandoulière de grenades','Grenade bandolier',{kit:['bandolier'],bandolier:false}),o('medbag','Sacoche d\'infirmier','Corpsman\'s bag',{kit:['medbag','medbagMark']}),o('flares','Fusées M-94','M-94 flares',{kit:['flares','flaresText']})]],
 ['strap','Bretelle','Strap',[none(),o('welder','Chalumeau ME3','ME3 hand welder',{kit:['welder']}),o('knife','Couteau de combat','Combat knife',{kit:['knife']}),o('padlock','Cadenas en cœur','Heart padlock',{kit:['padlock']})]],
 ['back','Dos','Back',[none(),o('pack','Sac individuel à armature','Individual frame pack',{kit:['pack']}),o('radio','Poste radio','Radio set',{kit:['radio']}),o('medpack','Sac de secours','Medical pack',{kit:['medpack','medpackMark']}),o('tanks','Réservoirs de M240','M240 fuel tanks',{kit:['tanks']},{rank:2}),o('tubes','Tubes de SADAR','SADAR tubes',{kit:['tubes']},{rank:3}),o('scabbard','Fusil à pompe en étui','Shotgun in scabbard',{kit:['scabbard']},{rank:3}),o('satchel','Charges de démolition','Demolition charges',{kit:['satchel']},{rank:2})]],
 ['thigh','Cuisses','Thighs',[none(),o('holster','Étui de pistolet','Pistol holster',{kit:['holster']}),o('legpouch','Poche de cuisse','Thigh pouch',{kit:['legpouch']}),o('both','Étui et poche','Holster and pouch',{kit:['holster','legpouch']})]],
 ['shins','Jambes','Legs',[o('greaves','Jambières M3','M3 greaves',{greaves:true}),o('kneepads','Genouillères','Knee pads',{greaves:false,kit:['kneepads']}),...ARMOR_OPTIONS.shins.map(q=>o(...q)),none('Aucune protection','No guards',{greaves:false})]],
 ['camo','Treillis','Fatigues',[['olive','Olive','Olive'],['desert','Désert','Desert',{chapter:1}],['jungle','Jungle','Jungle',{chapter:2}],['snow','Neige','Snow',{chapter:3}],['urban','Urbain','Urban'],['night','Nuit','Night',{rank:4}],['ash','Cendre','Ash',{chapter:5}],['ophir','Ophir','Ophir',{rank:3}],['pelagis','Pelagis','Pelagis',{chapter:6}],['blood','Plaques rongées','Acid scar',{kills:150}]].map(([id,fr,en,u])=>o(id,fr,en,{camo:id,top:'camo',legs:'camo'},u))],
 ['paint','Peinture des plaques','Plate paint',[['olive','Olive','Olive',0x5b6049],['dark','Vert sombre','Dark green',0x3d462d],['grey','Gris','Grey',0x565b5d],['tan','Sable','Tan',0x9a8558,{chapter:1}],['white','Blanc','White',0xb9c0c3,{chapter:3}],['black','Noir','Black',0x1c2023,{rank:4}]].map(([id,fr,en,c,u])=>o(id,fr,en,{paint:c},u)).concat(FINISH_CATALOG.map(q=>o('coat-'+q.id,q.fr,q.en,{paint:q.look.body,coatId:q.id},q.unlock)))],
 ['markChest','Marquage de poitrine','Chest marking',null],['markHelm','Marquage du casque','Helmet marking',null],['markBack','Marquage du dos','Back marking',null]
].map(([id,fr,en,options])=>f({id,fr,en,options:f(options??MARKS())})).concat(GARMENT_SLOTS));
// Hand-painted signs. The first ones copy what the film's marines wrote on their own gear; the last ones belong to VESTA-6.
function MARKS(){return [none('Aucun','None',{}),['name','Mon nom','My name'],['heart','Cœur','Heart'],['skull','Crâne','Skull'],['eight','Boule 8','Eight ball'],['ace','As de pique','Ace of spades'],['tally','Décompte de fin de service','Short-timer\'s tally'],['caduceus','Caducée','Caduceus'],['riesgo','El riesgo siempre vive','El riesgo siempre vive'],['braindead','Brain dead','Brain dead'],['angel','Blue angel','Blue angel'],['wings','Ailes','Wings'],['petrel','Pétrel du VESTA-6','VESTA-6 petrel'],['stripes','Bandes de chantier','Work-site stripes']].map(q=>Array.isArray(q)?o(q[0],q[1],q[2],{mark:q[0]}):q).concat(STAMPS.map(q=>o('stamp-'+q.id,q.fr,q.en,{mark:'stamp-'+q.id},q.unlock)));}
const slots=new Map(KIT_SLOTS.map(s=>[s.id,new Map(s.options.map(q=>[q.id,q]))]));
export const kitOption=(slot,id)=>slots.get(slot)?.get(id)??null;

// Roles of a Colonial Marine section, dressed the way their duty shows.
export const ARCHETYPES=f([
 ['rifleman','Fusilier','Rifleman','Fantassin de base : casque, M3 complète, fusées de marquage.','The line marine: helmet, full M3, marking flares.',{head:'m10',eyes:'none',body:'m3',lamp:'tnr',sleeves:'rolled',chest:'flares',strap:'none',back:'none',thigh:'none',shins:'greaves'}],
 ['grenadier','Grenadier','Grenadier','Bandoulière de 40 mm et couteau à la bretelle.','40 mm bandolier and a knife on the strap.',{head:'m10',eyes:'none',body:'m3',lamp:'tnr',sleeves:'rolled',chest:'bandolier',strap:'knife',back:'none',thigh:'legpouch',shins:'greaves'}],
 ['smartgunner','Servant de smartgun','Smartgunner','Pas de casque : le bloc de visée du M56 tient sur le bandana.','No helmet: the M56 sight rides on the bandana.',{head:'bandana',eyes:'eyepiece',body:'none',lamp:'none',sleeves:'bare',chest:'none',strap:'none',back:'none',thigh:'holster',shins:'none'},{top:0x4a4a3b}],
 ['corpsman','Infirmier','Corpsman','Sacoche au moniteur, sac de secours, caducée sur le casque.','Monitor bag, medical pack, caduceus on the helmet.',{head:'m10',eyes:'none',body:'m3',lamp:'tnr',sleeves:'rolled',chest:'medbag',strap:'none',back:'medpack',thigh:'none',shins:'greaves',markHelm:'caduceus'}],
 ['comtech','Technicien radio','Comtech','Poste au dos, chalumeau, visée infrarouge.','Radio on the back, hand welder, infrared sight.',{head:'m10',eyes:'irsight',body:'m3',lamp:'tnr',sleeves:'rolled',chest:'none',strap:'welder',back:'radio',thigh:'legpouch',shins:'greaves',markHelm:'tally'}],
 ['sergeant','Chef d\'escouade','Squad leader','Jumelles sur la poitrine, manches longues, galons.','Binoculars on the chest, long sleeves, chevrons.',{head:'m10',eyes:'irsight',body:'m3',lamp:'tnr',sleeves:'long',chest:'binos',strap:'none',back:'none',thigh:'holster',shins:'greaves'}],
 ['corporal','Caporal d\'assaut','Assault corporal','Fusil à pompe en étui, pour le contact rapproché.','A shotgun in its scabbard, for close encounters.',{head:'m10',eyes:'none',body:'m3',lamp:'tnr',sleeves:'rolled',chest:'none',strap:'padlock',back:'scabbard',thigh:'none',shins:'greaves',markChest:'heart'}],
 ['flamer','Lance-flammes','Incinerator','Réservoirs de réserve du M240.','Spare tanks for the M240.',{head:'m10',eyes:'goggles',body:'m3',lamp:'tnr',sleeves:'long',chest:'none',strap:'none',back:'tanks',thigh:'none',shins:'greaves',markBack:'stripes'}],
 ['heavy','Arme lourde','Heavy weapons','Deux tubes de M83 SADAR croisés au dos.','Two M83 SADAR tubes across the back.',{head:'m10',eyes:'none',body:'m3',lamp:'tnr',sleeves:'rolled',chest:'none',strap:'none',back:'tubes',thigh:'legpouch',shins:'kneepads'}],
 ['engineer','Sapeur','Combat engineer','Charges, chalumeau et genouillères.','Charges, hand welder and knee pads.',{head:'m10',eyes:'goggles',body:'m3',lamp:'tnr',sleeves:'long',chest:'none',strap:'welder',back:'satchel',thigh:'legpouch',shins:'kneepads'}],
 ['scout','Éclaireur','Scout','Léger : chapeau, jumelles, pas de lampe.','Light: boonie hat, binoculars, no lamp.',{head:'boonie',eyes:'none',body:'m3_open',lamp:'none',sleeves:'long',chest:'binos',strap:'knife',back:'none',thigh:'legpouch',shins:'none',camo:'jungle',paint:'dark'}],
 ['pilot','Équipage d\'UD-4L','UD-4L aircrew','Combinaison de vol, casque à viseur, lunettes d\'aviateur.','Flight suit, sighted helmet, aviator glasses.',{head:'flight',eyes:'aviators',body:'none',lamp:'none',sleeves:'long',chest:'none',strap:'none',back:'none',thigh:'holster',shins:'none'},{top:0x6e6040,legs:0x6e6040,camo:null,wings:true}],
 ['lieutenant','Chef de section','Platoon leader','Armure neuve, casque sans une rayure.','New armour, not a scratch on the helmet.',{head:'m10',eyes:'none',body:'m3',lamp:'none',sleeves:'long',chest:'binos',strap:'none',back:'none',thigh:'holster',shins:'greaves',paint:'olive'}],
 ['march','Marine en campagne','Marine on the march','Sac à armature et natte roulée pour les longues sorties.','Frame pack and rolled mat for long patrols.',{head:'m10',eyes:'none',body:'m3',lamp:'tnr',sleeves:'long',chest:'flares',strap:'none',back:'pack',thigh:'none',shins:'greaves'}]
].map(([id,fr,en,dFr,dEn,parts,look])=>f({id,fr,en,dFr,dEn,parts:f(parts),look:f(look??{})})));
const roles=new Map(ARCHETYPES.map(a=>[a.id,a]));
export const archetypeById=id=>roles.get(id)??null;
const ROLE_OF=f({rifleman:'rifleman',leader:'sergeant',smartgunner:'smartgunner',medic:'corpsman',technician:'comtech',pilot:'pilot',scout:'scout',synthetic:'rifleman'});
export const roleOf=specialty=>ROLE_OF[specialty]??'rifleman';
export function readParts(raw){const p={};if(raw&&typeof raw==='object')for(const s of KIT_SLOTS)if(kitOption(s.id,raw[s.id]))p[s.id]=raw[s.id];return p;}
// Two pieces cannot sit in the same place: what the head carries decides the optics, the armour decides what can hang from it.
export function usable(slot,id,parts){
 const head=parts.head,helmet=kitOption('head',head)?.look.helmet,body=parts.body;
 if(slot==='environment'){
  if(id==='filter')return parts.eyes!=='cigar'&&!['mask','sealed','skull','surgical'].includes(helmet);
  if(id==='shutters')return !kitOption('eyes',parts.eyes)?.look.kit?.some(k=>['irsight','eyepiece','aviators'].includes(k))&&!['sealed','mask','skull','flight'].includes(helmet);
 }
 if(slot==='eyes'){if(id!=='none'&&['sealed','mask','skull'].includes(helmet))return false;if(id==='irsight')return head===undefined||helmet==='m10';if(id==='eyepiece')return ['bandana','headset'].includes(head);if(id==='aviators')return true;}
 if(slot==='lamp'&&id==='tnr'||slot==='markChest'||slot==='markBack'||slot==='paint')return id==='none'||body!=='none';
 if(slot==='markHelm')return id==='none'||head===undefined||helmet==='m10'||helmet==='dark';
 if(['chest','strap'].includes(slot)&&id!=='none'&&body==='none')return id==='medbag';
 return true;
}
// Select a cut first. Equipment then replaces the equivalent pieces on
// that cut, so "none" can remove e.g. the archive radio or its rank tape.
const layers=[...GARMENT_SLOTS,...KIT_SLOTS.filter(s=>!GARMENT_SLOTS.includes(s))];
const bySocket=new Map(KIT_SLOTS.map(s=>[s.id,new Set(s.options.flatMap(q=>q.look.kit??[]))]));
export function composeLook(base,parts={},who={}){
 const p=readParts(parts),look={...base,...archetypeById(who.role)?.look,kit:[...(base.kit??[])],name:who.name??'',rank:who.rank??0,marks:{}};
 for(const s of layers){
  const id=p[s.id],opt=id&&kitOption(s.id,id);
  if(!opt||!usable(s.id,id,p))continue;
  const {kit,mark,paint,...rest}=opt.look;
  const replaced=bySocket.get(s.id);
  if(replaced.size)look.kit=look.kit.filter(piece=>!replaced.has(piece));
  if(s.id==='body'){
   if(id!=='none'){
    if(look.armor)delete rest.armor;
    look.jacket=look.coat=null;look.noBells=false;
   }else{look.lamp=false;look.plates=null;}
  }
  if(s.id==='head'){look.headTint=null;look.bandana=null;}
  if(s.id==='eyes'){look.lensTint=null;look.goggles=false;}
  if(s.id==='chest')look.bandolier=false;
  if(s.id==='camo'){look.sleeve=undefined;look.sleeveCamo=look.legCamo=rest.camo;}
  if(s.id==='lamp'&&!look.armor)rest.lamp=false;
  Object.assign(look,rest);
  if(kit)look.kit.push(...kit);
  if(mark)look.marks[s.id]=mark;
  if(paint!==undefined&&look.armor){look.armor=paint;look.plates=paint;}
 }
 if(p.sleeves&&p.sleeves!=='bare'&&look.harness&&!look.armor)look.harness=false;
 look.kit=[...new Set(look.kit)];
 if(p.back&&p.back!=='none')look.cape=null;
 return look;
}
// What a squad member wears: the squad's outfit, with the kit of their duty when that outfit is a plain M3. Camouflage and paint stay the squad's.
export function crewLook(base,{cls,name}={},parts={}){if(!cls||!base.armor||base.helmet!=='m10')return composeLook(base,{},{name});const a=archetypeById(roleOf(cls)),keep=Object.fromEntries(['camo','paint'].filter(k=>parts?.[k]).map(k=>[k,parts[k]])),{camo,paint,...own}=a.parts;return composeLook({...base,...a.look},{...own,...keep},{name,rank:cls==='leader'?4:1});}
export function roleLook(role,base,who){const a=archetypeById(role)??archetypeById('rifleman');return composeLook({...base,...a.look},a.parts,who);}
