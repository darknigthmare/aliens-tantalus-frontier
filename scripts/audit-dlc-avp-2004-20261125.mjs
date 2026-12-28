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

// BEGIN POST-PASSE-12 LINK REVIEW_DECISIONS_E_SUCCESSORS_20261206
// Owner review E (2026-12-06): the eight expeditions in English (dlc/expedition-english, RM-5-b-3), depot road ditch only (Q-IF-4-d), event-driven voice layer, /favicon.ico (RM-5-b-4), sw.js cache -revue-e, docs.
// Generated by regen-postlink.py: previous = exact chain endpoint (alternates =
// the other branch ends it joins), current = reviewed live bytes.
export const REVIEW_DECISIONS_E_BASELINE_20261206 = '982c2ded572e8d64decf3190c9b6442ec5317fb1';
export const REVIEW_DECISIONS_E_SUCCESSORS_20261206 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '8cb92b7b40aea99e80bafc855a37a92f2c3d5d8b0dd5082da513c1d10081bb83',
    currentSha256: 'ec0b6755ab8c0addee2c7f598fba8f03c4d5a0d30ae7260b7984a20a7638a694'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '662ef030275160af0cd7d302cd3ea017eb966235be5f680e0499775f0090d7b0',
    currentSha256: '963e1aaf772cf271519c920191b84a3b50b7522375fa8b6c1c59f7644526eb0b'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'ae6397559f5d4d9514911266c6a24099a6d2568a426a4e7150a541a3956ae237',
    currentSha256: '49603f2d105a7b08bd6c48297ca610a9ccc6ada6ff3240436a62944fae471fc5'
  }),
  'package.json': Object.freeze({
    previousSha256: 'edc5e344d91030e6ce4119b746aa2afddb66dd0438ffe4c4a1d93f9facb5a2cb',
    currentSha256: '8c29d930123ef45588620c55b846a2ec7453eea582a33b28a04a81ee2f50dad2'
  }),
  'scripts/build.mjs': Object.freeze({
    previousSha256: '463e538389fb245cdebf178c53c031febe441a21508f518c4630bc9a07f990b5',
    currentSha256: 'cfa3911089314dbf3c38807f25576d21f4466a422d82453c17e24d9a1bdb50ad'
  }),
  'scripts/dev.mjs': Object.freeze({
    previousSha256: 'f38c009275584673add35bded4576e38cac3a7743a65aad470acdf0f126a44b3',
    currentSha256: 'c1217a4e9bdb06383ac1a388ce94c1975b3d3dac88f71369860c8649dec2ddb1'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '4ec08cfddc261cea4b7df77a2e8c5286acd4afaf491abbd812e891d3387fa37f',
    currentSha256: '4d2da745dd349a8885002700a3c788336d576fd35f7be0b8a312d54617171a80'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'dafd116035f7e2facec025b58d18d627a18f498419b9700246ffd9c0df4624d7',
    currentSha256: '80e47fa804c340326936fee09ee37dfca104d9044eac497664ed95d6c2708daa'
  }),
  'sw.js': Object.freeze({
    previousSha256: '66b85a2e393b6b6ec493d521fe068f5ce23107935d4fa8daf09c1b3dd99bebe9',
    currentSha256: '890a580ca90f1749087dbf2cc84228b45b01d7a5b9d11bf363d0799117a7a551'
  })
});
export function reviewedReviewDecisionsE20261206(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, REVIEW_DECISIONS_E_SUCCESSORS_20261206,
    'Broken review-decisions-e source chain: ');
}
// END POST-PASSE-12 LINK REVIEW_DECISIONS_E_SUCCESSORS_20261206


// BEGIN POST-PASSE-12 LINK NEXT_GEN_RENDER_SUCCESSORS_20261222
// Next-gen mission render (2026-12-22): sky, weather, clouds, dynamic light, streamed pictures, Ultra quality; assistant skills merged from main.
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const NEXT_GEN_RENDER_BASELINE_20261222 = '1296a3be00cc61a0c6b84f9f0be7567c0269e3c4';
export const NEXT_GEN_RENDER_SUCCESSORS_20261222 = Object.freeze({
  'AGENTS.md': Object.freeze({
    previousSha256: 'ecbab22bdd818227e367016e6ca9747907583247bff0d462835934c7c230cbf2',
    currentSha256: '0bc6e8b87f1d535cd315f726d6dd7d47fa3f603218d117d703bc66aa6ad86ed9'
  }),
  'CLAUDE.md': Object.freeze({
    previousSha256: '7b05a38d786af6850a14a1c768a2b2665726f0ab7503a40830e6c5c792202987',
    currentSha256: '41d5bbb33370132a0671b61cab3e479f4b6190b0d3a6544c25bf9ef8144ec93d'
  }),
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: 'ec0b6755ab8c0addee2c7f598fba8f03c4d5a0d30ae7260b7984a20a7638a694',
    currentSha256: '8a2f0350cab4b3466ceebcef8703e2dcf70582cedc234417197a95462afbef21'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '963e1aaf772cf271519c920191b84a3b50b7522375fa8b6c1c59f7644526eb0b',
    currentSha256: '88d4d18dcb36799663c02ed5122a61e6b64b5e703efbbfc17fcab87d2e754d1e'
  }),
  'index.html': Object.freeze({
    previousSha256: '45ab74083cc4f5b68aafd2239300032849165c4b45888e7f654bb7b5d9660b7c',
    currentSha256: 'c4d0163a224be2be254135c4e7e4b6f05715a5c84a40454de032f3f8bbaf9566'
  }),
  'package.json': Object.freeze({
    previousSha256: '8c29d930123ef45588620c55b846a2ec7453eea582a33b28a04a81ee2f50dad2',
    currentSha256: 'a5999922353feefc8941f8149ac82caff539d29bbe6fcfd6cf34dd57b8ecdd55'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '4d2da745dd349a8885002700a3c788336d576fd35f7be0b8a312d54617171a80',
    currentSha256: '6a8cce110e9477457e67dcff87bac65f705b2bbb981b159a78636e4ddc1644b1'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '80e47fa804c340326936fee09ee37dfca104d9044eac497664ed95d6c2708daa',
    currentSha256: '53d6b175cc24b4ee903be96afe9bca2496506424624cdf40c811df16ae484d0b'
  }),
  'src/apc-convoy-runtime-v121.js': Object.freeze({
    previousSha256: '166567754ff9a6b1a5c03d6bc3c36937324835ba371bc2b7718716604ca03200',
    currentSha256: '9ba9a43944b83594851d6474235a06106c54a9221d20b1248d797630af0fb52c'
  }),
  'src/game-production-runtime.js': Object.freeze({
    previousSha256: '3881eaa5127ebe4c077fce65f053a07504a3dd09a10d1db6e53a4d45f8943aec',
    currentSha256: '1fc1fbdd0971e008444aa45858c4155f8f7181d750e159ffdf00bfbf2e77a241'
  }),
  'src/game-v51-runtime.js': Object.freeze({
    previousSha256: '8adb6bf47a43266b87227bf9539130b8dff2b8aaf09a3af59ae19cf69f188c19',
    currentSha256: 'be323127b77b91acd06ad481417b1725cc81df425a53f1d568efc833169e48e7'
  }),
  'src/game-v52-level-runtime.js': Object.freeze({
    previousSha256: '4275cea457def20803b604fe14ebe8425a31b94317f4e8dd475e6010aa0551e0',
    currentSha256: '8a9fc41a78ce782863adc140a65fcccbc4588fc9f383e55a13a84da98fd1c472'
  }),
  'src/game-v52-runtime.js': Object.freeze({
    previousSha256: '10551938a23e2b0f235d5b1e031b5d0befac5713d31d74bba27af7d655075fb2',
    currentSha256: 'd31fbdfe99c61f2711650bd2068849ac9f4dbefe1402f23b5b6ad15cb03c9ffc'
  }),
  'src/save.js': Object.freeze({
    previousSha256: 'e9f0bf16b625676015113e615be0a66da62fdd1c46fee2701f952886040f570b',
    currentSha256: 'd812572d473848e1131cf077af3a54cd89e88808c34a930a0f4642e70ce1e0a1'
  }),
  'src/vfx-v188.js': Object.freeze({
    previousSha256: '38fc52189d7679728aacfe9a912fd6c13ef00ef62af0ee7d3085eb223ce8520d',
    currentSha256: 'af68532552e978caff32c2650141a2d282d47ead0589a1efccf1ef59ac045190'
  }),
  'sw.js': Object.freeze({
    previousSha256: '890a580ca90f1749087dbf2cc84228b45b01d7a5b9d11bf363d0799117a7a551',
    currentSha256: '4371b672f73cb8a267cfa691dbf1fa4d531a85975a193a03b510decc6679ee46'
  })
});
export function reviewedNextGenRender20261222(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, NEXT_GEN_RENDER_SUCCESSORS_20261222,
    'Broken next-gen-render source chain: ');
}
// END POST-PASSE-12 LINK NEXT_GEN_RENDER_SUCCESSORS_20261222


// BEGIN POST-PASSE-12 LINK WEATHER_PLAY_SUCCESSORS_20261223
// weather acting on perception and optional WebGL sky (owner decisions RN-1, RN-3), then grounded levels, water and code-drawn models (owner request 2026-12-22)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const WEATHER_PLAY_BASELINE_20261223 = '625edf836ac53679b8695ba7839da6ecd7132ab0';
export const WEATHER_PLAY_SUCCESSORS_20261223 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '88d4d18dcb36799663c02ed5122a61e6b64b5e703efbbfc17fcab87d2e754d1e',
    currentSha256: '7889dbe5d3962bbc4dca78310b380d36812781b09fb2fe72de8a9b48c3b31997'
  }),
  'index.html': Object.freeze({
    previousSha256: 'c4d0163a224be2be254135c4e7e4b6f05715a5c84a40454de032f3f8bbaf9566',
    currentSha256: '2d79022cc6bb5254c342772d92b86b371ee42eb2b204c532682a3defdfd0568b'
  }),
  'package.json': Object.freeze({
    previousSha256: 'a5999922353feefc8941f8149ac82caff539d29bbe6fcfd6cf34dd57b8ecdd55',
    currentSha256: 'c176e58712ea57ca1f0a8038fc595e7e94fd8f73fa5d79d15c1a44b44b07d793'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '6a8cce110e9477457e67dcff87bac65f705b2bbb981b159a78636e4ddc1644b1',
    currentSha256: 'a9ac97c2ef11a12d71448ba2726cdafa1c64114f70be7d2124d38b415b393128'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '53d6b175cc24b4ee903be96afe9bca2496506424624cdf40c811df16ae484d0b',
    currentSha256: '587f4b96517fecf1a54f8fff2a51c1a7635e36c2e8180922874bb167f3db0cef'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '90034196b369c585c28d74d5802047e15bbfbe0faffbd2cbd29deb6501a47997',
    currentSha256: '572c55f77625186ec8acf2ce321592759ea48c28b4c3e5fb03039580b7872674'
  }),
  'src/c12-horde-runtime-v121.js': Object.freeze({
    previousSha256: '08bf29cb6309f7e992a874b3f761edbf39a7b464a9e73edc930eddadb03ef327',
    currentSha256: '3cc6b940020ea2ea89d46fbc6fc00be767b576b1023357f8a3ed44b34e45dfc6'
  }),
  'src/ecosystem-missions-v131.js': Object.freeze({
    previousSha256: '552a626c4780b8d4784d1f122b556cc7e37a1bfe3b2f3b4577d42a39bd1abb59',
    currentSha256: '2ba0d226c219ad785cb3e28ea515e7b04de0fe100781196736c61ec19d7db43d'
  }),
  'src/game-production-runtime.js': Object.freeze({
    previousSha256: '1fc1fbdd0971e008444aa45858c4155f8f7181d750e159ffdf00bfbf2e77a241',
    currentSha256: '89e5657f6b7bec097fd56a874344d4ef6a467cc40fc9658986cf3b74d7274ee8'
  }),
  'src/game-v51-runtime.js': Object.freeze({
    previousSha256: 'be323127b77b91acd06ad481417b1725cc81df425a53f1d568efc833169e48e7',
    currentSha256: 'ec8a9309ec2995b642612fe9bb6ba2a5796d496801057b6e92a06e1dc8e54f2d'
  }),
  'src/game-v52-level-runtime.js': Object.freeze({
    previousSha256: '8a9fc41a78ce782863adc140a65fcccbc4588fc9f383e55a13a84da98fd1c472',
    currentSha256: '89cc934ad72bc7e5efcbea866067bc1f23ca4b7de19d525e7a20ce61c4af4ab9'
  }),
  'src/legacy-operations-v131.js': Object.freeze({
    previousSha256: 'eda2db2f498ee7a692c3a41225edd42d144918417168b7fc2678f715fd896d76',
    currentSha256: 'b27a90dd658ac5962dc6007c4c9f92ecc8bc01fed06e7079dbf39f092392390c'
  }),
  'src/mecha-missions-v131.js': Object.freeze({
    previousSha256: '872932986e98c5e25744a204e7a7297fcc98001fc6e5a7409beba4c106627ab2',
    currentSha256: '83b5363553590d1f8c5b0cf128ac5043a6ce2313f3c114f04691ca7505c84724'
  }),
  'src/mecha-systems-v131.js': Object.freeze({
    previousSha256: '8b4392cc457b3365aa075be83ff5adcef63edc6de45f84fb4fe0f571b3487087',
    currentSha256: 'f0063c1a148d8780a08cc5d9c6444dbd38c729bd2934b3d159605be1516ecb13'
  }),
  'src/narrative-evidence-v132.js': Object.freeze({
    previousSha256: '61ec802599eaa817d762a0a91b437b0414c7979ea4628a6142956c22ba2146c3',
    currentSha256: 'd198c5a59e717940506091a0983e1fb02be9c350f1b0d4a739972fd355d4dfac'
  }),
  'src/save.js': Object.freeze({
    previousSha256: 'd812572d473848e1131cf077af3a54cd89e88808c34a930a0f4642e70ce1e0a1',
    currentSha256: '077421c92d65d53ed5e554b36d18a25e7832696550bb843f26dda012f76cbf6e'
  }),
  'src/vertical-world-v130.js': Object.freeze({
    previousSha256: '613fda47d3edf9cc42770671542f6755511dcc77efac7e8bdcdd0efa2e317222',
    currentSha256: 'eee4f2823b7b59d17050315251aa52be9fde738ecf7619cd86504d02e1944178'
  }),
  'sw.js': Object.freeze({
    previousSha256: '4371b672f73cb8a267cfa691dbf1fa4d531a85975a193a03b510decc6679ee46',
    currentSha256: '2bc0beddaada6711d8d99110a5322bf3486a7689e251340739a7ee411bd215ec'
  })
});
export function reviewedWeatherPlay20261223(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, WEATHER_PLAY_SUCCESSORS_20261223,
    'Broken weather-play source chain: ');
}
// END POST-PASSE-12 LINK WEATHER_PLAY_SUCCESSORS_20261223


