"""Background music for Block Worlds, made from scratch (no samples): one light, loopable song per world.

Every instrument is synthesised with numpy (additive, FM and plucked-string models), the parts are composed
from a chord progression with a seeded melody generator, then mixed with a little reverb and saved as AAC
(.m4a, plays on iPhone, iPad, Android and desktop). Run: python3 make_music.py  (needs numpy, scipy, ffmpeg)
"""
import os, subprocess, numpy as np
from scipy.signal import fftconvolve, lfilter

SR = 32000
HERE = os.path.dirname(os.path.abspath(__file__))
rng_global = np.random.default_rng(7)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env_adsr(n, a, d, s, r, sustain_len):
    """attack/decay/sustain/release envelope in seconds; sustain_len = seconds before release"""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), 1.0)
    dd = (t >= a) & (t < a + d)
    e[dd] = 1 - (1 - s) * (t[dd] - a) / max(d, 1e-4)
    e[t >= a + d] = s
    rel = t >= sustain_len
    e[rel] = e[rel] * np.exp(-(t[rel] - sustain_len) / max(r, 1e-3) * 4)
    return e

def onepole(x, k):
    """simple low-pass, k in (0,1]: higher = brighter"""
    return lfilter([k], [1, k - 1], x)

# ---------------------------------------------------------------- instruments: f = Hz, d = seconds, v = 0..1
def piano(f, d, v):
    n = int((d + 1.2) * SR); t = np.arange(n) / SR; y = np.zeros(n); B = 0.0003
    for k in range(1, 9):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > SR / 2.2: break
        y += np.sin(2 * np.pi * fk * t + k) * (1 / k ** 1.4) * np.exp(-t * (0.9 + k * 0.55) * (f / 440) ** 0.35)
    y *= np.minimum(1, t / 0.004)
    y *= np.where(t > d, np.exp(-(t - d) * 9), 1)
    y[:200] += rng_global.standard_normal(200) * 0.02 * np.linspace(1, 0, 200)
    return y * v * 0.55

def epiano(f, d, v):
    n = int((d + 1.0) * SR); t = np.arange(n) / SR
    idx = 1.6 * np.exp(-t * 3) + 0.25
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    y += 0.12 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 25)
    y *= np.exp(-t * 1.3) * np.minimum(1, t / 0.003) * np.where(t > d, np.exp(-(t - d) * 7), 1)
    return y * v * 0.4

def flute(f, d, v):
    n = int((d + 0.3) * SR); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.35)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    breath = onepole(rng_global.standard_normal(n), 0.08) * 0.15
    y = y + breath * (0.4 + 0.6 * np.exp(-t * 8))
    return y * env_adsr(n, 0.06, 0.1, 0.85, 0.12, d) * v * 0.32

def sax(f, d, v):
    n = int((d + 0.3) * SR); t = np.arange(n) / SR
    vib = 1 + 0.008 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, np.maximum(0, t - 0.15) / 0.3)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    bright = 0.55 + 0.45 * np.exp(-t * 5)  # brighter at the start of each note
    y = np.zeros(n)
    for k in range(1, 14):
        fk = k * f
        if fk > SR / 2.2: break
        form = np.exp(-((fk - 520) / 330) ** 2) + 0.7 * np.exp(-((fk - 1500) / 520) ** 2) + 0.25 * np.exp(-((fk - 2700) / 700) ** 2) + 0.08
        y += np.sin(k * ph) * form / k ** 0.5 * (bright if k > 3 else 1)
    y += onepole(rng_global.standard_normal(n), 0.3) * 0.05
    return np.tanh(y * 0.9) * env_adsr(n, 0.035, 0.12, 0.8, 0.1, d) * v * 0.3

def clarinet(f, d, v):
    n = int((d + 0.25) * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 4.8 * t))) / SR
    y = sum(np.sin(k * ph) / k for k in (1, 3, 5, 7, 9) if k * f < SR / 2.2)
    return y * env_adsr(n, 0.04, 0.1, 0.85, 0.1, d) * v * 0.3

def marimba(f, d, v):
    n = int(1.2 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 14) + 0.08 * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t * 30)
    return y * np.minimum(1, t / 0.002) * v * 0.5

def vibes(f, d, v):
    n = int((d + 1.8) * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 4)) * np.exp(-t * 1.1)
    y *= 1 - 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.5 * t))
    return y * np.minimum(1, t / 0.002) * v * 0.38

