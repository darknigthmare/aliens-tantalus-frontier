// C-02. Reference keys link the project's V110/V117 worksheets to practice
// targets. Names, movements and values below are SPEE exercise design only.
// These solids never enter the campaign catalogue or a historical archive.
const freeze=Object.freeze;
const trials={},groups={};
function add(kind,source,lineage,label,shape,style,ability,body,options={}){
 const [fr,en]=label,[hp,speed,damage,reach,height]=body;
 const machine=['machine','automaton'].includes(lineage),human=lineage==='human',unit=machine||human;
 const spec=freeze({source,lineage,fr,en,shape,style,ability,machine,muzzleY:height*(lineage==='automaton'?.76:.74),...options});
 trials[kind]=freeze({hp,speed,damage,reach,height,spec,
  ...(unit?{family:'unit',archetype:machine?'simulated_machine':options.rifle?'wy_mercenary':'seegson_security',
   ranged:!['strike','detonate','repair','control','wait'].includes(ability)}:
   {family:'xeno',caste:['warrior','runner','praetorian','queen'].includes(style)?style:'drone',
    acid:lineage==='hive'&&ability!=='detonate'?.75:0})});
}
const brood=(kind,key,label,shape,style,ability,body,extra)=>add(kind,key,'hive',label,shape,style,ability,body,extra);
const mutant=(kind,key,label,shape,style,ability,body,extra)=>add(kind,key,'mutant',label,shape,style,ability,body,extra);
const machine=(kind,key,label,shape,style,ability,body,extra)=>add(kind,key,'machine',label,shape,style,ability,body,extra);
const robot=(kind,key,label,shape,style,ability,body,extra)=>add(kind,'afe2/'+key,'automaton',label,shape,style,ability,body,extra);
const guard=(kind,key,label,shape,style,ability,body,extra)=>add(kind,'dark-descent/'+key,'human',label,shape,style,ability,body,extra);

// Distinct bodies and attack timelines. A heavy walker is not a renamed queen.
brood('spitter','afe1/spitter',['Cracheur','Spitter'],'sac','spitter','spit',[92,3.8,14,1.42,1.74],{speedMps:12});
brood('splitSpit','afe1/irradiated-spitter',['Salve corrosive','Corrosive fan'],'fan','spitter','spit',[145,3.3,11,1.35,1.9],{speedMps:11,fan:3,pool:1.55});
brood('hunter3','afe1/three',['Trois assauts','Three lunges'],'spur','prowler','repeat',[255,4.7,14,1.6,1.71]);
brood('prowler','afe1/prowler',['Bondissant','Pouncer'],'fold','prowler','wait',[110,4.8,21,1.48,1.24]);
brood('burster','afe1/burster',['Poche acide','Acid bladder'],'sac','runner','detonate',[78,5,28,2.4,1.13],{blast:3.1,pool:1.52});
brood('exploder','afe2/exploder',['Rupture','Rupture'],'fan','runner','detonate',[131,3.65,38,2.9,1.6],{blast:4.2,pool:2});
brood('boiler','acm/boiler',['Poche instable','Unstable sac'],'sac','drone','detonate',[90,2.9,27,2.64,1.24],{blast:4.1,pool:2.1,ruptures:true});
brood('lurker','acm/lurker',['À l’affût','Lurker'],'fold','lurker','wait',[100,4.2,17,1.58,1.31],{ambush:5.7});
brood('siren','afe2/siren',['Guetteur sonore','Alarm sentry'],'fan','warrior','alarm',[132,3.4,12,1.63,1.98]);
brood('shieldBeast','afe2/warden',['Garde du nid','Nest guard'],'shield','praetorian','strike',[244,3.15,21,2.15,2.21]);
brood('tower','dark-descent/titan',['Colosse','Colossus'],'tower','crusher','stomp',[940,2.8,30,3,4.21],{blast:4.75});

mutant('carapace','afe1/pathogen-husk',['Mue','Moult'],'shell','neomorph','shed',[158,3.45,17,1.5,1.65]);
mutant('gasbag','afe2/gasbag',['Poche de brume','Mist bladder'],'sac','mist','mist',[107,2.6,5,1.39,1.7],{speedMps:8});
mutant('popper','afe1/pathogen-popper',['Éclat','Popper'],'ball','runner','detonate',[40,5.55,20,1.94,.76],{blast:2.75});
mutant('blight','afe1/pathogen-blight',['Projeteur','Lobber'],'fan','mist','spit',[120,3.7,17,1.57,1.91],{speedMps:8.5,loft:2.2});
mutant('sprint','afe1/pathogen-runner',['Coureur pâle','Pale runner'],'fold','runner','strike',[68,6.45,13,1.57,1.21]);
mutant('shadow','afe1/pathogen-stalker',['Traqueur pâle','Pale ambusher'],'spur','lurker','wait',[175,4.75,22,1.79,1.69],{ambush:8.4});
mutant('ram','afe1/pathogen-brute',['Mastodonte','Juggernaut'],'tower','crusher','strike',[408,4.4,25,2.1,2.38]);
mutant('mutantMatron','afe1/pathogen-queen',['Matriarche pâle','Pale matriarch'],'fan','queen','mist',[820,3.16,28,2.83,3.55],{speedMps:11.4,loft:1.66});
mutant('harbinger','afe2/harbinger',['Éclaireur pâle','Pale scout'],'fan','neomorph','alarm',[166,4.4,17,1.73,2.36]);
mutant('goliath','afe2/engineer-hybrid',['Marteau','Hammer'],'tower','praetorian','stomp',[415,3.1,26,2,2.88],{blast:4});

