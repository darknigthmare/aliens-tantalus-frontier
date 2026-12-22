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
    // Annex campaigns 2-5 (spec 016) and the missions outside the campaigns (spec 017), owner request 2026-12-22.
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
    { id: 'bench-l-elevage', sha256: 'fe318198de9ceb5f062c62ce2d699a62ae33c6cdd46a51065cbe9f83251b890d' },
    { id: 'orig-cocyte-1', sha256: '47d8f68045665270a192e0550492b868903838f28371e8da2d2930a43b03bf11' },
    { id: 'orig-cocyte-2', sha256: '87fc3d34096948c2cd8a567a96f42d10fc21065b2861c7d2022ca7717002a77a' },
    { id: 'orig-cocyte-3', sha256: '1b6fc232a66cf85d49b5f70121bd9ab8063b1179e7f1367d484e97221ec49618' },
    { id: 'orig-cocyte-4', sha256: 'ba14a0af26df603e03ca0f4db590ba6512423dc9c9642e971a95e97a2f7baa55' },
    { id: 'orig-cocyte-5', sha256: '8e7d8e4133ee79560cb41b54438f61cb0be98699fafb76caa62b640aeada77bd' },
    { id: 'orig-cocyte-6', sha256: '73fc86a41864c91e6ed2410ddd8be38b315bfdc0f7d54430a8c6fb85e3d6d38e' },
    { id: 'orig-asphodele-1', sha256: 'a73808d8caeada2535300a36b0c3605cc85e0566d718a0827154c5680d6c279e' },
    { id: 'orig-asphodele-3', sha256: '5792306ff12d9f70bd03ad7f36990835e17840e1c7bbb479b2cc8995edef460f' },
    { id: 'orig-asphodele-4', sha256: 'ac433a330e5f56fbb3369ec618bb7b0679e7dfc692927ac12a42a30600856d2b' },
    { id: 'orig-recif-1', sha256: 'e732493d7df9114fd5d8702ee5379c5f2833322ff479fa9f0a6032d85f7c26eb' },
    { id: 'orig-recif-2', sha256: '4e5a3a92af3b20910c22c9913762a78ea65d7225c1e6640facf450cbf81313a1' },
    { id: 'orig-recif-3', sha256: '107333bfa9e54ebb6f3632ef281349399b55d8de53c61c5ae5db7cfa901da653' },
    { id: 'orig-gorge-1', sha256: 'f39ac4081ab7e9611ae75edc4250282523aa64123a732bcd6547a0becc183130' },
    { id: 'orig-gorge-2', sha256: '3aee8992f3e52e58db90c8448aa03eb4186a7a52c967c7ab558f5bf512aff071' },
    { id: 'orig-gorge-3', sha256: '24839c71004580c3e08c795bf0e60dcaca40f40b0b0a7acbd80f22adafffe4d4' },
    { id: 'orig-tr0-1', sha256: 'b6e921c76a1d47e298bd8d0f050d1234055a49d235991aa9bd18491cda968761' },
    { id: 'orig-ombelle-1', sha256: '958dbdffcd0dd0f5c6df9a0b03ed0cf5add921ac682967dfb94b37c343319978' },
    { id: 'orig-selblanc-1', sha256: '94becf2feb55f2c47c8cc7e9aa56b7d078deac1d3e50420bb78b212d19991d98' },
    { id: 'orig-selblanc-2', sha256: '276110092084eb0997f30ab004beb10f0e086775542422a467da1242ef6d1be3' },
    { id: 'orig-keos-1', sha256: '30b2cd3ea28f346e732db501822bc57516344cca63a36aa82e981fab8f1e76b7' },
    { id: 'orig-keos-2', sha256: '573a5ccf0ccea93491b8055f7f87f27b661811742ee37af04e374c9a3709a491' },
    { id: 'orig-murmure-1', sha256: '7ecbd065e58f5d63f521fe95025263c5308da69819663a71585ff0ab893ba3e2' },
    { id: 'orig-murmure-2', sha256: 'b55d09b1e28a545da1e9998926f735836cf7f4c1a4a497602e3c45537cd17f98' },
    { id: 'orig-tyndare-1', sha256: '8f385fc444866259a274111ddfbb14388a82c88bf123a1a8e9a25030eff3e9f0' },
    { id: 'orig-tyndare-2', sha256: '8845c5bf34e8298651c08130349180f227b1196cc4fdb6eb7f12b8faae65e69b' },
    { id: 'orig-pangaea-1', sha256: '5ae9672edd793bec199623f2941404a45af33ed77960d9cd9d93419eda63acac' },
    { id: 'orig-pangaea-2', sha256: '7ed30ceafb34ba4a6b5648f6daf4930b2dc77df956b0e7483c69fae1d5fd47ea' },
    { id: 'orig-hieron-1', sha256: '1fc31656dd9b13b8c63e4c8d4f26354bf1035ca2210d4949fb8e0f493eabb932' },
    { id: 'orig-clemence-1', sha256: 'dc875887fe45a55b1144e3718bdf9097cc6f0a53f204e4034d7d20ef92d3cdf7' },
    { id: 'orig-clemence-2', sha256: '9bc7b76ee7de71f8f8fd218154bb89cd3caf7f5e7565a14c42e3dfd7d58038e5' },
    { id: 'orig-pallas-1', sha256: '9b90a8f4ced1acb317c82457e93aec4f905efec4f10972aac5036f7922146d61' },
    { id: 'orig-pallas-2', sha256: '2a4f935f5e573e00d68c3db6f6620c46ac0ab6814210963e3c7f265309cf8b2b' },
    { id: 'orig-orphee-1', sha256: 'af6f574cdf70e3db267352c4ccd8212c7f193499a4eac5acb83ce21fe0f03e03' },
    { id: 'orig-mire9-1', sha256: 'e256944c04a4b830659b5b2fcfb78152ed508246a7096b2229da4fa4b9bc2aef' },
    { id: 'orig-mire9-2', sha256: '054fddbfaaffe14934d0e048d1b821a6eb8a68ba1215b98579f4a1536727f992' },
    { id: 'orig-esperance-1', sha256: 'c664d4a456d8352ffd398fc206ec99a0c009a8cd700cdb574b93999cd5364365' },
    { id: 'orig-esperance-2', sha256: 'f1f3117ac3fc9ab7902299e33509b570ad6c2690457ff28ff99806f0ba24bcaf' },
    { id: 'orig-khepri-1', sha256: '1fa8d6b04e022965578374cb409f62be9f754d7f4ed11a57383cac11ecec4c39' },
    { id: 'orig-khepri-2', sha256: '913431730bde20bbbc258b27b396da6ff37959ff601fb569d1238ad845e2465a' },
    { id: 'orig-khepri-3', sha256: '6f9f90bdc176884adcc64581bb3a5b76d2e895a5253abb78fdd9031c75e6f2df' },
    { id: 'orig-palimpste-1', sha256: '2251c210918b264ba2ece1967506e6a0a4b7ec9140c80fb414336838e6a58ca0' },
    { id: 'legacy-acheron-1', sha256: '0c9870934a60fab6cb53a5bb0a7f704932e2d7c87644dc0dc15e28e044b3edea' },
    { id: 'legacy-acheron-2', sha256: '0fdfbbb1346b44bc77433cc51adc97f8a281b130d0af37f9e710ee113c24bcc9' },
    { id: 'legacy-acheron-3', sha256: 'ca336772f2c1c17ab8e16a7a126cda8ad3929bd525722e66b96cccf02bec8981' },
    { id: 'legacy-lv223-1', sha256: '50e6fc4576b7d5fb248cd8cd9c55820a641298465a97d8ab4c869d1501f96a5e' },
    { id: 'legacy-lv223-2', sha256: '6f76ed10f9ef2e061f88ed11adb6ab7ac4a5988d162fa7f722a9c1612680a302' },
    { id: 'legacy-lv223-3', sha256: 'ee0fb8cae3980726bcf9a5a82d9208e062d43eced6943691bde94eb902afb51a' },
    { id: 'legacy-fury-1', sha256: 'f1732d32c3e42e10b5857e022e4a1022a58b5af9cbe4eef57c104b37b508de99' },
    { id: 'legacy-fury-2', sha256: 'f8e92b40190ae07910de25639439dee3e2671d784f05be4442848f51f094db96' },
    { id: 'prequel-fury-auriga', sha256: 'cba676d167c662c81fbffadfa046d96c958729981ddc700906d4a1bcd84f84ca' },
    { id: 'legacy-sevastopol-1', sha256: '034ba8a0d8e435a89c2495545fb297b77340dba84acbd9a64933107b63ae7a72' },
    { id: 'legacy-sevastopol-2', sha256: 'ac5fe8e52c9a56d0ebb08457454379f647da5c771273644f58b8681542b6d8e5' },
    { id: 'legacy-nostromo-1', sha256: '1c5cb95494490c07e0a5d83ac17b62c1a26a2bc6eeba0b55d9ee00d87012e558' },
    { id: 'legacy-jackson-1', sha256: 'a7779b9ca4cb36bc61676523fe250d0f08e49afa64d1d50f6107de74f689712f' },
    { id: 'legacy-renaissance-1', sha256: 'd799df881eab195fd2f427b8d179fc3c61cd3a666b52be1c76a12d0067e45182' },
    { id: 'prequel-auriga-1', sha256: '7b5662882a0cec6a5a610567de68d75bd68fb37f892a7aef7456a68143fee173' },
    { id: 'prequel-auriga-2', sha256: 'c391dd4c117a600eb053800666b425c336cef4bade476afd02b39e542a4fe350' },
    { id: 'legacy-sulaco-1', sha256: '40f46b77197d7fec05228703e839ec7054510e42d5b69ce88d386dd9c66652ff' },
    { id: 'legacy-sulaco-2', sha256: '30564c4b7037042c5acda8897fab572b6792ff171a195e3c1918debd1b43ed23' },
    { id: 'active-gateway-1', sha256: '2a84b29c30154ba4730523ebe78ab73565ab1b9b03abbb37c19804ce3f905f74' },
    { id: 'active-gateway-2', sha256: '4d572945234cc8953657aaec7d0e7af92af0ab8a92eb9fbeb7aab29c67c51204' },
    { id: 'legacy-lv895-1', sha256: '857eef5865d430c347ba8452e2dd2b6d676ca91849497f949362b9f59b1a1732' },
    { id: 'legacy-lv895-2', sha256: 'e079244879375741ed565839cc2b413f1a2fde4827afd79b25a8c6a04fb0c7fd' },
    { id: 'legacy-katanga-1', sha256: '78555dd2e820532faeb8775fe87250598e64afe1745397d813d382b7f49714d2' },
    { id: 'legacy-purdan-1', sha256: '8cfd753a450fa824e8a2aa30add575812ac1fbbccb41ba005ae40b3ab0ff0c78' },
    { id: 'legacy-purdan-2', sha256: '1d8d339974b90d8fc5ab89345bf608515912c3bc077fccb22c0e0e490df9c34b' },
    { id: 'prequel-lv1201-1', sha256: '27a7c8f981b0da4dd26e50d00347e6d25e1af5ca106d9bd58f31f08bc7916c46' },
    { id: 'prequel-lv1201-2', sha256: '4d94120e180fe44a82eb5c9a7b2d282be94b409da5d771ce681cc1e1cc580efd' },
    { id: 'bg386-1', sha256: 'cce26de72e2281e6ff57a19f36394e254c43afa2133f85033237115a2cd6aa19' },
    { id: 'bg386-2', sha256: 'e8a69c237e428da82a47ea747434e0dd131f65727885f43340ce60fac355c119' },
    { id: 'ryushi-1', sha256: 'd7f10ed4cecbc71c87fbffe353c563137ea8b41105f1e6ded7d61b89337f10a2' },
    { id: 'ryushi-2', sha256: '927482b829acabdb03f95f5ae646179d420f2c399908e34d599219828f94076f' },
    { id: 'lv742-1', sha256: '4f1ad7682c546c4a3613159446b9c877cbf1dbd4b24d9683b1d6202e90ffc494' },
    { id: 'lv742-2', sha256: '5356902d9dddbed6b150d24206e455b9ff9172b58f314fceb1460b60d5f9fd64' },
    { id: 'avp-hunt-1', sha256: 'f8ae8d7bfb636df0826346d6c71d4bf5c817660a5aa425d8da3c0b514778cfba' },
    { id: 'avp-hunt-2', sha256: 'b64579d9756c158fd1e26118612585064253c24e8148b7baee4f541abe14bae6' },
    { id: 'avp-hunt-3', sha256: '99e0ebad33cd02a7c539dc12b4bb1384dbcf974843ee543d2402a4a2cefe74c2' },
    { id: 'site-ceto', sha256: 'c005a8322fab1b921fb48afa8bd4857882386824e40c4a936d2cb8c6d0353b12' },
    { id: 'site-hiemale', sha256: 'ef3cefd22d830235d310589b6a2b6ff245d338be6cd6efe3341853971d838f3a' },
    { id: 'site-new-galveston', sha256: '7cb7e40b0c32ee46b3bbf9f279db299f06e148b5c9bc7d3d2b5a23aad6f2b45d' },
    { id: 'site-new-albion', sha256: 'c390022ebe510d22e84a4aeb43b1eac47c7aff9a3f875b8f8ff055e1d7bf5a25' },
    { id: 'site-capua', sha256: '94921ec045f602b8a22a2d9bbff8aeb34eb137190a79067ee91d44a0369edbb0' },
    { id: 'site-korari', sha256: 'a6c4f5f9191bed8891730223626d2c9bb3a88cec75dd697a386548f5fe0e8745' },
    { id: 'site-orphee', sha256: 'a03ef9e49e3377daba013d3c24f1bf706aa0d239b0303c19df62c6c8eec7e140' },
    { id: 'site-acheron', sha256: '7cfd28c277111f1389aa14ecd0c795bbd1e05950af97ab31c0c6ee6682f88063' },
    { id: 'site-lv223', sha256: 'b2174f7eb322678120d33974561b25a5c209e673b563dcd62a5b8f5a78eea5ef' },
    { id: 'site-fiorina', sha256: '6c868d42e1e3db3c1b944ce0ca811a4d48b12092aa95b2de92ecda8284b34311' },
    { id: 'site-sevastopol', sha256: '579fe9c5086f9250c7c4d69b1cb002065eb4933e6e0447bf62d9496dfc676726' },
    { id: 'site-cocyte', sha256: '2f0b07c9bb0734ce557fed396ccd87d471f5dace13e8a40ea7a7febcd71dd2ee' },
    { id: 'site-lv895', sha256: 'fd509a8179ce741b1982abd4d220f442323aa54262480c3ace2d96c4b046ae54' },
    { id: 'site-katanga', sha256: 'ab02ec6671870de05890931c2186dc7a8a263de40a3d04560ac6e05719def7a6' },
    { id: 'site-orphee-avant', sha256: '200747f8d0e3f1781f8d9e5c03eeb37b4040ca2fddfe793e614e46830d714342' },
    { id: 'site-purdan', sha256: 'b47eaec02044a843bbf0a52048112b48cd34011bc1b8b54f3ab13fd4ba3f1312' },
    { id: 'site-ceto-phare', sha256: '6eb9f7b8b0440256f68f2e9e46b1d4227ef4f92cf18e189b7eb22f5a62dfb93f' },
    { id: 'site-hiemale-lac', sha256: 'bfc5229702a3544cbe8c95d840cb6d2a7c22e597ba255aecca126c7a65584654' },
    { id: 'site-jackson', sha256: '2b6d9337b7fe0831674bef0d051c0ffcb027cce9cb133a8998ee1f02825e8588' },
    { id: 'site-renaissance', sha256: '7af4bdd9fd5936f1e7529a6f6f9769f76505b7969c109e8476e0cd4551b689c7' },
    { id: 'site-auriga', sha256: '3f9dba9d23749b7701cd7a9a567575d2e3eedf52895bf19aa029bfbce03afd0b' },
    { id: 'site-zeta', sha256: '63e818b40ab6d386acd21decaf15a29cf160d1838c688819f46583c8d5cd54eb' },
    { id: 'site-capsules', sha256: '6258997280aef3989d1d1a6df8ccdd82f196f02cb979a25799325b27ca3fe973' },
    { id: 'site-gateway', sha256: '16990e5de481b301305104d6eaa07965cfce7cdf28ce9bd523222c0974875a56' },
    { id: 'site-egouts', sha256: 'fbbc7a541f0b371a0a2a48af3384183225d1140d63c14e741db8c4659967fe0c' },
    { id: 'site-rames', sha256: '409f3752e292332dc62060d0a6f35a1034d5a59458559dd12463e7ba7b81114d' },
    { id: 'site-lv1201', sha256: 'f273f32a33bd653c1cf90a75dfb24bcacaf2b18d34f9905bbce39acdc88642e4' },
    { id: 'site-bg386', sha256: 'fd0bb9813fe699eb32dc309c130551894b6d7e6a900f9cb1372fca064c91dc1e' },
    { id: 'site-moisson', sha256: 'f0f9dbc9d859ad774464089d25b555fa341e8411801ede24b7dfbd6dcdef65bc' },
    { id: 'site-ryushi', sha256: '778863afdd5570a351bfe9d6df8537cb8d299a4d1eeeb42c42d387b8dac4a46d' },
    { id: 'site-lisiere', sha256: 'b2c579e188799870ccf3c50e4a06a7c7f6418d229dcbe42a7131fd43f95942ca' },
    { id: 'site-lv742', sha256: '4c65f21237686c34747e1e84cd26d8685547bb96ec21043dd75b118502beddde' },
    { id: 'site-mire9', sha256: 'aa481af9d8d017e6a61a06ac6f3993e57ed38d2fb8088dff7e0427567220057b' },
    { id: 'site-lac', sha256: '6537332b4952184fdf6bbb90d7e7d870762df8dcac5a904d765586a4548f0c64' },
    { id: 'site-palimpste', sha256: 'd841fc407dd1fe8b8df9cafae0c25f015f4006166b9f7393074b8c8625efcdaf' },
    { id: 'site-pallas', sha256: 'da3cd23f8731c1b3611fc7ab79978f02c3bb70df65f8a77db229feedb7dd0022' },
    { id: 'site-puits', sha256: '0a913735467f2ecbcb2b37dac4836cef627adfdf685e3ab0ee85c2527fee8d90' },
    { id: 'site-fosse', sha256: 'ca9a320b8beb883a077cb958cb4e0f2d10b23f8cb6ca5a72b6b4b7592a14e752' },
    { id: 'site-khepri', sha256: '5fc86aaa7b01e1e1b8e38061633ebe73aaeb1a28202a8f511acc2ce9f5477673' },
    { id: 'mire-nostromo-b-1', sha256: 'b831dbd2015224eff281da7c8aef7b87e50343aae490bd0ea79ef25ed11a1573' },
    { id: 'mire-nostromo-b-2', sha256: '2183c0a0a2fd984718698da006495ee1c2a40b49a8d8b7588f5a06f9d8ad80a3' },
    { id: 'mire-nostromo-b-3', sha256: '07110673900265e405902a7cfedb2344ad4487a537f6bb8bae456448f2b32ff3' },
    { id: 'mire-nostromo-b-4', sha256: '4ef184a36b09f330e67ad2b7b245479e12e85e4f80d3b21dc093d06509e05f67' },
    { id: 'mire-sevastopol-1', sha256: '1fa31dd60976c833f82baa19ff9fb39ea6a25cb5e3745fa789d8612675b1001d' },
    { id: 'mire-sevastopol-2', sha256: 'ad190713d4af6b5b2d222a135d900526e36ceccaf3b089e4bff8064a7cd9c71a' },
    { id: 'mire-sevastopol-3', sha256: '03839eb23f9effb5bffde3c01ab54cc41623163dd4f9327aeebc196733cc4399' },
    { id: 'mire-sevastopol-4', sha256: '0bcb85bde2e8e829856b89358179ca4a5e8ab34e1d9e835a159e5672654b77fe' },
    { id: 'mire-renaissance-1', sha256: '1540bac4acb9c3b58fa641221d52ebfb914e1ee971b98ad24c092a276ab0b95e' },
    { id: 'mire-renaissance-2', sha256: '9782f0aed5726df39bc459313598909ccabc3477fe3dbaa751ae88f082734584' },
    { id: 'mire-renaissance-3', sha256: 'aebc04bc7edff972f1c25c29a0eacbe3e2426853de2252acfe0a06d434891d94' },
    { id: 'mire-renaissance-4', sha256: 'c84529a193c1d82ed466b7b7cf541e4a2f23ecab05da0e30a88f7dc4c5d6e88b' },
    { id: 'mire-acheron-1', sha256: '32a1f124fe096aa9a7083f562a847c66c4c8666045d09fc9f1274bcdbe74813f' },
    { id: 'mire-acheron-2', sha256: 'bb5cbf4e6d406852b4621bc5a04dfbb259a063d95d8378d895f51df709b9735b' },
    { id: 'mire-acheron-3', sha256: '328868acca88a9c56fc6c87d7d2f642fe873bab9937588f3dd78749e05a86928' },
    { id: 'mire-acheron-4', sha256: '54ea0db938d4a95d3c68413dc893ca74490ac301e8cda72b7bae76aac101abad' },
    { id: 'mire-acheron-5', sha256: '8a9965f59bba4d17b6c093df6531851d8dacd770954185206c3fb1e087b56b87' },
    { id: 'mire-fiorina-1', sha256: 'c48eb2f29d68fd87f271c569ac994fdcbae6fd2f450ce5ea7208e78c44a7530e' },
    { id: 'mire-fiorina-2', sha256: '7cbf3c0c41b6f41d6e5e71bb415e6be1457a6e600fd3e3a5ae6943f2b2cdaa12' },
    { id: 'mire-fiorina-3', sha256: '7f843855e4f8b73ba2f0dacc2532ebf50dec75b2850bf2dd57c9217edf455446' },
    { id: 'mire-fiorina-4', sha256: 'd4c37524c16c251f9a248527add3ed5b52077adbf21bb843b5b3c28bac2dfb7e' },
    { id: 'mire-katanga-1', sha256: '08687451ffdd0ad3cecd4e423bd7833043a0c23872d6cd90c1bbb83b3044edf2' },
    { id: 'mire-katanga-2', sha256: 'cbe2a1b74a945e15851520c4baf594b41fa1a58eaa49123a7dfc49209fcf7e1e' },
    { id: 'mire-katanga-3', sha256: '929a1ebcaa7b5a4a24ee29ba4ea85422b16120ed68af9770f027c06bad47e3ac' },
    { id: 'mire-katanga-4', sha256: '593e16482867edc2ec8eb774324e1ec7a0b04935716461cb9780879ed70394f6' },
    { id: 'mire-fidele-acheron-1', sha256: 'b66ef8944e81065758b80d87e77fec2e66a4ddd847e7dc8f1dfaab17a4dd7973' },
    { id: 'mire-fidele-acheron-2', sha256: 'e19487ab8ae3eca1538e64cea5077d3d1da8d024dabacf1aa35e35e185cf6918' },
    { id: 'mire-fidele-acheron-3', sha256: '72624bfb7f6b03438ee2b06edf5a39263900a540d40e5ed163b40c837c9395c9' },
    { id: 'mire-fidele-acheron-4', sha256: '31c75c6949aa04869c8fa00fa1dce0a441e9e07ee1f4a29c33bbf85521df53f4' },
    { id: 'mire-fidele-acheron-5', sha256: '31a4de6823c98bab42b6dfabffe31485c0c6e8225696af58137a361eedc68b3a' },
    { id: 'mire-fidele-acheron-6', sha256: 'f7bd4a1223a7e1cdceae8e7754c00c69a615bb2f83d1485af7f398080dad5abb' },
    { id: 'mire-fidele-sevastopol-1', sha256: 'cd94543378ec61bbcb783ee94cccfdb7c6d0a574fd63e29ca82d7a8c212d6f28' },
    { id: 'mire-fidele-sevastopol-2', sha256: '85e1f72242f037d9b369ca57d0de02148f2d98c9d7c304c54419b2bd800d36b3' },
    { id: 'mire-fidele-sevastopol-3', sha256: 'b65818985508f025aedaad83d2299e1e1a1a7c49046ea3d0098405cbd8539115' },
    { id: 'mire-fidele-sevastopol-4', sha256: 'f712ca3191d0bab09adfd049ba97840a9f9ee5d2f69c270ec9f7809fbe5bf00c' },
    { id: 'mire-fidele-sevastopol-5', sha256: 'dfe3556d6195d8bcee632268abe1d8b522af11f8e604862b9744a5a0801cf1fc' },
    { id: 'mire-fidele-sevastopol-6', sha256: 'b684da0991a350849114c1f6554a36763e88092e3b95b81446534131be57b5a7' },
    { id: 'mire-fidele-renaissance-1', sha256: '4859b2ee9f30a46e9fc81b2e66c55aa3a93266b80fbc25bbbf6d2996e104ae26' },
    { id: 'mire-fidele-renaissance-2', sha256: '89aa682bfc05dc00d2fd842a2d1121009d6aa6e73842d43302cd3ff331e27b1d' },
    { id: 'mire-fidele-renaissance-3', sha256: 'e2982eded8b97eac1a101ac90e12cd2c26537be4fb68773a3312e54aead06d10' },
    { id: 'mire-fidele-renaissance-4', sha256: '80c9246fcbe12c7d9b11aab01ae67f9cbb362c8b8482ff22da78e271f287a4ab' },
    { id: 'mire-fidele-renaissance-5', sha256: '2aff268b35027447d60752b8cccce6bb67d5543c426b4c111a264fd0cd032dc3' },
    { id: 'mire-fidele-lv223-1', sha256: 'f51afa036dcde6580daf2181f2bb65832ab23458388930bd80b50f76b2136741' },
    { id: 'mire-fidele-lv223-2', sha256: 'bb160b644b2f2031c840bcbdc4ca912f8b3896ae2ba6489aa8f604f65c9f211e' },
    { id: 'mire-fidele-lv223-3', sha256: 'f345d0ff39f7a8a82af955f13fa46d6af5644547a2eb6833694619458eb9f4b4' },
    { id: 'mire-fidele-lv223-4', sha256: 'd637b31ac638f6a0a5403ceb255065bfbcce836695fc7fdc90a6e21a97703d4d' },
    { id: 'mire-fidele-lv223-5', sha256: '16143474edb91608c72d327d0af48883d0a510c5675f78d7c1550fab461f9675' },
    { id: 'mire-fidele-katanga-1', sha256: '1b50c8130abba4a0855deb122f97ed98693d1cedb9e1654b97b505252a5a70c1' },
    { id: 'mire-fidele-katanga-2', sha256: '9ee56b9df079cd02dbf203da841612b06cb1b387d39a2121cc5098e67dbcb783' },
    { id: 'mire-fidele-katanga-3', sha256: 'c21732d0e54f2781b6c5f03eee693c5052182018f8519cd25d51a36737cf11ed' },
    { id: 'mire-fidele-katanga-4', sha256: '89aa6120e2e0dd288204f3f0c57a821bcf016e2067ef70fef8cec0b4c82d73fc' },
    { id: 'mire-fidele-katanga-5', sha256: '9158ec06ded804f90b74aded5dcfb65790d32c65cd8653eea145ebc973e991aa' },
    { id: 'mire-fidele-auriga-1', sha256: 'a2621e78946b5ffddad0cba28d0db76d8468e71f63b45c45e082fdba878b9109' },
    { id: 'mire-fidele-auriga-2', sha256: '366cdd3d7180217da46ebbe02f7e321473e65edf357c022a3c2011cac982233e' },
    { id: 'mire-fidele-auriga-3', sha256: 'a97c37b341c7bac4e008d28aa8eb618069671fd6c34965a376173b6514e1f1a2' },
    { id: 'mire-fidele-auriga-4', sha256: 'cedb7a2501e63744aced2286ca4dedb7b50da92ac8f28c65762aa89b09daa0c6' },
    { id: 'mire-fidele-auriga-5', sha256: 'a53fab27f9c440dbb4d87f432b09324037a8149cc5a287bbfe226f415425d876' }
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
