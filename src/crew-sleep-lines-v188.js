// V188 — what hypersleep does to the crew, said in the service conversation (bible §13.6, spec 015 T027).
// One remark per member and per span of cumulated sleep; synthetics watched, humans slept. Lines [PROPOSÉ].
import { crewAgeGapV188 } from './voyage-v188.js';
const t = (fr, en) => Object.freeze({ fr, en });
const LINES = Object.freeze({
  human: Object.freeze({
    month: [t('J’ai dormi {days} jours en tout. J’ai encore le goût du caisson dans la bouche.', 'I have slept {days} days in all. I can still taste the pod.'),
      t('{days} jours de sommeil. J’ai reçu un message, il était déjà vieux quand je l’ai ouvert.', '{days} days asleep. I got a message; it was already old when I opened it.'),
      t('On se couche, on se lève, et {days} jours ont filé. On ne s’y fait pas.', 'You lie down, you get up, and {days} days are gone. You never get used to it.')],
    season: [t('{days} jours de caisson. Ma famille compte les saisons, moi je compte les réveils.', '{days} days in the pod. My family counts seasons; I count wake-ups.'),
      t('{days} jours. À la dernière escale, on m’a dit que je n’avais pas changé. Ce n’était pas un compliment.', '{days} days. At the last stop they told me I had not changed. It was not a compliment.'),
      t('J’ai raté une naissance et un enterrement en {days} jours de sommeil. J’ai lu les deux le même matin.', 'I missed a birth and a funeral in {days} days of sleep. I read about both the same morning.')],
    year: [t('Plus d’un an de sommeil. Mes papiers et mon visage ne donnent plus le même âge.', 'More than a year asleep. My papers and my face no longer give the same age.'),
      t('Plus d’un an. Je n’écris plus « à bientôt » dans mes lettres.', 'More than a year. I no longer write "see you soon" in my letters.'),
      t('Au-delà d’un an de caisson, on arrête de demander la date en se levant.', 'Past a year in the pod, you stop asking the date when you get up.')]
  }),
  synthetic: Object.freeze({
    month: [t('J’ai veillé {days} jours pendant votre sommeil. Vos caissons n’ont signalé aucune dérive.', 'I kept watch for {days} days while you slept. Your pods reported no drift.')],
    season: [t('{days} jours de veille. J’ai relu le journal de bord deux fois ; vous y parlez peu de vous.', '{days} days on watch. I read the ship’s log twice; you say little of yourselves in it.')],
    year: [t('Plus d’un an seul avec ARGOS. Je n’ai pas vieilli. J’ai remarqué que vous non plus.', 'More than a year alone with ARGOS. I have not aged. I noticed that you have not either.')]
  })
});
/** The member's remark on the days slept, or null below 30 days. Always the same one for a member within a span. */
export function crewSleepLineV188(save, crewId, { synthetic = false, language = 'fr' } = {}) {
  const gap = crewAgeGapV188(save), list = LINES[synthetic ? 'synthetic' : 'human'][gap.tier];
  if (!list || !crewId) return null;
  const hash = [...String(crewId)].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7);
  return list[hash % list.length][language === 'en' ? 'en' : 'fr'].replaceAll('{days}', String(gap.sleptDays));
}
