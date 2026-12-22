/** V188 — owner decision LC-3 (2026-11-28): reviewed campaigns admitted after Fiorina.
 *
 * The historical receipt `FIORINA_HISTORICAL_CAMPAIGNS_V188`
 * (scripts/audit-tantalus-priorities-v188.mjs, unchanged) pins the catalogue
 * at 527 campaigns with `special-alien3-fiorina-161` last. This link does not
 * rewrite it. It reviews, by exact declaration digest and position, each
 * campaign appended after Fiorina, then hands the historical receipt the
 * exact 527-row prefix it was written for, so every earlier verifier keeps
 * applying its own original checks to the same objects.
 *
 * Same discipline as the upstream links: frozen data, exact digests of the
 * canonical JSON declaration, fixed positions, unique identities, no hidden or
 * accessor fields, and the predecessor projection called unmodified. A new
 * campaign needs its own reviewed row here (appended, never reordered).
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { projectFiorinaHistoricalCampaignsV188, FIORINA_HISTORICAL_CAMPAIGNS_V188 } from './audit-tantalus-priorities-v188.mjs';

const sha = text => createHash('sha256').update(text).digest('hex');
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};

/** Canonical JSON of a declaration: plain objects and arrays only, sorted keys, no accessor, hole or hidden field. */
export function canonicalCampaignDeclarationV188(value) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') { assert.ok(Number.isFinite(value), 'Campaign declarations accept only finite JSON numbers'); return value; }
  assert.equal(typeof value, 'object', 'Campaign declarations accept only JSON data');
  if (Array.isArray(value)) {
    assert.equal(Object.getPrototypeOf(value), Array.prototype, 'Campaign declarations require plain arrays');
    assert.deepEqual(Reflect.ownKeys(value), [...Array.from({ length: value.length }, (_, index) => String(index)), 'length'], 'Campaign arrays cannot have holes or extra fields');
    for (let index = 0; index < value.length; index++)
      assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(value, index), 'value'), 'Campaign declarations cannot use accessors');
    return Array.from(value, canonicalCampaignDeclarationV188);
  }
  assert.equal(Object.getPrototypeOf(value), Object.prototype, 'Campaign declarations require plain objects');
  assert.equal(Reflect.ownKeys(value).length, Object.keys(value).length, 'Campaign declarations cannot hide fields');
  return Object.fromEntries(Object.keys(value).sort().map(key => {
    assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(value, key), 'value'), 'Campaign declarations cannot use accessors');
    return [key, canonicalCampaignDeclarationV188(value[key])];
  }));
}
export const campaignDeclarationDigestV188 = campaign => sha(JSON.stringify(canonicalCampaignDeclarationV188(campaign)));

