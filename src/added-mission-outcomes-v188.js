// V188 — owner decision MD-1 of 2026-11-29: every outcome recorded by the eleven missions added by bible
// §5.9-§5.10 (`storyCampaignV188.addedMissionsV188`, src/added-missions-v188.js) and by « Le quai nord »
// (`storyCampaignV188.quaiNordV188`) has a visible later effect, announced to the player where it applies.
//
// Pure, no DOM. Nothing is written to the save: each effect is read from the records already kept (additive
// fields, absent from older saves), so an old save without them plays exactly as before, and a save that
// completed a mission before this lot gets the effect at once. The consumers:
//   (a) « La route du dépôt » approach → Act IV `special-black-cocoon`: the surface exit scouted on the
//       depot road starts half done (drain → cooling valve, fence → industrial ladder), with a marker and a
//       radio line (added-missions-runtime-v188.js applies it on top of the Black Cocoon layer);
//   (b) « Le moyeu » → S4 starts with the CASSIUS core valve open (2 sector valves left, not 3);
//   (c) « L'atterrissage » intel → war council: counted troops (+3 s at the bridge), known gear (+20 armour
//       at each final mission), written order (Vega follows Echo-9 from 50 trust instead of 55);
//   (d) Kessler's belongings → the ECHO-8 locker aboard the Tantalus (note, drawing, Tamsin Velez's line);
//   (e) stalls held on the night of the ring → Grue's market: purchase stock per cycle;
//   (f) airlock 7 purged → station security +10 (−1 risk on station operations, existing rule);
//   (g) the classroom → Port-Méridien stability (applied at the debrief) and the class held in the common hall;
//   (h) the cisterns → supplies (debrief) and the briefing of « Le converti » (`colony-a-ferro`): the water is ruled out;
//   (i) the register → Wren's testimony in the QZ17 file carries the torn page (no new piece);
//   (j) the last farm → population and supplies (debrief);
//   (k) the administrator → the Asphodèle front reads what Ivarsson signed and what was imposed (no new piece);
//   (l) « Le quai nord » survivors → Port-Méridien's population (colony-reconstruction-v188.js) and the roll call.
// All values are [PROPOSÉ].
import { addedMissionRecordV188 } from './added-missions-v188.js';
import { normalizeStoryQuaiNordV188 } from './story-quai-nord-state-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

/** [PROPOSÉ] sizes of the effects. */
export const ADDED_OUTCOME_VALUES_V188 = Object.freeze({
  depotHeadStart: .5, // fraction of the scouted exit's hold already done in Act IV
  councilBridgeSeconds: 3, councilArmour: 20, councilVegaThreshold: 50, vegaThreshold: 55,
  airlockSecurity: 10, grueStock: Object.freeze([0, 1, 1, 2]) // purchase stock per cycle by stalls held (0-3)
});
const V = ADDED_OUTCOME_VALUES_V188;

// —— (a) Act IV start point ——
/** The exit of Act IV scouted on the depot road: { approach, route, prop, progressKey, preset, total } or null. */
export function addedDepotExitV188(save) {
  const approach = addedMissionRecordV188(save, 'story-route-depot')?.approach;
  if (approach === 'drain') return Object.freeze({ approach, route: 'cooling', prop: 'cooling', progressKey: 'valveProgress', total: 3, preset: 3 * V.depotHeadStart });
  if (approach === 'fence') return Object.freeze({ approach, route: 'industrial', prop: 'industrial', progressKey: 'liftProgress', total: 6, preset: 6 * V.depotHeadStart });
  return null;
}
// —— (b) S4 ——
export const addedS4PressurePrimedV188 = save => addedMissionRecordV188(save, 'story-moyeu')?.pressurePrimed === true;
/** The S4 valve the primed repressurisation leaves open (CASSIUS's core is at the junction). */
export const ADDED_S4_PRIMED_VALVE_V188 = 'junction';
// —— (c) War council ——
export function addedCouncilIntelV188(save) {
  const record = addedMissionRecordV188(save, 'story-recuperation'), intel = record?.intel || [];
  return Object.freeze({ intel: Object.freeze([...intel]), spotted: record?.spotted === true,
    bridgeSeconds: intel.includes('count') ? V.councilBridgeSeconds : 0,
    armour: intel.includes('gear') ? V.councilArmour : 0,
    vegaThreshold: intel.includes('order') ? V.councilVegaThreshold : V.vegaThreshold });
}
// —— (d) ECHO-8 locker ——
export const addedKesslerBelongingsV188 = save => addedMissionRecordV188(save, 'station-a-kessler')?.effects === true;
// —— (e) Grue's market ——
export const addedGrueStallsV188 = save => Math.max(0, Math.min(3, addedMissionRecordV188(save, 'station-a-anneau')?.stalls || 0));
export const addedGrueStockBonusV188 = save => V.grueStock[addedGrueStallsV188(save)] || 0;
// —— (f) station security ——
export const addedAirlockSecurityV188 = save => addedMissionRecordV188(save, 'station-a-sas')?.purged === true ? V.airlockSecurity : 0;
// —— (g)-(k) testimonies and colony ——
export const addedClassroomOpenV188 = save => addedMissionRecordV188(save, 'colony-a-ecole')?.classroom === true;
export const addedWaterRuledOutV188 = save => addedMissionRecordV188(save, 'colony-a-pluie')?.sealed === true;
export const addedRegisterPageMissingV188 = save => addedMissionRecordV188(save, 'colony-a-registre')?.pageMissing === true;
export const addedIvarssonReadV188 = save => addedMissionRecordV188(save, 'station-a-ivarsson')?.read === true;
export const addedFarmRecordV188 = save => addedMissionRecordV188(save, 'colony-a-ferme');
export const addedQuaiNordSurvivorsV188 = save => normalizeStoryQuaiNordV188(save?.storyCampaignV188?.quaiNordV188)?.survivors ?? null;

