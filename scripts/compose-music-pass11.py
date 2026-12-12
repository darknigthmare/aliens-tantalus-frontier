"""Instrumental scores of Tantalus, chapter 47. Original music, no input samples.

Requires Python, NumPy, SciPy and FFmpeg with libopus. Reuses the project's
instrument bank, circular reverb, level matching and encoder of M-01 and M-02.
Run with --out pointing to a new scratch directory outside the game.
"""
import argparse
import math
from pathlib import Path
import runpy

import numpy as np

bank = runpy.run_path(str(Path(__file__).with_name('compose-music-pass10.py')))
Orchestra = bank['Orchestra']
RATE, TAU, RELAY = bank['RATE'], bank['TAU'], bank['RELAY']
clock, hz, env = bank['clock'], bank['hz'], bank['env']
phase, norm, filtered = bank['phase'], bank['norm'], bank['filtered']


class Ensemble(Orchestra):
    def reed(self, at, note, length, gain, pan=0, edge=1):
        """A low reed oscillator with a short downbend and opening filter."""
        t = clock(length)
        pitch = hz(note) * (1 + .037 * np.exp(-t * 15) + .0021 * np.sin(t * 19))
        p = phase(pitch)
        x = .89 * np.sin(p) + .12 * np.sin(2 * p - 1.6)
        for k in (3, 5, 7, 9, 11):
            x += edge * .75 / k * np.exp(-t * k * .65) * np.sin(p * k + k**1.31)
        envelope = env(t, .024, .17) * (.66 + .34 * np.exp(-t * 16))
        self.mix(at, x * envelope, gain, pan, .29)

    def bow(self, at, note, length, gain, pan, tremolo=False):
        """A small section changing bow direction, with independent pitch drift."""
        t = clock(length)
        x = np.zeros_like(t)
        for detune, speed in [(.0028, 10.1), (-.0031, 11.6), (.0003, 9.4)]:
            s = self.random.uniform(0, TAU)
            pitch = hz(note) * (1 + detune + .0021 * np.sin(t * 29.8 + s) -
                                .009 * np.exp(-t * 51))
            p = phase(pitch)
            harmonics = sum(np.sin(k * p + .55 * k**1.41) *
                            (.56 + .7 * np.exp(-((k * hz(note) - 1450) / 650)**2)) / k**.91
                            for k in range(1, 12))
            reversal = .74 + .26 * np.sin(t * TAU * speed + s + .32 * np.sin(6 * t))
            x += harmonics * (reversal if tremolo else 1)
        attack = np.exp(-t * 32)
        friction = filtered(self.random.normal(size=len(t)), (1250, 4350), 'bandpass')
        x += .23 * (attack + .12) * friction
        shape = env(t, .17 if tremolo else .03, min(.42, length * .53))
        self.mix(at, norm(x) * shape, gain, pan, .46 if tremolo else .31)

    def harp(self, at, note, gain, pan):
        """Nodal pluck with stretched overtones and a very distant answer."""
        t = clock(7)
        f = hz(note)
        x = np.zeros_like(t)
        for k in range(1, 12):
            amplitude = math.sin(.72 * k) * np.exp(-(.59 + .24 * k) * t) / k**1.23
            angle = TAU * f * k * (1 + .000055 * k * k) * t
            x += amplitude * (np.sin(angle) + .43 * np.sin(angle * 1.00093))
        x *= env(t, .004, .98)
        self.mix(at, x, gain, pan, .84)
        self.mix(at + .741, x, gain * .19, -.8 * pan, 1)
        self.mix(at + 1.83, x, gain * .07, pan * .47, 1)

    def glass(self, at, note, length, gain, pan):
        """Two pitches approach slowly from opposite directions."""
        t = clock(length)
        p = hz(note) * (1 + .00031 * np.sin(.91 * t))
        drift = .009 * (.14 + np.exp(-.145 * t)) + .00059 * np.cos(1.46 * t)
        a = phase(p * (1 - drift))
        b = phase(p * (1 + drift))
        x = (np.sin(a) + np.sin(b)) + .24 * np.cos(2 * a) + .05 * np.sin(3 * b)
        self.mix(at, x * env(t, length * .36, length * .47), gain, pan, .96)

    def rolls(self, at, count, spacing, start, end, pan):
        for i, velocity in enumerate(np.linspace(start, end, count)):
            onset = at + i * spacing + self.random.uniform(-.005, .005)
            self.percussion(onset, 'skin', velocity * (1 - .14 * (i % 2)), pan + .055 * (-1)**i)