// BEGIN REVIEWED CAMPAIGNS AFTER FIORINA
export const TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188 = freeze({
  baseline: '52ee2fa112ade2e41c60b1db6e66de903b06ab75',
  predecessor: 'FIORINA_HISTORICAL_CAMPAIGNS_V188',
  anchorCampaignId: 'special-alien3-fiorina-161',
  previousCount: 527,
  successors: [
    { id: 'story-quai-nord', sha256: '73a6d564a5d30a8657ddddadd4ce523f521ab276ac2a18df746f2b425fb3b57a' },
    { id: 'story-route-depot', sha256: '00bdb2cbf50f91f91122260f073e23921131ff4481053c96bf5b847ff45a95d4' },
    { id: 'story-moyeu', sha256: 'ae90ed461b1d760ad37e9d6c0fe166605f1ecd6ae648ef3b8b4a80bd0ebf297c' },
    { id: 'story-recuperation', sha256: 'e0800e343ff2132bd1bf5ae286214d8c4d19cecd157f38c5aeab8f1b6f4da314' },
    { id: 'colony-a-ecole', sha256: 'c698a1817987e9f33cde762b49d61a3d3fdf0ccc74e4f1dfe767e7ec51707c25' },
    { id: 'colony-a-pluie', sha256: 'b85d1fe5783b4f1e22786acdd0b20ac5350eaebdf8dad0b865a99959ea44ab02' },
    { id: 'colony-a-registre', sha256: '2c5472b5799d9539396bb6ba8e9911039178fe7a0a8c9fffca341c56eaef4c6d' },
    { id: 'colony-a-ferme', sha256: 'cde1ac717b7a8d4ad889635106e3d77bfdcc4beb3ca6eefd3e83624751497da7' },
    { id: 'station-a-kessler', sha256: '5ba3d83c94623fc3ac70dcfffd5f97c2363098b834306b9328448dc9199c0322' },
    { id: 'station-a-ivarsson', sha256: 'ceddd5161bd0ae0261cb34df155cd20a822d82cb1f7609215748d2b4dccf6090' },
    { id: 'station-a-anneau', sha256: '670b0aab3c318b0a1900c94260aa018445f550d3d6e3d3a42ba2dfd0d57d17e9' },
    { id: 'station-a-sas', sha256: '861789b891dc348aa055c0d8375b79e07bd9a0c32ecedc7fd84fe569d736ae1e' },
    // Annex campaigns 2-5 (spec 016, owner request 2026-12-22).
    { id: 'fever-1-1-pluie', sha256: 'b77af40d2e366c14e7c3b65f94ef252f23f1be1259805e4a987e4551f6606b32' },
    { id: 'fever-1-2-triage', sha256: '1191345bb1e19d600a9e2ff197c576e3db64d1f41726fe72f7281a6c08d6732a' },
    { id: 'fever-1-3-reservoirs', sha256: '5c4a7f8a554a8e9af1bc9ce16a3d49c00070004007a3e7cf650f60e0a71f862c' },
    { id: 'fever-1-4-cavite', sha256: 'd6965cd1c7bed042a0d1f6ba3e49fcf91f8ca28d6ab23ded0bfd7ce00cc3ab29' },
    { id: 'fever-1-5-moreau', sha256: '4d057dc1e35ea22d855de6eb9c5df2bfea5f2a9d014c91dd195808c4839be94e' },
    { id: 'fever-a-ecole', sha256: '1acb7dc2f504a8563d9cba13507a9c002ee965a7485676a3595b14e9dee4b26a' },
    { id: 'fever-a-foreuse', sha256: '3b5c47824db4a1d2b80a05333c18ee9aab87dbdd3b50e8553058a33558748a64' },
    { id: 'fever-a-noor', sha256: '9f840cdb8ff37f2148bd99e5a8852bbfe80e8124fc1ad0407698eeccf12006e7' },
    { id: 'fever-l-reservoir', sha256: '1ac4e270710d69e66e564e63190bc728320e4736d9b3d69d356611751a6ce0f4' },
    { id: 'fever-l-disparus', sha256: 'a5b5a833ea1df4656ae0ade3d97504490456d7a37b7e79f86ef5b50dcaf2e055' },
    { id: 'fever-l-galerie', sha256: '7615bc231ab3fdcef95aed71f118496cfcd051762f88269842f92a2dda1aa2b3' },
    { id: 'fever-2-1-arrimage', sha256: 'd9c29a8c871b34f1f15ab7bc9cc364b632ec9e38a73fb0ace01c1cd83ca90c58' },
    { id: 'fever-2-2-isolement', sha256: '6947cf55f014d19f45b4aebba545b69a3df5d34ae1a051bf57012140f6b6f75c' },
    { id: 'fever-2-3-szabo', sha256: '2ddca9cf100be69b5be4de9dcb7d27369066963ce65e0889ee200b34d70a787b' },
    { id: 'fever-2-4-coeur', sha256: 'd33d7b630037088f947aad958f1f5948daa6bb6189b7802a257976b64541f2f4' },
    { id: 'fever-a-maternite', sha256: '19a973ecade8b68c0987406b220900ff5f376b7dcdb14edfa221f730a7349fb6' },
    { id: 'fever-a-park', sha256: '6fe6f8474b35aa9b444b2b35a8d9fbd54dd7d0bb669a24a514755ab2814b0701' },
    { id: 'fever-3-1-feu', sha256: 'a71fb297818c8dcace6eb0570d0612ae10729f1d01e3fb8d6898604f26a3819a' },
    { id: 'fever-3-2-zero', sha256: '155f477569a545373dd03b5df38e73c9fe20dc6e4d80968945ab22d24082c565' },
    { id: 'fever-3-3-vaccin', sha256: '8d821969f4799c8a22d05597441bef0b5f29efda5975b3cded56d253ec30c907' },
    { id: 'fever-3-4-reseau', sha256: '5163c4da2899308a7a05c287cdf2ee802f23f1a4e2cb70490dc7325d5cccf86d' },
    { id: 'fever-a-moreau', sha256: '36657bd5af61439dfb12d83c918c4f8612cbaae0c92543427a5c6bf630e2b11b' },
    { id: 'fever-a-szabo', sha256: 'f8fe637b97cc4cb3b9015241a0c94a96ef63e9882316e028988837e25c2893e5' },
    { id: 'synth-1-1-caravane', sha256: '5d9e777d0bb805c21bafda334b90ffcb884a9bd32b5471d692b9d1d9e506d843' },
    { id: 'synth-1-2-refus', sha256: 'cffea523e7878b2be1a1f1e9ecf54b8b231a69f4e582b6abcd0357be8b68b5bf' },
    { id: 'synth-1-3-tete', sha256: 'f6a0a3253f45b20c5dc4e592fcbbd979b820c87af8cdc7ba9d165c8df6549498' },
    { id: 'synth-1-4-sel-blanc', sha256: '92b1d1e803ca779969e778b91ccfdc8483244cbf6068e05f3fd2c54a359ced75' },
    { id: 'synth-a-grue', sha256: '9c0afffa6b45a443b3b0e408b67827c9fa68882e50a4305546dcd57813468780' },
    { id: 'synth-a-oasis', sha256: '5bbb53215c5d9cefc39161dd83f0e62f267af73aa744f021b6d538ebc8824414' },
    { id: 'synth-a-david', sha256: '1036773fb5d2ac890382448049a2fe4a1d085a7818d741cee053e7ed3604a48c' },
    { id: 'synth-l-caravane', sha256: '9a88391ec926c83fc59af1e98e153a4b06d1dc5bd087c0c05a9079b7a6930e5d' },
    { id: 'synth-l-recup', sha256: 'fc29934c183701332f6575c46f4637b5aff87427b1ff4e121c258d0225184d12' },
    { id: 'synth-l-puits', sha256: '5a43473da04aca68a5157803bf57b0341658fa9a8087e7ee2b65b9259584c9f1' },
    { id: 'synth-2-1-arrimage', sha256: 'c49055ef45d51dc8efbfb1787137c92bef61d2263a145523d5794e4a449c04e0' },
    { id: 'synth-2-2-ouvriers', sha256: '09f0866dc9cb87500392ea014be95b927ce6c0347d68e0dcbcf0e028ee8cf16e' },
    { id: 'synth-2-3-chaine', sha256: '571fec9328e4ddadce8f53b13af631eba48f90b787cc272f5c71d9b1608c7292' },
    { id: 'synth-2-4-oyelaran', sha256: 'c11c9b225eb2f79c076c1b61a3bd305408ce218ff0c15d2dcae11bad80568c3f' },
    { id: 'synth-2-5-serveur', sha256: '08e8a728b82a2200e7773c4b029764d12c26ee9671f4f43929592a53dc014631' },
    { id: 'synth-a-cuves', sha256: 'deec1e5e3ef0274be1de9955eb27ca34f382668ba7a9565910cb1c01d1a9f6ce' },
    { id: 'synth-a-bishop', sha256: 'd6d92dc438d3bf583026722faf8042da67cb8cad0ceeb98064574d5f703efa39' },
    { id: 'synth-a-joe', sha256: 'fa797e8c3d1e0880b2eb151dfa38bccdb2327fb7ae0d0af17dd9aedfb795ca9a' },
    { id: 'synth-l-pression', sha256: 'aa881131d96892144bbbb7828d7d03101edbb2332559525f05299d7cdd15a06c' },
    { id: 'synth-l-conduits', sha256: '75de08d70714b213cc50ea30f59efe8c953ab8ef6bc682b00ee71dfe7e55c628' },
    { id: 'synth-l-unites', sha256: '236719e51bde83b17c43dbb351c0b2c6e6717a0586d39f75438721a8c7dc9102' },
    { id: 'synth-3-1-arbres', sha256: '213dd01d78f83fdf5d8c68943fd4f00c4c01d02c32a92dbc2c8fcf2c5c012372' },
    { id: 'synth-a-hyperdyne', sha256: '421480d8a0a0563bbbd2111ddfea6c46526409306fd1b5857ba0466dbdb30c71' },
    { id: 'synth-a-echoa', sha256: 'bdcc3f187d523fa869705327e243aaa13c601bbb3f31fd8a690abea33e258d88' },
    { id: 'builders-1-1-camp', sha256: '3d0005f0b00ca9d2263036ae60c877761f2a18b3571d94aca96a1a4f526aca85' },
    { id: 'builders-1-2-breche', sha256: '0a146e17b1a70f60290b03d266a08bb62d9874c500c45cc50c4a4a12a4543d25' },
    { id: 'builders-1-3-ampoules', sha256: '12f907d692e081615cf0edee8893c3e208ffa4bc1fbbe97912825b64bd1e30e2' },
    { id: 'builders-1-4-pilote', sha256: 'ce01476c4be45c10f6337632c8cb0cb15e998a66b010a378024b05abe1350cf8' },
    { id: 'builders-1-5-viret', sha256: '253c24419b1ef08ba81292717057df155fd1c40886add276452fd772bc4ee7d5' },
    { id: 'builders-a-grue', sha256: 'f78546267183f998604f5250cf712c6c93283f25aa8ccaffd0f43f59825c2cea' },
    { id: 'builders-a-sonde', sha256: '2a21b6c775c779cd4a682776fc34c21f4ec9ecfb8f308e113d9fe252adae854e' },
    { id: 'builders-a-fresque', sha256: 'e642fc449e6609b08b7b6123e0dae94e128a3075fa39cc4bb7bf74f870cfa718' },
    { id: 'builders-l-debris', sha256: '05a07bc7ab694048464f704e8b37fc1a82b7701c3fed4c48255f69230729d299' },
    { id: 'builders-l-abordage', sha256: '78a319e45b0e22234829453655d2a286a0a3558cfa45a6ef97abfe20b49677b1' },
    { id: 'builders-2-2-autel', sha256: 'e9a622e835e8f9996b2d0d053b62c38aecbed4d418177f979ea4c8befbd80106' },
    { id: 'builders-a-viret', sha256: 'd69f17c1c78d864bbd5558822ebb8feb96f2a7c156816d7e8822ea8ed891afa4' },
    { id: 'builders-a-troupeau', sha256: '63c4019c16439ff62ff9b9301e40ee47a20282f38b35023949b77b212569f92d' },
    { id: 'builders-l-nid', sha256: '95815921be665cc2dd8602a864433e0e79ceba84ef34330c102e97bd182d6be2' },
    { id: 'builders-l-capture', sha256: 'f2b3add36d3198cf82ffb678dbef8a220145673e58e7871d95d66a90f7c337d5' },
    { id: 'builders-l-equipe', sha256: '4628d5eac85bfc691b8ed7d988df74e05ca117c4adc3506841e8a6099ed37e31' },
    { id: 'builders-3-1-dome', sha256: '955ad89a9ec0add0c241e1fa3255f9ac693f8c93f84bf7b57990c591d90cf891' },
    { id: 'builders-3-2-fresques', sha256: 'e78f71738adb1d53280fd4b3d98376cb6125115e8a3d13221ce24e9e707f8ed7' },
    { id: 'builders-3-3-semence', sha256: '29d33bdcc8bd2319ca2c9467d2b449671dcc65e3575939e669251d9cfde2a8b7' },
    { id: 'builders-3-4-dormeur', sha256: '04f1be159bb949ee317ca313909d5345f047110d3412d598393dd17a74adc753' },
    { id: 'builders-3-5-batisseur', sha256: '943779deb28089cf0385c79c838567064a338fcf0795017543aba9493c2404c6' },
    { id: 'builders-a-david', sha256: '639f9997df22deec1574559f074e043a2432d634fec16e9b8b8fbecdbd4dc09a' },
    { id: 'builders-a-viret2', sha256: '489e5e248907ddf78bb5f368440007d16c87df8c1ba1bd48fa80bbd1cc4a3742' },
    { id: 'bench-1-1-calme', sha256: '190f082c4af2e8dbfb429499ed28565ba21e940f3cc18b9357d0321fce56c84c' },
    { id: 'bench-1-2-murs', sha256: 'ce8bb2f2e98f5a340880acb5cf5e992bc7419f5a23b31eba1dbec5f35db38e42' },
    { id: 'bench-1-3-observation', sha256: '5348beb8c41d1988427c19fe7fc4ce92e8bad192a7f1361e8b47a2b1d4cb59cb' },
    { id: 'bench-1-5-ouvrir', sha256: '03650e9efd0f310ed69cc493847bcee0e01a7c186dd49020ecb79078e0147d25' },
    { id: 'bench-a-fiches', sha256: 'b17911661bd63f6f0f5e9e2372523e0f12afdf3fdcd20fbee41635ce1d46b463' },
    { id: 'bench-a-enfant', sha256: '90db0ae2d0f1eef18f762d3456586a4a1bb3755fcfef4282d820d8771f338358' },
    { id: 'bench-a-palimpste', sha256: 'd26bc0724fed8dca75b50ff83cb4a0c634059664eb7e375fd1556abdc2bf58fe' },
    { id: 'bench-l-quartier', sha256: 'da94c528b4d82e111554d2f81e598d46d936c703a28b3102d74fc9a94da7d315' },
    { id: 'bench-l-disparus', sha256: '0a170067af815b8655bfd6666825166d501b985eac58bc28a17351372372f9a7' },
    { id: 'bench-l-ouverture', sha256: '07ca9290a7903d1f11aa3c5160f8297c4cfda400eebf586a0911845a9a83afe3' },
    { id: 'bench-2-1-dort', sha256: '23622244812373dcf0697f7419c5dd97ac07d251cd998a3ca96c7872d9c220bd' },
    { id: 'bench-2-2-verts', sha256: '383f855488b8f1d6fe336ab377e21990a1397e0174d8774b3670038d10688511' },
    { id: 'bench-2-3-equipage', sha256: '70bce4c9afe75d40bf1609dddd2009504152f466f5ca033a1c4c12cbdd2eb8f8' },
    { id: 'bench-2-4-cap', sha256: '7641b812fcf375a810e2774b98b1b77efdb8f7e988ac987402fbbe7956105760' },
    { id: 'bench-a-noor', sha256: 'fc2188de66bdb838202d9a761b91b327dbaa9bd735be3a86ed070fc33f709b8e' },
    { id: 'bench-a-capitaine', sha256: 'b53066e9182418e7ef27b68f01240cce6ea544f44cf132a1ceb12dcc8271a9e9' },
    { id: 'bench-3-1-fonderies', sha256: '17d94cc3be733fa5c5fd6febce6cc07400e0ab0b2f2ce657efa01e33a4a9a45d' },
    { id: 'bench-3-4-asch', sha256: '296a0c178f7ced46f3b1a4d0fbd281791e0b5d36ad020390c2f8aca3c771596b' },
    { id: 'bench-3-5-halloran', sha256: 'ba9ff16ad11fff2e7e25a40bdafbbe2163c124214d501156f4ee597b854a6258' },
    { id: 'bench-a-bishop', sha256: 'a8f72a7a9c86874d6d84f3708eceb8669878a579df4d0dc77ed15140c7fd32aa' },
    { id: 'bench-a-cages', sha256: '68d3753dd55b887943670470153d58c829a9820f1c949ceb1843fce2c9e51d15' },
    { id: 'bench-l-sabotage', sha256: '101c8b1c08d19b6d3836a86df5ed0c2c93aedd532b27c7f3c8261c98a71a7176' },
    { id: 'bench-l-prototypes', sha256: '9e53f89af116412ea5bed7ad49fe13b6e0a3e4c2425f75bd0b039827e0caaa4b' },
    { id: 'bench-l-elevage', sha256: 'fe318198de9ceb5f062c62ce2d699a62ae33c6cdd46a51065cbe9f83251b890d' }
  ]
});
// END REVIEWED CAMPAIGNS AFTER FIORINA

