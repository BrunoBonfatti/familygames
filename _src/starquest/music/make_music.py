"""Background music for Star Quest: a song for each part of the ship, suspense for the dark places, and boss themes.
Uses the instruments and the composer from ../../bloom/music/make_music.py (everything synthesised with numpy, no samples).
Run: python3 make_music.py   (needs numpy, scipy, ffmpeg). Writes <name>.m4a next to this file.
"""
import os, sys, subprocess, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'bloom', 'music'))
from make_music import (SR, render, melody, chord_tones, bars_of, MAJOR, MINOR, HMINOR, DORIAN, LYDIAN)

def ct(root, deg, sc, seventh=False): return chord_tones(root, deg, seventh, sc)

def explore():   # Ship Halls and Command Center: a hopeful space adventure
    rng = np.random.default_rng(101); r = 62; sc = MINOR; prog = [0, 5, 2, 6]; bars = 16
    mel = melody(rng, r + 12, prog, bars, 4, 69, 86, [[1, .5, .5, 1, 1], [1.5, .5, 2], [.5, .5, 1, 2]], rest=.15, scale=sc)
    arp = [(b * 4 + i * .5, .45, (ct(r, prog[b % 4], sc) + [ct(r, prog[b % 4], sc)[0] + 12])[[0, 1, 2, 3, 2, 1, 0, 1][i]], .4) for b in range(bars) for i in range(8)]
    pad = [(b * 4, 3.9, n, .5) for b in range(bars) for n in ct(r - 12, prog[b % 4], sc)]
    bas = [(b * 4 + i, .8, ct(r - 24, prog[b % 4], sc)[0], .75) for b in range(bars) for i in range(4)]
    dr = bars_of([(0, 0, 'kick', .45), (2, 0, 'kick', .4), (1, 0, 'snare', .2), (3, 0, 'snare', .22)] + [(x * .5, 0, 'hat', .2) for x in range(8)], bars, 4)
    return dict(name='explore', bpm=100, bars=bars, parts=[dict(inst='flute', notes=mel, pan=.2), dict(inst='epiano', notes=arp, pan=-.3, vol=.8),
                dict(inst='strings', notes=pad, vol=.9), dict(inst='bass', notes=bas, vol=.8), dict(drum=1, notes=dr, vol=.75)])

def labs():      # Science Labs: curious and a little mysterious
    rng = np.random.default_rng(202); r = 57; sc = HMINOR; prog = [0, 3, 4, 0, 5, 3, 4, 4]; bars = 16
    mel = melody(rng, r + 24, prog, bars, 4, 69, 84, [[.5, .5, 1, 1, 1], [1, 1, .5, .5, 1], [.5] * 6 + [1]], rest=.3, scale=sc)
    piz = [(b * 4 + t, .2, n, .45) for b in range(bars) for t, n in zip((0, .5, 1, 1.5, 2, 2.5, 3, 3.5), ct(r, prog[b % 8], sc) * 3)]
    bas = [(b * 4 + t, .4, ct(r - 12, prog[b % 8], sc)[k], .7) for b in range(bars) for t, k in ((0, 0), (1, 2), (2, 0), (3, 2))]
    dr = bars_of([(1, 0, 'brush', .3), (3, 0, 'brush', .35), (0, 0, 'kick', .3)] + [(x + .5, 0, 'hat', .12) for x in range(4)], bars, 4)
    return dict(name='labs', bpm=92, bars=bars, parts=[dict(inst='vibes', notes=mel, pan=.25), dict(inst='harp', notes=piz, pan=-.3, vol=.6),
                dict(inst='clarinet', notes=bas, vol=.6), dict(drum=1, notes=dr, vol=.8)])