// BEGIN POST-PASSE-12 LINK SAURIA_LANDSCAPE_SUCCESSORS_20261224
// Sauria drawn from their own host species, phone landscape layout and annex campaigns 2-5 (owner requests 2026-12-22)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const SAURIA_LANDSCAPE_BASELINE_20261224 = '74cdce1eb55e7622a599f2e9694b61a5e2d9ede6';
export const SAURIA_LANDSCAPE_SUCCESSORS_20261224 = Object.freeze({
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '8a2f0350cab4b3466ceebcef8703e2dcf70582cedc234417197a95462afbef21',
    currentSha256: 'd200dcf95381f36838c5d19276c78fdf0978c0f7821cd11c56007681513fe011'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '7889dbe5d3962bbc4dca78310b380d36812781b09fb2fe72de8a9b48c3b31997',
    currentSha256: 'af88740c6c68fc203dd47af2d0ea4c29c2c5aa9c9959bc7528578232fca53377'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '49603f2d105a7b08bd6c48297ca610a9ccc6ada6ff3240436a62944fae471fc5',
    currentSha256: 'af1e96560b3e1bc39567bff231049de35b556fa1a23bec9d775fae80a448cf7d'
  }),
  'index.html': Object.freeze({
    previousSha256: '2d79022cc6bb5254c342772d92b86b371ee42eb2b204c532682a3defdfd0568b',
    currentSha256: '130df48b70b5180379b89c6525b2861cdaa9778cc131d82a7e23529b4d1efd0f'
  }),
  'package.json': Object.freeze({
    previousSha256: 'c176e58712ea57ca1f0a8038fc595e7e94fd8f73fa5d79d15c1a44b44b07d793',
    currentSha256: 'a6409e618b836285fa07eacf571d13d7f6ed8cb04db08090df0d4ea7d9e6467b'
  }),
  'player-onboarding-v84.css': Object.freeze({
    previousSha256: '6777002acd6f07dc583388b59aecf11a03e7e254aca7dab3c93c3b21d49522a4',
    currentSha256: '4e2904745423ebb27328e9c7f0ee3e885b9d1e343d224ac333544799c5627ccb'
  }),
  'scripts/verify-act5-endings-v188.mjs': Object.freeze({
    previousSha256: 'b99335b0ee1afe647b75561e3fbac7dc2990a605c3cddb66e16131c02fb30179',
    currentSha256: 'dca99800074d8b51386c472eb45c824e25951daddff2358777846b649b399c96'
  }),
  'scripts/verify-asphodele-hub-2-v188.mjs': Object.freeze({
    previousSha256: '7ad4418aac65adc50159683c59a96ddce452823ab09ef938cfb82066898bd469',
    currentSha256: 'c647d9f8a124addab3f5b93ca89e1a557ff0717f34bfad34d919dc941bd6206a'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'a9ac97c2ef11a12d71448ba2726cdafa1c64114f70be7d2124d38b415b393128',
    currentSha256: 'e6dd56a9037b36aabfa3fa68f17f9cac1e71b1b9248d57ce969bd8775c1a21ed'
  }),
  'scripts/verify-bugfix-insertion-v188.mjs': Object.freeze({
    previousSha256: 'fe98a1c57b1cb7d59c81003f2d1693dd53968898117dd17d90c1f828293d0bb0',
    currentSha256: '394a182c7e1161cb91b60baaf291a76f5b3260189240a387a31dd42641d80a9d'
  }),
  'scripts/verify-campaign-story-v160.mjs': Object.freeze({
    previousSha256: 'a4f1dd47a487b7afe8acbb0190351a20d9cd0a9ae64f4f6eafb70a5887ea39a5',
    currentSha256: '3d47352374bd20fc07dfe1cecd4b534af4064e97258f8c94d324d0417d981a84'
  }),
  'scripts/verify-campaigns-after-fiorina-v188.mjs': Object.freeze({
    previousSha256: '41e43998c41f551a38400aab1c7acba87d239e934a2b392e66faa43ccfee7d99',
    currentSha256: '6152b11dfbc215ec9c46a0eaad404c267c48ccebdcf75eefe2739c8c9dbc8554'
  }),
  'scripts/verify-colony-crew-v188.mjs': Object.freeze({
    previousSha256: 'b1e4b78cd0f57c8d9d6e551276313d3166c4dd148b6452f4eb4f991adc7b6a71',
    currentSha256: '1e62f60754df8647178368f0996ae7fcac7d9c503125a9b53df780fa40886f0e'
  }),
  'scripts/verify-colony-siege-v188.mjs': Object.freeze({
    previousSha256: '7fe94e462c3b9bfcee0165854254a0669ec61df3135f339e5c0cfc9ccfe4c26b',
    currentSha256: 'c5c293e7d320f0f5060cdcc6b5ed88c6035575681dfac7035184c684a81d3c6e'
  }),
  'scripts/verify-mission-classes-v188.mjs': Object.freeze({
    previousSha256: 'd25effc206849831968e2848991723794c7d7b57c23a74d0abe4715b2166148b',
    currentSha256: '70066cca07d1130ca5822260469cd20097942ff06c64665ff0954d78120130fc'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '587f4b96517fecf1a54f8fff2a51c1a7635e36c2e8180922874bb167f3db0cef',
    currentSha256: 'e1dc7bfa17e2fccd93bdc7de95ddb0e901abb8c54d48a2f3853216678dde1167'
  }),
  'scripts/verify-queen-mother-art-v188.mjs': Object.freeze({
    previousSha256: '2bfd94395adcd5ca0b6d6b6ae9ed8dd9bf9d550e3cb90b3dc52b903e63de2b24',
    currentSha256: '493521cbc55593eb9333e15a298a5958344b1305837d250191e1663c19607bf4'
  }),
  'scripts/verify-side-campaign-queens-v188.mjs': Object.freeze({
    previousSha256: '823077ac2b28c4bf3d25ace4dab408ecf06be66ff6f243bd17400fe9c82ef7ba',
    currentSha256: '157437a19f92f7239fa68706910a2c33b7e78945892a0130402367f24d430eda'
  }),
  'scripts/verify-story-cinematics-v188.mjs': Object.freeze({
    previousSha256: 'ae9e955fcba257fe70204461e17f56735045033c29509adccd9939a08d97c715',
    currentSha256: '1906a49a2a0556e3e6641c9ad154037de36f764dc6a5f163072e26295be4f70e'
  }),
  'scripts/verify-story-quai-nord-v188.mjs': Object.freeze({
    previousSha256: 'bb2e91c0977fa1af8350bd3d7102efce0dbe81f5ba950801e4c1c81246c615dd',
    currentSha256: 'de95d3d996b94273e9b5dcafc6ce4c9117ca80734ac15d95a958528be0860fe9'
  }),
  'scripts/verify-tantalus-priorities-v188.mjs': Object.freeze({
    previousSha256: 'c4531a31c8d716050faeb1f16a527ad568d7b3e082754ebf32b99b8736bd2a11',
    currentSha256: '474f5f6b10794ba0b3fe166fef7b1dffc272019c15c953dce8f88a24254bb1d3'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '572c55f77625186ec8acf2ce321592759ea48c28b4c3e5fb03039580b7872674',
    currentSha256: '1ef175fd4438e11e10714c0fa0c70733d4b8a64e61a1977b03949b9e38b2224b'
  }),
  'src/content.js': Object.freeze({
    previousSha256: 'd44ce88086d728ece61c6196206aa70e93499e138726db2a9f0d51d48164987a',
    currentSha256: '9de2124302cde57ba46a97b144e2d9b5fff2af1e107ad73ebe71cf1a9718779a'
  }),
  'src/crew-quests-v188.js': Object.freeze({
    previousSha256: '3c973ceed9a0e60476e8a5b053c999c45e8b05efa8f11e4da398c0ecb388d9c4',
    currentSha256: '3015ecc072229343fb33fbbe425f712a4001c145edfcd37194270ce35f553649'
  }),
  'src/crew-ui-v85.js': Object.freeze({
    previousSha256: 'ca538c46b5134d1b9f2ff7d8f6d1e0392a5c729f73456051de3ad682aff01835',
    currentSha256: '881d591a0e579467234d78906a77657ddeeaa120e9cabe4eb3a6f3d18d174bd5'
  }),
  'src/ecosystem-missions-v131.js': Object.freeze({
    previousSha256: '2ba0d226c219ad785cb3e28ea515e7b04de0fe100781196736c61ec19d7db43d',
    currentSha256: 'f24312c116f25c4af841e258285e2e6c0e8dd672c905ca53a627f73a7899069e'
  }),
  'src/game-production-runtime.js': Object.freeze({
    previousSha256: '89e5657f6b7bec097fd56a874344d4ef6a467cc40fc9658986cf3b74d7274ee8',
    currentSha256: '9f46e38d008bbf57f27f1bf227c6446b2df95ae99044d55f109689fc6bb33938'
  }),
  'src/game-v52-runtime.js': Object.freeze({
    previousSha256: 'd31fbdfe99c61f2711650bd2068849ac9f4dbefe1402f23b5b6ad15cb03c9ffc',
    currentSha256: '2ce0bf78145f0d918f0481c032955462df4f6a19cb314b84934e5f7287614516'
  }),
  'src/hub-port-meridien-v90.js': Object.freeze({
    previousSha256: 'c6b38c0fd78f8576cfc72769b6b3b0a8bda12764dfdffb2b35f20bbf23ff1fc9',
    currentSha256: '4af81e30802e78646c328ddd52f673cdda90c8b451d4e1e1502f08895349a1c5'
  }),
  'src/i18n-auto-v185.js': Object.freeze({
    previousSha256: '78de41b2bdeda2ef697b9f06cbb5ce2c32913afec72bcdbb2f08fa7ffd000d9f',
    currentSha256: '5912659aea008e2b4566d7ec890731c50043d1e8bae5263cb504f3f7e65c1591'
  }),
  'src/mission-dropship-handover-v188.js': Object.freeze({
    previousSha256: 'a9254499a4bf318b3cf9a0535d20ff72ec65916ea8532701829db82390fd2326',
    currentSha256: '726f9cd9ef5eef9af11b5d308059796f3994e2447abe4631a0dfc276f08546aa'
  }),
  'src/player-creator-ui-v84.js': Object.freeze({
    previousSha256: '9fbd87b348d2e9c4a15658f37de3b065b57a04447b4dc4aaa7d90af70077f52e',
    currentSha256: '740f515122c5c5c25369f68e46cc2d91d8dc13c29bfd4060af7c71a785809192'
  }),
  'src/save.js': Object.freeze({
    previousSha256: '077421c92d65d53ed5e554b36d18a25e7832696550bb843f26dda012f76cbf6e',
    currentSha256: '474390e81456d3d7ed35d2c0bcc0f29d67bcc893044969d6ca3c4a56b2335293'
  }),
  'src/story-act5-v188.js': Object.freeze({
    previousSha256: '02d49f6588fd3c8e5fb7d0b393a553eec8af65b050f00c40e1aa0dec13499a1d',
    currentSha256: '78dc1e75f32a49a1316421d0bf15c97f117f2a7f534a117afddfcc8730e8a1f6'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: 'da4694f0041b778f0b5e744d512027c943b8b98a65cb42184bf7c3eb3f85f411',
    currentSha256: '5c16972f32b355d7ee90bce34ed2163d5fd6423667e38b9abdc18fe8488e3532'
  }),
  'src/travel-messages-v188.js': Object.freeze({
    previousSha256: 'de64bd55b1e7d41dcdc4ccb13706a8edb0b637af3bf71b47780fd1a12e8e7538',
    currentSha256: '5fa995d7d9f25c802a123ae4ea97b442b4a43a87d458f28dd961d42d08f6b0f3'
  }),
  'sw.js': Object.freeze({
    previousSha256: '2bc0beddaada6711d8d99110a5322bf3486a7689e251340739a7ee411bd215ec',
    currentSha256: '3e6e7aa97368ed340fd9de5104627283d0010b53e56f6ca5d9b593a460fb038e'
  })
});
export function reviewedSauriaLandscape20261224(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, SAURIA_LANDSCAPE_SUCCESSORS_20261224,
    'Broken sauria-landscape source chain: ');
}
// END POST-PASSE-12 LINK SAURIA_LANDSCAPE_SUCCESSORS_20261224


// BEGIN POST-PASSE-12 LINK ECHO_BASIN_AIR_SUCCESSORS_20261225
// Echo Basin floor given thin air (owner approval 2026-12-22) and the archive manifest kept for the host build
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const ECHO_BASIN_AIR_BASELINE_20261225 = '4058743c32026fb99649b37c40587c316058809c';
export const ECHO_BASIN_AIR_SUCCESSORS_20261225 = Object.freeze({
  '.vercelignore': Object.freeze({
    previousSha256: 'c2552e9024e06ecc5f0628cdb48ae265047ab657e3d7c68c7c9b6561738b4e6a',
    currentSha256: 'd893ecd28804f94155d320f3232af89d680681c3620225fec5593390fab140ea'
  }),
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: 'd200dcf95381f36838c5d19276c78fdf0978c0f7821cd11c56007681513fe011',
    currentSha256: '767ddfb1375b21cd9608dc1cf500cc6b75ac47d0627c542bd27e05cebac51210'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: 'af88740c6c68fc203dd47af2d0ea4c29c2c5aa9c9959bc7528578232fca53377',
    currentSha256: '0875a2c1eece8dcef3a2a822a6222f53d1273364a8f9348c6114a6a74e53263f'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'af1e96560b3e1bc39567bff231049de35b556fa1a23bec9d775fae80a448cf7d',
    currentSha256: '0334b6a393cfa27a352fe2559ce6b952fcf978d3016569ef45ae4fa2ffda5251'
  }),
  'scripts/verify-dev-tools-v188.mjs': Object.freeze({
    previousSha256: 'da0ed47af0c98e2a8ea80f12bb18cf83448abcee895670705cf6f04db2358620',
    currentSha256: '32bc3b23f11e7d52cc28390fec50e12217f22606f9de43fbac7b89a4ae9d6406'
  })
});
export function reviewedEchoBasinAir20261225(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, ECHO_BASIN_AIR_SUCCESSORS_20261225,
    'Broken echo-basin-air source chain: ');
}
// END POST-PASSE-12 LINK ECHO_BASIN_AIR_SUCCESSORS_20261225


// BEGIN POST-PASSE-12 LINK WEAPON_FIGURES_SUCCESSORS_20261226
// published magazines of eight weapons, live capture and the redrawn Engineer (spec 022, owner request 2026-12-22)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const WEAPON_FIGURES_BASELINE_20261226 = 'afd791517fd35d8780078999f26cb538f82f720c';
export const WEAPON_FIGURES_SUCCESSORS_20261226 = Object.freeze({
  'docs/development/ARSENAL_COMPLETION_V188.md': Object.freeze({
    previousSha256: 'b101ac8b07a6447eab1d4949047a9cd44ed87dd383d6f46af01e1f22f624eee5',
    currentSha256: '275c11be54a3488a188291cdf008a4afbaf327b094ec2c7b978be079e6f5c661'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '0875a2c1eece8dcef3a2a822a6222f53d1273364a8f9348c6114a6a74e53263f',
    currentSha256: '31b6977feb279f7227f440766c877b820cf7dd943c4eb3715bc61347bce788a3'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '0334b6a393cfa27a352fe2559ce6b952fcf978d3016569ef45ae4fa2ffda5251',
    currentSha256: '7df53d2a51b9690216614519275780f5ed0d9ebf965e767bb5344c273e2cb663'
  }),
  'package.json': Object.freeze({
    previousSha256: 'a6409e618b836285fa07eacf571d13d7f6ed8cb04db08090df0d4ea7d9e6467b',
    currentSha256: '7e0f6a66e82d77386eafdc4ddc6b7f065d8f3536163c27599662045ba2bbcc93'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'e6dd56a9037b36aabfa3fa68f17f9cac1e71b1b9248d57ce969bd8775c1a21ed',
    currentSha256: '2cf95454b2bbdd664dd508a6eec79f8c4170821ac57867839d85dd3d459f2091'
  }),
  'scripts/verify-dev-tools-v188.mjs': Object.freeze({
    previousSha256: '32bc3b23f11e7d52cc28390fec50e12217f22606f9de43fbac7b89a4ae9d6406',
    currentSha256: 'e993cb31d25d994d63c95c8284ef15fb43522a829879f7e0e02831110f6427f8'
  }),
  'scripts/verify-owner-decisions-20261129-v188.mjs': Object.freeze({
    previousSha256: '52dd9c572e417829d7007115922744a9371dd9f8d0b4698924c650ad3f1d67e8',
    currentSha256: '10a8012d6094794a63785816562d75734cf57459fa9837ca667bc28298ad930c'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'e1dc7bfa17e2fccd93bdc7de95ddb0e901abb8c54d48a2f3853216678dde1167',
    currentSha256: 'bd0c61e1eead3a4ec76db531d97766442e094e951d0bee68962b6b89b10f78e9'
  }),
  'scripts/verify-vfx-v188.mjs': Object.freeze({
    previousSha256: 'ca69ee089c443e84e5a1c81d0bb09dbf92d55199733b13e8faead02d35ee8911',
    currentSha256: 'c637b4f95caed11965654335e51342c0ba2cf56dc66eac010dbcecca5cd03f50'
  }),
  'scripts/verify-weapon-arsenal-v188.mjs': Object.freeze({
    previousSha256: '91125edc354edd35cdf5f37eca098d8a2d3d017d50fda6b9f58e64063a5a690b',
    currentSha256: 'ddcf06f21d0f784ece460d145d24727b3a658598f7cfe02cfed5274ce3b14375'
  }),
  'scripts/verify-weapon-franchise-v188.mjs': Object.freeze({
    previousSha256: '832e13a129ad9e88cf67c604fce8844dcab73d8c8f8fd0df2ae3d7157f953b0c',
    currentSha256: '376dd3dccdbb08e89762db7e38c0600d2aa9b0775bd58683c4e83d58fa337476'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '2cfb6e4ee22651ceb5cfbf42097ca25c95650d92d61af623c02323d0d586ebe8',
    currentSha256: 'd9fe266a7a50ee446f18ec0d11e40300ec8046e9034743fe2401e09fc2bcc7b9'
  }),
  'src/content.js': Object.freeze({
    previousSha256: '9de2124302cde57ba46a97b144e2d9b5fff2af1e107ad73ebe71cf1a9718779a',
    currentSha256: '0cf18c4203f9b90d57b3eb94797e25bbbfde5a6a5e43ce3ac6b7b6b1f2fb4019'
  }),
  'src/held-weapon-profiles-v125.js': Object.freeze({
    previousSha256: '8ebfdfc221628d6a161c2b30001170273e2be10b05b8aedcd48098c4ca004dcb',
    currentSha256: '6a72f4d3665c552f5486c08683d52f1f21492df955049221f6b2030552451920'
  }),
  'src/legacy-operations-v131.js': Object.freeze({
    previousSha256: 'b27a90dd658ac5962dc6007c4c9f92ecc8bc01fed06e7079dbf39f092392390c',
    currentSha256: '1456c1ce8b68aec9d4ab824ad8b35e793e0611da7f925384f5218f2c4833ba90'
  }),
  'src/player-action-rig-v127.js': Object.freeze({
    previousSha256: 'f10520f04b4bdf3e84f53e8b61a8bb970e49e3e4a4597b32af3c6a6d40761195',
    currentSha256: 'a80a735c6e9c2161cb97bbeba1afff94ef7c6a01a345404572a30b206824ef3c'
  }),
  'src/save.js': Object.freeze({
    previousSha256: '474390e81456d3d7ed35d2c0bcc0f29d67bcc893044969d6ca3c4a56b2335293',
    currentSha256: 'd17bd951973654d157dd20b51c3b12e832d239354bdcc60e3e420ab598c56526'
  }),
  'src/vfx-slots-v188.js': Object.freeze({
    previousSha256: 'e25d6d37722a97b9452995aabe24856cb3821866e89c620ab32b71103856a420',
    currentSha256: '6028bdc4fd3960fc7df60057e51c237b6fabcfce74a0065cca99dc0ebceac56d'
  }),
  'src/vfx-v188.js': Object.freeze({
    previousSha256: 'af68532552e978caff32c2650141a2d282d47ead0589a1efccf1ef59ac045190',
    currentSha256: '92896fc99493dc0053b64181f848bfb16c08b16be58261546f8a624ae3e170c4'
  }),
  'src/weapon-arsenal-runtime-v188.js': Object.freeze({
    previousSha256: '65b287ba63c68e823a46a5702017215bf959266be60a2107861eb1c53cb7cb9e',
    currentSha256: 'fb53c95cddefa105c902a5b01a621b88eac4cde929e56d395f13774aaa59ba33'
  }),
  'src/weapon-feed-admission-v193.js': Object.freeze({
    previousSha256: 'ca19bca8245a532cdde8884cdd6bb95ca2a94b4b2b5c4b1bcdb559cad31d88fb',
    currentSha256: '7a8d9011b15b1ab021958e1a2976841e90c8a05930e7eacf48fb6eab836a2bad'
  }),
  'src/weapon-presentation-profiles-v124.js': Object.freeze({
    previousSha256: 'a669b8e448e12f540455c4ba6d8f670e44d8f50ff184d5f93d3c1bdd550caa22',
    currentSha256: '510531e392c1e4830744ec996a3e911634dbf1c0767cc21dfd9ace3170af6344'
  }),
  'sw.js': Object.freeze({
    previousSha256: '3e6e7aa97368ed340fd9de5104627283d0010b53e56f6ca5d9b593a460fb038e',
    currentSha256: 'fac2e697488dba022b6ef6ca4e0839514b63e500cebd46456e8eb1f75de551c0'
  })
});
export function reviewedWeaponFigures20261226(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, WEAPON_FIGURES_SUCCESSORS_20261226,
    'Broken weapon-figures source chain: ');
}
// END POST-PASSE-12 LINK WEAPON_FIGURES_SUCCESSORS_20261226