export const TANTALUS_CAMPAIGN_COUNT_V188 = TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188.previousCount + TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188.successors.length;

/** Checks the reviewed rows after Fiorina and returns the exact historical prefix (same objects, frozen). */
export function projectCampaignsAfterFiorinaV188(campaigns) {
  const link = TANTALUS_CAMPAIGNS_AFTER_FIORINA_V188;
  assert.equal(link.previousCount, FIORINA_HISTORICAL_CAMPAIGNS_V188.currentCount, 'The link starts where the Fiorina receipt ends');
  assert.equal(link.anchorCampaignId, FIORINA_HISTORICAL_CAMPAIGNS_V188.campaignId, 'The link is anchored on the reviewed Fiorina campaign');
  assert.ok(Array.isArray(campaigns), 'Campaign projection requires campaign rows');
  assert.equal(campaigns.length, TANTALUS_CAMPAIGN_COUNT_V188, 'Only reviewed campaigns can follow Fiorina');
  assert.equal(campaigns[link.previousCount - 1]?.id, link.anchorCampaignId, 'Fiorina keeps its reviewed position before the successors');
  assert.equal(new Set(campaigns.map(campaign => campaign?.id)).size, campaigns.length, 'Campaign identities must be unique');
  link.successors.forEach((row, index) => {
    const campaign = campaigns[link.previousCount + index];
    assert.equal(campaign?.id, row.id, 'Reviewed successor position: ' + row.id);
    assert.equal(campaignDeclarationDigestV188(campaign), row.sha256, 'Unreviewed campaign declaration: ' + row.id);
  });
  return Object.freeze(campaigns.slice(0, link.previousCount));
}
/** The full chain: reviewed successors, then the unchanged historical Fiorina receipt (526 original rows). */
export const projectTantalusHistoricalCampaignsV188 = campaigns => projectFiorinaHistoricalCampaignsV188(projectCampaignsAfterFiorinaV188(campaigns));
