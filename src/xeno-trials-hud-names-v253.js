import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsRecruitV230 } from './xeno-trials-recruits-v230.js';

// Presentation only. Entries are keyed by roster identity, never slot or
// portrait. Names that already fit keep the game's own localized spelling.
const names = new Map([
  ['predalien', 'Predalien Primal Hunt'],
  ['queen', 'Reine mobile', 'Mobile Queen'],
  ['crusher-acm', 'Crusher ACM'],
  ['stalker-arcade', 'Stalker Arcade'],
  ['armored-joe', 'Working Joe blindé', 'Armored Working Joe'],
  ['combat-synth', 'Synth combat blindé', 'Armored Combat Synth'],
  ['armored-runner', 'Runner blindé', 'Armored Runner'],
  ['armored-ravager', 'Ravager blindé', 'Armored Ravager'],
  ['armored-foundry-crusher', 'Foundry Crusher bl.', 'Arm. Foundry Crusher'],
  ['armored-caravan-stalker', 'Caravan Stalker bl.', 'Arm. Caravan Stalker'],
  ['armored-red', 'Xéno rouge blindé', 'Armored Red Xeno'],
  ['armored-k-series', 'K-Series jaune blindé', 'Armored Yellow K'],
  ['user-antilope', 'Xeno-Antilope', 'Xeno-Antelope'],
  ['user-carrier', 'Carrier chargé', 'Loaded Carrier'],
  ['user-pale-spined', 'Épines pâles', 'Pale Spines'],
  ['user-tiger-biped', 'Bipède tigre', 'Tiger Biped'],
  ['user-raised-crest', 'Crête relevée', 'Raised Crest'],
  ['user-bulbous-quadruped', 'Quadrupède bulbeux', 'Bulbous Quadruped'],
  ['user-black-bone-raptor', 'Rapace noir et os', 'Black & Bone Raptor'],
  ['user-blue-violet-biped', 'Bipède bleu-violet', 'Blue-Violet Biped'],
  ['user-skeletal-quadruped', 'Quadrupède osseux', 'Skeletal Quadruped'],
  ['user-red-horned', 'Quadrupède cornu', 'Red Horned Quadruped'],
  ['user-open-crest', 'Crête ajourée', 'Openwork Crest'],
  ['user-green-dome', 'Dôme verdoyant', 'Verdant Dome'],
  ['user-violet-lobes', 'Lobes violets', 'Violet Lobes'],
  ['user-green-vesicles', 'Vésicules vertes', 'Green Vesicles'],
  ['user-black-dome', 'Dôme noir', 'Black Dome'],
  ['user-black-fin', 'Nageoire noire', 'Black Fin'],
  ['user-orange-biped', 'Bipède brun-orange', 'Brown-Orange Biped'],
  ['user-unclassified-multiarm', 'Xéno multibras', 'Multiarm Xeno'],
  ['user-flesh-experiment', 'Expérience Flesh', 'Flesh Experiment'],
  ['user-renaissance', 'Exp. Renaissance', 'Renaissance Exp.'],
  ['import-joe-classic', 'Working Joe Classic'],
  ['import-joe-battle', 'Working Joe Battle'],
  ['import-joe-hazmat', 'Working Joe Hazmat'],
  ['import-joe-tactical', 'Working Joe Tactical'],
  ['import-blue-drone', 'Blueluminescent Drone'],
  ['import-blue-queen', 'Blueluminescent Queen'],
  ['import-engineer-armorsuit', 'Engineer Armure', 'Engineer Armor Suit'],
  ['import-engineer-battlesuit', 'Engineer Bataille', 'Engineer Battle Suit'],
  ['import-engineer-behemotsuit', 'Engineer Behemot'],
  ['import-engineer-ceremonialsuit', 'Engineer Cérémonie', 'Ceremonial Engineer'],
  ['import-engineer-mala-kak', 'Engineer Mala’kak'],
  ['import-engineer-original-space-jokey-variant', 'Space Jockey Original'],
  ['import-engineer-respirator', 'Engineer Respirateur', 'Engineer Respirator'],
  ['import-engineer-spacejokey', 'Space Jockey'],
  ['import-engineer-suit-open', 'Engineer Suit Open', 'Engineer Open Suit'],
  ['import-engineer-wararmor', 'Engineer Guerre', 'Engineer War Armor'],
  ['import-engineer-woman', 'Engineer Femme', 'Female Engineer'],
  ['import-synth-jerri-1', 'Jerri I'],
  ['import-synth-jerri-2', 'Jerri II'],
  ['import-wy-apesuit', 'WY Tenue APE', 'WY APE Suit'],
  ['import-wy-covenant-david', 'David Covenant'],
  ['import-alien-king-from-alien-extemrination', 'King Extermination'],
  ['import-green-alien-king', 'Alien King vert', 'Green Alien King'],
  ['import-xeno-gorillaxeno', 'Gorilla Xeno'],
  ['import-xeno-kingrogue', 'Rogue King'],
  ['import-xeno-spacejokeygiant', 'Xéno Jockey géant', 'Giant Jockey Xeno'],
  ['import-game-afe-synth-warden', 'Synth Warden AFE'],
  ['import-game-afe2-warden', 'Warden AFE2'],
  ['import-game-dd-wy-commando', 'WY Commando'],
  ['import-game-dd-guardian', 'Guardian Darwin Era'],
  ['afe2-engineer-hybrid', 'Engineer hybride', 'Engineer Hybrid'],
  ['import-xeno-titan-queen-nolegs', 'Titan Queen NoLegs'],
  ['synth-automated-powerloader', 'Power Loader auto', 'Auto Power Loader'],
  ['dd-darwin-era-cultist', 'Cultiste Darwin Era', 'Darwin Era Cultist'],
  ['drive-v123-acm-boiler', 'Boiler ACM'],
  ['drive-v123-acm-crusher', 'Crusher ACM Alt.'],
  ['drive-v123-afe-burster', 'Burster AFE'],
  ['drive-v123-afe-prowler', 'Prowler AFE'],
  ['drive-v123-afe-runner', 'Runner AFE'],
  ['drive-v123-afe-spitter', 'Spitter AFE'],
  ['drive-v123-comic-rogue-king', 'Rogue King BD', 'Rogue King Comics'],
  ['drive-v123-creature-alien3-runner', 'Runner Dog Alien'],
  ['drive-v123-creature-aliens-queen-mobile', 'Reine Aliens', 'Aliens Queen'],
  ['drive-v123-creature-prometheus-engineer-biosuit', 'Engineer Biosuit'],
  ['drive-v123-kenner-gorilla', 'Gorilla Alien Kenner'],
  ['drive-v123-neca-panther-kenner-tribute-v14', 'Panther Alien NECA'],
  ['drive-v123-neca-rhino-kenner-orange-v14', 'Rhino Alien orange', 'Orange Rhino Alien'],
  ['drive-v123-neca-rhino-kenner-version2-blue-v14', 'Rhino Alien bleu', 'Blue Rhino Alien'],
  ['drive-v123-game-working-joe-hazard', 'Joe Protection', 'Working Joe Hazard'],
  ['drive-v123-game-working-joe-standard', 'Working Joe Standard'],
  ['drive-v123-prometheus-engineer-chair-suit-v16', 'Engineer Pilote', 'Engineer Pilot'],
  ['drive-v123-game-combat-synthetic-avp2', 'Synth combat AvP2', 'Combat Synth AvP2'],
  ['mire-v210-scorched', 'Scorched'],
  ['mire-v209-neomorph', 'Neomorph adulte', 'Adult Neomorph'],
  ['mire-v209-praetorian', 'Praetorian MIRE'],
  ['mire-v210-praetorian-avp', 'Praetorian AvP 2000'],
  ['mire-v210-praetorian-afe', 'Praetorian AFE'],
  ['mire-v210-praetorian-afe2', 'Praetorian AFE2'],
  ['mire-v209-six', 'Specimen Six'],
  ['mire-v210-striker', 'Striker']
].map(([id, fr, en = fr]) => [id, { fr, en }]));

