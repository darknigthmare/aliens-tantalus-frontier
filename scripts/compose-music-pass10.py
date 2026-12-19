"""Original stereo scores M-01 and M-02 for the Tantalus project, 2026-12-12.

Offline rendering only. Requires Python, NumPy, SciPy and FFmpeg with libopus.
    python3 scripts/compose-music-pass10.py --out /tmp/score
Keep a candidate outside the game until its levels, seam and files are checked.
No audio samples are read. Times in title() are seconds, night() uses beats.
"""
import argparse
import math
from pathlib import Path
import re
import subprocess

import numpy as np
from scipy import fft, signal
from scipy.io import wavfile

RATE = 48000
TAU = math.tau
RELAY = (65, 60, 59)  # concert F4, C4, B3
BEAT = 60 / 55


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float64) / RATE


def env(t, rise, fall):
    """Raised cosine attacks and releases for bowed and blown voices."""
    phase = np.clip(np.minimum(t / rise, (len(t) / RATE - t) / fall), 0, 1)
    return 0.5 - 0.5 * np.cos(math.pi * phase)


def filtered(x, freq, kind='lowpass'):
    return signal.sosfilt(signal.butter(2, freq, btype=kind, fs=RATE, output='sos'), x)


def norm(x):
    return x / max(1e-8, np.sqrt(np.mean(x ** 2)))


def phase(frequency):
    return np.cumsum(frequency) * (TAU / RATE)


def put(dest, offset, x):
    # Circular accumulation preserves all tails across the M-02 loop boundary.
    offset %= len(dest)
    size = min(len(x), len(dest) - offset)
    dest[offset:offset+size] += x[:size]
    if len(x) > size:
        dest[:len(x)-size] += x[size:]