def garden():    # Star Garden: bright and bouncy
    rng = np.random.default_rng(303); r = 64; sc = MAJOR; prog = [0, 3, 4, 3, 0, 5, 3, 4]; bars = 16
    mel = melody(rng, r + 12, prog, bars, 4, 72, 88, [[1, .5, .5, 1, 1], [.5, .5, 1, .5, .5, 1], [1, 1, 2]], scale=sc)
    mar = [(b * 4 + t, .3, n + 12, .5) for b in range(bars) for t, n in zip((0, .5, 1, 1.5, 2, 2.5, 3, 3.5), ct(r, prog[b % 8], sc) * 3)]
    bas = [(b * 4 + t, .7, ct(r - 24, prog[b % 8], sc)[k], .75) for b in range(bars) for t, k in ((0, 0), (2, 2), (3, 1))]
    dr = bars_of([(0, 0, 'kick', .45), (1, 0, 'bongo', .45), (2.5, 0, 'conga', .4), (3, 0, 'bongo', .45)] + [(x * .5, 0, 'shaker', .45) for x in range(8)], bars, 4)
    return dict(name='garden', bpm=106, bars=bars, parts=[dict(inst='flute', notes=mel, pan=.2), dict(inst='marimba', notes=mar, pan=-.3, vol=.7), dict(inst='bass', notes=bas, vol=.8), dict(drum=1, notes=dr, vol=.85)])

def engine():    # Engine Room and Robot Factory: machines working hard
    rng = np.random.default_rng(404); r = 52; sc = MINOR; prog = [0, 0, 5, 6]; bars = 16
    mel = melody(rng, r + 24, prog, bars, 4, 71, 86, [[.5, .5, 1, .5, .5, 1], [.75, .75, .5, 2], [1, .5, .5, 2]], rest=.35, scale=sc)
    bas = [(b * 4 + i * .25, .2, ct(r - 12, prog[b % 4], sc)[0] + (12 if i % 4 == 2 else 0), .7 if i % 2 == 0 else .45) for b in range(bars) for i in range(16)]
    pad = [(b * 4, 3.9, n, .4) for b in range(bars) for n in ct(r, prog[b % 4], sc)]
    dr = bars_of([(0, 0, 'kick', .6), (1.5, 0, 'kick', .4), (2, 0, 'kick', .55), (1, 0, 'clap', .35), (3, 0, 'clap', .35), (3.5, 0, 'tom', .3), (3.75, 0, 'ltom', .3)] +
                 [(x * .5, 0, 'hat', .25) for x in range(8)] + [(1.75, 0, 'blip', .4), (2.75, 0, 'blip', .3)], bars, 4)
    return dict(name='engine', bpm=116, bars=bars, wet=.16, parts=[dict(inst='square', notes=mel, pan=.15, vol=.9), dict(inst='bass', notes=bas, vol=.85),
                dict(inst='strings', notes=pad, pan=-.2, vol=.7), dict(drum=1, notes=dr, vol=.85)])

def cryo():      # Cryo Deck: cold and quiet
    rng = np.random.default_rng(505); r = 59; sc = MINOR; prog = [0, 5, 3, 4]; bars = 12
    mel = melody(rng, r + 12, prog, bars, 4, 74, 90, [[2, 2], [1, 1, 2], [3, 1]], rest=.25, scale=sc)
    harp = [(b * 4 + i * .5, 1.2, (ct(r - 12, prog[b % 4], sc) + [n + 12 for n in ct(r - 12, prog[b % 4], sc)])[[0, 2, 4, 5, 4, 2, 1, 3][i]], .35) for b in range(bars) for i in range(8)]
    pad = [(b * 4, 3.9, n, .4) for b in range(bars) for n in ct(r - 12, prog[b % 4], sc)]
    dr = bars_of([(0, 0, 'sleigh', .25), (2, 0, 'sleigh', .18)], bars, 4)
    return dict(name='cryo', bpm=78, bars=bars, wet=.38, parts=[dict(inst='glock', notes=mel, pan=.25, vol=.9), dict(inst='harp', notes=harp, pan=-.3, vol=.65),
                dict(inst='strings', notes=pad, vol=1.0), dict(drum=1, notes=dr, vol=.6)])

