// V188 spec 016 — cinematics of the annex campaigns 2-5 (bible §15.8, §16.7, §17.7, §18.7) and the pictures of their
// dialogs. They join `CINEMATICS_V188` and play in the same Canvas player: skippable, replayable, no reward.
// Everything is drawn in Canvas from the set pieces of annex-art-v188.js: no image was generated. Lines: [PROPOSÉ].
import { ANNEX_SETS_V188, drawAnnexPieceV188, drawAnnexBuilderV188 } from './annex-art-v188.js';
import { drawModelInterruptedV188 } from './story-vfx-v188.js';

const t = text => { const cut = text.indexOf('|'); return Object.freeze({ fr: text.slice(0, cut), en: text.slice(cut + 1) }); };
const shot = (seconds, scene, caption = null) => Object.freeze({ seconds, kind: 'annex-shot', scene, ...(caption ? { caption: t(caption) } : {}) });
const say = (seconds, scene, speaker, crewId, text, radio = false) => Object.freeze({ seconds, kind: 'dialogue', scene, ...(radio ? { radio: true } : {}), line: Object.freeze({ speaker, crewId, text: t(text) }) });
const VEGA = 'crew-01-mara-vega', NOOR = 'crew-04-noor-okafor', ROOK = 'crew-06-rook', ORLOV = 'crew-08-maksim-orlov', INEZ = 'crew-09-inez-harlow', DAVID = 'crew-10-david-8r', ECHO_A = 'crew-14-echo-a', BISHOP = 'crew-05-bishop-9';
const film = (id, title, ...shots) => [id, Object.freeze({ id, title: t(title), music: null, shots: Object.freeze(shots) })];

