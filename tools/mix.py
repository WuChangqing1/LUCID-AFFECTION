"""Process 44.1 kHz stereo renders. Run render.py first in the same project."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import math
import subprocess as sp

import numpy as np
import pyloudnorm as ln
import scipy.signal as sig
from scipy.ndimage import maximum_filter1d
import soundfile as sf

from session import BAND, SOLO, Session, RATE as R


def db(z):
    return 10 ** (z / 20)


def filt(x, hz, k='low', order=2):
    return sig.sosfilt(sig.butter(order, hz, btype=k, fs=R, output='sos').astype('f'), x, axis=0)


def raw(s):
    y, r = sf.read(work / (s + '.wav'), dtype='float32')
    if r != R or y.ndim != 2 or y.shape[1] != 2:
        raise ValueError('Expected 44.1 kHz stereo input for ' + s)
    return np.pad(y[:L], ((0, max(0, L - len(y))), (0, 0)))


def wet(x, decay, g, seed):
    """Generate deterministic stereo room responses with early reflections."""
    rng = np.random.default_rng(seed)
    t = np.arange(round(decay * R)) / R
    for j in range(2):
        noise = rng.normal(0, 1, len(t)) * np.clip((t - 0.029) * 37, 0, 1) * np.exp(-6.58 * t / decay)
        ir = filt(filt(noise.astype('f'), 214, 'high'), 4200)
        ir /= np.linalg.norm(ir)
        for dt, u in [(0.015, 0.31), (0.028, 0.36), (0.044, 0.19), (0.072, 0.12), (0.081, -0.14)]:
            ir[round((dt + j * 0.004) * R)] += u
        x[:, j] += sig.oaconvolve(0.67 * x[:, j] + 0.33 * x[:, 1 - j], ir, 'full')[:L] * g
    return x


def pan(x, p, w):
    mid = (x[:, 0] + x[:, 1]) * 0.5
    side = (x[:, 0] - x[:, 1]) * (w / 2)
    return np.stack([(mid + side) * math.sqrt(1 - p), (mid - side) * math.sqrt(1 + p)], axis=1)


def lev(x, goal):
    r = np.sqrt(np.mean(x[:L // R * R].reshape(-1, R * 2) ** 2, axis=1))
    if not np.isfinite(r).all():
        raise ValueError('Non-finite input')
    if not np.max(r):
        return x
    return x * (db(goal) / np.percentile(r[r > np.max(r) * 0.11], 86))


def env(pts):
    if not pts:
        return 1.0
    if len(pts) == 1:
        return pts[0][1]
    y = np.zeros(L, 'f')
    for (a, v), (b, w) in zip(pts, pts[1:]):
        x = round(bar(a) * R)
        z = min(L, round(bar(b) * R))
        y[x:z] = np.linspace(v, w, z - x, endpoint=False, dtype='f')
    y[z:] = w
    return y[:, None]


def delay(x, d, amt):
    c = filt(x.mean(1), [380, 4350], 'bandpass')
    for k in [1, 2, 3]:
        n = round(R * d * k)
        x[n:, k % 2] += c[:-n] * amt * 0.49 ** (k - 1)
    return x


def drums():
    """Layer local synthesis over the drum notes on the session clock."""
    rng = np.random.default_rng(513)
    y = np.zeros((L, 2), 'f')
    for bt, p, d, v in notes['Pulse']:
        if p in (45, 41, 49):
            continue
        pos = int(R * sec(bt))
        t = np.arange(int(R * (0.65 if p == 36 else 0.38 if p in (46, 38, 37) else 0.17))) / R
        n = rng.normal(0, 1, len(t))
        if p == 36:
            a = 2 * np.pi * (t * 54.2 + 1.84 * (1 - np.exp(-t / 0.024)))
            w = (np.sin(a) + 0.23 * np.sin(2 * a) + 0.075 * np.sin(3 * a)) * np.exp(-t / 0.123)
            w += filt(n, [440, 3400], 'bandpass') * 0.23 * np.exp(-t / 0.016)
            w *= 0.172 * (v / 75) ** 1.6
        elif p in (37, 38):
            tone = np.sin(2 * np.pi * (198 * t + 0.72 * (1 - np.exp(-t / 0.021)))) + 0.43 * np.sin(2 * np.pi * t * 361)
            w = tone * np.exp(-t / 0.061) * (0.54 if p == 37 else 0.72)
            b = filt(n, [950, 8500], 'bandpass') * np.exp(-t / (0.083 if p == 38 else 0.046))
            w += (b + 0.3 * np.roll(b, round(0.012 * R))) * (0.85 if p == 38 else 0.53)
            w *= 0.073 * (v / 62) ** 1.56
        else:
            w = filt(n, [5050, 12700], 'bandpass') * np.exp(-t / (0.104 if p == 46 else 0.033 + rng.uniform() * 0.019))
            w *= 0.033 * (v / 35) ** 1.7
        a = 0 if p == 36 else -0.12 if p in (37, 38) else 0.21
        w *= np.clip(t * 535, 0, 1) * np.clip((t[-1] - t) * 50, 0, 1)
        y[pos:pos + len(w)] += w[:, None] * np.sqrt([1 - a, 1 + a])
    return y


def proc(s):
    """Mix a single dry role. Keep effects on its own stem."""
    x = raw(s)
    if s in ('Melody', 'Piano', 'Left'):
        is_left = s == 'Left'
        x = filt(x, 51 if is_left else 107, 'high')
        if is_left:
            x = x - 0.25 * filt(x, 182)
            x = 0.63 * x + 0.37 * filt(x, 4100)
        else:
            x = x + 0.13 * filt(x, 1840, 'high') - 0.085 * filt(x, 386)
        x = pan(x, -0.086 if is_left else 0.026, 1.09)
        x = wet(x, 2.25 if is_left else 2.6, 0.194 if is_left else 0.237, 211)
        x *= env(song.automation.get(s))
        x = lev(x, -26.95 if is_left else -20.55)
    if s == 'Guitar':
        x = filt(x, 143, 'high')
        x = x * 0.6 + filt(x, 3500) * 0.4
        x = wet(delay(pan(x, 0.06, 0.75), 0.471, 0.177), 2.62, 0.275, 142)
        x = lev(x, -22.74)
        x *= env(song.automation.get(s))
    if s == 'Nylon':
        x = wet(pan(filt(x, 211, 'high'), -0.34, 0.73), 1.54, 0.156, 41)
        x = lev(x, -29.3)
    if s == 'Cello':
        x = filt(filt(x, 88, 'high'), 2460)
        x = wet(pan(x, -0.13, 0.83), 2.4, 0.23, 398)
        x = lev(x, -33.4)
    if s == 'Strings':
        x = filt(filt(x, 151, 'high'), 3550)
        x = wet(pan(x, 0.08, 1.53), 3.5, 0.39, 472)
        x = lev(x, -29.9)
    if s == 'Bass':
        x = pan(filt(filt(x, 36, 'high'), 961), 0, 0.03)
        x = lev(x, -25.7)
        for bt, p, d, v in notes['Pulse']:
            if p != 36:
                continue
            start = round(R * sec(bt))
            z = np.arange(int(0.23 * R)) / R
            x[start:start + len(z)] *= 1 - 0.314 * np.exp(-z[:, None] / 0.078)
    if s == 'Pulse':
        x = pan(filt(x, 51, 'high'), 0, 0.63)
        y = drums()
        x = lev(x, -36.7) + lev(y, -27.45)
        x = wet(x, 1.26, 0.14, 501)
    tail = round(R * 2.0)
    x[-tail:] *= np.linspace(1, 0, tail, dtype='f')[:, None] ** 1.15
    sf.write(work / (s + '.fx.wav'), x, R, subtype='FLOAT')


def encode(p, name):
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-map_metadata', '-1', '-metadata', 'title=' + name, '-codec:a', 'libmp3lame', '-b:a', '256k', p.with_suffix('.mp3')], check=True)


def loud(x):
    value = ln.Meter(R).integrated_loudness(x)
    if not np.isfinite(value):
        raise ValueError('Signal below loudness gate')
    return round(float(value), 2)


def peaks(x):
    return abs(x).max(axis=1)


def printmix(piano=False):
    """Use one gain curve for the master and its eight exported stems."""
    tracks = SOLO if piano else BAND
    sonic = {s: sf.read(work / (s + '.fx.wav'), dtype='float32')[0] for s in tracks}
    if piano:
        sonic['Left'] *= 1.03
    y = sum(sonic.values())
    if not np.any(y):
        raise ValueError('Silent mix')
    g = db((-18 if piano else -16) - loud(y))
    pk = maximum_filter1d(peaks(y), size=2401)
    r = np.minimum(1, 0.794 / np.maximum(1e-07, pk * g))
    z = sig.fftconvolve(np.pad(r, (871, 871), mode='edge'), sig.windows.hann(1743).astype('f') / 871, mode='valid')
    mult = (g * z)[:, None]
    y *= mult
    if not piano:
        for s, x in sonic.items():
            sf.write(studio / 'Stems' / (s + '.wav'), x * mult, R, subtype='PCM_24')
    path = studio / ('Piano.wav' if piano else 'Instrumental.wav')
    sf.write(path, y, R, subtype='PCM_24')
    encode(path, path.stem)
    rms = []
    for f in sections:
        a = round(bar(f['start_bar']) * R)
        b = round(bar(f['start_bar'] + f['bars']) * R)
        rms.append(round(10 * math.log10(max(1e-12, np.mean(y[a:b] ** 2))), 1))
    print(path.stem, 'seconds', length, 'LUFS', loud(y), 'peak', float(np.max(abs(y))), 'section RMS (dB)', rms, flush=True)


def main():
    global song, work, studio, notes, sec, bar, L, length, sections
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project')
    parser.add_argument('--master', action='store_true', help='Reuse existing processed WAV files')
    args = parser.parse_args()
    song = Session(args.project)
    song.prepare()
    work, studio = song.work, song.studio
    notes, sections = song.notes, song.sections
    sec, bar = song.sec, song.bar
    L = round((song.times[-1] + 2.9) * R)
    length = L / R
    if not args.master:
        with ThreadPoolExecutor(3) as pool:
            list(pool.map(proc, notes))
    printmix()
    printmix(True)


if __name__ == '__main__':
    main()