def dark():      # Cargo Hold and Damaged Deck: suspense, something is out there
    rng = np.random.default_rng(606); r = 48; sc = HMINOR; prog = [0, 0, 5, 4]; bars = 12
    drone = [(b * 4, 3.95, n, .5) for b in range(bars) for n in (r - 12, r - 5)]
    pad = [(b * 4, 3.9, n, .35) for b in range(bars) for n in ct(r, prog[b % 4], sc)]
    mot = []
    for b in range(bars):   # a lonely piano motif, high up, with lots of space
        if b % 2 == 0:
            ch = ct(r + 24, prog[b % 4], sc)
            for t, n in ((0, ch[0]), (.75, ch[1]), (1.5, ch[2]), (3, ch[1] - 1 if rng.random() < .5 else ch[1])):
                mot.append((b * 4 + t, .6, n, .45))
    beat = bars_of([(0, 0, 'kick', .45), (.35, 0, 'kick', .3)], bars, 4) + [(b * 4 + 3.5, 0, 'ltom', .25) for b in range(3, bars, 4)] + [(b * 4 + 2, 0, 'brush', .2) for b in range(bars)]
    return dict(name='dark', bpm=72, bars=bars, wet=.35, parts=[dict(inst='strings', notes=drone, vol=1.1), dict(inst='strings', notes=pad, pan=.3, vol=.6),
                dict(inst='piano', notes=mot, pan=-.2, vol=.9), dict(drum=1, notes=beat, vol=.8)])

def hive():      # Alien Hive: creepy and strange
    rng = np.random.default_rng(707); r = 53; sc = [0, 1, 3, 5, 6, 8, 10]; prog = [0, 1, 0, 4]; bars = 12   # a phrygian-locrian mix: odd and spooky
    mel = melody(rng, r + 12, prog, bars, 4, 65, 80, [[1.5, .5, 2], [1, 1, 1, 1], [2, 1, 1]], rest=.3, scale=sc)
    low = [(b * 4 + t, .9, ct(r - 24, prog[b % 4], sc)[0], .7) for b in range(bars) for t in (0, 2.5)]
    vib = [(b * 4 + t, 1.5, n, .3) for b in range(bars) for t, n in ((1, ct(r + 12, prog[b % 4], sc)[1]), (3, ct(r + 12, prog[b % 4], sc)[2]))]
    dr = bars_of([(0, 0, 'ltom', .4), (2.5, 0, 'tom', .3), (1, 0, 'shaker', .3), (3, 0, 'shaker', .3)], bars, 4)
    return dict(name='hive', bpm=84, bars=bars, wet=.35, parts=[dict(inst='flute', notes=mel, pan=.25, vol=.9), dict(inst='tuba', notes=low, vol=.85),
                dict(inst='vibes', notes=vib, pan=-.35, vol=.8), dict(drum=1, notes=dr, vol=.8)])

def aqua():      # Aqua Tanks: floating in water
    rng = np.random.default_rng(808); r = 55; sc = DORIAN; prog = [0, 3, 0, 4]; bars = 12
    mel = melody(rng, r + 12, prog, bars, 4, 67, 84, [[2, 1, 1], [1.5, .5, 2], [1, 1, 2]], rest=.15, scale=sc)
    harp = [(b * 4 + i * .5, 1.4, (ct(r - 12, prog[b % 4], sc) + [n + 12 for n in ct(r - 12, prog[b % 4], sc)])[[0, 1, 2, 3, 4, 5, 4, 2][i]], .38) for b in range(bars) for i in range(8)]
    pad = [(b * 4, 3.9, n, .4) for b in range(bars) for n in ct(r - 12, prog[b % 4], sc)]
    dr = bars_of([(2.5, 0, 'shaker', .3), (1, 0, 'brush', .25), (3, 0, 'brush', .3)], bars, 4)
    return dict(name='aqua', bpm=82, bars=bars, wet=.32, parts=[dict(inst='flute', notes=mel, pan=.2), dict(inst='harp', notes=harp, pan=-.3, vol=.75), dict(inst='strings', notes=pad, vol=.9), dict(drum=1, notes=dr, vol=.7)])