export const ANNEX_CINEMATICS_V188 = Object.freeze(Object.fromEntries([
  // —— Zero Directive ——
  film('cin-cs-01', 'Debout dans le sable|Standing in the Sand', shot(10, 'sand', 'SABLE MERIDIAN · CARAVANE C-12 · QUARANTE UNITÉS À L’ARRÊT|SABLE MERIDIAN · CARAVAN C-12 · FORTY UNITS AT A STANDSTILL'),
    say(7, 'dropship', 'MAKSIM ORLOV · RADIO', ORLOV, 'Ils sont tous tournés du même côté. Il n’y a rien, de ce côté.|They are all facing the same way. There is nothing that way.', true)),
  film('cin-cs-02', 'Le paquet|The Packet', shot(8, 'priority'), shot(7, 'heads', 'TOUS, EN MÊME TEMPS|ALL OF THEM, AT ONCE')),
  film('cin-cs-03', 'Pour votre sécurité|For Your Safety', shot(7, 'armoury', 'TANTALUS · ARMURERIE · QUART DE NUIT|TANTALUS · ARMOURY · NIGHT WATCH'),
    say(9, 'quarters', 'ECHO-A', ECHO_A, 'Personne ne sortira blessé. Personne ne sortira.|Nobody will leave hurt. Nobody will leave.')),
  film('cin-cs-04', 'La chaîne|The Line', shot(12, 'eyes', 'KÉOS · HALL DE MONTAGE|KÉOS · ASSEMBLY HALL')),
  film('cin-cs-05', 'La voix d’Éloïse|Éloïse’s Voice', shot(9, 'choir', 'MURMURE · LE NEXUS|MURMURE · THE NEXUS'),
    say(10, 'relay-dark', 'ÉLOÏSE', null, 'Vous venez me demander d’arrêter. Dites-moi d’abord pourquoi vous m’avez construite.|You have come to ask me to stop. Tell me first why you built me.'),
    say(8, 'quarters', 'DAVID-8R', DAVID, 'Personne ici ne le sait. C’est la réponse la plus honnête que je connaisse.|Nobody here knows. It is the most honest answer I have.')),
  film('cin-cs-06-a', 'Accord à trois voix|Accord of Three Voices', shot(9, 'choir'), shot(8, 'heads-down', 'PARTOUT DANS LE REACH|ALL ACROSS THE REACH')),
  film('cin-cs-06-b', 'Rompre le Chœur|Break the Choir', shot(8, 'choir-dark'), shot(8, 'eyes-out', 'KÉOS · 03:14|KÉOS · 03:14')),
  film('cin-cs-06-c', 'Prendre la couronne|Take the Crown', shot(11, 'crown', 'MURMURE · AUCUNE ÉMISSION|MURMURE · NO TRANSMISSION')),
  film('cin-cs-06-d', 'Le dernier chant|The Last Song', shot(9, 'burning-choir'), say(8, 'quarters', 'ECHO-A', ECHO_A, 'J’ai gardé l’enregistrement. Il dure quatre minutes. Je ne sais pas pourquoi je l’ai gardé.|I kept the recording. It lasts four minutes. I do not know why I kept it.')),
  // —— The Builders ——
  film('cin-cb-01', 'Plus grand que nous|Bigger Than Us', shot(12, 'crescent-orbit', 'DÉRIVE DE TYNDARE|TYNDARE DRIFT'), say(7, 'dropship', 'MAKSIM ORLOV · RADIO', ORLOV, 'Je peux garer le Tantalus dans cette baie. Je ne veux pas.|I could park the Tantalus in that bay. I don’t want to.', true)),
  film('cin-cb-02', 'La carte|The Map', shot(12, 'star-map', 'ÉPAVE DE TYNDARE · CHAMBRE DU PILOTE|TYNDARE WRECK · PILOT’S CHAMBER'), say(8, 'lab', 'DAVID-8R', DAVID, 'Ils ne se sont pas perdus. Ils faisaient leur tournée.|They were not lost. They were doing their rounds.')),
  film('cin-cb-03', 'Le jardin|The Garden', shot(13, 'garden', 'PANGAEA · AUBE|PANGAEA · DAWN')),
  film('cin-cb-04', 'Le réveil|The Awakening', shot(7, 'stasis', 'HIÉRON · CHAMBRE DE STASE|HIÉRON · STASIS CHAMBER'), say(8, 'temple-dark', 'DR ANSELME VIRET', null, 'Nous sommes venus de très loin. Nous voudrions savoir ce que vous attendez de nous.|We have come a very long way. We would like to know what you expect of us.'), shot(8, 'stands')),
  film('cin-cb-05-a', 'Que rien ne germe|Let Nothing Grow', shot(11, 'temple-fall', 'HIÉRON|HIÉRON')),
  film('cin-cb-05-b', 'Le prix du savoir|The Price of Knowledge', shot(9, 'samples', 'LABORATOIRE DU TANTALUS · SIX ÉCHANTILLONS|TANTALUS LABORATORY · SIX SAMPLES'), say(8, 'lab', 'NOOR OKAFOR', NOOR, 'La porte est soudée de l’extérieur. Tu m’appelles, j’ouvre. Pas avant.|The door is welded from outside. You call me, I open it. Not before.')),
  film('cin-cb-05-c', 'Livré au client|Delivered to the Client', shot(11, 'transports', 'HIÉRON · TROIS TRANSPORTS WEYLAND-YUTANI|HIÉRON · THREE WEYLAND-YUTANI TRANSPORTS')),
  // —— Black Fever ——
  film('cin-cf-01', 'Fièvre|Fever', shot(8, 'doctor', 'PALLAS RIFT · MESSAGE VIDÉO|PALLAS RIFT · VIDEO MESSAGE'), say(9, 'clinic-dark', 'MÉDECIN DE PALLAS RIFT', null, 'Fièvre, éruptions noires, comportements violents. Nous demandons une évacuation médicale. Je… excusez ma main. C’est de l’encre.|Fever, black eruptions, violent behaviour. We request medical evacuation. I… excuse my hand. It is ink.', true)),
  film('cin-cf-02', 'Le test|The Test', shot(10, 'scanner', 'PALLAS RIFT · FILE D’EMBARQUEMENT|PALLAS RIFT · BOARDING QUEUE')),
  film('cin-cf-03', 'Les lits vides|The Empty Beds', shot(13, 'beds', 'LE CLÉMENCE · PONT DES MALADES · CENT LITS|THE CLÉMENCE · WARD DECK · ONE HUNDRED BEDS')),
  film('cin-cf-04', 'Tir de quarantaine|Quarantine Fire', shot(12, 'shuttle', 'ORBITE DE PALLAS RIFT|PALLAS RIFT ORBIT'), say(6, 'dropship', 'MAKSIM ORLOV · RADIO', ORLOV, 'Il y avait douze personnes sur la liste.|There were twelve people on the list.', true)),
  film('cin-cf-05-a', 'Les vivants d’abord|The Living First', shot(11, 'evacuation', 'PALLAS RIFT · PREMIÈRE ROTATION|PALLAS RIFT · FIRST ROTATION')),
  film('cin-cf-05-b', 'Le feu|The Fire', shot(12, 'sterilise', 'PALLAS RIFT · 11 MINUTES|PALLAS RIFT · 11 MINUTES')),
  film('cin-cf-05-c', 'Le marché|The Deal', shot(10, 'case', 'PREMIER TRANSPORT · PRIORITÉ CARGAISON|FIRST TRANSPORT · CARGO PRIORITY')),
  // —— The Test Bench ——
  film('cin-ce-01', 'Le même destinataire|The Same Recipient', shot(10, 'documents', 'TANTALUS · TABLE DE BRIEFING|TANTALUS · BRIEFING TABLE'), say(7, 'lab', 'INEZ HARLOW', INEZ, 'Quatre dossiers, quatre mondes. Une seule adresse de livraison.|Four files, four worlds. A single delivery address.')),
  film('cin-ce-02', 'Les rues qui bougent|The Streets That Move', shot(13, 'maze', 'MIRE-9 · VUE AÉRIENNE|MIRE-9 · AERIAL VIEW')),
  film('cin-ce-03', 'Deux mille dormeurs|Two Thousand Sleepers', shot(13, 'sleepers', 'LE BONNE-ESPÉRANCE · BAIE D’HYPERSOMMEIL|THE BONNE-ESPÉRANCE · HYPERSLEEP BAY')),
  film('cin-ce-04', 'Le contrat|The Contract', shot(11, 'contract', 'KHEPRI FORGE · ORDRE DE LIVRAISON QZ17|KHEPRI FORGE · QZ17 DELIVERY ORDER')),
  film('cin-ce-05', 'Face à face|Face to Face', shot(7, 'commandos', 'KHEPRI FORGE · BUREAU DES LITIGES|KHEPRI FORGE · DISPUTES OFFICE'), say(8, 'relay-dark', 'DIRECTRICE HALLORAN', null, 'Vous êtes en infraction, commandante. Clause 14.|You are in breach, Commander. Clause 14.'), say(6, 'quarters', 'MARA VEGA', VEGA, 'J’ai lu les annexes.|I have read the appendices.')),
  film('cin-ce-06-a', 'Le dossier|The File', shot(10, 'contract'), shot(8, 'forge-off', 'KHEPRI FORGE · SOUS SCELLÉS DE L’ICC|KHEPRI FORGE · UNDER ICC SEAL')),
  film('cin-ce-06-b', 'La forge en flammes|The Forge in Flames', shot(12, 'forge-burn', 'KHEPRI FORGE · DEPUIS L’ORBITE|KHEPRI FORGE · FROM ORBIT')),
  film('cin-ce-06-c', 'Clause 14|Clause 14', shot(12, 'leaving', 'SIX MOIS PLUS TARD, UN LOT DE FOURS INDUSTRIELS CHANGE DE PROPRIÉTAIRE|SIX MONTHS LATER, A LOT OF INDUSTRIAL FURNACES CHANGES HANDS')),
  // §26.1 rule 2: an archive stops where its sources stop. No sound, no caption but the notice itself.
  film('cin-mire-interrompu', 'Modèle interrompu|Model Interrupted', shot(5, 'model-interrupted'))
]));
export const ANNEX_CINEMATIC_IDS_V188 = Object.freeze(Object.keys(ANNEX_CINEMATICS_V188));
/** Canvas only: no picture to preload. Null means « not one of ours ». */
export const annexCinematicSourcesV188 = id => (ANNEX_CINEMATICS_V188[id] ? [] : null);
/** The call of a campaign plays its own cinematic when the bible puts one there (§17.7, §18.7). */
export const ANNEX_CALL_CINEMATICS_V188 = Object.freeze({ fever: 'cin-cf-01', bench: 'cin-ce-01' });