// BEGIN POST-PASSE-12 LINK FRANCHISE_FIGURES_SUCCESSORS_20261227
// creature, vehicle, equipment, module figures and 25 missing weapons (spec 023, owner request 2026-12-22)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const FRANCHISE_FIGURES_BASELINE_20261227 = 'a11b77b9656a5cd820115f76907a4f7abe573129';
export const FRANCHISE_FIGURES_SUCCESSORS_20261227 = Object.freeze({
  'docs/development/ARSENAL_COMPLETION_V188.md': Object.freeze({
    previousSha256: '275c11be54a3488a188291cdf008a4afbaf327b094ec2c7b978be079e6f5c661',
    currentSha256: '904b4373a31758b0e2191db018037c0cc489613ed5c7a8f58f2d514dbe6693e1'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '31b6977feb279f7227f440766c877b820cf7dd943c4eb3715bc61347bce788a3',
    currentSha256: '327296e455a93ce9fd2a7120bb6bc59a1c7a48bee7023eeabf58b82dc648957e'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '7df53d2a51b9690216614519275780f5ed0d9ebf965e767bb5344c273e2cb663',
    currentSha256: '91d2c48a79bc58aba03b05981e52866e6a02e4839e9ad0db760b7f5a2c2a1870'
  }),
  'package.json': Object.freeze({
    previousSha256: '7e0f6a66e82d77386eafdc4ddc6b7f065d8f3536163c27599662045ba2bbcc93',
    currentSha256: 'c19c91d7763fd53ca641d9162ecbc74c9d739ac09e5ec70983b7e346bb131998'
  }),
  'scripts/verify-audit-continuation-v157.mjs': Object.freeze({
    previousSha256: 'f13cfb11d5d3a6e09bb761cefda51285ab7ac710f4f7b30673a330005879986d',
    currentSha256: 'f9e5a7b74720e8fa1bb4ccd8a82e18abba9616034a7eca582d7a626b1c5f5556'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '2cf95454b2bbdd664dd508a6eec79f8c4170821ac57867839d85dd3d459f2091',
    currentSha256: '270e7550e95803a60c51df8628f877b698cca3ebab62b391a5eef70d0947a701'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'bd0c61e1eead3a4ec76db531d97766442e094e951d0bee68962b6b89b10f78e9',
    currentSha256: '9b3f657655a5581812ca613a58f332004c1c6e3462826a10e21849b558c2cfd8'
  }),
  'scripts/verify-weapon-arsenal-v188.mjs': Object.freeze({
    previousSha256: 'ddcf06f21d0f784ece460d145d24727b3a658598f7cfe02cfed5274ce3b14375',
    currentSha256: '43c03abe3f6e9b37634ed86d8d3ce2a59e65e0c979faaa86bdfb1096559b117e'
  }),
  'scripts/verify-weapon-franchise-v188.mjs': Object.freeze({
    previousSha256: '376dd3dccdbb08e89762db7e38c0600d2aa9b0775bd58683c4e83d58fa337476',
    currentSha256: '08f4599f3abe56bd8a5d58699e9b1e58cbc3239aa6edf17e053cc1dd1da22260'
  }),
  'scripts/verify-weapon-presentation-profiles-v124.mjs': Object.freeze({
    previousSha256: '25b3f9cdba084cb82cbd3f77f0415a840c3c86b04e2a551227ab9d5f6a7b36e6',
    currentSha256: '683b3540f8f41af851c61b445c2ed1a23afe142bb78661315eb2856fdc0927bd'
  }),
  'src/apc-convoy-runtime-v121.js': Object.freeze({
    previousSha256: '9ba9a43944b83594851d6474235a06106c54a9221d20b1248d797630af0fb52c',
    currentSha256: '1b7c775fecaf20b201d45b01214748cb14e86e0fe44e57b0cd67fdf7cb0deca6'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '1ef175fd4438e11e10714c0fa0c70733d4b8a64e61a1977b03949b9e38b2224b',
    currentSha256: '072d9478f940ba9afc4bacafd56a38806e5f9f2f9d0e172cb29c1496d679b942'
  }),
  'src/bioforge-runtime-v80.js': Object.freeze({
    previousSha256: '0ffe71663a484a1072010a89c8ce8ac79a27556d23fb0bc764c6fc0ca3a55297',
    currentSha256: '89a5ff2a257f5f3c3364917c88804d2ff42793e5716b537304ca59b1c4e65f7a'
  }),
  'src/catalog-runtime-v62.js': Object.freeze({
    previousSha256: 'af883c02a9d7414b628347367f0b1a812a666df1cf0552ca7cf2995c03e0a26c',
    currentSha256: '998b88d65b39de3d912c30412bfbaafabfc509b402028beafe1af32a23f9beb5'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: 'd9fe266a7a50ee446f18ec0d11e40300ec8046e9034743fe2401e09fc2bcc7b9',
    currentSha256: '308e7272af3e45b418065cefb15277e919307c34cc387d3d737993b50ddb6886'
  }),
  'src/content.js': Object.freeze({
    previousSha256: '0cf18c4203f9b90d57b3eb94797e25bbbfde5a6a5e43ce3ac6b7b6b1f2fb4019',
    currentSha256: '1cd7e9de5f9342e0e937fbff661a1cae2d46d3f6c231f26cf39a8d2ab5b3f525'
  }),
  'src/game-runtime.js': Object.freeze({
    previousSha256: 'a2dd71ff5cfc8b450172618f82a0f98710a4736e9cc64818a06b949ff7aba6d0',
    currentSha256: '04b18bbbe3ebbf4ee59bd11fcb63e6180c69c1591872aa73a0f907604e7e50b2'
  }),
  'src/game-v51-runtime.js': Object.freeze({
    previousSha256: 'ec8a9309ec2995b642612fe9bb6ba2a5796d496801057b6e92a06e1dc8e54f2d',
    currentSha256: '6fb2d11db3804a50dfbb9550bede2dde2200be8ab09e1464cfcf3a1ae34b8690'
  }),
  'src/game-v52-level-runtime.js': Object.freeze({
    previousSha256: '89cc934ad72bc7e5efcbea866067bc1f23ca4b7de19d525e7a20ce61c4af4ab9',
    currentSha256: '705f711936f2616e5acd2171020b3dab93f0698a3db4991f2a6856a0f725bc7e'
  }),
  'src/hive-missions-v131.js': Object.freeze({
    previousSha256: '6358b7625e5958781916d592e1f1d0228eb43de53e570c48289fbb1a39d82557',
    currentSha256: 'e562c02f54c87bb003c3c502188287ee19cece348818a9b81582e121a0ddb1da'
  }),
  'src/legacy-operations-v131.js': Object.freeze({
    previousSha256: '1456c1ce8b68aec9d4ab824ad8b35e793e0611da7f925384f5218f2c4833ba90',
    currentSha256: 'dd5722991bc1322c190cbbf34d7e629f077a745f1d9f5f07b135626349754cfa'
  }),
  'src/mecha-missions-v131.js': Object.freeze({
    previousSha256: '83b5363553590d1f8c5b0cf128ac5043a6ce2313f3c114f04691ca7505c84724',
    currentSha256: '9a380346b68d93c81f8d0daf9cf6177b1cfff46d699575d00dac2a9a16578bb9'
  }),
  'src/save.js': Object.freeze({
    previousSha256: 'd17bd951973654d157dd20b51c3b12e832d239354bdcc60e3e420ab598c56526',
    currentSha256: 'a76ca7f782ef695c7e30cd0d6c1f83c90419dbb8ff9d131d08edc18336158bf2'
  }),
  'src/weapon-reference-coverage-v122.js': Object.freeze({
    previousSha256: '854d7fc92500e7f0a7a172674c530433b0e5944ef5f9865571b32c3e806287c8',
    currentSha256: '410f3fe3cadbf441519adebd9c49f25f257efb276ff1bf0c04dd3a87466c583d'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'fac2e697488dba022b6ef6ca4e0839514b63e500cebd46456e8eb1f75de551c0',
    currentSha256: 'd4a708351bd03e3eae836368d6a4b5e154ff3a5d993bf10a7a7190c04970ab89'
  })
});
export function reviewedFranchiseFigures20261227(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, FRANCHISE_FIGURES_SUCCESSORS_20261227,
    'Broken franchise-figures source chain: ');
}
// END POST-PASSE-12 LINK FRANCHISE_FIGURES_SUCCESSORS_20261227


// BEGIN POST-PASSE-12 LINK WEAPON_SHAPES_SUCCESSORS_20261228
// one schematic per weapon without a plate, damage floor on bosses (spec 024, owner request 2026-12-23)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const WEAPON_SHAPES_BASELINE_20261228 = '14d93ea1443108eabd873586924d3dc357aecab0';
export const WEAPON_SHAPES_SUCCESSORS_20261228 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '327296e455a93ce9fd2a7120bb6bc59a1c7a48bee7023eeabf58b82dc648957e',
    currentSha256: '2eccbad8b2950c451cb5059123d4a9b94ec3058af325ff6a9461f5a128135155'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '91d2c48a79bc58aba03b05981e52866e6a02e4839e9ad0db760b7f5a2c2a1870',
    currentSha256: '0b043fea927d64915d7b968efdaf2651fbd00514bfa1b9fc6b5da5909cd43c14'
  }),
  'package.json': Object.freeze({
    previousSha256: 'c19c91d7763fd53ca641d9162ecbc74c9d739ac09e5ec70983b7e346bb131998',
    currentSha256: '279dc4ea782c4668b50f5f5a420a452505bae252396157425eacec87b7c6e9b5'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '270e7550e95803a60c51df8628f877b698cca3ebab62b391a5eef70d0947a701',
    currentSha256: '40f2f1759896ce7b056193c025ff462ba4eb8e6830eb516ae4ad04acaf219e32'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '9b3f657655a5581812ca613a58f332004c1c6e3462826a10e21849b558c2cfd8',
    currentSha256: 'c30478d70e442c410365ca82395b6de03da1d2932a1abed51d36479965d7c9f4'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '308e7272af3e45b418065cefb15277e919307c34cc387d3d737993b50ddb6886',
    currentSha256: '5af5b94de131a98489cdc75beab84c1dd2d2262752f4f6e535e183636fdd19c8'
  }),
  'src/game-v51-runtime.js': Object.freeze({
    previousSha256: '6fb2d11db3804a50dfbb9550bede2dde2200be8ab09e1464cfcf3a1ae34b8690',
    currentSha256: 'ebd5a58404abeb3a59d3778b67f8ca3231204ed4d2e443947b7ab4d2627f5c09'
  }),
  'src/weapon-arsenal-runtime-v188.js': Object.freeze({
    previousSha256: 'fb53c95cddefa105c902a5b01a621b88eac4cde929e56d395f13774aaa59ba33',
    currentSha256: '84ad98562daf4fed22ab73066c42d017ee57c1ca9e8f6eed195f9373ecb9b60f'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'd4a708351bd03e3eae836368d6a4b5e154ff3a5d993bf10a7a7190c04970ab89',
    currentSha256: 'b3a736114310c0aa8d8ac8a7d8eeff5b75ac7f2e962608ce5db507d3d1f619fb'
  })
});
export function reviewedWeaponShapes20261228(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, WEAPON_SHAPES_SUCCESSORS_20261228,
    'Broken weapon-shapes source chain: ');
}
// END POST-PASSE-12 LINK WEAPON_SHAPES_SUCCESSORS_20261228


// BEGIN POST-PASSE-12 LINK COSTUME_LOCKER_SUCCESSORS_20261229
// player locker: worn portraits and player wording (spec 025, owner request 2026-12-23)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const COSTUME_LOCKER_BASELINE_20261229 = '1fa55767b33aaa20c1eb989bf71afe0435ddc457';
export const COSTUME_LOCKER_SUCCESSORS_20261229 = Object.freeze({
  'LICENSE_NOTICE.md': Object.freeze({
    previousSha256: '7cb68d12e9f47641c45c8d61d5dbf5ba846ff3688a1f5be2ed9a637cfc88fa74',
    currentSha256: '57718895266dc31c3a8809294ac4ea5630d99a5a577a81cd15ce364f78f50d78'
  }),
  'assets/audio/manifest.json': Object.freeze({
    previousSha256: 'd62af84b5e5732ae052f5d488790867880ec2cf16b22c15be5d4ae2570517edd',
    currentSha256: 'e4abef7c0db4cb97d25b3386e23b2d84a1c7f2bf96d3fdea1dd276be0e4fc120'
  }),
  'docs/development/AUDIT_CONTENU_V188.md': Object.freeze({
    previousSha256: '767ddfb1375b21cd9608dc1cf500cc6b75ac47d0627c542bd27e05cebac51210',
    currentSha256: '7b6918461db133abf98980edec292f0ef516aa2e55cb68d6aa804be4b056137e'
  }),
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '2eccbad8b2950c451cb5059123d4a9b94ec3058af325ff6a9461f5a128135155',
    currentSha256: '042120ce441c93aeb126191be864422215ede1d0ecd94bf03effa71922bdaf6c'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '0b043fea927d64915d7b968efdaf2651fbd00514bfa1b9fc6b5da5909cd43c14',
    currentSha256: '29f7edc866815f8020908ec3178f1b1cfd9d6f2d35f610f7b33213a55b3b8639'
  }),
  'index.html': Object.freeze({
    previousSha256: '130df48b70b5180379b89c6525b2861cdaa9778cc131d82a7e23529b4d1efd0f',
    currentSha256: 'b677dc683fbf4ff35adde969bf5d2c090860f89c10c2fbda5aeb913f6e771148'
  }),
  'package.json': Object.freeze({
    previousSha256: '279dc4ea782c4668b50f5f5a420a452505bae252396157425eacec87b7c6e9b5',
    currentSha256: '94c306877717e1920b0bf2c22925f75ab0b28c26fd80029d5f61e66af09066d0'
  }),
  'scripts/verify-annex-campaigns-v188.mjs': Object.freeze({
    previousSha256: '9b91708904430862882a6c70845d3048529da1d4f32e9b08293f0bb2376d84fa',
    currentSha256: 'c9b6bb201871650f383ec20f7dc8b8474d3ed8b28a454b64ecdeaead54b7d65d'
  }),
  'scripts/verify-audio-cues-v188.mjs': Object.freeze({
    previousSha256: 'a908c66cfc545d893dc71143b61191898661aa800a0d60af7ff2153f66c53b33',
    currentSha256: 'a061fdc6effa7f9aadcb0b02847bec8872106b9c1ff8b82f758cfd0bf274d426'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '40f2f1759896ce7b056193c025ff462ba4eb8e6830eb516ae4ad04acaf219e32',
    currentSha256: 'fd97b0d104b883cde583c9b487655eda9f608786525a7cf788846e966948414b'
  }),
  'scripts/verify-campaign-lethe-v163.mjs': Object.freeze({
    previousSha256: '5eea0dbe953cf001c19e39b78059fb3a2e3db805da0e1a3b45d0ce4b00526815',
    currentSha256: '3343313a7421bc6242ea04a377a14f78c7155e9b77afc8ea1c4dd1c5151f64b3'
  }),
  'scripts/verify-campaign-story-v160.mjs': Object.freeze({
    previousSha256: '3d47352374bd20fc07dfe1cecd4b534af4064e97258f8c94d324d0417d981a84',
    currentSha256: '7e59a4c360dcf15a8194fcfc50c2c43885360897266c2b46d68f0cf420fbda3a'
  }),
  'scripts/verify-colony-levels-v188.mjs': Object.freeze({
    previousSha256: 'c732f8371ee09b9cd6df007b16fc49b7f0ec8be2a50da92520505f10407ae83b',
    currentSha256: 'b801a9a3ce2b7c4b923abd381fffb97e6557f3bd3072326722337031cca14c66'
  }),
  'scripts/verify-colony-siege-v188.mjs': Object.freeze({
    previousSha256: 'c5c293e7d320f0f5060cdcc6b5ed88c6035575681dfac7035184c684a81d3c6e',
    currentSha256: 'b99dbe76fb9e7fbf61cdc1218a7eb8c77ed6dc6b66c4c98035c40e24b8b59669'
  }),
  'scripts/verify-depth-holds-v188.mjs': Object.freeze({
    previousSha256: '3a73d870a5fb4ae1ee45a855a73345f5cd49ceaeae8a4dffb31ff079f8baa7af',
    currentSha256: 'cfadb445974fde98bf17269249ae3071234643dce681632578b53a58742a981e'
  }),
  'scripts/verify-dev-tools-v188.mjs': Object.freeze({
    previousSha256: 'e993cb31d25d994d63c95c8284ef15fb43522a829879f7e0e02831110f6427f8',
    currentSha256: 'deb8cdd591f125806829906a4d743fee4d7c7c82d0a8b3b1146344fd21ec193e'
  }),
  'scripts/verify-dropship-handover-v188.mjs': Object.freeze({
    previousSha256: '1cb712063f02cae042c25a0e11fff4eaf4a491c567e5df70731485e33dcfc0a9',
    currentSha256: 'c0e77044579b187956fffa3bf7a2fff2d260570f102542ba112526fa1d6026cb'
  }),
  'scripts/verify-gameplay-gaps-v188.mjs': Object.freeze({
    previousSha256: 'b68aa56336fd6a92933806523949bd8fedd2e6256a1c91bba708d77f440eb09f',
    currentSha256: '9cc6b7490c437f7c70885f82027e1e268aa5f45c753773c4e94e1e912ebe2763'
  }),
  'scripts/verify-legacy-operations-v131.mjs': Object.freeze({
    previousSha256: 'a7428649d649187a5de4da7fc2fbfbcbcee198935e1d51868206a99274fbc528',
    currentSha256: '2734e95ee1a8a2bf93d1e69d76960a2f3c4d476dc717ac9f56644de31a60ce37'
  }),
  'scripts/verify-mission-depth-v188.mjs': Object.freeze({
    previousSha256: '2bc35ec844bb44d57acea2bf63e2578de6e85436b5a9b3e10a82488c1bdf6d15',
    currentSha256: 'fc31f453cf8223794e6b0b66e658f02b9a773f31f9591a168b87fe940aff78d8'
  }),
  'scripts/verify-port-life-v188.mjs': Object.freeze({
    previousSha256: 'cfcfdd8ff5e3fe6e964c1cf306865b339a60b69c85fefcad407066e17513af70',
    currentSha256: '3dce56c0d17c59ef62d2d99cab81ef928dae0b5d7f240cebd462d392b2c0fe6d'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'c30478d70e442c410365ca82395b6de03da1d2932a1abed51d36479965d7c9f4',
    currentSha256: '6db8eccc7f35eb6d268f3770290f75d861d4b65558472185c1e4c5d17431f3cc'
  }),
  'scripts/verify-reload-presentation-v163.mjs': Object.freeze({
    previousSha256: 'def69405f5d78344f89f54df94e8517d50b6cee90c792d99632f9ea00af77a5c',
    currentSha256: 'cad172e03f5e99921e6320d01270317587f283a856f758d5fab8c4ded0c8c803'
  }),
  'scripts/verify-squad-motion-rig-v188.mjs': Object.freeze({
    previousSha256: '71c7cfe24fe9427e25f4d5e2a89d92c40eea285882c5f8172482b2b55f5775b3',
    currentSha256: '60a70c0ff323bbb0587abbbd7ef903a3d235112d10faee378c066cbf188ab0fb'
  }),
  'scripts/verify-story-cinematics-v188.mjs': Object.freeze({
    previousSha256: '1906a49a2a0556e3e6641c9ad154037de36f764dc6a5f163072e26295be4f70e',
    currentSha256: '4bf006c815fbfa6f621e9997723a3c9b262f77352b2645d5afebacd20cbb2407'
  }),
  'scripts/verify-story-quai-nord-v188.mjs': Object.freeze({
    previousSha256: 'de95d3d996b94273e9b5dcafc6ce4c9117ca80734ac15d95a958528be0860fe9',
    currentSha256: 'eca9272e25bd04b1a199d9d430451d9553017a159eab18b7142f1abf08bd3e35'
  }),
  'scripts/verify-voyage-art-v190.mjs': Object.freeze({
    previousSha256: '5daddb9edc5c24939a3e6e8edf64ae45352a5488bb4ecc3eac2f6cb55d90b1f7',
    currentSha256: '3e4f9189d3b7e9728d3d73800d3e3b6e6f20be517b70ad02beddf8ea5b49d16f'
  }),
  'scripts/verify-voyage-canopy-v191.mjs': Object.freeze({
    previousSha256: '0da233017ea71794d0aa02d10fac5206dc595b5769eedbdef7f23957ea0c4122',
    currentSha256: 'b84e971132b774784b3d161d760957cab958c64b53151cc322eaa15739db18e8'
  }),
  'scripts/verify-weapon-actions-v131.mjs': Object.freeze({
    previousSha256: '3be3458710bec1adbe4cddaf203d3d68decc1a339c81c3ab25771ce49e714681',
    currentSha256: '9b522f03b65c82fa086d5449d07c2a0e1e48df1de8bff5cc1f5c6d88d6a79f6c'
  }),
  'scripts/verify-weapon-arsenal-v188.mjs': Object.freeze({
    previousSha256: '43c03abe3f6e9b37634ed86d8d3ce2a59e65e0c979faaa86bdfb1096559b117e',
    currentSha256: 'd5a7584f66ee5b91803b5efc077a83f461dc686a9ea11098bc11ffda57d820f1'
  }),
  'scripts/verify-weapon-feed-admission-v193.mjs': Object.freeze({
    previousSha256: '0453f087c991dcc9b84c65c5761c882292a16d46b5e940fedefa4c5e52b98602',
    currentSha256: '78d216412888a0785918583fddfc309c176fc985d65ea5e0f70851c4ee21692b'
  }),
  'scripts/verify-weapon-franchise-v188.mjs': Object.freeze({
    previousSha256: '08f4599f3abe56bd8a5d58699e9b1e58cbc3239aa6edf17e053cc1dd1da22260',
    currentSha256: '6bc8b9d02a91f8b678b84355e2804029c195427ac9cb09838503ac1ab5b49875'
  }),
  'scripts/verify-weapons-v188.mjs': Object.freeze({
    previousSha256: 'cf7ec5329fbe7b54997e0096ed67d0fe92746631d5fc89b0bbeab52706598969',
    currentSha256: '70f5d0a90916a350876e7839bdc60cc770297cac79bda9229232f4d7ba861aa0'
  }),
  'src/accessibility-v188.js': Object.freeze({
    previousSha256: '80a4df33396396659a5cd3bfc9e2eb35e5f0d1f33487fd098fe733dca0338b1a',
    currentSha256: 'b65eb60f25bd1bf36244ea46a5c381b7c42903a95c690733b1de2d9014b7f8e1'
  }),
  'src/added-missions-runtime-v188.js': Object.freeze({
    previousSha256: '648e93b24c3c00373a142fe6abf3991d0d634e157d003d793e4143c7ad42fc0c',
    currentSha256: 'd2f807a65bc5d91c664a53df509c977400851182c92af3934822e4769e3d27da'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '072d9478f940ba9afc4bacafd56a38806e5f9f2f9d0e172cb29c1496d679b942',
    currentSha256: 'f79a5cbd6633cfdf675a7cd64e6bfda20b96333d6384c47911b4eced2dc28614'
  }),
  'src/audio-assets-v77.js': Object.freeze({
    previousSha256: 'fec1cd050aa97c1a0350954ece0945145ab84b77240b19f15fcca6eb8805c109',
    currentSha256: 'a98f88b9bfb99ed37e7e4342c30a01e1f2a4dc61a751db6b357f645614f860fa'
  }),
  'src/audio.js': Object.freeze({
    previousSha256: 'ec544d2e6975093041c94e8587f4191d60cfa2d2ce787a902e697c4bbeba37ca',
    currentSha256: '5a1a30f86bd52cc4555a970bf54050e13b7f1074ea0a99d489409cb2468e2a89'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '5af5b94de131a98489cdc75beab84c1dd2d2262752f4f6e535e183636fdd19c8',
    currentSha256: '53beeb30c08bb72eda6b623da54e7733e6551dfd7fa52afc00f94a9509d90cfc'
  }),
  'src/costume-ui-v119.js': Object.freeze({
    previousSha256: '1977c1b7b51e9e96219847db3c207fe754b5ec4f563fa0b93dddf7128e55fc26',
    currentSha256: '433b21cbb530bdf295ca02d820209c1f05d97db057c940074957355ae7d4fd77'
  }),
  'src/depth-hold-sections-v188.js': Object.freeze({
    previousSha256: '2a1fa1581b701ac34c0fa76561259891b1a0528e52927abb3855282a2f3ad085',
    currentSha256: '39c2092d2def90e434e6db55143bcf0a40be356cd465065fd0d19a7b7bf60bc0'
  }),
  'src/game-complete-core.js': Object.freeze({
    previousSha256: '287b638b3caf82cc8aceaacbe2e21837b5fb47f8535b08ebf486a61bf1f3d77a',
    currentSha256: '3e9e7d06d75c14e408b9989b54cc831bddc30a8af8aecb3b7ac74f6f2e325629'
  }),
  'src/game-production-runtime.js': Object.freeze({
    previousSha256: '9f46e38d008bbf57f27f1bf227c6446b2df95ae99044d55f109689fc6bb33938',
    currentSha256: '992b96bc8b028353e2c78f893a8a17ee8d42dfc722d883ad75cff5f791206c8b'
  }),
  'src/game-v51-runtime.js': Object.freeze({
    previousSha256: 'ebd5a58404abeb3a59d3778b67f8ca3231204ed4d2e443947b7ab4d2627f5c09',
    currentSha256: 'b711c7003318fd5f2525ee6be2d2e73b37561b094fcfdbe2c7a6d857041a7759'
  }),
  'src/game-v52-runtime.js': Object.freeze({
    previousSha256: '2ce0bf78145f0d918f0481c032955462df4f6a19cb314b84934e5f7287614516',
    currentSha256: 'cbd2f68c09b61afc95ec3320806a29672f6c263ade819b8147a3a9b14bad5908'
  }),
  'src/legacy-operations-v131.js': Object.freeze({
    previousSha256: 'dd5722991bc1322c190cbbf34d7e629f077a745f1d9f5f07b135626349754cfa',
    currentSha256: '7621ccc4f4ba241a710ea2ca406b28a5795a5609ad2589571e17ce9a2a5bf203'
  }),
  'src/mission-input-v77.js': Object.freeze({
    previousSha256: '0d6252eb313f953b3d032b2fdc81b92ca038b3d38f262dc37db3e24469d90a71',
    currentSha256: '7b468dbdf833435e751c6f9f369c6d15d1f2edfe72dd013e451b5bb38ee1a7ba'
  }),
  'src/player-action-rig-v127.js': Object.freeze({
    previousSha256: 'a80a735c6e9c2161cb97bbeba1afff94ef7c6a01a345404572a30b206824ef3c',
    currentSha256: '7a904c7c0ae4ed2ec2799569f97dc71bfde31e0f0fa98f2f2f8317756a954c75'
  }),
  'src/player-appearance-runtime-v126.js': Object.freeze({
    previousSha256: 'ccd6ec21fa8a9e06035f9e444edf834a9560cb0ac22fcbe34bf962ed7fd60f78',
    currentSha256: '9bb1f1bc86603186e50f6df2e8494b35f37332db7d50d33c35e447cb7f8a411f'
  }),
  'src/player-gait-v133.js': Object.freeze({
    previousSha256: '9e0a9c7a60e95a4a862b2345bae0f2e29f9546f30e9435e1b7538f5a3695a7de',
    currentSha256: '16b512aea510857255f6ec03819488daa984334c5120eade965892d65a5d6994'
  }),
  'src/player-locomotion-rig-v129.js': Object.freeze({
    previousSha256: 'bcf7ba7b70322c996d7a2f3c5a41db3729444af50a6571ebc1ecf1ed85f4e38d',
    currentSha256: '1bde66a5a82b91f33a5dd317b0a457b7d81a71b1b9ab45c1a233ea37af52b80e'
  }),
  'src/player-modular-rig-v126.js': Object.freeze({
    previousSha256: 'b4a7df2b6bcb8f81010faea3db2e9cfc3e779deae3aeffe8a6be5ea5978b7a5f',
    currentSha256: '1eb28b0a948c0d30dd0f4a2bc168cc608f67a26cd124e0261e46a8258f2fcad7'
  }),
  'src/player-transit-rig-v128.js': Object.freeze({
    previousSha256: '9ac395f6122f45f1c96b70238f81129bf501eab61d11c0529415cf71115f6b08',
    currentSha256: '83d7f6d65c6afe9231fed9aa3f5585b224bf746951b246c0cbed9589ab826fc6'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: '5c16972f32b355d7ee90bce34ed2163d5fd6423667e38b9abdc18fe8488e3532',
    currentSha256: '898ef367929d71be94d469a731bd850879a1e34a2a5160e4632c48b1696affc0'
  }),
  'src/vfx-v188.js': Object.freeze({
    previousSha256: '92896fc99493dc0053b64181f848bfb16c08b16be58261546f8a624ae3e170c4',
    currentSha256: '318146484c7274888622afb6bede37f20e78e249f8ab2ba255d3eff937cc169f'
  }),
  'src/voyage-cinematics-v188.js': Object.freeze({
    previousSha256: '31f95a3eb89a9e167872e050479a660b37da87ba7bee6a1128923e81644209a0',
    currentSha256: '882c32fa3da0d661919cea4d04d85f5167bea9b6f85f6e8f3b1a4896866af6e7'
  }),
  'src/weapon-actions-v130.js': Object.freeze({
    previousSha256: 'ac1ff6340ad6b1401d4ad750abb0384d0c0ebc6c72b92df7bbc876560ece3c1d',
    currentSha256: '812ab1ec588b91162a4e3ccda135b6b6c32ee454f272a6d50036957ec1ec3fc5'
  }),
  'src/weapon-actions-v131.js': Object.freeze({
    previousSha256: 'cba3cb8ad723c33b6e6082628bf15bf476d2af61e9b412216b9dd440e8a6a9f4',
    currentSha256: '9cc9cd5762b01cf8b295b2c758996df8614c63f3ffd835f8461541f0b3e87e00'
  }),
  'src/weapon-arsenal-runtime-v188.js': Object.freeze({
    previousSha256: '84ad98562daf4fed22ab73066c42d017ee57c1ca9e8f6eed195f9373ecb9b60f',
    currentSha256: '6807e10efd59c4dd64345ecf5f66b6a6d8d55665b64e6a026d5c8a57acd2a3cb'
  }),
  'src/weapon-arsenal-v188.js': Object.freeze({
    previousSha256: 'a85001d9fc428fbcf7a69341592131f61e69b1dfcbe8f4da4ca0463c145c2234',
    currentSha256: '10bccd40b3604f49dbe0ec1f299d7937cd3da6389c922816a317106cc423ef29'
  }),
  'src/weapon-effects-runtime-v124.js': Object.freeze({
    previousSha256: '7a47a03249fc2e45390608bf95f8496846da83cca0714d7f4b9b8657b28d1bfb',
    currentSha256: '7927b5b32fcfae239e7162950d178f9da9f2244d311d6760f2229454fc6200d1'
  }),
  'src/weapon-feed-admission-v193.js': Object.freeze({
    previousSha256: '7a8d9011b15b1ab021958e1a2976841e90c8a05930e7eacf48fb6eab836a2bad',
    currentSha256: 'd9bed132a2aee3aff5a362d682751bf79daa1b1c8103d801f7cd83e15d2ed6a1'
  }),
  'src/world-faithful-works-v188.js': Object.freeze({
    previousSha256: 'b7efbcd2d2d8e8c742fe0b451ae968394f5d30e4bc33fe4baa4aa085a5ffc77f',
    currentSha256: '65bd4f8433f67366c5c86cff789ef9620e827e4af6b4cdc7ce37a28a4cd8e9bf'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'b3a736114310c0aa8d8ac8a7d8eeff5b75ac7f2e962608ce5db507d3d1f619fb',
    currentSha256: 'e9238b99639e68acb171eb95c05c578d7d22db9288a46fa76bb5ba26b4950ca9'
  })
});
export function reviewedCostumeLocker20261229(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, COSTUME_LOCKER_SUCCESSORS_20261229,
    'Broken costume-locker source chain: ');
}
// END POST-PASSE-12 LINK COSTUME_LOCKER_SUCCESSORS_20261229


