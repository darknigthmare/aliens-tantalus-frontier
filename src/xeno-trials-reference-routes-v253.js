import { XENO_REFERENCE_ASSETS_V251 } from './xeno-reference-assets-v251.js';

const fighters = new Map(XENO_REFERENCE_ASSETS_V251.map(a => [a.slug, 'reference-v' + a.series + '-' + a.slug]));
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
function wave(index, label, slugs, hp, damageScale) {
  const opponentIds = slugs.map(slug => fighters.get(slug));
  if (opponentIds.some(id => !id)) throw new Error('Unresolved BIOFORGE contact in ' + label);
  return { index,label,opponentIds,total:opponentIds.length,concurrent:2,hp,damageScale,
    enemySlotsV186:opponentIds.map(fighterId => ({ fighterId, rank:'troop',hp,damageScale })) };
}
const target = (id,kind,label,x,requiredTicks,radius=98) => ({ id,kind,label,x,y:0,radius,requiredTicks });
const relay = (id,label,x) => ({ ...target(id,'terminal',label,x,104),pressureRadius:124 });
const pulse = (id,label,x,start) => ({ ...target(id,'beacon',label,x,78),periodTicks:720,windowStartTicks:start,windowTicks:218 });
function evacuation(start,station,end,reverse) {
  const pickup = reverse ? 990 : 490, arrival = reverse ? 450 : 1030;
  const span = reverse ? 1060 : 930;
  return { kind:'escort',startX:start,cargoStartX:start,cargoEndX:end,
    gantryRouteV222:[
      {startTick:0,endTick:255,fromX:start,toX:pickup},
      {startTick:255,endTick:363,fromX:pickup,toX:pickup,stationIndex:1},
      {startTick:363,endTick:span-270,fromX:pickup,toX:arrival},
      {startTick:span-270,endTick:span-174,fromX:arrival,toX:arrival,stationIndex:2},
      {startTick:span-174,endTick:span,fromX:arrival,toX:end}
    ], objectives:[
      target('lifepod','cargo','Capsule de survie',end,span,132),
      target('revive','terminal',reverse ? 'Réanimation cryogénique' : 'Réveil du survivant',station,108,75),
      target('seal','terminal',reverse ? 'Étanchéité du sas' : 'Verrou médical',reverse ? 620 : 858,96,72)
    ] };
}
function extraction(cases,depot,exit) {
  return { kind:'extraction',startX:depot, cargoStartX:depot,cargoEndX:depot,
    objectives:cases.map((x,i) => target('sample-' + i,'supply','Caisson ' + (i+1),x,56)),
    depot:target('deposit','depot','Chambre étanche',depot,76,108),
    exit:target('airlock','exit','Sas d’extraction',exit,126,108) };
}

const routes = [
  ['sabotage-core','SABOTAGE · CŒUR','bioforge',135,545,
    'Coupez les deux alimentations puis neutralisez le noyau. Dégagez le périmètre de chaque console avant de maintenir Interagir.',
    {kind:'relay',startX:210,cargoStartX:210,cargoEndX:210,relayPressureV218:true,objectives:[
      relay('feed','Alimentation ouest',210),relay('return','Alimentation est',1270),relay('core','Noyau',735)]},
    [['robot-xeno-obsidian','robot-xeno-ivory','robot-xeno-tactical'],['xeno-praetorian-serpentine','xeno-albino-serpentine','xeno-elephant']]],
  ['sabotage-grid','SABOTAGE · DÉRIVATION','synthetic-bay',110,570,
    'Surchargez les trois circuits dans l’ordre de votre choix. Maintenez Interagir pendant la fenêtre indiquée. Une charge partielle retombe hors fenêtre.',
    {kind:'beacon',startX:715,cargoStartX:715,cargoEndX:715,objectives:[
      pulse('fuse','Fusible',715,0),pulse('bus','Bus de commande',185,230),pulse('lock','Verrou de puissance',1250,475)]},
    [['robot-xeno-sakura','robot-xeno-amethyst','robot-xeno-crimson'],['robot-xeno-crown','robot-xeno-revenant','xeno-flying-azure']]],
  ['rescue-medical','SAUVETAGE · INFIRMERIE','medical',150,580,
    'Accompagnez la capsule vers l’est en maintenant Interagir. Aux deux arrêts, réveillez le survivant puis levez le verrou médical. Les contacts proches endommagent la capsule.',
    evacuation(195,300,1290,false),
    [['xeno-serpentine','xeno-albino-serpentine','xeno-hri'],['queen-xeno-serpentine','hatsune-born-xeno','mother-xeno']]],
  ['rescue-cryo','SAUVETAGE · CRYOGÉNIE','cryo',140,605,
    'Escortez la capsule vers l’ouest. Aux arrêts, activez la réanimation puis scellez le sas. Maintenez Interagir au contact de la cible. Éloignez les chargeurs de la capsule.',
    evacuation(1320,1190,175,true),
    [['dinho-variant','xeno-elephant','robot-xeno-ivory'],['robot-xeno-revenant','xeno-flying-crown','red-devil-xeno']]],
  ['extraction-shuttle','EXTRACTION · NAVETTE','ship-extraction',72,595,
    'Rapportez deux caissons à la chambre centrale, un par trajet, puis ouvrez le sas est avant la fin des 72 secondes. Maintenez Interagir à chaque poste.',
    extraction([185,1210],710,1410),
    [['xeno-flying-azure','xeno-flying-crown'],['robot-xeno-obsidian','robot-xeno-crimson','xeno-hri']]],
  ['extraction-pods','EXTRACTION · CAPSULES','escape-pods',96,625,
    'Collectez trois caissons et livrez-les séparément au dépôt est. Rejoignez le sas ouest avant la fin des 96 secondes. Maintenez Interagir à chaque poste.',
    extraction([1310,560,185],915,125),
    [['xeno-praetorian-serpentine','dinho-variant','robot-xeno-tactical'],['red-devil-xeno','mother-xeno','robot-xeno-crown']]]
];
const operations = [], protocols = [];
for (const [slug,label,stage,roundSeconds,reward,orders,mission,groups] of routes) {
  const title = 'BIOFORGE · ' + label, id = 'xth253-bioforge-' + slug;
  const description = orders + ' Les 22 spécimens sont prêtés pour cette opération.';
  const shared = { title,label:title,description,roundSeconds,reward,stageId:'xt179-' + stage,difficulty:'easy',
    factionId:'rival-lab',canonStatus:'original-tantalus-simulation',canonExact:false,referenceV253:true };
  const waves = [wave(0,'INTERCEPTION',groups[0],19,.16),wave(1,'CONTRE-ATTAQUE',groups[1],25,.21)];
  const opponentIds = waves.flatMap(w => w.opponentIds);
  protocols.push({ ...shared,id,waves,opponentIds,totalEnemies:opponentIds.length,eventFamily:'reference-' + mission.kind });
  operations.push({ ...shared,id:'xto253-bioforge-' + slug,hordeProtocolId:id,instruction:orders,revision:253,...mission });
}
export const XENO_TRIALS_REFERENCE_ROUTES_V253 = freeze(operations);
export const XENO_TRIALS_REFERENCE_PATROLS_V253 = freeze(protocols);
export const getXenoTrialsReferenceRouteV253 = id => operations.find(o => o.id === id) || null;
export const getXenoTrialsReferencePatrolV253 = id => protocols.find(p => p.id === id) || null;