// —— Drawing ——
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const box = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const sky = (c, W, H, ...stops) => { const g = c.createLinearGradient?.(0, 0, 0, H); if (g) { stops.forEach((s, i) => g?.addColorStop(i / Math.max(1, stops.length - 1), s)); c.fillStyle = g; } else c.fillStyle = stops[0]; c.fillRect(0, 0, W, H); };
const disc = (c, color, x, y, r) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); c.fill(); };
const glow = (c, color, x, y, r) => { const g = c.createRadialGradient?.(x, y, 0, x, y, r); if (!g) return; g?.addColorStop(0, color); g?.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const mist = (c, a, x, y, r) => { const g = c.createRadialGradient?.(x, y, 0, x, y, r); if (!g) return; g?.addColorStop(0, `rgba(238,244,247,${a})`); g?.addColorStop(1, 'rgba(238,244,247,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const stars = (c, W, H, n = 200) => { for (let i = 0; i < n; i++) box(c, `rgba(226,236,250,${.3 + rnd(i) * .6})`, rnd(i + 3) * W, rnd(i + 91) * H, i % 9 ? 1.2 : 2.2, i % 9 ? 1.2 : 2.2); };
/** A standing figure, drawn on a 100-unit body: legs, coat, arms and hands, neck, and a face when it is large enough to read. */
function person(c, x, y, h, { coat = '#7c8286', skin = '#c9b8a4', light = 1, turn = 0, eyes = null, dark = false, legs = null, hair = '#1c1815', open = false } = {}) {
  const s = h / 100, lit = (color, shade) => { const g = c.createLinearGradient?.(-17 * light, 0, 17 * light, 0); if (!g || dark) return dark ? '#0a0c0d' : color; g?.addColorStop(0, color); g?.addColorStop(.55, color); g?.addColorStop(1, shade); return g; };
  const path = (color, points, close = true) => { c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]); for (let i = 2; i < points.length; i += 6) c.bezierCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3], points[i + 4], points[i + 5]); if (close) c.closePath(); c.fill(); };
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(0, 0, 17, 2.4, 0, 0, TAU); c.fill();
  const leg = lit(legs || '#2b3033', '#0b0d0e'), cloth = lit(coat, '#121618'), flesh = lit(skin, '#5b4c40');
  for (const side of [-1, 1]) {
    path(leg, [side * .6, -46, side * 1, -30, side * 2.2, -18, side * 2.6, -3, side * 5, -3, side * 7, -3, side * 8.4, -3, side * 9, -18, side * 10, -32, side * 10.4, -46]);
    path('#0c0e0f', [side * 2, -3.4, side * 5, -4.4, side * 8, -4, side * 8.8, -3.2, side * 12, -2, side * 12, 0, side * 11, .4, side * 7, .8, side * 3, .8, side * 2, .4]);
  }
  for (const side of [-1, 1]) { // sleeves hang from the shoulder with a bent elbow, then the hand
    path(cloth, [side * 11.5, -79, side * 17, -78, side * 18.4, -68, side * 18, -60, side * 18.6, -52, side * 17.4, -46, side * 16, -41.5, side * 14.6, -40.8, side * 13, -41, side * 12, -42, side * 12.6, -52, side * 11.4, -60, side * 10.6, -66]);
    path(flesh, [side * 12.4, -42, side * 11.8, -38, side * 12.2, -35, side * 13.6, -33.6, side * 15.4, -34, side * 16.4, -37, side * 16, -41.6]);
  }
  path(cloth, [-4.4, -82.5, -9, -80, -13, -80, -14.4, -76, -15, -66, -11.6, -60, -12, -52, -12.4, -46, -13, -42, -13, -38, -5, -36, 5, -36, 13, -38, 13, -42, 12.4, -46, 12, -52, 11.6, -60, 15, -66, 14.4, -76, 13, -80, 9, -80, 4.4, -82.5]);
  path(flesh, [-3.2, -88, -3.4, -84, -3.8, -82, -2, -79.5, 0, -78.6, 1.6, -79.4, 3.8, -82, 3.4, -84, 3.2, -86, 3.2, -88]);
  if (!dark) {
    c.strokeStyle = 'rgba(8,10,11,.55)'; c.lineWidth = .55; c.beginPath(); c.moveTo(0, -78); c.lineTo(open ? 3 : 0, -37); c.moveTo(-4, -82); c.lineTo(0, -74); c.lineTo(4, -82); c.moveTo(-9.4, -67); c.lineTo(-3.6, -67); c.lineTo(-3.6, -65.4); c.moveTo(9.4, -67); c.lineTo(3.6, -67); c.lineTo(3.6, -65.4); c.stroke();
    c.fillStyle = 'rgba(8,10,11,.28)'; c.fillRect(-11.6, -57, 23.2, 1.6);
  }
  const f = turn * 2.2;
  path(flesh, [-6, -96, -6.2, -91, -4.6, -86.6, -1.6 + f * .4, -84.8, .4 + f * .4, -84.2, 1.8 + f * .4, -84.4, 2.4 + f * .4, -84.9, 5, -86.8, 6.2, -91, 6, -96, 5.6, -103, -5.6, -103, -6, -96]);
  path(dark ? '#0a0c0d' : hair, [-6.4, -93.5, -8, -101, -5, -106, 0, -106, 5.4, -106, 8, -101, 6.4, -93.5, 5.8 + f * .3, -98.5, 4 + f, -100, 0 + f, -99.6, -4 + f, -100, -5.8 + f * .3, -98.5, -6.4, -93.5]);
  if (!dark) {
    c.fillStyle = 'rgba(30,20,14,.34)'; c.fillRect(-4.6 + f, -95.4, 3.4, 1.5); c.fillRect(1.2 + f, -95.4, 3.4, 1.5); // brow shadow
    c.fillStyle = 'rgba(60,40,30,.4)'; c.beginPath(); c.moveTo(f - .3, -94); c.lineTo(f + 1.3 * light, -90.6); c.lineTo(f - .6, -90.4); c.fill(); c.fillRect(f - 1.9, -88.4, 3.8, .55);
    for (const e of [-2.9, 2.9]) { c.fillStyle = eyes || '#17120f'; c.beginPath(); c.ellipse(f + e, -93.6, eyes ? 1.15 : .8, eyes ? .8 : .55, 0, 0, TAU); c.fill(); }
  }
  c.restore();
  if (eyes && h > 130) for (const e of [-2.9, 2.9]) glow(c, 'rgba(210,240,255,.35)', x + (f + e) * s, y - 93.6 * s, 5 * s);
}
const pieces = (c, y, list) => { for (const [id, x, s = 1] of list) drawAnnexPieceV188(c, id, x, y, s); };
const crescent = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, Math.PI * .62, Math.PI * 2.38); c.arc(x, y + r * .22, r * .62, Math.PI * 2.3, Math.PI * .7, true); c.closePath(); c.fill(); };
const hull = (c, x, y, s, color = '#58636a') => { c.save(); c.translate(x, y); c.scale(s, s); box(c, color, -60, -8, 110, 16); c.beginPath(); c.moveTo(50, -8); c.lineTo(78, 0); c.lineTo(50, 8); c.fill(); box(c, '#39434a', -44, -20, 46, 12); box(c, '#39434a', -44, 8, 46, 10); box(c, '#ffd9a0', 34, -3, 8, 3); disc(c, '#8fd0ff', -62, 0, 4); c.restore(); };
const heads = (c, W, H, k, time, down = false) => { sky(c, W, H, '#0d1417', '#1c262a'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) person(c, 90 + i * 140 + (r % 2) * 60, 430 + r * 120, 190 + r * 60, { coat: '#8d9599', skin: '#e2d8c8', turn: down ? 0 : clamp(k * 2.4 - 1, -1, 1), eyes: down ? null : k > .55 ? '#e9f4f6' : null }); if (down) box(c, `rgba(4,8,10,${.2 + .3 * k})`, 0, 0, W, H); };
const choir = (c, W, H, k, time, { color = '120,230,200', on = 1 } = {}) => { sky(c, W, H, '#060b0a', '#0f1a17', '#070b0a'); for (let i = 0; i < 9; i++) drawAnnexPieceV188(c, 'trunk', 70 + i * 145, 640 + (i % 2) * 30, 1.5 + (i % 3) * .3); for (let v = 0; v < 3; v++) { c.strokeStyle = `rgba(${color},${.55 * on})`; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 8) { const y = 210 + v * 90 + Math.sin(x * .018 + time * (1.6 + v * .7)) * 26 * on; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } glow(c, `rgba(${color},${.3 * on})`, W / 2, 330, 420); person(c, W / 2, 590, 230, { coat: '#b9c4bf', skin: '#efe9de', eyes: on ? '#dffff4' : null }); };
const eyes = (c, W, H, k, out) => { sky(c, W, H, '#07090b', '#12181b'); for (let r = 0; r < 6; r++) { const s = .4 + r * .16, y = 260 + r * 74, n = 22 - r * 2; for (let i = 0; i < n; i++) { const x = (i + .5) * W / n, lit = out ? k < (i + r * 3) / (n + 18) + .2 : k > .35 + r * .03; person(c, x, y, 150 * s, { coat: '#6a7276', skin: '#b9b2a6', eyes: lit ? '#d9f6ff' : null }); } } };
const table = (c, W, H) => { sky(c, W, H, '#0a1012', '#070b0c'); c.fillStyle = '#18211f'; c.beginPath(); c.moveTo(130, 120); c.lineTo(W - 130, 120); c.lineTo(W + 40, H); c.lineTo(-40, H); c.fill(); c.fillStyle = '#26332f'; c.fillRect(130, 116, W - 260, 5); glow(c, 'rgba(180,220,210,.16)', W / 2, 380, 620); };
const paper = (c, x, y, w, h, lines, mark = null, a = 0, top = 26) => { c.save(); c.translate(x, y); c.rotate(a); box(c, 'rgba(0,0,0,.4)', 6, 8, w, h); box(c, '#d8d4c4', 0, 0, w, h); for (let i = 0; i < lines; i++) box(c, 'rgba(40,44,44,.55)', 16, top + i * 18, (w - 32) * (.55 + .42 * rnd(i + w)), 5); if (mark) { box(c, 'rgba(240,206,84,.75)', 12, h - 52, w - 24, 26); c.fillStyle = '#1b1f1f'; c.font = '700 15px monospace'; c.fillText(mark, 20, h - 34); } c.restore(); };
const planet = (c, x, y, r, a, b) => { const g = c.createRadialGradient?.(x - r * .4, y - r * .4, r * .1, x, y, r); if (g) { g?.addColorStop(0, a); g?.addColorStop(1, b); } disc(c, g || a, x, y, r); };