// —— Player text (FR + EN) ——
const TEXT = Object.freeze({
  title: t('Suites des missions', 'Mission aftermath'),
  empty: t('Aucune suite enregistrée pour l’instant.', 'No aftermath recorded yet.'),
  depot: t('La route du dépôt ({way}) → Acte IV : la sortie {exit} est déjà à moitié préparée.', 'The depot road ({way}) → Act IV: the {exit} exit is already half prepared.'),
  depotWay: Object.freeze({ drain: t('par le fossé', 'through the ditch'), fence: t('par la clôture', 'through the fence') }),
  depotExit: Object.freeze({ cooling: t('du circuit de refroidissement', 'cooling-circuit'), industrial: t('de l’échelle industrielle', 'industrial-ladder') }),
  moyeu: t('Le moyeu → S4 : la vanne du cœur de CASSIUS est ouverte, deux vannes de secteur restent.', 'The hub → S4: the valve at CASSIUS’s core is open, two sector valves remain.'),
  council: t('L’atterrissage → conseil de guerre : {list}.', 'The landing → war council: {list}.'),
  councilNone: t('L’atterrissage → conseil de guerre : rien de rapporté.', 'The landing → war council: nothing brought back.'),
  count: t('effectifs comptés (+3 s au pont)', 'troops counted (+3 s at the bridge)'),
  gear: t('matériel identifié (+20 blindage au départ des missions finales)', 'gear identified (+20 armour at the start of the final missions)'),
  order: t('ordre écrit photographié (Vega suit Echo-9 dès 50 de confiance)', 'written order photographed (Vega follows Echo-9 from 50 trust)'),
  kessler: t('Le casier de Kessler → casier ECHO-8 du Tantalus : photos, lettre et ordre de mission y sont rangés.', 'Kessler’s locker → the Tantalus ECHO-8 locker: photos, letter and mission order are stored there.'),
  grue: t('La nuit de l’anneau → marché de Grue : {stalls}/3 étals tenus, stock d’achat +{n} par cycle.', 'The night of the ring → Grue’s market: {stalls}/3 stalls held, purchase stock +{n} per cycle.'),
  sas: t('Le sas 7 → sécurité de la station +{n} (risque des opérations d’Asphodèle réduit).', 'Airlock 7 → station security +{n} (lower risk on Asphodèle operations).'),
  ecole: t('La salle de classe → Port-Méridien : la classe se tient dans la salle commune (stabilité +2 au retour).', 'The classroom → Port-Méridien: the class meets in the common hall (stability +2 on return).'),
  pluie: t('Les citernes → « Le converti » : l’eau est écartée, la piste des hôtes se confirme (vivres +6 au retour).', 'The cisterns → "The convert": the water is ruled out, the host lead is confirmed (supplies +6 on return).'),
  registre: t('Le registre du port → témoignage de Wren : une page arrachée au registre des navettes (aucune nouvelle pièce).', 'The port register → Wren’s testimony: a page torn from the shuttle register (no new piece).'),
  ferme: t('La dernière ferme → Port-Méridien : +{family} personnes ; semences {seeds}.', 'The last farm → Port-Méridien: +{family} people; seeds {seeds}.'),
  seedsYes: t('emportées (vivres +8)', 'taken (supplies +8)'), seedsNo: t('laissées', 'left behind'),
  ivarsson: t('L’administratrice → front d’Asphodèle : ce qu’Ivarsson a signé, et les levées de quarantaine qu’on lui a refusées (aucune nouvelle pièce).', 'The administrator → Asphodèle front: what Ivarsson signed, and the quarantine releases she was refused (no new piece).'),
  quai: t('Le quai nord → Port-Méridien : {n} survivants installés, présents à l’appel des portes.', 'The north quay → Port-Méridien: {n} survivors settled, present at the gates roll call.'),
  // Review 2026-12-05: no « 0 survivant(s) … présents » line; singular and none have their own wording.
  quaiOne: t('Le quai nord → Port-Méridien : un survivant installé, présent à l’appel des portes.', 'The north quay → Port-Méridien: one survivor settled, present at the gates roll call.'),
  quaiNone: t('Le quai nord → Port-Méridien : personne n’est revenu ; les noms à la craie restent sur la dalle.', 'The north quay → Port-Méridien: nobody came back; the chalked names stay on the slab.'),
  // At the place where the effect applies.
  planBlackCocoon: t('Route du dépôt : la sortie {exit} a été repérée en surface ; elle part à moitié préparée.', 'Depot road: the {exit} exit was scouted on the surface; it starts half prepared.'),
  radioBlackCocoon: t('HARLOW (radio) · « Votre relevé de la route du dépôt : la sortie {exit} est à moitié dégagée. Prenez-la. »', 'HARLOW (radio) · "Your depot-road survey: the {exit} exit is half cleared. Take it."'),
  planS4: t('Le moyeu : remise en pression amorcée au cœur de CASSIUS ; une vanne de secteur sur trois est déjà ouverte.', 'The hub: repressurisation primed at CASSIUS’s core; one sector valve in three is already open.'),
  radioS4: t('KWAN (radio) · « La remise en pression du moyeu tient : la vanne de jonction est ouverte. Il en reste deux. »', 'KWAN (radio) · "The hub repressurisation holds: the junction valve is open. Two left."'),
  planFerro: t('Les citernes : Lucia Ferro a écarté l’eau ; les malaises viennent d’ailleurs. La piste des hôtes se confirme.', 'The cisterns: Lucia Ferro ruled out the water; the illnesses come from elsewhere. The host lead is confirmed.'),
  planQuai: t('Le registre du port : Wren sait qu’une page a été arrachée au registre des navettes.', 'The port register: Wren knows a page was torn from the shuttle register.'),
  marketLead: t('Étals tenus pendant la nuit de l’anneau ({stalls}/3) : Grue ajoute {n} au stock de chaque achat.', 'Stalls held on the night of the ring ({stalls}/3): Grue adds {n} to the stock of each purchase.'),
  lockerNote: t('Les effets du sergent Kessler, ramenés du dropship d’Echo-8 : des photos d’une équipe qui riait, une lettre jamais envoyée, l’ordre de mission. Tamsin Velez : « Il aurait voulu qu’on les ramène. »',
    'Sergeant Kessler’s belongings, brought back from Echo-8’s dropship: photos of a squad that laughed, a letter never sent, the mission order. Tamsin Velez: "He would have wanted them brought back."'),
  wrenDetail: t('une page arrachée au registre', 'a page torn from the register'),
  ivarssonFront: t('Bureau d’Ivarsson : autorisations signées, levées de quarantaine refusées par la compagnie.', 'Ivarsson’s office: authorisations signed, quarantine releases refused by the company.')
});
export const ADDED_OUTCOME_TEXT_V188 = TEXT;
const pick = (pair, language) => pair[L(language)];

