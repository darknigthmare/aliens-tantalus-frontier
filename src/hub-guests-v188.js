// V188 — those the campaigns bring aboard live aboard (bible §8.3, §14.10, §15.9 to §18.9). Until now a specialist who
// accepted a berth, or a recruit of the first four, was a line on the briefing table. Each one now stands in the room
// where they work, looks at whoever comes near and answers in a sentence or two. Read from the save, nothing written:
// no service, reward or schedule changes. Rooms and lines are [PROPOSÉ].
import { annexStateV188 } from './annex-campaigns-v188.js';
import { navarreAboardV188 } from './ship-life-v188.js';
import { recruitAboardV188 } from './crew-enlist-v188.js';
import { drawStoryPersonV188 } from './story-people-v188.js';
import { AsphodeleHubAssetLoaderV188, drawAsphodeleActorV188 } from './asphodele-hub-slots-v188.js';

const F = Object.freeze, t = pair => { const [fr, en] = pair.split('|'); return F({ fr, en }); };
const FLOOR = 624, REACH = 62, NEAR = 230;
const passenger = id => save => annexStateV188(save, id).passenger === 'aboard';
const guest = (id, name, deck, roomId, x, aboard, ...lines) => F({ id, name, deck, roomId, x, aboard, lines: F(lines.map(t)) });
export const HUB_GUESTS_V188 = F([
  guest('hana-szabo', 'Dr Hana Szabo', 1, 'medical', 3420, passenger('fever'),
    '« J’ai gardé la liste du Clémence. Cent lits. Je barre les noms quand une famille répond. »|"I kept the Clémence’s list. A hundred beds. I cross out the names when a family answers."',
    '« Okafor compte tout deux fois. Moi aussi. Nous nous entendrons. »|"Okafor counts everything twice. So do I. We’ll get along."',
    '« Un traitement précoce, ce n’est pas une guérison. C’est du temps. Dites-le à vos gens avant de le leur donner. »|"Early treatment isn’t a cure. It’s time. Tell your people that before you give it to them."'),
  guest('marta-oyelaran', 'Marta Oyelaran', 2, 'workshop', 3360, passenger('synth'),
    '« Dix-neuf jours dans une gaine. Je reconnais encore chaque machine au bruit. Votre fraiseuse a un roulement fatigué. »|"Nineteen days in a duct. I can still tell every machine by its sound. Your mill has a tired bearing."',
    '« Je n’ai rien contre les synthétiques. J’ai quelque chose contre ceux qui écrivent leurs mises à jour la nuit. »|"I have nothing against synthetics. I have something against people who write their updates at night."',
    '« Kwan m’a laissé une clé et un café. On m’a accueillie avec moins que ça. »|"Kwan left me a spanner and a coffee. I’ve been welcomed with less."'),
  guest('rask', 'Capitaine Tobiah Rask|Captain Tobiah Rask', 0, 'combat-information', 3500, passenger('bench'),
    '« Je connais leurs horaires, leurs codes et leurs excuses. Je peux vous donner les trois. »|"I know their schedules, their codes and their excuses. I can give you all three."',
    '« Vega ne me parle pas à table. C’est honnête. Je préfère ça aux poignées de main. »|"Vega doesn’t speak to me at meals. That’s honest. I prefer it to handshakes."',
    '« Trente ans de compagnie. La première nuit sans leur badge, j’ai dormi huit heures. »|"Thirty years with the company. First night without their badge, I slept eight hours."'),
  guest('grue', 'Grue', 3, 'sensor-array', 4560, passenger('builders'),
    '« J’avais demandé un hublot du bon côté. Il est du bon côté. »|"I asked for a window on the right side. It is on the right side."',
    '« Une épave, ça se lit comme une lettre. Celle qu’on a trouvée là-bas n’était pas écrite pour nous. »|"A wreck reads like a letter. The one we found out there wasn’t written to us."',
    '« Mes gens tiennent l’anneau sans moi. Ça fait mal de voir que ça marche. »|"My people run the ring without me. It hurts to see it works."'),
  guest('ilse-navarre', 'Dr Ilse Navarre', 1, 'science-lab', 4560, navarreAboardV188,
    '« Trois lignées, trois manières de survivre à la même chose. C’est cette chose-là que je cherche. »|"Three lineages, three ways to survive the same thing. It’s that thing I’m looking for."',
    '« Harlow relit mes carnets et corrige mes marges. Personne n’avait osé. »|"Harlow rereads my notebooks and corrects my margins. Nobody had dared."',
    '« J’ai travaillé sous l’eau pendant des mois. Le silence d’ici, je ne m’y fais pas. »|"I worked underwater for months. I can’t get used to how quiet it is here."'),
  guest('mara-voss', 'Mara Voss « RIVET »', 3, 'reactor', 2200, save => recruitAboardV188(save, 1),
    '« Vos portes sont bonnes. Les joints, moins. Je m’en occupe avant que quelqu’un s’en rende compte. »|"Your doors are good. The seals, less so. I’m seeing to it before somebody notices."',
    '« Chez nous, au chantier, on signait les soudures. Celle-là, je la signe. »|"Back at the yard we signed our welds. I’m signing this one."'),
  guest('nadia-bensaid', 'Nadia Bensaïd « SUTURE »', 0, 'cryo-bay', 4480, save => recruitAboardV188(save, 2),
    '« Deux civières, quatre porteurs, un chemin sans escalier. Je le refais tous les matins. »|"Two stretchers, four bearers, one way without stairs. I walk it every morning."',
    '« Pas de blessé sans extraction. C’est la seule règle que j’ai apportée. »|"No casualty without extraction. It’s the only rule I brought with me."'),
  guest('jonas-reed', 'Jonas Reed « BASTION »', 2, 'armory', 1990, save => recruitAboardV188(save, 3),
    '« Dix ans de sécurité sur des cargos. Le pire, c’était l’ennui. Ici, je ne dirais pas non à une heure d’ennui. »|"Ten years of cargo security. The worst of it was boredom. Here, I wouldn’t say no to an hour of it."',
    '« Mbaye vérifie mon arme après moi. Je vérifie la sienne après. On fait comme si de rien n’était. »|"Mbaye checks my weapon after me. I check hers after that. We both pretend not to notice."'),
  guest('jun-seo', 'Jun Seo « BALISE »', 2, 'vehicle-bay', 4700, save => recruitAboardV188(save, 4),
    '« Une route, c’est ce qui reste quand on a enlevé tous les endroits où l’on meurt. »|"A road is what’s left once you’ve taken away all the places where you die."',
    '« Mercer me laisse conduire en ligne droite. C’est un début. »|"Mercer lets me drive in a straight line. It’s a start."')
]);
const L = language => language === 'en' ? 'en' : 'fr';
export const hubGuestNameV188 = (entry, language) => { const [fr, en = fr] = entry.name.split('|'); return L(language) === 'en' ? en : fr; };
/** Pure: who is aboard now. A broken save shows nobody. */
export const hubGuestsAboardV188 = save => HUB_GUESTS_V188.filter(entry => { try { return Boolean(entry.aboard(save)); } catch { return false; } });
/** What they say, one line per day in turn. */
export function hubGuestLineV188(id, day = 0, language = 'fr') {
  const entry = HUB_GUESTS_V188.find(item => item.id === id); if (!entry) return null;
  return F({ title: hubGuestNameV188(entry, language), text: entry.lines[Math.abs(Math.floor(Number(day) || 0)) % entry.lines.length][L(language)] });
}
export function withHubGuestsV188(Base) {
  if (Base.hubGuestsV188) return Base;
  return class HubGuestsV188 extends Base {
    static hubGuestsV188 = true;
    guestsHereV188() { return this.forgeSessionV141 || !this.player || this.isAnnexActiveV71?.() || this.onboardingActiveV84?.() ? [] : (this.guestsAboardV188 || []).filter(entry => entry.deck === this.state?.deck); }
    guestContactV188() {
      if (!this.running || !this.player?.alive) return null; const middle = this.player.x + this.player.w / 2, room = this.currentRoom?.()?.id;
      const entry = this.guestsHereV188().find(item => item.roomId === room && Math.abs(item.x - middle) <= REACH && Math.abs(this.player.y + this.player.h - FLOOR) < 60);
      return entry ? { action: `guest:${entry.id}`, roomId: entry.roomId } : null;
    }
    interact() { const contact = this.guestContactV188(); if (contact) { this.onAction?.(contact); return; } return super.interact(); }
    statusPrompt() { const id = this.guestContactV188()?.action.slice(6), entry = id && HUB_GUESTS_V188.find(item => item.id === id); return entry ? `E · ${L(globalThis.document?.documentElement?.lang) === 'en' ? 'TALK TO' : 'PARLER À'} ${hubGuestNameV188(entry, globalThis.document?.documentElement?.lang).toUpperCase()}` : super.statusPrompt(); }
    // Drawn with the props of the room, before crew and player, so they pass in front.
    drawInteractionProp(ctx, room) {
      const result = super.drawInteractionProp(ctx, room), here = ctx && room ? this.guestsHereV188().filter(entry => entry.roomId === room.id) : []; if (!here.length) return result;
      const middle = this.player.x + this.player.w / 2, reduced = Boolean(this.reducedMotion);
      for (const entry of here) {
        const facing = Math.abs(middle - entry.x) < NEAR ? middle < entry.x ? -1 : 1 : entry.x % 400 < 200 ? 1 : -1;
        if (entry.id === 'grue') { if (!this.guestLoaderV188) { this.guestLoaderV188 = new AsphodeleHubAssetLoaderV188(); this.guestLoaderV188.preload(['asph-grue']); } drawAsphodeleActorV188(ctx, this.guestLoaderV188, 'asph-grue', entry.x, FLOOR, { facing, still: true }); }
        else drawStoryPersonV188(ctx, entry.id, { x: entry.x, feetY: FLOOR, facing, time: this.animationTime || 0, reduced });
      }
      return result;
    }
  };
}