const variants = {
  albino: ['albino', 'Albino'], cryo: ['cryo', 'Cryo'], armored: ['blindé', 'Armored'], acid: ['acide', 'Acid']
};
const forms = {
  joe: ['Working Joe'], 'combat-synth': ['Synth combat', 'Combat Synth'], six: ['Six'], monica: ['Monica'],
  ripper: ['Ripper'], 'ripper-queen': ['Reine Ripper', 'Ripper Queen'], queen: ['Reine', 'Queen'],
  'k-series': ['K-Series jaune', 'Yellow K-Series'], 'foundry-crusher': ['Foundry Crusher'],
  'reef-stalker': ['Reef Stalker'], 'pale-hunter': ['Pale Hunter'], 'dust-runner': ['Dust Runner'],
  'salvage-brute': ['Salvage Brute'], 'caravan-stalker': ['Caravan Stalker']
};

export function getXenoTrialsHudNameV253(value, language = 'fr') {
  const fighter = typeof value === 'string' ? getXenoTrialsFighterV96(value) : value;
  if (!fighter?.id) return '';
  const id = fighter.id, english = language === 'en';
  const alias = names.get(id);
  if (alias) return english ? alias.en : alias.fr;
  const recruit = getXenoTrialsRecruitV230(id);
  const full = (english ? recruit?.labelEn ?? fighter.labelEn : null) ?? recruit?.label ?? fighter.label;
  if (!full) return '';
  const variant = /^(albino|cryo|armored|acid)-(.+)$/.exec(id);
  if (variant) {
    const [, family, form] = variant;
    const [fr, en = fr] = forms[form] || [full.split(' — ')[0]];
    const [suffix, prefix] = variants[family];
    return english ? prefix + ' ' + en : fr + ' ' + (family === 'armored' && form === 'ripper-queen' ? 'blindée' : suffix);
  }
  // Strip a known source annotation only when it is the final segment.
  return full.replace(/ — (adaptation|interprétation|reconstruction|référence utilisateur|Altered)$/, '');
}

export function getXenoTrialsHudNameSizeV253(name) {
  return name.length > 16 ? 'long' : name.length > 12 ? 'medium' : 'short';
}