// BEGIN POST-PASSE-12 LINK BODY_POSTURE_SUCCESSORS_20261230
// modular bodies: hands, arms and weapon hold (owner request 2026-12-23)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const BODY_POSTURE_BASELINE_20261230 = '5c8925378c54792b28786ce7298b774367d63e19';
export const BODY_POSTURE_SUCCESSORS_20261230 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '042120ce441c93aeb126191be864422215ede1d0ecd94bf03effa71922bdaf6c',
    currentSha256: '142c451c143f938c58d0db54258ed88a76f306d3c10c5c105155a40250a0d25b'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: '29f7edc866815f8020908ec3178f1b1cfd9d6f2d35f610f7b33213a55b3b8639',
    currentSha256: 'b38c8d68f0e0b83901c1d0f12c4bff69a8e21a5a879231f0c56fb827aac4b5b5'
  }),
  'package.json': Object.freeze({
    previousSha256: '94c306877717e1920b0bf2c22925f75ab0b28c26fd80029d5f61e66af09066d0',
    currentSha256: 'ead175ecb7505627154e3b212618e162c59dc4d1d01ebbd4f2b05079dc9ffb30'
  }),
  'scripts/verify-annex-campaigns-v188.mjs': Object.freeze({
    previousSha256: 'c9b6bb201871650f383ec20f7dc8b8474d3ed8b28a454b64ecdeaead54b7d65d',
    currentSha256: '1c624f93caf9aca8bcd88d7d26d7083fa9a1a9e30abc2f85afced4c56a6a0a15'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'fd97b0d104b883cde583c9b487655eda9f608786525a7cf788846e966948414b',
    currentSha256: '424f762c1fa753d1e03a89dd86e935490dadfdbb3bd6e70ccbefc6720631d9a1'
  }),
  'scripts/verify-costume-atlases-v165.mjs': Object.freeze({
    previousSha256: 'fdc0967b5d8253898e20b956308c0ff9e5f2a6f11146a151babc8a5e3682e063',
    currentSha256: 'f57aca2413f3c7b83c2b0516f0c6bfec45691db961cab5422582ba4fbddeef80'
  }),
  'scripts/verify-human-natural-gait-v139.mjs': Object.freeze({
    previousSha256: 'b993134c6123a2a57ef4af7b6a91f29cbcf99e7aa3abc14800018bcf71d9ce88',
    currentSha256: '52252a178415581bf35f8fa8fd63c84938aecf0dff034cde96975e2ba9d63b6a'
  }),
  'scripts/verify-placeables-extension-v132.mjs': Object.freeze({
    previousSha256: '0cd9833eabc72346c9cf305ea7559ef5f2e078a0068ef49f7958ec60399d468a',
    currentSha256: '8d8d5dbc8b75bacff291048f04004b06eb9f52bd0a3e264133a1a523304be7b9'
  }),
  'scripts/verify-player-allies-contacts-v165.mjs': Object.freeze({
    previousSha256: 'f7b66481301c443a84625d3d053d65e177d10fd8db25bd888027a7cea59adfed',
    currentSha256: 'e9ae027b01d1e4d321a85708bb2e85ba79d0f880b6503bd8881dfb7d59232c46'
  }),
  'scripts/verify-player-arm-phase-v167.mjs': Object.freeze({
    previousSha256: 'd9f87786c8fa989fe35033e0969dc0631a6fbcb2dee727d820fe7de8048d8a5e',
    currentSha256: 'ca4708c4c1912a8dccc2605ff287dc9cf857b2036aef9eb22181f3ea80858301'
  }),
  'scripts/verify-player-body-alignment-v142.mjs': Object.freeze({
    previousSha256: '5f8728035c65b1a7bb5f598380f4b6d9f4f223210cbf3ecfe6c2f65f5883c950',
    currentSha256: '325fa2d3a908a7984ef7ca16083840e7b4430e8ae64a518e8cc219adc8f758a0'
  }),
  'scripts/verify-player-colonial-art-v129.mjs': Object.freeze({
    previousSha256: '2dc2f19d26f38b8e20ea3194e658c6789e0b3ce94115001ff127419f8c7739a4',
    currentSha256: '0d95c4d1c35dbf7a2a65501a479bdce091eab2675a2852ce0b88587df04a5e7a'
  }),
  'scripts/verify-player-human-coherence-v160.mjs': Object.freeze({
    previousSha256: '7a70df6a58d9907536bfa65392fecd187bbd8ab9cb7d7741d09297ef591137df',
    currentSha256: '2b76275868ac3fc29435364932fcc4f3adb2f49b91c453571e4752e26d14f16f'
  }),
  'scripts/verify-player-locomotion-rig-v129.mjs': Object.freeze({
    previousSha256: '542ba6a0da7988ed264cd18db280c6f2da27d0ad6a5928212bc112a7b9581fd6',
    currentSha256: '2a582288a6d3e15bef15e9b459851663695520ab31230a84cad0f90e5b14c72c'
  }),
  'scripts/verify-player-modular-rig-v126.mjs': Object.freeze({
    previousSha256: '0b41e7b1af0a2d40ac9a26df63c455cfb9127eda4924f627db3d9f56d591d477',
    currentSha256: '0a4deae9528bd7b4276468242fad67178b6bc627441bcdb0d3e924c17a8a7fe1'
  }),
  'scripts/verify-player-motion-v188.mjs': Object.freeze({
    previousSha256: '6f62e7b3ef8ea774bf53383417db8dc0d4f9733db72f35f6f2fa8ca24647be2b',
    currentSha256: '928120c0d70af626d3aa51af2e1622db774fce7f0760a0749ff98591bd73f3fa'
  }),
  'scripts/verify-player-posture-v188.mjs': Object.freeze({
    previousSha256: 'd23fe3dfcf4b6e07086c02308670ebeec40a7ddb69afe0041b0cd03d86f9d1fc',
    currentSha256: '766ca6d53bd1e492c68963d3ca8f36caa4ff7464395f16d4b911abbdcb2c8e1e'
  }),
  'scripts/verify-player-transit-rig-v128.mjs': Object.freeze({
    previousSha256: 'd56bc8303b7c699875da37c68a3ce0738587e01d88ae8c3fca89329d70b79bde',
    currentSha256: '53e82c77942dccaef640396ba34fe4c70126bec53f86de7be831bcd0285a49b8'
  }),
  'scripts/verify-player-weapon-rig-v125.mjs': Object.freeze({
    previousSha256: '2cc74b21db33c540bc2466c444aca7a87f507e012e47d4895f38816bc16da98b',
    currentSha256: 'a7e00e637328b77d0c115fa702f13cd4f230829cf599314d513b639f146f1f10'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '6db8eccc7f35eb6d268f3770290f75d861d4b65558472185c1e4c5d17431f3cc',
    currentSha256: '486e30e36fe431cbb65719befdc5ba627abc2895d4a54eb45e051e0e89ecffcb'
  }),
  'scripts/verify-squad-motion-rig-v188.mjs': Object.freeze({
    previousSha256: '60a70c0ff323bbb0587abbbd7ef903a3d235112d10faee378c066cbf188ab0fb',
    currentSha256: '4078401f73732b7e6bf07f7f4fa2d2a553eb3403cc82cfd2aed15bc82a66a01e'
  }),
  'src/hadal-player-art-v188.js': Object.freeze({
    previousSha256: '7cc75eefd3b187c166368d037696865cc8072eefd827b8b0cd4da818ee33c5f3',
    currentSha256: 'bb7995059d143f83d3d9f2fc7b768803cbec70f66514149b99093590be22d429'
  }),
  'src/held-weapon-profiles-v125.js': Object.freeze({
    previousSha256: '6a72f4d3665c552f5486c08683d52f1f21492df955049221f6b2030552451920',
    currentSha256: 'e0ef289ed83ac92d417000887092f9db9afd463673140102cfaa8ca8948458c0'
  }),
  'src/held-weapon-renderer-v125.js': Object.freeze({
    previousSha256: '8c89de9adecae32224fe5b58c5e919997c93e5473e1f62466553a4b30620ead2',
    currentSha256: 'cbb0254d18940707864d0a5e5ed2f50b5a9fea7eaf813ec396dd4c58c9b6fb49'
  }),
  'src/human-motion-v136.js': Object.freeze({
    previousSha256: '3bec918e71fe53842e004beb3374990262b701a961f76c7aaecca6b440bd9fdf',
    currentSha256: 'ce9aba0dde35bd92aeee91d41ba3eeb5f9bc6b164a2b1d6357620c1bb2624ee9'
  }),
  'src/player-action-rig-v127.js': Object.freeze({
    previousSha256: '7a904c7c0ae4ed2ec2799569f97dc71bfde31e0f0fa98f2f2f8317756a954c75',
    currentSha256: '0ea16735e3cd3dbc3fd86d34fb69fd224becf375009408695da3bc4b6b3cf035'
  }),
  'src/player-body-rig-v125.js': Object.freeze({
    previousSha256: 'f437841aae4077020f3e23ce8b28180fd56f73096245be548bcbf26cb2f2bb1c',
    currentSha256: '944215b9c23f60cda0bfbd94ddd8cfab906bac6076be3fb40ccb5659328c3332'
  }),
  'src/player-colonial-art-v129.js': Object.freeze({
    previousSha256: '4bb1b75b9711c6349fcebb12bde4922e4f39a722706866b733027173e6dd2b10',
    currentSha256: 'f36480e31fd5684fde59666fb73a7c5831f00800b5aed73de7d3142cf69d3ccd'
  }),
  'src/player-human-proportions-v160.js': Object.freeze({
    previousSha256: 'e9dda6a8c2a79947eb6ba87461078bcc6be0b907bd7e04492f24927a842341e1',
    currentSha256: '8152697fa93acb3b0ccb7e17b123188d9440a5d43a10b641ca71f61013cf633a'
  }),
  'src/player-locomotion-rig-v129.js': Object.freeze({
    previousSha256: '1bde66a5a82b91f33a5dd317b0a457b7d81a71b1b9ab45c1a233ea37af52b80e',
    currentSha256: '20f65129cc667e93787221653892be3c739ef4d42a37273c82e84021b6944a52'
  }),
  'src/player-modular-rig-v126.js': Object.freeze({
    previousSha256: '1eb28b0a948c0d30dd0f4a2bc168cc608f67a26cd124e0261e46a8258f2fcad7',
    currentSha256: 'ed0b3c2b01e1b4110a86ee9e17324118f40ca1af414a0cc02fd1051068931c5c'
  }),
  'src/player-transit-rig-v128.js': Object.freeze({
    previousSha256: '83d7f6d65c6afe9231fed9aa3f5585b224bf746951b246c0cbed9589ab826fc6',
    currentSha256: '0ce011a3dc223adfdc5e5b949a34f8ac1675b2a24848de51a58a1c84d24d36e0'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'e9238b99639e68acb171eb95c05c578d7d22db9288a46fa76bb5ba26b4950ca9',
    currentSha256: 'f7557cd2a0e5b5e3c5bef3f07086421bfbc6e4a99f133f08c4cd41458460a7c8'
  })
});
export function reviewedBodyPosture20261230(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, BODY_POSTURE_SUCCESSORS_20261230,
    'Broken body-posture source chain: ');
}
// END POST-PASSE-12 LINK BODY_POSTURE_SUCCESSORS_20261230