def glock(f, d, v):
    n = int(1.5 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 2.5) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 8)
    return y * np.minimum(1, t / 0.001) * v * 0.25

def steeldrum(f, d, v):
    n = int(1.0 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3) + 0.3 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t * 9)
    return y * np.exp(-t * 3.2) * np.minimum(1, t / 0.003) * v * 0.32

def pluck(f, d, v, damp=0.996, bright=0.5):
    """Karplus-Strong string (ukulele, guitar, harp), computed one period at a time"""
    n = int((d + 0.8) * SR); N = max(2, int(SR / f))
    y = np.zeros(n + N + 1)
    burst = rng_global.uniform(-1, 1, N); burst = onepole(burst, bright)
    y[:N] = burst
    for k in range(1, (n // N) + 1):
        a, b = k * N, min((k + 1) * N, n + N)
        prev = y[a - N:b - N]; prev2 = y[a - N - 1:b - N - 1] if a - N - 1 >= 0 else np.concatenate([[0], y[a - N:b - N - 1]])
        y[a:b] = damp * 0.5 * (prev + prev2[:len(prev)])
    y = y[:n]; t = np.arange(n) / SR
    y *= np.where(t > d, np.exp(-(t - d) * 8), 1)
    return y * v * 0.6

def bass(f, d, v):
    n = int((d + 0.2) * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + 0.1 * np.sin(6 * np.pi * f * t) * np.exp(-t * 10)
    return y * env_adsr(n, 0.008, 0.25, 0.55, 0.08, d) * v * 0.55

def tuba(f, d, v):
    n = int((d + 0.2) * SR); t = np.arange(n) / SR; ph = 2 * np.pi * f * t
    br = 0.5 + 0.5 * np.minimum(1, t / 0.08)
    y = sum(np.sin(k * ph) * (br ** k) / k ** 0.8 for k in range(1, 7))
    return np.tanh(y * 0.8) * env_adsr(n, 0.03, 0.1, 0.8, 0.07, d) * v * 0.4

def strings(f, d, v):
    n = int((d + 0.6) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-0.004, 0, 0.005):
        ph = 2 * np.pi * f * (1 + det) * t + det * 900
        for k in range(1, 9):
            if k * f > SR / 2.5: break
            y += np.sin(k * ph) / k * 0.5 ** (k / 4)
    return y * env_adsr(n, 0.35, 0.3, 0.8, 0.35, d) * v * 0.12

def square(f, d, v):
    n = int((d + 0.15) * SR); t = np.arange(n) / SR; ph = 2 * np.pi * f * t
    y = sum(np.sin(k * ph) / k * np.exp(-t * k * 0.9) ** 0.5 for k in (1, 3, 5, 7, 9) if k * f < SR / 2.2)
    return y * env_adsr(n, 0.005, 0.15, 0.6, 0.06, d) * v * 0.22

def noise(n): return rng_global.standard_normal(n)
def kick(v):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 45 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * v * 0.9
def snare(v):
    n = int(0.25 * SR); t = np.arange(n) / SR; x = noise(n); x = x - onepole(x, 0.15)
    return (x * 0.5 * np.exp(-t * 18) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5) * v * 0.5
def hat(v, open_=False):
    n = int((0.3 if open_ else 0.06) * SR); t = np.arange(n) / SR; x = noise(n); x = x - onepole(x, 0.5)
    return x * np.exp(-t * (8 if open_ else 60)) * v * 0.22
def shaker(v):
    n = int(0.12 * SR); t = np.arange(n) / SR; x = noise(n); x = x - onepole(x, 0.4)
    return x * np.sin(np.pi * t / t[-1]) ** 2 * v * 0.13
def brush(v):
    n = int(0.3 * SR); t = np.arange(n) / SR; x = onepole(noise(n), 0.35)
    return x * np.sin(np.pi * t / t[-1]) * v * 0.18
def bongo(v, hi=True):
    n = int(0.2 * SR); t = np.arange(n) / SR; f = (380 if hi else 260) * (1 + 0.3 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * v * 0.45
def tom(v, f0=140):
    n = int(0.4 * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.5 * np.exp(-t * 20))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * v * 0.5
def sleigh(v):
    n = int(0.25 * SR); t = np.arange(n) / SR; x = noise(n); x = x - onepole(x, 0.7)
    jing = sum(np.sin(2 * np.pi * fr * t) for fr in (5200, 6800, 7900)) * 0.2
    return (x + jing) * np.exp(-t * 16) * v * 0.12
def clap(v):
    n = int(0.2 * SR); t = np.arange(n) / SR; x = noise(n); x = x - onepole(x, 0.2)
    e = sum(np.exp(-np.maximum(0, t - o) * 60) * (t >= o) for o in (0, 0.01, 0.02))
    return x * e * v * 0.25
def blip(v, f=2000):
    n = int(0.08 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 50) * v * 0.15

INSTR = dict(piano=piano, epiano=epiano, flute=flute, sax=sax, clarinet=clarinet, marimba=marimba, vibes=vibes, glock=glock,
             steel=steeldrum, uke=lambda f, d, v: pluck(f, d, v, 0.993, 0.6), harp=lambda f, d, v: pluck(f, d, v, 0.998, 0.35),
             guitar=lambda f, d, v: pluck(f, d, v, 0.996, 0.45), bass=bass, tuba=tuba, strings=strings, square=square)
DRUM = dict(kick=kick, snare=snare, hat=hat, ohat=lambda v: hat(v, True), shaker=shaker, brush=brush, bongo=bongo,
            conga=lambda v: bongo(v, False), tom=tom, ltom=lambda v: tom(v, 95), sleigh=sleigh, clap=clap, blip=blip)

# ---------------------------------------------------------------- composing
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]          # natural minor: darker
HMINOR = [0, 2, 3, 5, 7, 8, 11]         # harmonic minor: the V chord is major, tense
DORIAN = [0, 2, 3, 5, 7, 9, 10]
LYDIAN = [0, 2, 4, 6, 7, 9, 11]         # dreamy, floating
def chord_tones(root, deg, seventh=False, scale=MAJOR):
    """triad (or 7th chord) on a scale degree, as MIDI notes"""
    s = [root + scale[(deg + k) % 7] + 12 * ((deg + k) // 7) for k in (0, 2, 4, 6)]
    return s if seventh else s[:3]

def melody(rng, root, prog, bars, beats, lo, hi, rhythms, rest=0.15, scale=MAJOR):
    """a singable line: steps along the scale, chord notes on the strong beats, a long note to end each phrase"""
    sc = sorted({root + scale[i % 7] + 12 * (i // 7) - 12 for i in range(28)})
    sc = [m for m in sc if lo <= m <= hi]
    cur = sc[len(sc) // 2]; out = []
    for b in range(bars):
        ch = chord_tones(root, prog[b % len(prog)], scale=scale); pcs = {c % 12 for c in ch}
        rh = rhythms[rng.integers(len(rhythms))] if b % 4 != 3 else [beats * 0.5, beats * 0.5] if beats == 4 else [beats]
        t = 0
        for i, dur in enumerate(rh):
            if rng.random() < rest and i > 0 and b % 4 != 3:
                t += dur; continue
            strong = t == 0 or (beats == 4 and t == 2)
            if strong or (b % 4 == 3):
                cands = [m for m in sc if m % 12 in pcs and abs(m - cur) <= 7] or [cur]
            else:
                j = sc.index(min(sc, key=lambda m: abs(m - cur)))
                step = rng.choice([-2, -1, -1, 1, 1, 2])
                cands = [sc[max(0, min(len(sc) - 1, j + step))]]
            cur = cands[rng.integers(len(cands))]
            out.append((b * beats + t, dur * 0.92, cur, 0.75 + 0.2 * rng.random()))
            t += dur
    return out

def render(song):
    bpm, beats, bars = song['bpm'], song.get('beats', 4), song['bars']
    spb = 60 / bpm; swing = song.get('swing', 0)
    total = bars * beats * spb; tail = 3.0
    n = int((total + tail) * SR); L = np.zeros(n); R = np.zeros(n)
    def tpos(beat):
        frac = beat % 1
        if swing and abs(frac - 0.5) < 1e-6: beat += swing  # swing the off-beats
        return beat * spb
    for part in song['parts']:
        pan = part.get('pan', 0); gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); vol = part.get('vol', 1)
        for (b, dur, note, vel) in part['notes']:
            if part.get('drum'):
                y = DRUM[note](vel)
            else:
                y = INSTR[part['inst']](hz(note), dur * spb, vel)
            i0 = int(tpos(b) * SR); i1 = min(n, i0 + len(y))
            if i0 >= n: continue
            L[i0:i1] += y[:i1 - i0] * gl * vol; R[i0:i1] += y[:i1 - i0] * gr * vol
    # a soft room: decaying noise as the reverb, different on each side
    ir_n = int(1.8 * SR); t = np.arange(ir_n) / SR
    irL = rng_global.standard_normal(ir_n) * np.exp(-t * 3.2); irR = rng_global.standard_normal(ir_n) * np.exp(-t * 3.2)
    irL = onepole(irL, 0.35); irR = onepole(irR, 0.35); irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
    wet = song.get('wet', 0.22)
    L2 = L + wet * fftconvolve(L, irL)[:n]; R2 = R + wet * fftconvolve(R, irR)[:n]
    # loop: what rings past the end is added to the start, so the song repeats without a seam
    m = int(total * SR); L3 = L2[:m].copy(); R3 = R2[:m].copy(); k = n - m
    L3[:k] += L2[m:]; R3[:k] += R2[m:]
    st = np.stack([L3, R3], 1); st = st - st.mean(0)
    st = np.tanh(st / (np.abs(st).max() * 0.85) * 1.1) * 0.89  # gentle limiter
    return st

def bars_of(pattern, bars, beats, offset=0):
    """repeat a one-bar pattern of (beat, dur, note, vel) for every bar"""
    return [(offset + b * beats + bt, d, nt, v) for b in range(bars) for (bt, d, nt, v) in pattern]

# ---------------------------------------------------------------- the songs, one per world
def song_jungle():
    rng = np.random.default_rng(11); root = 62; prog = [0, 3, 4, 0, 5, 3, 4, 4]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 4, 72, 88, [[1, .5, .5, 1, 1], [.5, .5, 1, .5, .5, 1], [1.5, .5, 1, 1]])
    mar = [(b * 4 + t, .4, c + 12, .55) for b in range(bars) for t, c in zip([0, .5, 1, 1.5, 2, 2.5, 3, 3.5], (chord_tones(root, prog[b % 8]) * 3))]
    bas = [(b * 4 + t, .8, chord_tones(root - 24, prog[b % 8])[k], .8) for b in range(bars) for t, k in ((0, 0), (1.5, 2), (2, 0), (3, 1))]
    dr = bars_of([(0, 0, 'kick', .5), (2, 0, 'kick', .4), (1, 0, 'bongo', .5), (1.5, 0, 'conga', .4), (3, 0, 'bongo', .5), (3.5, 0, 'conga', .45)] + [(x * .5, 0, 'shaker', .6 if x % 2 else .35) for x in range(8)], bars, 4)
    return dict(name='jungle', bpm=104, bars=bars, parts=[dict(inst='flute', notes=mel, pan=.15, vol=1.0), dict(inst='marimba', notes=mar, pan=-.35, vol=.8),
                dict(inst='bass', notes=bas, vol=.9), dict(drum=1, notes=dr, pan=.1, vol=.9)])

def song_beach():
    rng = np.random.default_rng(22); root = 65; prog = [0, 4, 5, 3]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 4, 74, 89, [[1, 1, .5, .5, 1], [.5, .5, .5, .5, 2], [1, .5, .5, 2]])
    uke = [(b * 4 + t, .45, n, .5) for b in range(bars) for t in (.5, 1.5, 2.5, 3.5) for n in chord_tones(root, prog[b % 4])]
    bas = [(b * 4 + t, d, chord_tones(root - 24, prog[b % 4])[k], .85) for b in range(bars) for t, d, k in ((0, 1.4, 0), (1.5, .4, 0), (2, 1, 2), (3, .9, 1))]
    dr = bars_of([(0, 0, 'kick', .55), (2, 0, 'kick', .45), (1, 0, 'clap', .35), (3, 0, 'clap', .35)] + [(x * .5 + .25, 0, 'shaker', .5) for x in range(8)], bars, 4)
    return dict(name='beach', bpm=100, bars=bars, parts=[dict(inst='steel', notes=mel, pan=.2), dict(inst='uke', notes=uke, pan=-.3, vol=.7), dict(inst='bass', notes=bas, vol=.85), dict(drum=1, notes=dr, vol=.85)])

def song_robot():
    rng = np.random.default_rng(33); root = 60; prog = [5, 3, 0, 4]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 4, 72, 86, [[.5] * 8, [1, .5, .5, .5, .5, 1], [.75, .75, .5, 1, 1]], rest=.25)
    arp = [(b * 4 + i * .25, .2, (chord_tones(root, prog[b % 4]) + [chord_tones(root, prog[b % 4])[0] + 12])[[0, 1, 2, 3, 2, 1][i % 6]] + 12, .4) for b in range(bars) for i in range(16)]
    bas = [(b * 4 + i * .5, .4, chord_tones(root - 24, prog[b % 4])[0] + (12 if i % 2 else 0), .8) for b in range(bars) for i in range(8)]
    pad = [(b * 4, 3.9, n, .5) for b in range(bars) for n in chord_tones(root, prog[b % 4])]
    dr = bars_of([(0, 0, 'kick', .6), (1, 0, 'clap', .4), (2, 0, 'kick', .55), (2.5, 0, 'kick', .35), (3, 0, 'clap', .4)] + [(x * .5 + .5 * 0, 0, 'hat', .35) for x in range(8)] + [(3.75, 0, 'blip', .5)], bars, 4)
    return dict(name='robot', bpm=112, bars=bars, wet=.18, parts=[dict(inst='square', notes=mel, pan=.1), dict(inst='marimba', notes=arp, pan=-.4, vol=.55), dict(inst='bass', notes=bas, vol=.8),
                dict(inst='strings', notes=pad, pan=.3, vol=.8), dict(drum=1, notes=dr, vol=.85)])

def song_sea():
    rng = np.random.default_rng(44); root = 64; prog = [0, 5, 3, 4]; bars = 12
    mel = melody(rng, root + 12, prog, bars, 4, 71, 88, [[2, 1, 1], [1, 1, 2], [1.5, .5, 2]], rest=.05)
    harp = [(b * 4 + i * .5, 1.5, (chord_tones(root - 12, prog[b % 4]) + [n + 12 for n in chord_tones(root - 12, prog[b % 4])])[[0, 1, 2, 3, 4, 5, 4, 3][i]], .45) for b in range(bars) for i in range(8)]
    pad = [(b * 4, 3.9, n, .45) for b in range(bars) for n in chord_tones(root - 12, prog[b % 4])]
    bas = [(b * 4, 3.5, chord_tones(root - 24, prog[b % 4])[0], .6) for b in range(bars)]
    dr = bars_of([(1, 0, 'brush', .4), (3, 0, 'brush', .45), (2.5, 0, 'shaker', .3)], bars, 4)
    return dict(name='sea', bpm=84, bars=bars, wet=.3, parts=[dict(inst='flute', notes=mel, pan=.2), dict(inst='harp', notes=harp, pan=-.3, vol=.8), dict(inst='strings', notes=pad, vol=.9),
                dict(inst='bass', notes=bas, vol=.6), dict(drum=1, notes=dr, vol=.8)])

def song_dino():
    rng = np.random.default_rng(55); root = 58; prog = [0, 3, 0, 4, 0, 3, 4, 0]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 4, 66, 82, [[1, .5, .5, 1, 1], [.5, .5, .5, .5, 1, 1], [1, 1, 2]])
    tub = [(b * 4 + t, .45, chord_tones(root - 24, prog[b % 8])[k], .85) for b in range(bars) for t, k in ((0, 0), (1, 2), (2, 0), (3, 2))]
    pia = [(b * 4 + t, .3, n, .45) for b in range(bars) for t in (1, 3) for n in chord_tones(root, prog[b % 8])]
    dr = bars_of([(0, 0, 'kick', .55), (2, 0, 'kick', .5), (1, 0, 'snare', .25), (3, 0, 'snare', .25), (3.5, 0, 'tom', .3), (3.75, 0, 'ltom', .3)], bars, 4)
    return dict(name='dino', bpm=96, bars=bars, parts=[dict(inst='clarinet', notes=mel, pan=.2), dict(inst='tuba', notes=tub, vol=.9), dict(inst='piano', notes=pia, pan=-.3, vol=.8), dict(drum=1, notes=dr, vol=.8)])

def song_candy():
    rng = np.random.default_rng(66); root = 67; prog = [0, 5, 1, 4]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 4, 76, 91, [[.5, .5, 1, .5, .5, 1], [1, .5, .5, 1, 1], [.5] * 4 + [2]])
    pia = [(b * 4 + t, .45, n, .45) for b in range(bars) for t in (0, 1.5, 2.5) for n in chord_tones(root - 12, prog[b % 4])]
    bas = [(b * 4 + t, .5, chord_tones(root - 24, prog[b % 4])[k], .8) for b in range(bars) for t, k in ((0, 0), (1, 2), (2, 1), (3, 2))]
    dr = bars_of([(0, 0, 'kick', .5), (2, 0, 'kick', .45), (1, 0, 'clap', .35), (3, 0, 'clap', .35)] + [(x * .5, 0, 'hat', .3) for x in range(8)], bars, 4)
    return dict(name='candy', bpm=110, bars=bars, parts=[dict(inst='glock', notes=mel, pan=.25, vol=1.1), dict(inst='piano', notes=pia, pan=-.25, vol=.85), dict(inst='bass', notes=bas, vol=.85), dict(drum=1, notes=dr, vol=.8)])

def song_snow():
    rng = np.random.default_rng(77); root = 65; prog = [0, 3, 4, 0, 5, 1, 4, 0]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 3, 72, 88, [[1, 1, 1], [2, 1], [1.5, .5, 1]], rest=.05)
    pia = [(b * 3 + t, .8, n, .4 if t else .5) for b in range(bars) for t in (0, 1, 2) for n in (chord_tones(root - 24, prog[b % 8])[:1] if t == 0 else chord_tones(root - 12, prog[b % 8]))]
    pad = [(b * 3, 2.9, n, .4) for b in range(bars) for n in chord_tones(root, prog[b % 8])]
    dr = [(b * 3 + t, 0, 'sleigh', .5 if t == 0 else .35) for b in range(bars) for t in (0, 1, 2)]
    return dict(name='snow', bpm=96, beats=3, bars=bars, wet=.3, parts=[dict(inst='glock', notes=mel, pan=.2, vol=.9), dict(inst='piano', notes=pia, pan=-.2), dict(inst='strings', notes=pad, vol=.9), dict(drum=1, notes=dr, vol=.7)])

def song_space():
    rng = np.random.default_rng(88); root = 62; prog = [1, 4, 0, 5]; bars = 16
    mel = melody(rng, root + 12, prog, bars, 4, 68, 84, [[1, .5, .5, 1, 1], [1.5, .5, .5, .5, 1], [.5, .5, 1, 2]], rest=.2)
    ep = [(b * 4 + t, d, n, .45) for b in range(bars) for t, d in ((0, 1.4), (2.5, 1.2)) for n in chord_tones(root - 12, prog[b % 4], seventh=True)]
    walk = []
    for b in range(bars):
        ch = chord_tones(root - 24, prog[b % 4], seventh=True); nxt = chord_tones(root - 24, prog[(b + 1) % 4])[0]
        for i, nt in enumerate([ch[0], ch[1], ch[2], nxt + (1 if rng.random() < .5 else -1)]):
            walk.append((b * 4 + i, .9, nt, .75))
    dr = bars_of([(0, 0, 'brush', .35), (1, 0, 'brush', .45), (2, 0, 'brush', .35), (3, 0, 'brush', .45)] + [(x, 0, 'hat', .25) for x in (1, 3)] + [(x + .5, 0, 'hat', .18) for x in (1, 3)] + [(0, 0, 'kick', .3)], bars, 4)
    return dict(name='space', bpm=92, bars=bars, swing=.16, wet=.26, parts=[dict(inst='sax', notes=mel, pan=.2), dict(inst='epiano', notes=ep, pan=-.3, vol=.9),
                dict(inst='bass', notes=walk, vol=.85), dict(inst='vibes', notes=[(b * 4 + 3.5, .5, chord_tones(root + 12, prog[b % 4])[2], .35) for b in range(0, bars, 2)], pan=.5, vol=.7),
                dict(drum=1, notes=dr, vol=.85)])

SONGS = [song_jungle, song_beach, song_robot, song_sea, song_dino, song_candy, song_snow, song_space]

if __name__ == '__main__':
    import wave, sys
    for fn in SONGS:
        s = fn(); st = render(s); name = s['name']
        wav = os.path.join(HERE, name + '.wav'); out = os.path.join(HERE, name + '.m4a')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '64k', out], check=True)
        if '--keep-wav' not in sys.argv: os.remove(wav)
        print(name, '%.1fs' % (len(st) / SR), os.path.getsize(out) // 1024, 'KB')