def alert():
    m = Ensemble(150, 11003)
    # 75 bars in 4/4 at 120. Two cuts to near silence off the barline.
    # Each entry gives the first bar, root, dynamic and harmonic colour.
    cells = [(0, 26, .79, 7), (4, 25, .92, 6), (8, 22, .96, 7), (12, 25, 1, 8),
             (16, 26, .52, 1), (20, 26, .78, 7), (24, 28, .96, 6), (28, 29, .92, 7),
             (32, 25, 1.05, 6), (36, 26, .89, 8), (40, 22, .92, 1), (44, 21, .94, 6),
             (48, 26, .48, 7), (51, 25, .63, 8), (55, 22, .9, 7), (59, 28, 1, 6),
             (63, 26, 1.13, 1), (67, 25, 1.07, 6), (71, 26, .82, 7)]
    for i, (bar, root, level, colour) in enumerate(cells):
        n = cells[i + 1][0] - bar if i + 1 < len(cells) else 4
        at = 2 * bar
        m.cloud(at - .67, root, 2 * n + 1.2, level * .123, 0, 'bass', .88)
        m.bow(at + .084, root + 36, 2 * n - .25, .043 * level, -.55, True)
        if i not in (0, 4, 12, 18):
            m.bow(at + 1.34, root + 36 + colour, 2 * n - 1.6, .033 * level, .63, True)
        for j in range(n):
            start = at + 2 * j
            if (bar + j) in (15, 16, 17, 47, 48, 49):
                continue
            # The pulse alternates 3+3+2 eighths with a syncopated answer.
            pattern = [(0, 0, 1), (.75, 12, .61), (1.5, colour, .84)]
            if j == 2:
                pattern = [(0, 0, 1), (.5, 0, .34), (1, 12, .79), (1.75, 11, .38)]
            for onset, interval, velocity in pattern:
                m.reed(start + onset, root + interval, .46 if onset < 1.5 else .28,
                       .223 * level * velocity, -.12 + .07 * j)
            if j in (0, 3):
                m.percussion(start, 'low', level * .215, 0)
            if j == 1 or (j == 3 and level >= .94):
                m.percussion(start + .77, 'metal', .063 * level, .65 * (-1)**i)
            if i in (0, 4, 12, 13):
                continue
            for offset, strength in [(0, .59), (.88, .22), (1, 1), (1.625, .32)]:
                m.percussion(start + offset + m.random.uniform(-.008, .008), 'skin',
                             .105 * level * strength, .29)
            if j == n - 1:
                m.rolls(start + 1.5, 8, .0625, .033, .115 * level, .26)
        if i not in (4, 12):
            for attack in (0, 3.5, 5.75) if level > .94 else (0, 3.5):
                m.cloud(at + attack, root + 12, 1.24, level * .13, -.28, 'horn', .1)
                m.cloud(at + attack + .04, root + 12 + colour, 1.02, level * .089, .34, 'horn', .12)
    for at in (0, 19.51, 35.5, 57.76, 80, 99.25, 118.02, 127.51, 134, 142):
        m.percussion(at, 'low', .32, .03)
        m.percussion(at + .047, 'metal', .094, -.35)
        for j, pitch in enumerate((38, 44, 51, 62, 63)):
            m.cloud(at + .017 * j, pitch, 1.75, .132 / (1 + .33 * j), (-1)**j * .47, 'horn', .072)
        m.bow(at, 74, 1.39, .037, -.56, True)
    m.rolls(125, 16, .0625, .014, .19, .26)
    m.rolls(141, 16, .0625, .013, .18, .24)
    audio = m.master(loop=True)
    for drop, hit in [(29.34, 35.5), (94.62, 99.25)]:
        start, stop = round(drop * RATE), round(hit * RATE)
        age = clock(hit - drop)
        low = env(age, .32, .046)
        # Keep a nearly inaudible residual tail. The peak arrives on the cut.
        audio[start:stop] *= (1 - .987 * low)[:, None]
    return audio


def travel():
    m = Ensemble(180, 11004)
    # No metric grid. This suspended progression returns to D through a long A.
    arc = [(0, (26, 45, 50, 64, 69)), (18, (22, 38, 53, 57, 72)),
           (44.7, (29, 48, 57, 62, 67)), (71.19, (24, 43, 52, 62, 71)),
           (88.2, (27, 46, 53, 60, 67)), (107, (34, 41, 50, 57, 64)),
           (134.8, (31, 45, 53, 58, 65)), (156.2, (33, 40, 50, 59, 64))]
    for i, (at, chord) in enumerate(arc):
        width = (arc[i + 1][0] if i + 1 < len(arc) else 180) - at
        for j, note in enumerate(chord):
            pan = (.02, -.49, .43, -.66, .64)[j] * (-1)**i
            m.cloud(at - 7.7 + 1.2 * j, note, width + 14.3 - j,
                    (.133, .092, .066, .028, .016)[j], pan,
                    ('bass', 'air', 'air', 'bow', 'air')[j], 9.7)
        m.glass(at + 1.7, chord[-1] + 12, .94 * width, .015, (-1)**i * .71)
    # One faint low doublet per breath. Both timings drift independently.
    at = -2.72
    while at < 174:
        span = m.random.uniform(5.2, 8.4)
        t = clock(span)
        air = m.random.normal(size=len(t))
        breath = norm(filtered(air, (185, 515), 'bandpass'))
        breath += .23 * norm(filtered(air, (1620, 5760), 'bandpass'))
        m.mix(at, breath * env(t, .35 * span, .65 * span), .014,
              m.random.uniform(-.57, .57), .64)
        for delay, weight in [(0, .068), (m.random.uniform(.27, .33), .034)]:
            m.reed(at + .86 + delay, 31, .315, weight, 0, .25)
        at += span + m.random.uniform(.84, 2.24)
    for i, (at, notes) in enumerate([
            (2.34, (74, 81)), (13.77, (69,)), (22.52, (62, 69, 72)),
            (35.21, (77,)), (53.44, (69, 74, 76, 79)), (67.8, (81,)),
            (78.6, (76, 79, 83)), (97.02, (75, 79)), (117.68, (65, 69, 76)),
            (128.2, (81, 74)), (142.6, (67, 74, 77)), (153.22, (76,)),
            (166.15, (64, 71)), (176.96, (69, 76))]):
        for n, note in enumerate(notes):
            m.harp(at + (0, .62, 1.71, 3.15)[n], note, .142 / (1 + .21 * n),
                   (-1)**(n + i) * (.28 + .07 * n))
    for at, pitch, length, pan in [(-8, 71, 32, .58), (32, 64, 24, .45),
                                    (64.7, 65, 18, -.4), (104, 67, 28, -.37),
                                    (135, 69, 21, .32), (152.6, 62, 16, -.26)]:
        m.glass(at, pitch, length, .027, pan)
    # Cut the unmetered loop at the quiet, low-slope stereo crossing
    # 161 ms into the first chord. Preserve every frame of the reverb.
    return np.roll(m.master(loop=True), -7730, axis=0)


