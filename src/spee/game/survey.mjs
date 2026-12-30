// V201 — Free exploration of the March of Ophir: four landing grounds on each solid world, walked in any order, at one's own pace.
// Pure rules. Worlds, places and finds are original to this game.
import {composeMission,WORLDS} from './catalog.mjs';
const f=Object.freeze,G=(fr,en,findFr,findEn,threat={})=>f({fr,en,findFr,findEn,threat:f(threat)});
export const GROUNDS=f({
 'OR-12':f([
  G('Le champ d\'antennes','The antenna field','Toutes les antennes pointent vers le sol. Quelqu\'un les a tournées à la main.','Every antenna points at the ground. Someone turned them by hand.'),
  G('La route inachevée','The unfinished road','La route s\'arrête à une borne gravée de quarante-deux prénoms.','The road ends at a marker carved with forty-two first names.'),
  G('Le bassin de décantation','The settling basin','L\'eau est propre. Les filtres ont été changés la semaine dernière.','The water is clean. The filters were changed last week.',{pirate:3}),
  G('Le vieux chantier','The old works','Une grue tient encore sa dernière charge : une cloche d\'école.','A crane still holds its last load: a school bell.')]),
 'OR-17':f([
  G('Les cheminées froides','The cold stacks','Sous la cendre, un sol carrelé. On vivait ici avant l\'éruption.','Under the ash, a tiled floor. People lived here before the eruption.'),
  G('La coulée de verre','The glass flow','Le verre noir garde l\'empreinte nette d\'une chenille de transport.','The black glass holds the clean print of a hauler\'s track.'),
  G('La station sismique','The seismic station','Le sismographe trace un battement régulier. Toutes les onze minutes.','The seismograph draws a steady beat. Every eleven minutes.',{pirate:4}),
  G('La faille rouge','The red rift','La faille souffle un air respirable. Personne ne sait d\'où il vient.','The rift breathes air fit for lungs. Nobody knows where it comes from.')]),
 'OR-22':f([
  G('Le glacier bleu','The blue glacier','Des bulles d\'air vieilles de trois millions d\'années, et une seule botte.','Air bubbles three million years old, and a single boot.'),
  G('Les balises éteintes','The dead beacons','Les balises ont été coupées une à une, dans l\'ordre, en marchant.','The beacons were switched off one by one, in order, on foot.',{merc:3}),
  G('L\'abri du géologue','The geologist\'s shelter','Le carnet s\'arrête au milieu d\'une phrase sur le vent.','The notebook stops in the middle of a sentence about the wind.'),
  G('Le lac sous la glace','The lake under the ice','Le sonar trouve un fond plat, trop plat, sur quatre kilomètres.','The sonar finds a flat bottom, too flat, for four kilometres.')]),
 'OR-29':f([
  G('L\'estran','The tidal flat','La marée découvre des pieux plantés en cercle, sans une trace d\'outil.','The tide uncovers stakes set in a circle, without a tool mark.'),
  G('La jetée noyée','The drowned pier','La jetée est plus longue que sur les plans de la colonie.','The pier is longer than on the colony\'s plans.'),
  G('Les roseaux','The reeds','Les roseaux se couchent avant le vent, jamais après.','The reeds lie down before the wind, never after.',{merc:3}),
  G('Le phare','The lighthouse','Le feu n\'a pas de lampe. Il brille quand même, faiblement, à l\'aube.','The light has no lamp. It still glows, faintly, at dawn.')]),
 'OR-36':f([
  G('Le puits numéro neuf','Shaft number nine','Le treuil a remonté une cage vide, fermée de l\'intérieur.','The winch brought up an empty cage, locked from the inside.',{merc:4}),
  G('La plaine de sel','The salt plain','Des pas traversent la plaine. Ils commencent au milieu.','Footprints cross the plain. They begin in the middle.'),
  G('Le dépôt de carottes','The core store','Une carotte de forage contient un fil de cuivre tressé.','One drill core holds a braided copper wire.'),
  G('Le belvédère','The overlook','D\'ici, les carrières dessinent une figure que personne n\'a voulue.','From here the quarries draw a figure nobody intended.')]),
 'OR-41':f([
  G('La grande pâture','The great pasture','Assez d\'herbe pour mille bêtes. Solstice peut tenir l\'hiver.','Grass enough for a thousand head. Solstice can last the winter.'),
  G('Les pierres debout','The standing stones','Simple érosion, dit le relevé. Alden-3 n\'a pas signé le relevé.','Plain erosion, says the survey. Alden-3 did not sign the survey.'),
  G('La source chaude','The hot spring','Quarante degrés toute l\'année. Les colons y ont déjà posé un banc.','Forty degrees all year. The settlers have already put a bench there.'),
  G('Le col','The pass','Le seul passage vers le nord, et la seule vue sur toute la colonie.','The only way north, and the only view of the whole colony.')])
});
export const SURVEY_AFTER=2,SURVEY_TOTAL=Object.values(GROUNDS).reduce((n,g)=>n+g.length,0);
export const surveyId=(worldId,i)=>`survey:${worldId}:${i}`;
export function groundOf(id){const [k,w,i]=String(id).split(':'),g=k==='survey'?GROUNDS[w]?.[Number(i)]:null;return g?{...g,worldId:w,index:Number(i)}:null;}
export function surveyMission(id){
 const g=groundOf(id);if(!g)throw Error('Unknown landing ground');const w=WORLDS[g.worldId],o=(type,stage,fr,en)=>({type,id:stage,stage,fr,en});
 return composeMission(id,'survey',g.worldId,[o('scan','sv_ground','Relever le terrain','Survey the ground'),o('scan','sv_trace','Suivre la trace','Follow the trace'),o('use','sv_beacon','Poser la borne de la Marche','Set the marker of the March')],
  [`${g.fr} — ${w.fr.split(',')[0]}`,`${g.en} — ${w.en.split(',')[0]}`,'Aucun ordre, aucune échéance. Se poser, marcher, noter ce qu\'on trouve.','No orders, no deadline. Land, walk, write down what is there.','surface',g.threat,{}],{after:SURVEY_AFTER,reward:45+Object.values(g.threat).reduce((a,b)=>a+b,0)*8,currency:'civil_credits'});
}
export const surveyMissions=()=>Object.entries(GROUNDS).flatMap(([w,g])=>g.map((_,i)=>surveyMission(surveyId(w,i))));
