#!/usr/bin/env python3
"""Synthesise the app's sound effects into assets/sounds/*.wav.

Each sound is a few short tones (an oscillator with a pitch slide and a quick
fade), the same recipe the design mockups play in the browser. Run it again
after changing a recipe:  python3 scripts/make_sounds.py
Standard library only, so it runs anywhere.
"""

import math
import struct
import wave
from pathlib import Path

RATE = 44100
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"
# One loudness knob for every sound, so they stay balanced against each other.
MASTER = 2.0


def tone(freq, dur, wave_type="sine", vol=0.2, delay=0.0, slide_to=None):
    """One note: (start sample, samples)."""
    n = int(dur * RATE)
    attack = 0.006
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = freq * (slide_to / freq) ** (t / dur) if slide_to else freq
        phase += f / RATE
        p = phase % 1.0
        if wave_type == "sine":
            s = math.sin(2 * math.pi * p)
        elif wave_type == "triangle":
            s = 4 * abs(p - 0.5) - 1
        elif wave_type == "square":
            s = 1.0 if p < 0.5 else -1.0
        else:  # sawtooth
            s = 2 * p - 1
        # Exponential rise to `vol`, then exponential fall to silence, like WebAudio ramps.
        if t < attack:
            g = 0.0001 * (vol / 0.0001) ** (t / attack)
        else:
            g = vol * (0.0001 / vol) ** ((t - attack) / max(dur - attack, 1e-6))
        out.append(s * g)
    return int(delay * RATE), out


def mix(*notes):
    length = max(start + len(samples) for start, samples in notes) + int(0.02 * RATE)
    buf = [0.0] * length
    for start, samples in notes:
        for i, s in enumerate(samples):
            buf[start + i] += s
    return buf


def save(name, buf):
    OUT.mkdir(parents=True, exist_ok=True)
    frames = bytearray()
    for s in buf:
        v = math.tanh(s * MASTER)  # gentle limiter instead of hard clipping
        frames += struct.pack("<h", int(v * 32000))
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))
    peak = max(abs(s) for s in buf) * MASTER
    print(f"{name}.wav  {len(buf) / RATE:.2f}s  peak {peak:.2f}")


SOUNDS = {
    # Home look
    "pop": lambda: mix(tone(520, 0.09, "sine", 0.22, 0, 1100)),
    "bell": lambda: mix(
        tone(660, 0.12, "triangle", 0.12),
        tone(1760, 0.9, "sine", 0.12, 0.08),
        tone(2637, 0.7, "sine", 0.06, 0.09),
        tone(1760, 0.8, "sine", 0.08, 0.28),
    ),
    # Low thumps plus an octave-up layer, because phone speakers can't play the low part.
    "thump": lambda: mix(
        tone(110, 0.3, "sine", 0.5, 0, 55),
        tone(220, 0.25, "triangle", 0.2, 0, 110),
        tone(95, 0.35, "sine", 0.42, 0.16, 50),
        tone(190, 0.3, "triangle", 0.17, 0.16, 100),
    ),
    "whoosh": lambda: mix(tone(300, 0.22, "sine", 0.12, 0, 1200)),
    # Arcade mood
    "blip": lambda: mix(tone(880, 0.06, "square", 0.06)),
    "coin": lambda: mix(tone(988, 0.07, "square", 0.06), tone(1319, 0.3, "square", 0.06, 0.07)),
    "levelup": lambda: mix(
        *[tone(f, 0.09, "square", 0.06, i * 0.07) for i, f in enumerate([523, 659, 784, 1046])],
        tone(1568, 0.25, "square", 0.05, 0.3),
    ),
    "hit": lambda: mix(tone(200, 0.32, "square", 0.09, 0, 70), tone(150, 0.32, "sawtooth", 0.05, 0.02, 50)),
    # Zine mood
    "tabla": lambda: mix(
        tone(330, 0.12, "triangle", 0.22, 0, 300),
        tone(120, 0.28, "sine", 0.45, 0, 75),
        tone(240, 0.2, "triangle", 0.15, 0, 150),
    ),
    "manjira": lambda: mix(
        tone(330, 0.12, "triangle", 0.2, 0, 300),
        tone(1760, 0.9, "sine", 0.12, 0.12),
        tone(2637, 0.7, "sine", 0.06, 0.13),
        tone(1760, 0.9, "sine", 0.1, 0.34),
        tone(2637, 0.7, "sine", 0.05, 0.35),
    ),
}

if __name__ == "__main__":
    for name, make in SOUNDS.items():
        save(name, make())