// Service units repair once from a finite reserve. They are separate from
// Seegson's Working Joe and do not inherit that unit's voice, grip or armour.
machine('fitter','afe1/maintenance-synth',['Réparateur','Repair unit'],'pack','fitter','repair',[99,2.66,10,1.36,1.82],{reserve:68,plate:.2});
machine('worker','afe2/wey-yu-worker',['Manutentionnaire','Cargo handler'],'fork','worker','control',[129,2.52,15,1.91,1.85],{plate:.28});
machine('relay','afe1/synth-warden',['Relais tactique','Tactical relay'],'mast','relay','link',[163,2.2,9,21,1.91],{plate:.31});
machine('arcRelay','afe1/overcharged-warden',['Relais en surcharge','Overloaded relay'],'coils','relay','arc',[195,2.43,16,12,1.94],{plate:.4});
machine('lineUnit','afe1/trooper',['Unité de ligne','Line unit'],'rifle','rifle','burst',[93,2.5,7,23,1.86],{plate:.21});
machine('gate','afe1/guard',['Garde de sas','Hatch guard'],'shield','praetorian','strike',[178,2.05,18,1.68,1.94],{plate:.24});
machine('restrain','afe1/containment',['Confinement','Containment'],'fork','restraint','control',[168,2.3,9,2.34,1.94],{plate:.34});
machine('fuse','afe1/detonator',['Charge à retard','Timed charge'],'pack','fuse','detonate',[91,3.75,34,2.7,1.78],{plate:.16,blast:4.12});
machine('marksman','afe1/sniper',['Tir de précision','Precision fire'],'scope','shooter','beam',[106,1.94,25,36,1.85],{plate:.16});
machine('burner','afe1/incinerator',['Jet thermique','Thermal jet'],'tank','burner','torch',[196,2.4,10,7.3,1.95],{plate:.33});
machine('support','afe1/heavy',['Appui lourd','Heavy support'],'barrel','heavy','burst',[249,1.74,7,21,2.02],{plate:.43,burst:6});
machine('shockUnit','afe2/enforcer',['Suppression','Suppression'],'coils','rifle','burst',[144,2.2,9,19,1.89],{plate:.26,burst:2});
machine('custodian','dark-descent/daniel-series',['Protection de zone','Area defence'],'mast','fitter','repair',[141,2.66,13,1.5,1.86],{plate:.29,reserve:41});

robot('spider','spider',['Châssis bas','Low chassis'],'tripod','runner','strike',[75,5.9,11,1.42,.84],{plate:.13});
robot('suppressor','peacekeeper',['Sentinelle mobile','Mobile sentry'],'turret','rifle','burst',[141,2.2,7,23,1.5],{plate:.21,burst:4});
robot('pursuer','huntsman',['Châssis de poursuite','Pursuit chassis'],'tripod','prowler','wait',[122,5.2,19,1.68,1.05],{plate:.28,ambush:8.7});
robot('bunker','bulwark',['Écran mobile','Mobile cover'],'shield','crusher','strike',[297,2.7,23,1.92,1.74],{plate:.41});
robot('jet','igniter',['Brûleur mobile','Mobile burner'],'tank','burner','torch',[137,3.2,9,6.85,1.51],{plate:.19});
robot('mortar','bombardier',['Tir courbe','Arcing fire'],'mortar','gunner','bomb',[158,2.33,26,26,1.67],{plate:.32,blast:3.1,loft:2.25,speedMps:10});

guard('patrol','wy-private-security',['Sécurité privée','Private security'],'rifle','patrol','rifle',[88,2.89,6,16,1.82]);
guard('section','wy-commando',['Section de choc','Assault section'],'scope','leader','rifle',[120,2.84,8,24,1.86],{rifle:true});
guard('mentor','numinous',['Meneur','Rally leader'],'mast','leader','rally',[106,2.8,6,18,1.89],{rifle:true});
guard('sentry','guardian',['Vigile','Watchman'],'shield','guardian','rifle',[149,2.2,7,18,1.86]);
guard('partisan','cultist',['Irrégulier','Irregular'],'rifle','militia','rifle',[78,3.1,5,17,1.8]);
export const ENCOUNTER_PROFILES=freeze(trials);

