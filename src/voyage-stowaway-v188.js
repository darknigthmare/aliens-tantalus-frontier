// V188 spec 015 — what becomes of the stowaway (owner decision V-5 of 2026-11-28). After the mid-route wake
// « Passager clandestin » (voyage-v188.js):
// - entered on the manifest (`enlist`): he stays aboard as a ship NPC in the vehicle bay, where he was found,
//   and offers a short crew quest through the existing quest rules (crew-quests-v188.js, kind 'analysis');
// - confined until the next stop (`confine`): he is put ashore at the arrival of that trip, and a later trip
//   brings a travel message from him (travel-messages-v188.js, kind 'stowaway').
// The record is the additive field `voyageV188.stowaway` (normalised by voyage-v188.js). Pure rules and texts
// (FR/EN); the hub draws him with primitives behind the named slot `voyage-stowaway-npc` (hub-voyage-v188.js).
// Name, texts and reward are [PROPOSÉ]; adapted by the project (no franchise source).

const t = (fr, en) => Object.freeze({ fr, en });
const option = (id, label, correct = false) => Object.freeze({ id, label, correct });
const step = (prompt, options, explain) => Object.freeze({ prompt, options: Object.freeze(options), explain });

export const VOYAGE_STOWAWAY_ID_V188 = 'voyage-stowaway-v188';
export const VOYAGE_STOWAWAY_NAME_V188 = 'Ilan Varga'; // [PROPOSÉ]
export const VOYAGE_STOWAWAY_QUEST_ID_V188 = 'ship-stowaway';
/** Where he works once aboard: the vehicle bay (deck 2), at the parked M577, clear of the logistics door. */
export const VOYAGE_STOWAWAY_NPC_V188 = Object.freeze({ deck: 2, roomId: 'vehicle-bay', x: 4640, w: 40, h: 92, reach: 80, floorY: 624 });
export const VOYAGE_STOWAWAY_FATES_V188 = Object.freeze(['aboard', 'confined', 'ashore']);

/** The record, as voyage-v188.js normalises it, read straight from a save (null when there is none). */
export function voyageStowawayV188(save) {
  const raw = save?.voyageV188?.stowaway;
  return raw && typeof raw === 'object' && VOYAGE_STOWAWAY_FATES_V188.includes(raw.fate) ? raw : null;
}
export const stowawayAboardV188 = save => voyageStowawayV188(save)?.fate === 'aboard';

export const VOYAGE_STOWAWAY_TEXT_V188 = Object.freeze({
  prompt: t('E : PARLER À ILAN VARGA', 'E: TALK TO ILAN VARGA'),
  role: t('volontaire inscrit au manifeste · baie véhicules', 'volunteer on the manifest · vehicle bay'),
  idle: t('« Je graisse les chaînes du pont élévateur. C’est mieux que la caisse. »', '"I grease the lift chains. Better than the crate."'),
  done: t('« J’ai tout dit à votre MU/TH/UR. Je reste ici, si vous voulez bien de moi. »', '"I told your MU/TH/UR everything. I’ll stay here, if you’ll have me."'),
  later: t('PLUS TARD', 'LATER'), accept: t('L’ÉCOUTER', 'HEAR HIM OUT')
});

/** His quest: what he saw of the QZ17 freight on the quay, read against the evidence (no reward before proof). */
export const VOYAGE_STOWAWAY_QUEST_V188 = Object.freeze({
  id: VOYAGE_STOWAWAY_QUEST_ID_V188, crewId: VOYAGE_STOWAWAY_ID_V188, giver: VOYAGE_STOWAWAY_NAME_V188, slot: 'voyage-stowaway-npc', kind: 'analysis',
  title: t('La caisse du quai 4', 'The Quay 4 Crate'), after: t('Après un réveil en cours de route', 'After a mid-route wake'),
  where: t('Ilan Varga, le passager clandestin inscrit au manifeste, à la baie véhicules (pont industriel).', 'Ilan Varga, the stowaway entered on the manifest, in the vehicle bay (industrial deck).'),
  offer: t('« Je suis monté dans une caisse de fret du quai 4, le soir où le dépôt a fermé. J’ai vu des choses. Je voudrais que quelqu’un les écrive. »',
    '"I climbed into a freight crate on quay 4, the night the depot closed. I saw things. I’d like someone to write them down."'),
  available: save => stowawayAboardV188(save),
  steps: Object.freeze([
    step(t('Varga : « Sur la caisse, un tampon rond, et un mot : TRANSIT. Pas le tampon de la douane du port, je le connais. » Qui contrôlait le fret avant le quai ?',
      'Varga: "On the crate, a round stamp, and one word: TRANSIT. Not the port customs stamp, I know that one." Who inspected the freight before the quay?'),
    [option('asphodele', t('Le laboratoire de transit de la station Asphodèle.', 'The transit laboratory of Asphodèle station.'), true),
      option('customs', t('La douane de Port-Méridien.', 'Port-Méridien customs.'))],
    t('Varga : « Asphodèle. Oui. C’est ce qu’il y avait autour du tampon. »', 'Varga: "Asphodèle. Yes. That’s what was around the stamp."')),
    step(t('Varga : « La première nuit, la caisse d’à côté cognait. Puis plus rien. Au matin, son joint était ouvert, et le film de résine était à l’intérieur. »',
      'Varga: "The first night, the crate next to mine was knocking. Then nothing. In the morning its seal was open, and the resin film was on the inside."'),
    [option('inside', t('Elle s’est ouverte de l’intérieur : ce qu’elle contenait est sorti.', 'It opened from the inside: what it held got out.'), true),
      option('pump', t('Une pompe de refroidissement en panne.', 'A failed cooling pump.'))],
    t('Varga : « C’est ce que je n’osais pas dire. »', 'Varga: "That’s what I didn’t dare say."'))
  ]),
  completion: t('LA CAISSE DU QUAI 4 · MU/TH/UR enregistre la déposition d’Ilan Varga au dossier QZ17 : une caisse voisine, contrôlée au transit d’Asphodèle, s’est ouverte de l’intérieur sur le quai 4. Il reste à bord comme matelot de pont.',
    'THE QUAY 4 CRATE · MU/TH/UR files Ilan Varga’s statement in the QZ17 dossier: a neighbouring crate, inspected at Asphodèle’s transit, opened from the inside on quay 4. He stays aboard as a deckhand.'),
  // [PROPOSÉ] research paid once, like the analysis quests of the Tantalus crew.
  reward: Object.freeze({ research: 3 }),
  doneNote: t('Déposition d’Ilan Varga (quai 4) versée au dossier QZ17.', 'Ilan Varga’s statement (quay 4) filed in the QZ17 dossier.')
});

/** The travel message of a stowaway put ashore (kind 'stowaway' of travel-messages-v188.js). */
export const VOYAGE_STOWAWAY_MESSAGE_V188 = Object.freeze({
  from: t('{world} · Ilan Varga', '{world} · Ilan Varga'),
  body: t('« Message du jour {sent}. Vous m’avez débarqué ici au jour {ashore}. J’ai trouvé du travail au port. Je n’ai rien dit de la caisse. Merci de ne pas m’avoir renvoyé là-bas. »',
    '"Message of day {sent}. You put me ashore here on day {ashore}. I found work at the port. I said nothing about the crate. Thank you for not sending me back there."')
});
