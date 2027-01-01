// V226. Names and pack memberships in the source ledger. Colours, masks,
// symbols, progression and materials are original SPEE adaptations.
const freeze=Object.freeze;
export const COLLECTIONS=freeze({
 issue:['Dotation du VESTA-6','VESTA-6 issue'],archive:['Atelier Frontier','Frontier workshop'],
 veteran:['Endeavor Veteran','Endeavor Veteran'],hardened:['Hardened Marine','Hardened Marine'],
 wy:['Wey-Yu Armoury','Wey-Yu Armoury'],nostromo:['Nostromo Salvage','Nostromo Salvage'],
 front:['UACM Frontline','UACM Frontline'],free:['Frontier Freelancer','Frontier Freelancer'],
 pathogen:['Pathogen','Pathogen'],hardcore:['Hardcore','Hardcore'],
 prestige:['Prestige','Prestige'],park:['Quartier-maître','Quartermaster'],
 horde:['Défense','Point defence'],tower:['Tour de Likasi','Likasi Tower'],
 cistern:['Citerne','Ruptured Cistern'],terminal:['Confinement','Terminal Containment']
});
export const collectionName=(key,en=false)=>COLLECTIONS[key]?.[en?1:0]??'';
const finishes=[],marks=[];
const materials={
 matte:[.83,.07,0x1d2123],duty:[.63,.32,0x252825],satin:[.42,.51,0x363738],
 alloy:[.32,.81,0x424545],polish:[.19,.92,0x646462],ceramic:[.38,.22,0x212327]
};
// One texture scale for each visual family, using metres in object space.
function series(collection,unlock){
 const gate=freeze(unlock);
 function coat(id,fr,en,pattern,material,body,accent,detail,metal){
  const [bodyRough,bodyMetal,base]=materials[material];
  finishes.push([id,fr,en,gate,{body,metal:metal??base,bodyRough,bodyMetal,pattern,accent,detail,material},collection]);
 }
 function stamp(id,fr,en,ink,symbol,code){
  marks.push(freeze({id,fr,en,collection,ink,symbol,code,unlock:gate}));
 }
 return {coat,stamp};
}
{
 const {coat,stamp}=series('archive',{});
 coat('field','Campagne','Field','splinter','matte',0x5b6545,0x7d7a4d,0x343d32);
 coat('veteran','Vétéran','Veteran','patina','alloy',0x665848,0xb7a47a,0x413b30,0x333635);
 coat('prototype','Prototype','Prototype','racer','ceramic',0x9ca5a4,0xe58732,0x353d40);
 stamp('hull','Matricule de pont','Deck serial',0xe8dfb0,'tag','V6');
 stamp('rescue','Secours','Rescue',0xecdfd5,'cross','MED');
 stamp('chevron','Chevron tactique','Tactical chevron',0xe5ca6d,'rank','06');
}
{
 const {coat,stamp}=series('veteran',{rank:1});
 coat('chrome','Chrome poli','Chrome Plated','plain','polish',0xd1d7dc,0x677378,0xf2f6fa);
 coat('digi_desert','Pixels · désert','Digital Desert Camo','digital','matte',0xa48d66,0xcbbb8f,0x736344);
 coat('digi_urban','Pixels · urbain','Digital Urban Camo','digital','matte',0x787e85,0xb9c0c6,0x353d42);
 coat('digi_navy','Pixels · marine','Digital Navy Camo','digital','matte',0x415561,0x789aad,0x2a344b);
 stamp('caution','Attention','Caution Stripe',0xfcbe43,'stripe','');
}
{
 const {coat,stamp}=series('hardened',{kills:10});
 coat('digi_red','Pixels · rouge','Digital Red Camo','digital','matte',0x823c36,0xb36051,0x4a2d31);
 stamp('adios','Adiós','Adios',0xf3ddad,'tag','ADIOS');
 stamp('endeavor','Endeavor','Endeavor',0xd8d9c0,'orbit','EN');
 stamp('flames','Flammes','Flames',0xf0a336,'flame','');
}
{
 const {coat,stamp}=series('wy',{chapter:2});
 coat('operative','W-Y · intervention','Weyland-Yutani Operative','racer','matte',0x33373f,0xb6b8bd,0x979e70);
 coat('executive','W-Y · direction','Weyland-Yutani Executive','racer','satin',0xb6b8bf,0x384551,0xd19c35);
 coat('geode','Géode bleue','Geode Blue','geode','alloy',0x1e3e5e,0x4a99b6,0xc5d1d6);
 coat('marble','Marbre noir et or','Marble Black Gold','marble','polish',0x2b2c31,0xc5a340,0xf2d88d);
 stamp('nostro','Ailes du Nostromo','Nostromo Wings',0xf0bc56,'wing','N');
 stamp('there','Ils sont là','There They Are',0xe0e0c3,'radar','01');
 stamp('scuff','Autocollant usé','Worn Wey Yu Sticker',0xe1b24e,'tag','W-Y');
 stamp('worlds','Bâtir demain','Building Better Worlds',0xe2e1cd,'orbit','WY');
}
{
 const {coat,stamp}=series('nostromo',{chapter:3});
 coat('eod','Déminage','Bomb Squad','caution','duty',0x363c42,0xd6a238,0x181b1c);
 coat('opal','Opale','Opal','iridescent','satin',0x92acb2,0xcec094,0x7c9f96);
 coat('edge_red','Liseré · carmin','Edge-Traced Crimson','edge','ceramic',0x34343c,0xcc363c,0x57292b);
 coat('edge_cyan','Liseré · cyan','Edge-Traced Cyan','edge','ceramic',0x25363b,0x76d1cf,0x2c5e70);
 coat('edge_violet','Liseré · violet','Edge-Traced Violet','edge','ceramic',0x353342,0x9a8fcb,0x545277);
 coat('split_titan','Éclats · Titan','Splinter Camo Titan','splinter','duty',0xad8e58,0xdfb57b,0x574432);
 coat('split_venus','Éclats · Vénus','Splinter Camo Venus','splinter','duty',0x89887a,0xc4bda1,0x564f45);
 coat('split_mars','Éclats · Mars','Splinter Camo Mars','splinter','duty',0x984f3e,0xb98863,0x553735);
 stamp('wolf','Loup','Wolf’s Head',0xefe9dc,'wolf','');
 stamp('turbo','Suralimentation','Turbocharged',0xeab33e,'spark','TR');
 stamp('forward','Toujours en avant','Always Faithful, Always Forward',0xefe7be,'rank','FF');
 stamp('bio','Risque biologique','Biohazard',0xcfd363,'hazard','03');
}
{
 const {coat,stamp}=series('front',{chapter:4});
 coat('aurora','Aurore','Aurora','aurora','satin',0x25364e,0x54a293,0xb781a9);
 coat('steel','Acier de creuset','Crucible Steel','patina','alloy',0x808280,0xacabaa,0x46484a);
 coat('polar_blue','Polarisé · bleu','Polarized Blue','iridescent','alloy',0x24406d,0x4484bd,0x709aa6);
 coat('polar_red','Polarisé · rouge','Polarized Red','iridescent','alloy',0x722e37,0xaa364c,0xd69279);
 coat('polar_green','Polarisé · vert','Polarized Green','iridescent','alloy',0x305846,0x76a37b,0x89b188);
 coat('topo_shoal','Relief · récif','Topographic Shoal','contour','matte',0x3c6171,0xb7d2ca,0x24424e);
 coat('topo_plains','Relief · plaine','Topographic Plains','contour','matte',0x877b59,0xddd2a7,0x514930);
 coat('topo_jungle','Relief · jungle','Topographic Jungle','contour','matte',0x3f593a,0x9eb777,0x243021);
 stamp('static','Parasites','Digital Static',0xd8d8ca,'dots','');
 stamp('beat','Pulsations','Heartbeat',0xe1735e,'pulse','');
 stamp('ace','As de pique','Ace of Spades',0xe0ddc4,'ace','A');
 stamp('seek','Recherche et destruction','Seek & Destroy',0xd6d897,'reticle','S');
}
{
 const {coat,stamp}=series('free',{chapter:5});
 coat('volcanic','Obsidienne · volcan','Obsidian Volcanic','volcanic','alloy',0x33302d,0xcc6931,0xeca458);
 coat('obsidian','Obsidienne noire','Obsidian Black','geode','alloy',0x1d2027,0x48464d,0x777481);
 coat('helenite','Obsidienne · hélénite','Obsidian Helenite','geode','alloy',0x28473f,0x739781,0xa7beb8);
 coat('midnight','Minuit mat','Matte Midnight','plain','matte',0x202634,0x43506a,0x191b21);
 coat('sandstone','Grès mat','Matte Sandstone','plain','matte',0xbca77e,0x998365,0x746347);
 coat('evergreen','Sapin mat','Matte Evergreen','plain','matte',0x2a493d,0x557366,0x18251e);
 coat('summer','Solstice','Summer Solace','fade','satin',0xb87445,0xf3c778,0xa64e3c);
 coat('salvage','Ferraille','Grim Salvage','patina','duty',0x595c5c,0xb78349,0x313431);
 stamp('makers','Créateurs','Meet Your Makers',0xd4cbbc,'orbit','I');
 stamp('twist','Torsade','Graphic Twist',0xc4ded4,'twist','');
 stamp('never','Tenir bon','Never Say Die',0xefd48a,'tag','NSD');
 stamp('feather','Aile','Wing',0xf6e1ba,'wing','V');
}
{
 const {coat,stamp}=series('pathogen',{chapter:6});
 coat('forge','Forge','Forge','patina','alloy',0x4d565a,0xe67f39,0x3e3130);
 for(const [id,fr,en,base,tint] of [
  ['drift','Bleu','Drift Blue',0x28517a,0x83a7c7],['cherry','Cerise','Cherry Red',0x9a3538,0xf3b5a8],
  ['rush','Or','Gold Rush',0xba8d36,0xf5df9a],['envy','Envie','Envy',0x467c53,0x92c384]
 ])coat('race_'+id,'Course · '+fr,'Racer '+en,'racer','satin',base,0xe6e1d3,tint);
 coat('floral','Floral gothique','Floral Gothic','filigree','satin',0x48303d,0xa67183,0x352434);
 for(const [id,fr,en,base,tint] of [
  ['olive','Olive','Olive',0x596040,0x7f875a],['sand','Sable','Sand',0xbaa57b,0xe0cfa5],['shadow','Ombre','Shadow',0x3a3b45,0x585965]
 ])coat('surface_'+id,'Relief · '+fr,'Surfaced '+en,'fleck','duty',base,tint,0x33332e);
 coat('khaki','Alphatech · kaki','Alphatech Khaki','plain','duty',0xb6af90,0x948f72,0x686249);
 for(const [name,base,tint,shade] of [['Ulm',0x475159,0x87929b,0x39402f],['Fulda',0x8b8555,0xc2b579,0x555334],['Kassel',0x574633,0xb88255,0x733125],['Kiel',0x283e51,0x5f878f,0x172b3b]])
  coat('upp_'+name.toLowerCase(),'UPP · '+name,'UPP Pattern '+name,'tiger','duty',base,tint,shade);
 for(const [id,fr,en,tint] of [
  ['amber','Ambre','Amber',0xc18431],['citrine','Citrine','Citrine',0xd1b836],['amethyst','Améthyste','Amethyst',0x9264a2],
  ['sapphire','Saphir','Sapphire',0x385b96],['aqua','Aigue-marine','Aquamarine',0x4faab3],['emerald','Émeraude','Emerald',0x2f8568]
 ])coat('fade_'+id,'Dégradé · '+fr,'Metallic Fade '+en,'fade','alloy',0x3f4245,tint,0xabb3b6);
 stamp('bang','Détonation','Comic Bang',0xf1bd36,'spark','!');
 stamp('elite','Bande élite','Elite Stripe',0xe9ebd0,'stripe','II');
 stamp('wave','Grande vague','Great Wave',0x5ca0c3,'twist','W');
 stamp('friendly','Tir allié','Friendly Fire',0xdaa561,'reticle','FF');
 stamp('hunter','Chasseur de ruche','Hive Hunter',0xcabd80,'reticle','HX');
 stamp('signal','Signal','Signal Trace',0x86ccb4,'pulse','RX');
 stamp('alpha','Alphatech','Alphatech Logo',0xdbd3aa,'tag','AT');
 stamp('fubar','FUBAR','FUBAR',0xf2cf93,'tag','FUBAR');
 stamp('inhibit','Inhibiteur','Behavioral Inhibitor',0x98dad0,'dots','B');
 stamp('meadow','Pastorale','Pastoral',0x99b590,'wing','P');
}
{
 const {coat,stamp}=series('hardcore',{kills:50});
 coat('strawberry','Fraise','Strawberry','fleck','satin',0x943d4c,0xcf8879,0x572a3c);
 coat('surplus','Surplus','Surplus','patina','matte',0x58634e,0x8e9073,0x383c31);
 for(const [id,fr,en,base,tint] of [
  ['zenith','Zénith','Zenith',0x1d3d5a,0x72bae3],['sunset','Couchant','Sunset',0x872e3a,0xf6b362],
  ['dusk','Crépuscule','Twilight',0x2a233e,0x815b99],['dawn','Aurore','Daybreak',0x436a80,0xe29375]
 ])coat('sky_'+id,'Horizon · '+fr,'Expanse '+en,'stars','satin',base,tint,0xe3dbc9);
 stamp('spray','Désinsectiseur','Bug Sprayer',0xe8c973,'hazard','BG');
 stamp('harsh','Langage fleuri','Harsh Language',0xeece67,'tag','#!?');
 stamp('spirit','Esprit de 2176','Spirit of 2176',0xefd498,'wing','76');
 stamp('near','Proximité','Nearfields',0x83cea9,'radar','NF');
 stamp('mouse','Adieu, souris','Goodbye Mousey',0xbfc4c8,'wolf','X');
}
{
 const {coat,stamp}=series('prestige',{rank:6});
 for(const [id,fr,en,base] of [['gold','Or','Gold',0xcda247],['silver','Argent','Silver',0xbbbeb8],['bronze','Bronze','Bronze',0xb77b50]])
  coat('matrix_'+id,'Matrice · '+fr,'Prestige - '+en+' Matrix','matrix','alloy',base,0x413b32,0xc0ad86);
 coat('plated','Plaqué or','Prestige - Gold Plated','plain','polish',0xd1a351,0xaa7f2d,0x634926);
 stamp('bomb','Bombe','Prestige - Bomb',0xddbb5b,'flame','B');
 stamp('enlisted','Engagé','Prestige - Enlisted',0xc89671,'rank','I');
 stamp('tour','Seconde affectation','Prestige - Second Tour',0xc5c5b1,'rank','II');
 stamp('officer','Officier','Prestige - Officer',0xe5c160,'rank','III');
 stamp('endanger','Espèces en danger','Prestige - We Endanger Species',0xe1b15e,'hazard','EX');
}
{
 const {coat,stamp}=series('park',{chapter:1});
 coat('autumn','Moucheté · automne','Fleck Camo Autumn','fleck','matte',0x865834,0xc69b53,0x4c4334);
 coat('marble_gray','Marbre gris','Marble Gray','marble','satin',0x8c9498,0x4d565b,0xc5cac6);
 coat('pineapple','Ananas','Pineapple','mesh','matte',0xa48924,0x476037,0xbfb454);
 coat('tiger','Tigre orange','Camo Tiger Orange','tiger','matte',0xb55e2d,0xe2a467,0x352f26);
 coat('encounter','Rencontre','Close Encounter','aurora','alloy',0x222f32,0x99a76a,0x52a495);
 coat('filigree','Filigrane Frontier','Frontier Filigree','filigree','alloy',0x393e3d,0xcb9657,0x745639);
 for(const [id,fr,en,base,shade] of [['arid','Aride','Arid',0xb99969,0x665f4e],['bad','Ravines','Badlands',0x966450,0x583f30],['steppe','Steppe','Steppe',0x73764d,0x403f29],['taiga','Taïga','Taiga',0x3c5453,0x172b27]])
  coat('mesh_'+id,'Maille · '+fr,'Mesh '+en,'mesh','matte',base,shade,0xd1c9a6);
 coat('alpine','Trappeur alpin','Alpine Trapper','fleck','matte',0xc6ceca,0x8e9ba1,0x657077);
 coat('carrot','Gâteau à la carotte','Carrot Cake','racer','satin',0xd87732,0xf1d6ac,0x5d5037);
 stamp('orbit','Depuis l’orbite','Nuke From Orbit',0xddc179,'orbit','X');
 stamp('nost','Nostromo','Nostromo',0xe2c688,'tag','N–7');
 stamp('upp','Drapeau UPP','UPP Flag',0xe1896b,'stripe','UPP');
 stamp('speed','Circuit 895','895 Speedway',0xefd584,'tag','895');
 stamp('ua','Drapeau des Amériques','United Americas Flag',0x95b6d2,'stripe','UA');
 stamp('icsc','ICSC','ICSC',0xc5d5cd,'tag','ICSC');
 stamp('bread','Munitions de dotation','Fires Regulation Cornbread',0xd9a151,'dots','CB');
 stamp('icc','ICC','ICC',0xf3ebd7,'tag','ICC');
}
{
 const {coat,stamp}=series('horde',{kills:80});
 coat('laminate','Stratifié exosquelettique','Exoskeletal Laminate','geode','ceramic',0x222528,0x4a5b5f,0x668181);
 for(const [id,fr,en,tint] of [['red','Vermillon','Vermillion',0xe76447],['azure','Azur','Azure',0x8cc4e6],['white','Blanc','White',0xeee7d6]])
  stamp('dragon_'+id,'Dragon · '+fr,'Dragon - '+en,tint,'twist','D');
}
{
 const {coat,stamp}=series('tower',{rank:4});
 coat('iron','Fer météorique','Meteoric Iron','geode','alloy',0x5f5861,0xaa9780,0x2f272b);
 stamp('corpsman','Secouriste en route','Corpsman Up',0xf48a73,'cross','+1');
 stamp('know','Tu le sais','You Always Know',0xf2dfa0,'radar','Y');
 stamp('buddy','Petit compagnon','Little Buddy',0xf1dfbc,'wolf','+');
 stamp('value','Grande valeur','Substantial Value',0xd2c492,'tag','SV');
}
{
 const {coat,stamp}=series('cistern',{saved:15});
 coat('winter_stars','Constellations d’hiver','Winter Constellations','stars','satin',0x283454,0x546988,0xe2e7ec);
 coat('freeze','Gel profond','Deep Freeze','marble','ceramic',0x8bb4c9,0xdbf3f5,0x477f97);
 coat('warp_assassin','Maille déformée · assassin','Warped Mesh Assassin','warped','ceramic',0x242633,0x71404e,0xc58883);
 coat('warp_ranger','Maille déformée · ranger','Warped Mesh Ranger','warped','matte',0x37422a,0x828869,0xb7ac6e);
 coat('warp_freelance','Maille déformée · indépendant','Warped Mesh Freelancer','warped','duty',0x264452,0x567c8c,0xcf8c43);
 stamp('peace','La paix par le feu','Peace Through Superior Firepower',0xe8c775,'reticle','PT');
 stamp('frost','Garder la tête froide','Stay Frosty',0xc4e4ee,'flake','');
 stamp('greet','Vœux du Xéno','Xeno’s Greetings',0xa9d3e2,'tag','XO');
 stamp('snow','Tombe la neige','Let It Snow',0xf4f3e7,'flake','+');
 stamp('holly','Baies de houx','Holly Berries',0xec966a,'dots','HO');
 stamp('traffic','Contrôle antarctique','Antarctica Traffic Control',0xe1e4c9,'radar','ATC');
 stamp('icicle','Glaçons','Icicles',0xb9dbdb,'rank','IV');
}
{
 const {coat,stamp}=series('terminal',{kills:120});
 coat('duplicity','Duplicité','Duplicity','splinter','alloy',0x6e797e,0xdaa36d,0x343338);
 for(const [id,fr,en,base,tint] of [
  ['high','Tour','Highrise',0x3a5761,0x86babc],['city','Centre-ville','Downtown',0x8c654d,0xe4965f],
  ['night','Club','Nightclub',0x543b60,0xbe85ac],['rush','Heure de pointe','Rush Hour',0x7d4236,0xcda44e]
 ])coat('dot_'+id,'Trame · '+fr,'Screentone '+en,'screen','matte',base,tint,0x262935);
 stamp('mad','Folie','Die Mad!',0xe07756,'tag','!!!');
 stamp('life','Vies supplémentaires','Extra Lives',0xd77b73,'heart','+');
 stamp('fire','Boule de feu','Fireball',0xff9f58,'flame','X');
 stamp('over','Fin de partie','Game Over',0xf1c77f,'tag','OVER');
 stamp('bricks','Briques de pixels','Pixel Bricks',0xd7b68e,'dots','X');
}
export const EXTRA_PAINT=freeze(finishes);
export const STAMPS=freeze(marks);
const stampIndex=new Map(marks.map(q=>[q.id,q]));
export const stampById=id=>stampIndex.get(id)??null;
// Keep the v1 armory format and old single-finish saves. The double separator
// is reserved. A bad combination is rejected as one choice, never half-applied.
export const paintId=(base,stamp)=>stamp?base+'__'+stamp:base;
export function combinePaint(id,finishIndex){
 if(finishIndex.has(id))return finishIndex.get(id);
 if(typeof id!=='string'||id.length>32)return null;
 const split=id.split('__');
 if(split.length!==2)return null;
 const base=finishIndex.get(split[0]),stamp=stampById(split[1]);
 if(!base||!stamp)return null;
 const unlock={...base.unlock};
 for(const [key,value] of Object.entries(stamp.unlock))unlock[key]=Math.max(unlock[key]??0,value);
 return freeze({...base,id,base:base.id,stamp:stamp.id,unlock:freeze(unlock)});
}

export const FINISH_CATALOG=freeze([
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
 ['gilt','Laiton d\'Ophir','Ophir brass',{chapter:12},{body:0xb08d3e,metal:0x2a221a,bodyMetal:.95,bodyRough:.3}],
 ...EXTRA_PAINT
].map(([id,fr,en,unlock,look,collection='issue'])=>freeze({id,fr,en,unlock:freeze(unlock),look:freeze(look),collection})));