/** The lines of the Command panel « Suites des missions », one per recorded outcome, in story order. */
export function addedOutcomeLinesV188(save, language = 'fr') {
  const lang = L(language), out = [];
  const add = (id, text) => out.push(Object.freeze({ id, text }));
  const quai = addedQuaiNordSurvivorsV188(save);
  if (quai !== null) add('story-quai-nord', fill(pick(quai === 0 ? TEXT.quaiNone : quai === 1 ? TEXT.quaiOne : TEXT.quai, lang), { n: quai }));
  if (addedClassroomOpenV188(save)) add('colony-a-ecole', pick(TEXT.ecole, lang));
  if (addedWaterRuledOutV188(save)) add('colony-a-pluie', pick(TEXT.pluie, lang));
  if (addedRegisterPageMissingV188(save)) add('colony-a-registre', pick(TEXT.registre, lang));
  const farm = addedFarmRecordV188(save);
  if (farm) add('colony-a-ferme', fill(pick(TEXT.ferme, lang), { family: farm.family, seeds: pick(farm.seeds ? TEXT.seedsYes : TEXT.seedsNo, lang) }));
  const exit = addedDepotExitV188(save);
  if (exit) add('story-route-depot', fill(pick(TEXT.depot, lang), { way: pick(TEXT.depotWay[exit.approach], lang), exit: pick(TEXT.depotExit[exit.route], lang) }));
  if (addedAirlockSecurityV188(save)) add('station-a-sas', fill(pick(TEXT.sas, lang), { n: V.airlockSecurity }));
  if (addedKesslerBelongingsV188(save)) add('station-a-kessler', pick(TEXT.kessler, lang));
  if (addedIvarssonReadV188(save)) add('station-a-ivarsson', pick(TEXT.ivarsson, lang));
  if (addedMissionRecordV188(save, 'station-a-anneau')) add('station-a-anneau', fill(pick(TEXT.grue, lang), { stalls: addedGrueStallsV188(save), n: addedGrueStockBonusV188(save) }));
  if (addedS4PressurePrimedV188(save)) add('story-moyeu', pick(TEXT.moyeu, lang));
  if (addedMissionRecordV188(save, 'story-recuperation')) {
    const intel = addedCouncilIntelV188(save).intel;
    add('story-recuperation', intel.length ? fill(pick(TEXT.council, lang), { list: intel.map(key => pick(TEXT[key], lang)).join(' ; ') }) : pick(TEXT.councilNone, lang));
  }
  return Object.freeze(out);
}