// BEGIN POST-PASSE-12 LINK CIVILIAN_STANCE_SUCCESSORS_20261231
// civilian bodies and the following works (owner request 2026-12-23)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const CIVILIAN_STANCE_BASELINE_20261231 = '08153399a82232b1166440da06999bd9b93376d2';
export const CIVILIAN_STANCE_SUCCESSORS_20261231 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '142c451c143f938c58d0db54258ed88a76f306d3c10c5c105155a40250a0d25b',
    currentSha256: '2fe8d2a46d2c4fff94d7d8e97918f3c36935fe67c8d22138f3e20e2e70e5447c'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'b38c8d68f0e0b83901c1d0f12c4bff69a8e21a5a879231f0c56fb827aac4b5b5',
    currentSha256: 'a3ddf5101af172fe39a36920dec57d0680c028e1bc8d2d6ccabb1dfc1afb9ef9'
  }),
  'package.json': Object.freeze({
    previousSha256: 'ead175ecb7505627154e3b212618e162c59dc4d1d01ebbd4f2b05079dc9ffb30',
    currentSha256: '19e5519be0eb09262530d5bad20699a9540eda6e348c61ba799b218c5f24fdc4'
  }),
  'scripts/verify-annex-campaigns-v188.mjs': Object.freeze({
    previousSha256: '1c624f93caf9aca8bcd88d7d26d7083fa9a1a9e30abc2f85afced4c56a6a0a15',
    currentSha256: '58c6212d05510fb6c2314d54cce819e66c677334c7d7740750e28584c7921add'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '424f762c1fa753d1e03a89dd86e935490dadfdbb3bd6e70ccbefc6720631d9a1',
    currentSha256: 'e1bdd4cb958338dc30ea654a334458f0eb382046c58917fec79c1e5499e7c07f'
  }),
  'scripts/verify-crew-painted-v188.mjs': Object.freeze({
    previousSha256: '1b36e791536b0e9fa368c393b0619a14c8aa07d9f2c1f99047b718d2cf1cb2bd',
    currentSha256: '141319e6556e4a55f4c241f28321a00795a912e8e4ce8f20d20695bd1d464e0f'
  }),
  'scripts/verify-player-body-alignment-v142.mjs': Object.freeze({
    previousSha256: '325fa2d3a908a7984ef7ca16083840e7b4430e8ae64a518e8cc219adc8f758a0',
    currentSha256: 'c4a574a4a28fa1e9666d65016877aa81ab1df178fd33b75028301d36d149fddf'
  }),
  'scripts/verify-player-modular-rig-v126.mjs': Object.freeze({
    previousSha256: '0a4deae9528bd7b4276468242fad67178b6bc627441bcdb0d3e924c17a8a7fe1',
    currentSha256: '15e30b00fcfd89301d83a3a0e8ecd49ca5822a630f081639778c6f81fc6f1681'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '486e30e36fe431cbb65719befdc5ba627abc2895d4a54eb45e051e0e89ecffcb',
    currentSha256: 'ad1ad1a52d52640357746412c36676bc5ad0bc36754e1fb039a3e8768aa738e4'
  }),
  'scripts/verify-review-decisions-a-20261205-v188.mjs': Object.freeze({
    previousSha256: '39dd185b4bb7bc244edb5a2b662f8d4d6b5ba23e4e49034200029e56c4aaae45',
    currentSha256: 'f669d1648b0072def1131ad27f6c91c2438416317072c7d33866ff29f6b49a89'
  }),
  'scripts/verify-ship-life-v188.mjs': Object.freeze({
    previousSha256: 'cb3b3b6007cd17dac6ca9db2001d36d68d9c88168c598d11c7a4af6a5447bb2f',
    currentSha256: '405fae7304d5de97a62e4b5b66fc312c817ab78d4ba39c55207405c772907dfe'
  }),
  'scripts/verify-side-campaign-queens-v188.mjs': Object.freeze({
    previousSha256: '157437a19f92f7239fa68706910a2c33b7e78945892a0130402367f24d430eda',
    currentSha256: 'a7e659b250f4c56b0aba65cc9497579cacf0b3b62bc6ccae4b88f235ec3f8837'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'f79a5cbd6633cfdf675a7cd64e6bfda20b96333d6384c47911b4eced2dc28614',
    currentSha256: '29f71b6f54893d76868cdf1af136ccb7dda088bf219f054fd8af2e621068ef03'
  }),
  'src/archive-persona-looks-v188.js': Object.freeze({
    previousSha256: '7ca27f89d689160d40cef0203f0b915e7aa2adbca8aad866aa223a084ad9ade8',
    currentSha256: '7e8b9941033a6a46ff6089c87a2b48ce454f04134d07e366eca6345b532d6d62'
  }),
  'src/cinema-plates-v188.js': Object.freeze({
    previousSha256: '7303c60ec42a87f354b45ec7d58e6d39fc4cb54aceab7f3429eb12fa93370d72',
    currentSha256: '2057252c28a1d18a9c7be564ce55b5a02acaf358bfada4f46f5e5d57bfca6bf7'
  }),
  'src/civilian-rig-v188.js': Object.freeze({
    previousSha256: 'cf95d7d626729bfcc15ff54c891f2476b1badb322daf274205bf7680d0ec3bbf',
    currentSha256: 'e44f2f7581c15352a89b75a5a60d3ea4545c52c05861d8975a137455896d24e0'
  }),
  'src/crew-painted-v188.js': Object.freeze({
    previousSha256: '473a20380297e56d61ebb2e70bf4f3774d591b27e573df4b180e38f0700a66d3',
    currentSha256: 'eee8f81fd2647152a13f466ae1ba14352b98c80fece857ddc2fc01b6dc413ed0'
  }),
  'src/hub-port-visit-v188.js': Object.freeze({
    previousSha256: '0354ca276ab24eed3e47cd7163c2a68d20f2cde3b1ce561565642f3edb7c9019',
    currentSha256: '0c317357d96ed9695092dca1d14c48752fb0addf8828b4d114cedd4265e7415e'
  }),
  'src/player-appearance-preview-v126.js': Object.freeze({
    previousSha256: '92dd0643f85d4eee5a4daaab6e425b5e4ca68097a6f31e2e792f3e6674da96e0',
    currentSha256: '2c0e8a3bdbb25fc88cd1d036b96f859695a97063116a4b1123561ff1158e903b'
  }),
  'src/player-appearance-v126.js': Object.freeze({
    previousSha256: '760291490ba40e4aaa8d17e51f0d87983170e402f9c03ee6c3fbd589c7ebb62e',
    currentSha256: '9fb748824b61c6c3b975ca3dc58ee502651630b28ea804b24faf52962955c40d'
  }),
  'src/player-body-rig-v125.js': Object.freeze({
    previousSha256: '944215b9c23f60cda0bfbd94ddd8cfab906bac6076be3fb40ccb5659328c3332',
    currentSha256: '7d24ef6451d2482692822b1692f4e71af01800ad0d16471480446651ad182f87'
  }),
  'src/player-modular-rig-v126.js': Object.freeze({
    previousSha256: 'ed0b3c2b01e1b4110a86ee9e17324118f40ca1af414a0cc02fd1051068931c5c',
    currentSha256: 'b391acdb85ce7318c407b39bc972124e8edc8e66cf5d5fe43474ef804b6c76da'
  }),
  'src/ship-life-v188.js': Object.freeze({
    previousSha256: '1257f4af49b10eb8c8b87eede5c6f02aa2d49c399604b50b024bdb694eddaa84',
    currentSha256: 'fbd796688c87333c62d0c7cf809a3c61380d1a293b8b0bffcd17fd64f177ee62'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'f7557cd2a0e5b5e3c5bef3f07086421bfbc6e4a99f133f08c4cd41458460a7c8',
    currentSha256: '303dd6e55f044a2aa85c9e7fd4e305c281c1818b282cd510140738693698fc63'
  })
});
export function reviewedCivilianStance20261231(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, CIVILIAN_STANCE_SUCCESSORS_20261231,
    'Broken civilian-stance source chain: ');
}
// END POST-PASSE-12 LINK CIVILIAN_STANCE_SUCCESSORS_20261231


// BEGIN POST-PASSE-12 LINK PAINTED_RETURNS_SUCCESSORS_20270101
// painted set pieces and the following works (owner request 2026-12-23)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const PAINTED_RETURNS_BASELINE_20270101 = '1144ecadfc7552c32dd2a98cc59418f0e26d1b87';
export const PAINTED_RETURNS_SUCCESSORS_20270101 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: '2fe8d2a46d2c4fff94d7d8e97918f3c36935fe67c8d22138f3e20e2e70e5447c',
    currentSha256: 'b32e0f9912324d1e3357075b6b5e163b39dad1d0c3381cff02ed671c2d738d58'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'a3ddf5101af172fe39a36920dec57d0680c028e1bc8d2d6ccabb1dfc1afb9ef9',
    currentSha256: 'cd70062e094fa282536972fb8113467f7d89ec27970a0064784dea3fcad7204e'
  }),
  'package.json': Object.freeze({
    previousSha256: '19e5519be0eb09262530d5bad20699a9540eda6e348c61ba799b218c5f24fdc4',
    currentSha256: 'b10a6b791c1a2a0766f6fba664178202055cafd871e3299bbcbe1dcb9ce7b399'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: 'e1bdd4cb958338dc30ea654a334458f0eb382046c58917fec79c1e5499e7c07f',
    currentSha256: '445a4ef11af29ab448f5548d40cf759cb9321626eda11a439004759c873ce2bc'
  }),
  'scripts/verify-cinematic-coherence-v188.mjs': Object.freeze({
    previousSha256: '947ff56e984fd27bf9781ecb4ba03bc1116cc4c6b9a30198dd5287785299b67c',
    currentSha256: '35acd6bce6c4f429a33553d2eb511c02cf09bcfa7e4ddd3a730484cd8463b21f'
  }),
  'scripts/verify-legacy-operations-v131.mjs': Object.freeze({
    previousSha256: '2734e95ee1a8a2bf93d1e69d76960a2f3c4d476dc717ac9f56644de31a60ce37',
    currentSha256: 'cfe16616df48e31720b98475f3c9af21df472b25221c467bd19d8ca507c65bbe'
  }),
  'scripts/verify-place-walls-v188.mjs': Object.freeze({
    previousSha256: 'd32baeed01c45ac4655fc2bc644df05e90434d4b1811cf46e9b7e33f5cd127ec',
    currentSha256: '39f92cede86c0ab88565dd79bbb139a11cc80d02f99840fb6c290a5ad69ccf5d'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: 'ad1ad1a52d52640357746412c36676bc5ad0bc36754e1fb039a3e8768aa738e4',
    currentSha256: '81d6f1afcba71aefa00a9d0777c2f8942bfea191cbc4dc1b0603cf51156f417f'
  }),
  'src/added-missions-runtime-v188.js': Object.freeze({
    previousSha256: 'd2f807a65bc5d91c664a53df509c977400851182c92af3934822e4769e3d27da',
    currentSha256: '4cccc20dfa68bd66844765fe5a8cb4b672bc376b6b9e83c1e0ef5bb6a86d3126'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '29f71b6f54893d76868cdf1af136ccb7dda088bf219f054fd8af2e621068ef03',
    currentSha256: 'f300e13629a91365f8cb305438a90ab1ed947e4c33c808774bf4b911f2f0473e'
  }),
  'src/cinema-plates-v188.js': Object.freeze({
    previousSha256: '2057252c28a1d18a9c7be564ce55b5a02acaf358bfada4f46f5e5d57bfca6bf7',
    currentSha256: '0c41f6afe6428646198c14b696122630346858887afe8263e39be659392b6df2'
  }),
  'src/hadal-player-art-v188.js': Object.freeze({
    previousSha256: 'bb7995059d143f83d3d9f2fc7b768803cbec70f66514149b99093590be22d429',
    currentSha256: '4c813cc7eeb4030be63fdbe9a6fd2436eca72b94e4045f15d545d014aca8b115'
  }),
  'src/hub-seated-crew-v188.js': Object.freeze({
    previousSha256: '194f68f1e82bc22b0ffcbbcb76a923e063d20d45f50dbcca200402c86793fc22',
    currentSha256: 'da97467096032d2a6c7cade326ddbbf9607e4736218fdea9851a8cbdab6ca75e'
  }),
  'src/legacy-operations-v131.js': Object.freeze({
    previousSha256: '7621ccc4f4ba241a710ea2ca406b28a5795a5609ad2589571e17ce9a2a5bf203',
    currentSha256: '6505c467351dd7bf0d9f78eee9a33271641bfa393374f8051d9f98345505497c'
  }),
  'src/npc-dialogue-portraits-v168.js': Object.freeze({
    previousSha256: '147141d9b25c9ff873ccf53eb6b19199d55879bff1eca983bdfa4e539565915c',
    currentSha256: 'b2a173b8370e2fbd0efe638179565817922c8c658cf2447c69c3b7fd0157bcf4'
  }),
  'src/player-body-rig-v125.js': Object.freeze({
    previousSha256: '7d24ef6451d2482692822b1692f4e71af01800ad0d16471480446651ad182f87',
    currentSha256: 'ed6754fef1e7cf4931e56e38c79021566535e278c542098489d02c66dbbdafeb'
  }),
  'src/player-locomotion-rig-v129.js': Object.freeze({
    previousSha256: '20f65129cc667e93787221653892be3c739ef4d42a37273c82e84021b6944a52',
    currentSha256: 'f4abb9ac3f05ab653e3f8d11e532450832e4a529b9a4d524d0070141d30d3b2e'
  }),
  'src/prologue-art-v188.js': Object.freeze({
    previousSha256: 'df4ff4fc5a69c8f1834eae84a3687ab374e00591af0531be95b7bc19538986de',
    currentSha256: '7784e8b0f176ac7081464d1a048dbd4153485eebaf2c3e1c9706917aee80942e'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: '898ef367929d71be94d469a731bd850879a1e34a2a5160e4632c48b1696affc0',
    currentSha256: '0b4cb7e0f50627785110baafd9a1a8478c10c1a128b823d4e92744126130828f'
  }),
  'sw.js': Object.freeze({
    previousSha256: '303dd6e55f044a2aa85c9e7fd4e305c281c1818b282cd510140738693698fc63',
    currentSha256: 'a9540184b2f253cf7c016a2ab347208869a83dfcafe2b0cfa520b971e63f1d52'
  })
});
export function reviewedPaintedReturns20270101(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, PAINTED_RETURNS_SUCCESSORS_20270101,
    'Broken painted-returns source chain: ');
}
// END POST-PASSE-12 LINK PAINTED_RETURNS_SUCCESSORS_20270101