def briefing():
    m = Ensemble(120, 11005)
    # 40 bars in 4/4 at 80. Ten four-bar statements, a narrow-register counterline.
    beat = .75
    progression = [
        (38, 45, 50, 53, .77), (34, 41, 50, 52, .87), (36, 43, 48, 51, .92),
        (33, 40, 46, 50, .98), (38, 45, 50, 59, .66), (39, 46, 50, 57, .68),
        (31, 38, 46, 53, .91), (34, 41, 50, 55, 1), (37, 44, 50, 59, 1.12),
        (33, 40, 47, 53, .76)]
    for i, (root, fifth, third, upper, level) in enumerate(progression):
        start = i * 12
        m.cloud(start - 1.28, root, 15, .137 * level, .04, 'bass', 2)
        m.cloud(start + .1, upper + 12, 11.46, .029 * level, .58, 'bow', 3.2)
        m.cloud(start + 1.12, third, 11.78, .061 * level, -.54, 'bow', 3.1)
        for j in range(4):
            at = start + j * 3
            # Left and right sections answer across a staggered dotted figure.
            notes = [(0, root, .81, 1), (1, fifth, .42, .61), (1.5, root + 12, .55, .74),
                     (2.5, fifth, .36, .44), (3, third, .78, .71)]
            if j == 3:
                notes = [(0, root, .85, 1), (1, fifth, .38, .52), (2, root + 12, 1.71, .76)]
            for n, (pos, pitch, duration, weight) in enumerate(notes):
                m.bow(at + pos * beat + m.random.uniform(-.015, .015), pitch, duration * beat,
                      .102 * level * weight, -.34 if n % 2 == 0 else .19)
            for pos in (0, 2):
                m.reed(at + beat * pos, root - 12, .54, .112 * level, 0, .55)
            if i != 4:
                for pos, velocity in [(0, .74), (1, .32), (1.75, .19), (2, 1), (2.5, .28), (3.5, .39)]:
                    m.percussion(at + beat * pos + .012 + m.random.uniform(-.009, .009),
                                 'skin', velocity * level * .083, .26)
            if j == 3 and i in (1, 2, 6, 7, 8):
                m.rolls(at + 2.56, 6, .0625, .012, .061, .31)
        if i in (1, 3, 6, 8):
            for n, pitch in enumerate((root, fifth, third)):
                m.cloud(start + 5.92 + n * .033, pitch, 5.13, .086 * level, .27 - n * .36, 'horn', .96)
    # Echo the decelerating beacon of M-01 an octave lower.
    for at, level in [(3, .92), (51, .84), (96, 1.12)]:
        for i, pitch in enumerate(RELAY):
            where = at + (0, 2.25, 5.25)[i]
            length = (1.9, 2.5, 3.85)[i]
            m.brass(where, pitch - 12, length, .074 * level, -.19)
            m.cloud(where - .044, pitch - 12, length + .26, .063 * level, .25, 'horn', .38)
    for at, pitch, length in [(16.5, 62, 3.78), (20.81, 60, 2.2), (25.5, 58, 5.5),
                              (30.48, 57, 4.77), (72.51, 65, 2.3), (75.52, 64, 3.72),
                              (79.5, 62, 3.64), (89.82, 60, 4.58), (110, 58, 6.62)]:
        m.cloud(at, pitch, length, .047, .57, 'horn', .61)
    return m.master(loop=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True, type=Path)
    tracks = {'alert': (alert, -24.8), 'travel': (travel, -26), 'briefing': (briefing, -25.4)}
    parser.add_argument('--track', choices=[*tracks, 'all'], default='all')
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    for name, (compose, target) in tracks.items():
        if args.track in [name, 'all']:
            bank['render'](args.out, name, compose, target)
