import { XENO_TRIALS_REFERENCE_VARIANTS_V251 as variants } from './enemy-reference-variants-v251.js';

// Original arena techniques. Only ordinary V208 contact windows, recoil,
// stamina, cooldowns and short movement during active frames are used.
const patterns = {
  sweep:['Balayage bas. Accroupissez-vous pour le bloquer.','Low sweep. Crouch to block.',
    {cost:32,damage:29,reach:112,startup:.3,active:.13,recovery:.57,stun:.25,push:42,contactBandV207:'low'}],
  drive:['Avance à la frappe. Sortez de son axe avant le contact.','Rush during the strike. Move away before contact.',
    {cost:34,damage:30,reach:62,startup:.235,active:.15,recovery:.55,stun:.27,push:44,approachV208:230}],
  jab:['Contact bref, à courte portée.','Quick close contact.',
    {cost:22,damage:23,reach:52,startup:.145,active:.09,recovery:.41,stun:.21,push:18}],
  lash:['Grande allonge. Ripostez pendant le retour.','Long reach. Counter as it retracts.',
    {cost:30,damage:29,reach:108,startup:.29,active:.115,recovery:.54,stun:.26,push:39}],
  crush:['Impact lent et puissant qui repousse la cible.','Slow, powerful impact that pushes the target away.',
    {cost:37,damage:38,reach:66,startup:.37,active:.135,recovery:.63,stun:.32,push:61}],
  retreat:['Frappe puis recul pendant la récupération.','Strike and pull back during recovery.',
    {cost:26,damage:22,reach:69,startup:.18,active:.105,recovery:.46,stun:.18,push:17,retreatV208:95}]
};
// Per move: label, English label, contact pattern, reach adjustment in arena units.
const kits = {
  'xeno-serpentine':[['Détente des anneaux','Coil spring','drive',3],['Faux caudale','Tail scythe','sweep',7]],
  'xeno-albino-serpentine':[['Croc nacré','Pearl fang','jab',2],['Repli des spires','Coil withdrawal','retreat',6]],
  'xeno-elephant':[['Choc des défenses','Tusk ram','drive',9],['Revers de trompe','Trunk sweep','lash',9]],
  'queen-xeno-serpentine':[['Fouet de la reine','Queen’s lash','lash',10],['Anneau royal','Royal coil','sweep',4]],
  'mother-xeno':[['Griffes jumelles','Twin talons','jab',7],['Crochet annelé','Ringed hook','retreat',4]],
  'hatsune-born-xeno':[['Griffe turquoise','Teal claw','retreat',3],['Fente jumelle','Twin lunge','drive',0]],
  'xeno-praetorian-serpentine':[['Bélier de crête','Crest ram','crush',6],['Barrage des spires','Coil barrier','sweep',6]],
  'dinho-variant':[['Frappe du long cou','Long-neck strike','lash',11],['Piétinement','Stomp','crush',3]],
  'xeno-hri':[['Griffe osseuse','Bone claw','jab',5],['Lame vertébrale','Vertebral blade','lash',2]],
  'robot-xeno-obsidian':[['Détente hydraulique','Hydraulic spring','drive',2],['Pince articulée','Articulated claw','jab',4]],
  'robot-xeno-ivory':[['Épaule blindée','Armored shoulder','crush',4],['Fauchage quadrupède','Four-legged sweep','sweep',0]],
  'robot-xeno-crown':[['Éperon bifide','Forked spur','drive',7],['Arc de queue','Tail arc','lash',6]],
  'robot-xeno-tactical':[['Vérin de retrait','Retracting piston','retreat',1],['Griffe de choc','Impact claw','crush',0]],
  'robot-xeno-revenant':[['Poing de récupération','Salvaged fist','crush',2],['Revers de blindage','Armor backhand','jab',0]],
  'robot-xeno-amethyst':[['Mandibule violette','Violet mandible','jab',1],['Rappel magnétique','Magnetic recall','retreat',7]],
  'robot-xeno-crimson':[['Lame d’avant-bras','Forearm blade','drive',5],['Taille écarlate','Scarlet cut','sweep',3]],
  'robot-xeno-sakura':[['Morsure céramique','Ceramic bite','jab',6],['Frappe télescopique','Telescoping strike','lash',4]],
  'xeno-flying-azure':[['Serres en vol','Soaring talons','drive',4],['Repli d’aile','Wing retreat','retreat',5]],
  'xeno-flying-crown':[['Tranchant de crête','Crest edge','jab',3],['Fouet en vol','Aerial lash','lash',5]],
  'red-devil-xeno':[['Cornes du diable','Devil horns','drive',6],['Mandibules d’ivoire','Ivory mandibles','jab',-2]],
  'king-red-xeno':[['Marteau royal','Royal hammer','crush',8],['Faux du roi','King’s scythe','sweep',5]],
  'queen-four-wings-flying':[['Revers des quatre ailes','Four-wing backhand','lash',8],['Serres royales','Royal talons','crush',7]]
};
export const XENO_TRIALS_REFERENCE_SIGNATURES_V253 = Object.freeze(variants.flatMap(({ id,profileId,sourceSeries,flightV251 }) => {
  const pair = kits[id.slice(('reference-v'+sourceSeries+'-').length)];
  if (pair?.length !== 2) throw new Error('Missing reference techniques for ' + id);
  return pair.map(([label,labelEn,pattern,extra],index) => {
    const [description,descriptionEn,stats] = patterns[pattern], slot = index + 2;
    return Object.freeze({id:id+'::sig'+slot,fighterId:id,profileId,kind:'signature-'+slot,
      label,labelEn,description,descriptionEn,style:'physical',canonExact:false,evidence:'original-mire-simulation',
      spec:Object.freeze({groundedOnly:!flightV251,cooldown:1.35,...stats,reach:stats.reach+extra})});
  });
}));