// BEGIN POST-PASSE-12 LINK CONTROL_ARCH_SUCCESSORS_20270102
// control arch, resin membrane and the following works (owner request 2026-12-23)
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const CONTROL_ARCH_BASELINE_20270102 = '2352addd03ded62b57c0ea20e9171e31745bceb7';
export const CONTROL_ARCH_SUCCESSORS_20270102 = Object.freeze({
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md': Object.freeze({
    previousSha256: 'b32e0f9912324d1e3357075b6b5e163b39dad1d0c3381cff02ed671c2d738d58',
    currentSha256: 'cb639c0b5231ee65ff1437a1797d51d889aa83d56595326c7c6c94b5450c4060'
  }),
  'docs/narrative/CAMPAGNE_PRINCIPALE.md': Object.freeze({
    previousSha256: 'cd70062e094fa282536972fb8113467f7d89ec27970a0064784dea3fcad7204e',
    currentSha256: '41c20a9af9e1bf4aab32c4686117a9ece37cfd7b53f9d38097c30b6fbd623db6'
  }),
  'index.html': Object.freeze({
    previousSha256: 'b677dc683fbf4ff35adde969bf5d2c090860f89c10c2fbda5aeb913f6e771148',
    currentSha256: 'b728d8318d1cecb1dfce36733064e6385e44494a16945fd8d2dffac7a0f457c5'
  }),
  'package.json': Object.freeze({
    previousSha256: 'b10a6b791c1a2a0766f6fba664178202055cafd871e3299bbcbe1dcb9ce7b399',
    currentSha256: 'f0b184f2ce8b9c1d7db34ce13137aef8557f973c3e5bf2ece37a7b25373775ba'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '445a4ef11af29ab448f5548d40cf759cb9321626eda11a439004759c873ce2bc',
    currentSha256: '182d19dee140b469914573c689910bb3429d1ef91d0ad5ef1854cf7731ac24b8'
  }),
  'scripts/verify-m577-everywhere-v188.mjs': Object.freeze({
    previousSha256: '0dc423efebd85c422710c3ef7d6e972498bf8feedea7068a17a72fb77894c532',
    currentSha256: 'b2175f146b1cd22c298dc0b32b2d91eccdc7bead71727a05091b55694afbf206'
  }),
  'scripts/verify-place-walls-v188.mjs': Object.freeze({
    previousSha256: '39f92cede86c0ab88565dd79bbb139a11cc80d02f99840fb6c290a5ad69ccf5d',
    currentSha256: 'eeae6647cb0bc6dde09e6f8519a0b235ae2787a0214dc4cc79d0d66fd66811d5'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '81d6f1afcba71aefa00a9d0777c2f8942bfea191cbc4dc1b0603cf51156f417f',
    currentSha256: '97ebce389bb9d86bfca24925e8f9f20b4dd2f64e2f0b8c7b7ed37d597353972b'
  }),
  'scripts/verify-story-cinematics-v188.mjs': Object.freeze({
    previousSha256: '4bf006c815fbfa6f621e9997723a3c9b262f77352b2645d5afebacd20cbb2407',
    currentSha256: 'bbe04be39c10b9be46bea9d509a22bd9a8abe90743542958e7c2feea425ef7f1'
  }),
  'scripts/verify-work-outfits-v188.mjs': Object.freeze({
    previousSha256: '1069ab7f0f522e2af87b08ae6ae91c9753c7f144a495398fdef3804555299269',
    currentSha256: 'fa08fe18bf0e98893e9b92ce8a99d7a6a89b28681e1c80644389a6ec23fc3790'
  }),
  'specs/006-acte-v-fins/tasks.md': Object.freeze({
    previousSha256: '43d49a37df84bc10fefdcc2441906d0c0128f591e550d0c2bbf40a17f4b2b4ff',
    currentSha256: '53e65b047fa46443085d670dd2027d39a773d6bda572e9df1e861598550b5bde'
  }),
  'specs/010-face-a-face/tasks.md': Object.freeze({
    previousSha256: 'd0a30b911f16277be7b316bc8b642525c80f8ac1364c8f82989a94683f6c7cf0',
    currentSha256: 'e0b447ad4a62e8a61c234184f96c89382f8e2ce602a1946dbc5f43f499439b55'
  }),
  'specs/013-bioforge/tasks.md': Object.freeze({
    previousSha256: '5f7629ea0c7d2c2909e1e40e652d16e3d784f19ebc2b5636f0844aa82de47061',
    currentSha256: 'cfc35b7d521f4a0bd34746d252f914c6414bf08bd071bed93c10273e873e36e7'
  }),
  'specs/015-voyage-interstellaire/tasks.md': Object.freeze({
    previousSha256: 'd5608ffe94d2b4c2dfefb45abcbf6d1cd1d7a40445a69795f269702807e5ec11',
    currentSha256: 'cf8bbdc47461126e8a4522fe50802c5332a8eaf5c8bb9514ea9ae34a427d8395'
  }),
  'src/annex-art-v188.js': Object.freeze({
    previousSha256: 'b674b86925eb74b4c320594131fa1edfaf906a1dc9203c737448fca467cf37e1',
    currentSha256: '3a58b23144bc7d5bde23a978f77f7de932f7fa5757d75617bb4b62f5e00a9fd1'
  }),
  'src/app.js': Object.freeze({
    previousSha256: 'f300e13629a91365f8cb305438a90ab1ed947e4c33c808774bf4b911f2f0473e',
    currentSha256: '48d2f9a771dabd2adb4fb256a88c1286a8832905accd5b8a6d57b455244244c0'
  }),
  'src/bioforge-lab-runtime-v188.js': Object.freeze({
    previousSha256: '9acc14f76c21ac7dc8ff558954e82b7694324156c12fb4d7883091adbf2d6bce',
    currentSha256: '5b79dd3ec9b1397113cbea25e71a3f63bfee481ea170ec67c0decfbb7a23bcbb'
  }),
  'src/bioforge-ui-v80.js': Object.freeze({
    previousSha256: '38997175f469ab035f81d1a25604b05130ce79aaa1155b46ab77a6a493c5f3a0',
    currentSha256: 'fea4521f133955f15916805d2f805ada6a365b4c7e0f587478b28bf7592ef3f7'
  }),
  'src/cinema-plates-v188.js': Object.freeze({
    previousSha256: '0c41f6afe6428646198c14b696122630346858887afe8263e39be659392b6df2',
    currentSha256: '3160d08263ce1fc7b988ea13c55ccca3d3c5470c1263b070571496448b267ccc'
  }),
  'src/confrontation-ui-v188.js': Object.freeze({
    previousSha256: 'a28e63bd8b238cd65ec569e84bc3dd7074a47647d31bf17d226d76afc9b82967',
    currentSha256: 'bc75106834ed0f01ec8772f0422c7db4c3e0f7f87708bd01b8dc864a05ae2e7f'
  }),
  'src/crew-ui-v85.js': Object.freeze({
    previousSha256: '881d591a0e579467234d78906a77657ddeeaa120e9cabe4eb3a6f3d18d174bd5',
    currentSha256: 'f080adae11a080b0dc465574b5aec3c2a79f419cda43d6e4b1bf599ba32d9bb0'
  }),
  'src/ecosystem-missions-v131.js': Object.freeze({
    previousSha256: 'f24312c116f25c4af841e258285e2e6c0e8dd672c905ca53a627f73a7899069e',
    currentSha256: 'bdf1ca16c43f651ad41d05e9f56504141e842138fd4f384db12e84be69df96ed'
  }),
  'src/game-production-runtime.js': Object.freeze({
    previousSha256: '992b96bc8b028353e2c78f893a8a17ee8d42dfc722d883ad75cff5f791206c8b',
    currentSha256: '2795f237fdc903309bc58bc32c3205fdaec1986abc59e2568bd00c5056e31af0'
  }),
  'src/hive-missions-v131.js': Object.freeze({
    previousSha256: 'e562c02f54c87bb003c3c502188287ee19cece348818a9b81582e121a0ddb1da',
    currentSha256: '7eb0345c0958d5daee7cf10c6832d7f3ced14bf49e27e0480a6fc1d3405b5051'
  }),
  'src/hub-port-visit-v188.js': Object.freeze({
    previousSha256: '0c317357d96ed9695092dca1d14c48752fb0addf8828b4d114cedd4265e7415e',
    currentSha256: '963ae9588b81a7e4b7f7f395e5ac56561d57499ee9624b41bac7eef9be676c09'
  }),
  'src/hub-voyage-v188.js': Object.freeze({
    previousSha256: '135ed84ada1c25a5619b343806696ce72dce398850d7f39d52034e5c6da1ea94',
    currentSha256: '9c3d6976f1ae3baaa8917bbc81b455b0ea3a6641469bb29b3fa7564cd753e5e7'
  }),
  'src/i18n-auto-v185.js': Object.freeze({
    previousSha256: '5912659aea008e2b4566d7ec890731c50043d1e8bae5263cb504f3f7e65c1591',
    currentSha256: '2a3f0f4bd4053016a7fa3227d5ece95d2c81a963c64063d5c89cf1c276bc8740'
  }),
  'src/mecha-missions-v131.js': Object.freeze({
    previousSha256: '9a380346b68d93c81f8d0daf9cf6177b1cfff46d699575d00dac2a9a16578bb9',
    currentSha256: '8aa8c582c86f0a6054f452336797c7a2d98d631a43943e25b8d6274519214b87'
  }),
  'src/mission-people-v188.js': Object.freeze({
    previousSha256: '2adf7d6601d1e45c7d150c80a36f3c6b3500785dcaee91b90104daa7ea377a16',
    currentSha256: '45807263fe39db3b1f138da62c1cfb3ca423ff1cba3f1d2b403e7e921b86eded'
  }),
  'src/player-work-outfits-v188.js': Object.freeze({
    previousSha256: '93d38165c998e73e9e52b4b31774acd1f6ca713357b0f2610a05d930d22b7e89',
    currentSha256: '58e2556a32dc78326db6b131718d6bf200a1d1ac359ec2b211a0175638762be9'
  }),
  'src/story-cinematics-v188.js': Object.freeze({
    previousSha256: '0b4cb7e0f50627785110baafd9a1a8478c10c1a128b823d4e92744126130828f',
    currentSha256: 'd64512d1a051bf612ddf80319565b5357f202bbaa08496480e80af8f9e34f56d'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'a9540184b2f253cf7c016a2ab347208869a83dfcafe2b0cfa520b971e63f1d52',
    currentSha256: 'd94f3f9d2219da7f4f474fe465f6783036c23a6f2d08cb69513add399743a3e4'
  })
});
export function reviewedControlArch20270102(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, CONTROL_ARCH_SUCCESSORS_20270102,
    'Broken control-arch source chain: ');
}
// END POST-PASSE-12 LINK CONTROL_ARCH_SUCCESSORS_20270102


// BEGIN POST-PASSE-12 LINK XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227
// Port22 reconstructed references and verified mobile BIOFORGE framing onto latest main; no historical execution or artistic approval transferred.
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const XENO_REFERENCE_BIOFORGE_V251_BASELINE_20261227 = '09d046c0d7945585b6e6646158ee34ee342624b1';
export const XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227 = Object.freeze({
  'package.json': Object.freeze({
    previousSha256: 'f0b184f2ce8b9c1d7db34ce13137aef8557f973c3e5bf2ece37a7b25373775ba',
    currentSha256: '047278dea28f6d3051d09d92761f51443eca77edee1c8a6a5371df4219a3e245'
  }),
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: '4a9da0d050ec934ef049aeb898f848909f3e200883e3ece6a1779e42c2034eeb',
    currentSha256: '8011c66e86b9844668fd2c752bacf9ecf20832dfd5bd7e7c74fc0df130d9794d'
  }),
  'scripts/verify-audit-continuation-roster-v250.mjs': Object.freeze({
    previousSha256: '4a11942b42cbd670bea059eb47bcbe7a4ecf4c33257a2cebc3b94caa3ba360c3',
    currentSha256: '3157030b5b26006a641db1ad1617c83240d0f455c6eb5d605f9b82cf99768f7e'
  }),
  'scripts/verify-bioforge-admissions-v132.mjs': Object.freeze({
    previousSha256: 'c1cb005ae5b3e8fdedaa35837b818cd8cd7222a7e37bf9a344e1c52c230abb2e',
    currentSha256: 'b92d10013157199038805b52596ff21ea64e33cb0a855c03e9b02003a7d1f58d'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '97ebce389bb9d86bfca24925e8f9f20b4dd2f64e2f0b8c7b7ed37d597353972b',
    currentSha256: '3f08c3900e5635ac694196422756d585c6d754903779f81a3ae16672c5672542'
  }),
  'scripts/verify-xeno-arbiter-protocols-v191.mjs': Object.freeze({
    previousSha256: '385eae022b8d4d872180655bc0d8fcb5013144cfd9f49c602969ce21def9e017',
    currentSha256: '7e5c5ff813dd43125e67204221996acd333744832b72241664e3839e4b1c5ff6'
  }),
  'scripts/verify-xeno-trials-assist-counterplay-v239.mjs': Object.freeze({
    previousSha256: 'c6a8e26f4e2dd957e50608b57281701d7cfbb9c46371d2a763cacd57359f3e26',
    currentSha256: '1757b296f5d925019fc790dd12c6005ce8e75e01a22871076d270bbddb3830fc'
  }),
  'scripts/verify-xeno-trials-assist-profiles-v233.mjs': Object.freeze({
    previousSha256: '0d4d28c101d9f22461df2e052eb59afdbd4e000d9be9175dcf6ae5c68f330e5f',
    currentSha256: '973d083516f45bbf0324f2e6a5df8bb064c63e1f8a96693583af5f8c4cf7efe7'
  }),
  'scripts/verify-xeno-trials-assists-v232.mjs': Object.freeze({
    previousSha256: 'de0d71a4b9f0ec5434240c678b95c9c238c5fd0bdf97e45a86ef73c3775d9dcf',
    currentSha256: 'd5dd733905c37b79eb3c258125c9328c417ee31c973a76cb82526055b8e86e74'
  }),
  'scripts/verify-xeno-trials-character-routes-v232.mjs': Object.freeze({
    previousSha256: 'b93d6c2ab00a04465ecdf5def2f05cfde304ead0d3d70f194e39291e51905616',
    currentSha256: 'e5f1fbb6925feeb617715177a01c5b1537bcf85a038582841096ecec1bfe397c'
  }),
  'scripts/verify-xeno-trials-character-routes-v233.mjs': Object.freeze({
    previousSha256: '0efe773ad883e7ec74e23b79943610e3d7db7ec7b659de8e92a86da0da70bca0',
    currentSha256: '3a6d68a502dfb738268744576be7d03896c7cb87e3752b5ddbe3c929f9103681'
  }),
  'scripts/verify-xeno-trials-character-routes-v234.mjs': Object.freeze({
    previousSha256: 'b159a0581b55e72a5f54ccf1f0a5df0fae30ccbd93fcbbd14e41cae3ce7670eb',
    currentSha256: '08026c15702b11c4f847621c903ca72ec3ec7cf8cfc268834d2ffc1f04be8343'
  }),
  'scripts/verify-xeno-trials-character-routes-v235.mjs': Object.freeze({
    previousSha256: 'fb5d8195a9c7c2cdb7b84cf4995035d31372e78b3667f1d961fe33e0b8b7ba56',
    currentSha256: 'fe81c01028b64e7607d1e336fe4cfafe9bd486b7f2bad69ad149c45fa32ca7b4'
  }),
  'scripts/verify-xeno-trials-character-routes-v236.mjs': Object.freeze({
    previousSha256: '54821afccfde1b87a9944b7f7a6aa4bfdcb13b6d88e3f0f8ff78aa4121200aa6',
    currentSha256: '2308f01955b809f3c7f8e0df158770a66c069c1da8055349eba0adf865635c15'
  }),
  'scripts/verify-xeno-trials-character-routes-v238.mjs': Object.freeze({
    previousSha256: 'b9826c0326f52a035061e24f63196f45de273c58afa3f65bcd8e4be62085f5c7',
    currentSha256: '866e79f84f6ad1490b44bc8f3981f9f93c7f32878e0c39d2a2376a35d46a946f'
  }),
  'scripts/verify-xeno-trials-character-routes-v244.mjs': Object.freeze({
    previousSha256: '40a8b3832a28510bd90669b205bbcd715a211fb01dae14b545642161bf0b7e02',
    currentSha256: '17793d96291bd2692e5142f590a8ff53067a7a986a3172ad2e197d777cd7fdf8'
  }),
  'scripts/verify-xeno-trials-character-routes-v245.mjs': Object.freeze({
    previousSha256: '40e4e1885d7123188f2c5e4b64d47192acf24b55ae26be43d939ef66569b20fc',
    currentSha256: 'dada13caeff78930b10f8f80c561a1344967e3be0f2fe49750d033fd24bd3976'
  }),
  'scripts/verify-xeno-trials-controls-v150.mjs': Object.freeze({
    previousSha256: 'd43e3f7544d88fb02fe063ded60ca1e9b3f8bf2e0b901ad13dfd08d0c44ef756',
    currentSha256: '082e6f2f5506004cd59160c6e2e7dac2f0728e9b01fae131303f8543564b491a'
  }),
  'scripts/verify-xeno-trials-duo-v236.mjs': Object.freeze({
    previousSha256: '7387aea62f9895f57f2a95296aacb1fd03443be3fb11c02d4542d77eae405c05',
    currentSha256: '3fb1a797cf92efac8a1262d55b82c18f85522ba6530196721ca3d74c21d91ab8'
  }),
  'scripts/verify-xeno-trials-presentation-v230.mjs': Object.freeze({
    previousSha256: 'aec3161d790dd112b22d0aafcc45a6713bf3058410e9558c996dbec7301e99ff',
    currentSha256: '70192800997e67b4f0580ff7f796dba5eb3316b62b1402f12791e9e782c58be4'
  }),
  'scripts/verify-xeno-trials-recruit-kits-v231.mjs': Object.freeze({
    previousSha256: '43342b75d9f2b8e95c2d6b08c6c110b3c5ab5ea9bf2f048cf001caf67a94de37',
    currentSha256: 'eddaca33cd950218d0ef3b1e0c99a88d11d467f08dac4382f21c3cde04e3fe16'
  }),
  'scripts/verify-xeno-trials-recruits-v230.mjs': Object.freeze({
    previousSha256: '9811a0866e453454ad482a979b4d1cd6de17fda90c4379d1a2d8810476068a02',
    currentSha256: '44412e41167d3b557d4b8371b90435b1ba7817c8dea02015254727cb7113f21f'
  }),
  'scripts/verify-xeno-trials-rig-v154.mjs': Object.freeze({
    previousSha256: '35c033281db5440483b62d29799ba60daccaf164a3e5944f5084e903a5a32863',
    currentSha256: 'c7b3560574b7ae75efa679590cadd1a82d27211c984dd7e57cbdf3a85e108c51'
  }),
  'scripts/verify-xeno-trials-selection-motion-v230.mjs': Object.freeze({
    previousSha256: '8fa60e7ef490b6d2db6f79cf2e3315a0702beb5dde716d6588f044ef3021b5bf',
    currentSha256: '0fe92c025722898690faf818b8b235ef69f13207e38e71ac49e757765d990909'
  }),
  'scripts/verify-xeno-trials-signatures-v147.mjs': Object.freeze({
    previousSha256: '0d2d750f68f9dc24d766d4a2136f3e71a94af42cec4fb85066e7a26a7d60f69e',
    currentSha256: '06cfbaadc55626567ea9b8b9966c27817a19431de405c724d3364ec26cffc872'
  }),
  'scripts/verify-xeno-trials-stage-hazards-v188.mjs': Object.freeze({
    previousSha256: 'cc57b848831be9d048808bceb45fcada6cb03cca1cf8de054d3e720cc60d967d',
    currentSha256: '58b177958fde21f2eaf32f06a802d2c215922f634666a6eb334f75451d8e354b'
  }),
  'specs/013-bioforge/tasks.md': Object.freeze({
    previousSha256: 'cfc35b7d521f4a0bd34746d252f914c6414bf08bd071bed93c10273e873e36e7',
    currentSha256: '8a3d3ab8d048eb7d1a363f982991cbc75ba82bd37e6f0877a099de4c99db93d8'
  }),
  'src/bioforge-lab-render-v188.js': Object.freeze({
    previousSha256: 'cb329c16fd1ac52b3f85b6df9f140bfaafc4435a92129796f83363cb7749401e',
    currentSha256: '6d2f0357cd97a6e54402e782fb7ef5f7d03514e8a1db9f2b134d29d15fa9648e'
  }),
  'src/bioforge-lab-runtime-v188.js': Object.freeze({
    previousSha256: '5b79dd3ec9b1397113cbea25e71a3f63bfee481ea170ec67c0decfbb7a23bcbb',
    currentSha256: '5a5458484b3e89a5894a33f740026d4a26480b3e20087a36cd550d8aeabf83c7'
  }),
  'src/bioforge-runtime-v80.js': Object.freeze({
    previousSha256: '89a5ff2a257f5f3c3364917c88804d2ff42793e5716b537304ca59b1c4e65f7a',
    currentSha256: 'c1673da09ccf9f94d783280ad948f6f5e2836d93eb2bee7c4417911e01b1bc4e'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '53beeb30c08bb72eda6b623da54e7733e6551dfd7fa52afc00f94a9509d90cfc',
    currentSha256: '24a3628a5f20f33750fa09d7f409e27cd360232f6048a129f3720329e7d2bf41'
  }),
  'src/enemy-behavior-registry-v119.js': Object.freeze({
    previousSha256: '7a604aea5952450586e9884cf414dd63b2a25c45a68a9a26b57bde6562cb87fe',
    currentSha256: 'c3555a09ed6558c8234e3661fff202dbf7bf41ec58b5c54aff09a4fae719858b'
  }),
  'src/enemy-static-poses-v96.js': Object.freeze({
    previousSha256: 'c09afcf3af5c207be3583042e66953967536f7161c057dfd2046560f7031f032',
    currentSha256: '81cb7f58db9d655a21ab42e9d307909f0235e390915b2ef70068ce192083e08f'
  }),
  'src/enemy-user-campaign-v88.js': Object.freeze({
    previousSha256: '59fc83299d6a241ec46357e43aeb0a3ea317230ba99b01a031c1a1343d805cfc',
    currentSha256: '736ec3c0745b1897e2a091fbc485fc4df005856c43058c4f3bc9a2b37a2fc602'
  }),
  'src/enemy-user-pose-runtime-v87.js': Object.freeze({
    previousSha256: '05dd0f55bec798515815170c10e7d5b147981b517ee6a49e2d089f2312d73b28',
    currentSha256: '5fcbc12960c8aae9fbedc5349354bbfe88fe0018f887afadc50a076d4e756761'
  }),
  'src/mission-input-v77.js': Object.freeze({
    previousSha256: '7b468dbdf833435e751c6f9f369c6d15d1f2edfe72dd013e451b5bb38ee1a7ba',
    currentSha256: 'edce0b3f3aa9054aa0422bc7082639222cfb8f8d9de7db7a5083e11e707ae56f'
  }),
  'src/next-gen-render-v188.js': Object.freeze({
    previousSha256: '22587999ebb8dc08d06ad6ffb00dcc2d1dc42a44e81164546520a6e26097ecf1',
    currentSha256: 'e0e9615e4765048435d2bdb82a6d85be8dbcf8ea8551a7023db659fec90fb368'
  }),
  'src/xeno-trials-ai-v119.js': Object.freeze({
    previousSha256: '77876e1a269fa8ac64b7e1c161fd98f5230265172e462fdbcaa737d0ea3bf2e8',
    currentSha256: 'b9613335500bd3df5ed3a6d3c56245818a6471b457e23a1160ba63c5d75a38a6'
  }),
  'src/xeno-trials-assists-v232.js': Object.freeze({
    previousSha256: '02a9c8dd3696d829d8b78993fc93cc4570fcd051d132c97c3343858450668c69',
    currentSha256: '3834c26df85ed888b4688e4c0b6d24a8fb8bf9e80cec34fbfbad671e2c435920'
  }),
  'src/xeno-trials-data-v96.js': Object.freeze({
    previousSha256: '75afd4a57805704c9ee0f523c9bb19cbe37a7ac8e96fd52e8ca493e0ed5bb401',
    currentSha256: '07eb5e410d52f3fe32dd3dc8b09609431b4c9b6c16f8a927a8ec04406ead9bf7'
  }),
  'src/xeno-trials-duel-checkpoint-v197.js': Object.freeze({
    previousSha256: 'c8863d269e03dd16144962cdee70b2e9d0ed0a0ae49ebe094c3e9ba418129e75',
    currentSha256: 'c810a056f258c0a254e41ae3e721580fc1767f1e74e1f1b8a00d0a7d20bf2da9'
  }),
  'src/xeno-trials-engine-v96.js': Object.freeze({
    previousSha256: 'ae8d92221849c3e3e43aeb5dd9506a0344da1bb7e145407ca6e7cdcab65a83ff',
    currentSha256: 'e4434088b0d41c39786190272c53cc84ce40803396bbac69f0325f2b97f7d9e4'
  }),
  'src/xeno-trials-geometry-v105.js': Object.freeze({
    previousSha256: 'eb3ecae6a58f604a798f4ad8b7233971fca829058c3d7d4e7ea7fa38e6290076',
    currentSha256: 'd39c533817404390f9902903f6d9f4fb089225f1293f0affb28ce472b2841436'
  }),
  'src/xeno-trials-horde-checkpoint-v186.js': Object.freeze({
    previousSha256: 'e0801c903c011bc405bb25f0bcb5444d48ea4d295d9350f381ede4a43e7f15b1',
    currentSha256: '4156396dc6088a5edd21478af21f7685f7e27eea79de4c1410c275f64ccd88b4'
  }),
  'src/xeno-trials-operation-presentation-v188.js': Object.freeze({
    previousSha256: '0daced2fd050c936f2976179d9d6bad24915e4745c61f70332797b2c709d2eb8',
    currentSha256: '59ed4c585778595694804ff86b7ec6acbd334a5c7f3aae7615d0abccdf9da2b2'
  }),
  'src/xeno-trials-operations-v188.js': Object.freeze({
    previousSha256: 'e2006ea6b3824f144b0d4a75cef230445352e858207cb759b06b5e350aa2169e',
    currentSha256: '390ea9e8f3b2e96e4bbee82a5367a5b1ace17e6d93b8457c22e5f48d1e78d17b'
  }),
  'src/xeno-trials-runtime-v96.js': Object.freeze({
    previousSha256: '1eb161a16877c22414cd391811998ee6b3f5021a4df49cda9b214744d2a904a1',
    currentSha256: 'f03e43a82fb06eb10c8a8c541d7fb764768a26ee2afa9592bc26366e965a13a0'
  }),
  'src/xeno-trials-stage-links-v239.js': Object.freeze({
    previousSha256: 'eb0434d9fc9134d271158f5ad57227adec4b6dd805bfc30255afe89757416b6f',
    currentSha256: 'afca520caee71cb4914d5a6c4b0d205197e13da1c76a82ea2c2f552bbe3f7373'
  }),
  'src/xeno-trials-tag-v232.js': Object.freeze({
    previousSha256: '45a192c55c9aeb5624a496ed889ea3bdfd753f685333fe87626ab3f2f41551b3',
    currentSha256: 'a4e267a2a178aef56521126bc4931663bc03e135dd3b8b9ab63b55ccd69c06f1'
  }),
  'src/xeno-trials-ui-v96.js': Object.freeze({
    previousSha256: 'e942089d1b30c462e85ce4364719f5710c9226ea5acce24f06197d6b13037d87',
    currentSha256: 'f292c4b3edd1345e2c1fbdf5abe5166f03c5479e375c498235bc8da8aa035a6a'
  }),
  'sw.js': Object.freeze({
    previousSha256: 'd94f3f9d2219da7f4f474fe465f6783036c23a6f2d08cb69513add399743a3e4',
    currentSha256: '4f5bbe10062fed5a34f7587601c0ef95c27e960f51bc37d4f430d7ffa6f8ff35'
  })
});
export function reviewedXenoReferenceBioforgeV25120261227(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227,
    'Broken xeno-reference-bioforge-v251 source chain: ');
}
// END POST-PASSE-12 LINK XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227