class Orchestra:
    def __init__(self, seconds, seed):
        self.random = np.random.default_rng(seed)
        self.seconds = seconds
        self.dry = np.zeros((2, seconds * RATE), dtype=np.float32)
        self.send = np.zeros(seconds * RATE, dtype=np.float32)

    def mix(self, start, x, gain, pan=0, wet=.38):
        x = (x * gain).astype(np.float32)
        offset = round(start * RATE)
        put(self.dry[0], offset, x * math.sqrt(1 - pan))
        put(self.dry[1], offset, x * math.sqrt(1 + pan))
        put(self.send, offset, x * wet)

    def cloud(self, start, note, duration, gain, pan, colour='bow', attack=2.3):
        """A narrow gaussian band per harmonic models many slightly detuned players."""
        f = hz(note)
        length = round(duration * RATE)
        spec = np.zeros(length // 2 + 1, dtype=np.complex64)
        power, spread, limit = {
            'bow': (1.1, .0036, 32), 'air': (1.9, .004, 10),
            'bass': (1.5, .0011, 15), 'horn': (.98, .0028, 24)
        }[colour]
        for k in range(1, limit + 1):
            center = f * k
            if center > 12000:
                break
            width = max(.16, center * spread) * duration
            index = np.arange(max(1, int(center * duration - 4 * width)),
                              int(center * duration + 4 * width))
            weight = np.exp(-.5 * ((index - center * duration) / width)**2)
            amp = k**-power * np.exp(-center / 5000)
            if colour == 'horn':
                amp *= .2 + np.exp(-((center - 600) / 460)**2)
            if colour == 'bow':
                amp *= 1 + .85 * np.exp(-((center - 2300) / 650)**2)
            spec[index] += amp * weight / math.sqrt(width) * np.exp(
                1j * self.random.uniform(0, TAU, len(index)))
        x = norm(fft.irfft(spec, n=length))
        t = clock(duration)
        variation = .86 + .14 * np.sin(TAU * self.random.uniform(.12, .23) * t + note)
        x *= variation * env(t, min(duration * .45, attack), min(duration * .48, attack * 1.33))
        self.mix(start, x, gain, pan, .54 if colour in ['bow', 'horn'] else .26)

    def brass(self, start, note, duration, gain, pan=-.16):
        """Muted solo with a breath attack, pitch scoop and delayed vibrato."""
        t = clock(duration)
        breath = np.clip(1 - np.exp(-t * 6), 0, 1)
        shape = env(t, .21, duration * .36)
        flutter = np.sin(TAU * (4.72 * t + .17 * np.sin(2.4 * t))) * breath**3
        freq = hz(note) * (1 - .026 * np.exp(-22 * t) + .00235 * flutter
                           - .008 * (t / duration) ** 9)
        p = phase(freq)
        x = np.zeros_like(t)
        for k in range(1, 16):
            resonance = .42 + .92 * np.exp(-((hz(note) * k - 1050) / 510)**2)
            x += np.sin(p * k + k ** 1.32) * resonance * k**-.76 * (.39 + .55 * shape)**(k / 3)
        x += .015 * filtered(self.random.normal(size=len(t)), (720, 3900), 'bandpass')
        self.mix(start, norm(x) * shape * (1 + .043 * flutter), gain, pan, .84)

    def keys(self, start, note, gain, pan, bell=False):
        """Felt piano and celesta. Beating strings, stretched partials, short hammer noise."""
        length = 6.7 if bell else 9
        t = clock(length)
        f = hz(note)
        x = np.zeros_like(t)
        partials = (1, 2.003, 2.981, 4.12, 5.401, 6.85) if bell else range(1, 12)
        for i, k in enumerate(partials):
            stretch = 1 if bell else math.sqrt(1 + .00019 * k * k)
            angle = TAU * f * stretch * k * t
            decay = (.69 if bell else .48) + i * .29 + f * .00049
            timbre = (1, .15, .12, .13, .065, .045)[i] if bell else (1 + .55 * (i == 1)) / k**1.25
            x += timbre * np.exp(-t * decay) * (
                np.sin(angle) + .36 * np.sin(angle * 1.0016) + .27 * np.sin(angle * .9981))
        x += .15 * np.exp(-65 * t) * filtered(self.random.normal(size=len(t)), (185, 2250), 'bandpass')
        self.mix(start, x * env(t, .006, .75), gain, pan, .81 if bell else .57)

    def ping(self, start, note, gain, pan):
        t = clock(3.2)
        x = np.sin(phase(hz(note) * (1 + .022 * np.exp(-12 * t)))) * np.exp(-2.2 * t)
        for i in range(3):
            self.mix(start + .437 * i, x * env(t, .022, .15), gain * .35**i, pan * (-1)**i, .72)

    def percussion(self, start, tone, gain, pan):
        t = clock(6 if tone == 'metal' else 1.8)
        noise = self.random.normal(size=len(t))
        if tone == 'metal':
            x = sum(np.sin(TAU * t * f) * np.exp(-(.97 + f / 2200) * t) / (1 + f / 1300)
                    for f in [385, 531, 788, 1214, 1760, 2508, 3113, 4821, 5507])
            x += .23 * noise * np.exp(-44 * t)
        elif tone == 'skin':
            x = .6 * np.sin(phase(151 + 105 * np.exp(-27 * t))) * np.exp(-21 * t)
            x += .75 * filtered(noise, (1300, 6000), 'bandpass') * np.exp(-15 * t)
        else:
            x = np.sin(phase(40 + 57 * np.exp(-15 * t))) * np.exp(-2.55 * t)
            x += .28 * filtered(noise, 470) * np.exp(-13 * t)
        self.mix(start, x * env(t, .003, .13), gain, pan, .59)

    def ship(self, level):
        # Broadband air, rotating bearings and transformer partials, all slowly drifting.
        for start in range(-9, self.seconds, 12):
            t = clock(22)
            air = self.random.normal(size=len(t))
            sound = norm(filtered(air, (135, 480), 'bandpass'))
            sound += .21 * norm(filtered(air, (1800, 6900), 'bandpass'))
            sound *= (.68 + .32 * np.cos(.41 * t)) * env(t, 6, 9)
            self.mix(start, sound, level, self.random.uniform(-.79, .79), .09)
        for offset in range(0, self.seconds, 15):
            t = clock(25)
            hum = np.sin(phase(36.75 + .11 * np.sin(t * .49))) + .58 * np.sin(TAU * t * 110.26)
            hum += .41 * np.sin(phase(217.45 + .36 * np.cos(t * .78)))
            self.mix(offset - 5, hum * env(t, 7.4, 8.6), level * 2.3, .04, .14)

    def master(self, loop):
        # Distinct stereo reflections with a short bright and a long dark tail.
        t = clock(8)
        for channel in self.dry:
            tail = np.zeros_like(t)
            for cutoff, decay, gain in [(9700, 2.1, .45), (4100, 4.6, .69), (1450, 7.8, .93)]:
                band = norm(filtered(self.random.normal(size=len(t)), cutoff))
                tail += gain * band * np.exp(-t * (6.91 / decay))
            tail *= env(t, .12, .55)
            tail[:round(.029 * RATE)] = 0
            tail /= np.linalg.norm(tail)
            for delay, gain in [(.038, .35), (.073, .28), (.102, .16)]:
                tail[round((delay + self.random.uniform(0, .009)) * RATE)] += gain
            wet = signal.oaconvolve(self.send, tail.astype(np.float32))
            put(channel, 0, wet)
            # Prime filters from the end of the record to keep the circular seam.
            channel[:] = filtered(np.r_[channel[-RATE:], channel], 29, 'highpass')[RATE:]
            if not loop:
                channel *= env(clock(self.seconds), 4, 10)
        return self.dry.T.copy()


def title():
    m = Orchestra(150, 10001)
    # 0–38. A signal in isolation, then a cluster grows around its last note.
    for at, pitch, span, gain in [
        (0, 26, 29, .20), (17, 26, 25, .17), (30, 25, 29, .14), (48, 22, 24, .20),
        (63, 24, 26, .19), (78, 26, 24, .22), (96, 25, 20, .24), (109, 26, 17, .32),
        (122, 26, 28, .12)
    ]:
        m.cloud(at, pitch, span, gain, 0, 'bass', 5.2)
    for start, weight in [(3.88, 1), (124.1, .67)]:
        for i, note in enumerate(RELAY):
            m.brass(start + [0, 2.72, 6.83][i], note, [2.4, 3.1, 5.5][i], [.117, .136, .106][i] * weight)
    for at, span, pitch, pan, gain in [
        (13, 30, 71, -.5, .034), (17, 23, 72, .62, .023), (21, 19, 77, -.16, .017),
        (31, 26, 68, .47, .038), (42, 22, 62, -.67, .064), (51, 35, 65, .61, .062),
        (61, 26, 64, -.42, .036), (69, 28, 57, .29, .065), (83, 20, 58, -.28, .065),
        (89, 29, 65, -.79, .079), (97, 23, 70, .52, .066), (102, 20, 71, -.44, .054),
        (106, 15, 77, .39, .041), (108, 13, 76, -.25, .048), (119, 18, 83, -.75, .008),
        (133, 16, 59, .66, .023)
    ]:
        m.cloud(at, pitch, span, gain, pan, 'bow', 6.5)
    # 28–76. Low horns call across the hull, pulse drifts around 60 bpm.
    for at, chord, span, intensity in [
        (25, (38, 45, 50), 12, .78), (38.2, (37, 44, 49), 9, .86),
        (50.7, (34, 41, 46, 52), 13, .97), (64, (36, 43, 47, 53), 12, .66),
        (76.3, (38, 45, 53), 11, .89), (86.9, (34, 41, 47, 52), 9, 1.08),
        (95.1, (37, 44, 49, 55), 12, 1.21), (105, (38, 45, 50, 59), 13, 1.31),
        (110.9, (26, 33, 41, 48, 52, 59), 10, 1.62)
    ]:
        for n, note in enumerate(chord):
            m.cloud(at + n * .092, note, span, intensity * .149 / (1 + .24 * n),
                    (-.36, .34, -.48, .57, -.61, .72)[n], 'horn', span * .44)
    for i, at in enumerate([20, 32.15, 44.37, 60.23, 68.2, 79.96, 87.93, 95.95, 106, 115.89]):
        m.percussion(at, 'metal', .053 + i * .006, .42 * (-1)**i)
    # 75–120. Deliberately broken snare figure beneath one unresolved peak.
    for bar, base in enumerate(range(76, 116, 4)):
        strength = .049 + .011 * bar
        m.percussion(base + .027, 'low', strength * 2.7, -.05)
        for offset, level in [(0, 1), (1.51, .28), (1.94, .36), (2, .92), (2.76, .27)]:
            if bar in [2, 5] and offset > 1:
                continue
            t = base + offset + math.sin(base * .2) * .056 + m.random.uniform(-.012, .012)
            m.percussion(t, 'skin', strength * level, .24)
    for i in range(24):
        m.percussion(112.92 + i * .126, 'skin', .045 + i * .007, .2 + .05 * (-1)**i)
    m.percussion(116, 'low', .61, 0)
    m.brass(107.9, 62, 3.76, .122, .16)
    m.brass(112, 65, 6.3, .18, -.08)
    return m.master(loop=False)


def night():
    m = Orchestra(180, 10002)
    m.ship(.025)
    # 165 quarter notes at 55 bpm. Fifteen phrases of 4+4+3. Held notes span the seam.
    progression = [
        (38, 45, 52, 57, 65), (34, 41, 50, 57, 64), (31, 41, 46, 50, 57),
        (33, 40, 50, 55, 62), (29, 36, 45, 52, 60), (39, 46, 53, 57, 62),
        (33, 40, 46, 55, 61), (38, 45, 53, 59, 64), (36, 43, 51, 55, 62),
        (31, 38, 46, 52, 57), (29, 38, 45, 53, 64), (34, 41, 48, 57, 62),
        (28, 38, 43, 50, 58), (33, 40, 50, 55, 58), (38, 45, 53, 57, 64)
    ]
    for i, chord in enumerate(progression):
        start = i * 11 * BEAT
        intensity = [.86, .86, .91, .69, .88, .98, .86, .85, .89, 1, 1.08, .95, .76, .79, .82][i]
        for j, note in enumerate(chord):
            m.cloud(start + [-2.7, -1.6, .17, -.4, 1.2][j], note, [17.6, 16.4, 14.8, 16.1, 13.9][j],
                    intensity * [.19, .12, .084, .054, .026][j], [0, .32, -.41, .58, -.62][j],
                    ['bass', 'air', 'air', 'bow', 'bow'][j], 4.8)
    # A quiet, slightly late piano answer rather than a repeating arpeggiator.
    phrases = [
        [(1.2, 69, .17), (3.3, 64, .13), (7.7, 62, .23), (8, 65, .14)],
        [(2.6, 57, .19), (4.7, 60, .12), (9.4, 64, .11)],
        [(1.4, 62, .18), (5.7, 58, .13), (6.4, 57, .068)],
        [(7.6, 52, .19), (7.72, 59, .085)],
        [(1.5, 65, .17), (3, 69, .15), (3.51, 72, .09), (8.5, 76, .13)],
        [(0.8, 69, .14), (4, 70, .085), (7.2, 65, .11)],
        [(3.1, 55, .19), (3.3, 61, .12), (9, 64, .097)],
        [], [(5.8, 67, .16), (7.7, 63, .23), (10.4, 62, .12)],
        [(2, 58, .11), (4, 57, .24), (5.57, 62, .087)],
        [(1, 64, .16), (1.24, 69, .21), (5.74, 65, .16), (9.91, 62, .18)],
        [(3.42, 57, .18), (6.42, 60, .14), (9, 65, .15)],
        [(2.64, 62, .12), (5.6, 58, .082)], [(6.5, 55, .14), (6.8, 64, .08)],
        [(1.1, 57, .18), (2.7, 53, .125), (6.26, 52, .085)]
    ]
    for i, phrase in enumerate(phrases):
        for beat, note, gain in phrase:
            m.keys((i * 11 + beat) * BEAT, note, gain, -.12 + .012 * (note - 62))
    for beat, note, length, gain, pan in [
        (8, 64, 21, .033, .63), (32, 63, 16, .022, -.67), (49, 57, 23, .046, .54),
        (68, 58, 18, .023, -.67), (104, 62, 21, .036, .58), (125, 61, 28, .023, -.64),
        (155, 65, 20, .019, -.45)
    ]:
        m.cloud(beat * BEAT, note, length * BEAT, gain, pan, 'bow', 6)
    # One soft occurrence of the relay on celesta, an octave above the solo.
    for offset, note in zip((78, 80.5, 84.25), RELAY):
        m.keys(offset * BEAT, note + 12, .069, .26, bell=True)
    for beat, note, pan in [(13, 86, .6), (38, 79, -.35), (70, 81, .21),
                            (98, 86, -.72), (139, 79, .5), (154, 81, -.31)]:
        m.ping(beat * BEAT, note, .024, pan)
    return m.master(loop=True)


def render(out, name, compose, level):
    audio = compose()
    assert np.isfinite(audio).all()
    stem = out / name
    # Match the older 24-second scores by integrated loudness, never by peak.
    scan = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(RATE),
                           '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                          input=audio.astype('<f4').tobytes(), check=True, capture_output=True)
    loudness = float(re.findall(rb'I:[\s]+(-?[0-9.]+) LUFS', scan.stderr)[-1])
    audio *= min(10**((level - loudness) / 20), .74 / np.max(np.abs(audio)))
    samples = np.rint(audio * 32767).astype('<i2')
    wavfile.write(stem.with_suffix('.wav'), RATE, samples)
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
                    '-i', str(stem.with_suffix('.wav')), '-fflags', '+bitexact',
                    '-flags:a', '+bitexact', '-map_metadata', '-1', '-vn',
                    '-c:a', 'libopus', '-b:a', '144k', '-application', 'audio',
                    '-vbr', 'on', '-compression_level', '10', str(stem.with_suffix('.webm'))], check=True)
    print(name, len(audio) / RATE, 's, peak', float(np.max(np.abs(audio))), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--track', choices=['menu', 'hub', 'both'], default='both')
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    for name, part, gain in [('menu', title, -26), ('hub', night, -25.5)]:
        if args.track in [name, 'both']:
            render(args.out, name, part, gain)