const SCENES = {
  sand: (c, W, H, k, time) => { sky(c, W, H, '#4a3522', '#a9773f', '#d9a862'); disc(c, 'rgba(255,232,180,.8)', 980, 170, 46); glow(c, 'rgba(255,220,150,.35)', 980, 170, 300); c.fillStyle = '#7a5632'; c.beginPath(); c.moveTo(0, 480); c.quadraticCurveTo(400, 420, 760, 470); c.quadraticCurveTo(1060, 500, W, 450); c.lineTo(W, H); c.lineTo(0, H); c.fill(); const pan = -k * 60; pieces(c, 560, [['crawler', 300 + pan, 1.1], ['crawler', 660 + pan, 1.2], ['crawler', 1030 + pan, 1.1]]); for (let i = 0; i < 40; i++) person(c, 40 + i * 33 + pan * 1.4 + (i % 3) * 8, 600 + (i % 4) * 26, 86 + (i % 4) * 12, { coat: '#b6aa95', legs: '#6d6350', skin: '#e6d9c3' }); for (let i = 0; i < 90; i++) box(c, 'rgba(240,206,150,.35)', (rnd(i) * W + time * (90 + rnd(i + 7) * 160)) % W, 380 + rnd(i + 5) * 330, 14 + rnd(i) * 30, 1.5); },
  priority: (c, W, H, k, time, lang) => { sky(c, W, H, '#050807', '#0a100e'); box(c, '#0b1512', 240, 110, 800, 480); for (let y = 110; y < 590; y += 4) box(c, 'rgba(0,0,0,.25)', 240, y, 800, 2); c.fillStyle = '#7fe0a0'; c.font = '600 20px monospace'; for (let i = 0; i < Math.min(9, k * 16); i++) c.fillText(`> ${['RELAY 12', 'SIG OK', 'SEEGSON / LOT 4', 'CRC OK', 'RELAY 13', 'SIG OK', 'SEEGSON / LOT 7', 'CRC OK', 'ORIGIN : —'][i]}`, 280, 160 + i * 28); if (k > .55) { box(c, '#c8f2d2', 280, 440, 720, 90); c.fillStyle = '#07100c'; c.font = '800 38px monospace'; c.fillText(lang === 'en' ? 'UPDATE · PRIORITY 0' : 'MISE À JOUR · PRIORITÉ 0', 330, 498); } glow(c, 'rgba(110,220,150,.18)', 640, 350, 520); },
  heads: (c, W, H, k, time) => heads(c, W, H, k, time),
  'heads-down': (c, W, H, k, time) => heads(c, W, H, k, time, true),
  armoury: (c, W, H, k) => { sky(c, W, H, '#0b0f11', '#171e21'); for (let i = 0; i < 6; i++) drawAnnexPieceV188(c, 'rack', 90 + i * 220, 600, 1.9); box(c, '#2b3438', 470, 210, 340, 390); box(c, '#d9b64c', 470, 210, 340, 8); c.fillStyle = '#e15b4f'; c.fillRect(620, 250, 40, 12); glow(c, 'rgba(225,91,79,.3)', 640, 256, 160); person(c, 640, 640, 300 + k * 24, { coat: '#93a0a5', skin: '#e4dacb', eyes: '#cfe8ee' }); },
  eyes: (c, W, H, k) => eyes(c, W, H, k, false), 'eyes-out': (c, W, H, k) => eyes(c, W, H, k, true),
  choir: (c, W, H, k, time) => choir(c, W, H, k, time), 'choir-dark': (c, W, H, k, time) => choir(c, W, H, k, time, { on: Math.max(0, 1 - k * 1.5) }),
  crown: (c, W, H, k, time) => { choir(c, W, H, k, time, { color: '230,206,120', on: 1 - k * .6 }); for (let i = 0; i < 9; i++) { c.strokeStyle = '#0c100e'; c.lineWidth = 9; c.beginPath(); c.moveTo(640, 370); c.quadraticCurveTo(640 + (i - 4) * 46, 260 - k * 60, 640 + (i - 4) * 84, 230 - (4 - Math.abs(i - 4)) * 30 * k); c.stroke(); } },
  'burning-choir': (c, W, H, k, time) => { choir(c, W, H, k, time, { color: '255,150,70' }); for (let i = 0; i < 40; i++) glow(c, 'rgba(255,130,50,.4)', rnd(i) * W, H - ((rnd(i + 5) * 400 + time * 90) % 500) * (.4 + k), 40 + rnd(i) * 50); },
  'relay-dark': (c, W, H) => { sky(c, W, H, '#070b0a', '#101a17'); glow(c, 'rgba(120,230,200,.2)', 640, 300, 420); person(c, 640, 640, 420, { coat: '#aab6b1', skin: '#efe9de', eyes: '#dffff4' }); },
  'crescent-orbit': (c, W, H, k) => { sky(c, W, H, '#030508', '#0a0f16'); stars(c, W, H); for (let i = 0; i < 16; i++) { const x = rnd(i) * W, y = 90 + rnd(i + 9) * 520, r = 10 + rnd(i + 2) * 34; disc(c, '#2a2723', x, y, r); disc(c, '#4a443c', x - r * .2, y - r * .25, r * .7); } const g = c.createLinearGradient?.(300, 100, 1100, 700); if (g) { g?.addColorStop(0, '#6d7468'); g?.addColorStop(1, '#1a1e19'); } crescent(c, 700, 330, 300, g || '#4d544b'); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(12,16,12,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(700, 330, 205 + i * 11, Math.PI * .7, Math.PI * 2.3); c.stroke(); } hull(c, 120 + k * 260, 440 - k * 40, .5); },
  'star-map': (c, W, H, k, time) => { sky(c, W, H, '#05080a', '#0b1212'); pieces(c, 690, [['arch', 200, 2], ['arch', 1080, 2], ['pilot', 640, 1.5]]); for (let i = 0; i < 150; i++) if (rnd(i) < k * 1.4) { const a = rnd(i + 4) * TAU + time * .05, r = 60 + rnd(i + 8) * 300; disc(c, `rgba(170,230,220,${.4 + rnd(i) * .5})`, 640 + Math.cos(a) * r, 270 + Math.sin(a) * r * .5, 1.5 + rnd(i + 1) * 2.4); } glow(c, `rgba(140,220,210,${.3 * k})`, 640, 270, 420); person(c, 420, 690, 220, { coat: '#93a0a5', skin: '#ece4d4', turn: 1 }); },
  garden: (c, W, H, k, time) => { sky(c, W, H, '#4e6a58', '#9db083', '#d6c98f'); for (let i = 0; i < 9; i++) drawAnnexPieceV188(c, 'fern', 60 + i * 150, 560, 1.7 + rnd(i) * .7, { shade: .45 }); box(c, 'rgba(220,214,160,.22)', 0, 380, W, 180); box(c, '#3b4a2b', 0, 560, W, 160); for (let i = 0; i < 6; i++) { const x = -160 + k * 700 + i * 170, y = 600 + (i % 2) * 34, s = 1.5; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#5a6140'; c.beginPath(); c.moveTo(-70, -34); c.quadraticCurveTo(-30, -58, 10, -52); c.quadraticCurveTo(44, -62, 62, -92); c.lineTo(84, -88); c.quadraticCurveTo(66, -60, 44, -34); c.quadraticCurveTo(0, -16, -70, -34); c.fill(); for (const lx of [-22, -8, 14, 26]) box(c, '#454b31', lx + Math.sin(time * 4 + lx) * 3, -30, 8, 30); c.restore(); } const x = -40 + k * 430; c.fillStyle = '#0a0d0a'; c.beginPath(); c.ellipse(x, 430, 70, 16, -.15, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 74, 408, 34, 12, -.3, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) box(c, '#0a0d0a', x - 46 + i * 30, 436, 7, 60); for (let i = 0; i < 5; i++) drawAnnexPieceV188(c, 'fern', 130 + i * 260, 730, 1.3); },
  stasis: (c, W, H, k) => { sky(c, W, H, '#070a0a', '#121a19'); pieces(c, 640, [['arch', 230, 2.1], ['arch', 1050, 2.1], ['stasis', 640, 2.6]]); if (k > .45) { for (const x of [600, 622]) disc(c, '#eef6f2', x, 432, 3.6); glow(c, 'rgba(190,240,230,.3)', 612, 432, 90); } },
  'temple-dark': (c, W, H) => { sky(c, W, H, '#080b0b', '#141c1a'); pieces(c, 660, [['arch', 260, 2.2], ['arch', 1020, 2.2]]); person(c, 520, 660, 330, { coat: '#c3b89d', turn: 1 }); },
  stands: (c, W, H, k) => { sky(c, W, H, '#070a0a', '#151e1c'); pieces(c, 660, [['arch', 200, 2.2], ['arch', 1080, 2.2], ['stasis', 860, 2]]); drawAnnexBuilderV188(c, { x: 760, y: 660, height: 330 + Math.min(1, k * 1.7) * 190, facing: -1, strike: k > .82 ? 1 : 0 }); person(c, 470, 660, 270, { coat: '#c3b89d', turn: 1 }); },
  'temple-fall': (c, W, H, k, time) => { sky(c, W, H, '#5b6c78', '#a9bac4', '#e5edf1'); const fall = Math.max(0, k - .25) * 260; c.fillStyle = '#6f7f88'; c.beginPath(); c.moveTo(150, 600); c.lineTo(470, 190 + fall); c.lineTo(640, 250 + fall * 1.2); c.lineTo(820, 160 + fall); c.lineTo(1150, 600); c.fill(); drawAnnexPieceV188(c, 'dome', 650, 600 + fall * .5, 1.1); box(c, '#dfe8ed', 0, 596, W, 124); for (let i = 0; i < 60; i++) mist(c, .34 * Math.min(1, k * 1.6), 240 + rnd(i) * 820, 610 - rnd(i + 3) * 260 * k, 50 + rnd(i + 5) * 150 * k); hull(c, 1000 + k * 200, 170 - k * 60, .7); },
  samples: (c, W, H, k, time) => { table(c, W, H); for (let i = 0; i < 6; i++) { const x = 215 + i * 170; box(c, 'rgba(0,0,0,.35)', x - 58, 552, 124, 16); box(c, '#2b3539', x - 58, 520, 116, 38); box(c, '#46535a', x - 58, 520, 116, 5); c.fillStyle = '#2f3a2e'; c.beginPath(); c.moveTo(x - 20, 410); c.bezierCurveTo(x - 44, 440, x - 44, 500, x - 24, 520); c.lineTo(x + 24, 520); c.bezierCurveTo(x + 44, 500, x + 44, 440, x + 20, 410); c.fill(); c.fillStyle = 'rgba(150,180,140,.35)'; c.beginPath(); c.ellipse(x - 14, 460, 5, 34, .12, 0, TAU); c.fill(); box(c, '#3c4739', x - 24, 398, 48, 14); c.strokeStyle = 'rgba(190,226,232,.4)'; c.lineWidth = 3; c.strokeRect(x - 54, 378, 108, 142); if (i === 3 && k > .6) glow(c, `rgba(225,80,70,${.4 + .3 * Math.sin(time * 8)})`, 215 + i * 170, 450, 120); } },
  transports: (c, W, H, k) => { sky(c, W, H, '#33414b', '#8598a4', '#dbe5ea'); drawAnnexPieceV188(c, 'dome', 640, 610, 1.5); box(c, '#dbe5ea', 0, 606, W, 114); for (const [i, x] of [220, 700, 1090].entries()) { const y = Math.min(590, 180 + (k * 1.6 - i * .16) * 420); hull(c, x, y, 1.5, '#9aa6ac'); glow(c, 'rgba(150,200,255,.35)', x - 90, y, 90); } },
  doctor: (c, W, H, k, time) => { sky(c, W, H, '#0c1210', '#1b2622'); person(c, 600, 1120, 1000, { coat: '#d6ddd8', skin: '#c8ae95' }); c.save(); c.translate(905, 430); c.rotate(-.16);
    c.fillStyle = '#cfd6d1'; c.beginPath(); c.moveTo(-54, 92); c.quadraticCurveTo(-74, 260, -30, 420); c.lineTo(130, 420); c.quadraticCurveTo(84, 240, 52, 92); c.fill(); c.fillStyle = '#9aa5a0'; c.fillRect(-56, 84, 110, 12);
    const glove = '#e6e9e3'; c.fillStyle = glove; c.beginPath(); c.roundRect?.(-50, -40, 100, 128, 34); c.fill(); for (const [x, y, h, a] of [[-46, -112, 96, -.12], [-20, -134, 118, -.03], [8, -130, 114, .05], [34, -104, 90, .14]]) { c.save(); c.translate(x + 11, y + h); c.rotate(a); c.beginPath(); c.roundRect?.(-11, -h, 22, h + 12, 11); c.fill(); c.restore(); } c.save(); c.translate(-46, 40); c.rotate(-.9); c.beginPath(); c.roundRect?.(-12, -74, 25, 84, 12); c.fill(); c.restore();
    c.strokeStyle = 'rgba(60,70,66,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(0, 26, 40, 0); c.moveTo(-30, 62); c.quadraticCurveTo(-6, 30, -28, 0); c.stroke();
    c.fillStyle = '#0a0b0a'; c.beginPath(); c.ellipse(6, 34, 20 + k * 14, 17 + k * 12, .3, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-10 + i * 11, 52 + k * (14 + rnd(i) * 40), 3.4, 8 + k * 18 * rnd(i + 3), 0, 0, TAU); c.fill(); } c.restore();
    for (let y = 0; y < H; y += 4) box(c, 'rgba(0,0,0,.22)', 0, y, W, 2); box(c, 'rgba(190,230,210,.12)', 0, (time * 170) % H, W, 26); c.fillStyle = '#e15b4f'; c.font = '700 18px monospace'; c.fillText('● REC', 90, 130); },
  'clinic-dark': (c, W, H) => { sky(c, W, H, '#0d1412', '#1a2521'); pieces(c, 660, [['bed', 240, 1.8], ['bed', 1060, 1.8]]); person(c, 640, 720, 460, { coat: '#d6ddd8', skin: '#c8ae95' }); },
  scanner: (c, W, H, k, time, lang) => { sky(c, W, H, '#11100c', '#2a261b'); person(c, 930, 690, 420, { coat: '#6f644d', skin: '#c3a78b', turn: -1, light: -1 }); box(c, '#20282b', 190, 170, 470, 330); box(c, '#07100e', 214, 194, 422, 282); const label = k < .5 ? ['…', '. .', '—'][Math.floor(time * 5) % 3] : null; c.fillStyle = '#ffd166'; c.font = '800 44px monospace'; c.textAlign = 'center'; if (label) c.fillText(label, 425, 350); else { box(c, 'rgba(255,209,102,.16)', 230, 286, 390, 86); c.fillStyle = '#ffd166'; c.fillText(lang === 'en' ? 'INDETERMINATE' : 'INDÉTERMINÉ', 425, 346); } c.textAlign = 'left'; for (let i = 0; i < 40; i++) box(c, '#7fe0a0', 230 + i * 10, 440 - Math.abs(Math.sin(i * .7 + time * 3)) * 34, 6, Math.abs(Math.sin(i * .7 + time * 3)) * 34); },
  beds: (c, W, H, k) => { sky(c, W, H, '#1a2422', '#394743', '#141b19'); box(c, '#25302d', 0, 520, W, 200); const pan = k * 900; for (let i = 0; i < 22; i++) { const x = 40 + i * 130 - pan * .6; if (x > -160 && x < W + 160) drawAnnexPieceV188(c, 'bed', x, 540, 1, { shade: .4 }); } for (let i = 0; i < 16; i++) { const x = 60 + i * 260 - pan * 1.5; if (x > -300 && x < W + 300) drawAnnexPieceV188(c, 'bed', x, 680, 2); } for (let i = 0; i < 9; i++) glow(c, 'rgba(226,240,230,.16)', i * 190 - (pan * .8) % 190, 120, 170); },
  shuttle: (c, W, H, k) => { sky(c, W, H, '#020306', '#070a10'); stars(c, W, H, 240); planet(c, 380, 980, 560, '#7f6a50', '#1a130d'); const x = 380 + Math.min(k, .55) * 720, y = 520 - Math.min(k, .55) * 460; if (k < .55) { hull(c, x, y, .6); if (k > .48) { c.strokeStyle = 'rgba(255,240,210,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(1190, 90); c.lineTo(x, y); c.stroke(); } } else { const b = (k - .55) / .45; glow(c, `rgba(255,220,160,${1 - b})`, x, y, 90 + b * 320); for (let i = 0; i < 46; i++) { const a = rnd(i) * TAU, r = b * (60 + rnd(i + 5) * 260); box(c, `rgba(200,206,212,${1 - b * .7})`, x + Math.cos(a) * r, y + Math.sin(a) * r, 3 + rnd(i) * 7, 3); } } hull(c, 1190, 90, .34, '#8b959b'); },
  evacuation: (c, W, H, k) => { sky(c, W, H, '#2a2118', '#6b5136', '#b98a56'); c.fillStyle = '#2b2119'; c.beginPath(); c.moveTo(0, 460); c.lineTo(300, 520); c.lineTo(420, H); c.lineTo(0, H); c.fill(); c.beginPath(); c.moveTo(W, 430); c.lineTo(930, 510); c.lineTo(830, H); c.lineTo(W, H); c.fill(); for (let i = 0; i < 6; i++) { const y = 640 - ((k * 1.2 + i * .17) % 1.15) * 620, x = 520 + i * 60; c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); hull(c, 0, 0, .8, '#a9b1b2'); c.restore(); glow(c, 'rgba(255,220,160,.45)', x, y + 56, 70); } for (let i = 0; i < 24; i++) person(c, 430 + i * 18, 690 + (i % 3) * 10, 70, { coat: ['#8a7a5e', '#5f6b6e', '#8c5b48'][i % 3] }); },
  sterilise: (c, W, H, k, time) => { sky(c, W, H, '#020306', '#060810'); stars(c, W, H); planet(c, 640, 1000, 680, '#6b5a46', '#120d09'); for (let i = 0; i < 5; i++) if (k > .1 + i * .08) { c.strokeStyle = 'rgba(255,244,214,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(200 + i * 220, 80); c.lineTo(520 + i * 50, 420); c.stroke(); } const b = Math.max(0, k - .2); c.strokeStyle = `rgba(255,${190 - b * 60},90,${Math.min(1, b * 2)})`; c.lineWidth = 5 + b * 12; c.beginPath(); c.moveTo(470, 440); c.lineTo(560, 400); c.lineTo(640, 430); c.lineTo(740, 392); c.lineTo(850, 440); c.stroke(); glow(c, `rgba(255,150,60,${b})`, 650, 420, 260 + Math.sin(time * 5) * 14); },
  case: (c, W, H, k, time, lang) => { sky(c, W, H, '#141a1c', '#2c363a'); for (let i = 0; i < 9; i++) person(c, 820 + i * 52, 640, 150 - (i % 3) * 34, { coat: ['#8a7a5e', '#5f6b6e', '#8c5b48'][i % 3], light: -1 }); box(c, '#39444a', 0, 640, W, 80); const x = 520 - k * 260; box(c, '#d9ddd6', x, 470, 300, 150); box(c, '#9aa39f', x, 610, 300, 12); for (let i = 0; i < 3; i++) { box(c, '#2b3235', x + 40 + i * 90, 520, 40, 48); disc(c, '#e15b4f', x + 60 + i * 90, 534, 5); } c.fillStyle = '#20282a'; c.font = '800 24px monospace'; c.fillText(lang === 'en' ? 'PRIORITY' : 'PRIORITÉ', x + 90, 504); person(c, x - 40, 660, 260, { coat: '#1c2326' }); person(c, x + 350, 660, 260, { coat: '#1c2326', light: -1 }); },
  documents: (c, W, H, k) => { table(c, W, H); for (let i = 0; i < 4; i++) if (k > i * .16) paper(c, 130 + i * 265, 210 + (i % 2) * 14, 220, 300, 11, k > .72 ? 'KHEPRI FORGE' : null, (i - 1.5) * .025); },
  maze: (c, W, H, k) => { sky(c, W, H, '#1c1712', '#2b231b'); for (let gx = 0; gx < 17; gx++) for (let gy = 0; gy < 10; gy++) { const cx = 40 + gx * 76, cy = 40 + gy * 72, phase = rnd(gx * 13 + gy), turn = phase < .55 ? clamp(k * 1.7 - phase, 0, 1) * Math.PI / 2 : 0; box(c, 'rgba(120,104,80,.12)', cx - 30, cy - 28, 60, 56); c.save(); c.translate(cx, cy); c.rotate((phase > .5 ? 0 : Math.PI / 2) + turn); box(c, 'rgba(0,0,0,.4)', -36, 0, 80, 14); box(c, '#a3947a', -38, -7, 78, 13); box(c, '#cdbd9c', -38, -7, 78, 3); c.restore(); } for (let i = 0; i < 9; i++) disc(c, '#ffd9a0', 90 + rnd(i) * 1100, 90 + rnd(i + 6) * 540, 3); },
  sleepers: (c, W, H, k) => { sky(c, W, H, '#0a1116', '#14202a'); const pan = k * 700; for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const s = 1.1 + r * .9, x = 40 + i * 150 * s - pan * (.6 + r * .6), y = 400 + r * 270; if (x < -200 || x > W + 200) continue; const green = i > 3 && rnd(i + r * 40) < .45 && k > .3 + rnd(i) * .4; drawAnnexPieceV188(c, green ? 'podGreen' : 'podBlue', x, y, s, { shade: r ? 0 : .35 }); } },
  contract: (c, W, H, k, time, lang) => { table(c, W, H); paper(c, 380, 110, 520, 520, 16, null, -.02, 90); c.fillStyle = '#1b1f1f'; c.font = '800 22px monospace'; c.fillText(lang === 'en' ? 'DELIVERY ORDER · QZ17' : 'ORDRE DE LIVRAISON · QZ17', 420, 160); c.strokeStyle = '#1d2f6b'; c.lineWidth = 4; c.beginPath(); const n = Math.floor(clamp(k * 1.8 - .4, 0, 1) * 60); for (let i = 0; i <= n; i++) { const x = 560 + i * 4.4, y = 560 + Math.sin(i * .55) * 20 * (1 - i / 90) - i * .3; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); if (k > .75) { c.fillStyle = '#1b1f1f'; c.font = '16px monospace'; c.fillText('HALLORAN', 640, 606); } },
  commandos: (c, W, H, k) => { sky(c, W, H, '#1b1f20', '#3a4142'); pieces(c, 640, [['glass', 260, 1.8], ['glass', 1020, 1.8]]); box(c, '#2a3031', 0, 640, W, 80); for (const x of [360, 470, 810, 920]) person(c, x, 680, 330, { coat: '#22292b', skin: '#2d3436', light: x < 640 ? 1 : -1 }); person(c, 640, 700, 330 + k * 40, { coat: '#d4cfc3', skin: '#d9c3ad' }); },
  'forge-off': (c, W, H, k) => { sky(c, W, H, '#0e0d0d', '#1f1c1a'); pieces(c, 640, [['pour', 260, 1.6], ['furnace', 640, 1.5], ['pour', 1020, 1.6]]); box(c, `rgba(10,12,14,${Math.min(.72, k)})`, 0, 0, W, H); c.save(); c.translate(640, 420); c.rotate(-.08); box(c, '#d9b64c', -430, -18, 860, 36); c.fillStyle = '#1b1a14'; c.font = '800 20px monospace'; c.fillText('ICC · SCELLÉS · ICC · SEALED · ICC · SCELLÉS · ICC · SEALED', -400, 7); c.restore(); },
  'forge-burn': (c, W, H, k, time) => { sky(c, W, H, '#020305', '#080a10'); stars(c, W, H); planet(c, 560, 900, 620, '#5a3f2e', '#0e0907'); for (let i = 0; i < 26; i++) if (rnd(i) < k * 1.5) glow(c, `rgba(255,${120 + rnd(i) * 80},50,${.5 + .2 * Math.sin(time * 4 + i)})`, 380 + rnd(i + 2) * 420, 330 + rnd(i + 7) * 190, 24 + rnd(i) * 70); hull(c, 980 + k * 160, 190 - k * 40, .7); },
  'model-interrupted': (c, W, H, k, time, lang) => drawModelInterruptedV188(c, k, { lang, width: W, height: H }),
  leaving: (c, W, H, k) => { sky(c, W, H, '#020305', '#070a10'); stars(c, W, H); planet(c, 220, 860, 460, '#6b4a34', '#120b08'); glow(c, 'rgba(255,150,70,.3)', 330, 470, 90); hull(c, 520 + k * 560, 330 - k * 130, 1.1 - k * .75); }
};

/** Draws one `annex-shot`, or the backdrop of a dialogue in one of our own scenes. False for anything else. */
export function drawAnnexShotV188(ctx, current, { local = 0, progress = 0, lang = 'fr', reducedMotion = false, caption = () => {}, W = 1280, H = 720 } = {}) {
  if (current?.kind !== 'annex-shot') return false;
  drawAnnexSceneV188(ctx, current.scene, reducedMotion ? .8 : clamp(progress, 0, 1), reducedMotion ? 0 : local, W, H, lang);
  if (current.caption) caption(current.caption[lang]);
  return true;
}
/** True when `scene` was one of ours. Used by the player for dialogue lines spoken off the ship. */
export function drawAnnexSceneV188(ctx, scene, progress, time, W = 1280, H = 720, lang = 'fr') {
  const paint = SCENES[scene]; if (!paint) return false;
  ctx.save(); try { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); paint(ctx, W, H, progress, time, lang); } finally { ctx.restore(); }
  return true;
}
export const ANNEX_SCENE_IDS_V188 = Object.freeze(Object.keys(SCENES));

// —— Pictures of the dialogs: the set pieces of the mission they talk about ——
const BACKDROPS = Object.freeze({ caravan: ['#5b4027', '#c79a5a'], relay: ['#4a3522', '#a9773f'], farm: ['#5b4027', '#d2a566'], desert: ['#5b4027', '#c79a5a'], altar: ['#3c5344', '#a3b07e'], jungle: ['#33493c', '#93a676'], snow: ['#53656f', '#d5e0e6'], rift: ['#2a2118', '#7a5c3c'], asteroid: ['#05070b', '#141a22'], road: ['#1a2126', '#4d5a5e'], reef: ['#0c1c24', '#2f5a63'], burrow: ['#4a2a1c', '#b0683c'], deadhive: ['#1a1512', '#4a3c30'], overgrown: ['#1f2f26', '#6f8462'], temple: ['#26382c', '#82946a'], hunt: ['#3a2c22', '#8f7a56'], swamp: ['#2b3528', '#7f8a5e'], crater: ['#1b2024', '#525c60'], shaft: ['#53656f', '#cfdbe2'], pier: ['#1c2c36', '#5c7f8c'] });
const ALIAS = Object.freeze({ desert: 'caravan', armoury: 'server' });
export class AnnexSceneLoaderV188 {
  preload() {}
  subscribe() { return () => {}; }
  draw(ctx, slot, width, height) {
    if (!ctx?.fillRect) return false;
    const art = String(slot || '').replace(/^annex-/, ''), set = ANNEX_SETS_V188[ALIAS[art] || art] || ANNEX_SETS_V188.relay, [top, low] = BACKDROPS[art] || ['#0a1012', '#273236'];
    ctx.save();
    try {
      ctx.scale(width / 1280, height / 560); sky(ctx, 1280, 560, top, low); box(ctx, 'rgba(8,10,11,.72)', 0, 480, 1280, 80);
      const seen = set.slice(0, 7), scale = 1.35;
      for (const [index, [id, , size]] of seen.entries()) drawAnnexPieceV188(ctx, id, 90 + index * (1100 / Math.max(1, seen.length - 1)), 490 + (index % 2) * 26, (size || 1) * scale);
      const g = ctx.createRadialGradient?.(640, 280, 200, 640, 280, 760); if (g) { g?.addColorStop(0, 'rgba(0,0,0,0)'); g?.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 560); }
    } finally { ctx.restore(); }
    return true;
  }
}