def hull():      # Outer Hull: floating in space, wide and dreamy
    rng = np.random.default_rng(909); r = 57; sc = LYDIAN; prog = [0, 1, 0, 4]; bars = 12
    mel = melody(rng, r + 12, prog, bars, 4, 69, 86, [[2, 2], [1, 1, 2], [3, 1]], rest=.2, scale=sc)
    ep = [(b * 4 + t, 1.8, n, .4) for b in range(bars) for t in (0, 2) for n in ct(r - 12, prog[b % 4], sc, True)]
    pad = [(b * 4, 3.9, n, .45) for b in range(bars) for n in ct(r, prog[b % 4], sc)]
    dr = bars_of([(0, 0, 'brush', .2), (2, 0, 'brush', .25)], bars, 4)
    return dict(name='hull', bpm=80, bars=bars, wet=.4, parts=[dict(inst='vibes', notes=mel, pan=.2), dict(inst='epiano', notes=ep, pan=-.25, vol=.75), dict(inst='strings', notes=pad, vol=.9), dict(drum=1, notes=dr, vol=.6)])

def boss():      # every boss fight: fast and exciting (but not scary)
    rng = np.random.default_rng(1001); r = 50; sc = HMINOR; prog = [0, 5, 6, 4]; bars = 16
    mel = melody(rng, r + 24, prog, bars, 4, 69, 86, [[.5, .5, .5, .5, 1, 1], [1, .5, .5, 1, 1], [.75, .75, .5, 2]], rest=.15, scale=sc)
    bas = [(b * 4 + i * .5, .4, ct(r - 12, prog[b % 4], sc)[0] + (12 if i % 2 else 0), .8) for b in range(bars) for i in range(8)]
    stab = [(b * 4 + t, .4, n, .45) for b in range(bars) for t in (0, 1.5, 3) for n in ct(r + 12, prog[b % 4], sc)]
    dr = bars_of([(0, 0, 'kick', .65), (1, 0, 'snare', .4), (2, 0, 'kick', .6), (2.5, 0, 'kick', .4), (3, 0, 'snare', .45)] + [(x * .5, 0, 'hat', .3) for x in range(8)], bars, 4) + \
         [(b * 4 + 3.5, 0, 'tom', .4) for b in range(3, bars, 4)] + [(b * 4 + 3.75, 0, 'ltom', .4) for b in range(3, bars, 4)]
    return dict(name='boss', bpm=138, bars=bars, wet=.18, parts=[dict(inst='square', notes=mel, pan=.15), dict(inst='bass', notes=bas, vol=.9),
                dict(inst='strings', notes=stab, pan=-.25, vol=.9), dict(drum=1, notes=dr, vol=.9)])

def final():     # the Meteor Queen: big and epic
    rng = np.random.default_rng(1102); r = 48; sc = MINOR; prog = [0, 5, 2, 6, 0, 5, 3, 4]; bars = 16
    mel = melody(rng, r + 24, prog, bars, 4, 67, 84, [[1, .5, .5, 1, 1], [1.5, .5, 1, 1], [2, 1, 1]], rest=.1, scale=sc)
    tub = [(b * 4 + t, .45, ct(r - 24, prog[b % 8], sc)[0], .85) for b in range(bars) for t in (0, 1, 2, 2.5, 3)]
    pad = [(b * 4, 3.9, n, .55) for b in range(bars) for n in ct(r, prog[b % 8], sc)]
    dr = bars_of([(0, 0, 'kick', .6), (2, 0, 'kick', .55), (1, 0, 'snare', .35), (3, 0, 'snare', .4), (3.5, 0, 'tom', .35)] + [(x * .5, 0, 'hat', .22) for x in range(8)], bars, 4) + \
         [(b * 4 + k * .25, 0, 'ltom', .3 + k * .05) for b in range(7, bars, 8) for k in range(4)]
    return dict(name='final', bpm=128, bars=bars, wet=.24, parts=[dict(inst='sax', notes=mel, pan=.15), dict(inst='tuba', notes=tub, vol=.9),
                dict(inst='strings', notes=pad, pan=-.2, vol=1.0), dict(drum=1, notes=dr, vol=.9)])

SONGS = [explore, labs, garden, engine, cryo, dark, hive, aqua, hull, boss, final]

if __name__ == '__main__':
    for fn in SONGS:
        s = fn(); st = render(s); name = s['name']
        wav = os.path.join(HERE, name + '.wav'); out = os.path.join(HERE, name + '.m4a')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '64k', out], check=True)
        if '--keep-wav' not in sys.argv: os.remove(wav)
        print(name, '%.1fs' % (len(st) / SR), os.path.getsize(out) // 1024, 'KB')