// BEGIN POST-PASSE-12 LINK XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227
// Complete22 four-pose adaptations, distinct aerial combat, two native escape finales and measured balance while preserving exact V251 identity and evidence.
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const XENO_REFERENCE_PRODUCTION_V252_BASELINE_20261227 = 'a2b3e25541a5a9af57d04689c4d8eede71288b43';
export const XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227 = Object.freeze({
  'package.json': Object.freeze({
    previousSha256: '047278dea28f6d3051d09d92761f51443eca77edee1c8a6a5371df4219a3e245',
    currentSha256: '28d4923862a140435c767c73ceccb977343022782bfb3a3d6cb8b02f3619d0f3'
  }),
  'scripts/audit-xeno-reference-port-v251.mjs': Object.freeze({
    previousSha256: '9b0d0266d4c55ea06097a23eb0ad3b68c92930317267a97f4a97404501167069',
    currentSha256: '8e22081dc8844353d8f8095fc2abe055f81b4ada5b2805dab76886979e35e5d1'
  }),
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: '8011c66e86b9844668fd2c752bacf9ecf20832dfd5bd7e7c74fc0df130d9794d',
    currentSha256: 'fa916f9d20eaa377cf9d10a0458f3c330c6fef9c844ad6b4e95a183862b6d22a'
  }),
  'scripts/build-xeno-trials-v207.mjs': Object.freeze({
    previousSha256: '864892b27878753d7fce960357579cffa28b15d8c248ec02a1af47f4b1c66140',
    currentSha256: '3174e0734003f563dad37bfac79fdc1214f7df1b1d98e8b4fa78ecac4a936a43'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '3f08c3900e5635ac694196422756d585c6d754903779f81a3ae16672c5672542',
    currentSha256: '049fff5c7f39d97c3a380a2452fc962463f9cc83fb652302b417335ab5f3446b'
  }),
  'scripts/verify-xeno-flight-v251.mjs': Object.freeze({
    previousSha256: 'a6bd0b977eb15dbe53b9bb5959e172d968fcd9b8b46dc8913f09842d597d48c7',
    currentSha256: '835e2dcac15c978c7b3719c25b6e5237b1928ac09ab5d2365ff99322e0b9a375'
  }),
  'scripts/verify-xeno-reference-variants-v251.mjs': Object.freeze({
    previousSha256: 'e2c94ef3a1dfde1a8611ab75eebbacf0713b4fe7f138526e50157b69081d6596',
    currentSha256: 'e359b56f4e89d07e8d114eb984a5ff8d1c3ff56da2a3636e26711af21e673c49'
  }),
  'scripts/verify-xeno-trials-artifact-v207.mjs': Object.freeze({
    previousSha256: '0f74a56001d479cebbdb2f519cf48074ce8502c04860c4454fa84cec2cd0f6f6',
    currentSha256: 'ffe5bdd65b99af153f13a64ce1e51833c93618ebc0ea8acb5a0a55b698b212b8'
  }),
  'specs/013-bioforge/tasks.md': Object.freeze({
    previousSha256: '8a3d3ab8d048eb7d1a363f982991cbc75ba82bd37e6f0877a099de4c99db93d8',
    currentSha256: 'fe49de613a6bacff6079a8f416576dd558cbfb6459669958c3b877af4628b85b'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '24a3628a5f20f33750fa09d7f409e27cd360232f6048a129f3720329e7d2bf41',
    currentSha256: '78e699f19758eb380fb0c04c605d14a046d2384192140384e1dd66d6dcf453de'
  }),
  'src/enemy-reference-variants-v251.js': Object.freeze({
    previousSha256: 'fd44e274ae3e0c9ac0818e2474bc52966bf95f25dfce8ecf9fadd170c28100ce',
    currentSha256: '5fd5aaff03ae94c573ff298cc5937990a7819968e764914e3852479a9636604f'
  }),
  'src/enemy-user-pose-runtime-v87.js': Object.freeze({
    previousSha256: '5fcbc12960c8aae9fbedc5349354bbfe88fe0018f887afadc50a076d4e756761',
    currentSha256: '7d37e35ed9d5b7b13598fff4ed771d04044170bda816c572361491359ff51069'
  }),
  'src/xeno-trials-character-route-ui-v231.js': Object.freeze({
    previousSha256: '4158978d4e1842469522da8ae0bde0ceee04508caf07710f29bb12371df776c8',
    currentSha256: 'e7203d115eb575044a398d2a311a4e6a3b19bc8db39bca4c406ca6900cd822fc'
  }),
  'src/xeno-trials-duel-checkpoint-v197.js': Object.freeze({
    previousSha256: 'c810a056f258c0a254e41ae3e721580fc1767f1e74e1f1b8a00d0a7d20bf2da9',
    currentSha256: '9eb70182559dba0b7a171d51e15b5673691a85164ff2354998f2d96e973db657'
  }),
  'src/xeno-trials-engine-v96.js': Object.freeze({
    previousSha256: 'e4434088b0d41c39786190272c53cc84ce40803396bbac69f0325f2b97f7d9e4',
    currentSha256: '3f94afb7fa9e959121618570fcd6c039860f3c6445f0a68696fb7425d4aad2c7'
  }),
  'src/xeno-trials-flight-v251.js': Object.freeze({
    previousSha256: '89490b39382285e2683ee578ee19d47da516c5985613b7efbc70200e7b2014f9',
    currentSha256: 'aadd821c181076b464befd9f20916065e11af30eaf2118d2aa4ddc579a00c282'
  }),
  'src/xeno-trials-horde-checkpoint-v186.js': Object.freeze({
    previousSha256: '4156396dc6088a5edd21478af21f7685f7e27eea79de4c1410c275f64ccd88b4',
    currentSha256: 'ab959b88a053cb4027be5799a39a2170f0fbf5493bba9ff0d41a18599bb4baac'
  }),
  'src/xeno-trials-horde-v180.js': Object.freeze({
    previousSha256: 'ca16df3ed8851afabfd25316c2cb6dc202533fdd22c90d041ab7b6cd52db5bee',
    currentSha256: 'b9a5f7343ec97a8448d01612da38b2d5e0f19a77adaa0ce3ea61349923d58afb'
  }),
  'src/xeno-trials-operation-presentation-v188.js': Object.freeze({
    previousSha256: '59ed4c585778595694804ff86b7ec6acbd334a5c7f3aae7615d0abccdf9da2b2',
    currentSha256: '4da3912665e3721a0f22148f60da632462be35cdc02110decaa358099e887ca5'
  }),
  'src/xeno-trials-operations-v188.js': Object.freeze({
    previousSha256: '390ea9e8f3b2e96e4bbee82a5367a5b1ace17e6d93b8457c22e5f48d1e78d17b',
    currentSha256: '28023f1f5479147b5abd6c2500f4f5781bbec0f0a32ddb059ea100fa93fae9df'
  }),
  'src/xeno-trials-progress-v96.js': Object.freeze({
    previousSha256: '0551472ecb9e156c2950f5591ca6738688e7fc78d32dc382e4c9856b3ab910d6',
    currentSha256: '4fe70d12c880122dc470877e288b6ffc6bcb7b9b7c0f08ee4f2adc27a1d115f2'
  }),
  'src/xeno-trials-runtime-v96.js': Object.freeze({
    previousSha256: 'f03e43a82fb06eb10c8a8c541d7fb764768a26ee2afa9592bc26366e965a13a0',
    currentSha256: '89a5892b040a08f8a2d0787379a354bdc3ffb3f62ec1708c24e9c7d8375a10ea'
  }),
  'src/xeno-trials-scale-v110.js': Object.freeze({
    previousSha256: '8785d36880dd22778f0f7f4ac463ce35b4fe2c049d0f0bd2f03e45b6ba1aaca9',
    currentSha256: '1a688d4b3e31a804bdee6e46e41717be590b8ed7f456af496a00282dc079a255'
  }),
  'src/xeno-trials-signatures-v147.js': Object.freeze({
    previousSha256: '6b9f54733f7d912e3505bca73948a641b4aa7fe187baf2da6528d1b16c8419c5',
    currentSha256: '4eb73e695e49ee13b66fbbdc1960c0aee2f65def6e07512ba9d0061134dabaae'
  }),
  'src/xeno-trials-ui-v96.js': Object.freeze({
    previousSha256: 'f292c4b3edd1345e2c1fbdf5abe5166f03c5479e375c498235bc8da8aa035a6a',
    currentSha256: '18192e539a4c3d8c5a62a8009fcd802fe1aa0568ce5fcf43e197e530b6bf6264'
  }),
  'sw.js': Object.freeze({
    previousSha256: '4f5bbe10062fed5a34f7587601c0ef95c27e960f51bc37d4f430d7ffa6f8ff35',
    currentSha256: '3afa69e8ccbc86d5294f8a4e1fdd02c107266ab0620ef47d51e68c7d322f9832'
  })
});
export function reviewedXenoReferenceProductionV25220261227(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227,
    'Broken xeno-reference-production-v252 source chain: ');
}
// END POST-PASSE-12 LINK XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227


