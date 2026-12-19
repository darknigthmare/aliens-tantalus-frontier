"""Twenty-six original cues from the Tantalus Frontier score (§48 to §50).

No external sound bank. The synth voices, harmonies, articulations, humanisation
and changes of register are generated locally from this score. NumPy, SciPy,
Python 3 and an FFmpeg build with libopus are required.
Example: python3 scripts/compose-music-pass12.py --out /tmp/score --track 6
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import runpy

import numpy as np

bank = runpy.run_path(str(Path(__file__).with_name('compose-music-pass10.py')))
RATE, TAU, RELAY = bank['RATE'], bank['TAU'], bank['RELAY']
hz, env, filtered, norm = (bank[k] for k in ['hz', 'env', 'filtered', 'norm'])
# Scene, seconds, quarter notes per minute (free if absent), loop and LUFS target.
SCORE = dict(enumerate([
    ('mission', 180, 65, True, -26), ('inquiry', 150, 70, True, -25.8),
    ('contact', 150, 130, True, -24.8), ('convoy', 150, 140, True, -24.8),
    ('colony', 180, 75, True, -25.6), ('siege', 180, 110, True, -24.9),
    ('asphodel', 180, None, True, -26.4), ('cassius', 120, 90, True, -25.7),
    ('orbital', 180, 70, True, -25.5), ('depot', 180, 120, False, -24.8),
    ('relay', 150, 60, False, -25.8), ('freight', 120, 55, False, -26),
    ('survivors', 120, 60, False, -26), ('deep', 180, 60, True, -26),
    ('queens', 180, 135, True, -24.8), ('synthetics', 180, 100, True, -25.4),
    ('choir', 180, 90, False, -25.5), ('builders', 180, None, True, -26.2),
    ('sleeper', 180, 110, False, -24.8), ('fever', 180, 75, True, -26),
    ('company', 180, 95, True, -25.8), ('titan', 180, 145, False, -24.7),
    ('archives', 180, 70, True, -25.9), ('legacy', 180, 60, True, -26),
    ('hearing', 150, 72, False, -26), ('reserve', 180, 85, True, -25.9)
], 6))

# Each profile shapes the overtone series, rise, fall, exponential decay,
# tape drift, upper partial inharmonicity and reflected/direct balance.
VOICES = {
    'piano': ((1, .65, .29, .21, .095, .052, .035, .029), .005, .42, .84, .0004, .000085, .54),
    'guitar': ((1, .52, .33, .08, .21, .11, .04, .13, .06), .006, .25, 1.66, .0016, .000031, .38),
    'mallet': ((1, .055, .011, .43, .029, .02, .015, .01, .09), .005, .23, 3.2, .0001, .000012, .48),
    'vibes': ((1, .04, .017, .27, .03, .021, .008, .005, .1), .009, .66, .81, .0001, .000061, .82),
    'musicbox': ((1, .16, .33, .1, .15, .09, .03, .09), .003, .56, 2.1, .003, .000365, .83),
    'arp': ((1, .41, .162, .09, .052), .012, .133, 4, .0003, 0, .42),
    'tape': ((1, .47, .17, .14, .22, .07), .12, .33, .13, .0047, 0, .64),
    'pad': ((1, .28, .084, .082, .037), 1.7, 2.3, 0, .0021, 0, .64),
    'flute': ((1, .25, .077, .029, .026), .18, .42, .012, .0028, 0, .84),
    'oboe': ((.47, .71, .64, .41, .27, .3, .11, .08), .092, .29, .028, .0038, 0, .53),
    'cello': ((1, .58, .27, .28, .21, .08, .17, .135, .08, .062, .061), .19, .34, .015, .0044, 0, .56),
    'spiccato': ((1, .44, .352, .24, .11, .12, .14, .054, .039), .027, .15, 2.6, .0034, 0, .35),
    'brass': ((.38, .58, .64, .46, .37, .22, .12, .07, .04), .072, .29, 1.36, .0026, 0, .6),
    'vowel': ((1, .36, .27, .24, .2, .18, .13, .095, .11, .04), .73, 1.29, .008, .0037, 0, .91),
    'organ': ((1, .48, .14, .39, .16, .15, .02, .17), .93, 1.81, 0, .00016, 0, .93),
    'ping': ((1, .044), .014, .16, 3.15, .0001, 0, .66),
}


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float32) / RATE


class Band(bank['Orchestra']):
    def __init__(self, number):
        self.number = number
        self.name, seconds, tempo, self.loop, self.target = SCORE[number]
        self.beat = 60 / tempo if tempo else 1
        # Pad a non-looping cue on both sides. Its final held chord and
        # eight-second decay must never wrap onto the first phrase.
        super().__init__(seconds if self.loop else seconds + 20, 13000 + number)
        self.cache = {}
        self.parts = {}

    def mix(self, start, x, gain, pan=0, wet=.38):
        super().mix(start if self.loop else start + 10, x, gain, pan, wet)

    def oscillator(self, voice, note, beats, bend=0):
        key = (voice, note, round(beats, 3), bend)
        if key in self.cache:
            return self.cache[key]
        partials, rise, fall, decay, drift, stretch, _ = VOICES[voice]
        t = clock(self.beat * beats)
        dur = len(t) / RATE
        seed = self.random.uniform(.3, 5.8)
        f = hz(note)
        # A breath or bow takes time to centre on the pitch. A sweep in
        # semitones is integrated before applying the harmonic spectrum.
        a = TAU * f * (t + .00051 * np.exp(-23 * t))
        if bend:
            a += TAU * f * (2**(bend / 12) - 1) * t**2 / (2 * dur)
        a += f * drift * (.248 * np.sin(t * 27.2 + seed) +
                          .61 * np.sin(t * 6.4 + seed) + .71 * np.sin(t * 2.1))
        x = np.zeros_like(t)
        for i, weight in enumerate(partials, 1):
            if i * f > 15000:
                break
            if voice == 'vowel':
                formants = (.18 + 1.3 * math.exp(-((f * i - 690) / 215)**2)
                            + .83 * math.exp(-((f * i - 1100) / 274)**2))
                weight *= formants
            p = i * a * (1 + stretch * i * i) + i**1.29
            y = np.sin(p)
            if voice in ('vowel', 'cello', 'tape', 'pad', 'piano', 'organ', 'vibes'):
                y += .5 * np.sin(p * 1.00168 + seed)
                if voice in ('pad', 'vowel'):
                    y += .52 * np.sin(p * .99772 - seed)
            if decay and i > 1:
                y *= np.exp(-t * i * decay * .154)
            x += weight * y
        if voice in ('cello', 'flute', 'guitar', 'oboe', 'spiccato', 'piano'):
            noise = self.random.standard_normal(len(t), dtype=np.float32)
            x += (.047 if voice == 'flute' else .012) * norm(filtered(noise, (880, 3900), 'bandpass')) * (.36 + 5 * np.exp(-32 * t))
        if voice == 'vibes':
            x *= .8 + .2 * np.cos(t * 25)
        if voice == 'flute':
            x *= .91 + .09 * np.sin(t * 11.4)
        x = norm(x) * env(t, min(rise, dur * .35), min(fall, dur * .46))
        if decay:
            x *= np.exp(-decay * t)
        if dur < 2.5 and len(self.cache) < 220:
            self.cache[key] = x
        return x

    def note(self, at, voice, pitch, length, gain, pan=0, bend=0, delay=0):
        self.parts[voice] = self.parts.get(voice, 0) + 1
        if voice in ('bass', 'horn', 'bow', 'air'):
            duration = max(.32, round(length * self.beat, 2))
            self.cloud(at * self.beat, pitch, duration, gain, pan, voice, duration * (.3 if length >= 3 else .16))
        else:
            y = self.oscillator(voice, pitch, length, bend)
            self.mix(at * self.beat, y, gain, pan, VOICES[voice][-1])
            if delay:
                for i in [1, 2]:
                    self.mix((at + i * delay) * self.beat, y, gain * .32**i, pan * (-1)**i, .89)

    def tune(self, at, voice, events, gain, pan, transpose=0, speed=1, delay=0):
        for pos, note, length, *velocity in events:
            self.note(at + pos * speed, voice, note + transpose, length * speed,
                      gain * (velocity[0] if velocity else 1), pan, delay=delay)

    def chord(self, at, voice, notes, length, gain, spread=.5):
        for i, pitch in enumerate(notes):
            self.note(at + i * .029, voice, pitch, length, gain / (1 + i * .23),
                      -spread + 2 * spread * i / max(1, len(notes) - 1))

    def hits(self, at, sound, pattern, gain, pan=0, slip=.009):
        for i, pos in enumerate(pattern):
            pos, velocity = pos if isinstance(pos, tuple) else (pos, 1)
            self.parts[sound] = self.parts.get(sound, 0) + 1
            key = (sound, (i + int(at)) % 4)
            if key not in self.cache:
                t = clock({'boom': 2.7, 'drum': 1.34, 'snare': .42, 'clang': 2.81,
                           'click': .18, 'rattle': .36, 'hiss': .74, 'pulse': .74}[sound])
                noise = self.random.standard_normal(len(t), dtype=np.float32)
                if sound == 'clang':
                    x = sum(np.sin(TAU * t * f) * np.exp(-(.98 + f / 1690) * t) / (1 + f / 1320)
                            for f in (363, 522, 789, 1204, 1623, 2561, 4371, 5359))
                    x += .27 * noise * np.exp(-77 * t)
                elif sound in ('click', 'rattle', 'snare', 'hiss'):
                    clicks = {'click': (1966, 33), 'rattle': (3169, 11), 'snare': (155, 14), 'hiss': (2780, 4)}
                    f, decay = clicks[sound]
                    x = norm(filtered(noise, (1290, 7200), 'bandpass')) * .47
                    if sound != 'hiss':
                        x += .63 * np.sin(TAU * f * t) * np.exp(-t * 11)
                    if sound == 'rattle':
                        x *= (.54 + .46 * np.cos(98 * t))**3
                    x *= np.exp(-t * decay)
                else:
                    f = dict(boom=39, drum=87, pulse=53)[sound] + key[1] * .49
                    p = TAU * (f * t - 2.95 * np.exp(-24 * t))
                    x = np.sin(p) + .32 * np.cos(1.54 * p) * np.exp(-t * 5)
                    x += .12 * norm(filtered(noise, 470)) * np.exp(-18 * t)
                    x *= np.exp(-t * dict(boom=2.23, drum=6.12, pulse=8.07)[sound])
                self.cache[key] = x * env(t, .002 if sound != 'hiss' else .11, .09)
            self.mix((at + pos) * self.beat + self.random.uniform(-slip, slip),
                     self.cache[key], gain * velocity, pan, .45)

    def air(self, at, length, band, gain, pan):
        t = clock(length * self.beat)
        noise = self.random.standard_normal(len(t), dtype=np.float32)
        y = norm(filtered(noise, band, 'bandpass'))
        y *= (.81 + .19 * np.sin(.97 * t)) * env(t, length * self.beat * .29, length * self.beat * .44)
        self.mix(at * self.beat, y, gain, pan, .31)
        self.parts['noise'] = self.parts.get('noise', 0) + 1

    def rain(self, beats, gain):
        for at in range(-8, beats - 8, 8):
            self.air(at, 17, (1200, 6600), gain, .65 * (-1)**(at // 8))
            self.air(at + 2, 13, (240, 900), gain * 1.33, -.54 * (-1)**(at // 8))
        for t in self.random.uniform(0, beats, 118):
            self.hits(t, 'click', [0], self.random.uniform(.55, 2.3) * gain, self.random.uniform(-.88, .88))

    def finish(self):
        self.cache.clear()
        x = self.master(loop=True)
        if self.loop:
            # Fade only the top of the transient at the join in the encoded
            # sound. The room at the head already contains the previous tail.
            n = int(.042 * RATE)
            gate = .5 - .5 * np.cos(np.linspace(0, math.pi, n))
            center = (x[:n].mean(axis=0) + x[-n:].mean(axis=0)) * .5
            x[:n] = x[:n] * gate[:, None] + (1 - gate[:, None]) * center
            x[-n:] = x[-n:] * gate[::-1, None] + (1 - gate[::-1, None]) * center
        else:
            x = x[10 * RATE:-10 * RATE]
            rise = int(2.6 * RATE)
            release = int((.15 if self.number == 15 else 6.7) * RATE)
            x[:rise] *= np.sin(np.linspace(0, math.pi / 2, rise))[:, None]**2
            x[-release:] *= np.cos(np.linspace(0, math.pi / 2, release))[:, None]**2
        return x


# Motifs shared between neighbouring scenes recur on different instruments.
COLONY = [(0, 62, 1.81), (2, 64, .62), (3, 69, 2.2), (5.5, 66, .41),
          (6, 64, 1.34), (7.5, 62, 1.17), (9, 59, 2.44)]
INTERCOM = [(0, 69, .76), (1, 72, .42), (1.75, 67, 1.29), (3.5, 71, 1.23)]
PULSES = [(0, 1), (1.5, .55), (2, .71), (2.5, .45)]


def rain_on_relays(m):
    # 65 measures in 3/4. Leave six long, exposed intervals of rainfall.
    m.rain(195, .0072)
    for i, (at, bass, flute) in enumerate([(0, 26, 67), (24, 25, 65), (57, 22, 58),
                                             (84, 26, 61), (111, 27, 62), (141, 24, 60), (168, 25, 59)]):
        m.note(at - 1.6, 'bass', bass, 29, .121, -.04)
        m.note(at + 2, 'cello', bass + 12, 12, .055, .35, .52 * (-1)**i)
        m.note(at + 4.4, 'flute', flute, 4.3, .043, -.57)
        m.note(at + 8.9, 'flute', flute + 1, 2.3, .028, -.57)
        m.air(at + 12, 3.7, (1560, 3000), .022, .41)
        m.note(at + 16, 'ping', 81 - i, 2, .07, .24, delay=1.5)
        m.hits(at + 1.5, 'clang', [(0, .5), 8, (9.25, .24)], .042, .67 * (-1)**i)


def investigation(m):
    # 35 cycles of five quarters. The last vibraphone stroke drags behind the clock.
    for i in range(35):
        at = i * 5
        bass = (38, 38, 34, 33, 39, 36, 37)[(i // 2) % 7]
        if i % 7 == 0:
            m.chord(at - 2, 'bow', [bass, bass + 13], 23, .061, .42)
        if i in (9, 10, 22, 32):
            continue
        m.hits(at, 'click', [0, (1, .35), 2, (3, .35), 4], .071, -.43, 0)
        for j, n in enumerate((0, 7, 13, 16, 12, 7)):
            m.note(at + .5 + j * .5, 'arp', bass + n, .77, .052, .38)
        m.tune(at, 'piano', [(0, 57, 2.7), (1.5, 57, 1.8, .79), (3.5, 56, 2.4, .7)],
               .094, -.1, (0, 5, 2, -1)[i % 4])
    for at in (14, 47, 102, 151):
        for j, pitch in enumerate(RELAY):
            m.note(at + (.03, 2.97, 7.18)[j], 'vibes', pitch + 12, 4, .099, .33, delay=.61)


def contact(m):
    # 65 bars of 5/4 divided first 3+2, then 2+3.
    for i in range(65):
        t = i * 5
        root = (26, 25, 22, 31, 27, 33, 32, 27)[(i // 2) % 8]
        level = (.79, .87, 1.06, 1.1, .66)[i % 5]
        if i % 8 in (0, 4):
            m.chord(t, 'horn', [root + 12, root + 18, root + 25], 4.2, .153, .35)
        if i % 8 == 6:
            m.chord(t, 'bow', [78, 79, 85], 8, .039)
        if i in (16, 33, 34, 48, 62):
            continue
        for j, n in enumerate((0, 0, 7, 12, 6, 1, 0, 12, 13, 6)):
            m.note(t + .5 * j, 'spiccato', root + 12 + n, .52,
                   (.127 if j in (0, 3, 6 + i % 2) else .08) * level, -.36 + .52 * (j % 2))
        m.hits(t, 'boom', [0, (1.5, .6), (3 if i % 2 else 2, .87)], .27 * level)
        m.hits(t, 'snare', [(1, .75), (3, 1), (3.75, .49), (4, .7), (4.5, .32)], .16, .36)
        if i % 4 == 3:
            m.hits(t, 'clang', [2.5, (4, .58)], .088, -.56)
            m.hits(t, 'snare', [(4 + n * .125, .24 + n * .12) for n in range(8)], .135, .31)


def convoy(m):
    # Seven eighths over the clatter of tracks. Climb every sixteen bars.
    for i in range(100):
        t = 3.5 * i
        root = (26, 29, 31, 25, 26, 28, 33)[i // 16] + (0, -2, 3, 5)[(i // 4) % 4]
        level = .73 + .022 * (i % 16)
        m.hits(t, 'drum', [0, (.75, .47), 1, (1.5, .37), 2, (3, .59)], .206 * level, -.18)
        m.hits(t, 'clang', [(1.5, .66), 3] if i % 2 == 0 else [.5], .053, .64)
        m.hits(t, 'boom', [0, 2.5] if i % 4 == 3 else [0], .234)
        if i % 16 < 14:
            for pos, n in [(0, 0), (.5, 7), (.75, 12), (1, 0), (1.5, 7), (1.75, 12), (2, 3), (2.5, 12), (3, 10)]:
                m.note(t + pos, 'spiccato', root + 12 + n, .4, .104 * level, .34)
        if i % 4 in (0, 3):
            m.tune(t, 'brass', [(0, 0, .97), (1.5, 7, .75), (2.5, 3, 1)], .165, -.31, root + 12)
        if i % 16 == 12:
            m.chord(t, 'horn', [root + 12, root + 19, root + 27], 12, .126)
            m.note(t + 3.5, 'cello', root + 36, 9, .084, -.37, 3.61)


def harbour(m):
    # 75 waltz measures. Broken chords pass from guitar to oboe.
    changes = [(38, 45, 54, 62), (35, 42, 50, 57), (31, 43, 50, 59),
               (33, 40, 52, 61), (40, 47, 55, 62), (36, 43, 52, 60)]
    for bar in range(75):
        at = bar * 3
        chord = changes[(bar // 2 + (bar // 12)) % 6]
        if bar % 4 == 0:
            m.chord(at - 1, 'air', chord[1:3], 14, .056, .64)
        if bar % 15 == 0:
            m.note(at - 1, 'bass', 26, 48, .042)
        for k, n in enumerate((0, 1, 2, 3, 1, 2)):
            m.note(at + k / 2 + m.random.uniform(-.018, .019), 'guitar', chord[n] + 12, 2.2,
                   (.12, .055, .089, .067, .053, .071)[k], -.4)
        if bar % 15 < 12:
            m.hits(at, 'drum', [(0, .72), 2], .078, .35)
            m.hits(at, 'rattle', [(1, 1), (2.5, .57)], .046, .58)
        if bar % 8 == 1:
            m.hits(at, 'clang', [0, (1.5, .41)], .035, .68)
    for at, up in [(3, 0), (39, -5), (81, 0), (117, 2), (159, 0), (198, 0)]:
        m.tune(at, 'oboe', COLONY, .071, .17, up)
        m.tune(at + 12, 'cello', [(0, 45, 3.8), (4, 47, 1.5), (6, 52, 3), (9, 50, 2.6)], .067, .29, up)


def siege(m):
    # The oboe from the settlement is now in D minor, with bars missing.
    for wave, root in enumerate((26, 25, 22, 26, 29, 28, 27, 24, 25, 21, 26)):
        at = wave * 30
        m.chord(at, 'horn', [root, root + 7, root + 15], 18, .128)
        m.note(at + 13, 'bow', root + 35, 11, .06, .59, .15)
        for j in range(4):
            t = at + j * 6
            m.hits(t, 'boom', [0, 3, (5, .57)], .247)
            m.hits(t, 'drum', PULSES + [(4, 1), (5.5, .73)], .173, -.22)
            m.hits(t, 'clang', [(2, .48), 4.25], .061, .69)
            for k in range(8 + j):
                m.note(t + k * .5, 'spiccato', root + 12 + (0, 12, 0, 6, 7, 12)[k % 6],
                       .59, .079 + j * .013, -.37)
        for k in range(3):
            m.note(at + 16 + 2 * k, 'ping', 77 + k % 2, 1.52, .066, .1, delay=.66)
        if wave % 2:
            m.tune(at + 16, 'oboe', [(0, 62, 1.8), (2, 64, .59), (3, 69, 2.2), (6, 65, .64), (9, 58, 2.61)], .07, .4)



def dead_station(m):
    # Times in seconds. This one has no regular clock. One fourth of each
    # announcement is out of tune. M-14 later supplies its missing cadence.
    for i, (at, root, span) in enumerate([(0, 26, 26), (31, 25, 20), (49, 22, 19),
                                           (78, 23, 32), (108, 30, 17), (135, 25, 39)]):
        m.note(at - 4, 'bass', root, span + 5, .127)
        m.note(at + 1.7, 'cello', root + 13, span * .66, .061, -.4, -1.83)
        m.air(at + 3.1, span * .87, (110, 630), .014, .58)
        m.note(at + 7.1, 'air', root + 55, span * .53, .028, .6)
        m.hits(at, 'clang', [.39, (1.2, .41), (4.71, .21)], .043, -.52, .017)
        if i in (0, 3, 5):
            m.tune(at + 5.12, 'tape', INTERCOM[:-1], .043, .54, delay=.64)
            m.note(at + 8.68, 'tape', 70.6, 2, .037, .51, -1.24)
    for at in (22, 60.37, 102.4, 126, 168):
        m.chord(at, 'horn', [31, 37, 44], 5.4, .111, .7)


def cassius(m):
    # Alternating two-bar programs. The accompaniment is quantised to
    # sixteenths. The bowed voice slowly breaks free of the pattern.
    for i in range(30):
        t = i * 6
        root = (36, 36, 40, 41, 35, 38, 37, 40, 34, 35)[i % 10]
        code = (0, 7, 14, 13, 7, 14) if i % 3 else (0, 12, 15, 7, 13, 12)
        for j in range(12):
            m.note(t + .5 * j, 'arp', root + code[j % 6], .88,
                   (.118 if j % 3 == 0 else .073), -.38 if j % 2 else .32)
        m.note(t + 1.25, 'ping', 84 + (i % 3), .36, .047, .61, delay=.5)
        m.note(t + 4, 'ping', 79, .5, .041, -.42)
        if not i % 2:
            m.chord(t - 1, 'pad', [root + 12, root + 19, root + 25], 12, .073)
        if i % 5 == 0:
            m.tune(t + 1, 'cello', [(0, 55, 8), (7.5, 58, 4), (12, 54, 6), (17.75, 61, 11)],
                   .061, .17, (i % 3) * -2)


def living_station(m):
    # C-major answer to the damaged intercom in M-12. A small market
    # orchestra answers the same bell from the far side of the atrium.
    for i in range(21):
        t = i * 10
        chord = [(36, 43, 52, 55), (40, 47, 50, 55), (33, 45, 52, 60),
                 (29, 41, 48, 57), (31, 43, 50, 59), (33, 40, 48, 55), (38, 45, 48, 53)][i % 7]
        m.note(t - 1, 'bass', chord[0], 13, .078)
        m.chord(t - 1, 'pad', chord[1:], 13.1, .067)
        m.air(t, 12, (280, 860), .0061, -.58)
        for pos, index in [(0, 1), (1.5, 2), (2.5, 3), (4, 2), (5, 3), (7.5, 1), (8.5, 2)]:
            m.note(t + pos, 'mallet', chord[index] + 12, 1.34, .096, .42, delay=.74)
        if i % 7 in (1, 4):
            m.tune(t + 1, 'tape', INTERCOM, .031, -.63)
            m.note(t + 6, 'tape', 72, 3.3, .047, -.54)
        if i % 7 == 0:
            m.tune(t + 4, 'horn', [(0, 55, 5), (5, 59, 3), (7.5, 62, 6), (15, 64, 4.5),
                                   (20, 60, 5), (26, 57, 3), (30, 55, 8)], .093, -.2)
            m.tune(t + 39, 'bow', [(0, 65, 6), (6, 64, 3), (11, 59, 5), (15, 60, 6)], .057, .33)


def non_viable(m):
    # 90 bars. A corporate pulse becomes the bass of the convoy march.
    # At bar 87 the orchestra is left hanging on two simultaneous tritones.
    for i in range(87):
        t = i * 4
        root = [26, 25, 22, 24, 26, 31, 27, 28, 34, 29, 28][i // 8]
        if not i % 4:
            m.chord(t, 'bow', [root + 19, root + 24], 19, .075)
            m.note(t, 'bass', root, 18, .092)
        if i < 30:
            for j, delta in enumerate((0, 7, 12, 15, 7, 13, 12, 7)):
                m.note(t + .5 * j, 'arp', root + 12 + delta, .87, .107, -.34)
            m.hits(t, 'pulse', [0, 2], .181)
        if i >= 24 and i not in (45, 46, 63, 64):
            amp = min(1, .47 + i / 94)
            m.hits(t, 'boom', [0, (1, .7), 2.5], .28 * amp)
            m.hits(t, 'drum', [(0, .86), 1.5, (2, .41), 3, (3.5, .62)], .18, -.17)
            m.hits(t, 'snare', [1, (1.75, .56), 3, (3.75, .65)], .13, .44)
            if not i % 2:
                m.hits(t, 'clang', [0, (3.5, .53)], .093, .39)
            for j in range(8):
                m.note(t + j * .5, 'spiccato', root + 12 + (0, 6, 7, 12)[j % 4], .73, .112, -.42)
            if i % 4 == 0:
                m.chord(t, 'vowel', [root + 12, root + 19, root + 25], 13, .088)
                m.chord(t, 'brass', [root, root + 7], 2.4, .179)
    for at in (92, 183, 261, 320):
        for j, pitch in enumerate(RELAY):
            t = at + (0, 4, 10)[j]
            m.chord(t, 'horn', [pitch - 12, pitch], 4 + j, .169)
            m.note(t, 'brass', pitch - 12, 2.7, .149, .27)
    m.hits(348, 'boom', [0], .46)
    m.hits(348, 'clang', [0], .15)
    m.chord(348, 'organ', [26, 32, 39, 45, 58], 17, .164)
    m.chord(348, 'bow', [62, 63, 68, 69], 16, .093)


def relay_resolved(m):
    # The relay descends twice, turns around, then resolves to a G major
    # triad. Hold the piano alone first, then let the horns take over.
    cantus = [(0, 65, 3), (2, 60, 4.5), (5, 59, 5.5), (10, 57, 2.7),
              (12, 60, 3), (14.5, 62, 2.3), (17, 59, 5.7)]
    for t, shift in [(2, 0), (23, -5), (48, 0), (69, 2)]:
        m.tune(t, 'piano', cantus, .137, -.16, shift)
    for i, bass in enumerate((38, 34, 36, 33, 29, 36, 38, 40, 35, 36, 33, 38, 31, 31)):
        t = 10 * i
        m.note(t + 1, 'piano', bass, 5.5, .142, .05)
        m.note(t + 4, 'piano', bass + 7, 4, .126, .01)
        m.note(t + 6.5, 'piano', bass + 12, 5.1, .108, -.06)
        if i >= 2:
            m.chord(t, 'bow', [bass, bass + 7], 13.1, .074)
    for at in (84, 105, 125):
        for pos, pitch in zip((0, 3, 7, 12), (59, 60, 65, 67)):
            m.note(at + pos, 'piano', pitch, 6, .127, -.14)
            m.note(at + pos + .1, 'horn', pitch - 12, 4.8, .099, .28)
    m.chord(134, 'pad', [43, 50, 59, 62, 67], 15, .089)


def freight(m):
    # One muted statement of the original call, unharmonised.
    for i, (at, pitch) in enumerate([(0, 34), (17, 31), (32, 29), (46, 33), (64, 34), (82, 32), (98, 35)]):
        m.chord(at, 'pad', [pitch, pitch + 19], 20, .119)
        if i < 5:
            m.tune(at + 1, 'cello', [(0, 24, 4.3), (4.2, 22, 2.2), (7, 19, 6.6)],
                   .076, -.46, pitch)
        if i in (1, 3, 4):
            m.chord(at, 'bow', [pitch + 12, pitch + 15, pitch + 23], 15, .054)
    for pos, pitch in zip((79, 83, 90), RELAY):
        m.brass(pos * m.beat, pitch, (4 if pos != 90 else 9) * m.beat, .093, .19)
    m.chord(96, 'bow', [47, 48, 54], 14, .045)


def survivors(m):
    m.rain(120, .006)
    for i, pitch in enumerate((38, 36, 31, 33, 38, 35, 34, 33, 35, 33)):
        at = i * 12
        m.chord(at, 'bow', [pitch, pitch + 13, pitch + 19], 15.3, .076)
        for j in (0, 3, 6, 9):
            m.note(at + j, 'guitar', pitch + 12, 3.7, .122, -.36)
            m.note(at + j + 1.5, 'guitar', pitch + 19, 1.7, .071, -.24)
        m.hits(at, 'snare', [2, (2.25, .49), 5, 8, (8.5, .6), (11, .33)], .082 * (10 - i) / 10, .71)
    for t, step in [(6, 0), (30, -5), (66, -2), (97, 0)]:
        m.tune(t, 'guitar', COLONY, .144, .16, step, delay=.51)


def abyss(m):
    for i, (t, pitch) in enumerate([(0, 26), (25, 25), (52, 22), (73, 27), (103, 24), (144, 28), (161, 26)]):
        m.chord(t - 8, 'bass', [pitch, pitch + 7], 42, .139, .18)
        m.note(t + 1.4, 'vowel', pitch + 12, 11, .078, -.46, -5.3)
        m.note(t + 8.7, 'cello', pitch + 19, 13.91, .058, .49, 3.64)
        m.chord(t + 2, 'air', [pitch + 48, pitch + 55], 22, .024, .73)
        m.air(t + 7, 9.6, (105, 410), .032, -.65)
    for t in range(0, 180, 12):
        m.note(t, 'ping', 73, 3.7, .113, -.05, delay=1.18)
        for j in range(14):
            m.note(t + m.random.uniform(1, 8), 'ping', m.random.uniform(49, 78),
                   .21, .046, m.random.uniform(-.8, .8), m.random.uniform(3, 11))


def crown(m):
    # Each queen takes a different voice of one three-part chord.
    for i in range(45):
        at = i * 9
        root = [26, 22, 25, 21, 28, 24, 27, 29, 26][i // 5]
        extra = [0, -1, 2][i // 15]
        m.chord(at, 'vowel', [root + 12, root + 18 + extra, root + 25], 8.25, .119)
        m.chord(at, 'brass', [root, root + 7, root + 13], 2.56, .171)
        if i % 5 in (0, 3):
            m.chord(at + 3, 'bow', [77, 78, 85 + extra], 8.9, .039, .72)
        if i % 5 != 4:
            m.hits(at, 'boom', [0, (1, .44), 3, (4.5, .59), 6, 8], .295)
            m.hits(at, 'clang', [0, (5.5, .59)], .115, .58)
            m.hits(at, 'drum', [1.5, 2, 3, (3.75, .6), 4.5, 6.5, 7, (8.5, .8)], .159, -.33)
            for j in range(18):
                m.note(at + j * .5, 'spiccato', root + [12, 18, 12, 24, 13, 19][j % 6],
                       .69, .116 if j % 6 == 0 else .078, .42)
        else:
            m.note(at + 1, 'cello', root + 13, 6, .115, -.58, -4.13)


def synthetic(m):
    for i in range(75):
        at = i * 4
        root = (35, 35, 34, 38, 36)[i // 15]
        m.hits(at, 'pulse', [0, 1, 2, 3], .16, 0, 0)
        m.hits(at, 'click', [(.25, .55), .5, 1.5, 2.5, 3.5], .089, .57, 0)
        if i % 5 < 4:
            m.hits(at, 'clang', [0, (2.75, .63)], .053, -.46, 0)
            for j, n in enumerate((0, 12, 6, 7, 13, 12, 7, 6)):
                m.note(at + j * .5, 'arp', root + n, .51, .112, .18)
        if not i % 5:
            m.tune(at + 2, 'vibes', [(0, 72, 3), (2, 72, 3), (5, 78, 4.2)], .089, -.47)
            m.note(at + 1, 'cello', root + 23, 17, .078, .42, -.054 * (i % 15))
            m.note(at - 1, 'pad', root + 12, 21, .069, -.44)


def eloise(m):
    # Three independent vowels converge over a machine singing fourths.
    for i in range(18):
        t = i * 15
        root = (38, 39, 41, 36, 33, 34, 36, 38, 39, 42, 43, 41, 45, 48, 46, 41, 38, 38)[i]
        level = .28 + .71 * math.sin(i * math.pi / 22)**3
        m.chord(t, 'pad', [root, root + 19, root + 24], 17, .08)
        for j, interval in enumerate((0, 7, 15)):
            m.note(t + .47 * j, 'vowel', root + interval, 15, .11 * level, (j - 1) * .64, (1.51 - j) * .46)
        m.air(t + 2, 5, (420, 1100), .014, .29)
        if i < 16:
            for j in range(5):
                m.hits(t + j * 3, 'pulse', [0, (.48, .55)], .186 * level)
                for k, step in enumerate((12, 17, 24, 29, 26)):
                    m.note(t + j * 3 + k * .5, 'arp', root + step, .76, .058, -.22, delay=.75)
        if i > 6:
            m.note(t, 'cello', root + 19, 14, .078 * level, -.45, 2.69)
            m.note(t + 2, 'bow', root + 27, 14, .059 * level, .61)



def temple(m):
    # Free metre. The same low flute incantation will be augmented in M-24.
    for i, (t, root, width) in enumerate([(0, 24, 31), (26, 22, 28), (49, 29, 19),
                                           (67, 24, 41), (106, 25, 26), (128, 22, 21), (146, 31, 31)]):
        m.chord(t - 2.5, 'organ', [root, root + 7, root + 19], width + 6.7, .093, .31)
        m.chord(t + .81, 'horn', [root + 12, root + 18, root + 27], width * .68, .109)
        m.note(t + 4.2, 'vowel', root + 24, width * .79, .064, -.43)
        m.note(t + 7.9, 'air', root + 58, width * .6, .029, .64)
        m.air(t + .2, width, (92, 390), .013, -.58)
    for t in (1.34, 8.75, 32, 34.64, 42, 71.2, 84, 97.16, 133, 135.15, 158.6, 171.7):
        m.hits(t, 'boom', [0, (.26, .31)], .17, .43)
    phrase = [(0, 48, 3.7), (5.3, 55, 2.7), (9.7, 54, 4.21), (14, 49, 6.2)]
    for t, step, stretch in [(13, 0, 1), (54, -2, .94), (92, 0, 1.3), (146, 7, 1.08)]:
        m.tune(t, 'flute', phrase, .071, .19, step, stretch)


def sleeper(m):
    # 55 groups of six. Heavy ground strokes rotate against the pulse.
    for i in range(55):
        t = i * 6
        root = [24, 31, 30, 25, 24, 23, 28, 27, 22, 24, 25][i // 5]
        if i % 5 == 0:
            m.chord(t, 'vowel', [root + 12, root + 19, root + 25, root + 31], 27, .123)
            m.chord(t, 'organ', [root, root + 12], 25, .086)
        m.chord(t, 'horn', [root + 12, root + 18, root + 25], 5.44, .149)
        if i < 53:
            m.hits(t, 'boom', [0, (.26, .54), 3.5], .339)
            m.hits(t, 'drum', [(1, .62), 2, 4, (4.75, .72), 5.5], .22, -.28)
            m.hits(t, 'clang', [0, (3.5, .55)], .072, .69)
        if i % 5 in (1, 2, 4):
            for j, step in enumerate((0, 7, 6, 1, 0, 7, 6, 1, 0, 6, 1, 0)):
                m.note(t + .5 * j, 'spiccato', root + 24 + step, .44, .115, -.4 if j % 2 else .29)
    for t in (35, 147, 253):
        m.tune(t, 'horn', [(0, 48, 7), (7, 55, 5), (12, 54, 7), (20, 49, 12)], .116, .1)


def fever(m):
    # One bar contracts by a beat in every five. Use a bent music box
    # against the clinical high A, and short pitch dives in the left ear.
    for i in range(45):
        at = i * 5
        root = (28, 26, 29, 27, 25, 24, 31, 30, 25)[i // 5]
        if i % 5 == 0:
            m.note(at - 2, 'bass', root, 28, .108)
            m.note(at, 'cello', root + 24, 17.7, .071, .41, 2.14)
            m.note(at + 4, 'bow', root + 25, 14.57, .038, -.48)
            m.air(at + 9, 10, (1530, 3430), .012, -.65)
        m.hits(at, 'pulse', [0, (.46, .72), 2, (2.44, .45), 4] if i % 5 != 4 else [0, .48, 2], .235)
        m.note(at + 1, 'ping', 81, .215, .035, .48)
        for j in range(8):
            m.note(at + m.random.uniform(.2, 4.9), 'arp', m.random.uniform(35, 57), .27,
                   .037, -.57, m.random.uniform(-8, 7))
        if i % 5 in (1, 2):
            m.tune(at + .31, 'musicbox', [(0, 76.18, 2), (.87, 79.21, 2),
                                          (2.94, 72.09, 2), (4.5, 75.81, 2)],
                   .067, -.12, (i // 5) % 3, delay=.68)


def boardroom(m):
    for i in range(57):
        t = i * 5
        root = [36, 40, 38, 34, 33, 35, 39, 43, 38, 35][(i // 3) % 10]
        if i % 3 == 0:
            m.note(t - 1, 'pad', root + 7, 16, .078, .37)
        for j, step in enumerate((0, 7, 12, 15, 7)):
            m.note(t + j, 'arp', root + step, .69, .123, -.33)
            m.note(t + j + .5, 'spiccato', root + step + 12, .45, .067, .4)
        if i % 3 != 1:
            m.tune(t, 'piano', [(0, 67, 3.1), (1.5, 60, 2), (3, 71, 2.61)], .086, .12, root - 36)
        if i % 10 == 4:
            m.hits(t, 'clang', [0, 2.5, (3.25, .27)], .051, -.68)
    for t in (11, 78, 133, 196, 245):
        m.tune(t, 'bow', [(0, 60, 6), (5, 62, 4), (8, 63, 3), (11, 67, 8),
                          (18, 66, 4.7), (23, 62, 7), (30, 59, 4)], .073, .14)


def titan(m):
    # The answer is one fifth higher than the foundry calls. Alternating
    # piston groups (3+2 and 2+3) leave deliberate holes for the horn entries.
    for i in range(87):
        t = i * 5
        root = (28, 27, 24, 30, 29, 26, 31, 25, 23, 28, 27)[i // 8]
        if i % 8 == 0:
            m.note(t, 'bass', root, 38, .119)
            m.chord(t, 'horn', [root, root + 7, root + 13], 6, .188)
            m.note(t, 'cello', root + 12, 6, .108, .22, -3)
            m.tune(t + 7, 'horn', [(0, 19, 3), (3, 24, 3), (6, 26, 4), (9, 31, 6)],
                   .137, -.28, root)
        if i >= 84:
            continue
        m.hits(t, 'boom', [0, (1.5, .61), 2 if i % 2 else 3, 4], .269)
        m.hits(t, 'clang', [1.5, (3.75, .68)], .103, .55)
        m.hits(t, 'hiss', [0, 2.75], .134, -.54)
        m.hits(t, 'drum', [0, (.75, .3), 1, (1.75, .67), 3, (4.5, .67)], .164, .03)
        if i % 8 not in (1, 2, 7):
            for j, delta in enumerate((0, 7, 12, 7, 1, 0, 12, 13, 6, 7)):
                m.note(t + j * .5, 'spiccato', root + 12 + delta, .63, .112, -.36)
        if i % 8 == 7:
            m.hits(t, 'snare', [(j * .25, .15 + j * .046) for j in range(20)], .158, .17)


def memory(m):
    # Skip parts of the third and eighth phrase as if the tape were damaged.
    for i in range(42):
        t = i * 5
        chord = [(36, 43, 52, 57), (33, 40, 48, 55), (38, 45, 53, 60),
                 (31, 43, 50, 59), (32, 44, 51, 60), (34, 41, 48, 57)][i % 6]
        if i in (9, 28):
            for k in range(4):
                m.note(t + k * .27, 'tape', chord[1], .18, .111, -.43)
            continue
        m.chord(t - .5, 'pad', chord[1:], 6.1, .073)
        m.hits(t, 'pulse', [0, (2.5, .38), 3], .192)
        m.hits(t, 'click', [1, (1.5, .62), 2, 4], .048, -.47)
        m.hits(t, 'snare', [1.5, (4, .8)], .069, .31)
        for pos, k in enumerate((0, 1, 2, 3, 2)):
            m.note(t + pos, 'arp', chord[k], .67, .115, -.33, delay=.75)
        if i % 6 in (0, 3):
            m.tune(t, 'tape', [(0, 67, 2.6), (3, 69, 1.6), (5, 64, 3.2),
                               (9, 62, .95), (10, 64, 2.74)], .083, .44, -5 if i % 6 else 0, delay=.83)


def ruins(m):
    lament = [(0, 50, 4.9), (6, 53, 3.1), (10, 51, 1.82),
              (12, 50, 3.8), (17, 45, 4.5), (23, 46, 5.1)]
    for i, pitch in enumerate((26, 22, 24, 28, 25, 21)):
        t = i * 30
        m.air(t - 11, 33, (97, 491), .017, -.62)
        m.air(t + 7, 26, (1300, 3750), .008, .67)
        m.chord(t - 3, 'bow', [pitch, pitch + 18, pitch + 25], 35, .074)
        m.tune(t + 1, 'cello', lament[:3] if i % 2 else lament, .089, -.09, (0, 3, -5)[i % 3])
        m.hits(t + 8.4, 'clang', [0, (.26, .39), (.79, .17)], .04, .63)
        if i in (0, 2, 5):
            m.hits(t + 20, 'snare', [0, (.45, .32), 1.5, (1.75, .61), 3], .048, -.77)


def hearing(m):
    # Short objections in groups of three, then a longer unbroken deposition.
    for i, pitch in enumerate((38, 35, 33, 34, 36, 37, 35, 39, 36, 38, 41, 34, 33, 32, 35)):
        t = i * 12
        m.chord(t, 'pad', [pitch + 12, pitch + 19], 14, .079, .57)
        m.note(t, 'cello', pitch, 10, .096, -.39)
        if i not in (2, 8, 13):
            m.hits(t, 'drum', [0, (.37, .53)] if i % 2 else [0], .186, -.02)
            m.hits(t, 'boom', [0], .136, .04)
        if i >= 3:
            m.note(t + 3.1, 'oboe', 52 + i, 3.14, .061, .19)
            if i % 3:
                m.note(t + 7, 'oboe', 57 + i, 2.7, .058, .23)
        if i >= 8:
            m.note(t + .73, 'bow', pitch + 24, 11, .049, -.55)


def reserve(m):
    # Two interleaved drum lines move against an asymmetric canopy.
    for i in range(17):
        t = i * 15
        pitch = (29, 26, 31, 28, 27)[i % 5]
        m.air(t - 4, 21, (280, 860), .012, .6)
        m.air(t + .4, 21, (2890, 6900), .007, -.55)
        m.note(t - 2, 'bass', pitch, 21, .084)
        if i % 3:
            m.chord(t, 'horn', [pitch + 12, pitch + 19], 12, .089)
            m.chord(t + 7, 'bow', [pitch + 48, pitch + 49], 7.8, .043, .69)
        for j in range(5):
            m.hits(t + 3 * j, 'drum', [0, (1.5, .41), 2], .126, -.42)
            m.hits(t + 3 * j, 'rattle', [.27, (1.27, .44), 2.76], .079, .54)
        for j in range(3):
            m.hits(t + 5 * j, 'boom', [(1, .79), 3, (3.5, .49)], .147, .12)
        for j in range(7):
            u = t + m.random.uniform(.4, 14)
            m.hits(u, 'click', [0, .22, (.43, .29)], .072, m.random.uniform(-.9, .9))


def render(number, output, keep):
    m = Band(number)
    CUES[number](m)
    bank['render'](output, m.name, m.finish, m.target)
    wav = output / (m.name + '.wav')
    proof = dict(parts=m.parts, sha256=hashlib.sha256(wav.read_bytes()).hexdigest())
    (output / (m.name + '.json')).write_text(json.dumps(proof, indent=2) + '\n')
    if not keep:
        wav.unlink()


if __name__ == '__main__':
    CUES = dict(enumerate([rain_on_relays, investigation, contact, convoy, harbour, siege,
                          dead_station, cassius, living_station, non_viable, relay_resolved, freight,
                          survivors, abyss, crown, synthetic, eloise,
                          temple, sleeper, fever, boardroom, titan,
                          memory, ruins, hearing, reserve], 6))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--track', type=int, choices=list(CUES), action='append')
    parser.add_argument('--keep-wav', action='store_true')
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    for score in args.track or CUES:
        render(score, args.out, args.keep_wav)