/** The line of the operation plan of a mission that receives an effect (null otherwise). */
export function addedOutcomePlanNoticeV188(save, campaignId, language = 'fr') {
  const lang = L(language), exit = addedDepotExitV188(save);
  if (campaignId === 'special-black-cocoon' && exit) return fill(pick(TEXT.planBlackCocoon, lang), { exit: pick(TEXT.depotExit[exit.route], lang) });
  if (campaignId === 'station-s4' && addedS4PressurePrimedV188(save)) return pick(TEXT.planS4, lang);
  if (campaignId === 'colony-a-ferro' && addedWaterRuledOutV188(save)) return pick(TEXT.planFerro, lang);
  if (campaignId === 'colony-a-quai' && addedRegisterPageMissingV188(save)) return pick(TEXT.planQuai, lang);
  return null;
}
/** The radio line said in the level when the effect is applied there (Act IV, S4), or ''. */
export function addedOutcomeRadioV188(save, campaignId, language = 'fr') {
  const lang = L(language), exit = addedDepotExitV188(save);
  if (campaignId === 'special-black-cocoon' && exit) return fill(pick(TEXT.radioBlackCocoon, lang), { exit: pick(TEXT.depotExit[exit.route], lang) });
  if (campaignId === 'station-s4' && addedS4PressurePrimedV188(save)) return pick(TEXT.radioS4, lang);
  return '';
}
/** The war-council lines brought by « L'atterrissage » (shown with the advisors' advantages). */
export function addedCouncilLinesV188(save, language = 'fr') {
  const lang = L(language), intel = addedCouncilIntelV188(save).intel;
  return Object.freeze(intel.map(key => `${lang === 'en' ? 'THE LANDING' : 'L’ATTERRISSAGE'} · ${pick(TEXT[key], lang)}`));
}
export const addedMarketLeadV188 = (save, language = 'fr') => addedMissionRecordV188(save, 'station-a-anneau')
  ? fill(pick(TEXT.marketLead, language), { stalls: addedGrueStallsV188(save), n: addedGrueStockBonusV188(save) }) : '';
export const addedLockerNoteV188 = (save, language = 'fr') => addedKesslerBelongingsV188(save) ? pick(TEXT.lockerNote, language) : '';
export const addedWrenDetailV188 = (save, language = 'fr') => addedRegisterPageMissingV188(save) ? pick(TEXT.wrenDetail, language) : '';
export const addedIvarssonFrontV188 = (save, language = 'fr') => addedIvarssonReadV188(save) ? pick(TEXT.ivarssonFront, language) : '';