// BEGIN POST-PASSE-12 LINK XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228
// Reference action sheets, BIOFORGE routes, combat, replay checks, controls, streaming and sounds
// Generated by scripts/regen-audit-tail-link.mjs: previous = exact chain endpoint, current = reviewed live bytes.
export const XENO_REFERENCE_ACTIONS_V253_BASELINE_20261228 = '51ee6c4abed480ec572b3682ee4b3423e3a36ef5';
export const XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228 = Object.freeze({
  'package.json': Object.freeze({
    previousSha256: '28d4923862a140435c767c73ceccb977343022782bfb3a3d6cb8b02f3619d0f3',
    currentSha256: 'f913b63085b7f73731fbf3a5dfcf512f70a00f5ad7a4bcf8b6b1bb9d21d89079'
  }),
  'scripts/audit-xeno-reference-production-v252.mjs': Object.freeze({
    previousSha256: '5969611a40f7cab93d75385adfd104bff3d08e7c131e65c8c202c39f49492af1',
    currentSha256: 'a8572194ca3fd4f42d27152828e394fbcdb9ecadc31b69209fd97ddf3ca6a9f2'
  }),
  'scripts/build-asset-filter.mjs': Object.freeze({
    previousSha256: 'fa916f9d20eaa377cf9d10a0458f3c330c6fef9c844ad6b4e95a183862b6d22a',
    currentSha256: '018875ddaaae73983d49ab5a1d1c3b1af40f92c4fbf677e933e3627c0f762004'
  }),
  'scripts/build-xeno-trials-v207.mjs': Object.freeze({
    previousSha256: '3174e0734003f563dad37bfac79fdc1214f7df1b1d98e8b4fa78ecac4a936a43',
    currentSha256: '928c9fe66d128ac7b2bf9ace6a3735f2f4279deda93d92bbed35f35a604e40ab'
  }),
  'scripts/qa-native-rig-catalog-v163.py': Object.freeze({
    previousSha256: '9a9f4f2dda0926ecdec49bc14b76199aa908334b563c4698198daeb91217e2b9',
    currentSha256: '783846b6c89f585c9801abf2bdf5166bebc868ebf39553cd8bf65115b4522dcc'
  }),
  'scripts/qa-native-rig-catalog-v165.py': Object.freeze({
    previousSha256: 'fad650b7add54dc9aa80dfb34abdd476864a0dcb84041323f374b1ff26bfc63e',
    currentSha256: '20e0ac918dd35afd8c2fe0cdbb94fa56edeededebe49153a18e2d9960d14304f'
  }),
  'scripts/qa-trials-continuity-v163.py': Object.freeze({
    previousSha256: '856a90cf3acd23fe3f2f92e1b718684eefc990787e538e2e50592180110ef8d3',
    currentSha256: 'b387db9f56952b0975b13b3b0b25d87182cdc8632d63a42e0870a0d0102a63cc'
  }),
  'scripts/qa-xeno-reference-escape-v252.mjs': Object.freeze({
    previousSha256: '40de2f0b0194a7e9d6ac424a7022b039990719252c149fea113d1cbb6f95241a',
    currentSha256: '4f30f01ee9057d0b05c22d20417051e286b473120eb2d9c0ddb8b17c5215d7c3'
  }),
  'scripts/qa-xeno-trials-capture-v163.py': Object.freeze({
    previousSha256: '9e173d5270f07be600672b84d0c8bb1b3f4aaad1a5929d098e87d3c396705dbf',
    currentSha256: '78c94a2e7c2775b578346110e62b90296e35d6acdbc96c7296caf45790faa89e'
  }),
  'scripts/verify-audit-v143.mjs': Object.freeze({
    previousSha256: '182d19dee140b469914573c689910bb3429d1ef91d0ad5ef1854cf7731ac24b8',
    currentSha256: '8a35911a1beb79b065c843a10ea8860e05d342fc7a5b3194e1a4e8510df03257'
  }),
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '049fff5c7f39d97c3a380a2452fc962463f9cc83fb652302b417335ab5f3446b',
    currentSha256: '3f8461ec4a1152d835498b315813fb4d26cdc7b8a1171c04a166ec092eb73d24'
  }),
  'scripts/verify-xeno-reference-animation-runtime-v252.mjs': Object.freeze({
    previousSha256: '034ce02d8e9fb956c195cde70cdbad062205c2ccb3adced518e7a4f3baff926a',
    currentSha256: '82c9a669331373d357b32623d8c06f2563cd4c8c52d20390cc742d01d11dc68c'
  }),
  'scripts/verify-xeno-trials-animation-audio-i18n-v189.mjs': Object.freeze({
    previousSha256: 'ff4f4e5af55fe99b39050dba04921e024e6412485a08890fb6ab8b319857f4d1',
    currentSha256: '952edd41aac97b9126138794af841b8ffa8b4c123653c3e3ddb2c220f7966387'
  }),
  'scripts/verify-xeno-trials-animation-coverage-v189.mjs': Object.freeze({
    previousSha256: '3e0b19ebff808269f8e74d75f49f8fa805f68c1184dbd4f80ff274c85ba87c2d',
    currentSha256: '0b618f986b9d066404a444bec59c7e2101407d2aacf8d5a631160e0b71ea6ae7'
  }),
  'scripts/verify-xeno-trials-animation-coverage-v191.mjs': Object.freeze({
    previousSha256: '9bb935f8e391023d5d45ed9daf1506dbd4b56059ce9ffbbf80614bb12f1ae620',
    currentSha256: '95339495d999daee05b964a8ef1a24298c49ae57f01ddba50043428115b7bffe'
  }),
  'scripts/verify-xeno-trials-animation-ui-v189.mjs': Object.freeze({
    previousSha256: '00915d35f169e91f08410c21e01cd6c8068b6786e1991da4ebe9e03b685b8146',
    currentSha256: '7bb8e3bd78708b613e4f8aeeab228e73dff4aa5908fc9f9ee41d20d8e87e3c76'
  }),
  'scripts/verify-xeno-trials-artifact-v207.mjs': Object.freeze({
    previousSha256: 'ffe5bdd65b99af153f13a64ce1e51833c93618ebc0ea8acb5a0a55b698b212b8',
    currentSha256: 'ccbf922bfe13d67a264c5e1f1c265fd8a385476a3826a59aef32385373a9a224'
  }),
  'scripts/verify-xeno-trials-finishers-v211.mjs': Object.freeze({
    previousSha256: '5cac060e05131d848d27b5f4feec9765ad576a27d5280d9ff4e52f09cec4c1db',
    currentSha256: '6de1e9a023d567abe55ed0b5986b18833efe0f7d6e8279dda532398829a2fd4e'
  }),
  'scripts/verify-xeno-trials-model-training-v240.mjs': Object.freeze({
    previousSha256: 'd451fdc65a88d8775640aba174b30745fd2edfd837c992b7116fe681716ad241',
    currentSha256: '4304787ce18a8c26c25334f5fe18ef3549caeb241c3b7865d3785918f63794c4'
  }),
  'scripts/verify-xeno-trials-painted-atlas-v248.mjs': Object.freeze({
    previousSha256: 'e1d2183eeec5c0e98592331d24fa9d74051b1c7467b1eb2712a9b5980f220f87',
    currentSha256: 'e8a1690485d027b3804211741324387bff8441390e1650cb11af02c9d3f247b6'
  }),
  'scripts/verify-xeno-trials-painted-atlas-v249.mjs': Object.freeze({
    previousSha256: 'c9f8955611009ebc099fb3429fa66f975e0c695f58af8ae0395f2bf6e54cebcb',
    currentSha256: 'c306cd244b4e0106e50d8875c142188d846ff7ee4304e25e7d2f7c17b61e375a'
  }),
  'scripts/verify-xeno-trials-painted-atlas-v250.mjs': Object.freeze({
    previousSha256: 'f035fc7854ea0ae34f34ad917e87002b8a88b88be9267896e86f2a0f180a1f94',
    currentSha256: '122f0649fc5d25ef4738b900fd4c7aba1d16acab606ce334ba84b4702a033219'
  }),
  'scripts/verify-xeno-trials-pilot-sequences-v197.mjs': Object.freeze({
    previousSha256: 'b5bb7ecff86273ccb3a9ad3d8e25f0e1c14e8ccf2c4b6808304d88fbb69f51a6',
    currentSha256: '00984c2af1e8b8417c84faf748621733f56e6c21545394815bbe40dc85e16862'
  }),
  'scripts/verify-xeno-trials-roster-ui-v227.mjs': Object.freeze({
    previousSha256: '6279cb3d7f571544dbef6a175de6a2dd58314f3fb97ca196286a5e325858820e',
    currentSha256: '726bc58644d5f5567feddf8dbe5b4bc27062fbb4f3e357845f64345667e76678'
  }),
  'scripts/verify-xeno-trials-spatial-outro-v224.mjs': Object.freeze({
    previousSha256: 'bf423685867d0c877e99caece33eb3419e1dc0578cc5389fb9d39be5756035b4',
    currentSha256: '5ad2fe3652593873ca557e703ce4d6d2124392bbb72a9bf91a7dc526111284b5'
  }),
  'specs/013-bioforge/tasks.md': Object.freeze({
    previousSha256: 'fe49de613a6bacff6079a8f416576dd558cbfb6459669958c3b877af4628b85b',
    currentSha256: '319fde3f0230f96520e6d7b5f258bf583ab67e748f23859dadbec05bb77aa0cb'
  }),
  'src/app.js': Object.freeze({
    previousSha256: '48d2f9a771dabd2adb4fb256a88c1286a8832905accd5b8a6d57b455244244c0',
    currentSha256: 'a5d2da96eb2b01f419623c2f766a8ac7a76ef00824d04949ea770cc4d564f4e5'
  }),
  'src/bioforge-lab-runtime-v188.js': Object.freeze({
    previousSha256: '5a5458484b3e89a5894a33f740026d4a26480b3e20087a36cd550d8aeabf83c7',
    currentSha256: 'b3d3cb776ffa9fcffbd1a0a32fa0d204566b152d0f5101317df290dcb1233806'
  }),
  'src/bioforge-runtime-v80.js': Object.freeze({
    previousSha256: 'c1673da09ccf9f94d783280ad948f6f5e2836d93eb2bee7c4417911e01b1bc4e',
    currentSha256: '357f608cefba7ca29f544097706f367fab2c1d236dc5a5f53356b3517bea78cc'
  }),
  'src/catalog-ui-v62.js': Object.freeze({
    previousSha256: '78e699f19758eb380fb0c04c605d14a046d2384192140384e1dd66d6dcf453de',
    currentSha256: '4d1b92b5f37fa41a1c636d01e49fa6dec90dcc9d5d5490f3785a9820060a1097'
  }),
  'src/enemy-reference-variants-v251.js': Object.freeze({
    previousSha256: '5fd5aaff03ae94c573ff298cc5937990a7819968e764914e3852479a9636604f',
    currentSha256: 'a76835810f800710e3a85e098c3992536d39fd4a7c3c4522a4ace85cfd872704'
  }),
  'src/enemy-user-pose-runtime-v87.js': Object.freeze({
    previousSha256: '7d37e35ed9d5b7b13598fff4ed771d04044170bda816c572361491359ff51069',
    currentSha256: '0be15d8c8738c380ef95e770c5d529752068cdfab6debcbe96550e7e7c7ba81e'
  }),
  'src/group-glossary-v188.js': Object.freeze({
    previousSha256: 'bcddc7695a0457540c0ab9e8cb841806ee61f53f08e5b1d6ea69999c89d1bed8',
    currentSha256: '44d150e6f903b4e72eaa7db1f02a199c1fa7b04e76278e4c72bf72201f81fa4f'
  }),
  'src/xeno-reference-animation-v252.js': Object.freeze({
    previousSha256: 'b00e4cd8b4b31f57d04f637a4936d7eeadac479293288f3744d93f94b0f82624',
    currentSha256: '7703309413a6e2a065a648cc84d2ee324dcfe43d2c0554554ba2520064630dfe'
  }),
  'src/xeno-trials-advanced-training-v235.js': Object.freeze({
    previousSha256: 'e3594687ab1ab34ad1f564c87e45eb957a2d13357ea1f0f608637022397c9e47',
    currentSha256: '25e5a3e253419751da4ecdb527fb49fb047097181a4827fee9f172b3fd60259f'
  }),
  'src/xeno-trials-animation-coverage-v199.js': Object.freeze({
    previousSha256: 'e0dd00becfc2edfa10d29b135d4b01df04b31f6d8053c40fde9faf68c54f266f',
    currentSha256: 'e506eaff3fe47ea40123097050865f66551e7a44dba08539073324365ba3ee62'
  }),
  'src/xeno-trials-audio-v189.js': Object.freeze({
    previousSha256: '32627b715eba949a7e659aa26a70378d07d0943f06b8af7e255ac8e9b8e39451',
    currentSha256: '8d192c90a2e50b1f46dad8cdc3d09c25755d044519b0f8ac63a249201763a873'
  }),
  'src/xeno-trials-engine-v96.js': Object.freeze({
    previousSha256: '3f94afb7fa9e959121618570fcd6c039860f3c6445f0a68696fb7425d4aad2c7',
    currentSha256: 'd9931d60fd1182a227312dd9bb15a7d1870ec21b946cb3ca22d795a32fac1456'
  }),
  'src/xeno-trials-exhibition-ui-v232.js': Object.freeze({
    previousSha256: '424775ff2fb48042aaccb2417fe97ac126c0647a6cf7184b91291afecd28bc57',
    currentSha256: '82ac699f86627dfa5728c160b1e2534c914fea26af5c1b81da30a60bc04785e4'
  }),
  'src/xeno-trials-gamepad-v186.js': Object.freeze({
    previousSha256: '926fd32a8642bf024441c508771ef7b2f51e40c1bdabc8fb05ed59cb1085d007',
    currentSha256: 'e15bd0ddabb56b4f336c0403044a0bda21b9d770b5d0fdf33d53a808cc905d9c'
  }),
  'src/xeno-trials-horde-checkpoint-v186.js': Object.freeze({
    previousSha256: 'ab959b88a053cb4027be5799a39a2170f0fbf5493bba9ff0d41a18599bb4baac',
    currentSha256: '0dc5caa65f4946524c8717886afd274b120304218b6c16f364a5b8d60eb946f1'
  }),
  'src/xeno-trials-horde-v180.js': Object.freeze({
    previousSha256: 'b9a5f7343ec97a8448d01612da38b2d5e0f19a77adaa0ce3ea61349923d58afb',
    currentSha256: '50c10b3d9d7ea354ba40f7d6f60c72138112cf2c5b618b650458c89504159c13'
  }),
  'src/xeno-trials-model-training-ui-v240.js': Object.freeze({
    previousSha256: 'e497aed4bbfb7ec85bcd8bfb5199cd511cd22dc39962e0f45270febcf7d4fd64',
    currentSha256: 'a902d162ef600d668f2f12a0613ff1b9a2f86d6c2a65d3832250b854a7ffaab0'
  }),
  'src/xeno-trials-model-training-v240.js': Object.freeze({
    previousSha256: 'd6053c71cc82229d7a0ad8cfe547187b423c2b6a5b6d9483a4bfab8006c6b8cc',
    currentSha256: '70de8bd27d9b9e87b0bde9650a0122ce6ee6ee77d46bdde8362647d8e7208a7f'
  }),
  'src/xeno-trials-offline-v223.js': Object.freeze({
    previousSha256: 'ff518da48d044adb68180948aa6ece43f1bfb53827276a286c9226798257b14c',
    currentSha256: 'ab07ac3f928b9f539662a3ca753e289299c44b6621c164298d32e7ece1500c4c'
  }),
  'src/xeno-trials-operation-presentation-v188.js': Object.freeze({
    previousSha256: '4da3912665e3721a0f22148f60da632462be35cdc02110decaa358099e887ca5',
    currentSha256: 'a46e6741bb8fe40050c688f5b4f7cca8ac1a4dd784c7d13830c75d4f8714edfc'
  }),
  'src/xeno-trials-operations-v188.js': Object.freeze({
    previousSha256: '28023f1f5479147b5abd6c2500f4f5781bbec0f0a32ddb059ea100fa93fae9df',
    currentSha256: '383f6e0c0e00f27bf8f4bdf44d239ff02920cabb2bf96a7bead9c6dfe61fc271'
  }),
  'src/xeno-trials-reference-escape-v252.js': Object.freeze({
    previousSha256: '0783ef36f5e8cc48f68c03a62f7a4ffd1799d0dec1b48eb39175bbdc23df12a1',
    currentSha256: 'c4bb1a93f43ac41c622b553573833763be363f1f7d9ee118b4de057a5bff30cb'
  }),
  'src/xeno-trials-replay-v232.js': Object.freeze({
    previousSha256: 'ef88be7347ce4fb637e05080eeac7c88c4f59a19ae129c3338a2060952c8cf50',
    currentSha256: 'de05cfc90bd4a20ec49d71a674d9a59f9f2934a8aca19e3c54644d087afd19a9'
  }),
  'src/xeno-trials-runtime-v96.js': Object.freeze({
    previousSha256: '89a5892b040a08f8a2d0787379a354bdc3ffb3f62ec1708c24e9c7d8375a10ea',
    currentSha256: '6e59bf969e71b768bd5fdcf079bb26c9462c5e7153fd86b6decd23873e89850b'
  }),
  'src/xeno-trials-sequences-v155.js': Object.freeze({
    previousSha256: '185007daf80db9d232f66ffb8c6d5d2dadf408870cf59ca9f601e582c4ec41b5',
    currentSha256: '350b05171f3910bdc9c51326e995750bef8540e8dae53158e276dc7f9fb79b71'
  }),
  'src/xeno-trials-signature-kit-v208.js': Object.freeze({
    previousSha256: 'eaf1bd7ab02ff5dec2e774bb169c2c63ce4cd5dba76066126736c50c5f6d0bf2',
    currentSha256: 'c323cbdfc477737e30ee4557ea26dd1f9200c75c68b4c3ea130d2399b7c2e959'
  }),
  'src/xeno-trials-ui-v96.js': Object.freeze({
    previousSha256: '18192e539a4c3d8c5a62a8009fcd802fe1aa0568ce5fcf43e197e530b6bf6264',
    currentSha256: '9be91623fbd8c67393ee1e549c008f06dff3964b2e5980c65580743cd2cab3b7'
  }),
  'sw.js': Object.freeze({
    previousSha256: '3afa69e8ccbc86d5294f8a4e1fdd02c107266ab0620ef47d51e68c7d322f9832',
    currentSha256: '52e0c12b6e1ca5bdd2083ccfec5b796cb525f752aef0078a0f3352938a3d008d'
  }),
  'xeno-trials-v96.css': Object.freeze({
    previousSha256: 'be19ad7cb374b22a50395d592da831503566c9e70904e24695a47d0104219fc4',
    currentSha256: '22f463adb412d1c2a3264e7009fcafb1d23baeeb45531ecee089515b857c2067'
  })
});
export function reviewedXenoReferenceActionsV25320261228(path, endpoint) {
  return advancePostPasse12Link20261205(path, endpoint, XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228,
    'Broken xeno-reference-actions-v253 source chain: ');
}
// END POST-PASSE-12 LINK XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228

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
const postPasse12TailLinks20261205 = () => [BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205, CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205, TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205, ALIEN_ISOLATION_DLC_SUCCESSORS_20261205, HORS_DES_OMBRES_DLC_SUCCESSORS_20261205, MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205, AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205, FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205, DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205, ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205, TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205, REVIEW_DECISIONS_A_SUCCESSORS_20261206, REVIEW_DECISIONS_B_SUCCESSORS_20261206, REVIEW_DECISIONS_C_SUCCESSORS_20261206, XENO_TRIALS_V250_PORT_SUCCESSORS_20261206, REVIEW_DECISIONS_D_SUCCESSORS_20261206, REVIEW_DECISIONS_E_SUCCESSORS_20261206, NEXT_GEN_RENDER_SUCCESSORS_20261222, WEATHER_PLAY_SUCCESSORS_20261223, SAURIA_LANDSCAPE_SUCCESSORS_20261224, ECHO_BASIN_AIR_SUCCESSORS_20261225, WEAPON_FIGURES_SUCCESSORS_20261226, FRANCHISE_FIGURES_SUCCESSORS_20261227, WEAPON_SHAPES_SUCCESSORS_20261228, COSTUME_LOCKER_SUCCESSORS_20261229, BODY_POSTURE_SUCCESSORS_20261230, CIVILIAN_STANCE_SUCCESSORS_20261231, PAINTED_RETURNS_SUCCESSORS_20270101, CONTROL_ARCH_SUCCESSORS_20270102, XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227, XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227, XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228];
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
  // BEGIN POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_E_SUCCESSORS_20261206
  assert.ok(Object.isFrozen(REVIEW_DECISIONS_E_SUCCESSORS_20261206));
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_E_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt));
    const alternates = receipt.alternateSha256s || [];
    assert.ok((!receipt.alternateSha256s || Object.isFrozen(alternates)) && new Set([receipt.previousSha256, ...alternates]).size === alternates.length + 1
      && ![receipt.previousSha256, ...alternates].includes(receipt.currentSha256), 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK REVIEW_DECISIONS_E_SUCCESSORS_20261206
  // BEGIN POST-PASSE-12 CHAIN CHECK NEXT_GEN_RENDER_SUCCESSORS_20261222
  assert.ok(Object.isFrozen(NEXT_GEN_RENDER_SUCCESSORS_20261222));
  for (const [path, receipt] of Object.entries(NEXT_GEN_RENDER_SUCCESSORS_20261222)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK NEXT_GEN_RENDER_SUCCESSORS_20261222
  // BEGIN POST-PASSE-12 CHAIN CHECK WEATHER_PLAY_SUCCESSORS_20261223
  assert.ok(Object.isFrozen(WEATHER_PLAY_SUCCESSORS_20261223));
  for (const [path, receipt] of Object.entries(WEATHER_PLAY_SUCCESSORS_20261223)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK WEATHER_PLAY_SUCCESSORS_20261223
  // BEGIN POST-PASSE-12 CHAIN CHECK SAURIA_LANDSCAPE_SUCCESSORS_20261224
  assert.ok(Object.isFrozen(SAURIA_LANDSCAPE_SUCCESSORS_20261224));
  for (const [path, receipt] of Object.entries(SAURIA_LANDSCAPE_SUCCESSORS_20261224)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK SAURIA_LANDSCAPE_SUCCESSORS_20261224
  // BEGIN POST-PASSE-12 CHAIN CHECK ECHO_BASIN_AIR_SUCCESSORS_20261225
  assert.ok(Object.isFrozen(ECHO_BASIN_AIR_SUCCESSORS_20261225));
  for (const [path, receipt] of Object.entries(ECHO_BASIN_AIR_SUCCESSORS_20261225)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK ECHO_BASIN_AIR_SUCCESSORS_20261225
  // BEGIN POST-PASSE-12 CHAIN CHECK WEAPON_FIGURES_SUCCESSORS_20261226
  assert.ok(Object.isFrozen(WEAPON_FIGURES_SUCCESSORS_20261226));
  for (const [path, receipt] of Object.entries(WEAPON_FIGURES_SUCCESSORS_20261226)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK WEAPON_FIGURES_SUCCESSORS_20261226
  // BEGIN POST-PASSE-12 CHAIN CHECK FRANCHISE_FIGURES_SUCCESSORS_20261227
  assert.ok(Object.isFrozen(FRANCHISE_FIGURES_SUCCESSORS_20261227));
  for (const [path, receipt] of Object.entries(FRANCHISE_FIGURES_SUCCESSORS_20261227)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK FRANCHISE_FIGURES_SUCCESSORS_20261227
  // BEGIN POST-PASSE-12 CHAIN CHECK WEAPON_SHAPES_SUCCESSORS_20261228
  assert.ok(Object.isFrozen(WEAPON_SHAPES_SUCCESSORS_20261228));
  for (const [path, receipt] of Object.entries(WEAPON_SHAPES_SUCCESSORS_20261228)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK WEAPON_SHAPES_SUCCESSORS_20261228
  // BEGIN POST-PASSE-12 CHAIN CHECK COSTUME_LOCKER_SUCCESSORS_20261229
  assert.ok(Object.isFrozen(COSTUME_LOCKER_SUCCESSORS_20261229));
  for (const [path, receipt] of Object.entries(COSTUME_LOCKER_SUCCESSORS_20261229)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK COSTUME_LOCKER_SUCCESSORS_20261229
  // BEGIN POST-PASSE-12 CHAIN CHECK BODY_POSTURE_SUCCESSORS_20261230
  assert.ok(Object.isFrozen(BODY_POSTURE_SUCCESSORS_20261230));
  for (const [path, receipt] of Object.entries(BODY_POSTURE_SUCCESSORS_20261230)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK BODY_POSTURE_SUCCESSORS_20261230
  // BEGIN POST-PASSE-12 CHAIN CHECK CIVILIAN_STANCE_SUCCESSORS_20261231
  assert.ok(Object.isFrozen(CIVILIAN_STANCE_SUCCESSORS_20261231));
  for (const [path, receipt] of Object.entries(CIVILIAN_STANCE_SUCCESSORS_20261231)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK CIVILIAN_STANCE_SUCCESSORS_20261231
  // BEGIN POST-PASSE-12 CHAIN CHECK PAINTED_RETURNS_SUCCESSORS_20270101
  assert.ok(Object.isFrozen(PAINTED_RETURNS_SUCCESSORS_20270101));
  for (const [path, receipt] of Object.entries(PAINTED_RETURNS_SUCCESSORS_20270101)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK PAINTED_RETURNS_SUCCESSORS_20270101
  // BEGIN POST-PASSE-12 CHAIN CHECK CONTROL_ARCH_SUCCESSORS_20270102
  assert.ok(Object.isFrozen(CONTROL_ARCH_SUCCESSORS_20270102));
  for (const [path, receipt] of Object.entries(CONTROL_ARCH_SUCCESSORS_20270102)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK CONTROL_ARCH_SUCCESSORS_20270102
  // BEGIN POST-PASSE-12 CHAIN CHECK XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227
  assert.ok(Object.isFrozen(XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227));
  for (const [path, receipt] of Object.entries(XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227
  // BEGIN POST-PASSE-12 CHAIN CHECK XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227
  assert.ok(Object.isFrozen(XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227));
  for (const [path, receipt] of Object.entries(XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227
  // BEGIN POST-PASSE-12 CHAIN CHECK XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228
  assert.ok(Object.isFrozen(XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228));
  for (const [path, receipt] of Object.entries(XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228)) {
    assert.ok(Object.isFrozen(receipt));
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, 'Malformed post-passe-12 receipt: ' + path);
  }
  // END POST-PASSE-12 CHAIN CHECK XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228
  assert.ok(Object.isFrozen(TANTALUS_PASSE12_SUCCESSORS_20261128));
  for (const [path, receipt] of Object.entries(TANTALUS_PASSE12_SUCCESSORS_20261128)) {
    assert.ok(Object.isFrozen(receipt));
    const expected = reviewedAfterTantalusPasse12_20261205(path, receipt.currentSha256);
    assert.equal(reviewedTantalusPasse12Digest20261128(path, receipt.previousSha256), expected);
    assert.equal(sha(readSource(path)), expected, 'Unreviewed Tantalus passe 12 source bytes: ' + path);
  }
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
