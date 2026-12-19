/**
 * Exact AVP host successors after the merged Tantalus/Xeno Trials endpoint.
 * Historical receipts are immutable. This terminal imports no audit, admits no
 * bytes for itself and transfers no earlier CI, browser or fidelity result.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const validHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const ownPath = 'scripts/audit-dlc-avp-2004-20261125.mjs';

export const AVP_HOST_BASELINE_20261125 = '001a20bdc0f9f1a3c835e84d8f3c9434bc159330';
export const AVP_HOST_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries({
  "index.html": {
    "previousSha256": "1ab4a1fd0e2a090c287e501e12f6476a15644ca8455a1689133fc1bbeae7f2fd",
    "currentSha256": "bcef383f942f6b7d113f8fe6afb85d157cbde3867b5de45d8fc1bb2147f9b492"
  },
  "package.json": {
    "previousSha256": "6d261eda040a57d60f8b4039443517a0cfeddd55b657c77ae87d2c8f486a39be",
    "currentSha256": "9d44e3a248a1084305772e4d2cdbf5963200f1c37b1940fd9a15c57c26b23914"
  },
  "scripts/audit-tantalus-priorities-v188.mjs": {
    "previousSha256": "b75a3adbf7271c6c7d6b0ce817db43c12209c261e54cae08e8ae001167ff9568",
    "currentSha256": "1fc91c75bac707ab286533aad8410e8109b81a2ad951adb08a22bf108dff4d91"
  },
  "scripts/audit-xeno-production-assets-v206.mjs": {
    "previousSha256": "c309884e210d998dd1c8cd49355905f73fdf4f464ea2d0c15cac78a0f8cff307",
    "currentSha256": "9cce60b8ee74d60e8f525e7117885409455f0cdbc5e34ee745e45eb8cd48d48e"
  },
  "scripts/build.mjs": {
    "previousSha256": "fa817256bc9832c9390055ddab431e8dd9e1320b273904c39f2489ff6807ab12",
    "currentSha256": "c941cd1ffeb251289f1c89b7bae3f893cf87263a5beba1613a9f1c4a427bff42"
  },
  "scripts/qa-title-compositions-v163.py": {
    "previousSha256": "e5ea9bd5a6dddf15ad3c4993f7233ff1ec3f8aac497ab815e16b19df86d381d3",
    "currentSha256": "a5bb799726f884b82c6ea77577f1f0f5d925f6a45a052b8ac43bf1ae086d56f8"
  },
  "scripts/verify-i18n-audit-v186.mjs": {
    "previousSha256": "4abcfb2e30d5cc770e9299c5af4b766fc5b1f20de1628f4f7a17b611ce428263",
    "currentSha256": "e5f7aa243560e71abc887090b4f8e1b2918ad190575737f5e596025b9fd37d02"
  },
  "scripts/verify-native-qa-resources-v187.mjs": {
    "previousSha256": "05367a5372ae834063f6fce495b70d431553977c46efef28337921eb71525bde",
    "currentSha256": "e740cb5d3567c64788787ba1e0c5d7f09813ac3d4da06f7697eb35914a6d682e"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "c5f3c645310d030cf6f4e9b89d5a6b4012f30b61d06fe3f3af9fcfb73582e9ae",
    "currentSha256": "c1b934fb956d2824dbe7142c0bd669ae151a70b3c9fd5131da6494df03a2fbfc"
  },
  "scripts/verify-tantalus-priorities-v188.mjs": {
    "previousSha256": "cc0bda305eec62e3577e72091d2b6b7ca38a71d238950698f614e88b6ae84fc8",
    "currentSha256": "9db65df87bdc2209e344234b0e58c7dff0a6af28640e7078c410e40d81f80326"
  },
  "scripts/verify-xeno-animation-audio-audit-v189.mjs": {
    "previousSha256": "58eedf345dc2e98f1f4e67cba8558e1e5575d731b104c604c45f4a33bd8373b6",
    "currentSha256": "b0d5d001c823931e0342e8d486921d5cf23b278b6443dc98711adab4437fc9dc"
  },
  "scripts/verify-xeno-arbiter-campaign-audit-v190.mjs": {
    "previousSha256": "bba7d655e9b21a5fdba4d59d89442b358dfe485047c00c9d2f03184886cf9f4d",
    "currentSha256": "2a2d2f1801900a773c0c21925080380b29f9a74d95c2bb2f931e6284c09ef3f1"
  },
  "scripts/verify-xeno-arbiter-protocols-audit-v191.mjs": {
    "previousSha256": "c44b244ba3bacb7657b7023e4ed97bfe4afa4aa9edcdefd21a6c99707c2c30e2",
    "currentSha256": "780af992f2222106c0867c7c7f974a1e2d6695ddd053a16f622d6a971abee206"
  },
  "scripts/verify-xeno-franchise-stages-audit-v192.mjs": {
    "previousSha256": "3b4a88a92b59daa19b7e8fb377f6b236904a94bf9ac107c4603c57dcf28eb522",
    "currentSha256": "b56aa0d9094f588afad6d52a5ee0f582f6e23ecbc2bf44551d3581871a98ba3e"
  },
  "scripts/verify-xeno-iconic-stages-audit-v194.mjs": {
    "previousSha256": "273fffa43b99557eb5a08264697f4cce63ab3f85e7597ea1dbe85f0c4634eab8",
    "currentSha256": "1ab0cdc65554d54fdf3165fa5a4be63087b4e52eacf6a8f73a6ef75b9d9bb0b9"
  },
  "scripts/verify-xeno-priorities-audit-v201.mjs": {
    "previousSha256": "0b9cdf68d5c356f25e14a355f262a5c620292ca8a300193573b7d6bc9c35bc92",
    "currentSha256": "63df393aba051b2910b94bc5d00ae20f9c165e4ba1d276f7850aa5d0639f8774"
  },
  "scripts/verify-xeno-priorities-audit-v202.mjs": {
    "previousSha256": "23f218a916011b7d49cbc4d889f604b37ecadb713dea70d00e7cf9d4d7e8fdc0",
    "currentSha256": "3a6dfd03728650fab071fa1fe2e69e114a2994597bc555c13abc4abc025b751a"
  },
  "scripts/verify-xeno-priorities-audit-v203.mjs": {
    "previousSha256": "b39b36e1132d8d4e7f46cbcba9a44f0b99fc26b1d07eab42f37d8de58f180e91",
    "currentSha256": "90c48d3b02c499b2fb77a03f0d4395fb7da11a1e7b9650e8ba8d128ac10947c8"
  },
  "scripts/verify-xeno-priorities-audit-v204.mjs": {
    "previousSha256": "83d234514adf5adf9ea5fdc8f320b113df9a06c62ea1f2b91a027fc5a0f1cd25",
    "currentSha256": "ab82a6c40648667320cbeaf18c278c3fcf1dbe8d3263b771c649e35d168ecb0f"
  },
  "scripts/verify-xeno-production-assets-v206.mjs": {
    "previousSha256": "5f231063b6a88420cfbacd170ad447da254e14ff18badd7771d89141afab07cb",
    "currentSha256": "07e72057b4fa136582c732457660b505b5080d0fa47bf29b51f685449a0dc18b"
  },
  "scripts/verify-xeno-stage-classification-audit-v195.mjs": {
    "previousSha256": "2ea616dd3c765de747b47d62bec31cdd4a8bf8d1e0be1d78920814a312263a4f",
    "currentSha256": "097cc6ebc6d7be2fc279dc6e1bc637a7a69741e1d8da1a215524b3bf9dbd02a2"
  },
  "scripts/verify-xeno-stage-operations-audit-v188.mjs": {
    "previousSha256": "feafbe3d8222bb236fa73be5987b7032ab26b14979e849254d6b391509d7a29c",
    "currentSha256": "200d24defa8d3170409ffdf9446c36a53b08bd8eb169676f2c9060e1b42fbc52"
  },
  "scripts/verify-xeno-supers-audit-v200.mjs": {
    "previousSha256": "66c6615e1b4ca620c778069af509b54402cfe2a0a0f85083615b7d3f2ea88a6d",
    "currentSha256": "83a42098e057b2f4876b6d34c6fec5accfb837f02c7963aa92a34ea1e4770fa9"
  },
  "scripts/verify-xeno-trials-completion-audit-v186.mjs": {
    "previousSha256": "01430d9b819378a9d41d90771b3a6b00207ae01fa9f2c8be69768b0e51f7e008",
    "currentSha256": "b48b5b28ee07b2a13f826c33888a2a2a2b3bd8108c16ea53547406e611e10c51"
  },
  "scripts/verify-xeno-visual-assets-audit-v205.mjs": {
    "previousSha256": "ad5605b10105f185fd495929ffe7e674ea67cc178bae9a9d49d622b0732f4bd2",
    "currentSha256": "14bc9676a34f9e55cf4ef1336d2f075095bc249e242bb8072cf3a0758c82eda1"
  },
  "src/app.js": {
    "previousSha256": "da0588f8b64d8a1afd8f2e5ac3871cdc17336369fd87a743a1d9ae807b664798",
    "currentSha256": "eb53b851ccfb8b92016bff9107e23cac03e85a124b3d6a3849a402119fae5f0a"
  },
  "src/title-screen-v61.js": {
    "previousSha256": "e0c10ca738df12c78b48a24d79cb049aea2ac3e1c08ec270d3eed750fe267342",
    "currentSha256": "9f198a6cf6ee98ce3a5c2bbad7e41511a4d22bc65a18ccb4e07fa6e215e9a841"
  },
  "sw.js": {
    "previousSha256": "31a06e95264d7280f823c1a78d6cebacb67260ea5468e8466e4bb2cbe0e916a5",
    "currentSha256": "e1e4c773e2d6e15b9f4bc5c23b4d0a929d30407a505198221c2746b517366847"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));

// Fiorina landed independently while AVP was under review. These parents and
// input digests identify that exact join; neither branch lends it test evidence.
export const AVP_FIORINA_JOIN_BASELINES_20261125 = Object.freeze({
  avpCommit: 'ed323c37811e832604d1790b48c6d602a0b0b296',
  fiorinaCommit: '38a4a2272ec48a9cd5011f8a0055caaca6ab0774',
  commonCommit: AVP_HOST_BASELINE_20261125
});
export const AVP_FIORINA_INCOMING_SOURCES_20261125 = Object.freeze(
{
  "index.html": "fd922482b74ee0ff7d411a19b6c0b5c47993ceb5c8a912948e14c6bb9a86c119",
  "package.json": "b122d57377c72d4391baa992918c0b2762362f9bcc5cf1328b30e2f45bcaac23",
  "scripts/verify-public-release-v86.mjs": "8f6650607da911c3d69893d361236c20107611c749f49cce599d460d1e67d8ea",
  "src/app.js": "3419d730cc5988bfe30834a9e261567d84186c99f0a53eef513568bd820f01b5",
  "sw.js": "7e868ce49b89a29380bb6d83988b24a31c8443a09ac898efb3131e0f6db3d071",
  "src/content.js": "48376e6a33ef8fc6e71297df60723fa40724c12958b606b90fd7373715c08197",
  "src/game-production-runtime.js": "e367fbb70e195c28194d0ee88fdeb8558ec4a7a4efc103b5bd1a0be45cd92f27",
  "src/special-operations-v131.js": "b7cd05a89ca5aa86b3c46244234cb197e6c0044437ba65c038b8bfc3c8827391"
}
);
// BEGIN FIORINA JOIN RECEIPTS
export const AVP_FIORINA_JOIN_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries(
{
  "index.html": {
    "previousSha256": "bcef383f942f6b7d113f8fe6afb85d157cbde3867b5de45d8fc1bb2147f9b492",
    "currentSha256": "41a0c2dce43e650e598d188ee655d5bd591c4e353a45a439480d4b6222dbf0d3"
  },
  "package.json": {
    "previousSha256": "9d44e3a248a1084305772e4d2cdbf5963200f1c37b1940fd9a15c57c26b23914",
    "currentSha256": "2312a3808228b5cfebb32b8903b910498ac1af6d734c4f6da2081476cd989729"
  },
  "scripts/audit-tantalus-priorities-v188.mjs": {
    "previousSha256": "1fc91c75bac707ab286533aad8410e8109b81a2ad951adb08a22bf108dff4d91",
    "currentSha256": "ebebe904c2093a30310eed8df035f7babd89dca914b07695260584ea2713bf61"
  },
  "scripts/verify-act5-endings-v188.mjs": {
    "previousSha256": "88dd846ac4a5cab51d9563ab6a31b434d96f678603644355b864798876e77214",
    "currentSha256": "2a0ee1020aa1f52e0fe6c115a81ffba2f8b5483142ffa5e7a998bf7c8677e24a"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "efd454272d2a8e251a8e6b2a7a82f9894eee47b3923a9a027bacb18a8a0202e4",
    "currentSha256": "4b15eb3268e935e3043879430487971e22460de9cbd1ff705284e9d0e3c51d72"
  },
  "scripts/verify-black-cocoon-presentation-v158.mjs": {
    "previousSha256": "cb52f555918b941d0eed87a3e4b10fcfdab8563536e47187b8b42dad3db6e930",
    "currentSha256": "5c8363b00e2f32f3e53790a8c4eb8f271bc41a5acfbb25b637d5ce28e6da61cb"
  },
  "scripts/verify-colony-crew-v188.mjs": {
    "previousSha256": "912fdacd502be953cae671169f4917788d078a45106f07a649917d363d3e220f",
    "currentSha256": "6fbb3400b921376861a899ad099d1d29ffcbad2f32cceb24ff9b629396a8a9b9"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "c1b934fb956d2824dbe7142c0bd669ae151a70b3c9fd5131da6494df03a2fbfc",
    "currentSha256": "11c7fd32d4948c9e3ad25505f4bba519f92bcf005e994120330b6be566e56209"
  },
  "scripts/verify-tantalus-priorities-v188.mjs": {
    "previousSha256": "9db65df87bdc2209e344234b0e58c7dff0a6af28640e7078c410e40d81f80326",
    "currentSha256": "c0a120981e36141b191d3c960583345fbe0424421ecbb6c8c2919ba4f4a1ee63"
  },
  "scripts/verify-xeno-arbiter-campaign-v190.mjs": {
    "previousSha256": "781a07800a322dde2c3bfd8cc07f98c013ad84be9fa3d9e06e15bdb504faa7f3",
    "currentSha256": "c5ca9d04eaf51570faef51e13ff94c2baa05ecfbf1752d0d9fb35f7ae02f3833"
  },
  "src/app.js": {
    "previousSha256": "eb53b851ccfb8b92016bff9107e23cac03e85a124b3d6a3849a402119fae5f0a",
    "currentSha256": "8723cae344d9f121137d64b24cb55552679624b37795a171c213069162edc254"
  },
  "src/content.js": {
    "previousSha256": "05844898c856f7142195a9abde62b99af25f1764f3d07e1803c90a9a1f833907",
    "currentSha256": "48376e6a33ef8fc6e71297df60723fa40724c12958b606b90fd7373715c08197"
  },
  "src/game-production-runtime.js": {
    "previousSha256": "c82536440c96ef5c08a683c34949d70644a347c1b3b1e9e03be20bad64f91658",
    "currentSha256": "e367fbb70e195c28194d0ee88fdeb8558ec4a7a4efc103b5bd1a0be45cd92f27"
  },
  "src/special-operations-v131.js": {
    "previousSha256": "433ddc7b821c98b973c10fc9e3aa39bc66c77e8cf9364dd9f1a25d03b70b08af",
    "currentSha256": "b7cd05a89ca5aa86b3c46244234cb197e6c0044437ba65c038b8bfc3c8827391"
  },
  "sw.js": {
    "previousSha256": "e1e4c773e2d6e15b9f4bc5c23b4d0a929d30407a505198221c2746b517366847",
    "currentSha256": "550d2ceab79ae17a97d5b5790a82f033307fdc057034103eb071f661da9c8c1a"
  }
}
  ).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END FIORINA JOIN RECEIPTS

// The complete-media run of the incoming branch exposed only these additional
// translation/fixture continuations. The published 28 AVP and 15 join receipts
// remain immutable; this stage starts at the exact combined commit.
export const AVP_FIORINA_QA_BASELINE_20261125 = 'd61077b3d71dc75d5268d62eb44373f4c8fe4bf4';
// BEGIN FIORINA QA RECEIPTS
export const AVP_FIORINA_QA_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries({
  "scripts/i18n-tantalus-xeno-merge-v188.mjs": {
    "previousSha256": "d695ea1baf44c11741ea13c3ba68e3e4513fb19da2498f0cd339cd20878fca37",
    "currentSha256": "0847730b37a1c658d686deee4d678e995577db8a547d3782a0a6024c0e4cc78b"
  },
  "scripts/verify-bugfix-texts-v188.mjs": {
    "previousSha256": "5bbe708480dd47281fbd99f3a38867544744d35deeb911d800c3465dcee0ac87",
    "currentSha256": "7052e4a38e779171aacb38269ce9c5b8012e2bdb18919fb07e0aae1bc49c9e85"
  },
  "scripts/verify-campaign-lethe-v163.mjs": {
    "previousSha256": "e46391c24e1a4cbda36560a96f2908966feb8f6fa4c0ba91545b587648ee71a2",
    "currentSha256": "0c3b7137b88e47dd7bea63fac4b036e01222825ee14c968f484e2d9d5cf74128"
  },
  "scripts/verify-campaign-story-v160.mjs": {
    "previousSha256": "e4daf40c32350565282c09a4cde2f1e50bc34e144f508ef0f12f9c512699aaf4",
    "currentSha256": "67d20a74baeb2cbd1191ae13b4c9e19251a95192fd20ca0a234f5d74b4caf633"
  },
  "scripts/verify-insertion-cinematic-v188.mjs": {
    "previousSha256": "b150ff21f8799a1192d63c25d471cf4647f9a3014880da2ca858e681ddb9fec4",
    "currentSha256": "826d09e4d4ed2074dd36f68df0836ddaac5e89132e7501b8b4e3081944233de0"
  },
  "scripts/verify-m577-everywhere-v188.mjs": {
    "previousSha256": "a17246917522a7346e985e995ced272809a5a9f27308e781c8840416ce0656f8",
    "currentSha256": "7a6a2a17655dfe797155e6a39cf0311243842a7c9a29bf094fdf51961eab8c5b"
  },
  "src/i18n-en-catalog-v185.js": {
    "previousSha256": "f503f6e7edbbbb4ea3acd0f583c1c102bc54e10fa829d4e1fb089bf32825d763",
    "currentSha256": "dc88d2ff0d09e81aebf9a8c90674aa37139a08ba45aa2abc75360ca369108096"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END FIORINA QA RECEIPTS

// BEGIN ALIENS MERGE RECEIPTS
// Both published branches remain immutable. These exact successors join AVP's
// reviewed endpoint and the incoming Aliens endpoint at the same current bytes.
export const AVP_ALIENS_JOIN_BASELINES_20261125 = Object.freeze({
  avpCommit: '1290733d51b6be5d075ab8bbc3eb9e87d684e8f4',
  aliensCommit: 'eb4a3107b3abe073acc536ab453be3b98ecb6685',
  commonCommit: '38a4a2272ec48a9cd5011f8a0055caaca6ab0774'
});
export const AVP_ALIENS_INCOMING_SOURCES_20261125 = Object.freeze({
  "index.html": "3cb5d844b1d7ea2726c8af2cb95b49f4515c0bf9322eca90cb4f241d219409a3",
  "package.json": "dd592ca645bc15842d45ab48f30c83a1337039f96982fb40916eaa7c47bd8c0b",
  "scripts/build.mjs": "e3dbf1e40e79b18bebf4d987329044cc06ee546471a70d054b75ce3a492ac3cf",
  "scripts/build-dev-tools-v188.mjs": "73c7963635cfadc00bf2819df2ba6282d8a299025efb767cc8fc8bd28c8c2afa",
  "scripts/verify-public-release-v86.mjs": "c72a3d56d3f83b8b19f321be5dc8b7d7b3423f0e391194d4c4e000f6c2d7bcbc",
  "src/title-screen-v61.js": "0f369985fe5f48f11b03a6711ba7accf2689f1d2ce68f43b6ed52b46c013cdf7",
  "scripts/verify-tantalus-priorities-v188.mjs": "0a9258c24914535d0aea43da726d8250a7ff63645860535b35c1835b94cfe737",
  "scripts/verify-native-qa-resources-v187.mjs": "3e66e7ad4c4475632a2f216ee8efcb940f1bc2127b8e6efa2b09056f45a25734",
  "scripts/verify-audit-continuation-v157.mjs": "a064c967dbd77143d24dbdab24134a0174cefaec30ac23efd42d4b9399afe15d",
  "scripts/verify-audit-continuation-v158.mjs": "8181ebe5a7dbf226d09ce1ffa27e61ba7571dbc80da100ceecf8099df870e5db",
  "scripts/verify-black-cocoon-presentation-v158.mjs": "2a84cef425228efbb08185a9886dd8be0aa11667804d22ce438d17f95d603290",
  "scripts/verify-audit-v143.mjs": "e48029ce56f17da26b437ea4d2dbe2a4845bd45f57d454da1d12b1c9c5d51805",
  "scripts/verify-colony-crew-v188.mjs": "07ca934406c79277efa9b231aa7ded7b2b1d996b760a3695506584c8f38cdf0b",
  "scripts/verify-act5-endings-v188.mjs": "3f24ce7b499bc15f67cab2ae8b4763c1e46b66712cd864bdbab7596ffbfc1918",
  "scripts/verify-xeno-arbiter-campaign-v190.mjs": "5bd55a456bf914f5b79d1c5fca0bac35a3a70083fd99e5415174fac3babac89a",
  "src/i18n-en-catalog-v185.js": "387b5b5a5e4461044cc24ecfaa5fb2f451b69bac3493b11099609c19b901b9d2",
  "src/app.js": "3419d730cc5988bfe30834a9e261567d84186c99f0a53eef513568bd820f01b5",
  "src/content.js": "48376e6a33ef8fc6e71297df60723fa40724c12958b606b90fd7373715c08197",
  "src/game-production-runtime.js": "e367fbb70e195c28194d0ee88fdeb8558ec4a7a4efc103b5bd1a0be45cd92f27",
  "src/special-operations-v131.js": "b7cd05a89ca5aa86b3c46244234cb197e6c0044437ba65c038b8bfc3c8827391",
  "sw.js": "7e868ce49b89a29380bb6d83988b24a31c8443a09ac898efb3131e0f6db3d071",
  "scripts/audit-tantalus-priorities-v188.mjs": "2ed1add52188a55ae3a03fa776b0297a04efdd775533f83436d5821cd00d533a",
  "scripts/audit-xeno-production-assets-v206.mjs": "db2e2f14fd702f2342a683c6b96d5ef584a3dd5dfa91a54eb2e83a306bf134f9"
});
export const AVP_ALIENS_JOIN_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries({
  "index.html": {
    "previousSha256": "41a0c2dce43e650e598d188ee655d5bd591c4e353a45a439480d4b6222dbf0d3",
    "currentSha256": "8e6ef33ebd2e2ef5e7ce57e617d73c7de602ae4bb911fa81e328d4b2adac27a0"
  },
  "package.json": {
    "previousSha256": "2312a3808228b5cfebb32b8903b910498ac1af6d734c4f6da2081476cd989729",
    "currentSha256": "24f6777c878017c84d1c72f4cee6a26d160de26323b659094d4f49a79e887da3"
  },
  "scripts/audit-tantalus-priorities-v188.mjs": {
    "previousSha256": "ebebe904c2093a30310eed8df035f7babd89dca914b07695260584ea2713bf61",
    "currentSha256": "eee650275a769b271d0da34c13d13ecbb0178bcfe9e0af66b184b8a3e23f82a8"
  },
  "scripts/audit-xeno-production-assets-v206.mjs": {
    "previousSha256": "9cce60b8ee74d60e8f525e7117885409455f0cdbc5e34ee745e45eb8cd48d48e",
    "currentSha256": "a5364fa87e5dd2d8139f578a5b635e8af05ec866154bd082502fbedb2aabe4ae"
  },
  "scripts/build-dev-tools-v188.mjs": {
    "previousSha256": "888e76d1aa2a206c71696e69f58373197b8f7fff7179581b53f4dd5ea4fe94a2",
    "currentSha256": "73c7963635cfadc00bf2819df2ba6282d8a299025efb767cc8fc8bd28c8c2afa"
  },
  "scripts/build.mjs": {
    "previousSha256": "c941cd1ffeb251289f1c89b7bae3f893cf87263a5beba1613a9f1c4a427bff42",
    "currentSha256": "7332934b66a46995dcda3f5a51753f32b4743b17fd30a3e38e611bad2088bc12"
  },
  "scripts/verify-act5-endings-v188.mjs": {
    "previousSha256": "2a0ee1020aa1f52e0fe6c115a81ffba2f8b5483142ffa5e7a998bf7c8677e24a",
    "currentSha256": "3f24ce7b499bc15f67cab2ae8b4763c1e46b66712cd864bdbab7596ffbfc1918"
  },
  "scripts/verify-audit-continuation-v157.mjs": {
    "previousSha256": "73cf9f322340a7d4e68e58bb772f74e6b9e54d14383b4fb72f8bf299ad0d3d8a",
    "currentSha256": "a064c967dbd77143d24dbdab24134a0174cefaec30ac23efd42d4b9399afe15d"
  },
  "scripts/verify-audit-continuation-v158.mjs": {
    "previousSha256": "09977386675167a50d8e399532c948c344d753237ca50383d93bb5cda112fc68",
    "currentSha256": "8181ebe5a7dbf226d09ce1ffa27e61ba7571dbc80da100ceecf8099df870e5db"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "4b15eb3268e935e3043879430487971e22460de9cbd1ff705284e9d0e3c51d72",
    "currentSha256": "e48029ce56f17da26b437ea4d2dbe2a4845bd45f57d454da1d12b1c9c5d51805"
  },
  "scripts/verify-black-cocoon-presentation-v158.mjs": {
    "previousSha256": "5c8363b00e2f32f3e53790a8c4eb8f271bc41a5acfbb25b637d5ce28e6da61cb",
    "currentSha256": "2a84cef425228efbb08185a9886dd8be0aa11667804d22ce438d17f95d603290"
  },
  "scripts/verify-colony-crew-v188.mjs": {
    "previousSha256": "6fbb3400b921376861a899ad099d1d29ffcbad2f32cceb24ff9b629396a8a9b9",
    "currentSha256": "07ca934406c79277efa9b231aa7ded7b2b1d996b760a3695506584c8f38cdf0b"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "11c7fd32d4948c9e3ad25505f4bba519f92bcf005e994120330b6be566e56209",
    "currentSha256": "b6a0bbe5637d6b613a05716ce8a0d1a17a45b5f40545da1eba280a953f6b2990"
  },
  "scripts/verify-tantalus-priorities-v188.mjs": {
    "previousSha256": "c0a120981e36141b191d3c960583345fbe0424421ecbb6c8c2919ba4f4a1ee63",
    "currentSha256": "97590d68b595a1a7f5519f386e91ceae39fcef87dcc7087006ed7955dd0ff5a3"
  },
  "scripts/verify-xeno-arbiter-campaign-v190.mjs": {
    "previousSha256": "c5ca9d04eaf51570faef51e13ff94c2baa05ecfbf1752d0d9fb35f7ae02f3833",
    "currentSha256": "5bd55a456bf914f5b79d1c5fca0bac35a3a70083fd99e5415174fac3babac89a"
  },
  "src/app.js": {
    "previousSha256": "8723cae344d9f121137d64b24cb55552679624b37795a171c213069162edc254",
    "currentSha256": "e3b968211e54bd08eed24b828780a7da0342bc3900541869d7ffb1face1af789"
  },
  "src/title-screen-v61.js": {
    "previousSha256": "9f198a6cf6ee98ce3a5c2bbad7e41511a4d22bc65a18ccb4e07fa6e215e9a841",
    "currentSha256": "c74ff44944d88cc95fb7fa1fabb39de24a309066097448688557e7ddb53b390c"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
export const ALIENS_AVP_JOIN_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries({
  "index.html": {
    "previousSha256": "3cb5d844b1d7ea2726c8af2cb95b49f4515c0bf9322eca90cb4f241d219409a3",
    "currentSha256": "8e6ef33ebd2e2ef5e7ce57e617d73c7de602ae4bb911fa81e328d4b2adac27a0"
  },
  "package.json": {
    "previousSha256": "dd592ca645bc15842d45ab48f30c83a1337039f96982fb40916eaa7c47bd8c0b",
    "currentSha256": "24f6777c878017c84d1c72f4cee6a26d160de26323b659094d4f49a79e887da3"
  },
  "scripts/audit-tantalus-priorities-v188.mjs": {
    "previousSha256": "2ed1add52188a55ae3a03fa776b0297a04efdd775533f83436d5821cd00d533a",
    "currentSha256": "eee650275a769b271d0da34c13d13ecbb0178bcfe9e0af66b184b8a3e23f82a8"
  },
  "scripts/audit-xeno-production-assets-v206.mjs": {
    "previousSha256": "db2e2f14fd702f2342a683c6b96d5ef584a3dd5dfa91a54eb2e83a306bf134f9",
    "currentSha256": "a5364fa87e5dd2d8139f578a5b635e8af05ec866154bd082502fbedb2aabe4ae"
  },
  "scripts/build.mjs": {
    "previousSha256": "e3dbf1e40e79b18bebf4d987329044cc06ee546471a70d054b75ce3a492ac3cf",
    "currentSha256": "7332934b66a46995dcda3f5a51753f32b4743b17fd30a3e38e611bad2088bc12"
  },
  "scripts/verify-native-qa-resources-v187.mjs": {
    "previousSha256": "3e66e7ad4c4475632a2f216ee8efcb940f1bc2127b8e6efa2b09056f45a25734",
    "currentSha256": "e740cb5d3567c64788787ba1e0c5d7f09813ac3d4da06f7697eb35914a6d682e"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "c72a3d56d3f83b8b19f321be5dc8b7d7b3423f0e391194d4c4e000f6c2d7bcbc",
    "currentSha256": "b6a0bbe5637d6b613a05716ce8a0d1a17a45b5f40545da1eba280a953f6b2990"
  },
  "scripts/verify-tantalus-priorities-v188.mjs": {
    "previousSha256": "0a9258c24914535d0aea43da726d8250a7ff63645860535b35c1835b94cfe737",
    "currentSha256": "97590d68b595a1a7f5519f386e91ceae39fcef87dcc7087006ed7955dd0ff5a3"
  },
  "src/app.js": {
    "previousSha256": "3419d730cc5988bfe30834a9e261567d84186c99f0a53eef513568bd820f01b5",
    "currentSha256": "e3b968211e54bd08eed24b828780a7da0342bc3900541869d7ffb1face1af789"
  },
  "src/i18n-en-catalog-v185.js": {
    "previousSha256": "387b5b5a5e4461044cc24ecfaa5fb2f451b69bac3493b11099609c19b901b9d2",
    "currentSha256": "dc88d2ff0d09e81aebf9a8c90674aa37139a08ba45aa2abc75360ca369108096"
  },
  "src/title-screen-v61.js": {
    "previousSha256": "0f369985fe5f48f11b03a6711ba7accf2689f1d2ce68f43b6ed52b46c013cdf7",
    "currentSha256": "c74ff44944d88cc95fb7fa1fabb39de24a309066097448688557e7ddb53b390c"
  },
  "sw.js": {
    "previousSha256": "7e868ce49b89a29380bb6d83988b24a31c8443a09ac898efb3131e0f6db3d071",
    "currentSha256": "550d2ceab79ae17a97d5b5790a82f033307fdc057034103eb071f661da9c8c1a"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END ALIENS MERGE RECEIPTS

// BEGIN FIORINA V115 SPRITE HOST RECEIPTS
// The published AVP/Aliens joins above remain byte-identical. This final stage
// admits only the nine reviewed host changes from the exact continuation base.
// It does not transfer any earlier CI, browser or film-fidelity result.
export const AVP_FIORINA_SPRITES_BASELINE_20261125 = 'b89dc6ba47ee1ca90de29f3ccff47ddfe699d2d9';
export const AVP_FIORINA_SPRITES_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries({
  ".github/workflows/fiorina-native-v114.yml": {
    "previousSha256": "d6f8329d2711ae1ce146e0a6af68bae3d4af2c9234abe792c4b46c55b42f72ce",
    "currentSha256": "78a66ea9e928383dee07a54e890f67ac355317665d8dd93b49b80c943b491a36"
  },
  "package.json": {
    "previousSha256": "24f6777c878017c84d1c72f4cee6a26d160de26323b659094d4f49a79e887da3",
    "currentSha256": "f1255982d1e7527ee751e54bc84da66cc34c3633e43a17f9cde5b99ad64eda76"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "384b67baf7303dd12f74e90836510fd2a884068a18ceaf96cc89412a0ce50073",
    "currentSha256": "c49bbc4bf3598a633f78c98febff0309e54b367e5643e4a98daf0371d9b91a56"
  },
  "scripts/build.mjs": {
    "previousSha256": "7332934b66a46995dcda3f5a51753f32b4743b17fd30a3e38e611bad2088bc12",
    "currentSha256": "83cf0a94b7001c2f4e3408ecf4432095564ac95d1321d4dbaf9e0cbd898f178b"
  },
  "scripts/qa-fiorina-native-v114.mjs": {
    "previousSha256": "2814e9eacac551df6f4303953c6172f2d3cca1c77214bc2056380529f45250c5",
    "currentSha256": "e8d32bf4763b6fc04f10a080ab806d347f00af857a06f7af8216e6ea8ab8f6a6"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "e48029ce56f17da26b437ea4d2dbe2a4845bd45f57d454da1d12b1c9c5d51805",
    "currentSha256": "cefca33dc3843db3bf99b640f5df2e5722b9a81e260f1bdcb7cbf552a7289ddf"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "b6a0bbe5637d6b613a05716ce8a0d1a17a45b5f40545da1eba280a953f6b2990",
    "currentSha256": "6c42dac3d674ebbfb07a3bb5953faa76d5d246f10b889b793d9d916031efcf3f"
  },
  "src/game-production-runtime.js": {
    "previousSha256": "e367fbb70e195c28194d0ee88fdeb8558ec4a7a4efc103b5bd1a0be45cd92f27",
    "currentSha256": "d8e3ac6670b951450ee375cf982bef5d43493a43e89d604666af41914dd64766"
  },
  "sw.js": {
    "previousSha256": "550d2ceab79ae17a97d5b5790a82f033307fdc057034103eb071f661da9c8c1a",
    "currentSha256": "8c65d9aa6deb691d3737cb36ed4f26d8fb99c6d37f01f52ea2879a2ee0dd40ad"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END FIORINA V115 SPRITE HOST RECEIPTS

// BEGIN FIORINA V116 HOST RECEIPTS
// Four changed host sources follow the merged V115 continuation exactly. The
// V115 receipt block above remains immutable; it contributes no new test result.
export const AVP_FIORINA_V116_BASELINE_20261125 = 'ae4e49bef5fea639d0c381466aefea85f8a57300';
export const AVP_FIORINA_V116_SUCCESSORS_20261125 = Object.freeze(Object.fromEntries(
  Object.entries({
  ".github/workflows/fiorina-native-v114.yml": {
    "previousSha256": "78a66ea9e928383dee07a54e890f67ac355317665d8dd93b49b80c943b491a36",
    "currentSha256": "3ff53274600e735df988b59ffd1f8ba011cb0cbada5a3a83cfe5679f45ddc47d"
  },
  "scripts/qa-fiorina-native-v114.mjs": {
    "previousSha256": "e8d32bf4763b6fc04f10a080ab806d347f00af857a06f7af8216e6ea8ab8f6a6",
    "currentSha256": "5bf5fb5c0dd04c72ef1e804f204a027fcfb25f2656a5d3ea973e338d06f58ead"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "cefca33dc3843db3bf99b640f5df2e5722b9a81e260f1bdcb7cbf552a7289ddf",
    "currentSha256": "2ceca7377c3b9bf11caf572369efa4b6ec4f8ec7a51a4358fe907e12c8d77882"
  },
  "sw.js": {
    "previousSha256": "8c65d9aa6deb691d3737cb36ed4f26d8fb99c6d37f01f52ea2879a2ee0dd40ad",
    "currentSha256": "03d20c98eeadc1ff223ca2a43efec81c9e38ad0bb85aef18c9412917783f1145"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END FIORINA V116 HOST RECEIPTS

// BEGIN DLC BIBLE DOCUMENT HOST RECEIPTS 20261126
// Source-only paths follow the exact V116 baseline. Historical receipts and
// earlier QA remain unchanged; this stage grants no artistic or runtime approval.
export const AVP_DLC_BIBLE_DOCUMENTS_BASELINE_20261126 = 'b0df1877a058f0818f96437fdfdea3f21ba7f415';
export const AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "6c42dac3d674ebbfb07a3bb5953faa76d5d246f10b889b793d9d916031efcf3f",
    "currentSha256": "699e7e0234f0528ffe1e7be1b78b6d0130a5f7cb364ac1be1e670c1b625f7558"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END DLC BIBLE DOCUMENT HOST RECEIPTS 20261126

// BEGIN DLC BIBLE BRIDGE HOST RECEIPTS 20261126
// PR 68 added the campaign-to-DLC index link without its source successor.
// Record that exact document change after the published document-admission stage.
// This source-only receipt changes no campaign content, game state or art status.
export const AVP_DLC_BIBLE_BRIDGE_BASELINE_20261126 = '16686e8681cc0370db3fa3df2967704ef1862155';
export const AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "aa4681a3a1eec25fb8bb2ef4502fd0a0dbcffd10bb57a8092b3fbc559bfc51b2",
    "currentSha256": "0828b50f85fb83f3e10a831ceb0f8d5aa489e20a289007057758d03b836bfcf2"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END DLC BIBLE BRIDGE HOST RECEIPTS 20261126

// BEGIN AVP PRODUCTION BIBLE HOST RECEIPTS 20261126
// A closed source-only production inventory follows the exact corrected bible head.
// Earlier receipts remain immutable; this stage grants no gameplay or art approval.
export const AVP_PRODUCTION_BIBLE_BASELINE_20261126 = '268b1a517c60338899578a165e9784c5b7313dba';
export const AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "699e7e0234f0528ffe1e7be1b78b6d0130a5f7cb364ac1be1e670c1b625f7558",
    "currentSha256": "ee4324f23d1a4d3282f55490ea19222dcc9bcea096f4a38d3dce4c937b74916b"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "c49bbc4bf3598a633f78c98febff0309e54b367e5643e4a98daf0371d9b91a56",
    "currentSha256": "5735cc0a8110342349313df1c70cba220308238ee756674a357f45aa98a4f8bd"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END AVP PRODUCTION BIBLE HOST RECEIPTS 20261126

// BEGIN COVENANT V011 HOST RECEIPTS
// The published AVP, Aliens and Fiorina receipts above remain byte-identical.
// This final stage admits only six reviewed host edits after the exact V116
// branch parent. No prior CI, browser, gameplay or fidelity evidence transfers.
export const AVP_COVENANT_BASELINE_20261126 = 'b0df1877a058f0818f96437fdfdea3f21ba7f415';
export const AVP_COVENANT_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "index.html": {
    "previousSha256": "8e6ef33ebd2e2ef5e7ce57e617d73c7de602ae4bb911fa81e328d4b2adac27a0",
    "currentSha256": "dd4f1fb7e5f749a566c816f50074aeb39c73b5dc10813da3276dacb40e0d61f7"
  },
  "package.json": {
    "previousSha256": "f1255982d1e7527ee751e54bc84da66cc34c3633e43a17f9cde5b99ad64eda76",
    "currentSha256": "ee46a793dcfed996d8177bf2141bf33e145fbfc22855d6776cf99e3c561439dc"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "c49bbc4bf3598a633f78c98febff0309e54b367e5643e4a98daf0371d9b91a56",
    "currentSha256": "fb395cdf164bd61a553b6d65470b2a3336330c8cb8fec7d575c0f982cee03cdf"
  },
  "scripts/build.mjs": {
    "previousSha256": "83cf0a94b7001c2f4e3408ecf4432095564ac95d1321d4dbaf9e0cbd898f178b",
    "currentSha256": "893e645ce5ff0501463827596d8ee7203bc68df9aee4aa372126dcd9228f6054"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "6c42dac3d674ebbfb07a3bb5953faa76d5d246f10b889b793d9d916031efcf3f",
    "currentSha256": "3533161ff393be0f7cee28dc281af70866ac9524a68016c6aac9fb83a8fe119a"
  },
  "src/title-screen-v61.js": {
    "previousSha256": "c74ff44944d88cc95fb7fa1fabb39de24a309066097448688557e7ddb53b390c",
    "currentSha256": "e42c89ca57f24e74366a06ee9c458c2c563b783d3533c7f92e9f710a0434807c"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END COVENANT V011 HOST RECEIPTS

// BEGIN COVENANT V012 HOST RECEIPTS
// Only two source files advance from the exact published V011 head.
// Older receipts and their execution evidence remain unchanged.
export const AVP_COVENANT_V012_BASELINE_20261126 = 'aa6e3ccdecd54a5d20905e9d5cb6f9273cc27fa9';
export const AVP_COVENANT_V012_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
    "scripts/qa-title-compositions-v163.py": {
      "previousSha256": "a5bb799726f884b82c6ea77577f1f0f5d925f6a45a052b8ac43bf1ae086d56f8",
      "currentSha256": "445a89180014a070ba7a99c43951f281b6b7763a6b5cf5817c18d1b99310771f"
    },
    "scripts/verify-public-release-v86.mjs": {
      "previousSha256": "3533161ff393be0f7cee28dc281af70866ac9524a68016c6aac9fb83a8fe119a",
      "currentSha256": "ecea88d7e829fa2072f5d3b3a0e0148401cf2b1fe6f53f98b7e0ab69f286d1c5"
    }
  }).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END COVENANT V012 HOST RECEIPTS

// BEGIN COVENANT AND DLC BIBLES MERGE RECEIPTS 20261126
// Both published branches forked at V116. Preserve their independent receipts
// and admit only the three reviewed merged sources, without transferring QA.
export const COVENANT_DLC_BIBLE_MERGE_BASELINES_20261126 = Object.freeze({
  commonCommit: 'b0df1877a058f0818f96437fdfdea3f21ba7f415',
  covenantCommit: '9ee21033a71fc0f965ef270fa560d13eaa89d813',
  targetCommit: '2e8309081d206b86d9f234ebfc33c13ea74970f4'
});
export const COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "scripts/verify-public-release-v86.mjs": {
    "commonSha256": "6c42dac3d674ebbfb07a3bb5953faa76d5d246f10b889b793d9d916031efcf3f",
    "covenantSha256": "ecea88d7e829fa2072f5d3b3a0e0148401cf2b1fe6f53f98b7e0ab69f286d1c5",
    "targetSha256": "ee4324f23d1a4d3282f55490ea19222dcc9bcea096f4a38d3dce4c937b74916b",
    "currentSha256": "a1539aeab9240e04cae927d11a50a6c1dccfe36157ab487fb715539458f5158c"
  },
  "scripts/build-asset-filter.mjs": {
    "commonSha256": "c49bbc4bf3598a633f78c98febff0309e54b367e5643e4a98daf0371d9b91a56",
    "covenantSha256": "fb395cdf164bd61a553b6d65470b2a3336330c8cb8fec7d575c0f982cee03cdf",
    "targetSha256": "5735cc0a8110342349313df1c70cba220308238ee756674a357f45aa98a4f8bd",
    "currentSha256": "088d0ede8a8460c2b56329f3372e2b4c77d62b6b4a51d8dc65a16d2b180d2785"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "commonSha256": "aa4681a3a1eec25fb8bb2ef4502fd0a0dbcffd10bb57a8092b3fbc559bfc51b2",
    "covenantSha256": "952270ba5a6841c54f89b3b1283d2842563e16d948152ec0de809b37ca9514e4",
    "targetSha256": "0828b50f85fb83f3e10a831ceb0f8d5aa489e20a289007057758d03b836bfcf2",
    "currentSha256": "7f318ee44a83d3cf0fd7a84b48aa94ae7d7a51d25253ae0c289a7e862a37a525"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END COVENANT AND DLC BIBLES MERGE RECEIPTS 20261126

// BEGIN COVENANT V017 BIBLE HOST RECEIPTS 20261126
// Append only the reviewed V016/V017 campaign documentation to the exact merge.
// Historical receipts remain immutable; this source-only stage grants no
// gameplay admission and transfers no previous artistic or runtime validation.
export const COVENANT_V017_BIBLE_BASELINE_20261126 = '6c2d610b7faf9ed88fc6c6977a98411ad1880940';
export const COVENANT_V017_BIBLE_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "7f318ee44a83d3cf0fd7a84b48aa94ae7d7a51d25253ae0c289a7e862a37a525",
    "currentSha256": "e74a6c39b2e4e85f658680578b4e0d03963bc8a42d642638dae4551c302b837c"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END COVENANT V017 BIBLE HOST RECEIPTS 20261126

// BEGIN TANTALUS PASSE 12 HOST RECEIPTS 20261128
// Arsenal lot C and the Saison des Reines levels join the exact published head.
// Every receipt block above remains byte-identical; this final stage maps each
// pinned source changed by that integration from its exact ba7d8a4d bytes to the
// merged bytes. It transfers no earlier CI, browser, gameplay or art result.
export const TANTALUS_PASSE12_BASELINE_20261128 = 'ba7d8a4dc347547d56063f398ac2b7e938570edb';
export const TANTALUS_PASSE12_SUCCESSORS_20261128 = Object.freeze(Object.fromEntries(
  Object.entries({
  ".gitattributes": {
    "previousSha256": "1d4733487bb47787d8a5bcbf3839ce9e24c05e17f39ecde65303d7ab73ff8aae",
    "currentSha256": "ce0bbf6a5278550f6d06d56612e6058251c8ba4db9ee4562b489406f95aafcb6"
  },
  ".vercelignore": {
    "previousSha256": "499a5f9fbf9f5d183dadc869ebac3453b5e9d364be3437c645d79d4aeea98309",
    "currentSha256": "e5d03e1c90b1a1b2111c036ca5ba37aa4704f5644cceef369102c4db00641a80"
  },
  "AGENTS.md": {
    "previousSha256": "c500c6bdf83ed8673c3872f02a07050a2341aea79a098b0b80a1110b55932f1b",
    "currentSha256": "6bbb220edf16c0225f2c2cb1efd8ff476a128b3224c462b2045f1ef37598070b"
  },
  "docs/arsenal/README.md": {
    "previousSha256": "e6741d011b30550344130a7decde8d3bf59591840ce696bf5b17ca5e0b25aa32",
    "currentSha256": "bcacd24908cfb37da1ba31528edef3e475217280bbca81770ad4d358bfc1ddf9"
  },
  "docs/development/AUDIT_CONTENU_V188.md": {
    "previousSha256": "1c8da889e918d3aa28a00a1646093841b51c510cc36a865746d1ae52df4c4ad0",
    "currentSha256": "67e72b8354781658efbf47b4f309b9124d351aab28f8ca15dceb055087b045a7"
  },
  "docs/development/QUESTIONS_PROPRIETAIRE_V188.md": {
    "previousSha256": "da9a09b8eb8c2a02c885b71339a7d1d366dd88bf7ed6271525e52d89b8cf9867",
    "currentSha256": "b37999c521ecd84020a34d1428e284a8bacd4914724f53a366f29c6d2d82aefa"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "e74a6c39b2e4e85f658680578b4e0d03963bc8a42d642638dae4551c302b837c",
    "currentSha256": "3e690509c63e26243976fd0fd5034634512c74e3eb49cd0331648f9a73d0781d"
  },
  "index.html": {
    "previousSha256": "dd4f1fb7e5f749a566c816f50074aeb39c73b5dc10813da3276dacb40e0d61f7",
    "currentSha256": "6ca227e3f9865e83d6f40ee4fdb27050d2cee2849f1f4ee7a225c98f43b0f4c2"
  },
  "package.json": {
    "previousSha256": "ee46a793dcfed996d8177bf2141bf33e145fbfc22855d6776cf99e3c561439dc",
    "currentSha256": "0a5e968ed9dfd3b4caba9777648fd42812c181f000532fcdb9d74f7d8c479d2c"
  },
  "scripts/audit-native-qa-resources-v187.mjs": {
    "previousSha256": "e230ff8baf9dc681dace32ff9beb3c24eb5d4dda464128dbbcbe8e7d86930e47",
    "currentSha256": "d350c05ffb85b62c058e500cad569eceada53284cdea511dceb9f19f4df67faf"
  },
  "scripts/build-dev-tools-v188.mjs": {
    "previousSha256": "73c7963635cfadc00bf2819df2ba6282d8a299025efb767cc8fc8bd28c8c2afa",
    "currentSha256": "c19b16be02791eb19f7437676cea0ef07493794d6d0da1fc865a3da363c2fc9e"
  },
  "scripts/build.mjs": {
    "previousSha256": "893e645ce5ff0501463827596d8ee7203bc68df9aee4aa372126dcd9228f6054",
    "currentSha256": "696c02666b0948dad43c2bfded08fd026cbd5ed0d428ea7daf9c908559f61f99"
  },
  "scripts/dev.mjs": {
    "previousSha256": "46408dcc478c5960f1428a44c8b1cdd54fdf89e9553a57d87756e7a47c0d51a0",
    "currentSha256": "00c1bec7c93af131a03c93c5ddc8cd217b5315ced0974f021c9c767e34035568"
  },
  "scripts/i18n-tantalus-xeno-merge-v188.mjs": {
    "previousSha256": "0847730b37a1c658d686deee4d678e995577db8a547d3782a0a6024c0e4cc78b",
    "currentSha256": "439ac9d2f636eb42be0de6ec65e1a039dcb1a9968cdd756aff1b2a318e1c8077"
  },
  "scripts/qa-title-compositions-v163.py": {
    "previousSha256": "445a89180014a070ba7a99c43951f281b6b7763a6b5cf5817c18d1b99310771f",
    "currentSha256": "1b83ecadf3f79ad6d549acdcb0d4af4a28e4eda412a20ee5831fd48779ed6675"
  },
  "scripts/verify-accessibility-v188.mjs": {
    "previousSha256": "148afed871df18be26732f0c0f6043f62f1a0a3fb6dacc2392ea4f5fa3cef7f5",
    "currentSha256": "cf8eb8f59512e1a4aa9cf5786cee004624c8ca1eac3b71b69f8b5518e5c564b3"
  },
  "scripts/verify-act5-endings-v188.mjs": {
    "previousSha256": "3f24ce7b499bc15f67cab2ae8b4763c1e46b66712cd864bdbab7596ffbfc1918",
    "currentSha256": "b99335b0ee1afe647b75561e3fbac7dc2990a605c3cddb66e16131c02fb30179"
  },
  "scripts/verify-audit-continuation-v157.mjs": {
    "previousSha256": "a064c967dbd77143d24dbdab24134a0174cefaec30ac23efd42d4b9399afe15d",
    "currentSha256": "f13cfb11d5d3a6e09bb761cefda51285ab7ac710f4f7b30673a330005879986d"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "2ceca7377c3b9bf11caf572369efa4b6ec4f8ec7a51a4358fe907e12c8d77882",
    "currentSha256": "8bc7a0edd6d59b6323ed66be564d259f9834c1db8b596c78a7f65899ee1b8556"
  },
  "scripts/verify-campaign-lethe-v163.mjs": {
    "previousSha256": "0c3b7137b88e47dd7bea63fac4b036e01222825ee14c968f484e2d9d5cf74128",
    "currentSha256": "313f35ff716bae141c4bce49d9373d4acf9ad24c6178f27b48ed5b0b928f9f5c"
  },
  "scripts/verify-campaign-story-v160.mjs": {
    "previousSha256": "67d20a74baeb2cbd1191ae13b4c9e19251a95192fd20ca0a234f5d74b4caf633",
    "currentSha256": "d289a277198d6e9b15312d5b00d30f95e514eef2bea53e7859ce0857087acedd"
  },
  "scripts/verify-colony-crew-v188.mjs": {
    "previousSha256": "07ca934406c79277efa9b231aa7ded7b2b1d996b760a3695506584c8f38cdf0b",
    "currentSha256": "b1e4b78cd0f57c8d9d6e551276313d3166c4dd148b6452f4eb4f991adc7b6a71"
  },
  "scripts/verify-depth-holds-v188.mjs": {
    "previousSha256": "7109262b3478d947c632b8cc26b24f584bd37eddae7579969ea17a889a64c884",
    "currentSha256": "3a73d870a5fb4ae1ee45a855a73345f5cd49ceaeae8a4dffb31ff079f8baa7af"
  },
  "scripts/verify-native-qa-resources-v187.mjs": {
    "previousSha256": "e740cb5d3567c64788787ba1e0c5d7f09813ac3d4da06f7697eb35914a6d682e",
    "currentSha256": "f973ff0874cf3342154645ca79c1ea791af37c317c74a2229fa2404346f123d2"
  },
  "scripts/verify-placeables-extension-v132.mjs": {
    "previousSha256": "ea484d509c56907a786a39bdd59dfc56144c77fe3f91c0c95b722e698387c6ac",
    "currentSha256": "0cd9833eabc72346c9cf305ea7559ef5f2e078a0068ef49f7958ec60399d468a"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "a1539aeab9240e04cae927d11a50a6c1dccfe36157ab487fb715539458f5158c",
    "currentSha256": "7a6e92d38baed3a790793be8ae7cea923eb7fd7125c0878ba58a630243cb7f23"
  },
  "scripts/verify-story-cinematics-v188.mjs": {
    "previousSha256": "731fe5fd02115e9de41ccff3a8720c09d67a777d0719a8551066f1d3e14e8672",
    "currentSha256": "eda98dfa8c9cda58217895f7f9dd5955c06189e18a4bbc926204f97c723abfbe"
  },
  "scripts/verify-story-slice-v188.mjs": {
    "previousSha256": "7f424604fbe82fa455bbc11db7b54b381942eaf3a305904569ed76208f306676",
    "currentSha256": "9bab9b00f3cbe16c13caaa19bf772fba409ea6bad2f33ed7d1c4c5de25b6baeb"
  },
  "scripts/verify-tantalus-priorities-v188.mjs": {
    "previousSha256": "97590d68b595a1a7f5519f386e91ceae39fcef87dcc7087006ed7955dd0ff5a3",
    "currentSha256": "c4531a31c8d716050faeb1f16a527ad568d7b3e082754ebf32b99b8736bd2a11"
  },
  "scripts/verify-xeno-arbiter-campaign-v190.mjs": {
    "previousSha256": "5bd55a456bf914f5b79d1c5fca0bac35a3a70083fd99e5415174fac3babac89a",
    "currentSha256": "fa472ee79b2e8f452f9fea3e22fff3ee18c0e3b7b0455c30ba157654426521a7"
  },
  "src/accessibility-v188.js": {
    "previousSha256": "13fda44f9d159d26c66371fe98bb9eb49a7a714a4b13cadfaa211842d7b4529c",
    "currentSha256": "80a4df33396396659a5cd3bfc9e2eb35e5f0d1f33487fd098fe733dca0338b1a"
  },
  "src/app.js": {
    "previousSha256": "e3b968211e54bd08eed24b828780a7da0342bc3900541869d7ffb1face1af789",
    "currentSha256": "cd240c73c9120912af2de8e1a6fe3eb12c7ad393feac00883450c4c428b30d27"
  },
  "src/colony-missions-v188.js": {
    "previousSha256": "9ae8037896c908901af90bd1f62b9189a0336e04a397675200f769206e133695",
    "currentSha256": "701a6e67ae03d6ce00a5f0421eaaca78611e7885fd8e2da32675f6e32628230e"
  },
  "src/colony-reconstruction-v188.js": {
    "previousSha256": "8c32cb45c1807315e2cf30f2b87ebe257b0d5346f65d0727a7d299b248bccfd6",
    "currentSha256": "882d8bc00904bd54dadd80f28ebebf5c2c3b71ba2c397834bbcf6393dcfdb0c6"
  },
  "src/content-core-v50.js": {
    "previousSha256": "e3a8b6cdca97229781e01c42b6ff27cb38c21481aaa92d1766eec137c881086e",
    "currentSha256": "9cf74e7076f32c5f1b520c29670b86797288ccd92b80a1e2c12cbc1a53a02bea"
  },
  "src/content.js": {
    "previousSha256": "48376e6a33ef8fc6e71297df60723fa40724c12958b606b90fd7373715c08197",
    "currentSha256": "d44ce88086d728ece61c6196206aa70e93499e138726db2a9f0d51d48164987a"
  },
  "src/crew-quests-v188.js": {
    "previousSha256": "b07c9283226d442995362449d07b8b09b7cf6ba45feae0222306e1d3bb4a1aa2",
    "currentSha256": "3c973ceed9a0e60476e8a5b053c999c45e8b05efa8f11e4da398c0ecb388d9c4"
  },
  "src/depth-hold-sections-v188.js": {
    "previousSha256": "1211d45c775506fb4be2ccd4796f96ded26011c4e8c01164efbe228d4817d038",
    "currentSha256": "2a1fa1581b701ac34c0fa76561259891b1a0528e52927abb3855282a2f3ad085"
  },
  "src/galaxy-travel-v188.js": {
    "previousSha256": "23e16105a3429958b72a297abcd0f88887df2b552005dac913f13f897a66e8f8",
    "currentSha256": "6155f674255da68cf27e9386819828ebc392738754d811b7dc9e96469debecd6"
  },
  "src/game-final-runtime.js": {
    "previousSha256": "b2f0817d43bee94f4d40430e696277ac9272d7f97ad891ac77baf4cb083915fa",
    "currentSha256": "5e41abb29c0ef69d8b2ab75d2549b6377a62af6f045b100b1a16fb315fd2fd73"
  },
  "src/game-production-base.js": {
    "previousSha256": "3166ac26df25719f6c35250a8e7f8964b5109c689edf9a28fd26ae30b15cc460",
    "currentSha256": "6f3785b18c424b733669499b035986cbe83a00bc950913f216bcc90043d73d68"
  },
  "src/game-production-runtime.js": {
    "previousSha256": "d8e3ac6670b951450ee375cf982bef5d43493a43e89d604666af41914dd64766",
    "currentSha256": "1df09c7e94f021c90411f017ca86a6cfeb7b77b90dabde0db8a52980c6d2d195"
  },
  "src/game-v52-level-runtime.js": {
    "previousSha256": "f4d6ce3020363b84ef278a78c184a78c208975c209180641ff0fe0557ea999ee",
    "currentSha256": "4275cea457def20803b604fe14ebe8425a31b94317f4e8dd475e6010aa0551e0"
  },
  "src/held-weapon-renderer-v125.js": {
    "previousSha256": "7112bc41d7952df2fc4affac5005613d7727041caba8ef5ec5a50e00aec70524",
    "currentSha256": "8c89de9adecae32224fe5b58c5e919997c93e5473e1f62466553a4b30620ead2"
  },
  "src/hub-v51-runtime.js": {
    "previousSha256": "9f705018b453671390f28b3ad67e9b279b0f6163598c5659d1679001d940bf0d",
    "currentSha256": "e7ef7355673b23a889826601a24bf1ac196af46a67809bcc7c5e8d096f31d1f3"
  },
  "src/i18n-en-catalog-v185.js": {
    "previousSha256": "dc88d2ff0d09e81aebf9a8c90674aa37139a08ba45aa2abc75360ca369108096",
    "currentSha256": "083aedacafcf3d7cb196d4ccc2747b03a490735e3d18cdda588293781101d29b"
  },
  "src/mission-input-v77.js": {
    "previousSha256": "c564966b27980c6733b7024fa832e6b8dd64e4441b08104a50f4c43e459d49b4",
    "currentSha256": "0d6252eb313f953b3d032b2fdc81b92ca038b3d38f262dc37db3e24469d90a71"
  },
  "src/mission-insertion-ui-v62.js": {
    "previousSha256": "c875da1636078baa8ef2e84059112579d7d6945eef75b23430cd29dfb32fa2ce",
    "currentSha256": "f31605ef271ea7cf19b91ac75e3cd2257f9f37ca2251814fa7715111e6cde8c3"
  },
  "src/player-appearance-hub-v126.js": {
    "previousSha256": "5ac92a42bfa418da225a666cadba14299ce49896647498a488b229808bf9b8ea",
    "currentSha256": "2eab9d2bb8a0d9ec580b3b0b072585ac21ef4bbfc7a2cbb88357df10ad3e584d"
  },
  "src/player-appearance-runtime-v126.js": {
    "previousSha256": "8bb9769611a9c117fdebd039343d59a57e2e3c9c97a508224134c079cf1b5c11",
    "currentSha256": "ccd6ec21fa8a9e06035f9e444edf834a9560cb0ac22fcbe34bf962ed7fd60f78"
  },
  "src/player-body-rig-v125.js": {
    "previousSha256": "f281fa6f7ff16263b5b6dc5a249e5db0a76e994bd2d680af7b637deaf26e0f71",
    "currentSha256": "f437841aae4077020f3e23ce8b28180fd56f73096245be548bcbf26cb2f2bb1c"
  },
  "src/player-locomotion-rig-v129.js": {
    "previousSha256": "e3001bebca64500ccd12a0ba50fc3c16fe1700acbf89845a694f52e16f62bd06",
    "currentSha256": "38116925dd81dae5867d2951c50d90153c80ac21551093ac3d5e5e054922a8c1"
  },
  "src/player-modular-rig-v126.js": {
    "previousSha256": "a63248ee1295dd786ac030c3825e596fe4927f202c4cf7ccd82b5c9d9a4699c5",
    "currentSha256": "d3ccf80b025cafa7af58b0b6e34dea03e6a5802f34538748e4d1a7dd3677fd49"
  },
  "src/player-weapon-runtime-v125.js": {
    "previousSha256": "88ab2fb9c476a8d07b1cecd961c9b7844833283406ea74b9fa1915401d534ca6",
    "currentSha256": "37da4d95320e07dd263fed28c349f568a022f75e319e96cec16dbd6eac02eb9f"
  },
  "src/qz17-level-dressing-v188.js": {
    "previousSha256": "3b435206e6ae12ae37d0d78469696e4bd2ffd7e5a9aee817d3bde521e90162af",
    "currentSha256": "6c1cc1f8a9d32a3ca38a702cbee956261df3f7c570a994036b20872121dcb580"
  },
  "src/save.js": {
    "previousSha256": "e16e36c0a6eed2aea9adc2a515420945dc05dcc967e07482ec6333859d483bb5",
    "currentSha256": "6b73b797df4c3448a04346827d167bab9f18a2afcdfdb1deacfa91dc4f71aa97"
  },
  "src/story-act5-state-v188.js": {
    "previousSha256": "59686d15f83e83dcec473bfc5315c79df18bec2c8e4582416751b4129d3c8f61",
    "currentSha256": "0a67db546fcc2cc18d0d49a60cc13fb4bfcf3653f2cd93f511dda089e473321d"
  },
  "src/story-act5-v188.js": {
    "previousSha256": "9a0090b90fc1efb147a31628c6e4cb06f45796a37443b2775ab32e6e5a940f32",
    "currentSha256": "b3487c24b1a0cdf4eddcc4e41e2556b14c9fd18116744afdbf1737ea44246bbf"
  },
  "src/story-campaign-v188.js": {
    "previousSha256": "bcd8e29ed1b086f00e03aa5c6e8991986528f239f05937b66e33ea625d564b1a",
    "currentSha256": "f343bb48249d4e03298b171a1b8f6f9452faa1b1160ccd90902a4aa4a884a429"
  },
  "src/story-cinematics-v188.js": {
    "previousSha256": "2764a44d87b1ee1a7af28eb06f02ceff18f3b37752b938738334754c7b80661a",
    "currentSha256": "b87bc385e4b90059ae8b27851ed8ab6468118cbe9cb427f72b6ee34a5b60386d"
  },
  "src/title-screen-v61.js": {
    "previousSha256": "e42c89ca57f24e74366a06ee9c458c2c563b783d3533c7f92e9f710a0434807c",
    "currentSha256": "6be7623e46b291d0420a8dcd49860d4d5dbaa4f8ec4ca265ca8b18a4925edf57"
  },
  "src/travel-messages-v188.js": {
    "previousSha256": "bb060e8a31ad1643d975641d47df711464f5c97b5deb82ae99e15a8f6ee333c0",
    "currentSha256": "de64bd55b1e7d41dcdc4ccb13706a8edb0b637af3bf71b47780fd1a12e8e7538"
  },
  "src/weapon-actions-v130.js": {
    "previousSha256": "c8e9035706ab41edcbafe5a40dbd7755d997f09228a6ad3c64151065564e7b25",
    "currentSha256": "ac1ff6340ad6b1401d4ad750abb0384d0c0ebc6c72b92df7bbc876560ece3c1d"
  },
  "src/weapon-actions-v131.js": {
    "previousSha256": "58a11d9f471f1049e3db691f86581410ef1edbc603016bedf50427201e8f1b2a",
    "currentSha256": "cba3cb8ad723c33b6e6082628bf15bf476d2af61e9b412216b9dd440e8a6a9f4"
  },
  "src/world-crisis-core.js": {
    "previousSha256": "f2a7086b36cf2420c7a68b3c925e8097d941f3a7ffbc93a4930ab0d6689d6006",
    "currentSha256": "bd42497d40912b2dd38cdd3f6d702572392f25a23ae14f2840b22f92b869785c"
  },
  "styles.css": {
    "previousSha256": "450944fd0d8efc2070c73b7aee3dd49b55c3bd6ceacac135ece1d04645e36ff1",
    "currentSha256": "abd1c026465c3c92fec7cc451a494c7fffaf8dc0244fde69e17d0a3d4acf36d6"
  },
  "sw.js": {
    "previousSha256": "03d20c98eeadc1ff223ca2a43efec81c9e38ad0bb85aef18c9412917783f1145",
    "currentSha256": "3f120c7359a1ad60c39b47b876a6f94d719a1d5d27b10a4bef2eb63c407075aa"
  }
}).map(([path, receipt]) => [path, Object.freeze(receipt)])
));
// END TANTALUS PASSE 12 HOST RECEIPTS 20261128

// BEGIN AVP RELIEF RECONCILIATION RECEIPT 20261130
// Preserve the two original source-art receipts in their original branch
// 7e565f05582f20a91274fca30e83962a430b9dd2. The cumulative host verifier is not changed.
// Advance only the current, already reviewed build filter to exclude this
// exact source-only directory, after all existing successor chains.
export const AVP_RELIEF_RECONCILIATION_BASELINE_20261130 = '0a8deacfe73daafa932a4b42e4ddb7c65071a65e';
export const AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130 = Object.freeze({
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: '088d0ede8a8460c2b56329f3372e2b4c77d62b6b4a51d8dc65a16d2b180d2785',
    currentSha256: '2aa2662aa9e6158b9aef2cd5c3154e59da6fb9c2aa3a283b34e17eda014a2319'
  })
});
export function reviewedAvpReliefReconciliationDigest20261130(path, endpoint) {
  // 2026-12-05: like every post-passe-12 branch, the relief link ends in the
  // shared tail (exact joins and later links); its own receipt is unchanged.
  return reviewedPostPasse12Tail20261205(path,
    advanceReceipt(path, endpoint, AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130,
      'Broken current-host-to-AVP-relief source chain: '));
}
// END AVP RELIEF RECONCILIATION RECEIPT 20261130

// Main's reviewed CodeGraph documentation append, after the exact passe 12 guide.
export const MAIN_SHARED_SKILL_GUIDANCE_SUCCESSORS_20261130 = Object.freeze({
  'AGENTS.md': Object.freeze({
    previousSha256: '6bbb220edf16c0225f2c2cb1efd8ff476a128b3224c462b2045f1ef37598070b',
    currentSha256: 'ecbab22bdd818227e367016e6ca9747907583247bff0d462835934c7c230cbf2'
  })
});
export function reviewedMainSharedSkillGuidance20261130(path, endpoint) {
  return reviewedBiblesContinuationDigest20261202(path,
    advanceReceipt(path, endpoint, MAIN_SHARED_SKILL_GUIDANCE_SUCCESSORS_20261130,
      'Broken passe12-to-shared-skill-guidance source chain: '));
}

// BEGIN BIBLES CONTINUATION RECEIPTS 20261202
// Exact descendants of the current main checkout, with no inherited art or QA
// certification. This terminal never admits its own bytes.
export const BIBLES_CONTINUATION_BASELINE_20261202 = '9ea42ab0f83e7a1c896bccc1f7d1e767502c42b4';
export const BIBLES_CONTINUATION_SUCCESSORS_20261202 = Object.freeze({
  ".github/workflows/alien-earth-dlc.yml": {
    "previousSha256": "b1a7160bc72b7f27218a94960f7d39df627f4a3ef3c38c3ee03525ba0b9443ef",
    "currentSha256": "3105693477871bd837c731cb57cd4a0138afce605fdf5cd92af9e5d22d2ba1f6"
  },
  ".github/workflows/covenant-v017-bible.yml": {
    "previousSha256": "88d40071d8014f75836b0e2f6595dedfc948534d18818e2249e606aa0b06fdf5",
    "currentSha256": "e03c8b34979c7b808fc3617e530e72f41c8a6e5a76df99dfa84bac8fc3c5c76e"
  },
  ".github/workflows/covenant-v018-architecture.yml": {
    "previousSha256": "cbe320fab9e2f7c0bbf8f42e0c63d866d06e62ae20837d243ebd46f9914a63ba",
    "currentSha256": "9e009e4078fdb2b5f32678b09df99ddb693c721f0415d7ec046b9d0c0c54b84e"
  },
  "dlc/covenant/index.html": {
    "previousSha256": "e83c6f8b51068aca7f1d70de2cec95e1f36ec7566fb2e6dcab5beb46a46b4bfc",
    "currentSha256": "a272b418e9f80d14653ce34c332a751fdaab1afc314ea7b61fa7eb76f6a7c450"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "f43305542a68190d5f44b53305612e58664ddc556ee89e264735e5af9ec1046d",
    "currentSha256": "6fddef724b7e743b3a36f19a09696cb1c6e018b7e56fe01a880dd1a0e5caca57"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "d7396bce9641c7aa0e97b24195614c46f11662c8b44ead429e6e487faf750423",
    "currentSha256": "abf3fd36ca3a610cd160a9a8db59d9e7e5ae179cdd2646c19ecbe48420505f61"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "414b7f61fce3b79315fba40415724244e5355384ebb181c560f046f135f6fd24",
    "currentSha256": "deac2fb9efc09089c564d1ad2df95b17d1257909abf53d9d22134475137c50b4"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "81052e40e01f91df501be7d8c353c6d4c2f21303c20122559df2dafb62ea85d3",
    "currentSha256": "ecce99a8253064c6affb86d3b90e633dbf00df095bf8110020f837aad3da5eb0"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "f1d7417a1bdaabfd457862ad57b766ceddb54da6e194ce8360a876cd656514df",
    "currentSha256": "4caad41fb454e9824cd2c4d70fe05f602835cd2c17cf0e175c19588e95373a68"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": {
    "previousSha256": "23b416290a817c4b06d1e42dd02f68dd904fca08073fa668147f2a77ac6955ca",
    "currentSha256": "105b025c1f484b2a97d4bb1bc555ba7367a37a8a9b9cbdb4a01050b39f336f01"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "210a3651aa52778778e81285309ba777086a0be1ba665fbcaf4343399f6a9219",
    "currentSha256": "478a65775e77c6d39d138d5fa3af8c22d2f66fcc7b99cea35c21d6e992e9122e"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "17d31b7648d9430a9d8a5aa9b2b9409be7680a0bdf551451be39a65a2d39ff10",
    "currentSha256": "c907e07f1a847fcaaa71508bba185bd30b0290d3c9bf3fee0dff815457480f6f"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "6d177b41f7bcaf6993dfadbf803794ced94cc27f48700986292a94bdec12b4dc",
    "currentSha256": "9af02cdc05b12ac50210c9aba5d88887cb85119ed562336fb373980a08c8b79c"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": {
    "previousSha256": "30dc4e26a32a2a94b07a8c2838224c768fd821462acf60397bdd9f7928461dc4",
    "currentSha256": "08ffe8807810d8b92dde188bcf42b9a8a4ed54782f696eb03865ef4f367573ef"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "afa580a38a45c066e4bb4cc51aa0f5116410def6fd161ffbfb46927931dffa5c",
    "currentSha256": "cfc192c7d044df0914c3cf5d4befa55b45ed3ed5ba68ad7f64d1a39e3a35e8ce"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "09794fd436ebaeab8d1277b19ac5257f631c965ec2b026115cab0b9bfde0e2f6",
    "currentSha256": "55ab626c654c4c71a7cd9a386ae338e5f9767c8398f91a0e56465bdbcda6b327"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "b3afcf59f314e82bd561190668e98006354f778973f26125552c591f1b90f235",
    "currentSha256": "c337f9ee3060f3768fe2deb97c8347a5b15c44978d9564c697147ef9262bfc7e"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "347cff68d31093169dbe15554201c239f041cec37e3982947cdacb097cb581d0",
    "currentSha256": "0f5fb2c1756f45a8ecddda483dfbd2d426a7443f5666d24348335f58bf719695"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "89ccc4093d61201b9596b3a6c496c89f7463907fa3c9c661df489a42dbbf3cf4",
    "currentSha256": "d2c35d3962d78a1be3c9a13ceb0549a17e38003a64e139cac93dbe105174861f"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "6ba46a891d5c43da0d3bc7beef5050dad7e4de8cf26b1aae54277d33217d48e9",
    "currentSha256": "b8cde371710ae22ace2b8209b1e869ab8651b1f3ba2050f0f829ba907eba76b6"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "7688e6ea9129cb482192e33574f5762d5fb5edb0b6e44ed5f57e5c169f91ba29",
    "currentSha256": "bb9a98ded642c3527f5f0297e4964b5059cb870571c03343e81b16fe81751513"
  },
  "docs/development/alien-earth-v12/qa/browser-report.json": {
    "previousSha256": "08f7f1d3c1ef7f96f01e0163dacd3e9c2bb8e774c8d84ae15b29fed1452dac0d",
    "currentSha256": "12319f4ee98a958cf760d33b39676b21c24f2b941ad5af258bc6f67cf469d8a7"
  },
  "docs/development/alien-earth-v12/qa/test-report.json": {
    "previousSha256": "d0f9ea6819b9304f0163491683708e71031cf34a35bd8e78dbf29c47e9059532",
    "currentSha256": "d7fdb838a8b24c27e85725cbe82892941ca9ea083285aefcf1253a84e99626b1"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "19c18c0007ca026fed1a3c74412117a355ffd2691de98ed68dd94fd9ff3587cb",
    "currentSha256": "f5d866bb687517e0212a989f0e6aa9276398e772e62bd3702feb815c84a76567"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "3e690509c63e26243976fd0fd5034634512c74e3eb49cd0331648f9a73d0781d",
    "currentSha256": "fd5b980d0cff7639f804ac2aec993b44445d132d107377a3fa2de16d1fa6f6e4"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "713f9789077aae9082ec44dad502a1b7254ec141c3fd74be4e3c154a3d624d85",
    "currentSha256": "e450b478c974ca8affe9f2720f10a8f9250cac989fe1a5dab503876c01b418ab"
  },
  "modules/alien-earth/v12/src/alien-earth-ui.js": {
    "previousSha256": "5339547b2a992d71283dbf7707cf200635ed23cffad7140ba97d66091c5b72a5",
    "currentSha256": "26022c0a6991690cbb1023f22379b42cf492b1cbf1bcd7f3ba38adb418b03527"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "c167383b47392bcd8cdddad8fdf7bd3797e971991413c3c89745179d2243f900",
    "currentSha256": "ec4b0663ce89c5cca409a57d3be6226cc5657b2097ef556a7ddfa43baf9455bf"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "80fccc4b6c4988800123234c5c3514cc5fa341074239d37c5c90de58374373e0",
    "currentSha256": "936ec3015cc6fc1e82700238ca708f77536a94910aaa77a190ad764b8765485d"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "09ddc45736eb20653eab50152773b06dde31e3b0da68e3baa615285ba793827c",
    "currentSha256": "384204e3d7b1e6a3be5310ecd223331ac667122f0d598ed9db6c39ba26d50adb"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "efaeaffc716d695afa33d6569619d1237cf520279f73fdb97ff42b1c145e7d23",
    "currentSha256": "5abc4100e40240344cbfd2f80b88dc3ff3a9514651263f72f2f9e37e9b76e053"
  },
  "package.json": {
    "previousSha256": "0a5e968ed9dfd3b4caba9777648fd42812c181f000532fcdb9d74f7d8c479d2c",
    "currentSha256": "e1cb0566b2baa20ea735faf731780d5e71a173cace48c1545450fe5376e91fbd"
  },
  "scripts/audit-native-qa-resources-v187.mjs": {
    "previousSha256": "d350c05ffb85b62c058e500cad569eceada53284cdea511dceb9f19f4df67faf",
    "currentSha256": "51f7354e29a52cb9fe80a720ae5a40a1afa62aef2147c3b020846665a8b8f400"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "088d0ede8a8460c2b56329f3372e2b4c77d62b6b4a51d8dc65a16d2b180d2785",
    "currentSha256": "daf055cf81551a9ee240cdbcdfcc1857db73f3daa5c9e99ccfceb125bb278e87"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "6e9c4f2bfed2b7626f78f92c4f5476b5fc52988b75ff1d452a5098062ba25bef",
    "currentSha256": "7031abebae0cd17635de69309df22c18a7e18e391ed3fbba5786f794b1a20f2a"
  },
  "scripts/build-river-of-pain-bible.mjs": {
    "previousSha256": "217887c79d8caba83b71283da39fafb7ce1b9337c625879218a7595a5591c351",
    "currentSha256": "fd54d99514f84d5b3cc0ca3ffb4933dbd84fdae239f3e5c65cedf729d5ce430d"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "487a1d3cf38d2128b15be96e6362e53496f62f7010e79906d51caa5536743eb3",
    "currentSha256": "7f56458e8b55539af7caba3215d92efab014b5dc1424438e33ff5c396e716a46"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "28cdaf6f08fc20545a1d871714fc3f84a39cab0fb3d27562a4213a491fc9f854",
    "currentSha256": "8e5e567eb39b0dbc5720073f2005fcdc1cdf6214ba9406a276f7a80da2656709"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "c1bd5fa07e767573de50239255ab8eb4abca6c42c123fcb4d0046053cbba36fc",
    "currentSha256": "4aefcce7dba1087ebad4e50914b7e832db8c24a447e0e8e27d03c976fd1265e5"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "757ab36ccb2d03ccc325dee8d1ec17cddaeea5a23ac5bee46f8e509a7d7194df",
    "currentSha256": "89301f00ec53e1dc9cc5a7d6720e7e8691bb7b4acee7681b463434a581b2a4aa"
  },
  "scripts/qa-alien-earth-integration-v12.py": {
    "previousSha256": "32be52703a8482d33e7209a1cfbf08b8b4544e38e5ab71b3d4c90457de520e7e",
    "currentSha256": "f344b830847effd388586ab377c92cf5ce2462359c9feed6915db3312b652dfc"
  },
  "scripts/qa-covenant-v011.py": {
    "previousSha256": "3a5afb04008bbf33fbe50741c42abbe1f1b9c98d32c11dc9da8174ba75d7d29f",
    "currentSha256": "15c9b50131913756a651ba4dcedba03f1da3d7e72d9b61b4a2e49f52168058ef"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "7cf255a37d5d0ef3f78cd740eb2a49f61c60ff3fdfe530b8cd30a80592ee9670",
    "currentSha256": "96581cf5cbe5ba5a58044e1fd165ef94a0e31dca37d5e6476390bf79128e33fe"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "1ba4f5482b4b4543e80061854893ef40ccdcabbcee73f5391215903ba843794f",
    "currentSha256": "40452ca999a9ac568e9086abd4abc919024e959941693ff3b47dbcf64fdc1be5"
  },
  "scripts/verify-aliens1986-dlc-integration.mjs": {
    "previousSha256": "40086234bb4e9a421d8a4bc8c2265b062bcff6d795483a06a11eadf7217dc953",
    "currentSha256": "2736f8e804c987e5edfc613d4cb63a464646ab43717b8d8b75f15fa07e318fe9"
  },
  "scripts/verify-aliens1986-main-succession-v116.mjs": {
    "previousSha256": "cdbe4fa0540e1521e49b374e804416ceb54f5136bc502bf830c2959cedbafa26",
    "currentSha256": "482255b7e01450ba7be617e701acb09e0fc04e8611ef6afd1e7f66e61ab8c291"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "a222001299699f6ecb2e3e0c6558d6f4a9a32fb0d4d142dd0b319f0ad62a2459",
    "currentSha256": "de813592c9a97da4a6dd888aacf9dd9156475221f6375e50d7df81ce48b43d44"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "8bc7a0edd6d59b6323ed66be564d259f9834c1db8b596c78a7f65899ee1b8556",
    "currentSha256": "3907cd77be5d2127267b61479d53404eb1bc390bb987ea0d196a5a8e8afcea6c"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "9110d44e1c69721d8ba26eb83b61f2bbd6e709d6db11664db167632068ef1dee",
    "currentSha256": "37c66294f65b09132a5b46deae0aa9ba4c0799df94949eba8f69375fdccaeef1"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "4c1df4e6ee90ab5e68990d661c4747fc865624f8ca3dc8f68ececf9594862bc2",
    "currentSha256": "255187cfb35c5822d61b51563148cdd5b3a85e2764a75973932cab7bac227650"
  },
  "scripts/verify-covenant-local-recovery-20261126.mjs": {
    "previousSha256": "4ff952336a8f2bae02110bfe65c640c28cbacc502b1236ec84229b8e2738bb6f",
    "currentSha256": "04fb1f5f130c416dc279bf09633ac4f5a08d57c0db1e01385654e2d9d8509c3a"
  },
  "scripts/verify-covenant-v017-preservation.mjs": {
    "previousSha256": "5a1b70bfd05e9eae5369e348c0dca29440520ffb716878b3edb78fa4d632a0d5",
    "currentSha256": "2c8aa45f31e7557617733144818878ff0efcf1e822d7177e0c720d4c677e7ebe"
  },
  "scripts/verify-covenant-v018.mjs": {
    "previousSha256": "f3beadfac9ca070d2a90bcf63087b6e4b7c72f20528d27bdc9f4bc10fb314d08",
    "currentSha256": "7e588cc1b167ba77894a7d2322da6fee923daa97acd7f44ad0c41dfdc051ec81"
  },
  "scripts/verify-hub-training-v132.mjs": {
    "previousSha256": "15e6c37725b8ca94ef8441fa2095737461de740033e6aba8be8b3d849f84783f",
    "currentSha256": "5191bb2b3492b8390a76681b7b534ccb942708cfec00ca435b7e1e533f96700f"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "5eae7584cc69bf96b3ac8f680fa3b96bc62e5ece1f8be3b3b0315fdec54b5ea1",
    "currentSha256": "720920e1980281d09533e098e5b6d24ffb3a36e2056b82861bf001ac7c1f01f4"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "4307b2a31a08acb73b8a809f81cda40a67097578dc96cdc38f2a697bf7625318",
    "currentSha256": "ae929df4b3b9f1a9a7b2b0b8415cc772bc307435e21df74fa8340ccf704894f5"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "b2ff2118867ee1072d02ea7586f23967e38a956e585bc16b90dea7e55607ccc4",
    "currentSha256": "c637357d3c41fe37c72bef9a6f334c46d27ad9254dee976209759987c91cfa66"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "96d2fb0110dfdbd3444c4df582bf9bd389ac3533329a780cadd1c7e70528a883",
    "currentSha256": "04723f60782c021ebff6f83e89f3ce7f5ed1023760076cc0aa32beeb53c20b6a"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "7a6e92d38baed3a790793be8ae7cea923eb7fd7125c0878ba58a630243cb7f23",
    "currentSha256": "af9241385425b580e3296d59c855bb244db58dd658720d20ec4bdc9447847b07"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "c84fa93e47f2aaff1aec21c06a8c1c21e4d0eef279ca6a83e758b076119dedb6",
    "currentSha256": "d1eccd2599109e1635fba8ae945c272db0fa2b99028f6a652d6bbf0a4cac237e"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "8697e58c1215225cbf9570f82b9280bde9027848a7ca175585fcfcdf9741aa59",
    "currentSha256": "914334f3132ec3328cdd663e9f3872a5e82d44c600273ef1ebeed374de8a609b"
  },
  "scripts/verify-river-of-pain-succession.mjs": {
    "previousSha256": "8a380dc048fb3f86c2be87808add10132fca74a5057bb39d568e5b3da9c77a04",
    "currentSha256": "c9c18b89c9d5da3d6e3d0b8ce38c71e6f3810182dec09eb22b1d71a08c52017a"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "4a113a45cb2dadc48b88a8835249d8078968eac4642514b7599cdedae4b15e4a",
    "currentSha256": "0519f807dd33f1afee8052f73da34fedf794c52e9600e388cfd89726802f748e"
  },
  "src/franchise-costumes-v119.js": {
    "previousSha256": "147afb5919da23a0fda98409ef8914484938786e05f78f1936fe4813e52e32ef",
    "currentSha256": "ac9a629620d3ba2f1620cd64860f7c24a272acff3603276e3c56040573536862"
  },
  "src/hub-training-v132.js": {
    "previousSha256": "17cd3c36b48fe48dad6fd49d46f28791ad19d19e4f7fc10d776ca53de541e18e",
    "currentSha256": "d64a627ba390ae6c286981469802bf03a392db94eab585fc1f22bfb9c6232bfd"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "69c62a380a15d2d3b34e950620cd514fa780b531d016071029a17215c5ee59e1",
    "currentSha256": "a039750d8b8a0aa9482b53e1d68f3d3cb0d307b523990c431dff4db24628fa38"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "9a28b82d1dabd95c926052d85d7aaccbc25a32abd96e8590d8a7b6d365da7f42",
    "currentSha256": "b9d6a663f5f4866651b6832b57ba7599275bc7e4cd6512bb6f3c3c71abedc670"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "7913947158b5ad5431f09f151009069060a49fdbfa94d71598d11caad7eb74b3",
    "currentSha256": "77652c07beb7022b4ed25076a47737fd06c40bd51801b874c4df697455312c3b"
  },
  "sw.js": {
    "previousSha256": "3f120c7359a1ad60c39b47b876a6f94d719a1d5d27b10a4bef2eb63c407075aa",
    "currentSha256": "243bedf2ca24bde5291c7733c83eaf6a78bba0f00586ce7a821a65503c35d5bf"
  }
});
Object.values(BIBLES_CONTINUATION_SUCCESSORS_20261202).forEach(Object.freeze);
export function reviewedBiblesContinuationDigest20261202(path, endpoint) {
  return reviewedBiblesContinuationPass2Digest20261202(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_SUCCESSORS_20261202,
      'Broken current-main-to-bibles-continuation source chain: '));
}
export function verifyBiblesContinuation20261202(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_SUCCESSORS_20261202, 'scripts/audit-dlc-avp-2004-20261125.mjs'));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_SUCCESSORS_20261202)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationDigest20261202(path, receipt.previousSha256),
      'Unreviewed bibles continuation source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_SUCCESSORS_20261202).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION RECEIPTS 20261202

// BEGIN BIBLES CONTINUATION PASS 2 RECEIPTS 20261202
// This new link starts at the published first pass. Its receipts do not replace
// the 69 first-pass records above, and they transfer no earlier test results.
export const BIBLES_CONTINUATION_PASS2_BASELINE_20261202 = '2b45e2226d1f1839fa63aa7a6df1f9aaf83b2c0a';
export const BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202 = Object.freeze({
  ".github/workflows/covenant-v011.yml": {
    "previousSha256": "53ce91b9f728bfa9630a68c944312cb20dc888bdadeff9e59983ebbe424b0c40",
    "currentSha256": "dc53ed0c0b65a4cc2bfb1d6a33a653318c47d1d40620526638c74ce60c8b7689"
  },
  "dlc/covenant/index.html": {
    "previousSha256": "a272b418e9f80d14653ce34c332a751fdaab1afc314ea7b61fa7eb76f6a7c450",
    "currentSha256": "56c854fdc21ec786b4688cc4b695a2d70e517012207373d72606f6956b8369aa"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "6fddef724b7e743b3a36f19a09696cb1c6e018b7e56fe01a880dd1a0e5caca57",
    "currentSha256": "ba095183218a5e0714702c2d900c094dcc37f042a9415f80b9b88b1c05fd3123"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "abf3fd36ca3a610cd160a9a8db59d9e7e5ae179cdd2646c19ecbe48420505f61",
    "currentSha256": "046f6b6c4353aabdf5bcd39f7172f41eb010eb95ad89120e061bbacbb93ddf8f"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "deac2fb9efc09089c564d1ad2df95b17d1257909abf53d9d22134475137c50b4",
    "currentSha256": "e190af745e25909a323770fad9af7007f8dc8a485617e3065203671bcc4b3bf4"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "ecce99a8253064c6affb86d3b90e633dbf00df095bf8110020f837aad3da5eb0",
    "currentSha256": "56670828074784f66d94188db5da2c7cbc04cfc4678672e8fb5e8eeb6d7d62dc"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "4caad41fb454e9824cd2c4d70fe05f602835cd2c17cf0e175c19588e95373a68",
    "currentSha256": "f105390ac22541bc9cd405888cd058afc155b3a5597fd6fa6a3f5745fc24634a"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": {
    "previousSha256": "105b025c1f484b2a97d4bb1bc555ba7367a37a8a9b9cbdb4a01050b39f336f01",
    "currentSha256": "c5d458312c0a8005413caf93dc78397a1121a02d4c21db1ad476e6790346d28c"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "478a65775e77c6d39d138d5fa3af8c22d2f66fcc7b99cea35c21d6e992e9122e",
    "currentSha256": "5c7d5b1d980e265875e64b5823a6d903733923aee925732cc1fb0faaea2043d6"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "c907e07f1a847fcaaa71508bba185bd30b0290d3c9bf3fee0dff815457480f6f",
    "currentSha256": "6da3b6582d4d90c34459ad0121dd8c6e5681c136d4bc1e7d794e7b8eded1a80b"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "9af02cdc05b12ac50210c9aba5d88887cb85119ed562336fb373980a08c8b79c",
    "currentSha256": "5982e80de795dbe5eda672aa224d6d5dab30fa620cc65bcc293f1c11c0a346be"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": {
    "previousSha256": "08ffe8807810d8b92dde188bcf42b9a8a4ed54782f696eb03865ef4f367573ef",
    "currentSha256": "6eaa1c7ac802efd22dc3382430e03ebfbcfc87f8f2c5dd8620bbd88c2e3fda14"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "cfc192c7d044df0914c3cf5d4befa55b45ed3ed5ba68ad7f64d1a39e3a35e8ce",
    "currentSha256": "398400a02c4dd29b1c3784da53f67b7546ed475d8f786a9d31893db4704ad9bf"
  },
  "docs/development/AUDIT_CONTENU_V188.md": {
    "previousSha256": "67e72b8354781658efbf47b4f309b9124d351aab28f8ca15dceb055087b045a7",
    "currentSha256": "0579d2d4718c222d40f1d3bf4f21194d56f2c81f68fffeaed2ae8a64ce0b5621"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "55ab626c654c4c71a7cd9a386ae338e5f9767c8398f91a0e56465bdbcda6b327",
    "currentSha256": "74b885fa132016c0fc27edb8ac1f84e27ede8b8a38927b8b1e7da3b1c23789cf"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "c337f9ee3060f3768fe2deb97c8347a5b15c44978d9564c697147ef9262bfc7e",
    "currentSha256": "38ed8a8ebfd37634a0b9cfe1b0c3aa3840a83b18c3c401c4c165fc67baf6ba8c"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "0f5fb2c1756f45a8ecddda483dfbd2d426a7443f5666d24348335f58bf719695",
    "currentSha256": "a3f5760d526f1011be306a485321aa294521f119010e7a22db0ecd97e80e383b"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "d2c35d3962d78a1be3c9a13ceb0549a17e38003a64e139cac93dbe105174861f",
    "currentSha256": "706ae414e2e9bd8eb57e1c61bf191edec7b49db75f8092119f72fda03ed1b1d5"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "b8cde371710ae22ace2b8209b1e869ab8651b1f3ba2050f0f829ba907eba76b6",
    "currentSha256": "087f0cf77ba3a42b214a69628fb609372b379cd0a5f86bab18760793cff6199a"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "bb9a98ded642c3527f5f0297e4964b5059cb870571c03343e81b16fe81751513",
    "currentSha256": "92e7cac4501492a65b5fc877f38b1282f23d83e9def0b82f192b6944f3ec0cc4"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "f5d866bb687517e0212a989f0e6aa9276398e772e62bd3702feb815c84a76567",
    "currentSha256": "6a617d38607e156f35a18b69eca80f2aaa8d2306adafe8edb1d48441a7d8f685"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "fd5b980d0cff7639f804ac2aec993b44445d132d107377a3fa2de16d1fa6f6e4",
    "currentSha256": "2f6b22378aa4fe0f5264fbd937a498add90077f03c9661a1df6206660832ffa8"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "e450b478c974ca8affe9f2720f10a8f9250cac989fe1a5dab503876c01b418ab",
    "currentSha256": "ebf53c76e16bc1fb41c41e84dd793094f1c50de5866ce1f658c4a7aff7d9f1c5"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "ec4b0663ce89c5cca409a57d3be6226cc5657b2097ef556a7ddfa43baf9455bf",
    "currentSha256": "5d8df615be000d50ee47f1d5846fe8ad2b739d96ee60c821099b794515ba5dc3"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "936ec3015cc6fc1e82700238ca708f77536a94910aaa77a190ad764b8765485d",
    "currentSha256": "cb2a4ee1391a4fed198a8b5581c5d180d4b6a3771e51e6ce057dd86eebfb7425"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "384204e3d7b1e6a3be5310ecd223331ac667122f0d598ed9db6c39ba26d50adb",
    "currentSha256": "b4c454e56e8431b77effabb611e5ef2cfd4dbb1fd6e5f76c37b34c9b22fa5bb4"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "5abc4100e40240344cbfd2f80b88dc3ff3a9514651263f72f2f9e37e9b76e053",
    "currentSha256": "776c4c4b141758c3c4b90fbb4f50e6eacc7221c6fc2a6f8e3899329880985ea4"
  },
  "package.json": {
    "previousSha256": "e1cb0566b2baa20ea735faf731780d5e71a173cace48c1545450fe5376e91fbd",
    "currentSha256": "03c503570f1a99ce89da0277a27100b16d2d18403af6950f479df981a50d03a9"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "daf055cf81551a9ee240cdbcdfcc1857db73f3daa5c9e99ccfceb125bb278e87",
    "currentSha256": "7d22313a8b4769e87431f447496bf5328abc8857f64ccb811b5647fe490428d5"
  },
  "scripts/build-covenant-bible-v019.py": {
    "previousSha256": "5e17e2f73aa21243960aa4cf96ad8e42868a149ac1614ff60b9428db0caaf147",
    "currentSha256": "3f9dc1714045a85304078736780273a2f3310ef654789c7ef8cbcfad711e9a73"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "7031abebae0cd17635de69309df22c18a7e18e391ed3fbba5786f794b1a20f2a",
    "currentSha256": "1739d5101de7f1558b67fac9d43f6af093177138bca04a26e460783ebde21641"
  },
  "scripts/build-river-of-pain-bible.mjs": {
    "previousSha256": "fd54d99514f84d5b3cc0ca3ffb4933dbd84fdae239f3e5c65cedf729d5ce430d",
    "currentSha256": "60ee2f4fee5d325476ebaaafe30e50819dbca2f709cd1a238f8be8f71fb88fed"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "7f56458e8b55539af7caba3215d92efab014b5dc1424438e33ff5c396e716a46",
    "currentSha256": "0e9f72819efbeee24fef140009db5d1003c03d5d41d3f406e2d1b3f323a4acaa"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "8e5e567eb39b0dbc5720073f2005fcdc1cdf6214ba9406a276f7a80da2656709",
    "currentSha256": "0d5c5239e3d53f727ea96304795906f749bb81a0e095da220560ebaecabce8b3"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "4aefcce7dba1087ebad4e50914b7e832db8c24a447e0e8e27d03c976fd1265e5",
    "currentSha256": "765e30edf902f69c73036970091c708643d7ee4ee0b178141ead49a6326288f8"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "89301f00ec53e1dc9cc5a7d6720e7e8691bb7b4acee7681b463434a581b2a4aa",
    "currentSha256": "51a63affd365027ae4ae975696c29d179e4c3afafb3db62a5fb770b6800ad4c4"
  },
  "scripts/qa-aliens1986-directions-v123.py": {
    "previousSha256": "e7ec1158fb8c239af05aa3de59269d9941b7f1126a11a036ea23b767d8a6dc1d",
    "currentSha256": "576ac39a17562c70c56b06d4c5419048acea9fb736e583bef7e261301b3679c6"
  },
  "scripts/qa-native-rig-catalog-v163.py": {
    "previousSha256": "f8d8dc2132558bc87982a373f560a9b19088d9b5180f3f31ca5458b582ba0aec",
    "currentSha256": "ecbc90b483386ae38e5ce362a60147f0c1b2300557e231d15058ea7fc4c79c72"
  },
  "scripts/qa-native-rig-catalog-v165.py": {
    "previousSha256": "bf251b0effa0591746f2cf358347bf3d9295185b76f1e91f99138eb6be10dcdc",
    "currentSha256": "447b46ee6555f231c17911d469b1aae9e501dd89c4bfcf012f208adce628ac27"
  },
  "scripts/qa-player-allies-contacts-v165.py": {
    "previousSha256": "262dabc6caa04972f8d719ff4bb12d39b4420a6ac6d04630752f9dd4e2129c41",
    "currentSha256": "da4e2084e59ce1968659b631480785d1807260928266752c1c27ee8972c60613"
  },
  "scripts/qa-reload-branches-v163.py": {
    "previousSha256": "db9a83522793fbec7958222d05d5469ce96f46910395dad4caef784c5fb96204",
    "currentSha256": "b86c0d818c8ab613361f5f7e0d79d53118d82c13597cbe8f6f4b0112467a0f09"
  },
  "scripts/qa-trials-continuity-v163.py": {
    "previousSha256": "be26d35484c30516f1a6a243d4a74e993389c551bb57fddd1121caf0252d3e76",
    "currentSha256": "856a90cf3acd23fe3f2f92e1b718684eefc990787e538e2e50592180110ef8d3"
  },
  "scripts/qa-xeno-trials-capture-v163.py": {
    "previousSha256": "3f338ef56a2a0389ad28e0724ab510521eb9aa1f0acc26be3ca6ff8dcdc135b5",
    "currentSha256": "9e173d5270f07be600672b84d0c8bb1b3f4aaad1a5929d098e87d3c396705dbf"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "96581cf5cbe5ba5a58044e1fd165ef94a0e31dca37d5e6476390bf79128e33fe",
    "currentSha256": "d52d9baec35d0bf73b770aa47a5cac66ca4fe054e50f93b78a5d9f8352152dbb"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "40452ca999a9ac568e9086abd4abc919024e959941693ff3b47dbcf64fdc1be5",
    "currentSha256": "0601e705f45e91932f48055cfa98a7f9b63bb4e4c0c7d83008f16096b158c5c5"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "de813592c9a97da4a6dd888aacf9dd9156475221f6375e50d7df81ce48b43d44",
    "currentSha256": "653f36c7e9eea2d19fce9d9826bc13fc9d30c57ae4669ef282555608ce3aad3b"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "3907cd77be5d2127267b61479d53404eb1bc390bb987ea0d196a5a8e8afcea6c",
    "currentSha256": "47bca55ae28f46f07aa4801226847e1f486f85b8f894c38b6c259c298f2b133c"
  },
  "scripts/verify-bibles-continuation-20261202.mjs": {
    "previousSha256": "df1958e6fc753135fbc9eb8f7855ce268ce10f7f572d94e74865986ac28b5ae2",
    "currentSha256": "ceaf1c992a6c3a3f4632105479c4be1303d5cd73c9a6aa1c0b599073acde68ac"
  },
  "scripts/verify-capture-observation-v177.mjs": {
    "previousSha256": "3bcc9fac691aa886d4d5ce1c2918edccca0d8ff8b5e9b8c81e0099718a1de669",
    "currentSha256": "30397a0f2f5ca79b98368176eca4148300f1fe5d417daaef6f0ca4dd5065e4d2"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "37c66294f65b09132a5b46deae0aa9ba4c0799df94949eba8f69375fdccaeef1",
    "currentSha256": "18aa9d16f6b73d6fe6418ad9386d35fb8a83e62ae8e1daf7dbe924438567b192"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "255187cfb35c5822d61b51563148cdd5b3a85e2764a75973932cab7bac227650",
    "currentSha256": "4c091aee79a8050425b60fd251e078de53e3a65791c256f44fc94ae6e03adffe"
  },
  "scripts/verify-legacy-operations-v131.mjs": {
    "previousSha256": "5f6d68c9ebf657650f7700d40d512fd939c7d1bc32b0968af8e457e6669cc2fe",
    "currentSha256": "2635be5cf01088f53c431691781d322064ae574c0cbd831afa7031ec75e5f0f6"
  },
  "scripts/verify-player-allies-contacts-v165.mjs": {
    "previousSha256": "f7921f4ead67d315da3894fb3b7cf01e0c531f3d478e6b09780d0594232f39e3",
    "currentSha256": "4376faeab4c942a76b0a9c36ee9c5860edb554b9f88cbbac234e44a6305b0681"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "720920e1980281d09533e098e5b6d24ffb3a36e2056b82861bf001ac7c1f01f4",
    "currentSha256": "38517713a66974241ea3e84280ce9c7ed68ca6247170233c2d1ef2d2110bfa64"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "ae929df4b3b9f1a9a7b2b0b8415cc772bc307435e21df74fa8340ccf704894f5",
    "currentSha256": "69e1a75f3722e0ebb02c3630c921613604a3bbcc25a3b9d499f38b200996df63"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "c637357d3c41fe37c72bef9a6f334c46d27ad9254dee976209759987c91cfa66",
    "currentSha256": "b0e780754a5033af04741cc76e35fe1c8fc1389795bbfd4f77395be7937212ac"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "04723f60782c021ebff6f83e89f3ce7f5ed1023760076cc0aa32beeb53c20b6a",
    "currentSha256": "afae7e202c519732d517141ad031fb60393755cdb281bbd5ac32727d81d9a6d4"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "af9241385425b580e3296d59c855bb244db58dd658720d20ec4bdc9447847b07",
    "currentSha256": "c254e46d191d6b5ccf08878a38bf14190e0f7732d1a29ae84d055fb459eb8cb2"
  },
  "scripts/verify-reload-presentation-v163.mjs": {
    "previousSha256": "7751841c22a3c8daa104cc9112b6df6406e040f1e385a67ff9561913287c7683",
    "currentSha256": "61801d13831f6e3888bfabe4f3dc485e6b1e6a23cc1ec724c688931f0177f3f9"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "d1eccd2599109e1635fba8ae945c272db0fa2b99028f6a652d6bbf0a4cac237e",
    "currentSha256": "d529e77b8efd2f36da08a56b49644ffba893a3292c411353f34e4e2692cfe1e8"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "914334f3132ec3328cdd663e9f3872a5e82d44c600273ef1ebeed374de8a609b",
    "currentSha256": "97bc872cab33712f6e43293fe31917b41a424c9265afa600d92beec6e15da550"
  },
  "src/app.js": {
    "previousSha256": "cd240c73c9120912af2de8e1a6fe3eb12c7ad393feac00883450c4c428b30d27",
    "currentSha256": "f4e381e6824261b4ea48a373418d50d38a55c7b37af782d4f95e084d77d0c4b0"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "0519f807dd33f1afee8052f73da34fedf794c52e9600e388cfd89726802f748e",
    "currentSha256": "b6c03c4bb42e758ec262fe1c755760c6227c971e1c39bf7690edfa176b9f4899"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "a039750d8b8a0aa9482b53e1d68f3d3cb0d307b523990c431dff4db24628fa38",
    "currentSha256": "eb370d5b743430f586f5aeb281ed8d6b6520003f7450021649b9185d6bf944f7"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "b9d6a663f5f4866651b6832b57ba7599275bc7e4cd6512bb6f3c3c71abedc670",
    "currentSha256": "9cbd8945b76fea00d5e86f36865dab66a1e971df9168d83870a8b72b8c419833"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "77652c07beb7022b4ed25076a47737fd06c40bd51801b874c4df697455312c3b",
    "currentSha256": "d863d31df39084965853c11424ccafec51d808c656f982ddbeb96649b89015d3"
  },
  "src/player-modular-rig-v126.js": {
    "previousSha256": "d3ccf80b025cafa7af58b0b6e34dea03e6a5802f34538748e4d1a7dd3677fd49",
    "currentSha256": "4c53873863c9234a12aa58659cf96b39552e0ebed5994f83651c396ef355dfaf"
  },
  "styles.css": {
    "previousSha256": "abd1c026465c3c92fec7cc451a494c7fffaf8dc0244fde69e17d0a3d4acf36d6",
    "currentSha256": "ac1b34645d3e63cd4cf25f6b34278de00fa21ed316b386ba74d9a322fa3bb82e"
  },
  "sw.js": {
    "previousSha256": "243bedf2ca24bde5291c7733c83eaf6a78bba0f00586ce7a821a65503c35d5bf",
    "currentSha256": "97d2a946a3653ff0f0b720938bba73bb7badd20278b32c6c0da47de79a29f829"
  }
});
Object.values(BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202).forEach(Object.freeze);
export function reviewedBiblesContinuationPass2Digest20261202(path, endpoint) {
  return reviewedBiblesContinuationPass3Digest20261202(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202,
      'Broken first-pass-to-bibles-pass-2 source chain: '));
}
export function verifyBiblesContinuationPass2_20261202(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202, ownPath));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (first) assert.equal(receipt.previousSha256, first.currentSha256,
      'Pass 2 must preserve the exact first-pass endpoint: ' + path);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationPass2Digest20261202(path, receipt.previousSha256),
      'Unreviewed bibles pass 2 source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION PASS 2 RECEIPTS 20261202

// BEGIN BIBLES CONTINUATION PASS 3 RECEIPTS 20261202
// Exact descendants of the published second pass, without changing either
// previous receipt table or transferring historical execution/art approvals.
export const BIBLES_CONTINUATION_PASS3_BASELINE_20261202 = '84962a3a4dffda195b706692ac0ae5bd779b96c3';
export const BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202 = Object.freeze({
  "dlc/covenant/index.html": {
    "previousSha256": "56c854fdc21ec786b4688cc4b695a2d70e517012207373d72606f6956b8369aa",
    "currentSha256": "120ad251dfa7fab62837e929bf6a6ae69c790f266b28dd6da6a97617cf1336f2"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "ba095183218a5e0714702c2d900c094dcc37f042a9415f80b9b88b1c05fd3123",
    "currentSha256": "e3e1b01c45e8ddf3c4f6fece498f7cb47bdcbdf728efecf644c176ec605b6f65"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "046f6b6c4353aabdf5bcd39f7172f41eb010eb95ad89120e061bbacbb93ddf8f",
    "currentSha256": "6b00343b7a9bd48f8cacfb66473cdd16d44ac3053cb6695a864198a20f35900f"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "e190af745e25909a323770fad9af7007f8dc8a485617e3065203671bcc4b3bf4",
    "currentSha256": "4fd7858e8ebbc33487998fb53fb18ef58b42c3cee7bbfdb4e14c950d7ec36e78"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "56670828074784f66d94188db5da2c7cbc04cfc4678672e8fb5e8eeb6d7d62dc",
    "currentSha256": "5aab44b7656d90bb053658b07c5514c55ccb774de45f5fd5c47beb5f96881eea"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "f105390ac22541bc9cd405888cd058afc155b3a5597fd6fa6a3f5745fc24634a",
    "currentSha256": "a22770ca753a4b945b2d73bd804b3c3416987179cbc78bec4989baef28cadbcb"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "5c7d5b1d980e265875e64b5823a6d903733923aee925732cc1fb0faaea2043d6",
    "currentSha256": "44203027506d409273f49548793349922d6d3b57ef542bca67f5db68287f2e73"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "6da3b6582d4d90c34459ad0121dd8c6e5681c136d4bc1e7d794e7b8eded1a80b",
    "currentSha256": "e2dbe6869dff18f4f98753ca3d2531a3145d1f2fce7d058cfde69f3761817c59"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "5982e80de795dbe5eda672aa224d6d5dab30fa620cc65bcc293f1c11c0a346be",
    "currentSha256": "86b2ca693268d5bc819a001b9903a23d5970ce17a8f9e40cc36ca7a4a0934716"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/EDITORIAL_NOTES.json": {
    "previousSha256": "db6ba7a1e1c76429cb00572fe5c39e3ebed244dc7c791e9e302af24f15b1c4e4",
    "currentSha256": "11ec53b29cf8bdec71af9758a0f8ca64e88f6c00fcd8cd02872c02c9f692c2ca"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": {
    "previousSha256": "6eaa1c7ac802efd22dc3382430e03ebfbcfc87f8f2c5dd8620bbd88c2e3fda14",
    "currentSha256": "5a94d89171240f207b4848e2c92daca56bcdca5627df8362f9aa9ad7625ff06a"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/creature-png.js": {
    "previousSha256": "919b48dffabd43c97f1876d20907dc84e3dc5653d32136539d84aadfef8328f4",
    "currentSha256": "b4c597ff48d18785320910f38e8b4cc08730fa730466d7f9c9fc7da735a03fdb"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": {
    "previousSha256": "099a9f461f05d0edb8831c5dd4011856c9c95e1f36194d7000c0be749c6a7fdd",
    "currentSha256": "6eee8ade19955d129a5bd0f1de583f8da2ab5f0cdfd9981895f4e3b6b58056a0"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "398400a02c4dd29b1c3784da53f67b7546ed475d8f786a9d31893db4704ad9bf",
    "currentSha256": "b32d47bdb6aaa3f173f79468262aa2c36546394ce5d466c85fbf2de8118a3b9c"
  },
  "docs/development/BIOFORGE_AUDIT_V188.md": {
    "previousSha256": "6ffccf540e23391be9bbd27c8e4dbc0485ad96d7742fd7c462bc9a368b8612ab",
    "currentSha256": "3900a8ff5632c372a3839cc321db133a6b3ab46fdfefed91353b97f0d1a2af41"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "74b885fa132016c0fc27edb8ac1f84e27ede8b8a38927b8b1e7da3b1c23789cf",
    "currentSha256": "91005ca4f3fc95785c22c9584725e35f3d96fa136943059bbf34a0e914e2f83f"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "38ed8a8ebfd37634a0b9cfe1b0c3aa3840a83b18c3c401c4c165fc67baf6ba8c",
    "currentSha256": "e48e60e6d6f5270bf4037a8ce56003d2080e0eb9ececb9aae23f901b5d8db052"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "a3f5760d526f1011be306a485321aa294521f119010e7a22db0ecd97e80e383b",
    "currentSha256": "8a61f9f9e93df1a7cccb9e97a65de1c8a64a77c55f9ab88158c30cf464a1bb2c"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "706ae414e2e9bd8eb57e1c61bf191edec7b49db75f8092119f72fda03ed1b1d5",
    "currentSha256": "d8c31a6279cc109880fbb668fa0193f2365093cc6625ff0142dfaf2e1791b838"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "087f0cf77ba3a42b214a69628fb609372b379cd0a5f86bab18760793cff6199a",
    "currentSha256": "b25140b87d3be51d8236baa2ee16d7b9c981cd6e8e50f975add23dfd31cd02eb"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "92e7cac4501492a65b5fc877f38b1282f23d83e9def0b82f192b6944f3ec0cc4",
    "currentSha256": "54c64e010e6c870b3f7c4e7f240fcaea16be6b0d5ad18c680f892d7bb1b6f876"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "6a617d38607e156f35a18b69eca80f2aaa8d2306adafe8edb1d48441a7d8f685",
    "currentSha256": "d82c09a5caddf5dbc4c16912f335a091a2412ca52399c3071d105e1ba15b42c3"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "2f6b22378aa4fe0f5264fbd937a498add90077f03c9661a1df6206660832ffa8",
    "currentSha256": "64d182b917b5aa549548f148f117dbfc1a8f846ee54fca61d7d2e6224b10ad03"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "ebf53c76e16bc1fb41c41e84dd793094f1c50de5866ce1f658c4a7aff7d9f1c5",
    "currentSha256": "ead0f596028f37b0880537ebd29df7684350f6cea4a81c8dcdd943b188203714"
  },
  "modules/alien-earth/v12/src/alien-earth-ui.js": {
    "previousSha256": "26022c0a6991690cbb1023f22379b42cf492b1cbf1bcd7f3ba38adb418b03527",
    "currentSha256": "8edcc70e8b181dd3eeb7378f835db1e6d04d37facaf29e0ad55d0f2f65fb659f"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "5d8df615be000d50ee47f1d5846fe8ad2b739d96ee60c821099b794515ba5dc3",
    "currentSha256": "590ac83ca5100525cbe7f4cce7e8d50067cbda29a5c9a4dc1f4b3d005a732690"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "cb2a4ee1391a4fed198a8b5581c5d180d4b6a3771e51e6ce057dd86eebfb7425",
    "currentSha256": "db7892f6c629a17c62799b1fb6706063797e097b343c67725337e3300fb9bc2b"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "b4c454e56e8431b77effabb611e5ef2cfd4dbb1fd6e5f76c37b34c9b22fa5bb4",
    "currentSha256": "0ddcffc2a24434502b628119e190720e317070b89afca6270ef6a499f93e52f4"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "776c4c4b141758c3c4b90fbb4f50e6eacc7221c6fc2a6f8e3899329880985ea4",
    "currentSha256": "988899ee079b4a1c7fdfc9ff3b52b93016041a9a952d5a9e5b670697a667964a"
  },
  "package.json": {
    "previousSha256": "03c503570f1a99ce89da0277a27100b16d2d18403af6950f479df981a50d03a9",
    "currentSha256": "f45d92f5daea939595c3fa06bd9b61afae01d79b9921e8ca5f5196b2bb94731a"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "7d22313a8b4769e87431f447496bf5328abc8857f64ccb811b5647fe490428d5",
    "currentSha256": "a33f0b7d775ee692a9e99669a0d00c1a0988c1835b52cb877aa1d21be3b1296c"
  },
  "scripts/build-covenant-bible-v019.py": {
    "previousSha256": "3f9dc1714045a85304078736780273a2f3310ef654789c7ef8cbcfad711e9a73",
    "currentSha256": "885851553ac33eb7c3648f323b668fca61e63cc63421213589f2f5a5a32b8af3"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "1739d5101de7f1558b67fac9d43f6af093177138bca04a26e460783ebde21641",
    "currentSha256": "43a512293c8611f2d7f8531bcd9b264a5165a653c7207f9fe9206047244b609c"
  },
  "scripts/build-river-of-pain-bible.mjs": {
    "previousSha256": "60ee2f4fee5d325476ebaaafe30e50819dbca2f709cd1a238f8be8f71fb88fed",
    "currentSha256": "3c02d852da20147fb55f48f96f5c0d0c5350a0ac6e3aef53402303deef678a77"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "0e9f72819efbeee24fef140009db5d1003c03d5d41d3f406e2d1b3f323a4acaa",
    "currentSha256": "3351ee5752fb9ace47f43649a7b8e0ca0cd836c7735bb63b514939cc91163c3f"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "0d5c5239e3d53f727ea96304795906f749bb81a0e095da220560ebaecabce8b3",
    "currentSha256": "8f52abc9114bfa18a975a9de1bc0d4fbde254cd7806c3143bc9e3a2a366bea58"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "765e30edf902f69c73036970091c708643d7ee4ee0b178141ead49a6326288f8",
    "currentSha256": "e95ae21ee55d3f6cdb78e702f5d8ab02b6210d8748127581736d05f6b96df065"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "51a63affd365027ae4ae975696c29d179e4c3afafb3db62a5fb770b6800ad4c4",
    "currentSha256": "46367ee435b99fa09f97c6bf0a88bcc3ade1cad07353cd2ef704e6af775090ba"
  },
  "scripts/qa-aliens1986-directions-v123.py": {
    "previousSha256": "576ac39a17562c70c56b06d4c5419048acea9fb736e583bef7e261301b3679c6",
    "currentSha256": "39efad2d07c9adbef2102101694799504ce3796625f3a60d696e140d410608c5"
  },
  "scripts/qa-aliens1986-equipment-v125.mjs": {
    "previousSha256": "ce008e91d48a0f4aa3c765e6b78c2b3d233cf85ab100cf1d3928695e3a315dd4",
    "currentSha256": "a915194c6a8f3fed2acd44043f6325c6360969fd71ee7e0d644bad274734132e"
  },
  "scripts/qa-bioforge-lab-v188.mjs": {
    "previousSha256": "8d1f7406aec03ada055c5c0ad87a96dcc86f9d70f5622b890a91460ad57c0f53",
    "currentSha256": "e07ee53ef679dec8a49ddd619c6efaa6a208e31b556e57fddc0d2041085a985e"
  },
  "scripts/qa-covenant-v011.py": {
    "previousSha256": "15c9b50131913756a651ba4dcedba03f1da3d7e72d9b61b4a2e49f52168058ef",
    "currentSha256": "010602fd3f7c6c4c889671744e9686bbb14e0b62f7296da4173c4aa4c3f8f471"
  },
  "scripts/qa-native-rig-catalog-v165.py": {
    "previousSha256": "447b46ee6555f231c17911d469b1aae9e501dd89c4bfcf012f208adce628ac27",
    "currentSha256": "fad650b7add54dc9aa80dfb34abdd476864a0dcb84041323f374b1ff26bfc63e"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "d52d9baec35d0bf73b770aa47a5cac66ca4fe054e50f93b78a5d9f8352152dbb",
    "currentSha256": "72da39161b16336db56a27e92ebf392592b5cf8dceb43b4720074458116c8fd9"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "0601e705f45e91932f48055cfa98a7f9b63bb4e4c0c7d83008f16096b158c5c5",
    "currentSha256": "0e98b877f02708b08b4a715f35bc27740439722954957cd688c35a1f281775a6"
  },
  "scripts/verify-aliens1986-dlc-integration.mjs": {
    "previousSha256": "2736f8e804c987e5edfc613d4cb63a464646ab43717b8d8b75f15fa07e318fe9",
    "currentSha256": "6a00b7357d4d0463b88ecde54e1114d622cf159a2ecf4d99b3abbb2708425cf4"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "653f36c7e9eea2d19fce9d9826bc13fc9d30c57ae4669ef282555608ce3aad3b",
    "currentSha256": "9182350b37e673d8c17a02c9bee661d1410274e08f8afbdd333e4b91f1b6b6c9"
  },
  "scripts/verify-aliens1986-raster-states-v124.mjs": {
    "previousSha256": "72b7597a105e2963f21310225fbbfdb942eebbcc2fb75b0a84decf35811ea99e",
    "currentSha256": "be2096bd12fe890235807969c0339fb48576556421cbce3a21305f7e8b50bfc6"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "47bca55ae28f46f07aa4801226847e1f486f85b8f894c38b6c259c298f2b133c",
    "currentSha256": "78909e9f3b59586f0cbf937b6af118dd5dd7aba8e9ed9149a08cb9ece33d7b29"
  },
  "scripts/verify-bibles-continuation-pass2-20261202.mjs": {
    "previousSha256": "0fcdcbe019aac5bbdfb821f42cf48f5239d28702dfaab055c7c2799615d40f13",
    "currentSha256": "edf1866ee56fb891142801e95454ff2ff9f587ad1b7ec8abcc49a09c3c7765c4"
  },
  "scripts/verify-bioforge-lab-v188.mjs": {
    "previousSha256": "b2aa81998d5ebd6fe10b099fcd9ee1f7ab12d311ff898b79a9da3a099c6183d3",
    "currentSha256": "955fd2249135be38ace0829b428455a3984722c938f71854a686d5d14dd2ad23"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "18aa9d16f6b73d6fe6418ad9386d35fb8a83e62ae8e1daf7dbe924438567b192",
    "currentSha256": "bdde4066f937254451330b5834afbd3ba0c98724ccc4c11b362e918967ebc10a"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "4c091aee79a8050425b60fd251e078de53e3a65791c256f44fc94ae6e03adffe",
    "currentSha256": "9d9e2f186cfb3e8e06b5e06ab28c73b82c4f115350ec5693651685c9d49b8d10"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "38517713a66974241ea3e84280ce9c7ed68ca6247170233c2d1ef2d2110bfa64",
    "currentSha256": "2b17d94cfd36e5f3c4bcad700b3cc9cf784650fa8df5ca12e2180d484464ebbb"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "69e1a75f3722e0ebb02c3630c921613604a3bbcc25a3b9d499f38b200996df63",
    "currentSha256": "6ee1241dcff47cf57489e3db76a3215c5e96f4c5d775a635dc6ee7de3f3190af"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "b0e780754a5033af04741cc76e35fe1c8fc1389795bbfd4f77395be7937212ac",
    "currentSha256": "4cff1f6cc6235af7ff6e4c8a79d050e4a85d22d26994563f7495584814b4d503"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "afae7e202c519732d517141ad031fb60393755cdb281bbd5ac32727d81d9a6d4",
    "currentSha256": "2f5fa46373800e4fca3f006d8afa93bf05cc4a2b56d9207c7facdc61a77b3dd2"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "c254e46d191d6b5ccf08878a38bf14190e0f7732d1a29ae84d055fb459eb8cb2",
    "currentSha256": "ef06fe2cbba8d73f84dadfbecea1ee45b7edd2abe7e54686d6a254010136b13a"
  },
  "scripts/verify-river-of-pain-integration.mjs": {
    "previousSha256": "65a89cdf019b0be2f410969a6fbcc61cdf4ee14cc7e572faeccba04caa736e24",
    "currentSha256": "8b13b0dbed0dfc19ba6aaa3edd6968bc6d1f0a06848915455eb18712d369f514"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "d529e77b8efd2f36da08a56b49644ffba893a3292c411353f34e4e2692cfe1e8",
    "currentSha256": "749793ef5dbd2ea9b5926158f0a7e72f45dc73a1eb6a32e6ca9cd86101420dd1"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "97bc872cab33712f6e43293fe31917b41a424c9265afa600d92beec6e15da550",
    "currentSha256": "4df9bebcf8fc3e05fa0078173865687f503874267000981fb359b666cbcebde7"
  },
  "scripts/verify-xeno-trials-pilot-sequences-v197.mjs": {
    "previousSha256": "bbcd1f814cd6384cb11632ed2ef1cef1d13091f31885856d7ca5966b5d2ec453",
    "currentSha256": "091fd88744310d207f657e2d87308ec6b48df916e2c1513ba8bdb697525781bd"
  },
  "specs/013-bioforge/spec.md": {
    "previousSha256": "a5ad9f411ee151ef0456f1edf22df897802ae189c29995d1485c833b220c3f86",
    "currentSha256": "d8dafe6d9759641fe4b873f5258b729e793f5ea5fdf4dbdbb7d2dd4a188d6f88"
  },
  "src/bioforge-lab-layout-v188.js": {
    "previousSha256": "5da94341630917b58338c5f014f5214ec04ce29e4517251d319769730a3ed035",
    "currentSha256": "4b7bb6b1b0effd16dcf41540daaea77407e783d910f3d77fe01d4614cd6ad9b2"
  },
  "src/bioforge-lab-runtime-v188.js": {
    "previousSha256": "0006361cf7415e29ba61ac7803a10812076ee1d83f1eaa80a9d054a2d8e2e119",
    "currentSha256": "9acc14f76c21ac7dc8ff558954e82b7694324156c12fb4d7883091adbf2d6bce"
  },
  "src/bioforge-session-v80.js": {
    "previousSha256": "f9a76229c03632a4e5e62db0d9af3ab51e1425e9a442181ac8db4f1e1782c9f1",
    "currentSha256": "a38aca8c24e3584f8965db4bc4c217155696a717b4c1991ea140b1cbf53b0dc6"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "b6c03c4bb42e758ec262fe1c755760c6227c971e1c39bf7690edfa176b9f4899",
    "currentSha256": "1b23f8539ff871c458c4e6c6214644e7f97e448153af89972417dcaf872b1eda"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "eb370d5b743430f586f5aeb281ed8d6b6520003f7450021649b9185d6bf944f7",
    "currentSha256": "2e1b7d0a148e674097b2a069316fe92ffea916161b863b4cde9f850d65f343b0"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "9cbd8945b76fea00d5e86f36865dab66a1e971df9168d83870a8b72b8c419833",
    "currentSha256": "d49d9a4f94d89a0e1ca548acd5114e5086199c5f0cb5cfdb865cf329a548f4dc"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "d863d31df39084965853c11424ccafec51d808c656f982ddbeb96649b89015d3",
    "currentSha256": "d5db36bdd4b79a4712d9c186e3126aa7081e6f857b91b52f0c032451a9246be8"
  },
  "src/story-dossier-illustrations-v188.js": {
    "previousSha256": "cb1ec0bc0ee4d157ee52791376c45022ec9a671864b7f67855f071ba580e2a81",
    "currentSha256": "0bc552a783427de5fd0d18bb9af5c9d63f654318c1a11c788ed8b873e609304f"
  },
  "sw.js": {
    "previousSha256": "97d2a946a3653ff0f0b720938bba73bb7badd20278b32c6c0da47de79a29f829",
    "currentSha256": "e260ece2eb3a65533ce336d9f4ea6478a0e6014f8924739727198ed7e6d13001"
  }
});
Object.values(BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202).forEach(Object.freeze);
export function reviewedBiblesContinuationPass3Digest20261202(path, endpoint) {
  return reviewedBiblesContinuationPass4Digest20261203(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202,
      'Broken second-pass-to-bibles-pass-3 source chain: '));
}
export function verifyBiblesContinuationPass3_20261202(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202, ownPath));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    const previous = BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (previous) assert.equal(receipt.previousSha256, previous.currentSha256,
      'Pass 3 must preserve the exact published endpoint: ' + path);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationPass3Digest20261202(path, receipt.previousSha256),
      'Unreviewed bibles pass 3 source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION PASS 3 RECEIPTS 20261202

// BEGIN BIBLES CONTINUATION PASS 4 RECEIPTS 20261203
// Exact descendants of the published third pass. All three historical tables
// remain immutable; this link transfers neither execution nor 1:1 approval.
export const BIBLES_CONTINUATION_PASS4_BASELINE_20261203 = 'cea3d4ba0c284923d89f3f35d504f96e38c1506f';
export const BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203 = Object.freeze({
  "dlc/covenant/index.html": {
    "previousSha256": "120ad251dfa7fab62837e929bf6a6ae69c790f266b28dd6da6a97617cf1336f2",
    "currentSha256": "2e9251acc715cc69153375a90aa1ffd3760366b28d9fc51fe0cd6993cc3c1fc3"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "e3e1b01c45e8ddf3c4f6fece498f7cb47bdcbdf728efecf644c176ec605b6f65",
    "currentSha256": "ab18bf4b597d38b479c7af8eba3f71bae27e78a08d08f69b9fea2e6a6e980a2d"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "6b00343b7a9bd48f8cacfb66473cdd16d44ac3053cb6695a864198a20f35900f",
    "currentSha256": "d17b6d4c73f64382bd71cf7ccb0d0d563bf36b2c9afd14fd2cdb1530360d0a40"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "4fd7858e8ebbc33487998fb53fb18ef58b42c3cee7bbfdb4e14c950d7ec36e78",
    "currentSha256": "740aa2d13e36cb3f4a97a460daad23b2990277e96e2070f295cb7fc557c25251"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "5aab44b7656d90bb053658b07c5514c55ccb774de45f5fd5c47beb5f96881eea",
    "currentSha256": "4086a4065071f92d6ec3e8ba890cbf32414f7d6d194e8847b3617df13b404694"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "a22770ca753a4b945b2d73bd804b3c3416987179cbc78bec4989baef28cadbcb",
    "currentSha256": "bf0c087b2202f1303089eaa49a82731ee3db5bd52bfdb6cf549955b82ee29a69"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "44203027506d409273f49548793349922d6d3b57ef542bca67f5db68287f2e73",
    "currentSha256": "88576ca6ab41b2ac427c171049374f987f25d701b1c6fffa25c5b7197c6e2e13"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "e2dbe6869dff18f4f98753ca3d2531a3145d1f2fce7d058cfde69f3761817c59",
    "currentSha256": "35d88ec53a5f655148966d81b3b7eb99708c975c92da3579f26a36e973f25253"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "86b2ca693268d5bc819a001b9903a23d5970ce17a8f9e40cc36ca7a4a0934716",
    "currentSha256": "1f91d3ffdf331ad961360a8026d420d9b74b758a9cfc9958b3bc2a676d86fdce"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": {
    "previousSha256": "5a94d89171240f207b4848e2c92daca56bcdca5627df8362f9aa9ad7625ff06a",
    "currentSha256": "a2e35ee14300f39ba6cfd5fd50fe5d1441bd28ec2408675f0e7abd84095f4d03"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": {
    "previousSha256": "6eee8ade19955d129a5bd0f1de583f8da2ab5f0cdfd9981895f4e3b6b58056a0",
    "currentSha256": "86a0f2817f0df3ac9ea0146ebbb8255f533b2763ad2a173c75caa798c4cbd0f9"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "b32d47bdb6aaa3f173f79468262aa2c36546394ce5d466c85fbf2de8118a3b9c",
    "currentSha256": "49eb73d84034cdbc543f3531a0ea65d64ce16b0f82f098e266afb7fe0b51c480"
  },
  "docs/development/ARSENAL_COMPLETION_V188.md": {
    "previousSha256": "551ce25f42f85d9edb7f620bc7b1e5240dbd7a8ae5ef5a3c05e7fc804d02ce89",
    "currentSha256": "5dfa7611653fb99c1bbccbe69acfc3e0fa5f1bcbe3044262237e64024652bb7d"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "91005ca4f3fc95785c22c9584725e35f3d96fa136943059bbf34a0e914e2f83f",
    "currentSha256": "e3b7c3c5d2d5449888baa36554937772b7fcf7cc0f63bc93936870f485acc42b"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "e48e60e6d6f5270bf4037a8ce56003d2080e0eb9ececb9aae23f901b5d8db052",
    "currentSha256": "8f802d6d6bda38390db535ef58d2e52d43b5734a3d0db4cd909c6c272a83c9c5"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "8a61f9f9e93df1a7cccb9e97a65de1c8a64a77c55f9ab88158c30cf464a1bb2c",
    "currentSha256": "0448dee54811724f6a6d6df58716d2d4d54dd7dc07c13e7a5cbac6106143f6a8"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "d8c31a6279cc109880fbb668fa0193f2365093cc6625ff0142dfaf2e1791b838",
    "currentSha256": "8f168a08ce572226a6f9564b3e1947fae48dfc5acb7ac142aaa853b6897890d0"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "b25140b87d3be51d8236baa2ee16d7b9c981cd6e8e50f975add23dfd31cd02eb",
    "currentSha256": "fda722d565a96383ed45c91056a7932318a9351842caf74013e51defc9419f82"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "54c64e010e6c870b3f7c4e7f240fcaea16be6b0d5ad18c680f892d7bb1b6f876",
    "currentSha256": "345b3fe496597b1ecab5c07efdd4d28c288373df1bd5aa19dbb6715c77d4b231"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "d82c09a5caddf5dbc4c16912f335a091a2412ca52399c3071d105e1ba15b42c3",
    "currentSha256": "f23b46baf013138a6443c5490c644f9414d19828641077f8a8df4bee2cde0d7d"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "64d182b917b5aa549548f148f117dbfc1a8f846ee54fca61d7d2e6224b10ad03",
    "currentSha256": "534b211f714398afa678f9858354881e710d462a3509537fba4629b4cc22e3b0"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "ead0f596028f37b0880537ebd29df7684350f6cea4a81c8dcdd943b188203714",
    "currentSha256": "da2f102e50ee9840fa8ca8d7a088e0dc5961d10bd5c9b0b683786c63f5a87694"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "590ac83ca5100525cbe7f4cce7e8d50067cbda29a5c9a4dc1f4b3d005a732690",
    "currentSha256": "341a949441baa03a0ab4da200927bd7db6ebf64ff6aaa0a259eb1b58d645aea7"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "db7892f6c629a17c62799b1fb6706063797e097b343c67725337e3300fb9bc2b",
    "currentSha256": "bcb3fcb0808d09f375fb3640ee7b5e469247090fa25ade24cd308fe61a206a3b"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "0ddcffc2a24434502b628119e190720e317070b89afca6270ef6a499f93e52f4",
    "currentSha256": "0ad834a7473c1b0483cf69f620b8b989a83da5bb699c831bd36840113705b8b6"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "988899ee079b4a1c7fdfc9ff3b52b93016041a9a952d5a9e5b670697a667964a",
    "currentSha256": "59a0a92f43cc5b2ff1ab5ccd963b33d492bde278f3e997440bb42882f2b13140"
  },
  "package.json": {
    "previousSha256": "f45d92f5daea939595c3fa06bd9b61afae01d79b9921e8ca5f5196b2bb94731a",
    "currentSha256": "876f9196b2e2ce5cc5b65d42c89d863edab55c21d0fc62b54c93d05f2365fa68"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "a33f0b7d775ee692a9e99669a0d00c1a0988c1835b52cb877aa1d21be3b1296c",
    "currentSha256": "3345bf4399fecc58f2281897c015437e60192584b064ceda2d0ef2de170b7d18"
  },
  "scripts/build-covenant-bible-v019.py": {
    "previousSha256": "885851553ac33eb7c3648f323b668fca61e63cc63421213589f2f5a5a32b8af3",
    "currentSha256": "e9abc35caee01751ad1dfefe3261b2c8e2f4c788be1c9a50b2246b27f18a7445"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "43a512293c8611f2d7f8531bcd9b264a5165a653c7207f9fe9206047244b609c",
    "currentSha256": "7749883b8ecb3c364d16a2e76800485c7e1183c8fc905dc5b27ff6e1040537c4"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "3351ee5752fb9ace47f43649a7b8e0ca0cd836c7735bb63b514939cc91163c3f",
    "currentSha256": "d369058cceb928f307096ad390306a2140eae7a333b34a3cb2fdf6135b11e1ab"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "8f52abc9114bfa18a975a9de1bc0d4fbde254cd7806c3143bc9e3a2a366bea58",
    "currentSha256": "0454ab150cb0b56570a5e3d9aaac4d0e10ba7ec029b75148ad6338a6c8cdfead"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "e95ae21ee55d3f6cdb78e702f5d8ab02b6210d8748127581736d05f6b96df065",
    "currentSha256": "fa269f60e02c0d66c974d652ed5e6d63499d084f297e850812576cf15027eb85"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "46367ee435b99fa09f97c6bf0a88bcc3ade1cad07353cd2ef704e6af775090ba",
    "currentSha256": "c49869ee05de7bf47a18e7a4d63093d187577c4249cc34da53b3feccd81286f1"
  },
  "scripts/qa-aliens1986-directions-v123.py": {
    "previousSha256": "39efad2d07c9adbef2102101694799504ce3796625f3a60d696e140d410608c5",
    "currentSha256": "8128435c0d93f7d5965fa7e7d061c7d354dc79339851518b905ab9c4ee394d61"
  },
  "scripts/qa-covenant-v011.py": {
    "previousSha256": "010602fd3f7c6c4c889671744e9686bbb14e0b62f7296da4173c4aa4c3f8f471",
    "currentSha256": "9621890e73a49d5d6648a2db39d646a508bb1bbf4eb3fc44b21877c686afe683"
  },
  "scripts/qa-native-rig-catalog-v163.py": {
    "previousSha256": "ecbc90b483386ae38e5ce362a60147f0c1b2300557e231d15058ea7fc4c79c72",
    "currentSha256": "9a9f4f2dda0926ecdec49bc14b76199aa908334b563c4698198daeb91217e2b9"
  },
  "scripts/qa-player-allies-contacts-v165.py": {
    "previousSha256": "da4e2084e59ce1968659b631480785d1807260928266752c1c27ee8972c60613",
    "currentSha256": "fe21db227fc4cb08c95e35342c4b90652d74eb655a4543439c2f7754f19a0f80"
  },
  "scripts/qa-reload-branches-v163.py": {
    "previousSha256": "b86c0d818c8ab613361f5f7e0d79d53118d82c13597cbe8f6f4b0112467a0f09",
    "currentSha256": "f50d0d488d2e90c0338a9bb96a6664132701eed49415b1343701b76aacb0822a"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "72da39161b16336db56a27e92ebf392592b5cf8dceb43b4720074458116c8fd9",
    "currentSha256": "705578c103f6652eb238285ee3d6a34c3a578ebdc3c9b0c3550b704950d703c1"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "0e98b877f02708b08b4a715f35bc27740439722954957cd688c35a1f281775a6",
    "currentSha256": "753eb197fdf0181959b57e93b9a91cc9ba218f477a34210b0db869c40c037f37"
  },
  "scripts/verify-aliens1986-dlc-integration.mjs": {
    "previousSha256": "6a00b7357d4d0463b88ecde54e1114d622cf159a2ecf4d99b3abbb2708425cf4",
    "currentSha256": "e05e89fed5afb2d22aff0c18993ba14b90d2bffb6443199fd1c26dd7a14822ab"
  },
  "scripts/verify-aliens1986-raster-directions-v123.mjs": {
    "previousSha256": "a4276d7541ad2beddbd822987618c7d29fc045c4fd700ff93fcc998db41da10c",
    "currentSha256": "4879db80b053a5a1ef6992ea761ebdc293826741abf646759d61223d97295bb5"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "9182350b37e673d8c17a02c9bee661d1410274e08f8afbdd333e4b91f1b6b6c9",
    "currentSha256": "8c15322aaf489f3df56948696b38feaaea62f4581900d00eab0a879404e32429"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "78909e9f3b59586f0cbf937b6af118dd5dd7aba8e9ed9149a08cb9ece33d7b29",
    "currentSha256": "3302d338b443ace77c4840b2ee5328173e217a13d5946f43c4dd31f34508e27c"
  },
  "scripts/verify-bibles-continuation-pass3-20261202.mjs": {
    "previousSha256": "c02f6679032d1044c3bdbe5ed84e16cbf5b4557ebdb400e3a25c3bbda0c3132e",
    "currentSha256": "53b66d00ba4074f07e68492f01d56a138f63324456b5d5291cfa0b1040767aff"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "bdde4066f937254451330b5834afbd3ba0c98724ccc4c11b362e918967ebc10a",
    "currentSha256": "95b1777cf2a78f3e325f2516a23615d3a8f5523193535064752eca7e5edecf54"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "9d9e2f186cfb3e8e06b5e06ab28c73b82c4f115350ec5693651685c9d49b8d10",
    "currentSha256": "e40df7f6d962a7708cd176e9b07b24b8a7b0e507e68e503b0911779ab075bde6"
  },
  "scripts/verify-player-allies-contacts-v165.mjs": {
    "previousSha256": "4376faeab4c942a76b0a9c36ee9c5860edb554b9f88cbbac234e44a6305b0681",
    "currentSha256": "f7b66481301c443a84625d3d053d65e177d10fd8db25bd888027a7cea59adfed"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "2b17d94cfd36e5f3c4bcad700b3cc9cf784650fa8df5ca12e2180d484464ebbb",
    "currentSha256": "85ac9aa975bcf6a285641998823a4cffbd535af7bc46e2dc7d584ea3d1f17ed4"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "6ee1241dcff47cf57489e3db76a3215c5e96f4c5d775a635dc6ee7de3f3190af",
    "currentSha256": "0bc81403b2379491285cd1cfa79a19d988275c08f70533f6d49adf7ce0fd68c9"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "4cff1f6cc6235af7ff6e4c8a79d050e4a85d22d26994563f7495584814b4d503",
    "currentSha256": "63e8dd2f5ba1ab4d47a9d0e7f54c15b265db0b726dd093da8d7b03adc1671d0e"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "2f5fa46373800e4fca3f006d8afa93bf05cc4a2b56d9207c7facdc61a77b3dd2",
    "currentSha256": "86d22071003311c7a0e73a81ab6047930adb9a9215398c292bc680faba948cde"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "ef06fe2cbba8d73f84dadfbecea1ee45b7edd2abe7e54686d6a254010136b13a",
    "currentSha256": "4176d4a933a49584332728e511a831c138b0029dd390a3acf1111a4e961c69fa"
  },
  "scripts/verify-reload-presentation-v163.mjs": {
    "previousSha256": "61801d13831f6e3888bfabe4f3dc485e6b1e6a23cc1ec724c688931f0177f3f9",
    "currentSha256": "def69405f5d78344f89f54df94e8517d50b6cee90c792d99632f9ea00af77a5c"
  },
  "scripts/verify-river-of-pain-integration.mjs": {
    "previousSha256": "8b13b0dbed0dfc19ba6aaa3edd6968bc6d1f0a06848915455eb18712d369f514",
    "currentSha256": "2b8056cbd62d34c46d66f94594129f04272de1ad2fc3c369dfab9215d45a2e0d"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "749793ef5dbd2ea9b5926158f0a7e72f45dc73a1eb6a32e6ca9cd86101420dd1",
    "currentSha256": "dc4932a67cd2b4e72761fa3f3e04ac9fb25be6db49d3784a13a1378a1e523edb"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "4df9bebcf8fc3e05fa0078173865687f503874267000981fb359b666cbcebde7",
    "currentSha256": "4bb01644cd66ef56757cf230a8b03fc69fe137bd8c69cffd9153426331f6adf5"
  },
  "scripts/verify-weapon-arsenal-v188.mjs": {
    "previousSha256": "2f5f2757311a9ba8253c9c7b6b58f58197ae0e7887e179716d0b7a3a697efa41",
    "currentSha256": "91125edc354edd35cdf5f37eca098d8a2d3d017d50fda6b9f58e64063a5a690b"
  },
  "scripts/verify-xeno-trials-pilot-sequences-v197.mjs": {
    "previousSha256": "091fd88744310d207f657e2d87308ec6b48df916e2c1513ba8bdb697525781bd",
    "currentSha256": "b5bb7ecff86273ccb3a9ad3d8e25f0e1c14e8ccf2c4b6808304d88fbb69f51a6"
  },
  "specs/014-arsenal/spec.md": {
    "previousSha256": "e3a8479d915274e084fe0556c817979f4cc42953a2c63e592a7ecae46697e5bb",
    "currentSha256": "ba7344119c05c29c5f91f89d7f69cbfa21e5f12cccdfefe3d52a2d83e4360f77"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "1b23f8539ff871c458c4e6c6214644e7f97e448153af89972417dcaf872b1eda",
    "currentSha256": "6d1919c5fa7fb1d46b6e297ebe4f911f7924f4227714439021b8629927b0058e"
  },
  "src/game-production-runtime.js": {
    "previousSha256": "1df09c7e94f021c90411f017ca86a6cfeb7b77b90dabde0db8a52980c6d2d195",
    "currentSha256": "3881eaa5127ebe4c077fce65f053a07504a3dd09a10d1db6e53a4d45f8943aec"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "2e1b7d0a148e674097b2a069316fe92ffea916161b863b4cde9f850d65f343b0",
    "currentSha256": "642e80f2ab72e449f06c535b436942c483e9c20ad849748c399337b8ea4c7213"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "d49d9a4f94d89a0e1ca548acd5114e5086199c5f0cb5cfdb865cf329a548f4dc",
    "currentSha256": "546077ef38199893fabe815eccbec960b109c3cdebe0cb30e6abe8a41930f445"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "d5db36bdd4b79a4712d9c186e3126aa7081e6f857b91b52f0c032451a9246be8",
    "currentSha256": "c1b902b45c3fce3401c23324eede911b58f5fb03f5d05b22599da2c88eac6251"
  },
  "src/player-locomotion-rig-v129.js": {
    "previousSha256": "38116925dd81dae5867d2951c50d90153c80ac21551093ac3d5e5e054922a8c1",
    "currentSha256": "bcf7ba7b70322c996d7a2f3c5a41db3729444af50a6571ebc1ecf1ed85f4e38d"
  },
  "src/player-modular-rig-v126.js": {
    "previousSha256": "4c53873863c9234a12aa58659cf96b39552e0ebed5994f83651c396ef355dfaf",
    "currentSha256": "b7f00c192523af09efba457c7a7d624de00123d420b0fcee5597bb43827e07ff"
  },
  "src/tactical-reload-v77.js": {
    "previousSha256": "f792032340ea32b017d3ffcfa935a4cd7fd1ec5eab277902e6c873aa49bb6dc3",
    "currentSha256": "ba508788454cf263c8d4098840d566c85db5b6b8b87b49b3ba47c9b3b967f9d9"
  },
  "src/weapon-arsenal-runtime-v188.js": {
    "previousSha256": "f7656eceecf43ac88730dacbcdcf1995d50a9830a332d757535651c0241c4bc9",
    "currentSha256": "65b287ba63c68e823a46a5702017215bf959266be60a2107861eb1c53cb7cb9e"
  },
  "sw.js": {
    "previousSha256": "e260ece2eb3a65533ce336d9f4ea6478a0e6014f8924739727198ed7e6d13001",
    "currentSha256": "0aa4d9749bcae8ab02f2165fd8f8a5d7f447d169f5338d28394c0f4c196c6638"
  }
});
Object.values(BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203).forEach(Object.freeze);
export function reviewedBiblesContinuationPass4Digest20261203(path, endpoint) {
  return reviewedBiblesContinuationPass5Digest20261203(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203,
      'Broken third-pass-to-bibles-pass-4 source chain: '));
}
export function verifyBiblesContinuationPass4_20261203(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203, ownPath));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    const previous = BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (previous) assert.equal(receipt.previousSha256, previous.currentSha256,
      'Pass 4 must preserve the exact published endpoint: ' + path);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationPass4Digest20261203(path, receipt.previousSha256),
      'Unreviewed bibles pass 4 source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION PASS 4 RECEIPTS 20261203

// BEGIN BIBLES CONTINUATION PASS 5 RECEIPTS 20261203
// Exact descendants of the published fourth pass. The four historical tables
// remain immutable; this link transfers neither execution nor 1:1 approval.
export const BIBLES_CONTINUATION_PASS5_BASELINE_20261203 = 'ad140b3aad99bdf37313a1e7b2d94d4b2c504cb6';
export const BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203 = Object.freeze({
  ".github/workflows/full-release-v143.yml": {
    "previousSha256": "16ef2b6b1b1b1c5268b278ccfc703cb7316b09fe2089a9820c5e3f96aa81982b",
    "currentSha256": "1c0bf66495624bdbe6011d2f4d5a0966c84f3a3d9fa6134023986f6284eb3c37"
  },
  ".github/workflows/non-forge-regression-v163.yml": {
    "previousSha256": "3db6cc53887a07224afacb2a0e15df9889d4bd09319d2cf3b2ff91767463e518",
    "currentSha256": "932b9dec917a1cf6135bf9ea643a808e9f05cc12469957fe2ffd3b372698d871"
  },
  "dlc/covenant/index.html": {
    "previousSha256": "2e9251acc715cc69153375a90aa1ffd3760366b28d9fc51fe0cd6993cc3c1fc3",
    "currentSha256": "db27782ba41ff975e3ad9f68f010115071010aa37d8fb9ed65d59502a0cf551b"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "ab18bf4b597d38b479c7af8eba3f71bae27e78a08d08f69b9fea2e6a6e980a2d",
    "currentSha256": "4cc6e525434da906af77beaafda3cac3b74f6ffe06ae0e9ae765991024fda41b"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "d17b6d4c73f64382bd71cf7ccb0d0d563bf36b2c9afd14fd2cdb1530360d0a40",
    "currentSha256": "2b009e56cb845506959c5032b823234d100edbac8a88c974848be3da777b459a"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "740aa2d13e36cb3f4a97a460daad23b2990277e96e2070f295cb7fc557c25251",
    "currentSha256": "cad66927f749d859af740182505e1ce3c162f2e7ab15bb66c1d6e7b547daf15c"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "4086a4065071f92d6ec3e8ba890cbf32414f7d6d194e8847b3617df13b404694",
    "currentSha256": "042b14d08ba97c4c30c669f4706730c59df6087b2e10e3567e264dab1108dd2d"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "bf0c087b2202f1303089eaa49a82731ee3db5bd52bfdb6cf549955b82ee29a69",
    "currentSha256": "2f9f4f7acf37051e2ce00c1cff6a6e51fcac8d06cacad6a5051df19e697487bb"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": {
    "previousSha256": "c5d458312c0a8005413caf93dc78397a1121a02d4c21db1ad476e6790346d28c",
    "currentSha256": "0377e7763f831d97e3fcd29a8c11695ca65c8d21e4d7a925dd1d857c227efd4d"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "88576ca6ab41b2ac427c171049374f987f25d701b1c6fffa25c5b7197c6e2e13",
    "currentSha256": "6fe366b2b21f04b49a8642c935ba2ad10e950de45ec109d53b28fb19838d3158"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "35d88ec53a5f655148966d81b3b7eb99708c975c92da3579f26a36e973f25253",
    "currentSha256": "1c84d255c3e7278b2a2d9f6b875147c32f529e2ea88305a1d0e86dc352955aad"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "1f91d3ffdf331ad961360a8026d420d9b74b758a9cfc9958b3bc2a676d86fdce",
    "currentSha256": "3ee9e3ffdcc1975801cf812a3f6606d19a4d00b6da106ad5b14d4405ba8a9a5e"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": {
    "previousSha256": "a2e35ee14300f39ba6cfd5fd50fe5d1441bd28ec2408675f0e7abd84095f4d03",
    "currentSha256": "30402c5e4af0e8038824db574a15e4591c3d8533969910567e0e0311098a7579"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": {
    "previousSha256": "86a0f2817f0df3ac9ea0146ebbb8255f533b2763ad2a173c75caa798c4cbd0f9",
    "currentSha256": "bc94b20c0213bcd9892fe8b2c1f7e576cbfebdb6b61f9721b5f4f7197350e213"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "49eb73d84034cdbc543f3531a0ea65d64ce16b0f82f098e266afb7fe0b51c480",
    "currentSha256": "98e18ae29755bacee0ccbcae059a878a6250958121132f3c8875284a3fafcdf5"
  },
  "docs/development/ARSENAL_COMPLETION_V188.md": {
    "previousSha256": "5dfa7611653fb99c1bbccbe69acfc3e0fa5f1bcbe3044262237e64024652bb7d",
    "currentSha256": "6b5b128e87242cdf83dd646417c6f120669be52a0b7edd2dd4a610e233b40259"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "e3b7c3c5d2d5449888baa36554937772b7fcf7cc0f63bc93936870f485acc42b",
    "currentSha256": "3ecefe32b59bc8a1df795f5cf54eaed8aa034d6d79c307784e66c71b8d3d4a5c"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "8f802d6d6bda38390db535ef58d2e52d43b5734a3d0db4cd909c6c272a83c9c5",
    "currentSha256": "eed9a11f382855f17d6ecf0cfdec919472ca4a5f2b2783d329c1bbf78a96cbf7"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "0448dee54811724f6a6d6df58716d2d4d54dd7dc07c13e7a5cbac6106143f6a8",
    "currentSha256": "268f424f79ef4582978b51f3e960035b9776a249ab9aa1aa2b1c17799df7e5eb"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "8f168a08ce572226a6f9564b3e1947fae48dfc5acb7ac142aaa853b6897890d0",
    "currentSha256": "7c68cda2fed60156691ff10036e0612407503e31bed6d2bc9df5f185fc23a700"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "fda722d565a96383ed45c91056a7932318a9351842caf74013e51defc9419f82",
    "currentSha256": "47d9a1ae31fba5bf7215c1f32dd6a9b49eeb8ec0ac9b189f7ef5f68eb085dc68"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "345b3fe496597b1ecab5c07efdd4d28c288373df1bd5aa19dbb6715c77d4b231",
    "currentSha256": "1165790bf92f9cd1e810b86f7d4791456dc00b8e27aae838dbe2e5fb6fb44784"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "f23b46baf013138a6443c5490c644f9414d19828641077f8a8df4bee2cde0d7d",
    "currentSha256": "a76231340ec9c418f3389ee2c1cac03d81e19ff711c8759c130737396c299ad5"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "534b211f714398afa678f9858354881e710d462a3509537fba4629b4cc22e3b0",
    "currentSha256": "2f5613300fb7dc180dd943a728a42fad8ad5b5014b8f3f2a01fa2388c0e79ac5"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "da2f102e50ee9840fa8ca8d7a088e0dc5961d10bd5c9b0b683786c63f5a87694",
    "currentSha256": "b21ccb02a4e42c8143acabd8f5f047411a6b5eaca9e5e58119a980b7c565303d"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "341a949441baa03a0ab4da200927bd7db6ebf64ff6aaa0a259eb1b58d645aea7",
    "currentSha256": "b2609f44372b9bc516b734bbde40f84b174b5dedcb4fca9b4f5f8a4ffb849a5d"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "bcb3fcb0808d09f375fb3640ee7b5e469247090fa25ade24cd308fe61a206a3b",
    "currentSha256": "7a028abddad7972a8255a9b74f67d9b1065305349b4afbf0f094290ee5cd84d9"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "0ad834a7473c1b0483cf69f620b8b989a83da5bb699c831bd36840113705b8b6",
    "currentSha256": "d346fc0fc7974bd4ddb2529a4f4124181d13fede296e54c025cacd59d839b0f0"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "59a0a92f43cc5b2ff1ab5ccd963b33d492bde278f3e997440bb42882f2b13140",
    "currentSha256": "5e1ea452295e2f27327f2821bc5fff258ebc18c17d814f74508833365eeba916"
  },
  "package.json": {
    "previousSha256": "876f9196b2e2ce5cc5b65d42c89d863edab55c21d0fc62b54c93d05f2365fa68",
    "currentSha256": "70209df8d461d4f07dfafd298485fe06f1e46d4a640e9416e4e79c41202e97e7"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "3345bf4399fecc58f2281897c015437e60192584b064ceda2d0ef2de170b7d18",
    "currentSha256": "18b984ef1e36b6d5904678d9d187c3e84861f81f35dd96dca8bfc5021000792f"
  },
  "scripts/build-covenant-bible-v019.py": {
    "previousSha256": "e9abc35caee01751ad1dfefe3261b2c8e2f4c788be1c9a50b2246b27f18a7445",
    "currentSha256": "d71cd05dd8ace2f65aba93e176880ead3ba32c96fa596e7f4a9b6425ef4fc2e2"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "7749883b8ecb3c364d16a2e76800485c7e1183c8fc905dc5b27ff6e1040537c4",
    "currentSha256": "d66294e0a7939d0735ce8a402e89e4115803790cec346a0e7fc9b3eba2c27c71"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "d369058cceb928f307096ad390306a2140eae7a333b34a3cb2fdf6135b11e1ab",
    "currentSha256": "c5c23501ef3dbf1d56eb6bc16cfe8fb439b2a72d6493765345d600b438b02d2e"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "0454ab150cb0b56570a5e3d9aaac4d0e10ba7ec029b75148ad6338a6c8cdfead",
    "currentSha256": "fcc84397d5cfeb009096ad8c45e864fa85126a40f09c601a7579a3970fc81967"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "fa269f60e02c0d66c974d652ed5e6d63499d084f297e850812576cf15027eb85",
    "currentSha256": "c88ed33d731a624afa5dc41ce896884034006121d97341a2faf6043bc0fdefc1"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "c49869ee05de7bf47a18e7a4d63093d187577c4249cc34da53b3feccd81286f1",
    "currentSha256": "92bee8ff1ce73ebb4c0f443543cf515cb693c64bce37eb241ade072b6cdcee6d"
  },
  "scripts/qa-aliens1986-defeats-v127.mjs": {
    "previousSha256": "9e4234fc33c7266955dbe6e4ff4124e180b508b5909b6abe02018839b86440b9",
    "currentSha256": "278721441a4011d4b2d19753cdb3acb981f473e0030a9fecbc859820830533b5"
  },
  "scripts/qa-aliens1986-states-v124.mjs": {
    "previousSha256": "446c125b6a718af068ddb2eeaaabb8cd870357f328abf715c9cb0f0c9ade7cc5",
    "currentSha256": "0ae86c3ffa79907d8e55c846ce6c07ad53ff379948ed2a818225fb7a350e29be"
  },
  "scripts/qa-covenant-v011.py": {
    "previousSha256": "9621890e73a49d5d6648a2db39d646a508bb1bbf4eb3fc44b21877c686afe683",
    "currentSha256": "d78f6c3fef4aa6843237949424472de695fbad3c28c661486326440c4789d2c3"
  },
  "scripts/qa-xeno-trials-v145.py": {
    "previousSha256": "75fbe3ce97bc60e9622e7529aff834447237a55669aad21f5d697caaeb2af975",
    "currentSha256": "7192353a58d3502b5dbe7de6b47fb6ee5547a5a0cb627b043b8cfb11012c003c"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "705578c103f6652eb238285ee3d6a34c3a578ebdc3c9b0c3550b704950d703c1",
    "currentSha256": "76233c42c8b1a6d443f166f1f7fc385749d52b36ca630977760930ab496f1722"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "753eb197fdf0181959b57e93b9a91cc9ba218f477a34210b0db869c40c037f37",
    "currentSha256": "6454e23f2287c202d978bc608564c0abbb152c8cfc629d7a76221b9033da67d7"
  },
  "scripts/verify-aliens1986-dlc-integration.mjs": {
    "previousSha256": "e05e89fed5afb2d22aff0c18993ba14b90d2bffb6443199fd1c26dd7a14822ab",
    "currentSha256": "f756d6b38c30e3fe56372926c77fda1523e8473ff4ed529672c8c17b8e53b40f"
  },
  "scripts/verify-aliens1986-raster-defeats-v127.mjs": {
    "previousSha256": "ed331689a8f70adacb546b1d96845f0d8ae0db17c54d9de83aa1577a8ed8b4ae",
    "currentSha256": "311140e541bf767d1000578c1fb2936ef822fba39dc210b6d5611a5bd27b434d"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "8c15322aaf489f3df56948696b38feaaea62f4581900d00eab0a879404e32429",
    "currentSha256": "63551a37dd41b652d027d277a3981be7758473ca443f5f2212d20dbb043bdff4"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "3302d338b443ace77c4840b2ee5328173e217a13d5946f43c4dd31f34508e27c",
    "currentSha256": "750f48b608868b32a1be0b07affa3f78ba39e1241316b077da471a50f43be63c"
  },
  "scripts/verify-bibles-continuation-pass4-20261203.mjs": {
    "previousSha256": "cd16cbf436048fb350ffc0eec1a488a035bd0776286be596ab008c0b46d36a47",
    "currentSha256": "9f335caff70f473a729adeae3e72f40029bdd0210a0bfa2c1d45593c02e01670"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "95b1777cf2a78f3e325f2516a23615d3a8f5523193535064752eca7e5edecf54",
    "currentSha256": "17f6f9b18388f81dbd2c3c0e47b48854bb84bff780e7edc66959182c1ba6723c"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "e40df7f6d962a7708cd176e9b07b24b8a7b0e507e68e503b0911779ab075bde6",
    "currentSha256": "acea60085251f5b82f008e4f49e4faa8a1343618823d8d7b3adfcab4b7ea1965"
  },
  "scripts/verify-native-qa-resources-v187.mjs": {
    "previousSha256": "f973ff0874cf3342154645ca79c1ea791af37c317c74a2229fa2404346f123d2",
    "currentSha256": "3d548693c1256d6768186d6f578fba9e8c2fac78211184dda9743b2216217aa9"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "85ac9aa975bcf6a285641998823a4cffbd535af7bc46e2dc7d584ea3d1f17ed4",
    "currentSha256": "410407e73b69e24845e497dded5a4c6a49065837360ec8a33720e0590f3f0d2e"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "0bc81403b2379491285cd1cfa79a19d988275c08f70533f6d49adf7ce0fd68c9",
    "currentSha256": "4867369d4114f457ed8502b438a535c32e75d917c7756038e5cd04411d2060a8"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "63e8dd2f5ba1ab4d47a9d0e7f54c15b265db0b726dd093da8d7b03adc1671d0e",
    "currentSha256": "4d7ce6a024972021098d4f86c528802d4d11d7e470148e873652aaebb8a46026"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "86d22071003311c7a0e73a81ab6047930adb9a9215398c292bc680faba948cde",
    "currentSha256": "f9817c40c59d23a0181808bb4ec80de66640455bc6e5ad4dd07a42024495dbb5"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "4176d4a933a49584332728e511a831c138b0029dd390a3acf1111a4e961c69fa",
    "currentSha256": "775ca632aa666fd806f335af14d5365882aaf65f1d4c41b98f20d375e7f6c563"
  },
  "scripts/verify-river-of-pain-integration.mjs": {
    "previousSha256": "2b8056cbd62d34c46d66f94594129f04272de1ad2fc3c369dfab9215d45a2e0d",
    "currentSha256": "9240c2830b4c31eaabffe94dabd3b235e99eaa2ac909ebef7743b33bd2c5e5d1"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "dc4932a67cd2b4e72761fa3f3e04ac9fb25be6db49d3784a13a1378a1e523edb",
    "currentSha256": "5525e5884232b239ee297a5896c3d008480f4ab683dae8fa8d79b56ceaa4f390"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "4bb01644cd66ef56757cf230a8b03fc69fe137bd8c69cffd9153426331f6adf5",
    "currentSha256": "6a411c0388add455e94437ecbaabecc5ef3c4a6810a38fdbd07c4c95a69ae937"
  },
  "scripts/verify-xeno-arbiter-campaign-audit-v190.mjs": {
    "previousSha256": "2a2d2f1801900a773c0c21925080380b29f9a74d95c2bb2f931e6284c09ef3f1",
    "currentSha256": "4ab1b158c208237134cac29d3f1892edd9b94b8ff467f68bd8d1082edaf30589"
  },
  "scripts/verify-xeno-arbiter-protocols-audit-v191.mjs": {
    "previousSha256": "780af992f2222106c0867c7c7f974a1e2d6695ddd053a16f622d6a971abee206",
    "currentSha256": "d5175fef92c81e7908d22c4cdab675950ae53ee81e19cb14aa850d08c11d651d"
  },
  "scripts/verify-xeno-franchise-stages-audit-v192.mjs": {
    "previousSha256": "b56aa0d9094f588afad6d52a5ee0f582f6e23ecbc2bf44551d3581871a98ba3e",
    "currentSha256": "256f59386cc7e3639b137875a077e2f7863cc5d8aeab141bd294d52dfc2f7a10"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "6d1919c5fa7fb1d46b6e297ebe4f911f7924f4227714439021b8629927b0058e",
    "currentSha256": "12b3e7b34be29cdbfd84351445abe239113796bd7135af384fb22735c0ea983a"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "642e80f2ab72e449f06c535b436942c483e9c20ad849748c399337b8ea4c7213",
    "currentSha256": "4fffddf8e0f0370788fac0fa22ad632610b3344c24c5dcb8abb6ca3f2d4bfa72"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "546077ef38199893fabe815eccbec960b109c3cdebe0cb30e6abe8a41930f445",
    "currentSha256": "fe5f2b7734442c4dc0f8e432723f71a68f6fc3929ec595733a0ddba2a75f925b"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "c1b902b45c3fce3401c23324eede911b58f5fb03f5d05b22599da2c88eac6251",
    "currentSha256": "968924ad1f5db8c149dcd10914fec5029a0cbd9c7029608057feaf53650de28c"
  },
  "src/player-modular-rig-v126.js": {
    "previousSha256": "b7f00c192523af09efba457c7a7d624de00123d420b0fcee5597bb43827e07ff",
    "currentSha256": "9e7c825991e6bdc501f7422b658f6c4c31e619f2efbabe5607690b8d4f4605c5"
  },
  "src/story-cinematics-v188.js": {
    "previousSha256": "b87bc385e4b90059ae8b27851ed8ab6468118cbe9cb427f72b6ee34a5b60386d",
    "currentSha256": "21f2e079b8a74b187f7f2b62771595e090de0654237c4022a29ed8767d5d6f55"
  },
  "src/voyage-cinematics-v188.js": {
    "previousSha256": "df49634fd584c2ad1051c9f360d084f03c04b517ad520014bb20fc1aa7813e8d",
    "currentSha256": "591eedcbedf870f47c7a7e37db6263b2a5f4ed32bf550d6b572a1c67d2a47693"
  },
  "sw.js": {
    "previousSha256": "0aa4d9749bcae8ab02f2165fd8f8a5d7f447d169f5338d28394c0f4c196c6638",
    "currentSha256": "006386dbb7030ddacc044cdbe79c141a645f51a1776a9da75035a030062b227b"
  }
});
Object.values(BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203).forEach(Object.freeze);
export function reviewedBiblesContinuationPass5Digest20261203(path, endpoint) {
  return reviewedBiblesContinuationPass6Digest20261203(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203,
      'Broken fourth-pass-to-bibles-pass-5 source chain: '));
}
export function verifyBiblesContinuationPass5_20261203(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203, ownPath));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    const previous = BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203[path]
      || BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (previous) assert.equal(receipt.previousSha256, previous.currentSha256,
      'Pass 5 must preserve the exact published endpoint: ' + path);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationPass5Digest20261203(path, receipt.previousSha256),
      'Unreviewed bibles pass 5 source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION PASS 5 RECEIPTS 20261203

// BEGIN BIBLES CONTINUATION PASS 6 RECEIPTS 20261203
// Exact descendants of the published fifth pass. The five historical tables
// remain immutable; this link transfers neither execution nor 1:1 approval.
export const BIBLES_CONTINUATION_PASS6_BASELINE_20261203 = '73aab3334cdc56cc72138ec155cc91938c5981ef';
export const BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203 = Object.freeze({
  "dlc/covenant/index.html": {
    "previousSha256": "db27782ba41ff975e3ad9f68f010115071010aa37d8fb9ed65d59502a0cf551b",
    "currentSha256": "f381ea740633fe578ae7b5f3afddc71738c11fd1a7b64eced4353d642caa543f"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "4cc6e525434da906af77beaafda3cac3b74f6ffe06ae0e9ae765991024fda41b",
    "currentSha256": "82fdcc062e1f36738e71819108cc9e985f7d3bb9cac272d6f221d2e21e88de41"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "2b009e56cb845506959c5032b823234d100edbac8a88c974848be3da777b459a",
    "currentSha256": "3837e409dda388d9f8eebbe65d8b72185552379380ff2cd9dcff77cb5e76e09e"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "cad66927f749d859af740182505e1ce3c162f2e7ab15bb66c1d6e7b547daf15c",
    "currentSha256": "2c1c3cc6b3a9e3cc9d6dbc9f1f53f8f9e1fb6eb32dc509404ce19de31d984be9"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "042b14d08ba97c4c30c669f4706730c59df6087b2e10e3567e264dab1108dd2d",
    "currentSha256": "c87c79b13cd20349d5815360facc56686278690aa937334ac6d461798c7318b0"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "2f9f4f7acf37051e2ce00c1cff6a6e51fcac8d06cacad6a5051df19e697487bb",
    "currentSha256": "64d3145cbe535b57691f9908ade20b1cfc598a7eba2190d17f2d39883d537333"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "6fe366b2b21f04b49a8642c935ba2ad10e950de45ec109d53b28fb19838d3158",
    "currentSha256": "1b9a5792cb64b2762633abca0c8f25654314b446c9080eac52943e7d9e79c3b1"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "1c84d255c3e7278b2a2d9f6b875147c32f529e2ea88305a1d0e86dc352955aad",
    "currentSha256": "1f90764dd5acd2244cc35dc4e7446f36e47466d1b64ad4910034833bdbdc86db"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "3ee9e3ffdcc1975801cf812a3f6606d19a4d00b6da106ad5b14d4405ba8a9a5e",
    "currentSha256": "258a3bf7af49bbfe5969ec21ad59319f0b8b2a56c85db3da61a9b1d992dbcdf8"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": {
    "previousSha256": "30402c5e4af0e8038824db574a15e4591c3d8533969910567e0e0311098a7579",
    "currentSha256": "22ea86d386998632a5145cd1f7bbfcc32cc85dc29ab3b2f680178cf286d38530"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": {
    "previousSha256": "bc94b20c0213bcd9892fe8b2c1f7e576cbfebdb6b61f9721b5f4f7197350e213",
    "currentSha256": "9cbbea12cdc8f8d1ec1d60a1ff57df7d9fadf9dfb8da2e01741a3a26832db295"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "98e18ae29755bacee0ccbcae059a878a6250958121132f3c8875284a3fafcdf5",
    "currentSha256": "24a7343e03d6b1dfbff5d70fa2d4a45f007a2aba06c0dc3201a1e056ee86f687"
  },
  "docs/development/ARSENAL_COMPLETION_V188.md": {
    "previousSha256": "6b5b128e87242cdf83dd646417c6f120669be52a0b7edd2dd4a610e233b40259",
    "currentSha256": "db0fb17c54a8e71882f947af809c8f311bb2b0cfe7ddbba41f331ec296144278"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "3ecefe32b59bc8a1df795f5cf54eaed8aa034d6d79c307784e66c71b8d3d4a5c",
    "currentSha256": "2f7cbf6d8cc3f05b2c8d91d5fe8c616b0a005521abf7d7068247f38cd5ba6194"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "eed9a11f382855f17d6ecf0cfdec919472ca4a5f2b2783d329c1bbf78a96cbf7",
    "currentSha256": "07529fbb2071e038e68f9fef9797cdad15ae587bb6eb6f6adfe409425bb61587"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "268f424f79ef4582978b51f3e960035b9776a249ab9aa1aa2b1c17799df7e5eb",
    "currentSha256": "1e539998a70f91eb846cd6dd7fa02bc5cb9644169812aa864467371e19a747f8"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "7c68cda2fed60156691ff10036e0612407503e31bed6d2bc9df5f185fc23a700",
    "currentSha256": "00838afe95cf255d05b1666958ba6d504c30faf9eb5cd0bb154996b91d155cfa"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "47d9a1ae31fba5bf7215c1f32dd6a9b49eeb8ec0ac9b189f7ef5f68eb085dc68",
    "currentSha256": "a726a479ed9c1be782b549b8403b258f627751a175178e3e5fb27d10a9e63604"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "1165790bf92f9cd1e810b86f7d4791456dc00b8e27aae838dbe2e5fb6fb44784",
    "currentSha256": "b9ce507ff0f02cb9d9312abea87eff8b51a0065eef8a47d5e1b6b9cce4ed09c2"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "a76231340ec9c418f3389ee2c1cac03d81e19ff711c8759c130737396c299ad5",
    "currentSha256": "13916723e2db060ae4df8661e2fa4af9bf6ff4c03f7711d208095d45e00de73f"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "2f5613300fb7dc180dd943a728a42fad8ad5b5014b8f3f2a01fa2388c0e79ac5",
    "currentSha256": "f58e347d49d06229ae91ae3deec491492c2f044a0b2847d7806e7b53dfa6ea02"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "b21ccb02a4e42c8143acabd8f5f047411a6b5eaca9e5e58119a980b7c565303d",
    "currentSha256": "a4a020edba39717dfaeaa49ae7b30c4184105b4b321eb6364ebd5fed73d16760"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "b2609f44372b9bc516b734bbde40f84b174b5dedcb4fca9b4f5f8a4ffb849a5d",
    "currentSha256": "f10008c1a3bb221552b0358e7575a679f430b069f0c971988a245a2de5f76ca8"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "7a028abddad7972a8255a9b74f67d9b1065305349b4afbf0f094290ee5cd84d9",
    "currentSha256": "cde4a571b40043ab33620d9b146496111b9d46ce71a7de8da4ff8798c49cd8b0"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "d346fc0fc7974bd4ddb2529a4f4124181d13fede296e54c025cacd59d839b0f0",
    "currentSha256": "209a2cbc87a5dcc5c0fc3459c7a800b67c34e2e71bfbcb83488b2bb8d1a7be59"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "5e1ea452295e2f27327f2821bc5fff258ebc18c17d814f74508833365eeba916",
    "currentSha256": "a6360f2c6d24cd813d77e9baf083e6d054f2c9f4d283312704d8e9a54c3e555b"
  },
  "package.json": {
    "previousSha256": "70209df8d461d4f07dfafd298485fe06f1e46d4a640e9416e4e79c41202e97e7",
    "currentSha256": "a43492e5a6eaaa8bca771411b653646d055beb368df2a0b9d9db4ef7f825a31a"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "18b984ef1e36b6d5904678d9d187c3e84861f81f35dd96dca8bfc5021000792f",
    "currentSha256": "fe681e7cfbc82271b8e60879e54e050b2164f9c2cbb7251f78460c1f201bb77b"
  },
  "scripts/build-covenant-bible-v019.py": {
    "previousSha256": "d71cd05dd8ace2f65aba93e176880ead3ba32c96fa596e7f4a9b6425ef4fc2e2",
    "currentSha256": "9fc61260d1ac0d989187d2aac2c08ebeb4fd77678e117fed5f4770eba58f6e0a"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "d66294e0a7939d0735ce8a402e89e4115803790cec346a0e7fc9b3eba2c27c71",
    "currentSha256": "d5c24b1582b427f2fa8f80a050838affa08eb5d182211419e071f2a3c57e86c9"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "c5c23501ef3dbf1d56eb6bc16cfe8fb439b2a72d6493765345d600b438b02d2e",
    "currentSha256": "176a1aa57ffd7c42eb785afa9ba5f71439704fa2242a806b0c589bdf0bf7cd4d"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "fcc84397d5cfeb009096ad8c45e864fa85126a40f09c601a7579a3970fc81967",
    "currentSha256": "f60e8c00cf948be74215b6457fce352218704f4296f63768695c6fa4356cdde4"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "c88ed33d731a624afa5dc41ce896884034006121d97341a2faf6043bc0fdefc1",
    "currentSha256": "b289a7dc0a48c332ca76fac1afd52b3573d7e98e06f1d89faf252f00d381d969"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "92bee8ff1ce73ebb4c0f443543cf515cb693c64bce37eb241ade072b6cdcee6d",
    "currentSha256": "bf2aea6bbccfd5a05867a4298e453d488eb239ba994a5232aa8519fa1bb3b5ef"
  },
  "scripts/qa-aliens1986-field-equipment-v128.mjs": {
    "previousSha256": "508020a9490cbac944cf64089c6dc2f7016a7cf65f30873da36c754580d8d246",
    "currentSha256": "8a7c63fd60a06e1af56e089dd0ef1314075acceb20d4a96dab743ddd39ce7afa"
  },
  "scripts/qa-covenant-v011.py": {
    "previousSha256": "d78f6c3fef4aa6843237949424472de695fbad3c28c661486326440c4789d2c3",
    "currentSha256": "cdda27fba0452310fcfcbff77da33c186e687a3e3ccade5bcc0cb174f08eba82"
  },
  "scripts/qa-dlc-avp-2004.mjs": {
    "previousSha256": "763fb2f3736784fa8fc32457c0edd32be0a7201d8b4ad0a5d50d31908b392785",
    "currentSha256": "901213b97600b6b202354db8a2a65c17bd4ea9ee3724bceb2ed74df275beb316"
  },
  "scripts/qa-player-browser-v124.mjs": {
    "previousSha256": "8f2bcf5944a269d966d1090c2d76e249b046289d0833832ecd1775517840d3d6",
    "currentSha256": "7af2d0b37cd51a83d05782ab9d9c071826dd880720e3d5519c61eacde7969338"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "76233c42c8b1a6d443f166f1f7fc385749d52b36ca630977760930ab496f1722",
    "currentSha256": "44821e63938f5a659b8fa757af667ad1235cfc57bc6ec58b630b9e56b218398c"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "6454e23f2287c202d978bc608564c0abbb152c8cfc629d7a76221b9033da67d7",
    "currentSha256": "36e5f9fe61842fa93fcd7e5e695fdce02f9a23392e7b61f6e75e41d54b1fd042"
  },
  "scripts/verify-aliens1986-dlc-integration.mjs": {
    "previousSha256": "f756d6b38c30e3fe56372926c77fda1523e8473ff4ed529672c8c17b8e53b40f",
    "currentSha256": "ed7ec07eb8fdf3d0f883cc2f47d4efa215b3cf6fe4d08ecf03e898c43c9133e3"
  },
  "scripts/verify-aliens1986-field-equipment-v128.mjs": {
    "previousSha256": "1b16871015081fe4f1aaf004df05fe1ee5143195362aa5d1fd73ccc205fb20c4",
    "currentSha256": "a390fdc84ae69992c4231190069771fad01ee73d6cede33100292957c32a7d81"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "63551a37dd41b652d027d277a3981be7758473ca443f5f2212d20dbb043bdff4",
    "currentSha256": "3a96d4fef28df334e6681126b5d5161002e6a1a29a98ac871533478015feefed"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "750f48b608868b32a1be0b07affa3f78ba39e1241316b077da471a50f43be63c",
    "currentSha256": "bee6c213b80091cdbf03bc8e38a9cfbf3cd7f175db08256b6c042a718c1e5ae3"
  },
  "scripts/verify-bibles-continuation-pass5-20261203.mjs": {
    "previousSha256": "dae1ed3ed7b13fc7fc8193b80d0dc9fe0d91ac8f0093bb8fa222d9d33936c78c",
    "currentSha256": "9fa97376b2dd1563a4be9d66de493263f56177d3c1b7fe88664233d6871f3211"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "17f6f9b18388f81dbd2c3c0e47b48854bb84bff780e7edc66959182c1ba6723c",
    "currentSha256": "dd741b0e3ca0836390a3d81a92a655b69e45a248d74db3bc1fc2640e32c4a745"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "acea60085251f5b82f008e4f49e4faa8a1343618823d8d7b3adfcab4b7ea1965",
    "currentSha256": "96cc6b99e179665fd3f39de19fd62c30092870c124a40da3d9282ea1a56ae9a2"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "410407e73b69e24845e497dded5a4c6a49065837360ec8a33720e0590f3f0d2e",
    "currentSha256": "4efdba2824f1094ab4a91383418e3ab3572b672bd147b6918d977e9b5cf58f83"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "4867369d4114f457ed8502b438a535c32e75d917c7756038e5cd04411d2060a8",
    "currentSha256": "1dbc4670ef796f216bd3bcdc9c9070c25193d30b85273d9a076ddeb63bf808a2"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "4d7ce6a024972021098d4f86c528802d4d11d7e470148e873652aaebb8a46026",
    "currentSha256": "8582f3268d48516310455d9c0385a5a2acbbdee32237ca6e5349de86a47e6d1f"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "f9817c40c59d23a0181808bb4ec80de66640455bc6e5ad4dd07a42024495dbb5",
    "currentSha256": "10bc758b5a5297119c2de56d4e789b367d3937b32a1f96f9d7567ddcdc219711"
  },
  "scripts/verify-player-qa-observation-v150.mjs": {
    "previousSha256": "206b45ab03c63392be1fe32d7fd566677b674d37246b7d9fb8741375a483320c",
    "currentSha256": "08e477e77765298df8be5f37edf226d66a0b824442c948dadac5b62462f3c3f1"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "775ca632aa666fd806f335af14d5365882aaf65f1d4c41b98f20d375e7f6c563",
    "currentSha256": "108c2d3e2b61a775e30b7f486d360c4bd4d1222f07e00791be470264b04dc038"
  },
  "scripts/verify-river-of-pain-integration.mjs": {
    "previousSha256": "9240c2830b4c31eaabffe94dabd3b235e99eaa2ac909ebef7743b33bd2c5e5d1",
    "currentSha256": "df579661e11b2155961284b52e69041e3d1f017d72ae5fe6ba081699f2358b4b"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "5525e5884232b239ee297a5896c3d008480f4ab683dae8fa8d79b56ceaa4f390",
    "currentSha256": "fb6878f3c0c91e5cc99adf2e0a27bc9efb92fa59dcdf90a312962903bdb8bd46"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "6a411c0388add455e94437ecbaabecc5ef3c4a6810a38fdbd07c4c95a69ae937",
    "currentSha256": "7bb78594edc6306a7f9fd6e75a79734afbfd9abdd134717f08d7aff18cdf7ad1"
  },
  "scripts/verify-voyage-art-v190.mjs": {
    "previousSha256": "5e0d477ec9b78d6a1daa584bcf7687824e15e973a2d90538bfd44bb9ced33f80",
    "currentSha256": "5daddb9edc5c24939a3e6e8edf64ae45352a5488bb4ecc3eac2f6cb55d90b1f7"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "12b3e7b34be29cdbfd84351445abe239113796bd7135af384fb22735c0ea983a",
    "currentSha256": "f4b2b77d35fe5a247fe29f4234039f58cad0dab9826e1c6eb7600bf3d0690d24"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "4fffddf8e0f0370788fac0fa22ad632610b3344c24c5dcb8abb6ca3f2d4bfa72",
    "currentSha256": "ff5dd076341b566d213a267af2c71bf8e75ea7265463a7e2d0554c92e7a14332"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "fe5f2b7734442c4dc0f8e432723f71a68f6fc3929ec595733a0ddba2a75f925b",
    "currentSha256": "5f78d9b7615804eb6355ee6add7a86f037dfa96febff06df7c0e5720386d0947"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "968924ad1f5db8c149dcd10914fec5029a0cbd9c7029608057feaf53650de28c",
    "currentSha256": "7e8877981e12a590cfb15440d43ed4e7c4bcafb97dd96359e2bfc16884fb17ec"
  },
  "src/player-modular-rig-v126.js": {
    "previousSha256": "9e7c825991e6bdc501f7422b658f6c4c31e619f2efbabe5607690b8d4f4605c5",
    "currentSha256": "b4a7df2b6bcb8f81010faea3db2e9cfc3e779deae3aeffe8a6be5ea5978b7a5f"
  },
  "src/voyage-art-v190.js": {
    "previousSha256": "d8109e58d8c1a383b1f43d797812a27d9fa7b83b6dd764ceebb1242da9f08eba",
    "currentSha256": "a7668829f6a984fc0a69bdc7c67613e87b9f83ea4fd6d33551499f7348c5850b"
  },
  "src/voyage-cinematics-v188.js": {
    "previousSha256": "591eedcbedf870f47c7a7e37db6263b2a5f4ed32bf550d6b572a1c67d2a47693",
    "currentSha256": "6dabde82e117d01152befe00314c27e3b4d0f4901d70986bff0dc3ba987e115c"
  },
  "sw.js": {
    "previousSha256": "006386dbb7030ddacc044cdbe79c141a645f51a1776a9da75035a030062b227b",
    "currentSha256": "77d85f5523e8be6ac802b2f18499b07e257d175ae8347c73822cde5c68593c86"
  }
});
Object.values(BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203).forEach(Object.freeze);
export function reviewedBiblesContinuationPass6Digest20261203(path, endpoint) {
  return reviewedBiblesContinuationPass7Digest20261203(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203,
      'Broken fifth-pass-to-bibles-pass-6 source chain: '));
}
export function verifyBiblesContinuationPass6_20261203(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203, ownPath));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    const previous = BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203[path]
      || BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203[path]
      || BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (previous) assert.equal(receipt.previousSha256, previous.currentSha256,
      'Pass 6 must preserve the exact published endpoint: ' + path);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationPass6Digest20261203(path, receipt.previousSha256),
      'Unreviewed bibles pass 6 source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION PASS 6 RECEIPTS 20261203

// BEGIN BIBLES CONTINUATION PASS 7 RECEIPTS 20261203
// Exact descendants of the published sixth pass. The six historical tables
// remain immutable; this link transfers neither execution nor 1:1 approval.
export const BIBLES_CONTINUATION_PASS7_BASELINE_20261203 = 'a2066f8015412aee1cf33b98c02e26e300399d1c';
export const BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203 = Object.freeze({
  "dlc/covenant/index.html": {
    "previousSha256": "f381ea740633fe578ae7b5f3afddc71738c11fd1a7b64eced4353d642caa543f",
    "currentSha256": "dcaa4e30fb2ec52e6320d3fbd6a715443dc0196349d7937780b22d3d4c0d9273"
  },
  "dlc/covenant/sprites-v011.json": {
    "previousSha256": "82fdcc062e1f36738e71819108cc9e985f7d3bb9cac272d6f221d2e21e88de41",
    "currentSha256": "e06d710e4fce1853ca61c14b8f6d495adb9d9df2a0de398211a62da56f76a99d"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": {
    "previousSha256": "3837e409dda388d9f8eebbe65d8b72185552379380ff2cd9dcff77cb5e76e09e",
    "currentSha256": "1b66f93b812a38473d82be2555645b2ec99a18a38dc5b723fe60c8da7ce42de9"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": {
    "previousSha256": "2c1c3cc6b3a9e3cc9d6dbc9f1f53f8f9e1fb6eb32dc509404ce19de31d984be9",
    "currentSha256": "06683a82cbfd031c5b4d80ac191153a9922ef84f4abafb5e1b73cdb60a9ff4db"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": {
    "previousSha256": "c87c79b13cd20349d5815360facc56686278690aa937334ac6d461798c7318b0",
    "currentSha256": "1b522424fb362b4b6a1de002b4ce3d444f2ceddb663cdbcbe4f6baf637f7dcdd"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": {
    "previousSha256": "64d3145cbe535b57691f9908ade20b1cfc598a7eba2190d17f2d39883d537333",
    "currentSha256": "b32dbea98117d206dcd27ec08a52931a36a05c02498c7ab41a14b992abac9396"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": {
    "previousSha256": "0377e7763f831d97e3fcd29a8c11695ca65c8d21e4d7a925dd1d857c227efd4d",
    "currentSha256": "e7b298701aa38f562de1883dddd756b86c0bc296cc657c0ee68682d8b8caa0d9"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": {
    "previousSha256": "1b9a5792cb64b2762633abca0c8f25654314b446c9080eac52943e7d9e79c3b1",
    "currentSha256": "c26168ee2c48c56fc04eeb2c3f33530d4e06e9f193a3f5194bda0f8063eb8d89"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": {
    "previousSha256": "1f90764dd5acd2244cc35dc4e7446f36e47466d1b64ad4910034833bdbdc86db",
    "currentSha256": "ec2b748cdbf13e3fbee8538c181bdb414ab13ce208158fba946c99f7b324ff14"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": {
    "previousSha256": "258a3bf7af49bbfe5969ec21ad59319f0b8b2a56c85db3da61a9b1d992dbcdf8",
    "currentSha256": "894a846e769d0b71e41b96bc8165bba899b305a94ea405a986cb15d1bc786ded"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": {
    "previousSha256": "9cbbea12cdc8f8d1ec1d60a1ff57df7d9fadf9dfb8da2e01741a3a26832db295",
    "currentSha256": "e556463eb8912c3c8a065250c94d9d81583945e9837a82c194244ea50c94c6f6"
  },
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": {
    "previousSha256": "24a7343e03d6b1dfbff5d70fa2d4a45f007a2aba06c0dc3201a1e056ee86f687",
    "currentSha256": "232e26ca7e4d7449f399b83c43f19f9607371c572857c45dfe2da74e75a6b3b8"
  },
  "docs/development/ARSENAL_COMPLETION_V188.md": {
    "previousSha256": "db0fb17c54a8e71882f947af809c8f311bb2b0cfe7ddbba41f331ec296144278",
    "currentSha256": "b101ac8b07a6447eab1d4949047a9cd44ed87dd383d6f46af01e1f22f624eee5"
  },
  "docs/development/RIVER_OF_PAIN_SPRITE_INVENTORY.md": {
    "previousSha256": "e17fb3ea9b2a51b44524cd00edd213a99249a4284336aaa90cec3e1e5fbe2169",
    "currentSha256": "f2e737b806958707e19761036a334e04cf49a3e42f95be9d47959d34e3c914e5"
  },
  "docs/development/RIVER_OF_PAIN_SPRITE_QA.md": {
    "previousSha256": "83191dcf960ddfd43d66030f9860c8dd0269bdb3c1d831a324ad5d6691e491ba",
    "currentSha256": "e62d956282b188d19b532b492e9f81e7f77dd7d602e838ab55f09f3ebea01773"
  },
  "docs/development/RIVER_OF_PAIN_SPRITE_REFERENCES.md": {
    "previousSha256": "b2390dc69e1817bb7d5a8c536f359b0dd63df5f439579b2bbfc39759a9e249db",
    "currentSha256": "d7aff668e9c90fef3faa96a8f7edef60b50d0df2c836d060dc76a577eae5c0f6"
  },
  "docs/development/alien-earth-v12/BIBLE.md": {
    "previousSha256": "2f7cbf6d8cc3f05b2c8d91d5fe8c616b0a005521abf7d7068247f38cd5ba6194",
    "currentSha256": "e46d021d9f7b8b244a53b12ac647561d2d0add36cd50ae11469d21c6eda014d6"
  },
  "docs/development/alien-earth-v12/CONTINUATION.md": {
    "previousSha256": "07529fbb2071e038e68f9fef9797cdad15ae587bb6eb6f6adfe409425bb61587",
    "currentSha256": "b6bca218a7743e7f73cf3b9301dd93ac6c93adef9ef107d2b6f5f0686796c422"
  },
  "docs/development/alien-earth-v12/README.md": {
    "previousSha256": "1e539998a70f91eb846cd6dd7fa02bc5cb9644169812aa864467371e19a747f8",
    "currentSha256": "4e12f1977e1a74aa9c4f6b58f470cd9c743c6ae541294f80838f4e2bce4fedc7"
  },
  "docs/development/alien-earth-v12/generation-ledger.json": {
    "previousSha256": "00838afe95cf255d05b1666958ba6d504c30faf9eb5cd0bb154996b91d155cfa",
    "currentSha256": "4ba8857f9d4660d73e7cb42a56e3ca14fccb9449c2dd7e7367646c58829b31c9"
  },
  "docs/development/alien-earth-v12/inventory.json": {
    "previousSha256": "a726a479ed9c1be782b549b8403b258f627751a175178e3e5fb27d10a9e63604",
    "currentSha256": "687639c6e5da57b73ece128cbe9d3b20fe3af2be49819fd89b249649911e3881"
  },
  "docs/development/alien-earth-v12/manifest.json": {
    "previousSha256": "b9ce507ff0f02cb9d9312abea87eff8b51a0065eef8a47d5e1b6b9cce4ed09c2",
    "currentSha256": "142754b07783db17d3f2f1cffea5e2eda2e9d304d4ee2f8bab38ca6ed9287204"
  },
  "docs/development/alien-earth-v12/references.md": {
    "previousSha256": "13916723e2db060ae4df8661e2fa4af9bf6ff4c03f7711d208095d45e00de73f",
    "currentSha256": "97bb303a9bc2341d7c9e75697f24d87b0e18603ab298a1e45f4111289135ef1a"
  },
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": {
    "previousSha256": "f58e347d49d06229ae91ae3deec491492c2f044a0b2847d7806e7b53dfa6ea02",
    "currentSha256": "089b9857714c0354606cc01f2d777be7aaea7a09807b707aad0be45a0cfcb564"
  },
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": {
    "previousSha256": "a4a020edba39717dfaeaa49ae7b30c4184105b4b321eb6364ebd5fed73d16760",
    "currentSha256": "a297b75c75c3fcca584733396937a043c5f619da638d10525ef3bfd454928577"
  },
  "modules/alien-earth/v12/src/alien-earth-renderer.js": {
    "previousSha256": "f2029338bdf2c30f4c8acab6ab93d533f4f0a18441117af285d5934cc14a1f44",
    "currentSha256": "90f5dd8979418c48f23a5cb5519aa7ad2eaecde6d6c3352c9e8b465561b26900"
  },
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": {
    "previousSha256": "f10008c1a3bb221552b0358e7575a679f430b069f0c971988a245a2de5f76ca8",
    "currentSha256": "f80bdbe44f30ef978ab4880a0022d266c990f1ed18fcd70b12f0e0bf84d6d103"
  },
  "modules/covenant/dlc/covenant/sprite-art-v011.js": {
    "previousSha256": "cde4a571b40043ab33620d9b146496111b9d46ce71a7de8da4ff8798c49cd8b0",
    "currentSha256": "a3f3b261cdf27efb2d56bb43a073ceed6fc87233a329bef8d12dd61afabe0ed7"
  },
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": {
    "previousSha256": "209a2cbc87a5dcc5c0fc3459c7a800b67c34e2e71bfbcb83488b2bb8d1a7be59",
    "currentSha256": "99ad1bde60918b46782ce2017f5c561fd71edbd08493fd0c83f7e53f692c453c"
  },
  "modules/covenant/qa/sprite-v011.test.cjs": {
    "previousSha256": "a6360f2c6d24cd813d77e9baf083e6d054f2c9f4d283312704d8e9a54c3e555b",
    "currentSha256": "e1e1b111624e4e6d189e81f540c920e9632c1116f459fce843b6d2fdf60d2d8a"
  },
  "package.json": {
    "previousSha256": "a43492e5a6eaaa8bca771411b653646d055beb368df2a0b9d9db4ef7f825a31a",
    "currentSha256": "6bbc4e0c98cf1d821d6e7dbae0d21b634413463ea3e33092d0537a6d0ae79357"
  },
  "scripts/build-asset-filter.mjs": {
    "previousSha256": "fe681e7cfbc82271b8e60879e54e050b2164f9c2cbb7251f78460c1f201bb77b",
    "currentSha256": "33436514c5136cd03279a5df712010a56f3a3f1b7445d93686988da85f0dbc5d"
  },
  "scripts/build-covenant-bible-v019.py": {
    "previousSha256": "9fc61260d1ac0d989187d2aac2c08ebeb4fd77678e117fed5f4770eba58f6e0a",
    "currentSha256": "de4b3a05b5c582c11f5fdba929fe3f4d9cd355c5f4494096bb8d14f7f6d9bc87"
  },
  "scripts/build-covenant-v011.mjs": {
    "previousSha256": "d5c24b1582b427f2fa8f80a050838affa08eb5d182211419e071f2a3c57e86c9",
    "currentSha256": "a8d4b6c70636b5e15ce51a2f462bf848ec2422e43c553bbd5fbab2a3fbe6cd58"
  },
  "scripts/derive-aliens1986-raster-v116.mjs": {
    "previousSha256": "176a1aa57ffd7c42eb785afa9ba5f71439704fa2242a806b0c589bdf0bf7cd4d",
    "currentSha256": "8db56d08dbb861be42de750499998df4908773aea2c6bc5027e31060bdfce1b1"
  },
  "scripts/public-alien-earth-dlc-admissions.mjs": {
    "previousSha256": "f60e8c00cf948be74215b6457fce352218704f4296f63768695c6fa4356cdde4",
    "currentSha256": "46104ee99825380a806ec0c2c3f42175827755ed76ad15abb45917a11fcfb967"
  },
  "scripts/public-aliens1986-dlc-admissions.mjs": {
    "previousSha256": "b289a7dc0a48c332ca76fac1afd52b3573d7e98e06f1d89faf252f00d381d969",
    "currentSha256": "e0c54c4f2265f92fb5523cdd57651cfe9d02240005333724ecad51a517b21ed4"
  },
  "scripts/public-covenant-admissions-v011.mjs": {
    "previousSha256": "bf2aea6bbccfd5a05867a4298e453d488eb239ba994a5232aa8519fa1bb3b5ef",
    "currentSha256": "1290b4ff62213c626f5c88e0b7de52bb1028d8729069b90c2b7b34be9da0ce00"
  },
  "scripts/qa-aliens1986-directions-v123.py": {
    "previousSha256": "8128435c0d93f7d5965fa7e7d061c7d354dc79339851518b905ab9c4ee394d61",
    "currentSha256": "6330cbfb9beaa76eb2413725a2f8e3f7077c8e09187f93bd4863f858c0c4a48d"
  },
  "scripts/qa-aliens1986-door-frames-v129.mjs": {
    "previousSha256": "67fb525e68596f531209581772b25adb4c385b7c63f491aac25df8ea7e12d235",
    "currentSha256": "c3c7f335c5d0c4c86c1ee71f45d40b80421a86488fc456ca4ae2a4033174c679"
  },
  "scripts/qa-aliens1986-field-equipment-v128.mjs": {
    "previousSha256": "8a7c63fd60a06e1af56e089dd0ef1314075acceb20d4a96dab743ddd39ce7afa",
    "currentSha256": "5da935d44ca0e869f9a6f616107bb0ac7a01f19d77928f3fd17624a08f38c600"
  },
  "scripts/qa-covenant-v011.py": {
    "previousSha256": "cdda27fba0452310fcfcbff77da33c186e687a3e3ccade5bcc0cb174f08eba82",
    "currentSha256": "3a0be396d5621aac40db51a0d9aceae3944b1ade609e3d3e2656c3a0ad7850a8"
  },
  "scripts/river-of-pain-manifest.json": {
    "previousSha256": "44821e63938f5a659b8fa757af667ad1235cfc57bc6ec58b630b9e56b218398c",
    "currentSha256": "a0d5aff3cf68707840f28764ac6c09ddc24012a93669ad1d1e2bc63da7d2d26c"
  },
  "scripts/sync-covenant-sprites-v011.py": {
    "previousSha256": "36e5f9fe61842fa93fcd7e5e695fdce02f9a23392e7b61f6e75e41d54b1fd042",
    "currentSha256": "ce1eb871eb5528dd36f5185bd0f0c31cb14ca91f188f468bc5ce78799c388ace"
  },
  "scripts/verify-aliens1986-dlc-integration.mjs": {
    "previousSha256": "ed7ec07eb8fdf3d0f883cc2f47d4efa215b3cf6fe4d08ecf03e898c43c9133e3",
    "currentSha256": "d420d8c73eabcd1bbb254b9beff3f1da3e8a222f5058aac26013616a7ea27a4a"
  },
  "scripts/verify-aliens1986-door-frames-v129.mjs": {
    "previousSha256": "a7aeaf1b48ca2772e5dbfd8782bcad0ea8627cbb3f570bafe38a41b0fa2feac2",
    "currentSha256": "44375ddcd22e373b9fbfc05febced78936b672a8ff90b57a52a94b82a4348821"
  },
  "scripts/verify-aliens1986-field-equipment-v128.mjs": {
    "previousSha256": "a390fdc84ae69992c4231190069771fad01ee73d6cede33100292957c32a7d81",
    "currentSha256": "f974694d6f0fa8077fe77e48a8afaef9fa550b6dde7d6bb8c8d9a2fb4fbcc3ee"
  },
  "scripts/verify-aliens1986-raster-defeats-v127.mjs": {
    "previousSha256": "311140e541bf767d1000578c1fb2936ef822fba39dc210b6d5611a5bd27b434d",
    "currentSha256": "1c29bf012cf574d504214864c048b261a13cce26015d74608f304a702656b0ce"
  },
  "scripts/verify-aliens1986-raster-directions-v123.mjs": {
    "previousSha256": "4879db80b053a5a1ef6992ea761ebdc293826741abf646759d61223d97295bb5",
    "currentSha256": "305ca88040c3f4229a7b8aa25730dedcfe99bf554b5145df3139449e1ad60252"
  },
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": {
    "previousSha256": "3a96d4fef28df334e6681126b5d5161002e6a1a29a98ac871533478015feefed",
    "currentSha256": "e0761d53f22f420a602557cffab67200d8eae303b205fa9d21081a655c3f35ed"
  },
  "scripts/verify-audit-v143.mjs": {
    "previousSha256": "bee6c213b80091cdbf03bc8e38a9cfbf3cd7f175db08256b6c042a718c1e5ae3",
    "currentSha256": "fab527c98cce876dbc9243da44b065420e6e494433027d456ac4f10ef95206aa"
  },
  "scripts/verify-bibles-continuation-pass6-20261203.mjs": {
    "previousSha256": "50004f2c5e7392dd060f3aa6ee7d1a71c8dc5a48ac202e70b198119fb6dbe2a4",
    "currentSha256": "24cf5888eb34cb674deec70d311df3b16f040e4298afea44c52e498bdc6c85c8"
  },
  "scripts/verify-costume-atlases-v165.mjs": {
    "previousSha256": "dd741b0e3ca0836390a3d81a92a655b69e45a248d74db3bc1fc2640e32c4a745",
    "currentSha256": "fdc0967b5d8253898e20b956308c0ff9e5f2a6f11146a151babc8a5e3682e063"
  },
  "scripts/verify-covenant-integration-v011.mjs": {
    "previousSha256": "96cc6b99e179665fd3f39de19fd62c30092870c124a40da3d9282ea1a56ae9a2",
    "currentSha256": "2f0ab5d2996c308f00991f364d44b58d8a22a4c67942632830d64e7f8d3d6805"
  },
  "scripts/verify-player-appearance-v126.mjs": {
    "previousSha256": "4efdba2824f1094ab4a91383418e3ab3572b672bd147b6918d977e9b5cf58f83",
    "currentSha256": "1420c7e4648de29bd6aba4c79b023573f8ead2d24b0956a87d3b8d3a47f6e74c"
  },
  "scripts/verify-player-body-alignment-v142.mjs": {
    "previousSha256": "1dbc4670ef796f216bd3bcdc9c9070c25193d30b85273d9a076ddeb63bf808a2",
    "currentSha256": "5f8728035c65b1a7bb5f598380f4b6d9f4f223210cbf3ecfe6c2f65f5883c950"
  },
  "scripts/verify-player-climb-contacts-v139.mjs": {
    "previousSha256": "8582f3268d48516310455d9c0385a5a2acbbdee32237ca6e5349de86a47e6d1f",
    "currentSha256": "b5973af71975b154d72e1e02ea751e189565a56665b11901a0e479806421dbdb"
  },
  "scripts/verify-player-modular-rig-v126.mjs": {
    "previousSha256": "10bc758b5a5297119c2de56d4e789b367d3937b32a1f96f9d7567ddcdc219711",
    "currentSha256": "0b41e7b1af0a2d40ac9a26df63c455cfb9127eda4924f627db3d9f56d591d477"
  },
  "scripts/verify-public-release-v86.mjs": {
    "previousSha256": "108c2d3e2b61a775e30b7f486d360c4bd4d1222f07e00791be470264b04dc038",
    "currentSha256": "f75a998f7bcb041b402e51cb6b8a76f8fc46e0502e8f6124a2c71a6cdaea7819"
  },
  "scripts/verify-river-of-pain-integration.mjs": {
    "previousSha256": "df579661e11b2155961284b52e69041e3d1f017d72ae5fe6ba081699f2358b4b",
    "currentSha256": "87f177ab04d8442b9bf5cce151ec618e0b736bb39f7606de2f5946e9a3bd1298"
  },
  "scripts/verify-river-of-pain-sprites-browser.py": {
    "previousSha256": "fb6878f3c0c91e5cc99adf2e0a27bc9efb92fa59dcdf90a312962903bdb8bd46",
    "currentSha256": "f33c01c8a551543acdc348e24fb5e357b2769bf72f8c95ba3ad8b86db3f6e7e5"
  },
  "scripts/verify-river-of-pain-sprites.mjs": {
    "previousSha256": "7bb78594edc6306a7f9fd6e75a79734afbfd9abdd134717f08d7aff18cdf7ad1",
    "currentSha256": "2ce5f2e7b3c793263023953f1384a183641784cb9d0c58fc7e0485d4e22ca2a5"
  },
  "specs/010-face-a-face/tasks.md": {
    "previousSha256": "6e73b742f7e0d3c1adc07bf3c9dc54e478ed0be71321dd3430aed15a4cf24bca",
    "currentSha256": "d0a30b911f16277be7b316bc8b642525c80f8ac1364c8f82989a94683f6c7cf0"
  },
  "specs/013-bioforge/tasks.md": {
    "previousSha256": "d0958e6cecb5f354c374915154ca13d0d6b0bbf694f4d21057dc4efc49040ee2",
    "currentSha256": "5f7629ea0c7d2c2909e1e40e652d16e3d784f19ebc2b5636f0844aa82de47061"
  },
  "specs/015-voyage-interstellaire/tasks.md": {
    "previousSha256": "c1f3497b9243d3dcf35e63a83bacc4f257c603486733450330a6e7423baceb2e",
    "currentSha256": "d5608ffe94d2b4c2dfefb45abcbf6d1cd1d7a40445a69795f269702807e5ec11"
  },
  "src/confrontation-ui-v188.js": {
    "previousSha256": "695576746346545d6301d2525763f152c914f1c3d610d2ff72569feba9607a3c",
    "currentSha256": "a28e63bd8b238cd65ec569e84bc3dd7074a47647d31bf17d226d76afc9b82967"
  },
  "src/costume-ui-v119.js": {
    "previousSha256": "f4b2b77d35fe5a247fe29f4234039f58cad0dab9826e1c6eb7600bf3d0690d24",
    "currentSha256": "1977c1b7b51e9e96219847db3c207fe754b5ec4f563fa0b93dddf7128e55fc26"
  },
  "src/hub-voyage-v188.js": {
    "previousSha256": "efb509fbe0a8964f414d508f862106c995c188ac4775a6df1b044c7b0d630b94",
    "currentSha256": "135ed84ada1c25a5619b343806696ce72dce398850d7f39d52034e5c6da1ea94"
  },
  "src/player-appearance-v126.js": {
    "previousSha256": "ff5dd076341b566d213a267af2c71bf8e75ea7265463a7e2d0554c92e7a14332",
    "currentSha256": "760291490ba40e4aaa8d17e51f0d87983170e402f9c03ee6c3fbd589c7ebb62e"
  },
  "src/player-costume-outfits-v165.js": {
    "previousSha256": "5f78d9b7615804eb6355ee6add7a86f037dfa96febff06df7c0e5720386d0947",
    "currentSha256": "40d986685112303964b208a2612a926ad653cf91156b7a024565714e03b30d96"
  },
  "src/player-costume-parts-v165.js": {
    "previousSha256": "7e8877981e12a590cfb15440d43ed4e7c4bcafb97dd96359e2bfc16884fb17ec",
    "currentSha256": "2c85d8f3f17f1f9952aea5acdeb4786033c20c522ac3052d7c1e020236f602e8"
  },
  "sw.js": {
    "previousSha256": "77d85f5523e8be6ac802b2f18499b07e257d175ae8347c73822cde5c68593c86",
    "currentSha256": "64ff4f2697d56c53a9927f1bc5d4c5a904e29080108d52460207508707cb143e"
  }
});
Object.values(BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203).forEach(Object.freeze);
export function reviewedBiblesContinuationPass7Digest20261203(path, endpoint) {
  // 2026-12-05 join into the Tantalus line: the bible chain ends in the shared
  // post-passe-12 tail (exact joins and later links), like every other branch.
  return reviewedPostPasse12Tail20261205(path,
    advanceReceipt(path, endpoint, BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203,
      'Broken sixth-pass-to-bibles-pass-7 source chain: '));
}
export function verifyBiblesContinuationPass7_20261203(readSource = readRepository) {
  assert.ok(!Object.hasOwn(BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203, ownPath));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203)) {
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    const previous = BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203[path]
      || BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203[path]
      || BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203[path]
      || BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path]
      || BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (previous) assert.equal(receipt.previousSha256, previous.currentSha256,
      'Pass 7 must preserve the exact published endpoint: ' + path);
    assert.equal(sha(readSource(path)), reviewedBiblesContinuationPass7Digest20261203(path, receipt.previousSha256),
      'Unreviewed bibles pass 7 source bytes: ' + path);
  }
  return { successors: Object.keys(BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203).length,
    historicalEvidenceTransferred: false, approved1to1: 0 };
}
// END BIBLES CONTINUATION PASS 7 RECEIPTS 20261203

// BEGIN POST-PASSE-12 LINK BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205
// Join of PR #89 (bible passes 1-7, from main 9ea42ab0) with the Tantalus line: the build
// filter keeps both the AVP relief exclusion (PR #74) and the bible admissions; the Covenant
// admission keeps both sides' entries.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const BIBLES_TANTALUS_JOIN_BASELINE_20261205 = '43b8707149313fc5cd39f83a72bf7edd86e500f2';
export const BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205 = Object.freeze({
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: '33436514c5136cd03279a5df712010a56f3a3f1b7445d93686988da85f0dbc5d',
    currentSha256: '3df6e8872446d837304d9026793589e3882d5853fb535baf511082220e66590a',
    alternateSha256s: Object.freeze(['2aa2662aa9e6158b9aef2cd5c3154e59da6fb9c2aa3a283b34e17eda014a2319'])
  }),
  'scripts/public-covenant-admissions-v011.mjs': Object.freeze({
    previousSha256: '1290b4ff62213c626f5c88e0b7de52bb1028d8729069b90c2b7b34be9da0ce00',
    currentSha256: '8ff34bd94688a430358db0c74661430f14b8d6d8bcc3b7744f7e56a4587ab9b3'
  })
});
export function reviewedBiblesTantalusJoin20261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205,
    'Broken bibles-and-Tantalus-join source chain: ');
}
// END POST-PASSE-12 LINK BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205
// Exact source-only admission of archives/chatgpt-2026-12 (the PR #88 files), wired in the
// public verifier after Blackout, with the package script test:archives:chatgpt. PR #89 admits
// the same 215 files through its own module; both decisions agree (source-only, exact bytes).
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const CHATGPT_ARCHIVE_ADMISSION_BASELINE_20261205 = 'd53f2c7c5821127390ca62be4cae841fb5a6fafb';
export const CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205 = Object.freeze({
  'package.json': Object.freeze({
    previousSha256: '6bbc4e0c98cf1d821d6e7dbae0d21b634413463ea3e33092d0537a6d0ae79357',
    currentSha256: '387875150f14f67373ae13b50f836dbd20f308bd291b761390707eefd841653d'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'f75a998f7bcb041b402e51cb6b8a76f8fc46e0502e8f6124a2c71a6cdaea7819',
    currentSha256: 'bec2417e7a8ea5767b7db712afba2203d818cec2b42da2b90318b35a214d05a5'
  })
});
export function reviewedChatgptArchiveAdmission20261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205,
    'Broken ChatGPT-archive-admission source chain: ');
}
// END POST-PASSE-12 LINK CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205
// PR #90: exact source-only admission of archives/chatgpt-2026-12/atelier-octobre (24 files),
// with the package script test:archives:atelier.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const TANTALUS_ATELIER_ARCHIVE_BASELINE_20261205 = 'f54f3821b044ed4318f4f94f4d97fd9c09db9150';
export const TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205 = Object.freeze({
  'package.json': Object.freeze({
    previousSha256: '387875150f14f67373ae13b50f836dbd20f308bd291b761390707eefd841653d',
    currentSha256: '8e25f02828caf1959c24778c9c191b131f0d6a20d0dbc9754cc610430b41f64a'
  })
});
export function reviewedTantalusAtelierArchive20261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205,
    'Broken Tantalus-atelier-archive source chain: ');
}
// END POST-PASSE-12 LINK TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK ALIEN_ISOLATION_DLC_SUCCESSORS_20261205
// PR #80 (Alien: Isolation V0.8, base 2e830908): host wiring of the DLC (build step, public
// admission and recovery file check, package scripts). The PR's own pre-passe-12 receipt blocks
// (AVP_ISOLATION_*_20261126) are not adopted: they continue endpoints that passe 12 has since
// superseded; this tail link admits the merged bytes instead.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const ALIEN_ISOLATION_DLC_BASELINE_20261205 = '20469bef8b38e2fcfae1c17bf220c100c67e912e';
export const ALIEN_ISOLATION_DLC_SUCCESSORS_20261205 = Object.freeze({
  'package.json': Object.freeze({
    previousSha256: '8e25f02828caf1959c24778c9c191b131f0d6a20d0dbc9754cc610430b41f64a',
    currentSha256: 'b4700001e35fd8a812fab7c0df98862d6a8adf23aea3926579a5f1a060e9d75d'
  }),
  'scripts/build.mjs': Object.freeze({
    previousSha256: '696c02666b0948dad43c2bfded08fd026cbd5ed0d428ea7daf9c908559f61f99',
    currentSha256: '0762f2512d7cf099e8986e241904bc0e1a435196c028ffcb6f9c1ed63a31dc1f'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'bec2417e7a8ea5767b7db712afba2203d818cec2b42da2b90318b35a214d05a5',
    currentSha256: '726b4400e051343a69de0cd7eb667cf56d6e74e50ed6ddc3fdefb0528e5ab48b'
  })
});
export function reviewedAlienIsolationDlc20261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, ALIEN_ISOLATION_DLC_SUCCESSORS_20261205,
    'Broken Alien-Isolation-DLC source chain: ');
}
// END POST-PASSE-12 LINK ALIEN_ISOLATION_DLC_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK HORS_DES_OMBRES_DLC_SUCCESSORS_20261205
// PR #59 (Hors des ombres V0.10, base 001a20bd): title entry next to every other DLC entry,
// host launch, offline shell entries (one cache name), build step, exact public admission,
// package scripts and .gitattributes. The PR's own continuation chain (audit-hors-des-ombres-
// continuation-v010.mjs, hooked into the frozen V188/V206 joins) is kept as a historical file
// but not wired: those joins stay byte-identical to ba7d8a4d; this tail link admits the bytes.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const HORS_DES_OMBRES_DLC_BASELINE_20261205 = 'd254634afb71410f37cd6d76ecdef09bc67d869c';
export const HORS_DES_OMBRES_DLC_SUCCESSORS_20261205 = Object.freeze({
  '.gitattributes': Object.freeze({
    previousSha256: 'ce0bbf6a5278550f6d06d56612e6058251c8ba4db9ee4562b489406f95aafcb6',
    currentSha256: 'ae3bac6d102b94caa77f722c2381ff526c50d3f30d1c52c93e436791d04d8ce6'
  }),
  'index.html': Object.freeze({
    previousSha256: '6ca227e3f9865e83d6f40ee4fdb27050d2cee2849f1f4ee7a225c98f43b0f4c2',
    currentSha256: '6ad64b6300a88de750cad8b07a5332d6cbbeff4278172401310075b20c5b0495'
  }),
  'package.json': Object.freeze({
    previousSha256: 'b4700001e35fd8a812fab7c0df98862d6a8adf23aea3926579a5f1a060e9d75d',
    currentSha256: '559fbb9bfa3f5e4252162dcf338b991c67a54573289e7fc9375b4209673e11b9'
  }),
  'scripts/build.mjs': Object.freeze({
    previousSha256: '0762f2512d7cf099e8986e241904bc0e1a435196c028ffcb6f9c1ed63a31dc1f',
    currentSha256: 'bdce4c25a1b302d7485c47b9fef3916695bf06296e5801f4c2b31e882249bf2d'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '726b4400e051343a69de0cd7eb667cf56d6e74e50ed6ddc3fdefb0528e5ab48b',
    currentSha256: 'b5fded1bedca6c4c8261505a839e00b4adb7985ecd8858023bed4326687b6ec9'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'f4e381e6824261b4ea48a373418d50d38a55c7b37af782d4f95e084d77d0c4b0',
    currentSha256: 'd8455fea322a9a8be8f616f4aaec47248349ca16e23cc0806e507f6b7f5df6d2'
  }),
  'src/title-screen-v61.js': Object.freeze({
    previousSha256: '6be7623e46b291d0420a8dcd49860d4d5dbaa4f8ec4ca265ca8b18a4925edf57',
    currentSha256: 'e56da752ec8251a3c68fcc317a8d17485bb6ad8bfe2828bbedcd9fa7a3380887'
  }),
  'sw.js': Object.freeze({
    previousSha256: '64ff4f2697d56c53a9927f1bc5d4c5a904e29080108d52460207508707cb143e',
    currentSha256: 'a28f87136ae787c1669d02d4a4698a2550f6ce0df748f6ac9f2402b83eaad671'
  })
});
export function reviewedHorsDesOmbresDlc20261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, HORS_DES_OMBRES_DLC_SUCCESSORS_20261205,
    'Broken Hors-des-ombres-DLC source chain: ');
}
// END POST-PASSE-12 LINK HORS_DES_OMBRES_DLC_SUCCESSORS_20261205


// BEGIN POST-PASSE-12 LINK MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205
// PR #58 merges La Mer des Chagrins 0.10.5: expedition link on the title screen,
// its runtime copy, source-only archives and exact admissions, onto the shared tail.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_BASELINE_20261205 = 'f438ff48044a3a2333cb158bff6cc0ce5b9206d9';
export const MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  '.gitattributes': Object.freeze({
    previousSha256: 'ae3bac6d102b94caa77f722c2381ff526c50d3f30d1c52c93e436791d04d8ce6',
    currentSha256: '78769344c695687b7ead37964b1966628a27c809cbb9993d62b88823c0bab06c'
  }),
  '.vercelignore': Object.freeze({
    previousSha256: 'e5d03e1c90b1a1b2111c036ca5ba37aa4704f5644cceef369102c4db00641a80',
    currentSha256: '61fb49ba0ba05b9cec501ba77341a057c2c15e5b26f3f47401b1e9ed1a388a4d'
  }),
  'index.html': Object.freeze({
    previousSha256: '6ad64b6300a88de750cad8b07a5332d6cbbeff4278172401310075b20c5b0495',
    currentSha256: 'c88648ef32caba245161c8e7554bd1572eac8559f508cd9a9081e5d91b8eb36c'
  }),
  'package.json': Object.freeze({
    previousSha256: '559fbb9bfa3f5e4252162dcf338b991c67a54573289e7fc9375b4209673e11b9',
    currentSha256: '464db877dcce9f1e43d30b24382670e34a8e327b4ca2f5d28f1f67dc1883ba55'
  }),
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: '3df6e8872446d837304d9026793589e3882d5853fb535baf511082220e66590a',
    currentSha256: '603e19e840f66555c9c4bae8763f4342b32461813a73c128b9eb1f274544cb55'
  }),
  'scripts/build-dev-tools-v188.mjs': Object.freeze({
    previousSha256: 'c19b16be02791eb19f7437676cea0ef07493794d6d0da1fc865a3da363c2fc9e',
    currentSha256: 'a0fa67d0af59d4453a2a0be09235cb705e3c804f07457775779acfeac54ff916'
  }),
  'scripts/build.mjs': Object.freeze({
    previousSha256: 'bdce4c25a1b302d7485c47b9fef3916695bf06296e5801f4c2b31e882249bf2d',
    currentSha256: 'b514f8b3513e2d0b1af4ead005892c23e5cad1753850c9be3cf0e5b88344bbc9'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'b5fded1bedca6c4c8261505a839e00b4adb7985ecd8858023bed4326687b6ec9',
    currentSha256: 'ad0e92129d4d146778fa5109f121af0f6f4e5521724e4d4c74552c019c8a7cbe'
  }),
  'src/title-screen-v61.js': Object.freeze({
    previousSha256: 'e56da752ec8251a3c68fcc317a8d17485bb6ad8bfe2828bbedcd9fa7a3380887',
    currentSha256: '0431e7775f22d63dc5d54232533d69d6429af0b8d59c6b57084b6ccf8ee16f09'
  }),
  'title-screen-v61.css': Object.freeze({
    previousSha256: '88fe408917883476acd0e645178319e231a53dbc4192d5d50d0af79a772be4fd',
    currentSha256: '24cb002dec509c818c2b32abddf4bcbdf987f4c126856a7207b4e744240c2c61'
  })
});
export function reviewedMerDesChagrinsDlcSuccessors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Mer des Chagrins DLC merge source chain: ');
}
// END POST-PASSE-12 LINK MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205
// PR #85 adds five recovered V002 sprites and two verified scene props to the AVP 2004
// DLC with exact source-only reference documents, onto the shared tail.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const AVP_REFERENCE_V002_SUCCESSORS_20261205_BASELINE_20261205 = 'f1a8feed5e782afd7df43fa44dcbf0bd871e7f35';
export const AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: '603e19e840f66555c9c4bae8763f4342b32461813a73c128b9eb1f274544cb55',
    currentSha256: '4a9da0d050ec934ef049aeb898f848909f3e200883e3ece6a1779e42c2034eeb'
  }),
  'scripts/dlc/avp-2004/MANIFEST.json': Object.freeze({
    previousSha256: 'e1d8f5d1669db991687294bc2bfd621bc6476675f86bb296fc98f00d0e024548',
    currentSha256: 'f0e9001f450dab9ede06c3823130b84665dbc3d7218c26a65823fd40b7fe6adf'
  }),
  'scripts/dlc/avp-2004/web/app.js': Object.freeze({
    previousSha256: '71620aef2c155c5abd89be73ebc8483177266e73225d7df307278fc639efd8ca',
    currentSha256: '9fe935c558c3208de4782357818110341bb623ee87b11a1b898df530904897ba'
  }),
  'scripts/dlc/avp-2004/web/assets.js': Object.freeze({
    previousSha256: 'dc52c0cb6f401a174770053b3b4293d3658ac65851faa9e6e013152efff8485f',
    currentSha256: '15a883ef3dc5628f37a2f131eac9859a0c8b0b4bc127da8ffef8cfff116e1cac'
  }),
  'scripts/dlc/avp-2004/web/render.js': Object.freeze({
    previousSha256: '3df2eeaf2b6e4cb37e31ef0e707bc65c3e43ad34904ceba46b90da532b938972',
    currentSha256: '0df9af6d1d2d76a9ce73b6765abf8d2ba3d1e49370f55a6451bc1e529af4b8c9'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'ad0e92129d4d146778fa5109f121af0f6f4e5521724e4d4c74552c019c8a7cbe',
    currentSha256: 'c7b6c924182f328155b0b036c5f5babdf69e077c7a2953c3274d17e8e5be3c00'
  }),
  'src/dlc/avp-2004/index.html': Object.freeze({
    previousSha256: 'd8cd3141fb8e1468d5b108f20975ec359b74bec9f860c48359af7c559d3a455c',
    currentSha256: 'c757ea479d5f44e56ee9ec02553ef18652f8627a19eb2aa712db959512eb262b'
  })
});
export function reviewedAvpReferenceV002Successors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken AVP 2004 reference pass V002 source chain: ');
}
// END POST-PASSE-12 LINK AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205
// PR #64 adds 16 Fiorina V117 sprites (Runner run, Ripley poses): manifest, worker
// cache name and shell, audit cache expectation and native QA workflow, onto the shared tail.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const FIORINA_SPRITES_V117_SUCCESSORS_20261205_BASELINE_20261205 = 'c996b2b990425fa014f19320bef86469d56f8e88';
export const FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  '.github/workflows/fiorina-native-v114.yml': Object.freeze({
    previousSha256: '3ff53274600e735df988b59ffd1f8ba011cb0cbada5a3a83cfe5679f45ddc47d',
    currentSha256: 'e11e8c2ab492048d296479b327ec235ef5153bfba19e7a1fc3fcf4067f5d9481'
  }),
  'assets/openai/sprites/alien3-fiorina-v115/manifest.json': Object.freeze({
    previousSha256: 'db64e2b36aa8a0fa424adf112a1669a0e325c4497067fc38ddbfe140af418e6a',
    currentSha256: '3f6f6f08152bd06fa1f6e84c139b18115cebb9b400e8011997c247c78e06320e'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'fab527c98cce876dbc9243da44b065420e6e494433027d456ac4f10ef95206aa',
    currentSha256: 'c7ed6ce2252f80a784e98449d455292e4b4920d53a99d5eb42683504be883e8e'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'a28f87136ae787c1669d02d4a4698a2550f6ce0df748f6ac9f2402b83eaad671',
    currentSha256: 'a6b2aadd3d344eb1478c30c303ee6e52d958e9662cacd88384dca6554c22f720'
  })
});
export function reviewedFiorinaSpritesV117Successors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Fiorina V117 sprites source chain: ');
}
// END POST-PASSE-12 LINK FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205
// PR #73 saves seven DLC source archives and their verified documents, source-only;
// the release verifier admits their exact pinned bytes, onto the shared tail.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_BASELINE_20261205 = 'ff80e8c63150d6bdcb38ae576060ec13f5906a34';
export const DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'c7b6c924182f328155b0b036c5f5babdf69e077c7a2953c3274d17e8e5be3c00',
    currentSha256: '2f58efa1386b60e456bd881f8faa8ecc4610534bc80cf902ef299823becec1aa'
  })
});
export function reviewedDlcSourceArchivesSuccessors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken DLC source archives source chain: ');
}
// END POST-PASSE-12 LINK DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205
// Merges the added cinematics (CIN-21, CIN-59, CIN-73, CIN-50 reprise, CIN-10 aft quay):
// player, app hooks, worker shell, release admission, campaign bible and owner docs.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const ADDED_CINEMATICS_SUCCESSORS_20261205_BASELINE_20261205 = '939c495cd524fa91b6406f4834ddb00ba22e979f';
export const ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '0579d2d4718c222d40f1d3bf4f21194d56f2c81f68fffeaed2ae8a64ce0b5621',
    currentSha256: '044d41fdcb2bdde03fde37c84fdd5dfe77c1b305a07ee69cec0e6267c210eac0'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: 'b37999c521ecd84020a34d1428e284a8bacd4914724f53a366f29c6d2d82aefa',
    currentSha256: '12a946db0199299c2d99ad85c3cdb2342aaeaa8bc0e94fe078ac2e0ab110290e'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '089b9857714c0354606cc01f2d777be7aaea7a09807b707aad0be45a0cfcb564',
    currentSha256: 'e05dbd2c2b5e26cec7c601730f3c2043045e0cfda4189aacd7372e805515f3e6'
  }),
  'package.json': Object.freeze({
    previousSha256: '464db877dcce9f1e43d30b24382670e34a8e327b4ca2f5d28f1f67dc1883ba55',
    currentSha256: '3c9744dc5a2a73754215d734739687e55311bd26a9ea4a39e6a81ef3b8ac2a0c'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'c7ed6ce2252f80a784e98449d455292e4b4920d53a99d5eb42683504be883e8e',
    currentSha256: '3e006f4361def0ceae0ebc86e28c4c58c52ac769ce34edf7e6e5359b1cb82962'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '2f58efa1386b60e456bd881f8faa8ecc4610534bc80cf902ef299823becec1aa',
    currentSha256: '067b1f1c3ffdc8723e93012cf5579c8cba35237d9fe5d7a6942039860173718e'
  }),
  'scripts/verify-story-cinematics-v188.mjs': Object.freeze({
    previousSha256: 'eda98dfa8c9cda58217895f7f9dd5955c06189e18a4bbc926204f97c723abfbe',
    currentSha256: 'cb97c9c147c57d1a9a088f27cab5dc7a3b2b1456d7f034e669b0337373c1e96c'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'd8455fea322a9a8be8f616f4aaec47248349ca16e23cc0806e507f6b7f5df6d2',
    currentSha256: 'b44c1f1f66df464b617c7b95ef5ed5f3b467880d020d384b21e924a8d2807a57'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: '21f2e079b8a74b187f7f2b62771595e090de0654237c4022a29ed8767d5d6f55',
    currentSha256: '555f4a472ac1a7d64a1ba25b54ecf086eb89d81b70d82679a8a3b3d13ea8baf8'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'a6b2aadd3d344eb1478c30c303ee6e52d958e9662cacd88384dca6554c22f720',
    currentSha256: 'cf98c4b3dd3a569987742075f95e13578cb7f1e1c1b8bc898e100176292ec11f'
  })
});
export function reviewedAddedCinematicsSuccessors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Added story cinematics source chain: ');
}
// END POST-PASSE-12 LINK ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205
// Owner decisions of 2026-12-05 (Delta/Kappa follow the Act IV approach, ambient Rampant
// by register, Sanaa's raised sight aboard): the three pinned docs, chained from the
// current tail endpoint (the branch's own link from its older base is not adopted).
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_BASELINE_20261205 = 'e4c0233b849b5bf3ee9186266b14f5d46e3e785c';
export const TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '044d41fdcb2bdde03fde37c84fdd5dfe77c1b305a07ee69cec0e6267c210eac0',
    currentSha256: '7bb71009de1523e8feb1fd1e35f901e9a13b5577d24b1ff2feadd427214261ab'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '12a946db0199299c2d99ad85c3cdb2342aaeaa8bc0e94fe078ac2e0ab110290e',
    currentSha256: 'bc0d50c66ff8a9a8ab4186292c99afdca0cc21e5f57e0112b28050e429e0cdf1'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'e05dbd2c2b5e26cec7c601730f3c2043045e0cfda4189aacd7372e805515f3e6',
    currentSha256: 'cf22a20ec0f008ce03f4e0782e67d8d1d006a30ae5f41568eb5353759ee935a4'
  })
});
export function reviewedTantalusOwnerDecisionsSuccessors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Owner decisions MD-4b LD-7b Q-M9-b source chain: ');
}
// END POST-PASSE-12 LINK TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205
// Coherence review of the Queens season, MIRE archives, annexes, voyage, bestiary and
// armoury: app, package, release verifier, campaign bible and owner questions.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_REINES_MIRE_SUCCESSORS_20261205_BASELINE_20261205 = '914a43612b04cf57a1808d34ee2eb01997796b0a';
export const REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: 'bc0d50c66ff8a9a8ab4186292c99afdca0cc21e5f57e0112b28050e429e0cdf1',
    currentSha256: 'bd6a219a6d4c254de9333febe5674f6eaa32bedc14e0460c2735a14280604d9e'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'cf22a20ec0f008ce03f4e0782e67d8d1d006a30ae5f41568eb5353759ee935a4',
    currentSha256: '83bd9d9425d631f45f9506ff1431cc0430b0f6655032f016a582d17ef2a5906c'
  }),
  'package.json': Object.freeze({
    previousSha256: '3c9744dc5a2a73754215d734739687e55311bd26a9ea4a39e6a81ef3b8ac2a0c',
    currentSha256: 'e5151728002df7218e522204ce234665e2c89a6e6ead616bc223106bbbf52a3d'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '067b1f1c3ffdc8723e93012cf5579c8cba35237d9fe5d7a6942039860173718e',
    currentSha256: 'ece20ed3b4f9d35640bc7338d3a2a42b0c8b2ea584a49c0fbe040721b9db0943'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'b44c1f1f66df464b617c7b95ef5ed5f3b467880d020d384b21e924a8d2807a57',
    currentSha256: 'f2cbe84922558444b6e96492c9d332355612d0ecb9c2aef151184f60022c4031'
  })
});
export function reviewedReviewReinesMireSuccessors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Coherence review REINES-MIRE-ANNEXES source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205
// Coherence review from the prologue to Act II: M41A equipped on a new timeline, beacon
// and drill lines, no provenance captions, in-universe creator, River of Pain; i18n keys.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_BASELINE_20261205 = '57479a7a12608d487cb9d0dceca1e2b8e3d5b0c3';
export const REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: 'bd6a219a6d4c254de9333febe5674f6eaa32bedc14e0460c2735a14280604d9e',
    currentSha256: '31fe559fc7115e039307ba5ec0225b803f90596340e57ee8c54d2481711286db'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '83bd9d9425d631f45f9506ff1431cc0430b0f6655032f016a582d17ef2a5906c',
    currentSha256: 'c63c486013378f6f6859a184430704d6b3537668ee39c745afeb2401353eca45'
  }),
  'package.json': Object.freeze({
    previousSha256: 'e5151728002df7218e522204ce234665e2c89a6e6ead616bc223106bbbf52a3d',
    currentSha256: 'd8383aaf19ed2f50f3b4d2c8b453684f9a94a2dbe5cd051a6ab11879e009c9f0'
  }),
  'scripts/i18n-tantalus-xeno-merge-v188.mjs': Object.freeze({
    previousSha256: '439ac9d2f636eb42be0de6ec65e1a039dcb1a9968cdd756aff1b2a318e1c8077',
    currentSha256: '29e9ee35f9af6b0ffe34bbbfed042ab4ff2e881563990172baace38ceac77984'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'ece20ed3b4f9d35640bc7338d3a2a42b0c8b2ea584a49c0fbe040721b9db0943',
    currentSha256: '1090e19a2db6d97e38884f8b9c8dc5e6d7e079912bc1b1c9f8d95df06ec41a22'
  }),
  'src/i18n-en-catalog-v185.js': Object.freeze({
    previousSha256: '083aedacafcf3d7cb196d4ccc2747b03a490735e3d18cdda588293781101d29b',
    currentSha256: '6991c54ccbdd8c23d0c2402fdb7770d348cff61c6895e57e5a432576bb9a220e'
  }),
  'src/i18n-v185.js': Object.freeze({
    previousSha256: 'd31bd4cd1baed14dd64bc067343550add5a207c9fe8b9c094f1910d21f4bc993',
    currentSha256: '2de564bbadb1f78ec80dfc42165baec812528aa9648e1d6469d73ae63230d8ce'
  }),
  'src/mission-insertion-ui-v62.js': Object.freeze({
    previousSha256: 'f31605ef271ea7cf19b91ac75e3cd2257f9f37ca2251814fa7715111e6cde8c3',
    currentSha256: '6e34397d09bb80962a26e92e4f532c2a4491fff3d738084953394f5319eaaece'
  }),
  'src/player-creator-ui-v84.js': Object.freeze({
    previousSha256: '9236238396c302f012900efb31dff8fad515a36ecbe6c93e7d1a1aa473dd0482',
    currentSha256: '9fbd87b348d2e9c4a15658f37de3b065b57a04447b4dc4aaa7d90af70077f52e'
  }),
  'src/player-opening-v88.js': Object.freeze({
    previousSha256: '0cccf6652bb115eb889faf974469edae8a7756746822c513414cb2659aedf18a',
    currentSha256: '11f3efc56aa1e506e7c822b02169252e470326fad27ede105566a1d2642b9811'
  }),
  'src/save.js': Object.freeze({
    previousSha256: '6b73b797df4c3448a04346827d167bab9f18a2afcdfdb1deacfa91dc4f71aa97',
    currentSha256: 'e9f0bf16b625676015113e615be0a66da62fdd1c46fee2701f952886040f570b'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: '555f4a472ac1a7d64a1ba25b54ecf086eb89d81b70d82679a8a3b3d13ea8baf8',
    currentSha256: 'cb71b27dad15277fdbb864d73ed445c4ffe1d97d8fc333a3abaa6921be1adffa'
  })
});
export function reviewedReviewPrologueActe2Successors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Coherence review PROLOGUE-ACTE2 source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 LINK REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205
// Coherence review from the interlude to the endings: report admitted by exact path,
// owner questions Q-IF; dev fixtures settle C4 and refuse invalid choices.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_BASELINE_20261205 = 'e0c1c4f60179cb17c7d8e4ef41186cd275e63b81';
export const REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '31fe559fc7115e039307ba5ec0225b803f90596340e57ee8c54d2481711286db',
    currentSha256: '423ae80a3889650cad86e9925b6cbda55cc31040abd22ad42d0880637aeaaa1e'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '1090e19a2db6d97e38884f8b9c8dc5e6d7e079912bc1b1c9f8d95df06ec41a22',
    currentSha256: 'a05d438cb73005ef80486e2665b537ca6b95db152ae0586a18374bdc3ed28830'
  })
});
export function reviewedReviewInterludeFinSuccessors2026120520261205(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205,
    'Broken Coherence review INTERLUDE-FIN source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205


// BEGIN POST-PASSE-12 LINK REVIEW_DECISIONS_A_SUCCESSORS_20261206
// Owner decisions of 2026-12-05 on the three coherence reviews (lot A): story and universe (RM-1..3, Q-R1..4, Q-IF-1..7, R-10, IF-03/04); pinned sources, cache name and verifiers follow.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_DECISIONS_A_BASELINE_20261206 = 'ffddcdddd5c25704f2c8bb1b191fec126c0baa55';
export const REVIEW_DECISIONS_A_SUCCESSORS_20261206 = Object.freeze({
  'command-v110.css': Object.freeze({
    previousSha256: 'fcd7c6d52cc691fbd22841a2488808f4024ac8a2b55a6bbad36977217b24aa21',
    currentSha256: '348051ba10ce9302bfe767badc20c0744b94d6d5bdddaa5db749aea0d4d32b4f'
  }),
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '7bb71009de1523e8feb1fd1e35f901e9a13b5577d24b1ff2feadd427214261ab',
    currentSha256: '7a6c9944c6a680f44799a42969bc921c9bbbaec4f719b980605a6b0504ef128c'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '423ae80a3889650cad86e9925b6cbda55cc31040abd22ad42d0880637aeaaa1e',
    currentSha256: '5cd305e7d8d6a4948aea25409af1e3e3fbf16e88cc436a750b3d89e5e105ab77'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'c63c486013378f6f6859a184430704d6b3537668ee39c745afeb2401353eca45',
    currentSha256: '319095a48853e9c3f73815648a34e7a993a3309392fb5961ddfb4aac7b6f862c'
  }),
  'index.html': Object.freeze({
    previousSha256: 'c88648ef32caba245161c8e7554bd1572eac8559f508cd9a9081e5d91b8eb36c',
    currentSha256: '3aad0153e4276fb8d8687136d1c79ac0f18e51237e653aa909236c9da49cc4e4'
  }),
  'package.json': Object.freeze({
    previousSha256: 'd8383aaf19ed2f50f3b4d2c8b453684f9a94a2dbe5cd051a6ab11879e009c9f0',
    currentSha256: 'c75f7121bceb4eeefb7234eaa3165bedfb5d89e187d1530a56d354a9bd53518d'
  }),
  'scripts/i18n-tantalus-xeno-merge-v188.mjs': Object.freeze({
    previousSha256: '29e9ee35f9af6b0ffe34bbbfed042ab4ff2e881563990172baace38ceac77984',
    currentSha256: 'c1a805dbe3cf63f34fca0e4fdbf70ac66be64024500058c9e75be93cf93cb95e'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '3e006f4361def0ceae0ebc86e28c4c58c52ac769ce34edf7e6e5359b1cb82962',
    currentSha256: 'ec51aa540796ad546a677a4f263151aa92c33323df5111fab3de9cd97349ed7b'
  }),
  'scripts/verify-bugfix-texts-v188.mjs': Object.freeze({
    previousSha256: '7052e4a38e779171aacb38269ce9c5b8012e2bdb18919fb07e0aae1bc49c9e85',
    currentSha256: 'acb44362de07317231321708951bfa2723e9e43cacee3a3e574c6507c8ec3aad'
  }),
  'scripts/verify-campaign-lethe-v163.mjs': Object.freeze({
    previousSha256: '313f35ff716bae141c4bce49d9373d4acf9ad24c6178f27b48ed5b0b928f9f5c',
    currentSha256: '9df61f949e0e369e2811dd8a5bdaeb99766630b0a015837682a5b58997b73029'
  }),
  'scripts/verify-campaign-story-v160.mjs': Object.freeze({
    previousSha256: 'd289a277198d6e9b15312d5b00d30f95e514eef2bea53e7859ce0857087acedd',
    currentSha256: '501ad97619c033f7c877e971387dfce52a45f6bc261e28c2446b63828159196f'
  }),
  'scripts/verify-dropship-handover-v188.mjs': Object.freeze({
    previousSha256: '99e146ee54262d3f9602d66fa323eb1841511a767c99b703c20c6498c9ff0b03',
    currentSha256: '1cb712063f02cae042c25a0e11fff4eaf4a491c567e5df70731485e33dcfc0a9'
  }),
  'scripts/verify-legacy-operations-v131.mjs': Object.freeze({
    previousSha256: '2635be5cf01088f53c431691781d322064ae574c0cbd831afa7031ec75e5f0f6',
    currentSha256: 'a7428649d649187a5de4da7fc2fbfbcbcee198935e1d51868206a99274fbc528'
  }),
  'scripts/verify-m577-everywhere-v188.mjs': Object.freeze({
    previousSha256: '7a6a2a17655dfe797155e6a39cf0311243842a7c9a29bf094fdf51961eab8c5b',
    currentSha256: '0dc423efebd85c422710c3ef7d6e972498bf8feedea7068a17a72fb77894c532'
  }),
  'scripts/verify-operations-integration-v131.mjs': Object.freeze({
    previousSha256: '76cfe403d715cb36ccdfcffdf9bdd7e40145b8727aec89b21a176e4be274d16d',
    currentSha256: '641b6f89deb24272ebea269c33b9b6f8fca3904db33709ba6985e264bc4f4b3f'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'a05d438cb73005ef80486e2665b537ca6b95db152ae0586a18374bdc3ed28830',
    currentSha256: 'df9d23441848c304c88b204752f38e862acbf64c1aad2a165230c707697c3bff'
  }),
  'src/alien-survival-runtime-v70.js': Object.freeze({
    previousSha256: 'ce5457b475195eaa02020384d3d6355cdf34901e178eb9bc96ab4e2a8617e46b',
    currentSha256: 'a6e26557416158b8908f26133c66c85ca9d06ede6552c262f4e69b5b8807c500'
  }),
  'src/alien-survival-ui-v70.js': Object.freeze({
    previousSha256: '22f5bd37d5c8309f900b78d1f3b0f046eeecd3026d0917089ec16bd7328c6196',
    currentSha256: '0d378eb90bc964a4b1cb0d2366f0cbe485cc33605c42ddae3edf7970ec8aac1e'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'f2cbe84922558444b6e96492c9d332355612d0ecb9c2aef151184f60022c4031',
    currentSha256: 'cf3d53ced61acf044d8cb3120813ec39b6ad42e278e5e874439f94873e83ec0e'
  }),
  'src/campaign-convoy-history-v162.js': Object.freeze({
    previousSha256: '30acb584825844a348e37436b74fbb956e76a1ae7d2e4c1bb662587fec3fba31',
    currentSha256: 'dd78aec5d9a51e15c9627a2c08b6c5af2f737872743890ca3e08672d3e7b3a81'
  }),
  'src/campaign-convoy-story-v161.js': Object.freeze({
    previousSha256: 'ce2859f1f2636f22b370c467bb2457a992dc7a8fd6bd26349c61e0fada10c6e7',
    currentSha256: '7875fc2d000644ce26dd32c2d06c285870c29d2ed9561d40bb0d9fb59ae0d050'
  }),
  'src/campaign-lethe-continuity-v163.js': Object.freeze({
    previousSha256: 'ac3a144a3e830c944c513458fd9c1c7ef7159af9989bc160092868c00aa9aa06',
    currentSha256: '0da5d34ebe239071e089ab7a96d9ce121942cc41d71298bb16a9d1b3fa0cb211'
  }),
  'src/campaign-lethe-story-v163.js': Object.freeze({
    previousSha256: '956cf8bbec54401cce20d8f90ff216c8c6ea951b590cf4d2a2b562f89a1a4d35',
    currentSha256: '487a0b972fa77d970bb3415879a430572932f65d92dd343dd6c69d15eb90d5a1'
  }),
  'src/campaign-story-v160.js': Object.freeze({
    previousSha256: 'b4f65bc360af9a952dced25446e07a11aa95a480e65de144fde247848f3d64bd',
    currentSha256: 'dbf20af05f4fea116ea12f36bc60a82eae48981e6511d95f3360e227c294cd16'
  }),
  'src/galaxy-travel-v188.js': Object.freeze({
    previousSha256: '6155f674255da68cf27e9386819828ebc392738754d811b7dc9e96469debecd6',
    currentSha256: 'ad798087fa35e9f9bebec659029ef62b4eefd817c287417b3a69bc686af4459c'
  }),
  'src/game-production-base.js': Object.freeze({
    previousSha256: '6f3785b18c424b733669499b035986cbe83a00bc950913f216bcc90043d73d68',
    currentSha256: '60ac5e4a9eebfd5487e6714975efd941571f48545a8b4335860c389e5cf50b07'
  }),
  'src/hub-v51-runtime.js': Object.freeze({
    previousSha256: 'e7ef7355673b23a889826601a24bf1ac196af46a67809bcc7c5e8d096f31d1f3',
    currentSha256: '0de89c41cdb47b3fb837d382d81abc7d2a5ead609950913bcc5c9fe158b98ce8'
  }),
  'src/i18n-en-catalog-v185.js': Object.freeze({
    previousSha256: '6991c54ccbdd8c23d0c2402fdb7770d348cff61c6895e57e5a432576bb9a220e',
    currentSha256: '81ca5d9172f76c41d6ea9dc0108b3fba798c80e0c9beca8a43c8a0260156dafa'
  }),
  'src/legacy-operation-state-v131.js': Object.freeze({
    previousSha256: 'e13b8c2ace9e3e5354e0e641b5b57ec636c2bdb650ef44bca3e3b6d3a398d4eb',
    currentSha256: 'c77460fbea29ee87c3f09cd10bff61085a93f8c0522d26ebf4ab1d270c9fec34'
  }),
  'src/legacy-operations-v131.js': Object.freeze({
    previousSha256: 'ebeb8393217142382d16f0319df409eea4f3775aba25e62867000dedadcc4aec',
    currentSha256: 'eda2db2f498ee7a692c3a41225edd42d144918417168b7fc2678f715fd896d76'
  }),
  'src/mission-insertion-ui-v62.js': Object.freeze({
    previousSha256: '6e34397d09bb80962a26e92e4f532c2a4491fff3d738084953394f5319eaaece',
    currentSha256: '947c1409044d10fb498c94c7a676dce10bf645ba535844378e8d9b9b96bd9bea'
  }),
  'src/qz17-level-dressing-v188.js': Object.freeze({
    previousSha256: '6c1cc1f8a9d32a3ca38a702cbee956261df3f7c570a994036b20872121dcb580',
    currentSha256: '1518236de2225d8ba0dcced2042f2cbdcac8fe98f7db4f5ddb5205a014fbff66'
  }),
  'src/story-act5-v188.js': Object.freeze({
    previousSha256: 'b3487c24b1a0cdf4eddcc4e41e2556b14c9fd18116744afdbf1737ea44246bbf',
    currentSha256: '02d49f6588fd3c8e5fb7d0b393a553eec8af65b050f00c40e1aa0dec13499a1d'
  }),
  'src/story-campaign-v188.js': Object.freeze({
    previousSha256: 'f343bb48249d4e03298b171a1b8f6f9452faa1b1160ccd90902a4aa4a884a429',
    currentSha256: '3805ccdd3e3828200671209a835b227f9434d12975c785d1e7800f4f6463a907'
  }),
  'src/voyage-cinematics-v188.js': Object.freeze({
    previousSha256: '6dabde82e117d01152befe00314c27e3b4d0f4901d70986bff0dc3ba987e115c',
    currentSha256: '31f95a3eb89a9e167872e050479a660b37da87ba7bee6a1128923e81644209a0'
  }),
  'src/world-crisis.js': Object.freeze({
    previousSha256: '5468615003def0a90d20dd028cf9e917870b2fa558f11d397c90239013bb1acc',
    currentSha256: '80870e7cda860ce4f70602a663d7df82fe2ee93b98d52bbb737b9f4aef996919'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'cf98c4b3dd3a569987742075f95e13578cb7f1e1c1b8bc898e100176292ec11f',
    currentSha256: '9653fc10ff864a6c69f1484a26723bda7becf0470c73026e2e15ad27e55a43fa'
  })
});
export function reviewedReviewDecisionsA20261206(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_DECISIONS_A_SUCCESSORS_20261206,
    'Broken post-passe-12-review-decisions-a source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_DECISIONS_A_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 LINK REVIEW_DECISIONS_B_SUCCESSORS_20261206
// Owner decisions of 2026-12-05, review B (lot B): levels, cinematics and player screens (CIN-A/B/C, LD-7c, MD-4c, Q-IF-3/4, RM-4/5/6, IF-12/14), joined with lot A in the shared cache, catalogue, docs and verifiers.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_DECISIONS_B_BASELINE_20261206 = '3c96ed780e6af871aa22d8995ffab9263365e868';
export const REVIEW_DECISIONS_B_SUCCESSORS_20261206 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '7a6c9944c6a680f44799a42969bc921c9bbbaec4f719b980605a6b0504ef128c',
    currentSha256: '5aec248963426333b9592edf4859bdb452639b80bdf25d6585df9c35b1d9b3cc'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '5cd305e7d8d6a4948aea25409af1e3e3fbf16e88cc436a750b3d89e5e105ab77',
    currentSha256: '168e8fb159f0cbae6ce1c99cbaf4e951603aa5eb41f2ac9ae7df9d83acc77055'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '319095a48853e9c3f73815648a34e7a993a3309392fb5961ddfb4aac7b6f862c',
    currentSha256: 'a5b46ef79b1918167dd963db6ed6263ce974cb5a63841136c317feff8979f488'
  }),
  'index.html': Object.freeze({
    previousSha256: '3aad0153e4276fb8d8687136d1c79ac0f18e51237e653aa909236c9da49cc4e4',
    currentSha256: 'ab73f66e7d4cea98996225a713d914cd422b692234fe597f583b23c4790e9b02'
  }),
  'package.json': Object.freeze({
    previousSha256: 'c75f7121bceb4eeefb7234eaa3165bedfb5d89e187d1530a56d354a9bd53518d',
    currentSha256: 'c648a53afe17b2fce9479e1cfb57921dc4258f883db6e736363d9c54965effc9'
  }),
  'scripts/i18n-tantalus-xeno-merge-v188.mjs': Object.freeze({
    previousSha256: 'c1a805dbe3cf63f34fca0e4fdbf70ac66be64024500058c9e75be93cf93cb95e',
    currentSha256: '52264f6c7caaed7c0f11ef7b6b2ad2fa5a954f0248fa4e46a879a9e73e579cef'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'ec51aa540796ad546a677a4f263151aa92c33323df5111fab3de9cd97349ed7b',
    currentSha256: '2f6200a229591ebfee1fce391c11eaf0f044ddb17590b6b6e563b47cd3df4dd2'
  }),
  'scripts/verify-campaign-lethe-v163.mjs': Object.freeze({
    previousSha256: '9df61f949e0e369e2811dd8a5bdaeb99766630b0a015837682a5b58997b73029',
    currentSha256: '5eea0dbe953cf001c19e39b78059fb3a2e3db805da0e1a3b45d0ce4b00526815'
  }),
  'scripts/verify-campaign-story-v160.mjs': Object.freeze({
    previousSha256: '501ad97619c033f7c877e971387dfce52a45f6bc261e28c2446b63828159196f',
    currentSha256: 'a4f1dd47a487b7afe8acbb0190351a20d9cd0a9ae64f4f6eafb70a5887ea39a5'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'df9d23441848c304c88b204752f38e862acbf64c1aad2a165230c707697c3bff',
    currentSha256: '6730139613b16fdbd5be1d3911cee97b171bc734ac28d0787fd2f36cf52e2c32'
  }),
  'scripts/verify-story-cinematics-v188.mjs': Object.freeze({
    previousSha256: 'cb97c9c147c57d1a9a088f27cab5dc7a3b2b1456d7f034e669b0337373c1e96c',
    currentSha256: 'ae9e955fcba257fe70204461e17f56735045033c29509adccd9939a08d97c715'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'cf3d53ced61acf044d8cb3120813ec39b6ad42e278e5e874439f94873e83ec0e',
    currentSha256: '39f5c1cc44fa21cc3e7598b477318bdf6139e266ad0b89a9e23199090396c044'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '8a33746fc16d07c902fadee2b7807956fd6bf90693ed3cc32af8f345ef714b56',
    currentSha256: '2cfb6e4ee22651ceb5cfbf42097ca25c95650d92d61af623c02323d0d586ebe8'
  }),
  'src/i18n-en-catalog-v185.js': Object.freeze({
    previousSha256: '81ca5d9172f76c41d6ea9dc0108b3fba798c80e0c9beca8a43c8a0260156dafa',
    currentSha256: 'a7f98fea69d3b562ecb15bd37b507f006d20039325afaa2ef32968ec1f989cfd'
  }),
  'src/player-surfaces-v110.js': Object.freeze({
    previousSha256: '4b0772b9ffc5d616635b4704d7a88c8cd1bb16fafbbb599293fb9000c65ea160',
    currentSha256: '3e8de4a52808988eb6c13baae06209443b204ce0315169fc7ba7be0468fb9dee'
  }),
  'src/story-campaign-v188.js': Object.freeze({
    previousSha256: '3805ccdd3e3828200671209a835b227f9434d12975c785d1e7800f4f6463a907',
    currentSha256: '2be8010615b581567669e64830df315668f9ba07be5d4dd68372abb1520847da'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: 'cb71b27dad15277fdbb864d73ed445c4ffe1d97d8fc333a3abaa6921be1adffa',
    currentSha256: '67bbe9e76e7f7e44c5a82e634b4a9c9c9fd59f37b1ff1ab6c7eea49cfdbb0c31'
  }),
  'styles.css': Object.freeze({
    previousSha256: 'ac1b34645d3e63cd4cf25f6b34278de00fa21ed316b386ba74d9a322fa3bb82e',
    currentSha256: '453064a9aca28fe32d55435e4f68532085484dfd955e6f027e57e8f270387ef2'
  }),
  'sw.js': Object.freeze({
    previousSha256: '9653fc10ff864a6c69f1484a26723bda7becf0470c73026e2e15ad27e55a43fa',
    currentSha256: 'c71959fa79a88c58a65684bb575b4c22bd39baff29468c41ecf1eaeed3193c73'
  })
});
export function reviewedReviewDecisionsB20261206(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_DECISIONS_B_SUCCESSORS_20261206,
    'Broken post-passe-12-review-decisions-b source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_DECISIONS_B_SUCCESSORS_20261206


// BEGIN POST-PASSE-12 LINK REVIEW_DECISIONS_C_SUCCESSORS_20261206
// Owner decisions of 2026-12-06, review C (DLC menu, Blackout entry, compact title, ESCOUADE, depot road, Grue portrait, expeditions page), merged from wt-lot-c 26a8f031, plus the integration follow-ups (dev server Blackout files, title QA focus order, Mer catalogue and Blackout additive successors).
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_DECISIONS_C_BASELINE_20261206 = '644b356870be5eb001f7cfb71c81070e2313f801';
export const REVIEW_DECISIONS_C_SUCCESSORS_20261206 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '5aec248963426333b9592edf4859bdb452639b80bdf25d6585df9c35b1d9b3cc',
    currentSha256: '9a383fbcaae58029702df06a61bfc9c08e8da3fa2f3e69372ceb00fa7088af81'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '168e8fb159f0cbae6ce1c99cbaf4e951603aa5eb41f2ac9ae7df9d83acc77055',
    currentSha256: '9204f531acd4154ea48ac3245315f783cb0a2861481760f8077b33ac8d539206'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'a5b46ef79b1918167dd963db6ed6263ce974cb5a63841136c317feff8979f488',
    currentSha256: '58d01df0d0e21d771da5879477a88d3fc6517f3395ad2f3812c7f23bac24fab1'
  }),
  'index.html': Object.freeze({
    previousSha256: 'ab73f66e7d4cea98996225a713d914cd422b692234fe597f583b23c4790e9b02',
    currentSha256: '45ab74083cc4f5b68aafd2239300032849165c4b45888e7f654bb7b5d9660b7c'
  }),
  'package.json': Object.freeze({
    previousSha256: 'c648a53afe17b2fce9479e1cfb57921dc4258f883db6e736363d9c54965effc9',
    currentSha256: '165e9b66cab32d7144df5f7c844b454f40587dcfab9248cf08bfbce469ec5aa0'
  }),
  'scripts/build-dev-tools-v188.mjs': Object.freeze({
    previousSha256: 'a0fa67d0af59d4453a2a0be09235cb705e3c804f07457775779acfeac54ff916',
    currentSha256: '4075ac8ad9b870d4dd55acb000a996e36ff28f80c5a95c03bd9205078555fe82'
  }),
  'scripts/build.mjs': Object.freeze({
    previousSha256: 'b514f8b3513e2d0b1af4ead005892c23e5cad1753850c9be3cf0e5b88344bbc9',
    currentSha256: '3ed5a3d06a19f58e97c721104415b9f5ea8af367201419fc98f2478d82920263'
  }),
  'scripts/dev.mjs': Object.freeze({
    previousSha256: '00c1bec7c93af131a03c93c5ddc8cd217b5315ced0974f021c9c767e34035568',
    currentSha256: '8ee0bd60213fb32466ea77a3ffb9dbedd6a36b1ca1be646fb54ac9c8dd01b91a'
  }),
  'scripts/qa-title-compositions-v163.py': Object.freeze({
    previousSha256: '1b83ecadf3f79ad6d549acdcb0d4af4a28e4eda412a20ee5831fd48779ed6675',
    currentSha256: 'e0d97bce9becba347bd40b3eb44a54067f27d3f57e8a719de32e4fd93992dcdb'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '6730139613b16fdbd5be1d3911cee97b171bc734ac28d0787fd2f36cf52e2c32',
    currentSha256: '52869461408a43e13a1b3b9cd5c75932ff45a9e71ec6a24919a04bb2834e06de'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '39f5c1cc44fa21cc3e7598b477318bdf6139e266ad0b89a9e23199090396c044',
    currentSha256: '8a0c8111b7da2f217b3df94b541332c39d58fd36a0796feecc61c1b1c9bac7e2'
  }),
  'src/game-v52-runtime.js': Object.freeze({
    previousSha256: 'e609f9ebe6f63a526ad3706d359bb7478578470414e75b7c5aae5b35341f9558',
    currentSha256: '10551938a23e2b0f235d5b1e031b5d0befac5713d31d74bba27af7d655075fb2'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: '67bbe9e76e7f7e44c5a82e634b4a9c9c9fd59f37b1ff1ab6c7eea49cfdbb0c31',
    currentSha256: 'da4694f0041b778f0b5e744d512027c943b8b98a65cb42184bf7c3eb3f85f411'
  }),
  'src/title-screen-v61.js': Object.freeze({
    previousSha256: '0431e7775f22d63dc5d54232533d69d6429af0b8d59c6b57084b6ccf8ee16f09',
    currentSha256: 'ed756a42da3b3dc39f776c88f76983f66980396a2bd73885f17d46e8e584ecfd'
  }),
  'title-screen-v61.css': Object.freeze({
    previousSha256: '24cb002dec509c818c2b32abddf4bcbdf987f4c126856a7207b4e744240c2c61',
    currentSha256: 'f60aaf4596f41295a5db1a6f2af9944c63d393f96227e68ad5a1a1be71df4c87'
  })
});
export function reviewedReviewDecisionsC20261206(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_DECISIONS_C_SUCCESSORS_20261206,
    'Broken review-decisions-c source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_DECISIONS_C_SUCCESSORS_20261206


// BEGIN POST-PASSE-12 LINK XENO_TRIALS_V250_PORT_SUCCESSORS_20261206
// Xeno Trials V207-V250 content port (wt-xeno-v250 3bb7c79c, without the V250 audit chain): 202-fighter roster, modes, combat-bible art, i18n, offline shell; merged with review C; the V156-V159 continuation suites run through scripts/verify-audit-continuation-roster-v250.mjs.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const XENO_TRIALS_V250_PORT_BASELINE_20261206 = '841c3489499f07c1b3c1714d70da118abfb4f804';
export const XENO_TRIALS_V250_PORT_SUCCESSORS_20261206 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '9a383fbcaae58029702df06a61bfc9c08e8da3fa2f3e69372ceb00fa7088af81',
    currentSha256: '0cdb7648e5e2872a8e6ffb142f015b3c55ce5b405f2ceaa23edde0b5f39bd309'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '9204f531acd4154ea48ac3245315f783cb0a2861481760f8077b33ac8d539206',
    currentSha256: '6370fc9f63ecd5f4c8b340850ac324b15969114b04e9c397345ee6dd0daf42e3'
  }),
  'package.json': Object.freeze({
    previousSha256: '165e9b66cab32d7144df5f7c844b454f40587dcfab9248cf08bfbce469ec5aa0',
    currentSha256: '576673c64a4c808ccb5ceee296589e9989e1279a1bb82077c7b472470dc72751'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '2f6200a229591ebfee1fce391c11eaf0f044ddb17590b6b6e563b47cd3df4dd2',
    currentSha256: 'b2247a6f1b6e6ec632532c17c3290a7a538478a98007a6b2098d4fe86ff80f64'
  }),
  'scripts/verify-native-rig-catalog-v163.mjs': Object.freeze({
    previousSha256: '3264d4009437b84e25979fb7deeb20b1bc401cd2d12d1721b9a1566fde24afe3',
    currentSha256: '37d0b7b4fac3d4216f714ff10edb0f2a48713f3f04ee98f3bb945e61aa43962a'
  }),
  'scripts/verify-native-rig-terminal-v163.mjs': Object.freeze({
    previousSha256: '7e40cc10ae88b20a0e470dc524f55fa46203b8110c278587adff0a66e2c20845',
    currentSha256: '4008a4269942e689a5c2c68099d9570f1c6ea212b6ba54188239a236c9b835de'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '52869461408a43e13a1b3b9cd5c75932ff45a9e71ec6a24919a04bb2834e06de',
    currentSha256: 'b0b56b4ecd22f51db1dbd7e946133458ef84991dd28440a2d9c45a88032b0ba3'
  }),
  'scripts/verify-trials-navigation-v163.mjs': Object.freeze({
    previousSha256: '2f87256ada6f134c20c83af4cac5bb432e1a6a3baf6e66fa4f6027985fa21c6a',
    currentSha256: 'ebaed5115ef62ff1156bf85e057bd46ad47e0eee6a1c02bf45cfcfd8dc02c917'
  }),
  'scripts/verify-xeno-arbiter-protocols-v191.mjs': Object.freeze({
    previousSha256: '85f50fc0e301128601cb71ecb032c93b76332cdd2f042d1ab382ca221afb212d',
    currentSha256: '385eae022b8d4d872180655bc0d8fcb5013144cfd9f49c602969ce21def9e017'
  }),
  'scripts/verify-xeno-trials-acid-v152.mjs': Object.freeze({
    previousSha256: '9bd1e91d9d7679abbb39579bd9e031e667db3624b52ab4777a7719c59d147308',
    currentSha256: '19454d08d09cd07184689fc9a79c41bde797e3741eafa35cb9161d92b4a2a95e'
  }),
  'scripts/verify-xeno-trials-actions-v199.mjs': Object.freeze({
    previousSha256: 'f31cd18cafdeb5a9e9f838b8709536c7519667e4c41bb0755c66c90e15f2852b',
    currentSha256: '5d7f279c61d62bc8866ea740910d2370df66a212312cc58472a9049faaf8095c'
  }),
  'scripts/verify-xeno-trials-animation-audio-i18n-v189.mjs': Object.freeze({
    previousSha256: '07fac42fadf2c09fbc1f6a17e70eb51e5944a2985f48edb6312a703bbdb6db3a',
    currentSha256: 'ff4f4e5af55fe99b39050dba04921e024e6412485a08890fb6ab8b319857f4d1'
  }),
  'scripts/verify-xeno-trials-animation-coverage-v189.mjs': Object.freeze({
    previousSha256: '2a9634934eea04372a9b8cef745308854a8d809d0bc56bb6571d840dd7468daf',
    currentSha256: '3e0b19ebff808269f8e74d75f49f8fa805f68c1184dbd4f80ff274c85ba87c2d'
  }),
  'scripts/verify-xeno-trials-animation-coverage-v191.mjs': Object.freeze({
    previousSha256: '6b0d3a99128faa4e068709e53a231df1721aafa8bb5c3c26a4a61bf5f327ed94',
    currentSha256: '9bb935f8e391023d5d45ed9daf1506dbd4b56059ce9ffbbf80614bb12f1ae620'
  }),
  'scripts/verify-xeno-trials-animation-ui-v189.mjs': Object.freeze({
    previousSha256: 'b69bffff444f3c6f6863ce1e0cd9d2c0a054c18e1fde4b4e6453854343177530',
    currentSha256: '00915d35f169e91f08410c21e01cd6c8068b6786e1991da4ebe9e03b685b8146'
  }),
  'scripts/verify-xeno-trials-castes-v151.mjs': Object.freeze({
    previousSha256: '2bf512fda34d179c7b0e6b426945ee02bed56baeb6b0e1810bb50904b67cc7e1',
    currentSha256: 'cba8faf074c24d3644a08b378c1849122b3c1539ec592631fa4cc6139b0b0792'
  }),
  'scripts/verify-xeno-trials-controls-v150.mjs': Object.freeze({
    previousSha256: '532e144f7a337b1ee8b8e9bd420bd23fe2f103970072891a30adf190c153fe76',
    currentSha256: 'd43e3f7544d88fb02fe063ded60ca1e9b3f8bf2e0b901ad13dfd08d0c44ef756'
  }),
  'scripts/verify-xeno-trials-feedback-v149.mjs': Object.freeze({
    previousSha256: '2cc60dbd099da623eac050029484ba4cae97b6e921e624a5dccee00fd9d27f50',
    currentSha256: '1752e22711922918873cd78dad55bcf155d063eb16c9f1c1b3bd833cddb3ba5a'
  }),
  'scripts/verify-xeno-trials-franchise-stage-render-v192.mjs': Object.freeze({
    previousSha256: 'db1309047c14fabcaeacfe70c07340b16400cc0761716d19343b1b9b2caccf38',
    currentSha256: '1b1050c1c6eb0e8cbe756673849af4484a83edd613ea0d355601af3ab02a47f7'
  }),
  'scripts/verify-xeno-trials-franchise-stage-ui-v192.mjs': Object.freeze({
    previousSha256: 'd89892a09d7ad05597bdcc910f0dd0c90bbd0efca3dc67ba067b678beff87226',
    currentSha256: '6c8fc131def2dfd8c03ea2cad2f3f420b6384c29b244123b4e745a4e8c0caf09'
  }),
  'scripts/verify-xeno-trials-gamepad-v186.mjs': Object.freeze({
    previousSha256: 'ec6a311d0266a1bcf17943872846888c03ee53507566736ed8c59b00ffd25e77',
    currentSha256: 'e267bec3159b042f5ee482deac044b83216c25dde9498f8304df8f94b90aaab6'
  }),
  'scripts/verify-xeno-trials-grapple-v153.mjs': Object.freeze({
    previousSha256: '6cc90d28711d2ac58ac02a3d2443f08b17e788ef8b2cacc543b9232e63556397',
    currentSha256: '60cae55269c20132c4c01f6aa6b9589bf4b36d02e80f6a6853d1262313edd341'
  }),
  'scripts/verify-xeno-trials-horde-ui-v180.mjs': Object.freeze({
    previousSha256: 'ba82296cefeedbd6395b1d919bd6a10049af7572b23bb53a03ef050371d9da02',
    currentSha256: 'ea34d0021184696e50a4682b037d1d709b7023a9ac1be457904fbc7179739386'
  }),
  'scripts/verify-xeno-trials-plan-v146.mjs': Object.freeze({
    previousSha256: 'b9cc15d2912840d8ee02dd469062081af0253d9c858f6e35a07e22effff7c09c',
    currentSha256: '99e5fc473b12809b68236b0931d6534890382e292a32c107a805b98f695dd8ef'
  }),
  'scripts/verify-xeno-trials-presentations-v156.mjs': Object.freeze({
    previousSha256: 'acfa6c0e57c6e72f15e56ecabb909248e0b64219622e23643b417040635e1ed9',
    currentSha256: '06f8a06ab2a028a56b62d98892f725718b854620182b388ca82df93fa2d065e9'
  }),
  'scripts/verify-xeno-trials-priorities-v197.mjs': Object.freeze({
    previousSha256: '7abd7a79566cfbbf24006f3f3924f98f9b3e2d32e22878c936b1a056f7eb1b50',
    currentSha256: '1e4991784c1fd87b8b368450a8db06f8d447ac220822e0b5c8351d7f60ac2a81'
  }),
  'scripts/verify-xeno-trials-priority-actions-v204.mjs': Object.freeze({
    previousSha256: '60b321291a062f2acbb0ccab790804cf11a89a144c677c98584ce1cd2835acac',
    currentSha256: 'fe0a3f1b9cbfb5dadf6435361c0d1b22223732948e16eaa51f9033323680248e'
  }),
  'scripts/verify-xeno-trials-rig-v154.mjs': Object.freeze({
    previousSha256: '27feaf6aaa3ae4b55ed7b5709c82664a6e175b13b78c2728b21f73f409f056bb',
    currentSha256: '35c033281db5440483b62d29799ba60daccaf164a3e5944f5084e903a5a32863'
  }),
  'scripts/verify-xeno-trials-roster-v179.mjs': Object.freeze({
    previousSha256: '9399d4156d69c03a86058a314d68738fd04ddfb8abba401ac8dfe070a5cc2989',
    currentSha256: 'e90a0823d75245cb48b070d1c131d3da16ccf0dd6bd1577c186050a02fb8058a'
  }),
  'scripts/verify-xeno-trials-sequences-v155.mjs': Object.freeze({
    previousSha256: 'bec375e3b26bfbf59f08ce798053105e49b58446f9c732fe366749ac88c06328',
    currentSha256: '4fd9521619d30e4507da1d07fdfe0284a34827cc31bc8bd03669c01e8fe368cf'
  }),
  'scripts/verify-xeno-trials-signatures-v147.mjs': Object.freeze({
    previousSha256: 'cc07ea22c0520bbd88cf1a0319cdbd8b6d41f83166e7790764e013293543cf7e',
    currentSha256: '0d2d750f68f9dc24d766d4a2136f3e71a94af42cec4fb85066e7a26a7d60f69e'
  }),
  'scripts/verify-xeno-trials-stage-hazards-v188.mjs': Object.freeze({
    previousSha256: '922fe4af05e466b91135b1c7f7aeb30b74c8265788718487dea3790ad7aaa081',
    currentSha256: 'cc57b848831be9d048808bceb45fcada6cb03cca1cf8de054d3e720cc60d967d'
  }),
  'scripts/verify-xeno-trials-supers-v148.mjs': Object.freeze({
    previousSha256: 'f9391f04e54787882823afb4201d5611c48ddad1ab72678a5926ae283a93e4b3',
    currentSha256: '1f696818c4928ed5d445ea9ab105897962abf77cb3ac12665b9ce2e38d984a86'
  }),
  'scripts/verify-xeno-trials-ui-v186.mjs': Object.freeze({
    previousSha256: '1c74c02d41bb5fd2c6aba4135eb3c5b89546afb9057dbfb9cf90be40d4e0cf6c',
    currentSha256: '2ee7b6cff3f1352b50a3e086b398be91643c23fca0569f1cc7826daff01fef95'
  }),
  'scripts/verify-xeno-trials-v145.mjs': Object.freeze({
    previousSha256: '51b812939768ca3af6d0ac8cd0875292c2e1085d80ab626983f91a193204135a',
    currentSha256: '6969fa5698d071f100203195b20915538d8baa8b6cfc91bf74b82792637594e2'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '8a0c8111b7da2f217b3df94b541332c39d58fd36a0796feecc61c1b1c9bac7e2',
    currentSha256: '7c66d672774c09a444c3da6e78fb707eb0e647d0e1d78e1adb2594cb6534c6e2'
  }),
  'src/i18n-auto-v185.js': Object.freeze({
    previousSha256: 'efd03c160bef3d4fc96c7480087e736b99b6a2e9aafbe88db0d03f486e9c475e',
    currentSha256: '78de41b2bdeda2ef697b9f06cbb5ce2c32913afec72bcdbb2f08fa7ffd000d9f'
  }),
  'src/xeno-trials-action-atlas-v199.js': Object.freeze({
    previousSha256: '8e1eda7b2baabbc380c868eba4c59293afceb7c3458a46bcdc6f62b1d1e28141',
    currentSha256: 'c8b2286d35a331be77fb1e9cdb1457759df9b19c696e014d023d13e35895a006'
  }),
  'src/xeno-trials-animation-coverage-v199.js': Object.freeze({
    previousSha256: '0331c15ba3e4bb62768002693021ed6c4b4b871d81ac038917f41984d2613c20',
    currentSha256: 'e0dd00becfc2edfa10d29b135d4b01df04b31f6d8053c40fde9faf68c54f266f'
  }),
  'src/xeno-trials-audio-v189.js': Object.freeze({
    previousSha256: 'd1de5ff5d208c1ec22c18a7b72fed2a58bc887e39a4211a9075d299e7ddfd5fc',
    currentSha256: '32627b715eba949a7e659aa26a70378d07d0943f06b8af7e255ac8e9b8e39451'
  }),
  'src/xeno-trials-capture-v163.js': Object.freeze({
    previousSha256: '2c7fb5a5111e6d2ddf5b89baa5232dc613767708ed523fc531a2ea72657cf775',
    currentSha256: '25a6254899e601bb917fa1f61b0d67af5e2242cf9a51bb70f5a1b523c0673a14'
  }),
  'src/xeno-trials-combat-contract-v186.js': Object.freeze({
    previousSha256: '545602a7521f147f4597103135c359049e6531c031eaff51e676428fd8498f03',
    currentSha256: '5f6937691bc98819dc14f041656043ec3e35b36b141af55e2c3157f0fd79c895'
  }),
  'src/xeno-trials-data-v96.js': Object.freeze({
    previousSha256: '35187237611c078a13f9710c72e8d211fce5db1be63e45d7f4b17f4904f3bb7d',
    currentSha256: '75afd4a57805704c9ee0f523c9bb19cbe37a7ac8e96fd52e8ca493e0ed5bb401'
  }),
  'src/xeno-trials-duel-checkpoint-v197.js': Object.freeze({
    previousSha256: 'efbf6a21a06da266f0a98138cf2829411284d75514f2a2a01cf294dc728d2863',
    currentSha256: 'c8863d269e03dd16144962cdee70b2e9d0ed0a0ae49ebe094c3e9ba418129e75'
  }),
  'src/xeno-trials-engine-v96.js': Object.freeze({
    previousSha256: 'c8cbc099dbd72e1c7e7bb651f88599e41f9066fb80a6643bf46343944eb1e9c2',
    currentSha256: 'ae8d92221849c3e3e43aeb5dd9506a0344da1bb7e145407ca6e7cdcab65a83ff'
  }),
  'src/xeno-trials-gamepad-v186.js': Object.freeze({
    previousSha256: '38ab717dc76d75d12cc73cb376980d60dc3d5a6a7f161f833b0b4b740490dd5b',
    currentSha256: '926fd32a8642bf024441c508771ef7b2f51e40c1bdabc8fb05ed59cb1085d007'
  }),
  'src/xeno-trials-grapple-v153.js': Object.freeze({
    previousSha256: 'a0d85cfeb6cac1b3b97f0334ca7656c324f43a9077cac04b22600fdf6cc6529a',
    currentSha256: '5361a716c52270bd336568e6c083da917a71ab92d9776aba06063f6ab14ad850'
  }),
  'src/xeno-trials-horde-checkpoint-v186.js': Object.freeze({
    previousSha256: '7e79e9b1dce5df4fd7f0765f48f258170af4b7b101ea5786f74dc549c8188861',
    currentSha256: 'e0801c903c011bc405bb25f0bcb5444d48ea4d295d9350f381ede4a43e7f15b1'
  }),
  'src/xeno-trials-horde-ui-v180.js': Object.freeze({
    previousSha256: '56d91c673b4246c208fe1aa45f125da8b5083a80f549993a1646883a5be45eed',
    currentSha256: 'd763f258f08dabae261c54eff3dd43c9f4ac69707a173d29dd755fec053fff71'
  }),
  'src/xeno-trials-horde-v180.js': Object.freeze({
    previousSha256: '1620a7da6f7f45b9ac8d68cfdeeb3e749d4680c1e5361882b518f6b4d974c9c8',
    currentSha256: 'ca16df3ed8851afabfd25316c2cb6dc202533fdd22c90d041ab7b6cd52db5bee'
  }),
  'src/xeno-trials-modes-v119.js': Object.freeze({
    previousSha256: '03485b8db260cdddbbce04ab4c2f622bccef7c7fa1e615043b605d35d406e232',
    currentSha256: '3dadb07630b15bfc81dd28dcb6458969d8617a14d887b39387394f847fc168e2'
  }),
  'src/xeno-trials-operation-presentation-v188.js': Object.freeze({
    previousSha256: '2baeb561c78a7db4f5d33e7d15671a844f4b688b2b0aee88219eff22004074d6',
    currentSha256: '0daced2fd050c936f2976179d9d6bad24915e4745c61f70332797b2c709d2eb8'
  }),
  'src/xeno-trials-operations-v188.js': Object.freeze({
    previousSha256: '8048575ec19093b452e2acb5e0414bb9e3861ad7c7db2a983ea83199136e4375',
    currentSha256: 'e2006ea6b3824f144b0d4a75cef230445352e858207cb759b06b5e350aa2169e'
  }),
  'src/xeno-trials-pilot-sequences-v197.js': Object.freeze({
    previousSha256: '32336bc74e228cb36415260dc2526d36fcda0988abc809e09aa4c1211cad7f47',
    currentSha256: 'fa647c7d1fc602d889740a553e89b5e6bc8be5824a2548946eb7085baaeb1cd5'
  }),
  'src/xeno-trials-progress-v96.js': Object.freeze({
    previousSha256: '9d2384a6e568d63ecc1d0280e03bf6ed6b166b9a86d227dd7e912d81920bc8bc',
    currentSha256: '0551472ecb9e156c2950f5591ca6738688e7fc78d32dc382e4c9856b3ab910d6'
  }),
  'src/xeno-trials-purge-presentation-v204.js': Object.freeze({
    previousSha256: 'bc92b566360aa7e7022f31d151bacb371482c26ac1e109cea07c778dcbd44fdb',
    currentSha256: '701c6c8982504b279f34d16e05078a90644184ead2d779731a4ea8c1b0c585ff'
  }),
  'src/xeno-trials-reinforcements-v201.js': Object.freeze({
    previousSha256: 'c302c1a04b7254248cb598b0c9c32df8330a85c877896bb19cad9545b490b0e1',
    currentSha256: '3aadf9c5101dbdda89eccf3e6ccdc5dd4e3399d4e16a065c26a5a852a487257b'
  }),
  'src/xeno-trials-rig-v154.js': Object.freeze({
    previousSha256: '014776eebd5748f5b1b16fd04c0e1cad419e4a7a497b2f922f86817801be887f',
    currentSha256: '045a393cc0bdfc43600052b0899926b1a88233d90453be045a422fd07eb2c5e0'
  }),
  'src/xeno-trials-roster-v179.js': Object.freeze({
    previousSha256: '2b0c7eceb3acc605fb2077767b5fa5e9675fb7daadeb6f9b46067627e19c7234',
    currentSha256: '56d3c1ce3ab4153748bc02c89e6e78359cd93a17aa63aa6c52d485f97ea27f8d'
  }),
  'src/xeno-trials-runtime-v96.js': Object.freeze({
    previousSha256: '9725d80048699a6399b69a765c9d6b4dc3451014bf049b9b9f92484e53bdf6a3',
    currentSha256: '1eb161a16877c22414cd391811998ee6b3f5021a4df49cda9b214744d2a904a1'
  }),
  'src/xeno-trials-scale-v110.js': Object.freeze({
    previousSha256: 'de01e4cf4c1e63693b3d7599c97e9d5af45a85ce9cc8a2a071582e37deed794c',
    currentSha256: '8785d36880dd22778f0f7f4ac463ce35b4fe2c049d0f0bd2f03e45b6ba1aaca9'
  }),
  'src/xeno-trials-sequences-v155.js': Object.freeze({
    previousSha256: 'ed140f0788d4d13b91ddd0aaa8a955c7ca50507185f9eee3debd537385ad2321',
    currentSha256: '185007daf80db9d232f66ffb8c6d5d2dadf408870cf59ca9f601e582c4ec41b5'
  }),
  'src/xeno-trials-sprite-atlas-v188.js': Object.freeze({
    previousSha256: 'b4173e052eb172c136213fd5fbb8519dc448b376719046287c9d63bd92bb528a',
    currentSha256: 'fe502fb242864d6ae8e68aa73344ae85d81de7f0baa84399e7349b739b2ee037'
  }),
  'src/xeno-trials-sprite-atlas-v189.js': Object.freeze({
    previousSha256: '5e17f98ec7c4c27c6f567d11a88850cda3defcd5866ad7aea1da75bf727b2b97',
    currentSha256: '67028b81b0285bdf40ccb7d4e1350efffa950ca26d5d8a3e864cad4ecd365caa'
  }),
  'src/xeno-trials-sprite-atlas-v191.js': Object.freeze({
    previousSha256: '1a871905320679057363740920f7f56ad087b3a29a781574f211cfd3f34e2256',
    currentSha256: 'a049d3863e0fd77bf3a58d750707e5d69213c3d36603ce7f2a4d0a6d2c9e2cf6'
  }),
  'src/xeno-trials-stage-hazards-render-v188.js': Object.freeze({
    previousSha256: '7f8e343a6726d02c38228b1dcc9a2ca584fb0cd9609d19901fad89377c48ae08',
    currentSha256: '578f36faf3ddd7b4e7ac814f9418a567a521cad97106b6c0e543e33088e3a88b'
  }),
  'src/xeno-trials-stage-hazards-v188.js': Object.freeze({
    previousSha256: 'aab48e1d966e6bfe202d9abbc17d7d4aa09c0bd0c87fc096e0e05091988755b4',
    currentSha256: '07ce7bf2e0b5c3744a7375faaf6f8acf6eeec72c0d57e5875030a767fbc31560'
  }),
  'src/xeno-trials-ui-v96.js': Object.freeze({
    previousSha256: 'ee90244bfe1a80290197d17533bc34660637c30632c1f7623eff6ab85c3e3ca0',
    currentSha256: 'e942089d1b30c462e85ce4364719f5710c9226ea5acce24f06197d6b13037d87'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'c71959fa79a88c58a65684bb575b4c22bd39baff29468c41ecf1eaeed3193c73',
    currentSha256: '660aa0111ee20e49de3978fa915af32393386e69beea22f801f9b25b08f2e6cf'
  }),
  'xeno-trials-fullscreen-v119.css': Object.freeze({
    previousSha256: 'bd5ef078de84720b02e7a08522b89fc11632aa606bef3eac5287a545a99c324a',
    currentSha256: '46baa0fa5261106a11bbdce821b63dee44cc0294e26f5466bdf8eec57e87880f'
  }),
  'xeno-trials-v96.css': Object.freeze({
    previousSha256: 'a1744d001fadd8a2ea3917b5c79cfcc3a4794987c0ef9e8310c23389b0acb15c',
    currentSha256: 'be19ad7cb374b22a50395d592da831503566c9e70904e24695a47d0104219fc4'
  })
});
export function reviewedXenoTrialsV250Port20261206(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, XENO_TRIALS_V250_PORT_SUCCESSORS_20261206,
    'Broken xeno-trials-v250-port source chain: ');
}
// END POST-PASSE-12 LINK XENO_TRIALS_V250_PORT_SUCCESSORS_20261206


// BEGIN POST-PASSE-12 LINK REVIEW_DECISIONS_D_SUCCESSORS_20261206
// Review lot D (2026-12-06): standalone Xeno Trials edition (XT-250-a), expedition voice layer and Blackout EN (RM-5-b-2, RM-7-b, RM-7-c), Hors des ombres return, depot-road trench (Q-IF-4-c), dev-launcher language carry-over, Earth favicon.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_DECISIONS_D_BASELINE_20261206 = 'c2cfa0209e3a91db0ac7cf48fcb1569dfd2e01d0';
export const REVIEW_DECISIONS_D_SUCCESSORS_20261206 = Object.freeze({
  '.vercelignore': Object.freeze({
    previousSha256: '61fb49ba0ba05b9cec501ba77341a057c2c15e5b26f3f47401b1e9ed1a388a4d',
    currentSha256: 'c2552e9024e06ecc5f0628cdb48ae265047ab657e3d7c68c7c9b6561738b4e6a'
  }),
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '0cdb7648e5e2872a8e6ffb142f015b3c55ce5b405f2ceaa23edde0b5f39bd309',
    currentSha256: '8cb92b7b40aea99e80bafc855a37a92f2c3d5d8b0dd5082da513c1d10081bb83'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '6370fc9f63ecd5f4c8b340850ac324b15969114b04e9c397345ee6dd0daf42e3',
    currentSha256: '662ef030275160af0cd7d302cd3ea017eb966235be5f680e0499775f0090d7b0'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '58d01df0d0e21d771da5879477a88d3fc6517f3395ad2f3812c7f23bac24fab1',
    currentSha256: 'ae6397559f5d4d9514911266c6a24099a6d2568a426a4e7150a541a3956ae237'
  }),
  'package.json': Object.freeze({
    previousSha256: '576673c64a4c808ccb5ceee296589e9989e1279a1bb82077c7b472470dc72751',
    currentSha256: 'edc5e344d91030e6ce4119b746aa2afddb66dd0438ffe4c4a1d93f9facb5a2cb'
  }),
  'scripts/build-release-v143.mjs': Object.freeze({
    previousSha256: '543c94f49e114898172704ba6ef34958fab6db193093980932f4ebbbdedaafa1',
    currentSha256: '8129345d7a6ad9d6aa2233b1df9e811dfad4655256cde5d39661fd04b8a053ce'
  }),
  'scripts/build.mjs': Object.freeze({
    previousSha256: '3ed5a3d06a19f58e97c721104415b9f5ea8af367201419fc98f2478d82920263',
    currentSha256: '463e538389fb245cdebf178c53c031febe441a21508f518c4630bc9a07f990b5'
  }),
  'scripts/dev.mjs': Object.freeze({
    previousSha256: '8ee0bd60213fb32466ea77a3ffb9dbedd6a36b1ca1be646fb54ac9c8dd01b91a',
    currentSha256: 'f38c009275584673add35bded4576e38cac3a7743a65aad470acdf0f126a44b3'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'b2247a6f1b6e6ec632532c17c3290a7a538478a98007a6b2098d4fe86ff80f64',
    currentSha256: '4ec08cfddc261cea4b7df77a2e8c5286acd4afaf491abbd812e891d3387fa37f'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'b0b56b4ecd22f51db1dbd7e946133458ef84991dd28440a2d9c45a88032b0ba3',
    currentSha256: 'dafd116035f7e2facec025b58d18d627a18f498419b9700246ffd9c0df4624d7'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '7c66d672774c09a444c3da6e78fb707eb0e647d0e1d78e1adb2594cb6534c6e2',
    currentSha256: '90034196b369c585c28d74d5802047e15bbfbe0faffbd2cbd29deb6501a47997'
  }),
  'sw.js': Object.freeze({
    previousSha256: '660aa0111ee20e49de3978fa915af32393386e69beea22f801f9b25b08f2e6cf',
    currentSha256: '66b85a2e393b6b6ec493d521fe068f5ce23107935d4fa8daf09c1b3dd99bebe9'
  })
});
export function reviewedReviewDecisionsD20261206(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_DECISIONS_D_SUCCESSORS_20261206,
    'Broken review-decisions-d source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_DECISIONS_D_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210
// Exact successors of published main982c; no prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS8_BASELINE_20261210 = '982c2ded572e8d64decf3190c9b6442ec5317fb1';
export const BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210 = Object.freeze({
  ".github/workflows/full-release-v143.yml": Object.freeze({"previousSha256":"1c0bf66495624bdbe6011d2f4d5a0966c84f3a3d9fa6134023986f6284eb3c37","currentSha256":"0375eb19952e233eb56bcad746384d38d801cb00b848290f75a28e4d149797c4"}),
  ".vercelignore": Object.freeze({"previousSha256":"c2552e9024e06ecc5f0628cdb48ae265047ab657e3d7c68c7c9b6561738b4e6a","currentSha256":"aff4d0aa2b951aadaf3fff5adaa89ea1c7b026e350cceba5d7cee6b04f7c8978"}),
  "archives/dlc-hors-des-ombres-v010/manifest.json": Object.freeze({"previousSha256":"6cf308b61353541b18bfd8583435da4afe2d874875f77b7a6600c015622420d5","currentSha256":"42240982e5c698d33258b56bf4691d41a1b4e52b8e6ba87943fa10dcc07951ed"}),
  "dlc/alien-blackout/expedition.html": Object.freeze({"previousSha256":"94d05664c163189dac63dbeca5e27d91a84db711c1866d5e434afb685c2abd25","currentSha256":"b32d6c153ff420b7e9d5aea8c4cfac238f8beeb5917d90a3b5f1ec8deaf77c68"}),
  "dlc/alien-isolation/fidelity/manifest.json": Object.freeze({"previousSha256":"a1d005d0d20cacadb2ebdbd669d1d259170d0d2884211792976d3896c87914cd","currentSha256":"389cfb7384693875ffaad4f8593a938ba74ca126e7b93935dfb88b77bf3f6ee7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"1b66f93b812a38473d82be2555645b2ec99a18a38dc5b723fe60c8da7ce42de9","currentSha256":"0410166d4ded838c765db25eac2ce50ea00e9f0f3f38e88d0a69daf5bfc36516"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"06683a82cbfd031c5b4d80ac191153a9922ef84f4abafb5e1b73cdb60a9ff4db","currentSha256":"976b8590b38cbc7a6af7abba0ba5923ef405e7da80df3ad2e627331a65153e89"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"1b522424fb362b4b6a1de002b4ce3d444f2ceddb663cdbcbe4f6baf637f7dcdd","currentSha256":"9d2d251e6594fae92b593185ee930161c63cfbbc625ce1aa42430d3147357446"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"b32dbea98117d206dcd27ec08a52931a36a05c02498c7ab41a14b992abac9396","currentSha256":"e8c598833b10fc7835a10b8e1d70d2b1e52feab70b10895da7f565ebf3140351"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"e7b298701aa38f562de1883dddd756b86c0bc296cc657c0ee68682d8b8caa0d9","currentSha256":"1b0bafedbfae1fe070927de4bd9525995458fa961d7c225082e545958995ffe7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"c26168ee2c48c56fc04eeb2c3f33530d4e06e9f193a3f5194bda0f8063eb8d89","currentSha256":"a200a9636d998e811ccae2af4f15e85c49cfb9bd530a92d0b078a454e182d1b8"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"ec2b748cdbf13e3fbee8538c181bdb414ab13ce208158fba946c99f7b324ff14","currentSha256":"372307d8122f1daa293eb4af831d84c17b35f8393017a06a88636589b5d30fd5"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"894a846e769d0b71e41b96bc8165bba899b305a94ea405a986cb15d1bc786ded","currentSha256":"b762495ee0bada04eb4339149708796ccd5b56cf9d1f0ab503fbbce369f32015"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"e556463eb8912c3c8a065250c94d9d81583945e9837a82c194244ea50c94c6f6","currentSha256":"c51d533953ff841d1e42d2e7fcd980e4e4f0ad6fa603e08dc20d94e7b1b70255"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"232e26ca7e4d7449f399b83c43f19f9607371c572857c45dfe2da74e75a6b3b8","currentSha256":"d89b3b2fac3286d9ce35b67501677828cb41e84b7a78e44079e2924da175042b"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"49e4f088df6e7a4ca8a6a2d7ee693bb02ef92af2ac3fe2f6993346189252b070","currentSha256":"c0f691465f2b85301953557dfa5f64bd1ac1f220f921307ec20864f7a09bb493"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"bdb5718911626106cdf99fefe8bdc5c7981d7d55003b2d76103a18f92144cd04","currentSha256":"aabcdb99b715b962eac0113d2b337fc0d67a90b1fd707ac00aa2dffef1140b51"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"3a4efd13b00b2d05046747913efd7b11859caeb9afe03ab7c88c0bab47406aea","currentSha256":"9d5e9dc29d60797015205bed94bc1365da4062cf3a87b52c292c02013167abd9"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"7de409ede92d055593366e906fb8582711ec1989874bd857a4d996d83ee72bf9","currentSha256":"b79ac9a740092ca4b10708425dbcd34fba38eb98ead651630e2530a02f6f223a"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"0cd5dfb5f5cc36199a21e9c2d44f7491fad99e458d1e75ec26452c2713e76ed8","currentSha256":"b70027e30a2915590a9dffce1e1bc6743a2a703a35efc777022ec9c4f3ad02e4"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"935b94faa9c3a3fef7333253e7695425f0251c7c850632addf96f3d0a508c39b","currentSha256":"05127cb6a728827432dd3896d4bfc1e301037c83af06706314cb21558ba41736"}),
  "docs/covenant/README.md": Object.freeze({"previousSha256":"9842f7126ac9491059a0f7ac066e6c4516ffc947e5cb43a5e27552a5c5f1b8d7","currentSha256":"372a32ca6b29b4908248f3d30810cc0a3362227bb52b1d5adf6fbb351a617bb8"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"e46d021d9f7b8b244a53b12ac647561d2d0add36cd50ae11469d21c6eda014d6","currentSha256":"27dde77be78549a5819113d4c8ccf4ff8ee59e0e4dde40835cebb61b24c06620"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"b6bca218a7743e7f73cf3b9301dd93ac6c93adef9ef107d2b6f5f0686796c422","currentSha256":"da60b1ad5ad03bd04b5a23005961b8a13e75bd104c3c3d7c2faa45e177bf0858"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"4e12f1977e1a74aa9c4f6b58f470cd9c743c6ae541294f80838f4e2bce4fedc7","currentSha256":"880ee4659fb4abcfbe50337b57293c2e255cb614da082c77360283ed75cb2b3a"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"4ba8857f9d4660d73e7cb42a56e3ca14fccb9449c2dd7e7367646c58829b31c9","currentSha256":"d2dffd722450d494c2ccd736bd4a4126dda334e64eec52d1a65d41351cb7a6db"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"687639c6e5da57b73ece128cbe9d3b20fe3af2be49819fd89b249649911e3881","currentSha256":"b9fcc62394d498a98ef059aa661c1d0f4be3f77a549719e505dca1341467ee20"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"142754b07783db17d3f2f1cffea5e2eda2e9d304d4ee2f8bab38ca6ed9287204","currentSha256":"b9db73163ee0669f4848a4889610083912ba1d1d30b1ad0f6a1a64188a47f401"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"97bb303a9bc2341d7c9e75697f24d87b0e18603ab298a1e45f4111289135ef1a","currentSha256":"52a547015591529ff757a7d4e4e197739c8a9f81265d25cedd6d88d93fa640bd"}),
  "docs/development/alien-isolation-fidelity/README.md": Object.freeze({"previousSha256":"bad26cc6e68b0c72c8bd48deda81b4f8b18ab95e6a46a1574abc8a9fb01e1aa2","currentSha256":"1dcf22811bd37e3a660ed2fc6885dac139cb0ddd01ef16450f6935975aea813d"}),
  "docs/development/alien-isolation-fidelity/coverage.json": Object.freeze({"previousSha256":"79be0575230d762ada1fa6d9b7f2f09b39d874d90d25dd85cb1c70f8b5829bd4","currentSha256":"643218141b029dbab84c4188fc52e3ab499029b1ed48163e29fe0ea7e1f32286"}),
  "docs/development/alien-isolation-fidelity/index.html": Object.freeze({"previousSha256":"df68d5867cd535b609517897ca8d8f23c1d8ed64a42d845a09eb2c539f1c23fe","currentSha256":"e7f26e05cb3375fa5b8ce97e5b222901f6f234b0324c3cd5a0fa636707894e2a"}),
  "docs/development/alien-isolation-fidelity/source-assets.json": Object.freeze({"previousSha256":"e905a54ad1da9ddb401ffdf8ecad8bd8ebd0945c46d775c4df2a96b9a2647753","currentSha256":"bf7f49865e46c0771e0b17609c115de8c650c16165fb31799599966a6d0e338b"}),
  "docs/forge/xeno-trials/backlog-v250.json": Object.freeze({"previousSha256":"913c858e02d71df4feddebb0c4b4d8ef45c904bcae95b4c3cfa11fbd4bad4f2c","currentSha256":"df6942ff618258cfb299d752dc881c62dfaa46499128bf275aef5ad18567b372"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"1ea152aea602e73a0bd32375075dd4c62a304545cdd6bb6c4d847e7cd86922c1","currentSha256":"3274c532ef3a31a501eb52cd061394d1455b2417a3325333ffb60709335e14e6"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"1101e680c0007bf25a5ae3719cf8d9ce21db3dd1ba95a889e9dc2063eda09bc9","currentSha256":"af8156d9e592715a2561a82f9f970f0456722e59f7c5ad4998c3cc5b0017e924"}),
  "docs/mer-des-chagrins-20261126/INTEGRATION.md": Object.freeze({"previousSha256":"cfc5383245cb9381eafc4f48bfd734dc5ce0923b7dface4e9d9c530f8423001a","currentSha256":"7c0a7de6e8c50d804b77d8335172c21b6fa85c056800449ed310d809e22e5bc9"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"ae6397559f5d4d9514911266c6a24099a6d2568a426a4e7150a541a3956ae237","currentSha256":"e68b0abc475ddad695dab11ea4c80da479eede0a64a14904968cc34d0870b748"}),
  "docs/narrative/dlc/out-of-the-shadows.md": Object.freeze({"previousSha256":"c364935fa68bc807e3db89343f3f197d445c4ca523ec0f7b77ea9f13ca171a18","currentSha256":"09e3b26a47e5df5433d1c4484518e447520a5ec5ed805455f6b62ac14dbbcb19"}),
  "docs/narrative/dlc/river-of-pain.md": Object.freeze({"previousSha256":"56a0a72cf402bf633e711ffbb682c70caf1036243a1697f2d57f2d3b1b90d7b3","currentSha256":"04ade7fa94e0d7f85b915c0cd6ebf308aeb15c9033a87ba8c5a5555856a48865"}),
  "docs/narrative/dlc/sea-of-sorrows.md": Object.freeze({"previousSha256":"3da8e343b964524fd8fb62fcbe20b576722d3b5bb6441c076f6505d99c966c5c","currentSha256":"9a08858ac83045842d09056721a2c20827320ef0a890da077a0e8aae5d2aa5b7"}),
  "modules/alien-earth/v12/index.html": Object.freeze({"previousSha256":"ec1cd8d4f5c8c882d5a8cef450bd4a18cf1cbb90b98f048a34041f35b9c54c6b","currentSha256":"bdb9e7c35ca7e34378a44076773dc96a7a4733182d541444636b8571d57a50b8"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"a297b75c75c3fcca584733396937a043c5f619da638d10525ef3bfd454928577","currentSha256":"6c0321c7804470b16ab9aa30727dd7349a6ec02f63e737d9c6bdb0e95fbfc0fe"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"8edcc70e8b181dd3eeb7378f835db1e6d04d37facaf29e0ad55d0f2f65fb659f","currentSha256":"5487f5bf2b30f20720ebfa3b6d1c2d686a34494460f1a5bafe14daea80efa908"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"f80bdbe44f30ef978ab4880a0022d266c990f1ed18fcd70b12f0e0bf84d6d103","currentSha256":"0a386671f9de7bd8d0f746933c69e4ed0ea30c1432f0e595433d5ba24f466cc6"}),
  "modules/alien-isolation/README.md": Object.freeze({"previousSha256":"8047f3bf5227206ecd78e9cffafd5bdeadc1786dd7c3c853e1caa2a1d951c3ef","currentSha256":"6572176eedc17f95ec672ea9e7824dac476c73c35461fec3d041630c317a910e"}),
  "package.json": Object.freeze({"previousSha256":"edc5e344d91030e6ce4119b746aa2afddb66dd0438ffe4c4a1d93f9facb5a2cb","currentSha256":"9642b60a56249ae9e1cb64d41e2d83ee7f97311c871d6f7ea28c6b317aad8194"}),
  "scripts/build-alien-earth-dlc.mjs": Object.freeze({"previousSha256":"3363fa1b037711ed0d4f878dbac49aa6f6afbfb14d01f0b1637fd0f675dc2635","currentSha256":"daff952d74eef86ed608193dde341861b5bc55880f48a6ed4e101adea0fc0cc2"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"4a9da0d050ec934ef049aeb898f848909f3e200883e3ece6a1779e42c2034eeb","currentSha256":"654638084450d3e76a60b329fd4397259773762002692dbbd11da6deff40990f"}),
  "scripts/build-dlc-avp-2004.mjs": Object.freeze({"previousSha256":"61edab506ad4b36ec0f237e5cdfada136cf56c7adf871f65d410241ef25e75fd","currentSha256":"d3eb4f22b06a4876a80241a0e94edc748ea2c433cdf816f614ee9ae20bb9eab0"}),
  "scripts/build.mjs": Object.freeze({"previousSha256":"463e538389fb245cdebf178c53c031febe441a21508f518c4630bc9a07f990b5","currentSha256":"2aac0b28d494b344602905667a8def70daaa1d279eb8fc0ad3d84d1fd85d3c7b"}),
  "scripts/ci-workflow-fixtures-pass5.mjs": Object.freeze({"previousSha256":"46dcc877b979d45768ea394e5f4643ec6f1ae7c802675eec7ffececd832d0d40","currentSha256":"fa06ccc34cacde49111d4385d9ba1aa6f1da0e9a27e2f509c06c34168163688a"}),
  "scripts/derive-aliens1986-raster-v116.mjs": Object.freeze({"previousSha256":"8db56d08dbb861be42de750499998df4908773aea2c6bc5027e31060bdfce1b1","currentSha256":"59a292fe83c8d3f5ae027a38227977847c6ecb0a452cd4a37db2023ddb678f33"}),
  "scripts/dev.mjs": Object.freeze({"previousSha256":"f38c009275584673add35bded4576e38cac3a7743a65aad470acdf0f126a44b3","currentSha256":"05513d13d75bc5ac9448fe740c4433022e577dedc1d283cccca41b944fcfdbda"}),
  "scripts/dlc-admission-avp-2004.mjs": Object.freeze({"previousSha256":"631b1c085e1e94779c72c19ab544c2b3c5f06b7d5c0934c1e6bef20f6cef1207","currentSha256":"c19cca5417afafd73b6b4184f67549027a632ca80b4ea3095d8363e1fb657da5"}),
  "scripts/dlc/avp-2004/MANIFEST.json": Object.freeze({"previousSha256":"f0e9001f450dab9ede06c3823130b84665dbc3d7218c26a65823fd40b7fe6adf","currentSha256":"1926e804a8eb0080d90406bed3c48f0f3ece72408e6a153b370c8746638fcb41"}),
  "scripts/dlc/avp-2004/web/app.js": Object.freeze({"previousSha256":"9fe935c558c3208de4782357818110341bb623ee87b11a1b898df530904897ba","currentSha256":"0ca27d82839a05ac6b79e6b45d06558818e2079f830a3109ddd51242ab65b527"}),
  "scripts/dlc/avp-2004/web/assets.js": Object.freeze({"previousSha256":"15a883ef3dc5628f37a2f131eac9859a0c8b0b4bc127da8ffef8cfff116e1cac","currentSha256":"194c92ecc684d4425a3979307f5f6ca3ebeff1045e2581b0d067e06d928d1bf9"}),
  "scripts/dlc/avp-2004/web/style.css": Object.freeze({"previousSha256":"5fb344583fa2b5907f5295d378318c2384ae97274c8e8bbbdab3a05a345fe62d","currentSha256":"40839858cb757587c13f95aebb20f76c28c024a3e196cfdf542167c30647eb12"}),
  "scripts/hors-des-ombres-admission-v010.mjs": Object.freeze({"previousSha256":"480a688f081bab65f1c2c4b8a398b21f6a2e6636622ad83f51085dec937ada4b","currentSha256":"ebb026459dc61c9c6eecc2d6fd4aeae7a0e98832c8c89ba413edf442f11685c3"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"d5ef624898b02deba3f063f6d7bae50b16cfc2fca06cb6e36fe4d07a1621a54b","currentSha256":"b061933befa5dfb6d60dcff3b48506974d4bddbfcd0c27abd564d1981bc5b9e6"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"46104ee99825380a806ec0c2c3f42175827755ed76ad15abb45917a11fcfb967","currentSha256":"c65448dbb03563c0f6f9c27f674a866e30ec06f7189775faa1230908feefcc21"}),
  "scripts/public-alien-isolation-dlc-admissions.mjs": Object.freeze({"previousSha256":"c17a3586969e0b7e18403de83c7e3c61db477787f5ba06bc7deef0ac4b0dfbd9","currentSha256":"430f8827d41c9084c60f4cde31f24a003de12fa35951d6e014d3e8be42872aeb"}),
  "scripts/public-aliens1986-dlc-admissions.mjs": Object.freeze({"previousSha256":"e0c54c4f2265f92fb5523cdd57651cfe9d02240005333724ecad51a517b21ed4","currentSha256":"1c9a4f7e864f0cf3ff631e779bf82600876611656437fc7f89743b49f40739d2"}),
  "scripts/qa-alien-earth-integration-v12.py": Object.freeze({"previousSha256":"f344b830847effd388586ab377c92cf5ce2462359c9feed6915db3312b652dfc","currentSha256":"4f0db1c728ab75203e1058c62d8e5a35c5a60c3c94f4312ed856bd2fa489c066"}),
  "scripts/qa-alien-isolation-integration.py": Object.freeze({"previousSha256":"1204d862183b4b3b6021066e854dc3b30d5a4dac890da6f7d24a5bc8769822c3","currentSha256":"cee371d8170015de709a8ee1a9193131fedcf465b6fb9d2db7d32ad82ff9b838"}),
  "scripts/qa-aliens1986-integration.py": Object.freeze({"previousSha256":"6816dc1d81cbbcb0925a351a8aa174f5a1742be09a8575117afb25dad8399bbe","currentSha256":"ec37ef31bad167087f3ae05ba726c298d61e31d5f5f2b89a684413049937df2b"}),
  "scripts/qa-audio-native-v162.py": Object.freeze({"previousSha256":"25b9f61d43375cdb14b339cbde91521127312a07c08e292aa19b93121e519c43","currentSha256":"eb524d29aad4e2bc34afaacc80c5d8d630e03cc36220faea38a07426725ddb62"}),
  "scripts/qa-black-cocoon-browser-v158.mjs": Object.freeze({"previousSha256":"fc5b73f2315d19766cf1a609066f3f4fa89b557caf64e6b4e4bf618e1702cef8","currentSha256":"ad39bf8238b0b8ca95ef7ab956ad10463bb7044faf4dddbfc7b2175452095f6f"}),
  "scripts/qa-campaign-convoy-v161.py": Object.freeze({"previousSha256":"16cb29a0aed50b4bdb10045b91ae49ccf352383867a960406c8855988f06e26c","currentSha256":"670ee9b2bc7befc7de22088f87857ca4d04a8e84fee364a8e38f98d20c5b8619"}),
  "scripts/qa-campaign-lethe-v163.py": Object.freeze({"previousSha256":"0e1f4f82d76611b55609c215a0d2457340cc168e9321bdce2af3a4a8164645a5","currentSha256":"14002ca6bf515310fa3ada07e9b27f4fd6cbd136b4f8c07dbaef7dc5fac239e8"}),
  "scripts/qa-campaign-story-v160.py": Object.freeze({"previousSha256":"7d3ded62763a4db3f5fa1a2554c91d46656f87d0f18459896e2b804301ee3e71","currentSha256":"cd2056924c5bb4a689f4d18b15f6c7a70bbcc5d8db449df5fed6524feca2295b"}),
  "scripts/qa-covenant-v011.py": Object.freeze({"previousSha256":"3a0be396d5621aac40db51a0d9aceae3944b1ade609e3d3e2656c3a0ad7850a8","currentSha256":"19b8a26f913e807e09331f42470b73a4ce91de460fe7f4a19079c1ced09b998c"}),
  "scripts/qa-dlc-avp-2004.mjs": Object.freeze({"previousSha256":"901213b97600b6b202354db8a2a65c17bd4ea9ee3724bceb2ed74df275beb316","currentSha256":"62edb09c4bfdfd03dd78a2b9988cecaf6775b658ca0f97725d8f5b097ab54846"}),
  "scripts/qa-fiorina-native-sprites-v115.mjs": Object.freeze({"previousSha256":"0a74495408ea8518ff9eb3bf6fd2a95baf95b9cbc1185e3a52ac8e57747979bc","currentSha256":"f30db6d0c4b5ba5769f99b5f643fa3f436e9e1342b8c4fea6e0083fd832435ac"}),
  "scripts/qa-hors-des-ombres-integration.py": Object.freeze({"previousSha256":"7e4d4f0002da17c04640d9ca457c99f8ec01ee16420d3b142d12b3558cb8d4d2","currentSha256":"08cb35d72ea6537ab244c8641931f1f4978daa0a05d0bc012a3268ff6057e6d0"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"aea612bfb1adcc62738dbf32d8f42bd67c4b613a4b5e7c63db7ff1cccf2f71d3","currentSha256":"20cd7d5afc7cbb225134cab85615cbe76051a9045555c974d88b37e5ea3bcae5"}),
  "scripts/qa-native-rig-catalog-v163.py": Object.freeze({"previousSha256":"9a9f4f2dda0926ecdec49bc14b76199aa908334b563c4698198daeb91217e2b9","currentSha256":"db836dbc8810eaa7db30b6f17c90f4878c4aa9ecfd9f3e708c94bcd6fc3d3890"}),
  "scripts/qa-native-rig-catalog-v165.py": Object.freeze({"previousSha256":"fad650b7add54dc9aa80dfb34abdd476864a0dcb84041323f374b1ff26bfc63e","currentSha256":"268d20063ddd8d9bdfef91a6b9433b24b29878fb65998e76797d97ee5ebbadf6"}),
  "scripts/qa-river-of-pain.py": Object.freeze({"previousSha256":"a37cd2e1b63ec100c25debcb88ea5dce96081534d7409980528ff96b779b03b7","currentSha256":"b1be35c8aecc49e65c8970c3e796fc6a3db23b69a66c1895810d60c275eb84e5"}),
  "scripts/qa-service-worker-v143.py": Object.freeze({"previousSha256":"39ff46ced10f49565d383a1533cb84bc8d21b7ce6ec9f0c9a6d46920f07e4766","currentSha256":"cc76f788b352a6cd6862d4d66dab3ce1eeb801c8a1d89fb6a2874c34d7bf9b4b"}),
  "scripts/qa-trials-continuity-v163.py": Object.freeze({"previousSha256":"856a90cf3acd23fe3f2f92e1b718684eefc990787e538e2e50592180110ef8d3","currentSha256":"b4837f3baffbd7604f5ae7a79f384653e79c56db7f42c5b838293adcaf3a7054"}),
  "scripts/qa-xeno-trials-capture-reception-v158.py": Object.freeze({"previousSha256":"396643f515680e1c054454d6e03b0ec296c0dc7f6869968a95e9eb41fa383899","currentSha256":"f47b417a854daebe80b76654dd4e4aee803e106ea5923f32257f3b938e24d4e1"}),
  "scripts/qa-xeno-trials-capture-v163.py": Object.freeze({"previousSha256":"9e173d5270f07be600672b84d0c8bb1b3f4aaad1a5929d098e87d3c396705dbf","currentSha256":"cef0f2fcccc3af3495fde1b411004b3a85b699c039390191fc3a52701275f2e3"}),
  "scripts/qa-xeno-trials-presentations-v156.py": Object.freeze({"previousSha256":"5ea160d11a8151e9f4b85a1cfd0ca7301c2bbf959219f90e09cdf5c7819b02d4","currentSha256":"8455a49fc0c12f4ce386bd6ad04369a11437b4dd17f28a207d729a8665e9358c"}),
  "scripts/qa-xeno-trials-sequences-v155.py": Object.freeze({"previousSha256":"33b3eff879d5f7c95d69ce548931b1b1473a9d3569daf7910b103d2f5908ff1d","currentSha256":"92dabe79ccadb6a33f0f9d57ddee39bb6713cea581ceaaf8daff825ff34c734b"}),
  "scripts/qa-xeno-trials-v145.py": Object.freeze({"previousSha256":"7192353a58d3502b5dbe7de6b47fb6ee5547a5a0cb627b043b8cfb11012c003c","currentSha256":"e8d38e430a6e9c8e6c0cf197adebb9963c9aada7e6539abfcc9eb7ba0f6525a4"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"a0d5aff3cf68707840f28764ac6c09ddc24012a93669ad1d1e2bc63da7d2d26c","currentSha256":"306aa748302a31b57fe91742dd2401dd137d1c23dd96def54c807cf9dc6c9250"}),
  "scripts/verify-alien-blackout-admissions-20261125.mjs": Object.freeze({"previousSha256":"a83aea692e3c8de8dd7f81b8babeb5487f7ea032f9f9b6b61b2394cb6cf01bd5","currentSha256":"c9e5f48ddc07e9922f9c347e8903b59345801fdfe5952058eac57dc4a1130c2b"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"a867b8372eb5d34311a736a0ab3178420894acf84ae3d6afd51bfd779ed1882a","currentSha256":"9455ca11eee3894bc9d83e4c064e47a73f21e99e3eb892749775e50a041b0174"}),
  "scripts/verify-alien-isolation-dlc-integration.mjs": Object.freeze({"previousSha256":"238350129a8d179f5bca954104167d007694387bb2a570fc5c656ebd3f9004dd","currentSha256":"fc00fd6a9eee5ef9a00871c8b04078ae972a1099e503ccc18f8f21444fe6ed83"}),
  "scripts/verify-aliens1986-dlc-integration.mjs": Object.freeze({"previousSha256":"d420d8c73eabcd1bbb254b9beff3f1da3e8a222f5058aac26013616a7ea27a4a","currentSha256":"8b667607721e9ebee481e496fa36bbe05dbd8b5e2c64368aaedc45083efd43cd"}),
  "scripts/verify-aliens1986-door-frames-v129.mjs": Object.freeze({"previousSha256":"44375ddcd22e373b9fbfc05febced78936b672a8ff90b57a52a94b82a4348821","currentSha256":"a608a4ac58d56306ad400a8ccb871d92ad2e5b8a0cf6984302215620533a0be3"}),
  "scripts/verify-aliens1986-door-states-v130.mjs": Object.freeze({"previousSha256":"e637abf0d7185459ed73e4cbb5dd6e71b11389412b81571d261af2f18172fda9","currentSha256":"3c484752de06071f49848f6461dc6a21a6a1e537eace2086c17e4197efc70f7d"}),
  "scripts/verify-aliens1986-raster-defeats-v127.mjs": Object.freeze({"previousSha256":"1c29bf012cf574d504214864c048b261a13cce26015d74608f304a702656b0ce","currentSha256":"1ee0c445a74153a2c6280d3166020c2db0722e4d85f2ec1442070cc6876d6efc"}),
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": Object.freeze({"previousSha256":"e0761d53f22f420a602557cffab67200d8eae303b205fa9d21081a655c3f35ed","currentSha256":"7ad3a32d2e6c8c5b14fa111e62d7cd87123e55d0bddd4998854e5df0070e0681"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"4ec08cfddc261cea4b7df77a2e8c5286acd4afaf491abbd812e891d3387fa37f","currentSha256":"af10c942bcb526adc034dbd141beebbb46cd7e9bdb494865b28aaa53ba82c127"}),
  "scripts/verify-hors-des-ombres-integration.mjs": Object.freeze({"previousSha256":"b61f8d26f0f3091b920ca9110e274238cc321bbd7230900aa7a34822a3c43ddd","currentSha256":"aa7ed47cd2fe3006e6e92c00d608a1d6dc5aca398e14006f24e5afe41bdc35cc"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"c3d7a1ff4b96756c4e9e3201d51fa868810db6c8c169f7a7080e86ecc4ea28bc","currentSha256":"e8edfdb44af4502bbadca7dbd37b56af7f9583625b5082e3a47fe0eff3d533bb"}),
  "scripts/verify-mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"00251916f53c41f30fb4582f3da986229ab4d7387cf162e75246e10c651d35c7","currentSha256":"c315b2a5337be432253e5a9d81d0576696ccaa86c0b05575a3099e62b3a6271f"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"672a3782000c5c887dc5ba118ab6ff8232f56b579c8b0fb1bc4aa49767d7e623","currentSha256":"098060e097c377ee6eabfa0f864c231af21aa014014cde97d44471c5a398c775"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"2dfb25df1c65627c8c78b59931ff6943e0634fe4b906e71e72ffabbd3c3c92d3","currentSha256":"15a1fd088d9909b6840fe204d8533dc43db6fd18e84ec761d1dcc05de4863f12"}),
  "scripts/verify-player-body-alignment-v142.mjs": Object.freeze({"previousSha256":"5f8728035c65b1a7bb5f598380f4b6d9f4f223210cbf3ecfe6c2f65f5883c950","currentSha256":"2b4f11f0bc1ce0bfdb4fe4a03a0d402ebc3dd62f6f75c446b98c943406ad0946"}),
  "scripts/verify-player-climb-contacts-v139.mjs": Object.freeze({"previousSha256":"b5973af71975b154d72e1e02ea751e189565a56665b11901a0e479806421dbdb","currentSha256":"2ab51060344a33372592bd5ef6b54e14c42fe790b7ece52a26bff9c6c72f3f56"}),
  "scripts/verify-player-modular-rig-v126.mjs": Object.freeze({"previousSha256":"0b41e7b1af0a2d40ac9a26df63c455cfb9127eda4924f627db3d9f56d591d477","currentSha256":"6ae24c191e8598e5d9d605fbb588cb378e6ea6665d6825dcf8b2823e55960712"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"dafd116035f7e2facec025b58d18d627a18f498419b9700246ffd9c0df4624d7","currentSha256":"b803c66cc387011ecd531851bd85a99c1e379e3e990b58fb65edd51d1ed83a97"}),
  "scripts/verify-reload-ci-parallel-pass5.mjs": Object.freeze({"previousSha256":"dcfe4d4f74fbfde466e63d3515955f53ca11e6aff9678d49c998a797782ccda9","currentSha256":"c3e79c5531a5a984addc52ea2d6d6623bef1ca82c00de643ef2eb8b20fe02e7f"}),
  "scripts/verify-review-decisions-c-20261206-v188.mjs": Object.freeze({"previousSha256":"bfd285c97b9062eb397aa51c45a7441001e6c1addea6513e931d0086c7262867","currentSha256":"7d3599396fdcc0dc7c658817606629455364f9594c5ffc4c29b5af11c65e9813"}),
  "scripts/verify-review-decisions-d-20261206-v188.mjs": Object.freeze({"previousSha256":"2bfddc34a8ef4aa0f0340fe2ee04ab07c973a1677c1406b80d1e099c37900825","currentSha256":"53f73e812203448cd4bc4ad3694deab2d09283b96de262cb722ad8dee8caab5d"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"87f177ab04d8442b9bf5cce151ec618e0b736bb39f7606de2f5946e9a3bd1298","currentSha256":"4d8e5a439b19aa35b41a67dfb65b337ac1d070b9cde89900c36f295e108d41e1"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"f33c01c8a551543acdc348e24fb5e357b2769bf72f8c95ba3ad8b86db3f6e7e5","currentSha256":"3afb2f6333bc0ca98ab63ec5a3ff8005f966d050a73e92c38473457b086dda81"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"2ce5f2e7b3c793263023953f1384a183641784cb9d0c58fc7e0485d4e22ca2a5","currentSha256":"0d95a54a029b93623b71af7c2da1549851330ecc6ba693fbaeac618de5de1383"}),
  "scripts/verify-xeno-trials-spatial-outro-v220.mjs": Object.freeze({"previousSha256":"85e21f6c65e840ac316db0d99993a471f246248e3d46ce227eeb198a60dab111","currentSha256":"13f376c4d4721a6b568c1c0bb3fdd0c08e990dddb1dc064a8bcabbfb7e1c6c7b"}),
  "specs/010-face-a-face/tasks.md": Object.freeze({"previousSha256":"d0a30b911f16277be7b316bc8b642525c80f8ac1364c8f82989a94683f6c7cf0","currentSha256":"fb141ecb07ff8b52e6043689a08fd8ebf858877e8eea743c301aeb207fff7daf"}),
  "src/alien3-production-v115.js": Object.freeze({"previousSha256":"14e3ba9f4422d3dd3f0a4b3a86fe28bba9a51a0bb25ea37a6208338e62a29e76","currentSha256":"7c018e51091c291346e5cfb3f0103e14600413db065eca0d249c9deebd7eb9e1"}),
  "src/alien3-sprites-v115.js": Object.freeze({"previousSha256":"9a6a245b06725053fa3987f2440152805297e554b7dd28c352626926a9952f1d","currentSha256":"a6d7be2156c92c6e5a20e16b28137b6d630082c4274a6e4e410e53eb78f47e0f"}),
  "src/confrontation-ui-v188.js": Object.freeze({"previousSha256":"a28e63bd8b238cd65ec569e84bc3dd7074a47647d31bf17d226d76afc9b82967","currentSha256":"f14968893431079b79223d4d3c4191d45b13c8159727a77bd53f547ad6301d81"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"1977c1b7b51e9e96219847db3c207fe754b5ec4f563fa0b93dddf7128e55fc26","currentSha256":"a53d1271f055350f6f8271a3f40b1f173d1ed603c83492422b9d94d1c6a8c0f0"}),
  "src/dlc-voice-texts-v188.js": Object.freeze({"previousSha256":"f33788586867341bec90319f26317684ff52ec4a9d1dd6f126b2b236ef4f4e4d","currentSha256":"d1f8e3a13bc047f6562e61eff73d262ac0b447cad85f5eb5c7cb284745771675"}),
  "src/dlc-voice-v188.js": Object.freeze({"previousSha256":"9006d5a635f07baa63532627b97a0fbaf84daa0a63febca5be3c4fce10acc7fd","currentSha256":"7aec2ce52c20b3ff54915e4d9706d9eba7c3f0517c1c2ac5ad7a39852419c76a"}),
  "src/dlc/avp-2004/index.html": Object.freeze({"previousSha256":"c757ea479d5f44e56ee9ec02553ef18652f8627a19eb2aa712db959512eb262b","currentSha256":"91aff176ebbce917fa8d6540b5e88c2b4747e4b804f72dcaf71a6ea7542cb4cb"}),
  "src/ecosystem-missions-v131.js": Object.freeze({"previousSha256":"552a626c4780b8d4784d1f122b556cc7e37a1bfe3b2f3b4577d42a39bd1abb59","currentSha256":"3cf283a64d3aff3a273a3949ea45b931902bf32c9b5f9f6031a616b417ba7445"}),
  "src/franchise-costumes-v119.js": Object.freeze({"previousSha256":"ac9a629620d3ba2f1620cd64860f7c24a272acff3603276e3c56040573536862","currentSha256":"edfb35a5f1b49695151d15cb6af8ef7a54812f18cb0fc38748e0bb05b87a3b73"}),
  "src/oth-v1/oth-render.js": Object.freeze({"previousSha256":"6866c6386b38ef026549be38a43026796dbc4ddfad2f84c0d4e9847c807bef41","currentSha256":"9b4cd319d8189de15670c467fa1e16c10ac7856877103116dff14c1c88bc448f"}),
  "src/player-appearance-v126.js": Object.freeze({"previousSha256":"760291490ba40e4aaa8d17e51f0d87983170e402f9c03ee6c3fbd589c7ebb62e","currentSha256":"009c51109186b1a7b08c951c26355f0ecc803ad8e37a9a48f5a9ed9587d15027"}),
  "src/player-costume-parts-v165.js": Object.freeze({"previousSha256":"2c85d8f3f17f1f9952aea5acdeb4786033c20c522ac3052d7c1e020236f602e8","currentSha256":"8c7f7a01b68cfbca25b67780f71d6cc3f7f292d989ded599f8b9e017b05d4978"}),
  "src/xeno-trials-sequences-v155.js": Object.freeze({"previousSha256":"185007daf80db9d232f66ffb8c6d5d2dadf408870cf59ca9f601e582c4ec41b5","currentSha256":"063505294c0bd5676184846b3ad21995f9115e31cd20eed2118c9f70d85ae077"}),
  "sw.js": Object.freeze({"previousSha256":"66b85a2e393b6b6ec493d521fe068f5ce23107935d4fa8daf09c1b3dd99bebe9","currentSha256":"dbb434e1da2e96adc75ec238b473c80e5397f8fb379fdb01cecd2dd5f19f6376"})
});
export function reviewedBiblesContinuationPass8Digest20261210(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210,
    'Broken main982c-to-bibles-pass-8 source chain: ');
}
export function verifyBiblesContinuationPass8_20261210(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 8 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212
// Exact successors of published PASS8 @ 682b48f8; no prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS9_BASELINE_20261212 = '682b48f84e6029ed560aed5783fd698105aaeb38';
export const BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212 = Object.freeze({
  "archives/dlc-hors-des-ombres-v010/manifest.json": Object.freeze({"previousSha256":"42240982e5c698d33258b56bf4691d41a1b4e52b8e6ba87943fa10dcc07951ed","currentSha256":"be6732d9e23d3bd07d626328cd3cacc5b63686c2c57f46f9b0bee76bf4e08479"}),
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"dcaa4e30fb2ec52e6320d3fbd6a715443dc0196349d7937780b22d3d4c0d9273","currentSha256":"79a4e350f35be63f7292e7c2234d9838b425fc08e823f0d597380bdb6072ba0a"}),
  "dlc/covenant/sprites-v011.json": Object.freeze({"previousSha256":"e06d710e4fce1853ca61c14b8f6d495adb9d9df2a0de398211a62da56f76a99d","currentSha256":"4c2631ef0478c947e1affdada47df23b726d467fcc1c8923dd755a9378914109"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"0410166d4ded838c765db25eac2ce50ea00e9f0f3f38e88d0a69daf5bfc36516","currentSha256":"c3ed73dfa5971866fe24d8271ec892a81c3cf559877b1fa78dd158cbb31c221d"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"976b8590b38cbc7a6af7abba0ba5923ef405e7da80df3ad2e627331a65153e89","currentSha256":"29f7cc489fba9e24ba64ecf37bbe9f32b733198c8d89776fee910894806d65f1"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"9d2d251e6594fae92b593185ee930161c63cfbbc625ce1aa42430d3147357446","currentSha256":"621174967651765a1addfc2194556eecb92bfeecf5dda549f5a1873dcfae4244"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"e8c598833b10fc7835a10b8e1d70d2b1e52feab70b10895da7f565ebf3140351","currentSha256":"4a42585909cf14f47ecf15b0e3977164b4e0ea31d55c195cce76a34608074e48"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"a200a9636d998e811ccae2af4f15e85c49cfb9bd530a92d0b078a454e182d1b8","currentSha256":"026784e4e213f40cb2212b7170e6c65ed284c6a4c28265edfe6f6855f3452d1d"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"372307d8122f1daa293eb4af831d84c17b35f8393017a06a88636589b5d30fd5","currentSha256":"55d90c59d582900c386737a81e2ded4d4ac4ecd6266834f96f7f999253434435"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"b762495ee0bada04eb4339149708796ccd5b56cf9d1f0ab503fbbce369f32015","currentSha256":"7e7154720484e2e36fc9786b123a4023b6ceac65bdc8fce893abc130bfb20c05"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"c51d533953ff841d1e42d2e7fcd980e4e4f0ad6fa603e08dc20d94e7b1b70255","currentSha256":"356a4fadd2b59bad6cf5b671ccaf09b9937e2012aabba6550dabd64ed1eec53b"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"d89b3b2fac3286d9ce35b67501677828cb41e84b7a78e44079e2924da175042b","currentSha256":"ffdc475d6463fd14e612a57f0faaa3bf8c60d625b095edc49669bb9cec53efc0"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"c0f691465f2b85301953557dfa5f64bd1ac1f220f921307ec20864f7a09bb493","currentSha256":"ed1ba02e1f4643428d58b33c013f0580e98598e6f4cd8e30e93ac03432f03010"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"aabcdb99b715b962eac0113d2b337fc0d67a90b1fd707ac00aa2dffef1140b51","currentSha256":"a6c90b7c450da3901784034935399e466abddbee47114692fb8b426a8e8b0e3b"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"9d5e9dc29d60797015205bed94bc1365da4062cf3a87b52c292c02013167abd9","currentSha256":"0182829d06707d31741d21566d3fc2909d77254b41dc81063988421d73c6cd86"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"b79ac9a740092ca4b10708425dbcd34fba38eb98ead651630e2530a02f6f223a","currentSha256":"0cf981644ebbab7acb67c5d1d9dc61c54fe53d0cdcbf83ed52943ac3737780d6"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"b70027e30a2915590a9dffce1e1bc6743a2a703a35efc777022ec9c4f3ad02e4","currentSha256":"d926fae87225d64624039c6b88bdb673e95742f11cf25f19ab22240db3cff3ce"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"05127cb6a728827432dd3896d4bfc1e301037c83af06706314cb21558ba41736","currentSha256":"5dd9aa10910fbd8faed33201b3012e5eb89516f1887634d0f9fbd3bc30a6a3c1"}),
  "docs/covenant/README.md": Object.freeze({"previousSha256":"372a32ca6b29b4908248f3d30810cc0a3362227bb52b1d5adf6fbb351a617bb8","currentSha256":"726288395a7a49300c047100a2a262a93a0c72d3ec23df15ed5f6cf69ae0cece"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"3274c532ef3a31a501eb52cd061394d1455b2417a3325333ffb60709335e14e6","currentSha256":"7528af9b994994c5816d6660d3ca79a2654dea55002e29139d6a8c780e82f5c6"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"af8156d9e592715a2561a82f9f970f0456722e59f7c5ad4998c3cc5b0017e924","currentSha256":"6cf103998d4803a88b0a49b69a4a7dfb97fff875978d29a4b2a38b8b87e49d0a"}),
  "docs/mer-des-chagrins-20261126/INTEGRATION.md": Object.freeze({"previousSha256":"7c0a7de6e8c50d804b77d8335172c21b6fa85c056800449ed310d809e22e5bc9","currentSha256":"dbd43421ab6cadd0f8aece3766e95ccde23256f17e262abca77f7ae45411f7c3"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"e68b0abc475ddad695dab11ea4c80da479eede0a64a14904968cc34d0870b748","currentSha256":"4777504e9905619292219285dae7cd37f96250fe06058c416893f94f2efddc1b"}),
  "docs/narrative/dlc/out-of-the-shadows.md": Object.freeze({"previousSha256":"09e3b26a47e5df5433d1c4484518e447520a5ec5ed805455f6b62ac14dbbcb19","currentSha256":"d865620ab90d4f51b849bc08a815834ea8186334315b1dce7c3d6339fd5e132f"}),
  "docs/narrative/dlc/river-of-pain.md": Object.freeze({"previousSha256":"04ade7fa94e0d7f85b915c0cd6ebf308aeb15c9033a87ba8c5a5555856a48865","currentSha256":"854c454ab2e8563b6cada18ecf1b3add8039067a4bdc37d8c545c97f87ab9dbd"}),
  "docs/narrative/dlc/sea-of-sorrows.md": Object.freeze({"previousSha256":"9a08858ac83045842d09056721a2c20827320ef0a890da077a0e8aae5d2aa5b7","currentSha256":"511f3a43cdd2a30fb6c52af269a9ef6be355844722699934245ddd80014f239a"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"a3f3b261cdf27efb2d56bb43a073ceed6fc87233a329bef8d12dd61afabe0ed7","currentSha256":"6e89e538e1b3f922d350225a334c04f71af95752aa78280b2fc7741a92df2a14"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"99ad1bde60918b46782ce2017f5c561fd71edbd08493fd0c83f7e53f692c453c","currentSha256":"1193c86624c0c17097308538c1a5439fcbb157016ee90128a14ebbd6be8ab4ba"}),
  "modules/covenant/qa/sprite-v011.test.cjs": Object.freeze({"previousSha256":"e1e1b111624e4e6d189e81f540c920e9632c1116f459fce843b6d2fdf60d2d8a","currentSha256":"302a71d8d3dd613e1f4bb1e508bb5dd6c42b4d94bd8a9f666b2604c58a5ad26f"}),
  "package.json": Object.freeze({"previousSha256":"9642b60a56249ae9e1cb64d41e2d83ee7f97311c871d6f7ea28c6b317aad8194","currentSha256":"32b61aaf8037378e63ea2a54a67441f6be9611619cc73c16e6d53e08f59e9ce1"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"654638084450d3e76a60b329fd4397259773762002692dbbd11da6deff40990f","currentSha256":"8048760b808e5299a64516a5e0ed571964990b8756fdd9246023c9ed12ba95ac"}),
  "scripts/build-covenant-bible-v019.py": Object.freeze({"previousSha256":"de4b3a05b5c582c11f5fdba929fe3f4d9cd355c5f4494096bb8d14f7f6d9bc87","currentSha256":"9668071934f2102c77043afa12fd896f05516441ff36fc2d7c649c5016a882df"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"a8d4b6c70636b5e15ce51a2f462bf848ec2422e43c553bbd5fbab2a3fbe6cd58","currentSha256":"e9fe5772b23843cb93447923967375d50ae9d70b625874b37821e365138b8c50"}),
  "scripts/hors-des-ombres-admission-v010.mjs": Object.freeze({"previousSha256":"ebb026459dc61c9c6eecc2d6fd4aeae7a0e98832c8c89ba413edf442f11685c3","currentSha256":"b9bbd097ca0617c355b382278aba09a96ca54dfbba15ddeff680f2c0a652e5a4"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"b061933befa5dfb6d60dcff3b48506974d4bddbfcd0c27abd564d1981bc5b9e6","currentSha256":"9f1ebea2cbc02249e5c29ab2529ee314e85f7baa6b90a3741c6bf134faeddc03"}),
  "scripts/public-covenant-admissions-v011.mjs": Object.freeze({"previousSha256":"8ff34bd94688a430358db0c74661430f14b8d6d8bcc3b7744f7e56a4587ab9b3","currentSha256":"8fd0d9ea4664d048b3e6d41bbdf49f717fee163bb2f83428805b769c0f6a68c7"}),
  "scripts/qa-hors-des-ombres-integration.py": Object.freeze({"previousSha256":"08cb35d72ea6537ab244c8641931f1f4978daa0a05d0bc012a3268ff6057e6d0","currentSha256":"2afc46afa53efaad4bf51a0d8560efc1db23430a9b046ba20056ea919123efdd"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"20cd7d5afc7cbb225134cab85615cbe76051a9045555c974d88b37e5ea3bcae5","currentSha256":"a3bb21d2dd5bfe273d18f0cfd11f6487141d7da3ed9a465d2624007c77444730"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"306aa748302a31b57fe91742dd2401dd137d1c23dd96def54c807cf9dc6c9250","currentSha256":"792819791ef018a974aa1812defd170d57a24b7b6a4565b9f480c44e3af768ea"}),
  "scripts/sync-covenant-sprites-v011.py": Object.freeze({"previousSha256":"ce1eb871eb5528dd36f5185bd0f0c31cb14ca91f188f468bc5ce78799c388ace","currentSha256":"7fe683564ab0ce81525707b587308577faad919d93e335b105480d697d2ce0aa"}),
  "scripts/verify-added-cinematics-v188.mjs": Object.freeze({"previousSha256":"363ddb04acb62d2c69f62910093fb7be8141c565760a6c52bbd10c929484752a","currentSha256":"ad7a4fe73ae088510ff3d9b9bd5fb0e0cfcf877639103b4408225edd1ab0a5f4"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"af10c942bcb526adc034dbd141beebbb46cd7e9bdb494865b28aaa53ba82c127","currentSha256":"f7a375122cb9656bc917030f2506dcee20c29a3c268d83d7f40418399baf0ae9"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"0f0cc9d48e017a431dc00c0561d5bc7f9ec380975bd7d91b49f33907c6c587a2","currentSha256":"7f5d4cb3c81ddad256b5bdd68fbd3d23bde95b255f1ad1e1ce3d385250e35f3f"}),
  "scripts/verify-costume-atlases-v165.mjs": Object.freeze({"previousSha256":"fdc0967b5d8253898e20b956308c0ff9e5f2a6f11146a151babc8a5e3682e063","currentSha256":"22ad6af16da42a1818ebd7d7b3565863fdcd915833b207dce0fddb16e5ea87ab"}),
  "scripts/verify-covenant-integration-v011.mjs": Object.freeze({"previousSha256":"2f0ab5d2996c308f00991f364d44b58d8a22a4c67942632830d64e7f8d3d6805","currentSha256":"31aee1c9680794ca48ecea2d18d1fe5e2d14df88ccb90c426285a2d78b009725"}),
  "scripts/verify-hive-world-ganglion-art-pass8.mjs": Object.freeze({"previousSha256":"6bee2eaddfcae91c37a527630fe1e4f90b3965c51e613f5c0947e51fa5c6fc77","currentSha256":"45008604bd015eb8082552d68c6cab6085a649183705aa615f5b8e9d94f61187"}),
  "scripts/verify-hors-des-ombres-art-pass8.mjs": Object.freeze({"previousSha256":"ba1b2e3ed7964a0e5577e952fa2b8a8497433f15afd294ce7ca1cd31c83c731b","currentSha256":"24dc3a8773c7da02362bd93361d0eef08e5bd1436abe807f18a8681de145a31e"}),
  "scripts/verify-hors-des-ombres-integration.mjs": Object.freeze({"previousSha256":"aa7ed47cd2fe3006e6e92c00d608a1d6dc5aca398e14006f24e5afe41bdc35cc","currentSha256":"64469c95ccaec9c4acfabf2cf53a9e9141fa5c48f55c75e22a3555d95303f6fe"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"e8edfdb44af4502bbadca7dbd37b56af7f9583625b5082e3a47fe0eff3d533bb","currentSha256":"74f875b0aac4f4cd1c5e29a6d05da2948666ca67b82bd47f92c65d630d366683"}),
  "scripts/verify-mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"c315b2a5337be432253e5a9d81d0576696ccaa86c0b05575a3099e62b3a6271f","currentSha256":"58d918c8cddf14a2b68592ba3853e8f9b062514063e2183dd25e9eff470f6d32"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"098060e097c377ee6eabfa0f864c231af21aa014014cde97d44471c5a398c775","currentSha256":"a17d7a3e5c1c2d436285d68a1906fbde7d619905c7cf25ca0f75e2f907fc80d7"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"15a1fd088d9909b6840fe204d8533dc43db6fd18e84ec761d1dcc05de4863f12","currentSha256":"337ff6159f9d0012eb9882f37ac63e52211982d800cddef5f244492276bfe1b9"}),
  "scripts/verify-placeholder-portraits-v188.mjs": Object.freeze({"previousSha256":"4a1cb6308f4b7ce38ff13a57ef93024a7c2569fa4294709d2b653477f61fc88f","currentSha256":"a241d5a7166c70465f42184f8aa6d8ef1b2b92d6fb1e275fdc6709ce0b29c1f5"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"b803c66cc387011ecd531851bd85a99c1e379e3e990b58fb65edd51d1ed83a97","currentSha256":"6123046ca8b20b455bf910a0e7908ac1a521b317458a1e1958ec7ff0f6f0da34"}),
  "scripts/verify-queen-mother-art-v188.mjs": Object.freeze({"previousSha256":"2bfd94395adcd5ca0b6d6b6ae9ed8dd9bf9d550e3cb90b3dc52b903e63de2b24","currentSha256":"e9d4aa4688092f8f5df90c9a9b84c4187e5bec943c0ccfbc2cea7d408c54764e"}),
  "scripts/verify-queen-mother-choir-art-v188.mjs": Object.freeze({"previousSha256":"c2d672e1d1e671042d799712f94bbcdac86a66a39ee2a358beaeab403f20c81d","currentSha256":"0cc93ff29c362c95ec873076a0b600d9aa88c0ac8598978c9c54eefcab473a0e"}),
  "scripts/verify-review-decisions-c-20261206-v188.mjs": Object.freeze({"previousSha256":"7d3599396fdcc0dc7c658817606629455364f9594c5ffc4c29b5af11c65e9813","currentSha256":"3dfc68194aafbf3c88a1c9161b847e78537d6c290b10a38729724aaa8315de52"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"4d8e5a439b19aa35b41a67dfb65b337ac1d070b9cde89900c36f295e108d41e1","currentSha256":"05d7dc9c0e32994251ad2979049f900cc151ebeef81b98d0cd93e4cf8ed427ac"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"3afb2f6333bc0ca98ab63ec5a3ff8005f966d050a73e92c38473457b086dda81","currentSha256":"02421614a413508de8748c34a2e7b283a5d8467870f0af81eca05d6a02bd290a"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"0d95a54a029b93623b71af7c2da1549851330ecc6ba693fbaeac618de5de1383","currentSha256":"8d2b158cf81dd86f3b53233ccd550b17bb00dcf8655f577f845c5a0204956be9"}),
  "scripts/verify-tantalus-priorities-v188.mjs": Object.freeze({"previousSha256":"c4531a31c8d716050faeb1f16a527ad568d7b3e082754ebf32b99b8736bd2a11","currentSha256":"c4080bdd28204dca41584d0871cc0caf10685517a8f62084e8ebda5db5988b45"}),
  "scripts/verify-tension-director-v188.mjs": Object.freeze({"previousSha256":"44efc2676b9c5a32ec0a32e5aa08cb06396ed09579d87e1233d8b459e600790d","currentSha256":"9f86fd73d517ef4013ab653cb533688c1b12d16765cdd824180401396881ac8b"}),
  "src/added-cinematics-v188.js": Object.freeze({"previousSha256":"29ff88cdb18af453189f9646857e1a04f3a6455e098a5ca0491111686feb2edd","currentSha256":"c6d6d2350814408f1e27bda69d281f1481cf2b6ab9120ff181442e492be9a137"}),
  "src/added-missions-runtime-v188.js": Object.freeze({"previousSha256":"be38c0664fc15e975fad0c9b647fe6b271e8d05546b024f34c8e434b30956ac7","currentSha256":"cb8a5b22c58df2f98d7ea32f094e4fc3bd1831c04f524e34438602bf9fa10d0f"}),
  "src/added-missions-v188.js": Object.freeze({"previousSha256":"461c9ca6680437009ce93a4e0222b972c03aebb7f264c6c554957408917b55c9","currentSha256":"256e22e20ba851c1b92f004147cfc8b6a36e13e2bc13fee9e43c0fe01b45bfa1"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"a53d1271f055350f6f8271a3f40b1f173d1ed603c83492422b9d94d1c6a8c0f0","currentSha256":"fb151231f1f494a65b8ff8cbe6d81259e97c0261393ddbd3139ff3f63f46dc47"}),
  "src/ecosystem-missions-v131.js": Object.freeze({"previousSha256":"3cf283a64d3aff3a273a3949ea45b931902bf32c9b5f9f6031a616b417ba7445","currentSha256":"79ea723b8443b44f7706b2c71a5b07bc8e6f696b6c1995d1bd98ad3b54fdaa81"}),
  "src/ecosystem-systems-v131.js": Object.freeze({"previousSha256":"b3719aaea2f23be2a031c15cb66d857386f11a3f410230d5885f6c9f21e16272","currentSha256":"3881bd7fa65281f1af0b74a7da858b723119de7a1f54dfd54ac1da0d5d572178"}),
  "src/hive-world-ganglion-art-pass8.js": Object.freeze({"previousSha256":"3da6fde965142255bf32aaab79c384474065a398fb9be614b9781e46d57fc5d2","currentSha256":"0ec900dda2fc1dd3f9794851642cd781e6a59a222fa006184ef247382083f4e0"}),
  "src/i18n-en-catalog-v185.js": Object.freeze({"previousSha256":"a7f98fea69d3b562ecb15bd37b507f006d20039325afaa2ef32968ec1f989cfd","currentSha256":"cbd78e86e29f2712cd9adfa727da245a388d4565508adc9835aee97ceaa980a3"}),
  "src/oth-v1/oth-art-pass8.js": Object.freeze({"previousSha256":"9e0bd7913df5ff4a81463b221deb978535cebbaecdf21a916e148cfe2085deea","currentSha256":"2065d194ac222ff774a0be18697944dd7b65be4c7c4736935f40398df3a58464"}),
  "src/route-depot-exterior-v188.js": Object.freeze({"previousSha256":"5aa3711a1fdf32cdf009529a800d455ce15a1b520f4e3a18f7c89aa39f4d950a","currentSha256":"bec206b850e6c4f8315c66d09457453b1b49203ed159f31f0812c3cf0fa62471"}),
  "src/story-cinematics-v188.js": Object.freeze({"previousSha256":"da4694f0041b778f0b5e744d512027c943b8b98a65cb42184bf7c3eb3f85f411","currentSha256":"4a2d8fc8f7161d0e322468fe83f4544eadb4ff6b82031da3082dcedd3478a2d4"}),
  "src/tension-director-v188.js": Object.freeze({"previousSha256":"96df05855eb01543fcbd07792b4679275be6c414c9d24dffef0a159c1abdf8c6","currentSha256":"64443a6b110dbcb5a1ce083495f24201f80ffa18930386692941f498c52efe95"}),
  "sw.js": Object.freeze({"previousSha256":"dbb434e1da2e96adc75ec238b473c80e5397f8fb379fdb01cecd2dd5f19f6376","currentSha256":"c89594a7ecd8f2c80cad747e2aa3d1fb35b240bf23b561ec2240e042d70a39b0"})
});
export function reviewedBiblesContinuationPass9Digest20261212(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212,
    'Broken pass-8-to-bibles-pass-9 source chain: ');
}
export function verifyBiblesContinuationPass9_20261212(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 9 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212
// Exact successors of PASS9 @ 695292b0. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS10_BASELINE_20261212 = '695292b0b45f84976a671886de3a30040c90da38';
export const BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212 = Object.freeze({
  "LICENSE_NOTICE.md": Object.freeze({"previousSha256":"7cb68d12e9f47641c45c8d61d5dbf5ba846ff3688a1f5be2ed9a637cfc88fa74","currentSha256":"de5b8ca244e5a6c825fcfa2a90261dee80e977f25d178cd30932e76244a40c44"}),
  "assets/audio/manifest.json": Object.freeze({"previousSha256":"d62af84b5e5732ae052f5d488790867880ec2cf16b22c15be5d4ae2570517edd","currentSha256":"44780ff771270e2d11cf0290461bcbf42eef6fab7f767b09dc9278d97e893ef7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"c3ed73dfa5971866fe24d8271ec892a81c3cf559877b1fa78dd158cbb31c221d","currentSha256":"fac8d1734f101a18b3d27f09bcb722e81969feeea8d65b3469160968760b4270"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"29f7cc489fba9e24ba64ecf37bbe9f32b733198c8d89776fee910894806d65f1","currentSha256":"639809a71d936012b80182f9267b86d969396d91d0c895470362d82567e2eae5"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"621174967651765a1addfc2194556eecb92bfeecf5dda549f5a1873dcfae4244","currentSha256":"1aa965f3edb5c816be84e3fb99289d9c6f76cea936aff083df4f08c10c252d94"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"4a42585909cf14f47ecf15b0e3977164b4e0ea31d55c195cce76a34608074e48","currentSha256":"2ed3fefee400180ddc9a0b7bad90bce06991d7e1aacc4dbddd6309754ac61164"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"1b0bafedbfae1fe070927de4bd9525995458fa961d7c225082e545958995ffe7","currentSha256":"9402447ab68fae8110f48e999c90f274f7bdf87f033f12f53153e7717e78eb80"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"026784e4e213f40cb2212b7170e6c65ed284c6a4c28265edfe6f6855f3452d1d","currentSha256":"b1ce68de4466f1a1c8aa1657480b30280efb0e114a0d0e6562610ae61aae79d5"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"55d90c59d582900c386737a81e2ded4d4ac4ecd6266834f96f7f999253434435","currentSha256":"b245ea9733c9477d8242bc3bbf8c84309c76fb63b337804cf3e7032aa1dfa595"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"7e7154720484e2e36fc9786b123a4023b6ceac65bdc8fce893abc130bfb20c05","currentSha256":"e57d1b59c5b4e8ff89087b6bd359c960986dbe76152caf4e7dae68f129736241"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/PRODUCTION_ASSETS.json": Object.freeze({"previousSha256":"a10078b3ce8a9ce3d173cb1faf8e2325975967019d3a9aad3f5d79ce5a60f7a9","currentSha256":"882286396156784bfc146aab450286c11f502d41559af9f1e6072d5f4a725f25"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"22ea86d386998632a5145cd1f7bbfcc32cc85dc29ab3b2f680178cf286d38530","currentSha256":"29050c19fe42fce289fddb41f91ccb75f6152cb736b013ccefa1d7a5c87a20a9"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"356a4fadd2b59bad6cf5b671ccaf09b9937e2012aabba6550dabd64ed1eec53b","currentSha256":"0b93d022b1496e89df9cd507a6c1314b908540df7e9694a8abdb944dd7389e65"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"ffdc475d6463fd14e612a57f0faaa3bf8c60d625b095edc49669bb9cec53efc0","currentSha256":"99e3e7d237054a7f45ded01f395b54416131af62ea7001361460f5f93c9df2c7"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"ed1ba02e1f4643428d58b33c013f0580e98598e6f4cd8e30e93ac03432f03010","currentSha256":"1c49a9be2c3c8df3252e8b7076f72125807bed4356e6c95dd807f5f57d6b7b63"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"a6c90b7c450da3901784034935399e466abddbee47114692fb8b426a8e8b0e3b","currentSha256":"77499337f9d85ca8cfb383ce2c0bcb7cdd23dea5ae4386c367a232ee3c8e57fa"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"0182829d06707d31741d21566d3fc2909d77254b41dc81063988421d73c6cd86","currentSha256":"02a7265f2e5dbf572c9e00f279ac3a43b1d36aaaa9cebf007ed42fada89e52a2"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"0cf981644ebbab7acb67c5d1d9dc61c54fe53d0cdcbf83ed52943ac3737780d6","currentSha256":"819a365c5a784dc181eeb0e9a80cc167a3c7498b05dd8af1eedf139c337f666a"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"d926fae87225d64624039c6b88bdb673e95742f11cf25f19ab22240db3cff3ce","currentSha256":"fd6f54186feb7829e429a57c37558176a35e3b27b6953629f91c5a57dbdcf9f0"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"71f64a2630aa7611149135bb8f6a2b90f83ff18a720ae488034479aa7b123bdb","currentSha256":"7a569ed3ba2aa2d3f695d804be382c35e16559cc4755cd370ea34b58417fb207"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"5dd9aa10910fbd8faed33201b3012e5eb89516f1887634d0f9fbd3bc30a6a3c1","currentSha256":"cd73596afb7bf1333a4535ecb8c79837465f97e2c39aca04748baad53c47b2c7"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"27dde77be78549a5819113d4c8ccf4ff8ee59e0e4dde40835cebb61b24c06620","currentSha256":"9738af98ef98964f567b5da99796bd202286d903964b45e1acce39c9f499824c"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"da60b1ad5ad03bd04b5a23005961b8a13e75bd104c3c3d7c2faa45e177bf0858","currentSha256":"18c8e93e26c93ab3178dac2b1b2ff26c8bb40d01c5b5f00a3e28b9295b21e88f"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"880ee4659fb4abcfbe50337b57293c2e255cb614da082c77360283ed75cb2b3a","currentSha256":"31ff344e977945aaef11de58c29e947ee0ea99d816620d2da149765935fe33fb"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"d2dffd722450d494c2ccd736bd4a4126dda334e64eec52d1a65d41351cb7a6db","currentSha256":"ad286907822cd3b235e9c605244f699c67b998802492c4472d1ccdc8b5eb0d91"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"b9fcc62394d498a98ef059aa661c1d0f4be3f77a549719e505dca1341467ee20","currentSha256":"704ff94490d3bcbf54ea56a46f507b224f48ecbe7796c6490c34aa59bad11226"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"b9db73163ee0669f4848a4889610083912ba1d1d30b1ad0f6a1a64188a47f401","currentSha256":"e155668d8497628cb0ad993bfbc3655f6c98c8f27e248f6e75e7220e7253f3cc"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"52a547015591529ff757a7d4e4e197739c8a9f81265d25cedd6d88d93fa640bd","currentSha256":"1fb96884f5def3bcf4c75d6eb57da03c8ead712ccd6d542022a23c5d9a892701"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"7528af9b994994c5816d6660d3ca79a2654dea55002e29139d6a8c780e82f5c6","currentSha256":"c668271413ebc543bcfc6de4384e898ff20ce304fa6bef8469baa082a3e42c9a"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"6cf103998d4803a88b0a49b69a4a7dfb97fff875978d29a4b2a38b8b87e49d0a","currentSha256":"4501f4541a2048ea5c3f06a6048cbc23462780761b24a28d6778ad4e9bdb7516"}),
  "docs/mer-des-chagrins-20261126/INTEGRATION.md": Object.freeze({"previousSha256":"dbd43421ab6cadd0f8aece3766e95ccde23256f17e262abca77f7ae45411f7c3","currentSha256":"503098a9773cf803dfbc1d9819db4d4483763af2480bc73eb18d2e4a48c4eb21"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"4777504e9905619292219285dae7cd37f96250fe06058c416893f94f2efddc1b","currentSha256":"e08c1492defdad0a884bb54f5e44f0d5abf40d6c092ea8c6eca940860d96719f"}),
  "docs/narrative/dlc/river-of-pain.md": Object.freeze({"previousSha256":"854c454ab2e8563b6cada18ecf1b3add8039067a4bdc37d8c545c97f87ab9dbd","currentSha256":"11b826c929bc98c1a756f89cc8a5268594e756fcb028fb05bcab7a42ee71edba"}),
  "docs/narrative/dlc/sea-of-sorrows.md": Object.freeze({"previousSha256":"511f3a43cdd2a30fb6c52af269a9ef6be355844722699934245ddd80014f239a","currentSha256":"c2661d843c0fdf4c402b2f272dda33f3a80d95635a905dfc787c991d46a3fc97"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"6c0321c7804470b16ab9aa30727dd7349a6ec02f63e737d9c6bdb0e95fbfc0fe","currentSha256":"cfd2bace728615d365155736370c269a81c44e6905e2e7595c1f493888892b2e"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"90f5dd8979418c48f23a5cb5519aa7ad2eaecde6d6c3352c9e8b465561b26900","currentSha256":"3ef80f0b29e44c437ca79202c39e67b85c5a4be1c0c8e0c57b55a29dc2bc5318"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"0a386671f9de7bd8d0f746933c69e4ed0ea30c1432f0e595433d5ba24f466cc6","currentSha256":"5aaeed5313c2fded3a8fafb1681413b0133bd25a83246681c1c1642e78fe81a9"}),
  "package.json": Object.freeze({"previousSha256":"32b61aaf8037378e63ea2a54a67441f6be9611619cc73c16e6d53e08f59e9ce1","currentSha256":"3f24677f214147973915ada809d82842d00aec07ff787270f62f974103ad133d"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"8048760b808e5299a64516a5e0ed571964990b8756fdd9246023c9ed12ba95ac","currentSha256":"83d0d78b0ac5857bd0082a9455267e0fbec3076e766404cabcfa09275496a3f2"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"3c02d852da20147fb55f48f96f5c0d0c5350a0ac6e3aef53402303deef678a77","currentSha256":"cf171d5ca1f4720a948f719f6c8f868a50afab3ba672d9c5e32901a12618c6f3"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"9f1ebea2cbc02249e5c29ab2529ee314e85f7baa6b90a3741c6bf134faeddc03","currentSha256":"df4051c473357dd7b702863a142058b134005653dc16dd598764dd3355042bee"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"c65448dbb03563c0f6f9c27f674a866e30ec06f7189775faa1230908feefcc21","currentSha256":"7ea959f1dab059a05f72af217c4ae213fce32b3933c2abf893aa8c8600249f64"}),
  "scripts/qa-audio-browser-v132.mjs": Object.freeze({"previousSha256":"994ea99398ea8d4a4392537de22e594c7579f8765fcde4b90bc40481f8740d51","currentSha256":"52376c3d09ce28110e2425b995ea4336d5acec4dd75916136ff0d9c40ba2125c"}),
  "scripts/qa-audio-native-v162.py": Object.freeze({"previousSha256":"eb524d29aad4e2bc34afaacc80c5d8d630e03cc36220faea38a07426725ddb62","currentSha256":"7aa4dca2808975a041dd36bea3456d15ec4d4e73d62059c0322bf5befbafb22d"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"a3bb21d2dd5bfe273d18f0cfd11f6487141d7da3ed9a465d2624007c77444730","currentSha256":"1bfec607012ff9f55b4b806fd8f21fdf8e3e56d5729f7accdc82d3604ea80b53"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"792819791ef018a974aa1812defd170d57a24b7b6a4565b9f480c44e3af768ea","currentSha256":"eca3611b54a0bb2ea2d2e4b4ca5298e4dd6c60dd31c327dae66ce8b7f0f9ccfc"}),
  "scripts/verify-added-cinematics-v188.mjs": Object.freeze({"previousSha256":"ad7a4fe73ae088510ff3d9b9bd5fb0e0cfcf877639103b4408225edd1ab0a5f4","currentSha256":"c455d5fe2b23c3e094eea96224f9ab81499945ad130f4ef9b112b5afc9a6e990"}),
  "scripts/verify-audio-score-v132.mjs": Object.freeze({"previousSha256":"28e3e432cc20acc6d4ad7fa4605c1c5b280f372b520aae037c4335074da58021","currentSha256":"eb0b2e723105506f3a0e9d8b30f52dcd0c6d37ed8f1b149488a3dce0cc3ee6d1"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"f7a375122cb9656bc917030f2506dcee20c29a3c268d83d7f40418399baf0ae9","currentSha256":"14dabf072be2d7acdad45f251354e9e66e3f243140fbac27862e6a783ea1bc73"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"7f5d4cb3c81ddad256b5bdd68fbd3d23bde95b255f1ad1e1ce3d385250e35f3f","currentSha256":"41f91f36488104b254af7fe4e05f931080e31e59447f21935866b762cca5c564"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"1b76858119a1edeaeb7efd8f9495c16364a4ab03be15da94bd2f30b9c94f6383","currentSha256":"76cbeb66985ef776f222c885fa0037de4facb7bb818b5749021cacd4fe86159c"}),
  "scripts/verify-hive-world-ganglion-art-pass8.mjs": Object.freeze({"previousSha256":"45008604bd015eb8082552d68c6cab6085a649183705aa615f5b8e9d94f61187","currentSha256":"ee1e14b18a74ee90130473b5c824f0170a42c5be7d57fee9323ec1627e6389c9"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"74f875b0aac4f4cd1c5e29a6d05da2948666ca67b82bd47f92c65d630d366683","currentSha256":"40f52e0cdd73b357619af1a9b6755f77d1042d98336fa07f4e08abba2a675a4e"}),
  "scripts/verify-mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"58d918c8cddf14a2b68592ba3853e8f9b062514063e2183dd25e9eff470f6d32","currentSha256":"64184f5b990aad262b88ea7664c11688901efee28e94e105f5069406e888a750"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"a17d7a3e5c1c2d436285d68a1906fbde7d619905c7cf25ca0f75e2f907fc80d7","currentSha256":"41de95bdda3924d025d5edcc3dca244b47cc6f4ae98482c38faffa21d3057772"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"337ff6159f9d0012eb9882f37ac63e52211982d800cddef5f244492276bfe1b9","currentSha256":"54dfd8d88c512e4032ab465290d29877e3faa9f9f93d83d146c016ed5196510e"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"6123046ca8b20b455bf910a0e7908ac1a521b317458a1e1958ec7ff0f6f0da34","currentSha256":"5b533b9d59122798ac665ece2b8722a483a5ba90a4b1318a7ca4b659f2575616"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"05d7dc9c0e32994251ad2979049f900cc151ebeef81b98d0cd93e4cf8ed427ac","currentSha256":"cd685b33f13c3f842bf581d52443cf3896d1aba4158b33ace6e18076f4ec66b7"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"02421614a413508de8748c34a2e7b283a5d8467870f0af81eca05d6a02bd290a","currentSha256":"0377035e9f835271112dd5973ced692d7b80860612bb23fcb6d5aeecfa5d4cce"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"8d2b158cf81dd86f3b53233ccd550b17bb00dcf8655f577f845c5a0204956be9","currentSha256":"da9d74a6705269cf17807552f74b61c371c8f3674b95ebbada97054fa976f4e4"}),
  "src/added-cinematics-v188.js": Object.freeze({"previousSha256":"c6d6d2350814408f1e27bda69d281f1481cf2b6ab9120ff181442e492be9a137","currentSha256":"e9862887535c07689ae05c4696633c07a349a93e3d86f861d53f1d4ab1b80a62"}),
  "src/audio.js": Object.freeze({"previousSha256":"ec544d2e6975093041c94e8587f4191d60cfa2d2ce787a902e697c4bbeba37ca","currentSha256":"d0c8e428550e25be334860902348f7200d336296ec462f1800ef54afc4a32dba"}),
  "src/ecosystem-missions-v131.js": Object.freeze({"previousSha256":"79ea723b8443b44f7706b2c71a5b07bc8e6f696b6c1995d1bd98ad3b54fdaa81","currentSha256":"b7c82474e7dc7f27bc24eef02be1cf66f7bf75ead3074484221994abf350a847"}),
  "src/hive-world-organs-pass9.js": Object.freeze({"previousSha256":"a9ef57edab3cb97956f9b30418f6278ff09d8539b58d36e8c44a0c044ae511be","currentSha256":"90b4834085d9ac315fffcbd9a8ef8b253ef12b37d6fa8aa7f31d871cd763f287"}),
  "src/story-cinematics-v188.js": Object.freeze({"previousSha256":"4a2d8fc8f7161d0e322468fe83f4544eadb4ff6b82031da3082dcedd3478a2d4","currentSha256":"edf1aa7379a1dcfd16caf7db792c6a8227abfbfffb3557be89e5fc0ea6bfa186"}),
  "sw.js": Object.freeze({"previousSha256":"c89594a7ecd8f2c80cad747e2aa3d1fb35b240bf23b561ec2240e042d70a39b0","currentSha256":"2bfd1d4697fe2403af56d59927d548ab2d93466a2ab87aa920e35fa9d241fdea"})
});
export function reviewedBiblesContinuationPass10Digest20261212(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212,
    'Broken pass-9-to-bibles-pass-10 source chain: ');
}
export function verifyBiblesContinuationPass10_20261212(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 10 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212
// Exact successors of PASS10 @ 493b85fb. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS11_BASELINE_20261212 = '493b85fbddcadd60f26a05cfbe117aaa3adaf92d';
export const BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212 = Object.freeze({
  "LICENSE_NOTICE.md": Object.freeze({"previousSha256":"de5b8ca244e5a6c825fcfa2a90261dee80e977f25d178cd30932e76244a40c44","currentSha256":"07d93d3bbe2c2a5ca62262f0a523d6185536438939f3f176b1f5796ba00d0973"}),
  "assets/audio/manifest.json": Object.freeze({"previousSha256":"44780ff771270e2d11cf0290461bcbf42eef6fab7f767b09dc9278d97e893ef7","currentSha256":"7b708b53443f97b005eea113b4ccf52aab34134756f21f70c5e49d1fb8773911"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"1aa965f3edb5c816be84e3fb99289d9c6f76cea936aff083df4f08c10c252d94","currentSha256":"c54e08d8876a1fadf2d496a743074e75e50158dacb675d9e7650171c1dfd7959"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"2ed3fefee400180ddc9a0b7bad90bce06991d7e1aacc4dbddd6309754ac61164","currentSha256":"5bfc78ec8c314c1f0b46ed181e28dbd1a0be7b97f8cadd118bfab625f5ef7aad"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"9402447ab68fae8110f48e999c90f274f7bdf87f033f12f53153e7717e78eb80","currentSha256":"350c5474e2dd87e7678251d44f00dfd1a4e0145895751886f23bc80bd6051036"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"b1ce68de4466f1a1c8aa1657480b30280efb0e114a0d0e6562610ae61aae79d5","currentSha256":"d5183653d3c52715720005458be8cb9476496bbee3ea9f26feb656936529f8af"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"b245ea9733c9477d8242bc3bbf8c84309c76fb63b337804cf3e7032aa1dfa595","currentSha256":"617316898753f9c2a0a8d3e0eac97990620fb6b234397d08a208c4a2424e6c48"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"e57d1b59c5b4e8ff89087b6bd359c960986dbe76152caf4e7dae68f129736241","currentSha256":"5330614fbda89f29aef88a2a9d9a3b8a030cd9dc1c9b8bce3ea3f3a06d5effc3"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/PRODUCTION_ASSETS.json": Object.freeze({"previousSha256":"882286396156784bfc146aab450286c11f502d41559af9f1e6072d5f4a725f25","currentSha256":"61aae07096f78bafccf9efa9564556312f4c11d00ae7bc48d7edf75e172143c0"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"29050c19fe42fce289fddb41f91ccb75f6152cb736b013ccefa1d7a5c87a20a9","currentSha256":"57b5806912b23ce16605a95c83927dc2cb36a10d21417e184c2649382de7bca0"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"1c49a9be2c3c8df3252e8b7076f72125807bed4356e6c95dd807f5f57d6b7b63","currentSha256":"b07530b98ca9dfdc87e0341324f9ab4651fa393351d3954d0854f4e68c999c23"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"77499337f9d85ca8cfb383ce2c0bcb7cdd23dea5ae4386c367a232ee3c8e57fa","currentSha256":"7c771cbbec3cea40ea866c6cb237dda0acc56e42b49a6152babd509d9b8a8010"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"02a7265f2e5dbf572c9e00f279ac3a43b1d36aaaa9cebf007ed42fada89e52a2","currentSha256":"731fef503201f2ea0ded63c5eb443532f43da1010f7a5db911acfa8468782cd1"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"819a365c5a784dc181eeb0e9a80cc167a3c7498b05dd8af1eedf139c337f666a","currentSha256":"c1e6298bd363a55b1bf45839b257011e233b8794af0d20e4b2ce1e4e4340456c"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"fd6f54186feb7829e429a57c37558176a35e3b27b6953629f91c5a57dbdcf9f0","currentSha256":"6109a2a52840d0b81b57f59d178fa8ab0aca431d4b6aaf6b5819fc3f9e38ba2f"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"7a569ed3ba2aa2d3f695d804be382c35e16559cc4755cd370ea34b58417fb207","currentSha256":"5b65df7ada44a07400d8576ed758fc46b1bfe45e9256289ab45b74ed71bad5e6"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"cd73596afb7bf1333a4535ecb8c79837465f97e2c39aca04748baad53c47b2c7","currentSha256":"0814c5586fc8d8717b71a07dde5f04da0be67aedcd4aa9502b52fba9a0fcc998"}),
  "docs/development/RIVER_OF_PAIN_SPRITE_QA.md": Object.freeze({"previousSha256":"e62d956282b188d19b532b492e9f81e7f77dd7d602e838ab55f09f3ebea01773","currentSha256":"e478002437ecff945151c35e9ab05ae3598cf55dabe87bc1b4370080937a497f"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"9738af98ef98964f567b5da99796bd202286d903964b45e1acce39c9f499824c","currentSha256":"f83091d57d0f0e71184189ae8b42dc321906395a88f5ae3fc5bf6f3bbb3bd72f"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"18c8e93e26c93ab3178dac2b1b2ff26c8bb40d01c5b5f00a3e28b9295b21e88f","currentSha256":"b57460c3405cfd25ce2bf09d7d13465c74a7c37e6886c9d234ca2d6c1ce9534f"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"31ff344e977945aaef11de58c29e947ee0ea99d816620d2da149765935fe33fb","currentSha256":"f885481eb8a9b6b0ba0234bc6508f1598eb0d5c70375dd01701374fabd8cf41a"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"ad286907822cd3b235e9c605244f699c67b998802492c4472d1ccdc8b5eb0d91","currentSha256":"bc93cbb3440434f7f6bee2a42146e627d42e7e25beefd88cd1551e92c42ee684"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"704ff94490d3bcbf54ea56a46f507b224f48ecbe7796c6490c34aa59bad11226","currentSha256":"1ed12e8087b06c999932e8d5be0374e5be7ea74d462e070e169672b148e5c8df"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"e155668d8497628cb0ad993bfbc3655f6c98c8f27e248f6e75e7220e7253f3cc","currentSha256":"315e360105d0b5c84fbb58edd8402346410075f4ae7e74d86db8db12d073d875"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"1fb96884f5def3bcf4c75d6eb57da03c8ead712ccd6d542022a23c5d9a892701","currentSha256":"9f78fb455c64d445ae239f769558aa1e42403b46acc4fad373abc804ecbaad58"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"c668271413ebc543bcfc6de4384e898ff20ce304fa6bef8469baa082a3e42c9a","currentSha256":"f3710cd1aa1cf3730c7363f055bec49700cb2a9c70aa483a0d753bcea80fa0f4"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"4501f4541a2048ea5c3f06a6048cbc23462780761b24a28d6778ad4e9bdb7516","currentSha256":"6b9085d0f7aaddca14cd4b4b6312ab09989a04a8b1f1bfbfe56f646961dcade5"}),
  "docs/mer-des-chagrins-20261126/INTEGRATION.md": Object.freeze({"previousSha256":"503098a9773cf803dfbc1d9819db4d4483763af2480bc73eb18d2e4a48c4eb21","currentSha256":"f22fdf3f794de101e9f7fef857be4c3b805a07d1acf97cd48864813e259a0677"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"e08c1492defdad0a884bb54f5e44f0d5abf40d6c092ea8c6eca940860d96719f","currentSha256":"202fbf94bb84fcf3f72340af07453685de39ef41bc19100093fac97d27fdba77"}),
  "docs/narrative/dlc/river-of-pain.md": Object.freeze({"previousSha256":"11b826c929bc98c1a756f89cc8a5268594e756fcb028fb05bcab7a42ee71edba","currentSha256":"1a02b5b9a35f343894ff887aca6457fa342cca7cebb7cb65188cd35c57837dea"}),
  "docs/narrative/dlc/sea-of-sorrows.md": Object.freeze({"previousSha256":"c2661d843c0fdf4c402b2f272dda33f3a80d95635a905dfc787c991d46a3fc97","currentSha256":"71e5823b428a40c41d80a718f3a671eab53c65e3ad6163b5ffab59fa1743b68d"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"cfd2bace728615d365155736370c269a81c44e6905e2e7595c1f493888892b2e","currentSha256":"b30642b9b4dc69b4257d8ae8ef7f40faa9a3457c0271348a8f7f2c1216113db2"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"3ef80f0b29e44c437ca79202c39e67b85c5a4be1c0c8e0c57b55a29dc2bc5318","currentSha256":"459e568d4a84fd9858f9fcdb532a63969d2ee228a0e87fdc85d3f5e7b7cc3c1b"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"5487f5bf2b30f20720ebfa3b6d1c2d686a34494460f1a5bafe14daea80efa908","currentSha256":"46b0df41cc18f9c4fa63afc307ddadae4892e76a65ec26f8564638bbe6ee4bf1"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"5aaeed5313c2fded3a8fafb1681413b0133bd25a83246681c1c1642e78fe81a9","currentSha256":"93cee3da9c4573d352b83b6fa4a9cf8fef0feff1c63b8932f1f9beee4be46ed5"}),
  "package.json": Object.freeze({"previousSha256":"3f24677f214147973915ada809d82842d00aec07ff787270f62f974103ad133d","currentSha256":"e514b4eab3ec33f9e96a2547dcbf286af99114aa4ce50418d304077f77ac9151"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"83d0d78b0ac5857bd0082a9455267e0fbec3076e766404cabcfa09275496a3f2","currentSha256":"c1829ca230344fba9180b72aa5b3cb865fe05ce753678c65be81422fb2dedcc6"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"cf171d5ca1f4720a948f719f6c8f868a50afab3ba672d9c5e32901a12618c6f3","currentSha256":"08145c9f62178d0bb27feae25aa2f28b260db42fe675452f0535a8ceeb17a208"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"df4051c473357dd7b702863a142058b134005653dc16dd598764dd3355042bee","currentSha256":"6f07f053b4eb8f2dd3c27ba25fff712cba75466ac9f3153f9ba58a351f6267d7"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"7ea959f1dab059a05f72af217c4ae213fce32b3933c2abf893aa8c8600249f64","currentSha256":"dacf35681a57f1f2caf0894e8420d236c6adf4b3bb8b8fa79029ba079d7bd144"}),
  "scripts/qa-audio-native-v162.py": Object.freeze({"previousSha256":"7aa4dca2808975a041dd36bea3456d15ec4d4e73d62059c0322bf5befbafb22d","currentSha256":"d5694258235cc4ec0fb905d70c6485ab3be353b3e2cbdff156b2997da4d63fef"}),
  "scripts/qa-earth-rooms-pass10-20261212.py": Object.freeze({"previousSha256":"7f431e5d834e329b73629222452cad638a30002997b6a4c0001c57348085eefc","currentSha256":"6da730d0a35a44a11803df3052db37a73187eac1577d80a3ffc58b3bb9dca58f"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"1bfec607012ff9f55b4b806fd8f21fdf8e3e56d5729f7accdc82d3604ea80b53","currentSha256":"8ef8a6a8c37ead2fcd1ddee2d4a43ebc8e1df7ed84bed12be1830996daa571ff"}),
  "scripts/river-of-pain-distribution.mjs": Object.freeze({"previousSha256":"25ac567149dceba30695f60299fb63960c71280265d1bffea7f1af85fb4f5ae9","currentSha256":"4845db2f60d76fa6843ef8647bd01e9a9ca8c667da85bc64f70dff07d4be1a33"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"eca3611b54a0bb2ea2d2e4b4ca5298e4dd6c60dd31c327dae66ce8b7f0f9ccfc","currentSha256":"686fbb12bf8335142f7ae216cda30e9cb8345be837f5edd3691f6a36c7a57748"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"9455ca11eee3894bc9d83e4c064e47a73f21e99e3eb892749775e50a041b0174","currentSha256":"6699576dbe2deba3c1fce8315a0ec039343726d1caf9a4f60f0eb7bfc72a668d"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"14dabf072be2d7acdad45f251354e9e66e3f243140fbac27862e6a783ea1bc73","currentSha256":"af90e012900f2cd2932a8fc991e811ee5f437bb62d26a9a66dad8d36859a0596"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"7c19361e8026230e28402c9796e0124902826fa553d3230a9d0236c9a9410b51","currentSha256":"32dc9b9e658e2063f66ed7f1cd991b958f0bc5a1a86fc00989efec2fb062b52b"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"41f91f36488104b254af7fe4e05f931080e31e59447f21935866b762cca5c564","currentSha256":"e09c79283285f5e6db24ac41a401b9bd27670713f93f866333d60833704d3d0f"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"76cbeb66985ef776f222c885fa0037de4facb7bb818b5749021cacd4fe86159c","currentSha256":"65e339ab782bedd7a988bb233933bd1de33b0ba67e23d72b270ccd73d8370666"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"40f52e0cdd73b357619af1a9b6755f77d1042d98336fa07f4e08abba2a675a4e","currentSha256":"c96d4357c821f7923c107d91257e07044f4e296dbcf62c9ceb43880feadb1657"}),
  "scripts/verify-mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"64184f5b990aad262b88ea7664c11688901efee28e94e105f5069406e888a750","currentSha256":"248baa7c85e7ae4af2b3b567fb0dfe992ddf1c77109f0a0efe46ebd5abd8fbc2"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"41de95bdda3924d025d5edcc3dca244b47cc6f4ae98482c38faffa21d3057772","currentSha256":"97e04103cdb9c915914b6ff61f1bb0662350dfb69831ed0a0e58ac994e8f343d"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"54dfd8d88c512e4032ab465290d29877e3faa9f9f93d83d146c016ed5196510e","currentSha256":"91cbd6783dba341c8b2a9bd7b859c4187e883fa77934d0052522471eb53f312a"}),
  "scripts/verify-music-pass10.mjs": Object.freeze({"previousSha256":"878cdb8b58db4fcebca9fa8f2b3cb708f15179d3ac87c4f8556a9be5e3bb18df","currentSha256":"c53cd3369d6fe2302dde78e8dc779cb566fb7a2e0ec36abe595401eb1b466cc4"}),
  "scripts/verify-player-body-alignment-v142.mjs": Object.freeze({"previousSha256":"2b4f11f0bc1ce0bfdb4fe4a03a0d402ebc3dd62f6f75c446b98c943406ad0946","currentSha256":"58b531f6155b2c293f3771a83927777f9512649501d81d8f3005f815d70e2117"}),
  "scripts/verify-player-climb-contacts-v139.mjs": Object.freeze({"previousSha256":"2ab51060344a33372592bd5ef6b54e14c42fe790b7ece52a26bff9c6c72f3f56","currentSha256":"4ae6839ab6fabbcf47e1fce32e3c758d9ec3412fe150bf5a49d31853c1567dd3"}),
  "scripts/verify-player-modular-rig-v126.mjs": Object.freeze({"previousSha256":"6ae24c191e8598e5d9d605fbb588cb378e6ea6665d6825dcf8b2823e55960712","currentSha256":"aa504693f9da649eb60b5370cc05f9babac142e59ec074b87383a4dc1f8aeeb7"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"5b533b9d59122798ac665ece2b8722a483a5ba90a4b1318a7ca4b659f2575616","currentSha256":"f4a1bc12504bb521af2d2308c99e1de32c5ba79ad852a2885cd525a21b603c01"}),
  "scripts/verify-review-decisions-d-20261206-v188.mjs": Object.freeze({"previousSha256":"53f73e812203448cd4bc4ad3694deab2d09283b96de262cb722ad8dee8caab5d","currentSha256":"c4d06007a441ea430e8d1dd3573bcf907ac47ff592a1ff4f86e469095faa61ad"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"cd685b33f13c3f842bf581d52443cf3896d1aba4158b33ace6e18076f4ec66b7","currentSha256":"d9d7d455273d1fefbef25b8b68f008bac6bf22f660ad8828dee8b607172a5648"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"da9d74a6705269cf17807552f74b61c371c8f3674b95ebbada97054fa976f4e4","currentSha256":"26c99048b257d3efcad1da6dd2d577e660f1e32f94c279832015478636b04778"}),
  "src/added-missions-runtime-v188.js": Object.freeze({"previousSha256":"cb8a5b22c58df2f98d7ea32f094e4fc3bd1831c04f524e34438602bf9fa10d0f","currentSha256":"3cffc1b67973bdf70b01e32e39c063e1f011d34476858e700aec49e5ec2ffd9c"}),
  "src/added-missions-v188.js": Object.freeze({"previousSha256":"256e22e20ba851c1b92f004147cfc8b6a36e13e2bc13fee9e43c0fe01b45bfa1","currentSha256":"13cc414d33dcb2ff7ef8cb78e2232308c409f8bdb17d78c494d2df7e03368f82"}),
  "src/app.js": Object.freeze({"previousSha256":"90034196b369c585c28d74d5802047e15bbfbe0faffbd2cbd29deb6501a47997","currentSha256":"0b8dea9c1dfbe3eb11b46d3a483aa172fd1b3fd131130f8a62870c32de9cd0fb"}),
  "src/audio-assets-v77.js": Object.freeze({"previousSha256":"fec1cd050aa97c1a0350954ece0945145ab84b77240b19f15fcca6eb8805c109","currentSha256":"004e45335645da60d304ba6e6e656157ea625a3f097c9c5f452ca49848fa3d69"}),
  "src/audio.js": Object.freeze({"previousSha256":"d0c8e428550e25be334860902348f7200d336296ec462f1800ef54afc4a32dba","currentSha256":"a877a38676ec5cb0531f05e68ff607a43e5852b4e9155169bb0e88cf115df152"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"fb151231f1f494a65b8ff8cbe6d81259e97c0261393ddbd3139ff3f63f46dc47","currentSha256":"57aaa94dc35967606f0fea46d20c4327b518e6c89f0c3e429f717ce6543e85c7"}),
  "src/player-appearance-ui-v126.js": Object.freeze({"previousSha256":"413261d7c85d408b4e08ccd46bc0d2e6ea4fca7ac64bed5bf73ef6d1c6bf859a","currentSha256":"fd5c82cc7c86147805a678573b164ed512d1e25e3353249116de76e31046c09c"}),
  "src/player-appearance-v126.js": Object.freeze({"previousSha256":"009c51109186b1a7b08c951c26355f0ecc803ad8e37a9a48f5a9ed9587d15027","currentSha256":"9093ab724ef56aaf2e6a69bc4f937ebe0effe6c86baee1c734ca452bbd683577"}),
  "src/player-costume-parts-v165.js": Object.freeze({"previousSha256":"8c7f7a01b68cfbca25b67780f71d6cc3f7f292d989ded599f8b9e017b05d4978","currentSha256":"ffc7a297b57928b1c200743a2b036a4d28986000122a9e25bcfb84dbc8e08e30"}),
  "sw.js": Object.freeze({"previousSha256":"2bfd1d4697fe2403af56d59927d548ab2d93466a2ab87aa920e35fa9d241fdea","currentSha256":"0d263984de3ee8211d74d32f4e1ed909a3d922a42f2535d42bb6753514df176c"})
});
export function reviewedBiblesContinuationPass11Digest20261212(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212,
    'Broken pass-10-to-bibles-pass-11 source chain: ');
}
export function verifyBiblesContinuationPass11_20261212(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 11 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213
// Exact successors of PASS11 @ dc1c5bd6. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS12_BASELINE_20261213 = 'dc1c5bd65e9596fdfc84a2844027613a00bb96b9';
export const BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213 = Object.freeze({
  "LICENSE_NOTICE.md": Object.freeze({"previousSha256":"07d93d3bbe2c2a5ca62262f0a523d6185536438939f3f176b1f5796ba00d0973","currentSha256":"ed307246bf02e41a731af0c6760b2067472e8d91422447f318414c7504adce04"}),
  "assets/audio/manifest.json": Object.freeze({"previousSha256":"7b708b53443f97b005eea113b4ccf52aab34134756f21f70c5e49d1fb8773911","currentSha256":"869cb25dcc4dc914f17a69364939da3a05b05c4220c92164c21fb5faa800df33"}),
  "crew-v85.css": Object.freeze({"previousSha256":"1e7fc4a93232a8779c80aa008f88defe864b93c7253b84cb4db8694549f0d2bc","currentSha256":"5f5709b7ddcf8ea20be9b4e311978acb97775516f9febc86b30e79fd4c003c8b"}),
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"79a4e350f35be63f7292e7c2234d9838b425fc08e823f0d597380bdb6072ba0a","currentSha256":"428b7bfb0b9f405dfad20fa05e7f868d95adb1f28197881b694b488e079148a5"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"fac8d1734f101a18b3d27f09bcb722e81969feeea8d65b3469160968760b4270","currentSha256":"e4c4314cba4ada07fadf3cfeabc31c1066d789cd0ade6e593d907be3a1239a42"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"639809a71d936012b80182f9267b86d969396d91d0c895470362d82567e2eae5","currentSha256":"1ea17d4759460cb2b6c21361dc53c31408e46f83f4bf80524c622718948009ac"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"c54e08d8876a1fadf2d496a743074e75e50158dacb675d9e7650171c1dfd7959","currentSha256":"35de912523ae740104450cf3f0e70283c91566b8db4f6ff9812c1b4f36b4fc97"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"5bfc78ec8c314c1f0b46ed181e28dbd1a0be7b97f8cadd118bfab625f5ef7aad","currentSha256":"dacd41dc859ad500cf06c3334c5275b1c645f8c92ec1ea30ec111bf81030d97e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"350c5474e2dd87e7678251d44f00dfd1a4e0145895751886f23bc80bd6051036","currentSha256":"07463a8267b0cd78530a911cce32dab213a39856c59c8c3435447ba866e74db2"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"d5183653d3c52715720005458be8cb9476496bbee3ea9f26feb656936529f8af","currentSha256":"db5aa79fa20926b3d58285e5cc6379e98a196df3d64c29a07ff43b9d70f0626d"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"617316898753f9c2a0a8d3e0eac97990620fb6b234397d08a208c4a2424e6c48","currentSha256":"8083502f67facd5eb9bbda03dcba6ef739f4f19fcb9ad298c14fdfe58331ace1"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"5330614fbda89f29aef88a2a9d9a3b8a030cd9dc1c9b8bce3ea3f3a06d5effc3","currentSha256":"2409d0022c0e28fc9ad69cdd4a88f9e7617dc0304a178e937ef9b7e5978a45e5"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/PRODUCTION_ASSETS.json": Object.freeze({"previousSha256":"61aae07096f78bafccf9efa9564556312f4c11d00ae7bc48d7edf75e172143c0","currentSha256":"a11ecd7e6b7e2662a14d15d971a0827d3716850b3d8303c068db38a4b842ac94"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"57b5806912b23ce16605a95c83927dc2cb36a10d21417e184c2649382de7bca0","currentSha256":"73562935bfbfbb576d01c07694d56378f2c7f3856cf98c10fa996c894b35d40d"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"0b93d022b1496e89df9cd507a6c1314b908540df7e9694a8abdb944dd7389e65","currentSha256":"3db8ce3def3c45908226643937e43c41c6582ddaf63ca4303ca80d60ecb7e72a"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"99e3e7d237054a7f45ded01f395b54416131af62ea7001361460f5f93c9df2c7","currentSha256":"5b146e6f7aeaf1dfb1ca69cb0308a4536a7819320689029bc18c1afeffe10b16"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"b07530b98ca9dfdc87e0341324f9ab4651fa393351d3954d0854f4e68c999c23","currentSha256":"b1a46a6b7e8f14867469fdc2f1897647b638531abdb31958019b60dcba75b3f6"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"7c771cbbec3cea40ea866c6cb237dda0acc56e42b49a6152babd509d9b8a8010","currentSha256":"3fa4d23c88fc3daebc269c34a71ffec401bc43403cc8b52f3556069813ccc4b8"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"731fef503201f2ea0ded63c5eb443532f43da1010f7a5db911acfa8468782cd1","currentSha256":"3fab3f8a1fd9b853e7f6ea215bcb8f845dfaa0007e1d8e46497629de321416a1"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"c1e6298bd363a55b1bf45839b257011e233b8794af0d20e4b2ce1e4e4340456c","currentSha256":"6a1ec505724643cd464e7e0d00a1341dd51625b02bd1227e3a1d685243a4223d"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"6109a2a52840d0b81b57f59d178fa8ab0aca431d4b6aaf6b5819fc3f9e38ba2f","currentSha256":"0506c789fcf95a1a7902303eb010526930598b7ec8da7d937907e7a63872cf45"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"c57194d4aa4f12ad0fe3c3643cdfcd815f4655979a09cd261ab31e13b0a49a27","currentSha256":"80c5a97c5efd1728f74b4dfb63997db09d84e15cc99808291fe53f42071f060c"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"777401f4e943782923c55bdfee16975db57ac37de5baef5c39315b978a8b0784","currentSha256":"2ef7b7da525ad8e08aca2dc85d3e14d63e08358df613138338768a162ed320aa"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"0814c5586fc8d8717b71a07dde5f04da0be67aedcd4aa9502b52fba9a0fcc998","currentSha256":"0ee88ceb7e25ad46df1908abbece5f8dd0fd97d6293047c11fbb56523173a306"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"f83091d57d0f0e71184189ae8b42dc321906395a88f5ae3fc5bf6f3bbb3bd72f","currentSha256":"6d756309a25eb70410bfb402e04acf3a39e4651385086df2576f065755cb5032"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"b57460c3405cfd25ce2bf09d7d13465c74a7c37e6886c9d234ca2d6c1ce9534f","currentSha256":"f4305310483982e56380a50dd3cd58aa355266ecda781a930b7da0c3b3fb1f04"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"f885481eb8a9b6b0ba0234bc6508f1598eb0d5c70375dd01701374fabd8cf41a","currentSha256":"dcd2535af023ea7745dd75c0f46111c75cf6e0b3803455eacbcfa7fdda9e0475"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"bc93cbb3440434f7f6bee2a42146e627d42e7e25beefd88cd1551e92c42ee684","currentSha256":"964b429da3594eb3bb733a9b26ca98d746150d428440e805ec7e43f8b9601586"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"1ed12e8087b06c999932e8d5be0374e5be7ea74d462e070e169672b148e5c8df","currentSha256":"144454e260dfba9a743fd78789878b0e859e016020b583a3e3814e6d5199ddca"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"315e360105d0b5c84fbb58edd8402346410075f4ae7e74d86db8db12d073d875","currentSha256":"cad03c442e60d53146055431acf8b57c43bcdfb5b701b4b9f406fe6e74cbdaf9"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"9f78fb455c64d445ae239f769558aa1e42403b46acc4fad373abc804ecbaad58","currentSha256":"c5f9d46cee93da6e25682ba56aa986f43f1dd7b6314f31e65a95700f8b6f2d19"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"f3710cd1aa1cf3730c7363f055bec49700cb2a9c70aa483a0d753bcea80fa0f4","currentSha256":"5a4fac9b4438d8241225eab5443a1fd41e25bed878756d203be3e09bc31a21d2"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"6b9085d0f7aaddca14cd4b4b6312ab09989a04a8b1f1bfbfe56f646961dcade5","currentSha256":"5ef5249b6c471723c731a6764464e863bb97a6f00c3e13e66c8085e3664f623d"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"202fbf94bb84fcf3f72340af07453685de39ef41bc19100093fac97d27fdba77","currentSha256":"a631573c9bd0c2fa0fabebdfea31fd687ae7ada100342cc1d7f31dd863684191"}),
  "modules/alien-earth/v12/src/alien-earth-english-v12.js": Object.freeze({"previousSha256":"ceda4e65cff77e4fe1466e60ad51f0ad683bae01f048e8b21227c43917345408","currentSha256":"5cf53758186448c02a29fc35ace61919fef65c07e405e4c8c1a22a86c3f09154"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"b30642b9b4dc69b4257d8ae8ef7f40faa9a3457c0271348a8f7f2c1216113db2","currentSha256":"f5f323a6ea0fecd8a3702502d80b0384dd9b278e37ca6f0e2d162370e496d4b2"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"459e568d4a84fd9858f9fcdb532a63969d2ee228a0e87fdc85d3f5e7b7cc3c1b","currentSha256":"d3e3ccd540f78d3c4291dccbb6f083a034a973fea26fe46cc7b5148a76ab5445"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"46b0df41cc18f9c4fa63afc307ddadae4892e76a65ec26f8564638bbe6ee4bf1","currentSha256":"f97775a2f9ea61164224b5c1eee5c8d9750ebf7d03d39ac54385f57aa83902b9"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"93cee3da9c4573d352b83b6fa4a9cf8fef0feff1c63b8932f1f9beee4be46ed5","currentSha256":"7c103dd85a0bd511bef2a2ad7ac5b500b5fece8ead5162edb880f637f8c14401"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"6e89e538e1b3f922d350225a334c04f71af95752aa78280b2fc7741a92df2a14","currentSha256":"95451e8cd519c82d748d0267dc90b7da4162dd59f5224ab4c9c6a9c97c855fb4"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"1193c86624c0c17097308538c1a5439fcbb157016ee90128a14ebbd6be8ab4ba","currentSha256":"ff6ae32fc6648a51888c7a24b318d32e2335847be8a86a3277e1e5ce75699c78"}),
  "modules/covenant/qa/sprite-v011.test.cjs": Object.freeze({"previousSha256":"302a71d8d3dd613e1f4bb1e508bb5dd6c42b4d94bd8a9f666b2604c58a5ad26f","currentSha256":"b977d26bf67825963988face4e5a5d7150f875ced9eee51a2c45e1ac50ce6562"}),
  "package.json": Object.freeze({"previousSha256":"e514b4eab3ec33f9e96a2547dcbf286af99114aa4ce50418d304077f77ac9151","currentSha256":"aa85e8cb7bfd4bd56c2d0c2a222a5df16b0e5a54fb332cd1cd8e2b17889d7cb2"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"c1829ca230344fba9180b72aa5b3cb865fe05ce753678c65be81422fb2dedcc6","currentSha256":"aec72e3dcfe8a553e63a65b3a038c6b6d4f71c461e33340c7e8299c6368ee531"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"08145c9f62178d0bb27feae25aa2f28b260db42fe675452f0535a8ceeb17a208","currentSha256":"4514df4f4892bd3fd28b73d63fca4c89e503fbc5d366a47e1b9158f7eeb77842"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"6f07f053b4eb8f2dd3c27ba25fff712cba75466ac9f3153f9ba58a351f6267d7","currentSha256":"263ccbd67978ec3fcd3f2629eae4f8d29d4b19644bf58507cbe4af6c279a63f1"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"dacf35681a57f1f2caf0894e8420d236c6adf4b3bb8b8fa79029ba079d7bd144","currentSha256":"9f65da81af534218356867c2bd84d98dceb8aabb8da8b38c5d3b5af69f4ee049"}),
  "scripts/qa-alien-earth-integration-v12.py": Object.freeze({"previousSha256":"4f0db1c728ab75203e1058c62d8e5a35c5a60c3c94f4312ed856bd2fa489c066","currentSha256":"a3134b98a6960a6256a30ad69b618b0e089a9e8ef4956b4772d8efc80dff18ff"}),
  "scripts/qa-audio-native-v162.py": Object.freeze({"previousSha256":"d5694258235cc4ec0fb905d70c6485ab3be353b3e2cbdff156b2997da4d63fef","currentSha256":"d4878546379b037e8b8f6a1e15f6e7889af624fdcfc56daa2439506087ea6d08"}),
  "scripts/qa-covenant-props-v026.py": Object.freeze({"previousSha256":"5ecf0fc6dcf8b9cceda8053763346e4e4048683a53eedb154e2c4287b4f3e8e8","currentSha256":"9c5b25f3a5de500aa959e8dcf25c22b5814756651ad07d4d9c25f4801583234c"}),
  "scripts/qa-earth-creatures-pass8-20261210.py": Object.freeze({"previousSha256":"edce7904d6f40672bae9dd33068d9996fe346f9468b7a40d9642ee32b9a4e7f9","currentSha256":"1553375c64cc1c8b14ea00c2c0ebced87397bd9fe626fbef2b6739ca41c92ace"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"8ef8a6a8c37ead2fcd1ddee2d4a43ebc8e1df7ed84bed12be1830996daa571ff","currentSha256":"2b598ed62c0d4b76612c2d088f86117e0d3b8694f7707bb44eb4e24686060ed1"}),
  "scripts/river-of-pain-distribution.mjs": Object.freeze({"previousSha256":"4845db2f60d76fa6843ef8647bd01e9a9ca8c667da85bc64f70dff07d4be1a33","currentSha256":"0b228a4608679874fe43e460b02cf61d51b6f7c460ad91953fd63bc083303537"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"686fbb12bf8335142f7ae216cda30e9cb8345be837f5edd3691f6a36c7a57748","currentSha256":"38ffbaaa60c39fbb75c734b193a7027e7695aba49834ddec7f175543cf93d5f4"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"6699576dbe2deba3c1fce8315a0ec039343726d1caf9a4f60f0eb7bfc72a668d","currentSha256":"ca644368117111b4ef413587cc982226791ba519a61c8acbbda5f302ec82f6ce"}),
  "scripts/verify-audio-cues-v188.mjs": Object.freeze({"previousSha256":"a908c66cfc545d893dc71143b61191898661aa800a0d60af7ff2153f66c53b33","currentSha256":"6bc51b2f9644b1594b4168b1c28106bf63f4361d42e4b627f0c5ded692489918"}),
  "scripts/verify-audio-score-v132.mjs": Object.freeze({"previousSha256":"eb0b2e723105506f3a0e9d8b30f52dcd0c6d37ed8f1b149488a3dce0cc3ee6d1","currentSha256":"51d8b76703c665674edbcc99730550356a589e12ef74b0b0fd903ac898929a5e"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"af90e012900f2cd2932a8fc991e811ee5f437bb62d26a9a66dad8d36859a0596","currentSha256":"8bd2ac7719385fe96f9f3a6324c1112b7b754aec26ae79fd0f282cef3f670c52"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"32dc9b9e658e2063f66ed7f1cd991b958f0bc5a1a86fc00989efec2fb062b52b","currentSha256":"39cc121f37017506d125a6e46af169adf27582ea3ebff83d29f5b2a55146ad33"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"39c7cd1b892040b2d935b0584cfc4a78e796d3505b37ab92e33ce1ceaf2806d1","currentSha256":"5a59b755640ebb91fee59168b694667fb5dd24b5cc3805200a97e4c42c85486f"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"e09c79283285f5e6db24ac41a401b9bd27670713f93f866333d60833704d3d0f","currentSha256":"f169b031ca284ac30f4b381539e065c1131ea88068dcc2e4dce2bf5323016f00"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"65e339ab782bedd7a988bb233933bd1de33b0ba67e23d72b270ccd73d8370666","currentSha256":"b3636e57284a04a18efc834513a06f323ce45243e9477dea3d98bcb11beddb5b"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"c96d4357c821f7923c107d91257e07044f4e296dbcf62c9ceb43880feadb1657","currentSha256":"1425c241cfed4f17aa401c800ff68651cedc9e84de2a32b5d5ea31b562e68256"}),
  "scripts/verify-mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"248baa7c85e7ae4af2b3b567fb0dfe992ddf1c77109f0a0efe46ebd5abd8fbc2","currentSha256":"b5977191f172919dd300644d4cbf99fff34e1e5e424588b04eea297ab7ade62c"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"97e04103cdb9c915914b6ff61f1bb0662350dfb69831ed0a0e58ac994e8f343d","currentSha256":"cf691daf638a294e1e2060af90421688238afef5f011f99a1106d56122de80ca"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"91cbd6783dba341c8b2a9bd7b859c4187e883fa77934d0052522471eb53f312a","currentSha256":"24b5a9f4f60a6491c9acff3672a334734060f2bd816b7f555cfba5b383c4c442"}),
  "scripts/verify-music-pass10.mjs": Object.freeze({"previousSha256":"c53cd3369d6fe2302dde78e8dc779cb566fb7a2e0ec36abe595401eb1b466cc4","currentSha256":"0217cab641659ccea0bbb5a7dd0ff770a6b48df02223adb9452f7ecebf5ce40a"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"f4a1bc12504bb521af2d2308c99e1de32c5ba79ad852a2885cd525a21b603c01","currentSha256":"67c8b3822d5dfad8ba424e9cd513c54e12b5712a7532ff737b0ba8d8881a4f18"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"d9d7d455273d1fefbef25b8b68f008bac6bf22f660ad8828dee8b607172a5648","currentSha256":"8b7ceb93288f57b8b35499a4f7e6a64c7d372a7374583a06c9d5a722b60977c4"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"26c99048b257d3efcad1da6dd2d577e660f1e32f94c279832015478636b04778","currentSha256":"fc3da4ad641789f0c3ce1a8816a07b84d36251b4308e23ce47dccad9431b62d3"}),
  "src/app.js": Object.freeze({"previousSha256":"0b8dea9c1dfbe3eb11b46d3a483aa172fd1b3fd131130f8a62870c32de9cd0fb","currentSha256":"04b2a7f461c027f83efb47ef756d2797f67c2122e63574e8a65f1a1a7e290315"}),
  "src/audio-assets-v77.js": Object.freeze({"previousSha256":"004e45335645da60d304ba6e6e656157ea625a3f097c9c5f452ca49848fa3d69","currentSha256":"82b940fa6499c132d60a2987576013e3db0ed918f4ff015965a2c46d1cfa5358"}),
  "src/audio.js": Object.freeze({"previousSha256":"a877a38676ec5cb0531f05e68ff607a43e5852b4e9155169bb0e88cf115df152","currentSha256":"318dde61fbcd8c8f0c407786a756a772622fe18b1ba1f790fc55324d338b89dd"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"57aaa94dc35967606f0fea46d20c4327b518e6c89f0c3e429f717ce6543e85c7","currentSha256":"9a17cd98854958ebf6cf589506fcd40952a9e3f03a443cc5380d0c6a94235db0"}),
  "src/player-ensembles-pass11.js": Object.freeze({"previousSha256":"6cf50872aa7b9cb07e13b9073269a38236f8525a4470c13637deef5be0160581","currentSha256":"0bb94420eb4dc0e66b7a2b0a904d31102d05a823e5dab5769a1ee2547a2f94ad"}),
  "sw.js": Object.freeze({"previousSha256":"0d263984de3ee8211d74d32f4e1ed909a3d922a42f2535d42bb6753514df176c","currentSha256":"97681b5ba5ae306cee1ab792d4051ff03ecf5ec394276dd0a5f72a507d6b4522"})
});
export function reviewedBiblesContinuationPass12Digest20261213(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213,
    'Broken pass-11-to-bibles-pass-12 source chain: ');
}
export function verifyBiblesContinuationPass12_20261213(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 12 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213
// Exact successors of PASS12 @ 7ccd51b0. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS13_BASELINE_20261213 = '7ccd51b0d2272a255bdb2c9e5514a17f5617aff7';
export const BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213 = Object.freeze({
  "crew-v85.css": Object.freeze({"previousSha256":"5f5709b7ddcf8ea20be9b4e311978acb97775516f9febc86b30e79fd4c003c8b","currentSha256":"baacfec6e1c3d910f4d562c511997ef743c71195d8c29a673a9e4c46a272d57b"}),
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"428b7bfb0b9f405dfad20fa05e7f868d95adb1f28197881b694b488e079148a5","currentSha256":"935fbd9ff63b5fb4ae5c6c321b6ce72508209293f7f87f83559736aba6fa93b7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"35de912523ae740104450cf3f0e70283c91566b8db4f6ff9812c1b4f36b4fc97","currentSha256":"b50cc9578145adc12615411f69cae592ecfb32c6f313eef6b68e8809ae2696d7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"dacd41dc859ad500cf06c3334c5275b1c645f8c92ec1ea30ec111bf81030d97e","currentSha256":"e2f27f30d147733ea84dfd43fb5ab2e238b8e133749c2e8cab6c18ebf0fefe9f"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"07463a8267b0cd78530a911cce32dab213a39856c59c8c3435447ba866e74db2","currentSha256":"a0af1fb3a1e4ba954ea68b08a17d6429c69a1f5fb3ee9951cc13da8b1b715020"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"db5aa79fa20926b3d58285e5cc6379e98a196df3d64c29a07ff43b9d70f0626d","currentSha256":"d1664e1e5b2745d2511f8bf076d0e04092fa75f8f97fb83abfc9a6643903988e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"8083502f67facd5eb9bbda03dcba6ef739f4f19fcb9ad298c14fdfe58331ace1","currentSha256":"e21fef62bb98a523ab1b265a5a85a749137d7461694afb53a4a9cece8edba8f1"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"2409d0022c0e28fc9ad69cdd4a88f9e7617dc0304a178e937ef9b7e5978a45e5","currentSha256":"59aba5c1aca0c6e5e98cf42f690170fe5a5b466322145d61347c0afe3c66caae"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/PRODUCTION_ASSETS.json": Object.freeze({"previousSha256":"a11ecd7e6b7e2662a14d15d971a0827d3716850b3d8303c068db38a4b842ac94","currentSha256":"70678b9cb952c958a3237412e1ecc168f70df97d31897dee69692c4603cf34fe"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"73562935bfbfbb576d01c07694d56378f2c7f3856cf98c10fa996c894b35d40d","currentSha256":"ace27aa1f8d44352139eb166117424645a34c927228e45d1fd66cd9790ed44bc"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"3db8ce3def3c45908226643937e43c41c6582ddaf63ca4303ca80d60ecb7e72a","currentSha256":"85ad9940ef83f0362e16562be165b254b2f5b29cf90f84d3cda6af7c3275a3d6"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"b1a46a6b7e8f14867469fdc2f1897647b638531abdb31958019b60dcba75b3f6","currentSha256":"fd93b6f3f408941c4c2e663a647cf8142185d5e56a54a66416f6d702cb4358fc"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"3fa4d23c88fc3daebc269c34a71ffec401bc43403cc8b52f3556069813ccc4b8","currentSha256":"91670c88a01d6272b1c6a1877c398c5f00b4431b304f47799c191c0c75f1221a"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"3fab3f8a1fd9b853e7f6ea215bcb8f845dfaa0007e1d8e46497629de321416a1","currentSha256":"7a808dd9df8436a372b64fae96551c6f9ab2dfa8a0d6ac5bed00ec91d252d4f5"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"6a1ec505724643cd464e7e0d00a1341dd51625b02bd1227e3a1d685243a4223d","currentSha256":"bac50a945419de44708bd0a9439ac3899636a20281bea48f831eeaf38565a820"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"0506c789fcf95a1a7902303eb010526930598b7ec8da7d937907e7a63872cf45","currentSha256":"b8d7fc15a82ac1b2c81882efccce388c78e75fcc3d4bc638568837fb40cb64d5"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"80c5a97c5efd1728f74b4dfb63997db09d84e15cc99808291fe53f42071f060c","currentSha256":"7f63410b821770bfe0684977adc0d31deb6e4f2bfeb84f8dbaf97e5b0dbb1fdd"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"2ef7b7da525ad8e08aca2dc85d3e14d63e08358df613138338768a162ed320aa","currentSha256":"374f34e7927cb6692ecc11976606df369e7ce073fc428e0d4905880467b37aa1"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"0ee88ceb7e25ad46df1908abbece5f8dd0fd97d6293047c11fbb56523173a306","currentSha256":"bf06cc685a183814d8f5d73a6c025e6ee267ef47bdc7fb3efe2c34f3796df649"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"6d756309a25eb70410bfb402e04acf3a39e4651385086df2576f065755cb5032","currentSha256":"20483d57b642024aa94509914335b23f2a0acc3767d981549705d49b2fa0f5be"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"f4305310483982e56380a50dd3cd58aa355266ecda781a930b7da0c3b3fb1f04","currentSha256":"a0580c1852326eb927d8807ebd6abdcec6597cd9c7e20156e89c9cab29cd6ddf"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"dcd2535af023ea7745dd75c0f46111c75cf6e0b3803455eacbcfa7fdda9e0475","currentSha256":"19a95ff8853861f048923ba08b21c063f716331524fa490c2827584ea204162b"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"964b429da3594eb3bb733a9b26ca98d746150d428440e805ec7e43f8b9601586","currentSha256":"e6445685b6c6862a942c25713047bf95f429003e35766da54764a0462e2ff471"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"144454e260dfba9a743fd78789878b0e859e016020b583a3e3814e6d5199ddca","currentSha256":"ffdb804a15188084d35448a2493270ce5efb92247ebd8c4ee172b45a1feed539"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"cad03c442e60d53146055431acf8b57c43bcdfb5b701b4b9f406fe6e74cbdaf9","currentSha256":"9b2b375ccedac5bd568708a057595cce9f1829864fecb054cb07ef28dca73abb"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"c5f9d46cee93da6e25682ba56aa986f43f1dd7b6314f31e65a95700f8b6f2d19","currentSha256":"f9cbd9c57e59e5b6ac041a122a28af0ff2a882b20c31a11a7386a1e56d2c324a"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"5a4fac9b4438d8241225eab5443a1fd41e25bed878756d203be3e09bc31a21d2","currentSha256":"fa9ac022ba8121549a33dc8c308c75d60c2eb75be99e81a1d2678cf800c21818"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"5ef5249b6c471723c731a6764464e863bb97a6f00c3e13e66c8085e3664f623d","currentSha256":"0e391f0b62482887024b66620c82b5723886f27500eeaa08c9516a7765e7cbbb"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"a631573c9bd0c2fa0fabebdfea31fd687ae7ada100342cc1d7f31dd863684191","currentSha256":"556199abdba5e5c00a10504e3f53f0d0f72097d6db63518652ac1994e616ce17"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"f5f323a6ea0fecd8a3702502d80b0384dd9b278e37ca6f0e2d162370e496d4b2","currentSha256":"ad31eee101ba7a86229eecb34153f067e0b6facfacf6dd431f2a7a1ceee30ac8"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"d3e3ccd540f78d3c4291dccbb6f083a034a973fea26fe46cc7b5148a76ab5445","currentSha256":"72fce73b5d140dd2aa192e710e38fef7be66b48dc8db562dc69c5b4d3d765645"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"7c103dd85a0bd511bef2a2ad7ac5b500b5fece8ead5162edb880f637f8c14401","currentSha256":"378a83a75a489c33ae70f27577cafe00b73f2b6c2cac014e13f070893d563cad"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"95451e8cd519c82d748d0267dc90b7da4162dd59f5224ab4c9c6a9c97c855fb4","currentSha256":"e069f28491dcf900af810ddd665fe2baf6f736db68f4fcc55c0e42bbb5e7245e"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"ff6ae32fc6648a51888c7a24b318d32e2335847be8a86a3277e1e5ce75699c78","currentSha256":"1a42350aea57a5fa3853953832425949c4f89a11d54f0b4618d41b1ec16bc7bd"}),
  "package.json": Object.freeze({"previousSha256":"aa85e8cb7bfd4bd56c2d0c2a222a5df16b0e5a54fb332cd1cd8e2b17889d7cb2","currentSha256":"29831c15a117047969b031f5d5e1217b823576e5b47e603870a43956141019c5"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"aec72e3dcfe8a553e63a65b3a038c6b6d4f71c461e33340c7e8299c6368ee531","currentSha256":"81e2244b8f40c3d9cc8a9185a163d8d72ad41d14ac20f0e251f992e69535a960"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"e9fe5772b23843cb93447923967375d50ae9d70b625874b37821e365138b8c50","currentSha256":"764fb898bbc425ac69aefcd1b52a1af7de002d01efcc26e703e0dc15d1874f76"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"4514df4f4892bd3fd28b73d63fca4c89e503fbc5d366a47e1b9158f7eeb77842","currentSha256":"2a23aceb1200319c939ad634d3e3a8b8adad39742892dda035cabf9bddb9a57f"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"263ccbd67978ec3fcd3f2629eae4f8d29d4b19644bf58507cbe4af6c279a63f1","currentSha256":"662c28699e92a05f44cb43ee973f0a61e43a980e08c336997b74b841ffd5bb06"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"9f65da81af534218356867c2bd84d98dceb8aabb8da8b38c5d3b5af69f4ee049","currentSha256":"a2ea531186c2b262dfd54fed8470c59160df668775cb800111e5210c1ea251c5"}),
  "scripts/qa-alien-earth-integration-v12.py": Object.freeze({"previousSha256":"a3134b98a6960a6256a30ad69b618b0e089a9e8ef4956b4772d8efc80dff18ff","currentSha256":"b299a1582a1da3e089cf7b836d878ea6fd37f51bb5df7b0ac4d85b63c955fba5"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"2b598ed62c0d4b76612c2d088f86117e0d3b8694f7707bb44eb4e24686060ed1","currentSha256":"4c38651f1249c82aebc067a04963261dd99302444d80e7c114abdd2d360d9304"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"38ffbaaa60c39fbb75c734b193a7027e7695aba49834ddec7f175543cf93d5f4","currentSha256":"4b10ea745f009afd60d6fcb7681948eef12eb163c6c548d41f95007bf17498ab"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"ca644368117111b4ef413587cc982226791ba519a61c8acbbda5f302ec82f6ce","currentSha256":"fdab5c47a787397ec73f79f1d554f67c99913f2f322c1750b71a2dea21abe261"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"8bd2ac7719385fe96f9f3a6324c1112b7b754aec26ae79fd0f282cef3f670c52","currentSha256":"4512e56146e259169d6eca6ce35b14b9a5d6ec8f4cf371c6140c836aa0090e31"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"39cc121f37017506d125a6e46af169adf27582ea3ebff83d29f5b2a55146ad33","currentSha256":"10d03feac3e13ed4199f91fdfb4257e8e601cdf76be8942713566b78d24b1f22"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"5a59b755640ebb91fee59168b694667fb5dd24b5cc3805200a97e4c42c85486f","currentSha256":"c421588c65fd96b7ebc0df53db58977251ff3589194cc17bb416d4b83b9da6cb"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"8d219a146c8736938a57f2de446e8a1d88ef2281313b261084f103948609e4a9","currentSha256":"25e141d920760a78d00a80a1faaedf21d6579008e3d487af4a9f11d2eea3457d"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"f169b031ca284ac30f4b381539e065c1131ea88068dcc2e4dce2bf5323016f00","currentSha256":"fa0d0e4c113ed1fa8bba1fa5e3ac80de33003ee04faf7be48282cf76f77bad67"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"b3636e57284a04a18efc834513a06f323ce45243e9477dea3d98bcb11beddb5b","currentSha256":"a1faefb4a9903261913e7c133ac8c8bb0eb565064868c7ca5af9f1a74c31ce5c"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"1425c241cfed4f17aa401c800ff68651cedc9e84de2a32b5d5ea31b562e68256","currentSha256":"ba42e8652b07fa43062809f02823488ac36cabc151d76a5cbd61daf0835c837c"}),
  "scripts/verify-mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"b5977191f172919dd300644d4cbf99fff34e1e5e424588b04eea297ab7ade62c","currentSha256":"6757feb5bd26334fcd417f9d05a122b29bc22d4e27ccc7e5293cffeb31d33a69"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"cf691daf638a294e1e2060af90421688238afef5f011f99a1106d56122de80ca","currentSha256":"4c429d650d545bc8132b152f0d67fde6da2020a8c97a042037ec7c82213e8b32"}),
  "scripts/verify-mer-routes-pass12-20261213.mjs": Object.freeze({"previousSha256":"938df9b566526ef53db86d9808a288be20d410fda69be63852b11e3b2ed38ec1","currentSha256":"74c447b46419c679d4651d04c5e5b9bb00b8bb5bee8ed1e94bf33d75c7a3abe8"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"24b5a9f4f60a6491c9acff3672a334734060f2bd816b7f555cfba5b383c4c442","currentSha256":"d97f91da3050983cc459ae2476e4d7580f96c04a373c3ad752f51b45506b1b43"}),
  "scripts/verify-player-body-alignment-v142.mjs": Object.freeze({"previousSha256":"58b531f6155b2c293f3771a83927777f9512649501d81d8f3005f815d70e2117","currentSha256":"2ea7671ddee0cea5c5a563d2eb10273abeaeeb823cfd557749c50b833c1baf73"}),
  "scripts/verify-player-climb-contacts-v139.mjs": Object.freeze({"previousSha256":"4ae6839ab6fabbcf47e1fce32e3c758d9ec3412fe150bf5a49d31853c1567dd3","currentSha256":"8a0648d793144dde40954d9010542bec5cef8f721e40849768bdc63c1c2f70db"}),
  "scripts/verify-player-modular-rig-v126.mjs": Object.freeze({"previousSha256":"aa504693f9da649eb60b5370cc05f9babac142e59ec074b87383a4dc1f8aeeb7","currentSha256":"6a769e7b049a5a1d9346ff001a4cf71e5d57887cbe5ccca01dffed9b6dd5f53c"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"67c8b3822d5dfad8ba424e9cd513c54e12b5712a7532ff737b0ba8d8881a4f18","currentSha256":"df799ab753c515280dd7eca020e92b562a1fce442dff121f8c7e144429ad4b4b"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"8b7ceb93288f57b8b35499a4f7e6a64c7d372a7374583a06c9d5a722b60977c4","currentSha256":"894d2e6e9d2e54efa91e2b2f17c58e6b9e37f777513d0a90388f7946e487a3fc"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"0377035e9f835271112dd5973ced692d7b80860612bb23fcb6d5aeecfa5d4cce","currentSha256":"5fa756c28e2ba5263762dab954d08d2750bb6348cff0c25e600375176c1fbb1b"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"fc3da4ad641789f0c3ce1a8816a07b84d36251b4308e23ce47dccad9431b62d3","currentSha256":"05fd2fc4c8542230faece3aa93fc83a7866b71eb873ec9bd417a2d35177c0b30"}),
  "src/app.js": Object.freeze({"previousSha256":"04b2a7f461c027f83efb47ef756d2797f67c2122e63574e8a65f1a1a7e290315","currentSha256":"e7ba52cbb0f3534581734be281e1916315e73c26e8064bdaf6bde4575cf48412"}),
  "src/archive-relay-ui-v122.js": Object.freeze({"previousSha256":"4e3195bd081211cba777fcd7cd4a9155b7bf21bda76a9e986534a6765567d3e7","currentSha256":"37a03951b1acc09ede0a19d035d9c9c3746a609f992c845ce010d360dded7567"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"9a17cd98854958ebf6cf589506fcd40952a9e3f03a443cc5380d0c6a94235db0","currentSha256":"2ff2247f3671eced6289ac054b7b900889ccc35b154977b0f93c2030bf4916a7"}),
  "src/player-appearance-preview-v126.js": Object.freeze({"previousSha256":"92dd0643f85d4eee5a4daaab6e425b5e4ca68097a6f31e2e792f3e6674da96e0","currentSha256":"af90af50642fc1810f8ac0f12cf0ea30848a134ac01c377e3b79e7f801e78f15"}),
  "src/player-appearance-ui-v126.js": Object.freeze({"previousSha256":"fd5c82cc7c86147805a678573b164ed512d1e25e3353249116de76e31046c09c","currentSha256":"aebe82776b4b6e41e7e7e5786e1d2f8d79b7d5fcf33a3d94a33536f7c8b4b3a5"}),
  "src/player-appearance-v126.js": Object.freeze({"previousSha256":"9093ab724ef56aaf2e6a69bc4f937ebe0effe6c86baee1c734ca452bbd683577","currentSha256":"32358198826dfbc05a09f9d4827042c2ef7d54841c4697be5a6a32f28e35886a"}),
  "src/player-costume-parts-v165.js": Object.freeze({"previousSha256":"ffc7a297b57928b1c200743a2b036a4d28986000122a9e25bcfb84dbc8e08e30","currentSha256":"172e6fad1b2e9df6f8e260be4c3074839b59591db61065a9a68d17ab356dfadf"}),
  "src/player-ensembles-pass11.js": Object.freeze({"previousSha256":"0bb94420eb4dc0e66b7a2b0a904d31102d05a823e5dab5769a1ee2547a2f94ad","currentSha256":"7f715e8bf09e7f768daaad42dd8a0dee4699c8cadadb28196ce9ead7394800d3"}),
  "src/player-modular-rig-v126.js": Object.freeze({"previousSha256":"b4a7df2b6bcb8f81010faea3db2e9cfc3e779deae3aeffe8a6be5ea5978b7a5f","currentSha256":"59acc9e070eb1dbd433533c8f3781eba7cb5f29c46fbdc264fefd2c12d2f5b62"}),
  "src/save.js": Object.freeze({"previousSha256":"e9f0bf16b625676015113e615be0a66da62fdd1c46fee2701f952886040f570b","currentSha256":"1556340a74af36a3499d46efe33540057866b7ec88c7186fdb75ec8a07b7e510"}),
  "sw.js": Object.freeze({"previousSha256":"97681b5ba5ae306cee1ab792d4051ff03ecf5ec394276dd0a5f72a507d6b4522","currentSha256":"1290a3438fdb08871c2ec869e46dd2f071058406a40c50019b471866a0e3fbe8"})
});
export function reviewedBiblesContinuationPass13Digest20261213(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213,
    'Broken pass-12-to-bibles-pass-13 source chain: ');
}
export function verifyBiblesContinuationPass13_20261213(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 13 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213
// Exact successors of PASS13 @ 94cb829c. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS14_BASELINE_20261213 = '94cb829c938c4e5ef81c62ca14fa2d7f96999aae';
export const BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213 = Object.freeze({
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"935fbd9ff63b5fb4ae5c6c321b6ce72508209293f7f87f83559736aba6fa93b7","currentSha256":"71d4e9738230f7c2a0ef76a714368448e80da26b754accb87cf8b67945c402b2"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"b50cc9578145adc12615411f69cae592ecfb32c6f313eef6b68e8809ae2696d7","currentSha256":"a456774091928339d343c40865995ba57a6044c48075c9dab92e443d31d6b4ce"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"e2f27f30d147733ea84dfd43fb5ab2e238b8e133749c2e8cab6c18ebf0fefe9f","currentSha256":"ec9f201e5bbeee82abde96c59617cd8d4570c6bcbd8fa6f226c573615e202b53"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"a0af1fb3a1e4ba954ea68b08a17d6429c69a1f5fb3ee9951cc13da8b1b715020","currentSha256":"a977611a40df1b37a827f59c3eff9231d104f2e843408e6d6ea6a86b1c50fb60"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"d1664e1e5b2745d2511f8bf076d0e04092fa75f8f97fb83abfc9a6643903988e","currentSha256":"2e85291a550745a32eb4ae87c098e44c6c2d1951ebc15c54356a72b1b9682c7d"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"e21fef62bb98a523ab1b265a5a85a749137d7461694afb53a4a9cece8edba8f1","currentSha256":"367ca3f615d0177bde666035b80ff6918cfbcfc6784f0717bec50f98bb13925b"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"59aba5c1aca0c6e5e98cf42f690170fe5a5b466322145d61347c0afe3c66caae","currentSha256":"2f902c9ef3159907f6b0152872bfa7b715048a13b2eb1b67a458b405aa23420a"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/PRODUCTION_ASSETS.json": Object.freeze({"previousSha256":"70678b9cb952c958a3237412e1ecc168f70df97d31897dee69692c4603cf34fe","currentSha256":"840dc8b081b0c703d27bba49894ad9a7efe4916eafc21e34fb973038464fa9f0"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"ace27aa1f8d44352139eb166117424645a34c927228e45d1fd66cd9790ed44bc","currentSha256":"ea74e5e80f5970dca70d6fadcaa7de515d8d09cf0fa1d43f126b4d8d5dff5f01"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"85ad9940ef83f0362e16562be165b254b2f5b29cf90f84d3cda6af7c3275a3d6","currentSha256":"824d9d036299197daa6734126e7eeb7bf8b2025ca44401c8171fcbc1ad0ef778"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"fd93b6f3f408941c4c2e663a647cf8142185d5e56a54a66416f6d702cb4358fc","currentSha256":"6b0f324d2952e1d93a7fb37541e799215ca765f3324cc028d8b03523a26a6508"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"91670c88a01d6272b1c6a1877c398c5f00b4431b304f47799c191c0c75f1221a","currentSha256":"0d931dfee413f8add64ebb3894dd5178dad1772aafe4c90f6736036d0fa456fa"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"b8d7fc15a82ac1b2c81882efccce388c78e75fcc3d4bc638568837fb40cb64d5","currentSha256":"d36634815dc3adf73f381ebd84ce127d5ce6caa6e3030f01eef1ab1a114de12f"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"7f63410b821770bfe0684977adc0d31deb6e4f2bfeb84f8dbaf97e5b0dbb1fdd","currentSha256":"f1bb343d6a449ef23f63d546eb6307aecfaa2732702f6198c9becfe8bed098b1"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"374f34e7927cb6692ecc11976606df369e7ce073fc428e0d4905880467b37aa1","currentSha256":"49057f2f5c6bb98f2a03eb6b3268ebd62616dd6a6c0afeba3ee6f6806d3dd78d"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"bf06cc685a183814d8f5d73a6c025e6ee267ef47bdc7fb3efe2c34f3796df649","currentSha256":"1d94f187c8df48ec2a7c5a93cb746fb4dd4add96e2d9a3062a83671faac2f70a"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"20483d57b642024aa94509914335b23f2a0acc3767d981549705d49b2fa0f5be","currentSha256":"69feab4faf4bc2459bb54f78e6a8e1a1a35f754e34ea7e641f4ccf09eebdd419"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"a0580c1852326eb927d8807ebd6abdcec6597cd9c7e20156e89c9cab29cd6ddf","currentSha256":"871f90a1c75e1d96643ef0ce1609ed0bc8dc0dc0ca8a86660ec3605da26da593"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"19a95ff8853861f048923ba08b21c063f716331524fa490c2827584ea204162b","currentSha256":"d7c310f81f845c26ed3c9033f00eaaa284902388e4a7dd4520e8d87d2f6e0c46"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"e6445685b6c6862a942c25713047bf95f429003e35766da54764a0462e2ff471","currentSha256":"21dbc81b983cb12e47c0c40cfcf9a6e125a17e000f49b9558e63cd6dcc778bd7"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"ffdb804a15188084d35448a2493270ce5efb92247ebd8c4ee172b45a1feed539","currentSha256":"9cc2b26bccea6de3c2dcfa850add3b8ae40f8a940b8557588cfceaa943bb4607"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"9b2b375ccedac5bd568708a057595cce9f1829864fecb054cb07ef28dca73abb","currentSha256":"c0831aab7d87cf31f60f70ab7a5dc7c04bb232badd8ac6b5d80e4be4438dea5a"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"f9cbd9c57e59e5b6ac041a122a28af0ff2a882b20c31a11a7386a1e56d2c324a","currentSha256":"4888ea445913beffe066698e3b4180840d486fd3a9a6cb802002c963e2b96334"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"fa9ac022ba8121549a33dc8c308c75d60c2eb75be99e81a1d2678cf800c21818","currentSha256":"dc97ca938b87b4c8637474a134fac2a84af580f5aaeafeb8d22301a32c1a2e75"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"0e391f0b62482887024b66620c82b5723886f27500eeaa08c9516a7765e7cbbb","currentSha256":"9d973debf4379ddf47e3262fa97a1c934a83160145fd6af370add12448986f59"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"556199abdba5e5c00a10504e3f53f0d0f72097d6db63518652ac1994e616ce17","currentSha256":"4f6b49df2ba1e8b00bc245e061e838931a44b650bf392ae189edb075033be5b7"}),
  "modules/alien-earth/v12/earth.css": Object.freeze({"previousSha256":"ea25f000ad43268d3563aa3e1f1fbf15f99e933dc4672af79b3d6643bf085efb","currentSha256":"7bda7aa27732a5ca26c2abeae247ff242df5806f634e2ae042251f228025061d"}),
  "modules/alien-earth/v12/src/alien-earth-cycles-pass13.js": Object.freeze({"previousSha256":"98de7f16065796e64266f04b19252addd27fcdf9addd9f418f8efc428f831172","currentSha256":"47d7ea7f8f78f20376c8671eb8c1d3c41d1e0c8ba0c54e1dc4dcccb9b74c9f6e"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"ad31eee101ba7a86229eecb34153f067e0b6facfacf6dd431f2a7a1ceee30ac8","currentSha256":"d91c1530fe81a1460826793a1d1c37a877e09028a3014f26cf7a3cea8f9e2852"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"f97775a2f9ea61164224b5c1eee5c8d9750ebf7d03d39ac54385f57aa83902b9","currentSha256":"e745f77e626db5965c7b6326a5232115c24c1b5e610919f7045b2dbbb57e6f29"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"e069f28491dcf900af810ddd665fe2baf6f736db68f4fcc55c0e42bbb5e7245e","currentSha256":"0c289def2c38272e310c64494c0fb7ef2ca81609d3d4c5d023f4ddd01c8b783e"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"1a42350aea57a5fa3853953832425949c4f89a11d54f0b4618d41b1ec16bc7bd","currentSha256":"371b158f4839d45e610fe97472fc22b7516f98ca4641eb01dd80665ff188d9e0"}),
  "package.json": Object.freeze({"previousSha256":"29831c15a117047969b031f5d5e1217b823576e5b47e603870a43956141019c5","currentSha256":"a617f5d0908b8d36af24fc70cc36ebe92564ba684fa1debe0fe9dbb18fd579d0"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"81e2244b8f40c3d9cc8a9185a163d8d72ad41d14ac20f0e251f992e69535a960","currentSha256":"437043b38c304a5e227f971bdfa2ad47711c03302217e4a85ecb7e318a2ff7e0"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"764fb898bbc425ac69aefcd1b52a1af7de002d01efcc26e703e0dc15d1874f76","currentSha256":"afe9cd8b651c97768af7a0a6e52dc8476356a5473a2917f2ac93f20fe1b44166"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"2a23aceb1200319c939ad634d3e3a8b8adad39742892dda035cabf9bddb9a57f","currentSha256":"20c0ea1e84eb78d81547b1d678646f0996855a68105dbe90cd6ef49746c9d801"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"662c28699e92a05f44cb43ee973f0a61e43a980e08c336997b74b841ffd5bb06","currentSha256":"fdfa5e0ba96b411f46a9221f8e599312debcd8acc87db32e0ea80fa9842e1762"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"a2ea531186c2b262dfd54fed8470c59160df668775cb800111e5210c1ea251c5","currentSha256":"6f8b89dab63e6681313bcd52a0cce950cc72ecc257c94c0a40aad28980039742"}),
  "scripts/qa-earth-cycles-pass13-20261213.py": Object.freeze({"previousSha256":"c75485fef3e7af3fe250466a3cfa737fdab36eeba44a503b679a05c8ac42bbc0","currentSha256":"58d503a2475c86427bc3f02c7fb8abbd5c1957a4525d01338e8047e86b4ac193"}),
  "scripts/qa-mer-visual-canvas-20261126.mjs": Object.freeze({"previousSha256":"4c38651f1249c82aebc067a04963261dd99302444d80e7c114abdd2d360d9304","currentSha256":"6b9821bb585761c21a3b44096fd3ae9e1025961ac60e5ad509fd0ba16974b623"}),
  "scripts/river-of-pain-distribution.mjs": Object.freeze({"previousSha256":"0b228a4608679874fe43e460b02cf61d51b6f7c460ad91953fd63bc083303537","currentSha256":"4a2ec3d2e5ae62d92d1852dce5547ad6fbe1f091c296726b1fc0b2ae25abb121"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"4b10ea745f009afd60d6fcb7681948eef12eb163c6c548d41f95007bf17498ab","currentSha256":"1002412e56aa3f16d756eccc005fa191585b9a90a650c3b8b18982f0b00b28b8"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"fdab5c47a787397ec73f79f1d554f67c99913f2f322c1750b71a2dea21abe261","currentSha256":"faf565cc0b9df78cce9cb01f7b1256fd2a7e07251d7289f64f929a10a0ab3d8f"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"4512e56146e259169d6eca6ce35b14b9a5d6ec8f4cf371c6140c836aa0090e31","currentSha256":"48e1c916b7637f94ff36056dc9ebfceb8add365d68354e7156c16058f01c5d16"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"10d03feac3e13ed4199f91fdfb4257e8e601cdf76be8942713566b78d24b1f22","currentSha256":"c1d6b6aaa49825f76c16c9779a58152e13e9bd6fcd9f0a312243eefd5ad621d7"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"c421588c65fd96b7ebc0df53db58977251ff3589194cc17bb416d4b83b9da6cb","currentSha256":"512f5095f4facfe8535b53d8a315eb5be625f80166cf0f4d89a658f1bd537714"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"25e141d920760a78d00a80a1faaedf21d6579008e3d487af4a9f11d2eea3457d","currentSha256":"34989b057f06545ee0d3ddbc8615a509f61ef71b8089834842140b05d321cc15"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"3031bd8a086608f85bdf42ebbc4335a14aa17f2e9d0718c2e0aeb0f782ada3f0","currentSha256":"05d50271252db723a444368bdabd6ef5d832a5067e4a978269bb9febc10241b2"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"fa0d0e4c113ed1fa8bba1fa5e3ac80de33003ee04faf7be48282cf76f77bad67","currentSha256":"1fc4f691d3c4ca8d13eb1efe4c31290da3e21599dd3ebcac3001b7d1abd773e6"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"a1faefb4a9903261913e7c133ac8c8bb0eb565064868c7ca5af9f1a74c31ce5c","currentSha256":"0207ef9a69c0925a1110cb0d2f4c16affe8d445ea1333e55595d823051262987"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"ba42e8652b07fa43062809f02823488ac36cabc151d76a5cbd61daf0835c837c","currentSha256":"95d4ca407a3712f15d4d528493d729572e87c749a659e794d4a459fe7a6dc230"}),
  "scripts/verify-mer-png-renderer-20261126.mjs": Object.freeze({"previousSha256":"4c429d650d545bc8132b152f0d67fde6da2020a8c97a042037ec7c82213e8b32","currentSha256":"aeb10e16de1a05a5533a12fda596d4e9dc1f9de7536c6103465f906ab25a4dce"}),
  "scripts/verify-mer-scenes-pass13-20261213.mjs": Object.freeze({"previousSha256":"c30dff5ead7639e8c07827976cd649f2930866547793eae1b13eca2ba773da38","currentSha256":"a07d28a0f4183c935f58477180c5a86b87f5bb992ae2c3f02bddb759cf2b5210"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"d97f91da3050983cc459ae2476e4d7580f96c04a373c3ad752f51b45506b1b43","currentSha256":"46f5d8c909e2f8658702ebeb878d78ec2f470bacf0fda757e14d4cfd3be829d0"}),
  "scripts/verify-player-body-alignment-v142.mjs": Object.freeze({"previousSha256":"2ea7671ddee0cea5c5a563d2eb10273abeaeeb823cfd557749c50b833c1baf73","currentSha256":"4cfd2f0a4d908a1a60c7847170f7df575efa9f705a73c790b70c78cda542f8ea"}),
  "scripts/verify-player-climb-contacts-v139.mjs": Object.freeze({"previousSha256":"8a0648d793144dde40954d9010542bec5cef8f721e40849768bdc63c1c2f70db","currentSha256":"39fa4ad00a49d159da653d0f211733447e7d6779f03b10173d9c126f17d6f439"}),
  "scripts/verify-player-modular-rig-v126.mjs": Object.freeze({"previousSha256":"6a769e7b049a5a1d9346ff001a4cf71e5d57887cbe5ccca01dffed9b6dd5f53c","currentSha256":"79702a2a5d3bca8700ce5a2e8af39c1bf6165d687b7b9dfe3013255c3044d830"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"df799ab753c515280dd7eca020e92b562a1fce442dff121f8c7e144429ad4b4b","currentSha256":"5221c5bc6381290fb1db0e7eef2426d6e1aca66fc5766744e7b6942c606daf21"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"894d2e6e9d2e54efa91e2b2f17c58e6b9e37f777513d0a90388f7946e487a3fc","currentSha256":"35398c74a704c15e6678b9cc40ec90ded1076516e856a8b796b8348803e418d8"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"5fa756c28e2ba5263762dab954d08d2750bb6348cff0c25e600375176c1fbb1b","currentSha256":"e8cb5d6752269e28b00243018225184fcf3b2903830d0bdd32b9c8e85f35bd60"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"05fd2fc4c8542230faece3aa93fc83a7866b71eb873ec9bd417a2d35177c0b30","currentSha256":"90171d531cc01805d06e6fed85cae8283606174147e2afcf9513b142a791de8f"}),
  "src/app.js": Object.freeze({"previousSha256":"e7ba52cbb0f3534581734be281e1916315e73c26e8064bdaf6bde4575cf48412","currentSha256":"e5904a419b8be6d4cc002e8c8fa1ff2be1cd8110a2472af36f86af142dfb2d36"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"2ff2247f3671eced6289ac054b7b900889ccc35b154977b0f93c2030bf4916a7","currentSha256":"5d0750ccf83d52abc63aef62cb014ced42b49fb75101ec586c1b580cc3890699"}),
  "src/fronts-pass13.js": Object.freeze({"previousSha256":"90f527e91a3d3a8ef3c249e05af7e87abeb832cd6d10ad76e347c3c0e0bf1397","currentSha256":"22119f656c8b621a32b9217da8cbdc2ee4d48cbf68fc36889f5bb0833de4268b"}),
  "src/fronts-ui-pass13.js": Object.freeze({"previousSha256":"6a500f1cfa1a3750bafc2f4ecdc38fb52fec42337933df7ebd83099a0550fb27","currentSha256":"86d61988e9caaae887156835e9679a511cf369a4e20e5168f8fd6fd7ae410f8f"}),
  "src/player-appearance-ui-v126.js": Object.freeze({"previousSha256":"aebe82776b4b6e41e7e7e5786e1d2f8d79b7d5fcf33a3d94a33536f7c8b4b3a5","currentSha256":"a0b53811138ae75870c0974838485ed682b203ccfc95014a92402613bdb2eb2a"}),
  "src/player-appearance-v126.js": Object.freeze({"previousSha256":"32358198826dfbc05a09f9d4827042c2ef7d54841c4697be5a6a32f28e35886a","currentSha256":"918cb593626d553fa13ed62cb2379cfa48325f0e44e1fd2c4ddb18824d06fc16"}),
  "src/player-costume-parts-v165.js": Object.freeze({"previousSha256":"172e6fad1b2e9df6f8e260be4c3074839b59591db61065a9a68d17ab356dfadf","currentSha256":"8ce01c662d8e02fc9f8a486c9cfedd90a7530c042a63c8ff15efd609fca43d9b"}),
  "src/player-modular-rig-v126.js": Object.freeze({"previousSha256":"59acc9e070eb1dbd433533c8f3781eba7cb5f29c46fbdc264fefd2c12d2f5b62","currentSha256":"4b22af90f5861c3b318cce5b83461d8fe638b52475820058b4844079811d6eb3"}),
  "src/save.js": Object.freeze({"previousSha256":"1556340a74af36a3499d46efe33540057866b7ec88c7186fdb75ec8a07b7e510","currentSha256":"c5918e0a8957388d5c7c1c54ddfe6ebdf411015ce8fac1309f7565360370411e"}),
  "sw.js": Object.freeze({"previousSha256":"1290a3438fdb08871c2ec869e46dd2f071058406a40c50019b471866a0e3fbe8","currentSha256":"2278cdef4f291dae81236a7c3604e235a45792fb57440ff1175ce613c0b59ae7"})
});
export function reviewedBiblesContinuationPass14Digest20261213(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213,
    'Broken pass-13-to-bibles-pass-14 source chain: ');
}
export function verifyBiblesContinuationPass14_20261213(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 14 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214
// Exact successors of PASS14 @ 01a642cd. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS15_BASELINE_20261214 = '01a642cd8296fdb555ad423077921cc8fed1d742';
export const BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214 = Object.freeze({
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"71d4e9738230f7c2a0ef76a714368448e80da26b754accb87cf8b67945c402b2","currentSha256":"f7d92680f51c15b600b597122f3286fb045367a82631e181deb248adeda87c49"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"e4c4314cba4ada07fadf3cfeabc31c1066d789cd0ade6e593d907be3a1239a42","currentSha256":"fc04044f5b3f545601d67ac578281d3ed702cc66a8b300b0e7ee344ceccb0ef7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"1ea17d4759460cb2b6c21361dc53c31408e46f83f4bf80524c622718948009ac","currentSha256":"2a52e1e70eaf8e119f95b0930b728a44c78f249d52182099820c6d12d9bc5621"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"a456774091928339d343c40865995ba57a6044c48075c9dab92e443d31d6b4ce","currentSha256":"e240185ee4b0203995b165edc3956c3ccbe8bd4051b8f12f14a3de0ba9922729"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"ec9f201e5bbeee82abde96c59617cd8d4570c6bcbd8fa6f226c573615e202b53","currentSha256":"b19860617a8ef8162e3b11170cb49667a8d5bf8428f1e6def349e795faf447f2"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"a977611a40df1b37a827f59c3eff9231d104f2e843408e6d6ea6a86b1c50fb60","currentSha256":"5cb3bd4845e84cc41146848f95bb3ee1908e70d4b1bde107aa610b9b6c0057f4"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"2e85291a550745a32eb4ae87c098e44c6c2d1951ebc15c54356a72b1b9682c7d","currentSha256":"ba8ffbe58df45dbdbd1a9848c0838d6006e38f6ed39f365c4a364fef1e3ba83a"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"367ca3f615d0177bde666035b80ff6918cfbcfc6784f0717bec50f98bb13925b","currentSha256":"493c0d61ab699736218bddd9b7f974caaf214e218e2bdbf0b574eefb1543566e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"2f902c9ef3159907f6b0152872bfa7b715048a13b2eb1b67a458b405aa23420a","currentSha256":"9965b41a44618e6b64be733dc7d644060ced4b161c86833da04ffd2f6b076d07"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"ea74e5e80f5970dca70d6fadcaa7de515d8d09cf0fa1d43f126b4d8d5dff5f01","currentSha256":"9b0904a96f3fd6fe29970e83a8d4b6d5046916e4b7d966197b32091cb7425361"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"824d9d036299197daa6734126e7eeb7bf8b2025ca44401c8171fcbc1ad0ef778","currentSha256":"d6a2d2967e632779eaa761e6cf59cd10fb39f2f5ae8688e69ccc4f5248d1e3bc"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"5b146e6f7aeaf1dfb1ca69cb0308a4536a7819320689029bc18c1afeffe10b16","currentSha256":"926fff0d8f92b01eeba5ee08332df7ac571452803822a86fd36bd503102230a2"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"6b0f324d2952e1d93a7fb37541e799215ca765f3324cc028d8b03523a26a6508","currentSha256":"064ea9c234446239056206287ceca621995a66fb66064d68af74f56cafe97a44"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"0d931dfee413f8add64ebb3894dd5178dad1772aafe4c90f6736036d0fa456fa","currentSha256":"b90d549bd532bab4813820502795421d1dfd586d871fae6d3f5c72059dd115f8"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"7a808dd9df8436a372b64fae96551c6f9ab2dfa8a0d6ac5bed00ec91d252d4f5","currentSha256":"8b56710ee76a7ff09d60497c248990f0df8d7c67e35a4972189b48c743c3d85b"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"bac50a945419de44708bd0a9439ac3899636a20281bea48f831eeaf38565a820","currentSha256":"62f3130dcdbf89eace88b210fa8bd341b4e70cbd68fbda17c5d8bd68a48f7599"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"d36634815dc3adf73f381ebd84ce127d5ce6caa6e3030f01eef1ab1a114de12f","currentSha256":"ee8b2f3c1de8c72a2a61c04c0457fc468fd25636e4fbe9690d7475cea492ab5a"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"f1bb343d6a449ef23f63d546eb6307aecfaa2732702f6198c9becfe8bed098b1","currentSha256":"df9bdb1bacc49fee8eb455f6f1955f4536cd8cd7f8ff78df77861692d141532e"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"49057f2f5c6bb98f2a03eb6b3268ebd62616dd6a6c0afeba3ee6f6806d3dd78d","currentSha256":"08542dbc2ddb7a8413887321efbc3f9dbcf8fbc347a1584a29edea3daf5e0bbe"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"1d94f187c8df48ec2a7c5a93cb746fb4dd4add96e2d9a3062a83671faac2f70a","currentSha256":"abc2c5853a0105379b61c976784e6ba99d024b3dee7455b3aa0014e6bc0c7a3a"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"69feab4faf4bc2459bb54f78e6a8e1a1a35f754e34ea7e641f4ccf09eebdd419","currentSha256":"632bf25313bd60ef91f15563a6a4ef9bc470be8f8ad078386cdc0cbfe9b8f87c"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"871f90a1c75e1d96643ef0ce1609ed0bc8dc0dc0ca8a86660ec3605da26da593","currentSha256":"dbdf1203badbebbd45662bbc8d2db7cf6a349705a8467eef12ddbf77948706b6"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"d7c310f81f845c26ed3c9033f00eaaa284902388e4a7dd4520e8d87d2f6e0c46","currentSha256":"c90c9ea9d57bb24dc714f63b9dec48949bb885174c75b14c917a3c7e65a76ef3"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"21dbc81b983cb12e47c0c40cfcf9a6e125a17e000f49b9558e63cd6dcc778bd7","currentSha256":"5955ae99366d3c120c743ed4e4a6ba64b31b747a5405e2742c0b53386af25402"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"9cc2b26bccea6de3c2dcfa850add3b8ae40f8a940b8557588cfceaa943bb4607","currentSha256":"185762f0ca9b6aa2cd52cefdd60a573ef8a1da8eb0ea5ec8c2053ebd7273fcce"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"c0831aab7d87cf31f60f70ab7a5dc7c04bb232badd8ac6b5d80e4be4438dea5a","currentSha256":"9f41847cafd657507372ae63b312735b808f99193a352faac822029484d05b6c"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"4888ea445913beffe066698e3b4180840d486fd3a9a6cb802002c963e2b96334","currentSha256":"57a0ad013fec2697be4bc2c44c968c2a91ca42f4a4efcdaf185b3848b32a95b9"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"dc97ca938b87b4c8637474a134fac2a84af580f5aaeafeb8d22301a32c1a2e75","currentSha256":"0a5ed7e9281085881f4b43f6a71052957031229115ce114da7efb548a3159250"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"9d973debf4379ddf47e3262fa97a1c934a83160145fd6af370add12448986f59","currentSha256":"f38503e7ed3bcadf0572e16647540cd256d3580d18000b72411f6b56ec3d5b1d"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"4f6b49df2ba1e8b00bc245e061e838931a44b650bf392ae189edb075033be5b7","currentSha256":"fb0b6e70db3dba223828d62ca6f5c62f84b45b8d45ab035a6eb01e1b234260e3"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"d91c1530fe81a1460826793a1d1c37a877e09028a3014f26cf7a3cea8f9e2852","currentSha256":"f0a620181e27e440b520263fb9789b4c30e2c336f40727871600e6e6024c2a74"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"e745f77e626db5965c7b6326a5232115c24c1b5e610919f7045b2dbbb57e6f29","currentSha256":"d72655fe55ef40049fe81817465b3b4c7ae08d2650fc1b4da90b8eb0f1b7fced"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"378a83a75a489c33ae70f27577cafe00b73f2b6c2cac014e13f070893d563cad","currentSha256":"4a4dc9cd4320934b84d4549ca8a255e449b01b41eaab851ca5c51c112a9fc872"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"0c289def2c38272e310c64494c0fb7ef2ca81609d3d4c5d023f4ddd01c8b783e","currentSha256":"abfeaa8730b747b0c370343b479dd2539c40fe503957c80a18d56d44dc31d5c3"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"371b158f4839d45e610fe97472fc22b7516f98ca4641eb01dd80665ff188d9e0","currentSha256":"55d970bbee362240cc5b290d9c4ce5c3c6d6773e17ecb338a2235bdd8cd60c27"}),
  "package.json": Object.freeze({"previousSha256":"a617f5d0908b8d36af24fc70cc36ebe92564ba684fa1debe0fe9dbb18fd579d0","currentSha256":"750a880aa652522213fc09517d2115795e1fe83e0738f38563883f52beb53e98"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"437043b38c304a5e227f971bdfa2ad47711c03302217e4a85ecb7e318a2ff7e0","currentSha256":"d15395f7450c1170a54091aad427e625fc394bfc9465533a9001d7a9fd456266"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"afe9cd8b651c97768af7a0a6e52dc8476356a5473a2917f2ac93f20fe1b44166","currentSha256":"02f36c223e12039fbc6776c2625c4cc4f8f6a71393549699a191b61ff573eb1c"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"20c0ea1e84eb78d81547b1d678646f0996855a68105dbe90cd6ef49746c9d801","currentSha256":"f6a4fc659a6cbded2babee665e6054425ffa8fbf04dc4b9c2c3f99f204e20840"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"fdfa5e0ba96b411f46a9221f8e599312debcd8acc87db32e0ea80fa9842e1762","currentSha256":"786b22990e4986c164aa100291d35b31068caf69513a081a0d6b0230698f7302"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"6f8b89dab63e6681313bcd52a0cce950cc72ecc257c94c0a40aad28980039742","currentSha256":"eb643a1dad7e38cbf6f361f4d41c9ef7fed8f0e4d8de69c09380469b3b741395"}),
  "scripts/public-covenant-admissions-v011.mjs": Object.freeze({"previousSha256":"8fd0d9ea4664d048b3e6d41bbdf49f717fee163bb2f83428805b769c0f6a68c7","currentSha256":"62b2008be8acc2692b80deb01b3a924e29ffddaece7e7b52e6885e31a4e78cb7"}),
  "scripts/qa-alien-earth-integration-v12.py": Object.freeze({"previousSha256":"b299a1582a1da3e089cf7b836d878ea6fd37f51bb5df7b0ac4d85b63c955fba5","currentSha256":"812460724d106538d0d05699ca59c03634ab301ca719c324e5d5f64b39b2777b"}),
  "scripts/qa-player-ensembles-pass12.py": Object.freeze({"previousSha256":"ae31bcbddae78d54270dbb7b4fc757a7b227812cf3a923a075fd004019b914c6","currentSha256":"902c4cb55d806fa127f2699b1cd69cb41b1038a78f9c4a6be73ddc0aa9036ca7"}),
  "scripts/qa-player-ensembles-pass13.py": Object.freeze({"previousSha256":"b3a147291167efc5655e708c510feaa784b80d200612c6663749bae06355ee2f","currentSha256":"b6b6775802768b1b154d9efdf3606e23b007cadd0a80dbcb20a06730d8a71b2e"}),
  "scripts/qa-player-ensembles-pass14.py": Object.freeze({"previousSha256":"567a0abb4045260072e70558b664efacaad7c612e39dfaa81f78da5dd80a7ef7","currentSha256":"8adafe83837e76d701c27adde3ed1aedc06fbee13eb297e3b2b2c53693ae9723"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"1002412e56aa3f16d756eccc005fa191585b9a90a650c3b8b18982f0b00b28b8","currentSha256":"c1f1419a9170e4c9a4c9c04ec39d3816ceee0f4314919c0a334a4a3bccf07baf"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"48e1c916b7637f94ff36056dc9ebfceb8add365d68354e7156c16058f01c5d16","currentSha256":"673224d613d4b8f386976d0fb5ab45d05dfcbba624f9ea612acfdfcde969f022"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"c1d6b6aaa49825f76c16c9779a58152e13e9bd6fcd9f0a312243eefd5ad621d7","currentSha256":"403660ef66b73bb11f553772ab9c34eef5d9fe39bd602995dc331865d97782fc"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"512f5095f4facfe8535b53d8a315eb5be625f80166cf0f4d89a658f1bd537714","currentSha256":"c333aa4ba539aef1495d858b0e075dac97d815ae7333bb331d2c88bb38ee9637"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"34989b057f06545ee0d3ddbc8615a509f61ef71b8089834842140b05d321cc15","currentSha256":"fe8776e3b69c76d83a828a773a2e2eb7f3a3b3876f427b3dbbd54d0a3f4c9f73"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"05d50271252db723a444368bdabd6ef5d832a5067e4a978269bb9febc10241b2","currentSha256":"f442529d19e7accfc1ef8721128d87c24ea1f009380a6f2c8278a51dfc83402f"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"3343afffcdb201dce4820f2046c2c84478475456c3f43ac8d99a81752ca39573","currentSha256":"44c4bda27d990184b1877573c1a80dd1715d24abd06cf3f0015ee153b5d15fe0"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"1fc4f691d3c4ca8d13eb1efe4c31290da3e21599dd3ebcac3001b7d1abd773e6","currentSha256":"2a1124ad128189b87f9daf08696eb2cfc3b9e27567342bcd31dc801d6a1b8fb3"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"0207ef9a69c0925a1110cb0d2f4c16affe8d445ea1333e55595d823051262987","currentSha256":"a39239969b81f6f1180d1b261c630968871076f66142650b546568e8339d50b2"}),
  "scripts/verify-covenant-integration-v011.mjs": Object.freeze({"previousSha256":"31aee1c9680794ca48ecea2d18d1fe5e2d14df88ccb90c426285a2d78b009725","currentSha256":"042fc16f60616e0b0531559a3bd7171153a877ac6f1a98ec78ff89c0f99747bd"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"95d4ca407a3712f15d4d528493d729572e87c749a659e794d4a459fe7a6dc230","currentSha256":"c8ef4e65ec45863fd75b59f2728681f6aaef95660bfb4b27e8c1be51a1adfe30"}),
  "scripts/verify-mer-passages-pass14-20261213.mjs": Object.freeze({"previousSha256":"0b8738e50e71c3112082ce163d3ee34a60db16d65edb620c58211ee34d589da9","currentSha256":"d4c9462a0d0f185de88866b4147b9836b673e34327c5e366d08b03e76d8b9290"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"46f5d8c909e2f8658702ebeb878d78ec2f470bacf0fda757e14d4cfd3be829d0","currentSha256":"f25c9eae284bbe0837bd06268759812fd9d6e623d48d1697a2cf24cf83f36423"}),
  "scripts/verify-player-body-alignment-v142.mjs": Object.freeze({"previousSha256":"4cfd2f0a4d908a1a60c7847170f7df575efa9f705a73c790b70c78cda542f8ea","currentSha256":"1f8daff5e2cc53f371bb518a91db1bea5597f6e73890c70459d729c057e4c81c"}),
  "scripts/verify-player-climb-contacts-v139.mjs": Object.freeze({"previousSha256":"39fa4ad00a49d159da653d0f211733447e7d6779f03b10173d9c126f17d6f439","currentSha256":"377286a2d8b9ac56f7a4679ecadc5829e085b33a5a953f884cc9e59c9b0aab5c"}),
  "scripts/verify-player-ensembles-pass12.mjs": Object.freeze({"previousSha256":"231fbf34272ead8948d77d61ece27fd763d3a80a2c910c72f18f64cb2a044f09","currentSha256":"85382ef577c74a664b63c90797a9c6a21b6178860edac37ee9837384fd1ccc7a"}),
  "scripts/verify-player-modular-rig-v126.mjs": Object.freeze({"previousSha256":"79702a2a5d3bca8700ce5a2e8af39c1bf6165d687b7b9dfe3013255c3044d830","currentSha256":"1ddd29be38bdc906eb4d5368c35464d179b47c44ed3898f76806b7ca80bfcff7"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"5221c5bc6381290fb1db0e7eef2426d6e1aca66fc5766744e7b6942c606daf21","currentSha256":"be7626a084662b91f0d48860f553010ffd6b83fc6fb73520af73a58f380a49af"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"35398c74a704c15e6678b9cc40ec90ded1076516e856a8b796b8348803e418d8","currentSha256":"5eba52d58e9653a79cc4ce8264e5e3349629467415d6e413997aa4e443904b6e"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"e8cb5d6752269e28b00243018225184fcf3b2903830d0bdd32b9c8e85f35bd60","currentSha256":"8a0a8bbc8b45449264e06365abaa858fb5b0bb7762db82766a815633cdd74363"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"90171d531cc01805d06e6fed85cae8283606174147e2afcf9513b142a791de8f","currentSha256":"7af514d7404bcf7ad0545b758a871c15236da77fd861ce01084c42d8366195f5"}),
  "src/app.js": Object.freeze({"previousSha256":"e5904a419b8be6d4cc002e8c8fa1ff2be1cd8110a2472af36f86af142dfb2d36","currentSha256":"f6406a600eb7f0c93eacefb3e80e81fd28ce6f05f42855998a88eb8e650bfb90"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"5d0750ccf83d52abc63aef62cb014ced42b49fb75101ec586c1b580cc3890699","currentSha256":"d41df6d75c63ddcfda1ce17cdc12bd29f0e3b94706ca94c8efdbedb068792a38"}),
  "src/fronts-pass13.js": Object.freeze({"previousSha256":"22119f656c8b621a32b9217da8cbdc2ee4d48cbf68fc36889f5bb0833de4268b","currentSha256":"9694975b467189e34582649f0bccea8fea40b49eac33bd376bc0a6542f3d900e"}),
  "src/player-appearance-preview-v126.js": Object.freeze({"previousSha256":"af90af50642fc1810f8ac0f12cf0ea30848a134ac01c377e3b79e7f801e78f15","currentSha256":"3f5822c5ac6ddd288482b4c824437765b5912861f010cf4ed38bc53735251bfc"}),
  "src/player-appearance-ui-v126.js": Object.freeze({"previousSha256":"a0b53811138ae75870c0974838485ed682b203ccfc95014a92402613bdb2eb2a","currentSha256":"f6be94e45f70cf7fdd3d5e104322593cb2cb87cffe3d965a02c6e331a4165f8c"}),
  "src/player-appearance-v126.js": Object.freeze({"previousSha256":"918cb593626d553fa13ed62cb2379cfa48325f0e44e1fd2c4ddb18824d06fc16","currentSha256":"02b1d20840f8b7f28ad3cfcf692cc71babc363c4605d75aef1dd0bb409b7967a"}),
  "src/player-costume-parts-v165.js": Object.freeze({"previousSha256":"8ce01c662d8e02fc9f8a486c9cfedd90a7530c042a63c8ff15efd609fca43d9b","currentSha256":"f95be5bcd8b01985e1bbdd7cdc5ec30a24ddfc70ed4bceff06a2cef49fa8f755"}),
  "src/save.js": Object.freeze({"previousSha256":"c5918e0a8957388d5c7c1c54ddfe6ebdf411015ce8fac1309f7565360370411e","currentSha256":"0bf977f3673aeaf4189621072ed749373094c9ab6fc594a9c7980cd3962bff86"}),
  "sw.js": Object.freeze({"previousSha256":"2278cdef4f291dae81236a7c3604e235a45792fb57440ff1175ce613c0b59ae7","currentSha256":"fa29a8708923c9e0c9757efae6c9b3c165ece7f8f15bcb28ef527cb8032cfa3c"})
});
export function reviewedBiblesContinuationPass15Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214,
    'Broken pass-14-to-bibles-pass-15 source chain: ');
}
export function verifyBiblesContinuationPass15_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 15 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214
// Exact successors of PASS15 @ e957f9c6. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS16_BASELINE_20261214 = 'e957f9c65c995e5800f94db4f5f1f4335ecf099e';
export const BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214 = Object.freeze({
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"fc04044f5b3f545601d67ac578281d3ed702cc66a8b300b0e7ee344ceccb0ef7","currentSha256":"ac100b2c240f93335fdae2af74460ad7c8098d613a914ec0393ae6930b231433"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"2a52e1e70eaf8e119f95b0930b728a44c78f249d52182099820c6d12d9bc5621","currentSha256":"ad581dc253fd855f3fb5fd637350666904fcde5eb572d379b70ef307f4fb2d29"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"e240185ee4b0203995b165edc3956c3ccbe8bd4051b8f12f14a3de0ba9922729","currentSha256":"f2c90518307e6e280d84d7c888ad7bdb34ca7c69244134ca87f94a166778abe5"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"b19860617a8ef8162e3b11170cb49667a8d5bf8428f1e6def349e795faf447f2","currentSha256":"7eabf4587a4377dd3d17be203e12987394c0a786877a370d7777e0a88d17721e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"5cb3bd4845e84cc41146848f95bb3ee1908e70d4b1bde107aa610b9b6c0057f4","currentSha256":"269d46cfcc5f475c66139bf08d5e4e6d3a591faa4f5e10dd22c20c52f3103e3c"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"ba8ffbe58df45dbdbd1a9848c0838d6006e38f6ed39f365c4a364fef1e3ba83a","currentSha256":"6be62c0346678ff04b8312c81963c493d41bebbf795901076dd60f095d900a2e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"493c0d61ab699736218bddd9b7f974caaf214e218e2bdbf0b574eefb1543566e","currentSha256":"3c067c67cdb7cbcd5609cd03a6bf8c7740d226a654c52f4b24fc627814ed2183"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"9965b41a44618e6b64be733dc7d644060ced4b161c86833da04ffd2f6b076d07","currentSha256":"de63e4b3fb18f904c25a5461a536beccf42dc8fd32ee8e11a54f19b91d3b7518"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"9b0904a96f3fd6fe29970e83a8d4b6d5046916e4b7d966197b32091cb7425361","currentSha256":"5be7de26234bd2f3ad6dcfaad69b7757c7c597a57dbeefb77ec8a099f59a4f13"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"d6a2d2967e632779eaa761e6cf59cd10fb39f2f5ae8688e69ccc4f5248d1e3bc","currentSha256":"f75e543d3be01d20e2edaf030599376fe80dfb5286a28c91cf0ee91722844b4e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"926fff0d8f92b01eeba5ee08332df7ac571452803822a86fd36bd503102230a2","currentSha256":"2d47a46d48d454195f4c7d914b8cc0e5aeb86d760022e74d49613650d8f497a8"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"064ea9c234446239056206287ceca621995a66fb66064d68af74f56cafe97a44","currentSha256":"fb82a1d15e5adc5f0fb83e5ac362651c5beb20497d8e8e54dda7aae2f0b63031"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"b90d549bd532bab4813820502795421d1dfd586d871fae6d3f5c72059dd115f8","currentSha256":"5e7b5fb5f018f28c4a2813060a202b2468c2c33dfa8c39a16100b187b11ebffe"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"8b56710ee76a7ff09d60497c248990f0df8d7c67e35a4972189b48c743c3d85b","currentSha256":"55108f533a11e0fe5502383bcac595dbf4ad870097dbb7949b9a1a71514d8423"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"62f3130dcdbf89eace88b210fa8bd341b4e70cbd68fbda17c5d8bd68a48f7599","currentSha256":"382c4f239118e10456ec28bbe3d47ad8361c11a60743d06bf1422e2ca778330c"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"ee8b2f3c1de8c72a2a61c04c0457fc468fd25636e4fbe9690d7475cea492ab5a","currentSha256":"dd58a3a69b47da285b97bf9af157971240b4ade6221783750b677658db4d07db"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"df9bdb1bacc49fee8eb455f6f1955f4536cd8cd7f8ff78df77861692d141532e","currentSha256":"1a2d543f6fe240ee17c290396629ea2a84189a36f9b87c0dfce7fb0bbe5972ed"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"08542dbc2ddb7a8413887321efbc3f9dbcf8fbc347a1584a29edea3daf5e0bbe","currentSha256":"aee5d89ebd0b8f863350c8a7dcce29ad9cc88abf01ce512aec8eba8a57c46ccb"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"abc2c5853a0105379b61c976784e6ba99d024b3dee7455b3aa0014e6bc0c7a3a","currentSha256":"95f542e91dfa17852119bd2c27d8e796a1d30d8a8b597d6605928e59ef340b70"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"632bf25313bd60ef91f15563a6a4ef9bc470be8f8ad078386cdc0cbfe9b8f87c","currentSha256":"fda91e789c4ceb2d24ce600ce278bcb86cb43ff6cae90a6891e97e0e63cb9b82"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"dbdf1203badbebbd45662bbc8d2db7cf6a349705a8467eef12ddbf77948706b6","currentSha256":"e03d4eb3e9b221f4d6519bba9845a0573693aa8c88f06e632be3c871ae4190bd"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"0a5ed7e9281085881f4b43f6a71052957031229115ce114da7efb548a3159250","currentSha256":"33a876d501f7c62ffb7c7056ae165278192b17133a4b6b8c00d73e383b6b8132"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"f38503e7ed3bcadf0572e16647540cd256d3580d18000b72411f6b56ec3d5b1d","currentSha256":"eb6e32ab512eab4c6fa25727cf5f21e65cf21992e534912911c9d9c78a65f357"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"fb0b6e70db3dba223828d62ca6f5c62f84b45b8d45ab035a6eb01e1b234260e3","currentSha256":"f2d8625b9ae0c20de3c75876aa963ff1f734e04fb36b4e16d5131b69e191ef79"}),
  "modules/alien-earth/v12/src/alien-earth-english-v12.js": Object.freeze({"previousSha256":"5cf53758186448c02a29fc35ace61919fef65c07e405e4c8c1a22a86c3f09154","currentSha256":"48a9883d9c0b23138cf540bbb737623139a392c7a711c8c0a79a7f33955c1370"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"d72655fe55ef40049fe81817465b3b4c7ae08d2650fc1b4da90b8eb0f1b7fced","currentSha256":"11260a6ec66d8e51a3cd3e6b87661bcd4bf4617be48cfa45c1d2fa556815b5d5"}),
  "package.json": Object.freeze({"previousSha256":"750a880aa652522213fc09517d2115795e1fe83e0738f38563883f52beb53e98","currentSha256":"256ca71c29ac115e5e3eb284b149e0ae8581cb5f5f3d6ec2b494227d95f275bd"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"d15395f7450c1170a54091aad427e625fc394bfc9465533a9001d7a9fd456266","currentSha256":"0961b4ba9779a4506a36f328aa280aa1844e09a1dda968f9683cddce0f8f2327"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"f6a4fc659a6cbded2babee665e6054425ffa8fbf04dc4b9c2c3f99f204e20840","currentSha256":"ac8ca91aebadfdd7e797cb6fe773d5c66e8b3e6be54ac002d68a9f3db9c2fc1a"}),
  "scripts/derive-aliens1986-raster-v116.mjs": Object.freeze({"previousSha256":"59a292fe83c8d3f5ae027a38227977847c6ecb0a452cd4a37db2023ddb678f33","currentSha256":"a0bb775ff856efa4b0c954eed2926414ec87437518948470c41be648394c581a"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"786b22990e4986c164aa100291d35b31068caf69513a081a0d6b0230698f7302","currentSha256":"6460a44719c0b43242d46ead9426d3b42395f9bcf553b025f4c936e5f9df3245"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"eb643a1dad7e38cbf6f361f4d41c9ef7fed8f0e4d8de69c09380469b3b741395","currentSha256":"606990a8f42adcd193bef2f903230eaebcf74b948d0e1261a44fb472f34776d1"}),
  "scripts/public-aliens1986-dlc-admissions.mjs": Object.freeze({"previousSha256":"1c9a4f7e864f0cf3ff631e779bf82600876611656437fc7f89743b49f40739d2","currentSha256":"2955192b971e2de47116fab959d5d67c9378ac5387ac55a65d9c39bf1d69f6c9"}),
  "scripts/qa-alien-earth-integration-v12.py": Object.freeze({"previousSha256":"812460724d106538d0d05699ca59c03634ab301ca719c324e5d5f64b39b2777b","currentSha256":"46f9acd276f7693b395802fc22f9c295a54e321369e9d2c53c36b8541cea42df"}),
  "scripts/qa-aliens1986-directions-v123.py": Object.freeze({"previousSha256":"6330cbfb9beaa76eb2413725a2f8e3f7077c8e09187f93bd4863f858c0c4a48d","currentSha256":"debd6d08b480cc8d89e61c2ecf3e533dd8ae202d1fe2bf6d4c9b5ae50c299020"}),
  "scripts/qa-aliens1986-door-frames-v129.mjs": Object.freeze({"previousSha256":"c3c7f335c5d0c4c86c1ee71f45d40b80421a86488fc456ca4ae2a4033174c679","currentSha256":"908c22e5e92922a7369e6c5857189c08e046838a4027254d570f9171162c960f"}),
  "scripts/qa-aliens1986-door-states-v130.mjs": Object.freeze({"previousSha256":"e66a14470c97cdcda774741e5a5d4d9a1678280c96da039260e34ef790090a31","currentSha256":"778f66a5e38c910a728e9d7c5265d4e8c848654da9e23bd2cf84200d0e307408"}),
  "scripts/qa-aliens1986-field-equipment-v128.mjs": Object.freeze({"previousSha256":"5da935d44ca0e869f9a6f616107bb0ac7a01f19d77928f3fd17624a08f38c600","currentSha256":"a86b81b8a882b8794abda3cea899943a8418312c341d6135a1a6b9af47d933b5"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"c1f1419a9170e4c9a4c9c04ec39d3816ceee0f4314919c0a334a4a3bccf07baf","currentSha256":"357f4196d49897615c94545718b5580d67cd1d84180e10fad100ac1a524e23c1"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"faf565cc0b9df78cce9cb01f7b1256fd2a7e07251d7289f64f929a10a0ab3d8f","currentSha256":"b08f4bd7c7a852b6e8c193aa70d73eb13054dd36f6c7e51530496216192b427e"}),
  "scripts/verify-aliens1986-dlc-integration.mjs": Object.freeze({"previousSha256":"8b667607721e9ebee481e496fa36bbe05dbd8b5e2c64368aaedc45083efd43cd","currentSha256":"d97209edfec40195174b41054086f0815277b9849e6aea717e6f29b5ba693ed7"}),
  "scripts/verify-aliens1986-door-frames-v129.mjs": Object.freeze({"previousSha256":"a608a4ac58d56306ad400a8ccb871d92ad2e5b8a0cf6984302215620533a0be3","currentSha256":"246a004245812925b0c8e8c5b61a354326523f728775d259f0a0716b56d45b46"}),
  "scripts/verify-aliens1986-door-states-v130.mjs": Object.freeze({"previousSha256":"3c484752de06071f49848f6461dc6a21a6a1e537eace2086c17e4197efc70f7d","currentSha256":"968b353fd5480196d4f0c2edca69da7b387ff8a9971894ee2956c7a2d66a628b"}),
  "scripts/verify-aliens1986-field-equipment-v128.mjs": Object.freeze({"previousSha256":"f974694d6f0fa8077fe77e48a8afaef9fa550b6dde7d6bb8c8d9a2fb4fbcc3ee","currentSha256":"b218e74f259b8e1dba4de6b9bb6079b8f83a45c1032171966373e1e45d82bb22"}),
  "scripts/verify-aliens1986-furniture-v131.mjs": Object.freeze({"previousSha256":"0769ca030b6dbd2087aa0ab24af70963cdba0c44141f101e14ffd05f72efcf57","currentSha256":"0f25990c4dc7d36a39023e85002acf4d4731f17bb469b150fb7231c7c8e83b6f"}),
  "scripts/verify-aliens1986-raster-defeats-v127.mjs": Object.freeze({"previousSha256":"1ee0c445a74153a2c6280d3166020c2db0722e4d85f2ec1442070cc6876d6efc","currentSha256":"75db6c8b6497c6f8c40e2661a8830d03f150877d789f0284d815292adac1c4d8"}),
  "scripts/verify-aliens1986-raster-directions-v123.mjs": Object.freeze({"previousSha256":"305ca88040c3f4229a7b8aa25730dedcfe99bf554b5145df3139449e1ad60252","currentSha256":"439675c5ade8050ff9215bcbfe38901b861d5708a0de92f169af26159859ceeb"}),
  "scripts/verify-aliens1986-raster-presentation-v116.mjs": Object.freeze({"previousSha256":"7ad3a32d2e6c8c5b14fa111e62d7cd87123e55d0bddd4998854e5df0070e0681","currentSha256":"92e0636c3f13cca27ca60109bca91e84f8d8d47d086ca75d8c245395186ffc53"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"673224d613d4b8f386976d0fb5ab45d05dfcbba624f9ea612acfdfcde969f022","currentSha256":"f8ff7c38b7b172e3b2e314062ad89d2a83fd1482d8263bb064a30825a2af2dcc"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"403660ef66b73bb11f553772ab9c34eef5d9fe39bd602995dc331865d97782fc","currentSha256":"5ca32c0bb4404780e87cedd8f6a20806439d08e40d0e17d85ca729699de5717f"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"c333aa4ba539aef1495d858b0e075dac97d815ae7333bb331d2c88bb38ee9637","currentSha256":"0d968555aa1929e322b70eff0102a8bc2acae890609ca0fe0439e17509fb0fd5"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"fe8776e3b69c76d83a828a773a2e2eb7f3a3b3876f427b3dbbd54d0a3f4c9f73","currentSha256":"347904ed77da7a523212aa0099abd8deb44d258af628beffe0f78f502e7d18f6"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"f442529d19e7accfc1ef8721128d87c24ea1f009380a6f2c8278a51dfc83402f","currentSha256":"01950778e36709e74369aa95357904f16cd1f33865577b83eee53adaf249c622"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"44c4bda27d990184b1877573c1a80dd1715d24abd06cf3f0015ee153b5d15fe0","currentSha256":"f255c2eac685d674c50de4b373424c77fabb5b21e90178edfdd26c8e1c28e9eb"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"bec077df2353f8e0fef9464682aa873ec28391ec6cdfde82f08944c741999ad9","currentSha256":"55587a0a8a1dbdc5a5eb898ce978c4c9e0fa2d38718a1242579bb0465dcac8c3"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"2a1124ad128189b87f9daf08696eb2cfc3b9e27567342bcd31dc801d6a1b8fb3","currentSha256":"c747b8be6febaf55f3d8e7a1413a64cce1cda2982647afba2e678d55ffcfd6f6"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"a39239969b81f6f1180d1b261c630968871076f66142650b546568e8339d50b2","currentSha256":"be02fa2eebf234b98fa52d5b7f80927007658376c6c268c9edb68ceaac16882f"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"c8ef4e65ec45863fd75b59f2728681f6aaef95660bfb4b27e8c1be51a1adfe30","currentSha256":"7f7bf8587a06f178519abf5e08824810bf01aa92362d7a24d45444aa91dd2b91"}),
  "scripts/verify-mer-dialogues-pass15-20261214.mjs": Object.freeze({"previousSha256":"0bb67928e675d3cfdc650dcb205a9e5f94f86b0be225d0fdfb63b305e8b5fa8a","currentSha256":"f8055ade312ae4f8dd5b697171a05bd4882645d6584958d302af8a0fedf88eb7"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"f25c9eae284bbe0837bd06268759812fd9d6e623d48d1697a2cf24cf83f36423","currentSha256":"e2e48b836fb365c801b489395d2b1ccaacea5e2e2fdd2cf971f38f02d9cbadf1"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"be7626a084662b91f0d48860f553010ffd6b83fc6fb73520af73a58f380a49af","currentSha256":"3751b6d10374f9a6cedd5a2712e6e725925a5151f6560b06e7eddf1c2e6873c2"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"5eba52d58e9653a79cc4ce8264e5e3349629467415d6e413997aa4e443904b6e","currentSha256":"f3730d1e886177dc762d93edf4654914931d06fc7ff73df8d25c2eee9b40b543"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"8a0a8bbc8b45449264e06365abaa858fb5b0bb7762db82766a815633cdd74363","currentSha256":"dd605c047175fc9b4a4bf5c8ac3a1344dc2370c306f345af18de7c755b18a43c"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"7af514d7404bcf7ad0545b758a871c15236da77fd861ce01084c42d8366195f5","currentSha256":"ac8c797d4177d5e9c6176998619396ecfb779b034b62d2260d25798d63b5305a"}),
  "src/audio.js": Object.freeze({"previousSha256":"318dde61fbcd8c8f0c407786a756a772622fe18b1ba1f790fc55324d338b89dd","currentSha256":"8a0f5316640a0ceb082e09343fb907ddad075f57c0daaedb31eeb34027bfebf2"}),
  "src/fronts-ui-pass15.js": Object.freeze({"previousSha256":"bb5a2897e24b323bcc18b617a4bea9587f723fe32c2e8486daf443bcabb08cff","currentSha256":"877c956e2db67b156afc1d869d4a7ce00fee5b501b778fe53c2b5df1f02022bb"}),
  "src/player-locomotion-rig-v129.js": Object.freeze({"previousSha256":"bcf7ba7b70322c996d7a2f3c5a41db3729444af50a6571ebc1ecf1ed85f4e38d","currentSha256":"746670cd09ff67357680664315a43e9d9bc4882c16365df154c0834f54e17d03"}),
  "src/player-modular-rig-v126.js": Object.freeze({"previousSha256":"4b22af90f5861c3b318cce5b83461d8fe638b52475820058b4844079811d6eb3","currentSha256":"7b4238669663bdfbaabb6a4e97789fb302c588dde2c8d954d66d6a057e142e42"}),
  "src/player-posture-v188.js": Object.freeze({"previousSha256":"30c29207411dba802262aa9ff504eeae788115ebb43781b11f76e95a24c04e62","currentSha256":"9da2f68c4ea09d3b66fa15f4987df29871b28d8a9b33f193f43ca177d31b37dc"}),
  "src/save.js": Object.freeze({"previousSha256":"0bf977f3673aeaf4189621072ed749373094c9ab6fc594a9c7980cd3962bff86","currentSha256":"e08708392e5ebbe948126a40e03d8ce1166213e351cb71f5ae95db505621c543"}),
  "sw.js": Object.freeze({"previousSha256":"fa29a8708923c9e0c9757efae6c9b3c165ece7f8f15bcb28ef527cb8032cfa3c","currentSha256":"d2fe05bce0958503df8a276c7a9c644115bb219389bce0ecdd90c79a389ee0c3"})
});
export function reviewedBiblesContinuationPass16Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214,
    'Broken pass-15-to-bibles-pass-16 source chain: ');
}
export function verifyBiblesContinuationPass16_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 16 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214
// Exact successors of PASS16 @ 4a171aa4. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS17_BASELINE_20261214 = '4a171aa42d14544370e9baa804eaf24bf2f4c680';
export const BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214 = Object.freeze({
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"f7d92680f51c15b600b597122f3286fb045367a82631e181deb248adeda87c49","currentSha256":"b3a8a2816a9033487d07410925052d30a49ae025e02423d23596cd2d42ef843b"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"ac100b2c240f93335fdae2af74460ad7c8098d613a914ec0393ae6930b231433","currentSha256":"a6b6bfbf9f5972c44f6ccafa5606738b4f18df40ae5f86573dc81cf3fc27f758"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"ad581dc253fd855f3fb5fd637350666904fcde5eb572d379b70ef307f4fb2d29","currentSha256":"a30d0ff0251c7c3f9e3832156dfe05e55d9646796aae4d11bb645080cb1c4566"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"f2c90518307e6e280d84d7c888ad7bdb34ca7c69244134ca87f94a166778abe5","currentSha256":"cc7cb0ff45819dca3881dd145cbec8282e687ea5b10dcaf0901b0b86ded23ebb"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"7eabf4587a4377dd3d17be203e12987394c0a786877a370d7777e0a88d17721e","currentSha256":"6065d74d4216d7c1d9040b3172cc75e68f682129a4847b52e4e7e4097e0820cd"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"269d46cfcc5f475c66139bf08d5e4e6d3a591faa4f5e10dd22c20c52f3103e3c","currentSha256":"3e558d21f1d52505e7a1d296676a2d03b873551238d1345c73be7f58b1a89930"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"6be62c0346678ff04b8312c81963c493d41bebbf795901076dd60f095d900a2e","currentSha256":"0962e9afd30a10af8596245e5786a344621a694796e4899807c5c240ff24f177"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"3c067c67cdb7cbcd5609cd03a6bf8c7740d226a654c52f4b24fc627814ed2183","currentSha256":"157516d64bf75c74a80eaacc229764c5f9f18b9b93a03adbe3fc891e0d8d98e7"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"de63e4b3fb18f904c25a5461a536beccf42dc8fd32ee8e11a54f19b91d3b7518","currentSha256":"0935105b272e8656f02e216a0a16c235729f627d4ffc732b7dde214703f7bf2c"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"5be7de26234bd2f3ad6dcfaad69b7757c7c597a57dbeefb77ec8a099f59a4f13","currentSha256":"0395dad6f458e97fd449e135e13c15dcff9fafae215e9221b406338fd4ca0255"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"f75e543d3be01d20e2edaf030599376fe80dfb5286a28c91cf0ee91722844b4e","currentSha256":"3b473de01921c3a4dddb4bb5489a74e518d85e13c38bdee8ea93a62edad4653b"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"2d47a46d48d454195f4c7d914b8cc0e5aeb86d760022e74d49613650d8f497a8","currentSha256":"02ea791ae3f294728bbaaba188c8af074034a658cd8fdd17f05b78a44fdc3655"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"fb82a1d15e5adc5f0fb83e5ac362651c5beb20497d8e8e54dda7aae2f0b63031","currentSha256":"3c004b6ba083349b01145f8e17fa13dfb2186fcbaa5e0b88b845d16488cb15a5"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"5e7b5fb5f018f28c4a2813060a202b2468c2c33dfa8c39a16100b187b11ebffe","currentSha256":"caa3c0d4909b20e0890f70775f0b6a8f62fe2ee8667c35e50185d8b0b703c5f6"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"55108f533a11e0fe5502383bcac595dbf4ad870097dbb7949b9a1a71514d8423","currentSha256":"d55ab2ef06e5dbc72c767886f894e17c2798336d8203436b7fa7f80d1b1a3346"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"382c4f239118e10456ec28bbe3d47ad8361c11a60743d06bf1422e2ca778330c","currentSha256":"4a5035994fed6eae0d5239283b16c881f47fada26a39994014bbf72d37a38167"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"dd58a3a69b47da285b97bf9af157971240b4ade6221783750b677658db4d07db","currentSha256":"f247b5c238219426fedabcb7da1783d0fad059e009a65ced456fadf63f20a7e8"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"1a2d543f6fe240ee17c290396629ea2a84189a36f9b87c0dfce7fb0bbe5972ed","currentSha256":"a8c53c5268b960c41fc954b56fb1661fb8789c2ecc8d6fdc84ccd6135048485e"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"aee5d89ebd0b8f863350c8a7dcce29ad9cc88abf01ce512aec8eba8a57c46ccb","currentSha256":"89a47a945d72cc845afc8420f82c26696cbf825f004258c99c0d3d469ae5aba3"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"95f542e91dfa17852119bd2c27d8e796a1d30d8a8b597d6605928e59ef340b70","currentSha256":"dd7cb7e5295c20cca8df4837c00d2f767b982f86accde79d0f26ad4ac194ac3d"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"fda91e789c4ceb2d24ce600ce278bcb86cb43ff6cae90a6891e97e0e63cb9b82","currentSha256":"9b4c0cb6548bc6a2b668ddfc0b80bdf113eebedb4e23eac5894ba85225357832"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"e03d4eb3e9b221f4d6519bba9845a0573693aa8c88f06e632be3c871ae4190bd","currentSha256":"92b6cbfbc86f4a48ef7455d60093ca4c8178b8203cf5ce6d4c94ed5f60fd86e3"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"c90c9ea9d57bb24dc714f63b9dec48949bb885174c75b14c917a3c7e65a76ef3","currentSha256":"aef765a81a593fa3009413bf7bec10038bbf793e089d20cda89f21843fbc8c2b"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"5955ae99366d3c120c743ed4e4a6ba64b31b747a5405e2742c0b53386af25402","currentSha256":"2f2da12b8cb76209fe369bd64f3e7debb2e682a06c55a7f9ddfed6fd59ccfb2a"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"185762f0ca9b6aa2cd52cefdd60a573ef8a1da8eb0ea5ec8c2053ebd7273fcce","currentSha256":"aa5e8f0a98cc0f145156e707d12995aedca4a8ab24c7900a5babea58e3aca44b"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"9f41847cafd657507372ae63b312735b808f99193a352faac822029484d05b6c","currentSha256":"1a96d7f1aa0233a52e6e93f48a8128d7eadbe6c009465baef292adf8128696ba"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"57a0ad013fec2697be4bc2c44c968c2a91ca42f4a4efcdaf185b3848b32a95b9","currentSha256":"95be06f21ce8f154f33e2585a6ee2b0f2c605aa6f5019335ec0f9019a2d3f313"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"33a876d501f7c62ffb7c7056ae165278192b17133a4b6b8c00d73e383b6b8132","currentSha256":"3c1f1000b9feafefe4e32d5e47b732c4208faac7568d18aabd85da0f0ae5dab5"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"eb6e32ab512eab4c6fa25727cf5f21e65cf21992e534912911c9d9c78a65f357","currentSha256":"5e385acf00d23ee3d881e1a7db5f205cf26ea3f618263862501858e82b7c95f2"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"f2d8625b9ae0c20de3c75876aa963ff1f734e04fb36b4e16d5131b69e191ef79","currentSha256":"4e78cfe8d00c6b1903580a565979c01985254513fd1c2fc2d162a10d10387f76"}),
  "modules/alien-earth/v12/index.html": Object.freeze({"previousSha256":"bdb9e7c35ca7e34378a44076773dc96a7a4733182d541444636b8571d57a50b8","currentSha256":"2b22e4a9b3aa1a3408e456446ef8276769917b6347774d049ac1bd13e3e104fb"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"f0a620181e27e440b520263fb9789b4c30e2c336f40727871600e6e6024c2a74","currentSha256":"f936c98b18cc8e559093cb4710ee82561b79935da3983eec40debfede978818f"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"72fce73b5d140dd2aa192e710e38fef7be66b48dc8db562dc69c5b4d3d765645","currentSha256":"c49b4a7d7b610bf6c0e5df57192db512041c34d354711c11a95175699f7a8f8d"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"11260a6ec66d8e51a3cd3e6b87661bcd4bf4617be48cfa45c1d2fa556815b5d5","currentSha256":"34457e93741e69453fb3c0cc7420af2c6c66e7780a6e068c65148647a5b38d87"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"abfeaa8730b747b0c370343b479dd2539c40fe503957c80a18d56d44dc31d5c3","currentSha256":"8c7cda6d7b7d11e7ef3c67723f9a88cf9f10fcb6e03ff63eae3244523b529b12"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"55d970bbee362240cc5b290d9c4ce5c3c6d6773e17ecb338a2235bdd8cd60c27","currentSha256":"3c0d647c4e6e69631d66fd12a055d06476919ec20eb3a4785f805e5819f1174d"}),
  "package.json": Object.freeze({"previousSha256":"256ca71c29ac115e5e3eb284b149e0ae8581cb5f5f3d6ec2b494227d95f275bd","currentSha256":"f2baf046914d264d2364c2d28e585766fe8ba036d5359d1c8aea0bec6d5d4a4e"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"0961b4ba9779a4506a36f328aa280aa1844e09a1dda968f9683cddce0f8f2327","currentSha256":"44c590b761e1028f9680f25cfebefe58f2f046dfb0f91154d8a04c4ec6090103"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"02f36c223e12039fbc6776c2625c4cc4f8f6a71393549699a191b61ff573eb1c","currentSha256":"fd390f97cd5476cd4522488b89cac09389e108ea5052a149bb5bb13319d9c022"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"ac8ca91aebadfdd7e797cb6fe773d5c66e8b3e6be54ac002d68a9f3db9c2fc1a","currentSha256":"77ec77ac0d9790d7646e596e76cced1356d5e9c72960967f00ef500f11bb93a9"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"6460a44719c0b43242d46ead9426d3b42395f9bcf553b025f4c936e5f9df3245","currentSha256":"b8466a2ac09507b0b78d28a67af66c3691a962232c54eb40b6caff62cbfa8c1f"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"606990a8f42adcd193bef2f903230eaebcf74b948d0e1261a44fb472f34776d1","currentSha256":"41409fb1a3985af44e795f3bc18be06563efb1b94135920532f1c58968828d97"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"357f4196d49897615c94545718b5580d67cd1d84180e10fad100ac1a524e23c1","currentSha256":"d73f3e90ec502e3b9cef4900af6fab85e443552038c184c83ad53d810ac1d519"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"b08f4bd7c7a852b6e8c193aa70d73eb13054dd36f6c7e51530496216192b427e","currentSha256":"4ffd3f84102f922c28fb9df8132b0204acb29cf8fe80b4031ca1204428361d45"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"f8ff7c38b7b172e3b2e314062ad89d2a83fd1482d8263bb064a30825a2af2dcc","currentSha256":"317b936448eb32d00d5f47c250430ce3ff58c8bd891381e2e5fefc93e7cc1eae"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"5ca32c0bb4404780e87cedd8f6a20806439d08e40d0e17d85ca729699de5717f","currentSha256":"404116a22bbd3cbf6b530445fa7295d74356307d64c6dfe407d51b337649b869"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"0d968555aa1929e322b70eff0102a8bc2acae890609ca0fe0439e17509fb0fd5","currentSha256":"225a52359b34527b798131b8a70415fcfd2335a55b87c1dad1fa81b19ed654ed"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"347904ed77da7a523212aa0099abd8deb44d258af628beffe0f78f502e7d18f6","currentSha256":"34e8bf59af2fcd03b50b1424d45fa956ed69a59baef3af0289d0f06a9b30792c"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"01950778e36709e74369aa95357904f16cd1f33865577b83eee53adaf249c622","currentSha256":"c9de609244942c2b49c4df82ef839fd8b83c006cc3d5a9ad02e7e0b9d10b57b1"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"f255c2eac685d674c50de4b373424c77fabb5b21e90178edfdd26c8e1c28e9eb","currentSha256":"e741b6c1d05b48c519615d819988cc869ba184b8d0796b7469cf2b4934fbcedd"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"55587a0a8a1dbdc5a5eb898ce978c4c9e0fa2d38718a1242579bb0465dcac8c3","currentSha256":"d688501e7d59169b7c6c1fbcc3043e37f5f9ad3d90edfa73674de2785c14fd41"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"4ec699ac18b1775170bf69efc2a2ef9c01b2297df7b01244adf0d3b38c08daf7","currentSha256":"bc94eb4a05915f6703f917ab6caf3b54f3312a87204532e6eb1b4106037fb6fc"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"c747b8be6febaf55f3d8e7a1413a64cce1cda2982647afba2e678d55ffcfd6f6","currentSha256":"0ebbf8bc8b73d341d2912266cecf1fb04e4a88f48ef92ff47bd8551451e663e2"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"be02fa2eebf234b98fa52d5b7f80927007658376c6c268c9edb68ceaac16882f","currentSha256":"e0346cb76c90a9a02ce34d654c29d144a55df59ad21c16bb97ad280db2836e18"}),
  "scripts/verify-covenant-v017-preservation.mjs": Object.freeze({"previousSha256":"2c8aa45f31e7557617733144818878ff0efcf1e822d7177e0c720d4c677e7ebe","currentSha256":"94f051c8199938179db3534bf01f7917ef65dbc3a8654972bed5c22107b827a7"}),
  "scripts/verify-fronts-pass16.mjs": Object.freeze({"previousSha256":"d9032316841b98b12cc31ee28dfc4eebe62339c3b54e7999b92b111b1e08b368","currentSha256":"6f4482998711f290a75f5f6d77481efa676bbd8eb4030080a3bd18cb397b47cc"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"7f7bf8587a06f178519abf5e08824810bf01aa92362d7a24d45444aa91dd2b91","currentSha256":"7277fc4c7eb0e6ed320ba823af4d66c15e20d267a27042413afa5206dfe9fe88"}),
  "scripts/verify-mer-escort-pass16-20261214.mjs": Object.freeze({"previousSha256":"992a5cb35939b270129d963878e6c3a66bc3db6868a9838c23f24feb92441bd7","currentSha256":"d86c530835b5c344f3c0457fa409bd5672b470cbfec55b3c1a86e0b6f21a7c4d"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"e2e48b836fb365c801b489395d2b1ccaacea5e2e2fdd2cf971f38f02d9cbadf1","currentSha256":"43e81093d68a60e8b1d1a02a5f3e37855139b6001a5b4c2b46eb31dfaa16eaaa"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"3751b6d10374f9a6cedd5a2712e6e725925a5151f6560b06e7eddf1c2e6873c2","currentSha256":"e36be1b03f78921f84a144ce934a6eee41221a1823b1de6497675cc09f258e6c"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"f3730d1e886177dc762d93edf4654914931d06fc7ff73df8d25c2eee9b40b543","currentSha256":"54cb45197ed2c28eea74200ff8a1d9ee407c19a76f73c1550456be88759766ee"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"dd605c047175fc9b4a4bf5c8ac3a1344dc2370c306f345af18de7c755b18a43c","currentSha256":"a2d662dccfcb31673573f1eb8c044013ade18b0601e3dd42f37b18689b2609cc"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"ac8c797d4177d5e9c6176998619396ecfb779b034b62d2260d25798d63b5305a","currentSha256":"e8ad26dad0034767be0dbcb6c744b4973ef7303dbaa31feb4151dda5512a95dd"}),
  "src/nacre-depths-ui-pass16.js": Object.freeze({"previousSha256":"3942cb0b15fca844abd306d8ec4101731691f758ccee81917a3f001b5e76989a","currentSha256":"d8689f942be928d65462d4cdeab2132fee67f6a1880716165cdf7f30759faa36"}),
  "src/player-appearance-preview-v126.js": Object.freeze({"previousSha256":"3f5822c5ac6ddd288482b4c824437765b5912861f010cf4ed38bc53735251bfc","currentSha256":"789be2568ff3221b73a9d2f7fbf4b540a216a91b5f8f34e31db1d641e51d36db"}),
  "src/player-locomotion-rig-v129.js": Object.freeze({"previousSha256":"746670cd09ff67357680664315a43e9d9bc4882c16365df154c0834f54e17d03","currentSha256":"f7bcd966724c7e113651089767de12c7fd180807adf091f5108b239dec07dfc0"}),
  "src/player-motion-v188.js": Object.freeze({"previousSha256":"7e548ec947e23ebab2c0aa4741db8284e3db4219eadbe3ebc464450b0b0b7ad6","currentSha256":"f05c058f1ae6e6085aa60d98b1f0adaaa5061310378cf901d8412d169d4029ee"}),
  "src/save.js": Object.freeze({"previousSha256":"e08708392e5ebbe948126a40e03d8ce1166213e351cb71f5ae95db505621c543","currentSha256":"bbe41728ea40f3b579fecdf04b5737c5945e083de00ad12102952effa7016062"}),
  "sw.js": Object.freeze({"previousSha256":"d2fe05bce0958503df8a276c7a9c644115bb219389bce0ecdd90c79a389ee0c3","currentSha256":"fda19529a26b5ae915c03da4a32cbb389dd9256222c0ad86053b31212d505cd9"})
});
export function reviewedBiblesContinuationPass17Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214,
    'Broken pass-16-to-bibles-pass-17 source chain: ');
}
export function verifyBiblesContinuationPass17_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 17 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214
// Exact successors of PASS17 @ 9f72a6bf. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS18_BASELINE_20261214 = '9f72a6bfc655f2bec3d70d606c4a020e79d8817f';
export const BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214 = Object.freeze({
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"b3a8a2816a9033487d07410925052d30a49ae025e02423d23596cd2d42ef843b","currentSha256":"8c614de073bd1b272e85b865240ab5ce9639d0fb7ae753ca7e560e5fd39592c1"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"a6b6bfbf9f5972c44f6ccafa5606738b4f18df40ae5f86573dc81cf3fc27f758","currentSha256":"2d2c4cf0a5ff6dd34f4cc2ed38f2a152aa366452ebe039235352baccacf8e3d3"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"a30d0ff0251c7c3f9e3832156dfe05e55d9646796aae4d11bb645080cb1c4566","currentSha256":"840ec1e50c1f98b16351e22fa2436b5b4cc1cdbc92207875d2c5865f4126a3aa"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"cc7cb0ff45819dca3881dd145cbec8282e687ea5b10dcaf0901b0b86ded23ebb","currentSha256":"32c0d13360c500a96cab4a9c857d6f929e8035dfcab492df4e51dfaa5e031556"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"6065d74d4216d7c1d9040b3172cc75e68f682129a4847b52e4e7e4097e0820cd","currentSha256":"a9d923fea14077008796062da451e1911d44d9e82c78c7fe56b536fd826f1c35"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"3e558d21f1d52505e7a1d296676a2d03b873551238d1345c73be7f58b1a89930","currentSha256":"383aa54a37477042dc2cd804e9dd7a66c2a13d20cdc96ae862bf6c1b24ff9bd6"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"0962e9afd30a10af8596245e5786a344621a694796e4899807c5c240ff24f177","currentSha256":"134b72e139d7e63e435c76f1a5c60dbe9afc6e4bc94e4b2a77819523529c0376"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"157516d64bf75c74a80eaacc229764c5f9f18b9b93a03adbe3fc891e0d8d98e7","currentSha256":"2cf1eb9871fa5174c1c2abf3ac2627705f97260d569a56538685457ce5ef0430"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"0935105b272e8656f02e216a0a16c235729f627d4ffc732b7dde214703f7bf2c","currentSha256":"c664b5208dea56051fdb22a1121ac312ca2f8a8dc81f4e60d8f88b6358a7dd82"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"0395dad6f458e97fd449e135e13c15dcff9fafae215e9221b406338fd4ca0255","currentSha256":"8124fa3cf11470659a6f52812df5c2df059c7245074dc48ec19ec7d86cac4d86"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"3b473de01921c3a4dddb4bb5489a74e518d85e13c38bdee8ea93a62edad4653b","currentSha256":"6c4c7893e61044f8e16bcb4314fc70cc2068fb3411d44b769bbe02a50090aab6"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"02ea791ae3f294728bbaaba188c8af074034a658cd8fdd17f05b78a44fdc3655","currentSha256":"6e87a9528fc54ffa3ab326ad570d0808839b015dae9e734cf084766505a6452b"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"3c004b6ba083349b01145f8e17fa13dfb2186fcbaa5e0b88b845d16488cb15a5","currentSha256":"772ca28bf98c41a3c689d7f7153b5738485ccdb0b8451ef0d0a64d600aabf75c"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"caa3c0d4909b20e0890f70775f0b6a8f62fe2ee8667c35e50185d8b0b703c5f6","currentSha256":"f99671b517b3c85821a65649613a8e98860e5884cdb6c92bec5b12d730ee748e"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"d55ab2ef06e5dbc72c767886f894e17c2798336d8203436b7fa7f80d1b1a3346","currentSha256":"8921bdc4c382edd98ad8786b55ca5da1d87432b000829100ead748a266a6eb21"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"4a5035994fed6eae0d5239283b16c881f47fada26a39994014bbf72d37a38167","currentSha256":"e6cf64bb4ced5226fb1ad98a20c28b5f2993d1133ca827d5cf4acec0f64a627c"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"f247b5c238219426fedabcb7da1783d0fad059e009a65ced456fadf63f20a7e8","currentSha256":"6cfb9051b0dd3e4713f4ec15ce2b72fa7cfacd2efac038205912c34474c03987"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"a8c53c5268b960c41fc954b56fb1661fb8789c2ecc8d6fdc84ccd6135048485e","currentSha256":"0ffc834c5331cbb8f524574b54a898a1e39b25728d342e6ed861aec2bb4eaaaf"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"89a47a945d72cc845afc8420f82c26696cbf825f004258c99c0d3d469ae5aba3","currentSha256":"74298d4dbb6889b72293b58c6d49886de9bf19192bb9438725cb3882c758579c"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"dd7cb7e5295c20cca8df4837c00d2f767b982f86accde79d0f26ad4ac194ac3d","currentSha256":"069cbe7b02b3f31cde86830eba9296a753df0fe0878e7d01544275285771d584"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"9b4c0cb6548bc6a2b668ddfc0b80bdf113eebedb4e23eac5894ba85225357832","currentSha256":"58d850a29a44204dc577345f7d7a5e934527296e7a6d01260cc459e157424dd5"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"92b6cbfbc86f4a48ef7455d60093ca4c8178b8203cf5ce6d4c94ed5f60fd86e3","currentSha256":"d3b08df8167a12298f8332fad073deb3072f66f04c58fd49030126d73bd6edec"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"aef765a81a593fa3009413bf7bec10038bbf793e089d20cda89f21843fbc8c2b","currentSha256":"a199c4a014f034f43282501fb2a7768804f7de962cf22ae2536c3cc42c369d5a"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"2f2da12b8cb76209fe369bd64f3e7debb2e682a06c55a7f9ddfed6fd59ccfb2a","currentSha256":"2aa91c17dc475a163e1e3c6b970e159ba15bbb38c17ff91dbfa08873fee2a208"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"aa5e8f0a98cc0f145156e707d12995aedca4a8ab24c7900a5babea58e3aca44b","currentSha256":"430ac30530010bc1e0cc3ea541d56235855cef0d4ee46a40b65f9b12c14a966f"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"1a96d7f1aa0233a52e6e93f48a8128d7eadbe6c009465baef292adf8128696ba","currentSha256":"631745dc52adb2dfeeab66df9ace1925261e6c84a952e260ac1269fff5872e1c"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"95be06f21ce8f154f33e2585a6ee2b0f2c605aa6f5019335ec0f9019a2d3f313","currentSha256":"d5a8982144be0871da74f8ee39ec598f368c3bbf29788313e9ec58ac7bc99dc2"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"3c1f1000b9feafefe4e32d5e47b732c4208faac7568d18aabd85da0f0ae5dab5","currentSha256":"5e07c6d9e126b7ab8233ddc84779e0f961dc8d17357ae3ecb0848820e823d016"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"5e385acf00d23ee3d881e1a7db5f205cf26ea3f618263862501858e82b7c95f2","currentSha256":"b9a3be04eb9bd0f2633a690d664e4c16626c181392cc3ec6d3ce4a60ebd6fd60"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"4e78cfe8d00c6b1903580a565979c01985254513fd1c2fc2d162a10d10387f76","currentSha256":"1f0fa0b83e3354b81da3efd230b1ed3515597e7678fdc5ec75323661e9c334d8"}),
  "modules/alien-earth/v12/index.html": Object.freeze({"previousSha256":"2b22e4a9b3aa1a3408e456446ef8276769917b6347774d049ac1bd13e3e104fb","currentSha256":"920ae221f5eee32a08c7f7f6de073257e872b5832ebad52a410e451bd6b2c034"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"f936c98b18cc8e559093cb4710ee82561b79935da3983eec40debfede978818f","currentSha256":"051610648a2259748301d7935ecf0483b16408e80725c50ee035a0ebb95c923e"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"c49b4a7d7b610bf6c0e5df57192db512041c34d354711c11a95175699f7a8f8d","currentSha256":"48cd485c59770fa14b5615768403832433aeca180057329f05b6d56236b72fb1"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"34457e93741e69453fb3c0cc7420af2c6c66e7780a6e068c65148647a5b38d87","currentSha256":"d763f5be23d71ed5ac281290aa7cb2048bbafdc46932ce927b3b49a3ec71b1fc"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"8c7cda6d7b7d11e7ef3c67723f9a88cf9f10fcb6e03ff63eae3244523b529b12","currentSha256":"2df40ae03e53718f1e864e71d177cf31b1a6ac6d27ef448989c0ec707d84d70e"}),
  "modules/covenant/dlc/covenant/sprite-registry-v011.js": Object.freeze({"previousSha256":"3c0d647c4e6e69631d66fd12a055d06476919ec20eb3a4785f805e5819f1174d","currentSha256":"e3e6c16cb4ee7940ea872cd9149136302b40f260f48661bb023d4256244a2c0b"}),
  "package.json": Object.freeze({"previousSha256":"f2baf046914d264d2364c2d28e585766fe8ba036d5359d1c8aea0bec6d5d4a4e","currentSha256":"6723a67b109839a83584fad243fd1a24d8bcb94e8a9420d6698d5771fb872d24"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"44c590b761e1028f9680f25cfebefe58f2f046dfb0f91154d8a04c4ec6090103","currentSha256":"a0e86abdfdf676687f228dfa6a12bba0e9664fa870942761f1dc58ee9e6bbef2"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"fd390f97cd5476cd4522488b89cac09389e108ea5052a149bb5bb13319d9c022","currentSha256":"c78d18bef408161f979b8885ff960817ab51a9ab9f7dd5c0aee65d9442f02992"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"77ec77ac0d9790d7646e596e76cced1356d5e9c72960967f00ef500f11bb93a9","currentSha256":"680cc20eb46a25e14b9ff0f811c2c0fc5bc032b7c78433fcebcc1fda4fc54a33"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"b8466a2ac09507b0b78d28a67af66c3691a962232c54eb40b6caff62cbfa8c1f","currentSha256":"f2af82189e3f1cba1e12ecdbd4c3eeed1343fc092e447bc4061836b6b20eadec"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"41409fb1a3985af44e795f3bc18be06563efb1b94135920532f1c58968828d97","currentSha256":"8bb1b0bfc8fc3499768a901ccb8cf2f8c6abe43e90b65520bcd952c9cbd4829a"}),
  "scripts/qa-earth-strides-pass17-20261214.py": Object.freeze({"previousSha256":"9064a3f3de76e9cc1b02b68b6ac243e1aa308aba8168822822e678af93f6bfbc","currentSha256":"e4ff38abb8bce8ce010eea256ed2a000ebea70195fac290500b3bdd4d0b39513"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"d73f3e90ec502e3b9cef4900af6fab85e443552038c184c83ad53d810ac1d519","currentSha256":"c28cb6d039a1bf4c06599eef459b5045836784f072022af58ea641d4dc58e225"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"4ffd3f84102f922c28fb9df8132b0204acb29cf8fe80b4031ca1204428361d45","currentSha256":"fa13baf25b6e4455da720ae4b6f820a0a3cd38610dd733997dc3c270fdff7624"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"317b936448eb32d00d5f47c250430ce3ff58c8bd891381e2e5fefc93e7cc1eae","currentSha256":"ab0b4fe70776d5251cb545292d66165e1958d0c2cfeaec2aa17db5aad09b2eea"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"404116a22bbd3cbf6b530445fa7295d74356307d64c6dfe407d51b337649b869","currentSha256":"7144f67d2cc00b6d00479b149475187d8e0ba02334854389ed6803ab778dfaba"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"225a52359b34527b798131b8a70415fcfd2335a55b87c1dad1fa81b19ed654ed","currentSha256":"5d45046a5a3a7816331ea3c4a162ba03a0e2d2593e18ae5d641f0cba341adf7c"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"34e8bf59af2fcd03b50b1424d45fa956ed69a59baef3af0289d0f06a9b30792c","currentSha256":"4477018601cd5597d7b5a21fc3f8e3e6234045e91325d979967f041c93b0c892"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"c9de609244942c2b49c4df82ef839fd8b83c006cc3d5a9ad02e7e0b9d10b57b1","currentSha256":"99ae655bfffd29e148c00742a5713eb4e513764375fb3c93aabf07905aae01be"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"e741b6c1d05b48c519615d819988cc869ba184b8d0796b7469cf2b4934fbcedd","currentSha256":"35ee6b984e40c29f204664634eae9dd6dc043adcd81c6d9cf7e259721bd073f5"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"d688501e7d59169b7c6c1fbcc3043e37f5f9ad3d90edfa73674de2785c14fd41","currentSha256":"fadc512ad2f2f4718cc2193eced497bf8477f9e6a025ed338f3d77cbf4264714"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"bc94eb4a05915f6703f917ab6caf3b54f3312a87204532e6eb1b4106037fb6fc","currentSha256":"8ee8310d2b1557a47acedb42a527b9d0b6fecf723258421635147ae71ba0864a"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"9a68da959f094884ded13cd79b3f50cab9d51ca17bc28651d4dbe078bcdd9e33","currentSha256":"29ef0e94574e316052a9206b512c395367b801c04dc6c033d8e80f17be034550"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"0ebbf8bc8b73d341d2912266cecf1fb04e4a88f48ef92ff47bd8551451e663e2","currentSha256":"6bbec411aa0fc7ee6660da81b3ec8be67332ac56f179c8c23d7dafb0e732f30e"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"e0346cb76c90a9a02ce34d654c29d144a55df59ad21c16bb97ad280db2836e18","currentSha256":"eeb29117959b5da212f3b1953b31cc02e9a64b0bcb7c95a0f98b97845b5c1ac5"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"7277fc4c7eb0e6ed320ba823af4d66c15e20d267a27042413afa5206dfe9fe88","currentSha256":"c0f0151f897c36cf279f53fcc8be11cb51d9d698335f40de4b685458db5cd976"}),
  "scripts/verify-mer-machines-pass17-20261214.mjs": Object.freeze({"previousSha256":"6282a68a0e7cda58b34b75e40d21d3aa127565d10ae2ed0ff53fe9a0b726dda4","currentSha256":"84483db5f18b6479860106abe3f17564f53c8033c08fb4b06eb248bd774cf02f"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"43e81093d68a60e8b1d1a02a5f3e37855139b6001a5b4c2b46eb31dfaa16eaaa","currentSha256":"a457f3f4918eaaf49f789b233745854589d2ddef2d51cf72490acc6845abc168"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"e36be1b03f78921f84a144ce934a6eee41221a1823b1de6497675cc09f258e6c","currentSha256":"180ae9cbaebd7e0ac915cd3870a54674238711cd2b7d76653dd7b11e499d26df"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"54cb45197ed2c28eea74200ff8a1d9ee407c19a76f73c1550456be88759766ee","currentSha256":"baa5ef7de700599cac74f3f637b4ca719273b7bcc277db4f2c83a888287dde96"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"a2d662dccfcb31673573f1eb8c044013ade18b0601e3dd42f37b18689b2609cc","currentSha256":"460c0436a057ed3e047bb9d6226f2a51fc4d7bb57958c0aabf07aa55bada68b6"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"e8ad26dad0034767be0dbcb6c744b4973ef7303dbaa31feb4151dda5512a95dd","currentSha256":"261cfaa9dd5aa8394371e87569005a637b0c325c9c180908b24f6dfb4d7719b3"}),
  "scripts/verify-squad-motion-rig-v188.mjs": Object.freeze({"previousSha256":"71c7cfe24fe9427e25f4d5e2a89d92c40eea285882c5f8172482b2b55f5775b3","currentSha256":"efba52fbbb93258660b499680b6178316bf936391ae298e657c24929e81c8223"}),
  "src/fronts-ui-pass15.js": Object.freeze({"previousSha256":"877c956e2db67b156afc1d869d4a7ce00fee5b501b778fe53c2b5df1f02022bb","currentSha256":"a12551d370ed466cc181c48664dff9de3d637a2c2920ae2c0027d3dff4311ba3"}),
  "src/save.js": Object.freeze({"previousSha256":"bbe41728ea40f3b579fecdf04b5737c5945e083de00ad12102952effa7016062","currentSha256":"5505f962d1716bbf4e4c51cc903d60dbd2dd3d81beb754dab50f43d0660ac279"}),
  "src/squad-crew-likeness-v188.js": Object.freeze({"previousSha256":"df5a26f50a2f3123468dc26e5bb7d222ab1353a166824edaba2f182a6dc39c21","currentSha256":"d97b8daab4d38fa39e1ad0b1214ae7b8bca25f6ddbbdef67a7fe9f39b84f6c57"}),
  "src/squad-motion-rig-v188.js": Object.freeze({"previousSha256":"1ddafb0c3da0024bff2598a7df0a8a72ff4ea37b57d0fe29b8a8d3a858c03eb3","currentSha256":"734c9069b4e933bfdf68d1bde2c5615b9c1c92a3748159518e1c202705369d3b"}),
  "sw.js": Object.freeze({"previousSha256":"fda19529a26b5ae915c03da4a32cbb389dd9256222c0ad86053b31212d505cd9","currentSha256":"506cd682daa84070bbee1301cf1a92db2411cfbd93749895fc0a2fbe5d9af75e"})
});
export function reviewedBiblesContinuationPass18Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214,
    'Broken pass-17-to-bibles-pass-18 source chain: ');
}
export function verifyBiblesContinuationPass18_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 18 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214
// Exact successors of PASS18 @ f2938f2e. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS19_BASELINE_20261214 = 'f2938f2ec61bc28d3ebfdc778c9f9daf1301f228';
export const BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214 = Object.freeze({
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"8c614de073bd1b272e85b865240ab5ce9639d0fb7ae753ca7e560e5fd39592c1","currentSha256":"ffde247dfcd97a69d7c4875eb60e8e28b98617c46d121f7a718f3915735e4b89"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"32c0d13360c500a96cab4a9c857d6f929e8035dfcab492df4e51dfaa5e031556","currentSha256":"6eb3078d5941fb45e909b9e604e754d98df50ac63368ed3d0e62dd4e908f9f0c"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"a9d923fea14077008796062da451e1911d44d9e82c78c7fe56b536fd826f1c35","currentSha256":"09f350f082812ff7dd6c4e80aa18af31b7cc34a79e0c59008dd326bfd0f320f2"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"772ca28bf98c41a3c689d7f7153b5738485ccdb0b8451ef0d0a64d600aabf75c","currentSha256":"9afb8f1d264aeabf524a8dcb7768e4ba312f4c0c442b84b077a5c91b79f0e530"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"f99671b517b3c85821a65649613a8e98860e5884cdb6c92bec5b12d730ee748e","currentSha256":"d4f4445ca2f69d0424704f716bbfe465cd827b921eaeedf1fedbe93433b8163e"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"8921bdc4c382edd98ad8786b55ca5da1d87432b000829100ead748a266a6eb21","currentSha256":"d4bc179cef5544662dd9b9bd4d8998bef37713f611e72cad52ada23c78d5586a"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"e6cf64bb4ced5226fb1ad98a20c28b5f2993d1133ca827d5cf4acec0f64a627c","currentSha256":"7fc81526c89423fa235a521540609774a5fec2d405c3f1a6226bb7b32508116b"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"6cfb9051b0dd3e4713f4ec15ce2b72fa7cfacd2efac038205912c34474c03987","currentSha256":"fc0a56165b6f97bcf434d9647520c9b3335e9d8651775060fc20e00270f4f1cb"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"0ffc834c5331cbb8f524574b54a898a1e39b25728d342e6ed861aec2bb4eaaaf","currentSha256":"9ed1bff11918e4327113a57103fa1d3944671a083dfc7705cc81c276aa3e8a23"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"74298d4dbb6889b72293b58c6d49886de9bf19192bb9438725cb3882c758579c","currentSha256":"0fa82aea88d299d77b29c0b5534a7711185443d15cacd5ee1cd3d6f86a57b5b0"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"069cbe7b02b3f31cde86830eba9296a753df0fe0878e7d01544275285771d584","currentSha256":"3c3205d2ef1f1b4b42c2654df349a516e0e5cdf841b98eeb8cddf4c59d03cd1c"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"58d850a29a44204dc577345f7d7a5e934527296e7a6d01260cc459e157424dd5","currentSha256":"2b1ceb7c902e5cf3fdaeca153063b39906a4b4d181afb17b4905858f0175b54f"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"d3b08df8167a12298f8332fad073deb3072f66f04c58fd49030126d73bd6edec","currentSha256":"49eb14baae1b63da1e12c488d38ab7dd2a5956cfe11fdd796c36cf192807c0a4"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"a199c4a014f034f43282501fb2a7768804f7de962cf22ae2536c3cc42c369d5a","currentSha256":"ed87db454b3970f6d814ee77afd21479c235351f827bf2c3ae9accbe9767a107"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"2aa91c17dc475a163e1e3c6b970e159ba15bbb38c17ff91dbfa08873fee2a208","currentSha256":"ad6604164fa89c7ddc75e9f3d330cf04b4c32a39171f3f651e0271d22bf3765c"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"430ac30530010bc1e0cc3ea541d56235855cef0d4ee46a40b65f9b12c14a966f","currentSha256":"8164420010a72f16fd989eec9e07e2c5ce726e676a5a5061d07cd1597049e679"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"631745dc52adb2dfeeab66df9ace1925261e6c84a952e260ac1269fff5872e1c","currentSha256":"56375328c5ac8aa2a1f3c83125a804d7c2c64c582817abd91f20ab666336cdd0"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"d5a8982144be0871da74f8ee39ec598f368c3bbf29788313e9ec58ac7bc99dc2","currentSha256":"7b1c051a3a45c1672dacb516b98da86c6596df17a16af2427a8f9a922ac20a35"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"5e07c6d9e126b7ab8233ddc84779e0f961dc8d17357ae3ecb0848820e823d016","currentSha256":"0a8e28c42032a3168b63cebecb97a027121cc6d6572404bc15925a8c91468890"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"b9a3be04eb9bd0f2633a690d664e4c16626c181392cc3ec6d3ce4a60ebd6fd60","currentSha256":"e1bf30e8680d2139d52ae8d055a2f3c2e9d203244488f3a035ca962fd0ad38dd"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"1f0fa0b83e3354b81da3efd230b1ed3515597e7678fdc5ec75323661e9c334d8","currentSha256":"2003951b4c185fdc9a28ceb644fb9a46b14fac3a5bcf92166411fde5971de13c"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"051610648a2259748301d7935ecf0483b16408e80725c50ee035a0ebb95c923e","currentSha256":"3d1c9a1a8d43538e00e75dd955e35cb49b82b9d0dea136a13a1e1a3d9dac23ef"}),
  "modules/alien-earth/v12/src/alien-earth-records-pass12.js": Object.freeze({"previousSha256":"d880b051a04c30f8f23debc571ed111c775e3dfa02e57e34f3ce2e25fa83fb02","currentSha256":"fcdaa74fa672e1b5568ee59eaf5a4f983630271e898f4ae426980b518fcb0da7"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"48cd485c59770fa14b5615768403832433aeca180057329f05b6d56236b72fb1","currentSha256":"a892573948a031ad8eec5b8c22711b7f9ce7c336a6f0bccf535a14a6e6ef4688"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"d763f5be23d71ed5ac281290aa7cb2048bbafdc46932ce927b3b49a3ec71b1fc","currentSha256":"79fa123576f0518f9246f3a2489234d21e678744fe3f2585e8079ae52fad6b9f"}),
  "modules/alien-earth/v12/tests/raster-v12.test.mjs": Object.freeze({"previousSha256":"4a4dc9cd4320934b84d4549ca8a255e449b01b41eaab851ca5c51c112a9fc872","currentSha256":"12737d8bcf9de3f69e8a76de6925ca11277e5a5a1eb9d03fecf865232dd8cbb5"}),
  "modules/covenant/dlc/covenant/sprite-art-v011.js": Object.freeze({"previousSha256":"2df40ae03e53718f1e864e71d177cf31b1a6ac6d27ef448989c0ec707d84d70e","currentSha256":"7fbb4a5a4c9bfab8f09d833998628b21505499a4d5695b26d1fac0ab2b08c52f"}),
  "package.json": Object.freeze({"previousSha256":"6723a67b109839a83584fad243fd1a24d8bcb94e8a9420d6698d5771fb872d24","currentSha256":"338fa96077bdd3595dcc33fafb2dc4527701bdd29a1599b794f7eec2c587f10f"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"a0e86abdfdf676687f228dfa6a12bba0e9664fa870942761f1dc58ee9e6bbef2","currentSha256":"1bd718df846de76c558017d090e6c295855c2bb00823042b6e1deff4d1b93370"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"c78d18bef408161f979b8885ff960817ab51a9ab9f7dd5c0aee65d9442f02992","currentSha256":"5025e69c6b0bc3d00a2053095e9635374bded0fd50cff80ece9934eb1450f843"}),
  "scripts/build-river-of-pain-visuals.mjs": Object.freeze({"previousSha256":"0b9d5278a7fbcdd31d19577c13cd1719d111e3575541b4ed57ee80cc4bfd28b9","currentSha256":"6cdcf50b8dba456c262de3bc6b6959ecee5d804e9b0f8df2129de5364cab0cc5"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"f2af82189e3f1cba1e12ecdbd4c3eeed1343fc092e447bc4061836b6b20eadec","currentSha256":"0fa85a76f804d4e16a4e778ce6e67d23ded8f4368a191659dbb4e3a9ea417a32"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"8bb1b0bfc8fc3499768a901ccb8cf2f8c6abe43e90b65520bcd952c9cbd4829a","currentSha256":"20b48b8b8cbf0f32b032a1c16dd692f5c29454bb63dfafaefab1ebacaa7b14e8"}),
  "scripts/qa-player-ensembles-pass18.py": Object.freeze({"previousSha256":"82132ffd302fbc7c3b5ef943b4749728d4d74984d0e40c6b691dd46c4e01f65c","currentSha256":"f5aa4472d9642da7a78a893d6d4d5048e5e90ed207b1386b259b011ea0e85806"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"c28cb6d039a1bf4c06599eef459b5045836784f072022af58ea641d4dc58e225","currentSha256":"7b9cf9e22ea0e1a1ba66b4a9b530e82ef6ba87a66643afaacffad97f3fe7b08c"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"fa13baf25b6e4455da720ae4b6f820a0a3cd38610dd733997dc3c270fdff7624","currentSha256":"0dc69f94f2ce06ba46edca2fb727021feec4bc08424caf09707d366023fe5af5"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"ab0b4fe70776d5251cb545292d66165e1958d0c2cfeaec2aa17db5aad09b2eea","currentSha256":"01e895f666d3b1667f3be302a47d25e0a1448cfbdb5e8309633ee5337fa73456"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"7144f67d2cc00b6d00479b149475187d8e0ba02334854389ed6803ab778dfaba","currentSha256":"7e4123048390d316b1bb24c2ee6f850151f5eec36af55b9adb85a4647dd6cefa"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"5d45046a5a3a7816331ea3c4a162ba03a0e2d2593e18ae5d641f0cba341adf7c","currentSha256":"2f122d475ed7328c794aa30b40e0f6ef8a3ce0b8b0ac3400e4047f87f04b99bf"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"4477018601cd5597d7b5a21fc3f8e3e6234045e91325d979967f041c93b0c892","currentSha256":"835b41178c6de7874bc33bfc3217849776b52979f5fbf445c573266304d71e7b"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"99ae655bfffd29e148c00742a5713eb4e513764375fb3c93aabf07905aae01be","currentSha256":"606f33826686a273bfa78c84ed1abcf6c7e3359c02e07aa69e42fa891a1fd325"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"35ee6b984e40c29f204664634eae9dd6dc043adcd81c6d9cf7e259721bd073f5","currentSha256":"416e24b0ae44ac398a5c63a0c30167b887ff3781966526e89601df3e7f8a93f4"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"fadc512ad2f2f4718cc2193eced497bf8477f9e6a025ed338f3d77cbf4264714","currentSha256":"f75ab61aab3abe9daba4ebec7b1967e7eb944a63e1e828622c2b945641124294"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"8ee8310d2b1557a47acedb42a527b9d0b6fecf723258421635147ae71ba0864a","currentSha256":"e246adc14d437b39a565b9d88b41e21afb023ef375cedfc3161ca747c0cac9db"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"29ef0e94574e316052a9206b512c395367b801c04dc6c033d8e80f17be034550","currentSha256":"8cd83ddc6b7c49c04c4262c0a2a59893e0b96e837bec2da5311948b60ffe3b40"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"5bad2eddc219518d435532cad725fb3f07d136112c9043b1d64bd851fe96aef3","currentSha256":"976d2ce91a2a02035b46492511b0b5f22f52893fce4bd65e5a408c06a62e9cf1"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"6bbec411aa0fc7ee6660da81b3ec8be67332ac56f179c8c23d7dafb0e732f30e","currentSha256":"3e70ae19ea62eefae551868ab9c82982aa5d61ce063110fcfc276ed437c2dd15"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"eeb29117959b5da212f3b1953b31cc02e9a64b0bcb7c95a0f98b97845b5c1ac5","currentSha256":"2fcd80229c445e10f71311fe28541083817ad4cf23f0e9ef48d96ca8e0ee1fc1"}),
  "scripts/verify-fronts-pass18.mjs": Object.freeze({"previousSha256":"d2403db203e0be2ed43246d9ad191e61d128ecbae1bb635b7fc7215d4f009a1e","currentSha256":"b1fefa0b45a93a3305627d92e95a1503e8ae80cb93517999d8a6feb90408f7ee"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"c0f0151f897c36cf279f53fcc8be11cb51d9d698335f40de4b685458db5cd976","currentSha256":"92eac9abc76a103e92829fe4ca2a677be84e2fa0f09cccb5423d2df7842b62ab"}),
  "scripts/verify-mer-gestures-pass18-20261214.mjs": Object.freeze({"previousSha256":"0a363ffc60f8240bfbea9617c7f3d49b6c4012deb238cde3614a6dc2580179b3","currentSha256":"a2f612b6da2a196415e4ddf279cf0401a13b16a401d2d621988e3eb66e85c1ae"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"a457f3f4918eaaf49f789b233745854589d2ddef2d51cf72490acc6845abc168","currentSha256":"123a856f29739fc89cc34ed9e1dbc93358098395a83595a78d7761183f8c1c19"}),
  "scripts/verify-player-ensembles-pass18.mjs": Object.freeze({"previousSha256":"9fd1d916f43d4c6b75e884f170a94a03d03a4f2a3d25382229f83ebfd4cb59a4","currentSha256":"4cb9ce9fb06060cdf41d24358f0a96bae2f56a400bced184e76642047cb176b5"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"180ae9cbaebd7e0ac915cd3870a54674238711cd2b7d76653dd7b11e499d26df","currentSha256":"97ddbdc2f399a8a048aec41dd2ea7d2b149fb5b25673dcf4bb0873b68dcfe5b2"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"460c0436a057ed3e047bb9d6226f2a51fc4d7bb57958c0aabf07aa55bada68b6","currentSha256":"4a0b1de0d26d49195d4840fc38542fa0028ed545e3946e29e2f296e7c642846c"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"261cfaa9dd5aa8394371e87569005a637b0c325c9c180908b24f6dfb4d7719b3","currentSha256":"c8ad5e5d3138fc1f2b759620cef264c1e043b1acac7f5b2b2f7ce4ca6973405c"}),
  "scripts/verify-squad-motion-rig-v188.mjs": Object.freeze({"previousSha256":"efba52fbbb93258660b499680b6178316bf936391ae298e657c24929e81c8223","currentSha256":"b240961c91c28dc9b105e8604155f88a9a28bd1f4ba0c60cb75982db426310ee"}),
  "src/app.js": Object.freeze({"previousSha256":"f6406a600eb7f0c93eacefb3e80e81fd28ce6f05f42855998a88eb8e650bfb90","currentSha256":"794155710fc65c3f5831b28b6cb11e409ed801e7a3a02c925ef544c07edb49ee"}),
  "src/fronts-ui-pass15.js": Object.freeze({"previousSha256":"a12551d370ed466cc181c48664dff9de3d637a2c2920ae2c0027d3dff4311ba3","currentSha256":"d3b39525ef090925d8b760304526ce5b990b66fa79c522b385f0937b0ef0be6b"}),
  "src/nacre-lighthouse-ui-pass18.js": Object.freeze({"previousSha256":"34a1f685452ed302f977830de2e683c7b54363bbb2e1de7a401bd5fed6d6effb","currentSha256":"99b2bd3d66b4af7324f07d0218b151ec4641109dde47b350bd875034caa9bbd2"}),
  "src/player-modular-rig-v126.js": Object.freeze({"previousSha256":"7b4238669663bdfbaabb6a4e97789fb302c588dde2c8d954d66d6a057e142e42","currentSha256":"681e0f09522a439678500a86e7f967d32aa2ec35d92aa3dbbc7a1fd815f8eb20"}),
  "src/save.js": Object.freeze({"previousSha256":"5505f962d1716bbf4e4c51cc903d60dbd2dd3d81beb754dab50f43d0660ac279","currentSha256":"0cc5f206628a9ecbc5e9c8e62d64b0a26b49232d1d9e1f4bb83d55d308abcf60"}),
  "src/squad-crew-likeness-v188.js": Object.freeze({"previousSha256":"d97b8daab4d38fa39e1ad0b1214ae7b8bca25f6ddbbdef67a7fe9f39b84f6c57","currentSha256":"9011d6494a79f4266db6d32c7fefed3da94c24727aa48e36526351e8e37e4f75"}),
  "sw.js": Object.freeze({"previousSha256":"506cd682daa84070bbee1301cf1a92db2411cfbd93749895fc0a2fbe5d9af75e","currentSha256":"a993142de35fd7d096317a79266d7c9b2cf60282becde6cdef616c0ad156e111"})
});
export function reviewedBiblesContinuationPass19Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214,
    'Broken pass-18-to-bibles-pass-19 source chain: ');
}
export function verifyBiblesContinuationPass19_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 19 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214
// Exact successors of PASS19 @ 6c18a54a. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS20_BASELINE_20261214 = '6c18a54a4be4e7b45da5ffc3885c7b2ee399666d';
export const BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214 = Object.freeze({
  "crew-v85.css": Object.freeze({"previousSha256":"baacfec6e1c3d910f4d562c511997ef743c71195d8c29a673a9e4c46a272d57b","currentSha256":"0ffab9c4da9f3e6abb0cfa233d1374a0e89c3d965617fcb5d6b0410863379969"}),
  "dlc/covenant/index.html": Object.freeze({"previousSha256":"ffde247dfcd97a69d7c4875eb60e8e28b98617c46d121f7a718f3915735e4b89","currentSha256":"dd729d183be9643f95a709cd735a3b92372ea36e2601de3d4870e3603ba546bd"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"6eb3078d5941fb45e909b9e604e754d98df50ac63368ed3d0e62dd4e908f9f0c","currentSha256":"6bf5678e7cfa5ac3ef3cd3dfb19670ea682fea86960d084c22094e828c417b90"}),
  "dlc/fleuve-de-la-douleur/visual-v1/README.md": Object.freeze({"previousSha256":"09f350f082812ff7dd6c4e80aa18af31b7cc34a79e0c59008dd326bfd0f320f2","currentSha256":"6251de118a6391d3cf2bf2d40edd64afad6750346855a6fab11f9e918b61889b"}),
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"9afb8f1d264aeabf524a8dcb7768e4ba312f4c0c442b84b077a5c91b79f0e530","currentSha256":"951c7c4bb406ae355d6359390303fbd045a70aa6e0de90c73c8077c4dd946c8e"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"d4f4445ca2f69d0424704f716bbfe465cd827b921eaeedf1fedbe93433b8163e","currentSha256":"6a87f2107f1e5eecbd6745db7090471e933070bb928e293cd7b3040cd8876945"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"d4bc179cef5544662dd9b9bd4d8998bef37713f611e72cad52ada23c78d5586a","currentSha256":"612ca6665c582767b0de91f32cc8fbcb743a05a2906209a81760c9af8b4c4b92"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"7fc81526c89423fa235a521540609774a5fec2d405c3f1a6226bb7b32508116b","currentSha256":"74a29de37e4d2239040cd2eb17c1d5d111ef4ff58171cd0dbc0695b17cae2079"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"fc0a56165b6f97bcf434d9647520c9b3335e9d8651775060fc20e00270f4f1cb","currentSha256":"f3c29413db6d9e5561218daaffaf0cc0c4f027c9ced5501abe53059a68846b2f"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"9ed1bff11918e4327113a57103fa1d3944671a083dfc7705cc81c276aa3e8a23","currentSha256":"f5e12a8b91479e63409f2f3829aed313cb6f56da0c6b0afe499cabc5ee26a0ab"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"0fa82aea88d299d77b29c0b5534a7711185443d15cacd5ee1cd3d6f86a57b5b0","currentSha256":"cddf6ce788a59ab204d4b58c2ed5676cd6d009df4218c7e2deaf3eab4d0780b4"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"2b1ceb7c902e5cf3fdaeca153063b39906a4b4d181afb17b4905858f0175b54f","currentSha256":"08582aa2e3198ceeb8ef2ed6050faf5eac84ff239dfa6078517172f60486d4a2"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"49eb14baae1b63da1e12c488d38ab7dd2a5956cfe11fdd796c36cf192807c0a4","currentSha256":"ef4256a7f3a3d025e1b0fc5a788e1a88ceb2335ffced314e4264e0788733bc34"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"ed87db454b3970f6d814ee77afd21479c235351f827bf2c3ae9accbe9767a107","currentSha256":"a6414a0771f848cee581ae2227ee3c9e497c78404e127267744884d6ff13e382"}),
  "docs/development/alien-earth-v12/generation-ledger.json": Object.freeze({"previousSha256":"ad6604164fa89c7ddc75e9f3d330cf04b4c32a39171f3f651e0271d22bf3765c","currentSha256":"fbbdb4295969da27524c526508503938a9812dec44688c7467570fb4d10102d6"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"8164420010a72f16fd989eec9e07e2c5ce726e676a5a5061d07cd1597049e679","currentSha256":"375f9a0c68e06bc7361ee3196ae36be9bdff5d4aef80edcfad4a79cd2fd5583b"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"56375328c5ac8aa2a1f3c83125a804d7c2c64c582817abd91f20ab666336cdd0","currentSha256":"982f6399d4409ad4dade3498dc685e0aa8647578f76cc1b07fd2c5084126f302"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"7b1c051a3a45c1672dacb516b98da86c6596df17a16af2427a8f9a922ac20a35","currentSha256":"f905454ccbefe3be7cec345483dec3c60a32bbfa41a4cf4a05e9f5a3341e41fc"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"0a8e28c42032a3168b63cebecb97a027121cc6d6572404bc15925a8c91468890","currentSha256":"05a66b0f75b0fd52515cb6cc0908faed09528419cc4d83b277647226d5290a18"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"e1bf30e8680d2139d52ae8d055a2f3c2e9d203244488f3a035ca962fd0ad38dd","currentSha256":"046683d37dc66529fe10f4439351d40ce591cbd61a3dafc35f34b057a29c4114"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"2003951b4c185fdc9a28ceb644fb9a46b14fac3a5bcf92166411fde5971de13c","currentSha256":"cf829d68394f3bf4f63b4602389d4300422db30fc8be86ad571afd3b396353d6"}),
  "modules/alien-earth/v12/earth.css": Object.freeze({"previousSha256":"7bda7aa27732a5ca26c2abeae247ff242df5806f634e2ae042251f228025061d","currentSha256":"73d49d612fd581d1622e8efe7973364ec9d13dc03bac7aad01ec1d08f276a7bc"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"3d1c9a1a8d43538e00e75dd955e35cb49b82b9d0dea136a13a1e1a3d9dac23ef","currentSha256":"e7f849b2d3101dc16dcef64d2bfcb0da2b86c975cdee91334058b00cdb857bc0"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"a892573948a031ad8eec5b8c22711b7f9ce7c336a6f0bccf535a14a6e6ef4688","currentSha256":"6ee463305f084a77da05185c6108b0e452fe9b6bd7c0467f8378f04caa96267b"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"79fa123576f0518f9246f3a2489234d21e678744fe3f2585e8079ae52fad6b9f","currentSha256":"1cf671c249a015a8de9bfb0bfb1ce4511cf450f1d4a133fb841cf41bd1e3e19d"}),
  "package.json": Object.freeze({"previousSha256":"338fa96077bdd3595dcc33fafb2dc4527701bdd29a1599b794f7eec2c587f10f","currentSha256":"93acc36f166b49fefcc5eaa6d79e6cccb85c43d4249400278ed4382a8b603918"}),
  "scripts/build-asset-filter.mjs": Object.freeze({"previousSha256":"1bd718df846de76c558017d090e6c295855c2bb00823042b6e1deff4d1b93370","currentSha256":"12fa488e99058c068af671625b370670426e52f029570a860080d3529809d0d3"}),
  "scripts/build-covenant-v011.mjs": Object.freeze({"previousSha256":"5025e69c6b0bc3d00a2053095e9635374bded0fd50cff80ece9934eb1450f843","currentSha256":"7b0e3ecbfd487eeaaa3f1f38afea9b39c2c8f54adb44651a90acb691b7d76e7e"}),
  "scripts/build-river-of-pain-visuals.mjs": Object.freeze({"previousSha256":"6cdcf50b8dba456c262de3bc6b6959ecee5d804e9b0f8df2129de5364cab0cc5","currentSha256":"f283ffdee4651999a8ea967be07d6208abfec602ec734b0150a713f9b4b7a99c"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"1f252d6bfff953b3bcb3ee3b3f92bb5f7660a6e4be009893a983c5bd7a1f9106","currentSha256":"354532b3c3265b52e7c49c92b47a0f298dbb26e4e19e88822fbb7a8e7a275f26"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"0fa85a76f804d4e16a4e778ce6e67d23ded8f4368a191659dbb4e3a9ea417a32","currentSha256":"58a88c17ff6a42624854384567b48b610f0a01e32ffcb193f19b2f341a7d395d"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"20b48b8b8cbf0f32b032a1c16dd692f5c29454bb63dfafaefab1ebacaa7b14e8","currentSha256":"aa90ce3b7c5f02fb60a6cb719222e9ad84aa83636253f5b9312338fcc20f1a08"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"0dc69f94f2ce06ba46edca2fb727021feec4bc08424caf09707d366023fe5af5","currentSha256":"681c1345730932ebdf5cee140d82fd758ecff178c5a32fce99540d9686c068e0"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"01e895f666d3b1667f3be302a47d25e0a1448cfbdb5e8309633ee5337fa73456","currentSha256":"7e93c4060667b41ebbf91b8429d9ea129cf7367c1f8d7bd9602b000cb22e71dd"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"7e4123048390d316b1bb24c2ee6f850151f5eec36af55b9adb85a4647dd6cefa","currentSha256":"b4090a37be3ea097dd3c9e3c0c8f1c4de76f2404ebd4703614df104230387e20"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"2f122d475ed7328c794aa30b40e0f6ef8a3ce0b8b0ac3400e4047f87f04b99bf","currentSha256":"d6cfced7bc6ec97301c4e1f5dc179a33b105d2d00a073508e88adc4fb1655318"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"835b41178c6de7874bc33bfc3217849776b52979f5fbf445c573266304d71e7b","currentSha256":"8dfcc723104311dc2f4bb5adccd5dfee7119b3f4fdefdbef65e0295e63db40f0"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"606f33826686a273bfa78c84ed1abcf6c7e3359c02e07aa69e42fa891a1fd325","currentSha256":"e523f925860ea5dd6cd2a1e83c2e038ec2293e88fc64be9a29ad55ac24d1f5a1"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"416e24b0ae44ac398a5c63a0c30167b887ff3781966526e89601df3e7f8a93f4","currentSha256":"f12761d84a4bdf976a3481ec293f85e2f56d31bbfba302b2c392428d1198d1e8"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"f75ab61aab3abe9daba4ebec7b1967e7eb944a63e1e828622c2b945641124294","currentSha256":"ce4abf8ed451a175226338cca49a6b9674bf19d8e55743427389d0dff72e6f06"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"e246adc14d437b39a565b9d88b41e21afb023ef375cedfc3161ca747c0cac9db","currentSha256":"81445a4e6e4e67278b2bb11c3b68560fcca2963f5115e559973401303dbf465d"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"8cd83ddc6b7c49c04c4262c0a2a59893e0b96e837bec2da5311948b60ffe3b40","currentSha256":"fb033895c4316ebfd6d1a467c15631f7bef336ea470b773ef09c5ee16455d273"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"976d2ce91a2a02035b46492511b0b5f22f52893fce4bd65e5a408c06a62e9cf1","currentSha256":"804fded80b82ac4b54439bf627c79fc001c4dc2d37949dd92c36e62b4271bc65"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"822c87e9a934b836b27920666bedb7511dd45e8e7131374d58bd9dfdf1daab84","currentSha256":"f19a417211f58cca0c4ab8f9efcda348bea7998b8af1194966c983f983b24b7b"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"3e70ae19ea62eefae551868ab9c82982aa5d61ce063110fcfc276ed437c2dd15","currentSha256":"9ac7a0e3329a33151fb8d26daeb30e2fe755ea2b1fad81f69b7fffff755c4c92"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"2fcd80229c445e10f71311fe28541083817ad4cf23f0e9ef48d96ca8e0ee1fc1","currentSha256":"766f15c1b0415b3478ad4cd188f5d3e5a1724c7a4c344f0ea8d47ad59bd1f0c3"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"92eac9abc76a103e92829fe4ca2a677be84e2fa0f09cccb5423d2df7842b62ab","currentSha256":"a8a4630930e246bf07040c9bc3256c69de0a6e3e93cf78ef40e55b4e676dcf7f"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"123a856f29739fc89cc34ed9e1dbc93358098395a83595a78d7761183f8c1c19","currentSha256":"7be192ea4261b90d8e3ee5cc0738f40fc71e4734e0ae2b42d8b3462b8ece2968"}),
  "scripts/verify-mer-voyages-pass19-20261214.mjs": Object.freeze({"previousSha256":"4be9e074264d62dde476bc978891a01084c0fd3e1a6cfcd20b8c0444e8915d49","currentSha256":"79fdfb46b17c6d2eb6a466b3553101c2c95b671e3fc3531cac9fd3b30c532e1d"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"97ddbdc2f399a8a048aec41dd2ea7d2b149fb5b25673dcf4bb0873b68dcfe5b2","currentSha256":"4805a83003a92da83d1cef6711d18d413781b138fb80adb9eabe96140948854e"}),
  "scripts/verify-river-of-pain-sprites-browser.py": Object.freeze({"previousSha256":"4a0b1de0d26d49195d4840fc38542fa0028ed545e3946e29e2f296e7c642846c","currentSha256":"216372115910fab0cd0b3ce309deff6345edfa7a2b0818a1884fe0e3e5955e19"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"c8ad5e5d3138fc1f2b759620cef264c1e043b1acac7f5b2b2f7ce4ca6973405c","currentSha256":"4671d2218968814a6ecc119e4c36c958bef9e849dd77916eb179eaacb5967ead"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"d41df6d75c63ddcfda1ce17cdc12bd29f0e3b94706ca94c8efdbedb068792a38","currentSha256":"861518e8053bf0ee0884fa801e580933c744ac3f19443a2eeab1c184b64cdcc9"}),
  "sw.js": Object.freeze({"previousSha256":"a993142de35fd7d096317a79266d7c9b2cf60282becde6cdef616c0ad156e111","currentSha256":"3bcc5247ffc3e5b310029c48dfce24338f6c42eb1ceff6470e94cfb7834209ab"})
});
export function reviewedBiblesContinuationPass20Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214,
    'Broken pass-19-to-bibles-pass-20 source chain: ');
}
export function verifyBiblesContinuationPass20_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 20 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214
// Exact successors of PASS20 @ 25b81eaf. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS21_BASELINE_20261214 = '25b81eaf4da00b0fff03393de9a89b6f087933e2';
export const BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"951c7c4bb406ae355d6359390303fbd045a70aa6e0de90c73c8077c4dd946c8e","currentSha256":"d69f32eb9f008c2f0055da4e2288e8715904bcc792e78d145cb7d1a3d6ea07e7"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"6a87f2107f1e5eecbd6745db7090471e933070bb928e293cd7b3040cd8876945","currentSha256":"ee6a51b29f33a890e41214745a5e3c653297efdf67d72e9f581d5a1ba4ed1e88"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"612ca6665c582767b0de91f32cc8fbcb743a05a2906209a81760c9af8b4c4b92","currentSha256":"4bda41a09d7b9486b2375a201c109492354265cb788d14db2441fac58de07027"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"74a29de37e4d2239040cd2eb17c1d5d111ef4ff58171cd0dbc0695b17cae2079","currentSha256":"513b7ca7425d20d2eba67e2994e7346ccfcd0cd56a42ee2855bc9fbd8452e1de"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"f3c29413db6d9e5561218daaffaf0cc0c4f027c9ced5501abe53059a68846b2f","currentSha256":"66d2e8a9164b56fbb11c4c47592bb75739c4001d8138078d1b9054c4531093cb"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"3c3205d2ef1f1b4b42c2654df349a516e0e5cdf841b98eeb8cddf4c59d03cd1c","currentSha256":"10ec8666333fe5f30e1ed2fbce5ea62e5de3c98a2c0bede6690ca833aa72e1cb"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"08582aa2e3198ceeb8ef2ed6050faf5eac84ff239dfa6078517172f60486d4a2","currentSha256":"5b0d18215a3639e65e27cd2ef5631149afee73c9c0009e04dae744d680d00b29"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"ef4256a7f3a3d025e1b0fc5a788e1a88ceb2335ffced314e4264e0788733bc34","currentSha256":"38d1f2ae59d22113cf3b112ca21aeb0aa6f91ee86b7f56f706e8f9d6cc2a2ebb"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"a6414a0771f848cee581ae2227ee3c9e497c78404e127267744884d6ff13e382","currentSha256":"00d7ce7b26b4ff9f6f48f493f95bcbe2e195a905bc9c939a1ccee681107199a3"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"375f9a0c68e06bc7361ee3196ae36be9bdff5d4aef80edcfad4a79cd2fd5583b","currentSha256":"00efb76e08c252651002eb7708fd7e0b6935276c1739d8d3f61c08177b93b2b2"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"982f6399d4409ad4dade3498dc685e0aa8647578f76cc1b07fd2c5084126f302","currentSha256":"3785d9321cc157a44d290f98e2d7f6e82afb5eb5686f4b79e1f9679a2be015ef"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"f905454ccbefe3be7cec345483dec3c60a32bbfa41a4cf4a05e9f5a3341e41fc","currentSha256":"8d73b1e99acb388dd1ec6997ef9c3991879d650b2525eb9e8e6a66dbdcf49d66"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"05a66b0f75b0fd52515cb6cc0908faed09528419cc4d83b277647226d5290a18","currentSha256":"c784e066e59ac07804d3bebbcc172847e5ba5422129692e8d9633443a9503835"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"046683d37dc66529fe10f4439351d40ce591cbd61a3dafc35f34b057a29c4114","currentSha256":"b02139ca39b4f70e32eb9df54b12ade04cb172e7d3a27436b52c26fe8c82921d"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"cf829d68394f3bf4f63b4602389d4300422db30fc8be86ad571afd3b396353d6","currentSha256":"d1af2e3a070260d27e09d2cd85ec51f21dd3ec2e470118bde6e88375ea874f3b"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"e7f849b2d3101dc16dcef64d2bfcb0da2b86c975cdee91334058b00cdb857bc0","currentSha256":"2006132e82ee9c52eeebf409c4ba0d41d3a7a1e5319793e0d99703dfbb5eb340"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"6ee463305f084a77da05185c6108b0e452fe9b6bd7c0467f8378f04caa96267b","currentSha256":"43291213fda514304bae24bc68b7bc474e523b1e7788db09be110c65fba73738"}),
  "modules/alien-earth/v12/src/alien-earth-ui.js": Object.freeze({"previousSha256":"1cf671c249a015a8de9bfb0bfb1ce4511cf450f1d4a133fb841cf41bd1e3e19d","currentSha256":"1142aca74cd3e2f40cf5398a6413d5601eef97ddc6b5c388904e77d05872b833"}),
  "package.json": Object.freeze({"previousSha256":"93acc36f166b49fefcc5eaa6d79e6cccb85c43d4249400278ed4382a8b603918","currentSha256":"b69633f41362c9fc53a07a270e7066d5f8fbfec2b2b9a0156ed2fb4faf8657d1"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"354532b3c3265b52e7c49c92b47a0f298dbb26e4e19e88822fbb7a8e7a275f26","currentSha256":"5523da1d428ac4075d0dad639337d8ea0f99794b1974cc9725654aaeef52ec30"}),
  "scripts/completion-pass20.mjs": Object.freeze({"previousSha256":"6f351d5233feae9843f4ec34d4341bf715be90be8710b1373f615436a3ede107","currentSha256":"24b88798a10359cd63afb2f2bfd843e50ad1681df3a65117738849cba472a7a1"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"58a88c17ff6a42624854384567b48b610f0a01e32ffcb193f19b2f341a7d395d","currentSha256":"673aed6737c0e1350a6ba7bcabfbd06dc9b8b701bfc0abaa82f4869b62048c49"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"aa90ce3b7c5f02fb60a6cb719222e9ad84aa83636253f5b9312338fcc20f1a08","currentSha256":"30b20f97fab52bccc2134c6e3238ae3a42bf103507c9666fb941951c4a106c46"}),
  "scripts/qa-earth-relays-pass20-20261214.py": Object.freeze({"previousSha256":"ead1fa5ec5aa1c960b0074c760dae27d83ef6e167893ebd23a5b3fc80302905b","currentSha256":"533575da106da4a2a911c4c11aa5c94cc8bf57725acae42a9502859df20547b8"}),
  "scripts/verify-alien-earth-integration-v12.mjs": Object.freeze({"previousSha256":"681c1345730932ebdf5cee140d82fd758ecff178c5a32fce99540d9686c068e0","currentSha256":"463150eaae282d3210e9147191514e53a33158735361c47ba6822e61c826760f"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"7e93c4060667b41ebbf91b8429d9ea129cf7367c1f8d7bd9602b000cb22e71dd","currentSha256":"215a4b2884d9d0386b1bed80ea268e5ff3316b5167fd68b3cf4ff1f3b785f12b"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"b4090a37be3ea097dd3c9e3c0c8f1c4de76f2404ebd4703614df104230387e20","currentSha256":"d5a7c18bf6d139d091a206cd058efccad23f233835e49ffe8517d2c3427b210d"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"d6cfced7bc6ec97301c4e1f5dc179a33b105d2d00a073508e88adc4fb1655318","currentSha256":"17cdae0ab45cfb332ea05f944bc32897f306d9f9496c864be7650f8a62e5b9ca"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"8dfcc723104311dc2f4bb5adccd5dfee7119b3f4fdefdbef65e0295e63db40f0","currentSha256":"105c8330ee1bcbf933867c15c3f2f46a5b2d9abbfbb99dc4008274732c6190b7"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"e523f925860ea5dd6cd2a1e83c2e038ec2293e88fc64be9a29ad55ac24d1f5a1","currentSha256":"c264ad194d200164e730ec27009fe0348a340ad73f5f9163c67da5cc74e1625d"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"f12761d84a4bdf976a3481ec293f85e2f56d31bbfba302b2c392428d1198d1e8","currentSha256":"c57777e31a6ee64544a30d2f93831af2d725d42609bbc81a55c5cd54c304c3bd"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"ce4abf8ed451a175226338cca49a6b9674bf19d8e55743427389d0dff72e6f06","currentSha256":"76836ef003f79848249464f92d6f341728290c541a83116f5d891503c50d20b5"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"81445a4e6e4e67278b2bb11c3b68560fcca2963f5115e559973401303dbf465d","currentSha256":"3a0f53907ce916c4b56bb0300fd1af3b2d05a7b54b688ab6b8e60d79c81d8618"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"fb033895c4316ebfd6d1a467c15631f7bef336ea470b773ef09c5ee16455d273","currentSha256":"2997057f165d1ccec3e19e6864e6e3d56c5cdbbff0846edeed721d8e79f5f0d4"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"804fded80b82ac4b54439bf627c79fc001c4dc2d37949dd92c36e62b4271bc65","currentSha256":"81e73a67db7d20719769670a4432f23d5948aec9fb2c7598c74234d0d2669d5f"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"f19a417211f58cca0c4ab8f9efcda348bea7998b8af1194966c983f983b24b7b","currentSha256":"f3c6c2f00ee03d67aa90ef3e39257a803cce2d1e91689389c6cd852dfa8ed404"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"4d3606e22e0a5b1be14077ca378f0ec16a7d092ac030892ddc61b501b0704c4f","currentSha256":"4cf5dab50520e3a33203e5301fa1febb87c4b796be85cd27add938b2cb0a1bc6"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"9ac7a0e3329a33151fb8d26daeb30e2fe755ea2b1fad81f69b7fffff755c4c92","currentSha256":"63f4609477140215ad1893e4d85e88938b77dc179592a108ccbea930875ce2ea"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"766f15c1b0415b3478ad4cd188f5d3e5a1724c7a4c344f0ea8d47ad59bd1f0c3","currentSha256":"8242c17cc36b384f53a18bc07c401adfcfec35ba2b5498052a30be1eb3bfa51b"}),
  "scripts/verify-completion-pass20.mjs": Object.freeze({"previousSha256":"a08a019c514c32df5011c4a1841a934355bfad228f1d795a81a0f42e2dac0923","currentSha256":"d8c3caa2205b2639de7313293f8e64514d2c4a90bbd86625616ad6e51ffbd6b4"}),
  "scripts/verify-mer-archives-pass20-20261214.mjs": Object.freeze({"previousSha256":"88c933e85452db7aea7a4231fad7d8a756f3274edd0bd950d16e133b84dbe9e3","currentSha256":"fe615948cb8d42021fb7f86f434ff27c95804ade10140114542b5658ef3f2598"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"a8a4630930e246bf07040c9bc3256c69de0a6e3e93cf78ef40e55b4e676dcf7f","currentSha256":"f027e9b19feec629512c375bce518f2da3e9c7bf4254bd1b0b652c7515d7e50f"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"7be192ea4261b90d8e3ee5cc0738f40fc71e4734e0ae2b42d8b3462b8ece2968","currentSha256":"12cba196fb032ff0e10198380ef30130aa8a1ca548b7606d6ef747718301708b"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"4805a83003a92da83d1cef6711d18d413781b138fb80adb9eabe96140948854e","currentSha256":"b0288ba5d9d59b0860b27209eb538ccfab04f00173f9517ee06cae710811eccc"}),
  "sw.js": Object.freeze({"previousSha256":"3bcc5247ffc3e5b310029c48dfce24338f6c42eb1ceff6470e94cfb7834209ab","currentSha256":"e8954c245905ce7f7dc02e555d2d06485e05cf6c12c576a9f73e29f1835b64f6"})
});
export function reviewedBiblesContinuationPass21Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214,
    'Broken pass-20-to-bibles-pass-21 source chain: ');
}
export function verifyBiblesContinuationPass21_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 21 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214
// Exact successors of PASS21 @ 780e8df9. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS22_BASELINE_20261214 = '780e8df9415522a14d7917710eb7aa5dcf9be6f0';
export const BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"d69f32eb9f008c2f0055da4e2288e8715904bcc792e78d145cb7d1a3d6ea07e7","currentSha256":"ef18367fccfc5c8e1c6eaa1194cbfae8bd3542b0d5b37ddb47d206ecb59a8d32"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"10ec8666333fe5f30e1ed2fbce5ea62e5de3c98a2c0bede6690ca833aa72e1cb","currentSha256":"b1daa16b0fbeb12bfdbaf30dcb67a4e2f0eafc276fe1cfafecd99f1d18ad5acf"}),
  "docs/development/alien-earth-v12/BIBLE.md": Object.freeze({"previousSha256":"5b0d18215a3639e65e27cd2ef5631149afee73c9c0009e04dae744d680d00b29","currentSha256":"cbf6c1021b9d7e694389b7af6e5cc817351956f3769627d053a8f26a084baf83"}),
  "docs/development/alien-earth-v12/CONTINUATION.md": Object.freeze({"previousSha256":"38d1f2ae59d22113cf3b112ca21aeb0aa6f91ee86b7f56f706e8f9d6cc2a2ebb","currentSha256":"0110b053394d7f80aadd0ecbaa54a95b9caa68d4af1557c5998815fc8596b3b1"}),
  "docs/development/alien-earth-v12/README.md": Object.freeze({"previousSha256":"00d7ce7b26b4ff9f6f48f493f95bcbe2e195a905bc9c939a1ccee681107199a3","currentSha256":"7e18e17d30598491b4a9f6e2108c893fc35363ef928d17745c00657184fbe9f0"}),
  "docs/development/alien-earth-v12/inventory.json": Object.freeze({"previousSha256":"00efb76e08c252651002eb7708fd7e0b6935276c1739d8d3f61c08177b93b2b2","currentSha256":"8b61532518a9f3958d629fd6905acf83f68180bf97a2b712d31f196cfa4a25bd"}),
  "docs/development/alien-earth-v12/manifest.json": Object.freeze({"previousSha256":"3785d9321cc157a44d290f98e2d7f6e82afb5eb5686f4b79e1f9679a2be015ef","currentSha256":"8e80f7f46b88856a2f9ecf69a98ac9190a343750f646930804dd5ef24ec141c5"}),
  "docs/development/alien-earth-v12/references.md": Object.freeze({"previousSha256":"8d73b1e99acb388dd1ec6997ef9c3991879d650b2525eb9e8e6a66dbdcf49d66","currentSha256":"45ff4c68fa5a6036d4368156533fe808944c0183903a680b1ea453f2cf68f2f2"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"d1af2e3a070260d27e09d2cd85ec51f21dd3ec2e470118bde6e88375ea874f3b","currentSha256":"c1db3ee1817231095f89a8c81bca526c8755a5231bf3381542d7a9857f628e62"}),
  "modules/alien-earth/v12/src/alien-earth-guides-pass21.js": Object.freeze({"previousSha256":"f476ceb894f358a4c317a145fd8450e3910b5ec904307cb516012b0ad5dd12d6","currentSha256":"ae6e754ab4afe52e03df18d266baeb8fa051c05c79fd61fa4208c34595cb90c7"}),
  "modules/alien-earth/v12/src/alien-earth-raster-v12.js": Object.freeze({"previousSha256":"2006132e82ee9c52eeebf409c4ba0d41d3a7a1e5319793e0d99703dfbb5eb340","currentSha256":"9d52ef7ba14ace5c0337c0283c7fe75f7fa291a29caade8f9a9458ec6cc68b78"}),
  "modules/alien-earth/v12/src/alien-earth-renderer.js": Object.freeze({"previousSha256":"43291213fda514304bae24bc68b7bc474e523b1e7788db09be110c65fba73738","currentSha256":"95325e4f10b2ac9609bcca3a6c3bb72a978a503c1f3c2ee84992f2489de80db0"}),
  "package.json": Object.freeze({"previousSha256":"b69633f41362c9fc53a07a270e7066d5f8fbfec2b2b9a0156ed2fb4faf8657d1","currentSha256":"6e3d8e8e558c7b65058de2f9fe4acad4193a1859ad023975c9f1011614296b04"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"5523da1d428ac4075d0dad639337d8ea0f99794b1974cc9725654aaeef52ec30","currentSha256":"8d5cc2f1575630643a2d0c6e4b77944256d149d5a2fea6be5dc7a3f3c2a0953f"}),
  "scripts/completion-pass20.mjs": Object.freeze({"previousSha256":"24b88798a10359cd63afb2f2bfd843e50ad1681df3a65117738849cba472a7a1","currentSha256":"dc92a45d9a415c2dfa6455bcd55719d7f28863aa7690684688a79643fc1ebb57"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"673aed6737c0e1350a6ba7bcabfbd06dc9b8b701bfc0abaa82f4869b62048c49","currentSha256":"f72708ddc781f8490f2e37b3f062cf169645ce4bc0b1b7b2ccc285482f399d87"}),
  "scripts/public-alien-earth-dlc-admissions.mjs": Object.freeze({"previousSha256":"30b20f97fab52bccc2134c6e3238ae3a42bf103507c9666fb941951c4a106c46","currentSha256":"0be447575c18a9328de0435cdf4350b8f0f0a84c5f422130dd9810e0fd83c894"}),
  "scripts/verify-audio-lifecycle-v162.mjs": Object.freeze({"previousSha256":"9f430bfb09e7e237920c934363035c6d4140cb51cd6470f2e6b7ee9ae241eeac","currentSha256":"05bfdea7378a46289346cc38f40b58e9f11371bd2f438786be0a794ede753797"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"215a4b2884d9d0386b1bed80ea268e5ff3316b5167fd68b3cf4ff1f3b785f12b","currentSha256":"3e4ea0a48e9dee7fa20150a2093cfa7e44318d56d1eebb7aaba1e5590acf026c"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"d5a7c18bf6d139d091a206cd058efccad23f233835e49ffe8517d2c3427b210d","currentSha256":"2b865f768e230f30b40d5201c83cf015f8ed23fe8c29fae679c8ceec2b1fb2d0"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"17cdae0ab45cfb332ea05f944bc32897f306d9f9496c864be7650f8a62e5b9ca","currentSha256":"f1addb8300ff975801b44679f58331b3c6abffd0d3e8feaf9dd8ebd3a5670a70"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"105c8330ee1bcbf933867c15c3f2f46a5b2d9abbfbb99dc4008274732c6190b7","currentSha256":"afc956ef69d3be0c3bcb9370eec0c0743170604d86a9a08cf819b2aeb99d5aa6"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"c264ad194d200164e730ec27009fe0348a340ad73f5f9163c67da5cc74e1625d","currentSha256":"dfa43be89b5046e945da7ba4fdaa7d368871fafc87a574f11f483d7faabc0cc6"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"c57777e31a6ee64544a30d2f93831af2d725d42609bbc81a55c5cd54c304c3bd","currentSha256":"678260a65b92179a8dced64bdb4973b15c7087b69f0ca7883056aee8d4e99737"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"76836ef003f79848249464f92d6f341728290c541a83116f5d891503c50d20b5","currentSha256":"fc5ea7efff143de2d4ce523375100e6934fb49f75ec0e1ab879f6c2fbf691a2d"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"3a0f53907ce916c4b56bb0300fd1af3b2d05a7b54b688ab6b8e60d79c81d8618","currentSha256":"ccfeaf75b899f07efe660645a96bb6c1e4472d75d73211e253796e757d8dfc1c"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"2997057f165d1ccec3e19e6864e6e3d56c5cdbbff0846edeed721d8e79f5f0d4","currentSha256":"c614e1903a11c4afd4c6e2b01a98bd2197c63f58bbdb9f588aa1459c703b54aa"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"81e73a67db7d20719769670a4432f23d5948aec9fb2c7598c74234d0d2669d5f","currentSha256":"3bb0f70dd6981ba9dd66629289647db378726e36b0b0c181b723df0636888808"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"f3c6c2f00ee03d67aa90ef3e39257a803cce2d1e91689389c6cd852dfa8ed404","currentSha256":"4e34d5cc3382a1a2ab61e29e1b0777e39af9dcdcd62fe79f16c58548626e3cc2"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"4cf5dab50520e3a33203e5301fa1febb87c4b796be85cd27add938b2cb0a1bc6","currentSha256":"5ef0d7be398d1722511500d7044acc2d2d9a409179d96cd0f483b9c24dbe2a50"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"021e05e5ed1a2c57510dcea727162cd4b4feaf0d8fc591e1bad99d56cec56abd","currentSha256":"8ec9c6a9f4f67382b2ec4cdab03033216a03ce0ed697c44b883816e0bbe79448"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"63f4609477140215ad1893e4d85e88938b77dc179592a108ccbea930875ce2ea","currentSha256":"ad7bb1235badd2a2795f505acf207f49c923cd456fb04ffb39b61058d59657e6"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"8242c17cc36b384f53a18bc07c401adfcfec35ba2b5498052a30be1eb3bfa51b","currentSha256":"9b94aba605f0ac385c21c1c697df8bd83ba47a2606a5908f8bd4f42e6fcc9e0c"}),
  "scripts/verify-mer-creatures-pass21-20261214.mjs": Object.freeze({"previousSha256":"0d62dbad4f75586b2022da9661ddaca6edc4d3a4fc9e06f5f1cd6ae4f660a9fe","currentSha256":"025490080bb94a92e85034dff1688c44a7e9e4dc35f0f4c4c09899cdce227664"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"f027e9b19feec629512c375bce518f2da3e9c7bf4254bd1b0b652c7515d7e50f","currentSha256":"c927b9bb742a46efc89f5ea7288e85ead90b6da0e88237f26ce984636f24dafc"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"b0288ba5d9d59b0860b27209eb538ccfab04f00173f9517ee06cae710811eccc","currentSha256":"001f72cb031f573ad8ea0e98b4903fd6411882a489b9872e38ac93577ea13356"}),
  "src/audio.js": Object.freeze({"previousSha256":"8a0f5316640a0ceb082e09343fb907ddad075f57c0daaedb31eeb34027bfebf2","currentSha256":"d05229a70848568eeb5210c4624fce206199cd32d5977c61741baddc4e369f70"}),
  "sw.js": Object.freeze({"previousSha256":"e8954c245905ce7f7dc02e555d2d06485e05cf6c12c576a9f73e29f1835b64f6","currentSha256":"67db7952d1d5afd8abccf652b9b1ae63d0885dcb896bdedf17dafa3c37a9537e"})
});
export function reviewedBiblesContinuationPass22Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214,
    'Broken pass-21-to-bibles-pass-22 source chain: ');
}
export function verifyBiblesContinuationPass22_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 22 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214
// Exact successors of PASS22 @ 41a1f071. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS23_BASELINE_20261214 = '41a1f07184c3d79f42addbb9c81969a4e33b39ed';
export const BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"ef18367fccfc5c8e1c6eaa1194cbfae8bd3542b0d5b37ddb47d206ecb59a8d32","currentSha256":"d7bed2311cf8a27fd0041b5a8fbafb7015ec560e846be078369c1cc4541ba5b2"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"ee6a51b29f33a890e41214745a5e3c653297efdf67d72e9f581d5a1ba4ed1e88","currentSha256":"a7b75453a03cb0256d92cd6a8e09ef58997f927e366c58e0e601819e887acd07"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"4bda41a09d7b9486b2375a201c109492354265cb788d14db2441fac58de07027","currentSha256":"7e94048190db4e7c878279fdc1f39bbcb2463d1d7deec127a933894e1dd2f0a4"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"513b7ca7425d20d2eba67e2994e7346ccfcd0cd56a42ee2855bc9fbd8452e1de","currentSha256":"604564beb0af9fd73b8fa05c179fbe9133bd2c0437d308f08ef3f1e28c32be86"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"66d2e8a9164b56fbb11c4c47592bb75739c4001d8138078d1b9054c4531093cb","currentSha256":"d40c133954edca49d0afa97ad0992fe796f8259f03375c9e4d681ed585ec4d6f"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"f5e12a8b91479e63409f2f3829aed313cb6f56da0c6b0afe499cabc5ee26a0ab","currentSha256":"38bd9b782f1fa58138a36180ae5a38846adb10719427f5e2fcce39d1ad604a79"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"b1daa16b0fbeb12bfdbaf30dcb67a4e2f0eafc276fe1cfafecd99f1d18ad5acf","currentSha256":"adae5bb60b42bba228322e826e54609fff625bf39555e99345801bce1ad7be78"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"c784e066e59ac07804d3bebbcc172847e5ba5422129692e8d9633443a9503835","currentSha256":"49aa6610da70075f2d644cc6276a84a2b5c6a961ad35e8fa940c99ca849bbe7c"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"b02139ca39b4f70e32eb9df54b12ade04cb172e7d3a27436b52c26fe8c82921d","currentSha256":"55cc1965663470e8c5e69b99a7779c80d6f51f076aedfdae79700e6cc39c2996"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"c1db3ee1817231095f89a8c81bca526c8755a5231bf3381542d7a9857f628e62","currentSha256":"938af6cd7755e741e5798ad56c98f2cfa4325aeaf5e6b831c1a2bbd4f9938df1"}),
  "package.json": Object.freeze({"previousSha256":"6e3d8e8e558c7b65058de2f9fe4acad4193a1859ad023975c9f1011614296b04","currentSha256":"630db8c64f4f4275f311b5ee2af10178498e884bc33bce933a1a2c35aca1b3f1"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"8d5cc2f1575630643a2d0c6e4b77944256d149d5a2fea6be5dc7a3f3c2a0953f","currentSha256":"dd33f522a416d67fd95347f8e0e91d512a29ee0cd68998cb8563bf04301b185d"}),
  "scripts/completion-pass20.mjs": Object.freeze({"previousSha256":"dc92a45d9a415c2dfa6455bcd55719d7f28863aa7690684688a79643fc1ebb57","currentSha256":"9973322275358ca2ff8154686158271c921d5ae63e8818d2ece84c438de1b8b6"}),
  "scripts/completion-pass21.mjs": Object.freeze({"previousSha256":"94efaf9cf8eda95e55245ed08595abb43903104192f3efe4a9f547abc77358f7","currentSha256":"e2b8950bc729adb30584bc0a3cf312f94eed80b077c69881ef11944dd9259b54"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"f72708ddc781f8490f2e37b3f062cf169645ce4bc0b1b7b2ccc285482f399d87","currentSha256":"15b2304ba711e7089bc28d0f1a721ee33649d395f86de61106e35ead1adcd9e0"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"3e4ea0a48e9dee7fa20150a2093cfa7e44318d56d1eebb7aaba1e5590acf026c","currentSha256":"22e7c11774cb641df12ebfb91048b495421dca57d6811c2af95087e153412e13"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"2b865f768e230f30b40d5201c83cf015f8ed23fe8c29fae679c8ceec2b1fb2d0","currentSha256":"755349775a18999f5a77436520147c14f85f6f596c67ea0d873941ee8694e4d9"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"f1addb8300ff975801b44679f58331b3c6abffd0d3e8feaf9dd8ebd3a5670a70","currentSha256":"751d2bf3d616d54232dfe7fc6ddeb626bd5519b5e7b29f9b74aa80742590b8ad"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"afc956ef69d3be0c3bcb9370eec0c0743170604d86a9a08cf819b2aeb99d5aa6","currentSha256":"68fa2f957d8da160784f5f576f0eda7253b4baf3b5ecea524cf54991a29e929b"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"dfa43be89b5046e945da7ba4fdaa7d368871fafc87a574f11f483d7faabc0cc6","currentSha256":"b5f3a8220d0fc007ae34864fddeba5379165411edf5dd79077bd1f9d7f56215e"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"678260a65b92179a8dced64bdb4973b15c7087b69f0ca7883056aee8d4e99737","currentSha256":"12ca5d8e5b9107bf3ee94eb5896a8c4eef40a2cffff519fbec701a16f1257d26"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"fc5ea7efff143de2d4ce523375100e6934fb49f75ec0e1ab879f6c2fbf691a2d","currentSha256":"003d3d22e2724f816ecfec4c4745ace1e4c4162f779f82918871132571d3c62e"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"ccfeaf75b899f07efe660645a96bb6c1e4472d75d73211e253796e757d8dfc1c","currentSha256":"223254b00ab1e27da8f38e27c4d405e37a567fa6e19e3ff519c51780dee697ff"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"c614e1903a11c4afd4c6e2b01a98bd2197c63f58bbdb9f588aa1459c703b54aa","currentSha256":"664ef7c9e586f161a187b2d0958102be7487ce717fe8c23c7cf0537113a4ed7a"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"3bb0f70dd6981ba9dd66629289647db378726e36b0b0c181b723df0636888808","currentSha256":"53533c136905940f3ff95103edbfdd58613ad8ead7b90321bc79cd6677b8aa60"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"4e34d5cc3382a1a2ab61e29e1b0777e39af9dcdcd62fe79f16c58548626e3cc2","currentSha256":"385c8e8c9f2301f9082045ff988e4e084302808629efdc86907d7e8f682e48be"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"5ef0d7be398d1722511500d7044acc2d2d9a409179d96cd0f483b9c24dbe2a50","currentSha256":"06f1855ed679038510e18954a597f2be60fafd62f638429ff17f5ab4049716fa"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"8ec9c6a9f4f67382b2ec4cdab03033216a03ce0ed697c44b883816e0bbe79448","currentSha256":"71f120910ab03ce0fcdc8f9cadb39a3b83a12d1161c681ac12583139d60b4a70"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"946b7ba4adb2c8da162b193d00fa392f746b2fe66398dbfa479fdf56a26e269f","currentSha256":"09e11135066bf237bd5079a452c1e2f4619840c3ab425cd7df14ea0dd8633635"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"ad7bb1235badd2a2795f505acf207f49c923cd456fb04ffb39b61058d59657e6","currentSha256":"610a95527cb45458b0fbeb64d73bbc775d7a28ce8d9947dce10b586283de43da"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"9b94aba605f0ac385c21c1c697df8bd83ba47a2606a5908f8bd4f42e6fcc9e0c","currentSha256":"d3a22c9bbff43c3d5148e645fd76ceeb6d061c27b4066e79b3740db5c94f9981"}),
  "scripts/verify-mer-creatures-pass21-20261214.mjs": Object.freeze({"previousSha256":"025490080bb94a92e85034dff1688c44a7e9e4dc35f0f4c4c09899cdce227664","currentSha256":"50257d218b03eea6c11dcf7ee4e4d748a23b3d28d28bba9814700561b6d96388"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"c927b9bb742a46efc89f5ea7288e85ead90b6da0e88237f26ce984636f24dafc","currentSha256":"609a5b66e38c239ee549755c594628daa428fd6e7c3786bdb90a2bc6271687db"}),
  "scripts/verify-mer-portrait-pass22-20261214.mjs": Object.freeze({"previousSha256":"33eb56791e64d95597ef11fc52044cea1e860fbb67426ad654f3874af343ab53","currentSha256":"a095d0485d004542797e344e49996cd9a2d5cf369d8c433908b83d19fe7451f9"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"12cba196fb032ff0e10198380ef30130aa8a1ca548b7606d6ef747718301708b","currentSha256":"98a07e0e2ea4698d41642b29fa34e40801d726b2e0b447a9cc26e7137c8d1806"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"001f72cb031f573ad8ea0e98b4903fd6411882a489b9872e38ac93577ea13356","currentSha256":"8e9d9046b2a038e61c2ee31979fbc1d91495cb6d66935bad26e7381b0b2968c9"}),
  "sw.js": Object.freeze({"previousSha256":"67db7952d1d5afd8abccf652b9b1ae63d0885dcb896bdedf17dafa3c37a9537e","currentSha256":"c33e408695f1bc75e493a8da8ddde2310a0c49eb51c3771852374a1646fb36c7"})
});
export function reviewedBiblesContinuationPass23Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214,
    'Broken pass-22-to-bibles-pass-23 source chain: ');
}
export function verifyBiblesContinuationPass23_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 23 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_PASS23_QA_SUCCESSORS_20261214
// Tests only. The game and the published PASS23 measurements are unchanged.
export const BIBLES_PASS23_QA_BASELINE_20261214 = 'cd885f0a1feaddb8f667b93984dd1eb5f64d9d53';
export const BIBLES_PASS23_QA_SUCCESSORS_20261214 = Object.freeze({
  "scripts/i18n-tantalus-xeno-merge-v188.mjs": Object.freeze({"previousSha256":"52264f6c7caaed7c0f11ef7b6b2ad2fa5a954f0248fa4e46a879a9e73e579cef","currentSha256":"c7947dca095e26fb816bef2431e161a9d5b78c8c390eb79dc0323b9f70975943"}),
  "scripts/qa-campaign-convoy-history-v162.py": Object.freeze({"previousSha256":"4c7733592f7a9b152d6584e9c01caa5a088216e1ba975139bddfd819edb3285c","currentSha256":"f743443bcc8df90b7a04cd2591ed1fb66ad83049e567c0434c3e42eee9706a4c"}),
  "scripts/qa-campaign-convoy-v161.py": Object.freeze({"previousSha256":"670ee9b2bc7befc7de22088f87857ca4d04a8e84fee364a8e38f98d20c5b8619","currentSha256":"5f674703905c80f7d28184f010290374c9af2ab946c156985e9294c093e521a1"}),
  "scripts/qa-covenant-v011.py": Object.freeze({"previousSha256":"19b8a26f913e807e09331f42470b73a4ce91de460fe7f4a19079c1ced09b998c","currentSha256":"04603c783b1e01e0e7b5c12b80e5be2a8b318a6ee591ef20c63f79f74112ef17"}),
  "scripts/qa-fiorina-native-v114.mjs": Object.freeze({"previousSha256":"5bf5fb5c0dd04c72ef1e804f204a027fcfb25f2656a5d3ea973e338d06f58ead","currentSha256":"9d30f4fd5adf576fb8c84aa0b8525ecc7f1276398f7bd268055d6ac76cb57705"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"755349775a18999f5a77436520147c14f85f6f596c67ea0d873941ee8694e4d9","currentSha256":"b73a047116c4c730d7e175ed15ee440c206e7940ffadc217695d4c9df383a234"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"751d2bf3d616d54232dfe7fc6ddeb626bd5519b5e7b29f9b74aa80742590b8ad","currentSha256":"e076e23623188215bdae33f7acd6b8a804c40813ccad5211eafa59e3fa2eeb34"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"68fa2f957d8da160784f5f576f0eda7253b4baf3b5ecea524cf54991a29e929b","currentSha256":"27920d6796427ea8482209069e5f0dd116f02636a8bf73b921d0a2cb8619f9e5"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"b5f3a8220d0fc007ae34864fddeba5379165411edf5dd79077bd1f9d7f56215e","currentSha256":"1e41fbc53895e61773cafc0dd3e70426da1d55c2d7d91a32cd5fda11af0218e8"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"12ca5d8e5b9107bf3ee94eb5896a8c4eef40a2cffff519fbec701a16f1257d26","currentSha256":"8b20ddee8c3cae18079d6de04bab8ec8b05929c1a20ea29a2d7183af8a52c0af"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"003d3d22e2724f816ecfec4c4745ace1e4c4162f779f82918871132571d3c62e","currentSha256":"bd178c8e2efa7b8b915312785dea16599770666d96a973521d8525ef9f41b6d8"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"223254b00ab1e27da8f38e27c4d405e37a567fa6e19e3ff519c51780dee697ff","currentSha256":"72ce5030a2f87ba75725b8f0d766eb73212856b67857b71e8f463b7387a5c1f4"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"664ef7c9e586f161a187b2d0958102be7487ce717fe8c23c7cf0537113a4ed7a","currentSha256":"3ed001fdf9fe6025a82ea2ed8f37efa0c5b9a64b950e5aaaee438ba006b9153a"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"53533c136905940f3ff95103edbfdd58613ad8ead7b90321bc79cd6677b8aa60","currentSha256":"6ad7a0b2a5c3f91a2b288324ccac311a5785b5effd05d91694b9f230bad71780"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"385c8e8c9f2301f9082045ff988e4e084302808629efdc86907d7e8f682e48be","currentSha256":"e877fc218c64e2d6be0fcba6e672ef17a166e359f01f6344c90e6dfea7bbe360"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"06f1855ed679038510e18954a597f2be60fafd62f638429ff17f5ab4049716fa","currentSha256":"cb78a1dcace53067dda62ed05f562d63c7dce29121a08445d5a94f5c0cb174d6"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"71f120910ab03ce0fcdc8f9cadb39a3b83a12d1161c681ac12583139d60b4a70","currentSha256":"5e8ad2a0c40fab907d0a373be8e3241660b6a7cfd5b3dc82ff8513522bc85873"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"09e11135066bf237bd5079a452c1e2f4619840c3ab425cd7df14ea0dd8633635","currentSha256":"eb97661d2e3bac4f59433ec8e50b3a852b40233eecc3560bceda4c8538af6d84"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"f6786b76f495ee2e8ab75456b0e4aa90fa8de2e6e80ca6db7d44fda164d29e05","currentSha256":"af4c9c63fef6f7202f1ae25de68e8316dc44df51b522b0e8adc2f463f27b5add"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"610a95527cb45458b0fbeb64d73bbc775d7a28ce8d9947dce10b586283de43da","currentSha256":"22ee13cc646f59c50b16708e7f39db64e31591c9678ea4202979bb10b5fca1a5"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"d3a22c9bbff43c3d5148e645fd76ceeb6d061c27b4066e79b3740db5c94f9981","currentSha256":"ec87f7c24d8d1f89c903b4ad0788ef0e32f6d4b5b3e6422c3c2729114384fd74"})
});
export function reviewedBiblesPass23QADigest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_PASS23_QA_SUCCESSORS_20261214,
    'Broken PASS23 QA source chain: ');
}
export function verifyBiblesPass23QA_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_PASS23_QA_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed PASS23 QA source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_PASS23_QA_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_PASS23_QA_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214
// Exact successors of PASS23 (including QA) @ 305503ed. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS24_BASELINE_20261214 = '305503edb82039d5a943f4e13918205e30092c62';
export const BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"d7bed2311cf8a27fd0041b5a8fbafb7015ec560e846be078369c1cc4541ba5b2","currentSha256":"4503a4b92ce883bc2782cde1588296394604eb754c58e45885f3b937207b6046"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"a7b75453a03cb0256d92cd6a8e09ef58997f927e366c58e0e601819e887acd07","currentSha256":"4b3639b74cedfeef7dbd16419865023e54fb510443bfd0fee19cfff34f648d55"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"7e94048190db4e7c878279fdc1f39bbcb2463d1d7deec127a933894e1dd2f0a4","currentSha256":"c582ae340332aeeb19718c1e64870358735e4f49d538d16b366e7322b62ed8cb"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"604564beb0af9fd73b8fa05c179fbe9133bd2c0437d308f08ef3f1e28c32be86","currentSha256":"b6a68b04edc974185fbcb36d37c063d04b58a52638f7b35696af996103eb1529"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"d40c133954edca49d0afa97ad0992fe796f8259f03375c9e4d681ed585ec4d6f","currentSha256":"d25b2027ce1008ca977bb1755ca0ba731a23aa0534c94caafc9bd4bb533d600f"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"38bd9b782f1fa58138a36180ae5a38846adb10719427f5e2fcce39d1ad604a79","currentSha256":"4f21f46d62fb23138ef10925d238fba02926e7638e97e607f7da4aebe45cc12e"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"cddf6ce788a59ab204d4b58c2ed5676cd6d009df4218c7e2deaf3eab4d0780b4","currentSha256":"1d4d4b2382f7a0f0897fe970abf0a0b27fbbec7db5b155faf015fe69e00a35d5"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"5b65df7ada44a07400d8576ed758fc46b1bfe45e9256289ab45b74ed71bad5e6","currentSha256":"9675af2de3dd8e4062ec2aedca5f239544dff110584b136adff587e895dc4fcb"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"adae5bb60b42bba228322e826e54609fff625bf39555e99345801bce1ad7be78","currentSha256":"62bdf3814a985cd27980e7c23eb88e0da5c8d997960b3b06ed73584940179d51"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"49aa6610da70075f2d644cc6276a84a2b5c6a961ad35e8fa940c99ca849bbe7c","currentSha256":"80b564d8e673ea4ca21689e18e47159530ccebbc7d442d1d83fb6b40435f2cf2"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"55cc1965663470e8c5e69b99a7779c80d6f51f076aedfdae79700e6cc39c2996","currentSha256":"a919f1e585a0dcef81c4bf49edf90e75a560eaf5cfcd9269af442b59191d9cce"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"938af6cd7755e741e5798ad56c98f2cfa4325aeaf5e6b831c1a2bbd4f9938df1","currentSha256":"05b8ea1369bbf6e7840957c671001f7b15daaf9a3c13a01add63488863d2236d"}),
  "package.json": Object.freeze({"previousSha256":"630db8c64f4f4275f311b5ee2af10178498e884bc33bce933a1a2c35aca1b3f1","currentSha256":"59adc6dddab36a2982554924bb46cf54d06153ec28c665f4be2ff0ece6eee7c4"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"dd33f522a416d67fd95347f8e0e91d512a29ee0cd68998cb8563bf04301b185d","currentSha256":"976851c2913dda3fc7e2ddf8629740fa76d47bda2ef90e7bd522e6ccadf11341"}),
  "scripts/completion-pass20.mjs": Object.freeze({"previousSha256":"9973322275358ca2ff8154686158271c921d5ae63e8818d2ece84c438de1b8b6","currentSha256":"7b66fb6977ac319ab93789aaed9700f8c200dd3695b54aedcf24cdd04cfea40b"}),
  "scripts/completion-pass23.mjs": Object.freeze({"previousSha256":"6ef7f85a5fe8351fc42c5b5da625f0b558d1ec73289c880618289d3b18ce6255","currentSha256":"dcd5dcea177fb0552a698a02773a6e9fa060fef7de6ba7860d3c1e709d00635f"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"15b2304ba711e7089bc28d0f1a721ee33649d395f86de61106e35ead1adcd9e0","currentSha256":"cfd680cc295447a87d8b13abbd501b219ba47e8a86718771c22888f08aa470d1"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"22e7c11774cb641df12ebfb91048b495421dca57d6811c2af95087e153412e13","currentSha256":"ddf3f711010214663c0441583e8e30e001be627c9ee2761e7cce9a0e54a5ef48"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"b73a047116c4c730d7e175ed15ee440c206e7940ffadc217695d4c9df383a234","currentSha256":"40e47661bd865846bc9fa5dd489510bf44bca5bd675c55459af4ad3a8d8ea7a8"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"e076e23623188215bdae33f7acd6b8a804c40813ccad5211eafa59e3fa2eeb34","currentSha256":"b78cb0096cf56cf7ed371f6c58c68ce728d0144c51563b1436931cadad8076ba"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"27920d6796427ea8482209069e5f0dd116f02636a8bf73b921d0a2cb8619f9e5","currentSha256":"2c728cbb2ff5a79e7e16155cf3f4268a5f36dee428f8478d756af50bc69e50b8"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"1e41fbc53895e61773cafc0dd3e70426da1d55c2d7d91a32cd5fda11af0218e8","currentSha256":"d5ecc1d36d2e66b9c8e2bdae8505af214af0888e8fa4139c5633388a932f8698"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"8b20ddee8c3cae18079d6de04bab8ec8b05929c1a20ea29a2d7183af8a52c0af","currentSha256":"36825fc22490d33b452cdd12279acfe94e246e7b179c6fbabd08793f0f605215"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"bd178c8e2efa7b8b915312785dea16599770666d96a973521d8525ef9f41b6d8","currentSha256":"b72eb22df9d3954cc2a76a568aacd8f9988118d4db97105dca925ffa3cbe09b0"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"72ce5030a2f87ba75725b8f0d766eb73212856b67857b71e8f463b7387a5c1f4","currentSha256":"6a310684f4a6e3fc0f8e8f0ae9f5f7d6e9b9c7fbbe214b13a798531f7344ab57"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"3ed001fdf9fe6025a82ea2ed8f37efa0c5b9a64b950e5aaaee438ba006b9153a","currentSha256":"455a08c84290a76c606481779fd01372eeb9d70e0961dd4aa586bbb1d50ee9f6"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"6ad7a0b2a5c3f91a2b288324ccac311a5785b5effd05d91694b9f230bad71780","currentSha256":"fa5188593d40dc1f2d336309a21f97d5ee0b63a4d8ba45d2816f9119d789f68d"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"e877fc218c64e2d6be0fcba6e672ef17a166e359f01f6344c90e6dfea7bbe360","currentSha256":"ae94f784c7a826098286f887e9c4cc5035f2ffe8e5b2d07ee589527451ebb9e4"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"cb78a1dcace53067dda62ed05f562d63c7dce29121a08445d5a94f5c0cb174d6","currentSha256":"070ddccd6170bd7b0468f381e6667fbaecb08bbe208f2c83681e1dae05530152"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"5e8ad2a0c40fab907d0a373be8e3241660b6a7cfd5b3dc82ff8513522bc85873","currentSha256":"6d8e50b0a9e31653effd5ff23e6b8d3340a93a9c20c9177da01bac940b1a63ef"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"eb97661d2e3bac4f59433ec8e50b3a852b40233eecc3560bceda4c8538af6d84","currentSha256":"d86ad962ccbc6565093f8777ef2319bb05e007ce8ff6cf969b244ba761043ec8"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"af4c9c63fef6f7202f1ae25de68e8316dc44df51b522b0e8adc2f463f27b5add","currentSha256":"3e2d174e90cc120790b914ca4352737fdedd5d9bca006ed5c3bab42300c55213"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"22ee13cc646f59c50b16708e7f39db64e31591c9678ea4202979bb10b5fca1a5","currentSha256":"4b4779434954d9971455531ec85904bad08d0929c5cb8f696a9a36290ddba3a1"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"ec87f7c24d8d1f89c903b4ad0788ef0e32f6d4b5b3e6422c3c2729114384fd74","currentSha256":"24a4017a96cdfcdf8154da4659d016ad75071f5fe682c29f9d98afc44fbcf82d"}),
  "scripts/verify-completion-pass23.mjs": Object.freeze({"previousSha256":"cc2f443fe5d8b9dc529fdf94c4c336370e7afafc51a4c70de6882c9f6554a8e4","currentSha256":"e14eceb728a906d6c9b13f77999e18400158deba8f08bc4c6851ec996fb658a8"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"609a5b66e38c239ee549755c594628daa428fd6e7c3786bdb90a2bc6271687db","currentSha256":"ee7d0772a7ab389b6fc8c6cfb1fcc7e0fc12f069acd746c5bfd0fa244bfe3382"}),
  "scripts/verify-mer-edition-pass23-20261214.mjs": Object.freeze({"previousSha256":"4c980d3fb0b0a94d2fc1a9ded0d1c758d190f2ecf93046bfa835d0e145aeee2e","currentSha256":"abe7f900c990897fddd0bdd76650b1403ad3f25cdf6c54aafb7be1fa07fcad5c"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"98a07e0e2ea4698d41642b29fa34e40801d726b2e0b447a9cc26e7137c8d1806","currentSha256":"9fe7bd70ce795c3d23be075dfa7c90d3057fadb60cbb0b262c90a6222245b100"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"8e9d9046b2a038e61c2ee31979fbc1d91495cb6d66935bad26e7381b0b2968c9","currentSha256":"ffadd3d4e62949f8ebfda02d5c2bcb2f3e9e3777444a1d394d8a2b8d9ec60c62"}),
  "sw.js": Object.freeze({"previousSha256":"c33e408695f1bc75e493a8da8ddde2310a0c49eb51c3771852374a1646fb36c7","currentSha256":"d3396bd82051321607de82c8b89744de82603ec0a396f8a3fab0d5266ff19064"})
});
export function reviewedBiblesContinuationPass24Digest20261214(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214,
    'Broken pass-23-to-bibles-pass-24 source chain: ');
}
export function verifyBiblesContinuationPass24_20261214(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 24 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215
// Exact successors of PASS24 @ 6bf49e21. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS25_BASELINE_20261215 = '6bf49e217a431994c44e5ae1771ba79a31555b0c';
export const BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215 = Object.freeze({
  ".github/workflows/non-forge-regression-v163.yml": Object.freeze({"previousSha256":"932b9dec917a1cf6135bf9ea643a808e9f05cc12469957fe2ffd3b372698d871","currentSha256":"beec8c34e764b92c82155bed02044713d2f367d13bb407a78248548b76854973"}),
  "crew-v85.css": Object.freeze({"previousSha256":"0ffab9c4da9f3e6abb0cfa233d1374a0e89c3d965617fcb5d6b0410863379969","currentSha256":"8834ef694489096389f87d6a6379cea63160c249a73069c72dcb8565d3237aa0"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GALLERY.html": Object.freeze({"previousSha256":"2d2c4cf0a5ff6dd34f4cc2ed38f2a152aa366452ebe039235352baccacf8e3d3","currentSha256":"4d4bfb95e8156e5c3285c7c13533ab0d9080065909e8ddb85b64e3c7f40b2f75"}),
  "dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json": Object.freeze({"previousSha256":"840ec1e50c1f98b16351e22fa2436b5b4cc1cdbc92207875d2c5865f4126a3aa","currentSha256":"1c15c6edf92946d17db6dad030b2691d4f0327d84133b1c149a1734645eb9198"}),
  "dlc/fleuve-de-la-douleur/visual-v1/JOUER.html": Object.freeze({"previousSha256":"6bf5678e7cfa5ac3ef3cd3dfb19670ea682fea86960d084c22094e828c417b90","currentSha256":"a10f0aa59867602d242eb26e8541e3702c0dcb844793620d89425d73508a90c3"}),
  "dlc/fleuve-de-la-douleur/visual-v1/actors-props-png.js": Object.freeze({"previousSha256":"383aa54a37477042dc2cd804e9dd7a66c2a13d20cdc96ae862bf6c1b24ff9bd6","currentSha256":"8df9b5c925e3634a569c5622117d9ff4d196f63b827635038ccd6a0b06ca001e"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html": Object.freeze({"previousSha256":"134b72e139d7e63e435c76f1a5c60dbe9afc6e4bc94e4b2a77819523529c0376","currentSha256":"8f0d60a31aa293bd4d2e08f31170f38b7b3919cc8fe6bf63d31c17fe96c316f9"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json": Object.freeze({"previousSha256":"2cf1eb9871fa5174c1c2abf3ac2627705f97260d569a56538685457ce5ef0430","currentSha256":"fc611a53c3637310e9c9031ef4231f1df71eea52d6cb2181e6dbfef72f61631f"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.md": Object.freeze({"previousSha256":"c664b5208dea56051fdb22a1121ac312ca2f8a8dc81f4e60d8f88b6358a7dd82","currentSha256":"3e393f95b0f3f352302c09f2f7bd84199a1de47c2900f583f5fede35a5e6dafa"}),
  "dlc/fleuve-de-la-douleur/visual-v1/bible/README.md": Object.freeze({"previousSha256":"8124fa3cf11470659a6f52812df5c2df059c7245074dc48ec19ec7d86cac4d86","currentSha256":"eca6bf03e42b971ef92480c9811b7f7a148b7b1d6a93badfffc0c7d0207ff548"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-loader.js": Object.freeze({"previousSha256":"6c4c7893e61044f8e16bcb4314fc70cc2068fb3411d44b769bbe02a50090aab6","currentSha256":"8191c5d8b0e6138877b8dc9c78cb816ba1ecc2d3f7758cb4d3b35aff48025a3c"}),
  "dlc/fleuve-de-la-douleur/visual-v1/sprite-manifest.json": Object.freeze({"previousSha256":"6e87a9528fc54ffa3ab326ad570d0808839b015dae9e734cf084766505a6452b","currentSha256":"d18e13b98b14cbff73aca9a8bfdc34c6acd97b4ff3280d29dbbb10f833726e90"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"05b8ea1369bbf6e7840957c671001f7b15daaf9a3c13a01add63488863d2236d","currentSha256":"2e53c757f585c57e41f1bde9570e629e6ee5eae7a1109eece2399f0ae1b94e9a"}),
  "package.json": Object.freeze({"previousSha256":"59adc6dddab36a2982554924bb46cf54d06153ec28c665f4be2ff0ece6eee7c4","currentSha256":"8a8d11f5cb947b58cd04463219ab361f2b1cbf3704603219b44e3c8607baf413"}),
  "scripts/build-river-of-pain-bible.mjs": Object.freeze({"previousSha256":"680cc20eb46a25e14b9ff0f811c2c0fc5bc032b7c78433fcebcc1fda4fc54a33","currentSha256":"e4a23be9c6842051ef0b28399b7a5457c9413f0160d1ffa229987a64a0b43f0a"}),
  "scripts/ci-workflow-fixtures-pass5.mjs": Object.freeze({"previousSha256":"fa06ccc34cacde49111d4385d9ba1aa6f1da0e9a27e2f509c06c34168163688a","currentSha256":"f07d550d69391ff16084219ca5077ebdc678bed654e074059221470102b9b427"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"976851c2913dda3fc7e2ddf8629740fa76d47bda2ef90e7bd522e6ccadf11341","currentSha256":"3ee4d4c353fef4e53620fc2fc4c912634c497add11bbc51a4c337d63f70c0b01"}),
  "scripts/completion-pass21.mjs": Object.freeze({"previousSha256":"e2b8950bc729adb30584bc0a3cf312f94eed80b077c69881ef11944dd9259b54","currentSha256":"11097922a4f83fda34d4b1536d3473ff22611c4d46528e2e604c53398066296d"}),
  "scripts/qa-npc-circulation-v158.py": Object.freeze({"previousSha256":"7df952ac7aefe75599350617543ae26d7fc28625d1429a3becb87b6c0fc62811","currentSha256":"5738491ed71c7154b69e0117308e1613a4cebda316fd3d181041828f7a2cf6ad"}),
  "scripts/qa-xeno-trials-capture-reception-v158.py": Object.freeze({"previousSha256":"f47b417a854daebe80b76654dd4e4aee803e106ea5923f32257f3b938e24d4e1","currentSha256":"83cf8ed6f45423ae9ee1910b644f9c6091b5f3cf7932febc73bc453b96a863c7"}),
  "scripts/qa-xeno-trials-restraint-v156.py": Object.freeze({"previousSha256":"a954261d7bca5fd15a51c87b163c4dbdc3fc6233538fe65ee1f004343db7dd0d","currentSha256":"2e23eb3cc322fa7226a13bfceb03f9328a1a7607bb8276e4c692bae1262368bd"}),
  "scripts/river-of-pain-manifest.json": Object.freeze({"previousSha256":"7b9cf9e22ea0e1a1ba66b4a9b530e82ef6ba87a66643afaacffad97f3fe7b08c","currentSha256":"dea881451ef7b2b9e522dd8a70ea5d91d9993b06d6e3cd2a9bae414dcf6f3673"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"ddf3f711010214663c0441583e8e30e001be627c9ee2761e7cce9a0e54a5ef48","currentSha256":"971516660dea9e1e247f9c639eefe5b3a3a450b740418f7c61e13ac80b0dde58"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"40e47661bd865846bc9fa5dd489510bf44bca5bd675c55459af4ad3a8d8ea7a8","currentSha256":"b63cabcc6cf4464c5bcc7463940069b38964e5988ad917340857504585f9361e"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"b78cb0096cf56cf7ed371f6c58c68ce728d0144c51563b1436931cadad8076ba","currentSha256":"79495c392eccb4d866ca085fb073c0caf1ef8413cf16c31ef08ebdf72de0bafa"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"2c728cbb2ff5a79e7e16155cf3f4268a5f36dee428f8478d756af50bc69e50b8","currentSha256":"73324e61951c7bb12c969a4680a98fadef7fb8645d1d0811fd5c45e6bdaaa1cd"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"d5ecc1d36d2e66b9c8e2bdae8505af214af0888e8fa4139c5633388a932f8698","currentSha256":"5af4a6b41ee183d754fb15829832ce2079acde9cb57e0a9607494b08f07efde1"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"36825fc22490d33b452cdd12279acfe94e246e7b179c6fbabd08793f0f605215","currentSha256":"5c5aa26a1e93e0126dde7ff677ac7ad5a6db798d16e0b6c528210442752768c3"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"b72eb22df9d3954cc2a76a568aacd8f9988118d4db97105dca925ffa3cbe09b0","currentSha256":"62a8310bf40613035d7abf2485c65d80d82c10f906c25796b08affa7f0e1d1d4"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"6a310684f4a6e3fc0f8e8f0ae9f5f7d6e9b9c7fbbe214b13a798531f7344ab57","currentSha256":"8056d5e1819fc198793f01f0635381db94e3babf474beacccfa2b1ac7906b772"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"455a08c84290a76c606481779fd01372eeb9d70e0961dd4aa586bbb1d50ee9f6","currentSha256":"13cc71f151d13aa1cc4a938d9abb0cb9dce858f66aa48c3f1d021f9b94097dc9"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"fa5188593d40dc1f2d336309a21f97d5ee0b63a4d8ba45d2816f9119d789f68d","currentSha256":"13b0d4eeee0809c2f67bd324c8b90609f905570f38893c0fe13c258d68375fa9"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"ae94f784c7a826098286f887e9c4cc5035f2ffe8e5b2d07ee589527451ebb9e4","currentSha256":"10318c22c40c40575a40d7991cd2ffeb822eb185c75ec90e932fbdabed20d600"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"070ddccd6170bd7b0468f381e6667fbaecb08bbe208f2c83681e1dae05530152","currentSha256":"cf5450ce694148ad7bb592d8e705aa4eaf5334078c3444d89325dd69fa845ad0"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"6d8e50b0a9e31653effd5ff23e6b8d3340a93a9c20c9177da01bac940b1a63ef","currentSha256":"df898d5467df2917471620c007aeb2485b1c4952389d775f9e2f03d878b7cd2a"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"d86ad962ccbc6565093f8777ef2319bb05e007ce8ff6cf969b244ba761043ec8","currentSha256":"800f3a26e5591e0784e9da96266ec05d80b0980be71a5767cca6050e2e2a6e20"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"3e2d174e90cc120790b914ca4352737fdedd5d9bca006ed5c3bab42300c55213","currentSha256":"a4d7731e94b7de6d63811bc3b0833bcd4cab3b26ab218b0982ee7d7e71c9ebe9"}),
  "scripts/verify-bibles-continuation-pass24-20261214.mjs": Object.freeze({"previousSha256":"752f3ef96f0545c167c62b3cfee6141515c973b56a31bd6eda838ee1f3dd5b8a","currentSha256":"206ebe3136917dfdfed76c5351800d5d2ea849606a56d363d53ed7f1d724d757"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"4b4779434954d9971455531ec85904bad08d0929c5cb8f696a9a36290ddba3a1","currentSha256":"3d201d1518f13587dee16cb53d94b67663eef1edc07b3bbde8ccbdc76a032880"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"24a4017a96cdfcdf8154da4659d016ad75071f5fe682c29f9d98afc44fbcf82d","currentSha256":"300b8f1b53a26aeef7b9e1c135d1010b83928f8740b5c971c93d5861e8fe354c"}),
  "scripts/verify-native-qa-resources-v187.mjs": Object.freeze({"previousSha256":"3d548693c1256d6768186d6f578fba9e8c2fac78211184dda9743b2216217aa9","currentSha256":"5786848706d07cf469876865780c3b00e298dc270a07e05f9a16202367ad1d80"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"ffadd3d4e62949f8ebfda02d5c2bcb2f3e9e3777444a1d394d8a2b8d9ec60c62","currentSha256":"152d0f9a204ffdf861c4168c7e738d04b5777ee199a9afcdc72548d212bf48bd"}),
  "scripts/verify-reload-ci-parallel-pass5.mjs": Object.freeze({"previousSha256":"c3e79c5531a5a984addc52ea2d6d6623bef1ca82c00de643ef2eb8b20fe02e7f","currentSha256":"c07f1a49ba45d4dbd56c4ef07dd021d7f399af0dc599cef196d62d1a8c9dd8d9"}),
  "scripts/verify-river-of-pain-integration.mjs": Object.freeze({"previousSha256":"baa5ef7de700599cac74f3f637b4ca719273b7bcc277db4f2c83a888287dde96","currentSha256":"eadd187be64bb9542b51611a394ce23b7a1f50d48784df9ba8102e8a76442de7"}),
  "scripts/verify-river-of-pain-sprites.mjs": Object.freeze({"previousSha256":"4671d2218968814a6ecc119e4c36c958bef9e849dd77916eb179eaacb5967ead","currentSha256":"09e208869e00aab068a82fe0016dcdb6a25d1f30557dd4ef7740123362f07408"}),
  "scripts/verify-xeno-trials-capture-v163.mjs": Object.freeze({"previousSha256":"728bd4c20a529ff4253dff432523368d6d301bf082377e4cfe5c6c303ca4cb0a","currentSha256":"5aad02eba7aa25240dcf5c4ec7aabf489e776ec48adc219baa0da513e8e61f4c"}),
  "src/costume-ui-v119.js": Object.freeze({"previousSha256":"861518e8053bf0ee0884fa801e580933c744ac3f19443a2eeab1c184b64cdcc9","currentSha256":"197a77019a7e383b5f6add71b9d52f3465e0917434b27ec0ef88bf7ea2f8754e"}),
  "src/player-appearance-preview-v126.js": Object.freeze({"previousSha256":"789be2568ff3221b73a9d2f7fbf4b540a216a91b5f8f34e31db1d641e51d36db","currentSha256":"d380f815abc51fd6ee2b64e02d32d47a5146efcc8028b7e49dbd14815a1bbff9"}),
  "src/player-ensembles-pass20.js": Object.freeze({"previousSha256":"d3af7b1bf98d613615fe88530187c10b9daa012ac4792ed601b75d563dcf62bc","currentSha256":"14d87f0f12930c7aa6dd6c0356bb3ab04f3b2aff5f3a1e4fa58796c50fcb0d17"}),
  "src/xeno-trials-runtime-v96.js": Object.freeze({"previousSha256":"1eb161a16877c22414cd391811998ee6b3f5021a4df49cda9b214744d2a904a1","currentSha256":"e0b13d3728aff57b0594124e3ad7eb7ac9f49f9e35e43572f7352b74f4aff6cb"}),
  "sw.js": Object.freeze({"previousSha256":"d3396bd82051321607de82c8b89744de82603ec0a396f8a3fab0d5266ff19064","currentSha256":"9874a5cc3c093929c4ad186ac98a63365aaa2f51a1353be7f5c5a349c7579dd4"})
});
export function reviewedBiblesContinuationPass25Digest20261215(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215,
    'Broken pass-24-to-bibles-pass-25 source chain: ');
}
export function verifyBiblesContinuationPass25_20261215(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 25 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215
// Exact successors of PASS25 @ 0d37f37f. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS26_BASELINE_20261215 = '0d37f37fe72997dc2fb9bad21cce218146956715';
export const BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"4503a4b92ce883bc2782cde1588296394604eb754c58e45885f3b937207b6046","currentSha256":"a18db469a934300980d5e71f3b26baa8c37ae3dec5364f49b72472b78e5a9792"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"4b3639b74cedfeef7dbd16419865023e54fb510443bfd0fee19cfff34f648d55","currentSha256":"99bae3ff0746ee83b367d6722e39d0d2d93637501585fd2e93531968f14801db"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"c582ae340332aeeb19718c1e64870358735e4f49d538d16b366e7322b62ed8cb","currentSha256":"847e8bd81d377979b12159591d9220fff99f0480d5ffa72f99b53e07715560b8"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"b6a68b04edc974185fbcb36d37c063d04b58a52638f7b35696af996103eb1529","currentSha256":"da803a6020dc98ea44d26a783087fbded7ee0aad72c8fb21676ffafb0a6bd431"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"d25b2027ce1008ca977bb1755ca0ba731a23aa0534c94caafc9bd4bb533d600f","currentSha256":"abf3e76247c3550b0f011a1da95277b2a97337b7a473ffe9aa20f921f6449a2a"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"1d4d4b2382f7a0f0897fe970abf0a0b27fbbec7db5b155faf015fe69e00a35d5","currentSha256":"62602f5240b3809889fef7a5aeebbd7df96abda9e9e51121d90c0659fc2a41d6"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"9675af2de3dd8e4062ec2aedca5f239544dff110584b136adff587e895dc4fcb","currentSha256":"d7783977367646d0b7938e376b6d7f0bcfd2e689e89e706a7be4b7dbbea2959b"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"62bdf3814a985cd27980e7c23eb88e0da5c8d997960b3b06ed73584940179d51","currentSha256":"3bdc80d5ce47341765d6dd03f1e2b14cabde7702da558ffe7ddcb8a9582d2593"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"80b564d8e673ea4ca21689e18e47159530ccebbc7d442d1d83fb6b40435f2cf2","currentSha256":"ec43c9ffb8c88df381728f679d0bcbabe47cc508f5d369372618bfa52437fdad"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"a919f1e585a0dcef81c4bf49edf90e75a560eaf5cfcd9269af442b59191d9cce","currentSha256":"5e0c92d8bd827e603179244b11416c0f3734f9205f5c5ed06af7617b7b2969b0"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"2e53c757f585c57e41f1bde9570e629e6ee5eae7a1109eece2399f0ae1b94e9a","currentSha256":"817c267148d6e49e15a566b2ab8791b8810b9b06af203781a5ab8534e708f4a8"}),
  "package.json": Object.freeze({"previousSha256":"8a8d11f5cb947b58cd04463219ab361f2b1cbf3704603219b44e3c8607baf413","currentSha256":"70260ff6ad60ac1ebf7f37381a0aaaeeafa855a26cdd883120322670b62b86f4"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"3ee4d4c353fef4e53620fc2fc4c912634c497add11bbc51a4c337d63f70c0b01","currentSha256":"c1d55d47f5c66204b8ea00b2003c1a67952e104033b72c02676a19f7234ed988"}),
  "scripts/completion-pass24.mjs": Object.freeze({"previousSha256":"3a3894f2ab414d74d82982a5b8c85e75019678b90b789583beccf6b09d5073ef","currentSha256":"df646b03d21727b3ce93e41a9f09998352c68e50841826a0c19060932bbdcfa8"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"cfd680cc295447a87d8b13abbd501b219ba47e8a86718771c22888f08aa470d1","currentSha256":"31a3a68a8be9d0b01a26069ebd54c7a1d7d221a1a73d76205d33af790a018a21"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"971516660dea9e1e247f9c639eefe5b3a3a450b740418f7c61e13ac80b0dde58","currentSha256":"4c829b48f879d5c69ada219da8f94ada94f6bf5ec9b5465880aba12018c201de"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"b63cabcc6cf4464c5bcc7463940069b38964e5988ad917340857504585f9361e","currentSha256":"0bddf33e97c9a0cc00a0340e977821ea5169994f1229f07884b6398c08cac050"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"79495c392eccb4d866ca085fb073c0caf1ef8413cf16c31ef08ebdf72de0bafa","currentSha256":"fa1fa5e289ba7145b4bddd3f3e94a0d104f611375f02cbaea1aa728c265518e1"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"73324e61951c7bb12c969a4680a98fadef7fb8645d1d0811fd5c45e6bdaaa1cd","currentSha256":"52619e5e9810ceb94ff236cc73f86b0c53047d529178516bd68819f21967213b"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"5af4a6b41ee183d754fb15829832ce2079acde9cb57e0a9607494b08f07efde1","currentSha256":"d335373d65998facc98eb8a371c2db1d7ee498564faf81a1b539d92bca4c81ad"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"5c5aa26a1e93e0126dde7ff677ac7ad5a6db798d16e0b6c528210442752768c3","currentSha256":"a2bb52aecb92ab77160522f07f5fb859c69b7ba63ff9a121cc025a9dabed336f"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"62a8310bf40613035d7abf2485c65d80d82c10f906c25796b08affa7f0e1d1d4","currentSha256":"d49c6d1a3c7a52a7babbd3acfbcfbc7916cad2dc38a5d9c0e954b5e7e0a899e0"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"8056d5e1819fc198793f01f0635381db94e3babf474beacccfa2b1ac7906b772","currentSha256":"ba90c8b8ef789a92ce512eb6d9610baea01951a5766652202a9c90d85884de2f"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"13cc71f151d13aa1cc4a938d9abb0cb9dce858f66aa48c3f1d021f9b94097dc9","currentSha256":"86b4c70d19c3dca09ec31d4307f623d8f561d678a1e7ae598e707c71f7f688d4"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"13b0d4eeee0809c2f67bd324c8b90609f905570f38893c0fe13c258d68375fa9","currentSha256":"e9b1cf513398ab174a31222ce36213140948648b6a2de84bf60f4aa93a985aed"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"10318c22c40c40575a40d7991cd2ffeb822eb185c75ec90e932fbdabed20d600","currentSha256":"aafb7b3fcd181cbb2bcaf8ad844111881a59dec3ec4f95b84f00d31d9ea83db9"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"cf5450ce694148ad7bb592d8e705aa4eaf5334078c3444d89325dd69fa845ad0","currentSha256":"65e446faeec96d8498c48cd2306aedc9ef9ee32bac943cc475157cd522520561"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"df898d5467df2917471620c007aeb2485b1c4952389d775f9e2f03d878b7cd2a","currentSha256":"e306efc7af5ac8724d3460cf884ece91fb64bb86b284518f37ea7b98fec4ba4f"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"800f3a26e5591e0784e9da96266ec05d80b0980be71a5767cca6050e2e2a6e20","currentSha256":"a121934eb84b376e15379f5d4fa50dd3aaede99dc17f3014419383cee33f5e55"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"a4d7731e94b7de6d63811bc3b0833bcd4cab3b26ab218b0982ee7d7e71c9ebe9","currentSha256":"4111aa32dc2308cdfa5efd42b7b948eee53f8d8edf8de0c40bf410f7ff1604b7"}),
  "scripts/verify-bibles-continuation-pass24-20261214.mjs": Object.freeze({"previousSha256":"206ebe3136917dfdfed76c5351800d5d2ea849606a56d363d53ed7f1d724d757","currentSha256":"04d1fd2a4d91a7e29c2dd113a762f9c83bec0f64553bc157a8dd70e008435b91"}),
  "scripts/verify-bibles-continuation-pass25-20261215.mjs": Object.freeze({"previousSha256":"3ef7cb8264d3a54f05f47b2fe0e9a012597bbc1abff208bca8a20de88c60858a","currentSha256":"5dfdc8790d364dde5c62b2693176998e053b9f5e162121c7d33775cd4766ebbd"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"3d201d1518f13587dee16cb53d94b67663eef1edc07b3bbde8ccbdc76a032880","currentSha256":"20e1c73b4fc1c4dd293279ee656b4e02c61f9691df91a158b8f53e069da9f968"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"300b8f1b53a26aeef7b9e1c135d1010b83928f8740b5c971c93d5861e8fe354c","currentSha256":"35a5eb3b54c62d7c374101f22767b731fbd196a708da804aed95cba905f2dc0d"}),
  "scripts/verify-completion-pass24.mjs": Object.freeze({"previousSha256":"a2927faf5674fa1e47e7c20e4874241e5890b47a416157a7739f22004a8acddf","currentSha256":"afd659976e6dc3d44e3d6bcfe0f7d5ca57ecfc832fef72a158c914e8e4653b0b"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"ee7d0772a7ab389b6fc8c6cfb1fcc7e0fc12f069acd746c5bfd0fa244bfe3382","currentSha256":"064a370f14e1a9e11cefa93f46a4a789c7e1109e534cb7f2ae931cb02be27788"}),
  "scripts/verify-mer-edition-pass23-20261214.mjs": Object.freeze({"previousSha256":"abe7f900c990897fddd0bdd76650b1403ad3f25cdf6c54aafb7be1fa07fcad5c","currentSha256":"c6a2c62995d3db2b7f00e3c0c05df9f5a97ef79a6a9918842d0a6780a95cc88a"}),
  "scripts/verify-mer-edition-pass24-20261214.mjs": Object.freeze({"previousSha256":"3a52ac7fccd2dc3fbbc81eae797a6d9370dff280b249ef88e849bd2ac4b92dc3","currentSha256":"c7809738165c59f142e0af6c8cda59fb44d3f0771fc8279955c9adca27203d4b"}),
  "scripts/verify-mer-gallery-pass24.mjs": Object.freeze({"previousSha256":"4da5f566bcb2be88e6ed75d2ea9d7838bac564e1b1b63407bb00764d51a81c35","currentSha256":"56618223984f358a26c41560ca3a2f75672017194209dc8d11c41953a208a7e5"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"9fe7bd70ce795c3d23be075dfa7c90d3057fadb60cbb0b262c90a6222245b100","currentSha256":"0530dff286ed954350204562bb481851ceb622049fe9d448087e1eef468bbe79"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"152d0f9a204ffdf861c4168c7e738d04b5777ee199a9afcdc72548d212bf48bd","currentSha256":"1a031362eaf36207f5b3996d4cd803c6f993297347fa791828f49c91e148584a"}),
  "sw.js": Object.freeze({"previousSha256":"9874a5cc3c093929c4ad186ac98a63365aaa2f51a1353be7f5c5a349c7579dd4","currentSha256":"ebf887a417bba74264650c2fcca914fc830f94e13bfb8e59ee6c5b0d59257532"})
});
export function reviewedBiblesContinuationPass26Digest20261215(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215,
    'Broken pass-25-to-bibles-pass-26 source chain: ');
}
export function verifyBiblesContinuationPass26_20261215(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 26 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215
// Exact successors of PASS26 @ f00403fb. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS27_BASELINE_20261215 = 'f00403fbb2a1fa42fbca68bd60bc02da033062d9';
export const BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"a18db469a934300980d5e71f3b26baa8c37ae3dec5364f49b72472b78e5a9792","currentSha256":"ad1013e2a39c0443c4e5bfdddc6b66a058d17e37dbaf7231273f82373ebb8ee4"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"99bae3ff0746ee83b367d6722e39d0d2d93637501585fd2e93531968f14801db","currentSha256":"60a54b9cc4de34195207a1f56d8a90f435cfae3fcab4ac2a2f79c07f68c475ee"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"847e8bd81d377979b12159591d9220fff99f0480d5ffa72f99b53e07715560b8","currentSha256":"6caa0db981c62a007483fd7041dc9ff118c18cb89c2f8bd5fbce812f88444b6b"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"da803a6020dc98ea44d26a783087fbded7ee0aad72c8fb21676ffafb0a6bd431","currentSha256":"448589c5d8b297d47ca204c20145738794ed2ddaebea483f6e1a4819d5ca9b4c"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"abf3e76247c3550b0f011a1da95277b2a97337b7a473ffe9aa20f921f6449a2a","currentSha256":"9caa0d633244e5f12cad411973a5b7acb753e940aaa242eb62920a78f5a4c35d"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"4f21f46d62fb23138ef10925d238fba02926e7638e97e607f7da4aebe45cc12e","currentSha256":"476991af2b853c9a617c08d51c47a26f9e81cac287b684b5fd364f33b690b980"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"d7783977367646d0b7938e376b6d7f0bcfd2e689e89e706a7be4b7dbbea2959b","currentSha256":"e27250f5edcb1c18a51936b0245da71b892b3b3204b42862e0e99cc091f11852"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"3bdc80d5ce47341765d6dd03f1e2b14cabde7702da558ffe7ddcb8a9582d2593","currentSha256":"21b19caa1db1296eb0354b042a437c5289e1fcc1533796b73c4088d1dfa7c46f"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"ec43c9ffb8c88df381728f679d0bcbabe47cc508f5d369372618bfa52437fdad","currentSha256":"038d44d52022f9701cec4c383b88dbbcb9ea50ddc81e3da817d8cf4dc883915e"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"5e0c92d8bd827e603179244b11416c0f3734f9205f5c5ed06af7617b7b2969b0","currentSha256":"96b6f46b749597364f9e05b678f4a9b6ec7552fa7ca1d9007fd247a37c86343a"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"817c267148d6e49e15a566b2ab8791b8810b9b06af203781a5ab8534e708f4a8","currentSha256":"e1ca662da37303b1c921efcfe918d5467ab654574eefcce5d2575c98532443fa"}),
  "package.json": Object.freeze({"previousSha256":"70260ff6ad60ac1ebf7f37381a0aaaeeafa855a26cdd883120322670b62b86f4","currentSha256":"086f31efb8f910f456b0a9981773a6b4a8aff1d307162615494b1aaecf3cc604"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"c1d55d47f5c66204b8ea00b2003c1a67952e104033b72c02676a19f7234ed988","currentSha256":"c3888ae3b493893fc358b104b8385398b01238e9c80cc7750a1685edc11a6233"}),
  "scripts/completion-pass26.mjs": Object.freeze({"previousSha256":"7cdf97ee6f621e33b93b89a15b6d0cead8dc45a6147a979ff493a6b198503fd6","currentSha256":"f08b4c215134450b1e361540ce5eb9c50fb24a816265dd102715ed31075fbdb3"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"31a3a68a8be9d0b01a26069ebd54c7a1d7d221a1a73d76205d33af790a018a21","currentSha256":"18b7327165fa622d980782320611d07d3c0c679bb2aa18c70eea64f3b143ddfb"}),
  "scripts/qa-mer-galerie-pass26.py": Object.freeze({"previousSha256":"69c43922b1bb71140fac77d7dfd8ceaf4ca172176012afb72c05e190e6c3ecdc","currentSha256":"4f114e98022de2e5f0b7581996b6a001e75dd3e6e38b87b7b532609437916321"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"4c829b48f879d5c69ada219da8f94ada94f6bf5ec9b5465880aba12018c201de","currentSha256":"66bc656b5be330b715e1b419e07cc23f66797ae1dfd3830dc445bfbe4cc2b685"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"0bddf33e97c9a0cc00a0340e977821ea5169994f1229f07884b6398c08cac050","currentSha256":"4c3c8856629a5b6459483035ad4c5a91e73b4756743bb445e576c46b82086ccb"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"fa1fa5e289ba7145b4bddd3f3e94a0d104f611375f02cbaea1aa728c265518e1","currentSha256":"242b44ff24e910ce38ee47d092502b5ac7f0688fa71f579ef15f31adf95ec904"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"52619e5e9810ceb94ff236cc73f86b0c53047d529178516bd68819f21967213b","currentSha256":"b9c2a00bfa4504fa1960e0534c4d1928672a3a646d217bf7bd5a241211d3b09c"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"d335373d65998facc98eb8a371c2db1d7ee498564faf81a1b539d92bca4c81ad","currentSha256":"2400b365b00132cc8b9899b709c6bfe251a6b49fa7690bbc3bcd289a101db2a8"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"a2bb52aecb92ab77160522f07f5fb859c69b7ba63ff9a121cc025a9dabed336f","currentSha256":"589d331b8086d29e4a5ada2ec3cd0347a0fce8f6aa02e7f56cbb4bc1d3ac36dd"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"d49c6d1a3c7a52a7babbd3acfbcfbc7916cad2dc38a5d9c0e954b5e7e0a899e0","currentSha256":"495554cbd75d7611929db207ee88cb036fe8e6b4c60d7fffadd081b4fdc50489"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"ba90c8b8ef789a92ce512eb6d9610baea01951a5766652202a9c90d85884de2f","currentSha256":"9c843f1361166c096a98dff18b6f02f0ba1647f9ac122b417c2ca3647d154c9d"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"86b4c70d19c3dca09ec31d4307f623d8f561d678a1e7ae598e707c71f7f688d4","currentSha256":"91ff7b81a20cb9ca73c1768d4ec800f821f5f4a2ffbf937a080b2e086b84b982"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"e9b1cf513398ab174a31222ce36213140948648b6a2de84bf60f4aa93a985aed","currentSha256":"9dc4b7628448c83b0d8fe441b8e2dd7b2a0a74de25f0317388f33f5cb6e17e58"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"aafb7b3fcd181cbb2bcaf8ad844111881a59dec3ec4f95b84f00d31d9ea83db9","currentSha256":"8c8f148cc9426c377cb26f48fd83462e5a161e679acf7c2b2c33c87c0eb4a8e0"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"65e446faeec96d8498c48cd2306aedc9ef9ee32bac943cc475157cd522520561","currentSha256":"5e0317a5f3ad53d1160507007815f9b7211a7b2e2d2dbed2a214027435d9f36e"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"e306efc7af5ac8724d3460cf884ece91fb64bb86b284518f37ea7b98fec4ba4f","currentSha256":"72f5e08c5907ddcdae1716ba96cffdb7133f7ca2d762b2cd7ea1f13b561e9704"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"a121934eb84b376e15379f5d4fa50dd3aaede99dc17f3014419383cee33f5e55","currentSha256":"cff0f1235fbe7500f7164f11b6c7003ba29f09597c29c72e429b2194312957b9"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"4111aa32dc2308cdfa5efd42b7b948eee53f8d8edf8de0c40bf410f7ff1604b7","currentSha256":"dc9fbd0cb7492707c08799eb3b97546a69f57b2b899307dd404dbfa21670bcaa"}),
  "scripts/verify-bibles-continuation-pass24-20261214.mjs": Object.freeze({"previousSha256":"04d1fd2a4d91a7e29c2dd113a762f9c83bec0f64553bc157a8dd70e008435b91","currentSha256":"62557a4b8ebebdc9599a0c7a66b3f5347addc8687596994f8a99c375df217e10"}),
  "scripts/verify-bibles-continuation-pass25-20261215.mjs": Object.freeze({"previousSha256":"5dfdc8790d364dde5c62b2693176998e053b9f5e162121c7d33775cd4766ebbd","currentSha256":"315f97618ced0fcc4b36a1f5c29fb607bd30bd1c93515f5a4fdaac84e5feddad"}),
  "scripts/verify-bibles-continuation-pass26-20261215.mjs": Object.freeze({"previousSha256":"ffc373bb4c69652fd0c716b15d0b85d75af5a7880b14cbed889b793ed503e8b1","currentSha256":"b8ef24a1ad591b6542235434104865ba9ed9a44138f96bd25107b86b24ddc624"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"20e1c73b4fc1c4dd293279ee656b4e02c61f9691df91a158b8f53e069da9f968","currentSha256":"477e4bae087c0163882c959964df80c03420490068fe9dec244bed449fae5168"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"35a5eb3b54c62d7c374101f22767b731fbd196a708da804aed95cba905f2dc0d","currentSha256":"05224b9487d9a28b08664d6223e118ce185ab1caf319c1efcab9656b5e386120"}),
  "scripts/verify-completion-pass26.mjs": Object.freeze({"previousSha256":"31f27a57510abb3de645687f22dd271c02407c44ec7c8e5cd64b6c118be768ab","currentSha256":"8ac97385c02db1dd7191d7af320cd6fb7a8561cf7f7ed9e99404e8c711b7f4bd"}),
  "scripts/verify-mer-creatures-pass21-20261214.mjs": Object.freeze({"previousSha256":"50257d218b03eea6c11dcf7ee4e4d748a23b3d28d28bba9814700561b6d96388","currentSha256":"f44044ca9a811f7f8239fcda957392c08745dd833dc8eee20017dea5dfe1d0c5"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"064a370f14e1a9e11cefa93f46a4a789c7e1109e534cb7f2ae931cb02be27788","currentSha256":"27bcdf6c7df9ca9fdf4da565e15e9d1cd19f1c212f13909b0f74c4b8ac7faa66"}),
  "scripts/verify-mer-edition-pass23-20261214.mjs": Object.freeze({"previousSha256":"c6a2c62995d3db2b7f00e3c0c05df9f5a97ef79a6a9918842d0a6780a95cc88a","currentSha256":"9839d542b93dcea77c1f10281153673208d994d5fbc130514c3a3f0da46130ee"}),
  "scripts/verify-mer-edition-pass24-20261214.mjs": Object.freeze({"previousSha256":"c7809738165c59f142e0af6c8cda59fb44d3f0771fc8279955c9adca27203d4b","currentSha256":"fd09805c1c2144249835c7ed5f8f1e0cd562aafb9dd364f8b5e720254fa8d144"}),
  "scripts/verify-mer-edition-pass26-20261215.mjs": Object.freeze({"previousSha256":"eca415c61de8e2abd8616190e0d05742fbe1bac14bf7736458e9bb27b39a1e71","currentSha256":"d928470f8eb4ee611f548368ecf3d28b3bb4a67953e82dca78b649d240fc5b0c"}),
  "scripts/verify-mer-galerie-pass26.mjs": Object.freeze({"previousSha256":"59f72305aa67f9cce590aa6eb8e394f1da3affb5753c356b504f6b0eeaac7c68","currentSha256":"8a004eea026e81390a87d103f6a25483f71d1e06acf2d789cd759a92a996a475"}),
  "scripts/verify-mer-portrait-pass22-20261214.mjs": Object.freeze({"previousSha256":"a095d0485d004542797e344e49996cd9a2d5cf369d8c433908b83d19fe7451f9","currentSha256":"b9c0a2191ea3c348a63ee8f5cb14c6c68db27aaf817e5a98df204fcd47e15b91"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"0530dff286ed954350204562bb481851ceb622049fe9d448087e1eef468bbe79","currentSha256":"e1e50fe4c159293b6dc521336d9ffa2b262b11d2f3ecb681ec9ef1a8562d8555"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"1a031362eaf36207f5b3996d4cd803c6f993297347fa791828f49c91e148584a","currentSha256":"7313f7fe7b379329e1f3e8ac08bc70d321cdeef0b65cf7994bb3800a4d4fdebd"}),
  "sw.js": Object.freeze({"previousSha256":"ebf887a417bba74264650c2fcca914fc830f94e13bfb8e59ee6c5b0d59257532","currentSha256":"c5d0e15e7519b6d5d1b933b94d2ddf30af41666841db914ee7ed43fce7aea292"})
});
export function reviewedBiblesContinuationPass27Digest20261215(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215,
    'Broken pass-26-to-bibles-pass-27 source chain: ');
}
export function verifyBiblesContinuationPass27_20261215(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 27 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215
// Exact successors of PASS27 @ e276bc6a. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS28_BASELINE_20261215 = 'e276bc6abd28a598b2f005a534ed986200bf7e91';
export const BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"ad1013e2a39c0443c4e5bfdddc6b66a058d17e37dbaf7231273f82373ebb8ee4","currentSha256":"440e4c0bc61c7a0fc6e06c8203f311225c318a67b4dcee9d0f6f226a777c0074"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"60a54b9cc4de34195207a1f56d8a90f435cfae3fcab4ac2a2f79c07f68c475ee","currentSha256":"bc3d582246617c0e919c16b7141b67c9e74af75b34428db7d748dbdf5d552a9b"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"6caa0db981c62a007483fd7041dc9ff118c18cb89c2f8bd5fbce812f88444b6b","currentSha256":"187fbd95bc8a833fc3c34f76cafda55259dd088579b0ae530c0738028f6f6ecf"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"448589c5d8b297d47ca204c20145738794ed2ddaebea483f6e1a4819d5ca9b4c","currentSha256":"5a0908e2bc78850f48412e0ac782f9bb527b10a912cef806f5bd0ae79fb90a55"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"9caa0d633244e5f12cad411973a5b7acb753e940aaa242eb62920a78f5a4c35d","currentSha256":"085eaade7794d88acf3b58ca79a379d6ce4a6eb8064dbf4f429de8c23c9dc7ea"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"e27250f5edcb1c18a51936b0245da71b892b3b3204b42862e0e99cc091f11852","currentSha256":"3e94a68fb0e9de399b36113a58b3f54abde6ee391b1df9e0854217b46112f70c"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"21b19caa1db1296eb0354b042a437c5289e1fcc1533796b73c4088d1dfa7c46f","currentSha256":"90c843340bb550c2845be0082b572fa2b915e4d911b6087296ceaa40c2ee9224"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"038d44d52022f9701cec4c383b88dbbcb9ea50ddc81e3da817d8cf4dc883915e","currentSha256":"4e95ee0864069dee4fd696b09f14b0e51672ff20e82cb8164e19a5ff120d0302"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"96b6f46b749597364f9e05b678f4a9b6ec7552fa7ca1d9007fd247a37c86343a","currentSha256":"1200f41a15548f85da561a6d6f7541194b12b29cd583b6aebacc8660a0c53390"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"e1ca662da37303b1c921efcfe918d5467ab654574eefcce5d2575c98532443fa","currentSha256":"78a1746d4203efbe691864ccd16dd38a704d822c2a0f9e3af87748a59c3824e8"}),
  "package.json": Object.freeze({"previousSha256":"086f31efb8f910f456b0a9981773a6b4a8aff1d307162615494b1aaecf3cc604","currentSha256":"bffa737696b1ab3fb000ab5619d18ba60d0cca6dce7045a0ae670ffe4ec5ab4c"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"c3888ae3b493893fc358b104b8385398b01238e9c80cc7750a1685edc11a6233","currentSha256":"9d2ad175c6637be4d7cd99fb4cffbb110d45470b1bc8a3dec328a2406ad73bc3"}),
  "scripts/completion-pass27.mjs": Object.freeze({"previousSha256":"861aa5fe4d7ff379d99e57334e8b340434d8bc24c90ff69f20e00781e5938022","currentSha256":"66895a725fab3731f59cd7b55e3e9c0de3a0eba43bbaa085b9537df3faf2d78f"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"18b7327165fa622d980782320611d07d3c0c679bb2aa18c70eea64f3b143ddfb","currentSha256":"9c5e412674ad64e6ca76db4a477d4ed4e4184b5d228724856bc0bce7ab657683"}),
  "scripts/qa-mer-galerie-pass26.py": Object.freeze({"previousSha256":"4f114e98022de2e5f0b7581996b6a001e75dd3e6e38b87b7b532609437916321","currentSha256":"6aa0a73c8496c7fdc759451fff5bc8438bd9775e605d76ac915623f78b5224a5"}),
  "scripts/qa-mer-galerie-pass27.py": Object.freeze({"previousSha256":"ab6cadb648520eda5550aeebf28d029654203d4d8acf25ba89ebc4dd6257725f","currentSha256":"20dde705a12b13770f8f65eb7bc559c4734eac91c6567cdd9bc47433bb099381"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"66bc656b5be330b715e1b419e07cc23f66797ae1dfd3830dc445bfbe4cc2b685","currentSha256":"05ee0f4adcd57f77651be736131e49a0424d63611430ebe25e6e0769b69e4ac1"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"4c3c8856629a5b6459483035ad4c5a91e73b4756743bb445e576c46b82086ccb","currentSha256":"9d0635fabbedd11e1937fbbdf1a41dcdc69e256ebccb94245839f2018f7cab2e"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"242b44ff24e910ce38ee47d092502b5ac7f0688fa71f579ef15f31adf95ec904","currentSha256":"55dd47b11f92f52a486b6c20960451edcea03da6bd55b620b37e458fd8117560"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"b9c2a00bfa4504fa1960e0534c4d1928672a3a646d217bf7bd5a241211d3b09c","currentSha256":"59184e02b1747721dd51c697c3818f79489755b72dba549b5d518f7fa0920a42"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"2400b365b00132cc8b9899b709c6bfe251a6b49fa7690bbc3bcd289a101db2a8","currentSha256":"e8dd856619a4b1da1ff4e772d471da383824a12914a4062704684be6fb61168c"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"589d331b8086d29e4a5ada2ec3cd0347a0fce8f6aa02e7f56cbb4bc1d3ac36dd","currentSha256":"748f488837cc8119b64116412d85e70acf07c199f4453b5e599003a178433250"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"495554cbd75d7611929db207ee88cb036fe8e6b4c60d7fffadd081b4fdc50489","currentSha256":"c72413cefa10b4a8cfeb8de986dbe04ca0bc29cadee4f61efe7222d8e1c73404"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"9c843f1361166c096a98dff18b6f02f0ba1647f9ac122b417c2ca3647d154c9d","currentSha256":"3fadec53643781246cb2b9a7b86389dc4844d25ce80444a41fe338fa5eadf4d2"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"91ff7b81a20cb9ca73c1768d4ec800f821f5f4a2ffbf937a080b2e086b84b982","currentSha256":"27c8f7460d658ceffa280972883dd6435ec541c6a3b2ac9e67d15ca55f4514b6"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"9dc4b7628448c83b0d8fe441b8e2dd7b2a0a74de25f0317388f33f5cb6e17e58","currentSha256":"7dd144c3f8acba3ae3e385f666cf5b07f197268d0ec551a6d46836082018b7c2"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"8c8f148cc9426c377cb26f48fd83462e5a161e679acf7c2b2c33c87c0eb4a8e0","currentSha256":"d2c63d08a802bc67d13c654e6072e1daed0516dfd955302ca2745612cedb184b"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"5e0317a5f3ad53d1160507007815f9b7211a7b2e2d2dbed2a214027435d9f36e","currentSha256":"14d27d227754f8c60db03cec1971f6dac7bf5abcd0f31913a61288dfa3242568"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"72f5e08c5907ddcdae1716ba96cffdb7133f7ca2d762b2cd7ea1f13b561e9704","currentSha256":"22285de6d88f5139ad5205fe84869e5a1b5a90d8573b035c9c28155cbfbe2694"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"cff0f1235fbe7500f7164f11b6c7003ba29f09597c29c72e429b2194312957b9","currentSha256":"6ce5190745bd82fa91bbb2cc714d9a0a415eae32fa797566fc892c1565403f37"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"dc9fbd0cb7492707c08799eb3b97546a69f57b2b899307dd404dbfa21670bcaa","currentSha256":"39e6fb567b49b2334e6545e8e51babb50254a13a920c7775280d44704e079069"}),
  "scripts/verify-bibles-continuation-pass24-20261214.mjs": Object.freeze({"previousSha256":"62557a4b8ebebdc9599a0c7a66b3f5347addc8687596994f8a99c375df217e10","currentSha256":"e99d9faf22f107eb1600484f053ce875003fc584ae45c38c897a75cd49e4f495"}),
  "scripts/verify-bibles-continuation-pass25-20261215.mjs": Object.freeze({"previousSha256":"315f97618ced0fcc4b36a1f5c29fb607bd30bd1c93515f5a4fdaac84e5feddad","currentSha256":"1df1f2dcd31e7b5cc4ee99a5264d3d7fb71a68cfa57e46fd4c437166a4b6689f"}),
  "scripts/verify-bibles-continuation-pass26-20261215.mjs": Object.freeze({"previousSha256":"b8ef24a1ad591b6542235434104865ba9ed9a44138f96bd25107b86b24ddc624","currentSha256":"28cc735ef2a8858ffa0e544bbcc936235890d247041037048fee0aab416fbf23"}),
  "scripts/verify-bibles-continuation-pass27-20261215.mjs": Object.freeze({"previousSha256":"a09f2f0d62bbbf3e6d89bced6814e447ba49926b12c277f655af3e58fff33078","currentSha256":"6c85a85adc9b8774519fd49a8528f35ac43c854954f7cd192a9058e65a82d650"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"477e4bae087c0163882c959964df80c03420490068fe9dec244bed449fae5168","currentSha256":"2af9c5bcbdc9da0c33c2ba7dd9e3963572deb0949d651977aaea4ad484e7edb6"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"05224b9487d9a28b08664d6223e118ce185ab1caf319c1efcab9656b5e386120","currentSha256":"f18b78f0cf30d33851534966e30e3098e2e8f82f7938570edc456c12b4594ae6"}),
  "scripts/verify-completion-pass27.mjs": Object.freeze({"previousSha256":"e97d742383bb89f4bf5184aa923e1ddb8c619fe5a9262243485c3585d63252dd","currentSha256":"770b0a1111528587a499dac4f0f99f456ff11ab19806d59b75a093bf4d7742ff"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"27bcdf6c7df9ca9fdf4da565e15e9d1cd19f1c212f13909b0f74c4b8ac7faa66","currentSha256":"4929a71013358aa98c00c92843424ffa08ff9adca2b18af3a9f3b3f8a0e47171"}),
  "scripts/verify-mer-edition-pass27-20261215.mjs": Object.freeze({"previousSha256":"5343a8ea3f85e0a3d139cfc94be4addc9c221a281e668533fad65f3cfa927f58","currentSha256":"da23aea445ce973a9a71ecd5f4ad764ae599822465d357c19cc5940faa76c9fa"}),
  "scripts/verify-mer-galerie-pass27.mjs": Object.freeze({"previousSha256":"fac4dc923db5c7aaa745d7721cbcbc42f979ec5e373a5b81ecf32934ff503331","currentSha256":"1d84c033cedab54e70c392ab806178c943024445930e20770be6e3961a548e57"}),
  "scripts/verify-mer-motion-pass27.mjs": Object.freeze({"previousSha256":"e1ad5d4875a1d4b8f77cda31c1fd06c001f726f23b1043ca44e7a35b5a83b414","currentSha256":"befb066b366c879c6dd6245746d572b256f9bd1c7202a1f353fec53c9088f77c"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"e1e50fe4c159293b6dc521336d9ffa2b262b11d2f3ecb681ec9ef1a8562d8555","currentSha256":"0376fbedd064cd6aa6e629da0dc59b6d1ae807e7475313be63a484938f00a51d"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"7313f7fe7b379329e1f3e8ac08bc70d321cdeef0b65cf7994bb3800a4d4fdebd","currentSha256":"71b5712409b6c75ae356b59b0abbb191a94f4e4cbdee6b0ab9cebee143264bc5"}),
  "sw.js": Object.freeze({"previousSha256":"c5d0e15e7519b6d5d1b933b94d2ddf30af41666841db914ee7ed43fce7aea292","currentSha256":"3616d65bcc5f715126dc3f0e1ab72340334e8bfa1e273f994cc4839e79dc70cf"})
});
export function reviewedBiblesContinuationPass28Digest20261215(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215,
    'Broken pass-27-to-bibles-pass-28 source chain: ');
}
export function verifyBiblesContinuationPass28_20261215(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 28 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215
// Exact successors of PASS28 @ 6a34213d. No prior execution or artistic approval transfers.
export const BIBLES_CONTINUATION_PASS29_BASELINE_20261215 = '6a34213d720a29b429d72488dee18e5fabbe63d1';
export const BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215 = Object.freeze({
  "dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json": Object.freeze({"previousSha256":"440e4c0bc61c7a0fc6e06c8203f311225c318a67b4dcee9d0f6f226a777c0074","currentSha256":"7789843cb7b56a2e5833eef936a703d51e8f31c1fa46f5d59049e4bd62303e88"}),
  "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json": Object.freeze({"previousSha256":"bc3d582246617c0e919c16b7141b67c9e74af75b34428db7d748dbdf5d552a9b","currentSha256":"e90035f6c1bdd1251b1c613efa35f02442f049fa641d63f2dc05ea3e5e823c83"}),
  "dlc/sea-of-sorrows-visual/galerie.html": Object.freeze({"previousSha256":"187fbd95bc8a833fc3c34f76cafda55259dd088579b0ae530c0738028f6f6ecf","currentSha256":"19d3797de0788ffbe430adce87702ab975245c03e68ec0d9446846d15933e942"}),
  "dlc/sea-of-sorrows-visual/index.html": Object.freeze({"previousSha256":"5a0908e2bc78850f48412e0ac782f9bb527b10a912cef806f5bd0ae79fb90a55","currentSha256":"d4a74d5cec45a32fcdc0b1e2c3914a5d4a0387427d6ab4bbeeadfa72418b0509"}),
  "dlc/sea-of-sorrows-visual/src/art-pack.js": Object.freeze({"previousSha256":"085eaade7794d88acf3b58ca79a379d6ce4a6eb8064dbf4f429de8c23c9dc7ea","currentSha256":"6bd0d7e66f8f92031e4feda524380e43062cf6934455fb4bb47322234669db81"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.css": Object.freeze({"previousSha256":"476991af2b853c9a617c08d51c47a26f9e81cac287b684b5fd364f33b690b980","currentSha256":"e3ff2b75a94ad140dc7a15483030520bf7607338cefab825c9f6873b371ab8b3"}),
  "dlc/sea-of-sorrows-visual/src/equipment-ui.js": Object.freeze({"previousSha256":"62602f5240b3809889fef7a5aeebbd7df96abda9e9e51121d90c0659fc2a41d6","currentSha256":"0f24fb642b07edbf10778890d95d513924d7d2e2b5a6eb33332a84c77fed0ea4"}),
  "dlc/sea-of-sorrows-visual/src/gallery.js": Object.freeze({"previousSha256":"3e94a68fb0e9de399b36113a58b3f54abde6ee391b1df9e0854217b46112f70c","currentSha256":"86e165147c759bd8a2330225c057d3d2aad253b1d97127b04689061796cdc418"}),
  "dlc/sea-of-sorrows-visual/src/png-renderer.js": Object.freeze({"previousSha256":"90c843340bb550c2845be0082b572fa2b915e4d911b6087296ceaa40c2ee9224","currentSha256":"98342ba49834ea6c3625deba473d23b4fe9f5822abf5e31695fb4dbdbc12c1db"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json": Object.freeze({"previousSha256":"4e95ee0864069dee4fd696b09f14b0e51672ff20e82cb8164e19a5ff120d0302","currentSha256":"73bf59437c16bd1434e166ab554487afaa1706522eb0fdb265198e2b4b1dcab4"}),
  "docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.md": Object.freeze({"previousSha256":"1200f41a15548f85da561a6d6f7541194b12b29cd583b6aebacc8660a0c53390","currentSha256":"80ba2e282a268050f2ea192781014d6e236cddb32f2761319a986b083432e98f"}),
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": Object.freeze({"previousSha256":"78a1746d4203efbe691864ccd16dd38a704d822c2a0f9e3af87748a59c3824e8","currentSha256":"96f0e16a6e363b1488236e1e4d72c9afb0a31d0bd4f0a2cec37a426c7c8ac8b9"}),
  "package.json": Object.freeze({"previousSha256":"bffa737696b1ab3fb000ab5619d18ba60d0cca6dce7045a0ae670ffe4ec5ab4c","currentSha256":"19044107cd256d6281ab9d23a00fd55046d7615f9aea5a46df565ba841c0edb0"}),
  "scripts/completion-pass19.mjs": Object.freeze({"previousSha256":"9d2ad175c6637be4d7cd99fb4cffbb110d45470b1bc8a3dec328a2406ad73bc3","currentSha256":"62cef471afcbfbfa2576ec35f13e7b6febb6dc4f327957e4cf124e8c8c72d350"}),
  "scripts/completion-pass28.mjs": Object.freeze({"previousSha256":"334f534a3cc92f4a5a7383f1567c482c019274e4e80f01f81c41a6c6bba2bd9a","currentSha256":"27b15ed55a3f8afc6ffdfca8980f06d71ad4f2379ebd3135ff032b928af01fca"}),
  "scripts/mer-des-chagrins-visual-admission-20261126.mjs": Object.freeze({"previousSha256":"9c5e412674ad64e6ca76db4a477d4ed4e4184b5d228724856bc0bce7ab657683","currentSha256":"55a2ff2f5445bf541c9280e08b7ac2126318aa2f107936db7092bc1b81db48c1"}),
  "scripts/qa-mer-galerie-pass26.py": Object.freeze({"previousSha256":"6aa0a73c8496c7fdc759451fff5bc8438bd9775e605d76ac915623f78b5224a5","currentSha256":"0131a587ace2a2961373e5a8cbb9ffc167d8e79ef758a7db2f8a581c97e3482a"}),
  "scripts/qa-mer-galerie-pass27.py": Object.freeze({"previousSha256":"20dde705a12b13770f8f65eb7bc559c4734eac91c6567cdd9bc47433bb099381","currentSha256":"dc82397be01738e6f61b9a262dd30f3dafad5d2674c174a21f608d607fc90187"}),
  "scripts/qa-mer-galerie-pass28.py": Object.freeze({"previousSha256":"f245b9a98d9a7ab24f6dc28973e562b20bd11247c258921e8d8131c17341b40f","currentSha256":"e0af4415cc5e6c779086e19e19870b883230b6666f3d2afeb88245c75efface4"}),
  "scripts/verify-audit-v143.mjs": Object.freeze({"previousSha256":"05ee0f4adcd57f77651be736131e49a0424d63611430ebe25e6e0769b69e4ac1","currentSha256":"932cc43c524d9bfa4d78e48752132eee30b989fa1e38c2516192bb9f0cb80aa4"}),
  "scripts/verify-bibles-continuation-pass10-20261212.mjs": Object.freeze({"previousSha256":"9d0635fabbedd11e1937fbbdf1a41dcdc69e256ebccb94245839f2018f7cab2e","currentSha256":"06871af5ead69d4f9a76f57459bc59dfe90ee0062fe26499ecfc071d57c88699"}),
  "scripts/verify-bibles-continuation-pass11-20261212.mjs": Object.freeze({"previousSha256":"55dd47b11f92f52a486b6c20960451edcea03da6bd55b620b37e458fd8117560","currentSha256":"96f37abf59aceae654ba3ab4bd46c69f9d8258fc682717a79ee684d54b577434"}),
  "scripts/verify-bibles-continuation-pass12-20261213.mjs": Object.freeze({"previousSha256":"59184e02b1747721dd51c697c3818f79489755b72dba549b5d518f7fa0920a42","currentSha256":"ed2c91170c68aedbfe84b87acf84310852a26c31710f958e982b2b779a7b42a8"}),
  "scripts/verify-bibles-continuation-pass13-20261213.mjs": Object.freeze({"previousSha256":"e8dd856619a4b1da1ff4e772d471da383824a12914a4062704684be6fb61168c","currentSha256":"43fd1b773518ad57de9c67887a11a2c6fd4d02674fc41bd4bd48b15684b730f6"}),
  "scripts/verify-bibles-continuation-pass14-20261213.mjs": Object.freeze({"previousSha256":"748f488837cc8119b64116412d85e70acf07c199f4453b5e599003a178433250","currentSha256":"70318b08759f67fdca01ee38a0c4487e1395ed22046d71d9db51882a5f5809fc"}),
  "scripts/verify-bibles-continuation-pass15-20261214.mjs": Object.freeze({"previousSha256":"c72413cefa10b4a8cfeb8de986dbe04ca0bc29cadee4f61efe7222d8e1c73404","currentSha256":"5d3803bde5f044e67b8413066c5a11d52af1c80430015c4b6b6cfab1419610ac"}),
  "scripts/verify-bibles-continuation-pass16-20261214.mjs": Object.freeze({"previousSha256":"3fadec53643781246cb2b9a7b86389dc4844d25ce80444a41fe338fa5eadf4d2","currentSha256":"0aaadfdf236853278299ea8844aa52ec2c8e9dd1748fab806fd79fc8f8f8cfc3"}),
  "scripts/verify-bibles-continuation-pass17-20261214.mjs": Object.freeze({"previousSha256":"27c8f7460d658ceffa280972883dd6435ec541c6a3b2ac9e67d15ca55f4514b6","currentSha256":"b0e7036f49e5d0b3f17757e2dfd639cd3de0c0e55e2e0d50e128ecc91e8e048b"}),
  "scripts/verify-bibles-continuation-pass18-20261214.mjs": Object.freeze({"previousSha256":"7dd144c3f8acba3ae3e385f666cf5b07f197268d0ec551a6d46836082018b7c2","currentSha256":"4fc9271b9728e33b0de8cf1aa6cfa42412372f35c234a6871f721256abf04169"}),
  "scripts/verify-bibles-continuation-pass19-20261214.mjs": Object.freeze({"previousSha256":"d2c63d08a802bc67d13c654e6072e1daed0516dfd955302ca2745612cedb184b","currentSha256":"2f9daca608b9d193cbe09095bb9e31c73d4f2b0eaf2afd23f68451de5a89d608"}),
  "scripts/verify-bibles-continuation-pass20-20261214.mjs": Object.freeze({"previousSha256":"14d27d227754f8c60db03cec1971f6dac7bf5abcd0f31913a61288dfa3242568","currentSha256":"bd54fb1b21a8c1e4a415494d1720fe7a49f73ac89ccfe044aa211df30f1d544e"}),
  "scripts/verify-bibles-continuation-pass21-20261214.mjs": Object.freeze({"previousSha256":"22285de6d88f5139ad5205fe84869e5a1b5a90d8573b035c9c28155cbfbe2694","currentSha256":"909ad0f1df3efd1eae290e2c353ba58f11193b7324afade3a4f969d743669ddd"}),
  "scripts/verify-bibles-continuation-pass22-20261214.mjs": Object.freeze({"previousSha256":"6ce5190745bd82fa91bbb2cc714d9a0a415eae32fa797566fc892c1565403f37","currentSha256":"f4f2059679fbfd0ecd4a7db7923e7fbd00bc0d414207f67cb52aa588339aa85c"}),
  "scripts/verify-bibles-continuation-pass23-20261214.mjs": Object.freeze({"previousSha256":"39e6fb567b49b2334e6545e8e51babb50254a13a920c7775280d44704e079069","currentSha256":"8c6f474172200fac41b1ba5971f9e986cabeebd478189695cb46537b31cacadf"}),
  "scripts/verify-bibles-continuation-pass24-20261214.mjs": Object.freeze({"previousSha256":"e99d9faf22f107eb1600484f053ce875003fc584ae45c38c897a75cd49e4f495","currentSha256":"b1dc325ba23e362cc182ef4ea789d17d929a95d790a4cd2c358ca8bd656a8334"}),
  "scripts/verify-bibles-continuation-pass25-20261215.mjs": Object.freeze({"previousSha256":"1df1f2dcd31e7b5cc4ee99a5264d3d7fb71a68cfa57e46fd4c437166a4b6689f","currentSha256":"ab216edf0f9a3b4c920bf18e695493187be29bf97d1d6384f375af39b7a6377d"}),
  "scripts/verify-bibles-continuation-pass26-20261215.mjs": Object.freeze({"previousSha256":"28cc735ef2a8858ffa0e544bbcc936235890d247041037048fee0aab416fbf23","currentSha256":"6b69347581b2d4e036e555a0e0831ccad3a640e497ba548b91fecb49bf1fc1b6"}),
  "scripts/verify-bibles-continuation-pass27-20261215.mjs": Object.freeze({"previousSha256":"6c85a85adc9b8774519fd49a8528f35ac43c854954f7cd192a9058e65a82d650","currentSha256":"16dd26604e94739481c14e30a30232c389de0641f099ab29a6caf12ef0c885d9"}),
  "scripts/verify-bibles-continuation-pass28-20261215.mjs": Object.freeze({"previousSha256":"b07883bf75cf524684b355719bb6f39ecf39551b956da8ca98c1227c010f6819","currentSha256":"ba55612c8e81a666c6e85b908b53d065e2ba1ec83f39a9d354dd0aba0917664a"}),
  "scripts/verify-bibles-continuation-pass8-20261210.mjs": Object.freeze({"previousSha256":"2af9c5bcbdc9da0c33c2ba7dd9e3963572deb0949d651977aaea4ad484e7edb6","currentSha256":"14caf7421b70d66a3c5e7079b93a9be976c3d94ac5033bf6de6a00d7e2cd9531"}),
  "scripts/verify-bibles-continuation-pass9-20261212.mjs": Object.freeze({"previousSha256":"f18b78f0cf30d33851534966e30e3098e2e8f82f7938570edc456c12b4594ae6","currentSha256":"1acf2a151d62d78eaaa452eaebb64c6585471c0a2f59e6ca745a0fb11493d806"}),
  "scripts/verify-completion-pass28.mjs": Object.freeze({"previousSha256":"fede445c11694e73265a66df0ba87d6ad19fe48f5025cacb191ca9892dd7b60c","currentSha256":"249ee10d66c09dbe3b3497c5aec0324e8110b5b56b806d65ac35bdb3185019da"}),
  "scripts/verify-mer-decker-pass28.mjs": Object.freeze({"previousSha256":"f48c468b9cbaed776327cb20404913bcd9d4a412507daee4a9f4e2f239fcf5af","currentSha256":"71aa5209246d7e32af5aa5397b55144fc1159f669e6e3f61cbf7aff343ca4e83"}),
  "scripts/verify-mer-des-chagrins-recovery-admission-20261126.mjs": Object.freeze({"previousSha256":"4929a71013358aa98c00c92843424ffa08ff9adca2b18af3a9f3b3f8a0e47171","currentSha256":"aa4038dbb54ca3ed63bcb74569cb451f61bd32b565890e6916f13692c2c362e2"}),
  "scripts/verify-mer-edition-pass28-20261215.mjs": Object.freeze({"previousSha256":"845c1d9222c13b2571329fac3cc1a2b7e73eec8475c39281165cbc5a05038048","currentSha256":"89a19c17fef5cc5a357b92034ac300101afbf9b3216adddd7d4eaddc550ee206"}),
  "scripts/verify-mer-galerie-pass28.mjs": Object.freeze({"previousSha256":"f3a3bfd73c6dc2d12d5c58b6fef0ceb9e0f04a34f4e71e468b2cea0f36b8a0b7","currentSha256":"c30e688309b50376f6a421afa37db9ebe4b40f7de5c4ac921f151721b0cc172c"}),
  "scripts/verify-mer-sprite-metadata-20261126.py": Object.freeze({"previousSha256":"0376fbedd064cd6aa6e629da0dc59b6d1ae807e7475313be63a484938f00a51d","currentSha256":"ab7ca0638e3455f58357510854114b42e5d554feddc2db059f7875ca753d86d3"}),
  "scripts/verify-public-release-v86.mjs": Object.freeze({"previousSha256":"71b5712409b6c75ae356b59b0abbb191a94f4e4cbdee6b0ab9cebee143264bc5","currentSha256":"082590512b3b1a050efb6449c1855144ba8c2efaa606b827d7027c3dc54adcee"}),
  "sw.js": Object.freeze({"previousSha256":"3616d65bcc5f715126dc3f0e1ab72340334e8bfa1e273f994cc4839e79dc70cf","currentSha256":"be7a1265d11755178c8785691a1603b9d04296b8a2a76afd38414e7f9a85cefc"})
});
export function reviewedBiblesContinuationPass29Digest20261215(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215,
    'Broken pass-28-to-bibles-pass-29 source chain: ');
}
export function verifyBiblesContinuationPass29_20261215(readSource = readRepository) {
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215)) {
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 29 source bytes: ' + path);
  }
  return Object.freeze({ successors: Object.keys(BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215).length, historicalEvidenceTransferred: false, approved1to1: 0 });
}
// END POST-PASSE-12 LINK BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 BRANCHES 20261205
// Links published after passe 12 form parallel branches from the same passe 12
// endpoint: our AVP relief build filter (PR #74) and main's shared skill
// guidance, which continues into the seven bible passes (PR #89). Every branch
// ends in reviewedPostPasse12Tail20261205; a path changed by several branches
// must reach the same reviewed bytes through an exact join receipt of the tail.
// Listed in chain order (regen-postlink.py reads this list; the union helper
// below calls the matching branch heads).
const postPasse12Branches20261205 = () => [
  [AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130],
  [MAIN_SHARED_SKILL_GUIDANCE_SUCCESSORS_20261130, BIBLES_CONTINUATION_SUCCESSORS_20261202,
    BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202, BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202,
    BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203, BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203,
    BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203, BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203],
];
const postPasse12BranchHeads20261205 = () => [reviewedAvpReliefReconciliationDigest20261130,
  reviewedMainSharedSkillGuidance20261130];
// END POST-PASSE-12 BRANCHES 20261205

// Union of the links published after passe 12 (2026-12-05 joins into the
// Tantalus line). Each branch advances the same endpoint; unchanged branches
// are ignored and the changed ones must agree after the shared tail. Neither
// historical block above is modified.
export function reviewedAfterTantalusPasse12_20261205(path, endpoint) {
  const ends = postPasse12BranchHeads20261205().map(head => head(path, endpoint))
    .filter(digest => digest !== endpoint).map(digest => reviewedPostPasse12Tail20261205(path, digest));
  if (!ends.length) return reviewedPostPasse12Tail20261205(path, endpoint);
  assert.ok(ends.every(digest => digest === ends[0]), 'Diverging post-passe-12 branches without an exact join: ' + path);
  return ends[0];
}

// BEGIN POST-PASSE-12 TAIL 20261205
// Generated by regen-postlink.py. The shared tail after every post-passe-12
// branch: exact joins and later reviewed links, oldest first.
const postPasse12TailLinks20261205 = () => [BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205, CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205, TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205, ALIEN_ISOLATION_DLC_SUCCESSORS_20261205, HORS_DES_OMBRES_DLC_SUCCESSORS_20261205, MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205, AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205, FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205, DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205, ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205, TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_DECISIONS_A_SUCCESSORS_20261206, REVIEW_DECISIONS_B_SUCCESSORS_20261206, REVIEW_DECISIONS_C_SUCCESSORS_20261206, XENO_TRIALS_V250_PORT_SUCCESSORS_20261206, REVIEW_DECISIONS_D_SUCCESSORS_20261206, BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210, BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212, BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212, BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212, BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213, BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213, BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213, BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214, BIBLES_PASS23_QA_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214, BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215, BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215, BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215, BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215, BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215];
function advancePostPasse12Link20261205(path, endpoint, receipts, message) {
  if (!Object.hasOwn(receipts, path)) return endpoint;
  const receipt = receipts[path];
  assert.ok(endpoint === receipt.previousSha256 || (receipt.alternateSha256s || []).includes(endpoint), message + path);
  return receipt.currentSha256;
}
// Resumable and lenient: a digest already equal to a tail link's current
// continues after it; a link advances only its exact predecessor (or a join
// alternate) and leaves any other digest unchanged, so an untouched branch
// endpoint passes through and verifiers still fail closed on unknown bytes.
export function reviewedPostPasse12Tail20261205(path, endpoint) {
  const links = postPasse12TailLinks20261205();
  const start = links.findLastIndex(link => Object.hasOwn(link, path) && link[path].currentSha256 === endpoint) + 1;
  return links.slice(start).reduce((digest, link) => Object.hasOwn(link, path)
    && [link[path].previousSha256, ...(link[path].alternateSha256s || [])].includes(digest)
    ? link[path].currentSha256 : digest, endpoint);
}
// Runtime views: a digest that the tail knows (a predecessor, a join branch end
// or a current) resolves through the tail; anything else returns undefined.
function advancePostPasse12From20261205(path, digest) {
  const known = postPasse12TailLinks20261205().some(link => Object.hasOwn(link, path)
    && [link[path].previousSha256, link[path].currentSha256, ...(link[path].alternateSha256s || [])].includes(digest));
  return known ? reviewedPostPasse12Tail20261205(path, digest) : undefined;
}
// END POST-PASSE-12 TAIL 20261205

// Final link of every chain that resolves through this terminal, whichever
// branch published the endpoint: an unlisted path keeps its endpoint, a listed
// path must arrive with its exact ba7d8a4d bytes.
export function reviewedTantalusPasse12Digest20261128(path, endpoint) {
  const published = advanceReceipt(path, endpoint, TANTALUS_PASSE12_SUCCESSORS_20261128,
    'Broken published-head-to-Tantalus-passe-12 source chain: ');
  return reviewedAfterTantalusPasse12_20261205(path, published);
}

export function reviewedCovenantV017BibleDigest20261126(path, endpoint) {
  return advanceReceipt(path, endpoint, COVENANT_V017_BIBLE_SUCCESSORS_20261126,
    'Broken merged-bible-to-Covenant-V017 source chain: ');
}

export function reviewedCovenantDlcBibleMergeDigest20261126(path, endpoint) {
  if (!Object.hasOwn(COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126, path)) return endpoint;
  const receipt = COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126[path];
  assert.ok(endpoint === receipt.covenantSha256 || endpoint === receipt.targetSha256,
    'Broken Covenant-and-DLC-bibles merge source chain: ' + path);
  return receipt.currentSha256;
}

export function reviewedCovenantV012HostDigest20261126(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_COVENANT_V012_SUCCESSORS_20261126,
    'Broken Covenant-V011-to-V012 host source chain: ');
  return Object.hasOwn(AVP_COVENANT_SUCCESSORS_20261126, path)
    || Object.hasOwn(AVP_COVENANT_V012_SUCCESSORS_20261126, path)
    ? reviewedTantalusPasse12Digest20261128(path, reviewedCovenantV017BibleDigest20261126(path,
      reviewedCovenantDlcBibleMergeDigest20261126(path, published)))
    : reviewedTantalusPasse12Digest20261128(path, published);
}

export function reviewedCovenantHostDigest20261126(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_COVENANT_SUCCESSORS_20261126,
    'Broken published-host-to-Covenant source chain: ');
  return reviewedCovenantV012HostDigest20261126(path, published);
}

function advanceReceipt(path, endpoint, receipts, message) {
  if (!Object.hasOwn(receipts, path)) return endpoint;
  const receipt = receipts[path];
  assert.equal(endpoint, receipt.previousSha256, message + path);
  assert.ok(validHash(receipt.previousSha256) && validHash(receipt.currentSha256), 'Invalid host source digest: ' + path);
  assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'A host successor must identify changed bytes: ' + path);
  return receipt.currentSha256;
}

function reviewedPublishedAvpHostDigest20261125(path, endpoint) {
  const avp = advanceReceipt(path, endpoint, AVP_HOST_SUCCESSORS_20261125,
    'Broken merged-Tantalus-to-AVP host source chain: ');
  const joined = advanceReceipt(path, avp, AVP_FIORINA_JOIN_SUCCESSORS_20261125,
    'Broken AVP-to-Fiorina host source chain: ');
  return advanceReceipt(path, joined, AVP_FIORINA_QA_SUCCESSORS_20261125,
    'Broken joined-host-to-Fiorina-QA source chain: ');
}

export function reviewedFiorinaSpriteHostDigest20261125(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_FIORINA_SPRITES_SUCCESSORS_20261125,
    'Broken published-merge-to-Fiorina-sprites source chain: ');
  return reviewedFiorinaV116HostDigest20261125(path, published);
}

export function reviewedFiorinaV116HostDigest20261125(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_FIORINA_V116_SUCCESSORS_20261125,
    'Broken Fiorina-V115-to-V116 source chain: ');
  if (Object.hasOwn(AVP_COVENANT_SUCCESSORS_20261126, path)
    || Object.hasOwn(AVP_COVENANT_V012_SUCCESSORS_20261126, path))
    return reviewedCovenantHostDigest20261126(path, published);
  return reviewedDlcBibleDocumentsHostDigest20261126(path, published);
}

export function reviewedDlcBibleDocumentsHostDigest20261126(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126,
    'Broken V116-to-DLC-bible-documents source chain: ');
  return reviewedDlcBibleBridgeHostDigest20261126(path, published);
}

export function reviewedDlcBibleBridgeHostDigest20261126(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126,
    'Broken DLC-bible-document-bridge source chain: ');
  return reviewedAvpProductionBibleHostDigest20261126(path, published);
}

export function reviewedAvpProductionBibleHostDigest20261126(path, endpoint) {
  const published = advanceReceipt(path, endpoint, AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126,
    'Broken DLC-bible-to-AVP-production source chain: ');
  return Object.hasOwn(AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126, path)
    || Object.hasOwn(AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126, path)
    || Object.hasOwn(AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126, path)
    ? reviewedTantalusPasse12Digest20261128(path, reviewedCovenantV017BibleDigest20261126(path,
      reviewedCovenantDlcBibleMergeDigest20261126(path, published)))
    : reviewedTantalusPasse12Digest20261128(path, published);
}

export function reviewedAvpHostDigest20261125(path, endpoint) {
  const merged = advanceReceipt(path, reviewedPublishedAvpHostDigest20261125(path, endpoint), AVP_ALIENS_JOIN_SUCCESSORS_20261125,
    'Broken published-AVP-to-Aliens-merge source chain: ');
  return reviewedFiorinaSpriteHostDigest20261125(path, merged);
}

export function reviewedAliensIncomingDigest20261125(path, endpoint) {
  if (!Object.hasOwn(AVP_ALIENS_INCOMING_SOURCES_20261125, path))
    return reviewedTantalusPasse12Digest20261128(path, endpoint);
  assert.equal(endpoint, AVP_ALIENS_INCOMING_SOURCES_20261125[path], 'Broken published-Aliens incoming source chain: ' + path);
  const merged = advanceReceipt(path, endpoint, ALIENS_AVP_JOIN_SUCCESSORS_20261125,
    'Broken published-Aliens-to-AVP-merge source chain: ');
  return reviewedFiorinaSpriteHostDigest20261125(path, merged);
}

const hostPaths = () => [...new Set([...Object.keys(AVP_HOST_SUCCESSORS_20261125),
  ...Object.keys(AVP_FIORINA_JOIN_SUCCESSORS_20261125), ...Object.keys(AVP_FIORINA_QA_SUCCESSORS_20261125),
  ...Object.keys(AVP_ALIENS_JOIN_SUCCESSORS_20261125), ...Object.keys(AVP_FIORINA_SPRITES_SUCCESSORS_20261125),
  ...Object.keys(AVP_FIORINA_V116_SUCCESSORS_20261125), ...Object.keys(AVP_COVENANT_SUCCESSORS_20261126),
  ...Object.keys(AVP_COVENANT_V012_SUCCESSORS_20261126), ...Object.keys(AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126),
  ...Object.keys(AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126), ...Object.keys(AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126),
  ...Object.keys(COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126),
  ...Object.keys(COVENANT_V017_BIBLE_SUCCESSORS_20261126)])];

function hostReceiptChains(path) {
  const common = [AVP_HOST_SUCCESSORS_20261125[path], AVP_FIORINA_JOIN_SUCCESSORS_20261125[path],
    AVP_FIORINA_QA_SUCCESSORS_20261125[path], AVP_ALIENS_JOIN_SUCCESSORS_20261125[path],
    AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path], AVP_FIORINA_V116_SUCCESSORS_20261125[path]].filter(Boolean);
  const covenant = [...common, AVP_COVENANT_SUCCESSORS_20261126[path],
    AVP_COVENANT_V012_SUCCESSORS_20261126[path]].filter(Boolean);
  const documents = [...common, AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126[path],
    AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126[path], AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126[path]].filter(Boolean);
  for (const chain of [covenant, documents])
    for (let index = 1; index < chain.length; index++)
      assert.equal(chain[index].previousSha256, chain[index - 1].currentSha256,
        'Broken recorded host runtime view chain: ' + path);
  return { common, covenant, documents };
}

// Each branch retains its valid chain. Only exact recorded endpoints from either
// parent, the reviewed merge and its exact documentary successor may appear in
// a runtime source view. This does not admit the document to built gameplay.
// 2026-12-05: every post-passe-12 branch ends in the shared tail. A digest that
// is already a tail current is settled as is; every other digest goes through
// the historical view below, whose branch endpoints then continue into the tail.
export function avpHostRuntimeSources20261125(view) {
  const settled = {}, rest = {};
  for (const [path, digest] of Object.entries(view)) {
    if (postPasse12TailLinks20261205().some(link => Object.hasOwn(link, path) && link[path].currentSha256 === digest))
      settled[path] = reviewedPostPasse12Tail20261205(path, digest);
    else rest[path] = digest;
  }
  const result = { ...avpHostRuntimeSourcesBeforeTail20261205(rest) };
  for (const path of Object.keys(result)) {
    const after = advancePostPasse12From20261205(path, result[path]);
    if (after !== undefined) result[path] = after;
  }
  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 8 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 9 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 10 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 11 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 12 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 13 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 14 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 15 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 16 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 17 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 18 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 19 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 20 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 21 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 22 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 23 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_PASS23_QA_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_PASS23_QA_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect PASS23 QA runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_PASS23_QA_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 24 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 25 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 26 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 27 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 28 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215

  // BEGIN POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215)) {
    if (!Object.hasOwn(view, path)) continue;
    const endpoint = Object.hasOwn(settled, path) ? settled[path] : result[path];
    assert.equal(endpoint, reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Incorrect bibles pass 29 runtime predecessor: ' + path);
  }
  // END POST-PASSE-12 RUNTIME CHECK BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215

  return Object.freeze({ ...result, ...settled });
}

function avpHostRuntimeSourcesBeforeTail20261205(view) {
  const result = { ...view };
  const secondPassPaths = new Set();
  const historicalPaths = new Set([...hostPaths(), ...Object.keys(TANTALUS_PASSE12_SUCCESSORS_20261128)]);
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203)) {
    if (!Object.hasOwn(result, path)) continue;
    if (result[path] === receipt.previousSha256 || result[path] === receipt.currentSha256) {
      result[path] = receipt.currentSha256;
      secondPassPaths.add(path);
    } else if (!historicalPaths.has(path)) {
      const sixth = BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203[path];
      const fifth = BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203[path];
      const fourth = BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203[path];
      const third = BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path];
      const second = BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path];
      const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
      if (sixth && result[path] === sixth.previousSha256)
        result[path] = reviewedBiblesContinuationPass6Digest20261203(path, result[path]);
      else if (fifth && result[path] === fifth.previousSha256)
        result[path] = reviewedBiblesContinuationPass5Digest20261203(path, result[path]);
      else if (fourth && result[path] === fourth.previousSha256)
        result[path] = reviewedBiblesContinuationPass4Digest20261203(path, result[path]);
      else if (third && result[path] === third.previousSha256)
        result[path] = reviewedBiblesContinuationPass3Digest20261202(path, result[path]);
      else if (second && result[path] === second.previousSha256)
        result[path] = reviewedBiblesContinuationPass2Digest20261202(path, result[path]);
      else {
        assert.equal(result[path], first?.previousSha256, 'Incorrect AVP host runtime view predecessor: ' + path);
        result[path] = reviewedBiblesContinuationDigest20261202(path, result[path]);
      }
      secondPassPaths.add(path);
    }
  }
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203)) {
    if (!Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    if (result[path] === receipt.previousSha256 || result[path] === receipt.currentSha256) {
      result[path] = reviewedBiblesContinuationPass7Digest20261203(path, receipt.currentSha256);
      secondPassPaths.add(path);
    } else if (!historicalPaths.has(path)) {
      const fifth = BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203[path];
      const fourth = BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203[path];
      const third = BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path];
      const second = BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path];
      const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
      if (fifth && result[path] === fifth.previousSha256)
        result[path] = reviewedBiblesContinuationPass5Digest20261203(path, result[path]);
      else if (fourth && result[path] === fourth.previousSha256)
        result[path] = reviewedBiblesContinuationPass4Digest20261203(path, result[path]);
      else if (third && result[path] === third.previousSha256)
        result[path] = reviewedBiblesContinuationPass3Digest20261202(path, result[path]);
      else if (second && result[path] === second.previousSha256)
        result[path] = reviewedBiblesContinuationPass2Digest20261202(path, result[path]);
      else {
        assert.equal(result[path], first?.previousSha256, 'Incorrect AVP host runtime view predecessor: ' + path);
        result[path] = reviewedBiblesContinuationDigest20261202(path, result[path]);
      }
      secondPassPaths.add(path);
    }
  }
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203)) {
    if (!Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    if (result[path] === receipt.previousSha256 || result[path] === receipt.currentSha256) {
      result[path] = reviewedBiblesContinuationPass6Digest20261203(path, receipt.currentSha256);
      secondPassPaths.add(path);
    } else if (!historicalPaths.has(path)) {
      const fourth = BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203[path];
      const third = BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path];
      const second = BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path];
      const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
      if (fourth && result[path] === fourth.previousSha256)
        result[path] = reviewedBiblesContinuationPass4Digest20261203(path, result[path]);
      else if (third && result[path] === third.previousSha256)
        result[path] = reviewedBiblesContinuationPass3Digest20261202(path, result[path]);
      else if (second && result[path] === second.previousSha256)
        result[path] = reviewedBiblesContinuationPass2Digest20261202(path, result[path]);
      else {
        assert.equal(result[path], first?.previousSha256, 'Incorrect AVP host runtime view predecessor: ' + path);
        result[path] = reviewedBiblesContinuationDigest20261202(path, result[path]);
      }
      secondPassPaths.add(path);
    }
  }
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203)) {
    if (!Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    if (result[path] === receipt.previousSha256 || result[path] === receipt.currentSha256) {
      result[path] = reviewedBiblesContinuationPass5Digest20261203(path, receipt.currentSha256);
      secondPassPaths.add(path);
    } else if (!historicalPaths.has(path)) {
      const third = BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202[path];
      const second = BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path];
      const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
      if (third && result[path] === third.previousSha256)
        result[path] = reviewedBiblesContinuationPass3Digest20261202(path, result[path]);
      else if (second && result[path] === second.previousSha256)
        result[path] = reviewedBiblesContinuationPass2Digest20261202(path, result[path]);
      else {
        assert.equal(result[path], first?.previousSha256, 'Incorrect AVP host runtime view predecessor: ' + path);
        result[path] = reviewedBiblesContinuationDigest20261202(path, result[path]);
      }
      secondPassPaths.add(path);
    }
  }
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202)) {
    if (!Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    if (result[path] === receipt.previousSha256 || result[path] === receipt.currentSha256) {
      result[path] = reviewedBiblesContinuationPass4Digest20261203(path, receipt.currentSha256);
      secondPassPaths.add(path);
    } else if (!historicalPaths.has(path)) {
      const second = BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202[path];
      const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
      if (second && result[path] === second.previousSha256)
        result[path] = reviewedBiblesContinuationPass2Digest20261202(path, result[path]);
      else {
        assert.equal(result[path], first?.previousSha256, 'Incorrect AVP host runtime view predecessor: ' + path);
        result[path] = reviewedBiblesContinuationDigest20261202(path, result[path]);
      }
      secondPassPaths.add(path);
    }
  }
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202)) {
    if (!Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    if (result[path] === receipt.previousSha256 || result[path] === receipt.currentSha256) {
      result[path] = reviewedBiblesContinuationPass3Digest20261202(path, receipt.currentSha256);
      secondPassPaths.add(path);
    } else if (!historicalPaths.has(path)) {
      const first = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
      assert.equal(result[path], first?.previousSha256, 'Incorrect AVP host runtime view predecessor: ' + path);
      result[path] = reviewedBiblesContinuationDigest20261202(path, result[path]);
      secondPassPaths.add(path);
    }
  }
  for (const path of hostPaths()) {
    if (!Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    const bibles = BIBLES_CONTINUATION_SUCCESSORS_20261202[path];
    if (bibles && result[path] === bibles.currentSha256) {
      result[path] = reviewedBiblesContinuationPass2Digest20261202(path, result[path]);
      continue;
    }
    const { covenant, documents } = hostReceiptChains(path);
    const endpoints = new Set([covenant, documents].flatMap(chain => chain.length
      ? [chain[0].previousSha256, ...chain.map(receipt => receipt.currentSha256)] : []));
    const merge = COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126[path];
    if (merge) {
      endpoints.add(merge.covenantSha256); endpoints.add(merge.targetSha256); endpoints.add(merge.currentSha256);
    }
    const continuation = COVENANT_V017_BIBLE_SUCCESSORS_20261126[path];
    if (continuation) {
      assert.equal(continuation.previousSha256, merge?.currentSha256,
        'Broken merged-bible-to-Covenant-V017 source chain: ' + path);
      endpoints.add(continuation.previousSha256); endpoints.add(continuation.currentSha256);
    }
    { const after = advancePostPasse12From20261205(path, result[path]); if (after !== undefined) { result[path] = after; continue; } }
    const relief = AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130[path];
    if (relief && result[path] === relief.currentSha256) continue;
    const passe12 = TANTALUS_PASSE12_SUCCESSORS_20261128[path];
    if (passe12 && result[path] === passe12.currentSha256) {
      result[path] = reviewedAfterTantalusPasse12_20261205(path, result[path]);
      continue;
    }
    assert.ok(endpoints.has(result[path]), 'Incorrect AVP host runtime view predecessor: ' + path);
    const mergedEndpoint = merge ? merge.currentSha256
      : (Object.hasOwn(AVP_COVENANT_SUCCESSORS_20261126, path)
        || Object.hasOwn(AVP_COVENANT_V012_SUCCESSORS_20261126, path))
        ? covenant.at(-1).currentSha256 : documents.at(-1).currentSha256;
    result[path] = reviewedTantalusPasse12Digest20261128(path,
      reviewedCovenantV017BibleDigest20261126(path, mergedEndpoint));
  }
  // A view of a pinned source without an older host receipt holds either its
  // exact ba7d8a4d bytes or the reviewed merged bytes, never a third digest.
  const hosts = new Set(hostPaths());
  for (const [path, receipt] of Object.entries(TANTALUS_PASSE12_SUCCESSORS_20261128)) {
    if (hosts.has(path) || !Object.hasOwn(result, path)) continue;
    if (secondPassPaths.has(path)) continue;
    { const after = advancePostPasse12From20261205(path, result[path]); if (after !== undefined) { result[path] = after; continue; } }
    const guide = MAIN_SHARED_SKILL_GUIDANCE_SUCCESSORS_20261130[path];
    if (guide && result[path] === guide.currentSha256) continue;
    if (result[path] === receipt.currentSha256) {
      result[path] = reviewedAfterTantalusPasse12_20261205(path, result[path]);
      continue;
    }
    result[path] = reviewedTantalusPasse12Digest20261128(path, result[path]);
  }
  return Object.freeze(result);
}

export function verifyAvpHostSources20261125(readSource = readRepository) {
  assert.match(AVP_HOST_BASELINE_20261125, /^[a-f0-9]{40}$/, 'AVP requires its exact reviewed merged baseline');
  assert.equal(AVP_FIORINA_SPRITES_BASELINE_20261125, 'b89dc6ba47ee1ca90de29f3ccff47ddfe699d2d9',
    'Fiorina sprites require the exact published continuation base');
  assert.equal(AVP_FIORINA_V116_BASELINE_20261125, 'ae4e49bef5fea639d0c381466aefea85f8a57300',
    'Fiorina V116 requires the exact merged V115 continuation base');
  assert.equal(AVP_COVENANT_BASELINE_20261126, 'b0df1877a058f0818f96437fdfdea3f21ba7f415',
    'Covenant requires the exact published V116 branch parent');
  assert.equal(AVP_COVENANT_V012_BASELINE_20261126, 'aa6e3ccdecd54a5d20905e9d5cb6f9273cc27fa9',
    'Covenant V012 requires the exact published V011 head');
  assert.equal(AVP_DLC_BIBLE_DOCUMENTS_BASELINE_20261126, 'b0df1877a058f0818f96437fdfdea3f21ba7f415',
    'DLC bible documents requires the exact merged V116 continuation base');
  assert.equal(AVP_DLC_BIBLE_BRIDGE_BASELINE_20261126, '16686e8681cc0370db3fa3df2967704ef1862155',
    'DLC bible bridge requires the exact published PR 68 document head');
  assert.equal(AVP_PRODUCTION_BIBLE_BASELINE_20261126, '268b1a517c60338899578a165e9784c5b7313dba',
    'AVP production documents require the exact corrected bible continuation base');
  assert.equal(COVENANT_V017_BIBLE_BASELINE_20261126, '6c2d610b7faf9ed88fc6c6977a98411ad1880940',
    'Covenant V017 documentation requires the exact published merged campaign base');
  assert.equal(TANTALUS_PASSE12_BASELINE_20261128, 'ba7d8a4dc347547d56063f398ac2b7e938570edb',
    'Tantalus passe 12 requires the exact published Aliens 1986 V115 merge head');
  assert.equal(AVP_FIORINA_JOIN_BASELINES_20261125.commonCommit, AVP_HOST_BASELINE_20261125);
  for (const commit of Object.values(AVP_FIORINA_JOIN_BASELINES_20261125)) assert.match(commit, /^[a-f0-9]{40}$/);
  assert.match(AVP_FIORINA_QA_BASELINE_20261125, /^[a-f0-9]{40}$/, 'Fiorina QA requires its exact combined baseline');
  assert.deepEqual(AVP_ALIENS_JOIN_BASELINES_20261125, {
    avpCommit: '1290733d51b6be5d075ab8bbc3eb9e87d684e8f4',
    aliensCommit: 'eb4a3107b3abe073acc536ab453be3b98ecb6685',
    commonCommit: '38a4a2272ec48a9cd5011f8a0055caaca6ab0774'
  });
  for (const receipts of [AVP_HOST_SUCCESSORS_20261125, AVP_FIORINA_JOIN_SUCCESSORS_20261125, AVP_FIORINA_QA_SUCCESSORS_20261125,
    AVP_ALIENS_JOIN_SUCCESSORS_20261125, ALIENS_AVP_JOIN_SUCCESSORS_20261125, AVP_FIORINA_SPRITES_SUCCESSORS_20261125,
    AVP_FIORINA_V116_SUCCESSORS_20261125, AVP_COVENANT_SUCCESSORS_20261126,
    AVP_COVENANT_V012_SUCCESSORS_20261126, AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126,
    AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126, AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126,
    COVENANT_V017_BIBLE_SUCCESSORS_20261126, TANTALUS_PASSE12_SUCCESSORS_20261128]) {
    assert.equal(Object.hasOwn(receipts, ownPath), false, 'The AVP terminal cannot admit its own bytes');
    for (const [path, receipt] of Object.entries(receipts)) {
      assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(segment => !segment || segment === '.' || segment === '..'), 'Invalid AVP host source path: ' + path);
      assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
      assert.ok(validHash(receipt.previousSha256) && validHash(receipt.currentSha256), 'Invalid host source digest: ' + path);
      assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'A host successor must identify changed bytes: ' + path);
    }
  }
  for (const [path, receipt] of Object.entries(AVP_FIORINA_JOIN_SUCCESSORS_20261125)) {
    if (Object.hasOwn(AVP_HOST_SUCCESSORS_20261125, path))
      assert.equal(receipt.previousSha256, AVP_HOST_SUCCESSORS_20261125[path].currentSha256,
        'Fiorina must follow the exact published AVP receipt: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_FIORINA_QA_SUCCESSORS_20261125)) {
    const prior = AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    if (prior) assert.equal(receipt.previousSha256, prior.currentSha256,
      'Fiorina QA must follow the exact combined receipt: ' + path);
  }
  for (const [path, digest] of Object.entries(AVP_FIORINA_INCOMING_SOURCES_20261125)) {
    assert.ok(validHash(digest) && Object.hasOwn(AVP_FIORINA_JOIN_SUCCESSORS_20261125, path),
      'Missing reviewed Fiorina input: ' + path);
    assert.notEqual(digest, AVP_FIORINA_JOIN_SUCCESSORS_20261125[path].previousSha256,
      'A reviewed Fiorina input must identify an actual branch change: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_ALIENS_JOIN_SUCCESSORS_20261125)) {
    const prior = AVP_FIORINA_QA_SUCCESSORS_20261125[path] || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    if (prior) assert.equal(receipt.previousSha256, prior.currentSha256, 'Aliens must follow the exact published AVP endpoint: ' + path);
    else assert.ok(Object.hasOwn(AVP_ALIENS_INCOMING_SOURCES_20261125, path), 'A merge successor requires an exact reviewed parent: ' + path);
  }
  for (const [path, receipt] of Object.entries(ALIENS_AVP_JOIN_SUCCESSORS_20261125))
    assert.equal(receipt.previousSha256, AVP_ALIENS_INCOMING_SOURCES_20261125[path], 'The Aliens parent must retain its exact published endpoint: ' + path);
  for (const [path, digest] of Object.entries(AVP_ALIENS_INCOMING_SOURCES_20261125)) {
    assert.notEqual(path, ownPath, 'The terminal cannot admit its own incoming bytes');
    assert.ok(validHash(digest), 'Invalid incoming Aliens source digest: ' + path);
    const merged = AVP_ALIENS_JOIN_SUCCESSORS_20261125[path] || AVP_FIORINA_QA_SUCCESSORS_20261125[path]
      || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    assert.ok(merged, 'An incoming Aliens path requires an exact merged endpoint: ' + path);
    assert.equal(reviewedAliensIncomingDigest20261125(path, digest),
      reviewedFiorinaSpriteHostDigest20261125(path, merged.currentSha256),
      'The two published parents must converge exactly: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_FIORINA_SPRITES_SUCCESSORS_20261125)) {
    const prior = AVP_ALIENS_JOIN_SUCCESSORS_20261125[path] || AVP_FIORINA_QA_SUCCESSORS_20261125[path]
      || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    if (prior) assert.equal(receipt.previousSha256, prior.currentSha256,
      'Fiorina sprites must follow the exact published host endpoint: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_FIORINA_V116_SUCCESSORS_20261125)) {
    assert.ok(Object.hasOwn(AVP_FIORINA_SPRITES_SUCCESSORS_20261125, path),
      'A V116 host successor requires an exact published V115 receipt: ' + path);
    assert.equal(receipt.previousSha256, AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path].currentSha256,
      'Fiorina V116 must follow its exact merged V115 endpoint: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_COVENANT_SUCCESSORS_20261126)) {
    const prior = AVP_FIORINA_V116_SUCCESSORS_20261125[path] || AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path]
      || AVP_ALIENS_JOIN_SUCCESSORS_20261125[path] || AVP_FIORINA_QA_SUCCESSORS_20261125[path]
      || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    assert.ok(prior, 'A Covenant host successor requires an exact published predecessor: ' + path);
    assert.equal(receipt.previousSha256, prior.currentSha256,
      'Covenant must follow the exact published host endpoint: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_COVENANT_V012_SUCCESSORS_20261126)) {
    const prior = AVP_COVENANT_SUCCESSORS_20261126[path] || AVP_FIORINA_V116_SUCCESSORS_20261125[path]
      || AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path] || AVP_ALIENS_JOIN_SUCCESSORS_20261125[path]
      || AVP_FIORINA_QA_SUCCESSORS_20261125[path] || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path]
      || AVP_HOST_SUCCESSORS_20261125[path];
    assert.ok(prior, 'A Covenant V012 successor requires a published source endpoint: ' + path);
    assert.equal(receipt.previousSha256, prior.currentSha256,
      'Covenant V012 must follow the exact V011 source endpoint: ' + path);
  }
  for (const [path, receipt] of Object.entries(AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126)) {
    const prior = AVP_FIORINA_V116_SUCCESSORS_20261125[path] || AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path]
      || AVP_ALIENS_JOIN_SUCCESSORS_20261125[path] || AVP_FIORINA_QA_SUCCESSORS_20261125[path]
      || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    assert.ok(prior, 'DLC bible documents requires an exact published host predecessor: ' + path);
    assert.equal(receipt.previousSha256, prior.currentSha256,
      'DLC bible documents must follow the exact V116 endpoint: ' + path);
  }
  assert.deepEqual(Object.keys(AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126), ['docs/narrative/CAMPAGNE_PRINCIPALE.md'],
    'The bible bridge can advance only the exact reviewed campaign document');
  for (const path of Object.keys(AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126))
    for (const receipts of [AVP_HOST_SUCCESSORS_20261125, AVP_FIORINA_JOIN_SUCCESSORS_20261125,
      AVP_FIORINA_QA_SUCCESSORS_20261125, AVP_ALIENS_JOIN_SUCCESSORS_20261125,
      AVP_FIORINA_SPRITES_SUCCESSORS_20261125, AVP_FIORINA_V116_SUCCESSORS_20261125,
      AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126])
      assert.equal(Object.hasOwn(receipts, path), false, 'The bible bridge must preserve every existing host receipt: ' + path);
  for (const [path, receipt] of Object.entries(AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126)) {
    const prior = AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126[path] || AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126[path]
      || AVP_FIORINA_V116_SUCCESSORS_20261125[path] || AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path]
      || AVP_ALIENS_JOIN_SUCCESSORS_20261125[path] || AVP_FIORINA_QA_SUCCESSORS_20261125[path]
      || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path] || AVP_HOST_SUCCESSORS_20261125[path];
    assert.ok(prior, 'AVP production requires an exact published host predecessor: ' + path);
    assert.equal(receipt.previousSha256, prior.currentSha256,
      'AVP production must follow the exact corrected bible endpoint: ' + path);
  }
  assert.deepEqual(COVENANT_DLC_BIBLE_MERGE_BASELINES_20261126, {
    commonCommit: 'b0df1877a058f0818f96437fdfdea3f21ba7f415',
    covenantCommit: '9ee21033a71fc0f965ef270fa560d13eaa89d813',
    targetCommit: '2e8309081d206b86d9f234ebfc33c13ea74970f4'
  });
  assert.deepEqual(Object.keys(COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126).sort(),
    ['docs/narrative/CAMPAGNE_PRINCIPALE.md', 'scripts/build-asset-filter.mjs', 'scripts/verify-public-release-v86.mjs']);
  assert.equal(Object.hasOwn(COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126, ownPath), false,
    'The terminal cannot admit its own merged bytes');
  for (const [path, receipt] of Object.entries(COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126)) {
    assert.deepEqual(Object.keys(receipt).sort(),
      ['commonSha256', 'covenantSha256', 'currentSha256', 'targetSha256']);
    for (const digest of Object.values(receipt)) assert.ok(validHash(digest), 'Invalid merged source digest: ' + path);
    assert.notEqual(receipt.currentSha256, receipt.covenantSha256, 'The Covenant source must advance: ' + path);
    assert.notEqual(receipt.currentSha256, receipt.targetSha256, 'The target source must advance: ' + path);
    const { common, covenant, documents } = hostReceiptChains(path);
    assert.equal(receipt.commonSha256, common.length
      ? common.at(-1).currentSha256 : documents[0].previousSha256, 'Changed common merge source: ' + path);
    assert.equal(receipt.targetSha256, documents.at(-1).currentSha256, 'Changed target merge source: ' + path);
    if (Object.hasOwn(AVP_COVENANT_SUCCESSORS_20261126, path)
      || Object.hasOwn(AVP_COVENANT_V012_SUCCESSORS_20261126, path))
      assert.equal(receipt.covenantSha256, covenant.at(-1).currentSha256, 'Changed Covenant merge source: ' + path);
    else assert.equal(path, 'docs/narrative/CAMPAGNE_PRINCIPALE.md',
      'Only the documented campaign append may lack an old Covenant host receipt');
    assert.equal(reviewedCovenantDlcBibleMergeDigest20261126(path, receipt.covenantSha256), receipt.currentSha256);
    assert.equal(reviewedCovenantDlcBibleMergeDigest20261126(path, receipt.targetSha256), receipt.currentSha256);
  }
  assert.deepEqual(Object.keys(COVENANT_V017_BIBLE_SUCCESSORS_20261126), ['docs/narrative/CAMPAGNE_PRINCIPALE.md'],
    'Covenant V017 can advance only the exact reviewed campaign document');
  assert.ok(Object.isFrozen(COVENANT_V017_BIBLE_SUCCESSORS_20261126));
  for (const [path, receipt] of Object.entries(COVENANT_V017_BIBLE_SUCCESSORS_20261126)) {
    assert.ok(Object.isFrozen(receipt));
    assert.equal(receipt.previousSha256, COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126[path].currentSha256,
      'Covenant V017 must follow the exact historical bible merge: ' + path);
    assert.equal(reviewedCovenantV017BibleDigest20261126(path, receipt.previousSha256), receipt.currentSha256);
  }
  const paths = hostPaths();
  for (const path of paths) {
    const seed = (AVP_HOST_SUCCESSORS_20261125[path] || AVP_FIORINA_JOIN_SUCCESSORS_20261125[path]
      || AVP_FIORINA_QA_SUCCESSORS_20261125[path] || AVP_ALIENS_JOIN_SUCCESSORS_20261125[path]
      || AVP_FIORINA_SPRITES_SUCCESSORS_20261125[path] || AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126[path]).previousSha256;
    assert.equal(sha(readSource(path)), reviewedAvpHostDigest20261125(path, seed), 'Unreviewed AVP host source bytes: ' + path);
  }
  assert.ok(Object.isFrozen(AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130));
  assert.deepEqual(Object.keys(AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130), ['scripts/build-asset-filter.mjs']);
  for (const [path, receipt] of Object.entries(AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130)) {
    assert.ok(Object.isFrozen(receipt));
    assert.equal(receipt.previousSha256, COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126[path].currentSha256);
    assert.equal(sha(readSource(path)), reviewedAvpReliefReconciliationDigest20261130(path, receipt.previousSha256),
      'Unreviewed AVP relief reconciliation bytes: ' + path);
  }
  for (const path of Object.keys(AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130))
    assert.ok(!Object.hasOwn(MAIN_SHARED_SKILL_GUIDANCE_SUCCESSORS_20261130, path), 'Post-passe-12 links must stay disjoint: ' + path);
  // BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK ALIEN_ISOLATION_DLC_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(ALIEN_ISOLATION_DLC_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(ALIEN_ISOLATION_DLC_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK ALIEN_ISOLATION_DLC_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK HORS_DES_OMBRES_DLC_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(HORS_DES_OMBRES_DLC_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(HORS_DES_OMBRES_DLC_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK HORS_DES_OMBRES_DLC_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205
  assert.ok(Object.isFrozen(REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205));
  for (const [path, receipt] of Object.entries(REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_A_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(REVIEW_DECISIONS_A_SUCCESSORS_20261206));
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_A_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_A_SUCCESSORS_20261206
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_B_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(REVIEW_DECISIONS_B_SUCCESSORS_20261206));
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_B_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_B_SUCCESSORS_20261206
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_C_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(REVIEW_DECISIONS_C_SUCCESSORS_20261206));
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_C_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_C_SUCCESSORS_20261206
  // BEGIN POST-PASSE-12 CHAIN CHECK XENO_TRIALS_V250_PORT_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(XENO_TRIALS_V250_PORT_SUCCESSORS_20261206));
  for (const [path, receipt] of Object.entries(XENO_TRIALS_V250_PORT_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK XENO_TRIALS_V250_PORT_SUCCESSORS_20261206
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_D_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(REVIEW_DECISIONS_D_SUCCESSORS_20261206));
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_D_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_D_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(TANTALUS_PASSE12_SUCCESSORS_20261128));
  for (const [path, receipt] of Object.entries(TANTALUS_PASSE12_SUCCESSORS_20261128)) {
    assert.ok(Object.isFrozen(receipt));
    const expected = reviewedAfterTantalusPasse12_20261205(path, receipt.currentSha256);
    assert.equal(reviewedTantalusPasse12Digest20261128(path, receipt.previousSha256), expected);
    assert.equal(sha(readSource(path)), expected, 'Unreviewed Tantalus passe 12 source bytes: ' + path);
  }
// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 8 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS8_SUCCESSORS_20261210

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 9 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS9_SUCCESSORS_20261212

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 10 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS10_SUCCESSORS_20261212

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 11 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS11_SUCCESSORS_20261212

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 12 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS12_SUCCESSORS_20261213

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 13 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS13_SUCCESSORS_20261213

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 14 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS14_SUCCESSORS_20261213

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 15 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS15_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 16 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS16_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 17 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS17_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 18 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS18_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 19 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS19_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 20 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS20_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 21 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS21_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 22 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS22_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 23 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS23_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_PASS23_QA_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_PASS23_QA_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_PASS23_QA_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed PASS23 QA source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_PASS23_QA_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 24 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS24_SUCCESSORS_20261214

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 25 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS25_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 26 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS26_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 27 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS27_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 28 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS28_SUCCESSORS_20261215

// BEGIN POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215
  assert.ok(Object.isFrozen(BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215));
  for (const [path, receipt] of Object.entries(BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215)) {
    assert.ok(Object.isFrozen(receipt) && validHash(receipt.previousSha256) && validHash(receipt.currentSha256));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256);
    assert.equal(sha(readSource(path)), reviewedPostPasse12Tail20261205(path, receipt.currentSha256),
      'Unreviewed bibles pass 29 source bytes: ' + path);
  }
// END POST-PASSE-12 CHAIN CHECK BIBLES_CONTINUATION_PASS29_SUCCESSORS_20261215

  return Object.freeze({ baselineCommit: AVP_HOST_BASELINE_20261125, successors: paths.length,
    joinedSuccessors: Object.keys(AVP_FIORINA_JOIN_SUCCESSORS_20261125).length,
    qualitySuccessors: Object.keys(AVP_FIORINA_QA_SUCCESSORS_20261125).length,
    aliensMergedSuccessors: Object.keys(AVP_ALIENS_JOIN_SUCCESSORS_20261125).length,
    aliensIncomingSuccessors: Object.keys(ALIENS_AVP_JOIN_SUCCESSORS_20261125).length,
    spriteSuccessors: Object.keys(AVP_FIORINA_SPRITES_SUCCESSORS_20261125).length,
    spriteV116Successors: Object.keys(AVP_FIORINA_V116_SUCCESSORS_20261125).length,
    covenantV012Successors: Object.keys(AVP_COVENANT_V012_SUCCESSORS_20261126).length,
    historicalEvidenceTransferred: false });
}