const group=(key,fr,en)=>groups[key]=freeze({key,fr,en});
group('field','Terrain','Field');
group('hive','Ruche','Hive');
group('mutant','Mutations','Mutants');
group('machine','Synthétiques','Synthetics');
group('automaton','Automates','Automata');
group('human','Sections','Squads');
export const DRILL_GROUPS=freeze(groups);
const tactics={
 strike:['Décalez-vous à l’armé du coup.','Step away as the strike winds up.'],
 wait:['Au repos, le détecteur ne le voit plus. Gardez une échappée latérale.','Stationary contacts drop off the tracker. Leave room to sidestep.'],
 repeat:['Gardez de la place pour trois bonds successifs.','Leave enough room to evade three successive leaps.'],
 spit:['Surveillez les trajectoires et les flaques.','Watch the flight path and the puddles.'],
 mist:['Quittez le nuage avant de reprendre la visée.','Move clear of the cloud before aiming again.'],
 detonate:['Rompez le contact derrière un couvert plein.','Break contact behind solid cover.'],
 alarm:['Interrompez le cri qui rallie le groupe.','Interrupt the call that rallies the pack.'],
 stomp:['Sortez de la zone de choc ou passez derrière un mur.','Clear the impact area or get behind a wall.'],
 shed:['À mi-vie, la seconde enveloppe accélère.','At half strength the lighter body accelerates.'],
 repair:['Interrompez la réparation, ou épuisez sa réserve.','Interrupt the repair or exhaust the reserve.'],
 control:['Esquivez les bras tendus. Une impulsion coupe le moteur.','Dodge the extended arms. A pulse stops the motor.'],
 link:['Coupez le relais de tir avant d’approcher.','Disable the fire-control relay before closing in.'],
 arc:['Éloignez-vous du relais en charge ou coupez sa ligne de vue.','Back away while the relay charges or break line of sight.'],
 burst:['Changez de couvert entre les salves.','Change cover between bursts.'],
 beam:['Sortez du faisceau avant la décharge.','Clear the beam before the shot.'],
 torch:['Restez hors du cône et contournez les réservoirs.','Stay outside the cone and flank the tanks.'],
 bomb:['Suivez l’arc du projectile et sortez du rayon d’impact.','Track the arc and clear the blast area.'],
 rifle:['Vous pouvez obtenir une reddition. Épargnez qui baisse son arme.','Surrender is possible. Spare anyone who lowers their weapon.'],
 rally:['Le meneur rassure les alliés proches. Séparez la section.','The leader rallies nearby allies. Split the squad.'],
 crest:['Évitez la charge, puis visez le flanc ou les pattes.','Dodge the charge, then aim for legs or flanks.']
};
const support={
 siren:['warrior','runner'],shieldBeast:['drone','warrior'],harbinger:['sprint','popper'],mutantMatron:['sprint'],
 fitter:['lineUnit'],custodian:['shockUnit'],relay:['lineUnit','lineUnit'],arcRelay:['lineUnit'],
 patrol:['patrol'],section:['patrol'],mentor:['partisan','sentry'],sentry:['partisan'],partisan:['partisan']
};
const sheets={};
function sheet(id,group,fr,en,tip,others=[]){
 const [hintFr,hintEn]=typeof tip==='string'?tactics[tip]:tip;
 sheets[id]=freeze({id,group,fr,en,hintFr,hintEn,kinds:freeze([id,...others]),source:trials[id]?.spec.source??null});
}
sheet('drone','field','Attaque basse','Low attack',['Éclairez-le et observez le pas de côté.','Keep it lit and watch the sidestep.']);
sheet('warrior','field','Chasse en groupe','Pack hunt',['Les blessures rallient les alliés à portée.','Injury draws the nearby pack.'],['warrior','drone']);
sheet('runner','field','Bond en course','Running leap','wait');
sheet('facehugger','field','Dégagement','Break free',['Écartez-vous au saut. Si le contact tient, répétez Utiliser.','Dodge the leap. If caught, press Use repeatedly.'],['facehugger']);
sheet('crusher','field','Charge frontale','Frontal charge','crest');
sheet('praetorian','field','Garde rapprochée','Close guard','crest',['warrior']);
sheet('queen','field','Défense du nid','Nest defence',['Évitez le balayage et gardez des réserves pour les deux rappels.','Avoid the sweep and keep reserves for both calls.'],['drone']);
sheet('neomorph','field','Bond pâle','Pale leap',['Esquivez le saut en diagonale.','Sidestep the incoming leap.']);
sheet('joe','field','Contrôle d’accès','Access control',['Visez la tête ou interrompez la prise avec une impulsion.','Aim high or interrupt the grip with a pulse.']);
sheet('merc','field','Feu croisé','Crossfire','rifle',['merc']);
for(const [id,p] of Object.entries(trials)){
 const {lineage,fr,en,ability,style}=p.spec;
 sheet(id,lineage,fr,en,ability==='strike'&&['crusher','praetorian'].includes(style)?'crest':ability,support[id]);
}
export const DRILL_SHEETS=freeze(sheets);
export function drillSpec(token){
 if(typeof token!=='string'||!token.startsWith('contact-'))return null;
 const id=token.slice(8);
 if(!Object.hasOwn(sheets,id))throw Error('Unknown practice contact');
 return sheets[id];
}
